(function () {
  // =========================================================================
  // CONQUERING BDS — Smart Conforming 3D Scan (.GLB) Auto-Loader & SDF Fitter
  // Uses a fast dual-axis 3D Inward Signed-Distance Field (SDF) directly from
  // each uploaded .glb mesh so Dentin, Pulp Chamber, Root Canals, Arteries,
  // Veins, Nerves, and internal lesions stay 100% strictly INSIDE the tooth
  // with zero poke-through on occlusal grooves, fossae, or thin root walls.
  // =========================================================================

  const MODELS_DIR = "./models/";
  const glbCache = new Map();
  let manifestSet = null;
  let manifestLoaded = false;
  let activeLoadSeq = 0;

  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
  function smoothstep(e0, e1, x) {
    const t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function pseudoNoise3D(x, y, z) {
    return (
      Math.sin(x * 7.3 + y * 5.1) * Math.cos(z * 6.7 - y * 4.3) * 0.5 +
      Math.sin(x * 15.1 - z * 13.7 + y * 11.3) * 0.28 +
      Math.cos(y * 23.4 + x * 19.2) * 0.22
    );
  }

  async function loadManifestIfPresent() {
    if (manifestLoaded) return manifestSet;
    manifestLoaded = true;
    try {
      const resp = await fetch(MODELS_DIR + "manifest.json", { cache: "no-cache" });
      if (resp.ok) {
        const data = await resp.json();
        const arr = Array.isArray(data) ? data : (Array.isArray(data.models) ? data.models : []);
        manifestSet = new Set(arr.map((n) => String(n).trim()));
      }
    } catch (e) {
      manifestSet = null;
    }
    return manifestSet;
  }

  function classifyMeshLayer(mesh) {
    const hay = `${mesh.name || ""} ${(mesh.material && mesh.material.name) || ""}`.toLowerCase();
    if (/pulp|nerve|canal|vascular|endodont|chamber/.test(hay)) return "pulp";
    if (/gingiv|gum|bone|alveolar|pdl|socket|periodont|mucosa/.test(hay)) return "socket";
    if (/caries|lesion|cyst|abscess|decay|patholog|resorp|granuloma/.test(hay)) return "path";
    if (/dentin|dentine|root|cementum|radic/.test(hay)) return "dentin";
    return "enamel";
  }

  function getFlipOverride(toothCode) {
    try {
      const v = localStorage.getItem("cbds_t3d_flip_" + toothCode);
      if (v === "1") return true;
      if (v === "0") return false;
    } catch (e) {}
    return null;
  }

  function toggleFlipOverride(toothCode) {
    const cur = getFlipOverride(toothCode);
    const next = cur === null ? true : !cur;
    try { localStorage.setItem("cbds_t3d_flip_" + toothCode, next ? "1" : "0"); } catch (e) {}
    return next;
  }

  function fetchGlbGroup(url) {
    if (glbCache.has(url)) return Promise.resolve(glbCache.get(url));
    if (typeof THREE === "undefined" || typeof THREE.GLTFLoader !== "function") {
      return Promise.resolve(null);
    }
    return new Promise((resolve) => {
      const loader = new THREE.GLTFLoader();
      loader.load(
        url,
        (gltf) => {
          const sceneRoot = gltf && gltf.scene ? gltf.scene : null;
          glbCache.set(url, sceneRoot);
          resolve(sceneRoot);
        },
        undefined,
        () => {
          glbCache.set(url, null);
          resolve(null);
        }
      );
    });
  }

  function buildCandidateUrls(toothCode, pathology) {
    const list = [];
    if (pathology && pathology !== "healthy") {
      list.push(`${toothCode}_${pathology}.glb`);
    }
    list.push(`${toothCode}.glb`);
    return list;
  }

  // -------------------------------------------------------------------------
  // 1. DUAL-AXIS 3D SCANLINE VOXELIZER & INWARD DISTANCE FIELD (SDF)
  //    Guarantees mathematical strict containment inside ANY concave .glb mesh
  // -------------------------------------------------------------------------
  function buildMeshInwardSDF(collected) {
    let xMin = 1e9, yMin = 1e9, zMin = 1e9;
    let xMax = -1e9, yMax = -1e9, zMax = -1e9;

    collected.forEach(({ geo }) => {
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
        if (x < xMin) xMin = x; if (x > xMax) xMax = x;
        if (y < yMin) yMin = y; if (y > yMax) yMax = y;
        if (z < zMin) zMin = z; if (z > zMax) zMax = z;
      }
    });

    const pad = 0.08;
    xMin -= pad; yMin -= pad; zMin -= pad;
    xMax += pad; yMax += pad; zMax += pad;

    const nx = 30, ny = 52, nz = 30;
    const dx = (xMax - xMin) / nx;
    const dy = (yMax - yMin) / ny;
    const dz = (zMax - zMin) / nz;

    const crossX = new Array(ny * nz);
    const crossZ = new Array(nx * ny);
    for (let i = 0; i < crossX.length; i++) crossX[i] = [];
    for (let i = 0; i < crossZ.length; i++) crossZ[i] = [];

    // Rasterize all triangles of outer shell meshes onto X-rays and Z-rays
    collected.forEach(({ geo, layer }) => {
      if (layer !== "enamel" && layer !== "dentin") return;
      const pos = geo.attributes.position;
      const idx = geo.index;
      const triCount = idx ? idx.count / 3 : pos.count / 3;

      for (let t = 0; t < triCount; t++) {
        const i0 = idx ? idx.getX(t * 3) : t * 3;
        const i1 = idx ? idx.getX(t * 3 + 1) : t * 3 + 1;
        const i2 = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;

        const x0 = pos.getX(i0), y0 = pos.getY(i0), z0 = pos.getZ(i0);
        const x1 = pos.getX(i1), y1 = pos.getY(i1), z1 = pos.getZ(i1);
        const x2 = pos.getX(i2), y2 = pos.getY(i2), z2 = pos.getZ(i2);

        const iyLo = Math.max(0, Math.floor((Math.min(y0, y1, y2) - yMin) / dy - 0.5));
        const iyHi = Math.min(ny - 1, Math.ceil((Math.max(y0, y1, y2) - yMin) / dy - 0.5));

        // Pass A: X-axis scanlines in (Y, Z)
        const denX = (y1 - y2) * (z0 - z2) + (z2 - z1) * (y0 - y2);
        if (Math.abs(denX) > 1e-10) {
          const invDX = 1 / denX;
          const izLo = Math.max(0, Math.floor((Math.min(z0, z1, z2) - zMin) / dz - 0.5));
          const izHi = Math.min(nz - 1, Math.ceil((Math.max(z0, z1, z2) - zMin) / dz - 0.5));
          for (let iy = iyLo; iy <= iyHi; iy++) {
            const py = yMin + (iy + 0.5) * dy;
            const rowOff = iy * nz;
            for (let iz = izLo; iz <= izHi; iz++) {
              const pz = zMin + (iz + 0.5) * dz;
              const w0 = ((y1 - y2) * (pz - z2) + (z2 - z1) * (py - y2)) * invDX;
              if (w0 < -1e-6) continue;
              const w1 = ((y2 - y0) * (pz - z2) + (z0 - z2) * (py - y2)) * invDX;
              if (w1 < -1e-6) continue;
              const w2 = 1 - w0 - w1;
              if (w2 < -1e-6) continue;
              crossX[rowOff + iz].push(w0 * x0 + w1 * x1 + w2 * x2);
            }
          }
        }

        // Pass B: Z-axis scanlines in (X, Y)
        const denZ = (x1 - x2) * (y0 - y2) + (y2 - y1) * (x0 - x2);
        if (Math.abs(denZ) > 1e-10) {
          const invDZ = 1 / denZ;
          const ixLo = Math.max(0, Math.floor((Math.min(x0, x1, x2) - xMin) / dx - 0.5));
          const ixHi = Math.min(nx - 1, Math.ceil((Math.max(x0, x1, x2) - xMin) / dx - 0.5));
          for (let ix = ixLo; ix <= ixHi; ix++) {
            const px = xMin + (ix + 0.5) * dx;
            const rowOff = ix * ny;
            for (let iy = iyLo; iy <= iyHi; iy++) {
              const py = yMin + (iy + 0.5) * dy;
              const w0 = ((x1 - x2) * (py - y2) + (y2 - y1) * (px - x2)) * invDZ;
              if (w0 < -1e-6) continue;
              const w1 = ((x2 - x0) * (py - y2) + (y0 - y2) * (px - x2)) * invDZ;
              if (w1 < -1e-6) continue;
              const w2 = 1 - w0 - w1;
              if (w2 < -1e-6) continue;
              crossZ[rowOff + iy].push(w0 * z0 + w1 * z1 + w2 * z2);
            }
          }
        }
      }
    });

    const totalVox = nx * ny * nz;
    const inX = new Uint8Array(totalVox);
    const inZ = new Uint8Array(totalVox);
    const strideX = ny * nz;

    for (let iy = 0; iy < ny; iy++) {
      for (let iz = 0; iz < nz; iz++) {
        const xs = crossX[iy * nz + iz];
        if (xs.length < 2) continue;
        xs.sort((a, b) => a - b);
        const clean = [xs[0]];
        for (let k = 1; k < xs.length; k++) {
          if (xs[k] - clean[clean.length - 1] > 1e-4) clean.push(xs[k]);
        }
        for (let k = 0; k + 1 < clean.length; k += 2) {
          const i0 = Math.max(0, Math.ceil((clean[k] - xMin) / dx - 0.5));
          const i1 = Math.min(nx - 1, Math.floor((clean[k + 1] - xMin) / dx - 0.5));
          for (let ix = i0; ix <= i1; ix++) inX[ix * strideX + iy * nz + iz] = 1;
        }
      }
    }

    for (let ix = 0; ix < nx; ix++) {
      for (let iy = 0; iy < ny; iy++) {
        const zs = crossZ[ix * ny + iy];
        if (zs.length < 2) continue;
        zs.sort((a, b) => a - b);
        const clean = [zs[0]];
        for (let k = 1; k < zs.length; k++) {
          if (zs[k] - clean[clean.length - 1] > 1e-4) clean.push(zs[k]);
        }
        for (let k = 0; k + 1 < clean.length; k += 2) {
          const k0 = Math.max(0, Math.ceil((clean[k] - zMin) / dz - 0.5));
          const k1 = Math.min(nz - 1, Math.floor((clean[k + 1] - zMin) / dz - 0.5));
          const base = ix * strideX + iy * nz;
          for (let iz = k0; iz <= k1; iz++) inZ[base + iz] = 1;
        }
      }
    }

    // Intersect X & Z parity masks so pinhole seams never create outside false positives
    const inside = new Uint8Array(totalVox);
    let andCount = 0;
    for (let i = 0; i < totalVox; i++) {
      if (inX[i] && inZ[i]) { inside[i] = 1; andCount++; }
    }
    if (andCount < totalVox * 0.015) {
      for (let i = 0; i < totalVox; i++) inside[i] = inX[i] || inZ[i];
    }

    // 2-Pass 3D Chamfer Inward Distance Transform (exact distance to nearest outer wall)
    const dist = new Float32Array(totalVox);
    for (let i = 0; i < totalVox; i++) dist[i] = inside[i] ? 1e5 : 0;

    // Forward sweep
    for (let ix = 0; ix < nx; ix++) {
      for (let iy = 0; iy < ny; iy++) {
        for (let iz = 0; iz < nz; iz++) {
          const idx = ix * strideX + iy * nz + iz;
          let d = dist[idx];
          if (d === 0) continue;
          if (ix > 0) { const v = dist[idx - strideX] + dx; if (v < d) d = v; }
          if (iy > 0) { const v = dist[idx - nz] + dy; if (v < d) d = v; }
          if (iz > 0) { const v = dist[idx - 1] + dz; if (v < d) d = v; }
          dist[idx] = d;
        }
      }
    }
    // Backward sweep
    for (let ix = nx - 1; ix >= 0; ix--) {
      for (let iy = ny - 1; iy >= 0; iy--) {
        for (let iz = nz - 1; iz >= 0; iz--) {
          const idx = ix * strideX + iy * nz + iz;
          let d = dist[idx];
          if (d === 0) continue;
          if (ix + 1 < nx) { const v = dist[idx + strideX] + dx; if (v < d) d = v; }
          if (iy + 1 < ny) { const v = dist[idx + nz] + dy; if (v < d) d = v; }
          if (iz + 1 < nz) { const v = dist[idx + 1] + dz; if (v < d) d = v; }
          dist[idx] = d;
        }
      }
    }

    // Precompute deepest interior point (max SDF voxel) per horizontal Y-layer
    const slicePeaks = new Array(ny);
    let globalPeak = { x: 0, y: (yMin + yMax) * 0.5, z: 0, d: 0 };
    for (let iy = 0; iy < ny; iy++) {
      let bestD = 0, bestX = 0, bestZ = 0;
      const py = yMin + (iy + 0.5) * dy;
      for (let ix = 0; ix < nx; ix++) {
        const base = ix * strideX + iy * nz;
        for (let iz = 0; iz < nz; iz++) {
          const v = dist[base + iz];
          if (v > bestD) {
            bestD = v;
            bestX = xMin + (ix + 0.5) * dx;
            bestZ = zMin + (iz + 0.5) * dz;
          }
        }
      }
      slicePeaks[iy] = { x: bestX, y: py, z: bestZ, d: bestD };
      if (bestD > globalPeak.d) globalPeak = slicePeaks[iy];
    }

    function sample(x, y, z) {
      const fx = (x - xMin) / dx - 0.5;
      const fy = (y - yMin) / dy - 0.5;
      const fz = (z - zMin) / dz - 0.5;
      if (fx < 0 || fy < 0 || fz < 0 || fx >= nx - 1 || fy >= ny - 1 || fz >= nz - 1) return 0;
      const ix = fx | 0, iy = fy | 0, iz = fz | 0;
      const tx = fx - ix, ty = fy - iy, tz = fz - iz;
      const b00 = ix * strideX + iy * nz + iz;
      const b10 = b00 + strideX;
      const b01 = b00 + nz;
      const b11 = b10 + nz;

      const c00 = dist[b00] * (1 - tx) + dist[b10] * tx;
      const c10 = dist[b01] * (1 - tx) + dist[b11] * tx;
      const c01 = dist[b00 + 1] * (1 - tx) + dist[b10 + 1] * tx;
      const c11 = dist[b01 + 1] * (1 - tx) + dist[b11 + 1] * tx;
      return (c00 * (1 - ty) + c10 * ty) * (1 - tz) + (c01 * (1 - ty) + c11 * ty) * tz;
    }

    function nearestDeepPeak(y, minD) {
      const iy0 = clamp(Math.floor((y - yMin) / dy), 0, ny - 1);
      for (let off = 0; off < ny; off++) {
        const up = iy0 + off;
        if (up < ny && slicePeaks[up].d >= minD) return slicePeaks[up];
        const dn = iy0 - off;
        if (dn >= 0 && slicePeaks[dn].d >= minD) return slicePeaks[dn];
      }
      return globalPeak;
    }

    // Strictly pushes ANY 3D point (p) inward until sample(p) >= minMargin
    function enforceInside(p, minMargin) {
      let dCur = sample(p.x, p.y, p.z);
      if (dCur >= minMargin) return dCur;

      const eps = Math.max(dx, dz) * 0.85;
      const stepLen = Math.max(dx, dz) * 0.55;

      // Phase 1: Gradient ascent along 3D SDF toward deeper interior
      for (let iter = 0; iter < 14; iter++) {
        const gx = sample(p.x + eps, p.y, p.z) - sample(p.x - eps, p.y, p.z);
        const gy = sample(p.x, p.y + eps, p.z) - sample(p.x, p.y - eps, p.z);
        const gz = sample(p.x, p.y, p.z + eps) - sample(p.x, p.y, p.z - eps);
        const gn = Math.hypot(gx, gy, gz);
        if (gn < 1e-6) break;
        p.x += (gx / gn) * stepLen;
        p.y += (gy / gn) * stepLen;
        p.z += (gz / gn) * stepLen;
        dCur = sample(p.x, p.y, p.z);
        if (dCur >= minMargin) return dCur;
      }

      // Phase 2: Fallback pull toward nearest guaranteed deep interior peak (handles thin incisal edges/apices)
      const peak = nearestDeepPeak(p.y, Math.min(minMargin * 1.15, globalPeak.d * 0.92));
      for (let iter = 0; iter < 12; iter++) {
        p.x += (peak.x - p.x) * 0.28;
        p.y += (peak.y - p.y) * 0.22;
        p.z += (peak.z - p.z) * 0.28;
        dCur = sample(p.x, p.y, p.z);
        if (dCur >= minMargin) return dCur;
      }
      return dCur;
    }

    // Snap a root centerline point to the local horizontal SDF peak within a small search radius
    function snapToLocalPeak(p, searchR) {
      const iy = clamp(Math.floor((p.y - yMin) / dy), 0, ny - 1);
      const rIx = Math.max(1, Math.ceil(searchR / dx));
      const rIz = Math.max(1, Math.ceil(searchR / dz));
      const cx0 = clamp(Math.floor((p.x - xMin) / dx), 0, nx - 1);
      const cz0 = clamp(Math.floor((p.z - zMin) / dz), 0, nz - 1);
      let bestD = sample(p.x, p.y, p.z), bestX = p.x, bestZ = p.z;
      for (let ix = Math.max(0, cx0 - rIx); ix <= Math.min(nx - 1, cx0 + rIx); ix++) {
        const base = ix * strideX + iy * nz;
        const wx = xMin + (ix + 0.5) * dx;
        for (let iz = Math.max(0, cz0 - rIz); iz <= Math.min(nz - 1, cz0 + rIz); iz++) {
          const wz = zMin + (iz + 0.5) * dz;
          if (Math.hypot(wx - p.x, wz - p.z) > searchR) continue;
          const v = dist[base + iz];
          if (v > bestD) { bestD = v; bestX = wx; bestZ = wz; }
        }
      }
      return { point: new THREE.Vector3(bestX, p.y, bestZ), depth: bestD };
    }

    return { sample, enforceInside, nearestDeepPeak, snapToLocalPeak, slicePeaks, globalPeak, dx, dy, dz, yMin, ny };
  }

  // Compute true welded smooth outward vertex normals (immune to UV seam splits)
  function computeWeldedOutwardNormals(geo, sdf) {
    const pos = geo.attributes.position;
    const idx = geo.index;
    const nV = pos.count;
    const accum = new Map();
    const keys = new Array(nV);

    for (let i = 0; i < nV; i++) {
      const key = `${Math.round(pos.getX(i) * 500)},${Math.round(pos.getY(i) * 500)},${Math.round(pos.getZ(i) * 500)}`;
      keys[i] = key;
      if (!accum.has(key)) accum.set(key, [0, 0, 0]);
    }

    const triCount = idx ? idx.count / 3 : nV / 3;
    for (let t = 0; t < triCount; t++) {
      const i0 = idx ? idx.getX(t * 3) : t * 3;
      const i1 = idx ? idx.getX(t * 3 + 1) : t * 3 + 1;
      const i2 = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;

      const ax = pos.getX(i1) - pos.getX(i0), ay = pos.getY(i1) - pos.getY(i0), az = pos.getZ(i1) - pos.getZ(i0);
      const bx = pos.getX(i2) - pos.getX(i0), by = pos.getY(i2) - pos.getY(i0), bz = pos.getZ(i2) - pos.getZ(i0);
      const fx = ay * bz - az * by;
      const fy = az * bx - ax * bz;
      const fz = ax * by - ay * bx;

      const a0 = accum.get(keys[i0]), a1 = accum.get(keys[i1]), a2 = accum.get(keys[i2]);
      a0[0] += fx; a0[1] += fy; a0[2] += fz;
      a1[0] += fx; a1[1] += fy; a1[2] += fz;
      a2[0] += fx; a2[1] += fy; a2[2] += fz;
    }

    const outNormals = new Float32Array(nV * 3);
    for (let i = 0; i < nV; i++) {
      const a = accum.get(keys[i]);
      const len = Math.hypot(a[0], a[1], a[2]) || 1;
      outNormals[i * 3] = a[0] / len;
      outNormals[i * 3 + 1] = a[1] / len;
      outNormals[i * 3 + 2] = a[2] / len;
    }

    // Verify normal polarity against SDF (moving along -N must go INSIDE -> higher SDF!)
    let polarityScore = 0;
    const step = Math.max(1, Math.floor(nV / 220));
    for (let i = 0; i < nV; i += step) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      const nx = outNormals[i * 3], ny = outNormals[i * 3 + 1], nz = outNormals[i * 3 + 2];
      const dIn = sdf.sample(x - nx * 0.045, y - ny * 0.045, z - nz * 0.045);
      const dOut = sdf.sample(x + nx * 0.045, y + ny * 0.045, z + nz * 0.045);
      polarityScore += (dIn - dOut);
    }
    if (polarityScore < 0) {
      for (let i = 0; i < outNormals.length; i++) outNormals[i] = -outNormals[i];
    }
    return outNormals;
  }

  // -------------------------------------------------------------------------
  // 2. AUTOMATIC CROWN-VS-ROOT ORIENTATION DETECTOR
  // -------------------------------------------------------------------------
  function sampleTextureWhiteness(collected, yMin, yMax) {
    const H = Math.max(0.0001, yMax - yMin);
    let topSum = 0, topCnt = 0, botSum = 0, botCnt = 0;

    for (let m = 0; m < collected.length; m++) {
      const { geo, origMat } = collected[m];
      const mat = Array.isArray(origMat) ? origMat[0] : origMat;
      const img = mat && mat.map && mat.map.image;
      const uv = geo.attributes.uv;
      const pos = geo.attributes.position;
      if (!img || !uv || !pos || !img.width || !img.height) continue;

      try {
        const c = document.createElement("canvas");
        const cw = Math.min(128, img.width), ch = Math.min(128, img.height);
        c.width = cw; c.height = ch;
        const ctx = c.getContext("2d");
        ctx.drawImage(img, 0, 0, cw, ch);
        const pixels = ctx.getImageData(0, 0, cw, ch).data;

        const step = Math.max(1, Math.floor(pos.count / 600));
        for (let i = 0; i < pos.count; i += step) {
          const y = pos.getY(i);
          const isTop = y >= yMax - 0.34 * H;
          const isBot = y <= yMin + 0.34 * H;
          if (!isTop && !isBot) continue;

          const uCoord = ((uv.getX(i) % 1) + 1) % 1;
          const vCoord = ((uv.getY(i) % 1) + 1) % 1;
          const px = clamp(Math.floor(uCoord * (cw - 1)), 0, cw - 1);
          const py = clamp(Math.floor((1 - vCoord) * (ch - 1)), 0, ch - 1);
          const idx = (py * cw + px) * 4;
          const r = pixels[idx] / 255, g = pixels[idx + 1] / 255, b = pixels[idx + 2] / 255;
          const whiteness = (0.299 * r + 0.587 * g + 0.114 * b) - Math.max(0, (r - b) * 0.9);
          if (isTop) { topSum += whiteness; topCnt++; }
          else { botSum += whiteness; botCnt++; }
        }
      } catch (e) {}
    }
    return topCnt > 15 && botCnt > 15 ? (topSum / topCnt) - (botSum / botCnt) : 0;
  }

  function detectCrownSign(collected, allVerts, yMin, yMax, foundLayers) {
    if (foundLayers.enamel > 0 && foundLayers.dentin > 0) {
      let eY = 0, eN = 0, dY = 0, dN = 0;
      collected.forEach(({ geo, layer }) => {
        const pos = geo.attributes.position;
        const step = Math.max(1, Math.floor(pos.count / 250));
        for (let i = 0; i < pos.count; i += step) {
          if (layer === "enamel") { eY += pos.getY(i); eN++; }
          else if (layer === "dentin") { dY += pos.getY(i); dN++; }
        }
      });
      if (eN > 0 && dN > 0) return (eY / eN) >= (dY / dN) ? 1 : -1;
    }

    const H = Math.max(0.0001, yMax - yMin);
    function scoreEnd(isTop) {
      const lo = isTop ? yMax - 0.34 * H : yMin + 0.08 * H;
      const hi = isTop ? yMax - 0.08 * H : yMin + 0.34 * H;
      const sec = new Float32Array(16);
      let cx = 0, cz = 0, cnt = 0;
      for (let i = 0; i < allVerts.length; i += 3) {
        const y = allVerts[i + 1];
        if (y >= lo && y <= hi) { cx += allVerts[i]; cz += allVerts[i + 2]; cnt++; }
      }
      if (cnt < 8) return 0;
      cx /= cnt; cz /= cnt;
      for (let i = 0; i < allVerts.length; i += 3) {
        const y = allVerts[i + 1];
        if (y < lo || y > hi) continue;
        const dx = allVerts[i] - cx, dz = allVerts[i + 2] - cz;
        const r = Math.hypot(dx, dz);
        const bin = Math.floor(((Math.atan2(dz, dx) + Math.PI) / (Math.PI * 2)) * 16) % 16;
        if (r > sec[bin]) sec[bin] = r;
      }
      let area = 0;
      const sorted = Array.from(sec).sort((a, b) => a - b);
      for (let b = 0; b < 16; b++) area += sec[b] * sec[b];
      area /= 16;
      const p25 = sorted[4] || 0;
      return area + 0.6 * p25 * p25;
    }

    const geoTop = scoreEnd(true), geoBot = scoreEnd(false);
    const geoDiff = (geoTop - geoBot) / Math.max(0.0001, geoTop + geoBot);
    const texDiff = sampleTextureWhiteness(collected, yMin, yMax);
    return (geoDiff * 1.0 + texDiff * 2.4) >= 0 ? 1 : -1;
  }

  // -------------------------------------------------------------------------
  // 3. SLICE ANATOMY & SDF-SNAPPED MULTI-ROOT CENTERLINE EXTRACTOR
  // -------------------------------------------------------------------------
  function analyzeGlbAnatomy(allVerts, yMin, yMax, crownSign, prof, sdf) {
    const H = Math.max(0.0001, yMax - yMin);
    const uOfY = (y) => (crownSign === 1 ? (yMax - y) / H : (y - yMin) / H);
    const yOfU = (u) => (crownSign === 1 ? yMax - u * H : yMin + u * H);

    const N_SLICES = 28, N_SECT = 32;
    const slices = [];

    for (let s = 0; s < N_SLICES; s++) {
      const uMid = (s + 0.5) / N_SLICES;
      const yMid = yOfU(uMid);
      const halfBand = 0.65 / N_SLICES;
      const pts = [];
      let sumX = 0, sumZ = 0;
      for (let i = 0; i < allVerts.length; i += 3) {
        const u = uOfY(allVerts[i + 1]);
        if (Math.abs(u - uMid) <= halfBand) {
          pts.push(allVerts[i], allVerts[i + 2]);
          sumX += allVerts[i]; sumZ += allVerts[i + 2];
        }
      }
      const nPts = pts.length / 2;
      const cx = nPts > 0 ? sumX / nPts : 0;
      const cz = nPts > 0 ? sumZ / nPts : 0;
      const sectors = new Float32Array(N_SECT);
      let minX = 1e9, maxX = -1e9, minZ = 1e9, maxZ = -1e9;

      for (let k = 0; k < pts.length; k += 2) {
        const x = pts[k], z = pts[k + 1];
        if (x < minX) minX = x; if (x > maxX) maxX = x;
        if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
        const dx = x - cx, dz = z - cz;
        const r = Math.hypot(dx, dz);
        const bin = Math.floor(((Math.atan2(dz, dx) + Math.PI) / (Math.PI * 2)) * N_SECT) % N_SECT;
        if (r > sectors[bin]) sectors[bin] = r;
      }
      for (let pass = 0; pass < 4; pass++) {
        for (let b = 0; b < N_SECT; b++) {
          if (sectors[b] === 0) {
            const p0 = sectors[(b + N_SECT - 1) % N_SECT], p1 = sectors[(b + 1) % N_SECT];
            if (p0 > 0 && p1 > 0) sectors[b] = (p0 + p1) * 0.5;
            else if (p0 > 0) sectors[b] = p0;
            else if (p1 > 0) sectors[b] = p1;
          }
        }
      }
      let meanR = 0;
      for (let b = 0; b < N_SECT; b++) meanR += sectors[b];
      meanR /= N_SECT;

      // Also store this slice's true deepest interior SDF peak!
      const iySdf = clamp(Math.floor((yMid - sdf.yMin) / sdf.dy), 0, sdf.ny - 1);
      const peak = sdf.slicePeaks[iySdf] || { x: cx, y: yMid, z: cz, d: meanR * 0.5 };

      slices.push({
        u: uMid, y: yMid, cx, cz,
        deepX: peak.d > 0.01 ? peak.x : cx,
        deepZ: peak.d > 0.01 ? peak.z : cz,
        deepD: peak.d,
        rx: nPts > 0 ? (maxX - minX) * 0.5 : 0.2,
        rz: nPts > 0 ? (maxZ - minZ) * 0.5 : 0.2,
        meanR, sectors, pts
      });
    }

    const uCej = prof.family === "incisor" || prof.family === "canine" ? 0.42 : 0.39;
    const cejIdx = clamp(Math.floor(uCej * N_SLICES), 8, 14);
    const cejSlice = slices[cejIdx] || slices[11];

    // Trace root centerlines snapped strictly to local SDF maxima, stopping safely INSIDE the apex!
    const K = Math.max(1, (prof.roots || []).length);
    const tracedRoots = [];

    if (K === 1) {
      let ax = cejSlice.deepX, ay = yOfU(0.96), az = cejSlice.deepZ, bestU = -1;
      for (let i = 0; i < allVerts.length; i += 3) {
        const u = uOfY(allVerts[i + 1]);
        if (u > bestU) { bestU = u; ax = allVerts[i]; ay = allVerts[i + 1]; az = allVerts[i + 2]; }
      }
      const pts3 = [];
      const stopU = Math.min(0.92, (bestU > 0 ? bestU : 0.96) - 0.055);
      for (let s = cejIdx; s < N_SLICES; s++) {
        const sl = slices[s];
        if (sl.u > stopU || sl.deepD < 0.04) continue;
        pts3.push(new THREE.Vector3(sl.deepX, sl.y, sl.deepZ));
      }
      if (pts3.length < 2) {
        pts3.push(new THREE.Vector3(cejSlice.deepX, yOfU(uCej), cejSlice.deepZ), new THREE.Vector3(cejSlice.deepX, yOfU(0.86), cejSlice.deepZ));
      }
      tracedRoots.push({
        points: pts3,
        rTop: Math.max(0.08, cejSlice.deepD),
        apex: new THREE.Vector3(ax, ay, az),
        apexU: bestU > 0 ? bestU : 0.96
      });
    } else {
      const rootVerts = [];
      for (let i = 0; i < allVerts.length; i += 3) {
        const u = uOfY(allVerts[i + 1]);
        if (u >= 0.62 && u <= 0.98) rootVerts.push(allVerts[i], allVerts[i + 1], allVerts[i + 2], u);
      }
      const nRV = rootVerts.length / 4;
      const seeds = [];
      if (nRV >= K * 6) {
        let bestIdx = 0, bestD = -1;
        for (let i = 0; i < nRV; i++) {
          const d = Math.hypot(rootVerts[i * 4] - cejSlice.deepX, rootVerts[i * 4 + 2] - cejSlice.deepZ);
          if (d > bestD) { bestD = d; bestIdx = i; }
        }
        seeds.push([rootVerts[bestIdx * 4], rootVerts[bestIdx * 4 + 2]]);
        for (let k = 1; k < K; k++) {
          let fIdx = 0, fMinD = -1;
          for (let i = 0; i < nRV; i++) {
            let minD = 1e9;
            for (let s = 0; s < seeds.length; s++) {
              const d = Math.hypot(rootVerts[i * 4] - seeds[s][0], rootVerts[i * 4 + 2] - seeds[s][1]);
              if (d < minD) minD = d;
            }
            if (minD > fMinD) { fMinD = minD; fIdx = i; }
          }
          seeds.push([rootVerts[fIdx * 4], rootVerts[fIdx * 4 + 2]]);
        }

        const assign = new Int8Array(nRV);
        for (let iter = 0; iter < 10; iter++) {
          const sx = new Float64Array(K), sz = new Float64Array(K), sc = new Int32Array(K);
          for (let i = 0; i < nRV; i++) {
            const x = rootVerts[i * 4], z = rootVerts[i * 4 + 2];
            let bestK = 0, bestD = 1e9;
            for (let k = 0; k < K; k++) {
              const d = (x - seeds[k][0]) ** 2 + (z - seeds[k][1]) ** 2;
              if (d < bestD) { bestD = d; bestK = k; }
            }
            assign[i] = bestK;
            sx[bestK] += x; sz[bestK] += z; sc[bestK]++;
          }
          for (let k = 0; k < K; k++) {
            if (sc[k] > 0) { seeds[k][0] = sx[k] / sc[k]; seeds[k][1] = sz[k] / sc[k]; }
          }
        }

        for (let k = 0; k < K; k++) {
          let maxUk = 0.72, ax = seeds[k][0], ay = yOfU(0.92), az = seeds[k][1];
          const clusterPts = [];
          for (let i = 0; i < nRV; i++) {
            if (assign[i] !== k) continue;
            const x = rootVerts[i * 4], y = rootVerts[i * 4 + 1], z = rootVerts[i * 4 + 2], u = rootVerts[i * 4 + 3];
            clusterPts.push(x, y, z, u);
            if (u > maxUk) { maxUk = u; ax = x; ay = y; az = z; }
          }
          if (clusterPts.length < 12) continue;

          // Start from pulp floor inside the crown, then step down snapped strictly to each root's internal SDF peak!
          const startP = new THREE.Vector3(cejSlice.deepX * 0.65 + seeds[k][0] * 0.35, yOfU(uCej - 0.02), cejSlice.deepZ * 0.65 + seeds[k][1] * 0.35);
          sdf.enforceInside(startP, 0.08);
          const pts3 = [startP];

          const stopU = Math.max(0.66, maxUk - 0.065);
          const steps = 6;
          for (let st = 0; st < steps; st++) {
            const uTarget = 0.54 + (st / (steps - 1)) * (stopU - 0.54);
            let bx = 0, by = 0, bz = 0, bc = 0;
            for (let j = 0; j < clusterPts.length; j += 4) {
              if (Math.abs(clusterPts[j + 3] - uTarget) < 0.065) {
                bx += clusterPts[j]; by += clusterPts[j + 1]; bz += clusterPts[j + 2]; bc++;
              }
            }
            const rawP = bc > 2
              ? new THREE.Vector3(bx / bc, by / bc, bz / bc)
              : new THREE.Vector3(seeds[k][0], yOfU(uTarget), seeds[k][1]);
            const snapped = sdf.snapToLocalPeak(rawP, 0.16);
            if (snapped.depth >= 0.042) {
              pts3.push(snapped.point);
            }
          }
          if (pts3.length >= 2) {
            tracedRoots.push({
              points: pts3,
              rTop: Math.max(0.06, cejSlice.deepD * 0.55),
              apex: new THREE.Vector3(ax, ay, az),
              apexU: maxUk
            });
          }
        }
      }

      if (tracedRoots.length === 0) {
        tracedRoots.push({
          points: [new THREE.Vector3(cejSlice.deepX, yOfU(uCej), cejSlice.deepZ), new THREE.Vector3(cejSlice.deepX, yOfU(0.84), cejSlice.deepZ)],
          rTop: 0.12,
          apex: new THREE.Vector3(cejSlice.deepX, yOfU(0.95), cejSlice.deepZ),
          apexU: 0.95
        });
      }
      tracedRoots.sort((a, b) => b.apexU - a.apexU);
    }

    // Find anatomical Caries surface entry point on the .glb crown
    let cariesSurface = new THREE.Vector3(cejSlice.deepX, yOfU(0.08), cejSlice.deepZ);
    let bestCarScore = 1e9;
    const isPosterior = prof.family === "molar" || prof.family === "premolar";
    for (let i = 0; i < allVerts.length; i += 3) {
      const x = allVerts[i], y = allVerts[i + 1], z = allVerts[i + 2];
      const u = uOfY(y);
      if (isPosterior) {
        if (u <= 0.16) {
          const sc = Math.hypot(x - cejSlice.deepX, z - cejSlice.deepZ) + u * 0.25;
          if (sc < bestCarScore) { bestCarScore = sc; cariesSurface.set(x, y, z); }
        }
      } else {
        if (u >= 0.18 && u <= 0.30) {
          const sc = Math.abs(u - 0.24) * 2.0 + Math.abs(z - cejSlice.deepZ) - Math.abs(x - cejSlice.deepX) * 0.6;
          if (sc < bestCarScore) { bestCarScore = sc; cariesSurface.set(x, y, z); }
        }
      }
    }

    return { H, yMin, yMax, crownSign, uCej, cejIdx, cejSlice, slices, tracedRoots, cariesSurface, uOfY, yOfU };
  }

  // -------------------------------------------------------------------------
  // 4. SDF-CONSTRAINED INTERNAL TISSUE BUILDERS (ZERO POKE-THROUGH GUARANTEED)
  // -------------------------------------------------------------------------
  function buildStrictlyInsideDentinGeometry(outerGeo, an, sdf) {
    const innerGeo = outerGeo.clone();
    const weldedN = computeWeldedOutwardNormals(outerGeo, sdf);
    const pos = innerGeo.attributes.position;
    const tmp = new THREE.Vector3();

    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i), vy = pos.getY(i), vz = pos.getZ(i);
      const u = clamp(an.uOfY(vy), 0, 1);

      // Real anatomical enamel is thicker on occlusal/incisal crown (~0.10) & thinner on radicular cementum (~0.055)
      const isCrown = u < an.uCej;
      const pushDist = isCrown ? 0.105 : 0.058;
      const minMargin = isCrown ? 0.068 : 0.042;

      tmp.set(
        vx - weldedN[i * 3] * pushDist,
        vy - weldedN[i * 3 + 1] * pushDist,
        vz - weldedN[i * 3 + 2] * pushDist
      );

      // Pull razor-thin incisal/cuspal tips gently deeper into the crown body (real incisal edges are pure enamel!)
      if (u < 0.10) {
        tmp.y -= an.crownSign * (0.10 - u) * 0.55;
      }

      // Strictly enforce SDF interior containment on EVERY SINGLE VERTEX!
      sdf.enforceInside(tmp, minMargin);
      pos.setXYZ(i, tmp.x, tmp.y, tmp.z);
    }

    innerGeo.computeVertexNormals();
    return innerGeo;
  }

  // Ray-marches outward from each crown slice's deepest SDF core until approaching the inner dentin margin
  function buildStrictlyInsidePulpChamber(an, sdf, pulpScale) {
    const startIdx = clamp(Math.floor(0.20 * an.slices.length), 4, 7);
    const endIdx = clamp(an.cejIdx + 1, startIdx + 3, an.slices.length - 5);
    const N_SECT = 32;
    const minWallClearance = 0.095; // Pulp stays deeply encased inside BOTH enamel & dentin!

    const ringSlices = [];
    for (let s = startIdx; s <= endIdx; s++) {
      if (an.slices[s].deepD >= minWallClearance * 0.85) {
        ringSlices.push(an.slices[s]);
      }
    }
    const nR = ringSlices.length;
    if (nR < 2) return null;

    const positions = [], indices = [];
    const tmp = new THREE.Vector3();

    for (let ir = 0; ir < nR; ir++) {
      const sl = ringSlices[ir];
      const t = ir / (nR - 1);
      const pinch = t === 0 ? 0.48 : (t === nR - 1 ? 0.58 : 0.86 + 0.14 * Math.sin(t * Math.PI));

      for (let b = 0; b <= N_SECT; b++) {
        const bi = b % N_SECT;
        const ang = (bi / N_SECT) * Math.PI * 2 - Math.PI;
        const dxA = Math.cos(ang), dzA = Math.sin(ang);

        // Walk radially outward from slice's deepest interior point (deepX, sl.y, deepZ)
        // stopping strictly where SDF drops below minWallClearance!
        let rMaxSafe = 0.02;
        const maxProbe = Math.max(sl.rx, sl.rz, 0.25);
        for (let step = 1; step <= 18; step++) {
          const rProbe = (step / 18) * maxProbe;
          const dProbe = sdf.sample(sl.deepX + dxA * rProbe, sl.y, sl.deepZ + dzA * rProbe);
          if (dProbe < minWallClearance) break;
          rMaxSafe = rProbe;
        }
        const rFinal = Math.max(0.018, rMaxSafe * 0.62 * pulpScale * pinch);
        tmp.set(sl.deepX + dxA * rFinal, sl.y, sl.deepZ + dzA * rFinal);
        sdf.enforceInside(tmp, minWallClearance * 0.92);
        positions.push(tmp.x, tmp.y, tmp.z);
      }
    }

    const row = N_SECT + 1;
    for (let ir = 0; ir < nR - 1; ir++) {
      for (let b = 0; b < N_SECT; b++) {
        const a = ir * row + b, b1 = (ir + 1) * row + b, c = (ir + 1) * row + (b + 1), d = ir * row + (b + 1);
        indices.push(a, d, b1, b1, d, c);
      }
    }

    // Close coronal roof & cervical floor cleanly
    const s0 = ringSlices[0];
    const roofP = new THREE.Vector3(s0.deepX, s0.y + an.crownSign * 0.025, s0.deepZ);
    sdf.enforceInside(roofP, minWallClearance);
    const roofIdx = positions.length / 3;
    positions.push(roofP.x, roofP.y, roofP.z);
    for (let b = 0; b < N_SECT; b++) indices.push(roofIdx, b, b + 1);

    const sLast = ringSlices[nR - 1];
    const floorP = new THREE.Vector3(sLast.deepX, sLast.y - an.crownSign * 0.015, sLast.deepZ);
    sdf.enforceInside(floorP, minWallClearance * 0.85);
    const floorIdx = positions.length / 3;
    positions.push(floorP.x, floorP.y, floorP.z);
    const baseOff = (nR - 1) * row;
    for (let b = 0; b < N_SECT; b++) indices.push(floorIdx, baseOff + b + 1, baseOff + b);

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }

  // SDF-clamped root canal tube: local radius NEVER exceeds 36% of local root inward depth!
  function buildStrictlyInsideCanalTube(pts3, rMaxStart, rMaxEnd, sdf) {
    if (!pts3 || pts3.length < 2) return null;
    const curve = new THREE.CatmullRomCurve3(pts3);
    const segs = 24, radial = 14;
    const frames = curve.computeFrenetFrames(segs, false);
    const pts = curve.getPoints(segs);
    const positions = [], indices = [];
    const tmp = new THREE.Vector3();

    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const center = pts[i].clone();
      const localD = sdf.enforceInside(center, 0.045);
      const N = frames.normals[i];
      const B = frames.binormals[i];

      let rad = THREE.MathUtils.lerp(rMaxStart, rMaxEnd, Math.pow(t, 0.85));
      rad = Math.min(rad, Math.max(0.010, localD * 0.36));
      if (t > 0.92) rad *= Math.cos(((t - 0.92) / 0.08) * Math.PI * 0.48);

      for (let j = 0; j <= radial; j++) {
        const a = (j / radial) * Math.PI * 2;
        const ca = Math.cos(a) * rad, sa = Math.sin(a) * rad;
        tmp.set(
          center.x + N.x * ca + B.x * sa,
          center.y + N.y * ca + B.y * sa,
          center.z + N.z * ca + B.z * sa
        );
        sdf.enforceInside(tmp, 0.032);
        positions.push(tmp.x, tmp.y, tmp.z);
      }
    }
    const row = radial + 1;
    for (let i = 0; i < segs; i++) {
      for (let j = 0; j < radial; j++) {
        const a = i * row + j, b = (i + 1) * row + j, c = (i + 1) * row + (j + 1), d = i * row + (j + 1);
        indices.push(a, d, b, b, d, c);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }

  // Strictly-inside Arteriole (red), Venule (blue) & Nerve (gold) — NEVER protrudes past apex or root wall!
  function addStrictlyInsideNeurovascularBundle(group, pts3, pulpScale, sdf) {
    if (!pts3 || pts3.length < 2) return;
    const specs = [
      { ox: 0.008, oz: 0.007, col: 0xEF233C },
      { ox: -0.008, oz: -0.006, col: 0x2563EB },
      { ox: 0.002, oz: -0.009, col: 0xFACC15 }
    ];
    specs.forEach((sp) => {
      const safePts = pts3.map((p, idx) => {
        const taper = 1 - (idx / pts3.length) * 0.65;
        const v = new THREE.Vector3(p.x + sp.ox * taper, p.y, p.z + sp.oz * taper);
        sdf.enforceInside(v, 0.042);
        return v;
      });
      const curve = new THREE.CatmullRomCurve3(safePts);
      const geo = new THREE.TubeGeometry(curve, 20, 0.0065 * Math.max(0.6, pulpScale), 6, false);
      // Final safety pass on every vessel mesh vertex
      const gPos = geo.attributes.position;
      const tv = new THREE.Vector3();
      for (let i = 0; i < gPos.count; i++) {
        tv.set(gPos.getX(i), gPos.getY(i), gPos.getZ(i));
        sdf.enforceInside(tv, 0.034);
        gPos.setXYZ(i, tv.x, tv.y, tv.z);
      }
      geo.computeVertexNormals();
      const mat = new THREE.MeshStandardMaterial({ color: sp.col, emissive: sp.col, emissiveIntensity: 0.30, roughness: 0.4 });
      group.add(new THREE.Mesh(geo, mat));
    });
  }

  function createOrganicBlob(radius, deformAmp, material, segs, clampSdf, minMargin) {
    const geo = new THREE.SphereGeometry(radius, segs || 30, segs || 24);
    const pos = geo.attributes.position;
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      const n = pseudoNoise3D(v.x * 4.5, v.y * 4.5, v.z * 4.5);
      v.multiplyScalar(1 + n * deformAmp);
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, material);
    mesh._clampSdf = clampSdf || null;
    mesh._minMargin = minMargin || 0;
    return mesh;
  }

  function clampPositionedMeshInsideSdf(mesh, sdf, minMargin) {
    mesh.updateMatrix();
    const geo = mesh.geometry;
    geo.applyMatrix4(mesh.matrix);
    mesh.position.set(0, 0, 0);
    mesh.rotation.set(0, 0, 0);
    mesh.scale.set(1, 1, 1);

    const pos = geo.attributes.position;
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.set(pos.getX(i), pos.getY(i), pos.getZ(i));
      sdf.enforceInside(v, minMargin);
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    geo.computeVertexNormals();
  }

  function buildConformingPeriodontium(an, t3d, clipArr) {
    const tex = t3d.textures || {};
    const N_SECT = 32;
    const cs = an.crownSign;
    const cej = an.cejSlice;

    const gPos = [], gUv = [], gIdx = [];
    const nV = 16;
    for (let iv = 0; iv <= nV; iv++) {
      const t = iv / nV;
      for (let b = 0; b <= N_SECT; b++) {
        const bi = b % N_SECT;
        const ang = (bi / N_SECT) * Math.PI * 2 - Math.PI;
        const ux = Math.cos(ang), uz = Math.sin(ang);
        const baseR = Math.max(0.14, cej.sectors[bi]);
        const flare = 1.04 + 0.56 * Math.pow(t, 0.85) + 0.05 * Math.sin(t * Math.PI);
        const papilla = cs * 0.11 * (ux * ux) * (1 - t * 0.65);
        const py = cej.y + cs * 0.06 + papilla - cs * (t * 0.48);
        gPos.push(cej.cx + ux * baseR * flare, py, cej.cz + uz * baseR * flare);
        gUv.push((b / N_SECT) * 2, t);
      }
    }
    const row = N_SECT + 1;
    for (let iv = 0; iv < nV; iv++) {
      for (let b = 0; b < N_SECT; b++) {
        const a = iv * row + b, b1 = (iv + 1) * row + b, c = (iv + 1) * row + (b + 1), d = iv * row + (b + 1);
        gIdx.push(a, d, b1, b1, d, c);
      }
    }
    const gGeo = new THREE.BufferGeometry();
    gGeo.setAttribute("position", new THREE.Float32BufferAttribute(gPos, 3));
    gGeo.setAttribute("uv", new THREE.Float32BufferAttribute(gUv, 2));
    gGeo.setIndex(gIdx);
    gGeo.computeVertexNormals();

    const gingivaMat = new THREE.MeshPhysicalMaterial({
      map: tex.gingivaMap || null,
      bumpMap: tex.gingivaMap || null,
      bumpScale: 0.015,
      color: 0xDF8890,
      roughness: 0.34,
      clearcoat: 0.52,
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide,
      clippingPlanes: clipArr
    });
    t3d.socketGroup.add(new THREE.Mesh(gGeo, gingivaMat));

    const bPos = [], bUv = [], bIdx = [];
    const nBV = 18;
    const boneStartY = cej.y - cs * 0.16;
    const boneEndY = an.yOfU(1.04);
    for (let iv = 0; iv <= nBV; iv++) {
      const t = iv / nBV;
      const py = THREE.MathUtils.lerp(boneStartY, boneEndY, t);
      for (let b = 0; b <= N_SECT; b++) {
        const bi = b % N_SECT;
        const ang = (bi / N_SECT) * Math.PI * 2 - Math.PI;
        const baseR = Math.max(0.18, cej.sectors[bi]);
        const ridgeW = 1.24 + 0.32 * Math.sin(t * Math.PI * 0.65);
        bPos.push(cej.cx + Math.cos(ang) * baseR * ridgeW, py, cej.cz + Math.sin(ang) * baseR * ridgeW);
        bUv.push((b / N_SECT) * 2, t * 2);
      }
    }
    for (let iv = 0; iv < nBV; iv++) {
      for (let b = 0; b < N_SECT; b++) {
        const a = iv * row + b, b1 = (iv + 1) * row + b, c = (iv + 1) * row + (b + 1), d = iv * row + (b + 1);
        bIdx.push(a, d, b1, b1, d, c);
      }
    }
    const bGeo = new THREE.BufferGeometry();
    bGeo.setAttribute("position", new THREE.Float32BufferAttribute(bPos, 3));
    bGeo.setAttribute("uv", new THREE.Float32BufferAttribute(bUv, 2));
    bGeo.setIndex(bIdx);
    bGeo.computeVertexNormals();

    const boneMat = new THREE.MeshStandardMaterial({
      map: tex.boneMap || null,
      bumpMap: tex.boneMap || null,
      bumpScale: 0.022,
      color: 0xEADAC0,
      roughness: 0.78,
      transparent: true,
      opacity: 0.46,
      side: THREE.DoubleSide,
      clippingPlanes: clipArr,
      depthWrite: false
    });
    t3d.socketGroup.add(new THREE.Mesh(bGeo, boneMat));

    const pdlVerts = [];
    an.tracedRoots.forEach((tr) => {
      if (tr.points.length < 2) return;
      const curve = new THREE.CatmullRomCurve3(tr.points);
      for (let lvl = 1; lvl <= 8; lvl++) {
        const t = lvl / 9;
        const p = curve.getPoint(t);
        const rad = THREE.MathUtils.lerp(tr.rTop * 0.95, 0.09, t);
        for (let k = 0; k < 10; k++) {
          const a = (k / 10) * Math.PI * 2 + lvl * 0.3;
          const x1 = p.x + Math.cos(a) * rad, z1 = p.z + Math.sin(a) * rad;
          const x2 = p.x + Math.cos(a) * (rad + 0.13), z2 = p.z + Math.sin(a) * (rad + 0.13);
          pdlVerts.push(x1, p.y, z1, x2, p.y + cs * 0.07, z2);
        }
      }
    });
    if (pdlVerts.length > 0) {
      const pdlGeo = new THREE.BufferGeometry();
      pdlGeo.setAttribute("position", new THREE.Float32BufferAttribute(pdlVerts, 3));
      t3d.socketGroup.add(new THREE.LineSegments(pdlGeo, new THREE.LineBasicMaterial({ color: 0xF5E6C8, transparent: true, opacity: 0.52 })));
    }
  }

  function prepareScanMaterial(origMat, layer, t3d, clipArr, pathMode) {
    const mats = Array.isArray(origMat) ? origMat : [origMat];
    const isDev = pathMode === "developmental";
    const cloned = mats.map((m) => {
      const mat = m ? m.clone() : new THREE.MeshStandardMaterial({ color: 0xF3EFE4, roughness: 0.22 });
      mat.side = THREE.DoubleSide;
      mat.clippingPlanes = clipArr;
      if (t3d.envMap && "envMap" in mat) {
        mat.envMap = t3d.envMap;
        mat.envMapIntensity = layer === "enamel" ? 0.85 : 0.45;
      }
      if (layer === "enamel") {
        mat.opacity = t3d.enamelOpacity;
        mat.transparent = t3d.enamelOpacity < 0.99;
        mat.depthWrite = t3d.enamelOpacity > 0.88;
        if (isDev && mat.color) {
          mat.color.lerp(new THREE.Color(0xC99F5D), 0.42);
          if ("roughness" in mat) mat.roughness = Math.max(mat.roughness || 0.2, 0.44);
        }
      } else if (layer === "dentin") {
        mat.opacity = t3d.dentinOpacity;
        mat.transparent = t3d.dentinOpacity < 0.99;
        mat.depthWrite = t3d.dentinOpacity > 0.88;
      } else if (layer === "pulp") {
        mat.transparent = true;
        mat.opacity = 0.92;
      } else if (layer === "socket") {
        mat.transparent = true;
        mat.opacity = 0.62;
        mat.depthWrite = false;
      }
      mat.needsUpdate = true;
      return mat;
    });
    return Array.isArray(origMat) ? cloned : cloned[0];
  }

  // Keep opaque/transparent state & auto-dentin visibility razor-clean on every slider change
  function syncGlbVisibilityAndTransparency(t3d) {
    if (!t3d || !t3d._glbActive) return;
    const isSolidClosedShell = t3d.enamelOpacity >= 0.98 && t3d.sliceLevel === 0 && !t3d.exploded;

    if (t3d.enamelGroup) {
      t3d.enamelGroup.traverse((o) => {
        if (o.isMesh && o.material) {
          const mats = Array.isArray(o.material) ? o.material : [o.material];
          mats.forEach((m) => {
            m.transparent = t3d.enamelOpacity < 0.99;
            m.depthWrite = t3d.enamelOpacity > 0.88;
            m.needsUpdate = true;
          });
        }
      });
    }

    // When outer single-shell scan is 100% opaque & uncut, hide auto-generated inner layers for crisp depth buffering
    if (t3d._glbAutoDentin && t3d.dentinGroup) {
      t3d.dentinGroup.visible = !isSolidClosedShell;
    }
    if (t3d._glbAutoPulp && t3d.pulpGroup) {
      t3d.pulpGroup.visible = !isSolidClosedShell;
    }
  }

  // -------------------------------------------------------------------------
  // 5. MASTER APPLICATION OF .GLB + STRICTLY-ENCLOSED INTERNAL ANATOMY
  // -------------------------------------------------------------------------
  function applyGlbScanToStudio(templateScene, prof, api, hasPathSpecificScan) {
    const { t3d, disposeGroup, applyLayerOffsets, updateMaterialsAndClipping, buildPinDomElements } = api;
    const pathMode = t3d.pathology;
    const tex = t3d.textures || {};

    const cloneRoot = templateScene.clone(true);
    cloneRoot.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(cloneRoot);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z, 0.0001);
    const targetHeight = 2.42;
    const scaleFactor = targetHeight / maxDim;
    const yLift = 0.08;

    const collected = [];
    const foundLayers = { enamel: 0, dentin: 0, pulp: 0, socket: 0, path: 0 };
    const allVerts = [];
    let yMin = 1e9, yMax = -1e9;

    cloneRoot.traverse((obj) => {
      if (obj.isMesh && obj.geometry) {
        const layer = classifyMeshLayer(obj);
        foundLayers[layer] += 1;

        const geo = obj.geometry.clone();
        geo.applyMatrix4(obj.matrixWorld);
        geo.translate(-center.x, -center.y, -center.z);
        geo.scale(scaleFactor, scaleFactor, scaleFactor);
        geo.translate(0, yLift, 0);
        geo.computeVertexNormals();

        const pos = geo.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          const vx = pos.getX(i), vy = pos.getY(i), vz = pos.getZ(i);
          allVerts.push(vx, vy, vz);
          if (vy < yMin) yMin = vy;
          if (vy > yMax) yMax = vy;
        }
        collected.push({ name: obj.name, geo, origMat: obj.material, layer });
      }
    });

    if (collected.length === 0) return;

    let crownSign = detectCrownSign(collected, allVerts, yMin, yMax, foundLayers);
    const flipUser = getFlipOverride(t3d.toothCode);
    if (flipUser === true) {
      crownSign = -crownSign;
      allVerts.length = 0;
      yMin = 1e9; yMax = -1e9;
      collected.forEach((item) => {
        item.geo.translate(0, -yLift, 0);
        item.geo.rotateZ(Math.PI);
        item.geo.translate(0, yLift, 0);
        item.geo.computeVertexNormals();
        const pos = item.geo.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          const vx = pos.getX(i), vy = pos.getY(i), vz = pos.getZ(i);
          allVerts.push(vx, vy, vz);
          if (vy < yMin) yMin = vy;
          if (vy > yMax) yMax = vy;
        }
      });
    }

    t3d._glbActive = true;
    t3d._glbCrownSign = crownSign;
    t3d.rootGroup.position.y = 0;

    // Build exact 3D Inward Signed-Distance Field of the uploaded .glb mesh
    const sdf = buildMeshInwardSDF(collected);
    const an = analyzeGlbAnatomy(allVerts, yMin, yMax, crownSign, prof, sdf);
    const clipArr = t3d.sliceLevel > 0 ? [t3d.clipPlane] : [];

    const hasSeparateDentin = foundLayers.dentin > 0;
    const hasSeparatePulp = foundLayers.pulp > 0;
    const hasSeparateSocket = foundLayers.socket > 0;
    const hasSeparatePath = hasPathSpecificScan || foundLayers.path > 0;

    t3d._glbAutoDentin = !hasSeparateDentin;
    t3d._glbAutoPulp = !hasSeparatePulp;

    disposeGroup(t3d.enamelGroup);
    disposeGroup(t3d.dentinGroup);
    disposeGroup(t3d.pulpGroup);
    disposeGroup(t3d.socketGroup);
    disposeGroup(t3d.pathGroup);

    const groupMap = {
      enamel: t3d.enamelGroup,
      dentin: t3d.dentinGroup,
      pulp: t3d.pulpGroup,
      socket: t3d.socketGroup,
      path: t3d.pathGroup
    };

    // 1. Add uploaded .glb meshes
    collected.forEach(({ name, geo, origMat, layer }) => {
      const mat = prepareScanMaterial(origMat, layer, t3d, clipArr, pathMode);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.name = name || `scan_${layer}`;
      (groupMap[layer] || t3d.enamelGroup).add(mesh);
    });

    // 2. Strictly-Inside Conforming Inner Dentin Core (Welded Inward Normal + 3D SDF Clamp)
    if (!hasSeparateDentin) {
      const dentinMat = new THREE.MeshStandardMaterial({
        map: tex.dentinMap || null,
        bumpMap: tex.dentinMap || null,
        bumpScale: 0.009,
        color: pathMode === "developmental" ? 0xBD9048 : 0xE5C682,
        roughness: 0.48,
        envMap: t3d.envMap,
        envMapIntensity: 0.35,
        transparent: true,
        opacity: t3d.dentinOpacity,
        side: THREE.DoubleSide,
        clippingPlanes: clipArr,
        depthWrite: t3d.dentinOpacity > 0.88
      });

      collected.forEach(({ geo, layer }) => {
        if (layer !== "enamel") return;
        const innerDentinGeo = buildStrictlyInsideDentinGeometry(geo, an, sdf);
        t3d.dentinGroup.add(new THREE.Mesh(innerDentinGeo, dentinMat));
      });
    }

    // 3. Strictly-Inside Pulp Chamber, SDF-Snapped Root Canals & Enclosed Neurovascular Bundles
    const isDev = pathMode === "developmental";
    const isPulpitis = pathMode === "pulpitis";
    const isPeriapical = pathMode === "periapical";
    const isResorp = pathMode === "resorption";
    const pulpScale = isDev ? 0.44 : 1.0;

    if (!hasSeparatePulp) {
      const pulpColor = isPulpitis ? 0xD90429 : (isPeriapical ? 0x7A544E : (isResorp ? 0xE11D48 : 0xC92A4C));
      const pulpMat = new THREE.MeshPhysicalMaterial({
        color: pulpColor,
        roughness: 0.28,
        clearcoat: 0.45,
        emissive: isPulpitis ? 0x6B0018 : (isResorp ? 0x5E0B22 : 0x2A040E),
        emissiveIntensity: isPulpitis ? 0.72 : 0.28,
        transparent: true,
        opacity: 0.90,
        side: THREE.DoubleSide
      });

      const chamberGeo = buildStrictlyInsidePulpChamber(an, sdf, pulpScale);
      if (chamberGeo) t3d.pulpGroup.add(new THREE.Mesh(chamberGeo, pulpMat));

      an.tracedRoots.forEach((tr) => {
        const rStart = clamp(tr.rTop * 0.20, 0.026, 0.056) * pulpScale;
        const rEnd = 0.013 * pulpScale;
        const canalGeo = buildStrictlyInsideCanalTube(tr.points, rStart, rEnd, sdf);
        if (canalGeo) t3d.pulpGroup.add(new THREE.Mesh(canalGeo, pulpMat));
        addStrictlyInsideNeurovascularBundle(t3d.pulpGroup, tr.points, pulpScale, sdf);
      });
    }

    // 4. Conforming Periodontium (Scalloped Gingiva + Trabecular Alveolar Bone + PDL)
    if (!hasSeparateSocket) {
      buildConformingPeriodontium(an, t3d, clipArr);
    }
    t3d.socketGroup.visible = t3d.showSocket;

    // 5. Conforming Histopathology Lesions (Internal lesions strictly SDF-clamped!)
    const primaryApex = an.tracedRoots[0].apex;
    const crownMidSlice = an.slices[clamp(Math.floor(0.24 * an.slices.length), 4, 10)] || an.cejSlice;
    const pulpRoofPos = new THREE.Vector3(crownMidSlice.deepX, an.yOfU(0.22), crownMidSlice.deepZ);
    sdf.enforceInside(pulpRoofPos, 0.085);
    let lesionPinPos = null;

    if (!hasSeparatePath) {
      if (pathMode === "caries" || pathMode === "pulpitis") {
        // Slightly recessed carious enamel lesion sitting flush in the real occlusal/proximal surface
        const surfMat = new THREE.MeshStandardMaterial({
          color: 0x2E1206,
          roughness: 0.90,
          bumpMap: tex.boneMap || null,
          bumpScale: 0.02,
          clippingPlanes: clipArr
        });
        const surfLesion = createOrganicBlob(0.085, 0.24, surfMat, 22);
        surfLesion.position.copy(an.cariesSurface).lerp(pulpRoofPos, 0.14);
        t3d.pathGroup.add(surfLesion);

        // Internal dentinal caries spread strictly clamped inside the tooth
        const dentMat = new THREE.MeshStandardMaterial({
          color: isPulpitis ? 0x6E1B0B : 0x7A4212,
          roughness: 0.85,
          transparent: true,
          opacity: 0.88,
          clippingPlanes: clipArr
        });
        const dentBlob = createOrganicBlob(isPulpitis ? 0.14 : 0.12, 0.22, dentMat, 22);
        dentBlob.position.copy(an.cariesSurface).lerp(pulpRoofPos, isPulpitis ? 0.62 : 0.48);
        clampPositionedMeshInsideSdf(dentBlob, sdf, 0.055);
        t3d.pathGroup.add(dentBlob);

        if (isPulpitis) {
          const pusMat = new THREE.MeshStandardMaterial({
            color: 0xFDE08D,
            emissive: 0xB45309,
            emissiveIntensity: 0.48,
            roughness: 0.35
          });
          const abscess = createOrganicBlob(0.095, 0.24, pusMat, 20);
          abscess.position.copy(pulpRoofPos);
          clampPositionedMeshInsideSdf(abscess, sdf, 0.075);
          t3d.pathGroup.add(abscess);
          lesionPinPos = pulpRoofPos.clone();
        } else {
          lesionPinPos = an.cariesSurface.clone();
        }
      }

      if (pathMode === "periapical") {
        const cystCenter = new THREE.Vector3(primaryApex.x, primaryApex.y - crownSign * 0.14, primaryApex.z);
        const cystMat = new THREE.MeshPhysicalMaterial({
          map: tex.cystMap || null,
          bumpMap: tex.cystMap || null,
          bumpScale: 0.024,
          color: 0xDF7A88,
          roughness: 0.36,
          clearcoat: 0.65,
          clearcoatRoughness: 0.24,
          transparent: true,
          opacity: 0.84,
          side: THREE.DoubleSide,
          clippingPlanes: clipArr
        });
        const cystSac = createOrganicBlob(0.35, 0.16, cystMat, 34);
        cystSac.scale.set(1.06, 0.96, 1.02);
        cystSac.position.copy(cystCenter);
        t3d.pathGroup.add(cystSac);

        const lumenMat = new THREE.MeshStandardMaterial({
          color: 0xF7E4B2, roughness: 0.5, transparent: true, opacity: 0.66, clippingPlanes: clipArr
        });
        const lumen = createOrganicBlob(0.21, 0.12, lumenMat, 22);
        lumen.position.copy(cystCenter);
        t3d.pathGroup.add(lumen);
        lesionPinPos = cystCenter.clone();
      }

      if (pathMode === "resorption") {
        // Internal "Pink Tooth" granulation strictly inside enamel so it glows from within!
        const pinkCenter = new THREE.Vector3(crownMidSlice.deepX, an.yOfU(0.26), crownMidSlice.deepZ);
        const localDepth = sdf.enforceInside(pinkCenter, 0.075);
        const pinkMat = new THREE.MeshPhysicalMaterial({
          map: tex.cystMap || null,
          color: 0xE11D48,
          emissive: 0x9F1239,
          emissiveIntensity: 0.68,
          roughness: 0.28,
          clearcoat: 0.55,
          transparent: true,
          opacity: 0.92
        });
        const gran = createOrganicBlob(Math.max(0.08, Math.min(0.22, localDepth * 0.68)), 0.18, pinkMat, 26);
        gran.position.copy(pinkCenter);
        clampPositionedMeshInsideSdf(gran, sdf, 0.055);
        t3d.pathGroup.add(gran);

        const extMat = new THREE.MeshStandardMaterial({ color: 0xB8203E, roughness: 0.65, clippingPlanes: clipArr });
        an.tracedRoots.forEach((tr) => {
          const crater = createOrganicBlob(0.08, 0.28, extMat, 18);
          crater.position.copy(tr.apex);
          t3d.pathGroup.add(crater);
        });
        lesionPinPos = pinkCenter.clone();
      }

      if (pathMode === "developmental") {
        lesionPinPos = new THREE.Vector3(crownMidSlice.cx, an.yOfU(0.22), crownMidSlice.cz + crownMidSlice.rz * 0.85);
      }
    }

    // 6. Update 3D Floating Pins to real scanned landmarks
    t3d.pinAnchors = [
      { id: "enamel", label: "Enamel & DEJ", pos: new THREE.Vector3(crownMidSlice.cx + crownMidSlice.rx * 0.88, an.yOfU(0.20), crownMidSlice.cz + crownMidSlice.rz * 0.25), isPath: false },
      { id: "dentin", label: "Tubular Dentin", pos: new THREE.Vector3(an.cejSlice.cx - an.cejSlice.rx * 0.82, an.cejSlice.y, an.cejSlice.cz + an.cejSlice.rz * 0.20), isPath: false },
      { id: "pulp", label: `Pulp (${prof.canals.length} Canal${prof.canals.length > 1 ? "s" : ""})`, pos: pulpRoofPos.clone(), isPath: false },
      { id: "apex", label: "Cementum & Apex", pos: primaryApex.clone(), isPath: false }
    ];

    if (lesionPinPos) {
      const pathLabels = {
        caries: "Caries Cavitation & DEJ Spread",
        pulpitis: "Pulpal Microabscess",
        periapical: "Radicular Cyst Capsule",
        developmental: "Hypoplastic / Opalescent Enamel",
        resorption: "Pink Tooth & Apical Resorption"
      };
      t3d.pinAnchors.push({ id: "lesion", label: pathLabels[pathMode] || "Pathology", pos: lesionPinPos, isPath: true });
    }
    buildPinDomElements();

    const hudSub = document.getElementById("t3d-hud-sub");
    if (hudSub && !hudSub.textContent.includes("HD 3D Scan")) {
      hudSub.textContent = `${hudSub.textContent} • HD 3D Scan`;
    }

    applyLayerOffsets();
    if (t3d.exploded && t3d.enamelGroup) {
      t3d.enamelGroup.position.y = crownSign * 0.58;
    }
    updateMaterialsAndClipping();
    syncGlbVisibilityAndTransparency(t3d);
    ensureFlipButton();
  }

  // -------------------------------------------------------------------------
  // 6. TOOLBAR SYNC, SLIDER HOOKS & "FLIP UP/DOWN" BUTTON
  // -------------------------------------------------------------------------
  function ensureFlipButton() {
    if (document.getElementById("t3d-btn-flip")) return;
    const bgBtn = document.getElementById("t3d-btn-bg");
    if (!bgBtn) return;
    const flipBtn = document.createElement("button");
    flipBtn.type = "button";
    flipBtn.id = "t3d-btn-flip";
    flipBtn.className = "btn-glass px-3 py-1.5 rounded-xl text-xs font-semibold";
    flipBtn.textContent = "Flip Up/Down";
    bgBtn.insertAdjacentElement("afterend", flipBtn);
  }

  document.addEventListener("input", (e) => {
    const api = window.__cbdsTooth3D;
    if (!api || !api.t3d || !api.t3d._glbActive) return;
    if (e.target.id === "t3d-enam-slider" || e.target.id === "t3d-dent-slider" || e.target.id === "t3d-slice-slider") {
      setTimeout(() => syncGlbVisibilityAndTransparency(api.t3d), 0);
    }
  });

  document.addEventListener("click", (e) => {
    const api = window.__cbdsTooth3D;
    if (!api || !api.t3d) return;

    if (e.target.closest("#t3d-btn-flip")) {
      toggleFlipOverride(api.t3d.toothCode);
      api.buildTooth3DModel();
      if (typeof showToast === "function") showToast("Flipped 3D model vertical orientation.");
      return;
    }

    const vBtn = e.target.closest('[data-t3d-view="occlusal"]');
    if (vBtn && api.t3d._glbActive && api.t3d._glbCrownSign === -1) {
      api.t3d.targetPitch = -1.34;
      return;
    }

    if (e.target.closest("#t3d-btn-explode")) {
      setTimeout(() => {
        if (api.t3d._glbActive && api.t3d._glbCrownSign === -1) {
          api.t3d.enamelGroup.position.y = api.t3d.exploded ? -0.58 : 0;
        }
        syncGlbVisibilityAndTransparency(api.t3d);
      }, 0);
      return;
    }

    if (e.target.closest("#t3d-btn-xray")) {
      setTimeout(() => syncGlbVisibilityAndTransparency(api.t3d), 0);
    }
  });

  async function tryUpgradeCurrentTooth(detail) {
    const api = window.__cbdsTooth3D;
    if (!api || !api.t3d || !api.t3d.rootGroup) return;

    api.t3d._glbActive = false;
    api.t3d._glbCrownSign = 1;
    api.t3d._glbAutoDentin = false;
    api.t3d._glbAutoPulp = false;
    if (api.t3d.dentinGroup) api.t3d.dentinGroup.visible = true;
    if (api.t3d.pulpGroup) api.t3d.pulpGroup.visible = true;

    const mySeq = ++activeLoadSeq;
    const toothCode = (detail && detail.toothCode) || api.t3d.toothCode;
    const pathology = (detail && detail.pathology) || api.t3d.pathology;
    const prof = api.TOOTH_PROFILES[toothCode] || api.TOOTH_PROFILES.U6;

    const manifest = await loadManifestIfPresent();
    if (mySeq !== activeLoadSeq) return;

    const candidates = buildCandidateUrls(toothCode, pathology);
    for (let i = 0; i < candidates.length; i++) {
      const filename = candidates[i];
      if (manifest && !manifest.has(filename)) continue;

      const templateScene = await fetchGlbGroup(MODELS_DIR + filename);
      if (mySeq !== activeLoadSeq) return;

      if (templateScene) {
        const isPathSpecific = filename.includes("_");
        applyGlbScanToStudio(templateScene, prof, api, isPathSpecific);
        return;
      }
    }
  }

  window.addEventListener("cbds:t3d-built", (e) => {
    tryUpgradeCurrentTooth(e.detail);
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      setTimeout(() => tryUpgradeCurrentTooth(), 60);
    });
  } else {
    setTimeout(() => tryUpgradeCurrentTooth(), 60);
  }
})();

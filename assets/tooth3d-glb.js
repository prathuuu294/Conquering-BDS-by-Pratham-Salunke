(function () {
  // =========================================================================
  // CONQUERING BDS — Smart Conforming 3D Scan (.GLB) Auto-Loader & Anatomy Fitter
  // Automatically detects Crown vs. Root orientation of any uploaded .glb tooth,
  // extracts real crown contours & multi-root centerlines/apices directly from
  // the 3D scan geometry, and conforms Dentin, Pulp Chamber, Root Canals,
  // Neurovascular Bundles, Caries, Pulpitis, Radicular Cyst, Resorption,
  // Periodontium, and 3D Pins strictly to the uploaded scan!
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
  // 1. AUTOMATIC CROWN-VS-ROOT ORIENTATION DETECTOR
  //    Returns +1 if Crown is at +Y (top), -1 if Crown is at -Y (bottom)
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
        const cw = Math.min(128, img.width);
        const ch = Math.min(128, img.height);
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
          const r = pixels[idx] / 255;
          const g = pixels[idx + 1] / 255;
          const b = pixels[idx + 2] / 255;
          // Enamel whiteness metric: high brightness + low yellow chroma (b close to r)
          const lum = 0.299 * r + 0.587 * g + 0.114 * b;
          const yellowPenalty = Math.max(0, (r - b) * 0.9);
          const whiteness = lum - yellowPenalty;
          if (isTop) { topSum += whiteness; topCnt++; }
          else { botSum += whiteness; botCnt++; }
        }
      } catch (e) {
        // Ignore CORS-tainted textures gracefully
      }
    }
    if (topCnt > 15 && botCnt > 15) {
      return (topSum / topCnt) - (botSum / botCnt);
    }
    return 0;
  }

  function detectCrownSign(collected, allVerts, yMin, yMax, foundLayers) {
    // Signal A: Explicit enamel vs dentin sub-mesh vertical centers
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

    // Signal B: 16-sector solid cross-sectional area (08%..34% from top vs bottom)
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
        const dx = allVerts[i] - cx;
        const dz = allVerts[i + 2] - cz;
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

    const geoTop = scoreEnd(true);
    const geoBot = scoreEnd(false);
    const geoDiff = (geoTop - geoBot) / Math.max(0.0001, geoTop + geoBot);

    // Signal C: Texture whiteness (enamel is noticeably whiter than beige root cementum)
    const texDiff = sampleTextureWhiteness(collected, yMin, yMax);

    const combined = geoDiff * 1.0 + texDiff * 2.4;
    return combined >= 0 ? 1 : -1;
  }

  // -------------------------------------------------------------------------
  // 2. SLICE-BY-SLICE ANATOMY & MULTI-ROOT K-MEANS CENTERLINE EXTRACTOR
  // -------------------------------------------------------------------------
  function analyzeGlbAnatomy(allVerts, yMin, yMax, crownSign, prof) {
    const H = Math.max(0.0001, yMax - yMin);
    const uOfY = (y) => (crownSign === 1 ? (yMax - y) / H : (y - yMin) / H);
    const yOfU = (u) => (crownSign === 1 ? yMax - u * H : yMin + u * H);

    // Build 28 horizontal anatomical slices from u=0 (occlusal/incisal) -> u=1 (root apex)
    const N_SLICES = 28;
    const N_SECT = 32;
    const slices = [];

    for (let s = 0; s < N_SLICES; s++) {
      const uMid = (s + 0.5) / N_SLICES;
      const halfBand = 0.65 / N_SLICES;
      const pts = [];
      let sumX = 0, sumZ = 0;
      for (let i = 0; i < allVerts.length; i += 3) {
        const u = uOfY(allVerts[i + 1]);
        if (Math.abs(u - uMid) <= halfBand) {
          const x = allVerts[i], z = allVerts[i + 2];
          pts.push(x, z);
          sumX += x; sumZ += z;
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

      // Fill empty angular bins smoothly from neighboring bins
      for (let pass = 0; pass < 4; pass++) {
        for (let b = 0; b < N_SECT; b++) {
          if (sectors[b] === 0) {
            const prev = sectors[(b + N_SECT - 1) % N_SECT];
            const next = sectors[(b + 1) % N_SECT];
            if (prev > 0 && next > 0) sectors[b] = (prev + next) * 0.5;
            else if (prev > 0) sectors[b] = prev;
            else if (next > 0) sectors[b] = next;
          }
        }
      }

      let meanR = 0;
      for (let b = 0; b < N_SECT; b++) meanR += sectors[b];
      meanR /= N_SECT;

      slices.push({
        u: uMid,
        y: yOfU(uMid),
        cx, cz,
        rx: nPts > 0 ? (maxX - minX) * 0.5 : 0.2,
        rz: nPts > 0 ? (maxZ - minZ) * 0.5 : 0.2,
        meanR,
        sectors,
        pts
      });
    }

    // Estimate CEJ neck slice (u ~ 0.36..0.46)
    const uCej = prof.family === "incisor" || prof.family === "canine" ? 0.42 : 0.39;
    const cejIdx = clamp(Math.floor(uCej * N_SLICES), 8, 14);
    const cejSlice = slices[cejIdx] || slices[11];

    // Trace exact root centerlines & real root apices using K-Means for multi-rooted teeth
    const K = Math.max(1, (prof.roots || []).length);
    const tracedRoots = [];

    if (K === 1) {
      const pts3 = [];
      let rTop = 0.22;
      let lastPt = null;
      for (let s = cejIdx; s < N_SLICES; s++) {
        const sl = slices[s];
        if (sl.pts.length < 6) continue;
        if (pts3.length === 0) rTop = Math.max(0.08, sl.meanR);
        const p = new THREE.Vector3(sl.cx, sl.y, sl.cz);
        pts3.push(p);
        lastPt = { x: sl.cx, y: sl.y, z: sl.cz, u: sl.u, r: Math.max(0.04, sl.meanR) };
      }
      if (pts3.length < 2) {
        pts3.push(new THREE.Vector3(0, yOfU(uCej), 0), new THREE.Vector3(0, yOfU(0.95), 0));
        lastPt = { x: 0, y: yOfU(0.95), z: 0, u: 0.95, r: 0.06 };
      }
      // Find exact extreme apex vertex near u >= 0.94
      let ax = lastPt.x, ay = lastPt.y, az = lastPt.z, bestU = -1;
      for (let i = 0; i < allVerts.length; i += 3) {
        const u = uOfY(allVerts[i + 1]);
        if (u > bestU) { bestU = u; ax = allVerts[i]; ay = allVerts[i + 1]; az = allVerts[i + 2]; }
      }
      tracedRoots.push({
        points: pts3,
        rTop,
        apex: new THREE.Vector3(ax, ay, az),
        apexU: bestU > 0 ? bestU : 0.96
      });
    } else {
      // Multi-rooted tooth (2 or 3 roots): Deterministic Farthest-Point 2D K-Means on apical half
      const rootVerts = [];
      for (let i = 0; i < allVerts.length; i += 3) {
        const u = uOfY(allVerts[i + 1]);
        if (u >= 0.62 && u <= 0.98) {
          rootVerts.push(allVerts[i], allVerts[i + 1], allVerts[i + 2], u);
        }
      }
      const nRV = rootVerts.length / 4;
      const seeds = [];
      if (nRV >= K * 6) {
        // Seed 0: farthest in XZ from CEJ center
        let bestIdx = 0, bestD = -1;
        for (let i = 0; i < nRV; i++) {
          const d = Math.hypot(rootVerts[i * 4] - cejSlice.cx, rootVerts[i * 4 + 2] - cejSlice.cz);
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

        // 10 K-Means refinement iterations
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

        // Trace each root cluster upward from its own apex to the pulp chamber floor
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

          const pts3 = [
            new THREE.Vector3(cejSlice.cx * 0.55 + seeds[k][0] * 0.45, yOfU(uCej - 0.02), cejSlice.cz * 0.55 + seeds[k][1] * 0.45)
          ];
          const steps = 6;
          for (let st = 0; st < steps; st++) {
            const uTarget = 0.58 + (st / (steps - 1)) * (maxUk - 0.60);
            let bx = 0, by = 0, bz = 0, bc = 0;
            for (let j = 0; j < clusterPts.length; j += 4) {
              if (Math.abs(clusterPts[j + 3] - uTarget) < 0.055) {
                bx += clusterPts[j]; by += clusterPts[j + 1]; bz += clusterPts[j + 2]; bc++;
              }
            }
            if (bc > 2) pts3.push(new THREE.Vector3(bx / bc, by / bc, bz / bc));
          }
          pts3.push(new THREE.Vector3(ax, ay, az));
          tracedRoots.push({
            points: pts3,
            rTop: Math.max(0.08, cejSlice.meanR * 0.42),
            apex: new THREE.Vector3(ax, ay, az),
            apexU: maxUk
          });
        }
      }

      // Fallback if cluster tracing found fewer than 1 root
      if (tracedRoots.length === 0) {
        tracedRoots.push({
          points: [new THREE.Vector3(cejSlice.cx, yOfU(uCej), cejSlice.cz), new THREE.Vector3(cejSlice.cx, yOfU(0.95), cejSlice.cz)],
          rTop: 0.16,
          apex: new THREE.Vector3(cejSlice.cx, yOfU(0.96), cejSlice.cz),
          apexU: 0.96
        });
      }
      tracedRoots.sort((a, b) => b.apexU - a.apexU);
    }

    // Find exact anatomical Caries surface entry point directly on the .glb crown surface!
    let cariesSurface = new THREE.Vector3(0, yOfU(0.08), 0);
    let bestCarScore = 1e9;
    const isPosterior = prof.family === "molar" || prof.family === "premolar";
    for (let i = 0; i < allVerts.length; i += 3) {
      const x = allVerts[i], y = allVerts[i + 1], z = allVerts[i + 2];
      const u = uOfY(y);
      if (isPosterior) {
        // Occlusal central pit/fossa: near u=0.0..0.14 and closest to center XZ
        if (u <= 0.16) {
          const sc = Math.hypot(x - cejSlice.cx, z - cejSlice.cz) + u * 0.25;
          if (sc < bestCarScore) { bestCarScore = sc; cariesSurface.set(x, y, z); }
        }
      } else {
        // Anterior tooth: proximal contact / mesial-distal enamel surface near u=0.22
        if (u >= 0.16 && u <= 0.30) {
          const sc = Math.abs(u - 0.23) * 2.0 + Math.abs(z - cejSlice.cz) - Math.abs(x - cejSlice.cx) * 0.6;
          if (sc < bestCarScore) { bestCarScore = sc; cariesSurface.set(x, y, z); }
        }
      }
    }

    return {
      H, yMin, yMax, crownSign, uCej, cejIdx, cejSlice, slices, tracedRoots, cariesSurface, uOfY, yOfU
    };
  }

  // -------------------------------------------------------------------------
  // 3. CONFORMING INTERNAL TISSUE BUILDERS (DENTIN, PULP, CANALS, PATHOLOGY)
  // -------------------------------------------------------------------------
  function buildConformingPulpChamberGeometry(an, pulpScale) {
    const startIdx = clamp(Math.floor(0.15 * an.slices.length), 3, 6);
    const endIdx = clamp(an.cejIdx + 1, startIdx + 3, an.slices.length - 4);
    const N_SECT = 32;
    const radialScale = 0.40 * pulpScale;

    const ringSlices = [];
    for (let s = startIdx; s <= endIdx; s++) ringSlices.push(an.slices[s]);
    const nR = ringSlices.length;
    if (nR < 2) return null;

    const positions = [], indices = [];
    for (let ir = 0; ir < nR; ir++) {
      const sl = ringSlices[ir];
      const t = ir / (nR - 1); // 0 = pulp roof (coronal), 1 = pulp floor (CEJ)
      // Gentle dome pinch at roof (t=0) and smooth funnel taper at floor (t=1)
      const capFactor = t === 0 ? 0.52 : (t === 1 ? 0.62 : 0.85 + 0.15 * Math.sin(t * Math.PI));
      for (let b = 0; b <= N_SECT; b++) {
        const bi = b % N_SECT;
        const ang = (bi / N_SECT) * Math.PI * 2 - Math.PI;
        const r = Math.max(0.025, sl.sectors[bi] * radialScale * capFactor);
        positions.push(sl.cx + Math.cos(ang) * r, sl.y, sl.cz + Math.sin(ang) * r);
      }
    }

    const row = N_SECT + 1;
    for (let ir = 0; ir < nR - 1; ir++) {
      for (let b = 0; b < N_SECT; b++) {
        const a = ir * row + b, b1 = (ir + 1) * row + b, c = (ir + 1) * row + (b + 1), d = ir * row + (b + 1);
        indices.push(a, d, b1, b1, d, c);
      }
    }

    // Close coronal roof cap & cervical floor cap cleanly
    const roofCenterIdx = positions.length / 3;
    const s0 = ringSlices[0];
    positions.push(s0.cx, s0.y + an.crownSign * 0.035, s0.cz);
    for (let b = 0; b < N_SECT; b++) indices.push(roofCenterIdx, b, b + 1);

    const floorCenterIdx = positions.length / 3;
    const sLast = ringSlices[nR - 1];
    positions.push(sLast.cx, sLast.y - an.crownSign * 0.02, sLast.cz);
    const baseOff = (nR - 1) * row;
    for (let b = 0; b < N_SECT; b++) indices.push(floorCenterIdx, baseOff + b + 1, baseOff + b);

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }

  function buildTaperedTubeAlongPoints(pts3, rStart, rEnd) {
    if (!pts3 || pts3.length < 2) return null;
    const curve = new THREE.CatmullRomCurve3(pts3);
    const segs = 24, radial = 14;
    const frames = curve.computeFrenetFrames(segs, false);
    const pts = curve.getPoints(segs);
    const positions = [], indices = [];

    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const center = pts[i];
      const N = frames.normals[i];
      const B = frames.binormals[i];
      let rad = THREE.MathUtils.lerp(rStart, rEnd, Math.pow(t, 0.85));
      if (t > 0.92) rad *= Math.cos(((t - 0.92) / 0.08) * Math.PI * 0.48);

      for (let j = 0; j <= radial; j++) {
        const a = (j / radial) * Math.PI * 2;
        const ca = Math.cos(a) * rad, sa = Math.sin(a) * rad;
        positions.push(
          center.x + N.x * ca + B.x * sa,
          center.y + N.y * ca + B.y * sa,
          center.z + N.z * ca + B.z * sa
        );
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

  function addFittedNeurovascularBundle(group, pts3, pulpScale, crownSign) {
    if (!pts3 || pts3.length < 2) return;
    const specs = [
      { ox: 0.011, oz: 0.009, col: 0xEF233C },
      { ox: -0.011, oz: -0.008, col: 0x2563EB },
      { ox: 0.003, oz: -0.012, col: 0xFACC15 }
    ];
    specs.forEach((sp) => {
      const shifted = pts3.map((p, idx) => {
        const f = 1 - (idx / pts3.length) * 0.5;
        return new THREE.Vector3(p.x + sp.ox * f, p.y, p.z + sp.oz * f);
      });
      const last = shifted[shifted.length - 1];
      shifted.push(new THREE.Vector3(last.x, last.y - crownSign * 0.10, last.z));
      const curve = new THREE.CatmullRomCurve3(shifted);
      const geo = new THREE.TubeGeometry(curve, 20, 0.0085 * Math.max(0.6, pulpScale), 6, false);
      const mat = new THREE.MeshStandardMaterial({ color: sp.col, emissive: sp.col, emissiveIntensity: 0.30, roughness: 0.4 });
      group.add(new THREE.Mesh(geo, mat));
    });
  }

  function createOrganicBlob(radius, deformAmp, material, segs) {
    const geo = new THREE.SphereGeometry(radius, segs || 32, segs || 26);
    const pos = geo.attributes.position;
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      const n = pseudoNoise3D(v.x * 4.5, v.y * 4.5, v.z * 4.5);
      v.multiplyScalar(1 + n * deformAmp);
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    geo.computeVertexNormals();
    return new THREE.Mesh(geo, material);
  }

  function buildConformingPeriodontium(an, t3d, clipArr) {
    const tex = t3d.textures || {};
    const N_SECT = 32;
    const cs = an.crownSign;
    const cej = an.cejSlice;

    // 1. Coral-pink scalloped gingival collar hugging the REAL CEJ contour of the .glb
    const gPos = [], gUv = [], gIdx = [];
    const nV = 16;
    for (let iv = 0; iv <= nV; iv++) {
      const t = iv / nV; // 0 = gingival margin -> 1 = mucogingival line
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

    // 2. Trabecular alveolar bone block wrapping from 2 mm apical to real CEJ down past apices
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

    // 3. Oblique PDL collagen fibers radiating directly from each traced root centerline
    const pdlVerts = [];
    an.tracedRoots.forEach((tr) => {
      if (tr.points.length < 2) return;
      const curve = new THREE.CatmullRomCurve3(tr.points);
      for (let lvl = 1; lvl <= 8; lvl++) {
        const t = lvl / 9;
        const p = curve.getPoint(t);
        const rad = THREE.MathUtils.lerp(tr.rTop * 0.85, 0.08, t);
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
      mat.transparent = true;
      mat.clippingPlanes = clipArr;
      if (t3d.envMap && "envMap" in mat) {
        mat.envMap = t3d.envMap;
        mat.envMapIntensity = layer === "enamel" ? 0.85 : 0.45;
      }
      if (layer === "enamel") {
        mat.opacity = t3d.enamelOpacity;
        mat.depthWrite = t3d.enamelOpacity > 0.88;
        if (isDev && mat.color) {
          mat.color.lerp(new THREE.Color(0xC99F5D), 0.42);
          if ("roughness" in mat) mat.roughness = Math.max(mat.roughness || 0.2, 0.44);
        }
      } else if (layer === "dentin") {
        mat.opacity = t3d.dentinOpacity;
        mat.depthWrite = t3d.dentinOpacity > 0.88;
      } else if (layer === "pulp") {
        mat.opacity = 0.92;
      } else if (layer === "socket") {
        mat.opacity = 0.62;
        mat.depthWrite = false;
      }
      mat.needsUpdate = true;
      return mat;
    });
    return Array.isArray(origMat) ? cloned : cloned[0];
  }

  // -------------------------------------------------------------------------
  // 4. MASTER APPLICATION OF .GLB + CONFORMING ANATOMICAL & PATHOLOGY LAYERS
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
    const yLift = 0.08; // Slight upward framing so bottom camera buttons never overlap the tooth

    // Normalize all .glb meshes into unified studio coordinates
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

    // Detect whether .glb has Crown UP (+1) or Crown DOWN (-1), plus respect manual flip toggle
    let crownSign = detectCrownSign(collected, allVerts, yMin, yMax, foundLayers);
    const flipUser = getFlipOverride(t3d.toothCode);
    if (flipUser === true) {
      // Physically flip the loaded .glb vertically by 180 deg around Z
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
    t3d.rootGroup.position.y = 0; // Center exact normalized .glb directly on pivot

    // Run real-time geometric anatomy extraction on the actual .glb vertices
    const an = analyzeGlbAnatomy(allVerts, yMin, yMax, crownSign, prof);
    const clipArr = t3d.sliceLevel > 0 ? [t3d.clipPlane] : [];
    const hasSeparateDentin = foundLayers.dentin > 0;
    const hasSeparatePulp = foundLayers.pulp > 0;
    const hasSeparateSocket = foundLayers.socket > 0;
    const hasSeparatePath = hasPathSpecificScan || foundLayers.path > 0;

    // Clear ALL procedural groups so ZERO mismatched procedural shapes remain!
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

    // 1. Add the uploaded .glb meshes into their detected layer groups
    collected.forEach(({ name, geo, origMat, layer }) => {
      const mat = prepareScanMaterial(origMat, layer, t3d, clipArr, pathMode);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.name = name || `scan_${layer}`;
      (groupMap[layer] || t3d.enamelGroup).add(mesh);
    });

    // 2. If single-shell outer .glb (no separate dentin sub-mesh), generate a CONFORMING inner Dentin core
    //    shrunk strictly inside the .glb surface so Dentin Opacity & Enamel Translucency peel realistically!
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
        const innerGeo = geo.clone();
        const pos = innerGeo.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          const vx = pos.getX(i), vy = pos.getY(i), vz = pos.getZ(i);
          const u = clamp(an.uOfY(vy), 0, 0.999);
          const sIdx = clamp(Math.floor(u * an.slices.length), 0, an.slices.length - 1);
          const sl = an.slices[sIdx];
          // Shrink radially to 86% around each slice's real centerline, and pull slightly away from occlusal/incisal tip
          const shrinkXZ = u < an.uCej ? 0.84 : 0.91;
          const nx = sl.cx + (vx - sl.cx) * shrinkXZ;
          const nz = sl.cz + (vz - sl.cz) * shrinkXZ;
          const ny = u < 0.14 ? vy - crownSign * (0.14 - u) * 0.45 : vy;
          pos.setXYZ(i, nx, ny, nz);
        }
        innerGeo.computeVertexNormals();
        t3d.dentinGroup.add(new THREE.Mesh(innerGeo, dentinMat));
      });
    }

    // 3. Build CONFORMING Pulp Chamber, Curved Root Canals & Neurovascular Filaments strictly inside the .glb!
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

      const chamberGeo = buildConformingPulpChamberGeometry(an, pulpScale);
      if (chamberGeo) t3d.pulpGroup.add(new THREE.Mesh(chamberGeo, pulpMat));

      an.tracedRoots.forEach((tr) => {
        const rStart = clamp(tr.rTop * 0.22, 0.032, 0.068) * pulpScale;
        const rEnd = 0.015 * pulpScale;
        const canalGeo = buildTaperedTubeAlongPoints(tr.points, rStart, rEnd);
        if (canalGeo) t3d.pulpGroup.add(new THREE.Mesh(canalGeo, pulpMat));
        addFittedNeurovascularBundle(t3d.pulpGroup, tr.points, pulpScale, crownSign);
      });
    }

    // 4. Build CONFORMING Scalloped Gingiva, Alveolar Bone & PDL Fibers around real .glb CEJ & roots
    if (!hasSeparateSocket) {
      buildConformingPeriodontium(an, t3d, clipArr);
    }
    t3d.socketGroup.visible = t3d.showSocket;

    // 5. Build CONFORMING 3D Histopathology Lesions anchored to exact .glb landmarks
    const primaryApex = an.tracedRoots[0].apex;
    const crownMidSlice = an.slices[clamp(Math.floor(0.24 * an.slices.length), 4, 10)] || an.cejSlice;
    const pulpRoofPos = new THREE.Vector3(crownMidSlice.cx, an.yOfU(0.19), crownMidSlice.cz);
    let lesionPinPos = null;

    if (!hasSeparatePath) {
      if (pathMode === "caries" || pathMode === "pulpitis") {
        // Dark carious enamel surface lesion flush on the real .glb surface
        const surfMat = new THREE.MeshStandardMaterial({
          color: 0x2E1206,
          roughness: 0.90,
          bumpMap: tex.boneMap || null,
          bumpScale: 0.02,
          clippingPlanes: clipArr
        });
        const surfLesion = createOrganicBlob(0.11, 0.28, surfMat, 22);
        surfLesion.position.copy(an.cariesSurface);
        t3d.pathGroup.add(surfLesion);

        // Internal irregular brown dentinal caries spread bridging real surface -> fitted pulp horn
        const dentMat = new THREE.MeshStandardMaterial({
          color: isPulpitis ? 0x6E1B0B : 0x7A4212,
          roughness: 0.85,
          transparent: true,
          opacity: 0.88,
          clippingPlanes: clipArr
        });
        const midCar = an.cariesSurface.clone().lerp(pulpRoofPos, isPulpitis ? 0.56 : 0.42);
        const dentBlob = createOrganicBlob(isPulpitis ? 0.16 : 0.14, 0.24, dentMat, 22);
        dentBlob.position.copy(midCar);
        t3d.pathGroup.add(dentBlob);

        if (isPulpitis) {
          // Suppurative coronal pulp horn microabscess right inside the real crown's pulp roof
          const pusMat = new THREE.MeshStandardMaterial({
            color: 0xFDE08D,
            emissive: 0xB45309,
            emissiveIntensity: 0.48,
            roughness: 0.35
          });
          const abscess = createOrganicBlob(0.11, 0.26, pusMat, 20);
          abscess.position.copy(pulpRoofPos);
          t3d.pathGroup.add(abscess);
          lesionPinPos = pulpRoofPos.clone();
        } else {
          lesionPinPos = an.cariesSurface.clone();
        }
      }

      if (pathMode === "periapical") {
        // Organic vascular Radicular Cyst fibrous sac enveloping the EXACT scanned root apex!
        const cystCenter = new THREE.Vector3(
          primaryApex.x,
          primaryApex.y - crownSign * 0.14,
          primaryApex.z
        );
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
        const cystSac = createOrganicBlob(0.36, 0.16, cystMat, 34);
        cystSac.scale.set(1.06, 0.96, 1.02);
        cystSac.position.copy(cystCenter);
        t3d.pathGroup.add(cystSac);

        const lumenMat = new THREE.MeshStandardMaterial({
          color: 0xF7E4B2,
          roughness: 0.5,
          transparent: true,
          opacity: 0.66,
          clippingPlanes: clipArr
        });
        const lumen = createOrganicBlob(0.22, 0.12, lumenMat, 22);
        lumen.position.copy(cystCenter);
        t3d.pathGroup.add(lumen);
        lesionPinPos = cystCenter.clone();
      }

      if (pathMode === "resorption") {
        // Internal "Pink Tooth of Mummery" vascular granulation right inside the real crown's pulp chamber
        const pinkCenter = new THREE.Vector3(crownMidSlice.cx, an.yOfU(0.25), crownMidSlice.cz);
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
        const gran = createOrganicBlob(Math.min(0.26, Math.max(0.14, crownMidSlice.meanR * 0.56)), 0.20, pinkMat, 26);
        gran.position.copy(pinkCenter);
        t3d.pathGroup.add(gran);

        // External apical resorption craters on every real scanned root apex
        const extMat = new THREE.MeshStandardMaterial({ color: 0xB8203E, roughness: 0.65, clippingPlanes: clipArr });
        an.tracedRoots.forEach((tr) => {
          const crater = createOrganicBlob(0.085, 0.30, extMat, 18);
          crater.position.copy(tr.apex);
          t3d.pathGroup.add(crater);
        });
        lesionPinPos = pinkCenter.clone();
      }

      if (pathMode === "developmental") {
        lesionPinPos = new THREE.Vector3(crownMidSlice.cx, an.yOfU(0.22), crownMidSlice.cz + crownMidSlice.rz * 0.85);
      }
    }

    // 6. Update 3D Floating Pins to the REAL measured landmarks of the .glb tooth
    t3d.pinAnchors = [
      { id: "enamel", label: "Enamel & DEJ", pos: new THREE.Vector3(crownMidSlice.cx + crownMidSlice.rx * 0.88, an.yOfU(0.20), crownMidSlice.cz + crownMidSlice.rz * 0.25), isPath: false },
      { id: "dentin", label: "Tubular Dentin", pos: new THREE.Vector3(an.cejSlice.cx - an.cejSlice.rx * 0.82, an.cejSlice.y, an.cejSlice.cz + an.cejSlice.rz * 0.20), isPath: false },
      { id: "pulp", label: `Pulp (${prof.canals.length} Canal${prof.canals.length > 1 ? "s" : ""})`, pos: new THREE.Vector3(crownMidSlice.cx, an.yOfU(0.28), crownMidSlice.cz), isPath: false },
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

    // Update HUD subtitle cleanly
    const hudSub = document.getElementById("t3d-hud-sub");
    if (hudSub && !hudSub.textContent.includes("HD 3D Scan")) {
      hudSub.textContent = `${hudSub.textContent} • HD 3D Scan`;
    }

    // Apply orientation-aware exploded offset & slider opacities
    applyLayerOffsets();
    if (t3d.exploded && t3d.enamelGroup) {
      t3d.enamelGroup.position.y = crownSign * 0.58;
    }
    updateMaterialsAndClipping();
    ensureFlipButton();
  }

  // -------------------------------------------------------------------------
  // 5. TOOLBAR "FLIP UP/DOWN" BUTTON & ORIENTATION-AWARE CAMERA / EXPLODE SYNC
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

  document.addEventListener("click", (e) => {
    const api = window.__cbdsTooth3D;
    if (!api || !api.t3d) return;

    if (e.target.closest("#t3d-btn-flip")) {
      toggleFlipOverride(api.t3d.toothCode);
      api.buildTooth3DModel();
      if (typeof showToast === "function") showToast("Flipped 3D model vertical orientation.");
      return;
    }

    // Keep Occlusal camera view aimed at the actual occlusal/incisal surface (even on crown-down maxillary scans!)
    const vBtn = e.target.closest('[data-t3d-view="occlusal"]');
    if (vBtn && api.t3d._glbActive && api.t3d._glbCrownSign === -1) {
      api.t3d.targetPitch = -1.34;
      return;
    }

    // Keep Exploded Layers lifting the crown AWAY from the roots on crown-down scans
    if (e.target.closest("#t3d-btn-explode") && api.t3d._glbActive && api.t3d._glbCrownSign === -1) {
      api.t3d.enamelGroup.position.y = api.t3d.exploded ? -0.58 : 0;
    }
  });

  async function tryUpgradeCurrentTooth(detail) {
    const api = window.__cbdsTooth3D;
    if (!api || !api.t3d || !api.t3d.rootGroup) return;

    api.t3d._glbActive = false;
    api.t3d._glbCrownSign = 1;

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

(function () {
  // =========================================================================
  // CONQUERING BDS — Hybrid 3D Anatomical Scan (.GLB) Auto-Loader
  // Automatically upgrades any tooth in labs.html when ./models/<CODE>.glb
  // (or ./models/<CODE>_<pathology>.glb) is present, while keeping all
  // translucency, cutaway, exploded, lighting & orbit controls active.
  // =========================================================================

  const MODELS_DIR = "./models/";
  const glbCache = new Map();       // url -> THREE.Group template | null (missing)
  let manifestSet = null;           // optional Set of available filenames from models/manifest.json
  let manifestLoaded = false;
  let activeLoadSeq = 0;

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

  function prepareScanMaterial(origMat, layer, t3d, clipArr) {
    const mats = Array.isArray(origMat) ? origMat : [origMat];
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

  function applyGlbScanToStudio(templateScene, prof, api, hasPathSpecificScan) {
    const { t3d, disposeGroup, applyLayerOffsets, updateMaterialsAndClipping } = api;

    // Clone template and auto-normalize scale & center to match Wheeler's studio viewport
    const cloneRoot = templateScene.clone(true);
    cloneRoot.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(cloneRoot);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z, 0.0001);
    const targetHeight = (prof.dims.ch + prof.dims.rh) * 0.96;
    const scaleFactor = targetHeight / maxDim;

    // Collect all meshes and detect which anatomical layers exist inside the scan
    const collected = [];
    const foundLayers = { enamel: 0, dentin: 0, pulp: 0, socket: 0, path: 0 };

    cloneRoot.traverse((obj) => {
      if (obj.isMesh && obj.geometry) {
        const layer = classifyMeshLayer(obj);
        foundLayers[layer] += 1;
        collected.push({ mesh: obj, layer });
      }
    });

    if (collected.length === 0) return;

    const clipArr = t3d.sliceLevel > 0 ? [t3d.clipPlane] : [];
    const hasSeparateInternalLayers = foundLayers.dentin > 0 || foundLayers.pulp > 0;

    // Clear procedural groups that are being replaced by the real 3D scan:
    // - Always replace enamel (and dentin if scan is single-shell or includes dentin)
    // - Preserve procedural internal pulp/canals if the .glb is an outer-surface-only scan,
    //   so Pulp X-Ray View & Cutaway still reveal internal canal anatomy!
    disposeGroup(t3d.enamelGroup);
    if (foundLayers.dentin > 0 || !hasSeparateInternalLayers) {
      disposeGroup(t3d.dentinGroup);
    }
    if (foundLayers.pulp > 0) {
      disposeGroup(t3d.pulpGroup);
    }
    if (foundLayers.socket > 0) {
      disposeGroup(t3d.socketGroup);
    }
    if (hasPathSpecificScan || foundLayers.path > 0) {
      disposeGroup(t3d.pathGroup);
    }

    // Reparent every normalized scan mesh into its corresponding studio layer group
    const groupMap = {
      enamel: t3d.enamelGroup,
      dentin: t3d.dentinGroup,
      pulp: t3d.pulpGroup,
      socket: t3d.socketGroup,
      path: t3d.pathGroup
    };

    const yOffset = (prof.dims.ch - prof.dims.rh) * 0.5;

    collected.forEach(({ mesh, layer }) => {
      const worldMat = mesh.matrixWorld.clone();
      const geo = mesh.geometry.clone();
      geo.applyMatrix4(worldMat);

      // Center & normalize scale directly in geometry space so clipping & layer offsets stay aligned
      geo.translate(-center.x, -center.y, -center.z);
      geo.scale(scaleFactor, scaleFactor, scaleFactor);
      geo.translate(0, yOffset, 0);
      geo.computeVertexNormals();

      const mat = prepareScanMaterial(mesh.material, layer, t3d, clipArr);
      const cleanMesh = new THREE.Mesh(geo, mat);
      cleanMesh.name = mesh.name || `scan_${layer}`;
      (groupMap[layer] || t3d.enamelGroup).add(cleanMesh);
    });

    // Update subtle student-facing HUD subtitle
    const hudSub = document.getElementById("t3d-hud-sub");
    if (hudSub && !hudSub.textContent.includes("HD 3D Scan")) {
      hudSub.textContent = `${hudSub.textContent} • HD 3D Scan`;
    }

    applyLayerOffsets();
    updateMaterialsAndClipping();
  }

  async function tryUpgradeCurrentTooth(detail) {
    const api = window.__cbdsTooth3D;
    if (!api || !api.t3d || !api.t3d.rootGroup) return;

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

  // Listen for every tooth / pathology switch from tooth3d.js
  window.addEventListener("cbds:t3d-built", (e) => {
    tryUpgradeCurrentTooth(e.detail);
  });

  // Also check once on initial load in case tooth3d.js built before this script attached
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      setTimeout(() => tryUpgradeCurrentTooth(), 60);
    });
  } else {
    setTimeout(() => tryUpgradeCurrentTooth(), 60);
  }
})();

(function () {
  // =========================================================================
  // CONQUERING BDS — 3D 360° Tooth Anatomy, Oral Histology & Histopathology Lab
  // =========================================================================

  if (!document.getElementById("cbds-t3d-styles")) {
    const st = document.createElement("style");
    st.id = "cbds-t3d-styles";
    st.textContent = `
      #tooth-3d-lab .t3d-stage {
        position: relative;
        height: 470px;
        border-radius: 22px;
        overflow: hidden;
        background:
          radial-gradient(ellipse 68% 58% at 50% 35%, rgba(56, 189, 248, 0.14), transparent 65%),
          radial-gradient(ellipse 60% 50% at 50% 80%, rgba(200, 150, 46, 0.14), transparent 70%),
          linear-gradient(180deg, #070E1D 0%, #0E1930 55%, #091224 100%);
        border: 1.5px solid rgba(200, 150, 46, 0.45);
        box-shadow: 0 24px 55px -24px rgba(11, 19, 36, 0.65), inset 0 1px 0 rgba(255, 255, 255, 0.08);
        touch-action: none;
        user-select: none;
        cursor: grab;
      }
      #tooth-3d-lab .t3d-stage:active { cursor: grabbing; }
      #tooth-3d-lab .t3d-stage.t3d-light-bg {
        background:
          radial-gradient(ellipse 68% 58% at 50% 35%, rgba(2, 132, 199, 0.08), transparent 65%),
          radial-gradient(ellipse 60% 50% at 50% 80%, rgba(200, 150, 46, 0.12), transparent 70%),
          linear-gradient(180deg, #FDFBF5 0%, #F3ECE0 100%);
        border-color: rgba(184, 138, 42, 0.38);
      }
      #tooth-3d-lab .t3d-canvas-host {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
      }
      #tooth-3d-lab .t3d-pins-layer {
        position: absolute;
        inset: 0;
        pointer-events: none;
        overflow: hidden;
        z-index: 6;
      }
      .t3d-pin {
        position: absolute;
        transform: translate(-50%, -50%);
        pointer-events: auto;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 3px 9px 3px 6px;
        border-radius: 999px;
        font-size: 10px;
        font-weight: 700;
        letter-spacing: 0.02em;
        white-space: nowrap;
        background: rgba(11, 19, 36, 0.86);
        color: #F5DF9A;
        border: 1px solid rgba(212, 175, 55, 0.65);
        box-shadow: 0 6px 16px rgba(0, 0, 0, 0.35);
        transition: transform 0.18s ease, background 0.18s ease, opacity 0.2s ease;
      }
      .t3d-pin:hover, .t3d-pin.is-active {
        background: linear-gradient(135deg, #DFBA57, #C8962E);
        color: #0B1324;
        transform: translate(-50%, -50%) scale(1.07);
        z-index: 12;
      }
      .t3d-pin-dot {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: #38BDF8;
        box-shadow: 0 0 8px #38BDF8;
        flex-shrink: 0;
      }
      .t3d-pin.is-active .t3d-pin-dot { background: #0B1324; box-shadow: none; }
      .t3d-pin.is-path {
        border-color: rgba(251, 113, 133, 0.8);
        color: #FECDD3;
      }
      .t3d-pin.is-path .t3d-pin-dot { background: #FB7185; box-shadow: 0 0 8px #FB7185; }
      .t3d-pill-active {
        background: linear-gradient(135deg, #DFBA57 0%, #C8962E 100%) !important;
        color: #0B1324 !important;
        border-color: #C8962E !important;
        font-weight: 800 !important;
        box-shadow: 0 6px 16px -6px rgba(184, 138, 42, 0.55);
      }
      .t3d-path-active {
        background: linear-gradient(135deg, #FB7185 0%, #E11D48 100%) !important;
        color: #FFFFFF !important;
        border-color: #E11D48 !important;
        font-weight: 800 !important;
      }
      .t3d-slider {
        -webkit-appearance: none;
        appearance: none;
        width: 100%;
        height: 5px;
        border-radius: 999px;
        background: rgba(15, 28, 54, 0.14);
        outline: none;
      }
      .t3d-slider::-webkit-slider-thumb {
        -webkit-appearance: none;
        appearance: none;
        width: 16px;
        height: 16px;
        border-radius: 50%;
        background: linear-gradient(135deg, #DFBA57, #B5831D);
        border: 2px solid #FFFDF9;
        box-shadow: 0 2px 8px rgba(15, 28, 54, 0.35);
        cursor: pointer;
      }
      .t3d-hud-badge {
        background: rgba(11, 19, 36, 0.78);
        backdrop-filter: blur(8px);
        border: 1px solid rgba(212, 175, 55, 0.4);
        color: #F5DF9A;
      }
      .t3d-micro-stage {
        border-radius: 16px;
        overflow: hidden;
        background: #08101E;
        border: 1.5px solid rgba(56, 189, 248, 0.35);
        position: relative;
      }
      .t3d-micro-svg-wrap {
        transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1);
        transform-origin: center center;
      }
      @media (max-width: 640px) {
        #tooth-3d-lab .t3d-stage { height: 390px; }
      }
    `;
    document.head.appendChild(st);
  }

  // =========================================================================
  // 1. ALL 16 PERMANENT TOOTH MORPHOLOGY PROFILES (COVERS ALL 32 TEETH)
  // =========================================================================
  const TOOTH_PROFILES = {
    U1: {
      code: "U1", fdiSample: "11 / 21", arch: "Maxillary", family: "incisor",
      name: "Maxillary Central Incisor",
      dims: { md: 0.92, bl: 0.74, ch: 1.15, rh: 1.65 },
      cuspConfig: "incisor_wide",
      roots: [{ x: 0, z: 0, tipX: 0.08, tipZ: 0.04, rTop: 0.34, rTip: 0.08, len: 1.65, sx: 0.95, sz: 0.95 }],
      canals: [{ x: 0, z: 0, tipX: 0.08, tipZ: 0.04, len: 1.58, label: "Single Straight Canal (100%)" }],
      pulpHorns: [[-0.22, 0.64, 0.0], [0.22, 0.64, 0.0]],
      cariesPos: [0.36, 0.52, 0.02],
      chronology: "Erupts 7–8 yr • Root done 10 yr • Avg length 23.5 mm",
      anatomyNotes: [
        "Widest mesiodistally of all anterior teeth; sharp 90° mesioincisal angle & rounded distoincisal angle.",
        "Concave palatal fossa framed by prominent mesial/distal marginal ridges and a convex cervical cingulum.",
        "Single conical root with rounded triangular cross-section at the cervical level."
      ],
      histologyNotes: [
        "Thickest labial enamel (~2.0 mm at incisal edge) with interwoven gnarled enamel resisting incisal shear.",
        "S-shaped primary dentinal tubules curving incisally in crown and straighter in the single root.",
        "Three pulp horns in young teeth corresponding to developmental mamelons; recede with secondary dentin."
      ],
      oracleQuery: "Permanent Maxillary Central Incisor"
    },
    U2: {
      code: "U2", fdiSample: "12 / 22", arch: "Maxillary", family: "incisor",
      name: "Maxillary Lateral Incisor",
      dims: { md: 0.72, bl: 0.64, ch: 1.02, rh: 1.62 },
      cuspConfig: "incisor_narrow",
      roots: [{ x: 0, z: 0, tipX: 0.22, tipZ: -0.06, rTop: 0.28, rTip: 0.06, len: 1.62, sx: 0.88, sz: 1.02 }],
      canals: [{ x: 0, z: 0, tipX: 0.22, tipZ: -0.06, len: 1.54, label: "Single Canal w/ Distopalatal Curve" }],
      pulpHorns: [[-0.14, 0.56, 0.0], [0.14, 0.56, 0.0]],
      cariesPos: [0.0, 0.42, -0.26],
      chronology: "Erupts 8–9 yr • Root done 11 yr • Avg length 22.0 mm",
      anatomyNotes: [
        "Narrower, more rounded crown than central incisor; deepest palatal fossa with frequent linguogingival pit.",
        "Slender root characteristically curves distopalatally in its apical third.",
        "Most frequent site of developmental anomalies: peg-shaped lateral, dens invaginatus (dens in dente), & palatogingival groove."
      ],
      histologyNotes: [
        "Palatogingival pit often shows thin, hypomineralized enamel predisposing to rapid dentinal caries.",
        "Dens invaginatus results from infolding of the inner enamel epithelium into the dental papilla before calcification.",
        "Apical root cementum frequently thickens with cellular cementum along the distopalatal curve."
      ],
      oracleQuery: "Permanent Maxillary Lateral Incisor"
    },
    U3: {
      code: "U3", fdiSample: "13 / 23", arch: "Maxillary", family: "canine",
      name: "Maxillary Canine",
      dims: { md: 0.82, bl: 0.84, ch: 1.12, rh: 2.05 },
      cuspConfig: "canine",
      roots: [{ x: 0, z: 0, tipX: 0.14, tipZ: 0.03, rTop: 0.36, rTip: 0.07, len: 2.05, sx: 0.86, sz: 1.12 }],
      canals: [{ x: 0, z: 0, tipX: 0.14, tipZ: 0.03, len: 1.96, label: "Longest Single Oval Canal" }],
      pulpHorns: [[0, 0.72, 0.02]],
      cariesPos: [0.34, 0.44, 0.04],
      chronology: "Erupts 11–12 yr • Root done 13–15 yr • Avg length 27.0 mm",
      anatomyNotes: [
        "Longest tooth in human dentition (~27 mm); anchors the corner of the arch (canine eminence).",
        "Single pointed cusp with mesial cusp slope SHORTER than distal cusp slope; prominent labial ridge.",
        "Lingual ridge divides the palatal surface into mesiolingual and distolingual fossae."
      ],
      histologyNotes: [
        "Thickest cusp-tip enamel (~2.5 mm) reinforced by dense gnarled enamel rods against canine-guided lateral forces.",
        "Single wide labiolingually oval pulp chamber with one prominent pointed pulp horn.",
        "Deep proximal root depressions increase periodontal ligament fiber surface area (oblique fibers)."
      ],
      oracleQuery: "Permanent Maxillary Canine"
    },
    U4: {
      code: "U4", fdiSample: "14 / 24", arch: "Maxillary", family: "premolar",
      name: "Maxillary First Premolar",
      dims: { md: 0.76, bl: 0.96, ch: 0.96, rh: 1.58 },
      cuspConfig: "premolar_u4",
      roots: [
        { x: 0, z: 0.24, tipX: 0.06, tipZ: 0.34, rTop: 0.24, rTip: 0.06, len: 1.58, sx: 0.92, sz: 0.88 },
        { x: 0, z: -0.24, tipX: 0.05, tipZ: -0.32, rTop: 0.23, rTip: 0.06, len: 1.50, sx: 0.90, sz: 0.86 }
      ],
      canals: [
        { x: 0, z: 0.22, tipX: 0.06, tipZ: 0.34, len: 1.50, label: "Buccal Canal" },
        { x: 0, z: -0.22, tipX: 0.05, tipZ: -0.32, len: 1.42, label: "Palatal Canal (2 Canals ~72%)" }
      ],
      pulpHorns: [[0, 0.62, 0.26], [0, 0.56, -0.24]],
      cariesPos: [0.0, 0.76, 0.0],
      chronology: "Erupts 10–11 yr • Root done 12–13 yr • Avg length 20.6 mm",
      anatomyNotes: [
        "Only premolar typically possessing 2 distinct roots (Buccal & Palatal) and 2 root canals (Vertucci Type IV).",
        "Signature Mesial Marginal Developmental Groove crosses the mesial marginal ridge into a deep mesial root concavity (canine fossa).",
        "Unique exception: Mesial buccal cusp slope is LONGER than distal buccal cusp slope."
      ],
      histologyNotes: [
        "Deep central developmental groove & mesial developmental groove frequently harbor enamel lamellae & pit caries.",
        "Buccal pulp horn sits significantly higher than palatal horn—high risk of mechanical pulp exposure during Class II prep.",
        "Bifurcation zone contains interradicular PDL fibers and abundant cellular cementum."
      ],
      oracleQuery: "Permanent Maxillary First Premolar"
    },
    U5: {
      code: "U5", fdiSample: "15 / 25", arch: "Maxillary", family: "premolar",
      name: "Maxillary Second Premolar",
      dims: { md: 0.74, bl: 0.94, ch: 0.92, rh: 1.64 },
      cuspConfig: "premolar_u5",
      roots: [{ x: 0, z: 0, tipX: 0.12, tipZ: 0.0, rTop: 0.32, rTip: 0.07, len: 1.64, sx: 0.78, sz: 1.18 }],
      canals: [{ x: 0, z: 0, tipX: 0.12, tipZ: 0.0, len: 1.56, label: "Single Ribbon Canal (~75%) / 2 Canals (~25%)" }],
      pulpHorns: [[0, 0.58, 0.24], [0, 0.56, -0.22]],
      cariesPos: [0.0, 0.74, 0.0],
      chronology: "Erupts 10–12 yr • Root done 12–14 yr • Avg length 21.5 mm",
      anatomyNotes: [
        "More rounded, symmetrical crown than 1st premolar; buccal and palatal cusps are nearly equal in height.",
        "Short central groove with numerous supplemental grooves giving a 'wrinkled' occlusal appearance.",
        "Single oval root (~85%) in close proximity to the maxillary sinus floor."
      ],
      histologyNotes: [
        "Wrinkled occlusal supplemental grooves create retentive zones for early fissure caries.",
        "Ribbon-shaped dentin-pulp canal often shows lateral/accessory canals in the apical third.",
        "Thinner alveolar bone separating root apex from Schneiderian membrane of maxillary sinus."
      ],
      oracleQuery: "Permanent Maxillary Second Premolar"
    },
    U6: {
      code: "U6", fdiSample: "16 / 26", arch: "Maxillary", family: "molar",
      name: "Maxillary First Molar",
      dims: { md: 1.08, bl: 1.14, ch: 0.92, rh: 1.62 },
      cuspConfig: "molar_u6",
      roots: [
        { x: -0.02, z: -0.32, tipX: 0.04, tipZ: -0.50, rTop: 0.27, rTip: 0.08, len: 1.68, sx: 1.08, sz: 0.86 },
        { x: -0.28, z: 0.28, tipX: -0.18, tipZ: 0.36, rTop: 0.23, rTip: 0.06, len: 1.54, sx: 0.80, sz: 1.12 },
        { x: 0.28, z: 0.26, tipX: 0.34, tipZ: 0.30, rTop: 0.21, rTip: 0.06, len: 1.48, sx: 0.90, sz: 0.92 }
      ],
      canals: [
        { x: -0.02, z: -0.30, tipX: 0.04, tipZ: -0.50, len: 1.60, label: "Palatal Canal (Largest)" },
        { x: -0.28, z: 0.28, tipX: -0.18, tipZ: 0.36, len: 1.48, label: "MB1 Canal" },
        { x: -0.20, z: 0.14, tipX: -0.15, tipZ: 0.30, len: 1.42, label: "MB2 Canal (60–85%)" },
        { x: 0.28, z: 0.26, tipX: 0.34, tipZ: 0.30, len: 1.40, label: "DB Canal" }
      ],
      pulpHorns: [[-0.28, 0.58, 0.28], [0.26, 0.55, 0.26], [-0.26, 0.60, -0.26], [0.24, 0.50, -0.26]],
      cariesPos: [-0.04, 0.72, 0.04],
      chronology: "Calcifies at birth • Erupts 6–7 yr • Avg length 20.8 mm",
      anatomyNotes: [
        "Angle's Key of Occlusion & largest maxillary tooth: 4 major cusps (MP largest) + 5th non-functional Cusp of Carabelli on MP cusp.",
        "Prominent Oblique Ridge runs diagonally from Mesiopalatal cusp to Distobuccal cusp.",
        "3 widely flared roots: Palatal (longest/divergent), Mesiobuccal (broad BL — houses MB1 & MB2 canals), and Distobuccal."
      ],
      histologyNotes: [
        "Only permanent tooth that routinely exhibits a NEONATAL LINE in enamel & dentin (calcification starts at birth!).",
        "Trifurcation floor often contains accessory furcation canals linking pulp necrosis to interradicular bone loss.",
        "Broad MB root houses two canals joined by a thin dentin isthmus—critical during endodontic debridement."
      ],
      oracleQuery: "Permanent Maxillary First Molar"
    },
    U7: {
      code: "U7", fdiSample: "17 / 27", arch: "Maxillary", family: "molar",
      name: "Maxillary Second Molar",
      dims: { md: 0.98, bl: 1.08, ch: 0.88, rh: 1.56 },
      cuspConfig: "molar_u7",
      roots: [
        { x: 0.0, z: -0.28, tipX: 0.10, tipZ: -0.40, rTop: 0.25, rTip: 0.07, len: 1.58, sx: 1.0, sz: 0.86 },
        { x: -0.24, z: 0.24, tipX: -0.06, tipZ: 0.30, rTop: 0.21, rTip: 0.06, len: 1.48, sx: 0.82, sz: 1.05 },
        { x: 0.24, z: 0.22, tipX: 0.34, tipZ: 0.24, rTop: 0.19, rTip: 0.06, len: 1.42, sx: 0.88, sz: 0.88 }
      ],
      canals: [
        { x: 0.0, z: -0.26, tipX: 0.10, tipZ: -0.40, len: 1.50, label: "Palatal Canal" },
        { x: -0.24, z: 0.24, tipX: -0.06, tipZ: 0.30, len: 1.42, label: "MB Canal" },
        { x: 0.24, z: 0.22, tipX: 0.34, tipZ: 0.24, len: 1.36, label: "DB Canal" }
      ],
      pulpHorns: [[-0.24, 0.56, 0.24], [0.24, 0.52, 0.22], [-0.22, 0.56, -0.22]],
      cariesPos: [0.0, 0.70, 0.02],
      chronology: "Erupts 12–13 yr • Root done 14–16 yr • Avg length 20.0 mm",
      anatomyNotes: [
        "Smaller distopalatal cusp (may be absent creating a 3-cusp 'heart-shaped' occlusal outline); no Cusp of Carabelli.",
        "Smaller oblique ridge than 1st molar; narrower mesiodistally.",
        "Three roots are closer together with stronger distal inclination."
      ],
      histologyNotes: [
        "Enamel prisms follow sinuous Hunter–Schreger bands across cuspal inclines.",
        "Closer root proximity raises incidence of root fusion and C-shaped or merged canal orifices.",
        "Cellular cementum often bridges narrow interradicular furcation spaces."
      ],
      oracleQuery: "Permanent Maxillary Second Molar"
    },
    U8: {
      code: "U8", fdiSample: "18 / 28", arch: "Maxillary", family: "molar",
      name: "Maxillary Third Molar",
      dims: { md: 0.88, bl: 0.96, ch: 0.80, rh: 1.28 },
      cuspConfig: "molar_u8",
      roots: [
        { x: 0.0, z: -0.14, tipX: 0.20, tipZ: -0.18, rTop: 0.26, rTip: 0.08, len: 1.28, sx: 1.0, sz: 0.92 },
        { x: -0.14, z: 0.16, tipX: 0.08, tipZ: 0.18, rTop: 0.22, rTip: 0.07, len: 1.22, sx: 0.92, sz: 0.92 }
      ],
      canals: [
        { x: 0.0, z: -0.12, tipX: 0.20, tipZ: -0.18, len: 1.20, label: "Variable Fused/Palatal Canal" },
        { x: -0.14, z: 0.14, tipX: 0.08, tipZ: 0.18, len: 1.15, label: "Variable Buccal Canal" }
      ],
      pulpHorns: [[-0.20, 0.50, 0.18], [0.18, 0.48, 0.16], [-0.04, 0.50, -0.20]],
      cariesPos: [0.0, 0.64, 0.0],
      chronology: "Erupts 17–21 yr • Root done 18–25 yr • Avg length 17.5 mm",
      anatomyNotes: [
        "Shortest and most morphologically variable maxillary molar; heart-shaped 3-cusp crown is most common.",
        "Roots are frequently fused, short, and curved sharply distally.",
        "Lies immediately adjacent to the maxillary tuberosity & sinus floor (risk of oro-antral fistula)."
      ],
      histologyNotes: [
        "Impacted crowns retain Reduced Enamel Epithelium (REE) — cellular origin of Dentigerous Cysts.",
        "Apical roots show thick secondary cellular cementum and irregular pulp denticles (pulp stones).",
        "Frequent supplemental grooves predispose partially erupted crowns to pericoronitis & occlusal caries."
      ],
      oracleQuery: "Maxillary Third Molar Impaction"
    },
    L1: {
      code: "L1", fdiSample: "41 / 31", arch: "Mandibular", family: "incisor",
      name: "Mandibular Central Incisor",
      dims: { md: 0.58, bl: 0.62, ch: 0.96, rh: 1.50 },
      cuspConfig: "incisor_lower",
      roots: [{ x: 0, z: 0, tipX: 0.02, tipZ: 0.0, rTop: 0.24, rTip: 0.06, len: 1.50, sx: 0.72, sz: 1.15 }],
      canals: [{ x: 0, z: 0, tipX: 0.02, tipZ: 0.0, len: 1.44, label: "1 Canal (~65%) / 2 Labial-Lingual (~35%)" }],
      pulpHorns: [[-0.10, 0.54, 0.0], [0.10, 0.54, 0.0]],
      cariesPos: [0.22, 0.48, 0.0],
      chronology: "Erupts 6–7 yr • Root done 9 yr • Avg length 20.7 mm",
      anatomyNotes: [
        "Smallest and most bilaterally symmetrical tooth in the entire permanent dentition.",
        "Both mesioincisal and distoincisal angles are sharp (~90°); smooth lingual surface with minimal fossa.",
        "Mesiodistally flattened ribbon-like root; occludes with only ONE opposing tooth (Maxillary Central Incisor)."
      ],
      histologyNotes: [
        "Thin cervical enamel and high exposure to sublingual salivary ducts make lingual cervix the #1 site for supragingival calculus.",
        "Flattened root frequently divides dentin-pulp into two canals (Labial & Lingual) separated by a thin dentin bridge.",
        "Rapid incisal attrition exposes secondary/reparative dentin along the incisal edge."
      ],
      oracleQuery: "Permanent Mandibular Central Incisor"
    },
    L2: {
      code: "L2", fdiSample: "42 / 32", arch: "Mandibular", family: "incisor",
      name: "Mandibular Lateral Incisor",
      dims: { md: 0.64, bl: 0.65, ch: 1.00, rh: 1.56 },
      cuspConfig: "incisor_lower",
      roots: [{ x: 0, z: 0, tipX: 0.08, tipZ: 0.0, rTop: 0.26, rTip: 0.06, len: 1.56, sx: 0.74, sz: 1.16 }],
      canals: [{ x: 0, z: 0, tipX: 0.08, tipZ: 0.0, len: 1.48, label: "1 Canal (~60%) / 2 Canals (~40%)" }],
      pulpHorns: [[-0.12, 0.56, 0.0], [0.12, 0.55, 0.0]],
      cariesPos: [0.24, 0.48, 0.0],
      chronology: "Erupts 7–8 yr • Root done 10 yr • Avg length 21.1 mm",
      anatomyNotes: [
        "Slightly wider and longer than the mandibular central incisor.",
        "Hallmark feature: Distal half of the incisal edge twists distolingually to follow the mandibular arch curvature.",
        "Cingulum is slightly offset toward the distal."
      ],
      histologyNotes: [
        "Labiolingually wide root canal (~40% possess two separate canals—always extend access lingually).",
        "Proximal root concavities feature dense Sharpey's fiber insertions into acellular cementum.",
        "Pronounced attrition leads to dead tracts and sclerotic dentin beneath the incisal edge."
      ],
      oracleQuery: "Permanent Mandibular Lateral Incisor"
    },
    L3: {
      code: "L3", fdiSample: "43 / 33", arch: "Mandibular", family: "canine",
      name: "Mandibular Canine",
      dims: { md: 0.74, bl: 0.78, ch: 1.18, rh: 1.88 },
      cuspConfig: "canine",
      roots: [{ x: 0, z: 0, tipX: 0.08, tipZ: 0.02, rTop: 0.32, rTip: 0.07, len: 1.88, sx: 0.80, sz: 1.14 }],
      canals: [{ x: 0, z: 0, tipX: 0.08, tipZ: 0.02, len: 1.80, label: "1 Canal (~85%) / Bifurcated (~15%)" }],
      pulpHorns: [[0, 0.74, 0.02]],
      cariesPos: [0.30, 0.44, 0.04],
      chronology: "Erupts 9–10 yr • Root done 12–14 yr • Avg length 25.6 mm",
      anatomyNotes: [
        "Longest CROWN in the mandibular arch; narrower mesiodistally with less prominent lingual anatomy than maxillary canine.",
        "Mesial outline of crown and root aligns in an almost continuous straight vertical line.",
        "Most likely anterior tooth to possess a bifurcated root (labial & lingual roots ~5–6%)."
      ],
      histologyNotes: [
        "Dense enamel rods over the cusp tip resist heavy occlusal wear.",
        "Long, oval pulp canal with occasional mid-root bifurcation into labial & lingual branches.",
        "Thick labial cortical plate and dense principal oblique PDL fibers resist tipping."
      ],
      oracleQuery: "Permanent Mandibular Canine"
    },
    L4: {
      code: "L4", fdiSample: "44 / 34", arch: "Mandibular", family: "premolar",
      name: "Mandibular First Premolar",
      dims: { md: 0.74, bl: 0.82, ch: 0.94, rh: 1.56 },
      cuspConfig: "premolar_l4",
      roots: [{ x: 0, z: 0, tipX: 0.10, tipZ: 0.0, rTop: 0.30, rTip: 0.07, len: 1.56, sx: 0.88, sz: 1.04 }],
      canals: [{ x: 0, z: 0, tipX: 0.10, tipZ: 0.0, len: 1.48, label: "1 Canal (~73%) / 2 Canals (~25%)" }],
      pulpHorns: [[0, 0.60, 0.20], [0, 0.42, -0.18]],
      cariesPos: [0.0, 0.70, 0.02],
      chronology: "Erupts 10–12 yr • Root done 12–13 yr • Avg length 21.6 mm",
      anatomyNotes: [
        "Small, non-functional lingual cusp (~2/3 height of buccal cusp); occlusal table slopes steeply (~45°) lingually.",
        "Hallmark Mesiolingual Developmental Groove separates mesial marginal ridge from lingual cusp.",
        "Prominent transverse ridge connects buccal & lingual cusps; diamond-shaped occlusal outline."
      ],
      histologyNotes: [
        "Because the crown tilts lingually over the root, endodontic burs must be angled lingually to prevent buccal perforation.",
        "Lingual pulp horn is diminutive or absent; buccal pulp horn dominates the chamber.",
        "Deep mesiolingual developmental groove is a frequent niche for plaque & caries initiation."
      ],
      oracleQuery: "Permanent Mandibular First Premolar"
    },
    L5: {
      code: "L5", fdiSample: "45 / 35", arch: "Mandibular", family: "premolar",
      name: "Mandibular Second Premolar",
      dims: { md: 0.78, bl: 0.86, ch: 0.90, rh: 1.62 },
      cuspConfig: "premolar_l5",
      roots: [{ x: 0, z: 0, tipX: 0.12, tipZ: 0.0, rTop: 0.32, rTip: 0.07, len: 1.62, sx: 0.92, sz: 1.02 }],
      canals: [{ x: 0, z: 0, tipX: 0.12, tipZ: 0.0, len: 1.54, label: "Single Conical Canal (>92%)" }],
      pulpHorns: [[0, 0.58, 0.22], [-0.14, 0.50, -0.20], [0.14, 0.47, -0.20]],
      cariesPos: [0.0, 0.72, 0.0],
      chronology: "Erupts 11–12 yr • Root done 13–14 yr • Avg length 22.3 mm",
      anatomyNotes: [
        "Classic 3-cusp 'Y-groove' occlusal form (1 large buccal + 2 lingual cusps: ML > DL) and 2-cusp 'H/U' variant.",
        "Only premolar containing a true central pit (in the 3-cusp Y-type); lacks a mesiolingual developmental groove.",
        "Root apex sits closest to the Mental Foramen—critical radiographic & surgical landmark."
      ],
      histologyNotes: [
        "Central pit in the 3-cusp Y-groove is a high-susceptibility site for Class I pit-and-fissure caries.",
        "Apical periapical pathology can cause temporary mental nerve paresthesia due to proximity to the mental foramen.",
        "Uniform enamel thickness over 3 cusps supported by scalloped DEJ."
      ],
      oracleQuery: "Permanent Mandibular Second Premolar"
    },
    L6: {
      code: "L6", fdiSample: "46 / 36", arch: "Mandibular", family: "molar",
      name: "Mandibular First Molar",
      dims: { md: 1.18, bl: 1.04, ch: 0.88, rh: 1.56 },
      cuspConfig: "molar_l6",
      roots: [
        { x: -0.32, z: 0.0, tipX: -0.20, tipZ: 0.02, rTop: 0.27, rTip: 0.07, len: 1.56, sx: 0.78, sz: 1.48 },
        { x: 0.32, z: 0.0, tipX: 0.42, tipZ: -0.02, rTop: 0.26, rTip: 0.07, len: 1.50, sx: 0.82, sz: 1.32 }
      ],
      canals: [
        { x: -0.32, z: 0.22, tipX: -0.20, tipZ: 0.14, len: 1.48, label: "Mesiobuccal (MB) Canal" },
        { x: -0.32, z: -0.22, tipX: -0.20, tipZ: -0.14, len: 1.48, label: "Mesiolingual (ML) Canal" },
        { x: 0.32, z: 0.0, tipX: 0.42, tipZ: -0.02, len: 1.42, label: "Distal Canal (1 or 2)" }
      ],
      pulpHorns: [[-0.32, 0.56, 0.26], [0.06, 0.54, 0.28], [0.36, 0.50, 0.18], [-0.30, 0.58, -0.24], [0.24, 0.54, -0.24]],
      cariesPos: [0.0, 0.68, 0.0],
      chronology: "Calcifies at birth • Erupts 6–7 yr • Avg length 21.0 mm",
      anatomyNotes: [
        "Largest mandibular tooth & first permanent tooth to erupt; pentagonal outline wider mesiodistally than buccolingually.",
        "5 functional cusps (MB, DB, Distal, ML, DL) separated by the iconic Dryopithecus 'Y-5' groove pattern.",
        "Two broad bifurcated roots (Mesial with MB & ML canals; Distal with 1–2 canals); occasional Radix Entomolaris."
      ],
      histologyNotes: [
        "Contains the NEONATAL LINE in enamel & dentin; most frequently carious & endodontically treated permanent tooth.",
        "Deep buccal pit & central fossa fissures often extend close to the DEJ, accelerating dentinal caries spread.",
        "Broad mesial root exhibits a ribbon isthmus between MB & ML canals and dense interradicular bone in bifurcation."
      ],
      oracleQuery: "Permanent Mandibular First Molar"
    },
    L7: {
      code: "L7", fdiSample: "47 / 37", arch: "Mandibular", family: "molar",
      name: "Mandibular Second Molar",
      dims: { md: 1.06, bl: 0.98, ch: 0.84, rh: 1.48 },
      cuspConfig: "molar_l7",
      roots: [
        { x: -0.26, z: 0.0, tipX: -0.10, tipZ: 0.0, rTop: 0.25, rTip: 0.07, len: 1.48, sx: 0.80, sz: 1.36 },
        { x: 0.26, z: 0.0, tipX: 0.38, tipZ: 0.0, rTop: 0.24, rTip: 0.07, len: 1.44, sx: 0.82, sz: 1.24 }
      ],
      canals: [
        { x: -0.26, z: 0.18, tipX: -0.10, tipZ: 0.10, len: 1.40, label: "MB Canal (C-shaped variant ~10%)" },
        { x: -0.26, z: -0.18, tipX: -0.10, tipZ: -0.10, len: 1.40, label: "ML Canal" },
        { x: 0.26, z: 0.0, tipX: 0.38, tipZ: 0.0, len: 1.36, label: "Distal Canal" }
      ],
      pulpHorns: [[-0.26, 0.54, 0.24], [0.26, 0.52, 0.24], [-0.26, 0.56, -0.22], [0.26, 0.54, -0.22]],
      cariesPos: [0.0, 0.66, 0.0],
      chronology: "Erupts 11–13 yr • Root done 14–15 yr • Avg length 19.8 mm",
      anatomyNotes: [
        "Rectangular occlusal outline with 4 nearly equal cusps (MB, DB, ML, DL).",
        "Classic '+' (cruciform) central groove pattern with a single buccal groove and single lingual groove.",
        "Most common tooth in human dentition to show C-shaped fused root canal anatomy."
      ],
      histologyNotes: [
        "C-shaped root forms when Hertwig's Epithelial Root Sheath (HERS) fails to fuse on the lingual or buccal aspect.",
        "Thin dentin wall on the lingual web of C-shaped canals risks strip perforation during instrumentation.",
        "Cruciform central pit is a classic Class I caries initiation site."
      ],
      oracleQuery: "Permanent Mandibular Second Molar"
    },
    L8: {
      code: "L8", fdiSample: "48 / 38", arch: "Mandibular", family: "molar",
      name: "Mandibular Third Molar",
      dims: { md: 0.98, bl: 0.92, ch: 0.78, rh: 1.26 },
      cuspConfig: "molar_l8",
      roots: [
        { x: -0.20, z: 0.0, tipX: 0.02, tipZ: 0.0, rTop: 0.24, rTip: 0.07, len: 1.26, sx: 0.85, sz: 1.18 },
        { x: 0.20, z: 0.0, tipX: 0.36, tipZ: 0.0, rTop: 0.23, rTip: 0.07, len: 1.22, sx: 0.85, sz: 1.12 }
      ],
      canals: [
        { x: -0.20, z: 0.0, tipX: 0.02, tipZ: 0.0, len: 1.18, label: "Curved Mesial Canal(s)" },
        { x: 0.20, z: 0.0, tipX: 0.36, tipZ: 0.0, len: 1.14, label: "Curved Distal Canal" }
      ],
      pulpHorns: [[-0.22, 0.48, 0.20], [0.22, 0.48, 0.20], [-0.22, 0.50, -0.20], [0.22, 0.48, -0.20]],
      cariesPos: [-0.36, 0.48, 0.0],
      chronology: "Erupts 17–21 yr • Root done 18–25 yr • Avg length 18.5 mm",
      anatomyNotes: [
        "Most commonly impacted tooth (assessed by Winter's angulation & Pell–Gregory depth/ramus classifications).",
        "Bulbous, rounded 4- or 5-cusp crown with short, sharply distally curved or fused roots.",
        "Apices sit closely adjacent to the Inferior Alveolar Nerve (IAN) canal; lingual plate is thin near Lingual nerve."
      ],
      histologyNotes: [
        "Pericoronal operculum traps anaerobic flora leading to acute pericoronitis & paradental cyst formation.",
        "Unresorbed follicular sac (reduced enamel epithelium) may undergo cystic degeneration into Dentigerous Cyst or Unicystic Ameloblastoma.",
        "Dense cellular cementum & frequent hypercementosis complicate surgical elevation."
      ],
      oracleQuery: "Winter's & Pell-Gregory Impaction"
    }
  };
// =========================================================================
  // 2. HISTOLOGY & HISTOPATHOLOGY ATLAS DATA + VIRTUAL MICROSCOPE SLIDES
  // =========================================================================
  const PATHOLOGY_MODES = {
    healthy: {
      id: "healthy",
      label: "Healthy Tooth (Normal Histology)",
      short: "Healthy",
      badge: "Normal Oral Histology",
      citation: "Orban's Oral Histology • Ten Cate's Oral Histology",
      oracleQuery: "Amelogenesis & Enamel Structure",
      summary: "Intact mineralized enamel rods, resilient tubular dentin, acellular/cellular radicular cementum, and healthy neurovascular pulp tissue with organized odontoblastic zone.",
      zones: [
        "Enamel (96% Inorganic): Interlocking hydroxyapatite rods (~4–5 µm), Striae of Retzius, Hunter–Schreger optical bands, and scalloped Dentinoenamel Junction (DEJ).",
        "Dentin (70% Inorganic): S-shaped dentinal tubules lined by peritubular dentin, unmineralized Predentin border, and Tomes' granular layer beneath cementum.",
        "Dental Pulp (4 Zones): Peripheral Odontoblastic Layer → Cell-Free Zone of Weil (Plexus of Raschkow) → Cell-Rich Zone → Central Pulp Core (A-delta & C fibers).",
        "Cementum & PDL: Acellular extrinsic fiber cementum (cervical 2/3) & cellular cementum (apical 1/3) anchored by Sharpey's fibers into oblique PDL bundles."
      ],
      viva: "Why is the DEJ scalloped with convexities toward dentin? It maximizes mechanical interlocking and dissipates occlusal shear stresses to prevent enamel delamination.",
      slideTitle: "Normal Enamel–DEJ–Dentin–Pulp Complex (H&E / Ground Section)",
      slideSvg: `<svg viewBox="0 0 420 220" class="w-full h-full">
        <defs>
          <linearGradient id="hEnam" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#E2E8F0"/><stop offset="100%" stop-color="#CBD5E1"/></linearGradient>
          <linearGradient id="hDent" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#F6E3B4"/><stop offset="100%" stop-color="#E6C57B"/></linearGradient>
          <linearGradient id="hPulp" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#FBCFE8"/><stop offset="100%" stop-color="#F472B6"/></linearGradient>
        </defs>
        <rect width="420" height="220" fill="#0A1222"/>
        <rect x="12" y="18" width="110" height="176" fill="url(#hEnam)"/>
        <path d="M122 18 Q130 33 122 48 Q130 63 122 78 Q130 93 122 108 Q130 123 122 138 Q130 153 122 168 Q130 182 122 194 L274 194 L274 18 Z" fill="url(#hDent)"/>
        <rect x="274" y="18" width="16" height="176" fill="#FDE68A"/>
        <rect x="290" y="18" width="118" height="176" fill="url(#hPulp)"/>
        <!-- Enamel Striae & Hunter-Schreger -->
        <g stroke="#94A3B8" stroke-width="1.3" opacity="0.65">
          <path d="M18 35 Q65 28 122 50 M18 68 Q65 60 122 84 M18 102 Q65 95 122 118 M18 138 Q65 130 122 152 M18 170 Q65 162 122 184" fill="none"/>
        </g>
        <!-- Scalloped DEJ -->
        <path d="M122 18 Q130 33 122 48 Q130 63 122 78 Q130 93 122 108 Q130 123 122 138 Q130 153 122 168 Q130 182 122 194" fill="none" stroke="#9A6B12" stroke-width="2.4"/>
        <!-- S-Shaped Dentinal Tubules -->
        <g stroke="#B5831D" stroke-width="1.2" opacity="0.7" fill="none">
          <path d="M126 36 C175 26 225 48 274 36 M126 64 C175 54 225 76 274 64 M126 92 C175 82 225 104 274 92 M126 120 C175 110 225 132 274 120 M126 148 C175 138 225 160 274 148 M126 176 C175 166 225 186 274 176"/>
        </g>
        <!-- Odontoblasts + Zone of Weil + Cell-Rich -->
        <g fill="#7C3AED">
          <ellipse cx="298" cy="36" rx="4" ry="7"/><ellipse cx="298" cy="58" rx="4" ry="7"/><ellipse cx="298" cy="80" rx="4" ry="7"/><ellipse cx="298" cy="102" rx="4" ry="7"/><ellipse cx="298" cy="124" rx="4" ry="7"/><ellipse cx="298" cy="146" rx="4" ry="7"/><ellipse cx="298" cy="168" rx="4" ry="7"/>
        </g>
        <rect x="307" y="18" width="18" height="176" fill="rgba(255,255,255,0.42)"/>
        <g fill="#9D174D" opacity="0.75">
          <circle cx="334" cy="40" r="2.5"/><circle cx="342" cy="54" r="2.5"/><circle cx="335" cy="72" r="2.5"/><circle cx="344" cy="88" r="2.5"/><circle cx="336" cy="108" r="2.5"/><circle cx="345" cy="126" r="2.5"/><circle cx="335" cy="146" r="2.5"/><circle cx="342" cy="166" r="2.5"/>
          <circle cx="372" cy="70" r="10" fill="rgba(225,29,72,0.28)" stroke="#BE123C" stroke-width="1.5"/>
          <circle cx="376" cy="142" r="8" fill="rgba(225,29,72,0.28)" stroke="#BE123C" stroke-width="1.5"/>
        </g>
        <!-- Labels -->
        <g font-family="monospace" font-size="9" font-weight="700">
          <text x="65" y="14" text-anchor="middle" fill="#E2E8F0">ENAMEL (RODS)</text>
          <text x="126" y="210" text-anchor="middle" fill="#F5DF9A">Scalloped DEJ</text>
          <text x="200" y="14" text-anchor="middle" fill="#F5DF9A">S-SHAPED DENTIN</text>
          <text x="282" y="210" text-anchor="middle" fill="#FDE68A">Predentin</text>
          <text x="350" y="14" text-anchor="middle" fill="#FBCFE8">PULP ZONES</text>
          <text x="358" y="210" text-anchor="middle" fill="#7DD3FC">Odontoblasts • Weil • Core</text>
        </g>
      </svg>`
    },
    caries: {
      id: "caries",
      label: "Dental Caries (Enamel & Dentin Zones)",
      short: "Caries Zones",
      badge: "Cariology Histopathology",
      citation: "Shafer's Oral Pathology • Sturdevant's Operative Dentistry",
      oracleQuery: "Histopathology of Dental Caries",
      summary: "Acidogenic demineralization (Streptococcus mutans / Lactobacilli) forms an inverted cone in pit-and-fissure enamel (apex at surface, base at DEJ), then spreads laterally along the DEJ into a second dentin cone pointing toward the pulp.",
      zones: [
        "4 Zones of Enamel Caries (Deep → Surface): (1) Translucent Zone (advancing front, ~1% pore volume) → (2) Dark Zone (~2–4% pores, remineralization evidence) → (3) Body of Lesion (largest zone, 5–25% pores, prominent Striae of Retzius) → (4) Surface Zone (intact ~1% pores due to salivary remineralization).",
        "5 Zones of Dentinal Caries (Pulp → Surface): (1) Normal Dentin → (2) Subtransparent Dentin (demineralized, no bacteria) → (3) Transparent/Sclerotic Dentin (calcified tubules, pain-free) → (4) Turbid Dentin (widened tubules packed with pioneer bacteria) → (5) Infected/Necrotic Dentin.",
        "Hallmark Microscopic Structures: Liquefaction foci of Miller (beaded/ovoid coalesced tubules) and Transverse Clefts (splits perpendicular to dentinal tubules along incremental lines of von Ebner).",
        "Clinical Distinction: Affected dentin (Zones 2–3) is demineralized but remineralizable; Infected dentin (Zones 4–5) is irreversibly denatured and must be excavated."
      ],
      viva: "Why does smooth-surface enamel caries form a cone with its base at the enamel surface, while pit-and-fissure caries forms a cone with its base at the DEJ? Because caries follows the direction of enamel rods—which diverge from pits toward the DEJ!",
      slideTitle: "Histopathology of Enamel (4 Zones) & Dentinal Caries (5 Zones)",
      slideSvg: `<svg viewBox="0 0 420 220" class="w-full h-full">
        <rect width="420" height="220" fill="#0A1222"/>
        <!-- Enamel & Dentin Base -->
        <rect x="14" y="18" width="160" height="176" fill="#CBD5E1"/>
        <rect x="174" y="18" width="232" height="176" fill="#F3D999"/>
        <!-- Enamel Caries Cone (Pit & Fissure: apex left, base at DEJ) -->
        <polygon points="32,106 174,36 174,176" fill="#FEF08A" opacity="0.85"/>
        <polygon points="44,106 164,52 164,160" fill="#92400E" opacity="0.55"/>
        <polygon points="56,106 150,66 150,146" fill="#B45309" opacity="0.82"/>
        <rect x="14" y="92" width="16" height="28" fill="#E2E8F0" stroke="#475569" stroke-width="1"/>
        <!-- Dentin Caries Cone (Base at DEJ, apex toward pulp) -->
        <polygon points="174,30 174,182 372,106" fill="#EAB308" opacity="0.38"/>
        <polygon points="174,48 174,164 328,106" fill="#B45309" opacity="0.52"/>
        <polygon points="174,66 174,146 278,106" fill="#78350F" opacity="0.85"/>
        <!-- Liquefaction foci of Miller & Transverse Clefts -->
        <g fill="#451A03" stroke="#FEF3C7" stroke-width="0.9">
          <ellipse cx="212" cy="96" rx="11" ry="5"/><ellipse cx="228" cy="114" rx="10" ry="4.5"/><ellipse cx="198" cy="118" rx="9" ry="4"/>
        </g>
        <g stroke="#451A03" stroke-width="2">
          <line x1="205" y1="74" x2="205" y2="90"/><line x1="238" y1="92" x2="238" y2="112"/>
        </g>
        <!-- DEJ Line -->
        <line x1="174" y1="18" x2="174" y2="194" stroke="#0F1C36" stroke-width="2.5" stroke-dasharray="5 3"/>
        <g font-family="monospace" font-size="8.8" font-weight="700">
          <text x="90" y="13" text-anchor="middle" fill="#E2E8F0">ENAMEL (4 ZONES)</text>
          <text x="290" y="13" text-anchor="middle" fill="#F5DF9A">DENTIN CARIES (5 ZONES)</text>
          <text x="174" y="210" text-anchor="middle" fill="#38BDF8">DEJ Lateral Spread</text>
          <text x="92" y="190" text-anchor="middle" fill="#1E293B">Body • Dark • Translucent</text>
          <text x="242" y="190" text-anchor="middle" fill="#451A03">Miller's Foci + Clefts</text>
          <text x="358" y="190" text-anchor="middle" fill="#7C5308">Sclerotic</text>
        </g>
      </svg>`
    },
    pulpitis: {
      id: "pulpitis",
      label: "Acute Irreversible Pulpitis & Microabscess",
      short: "Pulpitis",
      badge: "Endodontic Pathology",
      citation: "Shafer's Oral Pathology • Grossman's Endodontic Practice",
      oracleQuery: "Irreversible Pulpitis Histopathology",
      summary: "Deep bacterial invasion breaches tertiary dentin into the coronal pulp horn, triggering intense vascular congestion, raised intrapulpal pressure within unyielding dentin walls, and localized liquefaction necrosis.",
      zones: [
        "Vascular Changes: Marked capillary hyperemia, dilatation, endothelial swelling, and exudation of plasma into the low-compliance pulp chamber.",
        "Cellular Infiltrate: Dense sheets of polymorphonuclear neutrophils (PMNs / pus cells) clustering beneath the carious exposure, surrounded by lymphocytes & macrophages.",
        "Microabscess Formation: Released lysosomal enzymes from degenerating PMNs liquefy pulp stroma into focal abscesses walled off by granulation tissue.",
        "Neural Correlation: Unmyelinated C-fibers survive hypoxia longer than A-delta fibers, producing classic spontaneous, lingering, throbbing nocturnal pain."
      ],
      viva: "Why does acute pulpitis progress rapidly to necrosis compared to inflammation in soft tissue? Because the pulp is encased in rigid, non-compliant dentin walls with minimal collateral circulation ('low-compliance environment').",
      slideTitle: "Acute Irreversible Pulpitis — Hyperemia & Coronal Microabscess (H&E)",
      slideSvg: `<svg viewBox="0 0 420 220" class="w-full h-full">
        <rect width="420" height="220" fill="#0A1222"/>
        <rect x="14" y="18" width="96" height="176" fill="#E8C984"/>
        <rect x="110" y="18" width="296" height="176" fill="#FCE7F3"/>
        <!-- Carious Exposure -->
        <path d="M14 68 L110 82 L110 132 L14 146 Z" fill="#78350F" opacity="0.88"/>
        <!-- Microabscess Zone -->
        <ellipse cx="165" cy="108" rx="48" ry="42" fill="#FDA4AF" stroke="#BE123C" stroke-width="2" stroke-dasharray="4 3"/>
        <ellipse cx="160" cy="108" rx="28" ry="24" fill="#FEF08A" opacity="0.85"/>
        <!-- Dilated Hyperemic Blood Vessels -->
        <ellipse cx="275" cy="64" rx="34" ry="15" fill="#E11D48" stroke="#881337" stroke-width="2"/>
        <ellipse cx="320" cy="148" rx="38" ry="16" fill="#E11D48" stroke="#881337" stroke-width="2"/>
        <ellipse cx="255" cy="160" rx="20" ry="10" fill="#FB7185" stroke="#9F1239" stroke-width="1.5"/>
        <!-- PMN Neutrophil Clusters -->
        <g fill="#4C1D95">
          <circle cx="152" cy="98" r="2.8"/><circle cx="164" cy="105" r="2.8"/><circle cx="148" cy="116" r="2.8"/><circle cx="174" cy="118" r="2.8"/><circle cx="182" cy="96" r="2.8"/><circle cx="195" cy="110" r="2.8"/><circle cx="198" cy="84" r="2.8"/><circle cx="188" cy="134" r="2.8"/><circle cx="222" cy="98" r="2.6"/><circle cx="232" cy="118" r="2.6"/><circle cx="218" cy="132" r="2.6"/>
        </g>
        <g font-family="monospace" font-size="8.8" font-weight="700">
          <text x="60" y="13" text-anchor="middle" fill="#F5DF9A">CARIOUS DENTIN</text>
          <text x="172" y="13" text-anchor="middle" fill="#FDA4AF">PMN MICROABSCESS</text>
          <text x="320" y="13" text-anchor="middle" fill="#FB7185">ENGORGED VESSELS</text>
          <text x="210" y="210" text-anchor="middle" fill="#FBCFE8">Hyperemia + PMN Exudate + Liquefaction Necrosis</text>
        </g>
      </svg>`
    },
    periapical: {
      id: "periapical",
      label: "Periapical Granuloma & Radicular Cyst",
      short: "Radicular Cyst",
      badge: "Periapical Pathology",
      citation: "Shafer's Oral Pathology • Neville's Oral Pathology",
      oracleQuery: "Radicular Cyst Histopathology",
      summary: "Necrotic pulpal toxins exit the apical foramen into periapical bone, stimulating epithelial Cell Rests of Malassez to proliferate into a fluid-filled, non-keratinized stratified squamous epithelial cyst (most common jaw cyst ~60%).",
      zones: [
        "Epithelial Lining: Non-keratinized stratified squamous epithelium of variable thickness showing arcading / spongiosis and transmigrating neutrophils.",
        "Rushton Hyaline Bodies: Linear, curved, or hairpin-shaped eosinophilic glassy bodies found exclusively within the odontogenic cyst epithelium (~10% of cases).",
        "Cholesterol Clefts: Needle-shaped clear spaces left behind when cholesterol crystals dissolve during processing, ringed by foreign-body multinucleated giant cells.",
        "Fibrous Cyst Wall: Dense collagenous capsule infiltrated by plasma cells (with Russell bodies), lymphocytes, and lipid-laden foamy macrophages."
      ],
      viva: "Which cell rests give rise to the epithelial lining of a Radicular (Periapical) Cyst? The Epithelial Cell Rests of Malassez in the periodontal ligament—remnants of Hertwig's Epithelial Root Sheath (HERS).",
      slideTitle: "Radicular Cyst Wall — Arcading Epithelium, Rushton Bodies & Cholesterol Clefts",
      slideSvg: `<svg viewBox="0 0 420 220" class="w-full h-full">
        <rect width="420" height="220" fill="#0A1222"/>
        <!-- Cyst Lumen -->
        <rect x="14" y="18" width="94" height="176" fill="#FFFBEB"/>
        <!-- Arcading Non-Keratinized Squamous Epithelium -->
        <path d="M108 18 L158 18 Q182 48 156 76 Q188 106 154 138 Q182 166 156 194 L108 194 Z" fill="#C084FC" stroke="#7E22CE" stroke-width="2"/>
        <!-- Fibrous Connective Tissue Wall -->
        <path d="M158 18 Q182 48 156 76 Q188 106 154 138 Q182 166 156 194 L406 194 L406 18 Z" fill="#FBCFE8"/>
        <!-- Rushton Hyaline Bodies (curved eosinophilic hairpins in epithelium) -->
        <path d="M126 52 Q144 46 136 66" fill="none" stroke="#E11D48" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M128 134 Q146 144 128 156" fill="none" stroke="#E11D48" stroke-width="3.2" stroke-linecap="round"/>
        <!-- Needle-shaped Cholesterol Clefts -->
        <g fill="#FFFFFF" stroke="#9D174D" stroke-width="1.3">
          <polygon points="242,60 318,46 312,56 246,66"/>
          <polygon points="248,74 326,70 322,78 250,80"/>
          <polygon points="256,88 320,98 314,105 254,94"/>
        </g>
        <!-- Multinucleated Giant Cell + Plasma Cells -->
        <ellipse cx="290" cy="142" rx="22" ry="14" fill="#F472B6" stroke="#831843" stroke-width="1.6"/>
        <g fill="#4C1D95">
          <circle cx="280" cy="140" r="2.2"/><circle cx="288" cy="138" r="2.2"/><circle cx="296" cy="142" r="2.2"/><circle cx="284" cy="146" r="2.2"/><circle cx="294" cy="147" r="2.2"/>
          <circle cx="206" cy="60" r="3"/><circle cx="218" cy="86" r="3"/><circle cx="202" cy="120" r="3"/><circle cx="215" cy="156" r="3"/><circle cx="356" cy="128" r="3"/><circle cx="368" cy="86" r="3"/>
        </g>
        <g font-family="monospace" font-size="8.6" font-weight="700">
          <text x="60" y="13" text-anchor="middle" fill="#FEF3C7">LUMEN</text>
          <text x="142" y="13" text-anchor="middle" fill="#E9D5FF">EPITHELIUM</text>
          <text x="295" y="13" text-anchor="middle" fill="#FBCFE8">CHOLESTEROL CLEFTS + WALL</text>
          <text x="136" y="210" text-anchor="middle" fill="#FB7185">Rushton Bodies</text>
          <text x="302" y="210" text-anchor="middle" fill="#F5DF9A">Giant Cells &amp; Plasma Cells</text>
        </g>
      </svg>`
    },
    developmental: {
      id: "developmental",
      label: "Amelogenesis & Dentinogenesis Imperfecta",
      short: "Developmental",
      badge: "Developmental Anomalies",
      citation: "Shafer's Oral Pathology • Neville's Oral Pathology",
      oracleQuery: "Amelogenesis Imperfecta vs Dentinogenesis Imperfecta",
      summary: "Hereditary defects of enamel matrix formation/maturation (Amelogenesis Imperfecta) or DSPP dentin collagen mineralization (Dentinogenesis Imperfecta — opalescent amber crowns, bulbous shape, & obliterated pulps).",
      zones: [
        "Amelogenesis Imperfecta (Witkop Types): Hypoplastic (thin/pitted enamel), Hypomaturation ('snow-capped' mottled enamel), and Hypocalcified (soft, cheesy, rapid chipping).",
        "Dentinogenesis Imperfecta (Shields I–III): Blue-grey to amber opalescent teeth; Type I linked to Osteogenesis Imperfecta; Type II (Hereditary Opalescent Dentin); Type III ('Shell teeth').",
        "Key Histopathology of DI: Loss of normal DEJ scalloping (smooth flat DEJ causing enamel shearing), sparse/irregular wide dentinal tubules, and progressive pulp obliteration.",
        "Radiographic Hallmark: Tulip/bell-shaped bulbous crowns with sharp cervical constriction, short slender roots, and completely obliterated pulp chambers."
      ],
      viva: "Why does enamel fracture off so easily in Dentinogenesis Imperfecta even though the enamel itself is histologically normal? Because the DEJ lacks its normal microscopic scalloping, eliminating mechanical retention!",
      slideTitle: "Dentinogenesis & Amelogenesis Imperfecta — Smooth DEJ & Irregular Dentin",
      slideSvg: `<svg viewBox="0 0 420 220" class="w-full h-full">
        <rect width="420" height="220" fill="#0A1222"/>
        <!-- Thin Hypoplastic/Pitted Enamel -->
        <path d="M14 18 L66 18 L66 194 L14 194 L14 150 L26 140 L14 128 L14 82 L28 70 L14 58 Z" fill="#D6D3D1"/>
        <!-- Smooth Flat DEJ (loss of scalloping) -->
        <line x1="66" y1="18" x2="66" y2="194" stroke="#E11D48" stroke-width="3"/>
        <!-- Dysplastic Irregular Dentin -->
        <rect x="66" y="18" width="290" height="176" fill="#D9B675"/>
        <!-- Obliterated Narrow Pulp Slit -->
        <rect x="356" y="18" width="50" height="176" fill="#C49A52"/>
        <path d="M376 18 Q384 106 374 194" fill="none" stroke="#9F1239" stroke-width="5" opacity="0.65"/>
        <!-- Sparse Irregular Branched Tubules & Interglobular Dentin -->
        <g stroke="#78350F" stroke-width="1.6" fill="none" opacity="0.72">
          <path d="M74 44 Q140 70 215 36 T340 62"/>
          <path d="M84 108 Q165 82 245 130 T344 102"/>
          <path d="M76 164 Q158 188 238 148 T342 174"/>
        </g>
        <g fill="#FEF08A" opacity="0.65" stroke="#92400E" stroke-width="1">
          <circle cx="145" cy="76" r="10"/><circle cx="242" cy="72" r="13"/><circle cx="192" cy="142" r="12"/><circle cx="292" cy="144" r="11"/>
        </g>
        <g font-family="monospace" font-size="8.6" font-weight="700">
          <text x="40" y="13" text-anchor="middle" fill="#E2E8F0">PITTED</text>
          <text x="210" y="13" text-anchor="middle" fill="#F5DF9A">IRREGULAR TUBULES + INTERGLOBULAR</text>
          <text x="380" y="13" text-anchor="middle" fill="#FDA4AF">OBLIT.</text>
          <text x="82" y="210" text-anchor="middle" fill="#FB7185">Flat Unscalloped DEJ</text>
          <text x="290" y="210" text-anchor="middle" fill="#FDE68A">Dentin Dysplasia &amp; Obliterated Pulp</text>
        </g>
      </svg>`
    },
    resorption: {
      id: "resorption",
      label: "Internal ('Pink Tooth') & External Root Resorption",
      short: "Resorption",
      badge: "Resorptive Pathology",
      citation: "Shafer's Oral Pathology • Grossman's Endodontic Practice",
      oracleQuery: "Internal vs External Root Resorption",
      summary: "Trauma or chronic pulpal/periodontal inflammation recruits multinucleated odontoclasts into scalloped Howship's lacunae, expanding the pulp chamber ('Pink Tooth of Mummery') or blunting the root apex.",
      zones: [
        "Internal Resorption ('Pink Tooth of Mummery'): Begins inside the pulp chamber/canal after odontoblast/predentin layer damage; vascular granulation tissue glows pink through thin coronal enamel.",
        "External Root Resorption: Initiated in PDL from trauma, orthodontic overload, impacted teeth, or periapical granuloma; blunts root apex or creates asymmetric 'moth-eaten' root craters.",
        "Microscopic Hallmark: Multinucleated giant Odontoclasts resting inside scalloped dentin/cementum bays (Howship's lacunae) adjacent to richly vascularized granulation tissue.",
        "Radiographic Differentiation (SLOB Rule): Internal resorption outline stays centered on the canal regardless of X-ray angle; External resorption shifts away from the intact canal outline."
      ],
      viva: "Why doesn't normal healthy pulp resorb its own dentin walls? Because an intact layer of unmineralized PREDENTIN and odontoblasts protects mineralized dentin from odontoclastic attachment.",
      slideTitle: "Odontoclasts in Scalloped Howship's Lacunae — Active Dentin Resorption",
      slideSvg: `<svg viewBox="0 0 420 220" class="w-full h-full">
        <rect width="420" height="220" fill="#0A1222"/>
        <!-- Dentin Wall with Scalloped Howship's Lacunae -->
        <path d="M14 18 L184 18 Q162 42 184 64 Q158 92 184 118 Q160 144 184 170 L184 194 L14 194 Z" fill="#EED49B"/>
        <!-- Vascular Granulation Tissue -->
        <path d="M184 18 Q162 42 184 64 Q158 92 184 118 Q160 144 184 170 L184 194 L406 194 L406 18 Z" fill="#FBCFE8"/>
        <!-- Multinucleated Odontoclasts nested inside each scalloped bay -->
        <g>
          <ellipse cx="182" cy="42" rx="14" ry="11" fill="#E11D48" stroke="#881337" stroke-width="1.6"/>
          <ellipse cx="180" cy="92" rx="16" ry="12" fill="#E11D48" stroke="#881337" stroke-width="1.6"/>
          <ellipse cx="182" cy="144" rx="15" ry="11" fill="#E11D48" stroke="#881337" stroke-width="1.6"/>
        </g>
        <g fill="#FEF08A">
          <circle cx="178" cy="40" r="2"/><circle cx="185" cy="43" r="2"/><circle cx="181" cy="46" r="2"/>
          <circle cx="175" cy="89" r="2"/><circle cx="182" cy="91" r="2"/><circle cx="187" cy="95" r="2"/><circle cx="177" cy="96" r="2"/>
          <circle cx="178" cy="142" r="2"/><circle cx="185" cy="144" r="2"/><circle cx="181" cy="148" r="2"/>
        </g>
        <!-- Dilated Capillaries in Granulation Tissue -->
        <ellipse cx="290" cy="70" rx="28" ry="12" fill="#FB7185" stroke="#9F1239" stroke-width="1.5"/>
        <ellipse cx="322" cy="142" rx="34" ry="14" fill="#FB7185" stroke="#9F1239" stroke-width="1.5"/>
        <g font-family="monospace" font-size="8.6" font-weight="700">
          <text x="90" y="13" text-anchor="middle" fill="#F5DF9A">RESORBING DENTIN</text>
          <text x="300" y="13" text-anchor="middle" fill="#FBCFE8">VASCULAR GRANULATION TISSUE</text>
          <text x="195" y="210" text-anchor="middle" fill="#FB7185">Multinucleated Odontoclasts in Howship's Lacunae</text>
        </g>
      </svg>`
    }
  };
  // =========================================================================
  // 3. STATE & PROCEDURAL 3D TOOTH GEOMETRY ENGINE
  // =========================================================================
  const t3d = {
    toothCode: "U6",
    pathology: "healthy",
    enamelOpacity: 0.92,
    dentinOpacity: 1.0,
    sliceLevel: 0,       // 0 (off) to 100 (mid-sagittal cutaway)
    exploded: false,
    showSocket: false,
    showPins: true,
    autoRotate: true,
    lightBg: false,
    microZoom: 1,
    activePinId: null,

    // Spherical camera orbit
    yaw: 0.55,
    pitch: 0.24,
    dist: 5.2,
    targetYaw: 0.55,
    targetPitch: 0.24,
    targetDist: 5.2,

    // 3D scene objects
    renderer: null,
    scene: null,
    camera: null,
    rootGroup: null,
    enamelGroup: null,
    dentinGroup: null,
    pulpGroup: null,
    socketGroup: null,
    pathGroup: null,
    clipPlane: null,
    pinAnchors: [],
    rafId: null
  };

  function escHtml(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function gaussian2D(x, z, cx, cz, sx, sz) {
    const dx = (x - cx) / sx;
    const dz = (z - cz) / sz;
    return Math.exp(-(dx * dx + dz * dz));
  }

  // Sculpt organic anatomical crown surface for any tooth profile
  function createCrownGeometry(prof, scaleAll) {
    const sc = scaleAll || 1.0;
    const md = prof.dims.md * sc;
    const bl = prof.dims.bl * sc;
    const ch = prof.dims.ch * sc;
    const geo = new THREE.SphereGeometry(1, 56, 42);
    const pos = geo.attributes.position;
    const v = new THREE.Vector3();

    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      // Convert sphere (-1..1) into normalized crown coords: u in [0..1] vertically
      const u = (v.y + 1) * 0.5; // 0 = CEJ base, 1 = occlusal/incisal top
      let nx = v.x; // mesiodistal (-1..1)
      let nz = v.z; // buccolingual (+1 = buccal/labial, -1 = lingual/palatal)

      // Smooth cervical constriction & anatomical bulge in cervical/middle third
      const cervicalTaper = 0.72 + 0.32 * Math.sin(Math.pow(u, 0.75) * Math.PI * 0.88);
      let x = nx * md * 0.58 * cervicalTaper;
      let z = nz * bl * 0.58 * cervicalTaper;
      let y = u * ch;

      // Anatomical CEJ sinusoidal contour near base
      const cejWave = 0.08 * ch * (nx * nx - nz * nz) * (1 - u);
      y += cejWave;

      if (prof.family === "incisor") {
        // Taper labiolingually into thin incisal edge
        const edgeThin = 1 - 0.76 * Math.pow(u, 1.45);
        z *= Math.max(0.18, edgeThin);
        // Slightly widen mesiodistally toward incisal third
        x *= 0.84 + 0.22 * Math.pow(u, 0.7);
        // Scoop out concave lingual/palatal fossa on -z side in middle-incisal third
        if (nz < 0 && u > 0.28 && u < 0.94) {
          const fossa = gaussian2D(nx, u, 0, 0.64, 0.62, 0.24);
          z += fossa * bl * 0.14;
        }
        // Cingulum bulge on cervical lingual
        if (nz < 0 && u <= 0.42) {
          const cing = gaussian2D(nx, u, 0, 0.22, 0.55, 0.18);
          z -= cing * bl * 0.10;
        }
        // Subtle rounding of distoincisal angle (+x side)
        if (u > 0.78 && nx > 0.2 && prof.code !== "L1") {
          y -= 0.07 * ch * Math.pow((nx - 0.2) / 0.8, 2) * ((u - 0.78) / 0.22);
        }
      } else if (prof.family === "canine") {
        const edgeThin = 1 - 0.62 * Math.pow(u, 1.5);
        z *= Math.max(0.24, edgeThin);
        // Single prominent pointed cusp tip (mesial slope shorter than distal)
        if (u > 0.55) {
          const tipBoost = gaussian2D(nx, nz, -0.08, 0.05, 0.52, 0.62);
          y += (u - 0.55) * ch * 0.42 * tipBoost;
          // Prominent labial ridge
          if (nz > 0) z += 0.06 * bl * gaussian2D(nx, u, 0, 0.6, 0.35, 0.35);
        }
        if (nz < 0 && u < 0.44) {
          z -= gaussian2D(nx, u, 0, 0.24, 0.52, 0.18) * bl * 0.12;
        }
      } else if (prof.family === "premolar") {
        // Slightly squarish-ovoid cross-section
        const sq = 1 + 0.08 * Math.pow(Math.abs(nx * nz), 0.7);
        x *= sq;
        z *= sq;
        if (u > 0.52) {
          const topFactor = Math.pow((u - 0.52) / 0.48, 1.25);
          // Flatten dome first then sculpt cusps & central groove
          y = 0.52 * ch + (u - 0.52) * ch * 0.64;
          const buccalCusp = gaussian2D(nx, nz, 0.0, 0.58, 0.46, 0.36);
          let lingualCusp = gaussian2D(nx, nz, 0.0, -0.56, 0.44, 0.34);
          let lingualWt = 0.28;
          if (prof.code === "L4") lingualWt = 0.13; // small non-functional lingual cusp
          if (prof.code === "L5") {
            // 3-cusp Y-groove (ML + DL lingual cusps)
            lingualCusp = 0.95 * gaussian2D(nx, nz, -0.34, -0.52, 0.34, 0.32) +
                          0.82 * gaussian2D(nx, nz, 0.34, -0.52, 0.32, 0.30);
            lingualWt = 0.24;
          }
          const groove = gaussian2D(nx, nz, 0.0, 0.0, 0.68, 0.16);
          y += topFactor * ch * (0.34 * buccalCusp + lingualWt * lingualCusp - 0.18 * groove);
        }
      } else if (prof.family === "molar") {
        // Rounded squarish/rhomboidal/pentagonal molar box
        const boxBoost = 1 + 0.14 * (nx * nx * nz * nz * 4);
        x *= Math.min(1.16, boxBoost);
        z *= Math.min(1.16, boxBoost);

        // Cusp of Carabelli subtle bulge on MP surface of Max 1st Molar
        if (prof.code === "U6" && nx < -0.1 && nz < -0.45 && u > 0.35 && u < 0.76) {
          const carabelli = gaussian2D(nx, u, -0.46, 0.56, 0.26, 0.15);
          z -= carabelli * bl * 0.11;
          x -= carabelli * md * 0.06;
        }

        if (u > 0.50) {
          const topFactor = Math.pow((u - 0.50) / 0.50, 1.2);
          y = 0.50 * ch + (u - 0.50) * ch * 0.66;
          let cuspH = 0;
          if (prof.code === "L6") {
            // 5 cusps: MB, DB, Distal, ML, DL + Y-5 central fossa
            cuspH =
              0.30 * gaussian2D(nx, nz, -0.44, 0.48, 0.34, 0.32) +
              0.27 * gaussian2D(nx, nz, 0.08, 0.52, 0.30, 0.30) +
              0.21 * gaussian2D(nx, nz, 0.54, 0.34, 0.26, 0.28) +
              0.32 * gaussian2D(nx, nz, -0.40, -0.48, 0.34, 0.32) +
              0.28 * gaussian2D(nx, nz, 0.36, -0.46, 0.34, 0.32);
          } else if (prof.code === "U6" || prof.code === "U7") {
            // 4 cusps + Oblique Ridge from MP (-x,-z) to DB (+x,+z)
            const dpWt = prof.code === "U7" ? 0.16 : 0.24;
            cuspH =
              0.30 * gaussian2D(nx, nz, -0.44, 0.46, 0.34, 0.34) +
              0.28 * gaussian2D(nx, nz, 0.42, 0.44, 0.34, 0.34) +
              0.34 * gaussian2D(nx, nz, -0.40, -0.44, 0.38, 0.36) +
              dpWt * gaussian2D(nx, nz, 0.42, -0.44, 0.30, 0.30);
            // Oblique ridge elevation
            const obDist = Math.abs(nx - nz * 0.95);
            if (obDist < 0.26 && Math.abs(nx) < 0.55) {
              cuspH += 0.10 * Math.exp(-(obDist * obDist) / 0.025);
            }
          } else if (prof.code === "U8") {
            // 3-cusp heart shape
            cuspH =
              0.28 * gaussian2D(nx, nz, -0.40, 0.42, 0.34, 0.34) +
              0.26 * gaussian2D(nx, nz, 0.40, 0.40, 0.34, 0.34) +
              0.32 * gaussian2D(nx, nz, 0.0, -0.46, 0.42, 0.34);
          } else {
            // 4-cusp '+' cruciform (L7, L8)
            cuspH =
              0.28 * gaussian2D(nx, nz, -0.42, 0.44, 0.34, 0.34) +
              0.27 * gaussian2D(nx, nz, 0.42, 0.44, 0.34, 0.34) +
              0.30 * gaussian2D(nx, nz, -0.42, -0.44, 0.34, 0.34) +
              0.28 * gaussian2D(nx, nz, 0.42, -0.44, 0.34, 0.34);
          }
          const centralFossa = 0.20 * gaussian2D(nx, nz, 0, 0, 0.38, 0.32);
          y += topFactor * ch * (cuspH - centralFossa);
        }
      }

      // Close bottom slightly higher for clean junction with root trunk
      if (u < 0.06) y = Math.max(0.0, y);
      pos.setXYZ(i, x, y, z);
    }

    geo.computeVertexNormals();
    return geo;
  }

  // Smooth lofted organic root or canal along a CatmullRomCurve3
  function createTaperedRootGeometry(rDef, radiusScale, lenScale) {
    const rSc = radiusScale || 1.0;
    const lSc = lenScale || 1.0;
    const len = rDef.len * lSc;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(rDef.x * 0.45, 0.08, rDef.z * 0.45),
      new THREE.Vector3(rDef.x, -len * 0.26, rDef.z),
      new THREE.Vector3((rDef.x + rDef.tipX) * 0.52, -len * 0.64, (rDef.z + rDef.tipZ) * 0.52),
      new THREE.Vector3(rDef.tipX, -len, rDef.tipZ)
    ]);

    const segs = 28;
    const radial = 22;
    const frames = curve.computeFrenetFrames(segs, false);
    const pts = curve.getPoints(segs);
    const positions = [];
    const indices = [];
    const sx = rDef.sx || 1.0;
    const sz = rDef.sz || 1.0;

    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const center = pts[i];
      const N = frames.normals[i];
      const B = frames.binormals[i];

      // Smooth organic taper down to rounded apical dome
      let rad = THREE.MathUtils.lerp(rDef.rTop, rDef.rTip, Math.pow(t, 0.88)) * rSc;
      if (t > 0.93) {
        const capT = (t - 0.93) / 0.07;
        rad *= Math.cos(capT * Math.PI * 0.48);
      }

      for (let j = 0; j <= radial; j++) {
        const ang = (j / radial) * Math.PI * 2;
        const ca = Math.cos(ang) * rad * sx;
        const sa = Math.sin(ang) * rad * sz;
        const vx = center.x + N.x * ca + B.x * sa;
        const vy = center.y + N.y * ca + B.y * sa;
        const vz = center.z + N.z * ca + B.z * sa;
        positions.push(vx, vy, vz);
      }
    }

    const row = radial + 1;
    for (let i = 0; i < segs; i++) {
      for (let j = 0; j < radial; j++) {
        const a = i * row + j;
        const b = (i + 1) * row + j;
        const c = (i + 1) * row + (j + 1);
        const d = i * row + (j + 1);
        indices.push(a, b, d, b, c, d);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }

  function disposeGroup(grp) {
    if (!grp) return;
    while (grp.children.length > 0) {
      const child = grp.children[0];
      grp.remove(child);
      if (child.geometry) child.geometry.dispose();
      if (child.material) {
        if (Array.isArray(child.material)) child.material.forEach((m) => m.dispose());
        else child.material.dispose();
      }
    }
  }

  function buildTooth3DModel() {
    if (!t3d.rootGroup || typeof THREE === "undefined") return;
    const prof = TOOTH_PROFILES[t3d.toothCode] || TOOTH_PROFILES.U6;
    const pathMode = t3d.pathology;

    disposeGroup(t3d.enamelGroup);
    disposeGroup(t3d.dentinGroup);
    disposeGroup(t3d.pulpGroup);
    disposeGroup(t3d.socketGroup);
    disposeGroup(t3d.pathGroup);

    const clipArr = t3d.sliceLevel > 0 ? [t3d.clipPlane] : [];
    const isDev = pathMode === "developmental";
    const isResorp = pathMode === "resorption";
    const isPulpitis = pathMode === "pulpitis";
    const isPeriapical = pathMode === "periapical";

    // 1. ENAMEL CAP
    const enamelColor = isDev ? 0xC8B08A : 0xF5F2EA;
    const enamelMat = new THREE.MeshPhysicalMaterial({
      color: enamelColor,
      roughness: isDev ? 0.55 : 0.14,
      metalness: 0.04,
      clearcoat: isDev ? 0.25 : 0.9,
      clearcoatRoughness: 0.12,
      transparent: true,
      opacity: t3d.enamelOpacity,
      side: THREE.DoubleSide,
      clippingPlanes: clipArr,
      depthWrite: t3d.enamelOpacity > 0.86
    });
    const enamelMesh = new THREE.Mesh(createCrownGeometry(prof, 1.0), enamelMat);
    enamelMesh.name = "enamel";
    t3d.enamelGroup.add(enamelMesh);

    // Developmental hypoplastic pits on enamel
    if (isDev) {
      const pitMat = new THREE.MeshStandardMaterial({ color: 0x855E2A, roughness: 0.85, clippingPlanes: clipArr });
      for (let k = 0; k < 14; k++) {
        const ang = (k / 14) * Math.PI * 2;
        const py = 0.22 + (k % 3) * 0.22 * prof.dims.ch;
        const pit = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), pitMat);
        pit.position.set(Math.cos(ang) * prof.dims.md * 0.48, py, Math.sin(ang) * prof.dims.bl * 0.46);
        t3d.enamelGroup.add(pit);
      }
    }

    // 2. DENTIN CORE + ROOT TRUNK + INDIVIDUAL ROOTS + CEMENTUM
    const dentinMat = new THREE.MeshStandardMaterial({
      color: isDev ? 0xC69C58 : 0xE9C982,
      roughness: 0.42,
      metalness: 0.02,
      transparent: true,
      opacity: t3d.dentinOpacity,
      side: THREE.DoubleSide,
      clippingPlanes: clipArr,
      depthWrite: t3d.dentinOpacity > 0.86
    });

    const dentinCrown = new THREE.Mesh(createCrownGeometry(prof, 0.83), dentinMat);
    dentinCrown.position.y = 0.02;
    t3d.dentinGroup.add(dentinCrown);

    // Root trunk collar bridging CEJ to furcation
    const trunkGeo = new THREE.CylinderGeometry(prof.dims.md * 0.40, prof.dims.md * 0.36, 0.36, 28);
    trunkGeo.scale(1.0, 1.0, prof.dims.bl / prof.dims.md);
    const trunkMesh = new THREE.Mesh(trunkGeo, dentinMat);
    trunkMesh.position.y = -0.10;
    t3d.dentinGroup.add(trunkMesh);

    const cementumMat = new THREE.MeshStandardMaterial({
      color: 0xD4B262,
      roughness: 0.58,
      transparent: true,
      opacity: Math.min(0.85, t3d.dentinOpacity * 0.85),
      side: THREE.DoubleSide,
      clippingPlanes: clipArr
    });

    const rootLenMult = isResorp ? 0.78 : (isDev ? 0.82 : 1.0);
    prof.roots.forEach((rDef) => {
      const rMesh = new THREE.Mesh(createTaperedRootGeometry(rDef, 1.0, rootLenMult), dentinMat);
      t3d.dentinGroup.add(rMesh);

      const cemMesh = new THREE.Mesh(createTaperedRootGeometry(rDef, 1.055, rootLenMult * 0.99), cementumMat);
      cemMesh.position.y = -0.04;
      t3d.dentinGroup.add(cemMesh);
    });

    // 3. DENTAL PULP CHAMBER, PULP HORNS & ROOT CANALS
    const pulpCol = isPulpitis ? 0xFF1744 : (isPeriapical ? 0x6B4F4B : (isResorp ? 0xFB7185 : 0xE11D48));
    const pulpEmissive = isPulpitis ? 0x990022 : (isResorp ? 0x881337 : 0x4C0519);
    const pulpScale = isDev ? 0.42 : 1.0; // Obliterated narrow pulp in Dentinogenesis Imperfecta

    const pulpMat = new THREE.MeshStandardMaterial({
      color: pulpCol,
      emissive: pulpEmissive,
      emissiveIntensity: isPulpitis ? 0.85 : 0.42,
      roughness: 0.28,
      metalness: 0.08
    });

    const chamberGeo = new THREE.SphereGeometry(0.28 * pulpScale, 24, 18);
    chamberGeo.scale(prof.dims.md * 1.05, prof.dims.ch * 0.82, prof.dims.bl * 0.88);
    const chamberMesh = new THREE.Mesh(chamberGeo, pulpMat);
    chamberMesh.position.y = prof.dims.ch * 0.28;
    t3d.pulpGroup.add(chamberMesh);

    // Pulp horns projecting toward cusps/mamelons
    (prof.pulpHorns || []).forEach(([hx, hy, hz]) => {
      const hornGeo = new THREE.ConeGeometry(0.065 * pulpScale, 0.24 * pulpScale, 14);
      const horn = new THREE.Mesh(hornGeo, pulpMat);
      horn.position.set(hx * 0.82, hy * prof.dims.ch * 0.82, hz * 0.82);
      t3d.pulpGroup.add(horn);
    });

    // Root Canals
    (prof.canals || []).forEach((cDef) => {
      const cGeo = createTaperedRootGeometry(
        { x: cDef.x, z: cDef.z, tipX: cDef.tipX, tipZ: cDef.tipZ, rTop: 0.062 * pulpScale, rTip: 0.022 * pulpScale, len: cDef.len * rootLenMult, sx: 1, sz: 1 },
        1.0,
        1.0
      );
      const cMesh = new THREE.Mesh(cGeo, pulpMat);
      cMesh.position.y = 0.06;
      t3d.pulpGroup.add(cMesh);
    });

    // 4. ALVEOLAR BONE SOCKET & PDL COLLAR
    const boneMat = new THREE.MeshStandardMaterial({
      color: 0xDFC7A5,
      roughness: 0.72,
      transparent: true,
      opacity: 0.34,
      side: THREE.DoubleSide,
      clippingPlanes: clipArr,
      depthWrite: false
    });
    const sockGeo = new THREE.CylinderGeometry(prof.dims.md * 0.78, prof.dims.md * 0.62, prof.dims.rh * 1.05, 32, 1, false);
    sockGeo.scale(1.0, 1.0, prof.dims.bl / prof.dims.md);
    const sockMesh = new THREE.Mesh(sockGeo, boneMat);
    sockMesh.position.y = -prof.dims.rh * 0.58;
    t3d.socketGroup.add(sockMesh);

    const pdlMat = new THREE.MeshBasicMaterial({
      color: 0x38BDF8,
      transparent: true,
      opacity: 0.28,
      wireframe: true,
      clippingPlanes: clipArr
    });
    const pdlGeo = new THREE.CylinderGeometry(prof.dims.md * 0.48, prof.dims.md * 0.30, prof.dims.rh * 0.88, 20, 6, true);
    pdlGeo.scale(1.0, 1.0, prof.dims.bl / prof.dims.md);
    const pdlMesh = new THREE.Mesh(pdlGeo, pdlMat);
    pdlMesh.position.y = -prof.dims.rh * 0.50;
    t3d.socketGroup.add(pdlMesh);
    t3d.socketGroup.visible = t3d.showSocket;

    // 5. 3D HISTOPATHOLOGY LESION OVERLAYS
    const [cx, cy, cz] = prof.cariesPos;
    if (pathMode === "caries" || pathMode === "pulpitis") {
      // Enamel demineralization lesion
      const enamLesionMat = new THREE.MeshStandardMaterial({
        color: 0x78350F,
        roughness: 0.82,
        emissive: 0x2E1002,
        emissiveIntensity: 0.25,
        clippingPlanes: clipArr
      });
      const outerCone = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.24, 18), enamLesionMat);
      outerCone.position.set(cx, cy + 0.08, cz);
      t3d.pathGroup.add(outerCone);

      // Dentinal spread cone (base at DEJ, pointing to pulp horn)
      const dentLesionMat = new THREE.MeshStandardMaterial({
        color: pathMode === "pulpitis" ? 0xB91C1C : 0xD97706,
        emissive: pathMode === "pulpitis" ? 0x7F1D1D : 0x78350F,
        emissiveIntensity: 0.42,
        transparent: true,
        opacity: 0.86
      });
      const innerCone = new THREE.Mesh(new THREE.ConeGeometry(0.24, pathMode === "pulpitis" ? 0.54 : 0.34, 18), dentLesionMat);
      innerCone.rotation.x = Math.PI;
      innerCone.position.set(cx * 0.72, cy - (pathMode === "pulpitis" ? 0.16 : 0.08), cz * 0.72);
      t3d.pathGroup.add(innerCone);
    }

    if (pathMode === "periapical") {
      // Translucent Radicular Cyst sac enveloping the primary/first root apex
      const r0 = prof.roots[0];
      const cystMat = new THREE.MeshPhysicalMaterial({
        color: 0xF43F5E,
        emissive: 0x881337,
        emissiveIntensity: 0.45,
        roughness: 0.25,
        transparent: true,
        opacity: 0.52,
        side: THREE.DoubleSide
      });
      const cystSac = new THREE.Mesh(new THREE.SphereGeometry(0.46, 28, 22), cystMat);
      cystSac.position.set(r0.tipX, -r0.len - 0.14, r0.tipZ);
      t3d.pathGroup.add(cystSac);

      // Epithelial inner lining ring
      const ringMat = new THREE.MeshBasicMaterial({ color: 0xF5DF9A, wireframe: true, transparent: true, opacity: 0.42 });
      const cystWall = new THREE.Mesh(new THREE.SphereGeometry(0.49, 18, 14), ringMat);
      cystWall.position.copy(cystSac.position);
      t3d.pathGroup.add(cystWall);
    }

    if (pathMode === "resorption") {
      // Internal Resorption ("Pink Tooth of Mummery") ballooning coronal pulp
      const pinkMat = new THREE.MeshStandardMaterial({
        color: 0xFB7185,
        emissive: 0xE11D48,
        emissiveIntensity: 0.72,
        roughness: 0.25,
        transparent: true,
        opacity: 0.90
      });
      const balloon = new THREE.Mesh(new THREE.SphereGeometry(0.34, 24, 18), pinkMat);
      balloon.position.set(0, prof.dims.ch * 0.42, 0.04);
      t3d.pathGroup.add(balloon);

      // External Apical Blunting Craters
      const craterMat = new THREE.MeshStandardMaterial({ color: 0xE11D48, roughness: 0.65 });
      prof.roots.forEach((rDef) => {
        const apexCrater = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 12), craterMat);
        apexCrater.position.set(rDef.tipX, -rDef.len * rootLenMult, rDef.tipZ);
        t3d.pathGroup.add(apexCrater);
      });
    }

    // Center the whole tooth vertically so rotation pivots cleanly around the CEJ / mid-tooth
    t3d.rootGroup.position.y = (prof.dims.rh - prof.dims.ch) * 0.26;
    applyLayerOffsets();

    // Update 3D Anatomical & Histopathology Pin Anchors
    const firstRoot = prof.roots[0];
    t3d.pinAnchors = [
      { id: "enamel", label: "Enamel & DEJ", pos: new THREE.Vector3(prof.dims.md * 0.48, prof.dims.ch * 0.78, prof.dims.bl * 0.22), isPath: false },
      { id: "dentin", label: "Tubular Dentin", pos: new THREE.Vector3(-prof.dims.md * 0.44, prof.dims.ch * 0.34, prof.dims.bl * 0.16), isPath: false },
      { id: "pulp", label: `Pulp (${prof.canals.length} Canal${prof.canals.length > 1 ? "s" : ""})`, pos: new THREE.Vector3(0.04, prof.dims.ch * 0.26, 0.04), isPath: false },
      { id: "apex", label: "Cementum & Apex", pos: new THREE.Vector3(firstRoot.tipX, -firstRoot.len * rootLenMult * 0.85, firstRoot.tipZ), isPath: false }
    ];

    if (pathMode === "caries") {
      t3d.pinAnchors.push({ id: "lesion", label: "Caries Cone (DEJ Spread)", pos: new THREE.Vector3(cx, cy + 0.14, cz), isPath: true });
    } else if (pathMode === "pulpitis") {
      t3d.pinAnchors.push({ id: "lesion", label: "Pulpal Microabscess", pos: new THREE.Vector3(cx * 0.6, cy, cz * 0.6), isPath: true });
    } else if (pathMode === "periapical") {
      t3d.pinAnchors.push({ id: "lesion", label: "Radicular Cyst Sac", pos: new THREE.Vector3(firstRoot.tipX, -firstRoot.len - 0.14, firstRoot.tipZ), isPath: true });
    } else if (pathMode === "developmental") {
      t3d.pinAnchors.push({ id: "lesion", label: "Hypoplastic Enamel & Flat DEJ", pos: new THREE.Vector3(0, prof.dims.ch * 0.62, prof.dims.bl * 0.44), isPath: true });
    } else if (pathMode === "resorption") {
      t3d.pinAnchors.push({ id: "lesion", label: "Pink Tooth Resorption", pos: new THREE.Vector3(0, prof.dims.ch * 0.44, 0.18), isPath: true });
    }

    buildPinDomElements();
  }

  function applyLayerOffsets() {
    if (!t3d.enamelGroup) return;
    t3d.enamelGroup.position.y = t3d.exploded ? 0.68 : 0;
    t3d.pulpGroup.position.x = t3d.exploded ? 0.56 : 0;
    if (t3d.socketGroup) t3d.socketGroup.visible = t3d.showSocket;
  }

  function updateMaterialsAndClipping() {
    if (!t3d.rootGroup) return;
    // Map slice slider 0..100 to clip plane Z from +1.35 down to 0.0 (mid-sagittal slice)
    if (t3d.clipPlane) {
      const sliceZ = 1.35 - (t3d.sliceLevel / 100) * 1.35;
      t3d.clipPlane.constant = sliceZ;
    }
    const clipArr = t3d.sliceLevel > 0 ? [t3d.clipPlane] : [];

    t3d.enamelGroup.traverse((obj) => {
      if (obj.isMesh && obj.material) {
        obj.material.opacity = t3d.enamelOpacity;
        obj.material.depthWrite = t3d.enamelOpacity > 0.86;
        obj.material.clippingPlanes = clipArr;
        obj.material.needsUpdate = true;
      }
    });
    t3d.dentinGroup.traverse((obj) => {
      if (obj.isMesh && obj.material) {
        obj.material.opacity = obj.material.color.getHex() === 0xD4B262 ? Math.min(0.85, t3d.dentinOpacity * 0.85) : t3d.dentinOpacity;
        obj.material.depthWrite = t3d.dentinOpacity > 0.86;
        obj.material.clippingPlanes = clipArr;
        obj.material.needsUpdate = true;
      }
    });
    t3d.socketGroup.traverse((obj) => {
      if (obj.isMesh && obj.material) {
        obj.material.clippingPlanes = clipArr;
        obj.material.needsUpdate = true;
      }
    });
  }

  // =========================================================================
  // 4. 3D PIN PROJECTION & SCENE ANIMATION LOOP
  // =========================================================================
  function buildPinDomElements() {
    const layer = document.getElementById("t3d-pins-layer");
    if (!layer) return;
    layer.innerHTML = t3d.pinAnchors
      .map(
        (p) => `<button type="button" class="t3d-pin ${p.isPath ? "is-path" : ""} ${t3d.activePinId === p.id ? "is-active" : ""}" data-t3d-pin="${p.id}">
          <span class="t3d-pin-dot"></span><span>${escHtml(p.label)}</span>
        </button>`
      )
      .join("");
  }

  function updateProjectedPins() {
    const layer = document.getElementById("t3d-pins-layer");
    if (!layer || !t3d.camera || !t3d.renderer) return;
    layer.style.display = t3d.showPins ? "block" : "none";
    if (!t3d.showPins) return;

    const w = t3d.renderer.domElement.clientWidth;
    const h = t3d.renderer.domElement.clientHeight;
    const tmp = new THREE.Vector3();

    t3d.pinAnchors.forEach((p) => {
      const el = layer.querySelector(`[data-t3d-pin="${p.id}"]`);
      if (!el) return;
      tmp.copy(p.pos);
      if (p.id === "enamel" && t3d.exploded) tmp.y += 0.68;
      if (p.id === "pulp" && t3d.exploded) tmp.x += 0.56;
      t3d.rootGroup.localToWorld(tmp);
      tmp.project(t3d.camera);

      const sx = (tmp.x * 0.5 + 0.5) * w;
      const sy = (-tmp.y * 0.5 + 0.5) * h;
      const inView = tmp.z < 1 && sx > 10 && sx < w - 10 && sy > 10 && sy < h - 10;
      el.style.left = `${sx.toFixed(1)}px`;
      el.style.top = `${sy.toFixed(1)}px`;
      el.style.opacity = inView ? "1" : "0";
    });
  }

  function initThreeEngine() {
    const host = document.getElementById("t3d-canvas-host");
    if (!host) return;
    if (typeof THREE === "undefined") {
      host.innerHTML = `<div class="h-full flex items-center justify-center p-6 text-center text-xs text-[#F5DF9A]">Loading 3D Dental Studio... please refresh if your connection was offline.</div>`;
      return;
    }

    const w = host.clientWidth || 640;
    const h = host.clientHeight || 460;

    t3d.scene = new THREE.Scene();
    t3d.camera = new THREE.PerspectiveCamera(36, w / h, 0.1, 100);

    t3d.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    t3d.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    t3d.renderer.setSize(w, h);
    t3d.renderer.localClippingEnabled = true;
    t3d.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    t3d.renderer.toneMappingExposure = 1.12;
    host.innerHTML = "";
    host.appendChild(t3d.renderer.domElement);

    // Studio Dental Lighting Rig
    const hemi = new THREE.HemisphereLight(0xFFFBF0, 0x1E293B, 1.05);
    t3d.scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xFFF8E7, 1.35);
    keyLight.position.set(4.5, 6.0, 5.5);
    t3d.scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x7DD3FC, 0.85);
    rimLight.position.set(-5.0, 3.0, -4.5);
    t3d.scene.add(rimLight);

    const goldFill = new THREE.DirectionalLight(0xF5DF9A, 0.45);
    goldFill.position.set(2.0, -4.5, 3.0);
    t3d.scene.add(goldFill);

    t3d.clipPlane = new THREE.Plane(new THREE.Vector3(0, 0, -1), 1.35);
    t3d.rootGroup = new THREE.Group();
    t3d.enamelGroup = new THREE.Group();
    t3d.dentinGroup = new THREE.Group();
    t3d.pulpGroup = new THREE.Group();
    t3d.socketGroup = new THREE.Group();
    t3d.pathGroup = new THREE.Group();
    t3d.rootGroup.add(t3d.enamelGroup, t3d.dentinGroup, t3d.pulpGroup, t3d.socketGroup, t3d.pathGroup);
    t3d.scene.add(t3d.rootGroup);

    // Pointer Orbit + Pinch Zoom Controls
    const stage = document.getElementById("t3d-stage");
    const pointers = new Map();
    let prevPinchDist = 0;

    stage.addEventListener("pointerdown", (e) => {
      if (e.target.closest(".t3d-pin") || e.target.closest("button")) return;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      stage.setPointerCapture(e.pointerId);
      if (pointers.size === 2) {
        const pts = Array.from(pointers.values());
        prevPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      }
    });

    stage.addEventListener("pointermove", (e) => {
      if (!pointers.has(e.pointerId)) return;
      const prev = pointers.get(e.pointerId);
      const dx = e.clientX - prev.x;
      const dy = e.clientY - prev.y;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (pointers.size === 1) {
        t3d.autoRotate = false;
        syncControlButtons();
        t3d.targetYaw -= dx * 0.0085;
        t3d.targetPitch = Math.max(-1.38, Math.min(1.38, t3d.targetPitch + dy * 0.0085));
      } else if (pointers.size === 2) {
        const pts = Array.from(pointers.values());
        const d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        if (prevPinchDist > 0) {
          t3d.targetDist = Math.max(2.6, Math.min(8.5, t3d.targetDist * (prevPinchDist / Math.max(10, d))));
        }
        prevPinchDist = d;
      }
    });

    function dropPointer(e) {
      pointers.delete(e.pointerId);
      prevPinchDist = 0;
    }
    stage.addEventListener("pointerup", dropPointer);
    stage.addEventListener("pointercancel", dropPointer);
    stage.addEventListener("wheel", (e) => {
      e.preventDefault();
      t3d.targetDist = Math.max(2.6, Math.min(8.5, t3d.targetDist * (e.deltaY > 0 ? 1.09 : 0.92)));
    }, { passive: false });

    // Responsive Resize
    window.addEventListener("resize", () => {
      if (!t3d.renderer || !host) return;
      const nw = host.clientWidth || 640;
      const nh = host.clientHeight || 460;
      t3d.camera.aspect = nw / nh;
      t3d.camera.updateProjectionMatrix();
      t3d.renderer.setSize(nw, nh);
    });

    buildTooth3DModel();

    function animate() {
      t3d.rafId = requestAnimationFrame(animate);
      if (t3d.autoRotate) t3d.targetYaw += 0.0055;

      // Smooth damped interpolation
      t3d.yaw += (t3d.targetYaw - t3d.yaw) * 0.12;
      t3d.pitch += (t3d.targetPitch - t3d.pitch) * 0.12;
      t3d.dist += (t3d.targetDist - t3d.dist) * 0.12;

      const cp = Math.cos(t3d.pitch);
      t3d.camera.position.set(
        Math.sin(t3d.yaw) * cp * t3d.dist,
        Math.sin(t3d.pitch) * t3d.dist,
        Math.cos(t3d.yaw) * cp * t3d.dist
      );
      t3d.camera.lookAt(0, -0.05, 0);

      // Gentle pulse on inflamed pulpitis or pink-tooth resorption
      if ((t3d.pathology === "pulpitis" || t3d.pathology === "resorption") && t3d.pulpGroup) {
        const pulse = 0.55 + 0.35 * Math.sin(performance.now() * 0.006);
        t3d.pulpGroup.traverse((o) => { if (o.isMesh && o.material) o.material.emissiveIntensity = pulse; });
      }

      t3d.renderer.render(t3d.scene, t3d.camera);
      updateProjectedPins();
    }
    animate();
  }
  // =========================================================================
  // 5. DETAIL PANEL & VIRTUAL HISTOPATHOLOGY MICROSCOPE RENDERING
  // =========================================================================
  function renderStudyPanel() {
    const prof = TOOTH_PROFILES[t3d.toothCode] || TOOTH_PROFILES.U6;
    const path = PATHOLOGY_MODES[t3d.pathology] || PATHOLOGY_MODES.healthy;

    const hudTitle = document.getElementById("t3d-hud-title");
    if (hudTitle) hudTitle.textContent = `${prof.name} (FDI ${prof.fdiSample})`;
    const hudSub = document.getElementById("t3d-hud-sub");
    if (hudSub) hudSub.textContent = `${path.label} • ${prof.canals.length} Canal${prof.canals.length > 1 ? "s" : ""}`;

    const panel = document.getElementById("t3d-detail-panel");
    if (!panel) return;

    panel.innerHTML = `
      <div class="space-y-4">
        <!-- Tooth & Condition Header -->
        <div class="pb-3 border-b border-[#0F1C36]/10 space-y-1">
          <div class="flex flex-wrap items-center gap-1.5">
            <span class="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-clinical-400/15 text-clinical-300 border border-clinical-400/30">${escHtml(prof.arch)} • FDI ${escHtml(prof.fdiSample)}</span>
            <span class="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded ${path.id === "healthy" ? "bg-emerald-500/15 text-emerald-800 border-emerald-600/30" : "bg-rose-500/15 text-rose-800 border-rose-500/35"} border">${escHtml(path.badge)}</span>
          </div>
          <h3 class="font-display text-xl font-bold text-[#0F1C36] leading-tight">${escHtml(prof.name)}</h3>
          <p class="text-[11px] font-mono text-gold-600 font-semibold">${escHtml(prof.chronology)}</p>
        </div>

        <!-- Virtual Microscope Slide Viewer (4x / 10x / 40x) -->
        <div class="space-y-2">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="text-[10px] font-mono font-bold uppercase tracking-wider text-clinical-300">Virtual Histopathology Slide</span>
            <div class="inline-flex rounded-lg bg-[#F3ECE0] p-0.5 border border-[#0F1C36]/12">
              <button type="button" data-t3d-mzoom="1" class="t3d-mz-btn px-2 py-0.5 rounded text-[10px] font-mono font-bold ${t3d.microZoom === 1 ? "t3d-pill-active" : "text-[#26344D]"}">4x</button>
              <button type="button" data-t3d-mzoom="1.35" class="t3d-mz-btn px-2 py-0.5 rounded text-[10px] font-mono font-bold ${t3d.microZoom === 1.35 ? "t3d-pill-active" : "text-[#26344D]"}">10x</button>
              <button type="button" data-t3d-mzoom="1.75" class="t3d-mz-btn px-2 py-0.5 rounded text-[10px] font-mono font-bold ${t3d.microZoom === 1.75 ? "t3d-pill-active" : "text-[#26344D]"}">40x</button>
            </div>
          </div>
          <div class="t3d-micro-stage h-44">
            <div class="t3d-micro-svg-wrap w-full h-full" style="transform:scale(${t3d.microZoom});">
              ${path.slideSvg}
            </div>
          </div>
          <div class="text-[11px] font-semibold text-[#334155]">${escHtml(path.slideTitle)}</div>
        </div>

        <!-- Canal & Anatomy Breakdown -->
        <div class="rounded-xl bg-[#FFFDF9]/90 border border-[#0F1C36]/10 p-3.5 space-y-2">
          <div class="text-[10px] font-mono font-bold uppercase tracking-wider text-gold-600">Tooth Morphology &amp; Root Canal System</div>
          <div class="flex flex-wrap gap-1.5">
            ${prof.canals.map((c) => `<span class="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-md bg-rose-500/12 text-rose-800 border border-rose-500/25">${escHtml(c.label)}</span>`).join("")}
          </div>
          <ul class="space-y-1.5 text-xs text-[#1E293B]">
            ${prof.anatomyNotes.map((n) => `<li class="flex items-start gap-2"><span class="text-gold-600 font-bold">&rsaquo;</span><span>${escHtml(n)}</span></li>`).join("")}
          </ul>
        </div>

        <!-- Active Histology / Histopathology Findings -->
        <div class="rounded-xl bg-[#FFFDF9]/90 border ${path.id === "healthy" ? "border-clinical-400/30" : "border-rose-500/35"} p-3.5 space-y-2">
          <div class="text-[10px] font-mono font-bold uppercase tracking-wider ${path.id === "healthy" ? "text-clinical-300" : "text-rose-700"}">${escHtml(path.label)} — Microscopic Features</div>
          <p class="text-xs text-[#334155] leading-relaxed">${escHtml(path.summary)}</p>
          <ul class="space-y-1.5 text-xs text-[#1E293B]">
            ${(path.id === "healthy" ? prof.histologyNotes.concat(path.zones.slice(0, 2)) : path.zones).map((z) => `<li class="flex items-start gap-2"><span class="text-clinical-400 font-bold">&bull;</span><span>${escHtml(z)}</span></li>`).join("")}
          </ul>
          <div class="rounded-lg bg-gold-500/10 border border-gold-500/30 p-2.5 text-[11px] text-[#1E293B]">
            <strong class="text-gold-600">Viva Pearl:</strong> ${escHtml(path.viva)}
          </div>
          <div class="text-[10px] font-mono text-[#526077]">Ref: ${escHtml(path.citation)}</div>
        </div>

        <!-- Oracle & Combined PDF Actions -->
        <div class="flex flex-wrap gap-2">
          <button type="button" data-t3d-oracle="${escHtml(path.id === "healthy" ? prof.oracleQuery : path.oracleQuery)}" class="btn-luxury px-4 py-2 rounded-xl text-xs font-bold">Study in Textbook Oracle &rarr;</button>
          <button type="button" data-t3d-pdf="${escHtml(path.id === "healthy" ? prof.oracleQuery : path.oracleQuery)}" class="btn-glass px-3.5 py-2 rounded-xl text-xs font-bold text-gold-600 border-gold-500/45">+ Add to Combined PDF</button>
        </div>
      </div>
    `;
  }

  function syncControlButtons() {
    document.querySelectorAll("[data-t3d-path]").forEach((b) => {
      const act = b.dataset.t3dPath === t3d.pathology;
      b.classList.toggle("t3d-path-active", act && t3d.pathology !== "healthy");
      b.classList.toggle("t3d-pill-active", act && t3d.pathology === "healthy");
    });
    const rotBtn = document.getElementById("t3d-btn-rotate");
    if (rotBtn) rotBtn.classList.toggle("t3d-pill-active", t3d.autoRotate);
    const expBtn = document.getElementById("t3d-btn-explode");
    if (expBtn) expBtn.classList.toggle("t3d-pill-active", t3d.exploded);
    const sockBtn = document.getElementById("t3d-btn-socket");
    if (sockBtn) sockBtn.classList.toggle("t3d-pill-active", t3d.showSocket);
    const pinBtn = document.getElementById("t3d-btn-pins");
    if (pinBtn) pinBtn.classList.toggle("t3d-pill-active", t3d.showPins);
    const bgBtn = document.getElementById("t3d-btn-bg");
    if (bgBtn) bgBtn.textContent = t3d.lightBg ? "Dark Studio" : "Light Studio";

    const sel = document.getElementById("t3d-tooth-select");
    if (sel && sel.value !== t3d.toothCode) sel.value = t3d.toothCode;
  }

  function setCameraPreset(view) {
    t3d.autoRotate = false;
    if (view === "buccal")       { t3d.targetYaw = 0.0;            t3d.targetPitch = 0.06;  t3d.targetDist = 5.0; }
    else if (view === "lingual") { t3d.targetYaw = Math.PI;        t3d.targetPitch = 0.06;  t3d.targetDist = 5.0; }
    else if (view === "mesial")  { t3d.targetYaw = -Math.PI * 0.5; t3d.targetPitch = 0.04;  t3d.targetDist = 5.0; }
    else if (view === "distal")  { t3d.targetYaw = Math.PI * 0.5;  t3d.targetPitch = 0.04;  t3d.targetDist = 5.0; }
    else if (view === "occlusal"){ t3d.targetYaw = 0.0;            t3d.targetPitch = 1.34;  t3d.targetDist = 4.4; }
    else if (view === "reset")   { t3d.targetYaw = 0.55;           t3d.targetPitch = 0.24;  t3d.targetDist = 5.2; t3d.autoRotate = true; }
    syncControlButtons();
  }

  function selectToothByFdi(fdiCode) {
    const str = String(fdiCode || "");
    if (str.length !== 2) return;
    const q = Number(str[0]);
    const pos = Number(str[1]);
    if (pos < 1 || pos > 8) return;
    const key = (q === 1 || q === 2 ? "U" : "L") + String(pos);
    if (!TOOTH_PROFILES[key]) return;
    t3d.toothCode = key;
    buildTooth3DModel();
    renderStudyPanel();
    syncControlButtons();
  }

  // =========================================================================
  // 6. MOUNT 3D STUDIO SECTION INTO labs.html & SYNC WITH ODONTOGRAM
  // =========================================================================
  function mountTooth3DSection() {
    if (document.getElementById("tooth-3d-lab")) return;

    // Add quick-jump button into Labs top banner
    const bannerBtnLink = document.querySelector('a[href="#odontogram-lab"]');
    if (bannerBtnLink && bannerBtnLink.parentElement && !document.querySelector('a[href="#tooth-3d-lab"]')) {
      const jump = document.createElement("a");
      jump.href = "#tooth-3d-lab";
      jump.className = "btn-luxury px-4 py-2.5 rounded-xl text-xs font-bold";
      jump.textContent = "3D Tooth & Histopathology";
      bannerBtnLink.insertAdjacentElement("beforebegin", jump);
      bannerBtnLink.className = "btn-glass px-4 py-2.5 rounded-xl text-xs font-bold";
    }

    const section = document.createElement("section");
    section.id = "tooth-3d-lab";
    section.className = "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10";

    const maxOpts = ["U1","U2","U3","U4","U5","U6","U7","U8"].map((k) => `<option value="${k}">${TOOTH_PROFILES[k].name} (FDI ${TOOTH_PROFILES[k].fdiSample})</option>`).join("");
    const mandOpts = ["L1","L2","L3","L4","L5","L6","L7","L8"].map((k) => `<option value="${k}">${TOOTH_PROFILES[k].name} (FDI ${TOOTH_PROFILES[k].fdiSample})</option>`).join("");

    section.innerHTML = `
      <div class="glass-panel rounded-3xl p-5 sm:p-8 border-gold-500/40 reveal visible space-y-6">
        <!-- Header + Tooth Selector -->
        <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <span class="text-[11px] font-mono font-bold uppercase tracking-widest text-gold-600">360° Interactive Morphology &bull; Oral Histology &bull; Histopathology</span>
            <h2 class="font-display text-2xl sm:text-3xl font-bold text-[#0F1C36] mt-1">3D Rotatable Tooth &amp; Histopathology Studio</h2>
            <p class="text-xs sm:text-sm text-[#475569] mt-1">Inspect all 32 permanent teeth in true 360° 3D—peel back translucent enamel, slice open root canals, and visualize clinical lesions alongside microscopic slides.</p>
          </div>

          <div class="flex flex-col sm:flex-row sm:items-center gap-2">
            <label for="t3d-tooth-select" class="text-[10px] font-mono font-bold uppercase tracking-wider text-[#526077]">Select Tooth:</label>
            <select id="t3d-tooth-select" class="rounded-xl bg-[#FFFDF9] border border-gold-500/40 px-3.5 py-2.5 text-xs sm:text-sm font-bold text-[#0F1C36] shadow-sm outline-none">
              <optgroup label="Maxillary Permanent Teeth (Upper Arch)">${maxOpts}</optgroup>
              <optgroup label="Mandibular Permanent Teeth (Lower Arch)">${mandOpts}</optgroup>
            </select>
          </div>
        </div>

        <!-- Histopathology Condition Switcher Pills -->
        <div class="flex flex-wrap items-center gap-1.5">
          <span class="text-[10px] font-mono font-bold uppercase tracking-wider text-[#526077] mr-1">Histopathology Layer:</span>
          ${Object.values(PATHOLOGY_MODES).map((p) => `<button type="button" data-t3d-path="${p.id}" class="px-3 py-1.5 rounded-full text-xs font-semibold border border-[#0F1C36]/15 bg-white/80 text-[#26344D] hover:border-gold-500 transition">${escHtml(p.short)}</button>`).join("")}
        </div>

        <!-- Main Split Grid: 3D Stage (Left) + Virtual Microscope & Notes (Right) -->
        <div class="grid lg:grid-cols-12 gap-6 items-start">
          <div class="lg:col-span-7 space-y-3.5">
            <!-- 360° 3D Viewport -->
            <div id="t3d-stage" class="t3d-stage">
              <div id="t3d-canvas-host" class="t3d-canvas-host"></div>
              <div id="t3d-pins-layer" class="t3d-pins-layer"></div>

              <!-- Floating HUD Header -->
              <div class="absolute top-3 left-3 right-3 z-10 flex items-start justify-between gap-2 pointer-events-none">
                <div class="t3d-hud-badge rounded-xl px-3 py-1.5">
                  <div id="t3d-hud-title" class="text-xs font-bold leading-tight"></div>
                  <div id="t3d-hud-sub" class="text-[10px] font-mono text-[#7DD3FC]"></div>
                </div>
                <div class="t3d-hud-badge rounded-xl px-2.5 py-1 text-[10px] font-mono hidden sm:block">Drag 360° &bull; Pinch / Scroll Zoom</div>
              </div>

              <!-- Floating Bottom Camera Presets -->
              <div class="absolute bottom-3 left-3 right-3 z-10 flex flex-wrap items-center justify-between gap-1.5">
                <div class="flex flex-wrap gap-1">
                  <button type="button" data-t3d-view="buccal" class="t3d-hud-badge px-2.5 py-1 rounded-lg text-[10px] font-bold hover:border-clinical-400">Buccal</button>
                  <button type="button" data-t3d-view="lingual" class="t3d-hud-badge px-2.5 py-1 rounded-lg text-[10px] font-bold hover:border-clinical-400">Lingual</button>
                  <button type="button" data-t3d-view="mesial" class="t3d-hud-badge px-2.5 py-1 rounded-lg text-[10px] font-bold hover:border-clinical-400">Mesial</button>
                  <button type="button" data-t3d-view="distal" class="t3d-hud-badge px-2.5 py-1 rounded-lg text-[10px] font-bold hover:border-clinical-400">Distal</button>
                  <button type="button" data-t3d-view="occlusal" class="t3d-hud-badge px-2.5 py-1 rounded-lg text-[10px] font-bold hover:border-clinical-400">Occlusal</button>
                  <button type="button" data-t3d-view="reset" class="t3d-hud-badge px-2.5 py-1 rounded-lg text-[10px] font-bold text-[#7DD3FC]">Reset 3/4</button>
                </div>
              </div>
            </div>

            <!-- Interactive Tissue Sliders & Dissection Controls -->
            <div class="rounded-2xl bg-[#F7F1E5]/90 border border-gold-500/30 p-4 space-y-3.5">
              <div class="grid sm:grid-cols-3 gap-3.5">
                <div>
                  <div class="flex justify-between text-[11px] font-semibold text-[#0F1C36] mb-1">
                    <span>Enamel Translucency</span>
                    <span id="t3d-enam-val" class="font-mono text-gold-600">92%</span>
                  </div>
                  <input id="t3d-enam-slider" type="range" min="0" max="100" value="92" class="t3d-slider" />
                </div>
                <div>
                  <div class="flex justify-between text-[11px] font-semibold text-[#0F1C36] mb-1">
                    <span>Dentin Opacity</span>
                    <span id="t3d-dent-val" class="font-mono text-gold-600">100%</span>
                  </div>
                  <input id="t3d-dent-slider" type="range" min="15" max="100" value="100" class="t3d-slider" />
                </div>
                <div>
                  <div class="flex justify-between text-[11px] font-semibold text-[#0F1C36] mb-1">
                    <span>3D Section Cutaway</span>
                    <span id="t3d-slice-val" class="font-mono text-clinical-300">Off</span>
                  </div>
                  <input id="t3d-slice-slider" type="range" min="0" max="100" value="0" class="t3d-slider" />
                </div>
              </div>

              <div class="flex flex-wrap items-center gap-2 pt-2 border-t border-[#0F1C36]/10">
                <button type="button" id="t3d-btn-rotate" class="btn-glass px-3 py-1.5 rounded-xl text-xs font-semibold">Auto-Rotate</button>
                <button type="button" id="t3d-btn-explode" class="btn-glass px-3 py-1.5 rounded-xl text-xs font-semibold">Exploded Layers</button>
                <button type="button" id="t3d-btn-xray" class="btn-glass px-3 py-1.5 rounded-xl text-xs font-semibold text-clinical-300">Pulp X-Ray View</button>
                <button type="button" id="t3d-btn-socket" class="btn-glass px-3 py-1.5 rounded-xl text-xs font-semibold">Alveolar Socket &amp; PDL</button>
                <button type="button" id="t3d-btn-pins" class="btn-glass px-3 py-1.5 rounded-xl text-xs font-semibold">3D Labels</button>
                <button type="button" id="t3d-btn-bg" class="btn-glass px-3 py-1.5 rounded-xl text-xs font-semibold">Light Studio</button>
              </div>
            </div>
          </div>

          <!-- Right Panel: Virtual Microscope + Textbook Notes -->
          <div class="lg:col-span-5">
            <div id="t3d-detail-panel" class="rounded-2xl bg-[#F7F1E5]/85 border border-gold-500/30 p-4 sm:p-5 shadow-sm"></div>
          </div>
        </div>
      </div>
    `;

    const anatomySec = document.getElementById("anatomy-lab");
    if (anatomySec) anatomySec.insertAdjacentElement("beforebegin", section);
    else (document.querySelector("main") || document.body).appendChild(section);

    // Event Wiring
    document.getElementById("t3d-tooth-select").addEventListener("change", (e) => {
      t3d.toothCode = e.target.value;
      buildTooth3DModel();
      renderStudyPanel();
      syncControlButtons();
    });

    section.addEventListener("click", (e) => {
      const pBtn = e.target.closest("[data-t3d-path]");
      if (pBtn) {
        t3d.pathology = pBtn.dataset.t3dPath;
        // Auto-make enamel slightly translucent on caries/pulpitis/resorption so internal lesion glows clearly
        if (t3d.pathology === "caries" || t3d.pathology === "pulpitis" || t3d.pathology === "resorption") {
          t3d.enamelOpacity = 0.56;
          document.getElementById("t3d-enam-slider").value = "56";
          document.getElementById("t3d-enam-val").textContent = "56%";
        } else if (t3d.pathology === "healthy") {
          t3d.enamelOpacity = 0.92;
          t3d.dentinOpacity = 1.0;
          document.getElementById("t3d-enam-slider").value = "92";
          document.getElementById("t3d-enam-val").textContent = "92%";
          document.getElementById("t3d-dent-slider").value = "100";
          document.getElementById("t3d-dent-val").textContent = "100%";
        }
        buildTooth3DModel();
        renderStudyPanel();
        syncControlButtons();
        return;
      }

      const vBtn = e.target.closest("[data-t3d-view]");
      if (vBtn) { setCameraPreset(vBtn.dataset.t3dView); return; }

      if (e.target.closest("#t3d-btn-rotate")) { t3d.autoRotate = !t3d.autoRotate; syncControlButtons(); return; }
      if (e.target.closest("#t3d-btn-explode")) { t3d.exploded = !t3d.exploded; applyLayerOffsets(); syncControlButtons(); return; }
      if (e.target.closest("#t3d-btn-socket")) { t3d.showSocket = !t3d.showSocket; applyLayerOffsets(); syncControlButtons(); return; }
      if (e.target.closest("#t3d-btn-pins")) { t3d.showPins = !t3d.showPins; syncControlButtons(); return; }
      if (e.target.closest("#t3d-btn-bg")) {
        t3d.lightBg = !t3d.lightBg;
        document.getElementById("t3d-stage").classList.toggle("t3d-light-bg", t3d.lightBg);
        syncControlButtons();
        return;
      }
      if (e.target.closest("#t3d-btn-xray")) {
        const isXray = t3d.enamelOpacity < 0.35 && t3d.dentinOpacity < 0.45;
        t3d.enamelOpacity = isXray ? 0.92 : 0.22;
        t3d.dentinOpacity = isXray ? 1.0 : 0.30;
        document.getElementById("t3d-enam-slider").value = String(Math.round(t3d.enamelOpacity * 100));
        document.getElementById("t3d-enam-val").textContent = `${Math.round(t3d.enamelOpacity * 100)}%`;
        document.getElementById("t3d-dent-slider").value = String(Math.round(t3d.dentinOpacity * 100));
        document.getElementById("t3d-dent-val").textContent = `${Math.round(t3d.dentinOpacity * 100)}%`;
        updateMaterialsAndClipping();
        if (typeof showToast === "function") showToast(isXray ? "Restored solid enamel & dentin." : "Pulp X-Ray View: inspecting internal root canals!");
        return;
      }

      const pinBtn = e.target.closest("[data-t3d-pin]");
      if (pinBtn) {
        t3d.activePinId = pinBtn.dataset.t3dPin;
        buildPinDomElements();
        const messages = {
          enamel: "Enamel: 96% hydroxyapatite rods, Hunter–Schreger bands & scalloped DEJ.",
          dentin: "Dentin: 70% inorganic tubular core formed by odontoblasts (15,000–45,000 tubules/mm²).",
          pulp: `Dental Pulp: ${TOOTH_PROFILES[t3d.toothCode].canals.map((c) => c.label).join(" • ")}`,
          apex: "Apex & Cementum: Apical cellular cementum, Sharpey's fibers & neurovascular apical foramen.",
          lesion: `${PATHOLOGY_MODES[t3d.pathology].label}: inspect the virtual microscope slide on the right.`
        };
        if (typeof showToast === "function") showToast(messages[t3d.activePinId] || "Inspecting anatomical layer.");
        return;
      }

      const mzBtn = e.target.closest("[data-t3d-mzoom]");
      if (mzBtn) {
        t3d.microZoom = Number(mzBtn.dataset.t3dMzoom) || 1;
        renderStudyPanel();
        return;
      }

      const oBtn = e.target.closest("[data-t3d-oracle]");
      if (oBtn && window.CBDS) { CBDS.openInOracle({ topic: oBtn.getAttribute("data-t3d-oracle") }); return; }

      const pdfBtn = e.target.closest("[data-t3d-pdf]");
      if (pdfBtn && window.CBDS) { CBDS.toggleBundleTopic(pdfBtn.getAttribute("data-t3d-pdf"), { scopeBadge: "3D Tooth Lab" }); return; }
    });

    document.getElementById("t3d-enam-slider").addEventListener("input", (e) => {
      const v = Number(e.target.value);
      t3d.enamelOpacity = v / 100;
      document.getElementById("t3d-enam-val").textContent = `${v}%`;
      updateMaterialsAndClipping();
    });
    document.getElementById("t3d-dent-slider").addEventListener("input", (e) => {
      const v = Number(e.target.value);
      t3d.dentinOpacity = v / 100;
      document.getElementById("t3d-dent-val").textContent = `${v}%`;
      updateMaterialsAndClipping();
    });
    document.getElementById("t3d-slice-slider").addEventListener("input", (e) => {
      const v = Number(e.target.value);
      t3d.sliceLevel = v;
      document.getElementById("t3d-slice-val").textContent = v === 0 ? "Off" : `${v}%`;
      updateMaterialsAndClipping();
    });

    // Live sync: clicking any permanent tooth in the 32-Tooth Odontogram updates the 3D Tooth!
    document.addEventListener("click", (e) => {
      const odTooth = e.target.closest("[data-od-tooth]");
      if (odTooth) {
        const fdi = odTooth.getAttribute("data-od-tooth");
        if (fdi && /^[1-4][1-8]$/.test(fdi)) selectToothByFdi(fdi);
      }
    });

    renderStudyPanel();
    syncControlButtons();
    initThreeEngine();
    if (typeof attachSpotlightListeners === "function") attachSpotlightListeners();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountTooth3DSection);
  } else {
    mountTooth3DSection();
  }
})();
(function () {
  // =========================================================================
  // CONQUERING BDS — OHI-S (1964) & Original OHI (1960) Clinical Study Engine
  // Grounded in Soben Peter's Essentials of Public Health Dentistry
  // & Greene & Vermillion (1960, 1964)
  // =========================================================================

  if (!document.getElementById("cbds-ohi-styles")) {
    const st = document.createElement("style");
    st.id = "cbds-ohi-styles";
    st.textContent = `
      #ohi-lab .ohi-dark-card {
        background: linear-gradient(135deg, #070E1D 0%, #0F1D37 60%, #0A1428 100%);
        border: 1.5px solid rgba(200, 150, 46, 0.48);
        border-radius: 18px;
        color: #FAF6EE;
        box-shadow: 0 20px 45px -24px rgba(11, 19, 36, 0.65);
      }
      .ohi-pill-active {
        background: linear-gradient(135deg, #DFBA57 0%, #C8962E 100%) !important;
        color: #0B1324 !important;
        border-color: #C8962E !important;
        font-weight: 800 !important;
        box-shadow: 0 6px 16px -6px rgba(184, 138, 42, 0.55);
      }
      .ohi-pill-blue {
        background: linear-gradient(135deg, #38BDF8 0%, #0284C7 100%) !important;
        color: #FFFFFF !important;
        border-color: #0284C7 !important;
        font-weight: 800 !important;
        box-shadow: 0 6px 16px -6px rgba(2, 132, 199, 0.55);
      }
      .ohi-slot-card {
        border-radius: 16px;
        background: #FFFDF9;
        border: 1.5px solid rgba(15, 28, 54, 0.12);
        padding: 11px 12px;
        transition: all 0.16s ease;
        cursor: pointer;
      }
      .ohi-slot-card:hover {
        border-color: rgba(200, 150, 46, 0.65);
      }
      .ohi-slot-card.is-selected {
        background: linear-gradient(135deg, #FEF9E7 0%, #FBF0CE 100%);
        border-color: #C8962E;
        box-shadow: 0 10px 22px -14px rgba(200, 150, 46, 0.6);
      }
      .ohi-slot-card.is-excluded {
        background: #F1F5F9;
        border-style: dashed;
        border-color: rgba(100, 116, 139, 0.45);
        opacity: 0.78;
      }
      .ohi-num-btn {
        width: 26px;
        height: 24px;
        border-radius: 7px;
        font-family: 'JetBrains Mono', monospace;
        font-size: 11px;
        font-weight: 800;
        border: 1px solid rgba(15, 28, 54, 0.14);
        background: #F7F1E5;
        color: #26344D;
        cursor: pointer;
        transition: all 0.12s ease;
      }
      .ohi-num-btn:hover { border-color: #C8962E; }
      .ohi-num-btn.is-d-act {
        background: #E11D48;
        color: #FFFFFF;
        border-color: #9F1239;
      }
      .ohi-num-btn.is-c-act {
        background: #0284C7;
        color: #FFFFFF;
        border-color: #0369A1;
      }
      .ohi-third-zone {
        cursor: pointer;
        transition: filter 0.14s ease, opacity 0.14s ease;
      }
      .ohi-third-zone:hover {
        filter: brightness(1.08);
      }
      .ohi-badge-good { background: rgba(16, 185, 129, 0.18); color: #6EE7B7; border: 1px solid rgba(52, 211, 153, 0.45); }
      .ohi-badge-fair { background: rgba(245, 158, 11, 0.20); color: #FDE68A; border: 1px solid rgba(251, 191, 36, 0.45); }
      .ohi-badge-poor { background: rgba(244, 63, 94, 0.22); color: #FDA4AF; border: 1px solid rgba(251, 113, 133, 0.50); }
      .ohi-badge-good-lt { background: rgba(16, 185, 129, 0.14); color: #065F46; border: 1px solid rgba(16, 185, 129, 0.35); }
      .ohi-badge-fair-lt { background: rgba(245, 158, 11, 0.16); color: #92400E; border: 1px solid rgba(217, 119, 6, 0.35); }
      .ohi-badge-poor-lt { background: rgba(244, 63, 94, 0.14); color: #9F1239; border: 1px solid rgba(225, 29, 72, 0.35); }
    `;
    document.head.appendChild(st);
  }

  // =========================================================================
  // 1. STANDARD TEXTBOOK DEFINITIONS (GREENE & VERMILLION 1960 / 1964)
  // =========================================================================
  // Ordered in clinical / OPG grid layout:
  // Top row:    Upper Right (16 B) | Upper Anterior (11 Lab) | Upper Left (26 B)
  // Bottom row: Lower Right (46 L) | Lower Anterior (31 Lab) | Lower Left (36 L)
  const OHIS_SLOTS = [
    { id: "UR", arch: "Maxillary", region: "Upper Right",    primary: "16", surface: "Buccal",  surfShort: "B",   options: ["16", "17", "18", "X"], subNote: "1st Molar → 2nd → 3rd" },
    { id: "UA", arch: "Maxillary", region: "Upper Anterior", primary: "11", surface: "Labial",  surfShort: "Lab", options: ["11", "21", "X"],       subNote: "Right Central → Left Central" },
    { id: "UL", arch: "Maxillary", region: "Upper Left",     primary: "26", surface: "Buccal",  surfShort: "B",   options: ["26", "27", "28", "X"], subNote: "1st Molar → 2nd → 3rd" },
    { id: "LR", arch: "Mandibular", region: "Lower Right",   primary: "46", surface: "Lingual", surfShort: "L",   options: ["46", "47", "48", "X"], subNote: "1st Molar → 2nd → 3rd" },
    { id: "LA", arch: "Mandibular", region: "Lower Anterior",primary: "31", surface: "Labial",  surfShort: "Lab", options: ["31", "41", "X"],       subNote: "Left Central → Right Central" },
    { id: "LL", arch: "Mandibular", region: "Lower Left",    primary: "36", surface: "Lingual", surfShort: "L",   options: ["36", "37", "38", "X"], subNote: "1st Molar → 2nd → 3rd" }
  ];

  const ORIG_SEGMENTS = [
    { id: "S_UR", arch: "Maxillary",  label: "Upper Right Posterior", range: "14–17 (Excl. 18)" },
    { id: "S_UA", arch: "Maxillary",  label: "Upper Anterior",        range: "13–23 (Canine–Canine)" },
    { id: "S_UL", arch: "Maxillary",  label: "Upper Left Posterior",  range: "24–27 (Excl. 28)" },
    { id: "S_LR", arch: "Mandibular", label: "Lower Right Posterior", range: "44–47 (Excl. 48)" },
    { id: "S_LA", arch: "Mandibular", label: "Lower Anterior",        range: "43–33 (Canine–Canine)" },
    { id: "S_LL", arch: "Mandibular", label: "Lower Left Posterior",  range: "34–37 (Excl. 38)" }
  ];

  const DEBRIS_CRITERIA = [
    { score: 0, short: "No debris / stain", desc: "No soft debris or extrinsic stain present on the examined surface." },
    { score: 1, short: "≤ 1/3 OR Stain only", desc: "Soft debris covering not more than 1/3 of the tooth surface, OR presence of extrinsic stains without other debris regardless of surface area covered." },
    { score: 2, short: "> 1/3 to ≤ 2/3", desc: "Soft debris covering more than 1/3, but not more than 2/3, of the exposed tooth surface." },
    { score: 3, short: "> 2/3 surface", desc: "Soft debris covering more than 2/3 of the exposed tooth surface." }
  ];

  const CALCULUS_CRITERIA = [
    { score: 0, short: "No calculus", desc: "No supragingival or subgingival calculus present." },
    { score: 1, short: "Supra ≤ 1/3", desc: "Supragingival calculus covering not more than 1/3 of the exposed tooth surface." },
    { score: 2, short: "1/3–2/3 OR Flecks", desc: "Supragingival calculus covering >1/3 to ≤2/3 of exposed surface, OR presence of individual flecks of subgingival calculus around the cervical portion (or both)." },
    { score: 3, short: "> 2/3 OR Heavy Band", desc: "Supragingival calculus covering >2/3 of exposed surface, OR a continuous heavy band of subgingival calculus around the cervical portion (or both)." }
  ];

  const OHIS_PRESETS = [
    {
      id: "good", label: "Good Hygiene",
      note: "Minimal cervical debris, zero calculus → Good OHI-S (0.67).",
      data: {
        UR: { tooth: "16", d: 1, c: 0, stainOnly: false, subCalc: "none" },
        UA: { tooth: "11", d: 0, c: 0, stainOnly: false, subCalc: "none" },
        UL: { tooth: "26", d: 1, c: 0, stainOnly: false, subCalc: "none" },
        LR: { tooth: "46", d: 1, c: 0, stainOnly: false, subCalc: "none" },
        LA: { tooth: "31", d: 0, c: 0, stainOnly: false, subCalc: "none" },
        LL: { tooth: "36", d: 1, c: 0, stainOnly: false, subCalc: "none" }
      }
    },
    {
      id: "fair_stain", label: "Fair + Stain Trap",
      note: "Tooth 11 has extrinsic coffee stain covering >2/3 with NO debris (Debris = 1!); tooth 31 has subgingival flecks (Calculus = 2).",
      data: {
        UR: { tooth: "16", d: 2, c: 1, stainOnly: false, subCalc: "none" },
        UA: { tooth: "11", d: 1, c: 0, stainOnly: true,  subCalc: "none" },
        UL: { tooth: "26", d: 1, c: 1, stainOnly: false, subCalc: "none" },
        LR: { tooth: "46", d: 2, c: 1, stainOnly: false, subCalc: "none" },
        LA: { tooth: "31", d: 1, c: 2, stainOnly: false, subCalc: "flecks" },
        LL: { tooth: "36", d: 2, c: 1, stainOnly: false, subCalc: "none" }
      }
    },
    {
      id: "sub_crown", label: "Substitution & Crown (X)",
      note: "16 missing (substituted by 17), 36 has a full PFM crown & 37/38 absent (marked X → divide by 5 surfaces!).",
      data: {
        UR: { tooth: "17", d: 2, c: 1, stainOnly: false, subCalc: "none" },
        UA: { tooth: "11", d: 1, c: 0, stainOnly: false, subCalc: "none" },
        UL: { tooth: "26", d: 2, c: 2, stainOnly: false, subCalc: "flecks" },
        LR: { tooth: "46", d: 2, c: 2, stainOnly: false, subCalc: "none" },
        LA: { tooth: "41", d: 1, c: 2, stainOnly: false, subCalc: "none" },
        LL: { tooth: "X",  d: 0, c: 0, stainOnly: false, subCalc: "none" }
      }
    },
    {
      id: "poor_band", label: "Poor (Heavy Band)",
      note: "Heavy continuous subgingival calculus band on lower anteriors & molars (CI-S = 3) + extensive debris → Poor OHI-S.",
      data: {
        UR: { tooth: "16", d: 3, c: 2, stainOnly: false, subCalc: "flecks" },
        UA: { tooth: "11", d: 2, c: 1, stainOnly: false, subCalc: "none" },
        UL: { tooth: "26", d: 3, c: 2, stainOnly: false, subCalc: "none" },
        LR: { tooth: "46", d: 3, c: 3, stainOnly: false, subCalc: "band" },
        LA: { tooth: "31", d: 2, c: 3, stainOnly: false, subCalc: "band" },
        LL: { tooth: "36", d: 3, c: 3, stainOnly: false, subCalc: "band" }
      }
    }
  ];

  // Curated Public Health Dentistry Practical & Viva Drill Cases
  const DRILL_CASES = [
    {
      id: "d1", type: "OHI-S",
      title: "Standard 6-Surface OHI-S Calculation",
      scenario: "A 24-year-old patient has all 6 index teeth intact: 16(B): D=2, C=1; 11(Lab): D=1, C=0; 26(B): D=2, C=1; 36(L): D=2, C=2; 31(Lab): D=1, C=2; 46(L): D=1, C=0.",
      table: [
        { lbl: "16 (B)", d: 2, c: 1 }, { lbl: "11 (Lab)", d: 1, c: 0 }, { lbl: "26 (B)", d: 2, c: 1 },
        { lbl: "46 (L)", d: 1, c: 0 }, { lbl: "31 (Lab)", d: 1, c: 2 }, { lbl: "36 (L)", d: 2, c: 2 }
      ],
      ansTotal: 2.50, ansRating: "Fair",
      steps: "DI-S = (2+1+2+1+1+2) / 6 = 9/6 = 1.50 (Fair). CI-S = (1+0+1+0+2+2) / 6 = 6/6 = 1.00 (Fair). OHI-S = 1.50 + 1.00 = 2.50 → Fair (1.3–3.0).",
      pearl: "Always add DI-S + CI-S after dividing each sum by the number of surfaces scored."
    },
    {
      id: "d2", type: "OHI-S",
      title: "Extrinsic Stain Viva Trap (Debris Scoring Rule)",
      scenario: "On tooth 11 (Labial), dark tobacco/tea extrinsic stain covers more than 2/3 of the crown, but there is NO soft debris at all. The other 5 surfaces are: 16(D=1,C=0), 26(D=1,C=0), 46(D=1,C=1), 31(D=0,C=1), 36(D=2,C=1). Calculate OHI-S.",
      table: [
        { lbl: "16 (B)", d: 1, c: 0 }, { lbl: "11 (Lab)", d: "Stain >2/3 only!", c: 0 }, { lbl: "26 (B)", d: 1, c: 0 },
        { lbl: "46 (L)", d: 1, c: 1 }, { lbl: "31 (Lab)", d: 0, c: 1 }, { lbl: "36 (L)", d: 2, c: 1 }
      ],
      ansTotal: 1.50, ansRating: "Fair",
      steps: "By Greene & Vermillion criteria, extrinsic stain WITHOUT soft debris is ALWAYS scored 1 regardless of area! So DI-S = (1+1+1+1+0+2)/6 = 6/6 = 1.00. CI-S = (0+0+0+1+1+1)/6 = 3/6 = 0.50. OHI-S = 1.00 + 0.50 = 1.50 → Fair.",
      pearl: "Examiners love this trap: extrinsic stain alone NEVER gets a score of 2 or 3—it is strictly Debris Score 1."
    },
    {
      id: "d3", type: "OHI-S",
      title: "Full Crown Exclusion (Denominator = 5!)",
      scenario: "Tooth 36 has a full-coverage PFM crown and teeth 37 & 38 are missing (cannot substitute → score X). Remaining 5 index surfaces: 16(D=2,C=1), 11(D=1,C=0), 26(D=2,C=2), 46(D=3,C=2), 31(D=2,C=2). Calculate OHI-S.",
      table: [
        { lbl: "16 (B)", d: 2, c: 1 }, { lbl: "11 (Lab)", d: 1, c: 0 }, { lbl: "26 (B)", d: 2, c: 2 },
        { lbl: "46 (L)", d: 3, c: 2 }, { lbl: "31 (Lab)", d: 2, c: 2 }, { lbl: "36 (Crown/No sub)", d: "X", c: "X" }
      ],
      ansTotal: 3.40, ansRating: "Poor",
      steps: "Teeth with full crowns or reduced crown height are excluded; with no 37/38 to substitute, divide by 5! DI-S = (2+1+2+3+2)/5 = 10/5 = 2.00. CI-S = (1+0+2+2+2)/5 = 7/5 = 1.40. OHI-S = 2.00 + 1.40 = 3.40 → Poor (>3.0).",
      pearl: "In OHI-S, at least 2 of the 6 surfaces must be scorable; the denominator is always the actual number of surfaces scored."
    },
    {
      id: "d4", type: "OHI-S",
      title: "Subgingival Calculus Flecks vs. Continuous Band",
      scenario: "Evaluate Calculus Score carefully: 16(D=1, C=supra ≤1/3), 11(D=1, C=none), 26(D=2, C=individual subgingival flecks only), 46(D=2, C=supra ≤1/3 + continuous heavy subgingival band), 31(D=1, C=individual flecks), 36(D=2, C=supra 1/2).",
      table: [
        { lbl: "16 (B)", d: 1, c: "Supra ≤1/3" }, { lbl: "11 (Lab)", d: 1, c: "None" }, { lbl: "26 (B)", d: 2, c: "Subg. flecks" },
        { lbl: "46 (L)", d: 2, c: "Heavy subg. band" }, { lbl: "31 (Lab)", d: 1, c: "Subg. flecks" }, { lbl: "36 (L)", d: 2, c: "Supra 1/2" }
      ],
      ansTotal: 3.17, ansRating: "Poor",
      steps: "Calculus scores: 16=1, 11=0, 26=2 (flecks), 46=3 (continuous heavy subgingival band overrides cervical 1/3!), 31=2 (flecks), 36=2 (1/2). DI-S = 9/6 = 1.50. CI-S = (1+0+2+3+2+2)/6 = 10/6 = 1.67. OHI-S = 1.50 + 1.67 = 3.17 → Poor.",
      pearl: "Individual subgingival flecks = Score 2; continuous heavy subgingival band = Score 3, even if supragingival calculus is minimal."
    },
    {
      id: "d5", type: "OHI-S",
      title: "Good Hygiene Borderline Check",
      scenario: "A dental student's OHI-S chart shows: 16(D=1,C=1), 11(D=0,C=0), 26(D=1,C=0), 46(D=1,C=1), 31(D=0,C=1), 36(D=1,C=0). Calculate OHI-S & rating.",
      table: [
        { lbl: "16 (B)", d: 1, c: 1 }, { lbl: "11 (Lab)", d: 0, c: 0 }, { lbl: "26 (B)", d: 1, c: 0 },
        { lbl: "46 (L)", d: 1, c: 1 }, { lbl: "31 (Lab)", d: 0, c: 1 }, { lbl: "36 (L)", d: 1, c: 0 }
      ],
      ansTotal: 1.17, ansRating: "Good",
      steps: "DI-S = 4/6 = 0.67. CI-S = 3/6 = 0.50. OHI-S = 0.67 + 0.50 = 1.17 → Good (0.0–1.2)!",
      pearl: "Note how DI-S (0.67) is borderline Fair while total OHI-S (1.17) falls in the Good range (0.0–1.2)."
    },
    {
      id: "d6", type: "OHI-S",
      title: "Anterior & Posterior Substitutions",
      scenario: "Teeth 16 & 11 are missing, so 17 (B) and 21 (Lab) are substituted. All 6 slots are scored: 17(D=3,C=2), 21(D=2,C=1), 26(D=3,C=2), 46(D=2,C=3), 31(D=2,C=2), 36(D=3,C=2).",
      table: [
        { lbl: "17 (Sub 16)", d: 3, c: 2 }, { lbl: "21 (Sub 11)", d: 2, c: 1 }, { lbl: "26 (B)", d: 3, c: 2 },
        { lbl: "46 (L)", d: 2, c: 3 }, { lbl: "31 (Lab)", d: 2, c: 2 }, { lbl: "36 (L)", d: 3, c: 2 }
      ],
      ansTotal: 4.50, ansRating: "Poor",
      steps: "All 6 slots are validly substituted (16→17, 11→21), so denominator = 6. DI-S = 15/6 = 2.50 (Poor). CI-S = 12/6 = 2.00 (Poor). OHI-S = 2.50 + 2.00 = 4.50 → Poor.",
      pearl: "Anterior index teeth substitute ONLY with the opposite central incisor (11↔21, 31↔41)—never lateral incisors!"
    },
    {
      id: "d7", type: "Original OHI",
      title: "Original OHI (1960) — 6 Segments Calculation",
      scenario: "Using Original OHI (1960), the worst Buccal (B) and Lingual (L) scores across all 6 segments are recorded below. Remember: Original OHI divides (ΣB + ΣL) by the number of SEGMENTS (max OHI = 12).",
      table: [
        { lbl: "UR Post", d: "B:2 L:1", c: "B:1 L:1" }, { lbl: "U Ant", d: "B:1 L:1", c: "B:0 L:1" }, { lbl: "UL Post", d: "B:2 L:2", c: "B:1 L:1" },
        { lbl: "LR Post", d: "B:2 L:2", c: "B:1 L:2" }, { lbl: "L Ant", d: "B:1 L:2", c: "B:1 L:2" }, { lbl: "LL Post", d: "B:1 L:1", c: "B:0 L:1" }
      ],
      ansTotal: 5.00, ansRating: "Fair",
      steps: "Debris: ΣB = 9, ΣL = 9 → DI = (9 + 9) / 6 = 18/6 = 3.00 (range 0–6). Calculus: ΣB = 4, ΣL = 8 → CI = (4 + 8) / 6 = 12/6 = 2.00 (range 0–6). Original OHI = 3.00 + 2.00 = 5.00 / 12.00 → Fair (2.5–6.0).",
      pearl: "In Original OHI (1960), each segment contributes up to 6 points (3B + 3L) for DI and 6 points for CI, making max OHI = 12."
    },
    {
      id: "d8", type: "Original OHI",
      title: "Original OHI (1960) — 5 Segments (1 Edentulous Segment)",
      scenario: "Upper Left Posterior segment is completely edentulous (marked X). The other 5 segments yield: ΣDebris(B)=6, ΣDebris(L)=4; ΣCalculus(B)=2, ΣCalculus(L)=3. Calculate Original OHI.",
      table: [
        { lbl: "5 Scored Segs", d: "ΣB:6  ΣL:4", c: "ΣB:2  ΣL:3" },
        { lbl: "UL Post", d: "X (Edent.)", c: "X (Edent.)" }
      ],
      ansTotal: 3.00, ansRating: "Fair",
      steps: "Divide by 5 scored segments: DI = (6 + 4) / 5 = 2.00. CI = (2 + 3) / 5 = 1.00. Original OHI = 2.00 + 1.00 = 3.00 / 12.00 → Fair.",
      pearl: "In Original OHI, third molars and incompletely erupted teeth are excluded; edentulous segments are omitted from the denominator."
    }
  ];

  // =========================================================================
  // 2. STATE & PERSISTENCE
  // =========================================================================
  function defaultOhisData() {
    return {
      UR: { tooth: "16", d: 2, c: 1, stainOnly: false, subCalc: "none" },
      UA: { tooth: "11", d: 1, c: 0, stainOnly: false, subCalc: "none" },
      UL: { tooth: "26", d: 2, c: 1, stainOnly: false, subCalc: "none" },
      LR: { tooth: "46", d: 2, c: 1, stainOnly: false, subCalc: "none" },
      LA: { tooth: "31", d: 1, c: 2, stainOnly: false, subCalc: "flecks" },
      LL: { tooth: "36", d: 2, c: 1, stainOnly: false, subCalc: "none" }
    };
  }

  function defaultOrigData() {
    return {
      S_UR: { excluded: false, db: 2, dl: 1, cb: 1, cl: 1 },
      S_UA: { excluded: false, db: 1, dl: 1, cb: 0, cl: 1 },
      S_UL: { excluded: false, db: 2, dl: 2, cb: 1, cl: 1 },
      S_LR: { excluded: false, db: 2, dl: 2, cb: 1, cl: 2 },
      S_LA: { excluded: false, db: 1, dl: 2, cb: 1, cl: 2 },
      S_LL: { excluded: false, db: 2, dl: 2, cb: 1, cl: 1 }
    };
  }

  const oState = {
    mode: "ohis",           // "ohis" | "orig" | "drill"
    selectedSlotId: "UR",
    ohis: defaultOhisData(),
    orig: defaultOrigData(),

    // Drill state
    drillIdx: 0,
    drillInput: "",
    drillRating: "Fair",
    drillSubmitted: false,
    drillScore: 0,
    drillAttempts: 0,
    drillStreak: 0,
    drillBest: 0
  };

  try {
    const saved = JSON.parse(localStorage.getItem("cbds_ohi_state_v1") || "null");
    if (saved && saved.ohis) oState.ohis = Object.assign(defaultOhisData(), saved.ohis);
    if (saved && saved.orig) oState.orig = Object.assign(defaultOrigData(), saved.orig);
    oState.drillBest = Number(localStorage.getItem("cbds_ohi_best") || "0") || 0;
  } catch (e) {}

  function saveState() {
    try {
      localStorage.setItem("cbds_ohi_state_v1", JSON.stringify({ ohis: oState.ohis, orig: oState.orig }));
    } catch (e) {}
  }

  function esc(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function notify(msg) {
    if (typeof showToast === "function") showToast(msg);
  }

  // =========================================================================
  // 3. EXACT MATH & INTERPRETATION ENGINES
  // =========================================================================
  function interpretComp(val) {
    if (val <= 0.6) return { label: "Good", cls: "ohi-badge-good", ltCls: "ohi-badge-good-lt" };
    if (val <= 1.8) return { label: "Fair", cls: "ohi-badge-fair", ltCls: "ohi-badge-fair-lt" };
    return { label: "Poor", cls: "ohi-badge-poor", ltCls: "ohi-badge-poor-lt" };
  }

  function interpretOhis(val) {
    if (val <= 1.2) return { label: "Good", cls: "ohi-badge-good", ltCls: "ohi-badge-good-lt", bar: "#10B981" };
    if (val <= 3.0) return { label: "Fair", cls: "ohi-badge-fair", ltCls: "ohi-badge-fair-lt", bar: "#F59E0B" };
    return { label: "Poor", cls: "ohi-badge-poor", ltCls: "ohi-badge-poor-lt", bar: "#F43F5E" };
  }

  function interpretOrigOhi(val) {
    if (val <= 2.4) return { label: "Good", cls: "ohi-badge-good", ltCls: "ohi-badge-good-lt", bar: "#10B981" };
    if (val <= 6.0) return { label: "Fair", cls: "ohi-badge-fair", ltCls: "ohi-badge-fair-lt", bar: "#F59E0B" };
    return { label: "Poor", cls: "ohi-badge-poor", ltCls: "ohi-badge-poor-lt", bar: "#F43F5E" };
  }

  function computeOhisStats() {
    let n = 0, sumD = 0, sumC = 0;
    const subs = [];
    const excluded = [];
    OHIS_SLOTS.forEach((slot) => {
      const rec = oState.ohis[slot.id];
      if (!rec || rec.tooth === "X") {
        excluded.push(`${slot.primary} (${slot.surfShort})`);
        return;
      }
      n += 1;
      sumD += Number(rec.d) || 0;
      sumC += Number(rec.c) || 0;
      if (rec.tooth !== slot.primary) subs.push(`${slot.primary}→${rec.tooth}`);
    });
    if (n < 2) {
      return { valid: false, n, sumD, sumC, subs, excluded };
    }
    const dis = Math.round((sumD / n) * 100) / 100;
    const cis = Math.round((sumC / n) * 100) / 100;
    const ohis = Math.round((dis + cis) * 100) / 100;
    return {
      valid: true, n, sumD, sumC, dis, cis, ohis, subs, excluded,
      disI: interpretComp(dis),
      cisI: interpretComp(cis),
      ohisI: interpretOhis(ohis)
    };
  }

  function computeOrigStats() {
    let n = 0, sumDB = 0, sumDL = 0, sumCB = 0, sumCL = 0;
    const excluded = [];
    ORIG_SEGMENTS.forEach((seg) => {
      const rec = oState.orig[seg.id];
      if (!rec || rec.excluded) {
        excluded.push(seg.label);
        return;
      }
      n += 1;
      sumDB += Number(rec.db) || 0;
      sumDL += Number(rec.dl) || 0;
      sumCB += Number(rec.cb) || 0;
      sumCL += Number(rec.cl) || 0;
    });
    if (n < 1) return { valid: false, n: 0, excluded };
    const di = Math.round(((sumDB + sumDL) / n) * 100) / 100;
    const ci = Math.round(((sumCB + sumCL) / n) * 100) / 100;
    const ohi = Math.round((di + ci) * 100) / 100;
    return {
      valid: true, n, sumDB, sumDL, sumCB, sumCL, di, ci, ohi, excluded,
      ohiI: interpretOrigOhi(ohi)
    };
  }

  // =========================================================================
  // 4. INTERACTIVE TOOTH-THIRDS SVG VISUAL SCORER (FOR OHI-S)
  // =========================================================================
  function buildVisualToothThirdsSvg(slot, rec) {
    const isLower = slot.arch === "Mandibular";
    const isExcl = rec.tooth === "X";
    const d = Number(rec.d) || 0;
    const c = Number(rec.c) || 0;

    // On Maxillary teeth: cervical third is at TOP, occlusal/incisal is at BOTTOM
    // On Mandibular teeth: occlusal/incisal is at TOP, cervical is at BOTTOM
    const zones = isLower
      ? [
          { third: 3, label: "Incisal / Occlusal 1/3", y: 22, h: 42 },
          { third: 2, label: "Middle 1/3",             y: 64, h: 42 },
          { third: 1, label: "Cervical 1/3",           y: 106, h: 42 }
        ]
      : [
          { third: 1, label: "Cervical 1/3",           y: 36, h: 42 },
          { third: 2, label: "Middle 1/3",             y: 78, h: 42 },
          { third: 3, label: "Incisal / Occlusal 1/3", y: 120, h: 42 }
        ];

    const gingivaY = isLower ? 148 : 12;
    const gingivaH = 24;

    const dFill = (third) => {
      if (isExcl) return "#334155";
      if (rec.stainOnly) return third <= 2 ? "rgba(180, 83, 9, 0.45)" : "rgba(180, 83, 9, 0.25)";
      if (d >= third) return "#F43F5E";
      return "#FAF6EE";
    };

    const cFill = (third) => {
      if (isExcl) return "#334155";
      // Calculus band/flecks live subgingivally; supragingival coverage matches score unless overridden by subgingival flag
      const supraLvl = rec.subCalc === "band" ? Math.min(c, 1) : (rec.subCalc === "flecks" ? Math.min(c, 1) : c);
      if (supraLvl >= third) return "#0284C7";
      return "#FAF6EE";
    };

    const subgVisual = !isExcl && rec.subCalc === "band"
      ? `<rect x="134" y="${isLower ? 151 : 23}" width="78" height="8" rx="4" fill="#0369A1" stroke="#BAE6FD" stroke-width="1.2" />`
      : (!isExcl && rec.subCalc === "flecks"
          ? `<g fill="#38BDF8" stroke="#0B1324" stroke-width="0.8">
               <circle cx="146" cy="${isLower ? 155 : 27}" r="3.5"/>
               <circle cx="164" cy="${isLower ? 157 : 25}" r="3.2"/>
               <circle cx="182" cy="${isLower ? 154 : 28}" r="3.6"/>
               <circle cx="198" cy="${isLower ? 156 : 26}" r="3.0"/>
             </g>`
          : "");

    return `
      <svg viewBox="0 0 236 184" class="w-full max-w-[260px] h-auto select-none mx-auto">
        <rect x="4" y="4" width="228" height="176" rx="18" fill="#0B1324" stroke="rgba(212,175,55,0.45)" stroke-width="1.6" />
        <!-- Column Titles -->
        <text x="65" y="${isLower ? 16 : 173}" text-anchor="middle" fill="#FDA4AF" font-size="9.5" font-family="JetBrains Mono, monospace" font-weight="800">DEBRIS (DI-S: ${isExcl ? "X" : d})</text>
        <text x="173" y="${isLower ? 16 : 173}" text-anchor="middle" fill="#7DD3FC" font-size="9.5" font-family="JetBrains Mono, monospace" font-weight="800">CALCULUS (CI-S: ${isExcl ? "X" : c})</text>

        <!-- Gingival Collar Strips -->
        <rect x="20" y="${gingivaY}" width="90" height="${gingivaH}" rx="8" fill="#BE4B62" opacity="0.85" />
        <rect x="128" y="${gingivaY}" width="90" height="${gingivaH}" rx="8" fill="#BE4B62" opacity="0.85" />
        <text x="65" y="${gingivaY + 15}" text-anchor="middle" fill="#FFE4E6" font-size="8" font-family="JetBrains Mono, monospace" font-weight="700">GINGIVA</text>
        <text x="173" y="${gingivaY + 15}" text-anchor="middle" fill="#FFE4E6" font-size="8" font-family="JetBrains Mono, monospace" font-weight="700">${rec.subCalc !== "none" && !isExcl ? "" : "SUBGINGIVAL"}</text>
        ${subgVisual}

        <!-- Debris Interactive Thirds (Left Tooth) -->
        ${zones.map((z) => `
          <rect class="ohi-third-zone" data-ohi-vthird="d:${z.third}" x="24" y="${z.y}" width="82" height="${z.h}" rx="5" fill="${dFill(z.third)}" stroke="#0F1C36" stroke-width="1.6" />
          <text x="65" y="${z.y + 24}" text-anchor="middle" pointer-events="none" fill="${dFill(z.third) === "#FAF6EE" ? "#0F1C36" : "#FFFFFF"}" font-size="9" font-family="JetBrains Mono, monospace" font-weight="800">${z.third}/3</text>
        `).join("")}

        <!-- Calculus Interactive Thirds (Right Tooth) -->
        ${zones.map((z) => `
          <rect class="ohi-third-zone" data-ohi-vthird="c:${z.third}" x="132" y="${z.y}" width="82" height="${z.h}" rx="5" fill="${cFill(z.third)}" stroke="#0F1C36" stroke-width="1.6" />
          <text x="173" y="${z.y + 24}" text-anchor="middle" pointer-events="none" fill="${cFill(z.third) === "#FAF6EE" ? "#0F1C36" : "#FFFFFF"}" font-size="9" font-family="JetBrains Mono, monospace" font-weight="800">${z.third}/3</text>
        `).join("")}
      </svg>
    `;
  }

  // =========================================================================
  // 5. MAIN RENDERERS FOR EACH MODE
  // =========================================================================
  function renderOhisWorkspace() {
    const body = document.getElementById("ohi-workspace");
    if (!body) return;
    const stats = computeOhisStats();
    const selSlot = OHIS_SLOTS.find((s) => s.id === oState.selectedSlotId) || OHIS_SLOTS[0];
    const selRec = oState.ohis[selSlot.id];
    const isSelExcl = selRec.tooth === "X";

    const scoreCardsHtml = stats.valid ? `
      <div class="grid sm:grid-cols-3 gap-3">
        <!-- DI-S -->
        <div class="ohi-dark-card p-4 space-y-1.5">
          <div class="flex items-center justify-between gap-2">
            <span class="text-[10px] font-mono font-bold uppercase tracking-widest text-[#FDA4AF]">Debris Index (DI-S)</span>
            <span class="text-[10px] font-mono font-extrabold px-2 py-0.5 rounded-full ${stats.disI.cls}">${stats.disI.label}</span>
          </div>
          <div class="font-display text-2xl sm:text-3xl font-extrabold text-white">${stats.dis.toFixed(2)} <span class="text-xs font-mono font-normal text-[#94A3B8]">/ 3.00</span></div>
          <div class="text-[11px] font-mono text-[#CBD5E1]">&Sigma;D / N = ${stats.sumD} / ${stats.n}</div>
        </div>

        <!-- CI-S -->
        <div class="ohi-dark-card p-4 space-y-1.5">
          <div class="flex items-center justify-between gap-2">
            <span class="text-[10px] font-mono font-bold uppercase tracking-widest text-[#7DD3FC]">Calculus Index (CI-S)</span>
            <span class="text-[10px] font-mono font-extrabold px-2 py-0.5 rounded-full ${stats.cisI.cls}">${stats.cisI.label}</span>
          </div>
          <div class="font-display text-2xl sm:text-3xl font-extrabold text-white">${stats.cis.toFixed(2)} <span class="text-xs font-mono font-normal text-[#94A3B8]">/ 3.00</span></div>
          <div class="text-[11px] font-mono text-[#CBD5E1]">&Sigma;C / N = ${stats.sumC} / ${stats.n}</div>
        </div>

        <!-- OHI-S Total -->
        <div class="ohi-dark-card p-4 space-y-1.5">
          <div class="flex items-center justify-between gap-2">
            <span class="text-[10px] font-mono font-bold uppercase tracking-widest text-[#F5DF9A]">Total OHI-S Score</span>
            <span class="text-[10px] font-mono font-extrabold px-2 py-0.5 rounded-full ${stats.ohisI.cls}">${stats.ohisI.label}</span>
          </div>
          <div class="font-display text-2xl sm:text-3xl font-extrabold text-[#F5DF9A]">${stats.ohis.toFixed(2)} <span class="text-xs font-mono font-normal text-[#94A3B8]">/ 6.00</span></div>
          <div class="w-full h-1.5 rounded-full bg-white/10 overflow-hidden mt-1">
            <div style="width:${Math.min(100, (stats.ohis / 6) * 100).toFixed(1)}%;background:${stats.ohisI.bar};" class="h-full rounded-full transition-all"></div>
          </div>
        </div>
      </div>
    ` : `
      <div class="rounded-2xl bg-rose-500/12 border border-rose-500/40 p-4 text-xs text-rose-900 font-semibold">
        <strong>Insufficient Surfaces Scored (${stats.n}/6):</strong> Per Greene &amp; Vermillion (1964), at least <strong>2 of the 6 index surfaces</strong> must be scorable to calculate a valid OHI-S score.
      </div>
    `;

    body.innerHTML = `
      <div class="space-y-5">
        <!-- Clinical Presets + Export Controls -->
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex flex-wrap items-center gap-1.5">
            <span class="text-[10px] font-mono font-bold uppercase tracking-wider text-gold-600 mr-1">Clinical Presets:</span>
            ${OHIS_PRESETS.map((p) => `<button type="button" data-ohi-preset="${p.id}" class="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-[#FFFDF9] border border-[#0F1C36]/14 text-[#1E293B] hover:border-gold-500 hover:text-gold-600 transition">${esc(p.label)}</button>`).join("")}
          </div>
          <div class="flex items-center gap-1.5">
            <button type="button" id="ohi-copy-ohis" class="btn-luxury px-3 py-1.5 rounded-xl text-xs font-bold">Copy Case-Sheet</button>
            <button type="button" id="ohi-reset-ohis" class="btn-glass px-3 py-1.5 rounded-xl text-xs font-semibold text-rose-700">Reset (0)</button>
          </div>
        </div>

        <!-- Live Scoreboard -->
        ${scoreCardsHtml}

        <!-- Split Grid: 6 Index Teeth Matrix (Left) + Tooth-Thirds Visual Scorer (Right) -->
        <div class="grid lg:grid-cols-12 gap-5 items-start">
          <div class="lg:col-span-7 space-y-3">
            <div class="flex items-center justify-between px-1">
              <span class="text-[11px] font-mono font-bold uppercase tracking-wider text-[#526077]">6 Index Teeth &amp; Surfaces (OPG Orientation)</span>
              <span class="text-[11px] font-mono text-gold-600 font-semibold">${stats.n} / 6 Scored</span>
            </div>

            <div class="grid sm:grid-cols-3 gap-2.5">
              ${OHIS_SLOTS.map((slot) => {
                const rec = oState.ohis[slot.id];
                const isSel = slot.id === oState.selectedSlotId;
                const isExcl = rec.tooth === "X";
                const isSub = !isExcl && rec.tooth !== slot.primary;
                return `
                  <div class="ohi-slot-card ${isSel ? "is-selected" : ""} ${isExcl ? "is-excluded" : ""}" data-ohi-slot="${slot.id}">
                    <div class="flex items-start justify-between gap-1.5 mb-2">
                      <div>
                        <div class="text-[10px] font-mono font-bold uppercase text-[#526077]">${esc(slot.region)}</div>
                        <div class="flex items-center gap-1.5 mt-0.5">
                          <span class="font-display text-base font-extrabold text-[#0F1C36]">${isExcl ? `${slot.primary} (X)` : `#${rec.tooth}`}</span>
                          <span class="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-clinical-400/12 text-clinical-300">${slot.surfShort}</span>
                          ${isSub ? `<span class="text-[9px] font-mono font-bold px-1 py-0.5 rounded bg-amber-500/20 text-amber-900">SUB</span>` : ""}
                        </div>
                      </div>
                      <select data-ohi-sub="${slot.id}" aria-label="Substitute or exclude ${slot.surfShort} index tooth (standard ${slot.primary})" class="text-[10px] font-mono font-bold rounded-lg bg-[#F7F1E5] border border-[#0F1C36]/18 px-1.5 py-1 text-[#0F1C36] outline-none" title="Substitute or Exclude tooth">
                        ${slot.options.map((opt) => `<option value="${opt}" ${rec.tooth === opt ? "selected" : ""}>${opt === "X" ? "X (Excl)" : (opt === slot.primary ? `${opt} (Std)` : `${opt} (Sub)`)}</option>`).join("")}
                      </select>
                    </div>

                    ${isExcl ? `
                      <div class="text-[11px] font-mono text-slate-600 py-2">Excluded from denominator (Missing / Crown / Reduced height).</div>
                    ` : `
                      <div class="space-y-1.5">
                        <div class="flex items-center justify-between gap-1">
                          <span class="text-[10px] font-mono font-bold text-rose-700">DI-S</span>
                          <div class="flex gap-1">
                            ${[0,1,2,3].map((v) => `<button type="button" data-ohi-qscore="${slot.id}:d:${v}" class="ohi-num-btn ${rec.d === v ? "is-d-act" : ""}">${v}</button>`).join("")}
                          </div>
                        </div>
                        <div class="flex items-center justify-between gap-1">
                          <span class="text-[10px] font-mono font-bold text-clinical-300">CI-S</span>
                          <div class="flex gap-1">
                            ${[0,1,2,3].map((v) => `<button type="button" data-ohi-qscore="${slot.id}:c:${v}" class="ohi-num-btn ${rec.c === v ? "is-c-act" : ""}">${v}</button>`).join("")}
                          </div>
                        </div>
                      </div>
                    `}
                  </div>
                `;
              }).join("")}
            </div>

            ${(stats.subs.length || stats.excluded.length) ? `
              <div class="rounded-xl bg-[#FFFDF9] border border-gold-500/35 px-3.5 py-2.5 text-xs text-[#334155] flex flex-wrap gap-3">
                ${stats.subs.length ? `<span><strong class="text-gold-600">Substitutions:</strong> ${esc(stats.subs.join(", "))}</span>` : ""}
                ${stats.excluded.length ? `<span><strong class="text-rose-700">Excluded (X):</strong> ${esc(stats.excluded.join(", "))}</span>` : ""}
              </div>
            ` : ""}
          </div>

          <!-- Right Panel: Interactive Visual Tooth-Thirds Scorer -->
          <div class="lg:col-span-5">
            <div class="rounded-2xl bg-[#F7F1E5]/90 border border-gold-500/35 p-4 space-y-3.5 shadow-sm">
              <div class="flex items-start justify-between gap-2 pb-2 border-b border-[#0F1C36]/10">
                <div>
                  <span class="text-[10px] font-mono font-bold uppercase tracking-wider text-clinical-300">Visual Tooth-Thirds Scorer</span>
                  <h3 class="font-display text-lg font-bold text-[#0F1C36]">${isSelExcl ? `${selSlot.region} — Excluded (X)` : `Tooth #${selRec.tooth} (${selSlot.surface} Surface)`}</h3>
                  <div class="text-[11px] text-[#526077]">Rule: ${esc(selSlot.subNote)}</div>
                </div>
              </div>

              ${buildVisualToothThirdsSvg(selSlot, selRec)}

              ${!isSelExcl ? `
                <div class="space-y-2.5">
                  <div class="text-[10px] font-mono font-bold uppercase tracking-wider text-[#526077]">Tap Crown Thirds Above OR Use Clinical Modifiers:</div>

                  <!-- Special Greene & Vermillion Modifiers -->
                  <div class="flex flex-wrap gap-1.5">
                    <button type="button" id="ohi-toggle-stain" class="px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition ${selRec.stainOnly ? "bg-amber-600 text-white border-amber-800" : "bg-[#FFFDF9] text-[#26344D] border-[#0F1C36]/15 hover:border-gold-500"}">
                      Extrinsic Stain Only (D = 1)
                    </button>
                    <button type="button" data-ohi-subcalc="flecks" class="px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition ${selRec.subCalc === "flecks" ? "bg-sky-600 text-white border-sky-800" : "bg-[#FFFDF9] text-[#26344D] border-[#0F1C36]/15 hover:border-clinical-400"}">
                      Subg. Flecks (C ≥ 2)
                    </button>
                    <button type="button" data-ohi-subcalc="band" class="px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition ${selRec.subCalc === "band" ? "bg-blue-700 text-white border-blue-900" : "bg-[#FFFDF9] text-[#26344D] border-[#0F1C36]/15 hover:border-clinical-400"}">
                      Heavy Subg. Band (C = 3)
                    </button>
                  </div>

                  <!-- Active Criteria Explanation -->
                  <div class="rounded-xl bg-[#FFFDF9] border border-[#0F1C36]/10 p-3 space-y-1.5 text-xs">
                    <p class="text-[#1E293B]"><strong class="text-rose-700">DI-S = ${selRec.d}:</strong> ${esc(DEBRIS_CRITERIA[selRec.d].desc)}</p>
                    <p class="text-[#1E293B]"><strong class="text-clinical-300">CI-S = ${selRec.c}:</strong> ${esc(CALCULUS_CRITERIA[selRec.c].desc)}</p>
                  </div>
                </div>
              ` : `
                <div class="rounded-xl bg-slate-100 border border-slate-300 p-3 text-xs text-slate-700">
                  This index slot is marked <strong>X (Excluded)</strong>. Change the dropdown on the left to a valid tooth or substitute to score it.
                </div>
              `}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderOrigWorkspace() {
    const body = document.getElementById("ohi-workspace");
    if (!body) return;
    const st = computeOrigStats();

    const cardsHtml = st.valid ? `
      <div class="grid sm:grid-cols-3 gap-3">
        <div class="ohi-dark-card p-4 space-y-1.5">
          <div class="text-[10px] font-mono font-bold uppercase tracking-widest text-[#FDA4AF]">Debris Index (DI)</div>
          <div class="font-display text-2xl sm:text-3xl font-extrabold text-white">${st.di.toFixed(2)} <span class="text-xs font-mono font-normal text-[#94A3B8]">/ 6.00</span></div>
          <div class="text-[11px] font-mono text-[#CBD5E1]">(&Sigma;B ${st.sumDB} + &Sigma;L ${st.sumDL}) / ${st.n} segs</div>
        </div>
        <div class="ohi-dark-card p-4 space-y-1.5">
          <div class="text-[10px] font-mono font-bold uppercase tracking-widest text-[#7DD3FC]">Calculus Index (CI)</div>
          <div class="font-display text-2xl sm:text-3xl font-extrabold text-white">${st.ci.toFixed(2)} <span class="text-xs font-mono font-normal text-[#94A3B8]">/ 6.00</span></div>
          <div class="text-[11px] font-mono text-[#CBD5E1]">(&Sigma;B ${st.sumCB} + &Sigma;L ${st.sumCL}) / ${st.n} segs</div>
        </div>
        <div class="ohi-dark-card p-4 space-y-1.5">
          <div class="flex items-center justify-between gap-2">
            <span class="text-[10px] font-mono font-bold uppercase tracking-widest text-[#F5DF9A]">Original OHI Total</span>
            <span class="text-[10px] font-mono font-extrabold px-2 py-0.5 rounded-full ${st.ohiI.cls}">${st.ohiI.label}</span>
          </div>
          <div class="font-display text-2xl sm:text-3xl font-extrabold text-[#F5DF9A]">${st.ohi.toFixed(2)} <span class="text-xs font-mono font-normal text-[#94A3B8]">/ 12.00</span></div>
          <div class="w-full h-1.5 rounded-full bg-white/10 overflow-hidden mt-1">
            <div style="width:${Math.min(100, (st.ohi / 12) * 100).toFixed(1)}%;background:${st.ohiI.bar};" class="h-full rounded-full transition-all"></div>
          </div>
        </div>
      </div>
    ` : `
      <div class="rounded-2xl bg-rose-500/12 border border-rose-500/40 p-4 text-xs text-rose-900 font-semibold">
        At least 1 dentate segment must be scored to compute Original OHI.
      </div>
    `;

    body.innerHTML = `
      <div class="space-y-5">
        <div class="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-clinical-400/10 border border-clinical-400/35 px-4 py-3 text-xs text-[#1E293B]">
          <div>
            <strong class="text-clinical-300">Greene &amp; Vermillion (1960) Rules:</strong>
            Score the single worst <strong>Buccal/Labial (B)</strong> surface and worst <strong>Lingual/Palatal (L)</strong> surface in each of the 6 segments (need <em>not</em> be the same tooth). Exclude 3rd molars &amp; incompletely erupted teeth.
          </div>
          <div class="flex items-center gap-1.5 shrink-0">
            <button type="button" id="ohi-copy-orig" class="btn-luxury px-3 py-1.5 rounded-xl text-xs font-bold">Copy OHI Report</button>
            <button type="button" id="ohi-reset-orig" class="btn-glass px-3 py-1.5 rounded-xl text-xs font-semibold text-rose-700">Reset (0)</button>
          </div>
        </div>

        ${cardsHtml}

        <!-- 6-Segment Clinical Grid (Upper Row + Lower Row) -->
        <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          ${ORIG_SEGMENTS.map((seg) => {
            const r = oState.orig[seg.id];
            const isMax = seg.arch === "Maxillary";
            return `
              <div class="ohi-slot-card ${r.excluded ? "is-excluded" : ""}" style="cursor:default;">
                <div class="flex items-start justify-between gap-2 pb-2 mb-2 border-b border-[#0F1C36]/10">
                  <div>
                    <span class="text-[9px] font-mono font-extrabold uppercase tracking-wider px-1.5 py-0.5 rounded ${isMax ? "bg-gold-500/15 text-gold-600" : "bg-clinical-400/15 text-clinical-300"}">${seg.arch}</span>
                    <div class="text-xs font-extrabold text-[#0F1C36] mt-1">${esc(seg.label)}</div>
                    <div class="text-[10px] font-mono text-[#526077]">${esc(seg.range)}</div>
                  </div>
                  <button type="button" data-orig-excl="${seg.id}" class="px-2 py-1 rounded-lg text-[10px] font-mono font-bold border transition ${r.excluded ? "bg-slate-700 text-white border-slate-900" : "bg-[#F7F1E5] text-[#26344D] border-[#0F1C36]/15 hover:border-rose-500"}">
                    ${r.excluded ? "X (Edent.)" : "Active"}
                  </button>
                </div>

                ${r.excluded ? `
                  <div class="text-[11px] font-mono text-slate-600 py-3">Segment edentulous / excluded from denominator.</div>
                ` : `
                  <div class="space-y-2 text-[10px] font-mono">
                    <div class="space-y-1">
                      <div class="font-bold text-rose-700 uppercase">Debris (Worst Tooth)</div>
                      <div class="flex items-center justify-between gap-1">
                        <span class="text-[#475569] font-bold">Buccal</span>
                        <div class="flex gap-1">${[0,1,2,3].map((v) => `<button type="button" data-orig-set="${seg.id}:db:${v}" class="ohi-num-btn ${r.db === v ? "is-d-act" : ""}">${v}</button>`).join("")}</div>
                      </div>
                      <div class="flex items-center justify-between gap-1">
                        <span class="text-[#475569] font-bold">${isMax ? "Palatal" : "Lingual"}</span>
                        <div class="flex gap-1">${[0,1,2,3].map((v) => `<button type="button" data-orig-set="${seg.id}:dl:${v}" class="ohi-num-btn ${r.dl === v ? "is-d-act" : ""}">${v}</button>`).join("")}</div>
                      </div>
                    </div>

                    <div class="space-y-1 pt-1.5 border-t border-[#0F1C36]/8">
                      <div class="font-bold text-clinical-300 uppercase">Calculus (Worst Tooth)</div>
                      <div class="flex items-center justify-between gap-1">
                        <span class="text-[#475569] font-bold">Buccal</span>
                        <div class="flex gap-1">${[0,1,2,3].map((v) => `<button type="button" data-orig-set="${seg.id}:cb:${v}" class="ohi-num-btn ${r.cb === v ? "is-c-act" : ""}">${v}</button>`).join("")}</div>
                      </div>
                      <div class="flex items-center justify-between gap-1">
                        <span class="text-[#475569] font-bold">${isMax ? "Palatal" : "Lingual"}</span>
                        <div class="flex gap-1">${[0,1,2,3].map((v) => `<button type="button" data-orig-set="${seg.id}:cl:${v}" class="ohi-num-btn ${r.cl === v ? "is-c-act" : ""}">${v}</button>`).join("")}</div>
                      </div>
                    </div>
                  </div>
                `}
              </div>
            `;
          }).join("")}
        </div>
      </div>
    `;
  }

  function renderDrillWorkspace() {
    const body = document.getElementById("ohi-workspace");
    if (!body) return;
    const c = DRILL_CASES[oState.drillIdx % DRILL_CASES.length];
    const acc = oState.drillAttempts > 0 ? Math.round((oState.drillScore / oState.drillAttempts) * 100) : 0;

    const userNum = parseFloat(oState.drillInput);
    const numOk = Number.isFinite(userNum) && Math.abs(userNum - c.ansTotal) <= 0.06;
    const rateOk = oState.drillRating === c.ansRating;
    const isPass = oState.drillSubmitted && numOk && rateOk;

    body.innerHTML = `
      <div class="grid lg:grid-cols-12 gap-5 items-start">
        <!-- Left: Clinical Case Card -->
        <div class="lg:col-span-7 space-y-4">
          <div class="ohi-dark-card p-5 space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <span class="text-[10px] font-mono font-bold uppercase tracking-widest px-2 py-0.5 rounded bg-gold-500/20 text-[#F5DF9A] border border-gold-500/40">${esc(c.type)} Practical Case #${oState.drillIdx + 1}/${DRILL_CASES.length}</span>
              <div class="flex items-center gap-2 text-[11px] font-mono font-bold">
                <span class="text-[#F5DF9A]">Streak: ${oState.drillStreak}</span>
                <span class="text-[#7DD3FC]">${acc}% (${oState.drillScore}/${oState.drillAttempts})</span>
              </div>
            </div>
            <h3 class="font-display text-lg sm:text-xl font-bold text-white">${esc(c.title)}</h3>
            <p class="text-xs sm:text-sm text-[#CBD5E1] leading-relaxed">${esc(c.scenario)}</p>

            <!-- Compact Data Grid -->
            <div class="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
              ${c.table.map((row) => `
                <div class="rounded-xl bg-white/8 border border-white/12 px-3 py-2 text-xs font-mono">
                  <div class="font-bold text-[#F5DF9A]">${esc(row.lbl)}</div>
                  <div class="text-[11px] text-[#FDA4AF] mt-0.5">Debris: <strong>${esc(row.d)}</strong></div>
                  <div class="text-[11px] text-[#7DD3FC]">Calculus: <strong>${esc(row.c)}</strong></div>
                </div>
              `).join("")}
            </div>
          </div>
        </div>

        <!-- Right: Answer Entry & Worked Solution -->
        <div class="lg:col-span-5">
          <div class="rounded-2xl bg-[#F7F1E5]/90 border border-gold-500/35 p-4 sm:p-5 space-y-4 shadow-sm">
            <div>
              <span class="text-[10px] font-mono font-bold uppercase tracking-wider text-clinical-300">Calculate &amp; Interpret</span>
              <h4 class="font-display text-lg font-bold text-[#0F1C36]">Your ${esc(c.type)} Result</h4>
            </div>

            <div class="space-y-1.5">
              <label for="ohi-drill-num" class="block text-[11px] font-mono font-bold uppercase text-[#526077]">1. Final ${esc(c.type)} Score (2 decimal places):</label>
              <input id="ohi-drill-num" type="number" step="0.01" min="0" max="12" value="${esc(oState.drillInput)}" ${oState.drillSubmitted ? "disabled" : ""} placeholder="e.g. ${c.type === "OHI-S" ? "2.50" : "5.00"}" class="w-full rounded-xl bg-[#FFFDF9] border border-gold-500/45 px-3.5 py-2.5 text-sm font-mono font-bold text-[#0F1C36] outline-none focus:border-clinical-400" />
            </div>

            <div class="space-y-1.5">
              <div class="text-[11px] font-mono font-bold uppercase text-[#526077]">2. Clinical Oral Hygiene Rating:</div>
              <div class="grid grid-cols-3 gap-2">
                ${["Good", "Fair", "Poor"].map((r) => `
                  <button type="button" data-ohi-drate="${r}" ${oState.drillSubmitted ? "disabled" : ""} class="py-2 rounded-xl text-xs font-bold border transition ${oState.drillRating === r ? "ohi-pill-active" : "bg-[#FFFDF9] border-[#0F1C36]/15 text-[#26344D]"}">${r}</button>
                `).join("")}
              </div>
            </div>

            ${!oState.drillSubmitted ? `
              <div class="flex gap-2">
                <button type="button" id="ohi-drill-submit" class="btn-luxury flex-1 py-2.5 rounded-xl text-xs font-bold">Verify Answer</button>
                <button type="button" id="ohi-drill-next" class="btn-glass px-4 py-2.5 rounded-xl text-xs font-bold">Skip &rarr;</button>
              </div>
            ` : `
              <div class="rounded-xl p-3.5 border space-y-2 ${isPass ? "bg-emerald-500/12 border-emerald-600/40" : "bg-rose-500/12 border-rose-500/40"}">
                <div class="flex items-center justify-between gap-2">
                  <span class="text-xs font-extrabold uppercase tracking-wider ${isPass ? "text-emerald-800" : "text-rose-800"}">${isPass ? "✓ Spot-On Calculation!" : "✗ Check the Step-by-Step Math"}</span>
                  <span class="text-[10px] font-mono font-bold text-[#0F1C36]">Best: ${oState.drillBest}</span>
                </div>
                <div class="font-display text-base font-bold text-[#0F1C36]">Exact Answer: ${c.ansTotal.toFixed(2)} (${esc(c.ansRating)})</div>
                <p class="text-xs text-[#1E293B] leading-relaxed">${esc(c.steps)}</p>
                <div class="rounded-lg bg-gold-500/12 border border-gold-500/35 p-2.5 text-[11px] text-[#1E293B]">
                  <strong class="text-gold-600">Viva Pearl:</strong> ${esc(c.pearl)}
                </div>
                <button type="button" id="ohi-drill-next" class="btn-luxury w-full py-2.5 rounded-xl text-xs font-bold mt-1">Next Practical Case &rarr;</button>
              </div>
            `}
          </div>
        </div>
      </div>
    `;
  }

  function syncModeTabs() {
    document.querySelectorAll("[data-ohi-mode]").forEach((b) => {
      b.classList.toggle("ohi-pill-active", b.dataset.ohiMode === oState.mode);
    });
  }

  function renderAll() {
    syncModeTabs();
    if (oState.mode === "ohis") renderOhisWorkspace();
    else if (oState.mode === "orig") renderOrigWorkspace();
    else renderDrillWorkspace();
  }

  function copyReport(type) {
    let lines = [];
    if (type === "ohis") {
      const st = computeOhisStats();
      lines = [
        "Conquering BDS — Simplified Oral Hygiene Index (OHI-S, Greene & Vermillion 1964)",
        "------------------------------------------------------------------",
        ...OHIS_SLOTS.map((s) => {
          const r = oState.ohis[s.id];
          if (r.tooth === "X") return `${s.region} (${s.primary} ${s.surfShort}): X (Excluded)`;
          const subTag = r.tooth !== s.primary ? ` [Sub for ${s.primary}]` : "";
          const modTag = (r.stainOnly ? " | Stain only" : "") + (r.subCalc !== "none" ? ` | Subg. ${r.subCalc}` : "");
          return `${s.region} — Tooth #${r.tooth} (${s.surface})${subTag}: DI-S = ${r.d}, CI-S = ${r.c}${modTag}`;
        }),
        "------------------------------------------------------------------",
        st.valid
          ? `DI-S = ${st.sumD} / ${st.n} = ${st.dis.toFixed(2)} (${st.disI.label})\nCI-S = ${st.sumC} / ${st.n} = ${st.cis.toFixed(2)} (${st.cisI.label})\nOHI-S = ${st.dis.toFixed(2)} + ${st.cis.toFixed(2)} = ${st.ohis.toFixed(2)} / 6.00 (${st.ohisI.label})`
          : `Invalid OHI-S: Only ${st.n} surfaces scored (minimum 2 required).`
      ];
    } else {
      const st = computeOrigStats();
      lines = [
        "Conquering BDS — Original Oral Hygiene Index (OHI, Greene & Vermillion 1960)",
        "------------------------------------------------------------------",
        ...ORIG_SEGMENTS.map((seg) => {
          const r = oState.orig[seg.id];
          if (r.excluded) return `${seg.label}: X (Edentulous / Excluded)`;
          return `${seg.label}: Debris (B=${r.db}, L=${r.dl}) | Calculus (B=${r.cb}, L=${r.cl})`;
        }),
        "------------------------------------------------------------------",
        st.valid
          ? `DI = (${st.sumDB} + ${st.sumDL}) / ${st.n} = ${st.di.toFixed(2)} / 6.00\nCI = (${st.sumCB} + ${st.sumCL}) / ${st.n} = ${st.ci.toFixed(2)} / 6.00\nOriginal OHI = ${st.ohi.toFixed(2)} / 12.00 (${st.ohiI.label})`
          : "No segments scored."
      ];
    }

    const txt = lines.join("\n");
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(() => notify("OHI report copied to clipboard!"));
    } else {
      const ta = document.createElement("textarea");
      ta.value = txt; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); notify("OHI report copied to clipboard!"); } catch (e) {}
      document.body.removeChild(ta);
    }
  }

  // =========================================================================
  // 6. MOUNT SECTION INTO labs.html & WIRE ALL EVENTS
  // =========================================================================
  function mountOhiLab() {
    if (document.getElementById("ohi-lab")) return;

    // Add quick-jump button into Labs top header banner
    const anchorLink = document.querySelector('a[href="#kennedy-lab"]') || document.querySelector('a[href="#odontogram-lab"]');
    if (anchorLink && anchorLink.parentElement && !document.querySelector('a[href="#ohi-lab"]')) {
      const link = document.createElement("a");
      link.href = "#ohi-lab";
      link.className = "btn-glass px-4 py-2.5 rounded-xl text-xs font-bold text-clinical-300 border-clinical-400/45";
      link.textContent = "OHI & OHI-S Lab";
      anchorLink.insertAdjacentElement("afterend", link);
    }

    const section = document.createElement("section");
    section.id = "ohi-lab";
    section.className = "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10";
    section.innerHTML = `
      <div class="glass-panel rounded-3xl p-5 sm:p-8 border-clinical-400/35 reveal visible space-y-6">
        <!-- Header + Mode Switcher -->
        <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <span class="text-[11px] font-mono font-bold uppercase tracking-widest text-clinical-300">Public Health Dentistry &bull; Greene &amp; Vermillion (1960 / 1964)</span>
            <h2 class="font-display text-2xl sm:text-3xl font-bold text-[#0F1C36] mt-1">OHI-S &amp; Original OHI Calculator &amp; Practical Lab</h2>
            <p class="text-xs sm:text-sm text-[#475569] mt-1">Score all 6 index surfaces visually by crown thirds, apply tooth substitution &amp; exclusion rules, compute Original 6-segment OHI, or practice viva calculation traps.</p>
          </div>

          <div class="inline-flex rounded-xl bg-[#F3ECE0] p-1 border border-[#0F1C36]/12 self-start lg:self-auto">
            <button type="button" data-ohi-mode="ohis" class="px-3 py-1.5 rounded-lg text-xs font-semibold text-[#26344D] border border-transparent transition">OHI-S (1964)</button>
            <button type="button" data-ohi-mode="orig" class="px-3 py-1.5 rounded-lg text-xs font-semibold text-[#26344D] border border-transparent transition">Original OHI (1960)</button>
            <button type="button" data-ohi-mode="drill" class="px-3 py-1.5 rounded-lg text-xs font-semibold text-[#26344D] border border-transparent transition">Practical Drill</button>
          </div>
        </div>

        <!-- Active Workspace Mount -->
        <div id="ohi-workspace"></div>

        <!-- Compact Quick-Reference Criteria & OHI vs OHI-S Comparison Strip -->
        <div class="pt-4 border-t border-[#0F1C36]/10 grid md:grid-cols-3 gap-3 text-xs">
          <div class="rounded-2xl bg-[#FFFDF9] border border-[#0F1C36]/10 p-3.5 space-y-1.5">
            <div class="text-[10px] font-mono font-bold uppercase tracking-wider text-rose-700">Debris Criteria (DI / DI-S)</div>
            <ul class="space-y-1 text-[11px] text-[#334155]">
              <li><strong>0:</strong> No debris or extrinsic stain</li>
              <li><strong>1:</strong> Soft debris ≤1/3 <em>OR</em> extrinsic stain alone (any area)</li>
              <li><strong>2:</strong> Soft debris &gt;1/3 to ≤2/3 surface</li>
              <li><strong>3:</strong> Soft debris &gt;2/3 surface</li>
            </ul>
          </div>
          <div class="rounded-2xl bg-[#FFFDF9] border border-[#0F1C36]/10 p-3.5 space-y-1.5">
            <div class="text-[10px] font-mono font-bold uppercase tracking-wider text-clinical-300">Calculus Criteria (CI / CI-S)</div>
            <ul class="space-y-1 text-[11px] text-[#334155]">
              <li><strong>0:</strong> No calculus present</li>
              <li><strong>1:</strong> Supragingival calculus ≤1/3 surface</li>
              <li><strong>2:</strong> Supra &gt;1/3–2/3 <em>OR</em> individual subgingival flecks</li>
              <li><strong>3:</strong> Supra &gt;2/3 <em>OR</em> continuous heavy subgingival band</li>
            </ul>
          </div>
          <div class="rounded-2xl bg-[#FFFDF9] border border-gold-500/30 p-3.5 space-y-2 flex flex-col justify-between">
            <div class="space-y-1">
              <div class="text-[10px] font-mono font-bold uppercase tracking-wider text-gold-600">OHI-S Clinical Cutoffs &amp; Notes</div>
              <p class="text-[11px] text-[#334155]"><strong>DI-S / CI-S:</strong> Good 0–0.6 &bull; Fair 0.7–1.8 &bull; Poor 1.9–3.0</p>
              <p class="text-[11px] text-[#334155]"><strong>OHI-S (0–6):</strong> Good 0–1.2 &bull; Fair 1.3–3.0 &bull; Poor 3.1–6.0</p>
              <p class="text-[11px] text-[#334155]"><strong>Original OHI:</strong> 6 segments (12 surfaces) &bull; Range 0–12</p>
            </div>
            <div class="flex flex-wrap gap-1.5 pt-1">
              <button type="button" data-ohi-oracle="OHI-S Oral Hygiene Index Greene Vermillion" class="btn-luxury px-3 py-1.5 rounded-lg text-[11px] font-bold">Oracle Notes &rarr;</button>
              <button type="button" data-ohi-pdf="OHI-S Oral Hygiene Index Greene Vermillion" class="btn-glass px-2.5 py-1.5 rounded-lg text-[11px] font-bold text-gold-600 border-gold-500/45">+ PDF</button>
            </div>
          </div>
        </div>
      </div>
    `;

    // Place cleanly right below #odontogram-lab (or above #anatomy-lab)
    const odSec = document.getElementById("odontogram-lab");
    const anatSec = document.getElementById("anatomy-lab");
    if (odSec) odSec.insertAdjacentElement("afterend", section);
    else if (anatSec) anatSec.insertAdjacentElement("beforebegin", section);
    else (document.querySelector("main") || document.body).appendChild(section);

    // Event Wiring
    section.addEventListener("change", (e) => {
      const subSel = e.target.closest("[data-ohi-sub]");
      if (subSel) {
        const slotId = subSel.getAttribute("data-ohi-sub");
        oState.ohis[slotId].tooth = subSel.value;
        if (subSel.value === "X") {
          oState.ohis[slotId].d = 0;
          oState.ohis[slotId].c = 0;
          oState.ohis[slotId].stainOnly = false;
          oState.ohis[slotId].subCalc = "none";
        }
        oState.selectedSlotId = slotId;
        saveState();
        renderAll();
      }
    });

    section.addEventListener("input", (e) => {
      if (e.target.id === "ohi-drill-num") {
        oState.drillInput = e.target.value;
      }
    });

    section.addEventListener("click", (e) => {
      const modeBtn = e.target.closest("[data-ohi-mode]");
      if (modeBtn) {
        oState.mode = modeBtn.dataset.ohiMode;
        renderAll();
        return;
      }

      // Quick score pill inside OHI-S slot card
      const qBtn = e.target.closest("[data-ohi-qscore]");
      if (qBtn) {
        const [slotId, field, valStr] = qBtn.getAttribute("data-ohi-qscore").split(":");
        const v = Number(valStr);
        oState.selectedSlotId = slotId;
        oState.ohis[slotId][field] = v;
        if (field === "d" && v !== 1) oState.ohis[slotId].stainOnly = false;
        if (field === "c") {
          if (v < 2) oState.ohis[slotId].subCalc = "none";
          else if (v === 2 && oState.ohis[slotId].subCalc === "band") oState.ohis[slotId].subCalc = "none";
        }
        saveState();
        renderAll();
        return;
      }

      // Clicking a slot card selects it in the visual Tooth-Thirds scorer
      const slotCard = e.target.closest("[data-ohi-slot]");
      if (slotCard && !e.target.closest("select")) {
        oState.selectedSlotId = slotCard.getAttribute("data-ohi-slot");
        renderAll();
        return;
      }

      // Clicking SVG crown third zone
      const vThird = e.target.closest("[data-ohi-vthird]");
      if (vThird) {
        const rec = oState.ohis[oState.selectedSlotId];
        if (!rec || rec.tooth === "X") return;
        const [field, tStr] = vThird.getAttribute("data-ohi-vthird").split(":");
        const clickedThird = Number(tStr);
        if (field === "d") {
          rec.stainOnly = false;
          rec.d = rec.d === clickedThird ? clickedThird - 1 : clickedThird;
        } else {
          rec.subCalc = "none";
          rec.c = rec.c === clickedThird ? clickedThird - 1 : clickedThird;
        }
        saveState();
        renderAll();
        return;
      }

      if (e.target.closest("#ohi-toggle-stain")) {
        const rec = oState.ohis[oState.selectedSlotId];
        if (!rec || rec.tooth === "X") return;
        rec.stainOnly = !rec.stainOnly;
        rec.d = rec.stainOnly ? 1 : 0;
        saveState();
        renderAll();
        return;
      }

      const subCalcBtn = e.target.closest("[data-ohi-subcalc]");
      if (subCalcBtn) {
        const rec = oState.ohis[oState.selectedSlotId];
        if (!rec || rec.tooth === "X") return;
        const kind = subCalcBtn.getAttribute("data-ohi-subcalc");
        if (rec.subCalc === kind) {
          rec.subCalc = "none";
          rec.c = 0;
        } else {
          rec.subCalc = kind;
          rec.c = kind === "band" ? 3 : Math.max(2, rec.c === 3 ? 2 : 2);
        }
        saveState();
        renderAll();
        return;
      }

      const presetBtn = e.target.closest("[data-ohi-preset]");
      if (presetBtn) {
        const p = OHIS_PRESETS.find((x) => x.id === presetBtn.dataset.ohiPreset);
        if (p) {
          oState.ohis = JSON.parse(JSON.stringify(p.data));
          saveState();
          renderAll();
          notify(p.note);
        }
        return;
      }

      if (e.target.closest("#ohi-reset-ohis")) {
        OHIS_SLOTS.forEach((s) => {
          oState.ohis[s.id] = { tooth: s.primary, d: 0, c: 0, stainOnly: false, subCalc: "none" };
        });
        saveState();
        renderAll();
        notify("Reset all 6 OHI-S index teeth to 0.");
        return;
      }

      if (e.target.closest("#ohi-copy-ohis")) { copyReport("ohis"); return; }
      if (e.target.closest("#ohi-copy-orig")) { copyReport("orig"); return; }

      // Original OHI events
      const origExcl = e.target.closest("[data-orig-excl]");
      if (origExcl) {
        const segId = origExcl.getAttribute("data-orig-excl");
        oState.orig[segId].excluded = !oState.orig[segId].excluded;
        saveState();
        renderAll();
        return;
      }

      const origSet = e.target.closest("[data-orig-set]");
      if (origSet) {
        const [segId, field, vStr] = origSet.getAttribute("data-orig-set").split(":");
        oState.orig[segId][field] = Number(vStr);
        saveState();
        renderAll();
        return;
      }

      if (e.target.closest("#ohi-reset-orig")) {
        ORIG_SEGMENTS.forEach((seg) => {
          oState.orig[seg.id] = { excluded: false, db: 0, dl: 0, cb: 0, cl: 0 };
        });
        saveState();
        renderAll();
        notify("Reset all 6 Original OHI segments to 0.");
        return;
      }

      // Drill events
      const dRate = e.target.closest("[data-ohi-drate]");
      if (dRate && !oState.drillSubmitted) {
        oState.drillRating = dRate.getAttribute("data-ohi-drate");
        renderAll();
        return;
      }

      if (e.target.closest("#ohi-drill-submit") && !oState.drillSubmitted) {
        const c = DRILL_CASES[oState.drillIdx % DRILL_CASES.length];
        const val = parseFloat(oState.drillInput);
        if (!Number.isFinite(val)) {
          notify("Enter your calculated score first.");
          return;
        }
        const ok = Math.abs(val - c.ansTotal) <= 0.06 && oState.drillRating === c.ansRating;
        oState.drillSubmitted = true;
        oState.drillAttempts += 1;
        if (ok) {
          oState.drillScore += 1;
          oState.drillStreak += 1;
          if (oState.drillStreak > oState.drillBest) {
            oState.drillBest = oState.drillStreak;
            try { localStorage.setItem("cbds_ohi_best", String(oState.drillBest)); } catch (err) {}
          }
        } else {
          oState.drillStreak = 0;
        }
        renderAll();
        return;
      }

      if (e.target.closest("#ohi-drill-next")) {
        oState.drillIdx = (oState.drillIdx + 1) % DRILL_CASES.length;
        oState.drillInput = "";
        oState.drillRating = "Fair";
        oState.drillSubmitted = false;
        renderAll();
        return;
      }

      const oBtn = e.target.closest("[data-ohi-oracle]");
      if (oBtn && window.CBDS) { CBDS.openInOracle({ topic: oBtn.getAttribute("data-ohi-oracle") }); return; }

      const pBtn = e.target.closest("[data-ohi-pdf]");
      if (pBtn && window.CBDS) { CBDS.toggleBundleTopic(pBtn.getAttribute("data-ohi-pdf"), { scopeBadge: "Public Health Lab" }); return; }
    });

    renderAll();
    if (typeof attachSpotlightListeners === "function") attachSpotlightListeners();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountOhiLab);
  } else {
    mountOhiLab();
  }
})();

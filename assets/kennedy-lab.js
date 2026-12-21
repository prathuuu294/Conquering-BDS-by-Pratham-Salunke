(function () {
  // =========================================================================
  // CONQUERING BDS — Kennedy's Classification & Applegate's 8 Rules Study Engine
  // Grounded in McCracken's Removable Partial Prosthodontics & Stewart's RPD
  // =========================================================================

  if (!document.getElementById("cbds-ken-styles")) {
    const st = document.createElement("style");
    st.id = "cbds-ken-styles";
    st.textContent = `
      #kennedy-lab .ken-stage {
        position: relative;
        border-radius: 22px;
        overflow: hidden;
        background:
          radial-gradient(ellipse 70% 55% at 50% 42%, rgba(56, 189, 248, 0.10), transparent 65%),
          radial-gradient(ellipse 65% 55% at 50% 80%, rgba(200, 150, 46, 0.12), transparent 70%),
          linear-gradient(180deg, #070E1D 0%, #0D182F 55%, #091224 100%);
        border: 1.5px solid rgba(200, 150, 46, 0.45);
        box-shadow: 0 22px 50px -24px rgba(11, 19, 36, 0.65), inset 0 1px 0 rgba(255, 255, 255, 0.08);
      }
      #kennedy-lab .ken-tooth-g {
        cursor: pointer;
        transition: filter 0.16s ease;
      }
      #kennedy-lab .ken-tooth-g:hover {
        filter: drop-shadow(0 0 8px rgba(245, 223, 154, 0.72));
      }
      .ken-pill-active {
        background: linear-gradient(135deg, #DFBA57 0%, #C8962E 100%) !important;
        color: #0B1324 !important;
        border-color: #C8962E !important;
        font-weight: 800 !important;
        box-shadow: 0 6px 16px -6px rgba(184, 138, 42, 0.55);
      }
      .ken-pill-blue {
        background: linear-gradient(135deg, #38BDF8 0%, #0284C7 100%) !important;
        color: #FFFFFF !important;
        border-color: #0284C7 !important;
        font-weight: 800 !important;
        box-shadow: 0 6px 16px -6px rgba(2, 132, 199, 0.55);
      }
      .ken-pill-red {
        background: linear-gradient(135deg, #FB7185 0%, #E11D48 100%) !important;
        color: #FFFFFF !important;
        border-color: #E11D48 !important;
        font-weight: 800 !important;
      }
      .ken-rule-card {
        border-radius: 14px;
        padding: 10px 12px;
        border: 1.5px solid rgba(15, 28, 54, 0.10);
        background: #FFFDF9;
        transition: all 0.18s ease;
        cursor: pointer;
      }
      .ken-rule-card:hover {
        border-color: rgba(200, 150, 46, 0.55);
      }
      .ken-rule-card.is-fired {
        background: linear-gradient(135deg, #FEF9E7 0%, #FBF0CE 100%);
        border-color: #C8962E;
        box-shadow: 0 8px 18px -12px rgba(200, 150, 46, 0.55);
      }
      .ken-rule-card.is-focused {
        background: linear-gradient(135deg, #F0F9FF 0%, #E0F2FE 100%);
        border-color: #0284C7;
        box-shadow: 0 8px 20px -12px rgba(2, 132, 199, 0.55);
      }
      .ken-switch-pill {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 5px 10px;
        border-radius: 10px;
        font-size: 11px;
        font-weight: 700;
        border: 1.5px solid rgba(15, 28, 54, 0.14);
        background: #FFFDF9;
        color: #26344D;
        cursor: pointer;
        transition: all 0.16s ease;
      }
      .ken-switch-pill.is-on {
        border-color: #0284C7;
        background: rgba(2, 132, 199, 0.10);
        color: #0369A1;
      }
      .ken-switch-pill.is-warn {
        border-color: #C8962E;
        background: rgba(200, 150, 46, 0.14);
        color: #7C5308;
      }
    `;
    document.head.appendChild(st);
  }

  // =========================================================================
  // 1. ARCH METADATA & APPLEGATE'S 8 RULES TEXTBOOK KNOWLEDGE BASE
  // =========================================================================
  // Indices 0..7 = Patient's Right (8..1), Indices 8..15 = Patient's Left (1..8)
  const ARCH_META = {
    upper: {
      label: "Maxillary Arch (Upper)",
      fdi: ["18","17","16","15","14","13","12","11","21","22","23","24","25","26","27","28"],
      qRight: "Q1 • UPPER RIGHT",
      qLeft: "Q2 • UPPER LEFT"
    },
    lower: {
      label: "Mandibular Arch (Lower)",
      fdi: ["48","47","46","45","44","43","42","41","31","32","33","34","35","36","37","38"],
      qRight: "Q4 • LOWER RIGHT",
      qLeft: "Q3 • LOWER LEFT"
    }
  };

  const POS_NAMES = [
    "3rd Molar","2nd Molar","1st Molar","2nd Premolar","1st Premolar","Canine","Lateral Incisor","Central Incisor",
    "Central Incisor","Lateral Incisor","Canine","1st Premolar","2nd Premolar","1st Molar","2nd Molar","3rd Molar"
  ];

  const APPLEGATE_RULES = [
    {
      num: 1,
      title: "Rule 1 — Classify AFTER Extractions",
      statement: "Classification should follow rather than precede any extractions of teeth that might alter the original classification.",
      rationale: "A hopeless posterior abutment (e.g., Grade III mobile 2nd molar) changes a tooth-bounded Class III space into a free-end Class I or Class II distal extension once extracted.",
      vivaQ: "Why must hopeless teeth be extracted before assigning the final Kennedy classification?",
      vivaA: "Removing an unsalvageable terminal abutment changes support biomechanics from tooth-supported (Class III) to tooth-mucosa-supported (Class I/II), completely altering the RPD design.",
      demo: { arch: "lower", missing: [0, 2, 15], extract: [1], opts: {} }
    },
    {
      num: 2,
      title: "Rule 2 — Missing 3rd Molar (Not Replaced)",
      statement: "If a third molar is missing and is not to be replaced, it is not considered in the classification.",
      rationale: "Third molars are rarely replaced prosthetically in RPDs; ignoring unreplaced missing 3rd molars prevents every normal arch with missing wisdom teeth from being mislabeled as Class I/II.",
      vivaQ: "A patient is missing only teeth 18, 28, and 16. What is the Kennedy classification?",
      vivaA: "Kennedy's Class III (no modification). Missing 18 and 28 are ignored under Applegate's Rule 2, leaving 16 as a single tooth-bounded edentulous space.",
      demo: { arch: "upper", missing: [0, 2, 15], extract: [], opts: {} }
    },
    {
      num: 3,
      title: "Rule 3 — Present 3rd Molar as Abutment",
      statement: "If a third molar is present and is to be used as an abutment, it is considered in the classification.",
      rationale: "A sound, well-positioned 3rd molar acting as a distal abutment converts a distal extension (Class I/II) into a much more favorable tooth-supported Class III arch.",
      vivaQ: "Teeth 47 and 46 are missing, but an upright 48 is present and usable as an abutment. Class II or Class III?",
      vivaA: "Kennedy's Class III—because tooth 48 is present and used as an abutment (Rule 3), bounding the posterior edentulous space.",
      demo: { arch: "lower", missing: [1, 2, 15], extract: [], opts: { abut3R: true } }
    },
    {
      num: 4,
      title: "Rule 4 — Missing 2nd Molar (Not Replaced)",
      statement: "If a second molar is missing and is not to be replaced, it is not considered in the classification (e.g., if the opposing second molar is also missing and not to be replaced).",
      rationale: "Under the shortened dental arch concept or when an opposing 2nd molar is absent, replacing a lone missing 2nd molar is unnecessary—preventing an artificial free-end saddle.",
      vivaQ: "When is a missing second molar excluded from the Kennedy classification?",
      vivaA: "When it is not going to be replaced in the RPD (typically when the opposing second molar is also absent and unreplaced), per Applegate's Rule 4.",
      demo: { arch: "lower", missing: [0, 1, 13, 15], extract: [], opts: { replace2R: false } }
    },
    {
      num: 5,
      title: "Rule 5 — Most Posterior Area Governs",
      statement: "The most posterior edentulous area (or areas) always determines the classification.",
      rationale: "Posterior distal extensions dictate the rotational fulcrum line, indirect retention needs, and support requirements—making the posterior-most span biomechanically dominant.",
      vivaQ: "An arch has a unilateral distal extension on the left and a bounded space on the right. Which area determines the class?",
      vivaA: "The unilateral distal extension (most posterior free-end area) governs → Kennedy's Class II, Modification 1.",
      demo: { arch: "lower", missing: [0, 2, 13, 14, 15], extract: [], opts: {} }
    },
    {
      num: 6,
      title: "Rule 6 — Additional Spaces Are Modifications",
      statement: "Edentulous areas other than those determining the classification are referred to as modifications and are designated by their number.",
      rationale: "Using Arabic numerals (Modification 1, 2, 3...) clearly communicates how many extra edentulous spans require prosthetic teeth and connector/retainer planning.",
      vivaQ: "How are modification spaces written in standard prosthodontic notation?",
      vivaA: "Roman numeral for the primary Kennedy Class followed by Arabic numeral for modification count—e.g., 'Kennedy's Class II, Modification 2'.",
      demo: { arch: "upper", missing: [0, 1, 2, 5, 11, 15], extract: [], opts: {} }
    },
    {
      num: 7,
      title: "Rule 7 — Number Counts, NOT Extent",
      statement: "The extent of the modification is not considered, only the number of additional edentulous areas.",
      rationale: "Whether a single continuous modification span is missing 1 premolar or all 4 anterior incisors, it is counted as exactly ONE modification space (Modification 1).",
      vivaQ: "If a Class I arch is also missing all 4 anterior incisors (12, 11, 21, 22) in one continuous span, is it Mod 1 or Mod 4?",
      vivaA: "Kennedy's Class I, Modification 1! Per Rule 7, only the NUMBER of separate modification spaces counts, never the number of teeth within a continuous span.",
      demo: { arch: "upper", missing: [0, 1, 2, 6, 7, 8, 9, 13, 14, 15], extract: [], opts: {} }
    },
    {
      num: 8,
      title: "Rule 8 — No Modifications in Class IV",
      statement: "There can be no modification areas in Class IV arches. Any additional edentulous space lying posterior to the anterior bilateral span would instead determine the classification.",
      rationale: "Because Class IV is anterior to all remaining teeth, any other edentulous space MUST lie posterior to it—triggering Rule 5 and overriding Class IV into Class I, II, or III.",
      vivaQ: "Why can Kennedy's Class IV NEVER have a Modification 1?",
      vivaA: "Because any additional edentulous space must lie posterior to the anterior midline span; by Rule 5, that posterior space becomes the governing class (turning the anterior span into a modification).",
      demo: { arch: "upper", missing: [0, 6, 7, 8, 9, 15], extract: [], opts: {} }
    }
  ];

  const CLASS_BIOMECHANICS = {
    "Class I": {
      title: "Kennedy's Class I — Bilateral Distal Extension",
      support: "Tooth- & Mucosa-Supported (Dual Support)",
      fulcrum: "Primary fulcrum line connects the two most posterior distal-extension abutment rests; requires anterior indirect retainers perpendicular to the fulcrum line.",
      retainers: "Stress-releasing clasp assemblies: RPI (Rest–Proximal plate–I-bar) or RPA / wrought-wire clasp on terminal abutments; mesial occlusal rests preferred to reduce distal torque.",
      connectorMax: "Full Palatal Plate or Anteroposterior Palatal Strap (maximizes palatal tissue support).",
      connectorMand: "Lingual Bar (if ≥8 mm floor-of-mouth depth) or Lingual Plate (if <8 mm or periodontally compromised anteriors).",
      impression: "Altered Cast Technique / Functional (physiological) impression to harmonize viscoelastic ridge mucosa with firm periodontal ligament."
    },
    "Class II": {
      title: "Kennedy's Class II — Unilateral Distal Extension",
      support: "Tooth- & Mucosa-Supported (Asymmetric)",
      fulcrum: "Diagonal fulcrum line connects the distal-extension abutment rest to the most posterior abutment rest on the opposite dentate side; place indirect retainer anterior to this line.",
      retainers: "RPI / wrought-wire stress-releasing clasp on the free-end abutment; circumferential (Akers) or embrasure clasp on the opposite tooth-supported side.",
      connectorMax: "Palatal Strap or Anteroposterior Palatal Strap for cross-arch stabilization.",
      connectorMand: "Lingual Bar or Lingual Plate with cross-arch bracing.",
      impression: "Functional / Altered Cast impression over the unilateral free-end saddle."
    },
    "Class III": {
      title: "Kennedy's Class III — Tooth-Bounded Edentulous Space",
      support: "Entirely Tooth-Supported (Most Favorable Biomechanics)",
      fulcrum: "No tissue-ward rotational fulcrum line under occlusal load (unless long span/weak abutments mimic Class I/II); indirect retention is generally NOT required.",
      retainers: "Cast Circumferential (Akers) clasps with rests adjacent to the edentulous space; Ring clasp on lone tilted molar abutment.",
      connectorMax: "Single Palatal Strap (narrow) or Horseshoe/U-shaped connector if large palatal torus exists.",
      connectorMand: "Lingual Bar (most common) or Lingual Plate if space is limited.",
      impression: "Anatomic (mucostatic) single-stage impression (alginate or elastomeric) is usually sufficient."
    },
    "Class IV": {
      title: "Kennedy's Class IV — Single Bilateral Anterior Crossing Midline",
      support: "Tooth-Supported (Short Span) or Tooth-Mucosa (Long Anterior Span)",
      fulcrum: "Fulcrum line runs across the two anterior abutments bordering the midline space; posterior clasps act as indirect retainers against anterior tipping!",
      retainers: "Posterior bilateral embrasure clasps (or Akers on molars) for maximum anterior-posterior leverage + esthetic gingival/I-bar clasps anteriorly.",
      connectorMax: "Anteroposterior Palatal Strap or Horseshoe (U-shaped) Palatal Connector.",
      connectorMand: "Lingual Plate or Lingual Bar with strong posterior bilateral retention.",
      impression: "Anatomic impression for short anterior spans; functional/mucocompressive border molding for extensive anterior ridge resorption."
    }
  };

  // Curated High-Yield Exam Presets & Viva Traps
  const PRESET_CASES = [
    { id: "c1", label: "Classic Class I", arch: "lower", missing: [0,1,2,13,14,15], extract: [], opts: {}, note: "Bilateral distal extension (3rd molars ignored by Rule 2)." },
    { id: "c2m1", label: "Class II Mod 1", arch: "lower", missing: [0,2,13,14,15], extract: [], opts: {}, note: "Unilateral free-end governs (Rule 5) + 1 bounded space (Rule 6)." },
    { id: "c4", label: "Pure Class IV", arch: "upper", missing: [0,6,7,8,9,15], extract: [], opts: {}, note: "Single bilateral anterior span crossing the midline (Rule 8)." },
    { id: "r1_trap", label: "Rule 1 Extraction Trap", arch: "lower", missing: [0,2,15], extract: [1], opts: {}, note: "Looks like Class III before extraction, becomes Class II AFTER removing hopeless 47!" },
    { id: "r3_trap", label: "Rule 3 (3rd Molar Abutment)", arch: "lower", missing: [1,2,15], extract: [], opts: { abut3R: true }, note: "Present 48 used as abutment bounds the space → Class III!" },
    { id: "r4_trap", label: "Rule 4 (Unreplaced 7)", arch: "lower", missing: [0,1,13,15], extract: [], opts: { replace2R: false }, note: "Missing 47 is NOT replaced (Rule 4) → ignored! Bounded 36 governs → Class III." },
    { id: "r7_trap", label: "Rule 7 (4 Teeth = Mod 1)", arch: "upper", missing: [0,1,2,6,7,8,9,13,14,15], extract: [], opts: {}, note: "Four contiguous missing incisors count as only 1 modification → Class I Mod 1." },
    { id: "r8_trap", label: "Rule 8 Trap (NOT Class IV!)", arch: "upper", missing: [0,6,7,8,9,13,15], extract: [], opts: {}, note: "Adding a single missing posterior tooth (26) overrides Class IV → Class III Mod 1!" },
    { id: "mid_trap", label: "Midline Trap (11 Only)", arch: "upper", missing: [0,7,15], extract: [], opts: {}, note: "Does NOT cross the midline → Class III (not Class IV!)." }
  ];

  // Curated Quiz Bank (Tricky MUHS / NEET-MDS / Viva Patterns)
  const QUIZ_BANK = [
    {
      arch: "lower", missing: [0,1,2,13,14,15], extract: [], opts: {},
      hint: "Both 3rd molars are missing & not replaced (Rule 2).",
      keyRule: 5
    },
    {
      arch: "upper", missing: [0,6,7,8,9,15], extract: [], opts: {},
      hint: "Single anterior span crossing the midline between 13 and 23.",
      keyRule: 8
    },
    {
      arch: "upper", missing: [0,6,7,8,9,13,15], extract: [], opts: {},
      hint: "Watch Rule 5 & Rule 8! There is a posterior bounded space at 26.",
      keyRule: 8
    },
    {
      arch: "lower", missing: [0,2,15], extract: [1], opts: {},
      hint: "Tooth 47 is marked with a red X for planned extraction (Rule 1!).",
      keyRule: 1
    },
    {
      arch: "lower", missing: [1,2,15], extract: [], opts: { abut3R: true },
      hint: "Tooth 48 is present and will be used as a distal abutment (Rule 3).",
      keyRule: 3
    },
    {
      arch: "lower", missing: [1,2,15], extract: [], opts: { abut3R: false },
      hint: "Tooth 48 is severely tilted and will NOT be used as an abutment (Rule 3).",
      keyRule: 3
    },
    {
      arch: "upper", missing: [0,1,2,6,7,8,9,13,14,15], extract: [], opts: {},
      hint: "Count the NUMBER of modification spaces, NOT the number of teeth (Rule 7).",
      keyRule: 7
    },
    {
      arch: "upper", missing: [0,7,15], extract: [], opts: {},
      hint: "Only Right Central Incisor (11) is missing. Does it cross the midline?",
      keyRule: 5
    },
    {
      arch: "lower", missing: [0,1,13,15], extract: [], opts: { replace2R: false },
      hint: "Opposing 17 is also missing, so missing 47 will NOT be replaced (Rule 4).",
      keyRule: 4
    },
    {
      arch: "lower", missing: [0,2,5,13,14,15], extract: [], opts: {},
      hint: "Unilateral free-end on Left + two separate bounded spaces on Right.",
      keyRule: 6
    },
    {
      arch: "upper", missing: [0,2,6,7,8,12,15], extract: [], opts: {},
      hint: "All spaces are tooth-bounded; count total spaces minus the governing posterior span.",
      keyRule: 5
    },
    {
      arch: "lower", missing: [0,1,2,4,9,13,14,15], extract: [], opts: {},
      hint: "Bilateral distal extensions plus two separate bounded spaces.",
      keyRule: 6
    },
    {
      arch: "upper", missing: [0,1,2,15], extract: [14], opts: {},
      hint: "Tooth 27 is marked for extraction before RPD fabrication (Rule 1!).",
      keyRule: 1
    },
    {
      arch: "lower", missing: [0,1,2,11,12,15], extract: [], opts: {},
      hint: "Right distal extension + a 2-tooth bounded span on the left (Rules 5 & 7).",
      keyRule: 7
    }
  ];

  // =========================================================================
  // 2. CORE CLASSIFICATION ENGINE (STRICT APPLEGATE'S 8 RULES)
  // =========================================================================
  function evaluateArch(rawStates, opts, ignoreExtractions) {
    const o = Object.assign(
      { replace3R: false, replace3L: false, abut3R: true, abut3L: true, replace2R: true, replace2L: true },
      opts || {}
    );

    const rulesFired = {};
    const addRule = (num, msg) => {
      if (!rulesFired[num]) rulesFired[num] = [];
      if (!rulesFired[num].includes(msg)) rulesFired[num].push(msg);
    };

    const extractedIndices = [];
    rawStates.forEach((s, i) => { if (s === "extract") extractedIndices.push(i); });
    if (extractedIndices.length > 0 && !ignoreExtractions) {
      addRule(1, `Classified AFTER planned extraction of ${extractedIndices.length} hopeless tooth/teeth.`);
    }

    const eff = rawStates.map((s) => {
      if (ignoreExtractions) return s === "missing" ? "missing" : "present";
      return s === "present" ? "present" : "missing";
    });

    const ignored = new Set();
    const ignoredReason = {};

    // Rules 2 & 3: Third Molars (0 = Right 8, 15 = Left 8)
    [[0, "replace3R", "abut3R", "Right 3rd molar"], [15, "replace3L", "abut3L", "Left 3rd molar"]].forEach(([idx, repK, abutK, lbl]) => {
      if (eff[idx] === "missing") {
        if (!o[repK]) {
          ignored.add(idx);
          ignoredReason[idx] = "R2";
          addRule(2, `${lbl} is missing & not replaced → ignored in classification.`);
        } else {
          addRule(2, `${lbl} is missing and WILL be replaced → counted in classification.`);
        }
      } else {
        if (!o[abutK]) {
          ignored.add(idx);
          ignoredReason[idx] = "R3";
          addRule(3, `${lbl} is present but NOT used as an abutment → excluded from classification.`);
        }
      }
    });

    // Rule 4: Second Molars (1 = Right 7, 14 = Left 7)
    [[1, "replace2R", 0, "Right 2nd molar"], [14, "replace2L", 15, "Left 2nd molar"]].forEach(([idx, repK, m3Idx, lbl]) => {
      if (eff[idx] === "missing" && !o[repK]) {
        if (ignored.has(m3Idx) || eff[m3Idx] === "missing") {
          ignored.add(idx);
          ignoredReason[idx] = "R4";
          addRule(4, `${lbl} is missing & not replaced → ignored in classification.`);
        }
      }
    });

    const considered = [];
    for (let i = 0; i < 16; i++) if (!ignored.has(i)) considered.push(i);

    const presentConsidered = considered.filter((i) => eff[i] === "present");
    const missingConsidered = considered.filter((i) => eff[i] === "missing");

    if (presentConsidered.length === 0) {
      return {
        cls: "Edentulous", mod: 0, label: "Completely Edentulous Arch",
        sub: "No natural abutments remain — Complete Denture or Implant Overdenture indicated.",
        govSpans: [], modSpans: [], ignored, ignoredReason, rulesFired, eff,
        fulcrumIndices: [], abutmentIndices: [], midlineTrap: false, rule8Override: false
      };
    }
    if (missingConsidered.length === 0) {
      return {
        cls: "Dentate", mod: 0, label: "Intact Functional Arch",
        sub: "Tap any tooth on the arch to mark it Missing or Planned Extraction.",
        govSpans: [], modSpans: [], ignored, ignoredReason, rulesFired, eff,
        fulcrumIndices: [], abutmentIndices: [], midlineTrap: false, rule8Override: false
      };
    }

    // Rule 3 Positive Check: Present 3rd molar bounding an adjacent edentulous space
    [[0, 1, "Right 3rd molar"], [15, 14, "Left 3rd molar"]].forEach(([m3, adj, lbl]) => {
      if (!ignored.has(m3) && eff[m3] === "present" && eff[adj] === "missing") {
        addRule(3, `${lbl} is present and used as a posterior abutment → bounds the edentulous space.`);
      }
    });

    // Group maximal contiguous missing spans inside `considered`
    const rawSpans = [];
    let cur = [];
    considered.forEach((idx) => {
      if (eff[idx] === "missing") cur.push(idx);
      else if (cur.length) { rawSpans.push(cur); cur = []; }
    });
    if (cur.length) rawSpans.push(cur);

    const spanObjs = rawSpans.map((indices) => {
      const firstI = indices[0], lastI = indices[indices.length - 1];
      const rightAbut = considered.filter((i) => i < firstI && eff[i] === "present").pop();
      const leftAbut = considered.find((i) => i > lastI && eff[i] === "present");
      const hasRightAbut = rightAbut !== undefined;
      const hasLeftAbut = leftAbut !== undefined;
      const crossesMidline = indices.includes(7) && indices.includes(8);
      const postRank = Math.min(...indices.map((i) => Math.min(i, 15 - i)));
      return {
        indices,
        rightAbut,
        leftAbut,
        isFreeRight: !hasRightAbut,
        isFreeLeft: !hasLeftAbut,
        isDistalExt: !hasRightAbut || !hasLeftAbut,
        crossesMidline,
        postRank
      };
    });

    const distalSpans = spanObjs.filter((s) => s.isDistalExt);
    const boundedSpans = spanObjs.filter((s) => !s.isDistalExt);

    let cls = "Class III", mod = 0, govSpans = [], modSpans = [];
    let midlineTrap = false, rule8Override = false;

    if (distalSpans.length === 2) {
      cls = "Class I";
      govSpans = distalSpans;
      modSpans = boundedSpans;
      mod = modSpans.length;
      addRule(5, "Bilateral posterior distal extensions govern the primary classification (Class I).");
    } else if (distalSpans.length === 1) {
      cls = "Class II";
      govSpans = distalSpans;
      modSpans = boundedSpans;
      mod = modSpans.length;
      addRule(5, "The unilateral posterior distal extension governs the primary classification (Class II).");
    } else {
      if (boundedSpans.length === 1 && boundedSpans[0].crossesMidline) {
        cls = "Class IV";
        govSpans = boundedSpans;
        modSpans = [];
        mod = 0;
        addRule(8, "Single bilateral anterior edentulous area crossing the midline → Class IV (no modifications allowed).");
      } else {
        cls = "Class III";
        const sorted = boundedSpans.slice().sort((a, b) => a.postRank - b.postRank);
        govSpans = [sorted[0]];
        modSpans = sorted.slice(1);
        mod = modSpans.length;
        addRule(5, "The most posterior tooth-bounded edentulous area governs (Class III).");

        // Check classic Midline Viva Trap (anterior tooth missing without crossing midline)
        if (boundedSpans.length === 1 && !boundedSpans[0].crossesMidline && boundedSpans[0].indices.every((i) => i >= 5 && i <= 10)) {
          midlineTrap = true;
        }
      }
    }

    // Check Rule 8 Override (an anterior midline-crossing span exists, but a posterior space overruled Class IV!)
    if (cls !== "Class IV" && modSpans.some((m) => m.crossesMidline)) {
      rule8Override = true;
      addRule(8, `Anterior midline span CANNOT make this Class IV because a posterior edentulous area governs (${cls}) — the anterior span becomes a Modification!`);
    }

    if (mod > 0) {
      addRule(6, `${mod} additional edentulous area${mod > 1 ? "s" : ""} designated as Modification ${mod}.`);
      const multiToothMod = modSpans.find((m) => m.indices.length >= 2);
      if (multiToothMod) {
        addRule(7, `A continuous span of ${multiToothMod.indices.length} missing teeth counts as only 1 modification space (extent is ignored).`);
      }
    }

    // Identify Primary Abutments & Rotational Fulcrum Line for Biomechanics Overlay
    const abutSet = new Set();
    spanObjs.forEach((s) => {
      if (s.rightAbut !== undefined) abutSet.add(s.rightAbut);
      if (s.leftAbut !== undefined) abutSet.add(s.leftAbut);
    });
    const abutmentIndices = Array.from(abutSet);

    let fulcrumIndices = [];
    if (cls === "Class I" && distalSpans.length === 2) {
      // Connects left-most abutment of right distal ext + right-most abutment of left distal ext
      const aR = distalSpans[0].leftAbut;
      const aL = distalSpans[1].rightAbut;
      if (aR !== undefined && aL !== undefined) fulcrumIndices = [aR, aL];
    } else if (cls === "Class II" && distalSpans.length === 1) {
      const ds = distalSpans[0];
      const primaryAbut = ds.isFreeRight ? ds.leftAbut : ds.rightAbut;
      // Opposite side most posterior present tooth
      const oppPost = ds.isFreeRight
        ? considered.filter((i) => i >= 8 && eff[i] === "present").pop()
        : considered.find((i) => i <= 7 && eff[i] === "present");
      if (primaryAbut !== undefined && oppPost !== undefined && primaryAbut !== oppPost) {
        fulcrumIndices = [primaryAbut, oppPost];
      }
    } else if (cls === "Class IV" && govSpans.length === 1) {
      const gs = govSpans[0];
      if (gs.rightAbut !== undefined && gs.leftAbut !== undefined) fulcrumIndices = [gs.rightAbut, gs.leftAbut];
    }

    const fullLabel = mod > 0 ? `Kennedy's ${cls}, Modification ${mod}` : `Kennedy's ${cls}`;
    return {
      cls, mod, label: fullLabel,
      sub: (CLASS_BIOMECHANICS[cls] && CLASS_BIOMECHANICS[cls].support) || "",
      govSpans, modSpans, ignored, ignoredReason, rulesFired, eff,
      fulcrumIndices, abutmentIndices, midlineTrap, rule8Override
    };
  }

  // =========================================================================
  // 3. STATE & QUIZ TRACKING
  // =========================================================================
  const kState = {
    mode: "sandbox",       // "sandbox" | "rules" | "quiz"
    arch: "lower",         // "upper" | "lower"
    brush: "missing",      // "missing" | "extract" | "present"
    showBiomech: true,
    states: Array(16).fill("present"),
    opts: { replace3R: false, replace3L: false, abut3R: true, abut3L: true, replace2R: true, replace2L: true },
    focusedRule: 1,
    activePresetId: "c2m1",

    // Quiz state
    quizIndex: 0,
    quizCase: null,
    quizPickClass: "Class I",
    quizPickMod: 0,
    quizSubmitted: false,
    quizScore: 0,
    quizAttempts: 0,
    quizStreak: 0,
    quizBest: 0
  };

  try {
    kState.quizBest = Number(localStorage.getItem("cbds_ken_best") || "0") || 0;
  } catch (e) {}

  function applyCaseToState(cfg) {
    kState.arch = cfg.arch || "lower";
    const arr = Array(16).fill("present");
    (cfg.missing || []).forEach((i) => { if (i >= 0 && i < 16) arr[i] = "missing"; });
    (cfg.extract || []).forEach((i) => { if (i >= 0 && i < 16) arr[i] = "extract"; });
    kState.states = arr;
    kState.opts = Object.assign(
      { replace3R: false, replace3L: false, abut3R: true, abut3L: true, replace2R: true, replace2L: true },
      cfg.opts || {}
    );
  }

  // Initialize with a classic Class II Mod 1 showcase so the student sees Governing + Mod + Rule 2 immediately
  applyCaseToState(PRESET_CASES[1]);

  function esc(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // =========================================================================
  // 4. INTERACTIVE PARABOLIC ARCH SVG RENDERER (WITH FULCRUM & SADDLE RIBBONS)
  // =========================================================================
  function getToothCoord(idx, arch) {
    // Parabolic arch centered at cx=330
    const tNorm = (idx + 0.5) / 16; // 0..1 left (patient R) to right (patient L)
    const ang = Math.PI * (1 - tNorm);
    const cx = 330, rx = 252, ry = 178;
    const isUpper = arch === "upper";
    const cy = isUpper ? 236 : 74;
    const x = cx + Math.cos(ang) * rx;
    const y = isUpper ? cy - Math.sin(ang) * ry : cy + Math.sin(ang) * ry;
    const rot = (isUpper ? 1 : -1) * (((Math.PI / 2 - ang) * 180) / Math.PI) * 0.72;
    const lx = cx + Math.cos(ang) * (rx + 33);
    const ly = isUpper ? cy - Math.sin(ang) * (ry + 28) : cy + Math.sin(ang) * (ry + 30);
    return { x, y, rot, lx, ly };
  }

  function getCrownOutline(idx, arch) {
    const pos = idx < 8 ? 8 - idx : idx - 7; // 1..8
    if (pos >= 6) {
      const w = pos === 6 ? 16.5 : 14.8, h = 13.4;
      return `M ${-w} ${-h * 0.45} Q ${-w} ${-h} 0 ${-h} Q ${w} ${-h} ${w} ${-h * 0.45} L ${w * 0.92} ${h * 0.5} Q ${w * 0.85} ${h} 0 ${h} Q ${-w * 0.85} ${h} ${-w * 0.92} ${h * 0.5} Z`;
    }
    if (pos === 4 || pos === 5) {
      const w = 11.8, h = 12.2;
      return `M ${-w} 0 C ${-w} ${-h} ${w} ${-h} ${w} 0 C ${w} ${h} ${-w} ${h} ${-w} 0 Z`;
    }
    if (pos === 3) {
      const w = 11.0, h = 11.5;
      return `M 0 ${-h} L ${w} ${-h * 0.18} Q ${w * 0.85} ${h} 0 ${h} Q ${-w * 0.85} ${h} ${-w} ${-h * 0.18} Z`;
    }
    const w = arch === "upper" && pos === 1 ? 12.0 : (arch === "upper" ? 10.4 : 9.2);
    const h = 9.5;
    return `M ${-w} ${-h * 0.55} Q 0 ${-h * 1.05} ${w} ${-h * 0.55} L ${w * 0.82} ${h * 0.6} Q 0 ${h * 1.05} ${-w * 0.82} ${h * 0.6} Z`;
  }

  function renderArchSvg(res) {
    const svg = document.getElementById("ken-arch-svg");
    if (!svg) return;
    const arch = kState.arch;
    const meta = ARCH_META[arch];
    const isUpper = arch === "upper";
    const hideSolution = kState.mode === "quiz" && !kState.quizSubmitted;

    const coords = Array.from({ length: 16 }, (_, i) => getToothCoord(i, arch));

    // Map each tooth index to whether it belongs to Governing Span or Modification Span #
    const govSet = new Set();
    const modMap = {};
    if (!hideSolution) {
      res.govSpans.forEach((sp) => sp.indices.forEach((i) => govSet.add(i)));
      res.modSpans.forEach((sp, mIdx) => sp.indices.forEach((i) => { modMap[i] = mIdx + 1; }));
    }

    let html = `
      <!-- Midline & Ridge Guide -->
      <line x1="330" y1="16" x2="330" y2="294" stroke="rgba(212,175,55,0.34)" stroke-width="1.3" stroke-dasharray="5 5" />
      <path d="${isUpper ? "M 78 236 A 252 178 0 0 1 582 236" : "M 78 74 A 252 178 0 0 0 582 74"}" fill="none" stroke="rgba(245,223,154,0.16)" stroke-width="18" stroke-linecap="round" />

      <!-- Patient Orientation & Arch Labels -->
      <text x="20" y="${isUpper ? 286 : 30}" fill="#F5DF9A" font-size="11" font-family="JetBrains Mono, monospace" font-weight="700">RIGHT (${isUpper ? "Q1" : "Q4"})</text>
      <text x="640" y="${isUpper ? 286 : 30}" text-anchor="end" fill="#F5DF9A" font-size="11" font-family="JetBrains Mono, monospace" font-weight="700">LEFT (${isUpper ? "Q2" : "Q3"})</text>
      <text x="330" y="${isUpper ? 255 : 58}" text-anchor="middle" fill="rgba(148,163,184,0.65)" font-size="10.5" font-family="JetBrains Mono, monospace" letter-spacing="1.5">${esc(meta.label.toUpperCase())}</text>
      <text x="330" y="${isUpper ? 272 : 42}" text-anchor="middle" fill="rgba(125,211,252,0.75)" font-size="9.5" font-family="JetBrains Mono, monospace">MIDLINE</text>
    `;

    // Draw Governing & Modification Saddle Ribbons
    if (!hideSolution) {
      function drawSpanRibbon(sp, color, tagText) {
        const pts = sp.indices.map((i) => `${coords[i].x.toFixed(1)},${coords[i].y.toFixed(1)}`).join(" ");
        const midIdx = sp.indices[Math.floor(sp.indices.length / 2)];
        const mc = coords[midIdx];
        // Pull badge slightly inward toward palate/tongue center
        const bx = mc.x + (330 - mc.x) * 0.28;
        const by = mc.y + ((isUpper ? 225 : 85) - mc.y) * 0.30;
        let out = "";
        if (sp.indices.length > 1) {
          out += `<polyline points="${pts}" fill="none" stroke="${color}" stroke-width="26" stroke-linecap="round" stroke-linejoin="round" opacity="0.22" />`;
        } else {
          out += `<circle cx="${mc.x.toFixed(1)}" cy="${mc.y.toFixed(1)}" r="20" fill="${color}" opacity="0.20" />`;
        }
        out += `
          <g transform="translate(${bx.toFixed(1)}, ${by.toFixed(1)})">
            <rect x="-26" y="-10" width="52" height="19" rx="9" fill="#0B1324" stroke="${color}" stroke-width="1.4" />
            <text x="0" y="3" text-anchor="middle" fill="${color}" font-size="9" font-family="JetBrains Mono, monospace" font-weight="800">${tagText}</text>
          </g>
        `;
        return out;
      }

      res.govSpans.forEach((sp) => { html += drawSpanRibbon(sp, "#DFBA57", "GOV"); });
      res.modSpans.forEach((sp, idx) => { html += drawSpanRibbon(sp, "#38BDF8", `MOD ${idx + 1}`); });

      // Biomechanics Fulcrum Line + Indirect Retainer Vector (Class I, II, IV)
      if (kState.showBiomech && res.fulcrumIndices.length === 2) {
        const p1 = coords[res.fulcrumIndices[0]];
        const p2 = coords[res.fulcrumIndices[1]];
        const mx = (p1.x + p2.x) * 0.5, my = (p1.y + p2.y) * 0.5;
        // Extend fulcrum line slightly past abutments
        const dx = p2.x - p1.x, dy = p2.y - p1.y;
        const len = Math.hypot(dx, dy) || 1;
        const ux = dx / len, uy = dy / len;
        html += `
          <line x1="${(p1.x - ux * 28).toFixed(1)}" y1="${(p1.y - uy * 28).toFixed(1)}" x2="${(p2.x + ux * 28).toFixed(1)}" y2="${(p2.y + uy * 28).toFixed(1)}" stroke="#FB7185" stroke-width="2.2" stroke-dasharray="6 4" />
          <g transform="translate(${mx.toFixed(1)}, ${(my + (isUpper ? 16 : -14)).toFixed(1)})">
            <rect x="-46" y="-9" width="92" height="17" rx="8" fill="rgba(11,19,36,0.9)" stroke="#FB7185" stroke-width="1.1" />
            <text x="0" y="2.8" text-anchor="middle" fill="#FECDD3" font-size="8.5" font-family="JetBrains Mono, monospace" font-weight="700">FULCRUM LINE</text>
          </g>
        `;
      }
    }

    // Draw all 16 Teeth
    for (let i = 0; i < 16; i++) {
      const c = coords[i];
      const raw = kState.states[i];
      const isIgnored = !hideSolution && res.ignored.has(i);
      const isGov = govSet.has(i);
      const modNum = modMap[i] || 0;
      const isAbut = !hideSolution && kState.showBiomech && res.abutmentIndices.includes(i);
      const crownPath = getCrownOutline(i, arch);
      const fdi = meta.fdi[i];

      let fill = "#F8F3E6", stroke = "#C8962E", strokeW = 1.8, dash = "", opacity = 1;
      if (raw === "missing") {
        fill = isIgnored ? "rgba(148,163,184,0.12)" : (isGov ? "rgba(212,175,55,0.22)" : (modNum ? "rgba(56,189,248,0.22)" : "rgba(148,163,184,0.18)"));
        stroke = isIgnored ? "#64748B" : (isGov ? "#DFBA57" : (modNum ? "#38BDF8" : "#94A3B8"));
        dash = "3 2.5";
        strokeW = 1.7;
      } else if (raw === "extract") {
        fill = "rgba(244,63,94,0.25)";
        stroke = "#FB7185";
        strokeW = 2.1;
      } else if (isIgnored) {
        fill = "rgba(248,243,230,0.45)";
        stroke = "#94A3B8";
        dash = "3 2";
        opacity = 0.72;
      } else if (isAbut) {
        fill = "#FEF3C7";
        stroke = "#10B981";
        strokeW = 2.5;
      }

      const extCross = raw === "extract"
        ? `<line x1="-8" y1="-8" x2="8" y2="8" stroke="#FB7185" stroke-width="2.6" stroke-linecap="round"/><line x1="8" y1="-8" x2="-8" y2="8" stroke="#FB7185" stroke-width="2.6" stroke-linecap="round"/>`
        : "";
      const restDot = isAbut && raw === "present"
        ? `<circle cx="0" cy="0" r="3.8" fill="#10B981" stroke="#0B1324" stroke-width="1.2"/>`
        : "";
      const ignTag = isIgnored && res.ignoredReason[i]
        ? `<text aria-hidden="true" x="0" y="3" text-anchor="middle" fill="#CBD5E1" font-size="8" font-family="JetBrains Mono, monospace" font-weight="800">${res.ignoredReason[i]}</text>`
        : "";

      html += `
        <g class="ken-tooth-g" data-ken-tooth="${i}" opacity="${opacity}" role="button" tabindex="0" aria-label="Tooth ${isIgnored && res.ignoredReason[i] ? res.ignoredReason[i] + " " : ""}${fdi} ${POS_NAMES[i]}">
          <g transform="translate(${c.x.toFixed(1)}, ${c.y.toFixed(1)}) rotate(${c.rot.toFixed(1)})">
            <path d="${crownPath}" fill="${fill}" stroke="${stroke}" stroke-width="${strokeW}" ${dash ? `stroke-dasharray="${dash}"` : ""} />
            ${extCross}
            ${restDot}
            ${ignTag}
          </g>
          <text aria-hidden="true" x="${c.lx.toFixed(1)}" y="${(c.ly + 3.5).toFixed(1)}" text-anchor="middle" fill="${raw === "present" ? "#F5DF9A" : (raw === "extract" ? "#FDA4AF" : "#94A3B8")}" font-size="10" font-family="JetBrains Mono, monospace" font-weight="700">${fdi}</text>
        </g>
      `;
    }

    svg.innerHTML = html;
  }

  // =========================================================================
  // 5. RIGHT PANEL RENDERER (LIVE CLASSIFIER, GUIDED RULES, OR SPOTTER QUIZ)
  // =========================================================================
  function renderSidePanel(res) {
    const panel = document.getElementById("ken-side-panel");
    if (!panel) return;

    // ---------------------------------------------------------------------
    // MODE A: GUIDED APPLEGATE'S 8 RULES WALKTHROUGH
    // ---------------------------------------------------------------------
    if (kState.mode === "rules") {
      const rule = APPLEGATE_RULES[kState.focusedRule - 1] || APPLEGATE_RULES[0];
      panel.innerHTML = `
        <div class="space-y-4">
          <div class="flex items-center justify-between gap-2 pb-2.5 border-b border-[#0F1C36]/10">
            <div>
              <span class="text-[10px] font-mono font-bold uppercase tracking-wider text-clinical-300">Guided Applegate Mastery</span>
              <h3 class="font-display text-lg font-bold text-[#0F1C36]">${esc(rule.title)}</h3>
            </div>
            <div class="flex items-center gap-1 shrink-0">
              <button type="button" id="ken-rule-prev" class="btn-glass px-2.5 py-1.5 rounded-lg text-xs font-bold">&lsaquo; Prev</button>
              <button type="button" id="ken-rule-next" class="btn-luxury px-2.5 py-1.5 rounded-lg text-xs font-bold">Next &rsaquo;</button>
            </div>
          </div>

          <div class="rounded-xl bg-[#0B1324] border border-gold-500/45 p-3.5 text-xs space-y-1.5">
            <div class="text-[10px] font-mono font-bold uppercase tracking-wider text-[#F5DF9A]">Live Demo Result on Arch</div>
            <div class="font-display text-lg font-bold text-white">${esc(res.label)}</div>
            <div class="text-[11px] text-[#7DD3FC]">${esc(res.sub)}</div>
          </div>

          <div class="rounded-xl bg-[#FFFDF9] border border-gold-500/35 p-3.5 space-y-2">
            <div class="text-[10px] font-mono font-bold uppercase tracking-wider text-gold-600">Standard Textbook Rule (McCracken's)</div>
            <p class="text-xs sm:text-sm font-semibold text-[#0F1C36] leading-relaxed">"${esc(rule.statement)}"</p>
            <p class="text-xs text-[#334155] leading-relaxed"><strong class="text-clinical-300">Clinical Rationale:</strong> ${esc(rule.rationale)}</p>
          </div>

          <div class="rounded-xl bg-clinical-400/10 border border-clinical-400/35 p-3.5 space-y-1.5">
            <div class="text-[10px] font-mono font-bold uppercase tracking-wider text-clinical-300">High-Yield Viva Question</div>
            <p class="text-xs font-bold text-[#0F1C36]">Q: ${esc(rule.vivaQ)}</p>
            <p class="text-xs text-[#1E293B] leading-relaxed"><strong class="text-gold-600">A:</strong> ${esc(rule.vivaA)}</p>
          </div>

          <!-- Quick Rule Selector Dots -->
          <div class="grid grid-cols-4 gap-1.5">
            ${APPLEGATE_RULES.map((r) => `<button type="button" data-ken-focusrule="${r.num}" class="py-1.5 rounded-xl text-xs font-mono font-bold border transition ${r.num === rule.num ? "ken-pill-active" : "bg-[#FFFDF9] border-[#0F1C36]/15 text-[#26344D] hover:border-gold-500"}">Rule ${r.num}</button>`).join("")}
          </div>
        </div>
      `;
      return;
    }

    // ---------------------------------------------------------------------
    // MODE B: TIMED UNIVERSITY SPOTTER & VIVA DRILL QUIZ
    // ---------------------------------------------------------------------
    if (kState.mode === "quiz") {
      const acc = kState.quizAttempts > 0 ? Math.round((kState.quizScore / kState.quizAttempts) * 100) : 0;
      const isCorrect = kState.quizSubmitted && kState.quizPickClass === res.cls && (res.cls === "Class IV" ? kState.quizPickMod === 0 : kState.quizPickMod === res.mod);
      const qObj = kState.quizCase || {};

      panel.innerHTML = `
        <div class="space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#0F1C36]/10">
            <div>
              <span class="text-[10px] font-mono font-bold uppercase tracking-wider text-clinical-300">University Spotter &amp; Viva Drill</span>
              <h3 class="font-display text-lg font-bold text-[#0F1C36]">Classify This Arch</h3>
            </div>
            <div class="flex items-center gap-2 text-[11px] font-mono font-bold">
              <span class="px-2 py-0.5 rounded-lg bg-gold-500/15 text-gold-600 border border-gold-500/35">Streak: ${kState.quizStreak}</span>
              <span class="px-2 py-0.5 rounded-lg bg-clinical-400/12 text-clinical-300 border border-clinical-400/30">${acc}% (${kState.quizScore}/${kState.quizAttempts})</span>
            </div>
          </div>

          ${qObj.hint ? `<div class="rounded-xl bg-gold-500/10 border border-gold-500/35 p-3 text-xs text-[#1E293B]"><strong class="text-gold-600">Clinical Case Note:</strong> ${esc(qObj.hint)}</div>` : ""}

          <!-- Step 1: Pick Primary Class -->
          <div class="space-y-1.5">
            <div class="text-[10px] font-mono font-bold uppercase tracking-wider text-[#526077]">1. Primary Kennedy Class:</div>
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              ${["Class I","Class II","Class III","Class IV"].map((c) => `
                <button type="button" data-ken-qcls="${c}" ${kState.quizSubmitted ? "disabled" : ""} class="py-2 rounded-xl text-xs font-bold border transition ${kState.quizPickClass === c ? "ken-pill-active" : "bg-[#FFFDF9] border-[#0F1C36]/15 text-[#26344D]"}">${c}</button>
              `).join("")}
            </div>
          </div>

          <!-- Step 2: Pick Modification Count -->
          <div class="space-y-1.5">
            <div class="text-[10px] font-mono font-bold uppercase tracking-wider text-[#526077]">2. Modification Spaces:</div>
            <div class="grid grid-cols-5 gap-1.5">
              ${[0,1,2,3,4].map((m) => `
                <button type="button" data-ken-qmod="${m}" ${kState.quizSubmitted ? "disabled" : ""} class="py-2 rounded-xl text-xs font-bold border transition ${kState.quizPickMod === m ? "ken-pill-blue" : "bg-[#FFFDF9] border-[#0F1C36]/15 text-[#26344D]"}">${m === 0 ? "None" : `Mod ${m}`}</button>
              `).join("")}
            </div>
          </div>

          ${!kState.quizSubmitted ? `
            <div class="flex flex-wrap gap-2 pt-1">
              <button type="button" id="ken-quiz-submit" class="btn-luxury flex-1 py-2.5 rounded-xl text-xs font-bold">Submit Classification</button>
              <button type="button" id="ken-quiz-next" class="btn-glass px-4 py-2.5 rounded-xl text-xs font-bold">Skip &rarr;</button>
            </div>
          ` : `
            <div class="rounded-xl p-3.5 border space-y-2 ${isCorrect ? "bg-emerald-500/12 border-emerald-600/40" : "bg-rose-500/12 border-rose-500/40"}">
              <div class="flex items-center justify-between gap-2">
                <span class="text-xs font-extrabold uppercase tracking-wider ${isCorrect ? "text-emerald-800" : "text-rose-800"}">${isCorrect ? "✓ Correct Diagnosis!" : "✗ Review Applegate's Rules"}</span>
                <span class="font-mono text-[11px] font-bold text-[#0F1C36]">Best Streak: ${kState.quizBest}</span>
              </div>
              <div class="font-display text-base font-bold text-[#0F1C36]">Answer: ${esc(res.label)}</div>
              <ul class="space-y-1 text-xs text-[#1E293B]">
                ${Object.entries(res.rulesFired).map(([rNum, msgs]) => `<li><strong class="text-gold-600">Rule ${rNum}:</strong> ${esc(msgs.join(" "))}</li>`).join("")}
              </ul>
              <button type="button" id="ken-quiz-next" class="btn-luxury w-full py-2.5 rounded-xl text-xs font-bold mt-2">Next Clinical Case &rarr;</button>
            </div>
          `}
        </div>
      `;
      return;
    }

    // ---------------------------------------------------------------------
    // MODE C: LIVE INTERACTIVE CLASSIFIER & BIOMECHANICS PANEL (SANDBOX)
    // ---------------------------------------------------------------------
    const bio = CLASS_BIOMECHANICS[res.cls];
    const hasExtracts = kState.states.includes("extract");
    const preExtractRes = hasExtracts ? evaluateArch(kState.states, kState.opts, true) : null;
    const firedNums = Object.keys(res.rulesFired).map(Number).sort((a, b) => a - b);

    panel.innerHTML = `
      <div class="space-y-4">
        <!-- Hero Verdict Card -->
        <div class="rounded-2xl bg-[#0B1324] border border-gold-500/50 p-4 space-y-1.5 shadow-md">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="text-[10px] font-mono font-bold uppercase tracking-widest text-[#7DD3FC]">Live Prosthodontic Diagnosis</span>
            ${firedNums.length ? `<span class="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-gold-500/20 text-[#F5DF9A] border border-gold-500/40">${firedNums.length} Applegate Rule${firedNums.length > 1 ? "s" : ""} Active</span>` : ""}
          </div>
          <h3 class="font-display text-xl sm:text-2xl font-bold text-[#F5DF9A] leading-tight">${esc(res.label)}</h3>
          <p class="text-xs text-[#CBD5E1]">${esc(res.sub)}</p>
        </div>

        <!-- Rule 1 Live Extraction Diff Alert -->
        ${hasExtracts && preExtractRes ? `
          <div class="rounded-xl bg-rose-500/12 border border-rose-500/40 p-3 text-xs space-y-1">
            <div class="text-[10px] font-mono font-extrabold uppercase tracking-wider text-rose-800">Applegate Rule 1 Triggered (Planned Extraction)</div>
            <p class="text-[#1E293B]"><strong>Before Extraction:</strong> ${esc(preExtractRes.label)} &rarr; <strong class="text-rose-800">Final Post-Extraction:</strong> ${esc(res.label)}</p>
          </div>
        ` : ""}

        <!-- Rule 8 or Midline Classic Viva Trap Alert -->
        ${res.rule8Override ? `
          <div class="rounded-xl bg-amber-500/15 border border-amber-600/45 p-3 text-xs text-[#1E293B]">
            <strong class="text-amber-900">Rule 8 Viva Trap Alert:</strong> Even though an anterior midline span is present, a posterior edentulous area governs (Rule 5), turning this into <strong>${esc(res.label)}</strong>!
          </div>
        ` : ""}
        ${res.midlineTrap ? `
          <div class="rounded-xl bg-clinical-400/12 border border-clinical-400/40 p-3 text-xs text-[#1E293B]">
            <strong class="text-clinical-300">Midline Viva Trap:</strong> Because this anterior space does <strong>NOT cross the midline</strong>, it is classified as <strong>Kennedy's Class III</strong> (not Class IV!).
          </div>
        ` : ""}

        <!-- Active Applegate Rules Triggered on Current Arch -->
        <div class="rounded-xl bg-[#FFFDF9] border border-[#0F1C36]/10 p-3.5 space-y-2">
          <div class="text-[10px] font-mono font-bold uppercase tracking-wider text-gold-600">Applegate's Rules Applied Here</div>
          ${firedNums.length ? `
            <ul class="space-y-1.5 text-xs text-[#1E293B]">
              ${firedNums.map((n) => `
                <li class="flex items-start gap-2">
                  <span class="font-mono text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-gold-500/18 text-gold-600 border border-gold-500/35 shrink-0">R${n}</span>
                  <span>${esc(res.rulesFired[n].join(" "))}</span>
                </li>
              `).join("")}
            </ul>
          ` : `<p class="text-xs text-[#526077]">Tap teeth on the arch to see Applegate's Rules fire in real time.</p>`}
        </div>

        <!-- Textbook RPD Design & Biomechanics Pearls (McCracken's) -->
        ${bio ? `
          <div class="rounded-xl bg-[#FFFDF9] border border-clinical-400/30 p-3.5 space-y-2 text-xs">
            <div class="text-[10px] font-mono font-bold uppercase tracking-wider text-clinical-300">RPD Biomechanics &amp; Component Guide (McCracken's)</div>
            <p class="text-[#1E293B]"><strong class="text-[#0F1C36]">Fulcrum &amp; Retention:</strong> ${esc(bio.fulcrum)}</p>
            <p class="text-[#1E293B]"><strong class="text-[#0F1C36]">Direct Retainers:</strong> ${esc(bio.retainers)}</p>
            <p class="text-[#1E293B]"><strong class="text-[#0F1C36]">Major Connector (${kState.arch === "upper" ? "Maxillary" : "Mandibular"}):</strong> ${esc(kState.arch === "upper" ? bio.connectorMax : bio.connectorMand)}</p>
            <p class="text-[#1E293B]"><strong class="text-[#0F1C36]">Impression Protocol:</strong> ${esc(bio.impression)}</p>
          </div>
        ` : ""}

        <!-- Oracle & Combined PDF Deep Links -->
        <div class="flex flex-wrap gap-2">
          <button type="button" data-ken-oracle="Kennedy's Classification & Applegate's Rules" class="btn-luxury px-4 py-2 rounded-xl text-xs font-bold">Study in Textbook Oracle &rarr;</button>
          <button type="button" data-ken-pdf="Kennedy's Classification & Applegate's Rules" class="btn-glass px-3.5 py-2 rounded-xl text-xs font-bold text-gold-600 border-gold-500/45">+ Add to Combined PDF</button>
        </div>
      </div>
    `;
  }

  // Render Bottom Interactive Applegate's 8 Rules Reference Strip (highlights fired rules live!)
  function renderRulesMatrix(res) {
    const grid = document.getElementById("ken-rules-grid");
    if (!grid) return;
    const hideSolution = kState.mode === "quiz" && !kState.quizSubmitted;

    grid.innerHTML = APPLEGATE_RULES.map((r) => {
      const fired = !hideSolution && Boolean(res.rulesFired[r.num]);
      const focused = kState.mode === "rules" && kState.focusedRule === r.num;
      return `
        <button type="button" data-ken-rulecard="${r.num}" class="ken-rule-card text-left ${focused ? "is-focused" : (fired ? "is-fired" : "")}">
          <div class="flex items-center justify-between gap-1.5 mb-1">
            <span class="font-mono text-[10px] font-extrabold uppercase tracking-wider ${focused ? "text-clinical-300" : (fired ? "text-gold-600" : "text-[#526077]")}">Rule ${r.num}</span>
            ${fired ? `<span class="text-[9px] font-mono font-extrabold px-1.5 py-0.5 rounded-full bg-gold-500/20 text-gold-600">ACTIVE</span>` : `<span class="text-[9px] font-mono text-[#64748B]">Demo &rarr;</span>`}
          </div>
          <div class="text-xs font-bold text-[#0F1C36] leading-snug">${esc(r.title.replace(/^Rule \d+\s+—\s+/, ""))}</div>
          <p class="text-[11px] text-[#475569] mt-1 line-clamp-2 leading-relaxed">${esc(r.statement)}</p>
        </button>
      `;
    }).join("");
  }

  // Render Dynamic Applegate Rule 2/3/4 Clinical Decision Switches
  function renderApplegateSwitches() {
    const wrap = document.getElementById("ken-switches-bar");
    if (!wrap) return;
    if (kState.mode === "quiz") {
      wrap.classList.add("hidden");
      return;
    }
    wrap.classList.remove("hidden");

    const fdi = ARCH_META[kState.arch].fdi;
    const o = kState.opts;
    const m3RMis = kState.states[0] !== "present";
    const m3LMis = kState.states[15] !== "present";
    const m2RMis = kState.states[1] !== "present";
    const m2LMis = kState.states[14] !== "present";

    wrap.innerHTML = `
      <span class="text-[10px] font-mono font-bold uppercase tracking-wider text-[#526077] mr-1">Rules 2–4 Toggles:</span>
      ${!m3RMis ? `<button type="button" data-ken-opt="abut3R" class="ken-switch-pill ${o.abut3R ? "is-on" : "is-warn"}">R3: Use ${fdi[0]} as Abutment: ${o.abut3R ? "YES" : "NO"}</button>` : `<button type="button" data-ken-opt="replace3R" class="ken-switch-pill ${o.replace3R ? "is-warn" : "is-on"}">R2: Replace ${fdi[0]}: ${o.replace3R ? "YES" : "NO (Ignored)"}</button>`}
      ${!m3LMis ? `<button type="button" data-ken-opt="abut3L" class="ken-switch-pill ${o.abut3L ? "is-on" : "is-warn"}">R3: Use ${fdi[15]} as Abutment: ${o.abut3L ? "YES" : "NO"}</button>` : `<button type="button" data-ken-opt="replace3L" class="ken-switch-pill ${o.replace3L ? "is-warn" : "is-on"}">R2: Replace ${fdi[15]}: ${o.replace3L ? "YES" : "NO (Ignored)"}</button>`}
      ${m2RMis ? `<button type="button" data-ken-opt="replace2R" class="ken-switch-pill ${o.replace2R ? "is-on" : "is-warn"}">R4: Replace ${fdi[1]}: ${o.replace2R ? "YES" : "NO (Ignored)"}</button>` : ""}
      ${m2LMis ? `<button type="button" data-ken-opt="replace2L" class="ken-switch-pill ${o.replace2L ? "is-on" : "is-warn"}">R4: Replace ${fdi[14]}: ${o.replace2L ? "YES" : "NO (Ignored)"}</button>` : ""}
    `;
  }

  function syncToolbar() {
    document.querySelectorAll("[data-ken-mode]").forEach((b) => {
      b.classList.toggle("ken-pill-active", b.dataset.kenMode === kState.mode);
    });
    document.querySelectorAll("[data-ken-arch]").forEach((b) => {
      const act = b.dataset.kenArch === kState.arch;
      b.classList.toggle("ken-pill-active", act && kState.arch === "upper");
      b.classList.toggle("ken-pill-blue", act && kState.arch === "lower");
    });
    document.querySelectorAll("[data-ken-brush]").forEach((b) => {
      const act = b.dataset.kenBrush === kState.brush;
      b.classList.toggle("ken-pill-active", act && kState.brush === "missing");
      b.classList.toggle("ken-pill-red", act && kState.brush === "extract");
      b.classList.toggle("ken-pill-blue", act && kState.brush === "present");
    });
    const bioBtn = document.getElementById("ken-btn-biomech");
    if (bioBtn) bioBtn.classList.toggle("ken-pill-active", kState.showBiomech);

    const sandboxControls = document.getElementById("ken-sandbox-controls");
    if (sandboxControls) sandboxControls.classList.toggle("hidden", kState.mode === "quiz");
  }

  function loadQuizCase(idx) {
    const q = QUIZ_BANK[idx % QUIZ_BANK.length];
    kState.quizIndex = idx % QUIZ_BANK.length;
    kState.quizCase = q;
    kState.quizSubmitted = false;
    kState.quizPickClass = "Class I";
    kState.quizPickMod = 0;
    applyCaseToState(q);
    renderAll();
  }

  function renderAll() {
    const res = evaluateArch(kState.states, kState.opts, false);
    syncToolbar();
    renderApplegateSwitches();
    renderArchSvg(res);
    renderSidePanel(res);
    renderRulesMatrix(res);
  }

  // =========================================================================
  // 6. MOUNT ENGINE INTO labs.html & WIRE ALL EVENTS
  // =========================================================================
  function mountKennedyLab() {
    if (document.getElementById("kennedy-lab")) return;

    // Add quick-jump pill to Labs top header banner
    const bannerBtn = document.querySelector('a[href="#odontogram-lab"]');
    if (bannerBtn && bannerBtn.parentElement && !document.querySelector('a[href="#kennedy-lab"]')) {
      const link = document.createElement("a");
      link.href = "#kennedy-lab";
      link.className = "btn-glass px-4 py-2.5 rounded-xl text-xs font-bold text-gold-600 border-gold-500/45";
      link.textContent = "Kennedy & Applegate Lab";
      bannerBtn.insertAdjacentElement("afterend", link);
    }

    const section = document.createElement("section");
    section.id = "kennedy-lab";
    section.className = "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10";
    section.innerHTML = `
      <div class="glass-panel rounded-3xl p-5 sm:p-8 border-gold-500/40 reveal visible space-y-6">
        <!-- Header + Mode Switcher -->
        <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <span class="text-[11px] font-mono font-bold uppercase tracking-widest text-gold-600">Prosthodontics Mastery &bull; McCracken's RPD Engine</span>
            <h2 class="font-display text-2xl sm:text-3xl font-bold text-[#0F1C36] mt-1">Kennedy's Classification &amp; Applegate's 8 Rules Lab</h2>
            <p class="text-xs sm:text-sm text-[#475569] mt-1">Tap teeth to mark missing spaces or planned extractions, watch Applegate's 8 Rules fire live, study fulcrum lines, and drill university spotter traps.</p>
          </div>

          <div class="inline-flex rounded-xl bg-[#F3ECE0] p-1 border border-[#0F1C36]/12 self-start lg:self-auto">
            <button type="button" data-ken-mode="sandbox" class="px-3 py-1.5 rounded-lg text-xs font-semibold text-[#26344D] border border-transparent transition">Live Classifier</button>
            <button type="button" data-ken-mode="rules" class="px-3 py-1.5 rounded-lg text-xs font-semibold text-[#26344D] border border-transparent transition">8 Rules Guide</button>
            <button type="button" data-ken-mode="quiz" class="px-3 py-1.5 rounded-lg text-xs font-semibold text-[#26344D] border border-transparent transition">Spotter Drill</button>
          </div>
        </div>

        <!-- Sandbox Controls: Arch + Brush + Presets -->
        <div id="ken-sandbox-controls" class="space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2.5">
            <div class="flex flex-wrap items-center gap-2">
              <div class="inline-flex rounded-xl bg-[#F3ECE0] p-1 border border-[#0F1C36]/12">
                <button type="button" data-ken-arch="upper" class="px-3 py-1 rounded-lg text-xs font-semibold text-[#26344D] border border-transparent">▲ Maxillary</button>
                <button type="button" data-ken-arch="lower" class="px-3 py-1 rounded-lg text-xs font-semibold text-[#26344D] border border-transparent">▼ Mandibular</button>
              </div>
              <div class="inline-flex rounded-xl bg-[#F3ECE0] p-1 border border-[#0F1C36]/12">
                <button type="button" data-ken-brush="missing" class="px-2.5 py-1 rounded-lg text-xs font-semibold text-[#26344D] border border-transparent">Mark Missing</button>
                <button type="button" data-ken-brush="extract" class="px-2.5 py-1 rounded-lg text-xs font-semibold text-[#26344D] border border-transparent">Planned Extract (X)</button>
                <button type="button" data-ken-brush="present" class="px-2.5 py-1 rounded-lg text-xs font-semibold text-[#26344D] border border-transparent">Restore</button>
              </div>
            </div>
            <div class="flex flex-wrap items-center gap-1.5">
              <button type="button" id="ken-btn-biomech" class="btn-glass px-3 py-1.5 rounded-xl text-xs font-semibold">Fulcrum &amp; Abutments</button>
              <button type="button" id="ken-btn-reset" class="btn-glass px-3 py-1.5 rounded-xl text-xs font-semibold text-rose-700">Reset Arch</button>
            </div>
          </div>

          <!-- High-Yield Exam & Viva Trap Presets -->
          <div class="flex flex-wrap items-center gap-1.5">
            <span class="text-[10px] font-mono font-bold uppercase tracking-wider text-gold-600 mr-1">Exam Traps:</span>
            ${PRESET_CASES.map((p) => `<button type="button" data-ken-preset="${p.id}" class="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-[#FFFDF9] border border-[#0F1C36]/14 text-[#1E293B] hover:border-gold-500 hover:text-gold-600 transition">${esc(p.label)}</button>`).join("")}
          </div>
        </div>

        <!-- Contextual Applegate Rule 2–4 Toggles -->
        <div id="ken-switches-bar" class="flex flex-wrap items-center gap-1.5"></div>

        <!-- Main Split Workspace: Parabolic Arch SVG (Left) + Diagnosis / Quiz Panel (Right) -->
        <div class="grid lg:grid-cols-12 gap-6 items-start">
          <div class="lg:col-span-7 space-y-2.5">
            <div class="ken-stage p-2 sm:p-4">
              <svg id="ken-arch-svg" viewBox="0 0 660 310" class="w-full h-auto select-none" aria-label="Interactive Kennedy Classification Dental Arch"></svg>
            </div>
            <!-- Legend Bar -->
            <div class="flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] text-[#526077]">
              <div class="flex flex-wrap items-center gap-3">
                <span class="inline-flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-[#DFBA57]"></span>Governing Area (R5)</span>
                <span class="inline-flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-[#38BDF8]"></span>Modification (R6/R7)</span>
                <span class="inline-flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-[#FB7185]"></span>Extract (R1) / Fulcrum</span>
                <span class="inline-flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-[#10B981]"></span>Primary Abutment</span>
              </div>
              <span class="font-mono text-gold-600 font-semibold">Tap any tooth to toggle</span>
            </div>
          </div>

          <div class="lg:col-span-5">
            <div id="ken-side-panel" class="rounded-2xl bg-[#F7F1E5]/88 border border-gold-500/30 p-4 sm:p-5 shadow-sm"></div>
          </div>
        </div>

        <!-- Bottom Live Applegate's 8 Rules Interactive Matrix -->
        <div class="pt-4 border-t border-[#0F1C36]/10 space-y-2.5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="text-[11px] font-mono font-bold uppercase tracking-wider text-gold-600">Applegate's 8 Rules Live Matrix (Tap Any Rule to Launch Guided Demo)</span>
            <span class="text-[11px] text-[#526077]">Gold highlight = active on current arch</span>
          </div>
          <div id="ken-rules-grid" class="grid sm:grid-cols-2 lg:grid-cols-4 gap-2.5"></div>
        </div>
      </div>
    `;

    // Place cleanly right above #odontogram-lab or #anatomy-lab
    const anchor = document.getElementById("odontogram-lab") || document.getElementById("anatomy-lab");
    if (anchor) anchor.insertAdjacentElement("beforebegin", section);
    else (document.querySelector("main") || document.body).appendChild(section);

    // Event Wiring
    section.addEventListener("click", (e) => {
      const toothG = e.target.closest("[data-ken-tooth]");
      if (toothG) {
        if (kState.mode === "quiz") return;
        const idx = Number(toothG.getAttribute("data-ken-tooth"));
        if (kState.brush === "present") {
          kState.states[idx] = "present";
        } else if (kState.states[idx] === kState.brush) {
          kState.states[idx] = "present";
        } else {
          kState.states[idx] = kState.brush;
        }
        renderAll();
        return;
      }

      const modeBtn = e.target.closest("[data-ken-mode]");
      if (modeBtn) {
        const nextMode = modeBtn.dataset.kenMode;
        kState.mode = nextMode;
        if (nextMode === "rules") {
          applyCaseToState(APPLEGATE_RULES[kState.focusedRule - 1].demo);
        } else if (nextMode === "quiz") {
          loadQuizCase(kState.quizIndex);
          return;
        }
        renderAll();
        return;
      }

      const archBtn = e.target.closest("[data-ken-arch]");
      if (archBtn) { kState.arch = archBtn.dataset.kenArch; renderAll(); return; }

      const brushBtn = e.target.closest("[data-ken-brush]");
      if (brushBtn) { kState.brush = brushBtn.dataset.kenBrush; syncToolbar(); return; }

      if (e.target.closest("#ken-btn-biomech")) { kState.showBiomech = !kState.showBiomech; renderAll(); return; }

      if (e.target.closest("#ken-btn-reset")) {
        kState.states = Array(16).fill("present");
        kState.states[0] = "missing";
        kState.states[15] = "missing";
        kState.opts = { replace3R: false, replace3L: false, abut3R: true, abut3L: true, replace2R: true, replace2L: true };
        renderAll();
        if (typeof showToast === "function") showToast("Reset arch (3rd molars missing by default).");
        return;
      }

      const presetBtn = e.target.closest("[data-ken-preset]");
      if (presetBtn) {
        const p = PRESET_CASES.find((x) => x.id === presetBtn.dataset.kenPreset);
        if (p) {
          kState.mode = "sandbox";
          applyCaseToState(p);
          renderAll();
          if (typeof showToast === "function") showToast(p.note);
        }
        return;
      }

      const optBtn = e.target.closest("[data-ken-opt]");
      if (optBtn) {
        const key = optBtn.dataset.kenOpt;
        kState.opts[key] = !kState.opts[key];
        renderAll();
        return;
      }

      const ruleCard = e.target.closest("[data-ken-rulecard], [data-ken-focusrule]");
      if (ruleCard) {
        const num = Number(ruleCard.dataset.kenRulecard || ruleCard.dataset.kenFocusrule);
        if (num >= 1 && num <= 8) {
          kState.mode = "rules";
          kState.focusedRule = num;
          applyCaseToState(APPLEGATE_RULES[num - 1].demo);
          renderAll();
        }
        return;
      }

      if (e.target.closest("#ken-rule-prev")) {
        kState.focusedRule = kState.focusedRule <= 1 ? 8 : kState.focusedRule - 1;
        applyCaseToState(APPLEGATE_RULES[kState.focusedRule - 1].demo);
        renderAll();
        return;
      }
      if (e.target.closest("#ken-rule-next")) {
        kState.focusedRule = kState.focusedRule >= 8 ? 1 : kState.focusedRule + 1;
        applyCaseToState(APPLEGATE_RULES[kState.focusedRule - 1].demo);
        renderAll();
        return;
      }

      const qCls = e.target.closest("[data-ken-qcls]");
      if (qCls && !kState.quizSubmitted) {
        kState.quizPickClass = qCls.dataset.kenQcls;
        if (kState.quizPickClass === "Class IV") kState.quizPickMod = 0;
        renderAll();
        return;
      }

      const qMod = e.target.closest("[data-ken-qmod]");
      if (qMod && !kState.quizSubmitted) {
        kState.quizPickMod = Number(qMod.dataset.kenQmod);
        renderAll();
        return;
      }

      if (e.target.closest("#ken-quiz-submit") && !kState.quizSubmitted) {
        const res = evaluateArch(kState.states, kState.opts, false);
        const ok = kState.quizPickClass === res.cls && (res.cls === "Class IV" ? kState.quizPickMod === 0 : kState.quizPickMod === res.mod);
        kState.quizSubmitted = true;
        kState.quizAttempts += 1;
        if (ok) {
          kState.quizScore += 1;
          kState.quizStreak += 1;
          if (kState.quizStreak > kState.quizBest) {
            kState.quizBest = kState.quizStreak;
            try { localStorage.setItem("cbds_ken_best", String(kState.quizBest)); } catch (err) {}
          }
        } else {
          kState.quizStreak = 0;
        }
        renderAll();
        return;
      }

      if (e.target.closest("#ken-quiz-next")) {
        loadQuizCase((kState.quizIndex + 1) % QUIZ_BANK.length);
        return;
      }

      const oBtn = e.target.closest("[data-ken-oracle]");
      if (oBtn && window.CBDS) { CBDS.openInOracle({ topic: oBtn.getAttribute("data-ken-oracle") }); return; }

      const pBtn = e.target.closest("[data-ken-pdf]");
      if (pBtn && window.CBDS) { CBDS.toggleBundleTopic(pBtn.getAttribute("data-ken-pdf"), { scopeBadge: "Prosthodontics Lab" }); return; }
    });

    renderAll();
    if (typeof attachSpotlightListeners === "function") attachSpotlightListeners();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountKennedyLab);
  } else {
    mountKennedyLab();
  }
})();

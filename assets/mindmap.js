(function () {
  if (!document.getElementById("cbds-mm-styles")) {
    const st = document.createElement("style");
    st.id = "cbds-mm-styles";
    st.textContent = `#cbds-mindmap-card .mm-stage-wrap {
    position: relative;
    background: radial-gradient(ellipse 75% 60% at 50% 15%, rgba(200, 150, 46, 0.10), transparent 65%),
                linear-gradient(180deg, #0B1324 0%, #101B33 100%);
    border: 1.5px solid rgba(200, 150, 46, 0.42);
    border-radius: 18px;
    overflow: hidden;
    touch-action: none;
    user-select: none;
    min-height: 360px;
    height: 440px;
    box-shadow: 0 18px 42px -18px rgba(11, 19, 36, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.08);
  }
  #cbds-mindmap-card .mm-stage-wrap::before {
    content: "";
    position: absolute;
    inset: 0;
    pointer-events: none;
    background-image:
      linear-gradient(rgba(200, 150, 46, 0.06) 1px, transparent 1px),
      linear-gradient(90deg, rgba(56, 189, 248, 0.05) 1px, transparent 1px);
    background-size: 32px 32px;
  }
  #cbds-mindmap-card .mm-stage-wrap.mm-theme-light {
    background: radial-gradient(ellipse 75% 60% at 50% 15%, rgba(200, 150, 46, 0.12), transparent 65%),
                linear-gradient(180deg, #FFFDF9 0%, #F5EFE2 100%);
    border-color: rgba(184, 138, 42, 0.35);
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.9);
  }
  #cbds-mindmap-card .mm-viewport {
    width: 100%;
    height: 100%;
    cursor: grab;
    position: relative;
    z-index: 2;
    overflow: hidden;
  }
  #cbds-mindmap-card .mm-viewport:active {
    cursor: grabbing;
  }
  .mm-svg-layer {
    transform-origin: 0 0;
    will-change: transform;
  }
  .mm-node-g {
    cursor: pointer;
    transition: filter 0.2s ease;
  }
  .mm-node-g:hover {
    filter: drop-shadow(0 0 10px rgba(245, 223, 154, 0.65));
  }
  .mm-node-g.mm-active rect {
    stroke: #38BDF8 !important;
    stroke-width: 2.6 !important;
  }
  .mm-node-g.mm-masked .mm-leaf-text {
    filter: blur(5px);
    opacity: 0.45;
  }
  .mm-pill-active {
    background: linear-gradient(135deg, #DFBA57 0%, #C8962E 100%) !important;
    color: #0B1324 !important;
    border-color: #C8962E !important;
    font-weight: 800 !important;
    box-shadow: 0 6px 16px -6px rgba(184, 138, 42, 0.55);
  }
  /* Fullscreen Lightbox Overlay */
  #cbds-mm-fullscreen {
    position: fixed;
    inset: 0;
    z-index: 9998;
    background: rgba(11, 19, 36, 0.86);
    backdrop-filter: blur(10px);
    display: none;
    flex-direction: column;
    padding: 14px;
  }
  #cbds-mm-fullscreen.is-open {
    display: flex;
  }
  #cbds-mm-fullscreen .mm-fs-inner {
    flex: 1;
    display: flex;
    flex-direction: column;
    background: #FAF6EE;
    border: 1.5px solid rgba(200, 150, 46, 0.55);
    border-radius: 22px;
    overflow: hidden;
    box-shadow: 0 28px 70px rgba(0, 0, 0, 0.55);
  }
  #cbds-mm-fullscreen .mm-fs-stage {
    flex: 1;
    position: relative;
    background: linear-gradient(180deg, #0B1324 0%, #101B33 100%);
    overflow: hidden;
    touch-action: none;
  }`;
    document.head.appendChild(st);
  }

  // =========================================================================
  // 1. CURATED HIGH-YIELD BDS CLASSIFICATION FLOWCHARTS (TEXTBOOK GROUNDED)
  // =========================================================================
  const CURATED_FLOWCHARTS = [
    {
      id: "ameloblastoma",
      label: "Ameloblastoma (WHO Classification & Types)",
      keywords: ["ameloblastoma", "odontogenic tumor"],
      citation: "Shafer's Textbook of Oral Pathology & Neville's Oral Pathology",
      root: "Ameloblastoma",
      subtitle: "Benign Locally Aggressive Odontogenic Tumor",
      branches: [
        {
          title: "Clinical Types (WHO)",
          detail: "Classified into 4 primary clinicoradiographic variants guiding surgical margin planning.",
          children: [
            { title: "Conventional (Solid/Multicystic)", detail: "Most common (~85%). Aggressive local bone infiltration; high recurrence after simple curettage; requires resection with 1–1.5 cm margin." },
            { title: "Unicystic (Types 1, 2, 3)", detail: "Younger patients (~2nd decade). Luminal (Type 1) & Intraluminal (Type 2) respond to enucleation; Mural (Type 3) invades fibrous wall and behaves like conventional." },
            { title: "Peripheral (Extraosseous)", detail: "Confined to gingival/alveolar mucosa without bone invasion; indolent course with minimal recurrence." },
            { title: "Metastasizing", detail: "Histologically benign ameloblastoma that produces distant metastases (most commonly to lungs)." }
          ]
        },
        {
          title: "Histopathologic Subtypes",
          detail: "Six microscopic patterns; Follicular and Plexiform are most frequent. Subtype does not alter prognosis as much as clinical type.",
          children: [
            { title: "Follicular (Most Common)", detail: "Islands of odontogenic epithelium with tall columnar peripheral cells & central stellate reticulum–like core." },
            { title: "Plexiform", detail: "Anastomosing strands and cords of ameloblast-like cells with minimal stellate reticulum." },
            { title: "Acanthomatous & Granular Cell", detail: "Acanthomatous shows squamous metaplasia & keratin pearls; Granular cell shows eosinophilic lysosomal granules." },
            { title: "Desmoplastic & Basal Cell", detail: "Desmoplastic prefers anterior maxilla with mixed radiolucent-radiopaque appearance; Basal cell mimics basal cell carcinoma." }
          ]
        },
        {
          title: "Vickers–Gorlin Criteria",
          detail: "Classic histological hallmarks defining ameloblastic differentiation in peripheral epithelial cells.",
          children: [
            { title: "Hyperchromatic Nuclei", detail: "Tall columnar peripheral cells showing darkly staining nuclei." },
            { title: "Reverse Polarization", detail: "Nuclei move away from the basement membrane toward the opposite pole." },
            { title: "Subnuclear Vacuolization", detail: "Clear cytoplasmic vacuoles form between the nucleus and the basement membrane." }
          ]
        },
        {
          title: "Radiographic & Management",
          detail: "80% occur in posterior mandible (molar–ramus region).",
          children: [
            { title: "Soap-Bubble / Honeycomb", detail: "Classic multilocular radiolucency with buccolingual cortical expansion & knife-edge root resorption." },
            { title: "Marginal / Segmental Resection", detail: "1–1.5 cm safety margin beyond radiographic border for conventional & mural unicystic types." }
          ]
        }
      ]
    },
    {
      id: "gvblack",
      label: "G.V. Black's Caries Classification (Classes I–VI)",
      keywords: ["g.v. black", "gv black", "black's classification", "dental caries", "cavity preparation", "class ii"],
      citation: "Sturdevant's Art & Science of Operative Dentistry",
      root: "G.V. Black's Classification",
      subtitle: "Anatomic Classification of Carious Lesions & Cavities",
      branches: [
        {
          title: "Class I (Pit & Fissure)",
          detail: "Affects developmental pits and fissures across posterior and select anterior surfaces.",
          children: [
            { title: "Occlusal Surfaces", detail: "Occlusal pits and fissures of all premolars and molars." },
            { title: "Buccal / Lingual Molars", detail: "Occlusal two-thirds of buccal pits (mandibular molars) & lingual grooves (maxillary molars)." },
            { title: "Palatal Pits of Incisors", detail: "Lingual/palatal pits of maxillary incisors (especially lateral incisors)." }
          ]
        },
        {
          title: "Class II (Posterior Proximal)",
          detail: "Proximal (mesial or distal) surfaces of premolars and molars.",
          children: [
            { title: "MO / DO / MOD Cavities", detail: "Requires matrix band, retainer, and wedge to restore tight interproximal contact & contour." },
            { title: "Gingival Seat & Axial Wall", detail: "Clearance of proximal contact and beveling of axiopulpal line angle to reduce stress." }
          ]
        },
        {
          title: "Class III & Class IV (Anterior Proximal)",
          detail: "Distinguished clinically by whether the incisal angle is preserved or involved.",
          children: [
            { title: "Class III — No Incisal Angle", detail: "Proximal surface of incisors/canines WITHOUT involving the incisal edge or angle." },
            { title: "Class IV — Involves Incisal Angle", detail: "Proximal surface of anterior teeth INCLUDING the incisal angle; demands enhanced enamel bevel & retention." }
          ]
        },
        {
          title: "Class V & Class VI (Simon)",
          detail: "Smooth cervical lesions and incisal/cuspal wear sites.",
          children: [
            { title: "Class V — Gingival 1/3", detail: "Cervical one-third of facial or lingual surfaces of ALL teeth (caries, abrasion, abfraction, erosion)." },
            { title: "Class VI — W.J. Simon", detail: "Added later by Simon: Incisal edges of anterior teeth and cusp tips of posterior teeth." }
          ]
        }
      ]
    },
    {
      id: "kennedy",
      label: "Kennedy's RPD Classification & Applegate's Rules",
      keywords: ["kennedy", "partially edentulous", "applegate", "removable partial", "rpd"],
      citation: "McCracken's Removable Partial Prosthodontics",
      root: "Kennedy's Classification",
      subtitle: "Partially Edentulous Arches (Dr. Edward Kennedy, 1925)",
      branches: [
        {
          title: "Class I & Class II (Distal Extension)",
          detail: "Tooth- and mucosa-supported (free-end saddle) arches requiring indirect retention.",
          children: [
            { title: "Class I — Bilateral Free-End", detail: "Bilateral edentulous areas located posterior to the remaining natural teeth (most common in mandible)." },
            { title: "Class II — Unilateral Free-End", detail: "Single unilateral edentulous area located posterior to the remaining natural teeth." }
          ]
        },
        {
          title: "Class III & Class IV (Bounded)",
          detail: "Bounded by natural abutment teeth; Class IV crosses the anterior midline.",
          children: [
            { title: "Class III — Tooth-Bounded", detail: "Unilateral edentulous space with natural teeth remaining both anterior and posterior to it." },
            { title: "Class IV — Anterior Midline", detail: "Single bilateral edentulous area crossing the midline anterior to remaining teeth; NO modification spaces allowed." }
          ]
        },
        {
          title: "Applegate's Core Rules (1–4)",
          detail: "Clinical rules ensuring consistent classification after treatment planning.",
          children: [
            { title: "Rule 1: After Extractions", detail: "Classification always follows, rather than precedes, any extractions that alter the arch." },
            { title: "Rules 2–4: 3rd & 2nd Molars", detail: "Missing 3rd molars not replaced are ignored; present 3rd molars used as abutments are counted; missing 2nd molars not replaced are ignored." }
          ]
        },
        {
          title: "Applegate's Governing Rules (5–8)",
          detail: "Determines primary class and modification numbers.",
          children: [
            { title: "Rule 5: Most Posterior Governs", detail: "The most posterior edentulous area ALWAYS determines the primary Kennedy class." },
            { title: "Rules 6–8: Modifications", detail: "Additional spaces are numbered by count (not extent); Class IV can NEVER have modification areas." }
          ]
        }
      ]
    },
    {
      id: "angle",
      label: "Angle's Classification of Malocclusion",
      keywords: ["angle's classification", "malocclusion", "class ii div", "orthodontic classification"],
      citation: "Proffit's Contemporary Orthodontics & Bhalajhi",
      root: "Angle's Classification",
      subtitle: "Based on First Permanent Molar Relationship (1899)",
      branches: [
        {
          title: "Class I (Neutrocclusion)",
          detail: "Normal anteroposterior molar relation; malocclusion confined to anterior teeth/arch length.",
          children: [
            { title: "Molar Key", detail: "Mesiobuccal (MB) cusp of maxillary 1st molar occludes in the buccal groove of mandibular 1st molar." },
            { title: "Dewey's Modifications (1–5)", detail: "1: Crowded anteriors; 2: Proclined maxillary incisors; 3: Anterior crossbite; 4: Posterior crossbite; 5: Mesial drift of molars." }
          ]
        },
        {
          title: "Class II (Distocclusion)",
          detail: "Mandibular 1st molar is positioned distally relative to maxillary 1st molar.",
          children: [
            { title: "Division 1", detail: "Proclined maxillary incisors, increased overjet, deep overbite, narrow V-shaped upper arch, convex profile." },
            { title: "Division 2", detail: "Retroclined maxillary central incisors with proclined/overlapped lateral incisors, deep bite, minimal overjet." },
            { title: "Class II Subdivision", detail: "Class II molar relationship on one side and Class I on the opposite side." }
          ]
        },
        {
          title: "Class III (Mesiocclusion)",
          detail: "Mandibular 1st molar is positioned mesially relative to maxillary 1st molar.",
          children: [
            { title: "True Skeletal Class III", detail: "Mandibular prognathism and/or maxillary retrognathism; concave profile; reverse overjet." },
            { title: "Pseudo (Postural) Class III", detail: "Functional forward shift of mandible on closure due to occlusal interference; can achieve edge-to-edge in centric relation." }
          ]
        }
      ]
    },
    {
      id: "lefort",
      label: "Le Fort Midfacial Fractures (I, II & III)",
      keywords: ["le fort", "lefort", "maxillofacial trauma", "midface fracture", "guerin"],
      citation: "Neelima Malik's Oral & Maxillofacial Surgery",
      root: "Le Fort Midface Fractures",
      subtitle: "Horizontal, Pyramidal & Craniofacial Dysjunction",
      branches: [
        {
          title: "Le Fort I (Guerin / Floating Palate)",
          detail: "Low-level horizontal fracture separating the maxillary dentoalveolar segment.",
          children: [
            { title: "Fracture Line", detail: "Pyriform aperture → above tooth apices → zygomatic buttress → lower third of pterygoid plates." },
            { title: "Hallmark Signs", detail: "Guerin's sign (ecchymosis over greater palatine foramen), cracked-pot percussion sound, anterior open bite, mobile palate." }
          ]
        },
        {
          title: "Le Fort II (Pyramidal Fracture)",
          detail: "Subzygomatic pyramidal separation of central midface.",
          children: [
            { title: "Fracture Line", detail: "Nasofrontal suture → lacrimal bone → medial/inferior orbital rim → infraorbital foramen → zygomaticomaxillary suture → pterygoid plates." },
            { title: "Hallmark Signs", detail: "Bilateral circumorbital ecchymosis (raccoon eyes), step deformity at infraorbital rim, infraorbital nerve paresthesia, CSF rhinorrhea." }
          ]
        },
        {
          title: "Le Fort III (Craniofacial Dysjunction)",
          detail: "Complete separation of the entire facial skeleton from the cranial base.",
          children: [
            { title: "Fracture Line", detail: "Nasofrontal suture → medial orbital wall → inferior orbital fissure → lateral orbital wall (frontozygomatic suture) → zygomatic arch → pterygoid root." },
            { title: "Hallmark Signs", detail: "Dish-face deformity, panda facies, hooding of eyes, Battle's sign / CSF otorrhea or rhinorrhea, severe airway compromise risk." }
          ]
        }
      ]
    },
    {
      id: "aap2017",
      label: "2017 AAP/EFP Periodontal Classification",
      keywords: ["2017 aap", "periodontal classification", "periodontitis", "staging and grading"],
      citation: "Newman & Carranza's Clinical Periodontology",
      root: "2017 AAP/EFP Classification",
      subtitle: "Staging (Severity/Complexity) & Grading (Progression)",
      branches: [
        {
          title: "Periodontitis Stages (I–IV)",
          detail: "Defined by worst interdental Clinical Attachment Loss (CAL), radiographic bone loss, and tooth loss.",
          children: [
            { title: "Stage I (Initial)", detail: "CAL 1–2 mm; bone loss <15% (coronal third); no tooth loss due to periodontitis; max PPD ≤4 mm." },
            { title: "Stage II (Moderate)", detail: "CAL 3–4 mm; bone loss 15–33% (coronal third); no tooth loss; max PPD ≤5 mm." },
            { title: "Stage III (Severe)", detail: "CAL ≥5 mm; bone loss to middle/apical third; ≤4 teeth lost; PPD ≥6 mm; Class II/III furcation." },
            { title: "Stage IV (Advanced)", detail: "CAL ≥5 mm + ≥5 teeth lost + masticatory dysfunction / bite collapse / <20 remaining teeth." }
          ]
        },
        {
          title: "Periodontitis Grades (A–C)",
          detail: "Predicts rate of progression and modifies risk via smoking and HbA1c.",
          children: [
            { title: "Grade A (Slow)", detail: "% bone loss/age <0.25; heavy biofilm with low destruction; non-smoker, normoglycemic." },
            { title: "Grade B (Moderate)", detail: "% bone loss/age 0.25–1.0; <10 cigarettes/day; HbA1c <7.0% in diabetics." },
            { title: "Grade C (Rapid)", detail: "% bone loss/age >1.0; ≥10 cigarettes/day; HbA1c ≥7.0%; early onset / rapid bone loss." }
          ]
        },
        {
          title: "Other Major Categories",
          detail: "Replaces the 1999 Chronic vs. Aggressive division.",
          children: [
            { title: "Health & Gingivitis", detail: "Intact vs. reduced periodontium; dental biofilm-induced vs. non-biofilm-induced gingival diseases." },
            { title: "Necrotizing & Systemic", detail: "Necrotizing periodontal diseases (NUG/NUP) & periodontitis as a manifestation of systemic disease." },
            { title: "Peri-Implant Diseases", detail: "Peri-implant health, peri-implant mucositis (reversible), and peri-implantitis (progressive bone loss)." }
          ]
        }
      ]
    },
    {
      id: "odontogenesis",
      label: "Stages of Tooth Development (Odontogenesis)",
      keywords: ["tooth development", "odontogenesis", "bud stage", "cap stage", "bell stage"],
      citation: "Orban's Oral Histology & Ten Cate's Oral Histology",
      root: "Stages of Tooth Development",
      subtitle: "Morphological & Physiological Progression",
      branches: [
        {
          title: "Initiation & Bud Stage",
          detail: "Begins at ~6th week of intrauterine life from primary epithelial band → dental lamina.",
          children: [
            { title: "Bud Stage (8th wk IUL)", detail: "10 localized epithelial swellings per arch surrounded by condensing ectomesenchyme." },
            { title: "Disturbances", detail: "Failure causes Anodontia / Hypodontia; excessive budding causes Supernumerary teeth (Mesiodens)." }
          ]
        },
        {
          title: "Cap Stage (9–10th wk IUL)",
          detail: "Proliferation and unequal growth create a cap-shaped enamel organ.",
          children: [
            { title: "3 Formative Structures", detail: "Enamel Organ (ectodermal → enamel), Dental Papilla (ectomesenchymal → dentin & pulp), Dental Sac (→ cementum, PDL, alveolar bone)." },
            { title: "Enamel Knot", detail: "Transient signaling center (BMP, FGF, Shh) controlling cusp morphogenesis." }
          ]
        },
        {
          title: "Early & Advanced Bell Stage",
          detail: "Histodifferentiation and morphodifferentiation define crown shape and hard tissue cells.",
          children: [
            { title: "4 Layers of Enamel Organ", detail: "Inner Enamel Epithelium (→ ameloblasts), Stratum Intermedium (alkaline phosphatase), Stellate Reticulum, Outer Enamel Epithelium." },
            { title: "Reciprocal Induction", detail: "IEE induces odontoblasts → first layer of predentin forms → induces ameloblasts to secrete enamel matrix." },
            { title: "HERS (Root Formation)", detail: "Cervical loop (IEE + OEE without SR/SI) forms Hertwig's Epithelial Root Sheath mapping root number and shape." }
          ]
        }
      ]
    },
    {
      id: "local_anesthetics",
      label: "Local Anesthetics Classification & Mechanism",
      keywords: ["local anesthetic", "lignocaine", "lidocaine", "articaine", "malamed", "ester", "amide"],
      citation: "K.D. Tripathi & Malamed's Handbook of Local Anesthesia",
      root: "Local Anesthetics",
      subtitle: "Chemistry, Mechanism & Clinical Pharmacology",
      branches: [
        {
          title: "Esters (Single 'i' in Name)",
          detail: "Hydrolyzed rapidly in plasma by pseudocholinesterase; higher allergic potential via PABA metabolite.",
          children: [
            { title: "Benzoic Acid Esters", detail: "Cocaine (only natural vasoconstrictor), Benzocaine (topical only — poor water solubility)." },
            { title: "PABA Esters", detail: "Procaine (short-acting), Tetracaine (potent topical), Propoxycaine." }
          ]
        },
        {
          title: "Amides (Two 'i's in Name)",
          detail: "Metabolized primarily in the liver (Articaine also in plasma); gold standard in modern dentistry.",
          children: [
            { title: "Lidocaine (Lignocaine 2%)", detail: "Gold standard amide; MRD 7 mg/kg with epinephrine (max 500 mg) or 4.4 mg/kg plain (max 300 mg)." },
            { title: "Articaine (4%) & Mepivacaine", detail: "Articaine has thiophene ring (superior bone diffusion); Mepivacaine 3% plain has minimal vasodilation." },
            { title: "Bupivacaine (0.5%) & Prilocaine", detail: "Bupivacaine provides long-duration post-op analgesia (cardiotoxic); Prilocaine risk of methemoglobinemia." }
          ]
        },
        {
          title: "Mechanism & Nerve Blockade",
          detail: "Reversibly blocks voltage-gated Na+ channels from the intracellular side.",
          children: [
            { title: "Henderson–Hasselbalch", detail: "Uncharged base (RN) crosses lipid nerve membrane; ionized cation (RNH+) binds inside Na+ channel. Acidic pus lowers RN → reduced efficacy." },
            { title: "Order of Blockade", detail: "Autonomic (B) → Pain/Temp (A-delta, C) → Touch/Pressure (A-beta) → Motor (A-alpha)." }
          ]
        }
      ]
    },
    {
      id: "coagulation",
      label: "Coagulation Cascade (Intrinsic, Extrinsic & Common)",
      keywords: ["coagulation", "clotting", "hemostasis", "bleeding disorder", "hemophilia"],
      citation: "Sembulingam Physiology & Harsh Mohan Pathology",
      root: "Coagulation Cascade",
      subtitle: "Secondary Hemostasis & Laboratory Tests",
      branches: [
        {
          title: "Intrinsic Pathway (aPTT)",
          detail: "Triggered by contact with negatively charged subendothelial collagen; slower (minutes).",
          children: [
            { title: "Contact & Activation", detail: "Factor XII → XIIa → activates Factor XI → XIa → activates Factor IX → IXa (requires Ca2+)." },
            { title: "Tenase Complex", detail: "Factor IXa + Factor VIIIa + Ca2+ + Platelet PF3 activates Factor X → Xa. (Deficiency of VIII = Hemophilia A; IX = Hemophilia B)." }
          ]
        },
        {
          title: "Extrinsic Pathway (PT / INR)",
          detail: "Triggered rapidly (seconds) by Tissue Factor (Factor III / Thromboplastin) from injured tissue.",
          children: [
            { title: "TF–VIIa Complex", detail: "Tissue Factor + Factor VIIa + Ca2+ directly activates Factor X → Xa." },
            { title: "Warfarin Monitoring", detail: "Monitors Vitamin K–dependent factors (II, VII, IX, X); safe dental extraction generally at INR ≤3.0–3.5." }
          ]
        },
        {
          title: "Common Pathway (TT)",
          detail: "Converges at Factor Xa to form a stabilized insoluble fibrin meshwork.",
          children: [
            { title: "Prothrombinase Complex", detail: "Factor Xa + Factor Va + Ca2+ + PF3 converts Prothrombin (II) → Thrombin (IIa)." },
            { title: "Fibrin Cross-Linking", detail: "Thrombin converts Fibrinogen (I) → Fibrin monomers → Factor XIIIa cross-links into stable fibrin clot." }
          ]
        }
      ]
    },
    {
      id: "impaction",
      label: "Impacted 3rd Molar (Winter's & Pell–Gregory)",
      keywords: ["winter's", "pell-gregory", "pell and gregory", "impaction", "impacted third molar"],
      citation: "Neelima Malik & Peterson's Oral Surgery",
      root: "Mandibular 3rd Molar Impaction",
      subtitle: "Radiographic Assessment & Difficulty Index",
      branches: [
        {
          title: "Winter's Classification (Angulation)",
          detail: "Based on long axis of 3rd molar relative to long axis of 2nd molar.",
          children: [
            { title: "Mesioangular (Most Common ~43%)", detail: "Crown tilted mesially toward 2nd molar; generally easiest surgical elevation." },
            { title: "Vertical & Horizontal", detail: "Vertical (~38%) parallel to 2nd molar; Horizontal (~3%) perpendicular requiring tooth sectioning." },
            { title: "Distoangular (Most Difficult)", detail: "Crown tilted distally into ascending ramus; withdrawal path faces ramus bone." }
          ]
        },
        {
          title: "Pell & Gregory — Depth (A, B, C)",
          detail: "Vertical relation to the occlusal plane & CEJ of adjacent 2nd molar.",
          children: [
            { title: "Position A", detail: "Highest part of impacted tooth is at or above the occlusal plane of 2nd molar." },
            { title: "Position B", detail: "Highest part lies between the occlusal plane and the cervical line (CEJ) of 2nd molar." },
            { title: "Position C", detail: "Highest part is BELOW the cervical line (CEJ) of 2nd molar (deepest & most difficult)." }
          ]
        },
        {
          title: "Pell & Gregory — Ramus (I, II, III)",
          detail: "Available space between distal of 2nd molar and anterior border of ramus.",
          children: [
            { title: "Class I", detail: "Sufficient space to accommodate full mesiodistal width of 3rd molar crown." },
            { title: "Class II", detail: "Space is LESS than mesiodistal width of crown (partial ramus overlap)." },
            { title: "Class III", detail: "All or almost all of 3rd molar lies INSIDE the ascending ramus of mandible." }
          ]
        }
      ]
    },
    {
      id: "odontogenic_cysts",
      label: "Odontogenic Cysts (Developmental vs. Inflammatory)",
      keywords: ["odontogenic cyst", "odontogenic keratocyst", "okc", "dentigerous cyst", "radicular cyst"],
      citation: "Shafer's & Neville's Oral Pathology",
      root: "Odontogenic Cysts",
      subtitle: "Epithelial-Lined Pathologic Cavities of Jaws",
      branches: [
        {
          title: "Developmental Cysts",
          detail: "Arise from odontogenic epithelial remnants without an inflammatory trigger.",
          children: [
            { title: "Dentigerous (Follicular) Cyst", detail: "Most common developmental cyst; encloses crown of an unerupted tooth attached at CEJ (reduced enamel epithelium)." },
            { title: "Odontogenic Keratocyst (OKC)", detail: "Cell rests of Serres; anteroposterior marrow growth, corrugated parakeratinized 6–8 cell lining, tombstone basal cells, high recurrence; Gorlin–Goltz syndrome." },
            { title: "Lateral Periodontal & Gingival", detail: "Rests of dental lamina; botryoid variant is multilocular; Bohn's nodules / Epstein pearls in newborns." }
          ]
        },
        {
          title: "Inflammatory Cysts",
          detail: "Triggered by pulpal necrosis or pericoronal inflammation stimulating cell rests of Malassez.",
          children: [
            { title: "Radicular (Periapical) Cyst", detail: "MOST COMMON jaw cyst overall (~60%); non-vital tooth apex; Rushton hyaline bodies & cholesterol clefts." },
            { title: "Residual & Paradental Cyst", detail: "Residual remains after extraction of offending tooth; Paradental arises buccal/distal to partially erupted mandibular 3rd molar." }
          ]
        }
      ]
    },
    {
      id: "pulp_therapy",
      label: "Primary Tooth Pulp Therapy Decision Tree",
      keywords: ["pulpotomy", "pulpectomy", "pulp therapy", "primary tooth pulp", "vital pulp"],
      citation: "McDonald & Avery / Shobha Tandon Pediatric Dentistry",
      root: "Pediatric Pulp Therapy",
      subtitle: "Vital vs. Non-Vital Primary Tooth Protocols",
      branches: [
        {
          title: "Vital — No Pulp Exposure",
          detail: "Normal pulp or reversible pulpitis with deep caries.",
          children: [
            { title: "Indirect Pulp Capping (IPC)", detail: "Leave deepest thin layer of affected dentin over pulp; place Calcium Hydroxide / MTA / RMGIC to stimulate tertiary dentin." }
          ]
        },
        {
          title: "Vital — Mechanical / Caries Exposure",
          detail: "Radicular pulp remains healthy without spontaneous pain or furcation radiolucency.",
          children: [
            { title: "Direct Pulp Capping (DPC)", detail: "Limited in primary teeth to pinpoint mechanical exposure (<1 mm) with no caries contamination." },
            { title: "Pulpotomy (Coronal Removal)", detail: "Remove inflamed coronal pulp; dress radicular stumps with MTA / Biodentine (gold standard), Ferric Sulfate, or Formocresol; restore with Stainless Steel Crown." }
          ]
        },
        {
          title: "Non-Vital / Irreversible Pulpitis",
          detail: "Spontaneous nocturnal pain, sinus tract, mobility, or furcation radiolucency.",
          children: [
            { title: "Pulpectomy (Complete Removal)", detail: "Extirpate coronal & radicular pulp; obturate with RESORBABLE paste (ZOE, Metapex/Vitapex — iodoform + Ca(OH)2)." },
            { title: "Extraction + Space Maintainer", detail: "Indicated if internal/external resorption >1/3 root length, non-restorable crown, or perforated furcation." }
          ]
        }
      ]
    }
  ];

  // =========================================================================
  // 2. UNIVERSAL TOPIC-TO-TREE PARSER (WORKS FOR ANY ORACLE RESULT)
  // =========================================================================
  function cleanStr(s) {
    return String(s || "").replace(/<[^>]*>/g, "").replace(/\*\*/g, "").trim();
  }

  function truncate(s, maxLen) {
    const str = cleanStr(s);
    return str.length > maxLen ? str.slice(0, maxLen - 1).trim() + "…" : str;
  }

  function findMatchingCurated(data) {
    if (!data || !data.title) return null;
    const hay = `${data.title} ${data.subject || ""}`.toLowerCase();
    for (const item of CURATED_FLOWCHARTS) {
      if (item.keywords.some((kw) => hay.includes(kw))) return item;
    }
    return null;
  }

  function parseDynamicMindMap(data) {
    const title = cleanStr(data.title || "BDS Study Map");
    const subtitle = [data.year, data.subject].filter(Boolean).join(" • ") || "Textbook Study Map";
    const citation = (data.sources || []).slice(0, 2).join(" • ") || "Standard BDS Textbooks";
    const branches = [];

    const pts = Array.isArray(data.examPoints) ? data.examPoints : [];
    pts.slice(0, 6).forEach((rawPt, idx) => {
      const txt = cleanStr(rawPt);
      if (!txt) return;
      const lines = txt.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      const first = lines[0] || "";
      const subLines = lines.slice(1);
      const cIdx = first.indexOf(":");
      let bTitle = cIdx > 0 && cIdx < 52 ? first.slice(0, cIdx).trim() : `Key Concept ${idx + 1}`;
      let bBody = cIdx > 0 && cIdx < 52 ? first.slice(cIdx + 1).trim() : first;

      const children = [];
      if (subLines.length > 0) {
        subLines.slice(0, 4).forEach((sl) => {
          const cleanSl = sl.replace(/^[\s•\-\*]+/, "").trim();
          const sc = cleanSl.indexOf(":");
          children.push({
            title: sc > 0 && sc < 44 ? cleanSl.slice(0, sc).trim() : truncate(cleanSl, 38),
            detail: cleanSl
          });
        });
      } else if (bBody) {
        const parts = bBody.split(/;|\.\s+(?=[A-Z])/).map((p) => p.trim()).filter((p) => p.length > 4);
        if (parts.length > 1) {
          parts.slice(0, 4).forEach((p) => {
            const pc = p.indexOf(":");
            children.push({
              title: pc > 0 && pc < 42 ? p.slice(0, pc).trim() : truncate(p, 38),
              detail: p
            });
          });
        } else {
          const commas = bBody.split(/,\s+(?=[A-Za-z])/).map((c) => c.trim()).filter((c) => c.length > 2);
          if (commas.length >= 3 && commas.length <= 6 && bBody.length < 220) {
            commas.slice(0, 4).forEach((c) => children.push({ title: truncate(c, 36), detail: `${bTitle}: ${bBody}` }));
          } else {
            children.push({ title: truncate(bBody, 40), detail: bBody });
          }
        }
      }

      branches.push({
        title: truncate(bTitle, 32),
        detail: [bBody, ...subLines].filter(Boolean).join(" — "),
        children: children.length ? children : [{ title: truncate(bBody || bTitle, 38), detail: txt }]
      });
    });

    const vivas = Array.isArray(data.vivaPearls) ? data.vivaPearls : [];
    if (vivas.length > 0 && branches.length < 6) {
      branches.push({
        title: "Viva & Clinical Pearls",
        detail: "High-yield viva voce takeaways and examiner favorites for this topic.",
        children: vivas.slice(0, 3).map((v) => {
          const cv = cleanStr(v);
          const qMatch = cv.match(/^Q\s*:\s*(.*?)(?:\s*[—\-]?\s*A\s*:\s*(.*))?$/i);
          return {
            title: truncate(qMatch ? qMatch[1] : cv, 38),
            detail: cv
          };
        })
      });
    }

    if (branches.length === 0) {
      branches.push({
        title: "Concept Summary",
        detail: cleanStr(data.overview || title),
        children: [{ title: truncate(data.overview || "Review textbook notes", 40), detail: cleanStr(data.overview || "") }]
      });
    }

    return {
      id: "dynamic",
      label: `${title} (Live Mind-Map)`,
      citation,
      root: truncate(title, 34),
      subtitle: truncate(subtitle, 54),
      branches
    };
  }
// =========================================================================
  // 3. STATE & PURE VECTOR SVG LAYOUT ENGINE (FLOWCHART + RADIAL MIND-MAP)
  // =========================================================================
  const mmState = {
    layout: "flowchart",     // "flowchart" | "mindmap"
    sourceMode: "auto",      // "auto" | "dynamic" | curated.id
    darkStage: true,
    blurRecall: false,
    includeInPdf: true,
    collapsed: {},           // { branchIdx: true }
    revealedLeaves: {},      // { "bIdx-cIdx": true }
    selectedNode: null,      // { title, detail, tier }
    zoom: 1,
    panX: 0,
    panY: 0,
    activeTree: null,
    lastDataTitle: ""
  };

  const BRANCH_PALETTE = [
    { stroke: "#D4AF37", fillDark: "#1B2338", fillLight: "#FEF9E7", textDark: "#F5DF9A", textLight: "#7C5308", badge: "#C8962E" },
    { stroke: "#38BDF8", fillDark: "#10253B", fillLight: "#EFF8FF", textDark: "#BAE6FD", textLight: "#0369A1", badge: "#0284C7" },
    { stroke: "#34D399", fillDark: "#0F2929", fillLight: "#ECFDF5", textDark: "#A7F3D0", textLight: "#047857", badge: "#059669" },
    { stroke: "#F59E0B", fillDark: "#2A2018", fillLight: "#FFFBEB", textDark: "#FDE68A", textLight: "#92400E", badge: "#D97706" },
    { stroke: "#A78BFA", fillDark: "#1F1D3A", fillLight: "#F5F3FF", textDark: "#DDD6FE", textLight: "#5B21B6", badge: "#7C3AED" },
    { stroke: "#FB7185", fillDark: "#2B1824", fillLight: "#FFF1F2", textDark: "#FECDD3", textLight: "#9F1239", badge: "#E11D48" }
  ];

  function escXml(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&apos;");
  }

  function wrapSvgLines(str, maxChars, maxLines) {
    const words = String(str || "").split(/\s+/).filter(Boolean);
    const lines = [];
    let cur = "";
    for (const w of words) {
      const test = cur ? cur + " " + w : w;
      if (test.length <= maxChars) {
        cur = test;
      } else {
        if (cur) lines.push(cur);
        cur = w.length > maxChars ? w.slice(0, maxChars - 1) + "…" : w;
        if (lines.length >= maxLines - 1) break;
      }
    }
    if (cur && lines.length < maxLines) lines.push(cur);
    if (lines.length === maxLines && words.join(" ").length > lines.join(" ").length + 3) {
      lines[maxLines - 1] = lines[maxLines - 1].slice(0, Math.max(4, maxChars - 1)) + "…";
    }
    return lines.length ? lines : [""];
  }

  function buildFlowchartSvg(tree, opts) {
    const isDark = opts.isDark !== false;
    const forExport = Boolean(opts.forExport);
    const branches = tree.branches || [];
    const colW = 212;
    const gapX = 18;
    const nCols = Math.max(1, branches.length);
    const totalW = Math.max(920, nCols * colW + (nCols - 1) * gapX + 80);
    const startX = (totalW - (nCols * colW + (nCols - 1) * gapX)) / 2;

    const rootW = 340, rootH = 66, rootX = totalW / 2 - rootW / 2, rootY = 26;
    const branchY = 132, branchH = 50;
    const leafStartY = 210, leafH = 48, leafGapY = 12;

    let maxBottom = branchY + branchH + 46;
    branches.forEach((b, bIdx) => {
      const isCol = !forExport && Boolean(mmState.collapsed[bIdx]);
      const count = isCol ? 0 : (b.children || []).length;
      const bottom = count > 0 ? leafStartY + count * (leafH + leafGapY) + 24 : branchY + branchH + 46;
      if (bottom > maxBottom) maxBottom = bottom;
    });
    const totalH = Math.max(460, maxBottom);

    const bgRect = forExport
      ? `<rect width="${totalW}" height="${totalH}" rx="16" fill="${isDark ? "#0B1324" : "#FAF6EE"}" />`
      : "";
    const connCol = isDark ? "rgba(212,175,55,0.55)" : "rgba(154,107,18,0.55)";
    const rootFill = isDark ? "#13203B" : "#0F1C36";
    const leafFill = isDark ? "#0E172B" : "#FFFDF9";
    const leafText = isDark ? "#E2E8F0" : "#1E293B";
    const subCol = isDark ? "#94A3B8" : "#CBD5E1";

    let svgBody = bgRect;

    // Root Node
    const rootLines = wrapSvgLines(tree.root, 30, 2);
    svgBody += `
      <g class="mm-node-g" data-mm-node="root">
        <rect x="${rootX}" y="${rootY}" width="${rootW}" height="${rootH}" rx="14" fill="${rootFill}" stroke="#D4AF37" stroke-width="2.4" />
        <text x="${totalW / 2}" y="${rootY + (rootLines.length === 1 ? 30 : 24)}" text-anchor="middle" fill="#F5DF9A" font-family="Cinzel, Georgia, serif" font-size="16" font-weight="700">${escXml(rootLines[0])}</text>
        ${rootLines[1] ? `<text x="${totalW / 2}" y="${rootY + 42}" text-anchor="middle" fill="#F5DF9A" font-family="Cinzel, Georgia, serif" font-size="15" font-weight="700">${escXml(rootLines[1])}</text>` : ""}
        <text x="${totalW / 2}" y="${rootY + rootH - 10}" text-anchor="middle" fill="${subCol}" font-family="Plus Jakarta Sans, sans-serif" font-size="10.5">${escXml(truncate(tree.subtitle || "", 50))}</text>
      </g>
    `;

    const trunkMidY = rootY + rootH + 18;
    // Trunk stem from root
    svgBody += `<path d="M ${totalW / 2} ${rootY + rootH} L ${totalW / 2} ${trunkMidY}" fill="none" stroke="${connCol}" stroke-width="2" />`;
    if (nCols > 1) {
      const firstCx = startX + colW / 2;
      const lastCx = startX + (nCols - 1) * (colW + gapX) + colW / 2;
      svgBody += `<path d="M ${firstCx} ${trunkMidY} L ${lastCx} ${trunkMidY}" fill="none" stroke="${connCol}" stroke-width="2" />`;
    }

    // Branches + Leaf Nodes
    branches.forEach((b, bIdx) => {
      const pal = BRANCH_PALETTE[bIdx % BRANCH_PALETTE.length];
      const bx = startX + bIdx * (colW + gapX);
      const bcx = bx + colW / 2;
      const isCol = !forExport && Boolean(mmState.collapsed[bIdx]);
      const bLines = wrapSvgLines(b.title, 22, 2);

      // Connector down to branch
      svgBody += `<path d="M ${bcx} ${trunkMidY} L ${bcx} ${branchY}" fill="none" stroke="${pal.stroke}" stroke-width="2" stroke-opacity="0.85" />`;

      // Branch box
      svgBody += `
        <g class="mm-node-g" data-mm-node="b-${bIdx}">
          <rect x="${bx}" y="${branchY}" width="${colW}" height="${branchH}" rx="12" fill="${isDark ? pal.fillDark : pal.fillLight}" stroke="${pal.stroke}" stroke-width="1.9" />
          <text x="${bcx}" y="${branchY + (bLines.length === 1 ? 29 : 22)}" text-anchor="middle" fill="${isDark ? pal.textDark : pal.textLight}" font-family="Plus Jakarta Sans, sans-serif" font-size="12" font-weight="800">${escXml(bLines[0])}</text>
          ${bLines[1] ? `<text x="${bcx}" y="${branchY + 37}" text-anchor="middle" fill="${isDark ? pal.textDark : pal.textLight}" font-family="Plus Jakarta Sans, sans-serif" font-size="11.5" font-weight="700">${escXml(bLines[1])}</text>` : ""}
          ${!forExport ? `<g data-mm-toggle="${bIdx}" style="cursor:pointer;"><circle cx="${bx + colW - 12}" cy="${branchY + 12}" r="8.5" fill="${pal.badge}" /><text x="${bx + colW - 12}" y="${branchY + 15.5}" text-anchor="middle" fill="#FFFFFF" font-family="monospace" font-size="11" font-weight="800">${isCol ? "+" : "−"}</text></g>` : ""}
        </g>
      `;

      const kids = isCol ? [] : (b.children || []);
      if (kids.length > 0) {
        const spineX = bx + 14;
        const lastLeafCy = leafStartY + (kids.length - 1) * (leafH + leafGapY) + leafH / 2;
        svgBody += `<path d="M ${spineX} ${branchY + branchH} L ${spineX} ${lastLeafCy}" fill="none" stroke="${pal.stroke}" stroke-width="1.5" stroke-opacity="0.65" />`;

        kids.forEach((child, cIdx) => {
          const lx = bx + 24;
          const lw = colW - 24;
          const ly = leafStartY + cIdx * (leafH + leafGapY);
          const lcy = ly + leafH / 2;
          const lLines = wrapSvgLines(child.title, 22, 2);
          const leafKey = `${bIdx}-${cIdx}`;
          const isMasked = !forExport && mmState.blurRecall && !mmState.revealedLeaves[leafKey];

          svgBody += `<path d="M ${spineX} ${lcy} L ${lx} ${lcy}" fill="none" stroke="${pal.stroke}" stroke-width="1.5" stroke-opacity="0.65" />`;
          svgBody += `
            <g class="mm-node-g ${isMasked ? "mm-masked" : ""}" data-mm-node="c-${bIdx}-${cIdx}">
              <rect x="${lx}" y="${ly}" width="${lw}" height="${leafH}" rx="10" fill="${leafFill}" stroke="${pal.stroke}" stroke-opacity="0.55" stroke-width="1.3" />
              <text class="mm-leaf-text" x="${lx + lw / 2}" y="${ly + (lLines.length === 1 ? 28 : 21)}" text-anchor="middle" fill="${leafText}" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="600">${escXml(lLines[0])}</text>
              ${lLines[1] ? `<text class="mm-leaf-text" x="${lx + lw / 2}" y="${ly + 36}" text-anchor="middle" fill="${leafText}" font-family="Plus Jakarta Sans, sans-serif" font-size="10.5" font-weight="500">${escXml(lLines[1])}</text>` : ""}
            </g>
          `;
        });
      }
    });

    // Subtle footer watermark for exported image/PDF
    if (forExport) {
      svgBody += `<text x="${totalW / 2}" y="${totalH - 12}" text-anchor="middle" fill="${isDark ? "#94A3B8" : "#526077"}" font-family="monospace" font-size="10">CONQUERING BDS • ${escXml(truncate(tree.citation || "Standard BDS Textbook Classification", 86))}</text>`;
    }

    return {
      width: totalW,
      height: totalH,
      svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalW} ${totalH}" width="${totalW}" height="${totalH}">${svgBody}</svg>`
    };
  }

  function buildRadialMindMapSvg(tree, opts) {
    const isDark = opts.isDark !== false;
    const forExport = Boolean(opts.forExport);
    const branches = tree.branches || [];

    // Split branches evenly left and right for clean, non-overlapping bilateral mind-map
    const rightIdx = [], leftIdx = [];
    branches.forEach((_, idx) => {
      if (idx % 2 === 0) rightIdx.push(idx);
      else leftIdx.push(idx);
    });

    const rowH = 44;
    const blockGap = 24;
    function sideHeight(indices) {
      return indices.reduce((acc, idx) => {
        const isCol = !forExport && Boolean(mmState.collapsed[idx]);
        const kids = isCol ? 1 : Math.max(1, (branches[idx].children || []).length);
        return acc + kids * rowH + blockGap;
      }, 60);
    }

    const totalW = 1120;
    const totalH = Math.max(540, sideHeight(rightIdx) + 50, sideHeight(leftIdx) + 50);
    const cx = totalW / 2;
    const cy = totalH / 2;

    const bgRect = forExport
      ? `<rect width="${totalW}" height="${totalH}" rx="16" fill="${isDark ? "#0B1324" : "#FAF6EE"}" />`
      : "";
    const leafFill = isDark ? "#0E172B" : "#FFFDF9";
    const leafText = isDark ? "#E2E8F0" : "#1E293B";

    let svgBody = bgRect;

    function renderSide(indices, dir) {
      // dir = +1 (right) or -1 (left)
      const totalSideH = indices.reduce((acc, idx) => {
        const isCol = !forExport && Boolean(mmState.collapsed[idx]);
        const kids = isCol ? 1 : Math.max(1, (branches[idx].children || []).length);
        return acc + kids * rowH + blockGap;
      }, -blockGap);

      let cursorY = cy - totalSideH / 2;
      const bW = 176, bH = 44;
      const lW = 198, lH = 36;
      const bX = dir === 1 ? cx + 126 : cx - 126 - bW;
      const lX = dir === 1 ? bX + bW + 46 : bX - 46 - lW;

      indices.forEach((bIdx) => {
        const b = branches[bIdx];
        const pal = BRANCH_PALETTE[bIdx % BRANCH_PALETTE.length];
        const isCol = !forExport && Boolean(mmState.collapsed[bIdx]);
        const kids = isCol ? [] : (b.children || []);
        const slotCount = Math.max(1, kids.length);
        const slotH = slotCount * rowH;
        const bCy = cursorY + slotH / 2;
        const bY = bCy - bH / 2;

        // Curved Bezier from Center Hub to Branch
        const hubEdgeX = dir === 1 ? cx + 96 : cx - 96;
        const bInX = dir === 1 ? bX : bX + bW;
        const ctrlX = (hubEdgeX + bInX) / 2;
        svgBody += `<path d="M ${hubEdgeX} ${cy} C ${ctrlX} ${cy}, ${ctrlX} ${bCy}, ${bInX} ${bCy}" fill="none" stroke="${pal.stroke}" stroke-width="2.2" stroke-opacity="0.85" />`;

        // Branch Node
        const bLines = wrapSvgLines(b.title, 20, 2);
        svgBody += `
          <g class="mm-node-g" data-mm-node="b-${bIdx}">
            <rect x="${bX}" y="${bY}" width="${bW}" height="${bH}" rx="12" fill="${isDark ? pal.fillDark : pal.fillLight}" stroke="${pal.stroke}" stroke-width="1.9" />
            <text x="${bX + bW / 2}" y="${bY + (bLines.length === 1 ? 26 : 19)}" text-anchor="middle" fill="${isDark ? pal.textDark : pal.textLight}" font-family="Plus Jakarta Sans, sans-serif" font-size="11.5" font-weight="800">${escXml(bLines[0])}</text>
            ${bLines[1] ? `<text x="${bX + bW / 2}" y="${bY + 34}" text-anchor="middle" fill="${isDark ? pal.textDark : pal.textLight}" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="700">${escXml(bLines[1])}</text>` : ""}
            ${!forExport ? `<g data-mm-toggle="${bIdx}" style="cursor:pointer;"><circle cx="${dir === 1 ? bX + bW - 10 : bX + 10}" cy="${bY + 10}" r="7.5" fill="${pal.badge}" /><text x="${dir === 1 ? bX + bW - 10 : bX + 10}" y="${bY + 13.5}" text-anchor="middle" fill="#FFF" font-family="monospace" font-size="10" font-weight="800">${isCol ? "+" : "−"}</text></g>` : ""}
          </g>
        `;

        // Child Leaves
        const bOutX = dir === 1 ? bX + bW : bX;
        const lInX = dir === 1 ? lX : lX + lW;
        const lCtrlX = (bOutX + lInX) / 2;

        kids.forEach((child, cIdx) => {
          const lCy = cursorY + cIdx * rowH + rowH / 2;
          const lY = lCy - lH / 2;
          const lLines = wrapSvgLines(child.title, 24, 2);
          const leafKey = `${bIdx}-${cIdx}`;
          const isMasked = !forExport && mmState.blurRecall && !mmState.revealedLeaves[leafKey];

          svgBody += `<path d="M ${bOutX} ${bCy} C ${lCtrlX} ${bCy}, ${lCtrlX} ${lCy}, ${lInX} ${lCy}" fill="none" stroke="${pal.stroke}" stroke-width="1.4" stroke-opacity="0.65" />`;
          svgBody += `
            <g class="mm-node-g ${isMasked ? "mm-masked" : ""}" data-mm-node="c-${bIdx}-${cIdx}">
              <rect x="${lX}" y="${lY}" width="${lW}" height="${lH}" rx="9" fill="${leafFill}" stroke="${pal.stroke}" stroke-opacity="0.55" stroke-width="1.2" />
              <text class="mm-leaf-text" x="${lX + lW / 2}" y="${lY + (lLines.length === 1 ? 22 : 16)}" text-anchor="middle" fill="${leafText}" font-family="Plus Jakarta Sans, sans-serif" font-size="10.5" font-weight="600">${escXml(lLines[0])}</text>
              ${lLines[1] ? `<text class="mm-leaf-text" x="${lX + lW / 2}" y="${lY + 29}" text-anchor="middle" fill="${leafText}" font-family="Plus Jakarta Sans, sans-serif" font-size="10" font-weight="500">${escXml(lLines[1])}</text>` : ""}
            </g>
          `;
        });

        cursorY += slotH + blockGap;
      });
    }

    renderSide(rightIdx, 1);
    renderSide(leftIdx, -1);

    // Center Topic Crest Node
    const rLines = wrapSvgLines(tree.root, 18, 2);
    svgBody += `
      <g class="mm-node-g" data-mm-node="root">
        <rect x="${cx - 96}" y="${cy - 44}" width="192" height="88" rx="22" fill="#0F1C36" stroke="#D4AF37" stroke-width="2.6" />
        <rect x="${cx - 90}" y="${cy - 38}" width="180" height="76" rx="17" fill="none" stroke="rgba(245,223,154,0.35)" stroke-width="1" />
        <text x="${cx}" y="${cy + (rLines.length === 1 ? 4 : -4)}" text-anchor="middle" fill="#F5DF9A" font-family="Cinzel, Georgia, serif" font-size="14" font-weight="700">${escXml(rLines[0])}</text>
        ${rLines[1] ? `<text x="${cx}" y="${cy + 14}" text-anchor="middle" fill="#F5DF9A" font-family="Cinzel, Georgia, serif" font-size="13.5" font-weight="700">${escXml(rLines[1])}</text>` : ""}
        <text x="${cx}" y="${cy + 30}" text-anchor="middle" fill="#7DD3FC" font-family="monospace" font-size="9">VISUAL MIND-MAP</text>
      </g>
    `;

    if (forExport) {
      svgBody += `<text x="${cx}" y="${totalH - 12}" text-anchor="middle" fill="${isDark ? "#94A3B8" : "#526077"}" font-family="monospace" font-size="10">CONQUERING BDS • ${escXml(truncate(tree.citation || "Standard BDS Textbook Mind-Map", 86))}</text>`;
    }

    return {
      width: totalW,
      height: totalH,
      svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalW} ${totalH}" width="${totalW}" height="${totalH}">${svgBody}</svg>`
    };
  }

  function renderCurrentSvg(forExport) {
    if (!mmState.activeTree) return null;
    const opts = { isDark: forExport ? true : mmState.darkStage, forExport: Boolean(forExport) };
    return mmState.layout === "mindmap"
      ? buildRadialMindMapSvg(mmState.activeTree, opts)
      : buildFlowchartSvg(mmState.activeTree, opts);
  }

  // =========================================================================
  // 4. INTERACTIVE VIEWPORT, PAN/ZOOM, NODE INSPECTOR & PNG EXPORT
  // =========================================================================
  function resolveActiveTreeForData(data) {
    if (mmState.sourceMode !== "auto" && mmState.sourceMode !== "dynamic") {
      const picked = CURATED_FLOWCHARTS.find((c) => c.id === mmState.sourceMode);
      if (picked) return picked;
    }
    if (mmState.sourceMode === "auto") {
      const matched = findMatchingCurated(data);
      if (matched) return matched;
    }
    return parseDynamicMindMap(data);
  }

  function fitViewport(stageSelector) {
    const vp = document.querySelector(stageSelector || "#cbds-mm-viewport");
    const layer = document.querySelector(stageSelector ? `${stageSelector} .mm-svg-layer` : "#cbds-mm-viewport .mm-svg-layer");
    if (!vp || !layer || !mmState._svgW) return;

    const vw = vp.clientWidth || 720;
    const vh = vp.clientHeight || 420;
    const scale = Math.min((vw - 24) / mmState._svgW, (vh - 24) / mmState._svgH, 1.05);
    mmState.zoom = Math.max(0.32, scale);
    mmState.panX = (vw - mmState._svgW * mmState.zoom) / 2;
    mmState.panY = (vh - mmState._svgH * mmState.zoom) / 2;
    applyTransform(stageSelector);
  }

  function applyTransform(stageSelector) {
    const layer = document.querySelector(stageSelector ? `${stageSelector} .mm-svg-layer` : "#cbds-mm-viewport .mm-svg-layer");
    if (layer) {
      layer.style.transform = `translate(${mmState.panX.toFixed(1)}px, ${mmState.panY.toFixed(1)}px) scale(${mmState.zoom.toFixed(3)})`;
    }
    const zLbl = document.getElementById("cbds-mm-zoom-label");
    if (zLbl) zLbl.textContent = `${Math.round(mmState.zoom * 100)}%`;
  }

  function renderNodeInspector() {
    const box = document.getElementById("cbds-mm-inspector");
    if (!box) return;
    if (!mmState.selectedNode) {
      box.innerHTML = `<div class="flex flex-wrap items-center justify-between gap-2 text-xs text-[#526077]">
        <span><strong class="text-gold-600">Tip:</strong> Tap any node to read its complete textbook detail, tap <strong class="text-[#0F1C36]">− / +</strong> to collapse branches, or drag &amp; zoom the canvas.</span>
        <span class="font-mono text-[11px] text-clinical-300">${mmState.activeTree ? escXml(mmState.activeTree.citation) : ""}</span>
      </div>`;
      return;
    }
    const n = mmState.selectedNode;
    box.innerHTML = `
      <div class="space-y-1.5">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <span class="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-gold-500/18 text-gold-600 border border-gold-500/40">${escXml(n.tier)}</span>
            <h4 class="text-sm font-bold text-[#0F1C36]">${escXml(n.title)}</h4>
          </div>
          <button type="button" id="cbds-mm-clear-node" class="text-[11px] font-semibold text-[#526077] hover:text-[#0F1C36]">Close &times;</button>
        </div>
        <p class="text-xs sm:text-sm text-[#1E293B] leading-relaxed">${escXml(n.detail)}</p>
      </div>
    `;
  }

  function redrawCanvas(resetFit) {
    const out = renderCurrentSvg(false);
    if (!out) return;
    mmState._svgW = out.width;
    mmState._svgH = out.height;

    const stageWrap = document.getElementById("cbds-mm-stage-wrap");
    if (stageWrap) stageWrap.classList.toggle("mm-theme-light", !mmState.darkStage);

    const layer = document.querySelector("#cbds-mm-viewport .mm-svg-layer");
    if (layer) layer.innerHTML = out.svg;

    const fsLayer = document.querySelector("#cbds-mm-fs-viewport .mm-svg-layer");
    if (fsLayer && document.getElementById("cbds-mm-fullscreen")?.classList.contains("is-open")) {
      fsLayer.innerHTML = out.svg;
    }

    if (resetFit) {
      fitViewport("#cbds-mm-viewport");
      if (document.getElementById("cbds-mm-fullscreen")?.classList.contains("is-open")) {
        fitViewport("#cbds-mm-fs-viewport");
      }
    } else {
      applyTransform("#cbds-mm-viewport");
    }
    syncMindMapButtons();
    renderNodeInspector();
  }

  function syncMindMapButtons() {
    document.querySelectorAll("[data-mm-layout]").forEach((b) => {
      b.classList.toggle("mm-pill-active", b.dataset.mmLayout === mmState.layout);
    });
    const blurBtn = document.getElementById("cbds-mm-blur-btn");
    if (blurBtn) {
      blurBtn.classList.toggle("mm-pill-active", mmState.blurRecall);
      blurBtn.textContent = mmState.blurRecall ? "Visual Recall: ON" : "Visual Recall";
    }
    const themeBtn = document.getElementById("cbds-mm-theme-btn");
    if (themeBtn) themeBtn.textContent = mmState.darkStage ? "Light Canvas" : "Dark Canvas";
  }

  function downloadMindMapPng() {
    const out = renderCurrentSvg(true);
    if (!out) return;
    try {
      const blob = new Blob([out.svg], { type: "image/svg+xml;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.onload = () => {
        const scale = 2;
        const canvas = document.createElement("canvas");
        canvas.width = out.width * scale;
        canvas.height = out.height * scale;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#0B1324";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(url);

        canvas.toBlob((pngBlob) => {
          if (!pngBlob) return;
          const dlUrl = URL.createObjectURL(pngBlob);
          const a = document.createElement("a");
          const slug = cleanStr(mmState.activeTree?.root || "mindmap").toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 40);
          a.href = dlUrl;
          a.download = `${slug}-${mmState.layout}-conquering-bds.png`;
          document.body.appendChild(a);
          a.click();
          setTimeout(() => { document.body.removeChild(a); URL.revokeObjectURL(dlUrl); }, 3000);
          if (typeof showToast === "function") showToast("High-resolution diagram PNG saved!");
        }, "image/png");
      };
      img.onerror = () => URL.revokeObjectURL(url);
      img.src = url;
    } catch (err) {
      if (typeof showToast === "function") showToast("Could not export PNG in this browser.");
    }
  }

  function bindPanAndZoom(viewportEl, selectorStr) {
    if (!viewportEl || viewportEl.dataset.mmPanBound) return;
    viewportEl.dataset.mmPanBound = "1";
    let dragging = false, moved = false, startX = 0, startY = 0, origX = 0, origY = 0;

    viewportEl.addEventListener("pointerdown", (e) => {
      if (e.target.closest("[data-mm-toggle]")) return;
      dragging = true;
      moved = false;
      startX = e.clientX;
      startY = e.clientY;
      origX = mmState.panX;
      origY = mmState.panY;
      viewportEl.setPointerCapture(e.pointerId);
    });

    viewportEl.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) moved = true;
      mmState.panX = origX + dx;
      mmState.panY = origY + dy;
      applyTransform(selectorStr);
    });

    viewportEl.addEventListener("pointerup", () => { dragging = false; });
    viewportEl.addEventListener("pointercancel", () => { dragging = false; });

    viewportEl.addEventListener("wheel", (e) => {
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.12 : 0.89;
      mmState.zoom = Math.max(0.28, Math.min(2.6, mmState.zoom * factor));
      applyTransform(selectorStr);
    }, { passive: false });

    viewportEl.addEventListener("click", (e) => {
      if (moved) return;
      const toggleEl = e.target.closest("[data-mm-toggle]");
      if (toggleEl) {
        const bIdx = Number(toggleEl.getAttribute("data-mm-toggle"));
        mmState.collapsed[bIdx] = !mmState.collapsed[bIdx];
        redrawCanvas(false);
        return;
      }
      const nodeEl = e.target.closest("[data-mm-node]");
      if (!nodeEl || !mmState.activeTree) return;
      const key = nodeEl.getAttribute("data-mm-node");
      if (key === "root") {
        mmState.selectedNode = {
          tier: "Topic Root",
          title: mmState.activeTree.root,
          detail: `${mmState.activeTree.subtitle} — ${mmState.activeTree.citation}`
        };
      } else if (key.startsWith("b-")) {
        const bIdx = Number(key.slice(2));
        const b = mmState.activeTree.branches[bIdx];
        if (b) mmState.selectedNode = { tier: "Category Branch", title: b.title, detail: b.detail || b.title };
      } else if (key.startsWith("c-")) {
        const parts = key.split("-");
        const bIdx = Number(parts[1]), cIdx = Number(parts[2]);
        const b = mmState.activeTree.branches[bIdx];
        const c = b && b.children ? b.children[cIdx] : null;
        if (c) {
          if (mmState.blurRecall) mmState.revealedLeaves[`${bIdx}-${cIdx}`] = true;
          mmState.selectedNode = { tier: b.title, title: c.title, detail: c.detail || c.title };
        }
      }
      redrawCanvas(false);
    });
  }

  // =========================================================================
  // 5. MOUNT STUDIO INTO #oracle-result & WIRE FULLSCREEN + PDF EMBEDDING
  // =========================================================================
  function ensureFullscreenModal() {
    if (document.getElementById("cbds-mm-fullscreen")) return;
    const modal = document.createElement("div");
    modal.id = "cbds-mm-fullscreen";
    modal.innerHTML = `
      <div class="mm-fs-inner">
        <div class="px-4 py-3 border-b border-gold-500/25 bg-[#F3ECE0] flex flex-wrap items-center justify-between gap-2">
          <div>
            <div class="text-[10px] font-mono font-bold uppercase tracking-wider text-gold-600">Fullscreen Visual Study Studio</div>
            <div id="cbds-mm-fs-title" class="font-display text-base font-bold text-[#0F1C36]"></div>
          </div>
          <div class="flex items-center gap-1.5">
            <button type="button" id="cbds-mm-fs-zin" class="btn-glass px-2.5 py-1.5 rounded-lg text-xs font-bold">+</button>
            <button type="button" id="cbds-mm-fs-zout" class="btn-glass px-2.5 py-1.5 rounded-lg text-xs font-bold">−</button>
            <button type="button" id="cbds-mm-fs-fit" class="btn-glass px-2.5 py-1.5 rounded-lg text-xs font-semibold">Fit</button>
            <button type="button" id="cbds-mm-fs-png" class="btn-luxury px-3 py-1.5 rounded-lg text-xs font-bold">Save PNG</button>
            <button type="button" id="cbds-mm-fs-close" class="btn-glass px-3 py-1.5 rounded-lg text-xs font-bold text-rose-700">Close &times;</button>
          </div>
        </div>
        <div id="cbds-mm-fs-viewport" class="mm-fs-stage mm-viewport">
          <div class="mm-svg-layer"></div>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    bindPanAndZoom(document.getElementById("cbds-mm-fs-viewport"), "#cbds-mm-fs-viewport");
    document.getElementById("cbds-mm-fs-close").addEventListener("click", () => {
      modal.classList.remove("is-open");
      fitViewport("#cbds-mm-viewport");
    });
    document.getElementById("cbds-mm-fs-zin").addEventListener("click", () => {
      mmState.zoom = Math.min(2.6, mmState.zoom * 1.18);
      applyTransform("#cbds-mm-fs-viewport");
    });
    document.getElementById("cbds-mm-fs-zout").addEventListener("click", () => {
      mmState.zoom = Math.max(0.28, mmState.zoom * 0.84);
      applyTransform("#cbds-mm-fs-viewport");
    });
    document.getElementById("cbds-mm-fs-fit").addEventListener("click", () => fitViewport("#cbds-mm-fs-viewport"));
    document.getElementById("cbds-mm-fs-png").addEventListener("click", downloadMindMapPng);
  }

  function mountMindMapIntoResult() {
    const resultEl = document.getElementById("oracle-result");
    const data = window.__cbdsCurrentResult;
    if (!resultEl || !data || !data.title) return;
    if (document.getElementById("cbds-mindmap-card")) return;

    const innerStack = resultEl.firstElementChild;
    if (!innerStack) return;

    // Reset branch collapse & source mode when a brand-new topic loads
    if (mmState.lastDataTitle !== data.title) {
      mmState.lastDataTitle = data.title;
      mmState.sourceMode = "auto";
      mmState.collapsed = {};
      mmState.revealedLeaves = {};
      mmState.selectedNode = null;
    }

    const matchedCurated = findMatchingCurated(data);
    mmState.activeTree = resolveActiveTreeForData(data);

    // Add quick "Visual Map" jump button inside Oracle action buttons
    const pdfBtn = document.getElementById("btn-download-pdf");
    if (pdfBtn && !document.getElementById("btn-jump-mindmap")) {
      const jumpBtn = document.createElement("button");
      jumpBtn.id = "btn-jump-mindmap";
      jumpBtn.type = "button";
      jumpBtn.className = "btn-glass px-3.5 py-2 rounded-xl text-xs font-bold text-clinical-300 border-clinical-400/45";
      jumpBtn.textContent = "Visual Mind-Map";
      jumpBtn.addEventListener("click", () => {
        document.getElementById("cbds-mindmap-card")?.scrollIntoView({ behavior: "smooth", block: "center" });
      });
      pdfBtn.insertAdjacentElement("afterend", jumpBtn);
    }

    const card = document.createElement("div");
    card.id = "cbds-mindmap-card";
    card.className = "rounded-2xl bg-[#FFFDF9]/90 border border-gold-500/35 p-4 sm:p-5 space-y-3.5 shadow-sm";
    card.innerHTML = `
      <!-- Header & Controls -->
      <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <div class="flex flex-wrap items-center gap-2">
            <span class="text-[11px] font-mono font-bold uppercase tracking-wider text-gold-600">Interactive Mind-Map &amp; Classification Flowchart</span>
            ${matchedCurated ? `<span class="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-800 border border-emerald-600/35">Curated Textbook Classification</span>` : ""}
          </div>
          <p class="text-[11px] text-[#526077] mt-0.5">Visualize classifications, pathways, and chapter hierarchies — tap any node to inspect or test visual recall.</p>
        </div>

        <div class="flex flex-wrap items-center gap-1.5">
          <div class="inline-flex rounded-xl bg-[#F3ECE0] p-1 border border-[#0F1C36]/12">
            <button type="button" data-mm-layout="flowchart" class="px-2.5 py-1 rounded-lg text-xs font-semibold text-[#26344D] border border-transparent transition">Flowchart</button>
            <button type="button" data-mm-layout="mindmap" class="px-2.5 py-1 rounded-lg text-xs font-semibold text-[#26344D] border border-transparent transition">Mind-Map</button>
          </div>
          <button type="button" id="cbds-mm-blur-btn" class="btn-glass px-2.5 py-1.5 rounded-xl text-xs font-semibold">Visual Recall</button>
          <button type="button" id="cbds-mm-theme-btn" class="btn-glass px-2.5 py-1.5 rounded-xl text-xs font-semibold">Light Canvas</button>
        </div>
      </div>

      <!-- Secondary Bar: Classic Classification Switcher + Zoom/Export -->
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="flex items-center gap-2 flex-1 min-w-[210px]">
          <label for="cbds-mm-preset" class="text-[10px] font-mono font-bold uppercase text-[#526077] shrink-0">Diagram:</label>
          <select id="cbds-mm-preset" class="flex-1 max-w-xs rounded-xl bg-[#FFFDF9] border border-gold-500/35 px-2.5 py-1.5 text-xs font-semibold text-[#0F1C36] outline-none">
            ${matchedCurated ? `<option value="auto" ${mmState.sourceMode === "auto" ? "selected" : ""}>★ Curated: ${escXml(matchedCurated.label)}</option>` : ""}
            <option value="dynamic" ${mmState.sourceMode === "dynamic" || (!matchedCurated && mmState.sourceMode === "auto") ? "selected" : ""}>Current Topic Auto-Map (${escXml(truncate(data.title, 26))})</option>
            <optgroup label="High-Yield BDS Classification Library">
              ${CURATED_FLOWCHARTS.map((c) => `<option value="${c.id}" ${mmState.sourceMode === c.id ? "selected" : ""}>${escXml(c.label)}</option>`).join("")}
            </optgroup>
          </select>
        </div>

        <div class="flex flex-wrap items-center gap-1.5">
          <button type="button" id="cbds-mm-zout" class="btn-glass px-2.5 py-1 rounded-lg text-xs font-bold" title="Zoom Out">−</button>
          <span id="cbds-mm-zoom-label" class="text-[11px] font-mono font-bold text-[#26344D] min-w-[38px] text-center">100%</span>
          <button type="button" id="cbds-mm-zin" class="btn-glass px-2.5 py-1 rounded-lg text-xs font-bold" title="Zoom In">+</button>
          <button type="button" id="cbds-mm-fit" class="btn-glass px-2.5 py-1 rounded-lg text-xs font-semibold">Fit</button>
          <button type="button" id="cbds-mm-expand-all" class="btn-glass px-2.5 py-1 rounded-lg text-xs font-semibold">Expand</button>
          <button type="button" id="cbds-mm-collapse-all" class="btn-glass px-2.5 py-1 rounded-lg text-xs font-semibold">Collapse</button>
          <button type="button" id="cbds-mm-fullscreen-btn" class="btn-glass px-2.5 py-1 rounded-lg text-xs font-semibold text-clinical-300">Fullscreen</button>
          <button type="button" id="cbds-mm-png-btn" class="btn-luxury px-3 py-1 rounded-lg text-xs font-bold">Save PNG</button>
        </div>
      </div>

      <!-- Interactive Zoomable Canvas -->
      <div id="cbds-mm-stage-wrap" class="mm-stage-wrap">
        <div id="cbds-mm-viewport" class="mm-viewport">
          <div class="mm-svg-layer"></div>
        </div>
      </div>

      <!-- Clicked Node Detail Inspector + PDF Inclusion Toggle -->
      <div class="rounded-xl bg-[#F7F1E5]/90 border border-[#0F1C36]/10 p-3.5 space-y-2.5">
        <div id="cbds-mm-inspector"></div>
        <div class="pt-2 border-t border-[#0F1C36]/10 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#334155]">
          <label class="inline-flex items-center gap-1.5 cursor-pointer font-semibold select-none">
            <input id="cbds-mm-pdf-check" type="checkbox" ${mmState.includeInPdf ? "checked" : ""} class="accent-amber-600 rounded" />
            <span>Embed this Visual Mind-Map / Classification Flowchart into downloaded PDFs</span>
          </label>
          <span class="font-mono text-[10px] text-gold-600">Drag to pan &bull; Scroll or tap +/− to zoom</span>
        </div>
      </div>
    `;

    // Insert cleanly right before the Figures gallery if present, otherwise append
    const figHeading = Array.from(innerStack.children).find((el) => el.textContent && el.textContent.includes("Textbook Figures & Diagrams"));
    if (figHeading) innerStack.insertBefore(card, figHeading);
    else innerStack.appendChild(card);

    ensureFullscreenModal();
    bindPanAndZoom(document.getElementById("cbds-mm-viewport"), "#cbds-mm-viewport");

    card.addEventListener("click", (e) => {
      const lBtn = e.target.closest("[data-mm-layout]");
      if (lBtn) { mmState.layout = lBtn.dataset.mmLayout; redrawCanvas(true); return; }
      if (e.target.closest("#cbds-mm-blur-btn")) {
        mmState.blurRecall = !mmState.blurRecall;
        mmState.revealedLeaves = {};
        redrawCanvas(false);
        if (typeof showToast === "function") {
          showToast(mmState.blurRecall ? "Visual Recall ON: tap blurred nodes to reveal answers!" : "Visual Recall OFF.");
        }
        return;
      }
      if (e.target.closest("#cbds-mm-theme-btn")) { mmState.darkStage = !mmState.darkStage; redrawCanvas(false); return; }
      if (e.target.closest("#cbds-mm-zin")) { mmState.zoom = Math.min(2.6, mmState.zoom * 1.18); applyTransform("#cbds-mm-viewport"); return; }
      if (e.target.closest("#cbds-mm-zout")) { mmState.zoom = Math.max(0.28, mmState.zoom * 0.84); applyTransform("#cbds-mm-viewport"); return; }
      if (e.target.closest("#cbds-mm-fit")) { fitViewport("#cbds-mm-viewport"); return; }
      if (e.target.closest("#cbds-mm-expand-all")) { mmState.collapsed = {}; redrawCanvas(true); return; }
      if (e.target.closest("#cbds-mm-collapse-all")) {
        (mmState.activeTree?.branches || []).forEach((_, i) => { mmState.collapsed[i] = true; });
        redrawCanvas(true);
        return;
      }
      if (e.target.closest("#cbds-mm-png-btn")) { downloadMindMapPng(); return; }
      if (e.target.closest("#cbds-mm-clear-node")) { mmState.selectedNode = null; renderNodeInspector(); return; }
      if (e.target.closest("#cbds-mm-fullscreen-btn")) {
        const fs = document.getElementById("cbds-mm-fullscreen");
        document.getElementById("cbds-mm-fs-title").textContent = mmState.activeTree?.root || "Visual Mind-Map";
        fs.classList.add("is-open");
        const out = renderCurrentSvg(false);
        if (out) {
          document.querySelector("#cbds-mm-fs-viewport .mm-svg-layer").innerHTML = out.svg;
          setTimeout(() => fitViewport("#cbds-mm-fs-viewport"), 40);
        }
      }
    });

    document.getElementById("cbds-mm-preset").addEventListener("change", (e) => {
      mmState.sourceMode = e.target.value;
      mmState.collapsed = {};
      mmState.revealedLeaves = {};
      mmState.selectedNode = null;
      mmState.activeTree = resolveActiveTreeForData(window.__cbdsCurrentResult || {});
      redrawCanvas(true);
    });

    document.getElementById("cbds-mm-pdf-check").addEventListener("change", (e) => {
      mmState.includeInPdf = Boolean(e.target.checked);
    });

    redrawCanvas(true);
  }

  // =========================================================================
  // 6. AUTOMATIC PDF EMBEDDING HOOK (SINGLE & COMBINED PDFs)
  // =========================================================================
  function buildPdfFigureForTopic(data) {
    const tree = findMatchingCurated(data) || parseDynamicMindMap(data);
    const out = mmState.layout === "mindmap"
      ? buildRadialMindMapSvg(tree, { isDark: true, forExport: true })
      : buildFlowchartSvg(tree, { isDark: true, forExport: true });
    return {
      __cbdsAutoMap: true,
      title: `Visual ${mmState.layout === "mindmap" ? "Mind-Map" : "Classification Flowchart"} — ${tree.root}`,
      source: tree.citation || "Conquering BDS Visual Study Map",
      caption: `Structured visual diagram summarizing ${tree.root} for rapid exam revision.`,
      svg: out.svg
    };
  }

  // Intercept Single-Topic PDF click in capture phase so the SVG map joins data.figures cleanly
  document.addEventListener("click", (e) => {
    const btn = e.target.closest("#btn-download-pdf");
    if (!btn || !window.__cbdsCurrentResult) return;
    const data = window.__cbdsCurrentResult;
    const baseFigs = (data.figures || []).filter((f) => !f.__cbdsAutoMap);
    if (mmState.includeInPdf) {
      const activeOut = renderCurrentSvg(true);
      const figObj = activeOut ? {
        __cbdsAutoMap: true,
        title: `Visual ${mmState.layout === "mindmap" ? "Mind-Map" : "Classification Flowchart"} — ${mmState.activeTree?.root || data.title}`,
        source: mmState.activeTree?.citation || "Conquering BDS Visual Study Map",
        caption: `Structured visual study diagram for ${data.title}.`,
        svg: activeOut.svg
      } : buildPdfFigureForTopic(data);
      data.figures = [figObj, ...baseFigs];
    } else {
      data.figures = baseFigs;
    }
  }, true);

  // Wrap Combined PDF generator so every chapter in a Combined PDF also gets its Visual Map when enabled
  function hookCombinedPdfEngine() {
    if (typeof window.cbdsGenerateCombinedPdf !== "function" || window.cbdsGenerateCombinedPdf.__cbdsMapWrapped) return;
    const origFn = window.cbdsGenerateCombinedPdf;
    const wrapped = async function (topicEntries, options, onProgress) {
      const patched = (topicEntries || []).map((entry) => {
        if (!entry || !entry.data) return entry;
        const baseFigs = (entry.data.figures || []).filter((f) => !f.__cbdsAutoMap);
        const nextFigs = mmState.includeInPdf ? [buildPdfFigureForTopic(entry.data), ...baseFigs] : baseFigs;
        return Object.assign({}, entry, {
          data: Object.assign({}, entry.data, { figures: nextFigs })
        });
      });
      return origFn(patched, options, onProgress);
    };
    wrapped.__cbdsMapWrapped = true;
    window.cbdsGenerateCombinedPdf = wrapped;
  }

  function initMindMapStudio() {
    hookCombinedPdfEngine();
    const resultEl = document.getElementById("oracle-result");
    if (!resultEl) return;

    const obs = new MutationObserver(() => {
      if (resultEl.children.length > 0 && !document.getElementById("cbds-mindmap-card")) {
        mountMindMapIntoResult();
      }
    });
    obs.observe(resultEl, { childList: true });

    if (resultEl.children.length > 0) mountMindMapIntoResult();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initMindMapStudio);
  } else {
    initMindMapStudio();
  }
})();
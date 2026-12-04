// =========================================================================
// CONQUERING BDS — Shared State, Navigation, Modals, Curriculum & PDF Queue
// Loaded by index.html, oracle.html, and labs.html
// =========================================================================
window.BDS_CURRICULUM = {
  "1": {
    label: "1st Year BDS",
    subtitle: "Foundational Medical & Dental Sciences",
    subjects: [
      {
        id: "anatomy",
        name: "General Human Anatomy",
        short: "Head, Neck, Embryology & Osteology",
        books: "B.D. Chaurasia • Gray's • Inderbir Singh",
        topics: ["Trigeminal Nerve (CN V)", "Temporomandibular Joint (TMJ)", "Muscles of Mastication", "Facial Artery & Parotid Gland"]
      },
      {
        id: "physiology_biochem",
        name: "Physiology & Biochemistry",
        short: "Systemic Physiology, Saliva & Calcium Metabolism",
        books: "Sembulingam • Satyanarayana",
        topics: ["Composition & Functions of Saliva", "Calcium & Phosphate Homeostasis", "Coagulation Cascade", "Pain Pathways"]
      },
      {
        id: "dadh",
        name: "Dental Anatomy & Oral Histology",
        short: "Tooth Morphology, Odontogenesis & Oral Mucosa",
        books: "Wheeler's • Orbans • Tencate's",
        topics: ["Stages of Tooth Development", "Structure of Enamel & Dentin", "Chronology of Tooth Eruption", "Pulp-Dentin Complex"]
      }
    ]
  },
  "2": {
    label: "2nd Year BDS",
    subtitle: "Pathology, Pharmacology & Dental Biomaterials",
    subjects: [
      {
        id: "path_micro",
        name: "General Pathology & Microbiology",
        short: "Inflammation, Neoplasia, Oral Flora & Sterilization",
        books: "Harsh Mohan • Ananthanarayan",
        topics: ["Acute vs Chronic Inflammation", "Wound Healing", "Autoclave & Sterilization", "Streptococcus Mutans & Biofilm"]
      },
      {
        id: "pharma",
        name: "General & Dental Pharmacology",
        short: "Local Anesthetics, NSAIDs & Dental Antibiotics",
        books: "K.D. Tripathi",
        topics: ["Mechanism of Local Anesthetics", "Prophylactic Antibiotics in Dentistry", "NSAIDs & Analgesics", "Medical Emergencies in Dental Chair"]
      },
      {
        id: "dental_materials",
        name: "Dental Materials",
        short: "Impression Materials, Composites, GIC & Alloys",
        books: "Phillips' Science of Dental Materials",
        topics: ["Glass Ionomer Cement (GIC)", "Composite Resins & Bonding", "Alginate & Elastomeric Impressions", "Dental Amalgam & Casting Alloys"]
      },
      {
        id: "preclinical",
        name: "Pre-Clinical Prostho & Conservative",
        short: "Cavity Preparation & Complete Denture Lab Steps",
        books: "Sturdevant • Zarb-Bolender",
        topics: ["G.V. Black's Classification of Dental Caries", "Principles of Cavity Preparation", "Jaw Relations & Articulators", "Teeth Arrangement"]
      }
    ]
  },
  "3": {
    label: "3rd Year BDS",
    subtitle: "Clinical Medicine, Surgery & Oral Pathology",
    subjects: [
      {
        id: "gen_medicine",
        name: "General Medicine",
        short: "Cardiology, Diabetes, Bleeding Disorders & Dental Management",
        books: "Davidson's • Alagappan",
        topics: ["Infective Endocarditis Prophylaxis", "Dental Management of Diabetic Patients", "Hypertension & Syncope", "Hepatitis B & HIV Precautions"]
      },
      {
        id: "gen_surgery",
        name: "General Surgery",
        short: "Ulcers, Swellings, Shock, Trauma & Salivary Glands",
        books: "S. Das • Bailey & Love",
        topics: ["Classification of Ulcers & Cysts", "Hemorrhage & Shock Management", "Neck Swellings & Lymphadenopathy", "Tracheostomy & Airway"]
      },
      {
        id: "oral_path",
        name: "Oral Pathology & Oral Microbiology",
        short: "Odontogenic Tumors, Cysts, OPMDs & Oral Cancer",
        books: "Shafer's • Neville's",
        topics: ["Ameloblastoma", "Odontogenic Keratocyst (OKC)", "Oral Submucous Fibrosis (OSMF)", "Squamous Cell Carcinoma"]
      }
    ]
  },
  "4": {
    label: "4th (Final) Year BDS",
    subtitle: "All 8 Clinical Dental Specialties",
    subjects: [
      {
        id: "omr",
        name: "Oral Medicine & Radiology",
        short: "Oral Lesions, Red-White Lesions & Dental Imaging",
        books: "Burket's • White & Pharoah",
        topics: ["Lichen Planus & Pemphigus Vulgaris", "IOPA & OPG Principles", "CBCT in Dentistry", "Differential Diagnosis of Radiolucencies"]
      },
      {
        id: "omfs",
        name: "Oral & Maxillofacial Surgery",
        short: "Exodontia, LA Blocks, Impactions & Maxillofacial Trauma",
        books: "Neelima Malik • Malamed",
        topics: ["Inferior Alveolar Nerve Block", "Winter's & Pell-Gregory Impaction", "Le Fort Fractures", "Ludwig's Angina"]
      },
      {
        id: "prostho",
        name: "Prosthodontics & Crown and Bridge",
        short: "Complete Dentures, RPD, FPD & Dental Implants",
        books: "Boucher • McCracken • Shillingburg",
        topics: ["Kennedy's Classification of Partially Edentulous Arches", "Retention & Stability in CD", "FPD Tooth Preparation", "Osseointegration in Implants"]
      },
      {
        id: "cons_endo",
        name: "Conservative Dentistry & Endodontics",
        short: "Cariology, Aesthetics, Access Opening & Obturation",
        books: "Sturdevant • Grossman • Cohen",
        topics: ["G.V. Black's Classification of Dental Caries", "Access Cavity Preparation", "Working Length Determination", "Root Canal Irrigants & Obturation"]
      },
      {
        id: "perio",
        name: "Periodontology",
        short: "Gingivitis, Periodontitis, Flaps & Regenerative Therapy",
        books: "Newman & Carranza",
        topics: ["2017 AAP Periodontal Classification", "Periodontal Pocket & Bone Loss", "Scaling & Root Planing", "Mucogingival & Flap Surgery"]
      },
      {
        id: "ortho",
        name: "Orthodontics & Dentofacial Orthopedics",
        short: "Growth & Development, Angle's Classification & Appliances",
        books: "Proffit • Bhalajhi",
        topics: ["Angle's Classification of Malocclusion", "Cephalometric Landmarks (Steiner's)", "Anchorage in Orthodontics", "Retention & Relapse"]
      },
      {
        id: "pedo",
        name: "Pediatric & Preventive Dentistry",
        short: "Behavior Management, Pulp Therapy & Space Maintainers",
        books: "Tandon • McDonald & Avery",
        topics: ["Pulpotomy vs Pulpectomy", "Space Maintainers", "Frankl's Behavior Rating Scale", "Early Childhood Caries (ECC)"]
      },
      {
        id: "phd",
        name: "Public Health Dentistry",
        short: "Epidemiology, Indices, Fluorides & Preventive Programs",
        books: "Soben Peter",
        topics: ["DMFT & OHI-S Indices", "Water Fluoridation & Mechanism", "Levels of Prevention", "Biostatistics & Study Designs"]
      }
    ]
  }
};

(function () {
  const DEFAULT_BACKEND = "https://conqueringbds.pythonanywhere.com";
  const STORAGE_KEYS = {
    backend: "cbds_backend_url",
    bookmarks: "cbds_bookmarks",
    bundle: "cbds_pdf_bundle"
  };

  let activePageName = "home";
  let backendUrl = DEFAULT_BACKEND;
  let bookmarks = [];
  let bundleQueue = [];

  function esc(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function loadStorage() {
    try {
      const savedUrl = localStorage.getItem(STORAGE_KEYS.backend);
      if (savedUrl !== null) {
        backendUrl = savedUrl.trim().startsWith("https://") ? savedUrl.trim() : "";
      }
      const savedBm = JSON.parse(localStorage.getItem(STORAGE_KEYS.bookmarks) || "[]");
      if (Array.isArray(savedBm)) bookmarks = savedBm;

      const savedBundle = JSON.parse(localStorage.getItem(STORAGE_KEYS.bundle) || "[]");
      if (Array.isArray(savedBundle)) bundleQueue = savedBundle;
    } catch (e) {}
  }

  function saveStorage() {
    try {
      localStorage.setItem(STORAGE_KEYS.backend, backendUrl);
      localStorage.setItem(STORAGE_KEYS.bookmarks, JSON.stringify(bookmarks));
      localStorage.setItem(STORAGE_KEYS.bundle, JSON.stringify(bundleQueue));
    } catch (e) {}
  }

  function showToast(msg) {
    const t = document.getElementById("toast");
    if (!t) return;
    t.textContent = msg;
    t.classList.remove("hidden");
    clearTimeout(window._cbdsToastTimer);
    window._cbdsToastTimer = setTimeout(() => t.classList.add("hidden"), 2800);
  }
  window.showToast = showToast;

  function updateHeaderBadges() {
    const bmEl = document.getElementById("bookmark-count");
    if (bmEl) bmEl.textContent = bookmarks.length;

    const qEl = document.getElementById("nav-pdf-count");
    if (qEl) qEl.textContent = bundleQueue.length;

    const dot = document.getElementById("connection-dot");
    if (dot) {
      dot.className = backendUrl
        ? "w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-emerald-900/30"
        : "w-2 h-2 rounded-full bg-amber-900 ring-2 ring-amber-950/30";
    }
  }

  function isTopicQueued(topicName) {
    const low = String(topicName || "").trim().toLowerCase();
    return bundleQueue.some((item) => item.topic.toLowerCase() === low);
  }

  function addToBundle(topicName, snap) {
    const clean = String(topicName || "").trim();
    if (!clean || isTopicQueued(clean)) return false;
    const s = snap || {};
    bundleQueue.push({
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      topic: clean,
      year: s.year || "all",
      subjectName: s.subjectName || "",
      bookId: s.bookId || "",
      bookName: s.bookName || "",
      scopeBadge: s.scopeBadge || s.bookName || s.subjectName || "All Years",
      status: "queued"
    });
    saveStorage();
    updateHeaderBadges();
    window.dispatchEvent(new CustomEvent("cbds:bundle-change"));
    return true;
  }

  function removeFromBundleByTopic(topicName) {
    const low = String(topicName || "").trim().toLowerCase();
    bundleQueue = bundleQueue.filter((item) => item.topic.toLowerCase() !== low);
    saveStorage();
    updateHeaderBadges();
    window.dispatchEvent(new CustomEvent("cbds:bundle-change"));
  }

  function removeFromBundleById(id) {
    bundleQueue = bundleQueue.filter((item) => item.id !== id);
    saveStorage();
    updateHeaderBadges();
    window.dispatchEvent(new CustomEvent("cbds:bundle-change"));
  }

  function toggleBundleTopic(topicName, snap) {
    const clean = String(topicName || "").trim();
    if (!clean) return false;
    if (isTopicQueued(clean)) {
      removeFromBundleByTopic(clean);
      showToast(`Removed "${clean}" from Combined PDF queue.`);
      return false;
    } else {
      addToBundle(clean, snap);
      showToast(`Added "${clean}" to Combined PDF (${bundleQueue.length} queued).`);
      return true;
    }
  }

  function clearBundle() {
    bundleQueue = [];
    saveStorage();
    updateHeaderBadges();
    window.dispatchEvent(new CustomEvent("cbds:bundle-change"));
  }

  function openInOracle(params) {
    const p = params || {};
    const url = new URL("./oracle.html", window.location.href);
    if (p.topic) url.searchParams.set("topic", p.topic);
    if (p.year && p.year !== "all") url.searchParams.set("year", p.year);
    if (p.subject && p.subject !== "all") url.searchParams.set("subject", p.subject);
    if (p.mode) url.searchParams.set("mode", p.mode);

    if (activePageName === "oracle" && typeof window.cbdsRunDeepLinkSearch === "function") {
      window.cbdsRunDeepLinkSearch(p);
      return;
    }
    window.location.href = url.toString();
  }

  function renderBookmarksModal() {
    const list = document.getElementById("bookmarks-list");
    if (!list) return;
    if (bookmarks.length === 0) {
      list.innerHTML = '<p class="text-xs text-[#526077] py-6 text-center">No saved topics yet. Click "Save Topic ☆" on any Oracle answer.</p>';
      return;
    }
    list.innerHTML = bookmarks
      .map(
        (b, idx) => `
        <div class="flex items-center justify-between gap-3 rounded-xl bg-[#FFFDF9]/90 border border-[#0F1C36]/12 px-4 py-3">
          <button type="button" data-open-bookmark="${idx}" class="text-left flex-1">
            <div class="text-sm font-semibold text-gold-600 hover:underline">${esc(b.title)}</div>
            <div class="text-[11px] text-[#526077]">${esc(b.subject)} &bull; ${esc(b.year)}</div>
          </button>
          <button type="button" data-remove-bookmark="${idx}" class="text-xs text-[#526077] hover:text-rose-600 px-2 py-1">Remove</button>
        </div>`
      )
      .join("");
  }

  function attachSpotlightListeners() {
    document.querySelectorAll(".glass-panel").forEach((panel) => {
      if (panel.dataset.spotlightBound) return;
      panel.dataset.spotlightBound = "1";
      panel.addEventListener("mousemove", (e) => {
        const rect = panel.getBoundingClientRect();
        panel.style.setProperty("--mouse-x", `${e.clientX - rect.left}px`);
        panel.style.setProperty("--mouse-y", `${e.clientY - rect.top}px`);
      });
    });
  }

  function initScrollAnimations() {
    const bar = document.getElementById("scroll-progress");
    if (bar && !window._cbdsScrollBound) {
      window._cbdsScrollBound = true;
      window.addEventListener("scroll", () => {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
        bar.style.width = pct + "%";
      });
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.06 }
    );
    document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
  }

  function injectSharedChrome(activePage) {
    activePageName = activePage || "home";

    if (!document.getElementById("scroll-progress")) {
      document.body.insertAdjacentHTML(
        "afterbegin",
        `<div id="scroll-progress"></div><div class="ambient-bg"></div><div class="grid-overlay"></div>`
      );
    }

    const navCls = (page) =>
      activePageName === page
        ? "nav-link-active px-3 py-1.5 rounded-xl text-sm font-bold transition-colors"
        : "px-3 py-1.5 rounded-xl text-sm font-semibold text-[#26344D] hover:text-gold-600 hover:bg-gold-500/10 transition-colors";

    const mobCls = (page) =>
      activePageName === page
        ? "mobile-nav-link block py-2.5 px-3 rounded-lg bg-gold-500/15 text-gold-600 font-bold"
        : "mobile-nav-link block py-2.5 px-3 rounded-lg hover:bg-gold-500/10 text-[#0F1C36]";

    const crestFallbackSvg = `<svg viewBox="0 0 64 64" class="w-9 h-9 hidden" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="32" cy="32" r="28" stroke="#C9A24B" stroke-width="2" />
      <circle cx="32" cy="32" r="24.5" stroke="#F8F5EE" stroke-width="1" stroke-opacity="0.8" />
      <path d="M22 23C22 18 26 16 32 18C38 16 42 18 42 23C42 28 39 32 38 38C37.5 41 35.5 41 34.5 37L32 31L29.5 37C28.5 41 26.5 41 26 38C25 32 22 28 22 23Z" stroke="#C9A24B" stroke-width="2.1" stroke-linejoin="round" />
      <path d="M16 41C21 39 27 40 32 43C37 40 43 39 48 41" stroke="#F8F5EE" stroke-width="1.9" stroke-linecap="round" />
      <path d="M17 44.5C22 43 27 44 32 46.5C37 44 42 43 47 44.5" stroke="#C9A24B" stroke-width="1.6" stroke-linecap="round" />
    </svg>`;

    const headerEl = document.getElementById("cbds-header-mount");
    if (headerEl) {
      headerEl.innerHTML = `
        <header class="glass-nav sticky top-0 z-50">
          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-3">
            <a href="./index.html" class="flex items-center gap-3 group shrink-0">
              <div class="relative w-11 h-11 sm:w-12 sm:h-12 rounded-full overflow-hidden border-2 border-gold-500/65 shadow-md shadow-gold-500/20 bg-[#0B1324] flex items-center justify-center group-hover:scale-105 transition-transform duration-300">
                <img id="brand-logo-header" src="./logo.png?v=4" alt="Conquering BDS Crest" onerror="this.style.display='none'; this.nextElementSibling.style.display='block';" class="w-full h-full object-cover" />
                ${crestFallbackSvg}
              </div>
              <div class="leading-tight">
                <div class="font-display font-bold text-sm sm:text-lg tracking-wider text-gold-gradient">CONQUERING BDS</div>
                <div class="text-[10px] sm:text-[11px] font-semibold tracking-widest uppercase text-clinical-300">by Pratham Salunke</div>
              </div>
            </a>

            <nav class="hidden md:flex items-center gap-2">
              <a href="./index.html" class="${navCls("home")}">Home &amp; Syllabus</a>
              <a href="./oracle.html" class="${navCls("oracle")}">Textbook Oracle</a>
              <a href="./labs.html" class="${navCls("labs")}">Interactive Labs</a>
            </nav>

            <div class="flex items-center gap-2">
              <a href="./oracle.html#cbds-bundle-tray" class="btn-glass px-2.5 sm:px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5" title="Combined PDF Queue">
                <span class="hidden sm:inline">PDF Queue</span>
                <span class="sm:hidden">PDF</span>
                <span id="nav-pdf-count" class="px-1.5 py-0.5 rounded-md bg-clinical-400/18 text-clinical-300 font-mono text-[11px] font-bold">0</span>
              </a>

              <button id="btn-bookmarks" type="button" class="btn-glass px-2.5 sm:px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5" title="Saved High-Yield Topics">
                <span class="hidden sm:inline">Saved</span>
                <span class="sm:hidden">&#9733;</span>
                <span id="bookmark-count" class="px-1.5 py-0.5 rounded-md bg-gold-500/20 text-gold-600 font-mono text-[11px] font-bold">0</span>
              </button>

              <button id="btn-settings" type="button" class="btn-luxury px-3 sm:px-4 py-2 rounded-xl text-xs tracking-wide flex items-center gap-1.5">
                <span id="connection-dot" class="w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-emerald-900/30"></span>
                <span class="hidden sm:inline">Backend &amp; Logo</span>
                <span class="sm:hidden">API</span>
              </button>

              <button id="btn-mobile-menu" type="button" class="md:hidden btn-glass p-2 rounded-xl text-[#0F1C36]" aria-label="Toggle Menu">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
            </div>
          </div>

          <div id="mobile-menu" class="hidden md:hidden border-t border-gold-500/20 bg-[#FCF9F2]/95 backdrop-blur-xl px-4 py-3 space-y-1.5 text-sm font-semibold">
            <a href="./index.html" class="${mobCls("home")}">Home &amp; 4-Year Syllabus</a>
            <a href="./oracle.html" class="${mobCls("oracle")}">BDS Textbook Oracle &amp; PDF Studio</a>
            <a href="./labs.html" class="${mobCls("labs")}">32-Tooth Odontogram &amp; Dental Labs</a>
          </div>
        </header>
      `;
    }

    const footerEl = document.getElementById("cbds-footer-mount");
    if (footerEl) {
      footerEl.innerHTML = `
        <footer class="relative z-10 border-t border-gold-500/25 bg-[#F2E9D8]/90 backdrop-blur-xl mt-16">
          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div class="grid md:grid-cols-12 gap-8 items-start">
              <div class="md:col-span-5 space-y-3">
                <div class="flex items-center gap-3">
                  <div class="w-12 h-12 rounded-full overflow-hidden border-2 border-gold-500/65 bg-[#0B1324] flex items-center justify-center shadow-sm">
                    <img id="brand-logo-footer" src="./logo.png?v=4" alt="Conquering BDS Crest" onerror="this.style.display='none'; this.nextElementSibling.style.display='block';" class="w-full h-full object-cover" />
                    ${crestFallbackSvg}
                  </div>
                  <div>
                    <div class="font-display font-bold text-base text-gold-gradient tracking-wider">CONQUERING BDS</div>
                    <div class="text-[11px] font-semibold text-clinical-300 uppercase tracking-widest">by Pratham Salunke</div>
                  </div>
                </div>
                <p class="text-xs text-[#475569] leading-relaxed max-w-sm">
                  An all-inclusive dental knowledge platform uniting all four years of BDS textbooks, clinical correlations, exam answers, interactive odontogram, and downloadable PDF compendiums.
                </p>
              </div>

              <div class="md:col-span-3 space-y-2">
                <div class="text-xs font-mono font-bold uppercase tracking-wider text-gold-600">Explore Platform</div>
                <ul class="space-y-1.5 text-xs font-medium text-[#334155]">
                  <li><a href="./index.html#curriculum" class="hover:text-gold-600 transition">All 4 BDS Years Syllabus</a></li>
                  <li><a href="./oracle.html" class="hover:text-gold-600 transition">BDS Textbook Oracle &amp; PDF Builder</a></li>
                  <li><a href="./labs.html#odontogram-lab" class="hover:text-gold-600 transition">32-Tooth Interactive Odontogram</a></li>
                  <li><a href="./labs.html#anatomy-lab" class="hover:text-gold-600 transition">Interactive Tooth Explorer</a></li>
                </ul>
              </div>

              <div class="md:col-span-4 space-y-2">
                <div class="text-xs font-mono font-bold uppercase tracking-wider text-gold-600">Platform Notes</div>
                <p class="text-xs text-[#475569] leading-relaxed">
                  Built for academic revision and university exam preparation. Always cross-verify clinical protocols and drug dosages with standard textbooks and faculty guidance.
                </p>
              </div>
            </div>

            <div class="border-t border-[#0F1C36]/10 mt-8 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-[#526077]">
              <div>&copy; 2026 Conquering BDS by Pratham Salunke. All rights reserved.</div>
              <div class="font-mono font-medium text-[#334155]">GitHub Pages &bull; PythonAnywhere &bull; SQLite FTS5 &bull; Gemini AI</div>
            </div>
          </div>
        </footer>

        <!-- SHARED SETTINGS MODAL -->
        <div id="settings-modal" class="hidden fixed inset-0 z-50 bg-[#0F1C36]/45 backdrop-blur-md flex items-center justify-center p-4">
          <div class="glass-panel rounded-3xl max-w-lg w-full p-6 sm:p-7 border-gold-500/45 bg-[#FAF6EE]/95 space-y-5">
            <div class="flex items-center justify-between">
              <h3 class="font-display text-xl font-bold text-[#0F1C36]">Backend &amp; Custom Logo</h3>
              <button id="close-settings" type="button" class="text-[#526077] hover:text-[#0F1C36] p-1">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div class="space-y-4 text-sm">
              <div>
                <label for="input-backend-url" class="block text-xs font-mono font-bold uppercase tracking-wider text-[#526077] mb-1.5">PythonAnywhere API Endpoint (HTTPS)</label>
                <input id="input-backend-url" type="url" placeholder="https://conqueringbds.pythonanywhere.com" class="w-full rounded-xl bg-[#FFFDF9] border border-gold-500/35 px-3.5 py-2.5 text-sm text-[#0F1C36] placeholder-slate-400 focus:outline-none focus:border-clinical-400" />
                <p class="text-[11px] text-[#526077] mt-1.5">Leave blank to stay in Interactive Preview Mode with built-in sample topics.</p>
              </div>
              <div>
                <label for="input-logo-upload" class="block text-xs font-mono font-bold uppercase tracking-wider text-[#526077] mb-1.5">Preview Custom Logo Image</label>
                <input id="input-logo-upload" type="file" accept="image/*" class="w-full text-xs text-[#26344D] file:mr-3 file:py-2 file:px-3.5 file:rounded-xl file:border-0 file:bg-gold-500/20 file:text-gold-600 file:font-bold hover:file:bg-gold-500/30 cursor-pointer" />
              </div>
            </div>
            <div class="flex items-center justify-end gap-2.5 pt-2">
              <button id="btn-reset-demo" type="button" class="btn-glass px-4 py-2 rounded-xl text-xs font-semibold">Use Preview Mode</button>
              <button id="btn-save-settings" type="button" class="btn-luxury px-5 py-2 rounded-xl text-xs">Save Settings</button>
            </div>
          </div>
        </div>

        <!-- SHARED BOOKMARKS MODAL -->
        <div id="bookmarks-modal" class="hidden fixed inset-0 z-50 bg-[#0F1C36]/45 backdrop-blur-md flex items-center justify-center p-4">
          <div class="glass-panel rounded-3xl max-w-lg w-full p-6 border-gold-500/45 bg-[#FAF6EE]/95 space-y-4">
            <div class="flex items-center justify-between">
              <h3 class="font-display text-xl font-bold text-[#0F1C36]">Saved High-Yield Topics</h3>
              <button id="close-bookmarks" type="button" class="text-[#526077] hover:text-[#0F1C36] p-1">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div id="bookmarks-list" class="space-y-2.5 max-h-80 overflow-y-auto pr-1"></div>
          </div>
        </div>

        <!-- SHARED TOAST -->
        <div id="toast" class="fixed bottom-5 right-5 z-50 hidden px-4 py-3 rounded-2xl bg-[#0F1C36]/95 border border-gold-500/60 text-xs font-semibold text-[#F5DF9A] shadow-2xl"></div>
      `;
    }

    const mobBtn = document.getElementById("btn-mobile-menu");
    const mobMenu = document.getElementById("mobile-menu");
    if (mobBtn && mobMenu) {
      mobBtn.addEventListener("click", () => mobMenu.classList.toggle("hidden"));
    }

    const setBtn = document.getElementById("btn-settings");
    const setModal = document.getElementById("settings-modal");
    if (setBtn && setModal) {
      setBtn.addEventListener("click", () => {
        document.getElementById("input-backend-url").value = backendUrl;
        setModal.classList.remove("hidden");
      });
      document.getElementById("close-settings").addEventListener("click", () => setModal.classList.add("hidden"));
      setModal.addEventListener("click", (e) => { if (e.target === setModal) setModal.classList.add("hidden"); });

      document.getElementById("btn-reset-demo").addEventListener("click", () => {
        backendUrl = "";
        saveStorage();
        updateHeaderBadges();
        setModal.classList.add("hidden");
        window.dispatchEvent(new CustomEvent("cbds:settings-change"));
        showToast("Switched to Interactive Preview Mode.");
      });

      document.getElementById("btn-save-settings").addEventListener("click", () => {
        const val = document.getElementById("input-backend-url").value.trim();
        if (val && !val.startsWith("https://")) {
          showToast("Backend URL must start with https://");
          return;
        }
        backendUrl = val;
        saveStorage();
        updateHeaderBadges();
        setModal.classList.add("hidden");
        window.dispatchEvent(new CustomEvent("cbds:settings-change"));
        showToast(val ? "Live backend URL saved!" : "Saved in Preview Mode.");
      });

      document.getElementById("input-logo-upload").addEventListener("change", (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
          const dataUrl = ev.target.result;
          ["brand-logo-header", "brand-logo-hero", "brand-logo-footer"].forEach((id) => {
            const img = document.getElementById(id);
            if (img) {
              img.src = dataUrl;
              img.style.display = "block";
              if (img.nextElementSibling) img.nextElementSibling.style.display = "none";
            }
          });
          showToast("Custom logo preview applied!");
        };
        reader.readAsDataURL(file);
      });
    }

    const bmBtn = document.getElementById("btn-bookmarks");
    const bmModal = document.getElementById("bookmarks-modal");
    if (bmBtn && bmModal) {
      bmBtn.addEventListener("click", () => {
        renderBookmarksModal();
        bmModal.classList.remove("hidden");
      });
      document.getElementById("close-bookmarks").addEventListener("click", () => bmModal.classList.add("hidden"));
      bmModal.addEventListener("click", (e) => { if (e.target === bmModal) bmModal.classList.add("hidden"); });

      document.getElementById("bookmarks-list").addEventListener("click", (e) => {
        const openBtn = e.target.closest("[data-open-bookmark]");
        if (openBtn) {
          const item = bookmarks[Number(openBtn.dataset.openBookmark)];
          bmModal.classList.add("hidden");
          if (item) openInOracle({ topic: item.title });
          return;
        }
        const remBtn = e.target.closest("[data-remove-bookmark]");
        if (remBtn) {
          bookmarks.splice(Number(remBtn.dataset.removeBookmark), 1);
          saveStorage();
          updateHeaderBadges();
          renderBookmarksModal();
          window.dispatchEvent(new CustomEvent("cbds:bookmarks-change"));
        }
      });
    }

    updateHeaderBadges();
    attachSpotlightListeners();
    initScrollAnimations();
  }

  loadStorage();

  window.CBDS = {
    initPage: injectSharedChrome,
    getBackendUrl: () => backendUrl,
    setBackendUrl: (u) => { backendUrl = (u || "").trim(); saveStorage(); updateHeaderBadges(); },
    getBookmarks: () => bookmarks,
    isBookmarked: (title) => bookmarks.some((b) => b.title === title),
    toggleBookmark: (obj) => {
      const idx = bookmarks.findIndex((b) => b.title === obj.title);
      if (idx >= 0) {
        bookmarks.splice(idx, 1);
        showToast("Removed from saved topics.");
      } else {
        bookmarks.unshift({ title: obj.title, subject: obj.subject || "Dental Science", year: obj.year || "BDS" });
        showToast("Topic saved to bookmarks!");
      }
      saveStorage();
      updateHeaderBadges();
      window.dispatchEvent(new CustomEvent("cbds:bookmarks-change"));
    },
    getBundle: () => bundleQueue,
    isTopicQueued,
    addToBundle,
    removeFromBundleById,
    removeFromBundleByTopic,
    toggleBundleTopic,
    clearBundle,
    openInOracle,
    showToast,
    attachSpotlightListeners,
    initScrollAnimations,
    esc
  };

  window.cbdsToggleBundleTopic = toggleBundleTopic;
  window.attachSpotlightListeners = attachSpotlightListeners;
})();
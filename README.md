# Conquering BDS — by Pratham Salunke

A study platform for all four years of BDS: textbook-cited notes, LAQ/SAQ answers, viva pearls, MCQs, combined PDF study guides and interactive dental labs.

**Live site:** https://prathuuu294.github.io/Conquering-BDS-by-Pratham-Salunke/

## Pages

| File | What it is |
| --- | --- |
| `index.html` | Home, 4-year syllabus browser, links to the two workspaces |
| `oracle.html` | Textbook Oracle and Combined PDF Studio (talks to the Python backend) |
| `labs.html` | 32-tooth odontogram, tooth explorer, Kennedy/Applegate, OHI-S and 3D tooth studio |

## Project layout

```
assets/
  theme.css             Design system: tokens, buttons, cards, tabs, dialogs, motion, print
  tailwind-config.js    Shared Tailwind config: fonts, brand colours, radii, shadows
  common.js             Shared header, footer, dialogs, PDF queue, saved topics, curriculum data
  kennedy-lab.js  ohi-lab.js  tooth3d.js  tooth3d-glb.js  mindmap.js    Lab and mind-map engines
  img/                  Optimised logo, favicons and social-share image
models/                 3D tooth models (.glb)
logo.png                Original full-resolution crest (kept as a fallback and for print)
```

## Design system

Everything visual is driven from two files, so a change in one place applies on every page:

- **`assets/theme.css`** starts with a block of CSS variables (`--cb-ink`, `--cb-gold`, `--cb-radius`, `--cb-shadow-*`, `--cb-header-h` …). Change a value there to restyle buttons, cards, tabs and dialogs everywhere.
- **`assets/tailwind-config.js`** holds the Tailwind theme (fonts, the `gold` and `clinical` colour scales, corner radii, shadows).

Conventions:

- Primary actions are navy (`.btn-luxury` / `.btn-primary`), secondary actions are outlined (`.btn-glass` / `.btn-secondary`). Selected states use the gold tint.
- Cards use `.glass-panel` (the class name is kept for backwards compatibility; it is now a solid white surface with a hairline border).
- Gold is used for accents and selection; gold text uses `--cb-gold-ink` so it stays readable.

## Accessibility

- Skip link, visible keyboard focus, `aria-current` on navigation, labelled form controls
- Year tabs follow the WAI-ARIA tabs pattern (arrow keys, Home/End)
- Dialogs close with Esc and return focus to the control that opened them
- Study-mode pills, PDF-queue toggles and layer buttons expose their pressed state
- Tooth diagrams are keyboard-operable (Tab to a tooth, Enter or Space to select)
- Results, loading states and toasts are announced politely to screen readers
- Animations respect `prefers-reduced-motion`

## Backend

The Oracle calls a Python service hosted on PythonAnywhere. The base URL is the `SERVICE_ENDPOINT` constant at the top of the IIFE in `assets/common.js`. The service code is not part of this repository.

## Run locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

## Notes for maintainers

- Tailwind is loaded from its CDN, so there is no build step. For the best load speed, a future improvement is to compile Tailwind once (`tailwindcss -i … -o assets/tailwind.css --minify`) and link that file instead of the CDN script.
- Each `.glb` model in `models/` is about 2.5–5 MB. Compressing them (for example with `gltf-transform optimize`) would noticeably speed up the 3D studio on mobile data.

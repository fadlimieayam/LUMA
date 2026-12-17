# DESIGN.md: LUMA HRD Landing Page & Interactive Prototype (Rev. 4)

## Design Read
Reading this as: Warm editorial HR recruitment landing page with custom flat-vector interview animation flowing directly into a decision-focused HRD workspace (no login required), for Indonesian UMKM hiring teams, dial ENERGY 2 / RHYTHM 2 / MOTION 2.

## R-37 Conflict Resolution Record
Owner provided custom flat-vector illustration & MP4 animation (`hero-interview.mp4`, `1024x576`) depicting an HR interview over a warm honey canvas and requested the entire palette match the artwork. Earlier R-37 decisions remain enforced: no Logoipsum bar, no fake "500+"/"25%" metrics, no fake people names, real navigation destinations only (`#alur-kerja`, `#kontrol-hitl`, `/dashboard`).

## Dials
- **Dial:** ENERGY 2 / RHYTHM 2 / MOTION 2
  - **ENERGY 2 (Balanced):** Warm honey-gold editorial Hero with living flat-vector interview video transitioning into a calm ivory workspace inside `/dashboard`.
  - **RHYTHM 2 (Balanced variation):** Landing Page alternates full-bleed warm Hero, asymmetric 2-row workflow breakdown, and a focused HITL callout; Dashboard adapts layout across its 3 decision screens.
  - **MOTION 2 (Purposeful motion with pause & reduced-motion control):** Hero MP4 illustration animates the HR interview workflow with an explicit accessible Pause/Play control (`>= 44px`) and automatic pause under `prefers-reduced-motion: reduce`; UI interactions use restrained state transitions.

## Official Color Palette (Sampled Directly from User Illustration)
Strictly 2 core colors + 1 deliberate accent + warm neutral paper base (R-29):
- **Hero Warm Honey (`#F3D69C`) & Sunlit Wave (`#E6C17B`):** Matches the exact background of `hero-interview.mp4` so the animated illustration integrates seamlessly on the Landing Page Hero.
- **Workspace Warm Ivory (`#FCF8EE`) & Crisp Paper (`#FFFFFF`):** Restful light surfaces for Landing lower sections and `/dashboard` panels, bounded by 1px `#E6DEC8` hairlines.
- **Core Brand Color 1: Deep Suit Navy (`#232C4A` / `#33395B`):** Sampled from the characters' tailored suits. Primary text ink (13.3:1 on `#FFFFFF`, 12.5:1 on `#FCF8EE`, 9.4:1 on `#F3D69C`), primary buttons (`#FFFFFF` text: 13.3:1), active sidebar bar, and selected candidate borders.
- **Secondary Slate-Navy Ink (`#4F566F`):** 7.1:1 on `#FFFFFF`, 6.6:1 on `#FCF8EE`, 5.0:1 on `#F3D69C` (WCAG AA across all surfaces).
- **Core Brand Color 2: Desk Ochre (`#AE7003`, dark ink variant `#8C5800`):** Sampled from the wooden interview desk. Used for Hero accent typography (`#8C5800` on `#F3D69C`: 4.7:1 AA, large display 44px+), HITL borders, and step/index emphasis (`#8C5800` on `#FFFFFF`: 6.2:1 AA).
- **One Deliberate Accent: Folder Gold (`#E9AA03` + soft honey tint `#FDF3D8`):** Sampled from the CV folder. Reserved strictly for the Human-in-the-Loop `PENDING_APPROVAL` approval focus CTA (`#E9AA03` fill with `#232C4A` Bold text: 6.2:1 AA, never white text) and `PENDING_APPROVAL` banner tint (`#FDF3D8`).
- **Semantic Error/Reject Only:** `#A62626` on `#FDF2F2` (6.4:1 AA) strictly for Error State and the `Tolak` candidate action.

## Typography (R-06)
- **Main Headings & Brand Wordmark (`font-heading`):** `Bricolage Grotesque` (700 Bold / 800 ExtraBold, loaded via `next/font/google`; expressive, warm editorial character tailored for creative HR tech headlines).
- **Body & UI Controls (`font-sans`):** `Nunito Sans` (400 Regular / 500 Medium / 600 SemiBold / 700 Bold, loaded via `next/font/google`; soft, clean readability for dense CV screening and Indonesian copy).
- **Editorial Handwritten Annotations (`font-hand`):** `Caveat` (500 Medium / 600 SemiBold, loaded via `next/font/google`; used sparingly ONLY for small editorial notes near hand-drawn accents, never for main headings or paragraphs).
- **Tabular Scores, Timestamps & Endpoints (`font-mono`):** `IBM Plex Mono` (Used strictly for numeric scores, timestamps, step indexes, and API paths).

## Editorial Hand-Drawn Identity Motif (Liveliness Toolkit)
- Irregular mustard-ochre marker underline beneath the Hero highlighted phrase (`Cepat dan Terkontrol`), paired with a small tilted `Caveat` note and curved sketch pointer in deep navy (`#232C4A`).
- Subtle organic curved dotted connectors between workflow stages (`01` -> `02` -> `03`) and a single restrained `Caveat` margin callout beside the `PENDING_APPROVAL` Human-in-the-Loop gate.

## Interactive Prototype Scope & FigJam Sync
- **`/` (Landing Page):** Full-bleed Hero with custom `<video>` (`width="1024" height="576"`, `poster`, Pause/Play control, `prefers-reduced-motion`), real anchor links (`#alur-kerja`, `#kontrol-hitl`), 3-stage FigJam workflow breakdown, direct entry to `/dashboard`.
- **`/dashboard` (Dashboard HRD, Tanpa Login):**
  - Collapsible Desktop Sidebar (`aria-expanded`) + Mobile Drawer Sheet (`44x44` trigger, `Escape` closes and restores focus) + `Kembali ke Landing Page`.
  - Honest **Empty, Loading, and Error** states (R-27) + real `/health` check simulation/probe.
  - **01 Lowongan & Upload CV:** Working form with validation, **`Jumlah Kandidat Terbaik`** (`1-15`), real multi-file Drag-and-Drop / file picker (`.pdf`/`.txt`) + quick synthetic CV loader.
  - **02 Live Agent Trace:** Step-by-step live progression of the 5 FigJam stages ending at `PENDING_APPROVAL`.
  - **03 Approval Gate:** Dynamic Top `N` candidates, working Checkbox/`Pilih`, working **`Tolak`** (recorded in Audit Log with undo), per-candidate **`Tanggal` & `Jam`** inputs, accessible Confirmation Modal (`Escape` closable), and live **Audit Log** history.

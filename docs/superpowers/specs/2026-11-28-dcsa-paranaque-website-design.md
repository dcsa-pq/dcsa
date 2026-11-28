# Design Document: Datamex College of Saint Adeline – Parañaque Website

**Date:** 2026-11-28  
**Status:** Ready for User Approval  
**Branch Scope:** Datamex College of Saint Adeline – Parañaque Campus only  
**Reference Aesthetic:** The University of Chicago (`uchicago.edu`) merged with official DCSA Crest Identity (`EST 2010`)

---

## 1. Intent & Why

Datamex College of Saint Adeline – Parañaque (**Private Non-Sectarian School**, Est. 2010, motto: *"Every Student Matters"*) needs a credible, prestigious, easy-to-navigate official campus website that reflects its real identity as a single-campus educational community spanning **Kinder to Grade 10**, **Senior High School (ICT, ABM, HUMSS, GAS, HE)**, and its flagship **4-Year Bachelor of Science in Information Technology (BSIT)** college degree.

Prospective parents, incoming Senior High students, and college IT applicants currently rely primarily on Facebook posts for campus info. A dedicated Parañaque website gives them one structured, dignified home to explore every active academic level, check walk-in admission requirements, view campus life and announcements, and locate the campus at **8167 – Datamex Compound, Dr. A. Santos Ave., Sucat, Parañaque City, 1700**.

---

## 2. Goals, Non-Goals, and Anti-Goals

### Goals
1. **Unmistakable Institutional Credibility:** Translate the University of Chicago's disciplined, high-contrast academic editorial aesthetic (deep maroon `#800000`, crisp light canvas `#FFFFFF`/`#F3F3F3`, classic serif + humanist sans typography, sharp `0px` architectural geometry, and a centered shield-crest header) into an authentic DCSA Parañaque flagship website.
2. **Accurate Branch & Program Scope:** Highlight strictly what DCSA Parañaque offers right now:
   - **Basic Education:** Kinder to Grade 10 (Preschool, Elementary, Junior High School)
   - **Senior High School (Grades 11–12):** **ICT**, **ABM**, **HUMSS**, **GAS**, and **HE** (grouped cleanly under Academic Track: ABM, HUMSS, GAS and TVL Track: ICT, HE)
   - **College:** **4-Year Bachelor of Science in Information Technology (BSIT)** as the sole currently available college degree program.
3. **Blended Homepage Architecture (Option A + Option B):** Combine UChicago's institutional flagship rhythm (Campus News, Editorial Splits, Campus Life Photo Strip, Upcoming Events, Charcoal Footer) with pathways-first usability (clear Academic Pathways cards near the top, a dedicated dark 4-Year BSIT Spotlight band, and a static walk-in Admission Guide).
4. **Verified Contact & Clean Editable Data Modules:** Use the exact verified Parañaque campus address and official Facebook page (`https://www.facebook.com/CollegeofStAdelineParanaque`), while storing editable announcements, events, curriculum highlights, and optional phone/email fields in typed TypeScript modules under `src/data/`.
5. **Accessibility & Performance:** Meet WCAG AA/AAA contrast targets, full keyboard navigation (Tab, Enter, Escape), semantic HTML landmarks, mobile-first responsiveness (375px to 1440px+), and fast static rendering for strong Google SEO.

### Non-Goals (Out of Scope for v1)
- Online pre-enrollment forms, application portals, or student/faculty login portals.
- Backend database, CMS admin panel, or live email/inquiry form submission endpoints.
- Multi-campus branch directory or pages for other Datamex branches (Fairview, Valenzuela, Caloocan, Meycauayan, Legazpi).
- Unoffered college degrees or TESDA vocational programs (do not list Business Administration, Hospitality, Tourism, or TESDA short courses as active Parañaque college offerings).

### Anti-Goals (What Would Make This a Failure)
- **Generic AI Template Look:** No rounded pill clutter, no purple/indigo gradients, no glowing orbs, no blurry glassmorphism cards, no decorative thick colored accent stripes on card edges, and no emoji icons.
- **Overwhelming Maroon Saturation:** Deep maroon (`#800000`) must stay restrained (anchor bars, serif headings, CTAs, active borders) while clean white (`#FFFFFF`) and light stone (`#F3F3F3`) carry ~50% of the visual surface.
- **Fabricated Institutional Facts:** Never invent bogus phone numbers, fake email addresses, fake accreditation claims, fabricated statistics ("99.9% employment"), or fake testimonials. Use verified campus contact channels (exact physical address + official Facebook page) and keep optional `phone`/`email` fields as `null` until supplied.

---

## 3. Verified Institutional Facts & Content Policy

### Verified Facts (Render as Authoritative)
- **Institution Name:** Datamex College of Saint Adeline – Parañaque
- **Institution Type:** Private Non-Sectarian School (Est. 2010)
- **Institutional Theme:** *"Every Student Matters"*
- **Address:** 8167 – Datamex Compound, Dr. A. Santos Ave., Sucat, Parañaque City, 1700
- **Official Facebook Page:** `https://www.facebook.com/CollegeofStAdelineParanaque`
- **Google Maps Query Link:** `https://www.google.com/maps/search/?api=1&query=8167+Datamex+Compound+Dr.+A.+Santos+Ave.+Sucat+Paranaque+City+1700`
- **Active Academic Offerings:**
  - Basic Education: Kinder to Grade 10 (Preschool, Elementary, Junior High School)
  - Senior High School (Grades 11–12): **ABM**, **HUMSS**, **GAS** (Academic Track) and **ICT**, **HE** (TVL Track)
  - College: **4-Year BS Information Technology (BSIT)** only

### Content Policy for Unsupplied / Sample Data
- **Phone & Email (`src/data/campus.ts`):** Typed as `string | null` and set to `null` in v1 (UI gracefully omits missing phone/email rows and directs online inquiries to the verified Official Facebook Page and walk-in desk).
- **Sample News, Events & Mission/Vision (`src/data/news.ts`, `src/data/events.ts`, `src/data/campus.ts`):** Populate with dignified, Parañaque-appropriate sample announcements, events, and institutional overview copy so the stakeholder preview looks complete and balanced. Each sample news/event item includes an `isSample?: boolean` flag and clear inline code comments in `src/data/` noting what school administrators should replace before public launch (never fabricating unverifiable numbers or fake quotes).

---

## 4. Approaches Considered

We evaluated three build architectures for this static institutional website:

| Approach | Summary | Tradeoffs |
|---|---|---|
| **1. Next.js (App Router) + TypeScript + Tailwind CSS** *(Selected)* | Multi-page static routes (`/`, `/academics`, `/admissions`, `/campus-life`, `/news-events`, `/news-events/[slug]`, `/about`), shared crest header/footer layout, token-driven CSS custom properties, automatic image optimization. | Requires Node build step; deploys cleanly to Vercel/Netlify and lets online pre-enrollment or API routes drop in later without a rewrite. |
| **2. Vite + React + TypeScript + Tailwind CSS** | Client-side SPA outputting a static `dist/` folder for basic web hosting. | Weaker out-of-the-box SEO for public Google searches ("Datamex Parañaque BSIT"); requires a separate backend later if enrollment forms are added. |
| **3. Plain HTML + CSS + Vanilla JS** | Standalone `.html` files sharing one CSS stylesheet and minimal JS. | Zero build step, but header/footer markup must be manually synced across pages and future dynamic features require rework. |

**Decision:** The user selected **Approach 1 (Next.js App Router + TypeScript + Tailwind CSS)** for strong public SEO, clean shared layout architecture, and effortless extensibility for future enrollment features.

---

## 5. Visual Identity & Design Token System

Merges the user's UChicago `DESIGN.md`, our live inspection & deterministic color measurement of `uchicago.edu`, and the official uploaded **DCSA Crest Logo** (`EST 2010`).

### Brand Asset Source
- **Official Crest File:** Copy from `C:/Users/Chase/.gemini/antigravity/brain/1a5ac55f-d6e3-4513-bfeb-67838c8541f3/.user_uploaded/media_1795866261715_ffc4b65d.png` into `public/images/dcsa-crest.png` during project setup.
- **Usage:** Centerpiece of the centered white architectural shield crest in `SiteHeader` and rendered cleanly on a crisp white crest frame inside the charcoal `SiteFooter`.

### Color Tokens (`src/app/globals.css`)
All components must reference semantic tokens—no hardcoded hex colors inside JSX components:

| Token | Value | Role |
|---|---|---|
| `--color-brand-maroon` | `#800000` | Primary brand anchor: top utility bar, hero CTA strip, serif editorial section headings, primary links, active borders |
| `--color-brand-maroon-dark` | `#5E0000` | Hover/active state for maroon controls |
| `--color-brand-slate` | `#002A3A` | Deep slate-navy caption panels on 4-column Campus News cards |
| `--color-surface-canvas` | `#FAFAFA` | Primary page canvas (~50% visual coverage) |
| `--color-surface-white` | `#FFFFFF` | Header main bar, crisp cards, alternating editorial bands |
| `--color-surface-stone` | `#F3F3F3` | Alternating architectural section backgrounds and subtle elevated panels |
| `--color-surface-charcoal` | `#404040` | Dark featured BSIT spotlight band and institutional footer |
| `--color-text-primary` | `#2B2B2B` | High-contrast body copy on light backgrounds (WCAG AAA > 12:1 on white) |
| `--color-text-secondary` | `#4D4D4D` | Navigation links, uppercase section titles, secondary metadata |
| `--color-text-inverse` | `#FFFFFF` | Text on maroon, slate, dark hero, and charcoal bands |
| `--color-text-inverse-muted` | `#E2E5E8` | Secondary copy on dark charcoal/slate surfaces |
| `--color-border-hairline` | `#D9D9D9` | Crisp `1px` architectural dividers, event card borders, subtle separators |
| `--color-border-strong` | `#800000` | Ghost button outlines on light surfaces |

### Typography (`next/font/google`)
- **Editorial Serif (`--font-serif`):** `Source Serif 4` (weights 400, 600, 700) — mirrors `UChicagoSerif` for editorial headlines, maroon narrative headings, and institutional titles.
- **UI & Body Sans (`--font-sans`):** `Source Sans 3` (weights 400, 500, 600, 700) — mirrors `UChicagoSansSerif` for uppercase tracked navigation (`letter-spacing: 0.06em`), uppercase section titles (`26px`, weight 600), buttons, and comfortable `16px–18px` body copy (`line-height: 1.7`).
- **Type Scale Tokens:**
  - `--text-xs`: `13px` (captions, source labels, footer metadata — minimum functional floor ≥ 12px)
  - `--text-sm`: `15px` (nav items, buttons, utility links)
  - `--text-base`: `17px` (default editorial body copy)
  - `--text-lg`: `26px` (uppercase tracked section headers)
  - `--text-h3`: `36px` (serif maroon editorial split headings)
  - `--text-xl`: `44px` (hero and featured spotlight serif headings; responsive via `clamp()`)

### Shape, Elevation & Motion
- **Geometry (`--radius-none: 0px`):** Sharp `0px` architectural corners across buttons, cards, images, navigation bars, and inputs (intentionally overriding the raw `DESIGN.md` auto-detected `14px` radius to match verified live `uchicago.edu`).
- **Centered Header Shield:** Architectural white badge dipping gently below the main nav bar (`clip-path: polygon(0 0, 100% 0, 100% 82%, 50% 100%, 0 82%)`) with subtle depth shadow only on that badge and transient drawers.
- **Card Discipline:** Zero blurry drop shadows at rest and zero decorative colored stripes on card edges. Visual grouping uses alternating `#FFFFFF` / `#F3F3F3` bands, `#002A3A` slate news footers, and crisp `1px` hairline borders where explicit framing helps (such as event cards).
- **Motion:** Functional and snappy (`150ms–250ms ease`), honoring `prefers-reduced-motion`. No scroll-jacking fade-ins—content paints immediately readable.

---

## 6. Site Architecture & Route Specifications (6 Top-Level Routes + Article Details)

### Shared Shell
1. **Two-Tier Architectural Header (`src/components/SiteHeader.tsx`):**
   - **Top Utility Bar (`#800000`):** Left links (`News`, `Events`, `Parañaque Campus`); Right links (`Official Facebook`, `Visit Campus`, Quick-Search button opening an accessible client-side search drawer across pages, programs, SHS strands, admission steps, and news).
   - **Main White Nav Bar (`#FFFFFF`, symmetrically balanced around centered DCSA crest):**
     - Left nav: `About` (`/about`), `Academics` (`/academics`), `Admissions` (`/admissions`)
     - Centerpiece: White shield badge with `public/images/dcsa-crest.png` + `DCSA PARAÑAQUE` linking to `/`
     - Right nav: `Campus Life` (`/campus-life`), `News & Events` (`/news-events`), plus sharp maroon-outlined `Visit Us` CTA (`/about#visit`)
   - **Mobile (<1024px):** Top maroon bar + white header with crest/name left and accessible hamburger/drawer navigation right (Escape key + focus trap + active route indicator).
2. **Institutional Footer (`src/components/SiteFooter.tsx`, `#404040`):**
   - Official DCSA crest emblem + **Datamex College of Saint Adeline – Parañaque**
   - Verified address: **8167 – Datamex Compound, Dr. A. Santos Ave., Sucat, Parañaque City, 1700**
   - Verified link to Official Facebook Page + Google Maps directions link
   - 2-column institutional links (all 6 routes + program anchors)
   - Institutional statement ("Private Non-Sectarian School • Every Student Matters") + copyright line.

### Route 1: Home (`/`) — Blended Option A + Option B
1. **Full-Bleed Campus Hero:** Editorial campus visual with subtle readability scrim, serif display headline (*"Every Student Matters. From First Steps to IT Careers."*), concise Parañaque subheadline (*"Datamex College of Saint Adeline – Parañaque • Kinder–Grade 10, Senior High School & 4-Year BSIT"*).
2. **Solid Maroon 3-Button Action Strip (`#800000`):** Three crisp white-outlined `0px` ghost buttons: `Explore Programs` (`/academics`), `Admission Requirements` (`/admissions`), `Visit Parañaque Campus` (`/about#visit`).
3. **Academic Pathways (`#FFFFFF`):** Centered `ACADEMIC PATHWAYS` + 3 equal-height architectural cards:
   - **Basic Education (Kinder – Grade 10)** → `/academics#basic-ed`
   - **Senior High School (ICT, ABM, HUMSS, GAS, HE)** → `/academics#senior-high`
   - **College: 4-Year BSIT** → `/academics#college-bsit`
4. **Flagship 4-Year BSIT Spotlight (`#404040`):** Dark charcoal UChicago-style campaign spotlight highlighting Parañaque's 4-Year Bachelor of Science in Information Technology (software dev, networking, databases, capstone) + `Explore BSIT Curriculum` CTA + IT lab imagery.
5. **Latest Campus News (`#FFFFFF`):** 4-column grid of photo-top + `#002A3A` slate caption cards linking to `/news-events/[slug]` + sharp outlined `See All News` button (`/news-events`).
6. **Distinctly Datamex Parañaque (`#F3F3F3`):** 50/50 editorial split (*"Every Student Matters"* campus story + inline `Learn More` link to `/about` + campus imagery) followed by a **5-Column Vertical Portrait Campus Life Strip** linking to `/campus-life`.
7. **Walk-In Enrollment Steps + Upcoming Events (`#FFFFFF`):**
   - Compact 3-step horizontal guide (`1. Prepare Requirements` → `2. Visit Sucat Campus` → `3. Confirm Enrollment`) linking to `/admissions`.
   - 4-column hairline-bordered **Upcoming Events** grid (`Month / Day` top divider, title, time, campus room/venue) + `See Full Calendar` button (`/news-events#events`).

### Route 2: Academics (`/academics`)
- Clean editorial page header + in-page section jump navigation (`Basic Education K–10`, `Senior High School`, `College: 4-Year BSIT`).
- **Basic Education (`#basic-ed`):** Preschool (Kinder), Elementary (Grades 1–6), and Junior High School (Grades 7–10).
- **Senior High School (`#senior-high`):** Structured breakdown of all 5 verified Parañaque strands grouped by track:
  - **Academic Track:** ABM (Accountancy, Business & Management), HUMSS (Humanities & Social Sciences), GAS (General Academic Strand)
  - **TVL Track:** ICT (Information & Communications Technology), HE (Home Economics)
- **College — 4-Year BSIT (`#college-bsit`):** Flagship degree overview, Year 1–4 progression roadmap, core IT competencies (programming, web/mobile systems, networking, databases, security, capstone & OJT), and career pathways—explicitly presenting BSIT as the active 4-year college program at Parañaque.

### Route 3: Admissions Guide (`/admissions`)
- Static, zero-backend walk-in guide tailored to parents and applicants.
- **3-Step Walk-In Process** referencing the campus address (`8167 – Datamex Compound, Dr. A. Santos Ave., Sucat, Parañaque City`).
- **Interactive Tabbed Requirements Checklist** (accessible ARIA tabs, client state only): **Kinder – Grade 10**, **Senior High School (ICT/ABM/HUMSS/GAS/HE)**, and **College (4-Year BSIT Freshmen & Transferees)**.
- **Admissions FAQ Accordion** + direct CTA to message the Official Facebook Page or visit campus.

### Route 4: Campus Life (`/campus-life`)
- Dedicated editorial showcase of student life, academic community, computer laboratories & classrooms, student activities, and photo highlights—mirroring UChicago's *Life at UChicago* section and keeping the top nav symmetrically balanced.

### Route 5: News & Events (`/news-events`) + Article Details (`/news-events/[slug]`)
- **News & Announcements:** Filterable by category (`All`, `BSIT`, `Senior High`, `Basic Education`, `Campus Notices`) over `src/data/news.ts`; every card links to its statically generated detail route `/news-events/[slug]` (`generateStaticParams` + back navigation + related announcements).
- **Upcoming School Events (`#events`):** Full structured calendar grid over `src/data/events.ts`.

### Route 6: About & Visit Parañaque (`/about`)
- **About DCSA Parañaque:** Institutional overview (`Private Non-Sectarian School`, Est. 2010, *"Every Student Matters"*), Mission, Vision, and Core Values.
- **Visit Our Campus (`#visit`):** Exact verified address (`8167 – Datamex Compound, Dr. A. Santos Ave., Sucat, Parañaque City, 1700`), Google Maps external link, official Facebook Page CTA (`https://www.facebook.com/CollegeofStAdelineParanaque`), commuting landmarks along Sucat Road, and editable office hours/contact slot ready for future phone/email additions.

---

## 7. Decisions Made vs. Builder Calls

### Decided by the User
- **Branch Scope:** Datamex College of Saint Adeline – Parañaque branch only (`8167 – Datamex Compound, Dr. A. Santos Ave., Sucat, Parañaque City, 1700`).
- **Programs:** Kinder to Grade 10, Senior High School (**ICT, ABM, HUMSS, GAS, HE**), and College (**4-Year BSIT** only).
- **Official Brand Assets & Channels:** Uploaded DCSA crest (`EST 2010`), Official Facebook (`https://www.facebook.com/CollegeofStAdelineParanaque`), *"Private Non-Sectarian School"*, *"Every Student Matters"*.
- **v1 Scope Boundary:** Static informational campus website first (no online pre-enrollment backend or inquiry form server yet).
- **Visual Direction & Homepage:** University of Chicago editorial aesthetic + merged Option A & Option B blueprint.
- **Tech Stack:** Next.js (App Router) + TypeScript + Tailwind CSS.

### Builder Calls Made (Check While Reading)
1. **6 Separate Routes + Static News Article Pages:** Separated `/campus-life` and `/news-events` (plus `/news-events/[slug]` via `generateStaticParams`) so the desktop header stays symmetrically balanced around the centered DCSA crest (`About` · `Academics` · `Admissions` | **[Crest]** | `Campus Life` · `News & Events` · `Visit Us`) and every News card opens a real shareable article page.
2. **No Fabricated Phone/Email:** Kept `phone` and `email` optional (`null`) in `src/data/campus.ts` so we never display fake contact numbers; online visitors are directed cleanly to the verified Official Facebook Page and physical Sucat campus address.
3. **Typography Pairing:** Selected `Source Serif 4` + `Source Sans 3` via `next/font/google` as crisp, open-licensed counterparts to UChicago's proprietary typefaces.
4. **Sharp `0px` Geometry & WCAG AAA Body Text:** Kept `0px` architectural corners across cards/buttons (overriding the raw `DESIGN.md` auto-detected `14px`) and set primary body copy to `#2B2B2B` for high-contrast legibility.
5. **Local Image Assets & Placeholder Imagery:** Use the real uploaded DCSA crest in `public/images/dcsa-crest.png` and generate/include cohesive editorial campus & IT-lab imagery locally in `public/images/` so real Parañaque campus photos can drop in later by replacing files.
6. **Clean Git Hygiene:** Add `.superpowers/` to `.gitignore` when scaffolding the Next.js project.

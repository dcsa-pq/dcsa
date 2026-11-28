# Datamex College of Saint Adeline – Parañaque Website Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the 6-route static institutional website (plus static news article detail pages) for Datamex College of Saint Adeline – Parañaque in Next.js App Router, faithful to the University of Chicago Design DNA and featuring the official DCSA crest logo.

**Architecture:** Next.js App Router (TypeScript) with Tailwind CSS v4 `@theme inline` tokens in `globals.css`, Google Fonts (`Source Serif 4` + `Source Sans 3`) via `next/font/google`, a shared two-tier centered-crest shell (`SiteHeader` + `SiteFooter`), typed static campus data modules under `src/data/`, and statically pre-rendered routes (`/`, `/academics`, `/admissions`, `/campus-life`, `/news-events`, `/news-events/[slug]`, `/about`). Interactive UI (Quick Search drawer, mobile menu, Admissions requirements tabs, FAQ accordion, News category filter) uses lightweight client components with zero backend dependencies.

**Tech Stack:** Next.js (App Router), React 19, TypeScript, Tailwind CSS v4, `lucide-react`, Vitest, `@testing-library/react`, `@testing-library/jest-dom`, `jsdom`.

**Spec:** `docs/superpowers/specs/2026-11-28-dcsa-paranaque-website-design.md`

## Global Constraints

- **Branch Scope:** Datamex College of Saint Adeline – Parañaque only (`8167 – Datamex Compound, Dr. A. Santos Ave., Sucat, Parañaque City, 1700`, `Private Non-Sectarian School`, Est. 2010, `"Every Student Matters"`, Official Facebook `https://www.facebook.com/CollegeofStAdelineParanaque`).
- **Active Academic Offerings Only:** Basic Education (Kinder–Grade 10), Senior High School (`ABM`, `HUMSS`, `GAS`, `ICT`, `HE`), and College (**4-Year BSIT** only). Never list unoffered college programs or TESDA courses.
- **No Fabricated Contact Info or Proof:** `phone` and `email` in `src/data/campus.ts` remain `null` until supplied; never invent phone numbers, emails, fake student stats, or fake testimonials.
- **Official Crest Source:** Copy `C:/Users/Chase/.gemini/antigravity/brain/1a5ac55f-d6e3-4513-bfeb-67838c8541f3/.user_uploaded/media_1795866261715_ffc4b65d.png` into `public/images/dcsa-crest.png`.
- **Design Token Discipline:** Reference semantic CSS custom properties (`--color-brand-maroon: #800000`, `--color-brand-slate: #002A3A`, `--color-surface-charcoal: #404040`, `--color-surface-canvas: #FAFAFA`, `--color-surface-white: #FFFFFF`, `--color-surface-stone: #F3F3F3`, `--color-text-primary: #2B2B2B`, `--color-text-secondary: #4D4D4D`, `--color-border-hairline: #D9D9D9`). Sharp `0px` corners across all cards, buttons, inputs, and headers; zero blurry shadows at rest; zero decorative colored stripes on card edges; minimum functional text ≥ `12px` (`13px` smallest metadata).
- **Accessibility & Motion:** WCAG AA/AAA contrast, semantic landmarks (`header`, `nav`, `main`, `footer`), skip-to-content link, keyboard support (`Tab`, `Enter`, `Escape`, arrow keys on tabs), `prefers-reduced-motion` respected, no scroll-jacking fade-ins.
- **v1 Boundary:** Zero backend APIs, zero online pre-enrollment/inquiry submission forms, zero login portals.

## Review Focus

1. **Unknown slug on `/news-events/[slug]`:** Passing a nonexistent slug must invoke Next.js `notFound()` rather than throwing a runtime error (tested in Task 6).
2. **Adverse Search Queries:** Empty strings, whitespace-only input, mixed case, and regex metacharacters (`.*+?^$()[]`) in `searchSite()` / `SearchDrawer` must never throw and must render clean suggested links or an explicit no-results state (tested in Task 2 & Task 3).
3. **Null Optional Contact Fields:** With `phone: null` and `email: null` in `campus.ts`, `SiteFooter` and `/about` must omit empty contact rows and never render `"null"` or broken `tel:`/`mailto:` anchors (tested in Task 3 & Task 6).
4. **Keyboard Navigation & Dismissals:** `Escape` must close `SearchDrawer` and the mobile navigation drawer; `ArrowRight`/`ArrowLeft`/`Home`/`End` must switch `AdmissionsTabs` with synchronized `aria-selected` and `tabpanel` visibility (tested in Task 3 & Task 5).
5. **Strict Parañaque Program Scope Invariant:** Automated data tests must verify strictly 1 college program (`BSIT`), strictly the 5 verified SHS strands (`ABM`, `HUMSS`, `GAS`, `ICT`, `HE`), and zero references to unoffered programs or other Datamex branches (tested in Task 2).

---

## File Structure

```text
c:\Users\Chase\Documents\datamex\
├── .gitignore                        # Includes .superpowers/, .next/, node_modules/
├── next.config.ts                    # Next.js config (images unoptimized: false / local images)
├── vitest.config.ts                  # Vitest + jsdom + @/ path alias config
├── vitest.setup.ts                   # @testing-library/jest-dom setup
├── public/images/
│   ├── dcsa-crest.png                # Official uploaded DCSA crest logo
│   ├── hero-campus.png               # Generated editorial Philippine campus hero visual
│   ├── bsit-lab.png                  # Generated modern college IT laboratory spotlight image
│   ├── news-enrollment.png           # Editorial campus announcement visuals (4 images)
│   ├── news-capstone.png
│   ├── news-shs.png
│   ├── news-basiced.png
│   └── life-1.png .. life-5.png      # 5 vertical portrait campus life strip visuals
├── src/
│   ├── app/
│   │   ├── globals.css               # Design tokens (:root) + Tailwind v4 @theme inline
│   │   ├── layout.tsx                # Source Serif 4 + Source Sans 3, Skip link, Shell
│   │   ├── page.tsx                  # Route 1: Blended Option A + B Flagship Home
│   │   ├── academics/page.tsx        # Route 2: K–10, Senior High (5 strands), 4-Yr BSIT
│   │   ├── admissions/page.tsx       # Route 3: Walk-in steps, Tabbed checklists, FAQ
│   │   ├── campus-life/page.tsx      # Route 4: Community, Labs, Student Life Gallery
│   │   ├── news-events/
│   │   │   ├── page.tsx              # Route 5: Filterable News + School Calendar (#events)
│   │   │   └── [slug]/page.tsx       # Static News Article Detail (generateStaticParams)
│   │   └── about/page.tsx            # Route 6: About Est. 2010 + Visit Sucat Campus (#visit)
│   ├── components/
│   │   ├── SiteHeader.tsx            # Two-tier maroon/white nav + centered shield crest + mobile drawer
│   │   ├── SearchDrawer.tsx          # Client-side accessible quick-search overlay
│   │   ├── SiteFooter.tsx            # Charcoal institutional footer
│   │   ├── PageHeader.tsx            # Editorial inner-page banner with breadcrumb
│   │   ├── AdmissionsTabs.tsx        # Accessible ARIA requirements tabs (K–10 / SHS / BSIT)
│   │   ├── FaqAccordion.tsx          # Accessible admissions FAQ accordion
│   │   └── NewsFilterGrid.tsx        # Category-filtered slate news cards
│   ├── data/
│   │   ├── campus.ts                 # Verified Parañaque campus identity, address, FB, mission, gallery
│   │   ├── academics.ts              # Basic Ed K–10, 5 SHS strands, 4-Year BSIT curriculum
│   │   ├── admissions.ts             # Walk-in steps, requirements per level, FAQ
│   │   ├── news.ts                   # Sample Parañaque campus news articles with slugs
│   │   └── events.ts                 # Sample Parañaque school calendar events
│   └── lib/
│       └── search.ts                 # Client-side static search index across pages/programs/news
└── tests/
    ├── foundation.test.ts            # Task 1: Design tokens & official crest verification
    ├── data-and-search.test.ts       # Task 2: Program invariants, null contact fields, search edge cases
    ├── shell.test.tsx                # Task 3: Header, centered crest, SearchDrawer, Footer
    ├── home.test.tsx                 # Task 4: Blended homepage 7-section verification
    ├── academics-admissions.test.tsx # Task 5: 5 SHS strands, BSIT-only, ARIA tabs keyboard nav
    └── secondary-pages.test.tsx      # Task 6: Campus life, News filter, [slug] notFound, About
```

---

### Task 1: Project Scaffold, Design Tokens, Brand Crest & Editorial Assets

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `.gitignore`
- Create: `vitest.config.ts`, `vitest.setup.ts`
- Create: `public/images/dcsa-crest.png` (copied from uploaded user asset)
- Create: `public/images/hero-campus.png`, `public/images/bsit-lab.png`, `public/images/news-enrollment.png`, `public/images/news-capstone.png`, `public/images/news-shs.png`, `public/images/news-basiced.png`, `public/images/life-1.png`..`life-5.png`
- Create: `src/app/globals.css`, `src/app/layout.tsx`
- Test: `tests/foundation.test.ts`

**Interfaces:**
- Produces:
  - CSS custom properties in `src/app/globals.css` (`--color-brand-maroon`, `--color-brand-maroon-dark`, `--color-brand-slate`, `--color-surface-canvas`, `--color-surface-white`, `--color-surface-stone`, `--color-surface-charcoal`, `--color-text-primary`, `--color-text-secondary`, `--color-text-inverse`, `--color-text-inverse-muted`, `--color-border-hairline`, `--color-border-strong`, `--font-serif`, `--font-sans`) exposed to Tailwind v4 via `@theme inline`.
  - Root `RootLayout` in `src/app/layout.tsx` configuring `Source_Serif_4` (`--font-source-serif-4`) and `Source_Sans_3` (`--font-source-sans-3`).
  - Local image assets in `public/images/`.

- [ ] **Step 1: Initialize Git repo (if absent), scaffold Next.js + TypeScript + Tailwind CSS v4 + Vitest, and update `.gitignore`**

Initialize project dependencies (`next`, `react`, `react-dom`, `lucide-react`, and devDependencies `typescript`, `@types/react`, `@types/node`, `tailwindcss`, `@tailwindcss/postcss`, `eslint`, `eslint-config-next`, `vitest`, `@vitejs/plugin-react`, `@testing-library/react`, `@testing-library/jest-dom`, `jsdom`) without clobbering `docs/` or `.superpowers/`. Add `.superpowers/` to `.gitignore`. Configure `vitest.config.ts` (jsdom environment, `@/` alias to `./src`, setup file `./vitest.setup.ts`) and `package.json` scripts (`dev`, `build`, `start`, `lint`, `test`).

- [ ] **Step 2: Copy official DCSA crest and generate cohesive local editorial imagery**

Copy `C:/Users/Chase/.gemini/antigravity/brain/1a5ac55f-d6e3-4513-bfeb-67838c8541f3/.user_uploaded/media_1795866261715_ffc4b65d.png` to `public/images/dcsa-crest.png`. Generate cohesive, warm, authentic Philippine academic photography locally into `public/images/` (`hero-campus.png`, `bsit-lab.png`, 4 news images, and 5 vertical campus life portraits) using `image-generator` with realistic documentary school photography direction (no generic neon/cyberpunk tropes).

- [ ] **Step 3: Write failing foundation test in `tests/foundation.test.ts`**

```ts
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

describe("foundation tokens and assets", () => {
  it("bundles the official DCSA crest image", () => {
    const crestPath = path.join(process.cwd(), "public/images/dcsa-crest.png");
    expect(fs.existsSync(crestPath)).toBe(true);
    expect(fs.statSync(crestPath).size).toBeGreaterThan(10_000);
  });

  it("defines required UChicago-aligned design tokens and 0px radius in globals.css", () => {
    const css = fs.readFileSync(path.join(process.cwd(), "src/app/globals.css"), "utf8");
    expect(css).toContain("--color-brand-maroon: #800000");
    expect(css).toContain("--color-brand-slate: #002A3A");
    expect(css).toContain("--color-surface-charcoal: #404040");
    expect(css).toContain("--color-surface-stone: #F3F3F3");
    expect(css).toContain("--color-text-primary: #2B2B2B");
    expect(css).toContain("@theme inline");
    expect(css).toContain("prefers-reduced-motion");
  });
});
```

- [ ] **Step 4: Run test to verify it fails**

Run: `npx vitest run tests/foundation.test.ts`
Expected: FAIL because `src/app/globals.css` does not yet contain the custom token definitions.

- [ ] **Step 5: Implement `src/app/globals.css` and base `src/app/layout.tsx`**

Author `src/app/globals.css` with `@import "tailwindcss";`, `:root` tokens matching Spec Section 5, `@theme inline` bindings for fonts and colors, focus-visible ring utility (`2px solid var(--color-brand-maroon)` with offset), and `@media (prefers-reduced-motion: reduce)`. Author `src/app/layout.tsx` loading `Source_Serif_4` (`weights: ["400", "600", "700"]`, `variable: "--font-source-serif-4"`) and `Source_Sans_3` (`weights: ["400", "500", "600", "700"]`, `variable: "--font-source-sans-3"`), setting site-wide SEO metadata for Datamex College of Saint Adeline – Parañaque, and rendering a keyboard-accessible skip-to-main link.

- [ ] **Step 6: Run foundation test to verify it passes**

Run: `npx vitest run tests/foundation.test.ts`
Expected: PASS (all tests green).

- [ ] **Step 7: Commit**

```bash
git add .gitignore package.json package-lock.json tsconfig.json next.config.ts postcss.config.mjs vitest.config.ts vitest.setup.ts public/images src/app/globals.css src/app/layout.tsx tests/foundation.test.ts
git commit -m "chore: scaffold Next.js project, UChicago design tokens, and DCSA brand assets"
```

---

### Task 2: Typed Parañaque Data Layer & Client-Side Search Engine

**Files:**
- Create: `src/data/campus.ts`
- Create: `src/data/academics.ts`
- Create: `src/data/admissions.ts`
- Create: `src/data/news.ts`
- Create: `src/data/events.ts`
- Create: `src/lib/search.ts`
- Test: `tests/data-and-search.test.ts`

**Interfaces:**
- Produces:
  - `CAMPUS_INFO` in `src/data/campus.ts` (`name`, `shortName`, `branch`, `institutionType`, `establishedYear`, `motto`, `address`, `mapsUrl`, `facebookUrl`, `phone: string | null`, `email: string | null`, `officeHours`, `mission`, `vision`, `coreValues`, `campusLifeStrip`, `facilities`, `commuteLandmarks`).
  - `BASIC_ED_LEVELS`, `SHS_TRACKS`, `SHS_STRANDS`, `BSIT_PROGRAM`, `ACADEMIC_PATHWAYS` in `src/data/academics.ts`.
  - `ENROLLMENT_STEPS`, `REQUIREMENT_GROUPS`, `ADMISSIONS_FAQS` in `src/data/admissions.ts`.
  - `NEWS_ARTICLES: NewsArticle[]`, `NEWS_CATEGORIES`, `getNewsBySlug(slug: string): NewsArticle | undefined` in `src/data/news.ts`.
  - `CAMPUS_EVENTS: CampusEvent[]` in `src/data/events.ts`.
  - `searchSite(query: string): SearchResult[]` and `QUICK_SEARCH_LINKS: SearchResult[]` in `src/lib/search.ts`.

- [ ] **Step 1: Write failing tests in `tests/data-and-search.test.ts`**

```ts
import { describe, expect, it } from "vitest";
import { CAMPUS_INFO } from "@/data/campus";
import { ACADEMIC_PATHWAYS, BSIT_PROGRAM, SHS_STRANDS } from "@/data/academics";
import { NEWS_ARTICLES, getNewsBySlug } from "@/data/news";
import { searchSite } from "@/lib/search";

describe("Parañaque campus data invariants", () => {
  it("uses verified Parañaque address, Facebook URL, and keeps unprovided phone/email null", () => {
    expect(CAMPUS_INFO.address).toBe("8167 – Datamex Compound, Dr. A. Santos Ave., Sucat, Parañaque City, 1700");
    expect(CAMPUS_INFO.facebookUrl).toBe("https://www.facebook.com/CollegeofStAdelineParanaque");
    expect(CAMPUS_INFO.institutionType).toBe("Private Non-Sectarian School");
    expect(CAMPUS_INFO.motto).toBe("Every Student Matters");
    expect(CAMPUS_INFO.phone).toBeNull();
    expect(CAMPUS_INFO.email).toBeNull();
  });

  it("exposes strictly the 5 verified SHS strands and BSIT as the sole college degree", () => {
    expect(SHS_STRANDS.map((s) => s.code).sort()).toEqual(["ABM", "GAS", "HE", "HUMSS", "ICT"]);
    expect(ACADEMIC_PATHWAYS).toHaveLength(3);
    expect(BSIT_PROGRAM.code).toBe("BSIT");
    expect(BSIT_PROGRAM.durationYears).toBe(4);
    const serialized = JSON.stringify({ ACADEMIC_PATHWAYS, BSIT_PROGRAM, SHS_STRANDS });
    expect(serialized).not.toMatch(/TESDA|Hospitality Management|Fairview|Valenzuela|Caloocan/i);
  });

  it("provides unique news slugs and lookup helper", () => {
    const slugs = NEWS_ARTICLES.map((a) => a.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    expect(getNewsBySlug(slugs[0])?.title).toBe(NEWS_ARTICLES[0].title);
    expect(getNewsBySlug("does-not-exist")).toBeUndefined();
  });
});

describe("searchSite", () => {
  it("finds BSIT, SHS strands, and news case-insensitively", () => {
    expect(searchSite("bsit").some((r) => r.href.includes("/academics"))).toBe(true);
    expect(searchSite("HUMSS").some((r) => r.title.includes("HUMSS"))).toBe(true);
    expect(searchSite("enrollment").length).toBeGreaterThan(0);
  });

  it("handles empty, whitespace, and regex metacharacters safely", () => {
    expect(searchSite("")).toEqual([]);
    expect(searchSite("   ")).toEqual([]);
    expect(() => searchSite(".*+?^$()[]\\")).not.toThrow();
    expect(searchSite(".*+?^$()[]\\")).toEqual([]);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/data-and-search.test.ts`
Expected: FAIL because `@/data/*` and `@/lib/search` do not exist yet.

- [ ] **Step 3: Implement `src/data/campus.ts`, `academics.ts`, `admissions.ts`, `news.ts`, `events.ts`, and `src/lib/search.ts`**

Populate all 5 typed data modules using verified Parañaque facts verbatim from Spec Section 3, realistic editable sample news/events marked with `isSample: true` and clear inline admin replacement comments, standard DepEd/CHED walk-in enrollment document checklists in `admissions.ts`, and pure substring-matching (non-regex) `searchSite(query)` in `src/lib/search.ts`.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/data-and-search.test.ts`
Expected: PASS (all tests green).

- [ ] **Step 5: Commit**

```bash
git add src/data src/lib/search.ts tests/data-and-search.test.ts
git commit -m "feat: add verified Parañaque campus data layer and client-side search index"
```

---

### Task 3: Shared Two-Tier Architectural Header, Search Drawer & Institutional Footer

**Files:**
- Create: `src/components/SearchDrawer.tsx`
- Create: `src/components/SiteHeader.tsx`
- Create: `src/components/SiteFooter.tsx`
- Create: `src/components/PageHeader.tsx`
- Modify: `src/app/layout.tsx`
- Test: `tests/shell.test.tsx`

**Interfaces:**
- Consumes: `CAMPUS_INFO` (`src/data/campus.ts`), `searchSite`, `QUICK_SEARCH_LINKS` (`src/lib/search.ts`), `public/images/dcsa-crest.png`.
- Produces:
  - `SiteHeader()` — client component rendering top `#800000` utility bar, centered shield crest dipping cleanly into page, 3-left (`About`, `Academics`, `Admissions`) / 3-right (`Campus Life`, `News & Events`, `Visit Us`) symmetric desktop nav, mobile drawer, and `SearchDrawer`.
  - `SearchDrawer({ isOpen, onClose }: { isOpen: boolean; onClose: () => void })`.
  - `SiteFooter()` — `#404040` institutional footer omitting `phone`/`email` when `null`.
  - `PageHeader({ eyebrow, title, description, breadcrumbs }: PageHeaderProps)` — reusable editorial banner for inner routes.

- [ ] **Step 1: Write failing tests in `tests/shell.test.tsx`**

```tsx
import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

vi.mock("next/navigation", () => ({
  usePathname: () => "/academics",
}));

describe("SiteHeader and SearchDrawer", () => {
  it("renders centered DCSA crest and all 6 symmetric navigation routes", () => {
    render(<SiteHeader />);
    expect(screen.getByAltText(/Datamex College of Saint Adeline/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /^About$/i })).toHaveAttribute("href", "/about");
    expect(screen.getByRole("link", { name: /^Academics$/i })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: /^Admissions$/i })).toHaveAttribute("href", "/admissions");
    expect(screen.getByRole("link", { name: /^Campus Life$/i })).toHaveAttribute("href", "/campus-life");
    expect(screen.getByRole("link", { name: /^News & Events$/i })).toHaveAttribute("href", "/news-events");
  });

  it("opens SearchDrawer, filters results, shows no-results state, and closes on Escape", () => {
    render(<SiteHeader />);
    fireEvent.click(screen.getByRole("button", { name: /Search/i }));
    const input = screen.getByRole("searchbox");
    fireEvent.change(input, { target: { value: "BSIT" } });
    expect(screen.getByText(/Bachelor of Science in Information Technology/i)).toBeInTheDocument();
    fireEvent.change(input, { target: { value: "zzzz-no-match" } });
    expect(screen.getByText(/No matching pages or programs found/i)).toBeInTheDocument();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("searchbox")).not.toBeInTheDocument();
  });

  it("opens mobile menu drawer and closes on Escape", () => {
    render(<SiteHeader />);
    const toggle = screen.getByRole("button", { name: /Toggle navigation menu/i });
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    fireEvent.keyDown(document, { key: "Escape" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
  });
});

describe("SiteFooter", () => {
  it("renders verified address and Facebook link while omitting null phone/email", () => {
    render(<SiteFooter />);
    expect(screen.getByText(/8167 – Datamex Compound/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Facebook/i })).toHaveAttribute(
      "href",
      "https://www.facebook.com/CollegeofStAdelineParanaque"
    );
    expect(screen.queryByText(/null/i)).not.toBeInTheDocument();
    expect(document.querySelector('a[href^="tel:"]')).toBeNull();
    expect(document.querySelector('a[href^="mailto:"]')).toBeNull();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/shell.test.tsx`
Expected: FAIL because `SiteHeader` and `SiteFooter` do not exist yet.

- [ ] **Step 3: Implement `SearchDrawer.tsx`, `SiteHeader.tsx`, `SiteFooter.tsx`, `PageHeader.tsx`, and wire into `src/app/layout.tsx`**

Build all 4 shell components using strict semantic tokens (`var(--color-*)`), sharp `0px` edges, `lucide-react` icons (no emoji), centered shield-crest geometry in `SiteHeader` with `clip-path`, Escape-key listeners on drawers, and conditional rendering for optional `phone`/`email` in `SiteFooter`. Update `src/app/layout.tsx` to wrap `{children}` inside `<SiteHeader />`, `<main id="main-content">`, and `<SiteFooter />`.

- [ ] **Step 4: Run shell tests to verify they pass**

Run: `npx vitest run tests/shell.test.tsx`
Expected: PASS (all tests green).

- [ ] **Step 5: Commit**

```bash
git add src/components/SearchDrawer.tsx src/components/SiteHeader.tsx src/components/SiteFooter.tsx src/components/PageHeader.tsx src/app/layout.tsx tests/shell.test.tsx
git commit -m "feat: build two-tier UChicago crest header, quick-search drawer, and institutional footer"
```

---

### Task 4: Blended Flagship Homepage (`/`)

**Files:**
- Create: `src/app/page.tsx`
- Test: `tests/home.test.tsx`

**Interfaces:**
- Consumes: `CAMPUS_INFO` (`src/data/campus.ts`), `ACADEMIC_PATHWAYS`, `BSIT_PROGRAM` (`src/data/academics.ts`), `ENROLLMENT_STEPS` (`src/data/admissions.ts`), `NEWS_ARTICLES` (`src/data/news.ts`), `CAMPUS_EVENTS` (`src/data/events.ts`).
- Produces: Statically rendered `/` route implementing all 7 sections of the approved Option A + Option B blueprint.

- [ ] **Step 1: Write failing homepage test in `tests/home.test.tsx`**

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import HomePage from "@/app/page";

describe("Flagship Homepage", () => {
  it("renders hero motto, 3-button maroon action strip, 3 academic pathways, and 4-year BSIT spotlight", () => {
    render(<HomePage />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/Every Student Matters/i);
    expect(screen.getByRole("link", { name: /Explore Programs/i })).toHaveAttribute("href", "/academics");
    expect(screen.getByRole("link", { name: /Admission Requirements/i })).toHaveAttribute("href", "/admissions");
    expect(screen.getByRole("link", { name: /Visit Parañaque Campus/i })).toHaveAttribute("href", "/about#visit");
    expect(screen.getByText(/Basic Education/i)).toBeInTheDocument();
    expect(screen.getByText(/Senior High School/i)).toBeInTheDocument();
    expect(screen.getAllByText(/BS Information Technology|4-Year BSIT/i).length).toBeGreaterThan(0);
  });

  it("renders Latest Campus News linking to detail routes, Distinctly Datamex split, and Upcoming Events", () => {
    render(<HomePage />);
    expect(screen.getByRole("heading", { name: /Latest Campus News/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /Distinctly Datamex Parañaque/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /Upcoming Events/i })).toBeInTheDocument();
    const articleLinks = screen
      .getAllByRole("link")
      .filter((a) => a.getAttribute("href")?.startsWith("/news-events/"));
    expect(articleLinks.length).toBeGreaterThanOrEqual(4);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/home.test.tsx`
Expected: FAIL because `src/app/page.tsx` is still starter boilerplate or missing.

- [ ] **Step 3: Implement `src/app/page.tsx`**

Implement all 7 alternating bands matching Spec Section 6 (Route 1): full-bleed hero with dark readability scrim, solid `#800000` 3-button action strip, 3-column `ACADEMIC PATHWAYS` grid, dark `#404040` 4-Year BSIT spotlight band, 4-column `#002A3A` slate `LATEST CAMPUS NEWS` cards, `#F3F3F3` 50/50 `Distinctly Datamex Parañaque` split + 5-column vertical portrait campus life strip, and 3-step walk-in enrollment summary + 4-column hairline-bordered `UPCOMING EVENTS` grid. Zero decorative colored stripes on cards; sharp `0px` corners everywhere.

- [ ] **Step 4: Run homepage test to verify it passes**

Run: `npx vitest run tests/home.test.tsx`
Expected: PASS (all tests green).

- [ ] **Step 5: Commit**

```bash
git add src/app/page.tsx tests/home.test.tsx
git commit -m "feat: build blended UChicago-style flagship homepage for DCSA Parañaque"
```

---

### Task 5: Academics (`/academics`) & Admissions Guide (`/admissions`) Pages

**Files:**
- Create: `src/app/academics/page.tsx`
- Create: `src/components/AdmissionsTabs.tsx`
- Create: `src/components/FaqAccordion.tsx`
- Create: `src/app/admissions/page.tsx`
- Test: `tests/academics-admissions.test.tsx`

**Interfaces:**
- Consumes: `PageHeader` (`src/components/PageHeader.tsx`), `BASIC_ED_LEVELS`, `SHS_TRACKS`, `SHS_STRANDS`, `BSIT_PROGRAM` (`src/data/academics.ts`), `ENROLLMENT_STEPS`, `REQUIREMENT_GROUPS`, `ADMISSIONS_FAQS` (`src/data/admissions.ts`), `CAMPUS_INFO` (`src/data/campus.ts`).
- Produces:
  - `/academics` route with `#basic-ed`, `#senior-high` (all 5 strands), and `#college-bsit` (4-Year BSIT).
  - `AdmissionsTabs({ groups }: { groups: RequirementGroup[] })` with full ARIA tab keyboard navigation (`ArrowRight`, `ArrowLeft`, `Home`, `End`).
  - `FaqAccordion({ items }: { items: FaqItem[] })` with accessible `aria-expanded` / `aria-controls`.
  - `/admissions` route.

- [ ] **Step 1: Write failing tests in `tests/academics-admissions.test.tsx`**

```tsx
import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import AcademicsPage from "@/app/academics/page";
import AdmissionsPage from "@/app/admissions/page";

describe("Academics page", () => {
  it("renders Basic Ed K–10, all 5 verified SHS strands, and 4-Year BSIT roadmap", () => {
    render(<AcademicsPage />);
    expect(screen.getByText(/Kinder to Grade 10/i)).toBeInTheDocument();
    for (const code of ["ABM", "HUMSS", "GAS", "ICT", "HE"]) {
      expect(screen.getByText(new RegExp(`\\b${code}\\b`))).toBeInTheDocument();
    }
    expect(screen.getByRole("heading", { name: /Bachelor of Science in Information Technology/i })).toBeInTheDocument();
    expect(screen.getByText(/Year 1/i)).toBeInTheDocument();
    expect(screen.getByText(/Year 4/i)).toBeInTheDocument();
  });
});

describe("Admissions page and ARIA tabs", () => {
  it("supports click and keyboard arrow navigation across K–10, SHS, and BSIT requirements", () => {
    render(<AdmissionsPage />);
    const tabs = screen.getAllByRole("tab");
    expect(tabs).toHaveLength(3);
    expect(tabs[0]).toHaveAttribute("aria-selected", "true");

    fireEvent.keyDown(tabs[0], { key: "ArrowRight" });
    expect(tabs[1]).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel")).toHaveTextContent(/Senior High/i);

    fireEvent.keyDown(tabs[1], { key: "End" });
    expect(tabs[2]).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel")).toHaveTextContent(/BSIT/i);

    fireEvent.keyDown(tabs[2], { key: "Home" });
    expect(tabs[0]).toHaveAttribute("aria-selected", "true");
  });

  it("toggles FAQ accordion items accessibly", () => {
    render(<AdmissionsPage />);
    const firstFaq = screen.getAllByRole("button", { expanded: false })[0];
    fireEvent.click(firstFaq);
    expect(firstFaq).toHaveAttribute("aria-expanded", "true");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/academics-admissions.test.tsx`
Expected: FAIL because `/academics`, `/admissions`, `AdmissionsTabs`, and `FaqAccordion` do not exist yet.

- [ ] **Step 3: Implement `src/app/academics/page.tsx`, `src/components/AdmissionsTabs.tsx`, `src/components/FaqAccordion.tsx`, and `src/app/admissions/page.tsx`**

Build `/academics` with in-page jump links (`#basic-ed`, `#senior-high`, `#college-bsit`), grouping SHS strands cleanly into **Academic Track** (`ABM`, `HUMSS`, `GAS`) and **TVL Track** (`ICT`, `HE`), and showcasing the 4-year BSIT roadmap + competencies. Build `AdmissionsTabs` with roving tabindex (`ArrowRight`, `ArrowLeft`, `Home`, `End`), `FaqAccordion` with semantic `<button aria-expanded>`, and `/admissions` referencing the exact verified Sucat Road campus address + Official Facebook Page for walk-in guidance.

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run tests/academics-admissions.test.tsx`
Expected: PASS (all tests green).

- [ ] **Step 5: Commit**

```bash
git add src/app/academics/page.tsx src/components/AdmissionsTabs.tsx src/components/FaqAccordion.tsx src/app/admissions/page.tsx tests/academics-admissions.test.tsx
git commit -m "feat: build Academics (K-10, 5 SHS strands, 4-Yr BSIT) and Admissions Guide pages"
```

---

### Task 6: Campus Life, News & Events (+ `[slug]` Detail), About & Visit, Build & Visual Verification

**Files:**
- Create: `src/app/campus-life/page.tsx`
- Create: `src/components/NewsFilterGrid.tsx`
- Create: `src/app/news-events/page.tsx`
- Create: `src/app/news-events/[slug]/page.tsx`
- Create: `src/app/about/page.tsx`
- Test: `tests/secondary-pages.test.tsx`

**Interfaces:**
- Consumes: `PageHeader`, `CAMPUS_INFO`, `NEWS_ARTICLES`, `NEWS_CATEGORIES`, `getNewsBySlug`, `CAMPUS_EVENTS`.
- Produces:
  - `/campus-life` route (community highlights, IT labs & classrooms, student gallery).
  - `NewsFilterGrid({ articles, categories })` with `aria-pressed` category filters and `#002A3A` cards.
  - `/news-events` route (`NewsFilterGrid` + `#events` school calendar).
  - `/news-events/[slug]` route exporting `generateStaticParams()`, `generateMetadata()`, and default async `NewsArticlePage({ params }: { params: Promise<{ slug: string }> })` calling `notFound()` on unknown slugs.
  - `/about` route (Est. 2010, Private Non-Sectarian School, Mission/Vision/Values, `#visit` with verified Sucat address, Google Maps link, Official Facebook link, commuting landmarks).

- [ ] **Step 1: Write failing tests in `tests/secondary-pages.test.tsx`**

```tsx
import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import CampusLifePage from "@/app/campus-life/page";
import NewsEventsPage from "@/app/news-events/page";
import NewsArticlePage, { generateStaticParams } from "@/app/news-events/[slug]/page";
import AboutPage from "@/app/about/page";
import { NEWS_ARTICLES } from "@/data/news";

const notFoundMock = vi.fn(() => {
  throw new Error("NEXT_NOT_FOUND");
});

vi.mock("next/navigation", () => ({
  notFound: () => notFoundMock(),
}));

describe("Campus Life, News & Events, Article Detail, and About pages", () => {
  it("renders Campus Life facilities and community gallery", () => {
    render(<CampusLifePage />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/Campus Life/i);
    expect(screen.getByText(/Computer Laboratories/i)).toBeInTheDocument();
  });

  it("filters news by category on /news-events and renders upcoming events", () => {
    render(<NewsEventsPage />);
    const bsitBtn = screen.getByRole("button", { name: /^BSIT$/i });
    fireEvent.click(bsitBtn);
    expect(bsitBtn).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("heading", { name: /Upcoming Events/i })).toBeInTheDocument();
  });

  it("generates static params and triggers notFound() for unknown article slugs", async () => {
    const params = generateStaticParams();
    expect(params).toHaveLength(NEWS_ARTICLES.length);

    const ValidArticle = await NewsArticlePage({ params: Promise.resolve({ slug: NEWS_ARTICLES[0].slug }) });
    render(ValidArticle);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(NEWS_ARTICLES[0].title);

    await expect(
      NewsArticlePage({ params: Promise.resolve({ slug: "unknown-slug-xyz" }) })
    ).rejects.toThrow("NEXT_NOT_FOUND");
    expect(notFoundMock).toHaveBeenCalled();
  });

  it("renders About & Visit page with verified Sucat address, Google Maps, Facebook, and no null contact text", () => {
    render(<AboutPage />);
    expect(screen.getByText(/8167 – Datamex Compound/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Official Facebook/i })).toHaveAttribute(
      "href",
      "https://www.facebook.com/CollegeofStAdelineParanaque"
    );
    expect(screen.getByRole("link", { name: /Open in Google Maps/i })).toBeInTheDocument();
    expect(screen.queryByText(/\bnull\b/i)).not.toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/secondary-pages.test.tsx`
Expected: FAIL because the routes and `NewsFilterGrid` do not exist yet.

- [ ] **Step 3: Implement `/campus-life`, `NewsFilterGrid`, `/news-events`, `/news-events/[slug]`, and `/about`**

Implement all 4 routes and `NewsFilterGrid` strictly adhering to the UChicago editorial grid, semantic CSS tokens, sharp `0px` edges, `generateStaticParams` + async `params` + `notFound()` in `/news-events/[slug]/page.tsx`, and verified Parañaque identity details on `/about`.

- [ ] **Step 4: Run full test suite, ESLint, and production Next.js build**

Run: `npm test && npm run lint && npm run build`
Expected: All Vitest tests PASS, zero lint errors, and `next build` exits 0 with all static routes (`/`, `/academics`, `/admissions`, `/campus-life`, `/news-events`, `/news-events/[slug]`, `/about`) pre-rendered cleanly.

- [ ] **Step 5: Run live Playwright browser visual verification & Design DNA color verification**

Start the production server (`npm run start`), inspect desktop (`1440x900`) and mobile (`375x812`) screenshots of `/` and key inner pages via Playwright MCP to verify zero broken images, zero horizontal overflow, legible contrast, centered crest shield geometry, and clean responsive spacing. Run `design-dna`'s `verify.mjs` against `uchicago-design-dna.json` on the rendered homepage screenshot and confirm alignment. Clean up any temporary `.playwright-mcp/` artifacts and stop the preview server cleanly.

- [ ] **Step 6: Commit**

```bash
git add src/app/campus-life src/app/news-events src/app/about src/components/NewsFilterGrid.tsx tests/secondary-pages.test.tsx
git commit -m "feat: add Campus Life, News & Events with static detail pages, and About & Visit routes"
```

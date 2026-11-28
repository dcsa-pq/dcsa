# Design Document: DCSA Parañaque Integrated Admin CMS (`/admin`)

**Date:** 2026-11-28  
**Status:** Ready for User Approval  
**Branch Scope:** Datamex College of Saint Adeline – Parañaque (`dcsa-paranaque-web`)  
**Stack:** Next.js 16.4.6 (App Router), React 19, TypeScript, Tailwind CSS v4, `@supabase/ssr`, `@supabase/supabase-js`, Zod

---

## 1. Intent & Why

Currently, every announcement, school event, tuition perk, Senior High strand detail, uniform note, and faculty entry in `src/data/` (`news.ts`, `events.ts`, `admissions.ts`, `academics.ts`, `campus.ts`) is hardcoded in static TypeScript files. School staff must ask a developer to edit code and redeploy whenever a holiday advisory goes up on Facebook, admission dates shift, a new faculty member joins, or tuition benefits change.

Building an integrated `/admin` workspace inside this same Next.js project backed by **Supabase** lets authorized DCSA Parañaque staff log in from any browser, upload campus images, post news and advisories with Published/Draft states, and edit any structured campus content immediately—while keeping the public campus site fast, SEO-ready, and visually faithful to the UChicago + DCSA crest design system.

---

## 2. Goals, Non-Goals, and Anti-Goals

### Goals
1. **Unified Admin Workspace Inside Existing Site:** Mount `/admin` and `/admin/login` inside the existing Next.js project with a clean editorial admin layout separated from the public header/footer via App Router route groups (`src/app/(public)/` vs `src/app/admin/`).
2. **Full Structured Coverage Across All 6 Campus Areas:**
   - **News & Advisories** (create, edit, publish/draft toggle, upload photo, manage external Facebook link, delete)
   - **Campus Events** (create, edit, publish/draft toggle, date/time/location/category, reorder, delete)
   - **Campus Profile, Hero & Story** (hero headline/subtitle/photo, school motto, address, cityProvince, phone, optional email, office hours, Facebook/Maps links, storyTitle & storyParagraphs powering both About and the homepage Distinctly Datamex band, mission/vision, core values, commute landmarks)
   - **Admissions, 2026 Perks & FAQs** (3-step walk-in enrollment cards, K–JHS Free Tuition / SHS DepEd Voucher / Bring-a-Friend rewards & campus amenities bar, Kinder–10 / SHS / BSIT requirement checklists, FAQs)
   - **Academic Programs & Strands** (3 academic pathways cards, K–10 levels, Academic & TechPro SHS strands + alignment badges, 4-Year BSIT overview/competencies/roadmap/careers, Soon to Offer upcoming programs)
   - **Campus Life, Uniforms & Leadership** (facilities cards, 5-frame everyday campus strip defaulting to `life-1.jpg`–`life-5.jpg`, Senior High & College uniform guide image/items/note, and Administration / Coordinators / Faculty directory rows)
3. **Strict Invite-Only Security:** Zero public sign-up (`allow signup` disabled in Supabase Auth + Postgres `public.admin_users` allowlist check enforced via Row-Level Security on every table and Storage object).
4. **Immediate Live Updates Without Layout Breakage:** Structured, Zod-validated forms and uploaded Storage photos update cached server queries immediately via Next.js 16 `updateTag(...)` and `revalidatePath(...)`.
5. **Safe Static Fallback:** If Supabase environment variables are absent (such as local unit tests in Vitest or offline builds before `.env.local` is configured), server data readers gracefully return the existing verified constants in `src/data/*.ts`.

### Non-Goals
- Public student, parent, or faculty login portals.
- Online admission form submissions, tuition payment gateways, or student grade/registrar records.
- Multi-campus switching for other Datamex branches (Fairview, Valenzuela, Caloocan, Meycauayan, Legazpi).
- Free-form HTML or drag-and-drop page builders where staff alter colors, grid counts, or typography scale.

### Anti-Goals
- Exposing `SUPABASE_SERVICE_ROLE_KEY` (`sb_secret_...`) in `NEXT_PUBLIC_` variables or client bundles.
- Checking `user_metadata` for admin authorization (vulnerable since end-users can modify `raw_user_meta_data`).
- Using Next.js 15 `middleware.ts` naming (Next.js 16 uses `src/proxy.ts` with `export async function proxy`).
- Leaving draft announcements or draft events visible to anonymous visitors.
- Adding prominent "Admin Login" buttons to the main visitor header or hero action bar.

---

## 3. Approaches Considered & Key Decisions

| Approach | Summary | Tradeoffs |
|---|---|---|
| **A. Custom `/admin` + Supabase** *(Selected)* | Next.js App Router `/admin` dashboard using `@supabase/ssr`, Postgres + RLS, Supabase Storage, and cached server queries with static `src/data/` fallback. | Requires `.env.local` setup and one-time SQL migration/seed; works seamlessly on Vercel/cloud hosting, supports multi-device uploads and real auth. |
| **B. Embedded Headless CMS (Sanity / Payload)** | Pre-built CMS studio mounted at `/admin`. | Rich draft/history UI, but adds vendor lock-in / heavy boilerplate and constrains custom structured fields like SHS alignment badges. |
| **C. Self-Hosted SQLite + Local Disk Uploads** | Local SQLite DB + `public/uploads/` without cloud keys. | Zero external accounts, but **fails on serverless hosts (Vercel/Netlify)** because local files reset on deploy. |

### Architectural Calls & Confirmed Decisions
These choices reflect our alignment so far and sensible defaults marked for review:
1. **Equal Full-Access Admins:** Every account in `public.admin_users` receives full read/write permission across all 6 website sections (no partial sub-roles in v1). Adding new staff admins is done by an existing admin via `/admin/accounts` (using server-side `auth.admin.createUser` with an admin-assigned temporary password) or by SQL seed.
2. **Zero-SMTP Provisioning & Deprioritized Email Resets *(User Decision)*:** No custom SMTP is required on Supabase for v1, and automated email "Forgot Password" reset flows are omitted for now. Admins create colleague accounts with an initial password (`email_confirm: true`), can reset a colleague's password directly from `/admin/accounts`, and can update their own password while signed in (`supabase.auth.updateUser`).
3. **Draft Toggle Scope:** News articles and Campus Events carry an explicit `status: 'published' | 'draft'` switch so announcements can be drafted before posting. Structural sections (Profile, Admissions, Academics, Campus Life, Leadership) save directly to live campus content immediately upon submit.
4. **Hybrid Database Model:** Lists that grow independently and require individual status/slugs/reordering (`news_articles`, `campus_events`, `staff_members`) use normal relational rows; composite structured page settings (`campus_profile`, `admissions_config`, `academics_config`, `campus_life_config`) use strongly typed `jsonb` rows in `public.site_sections` validated server-side by Zod before write and safe-parsed on read.
5. **Codebase Parity on Distinctly Datamex & Campus Life Strip *(Our Call)*:** The homepage "Distinctly Datamex Parañaque" band preserves the existing layout (`storyTitle` heading + shared `storyParagraphs` + DCSA Crest card, without adding unverified highlight bullets), and `campusLifeStrip` defaults to all **5 existing frames** (`life-1.jpg`–`life-5.jpg` on a responsive up-to-5-column desktop grid) with add/remove/reorder support.
6. **Secret Key Rotation Reminder:** The existing `sb_secret_...` shared during setup must be stored strictly in server-only `.env.local` (`SUPABASE_SERVICE_ROLE_KEY`) and rotated in Supabase Dashboard (**Settings -> API Keys**) prior to public production launch.
7. **Initial Admin Account Bootstrap:** Initial admin access maps the project owner email (`cj5224751@gmail.com`) in Supabase Auth + `public.admin_users` (initial user created in Supabase Dashboard **Authentication -> Users -> Add user** with email + password, then linked via SQL seed).
8. **Subtle Public Link Placement:** Public visitors do not see an Admin button in `SiteHeader`; staff reach the portal directly at `/admin` (optionally a small `"Staff Admin"` text link alongside legal copy in `SiteFooter`).

---

## 4. Supabase Data Model, RLS & Storage Design

### Supabase Project Details
- **Project ID / Ref:** `rijvkrjvhfyihnskaeou`
- **Public URL (`NEXT_PUBLIC_SUPABASE_URL`):** `https://rijvkrjvhfyihnskaeou.supabase.co`
- **Publishable Key (`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`):** configured in `.env.local` (public client usage)
- **Secret Key (`SUPABASE_SERVICE_ROLE_KEY`):** configured strictly server-only in `.env.local` (never exposed to browser; used only for one-time seeding and `/admin/accounts` user creation / password reset after verifying caller is already an admin)

### Tables (`supabase/migrations/001_cms_schema.sql`)

1. **`public.admin_users`** (Authorization allowlist)
   - `user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE`
   - `email text NOT NULL UNIQUE`
   - `display_name text`
   - `created_at timestamptz NOT NULL DEFAULT now()`

2. **`public.news_articles`**
   - `id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY`
   - `slug text NOT NULL UNIQUE`
   - `title text NOT NULL`
   - `category text NOT NULL CHECK (category IN ('BSIT', 'Senior High', 'Basic Education', 'Campus Notices'))`
   - `status text NOT NULL DEFAULT 'published' CHECK (status IN ('published', 'draft'))`
   - `published_label text NOT NULL`
   - `sort_order integer NOT NULL DEFAULT 0`
   - `summary text NOT NULL`
   - `image_url text NOT NULL`
   - `image_alt text NOT NULL`
   - `image_contain boolean NOT NULL DEFAULT false`
   - `source_url text`
   - `paragraphs jsonb NOT NULL DEFAULT '[]'::jsonb` (`string[]`)
   - `is_sample boolean NOT NULL DEFAULT false`
   - `created_at timestamptz NOT NULL DEFAULT now()`
   - `updated_at timestamptz NOT NULL DEFAULT now()`
   - **Index:** `idx_news_status_sort (status, sort_order, created_at DESC)`

3. **`public.campus_events`**
   - `id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY`
   - `slug_key text NOT NULL UNIQUE` (matches legacy `evt-*` id)
   - `month text NOT NULL`
   - `day text NOT NULL`
   - `title text NOT NULL`
   - `time_label text NOT NULL`
   - `location text NOT NULL`
   - `category text NOT NULL`
   - `status text NOT NULL DEFAULT 'published' CHECK (status IN ('published', 'draft'))`
   - `sort_order integer NOT NULL DEFAULT 0`
   - `is_sample boolean NOT NULL DEFAULT false`
   - `updated_at timestamptz NOT NULL DEFAULT now()`
   - **Index:** `idx_events_status_sort (status, sort_order)`

4. **`public.staff_members`**
   - `id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY`
   - `name text NOT NULL`
   - `role text NOT NULL`
   - `group_type text NOT NULL CHECK (group_type IN ('administration', 'coordinators', 'faculty'))`
   - `sort_order integer NOT NULL DEFAULT 0`
   - `is_active boolean NOT NULL DEFAULT true`
   - `updated_at timestamptz NOT NULL DEFAULT now()`
   - **Index:** `idx_staff_active_group_sort (is_active, group_type, sort_order)`

5. **`public.site_sections`**
   - `section_key text PRIMARY KEY CHECK (section_key IN ('campus_profile', 'admissions_config', 'academics_config', 'campus_life_config'))`
   - `data jsonb NOT NULL`
   - `updated_at timestamptz NOT NULL DEFAULT now()`
   - `updated_by uuid REFERENCES auth.users(id) ON DELETE SET NULL`

### Exact JSONB Payloads for `site_sections`
Each section maps 1:1 to validated TypeScript/Zod schemas matching existing app interfaces:
- **`campus_profile`:** `CampusProfilePayload` matching `CAMPUS_INFO` base identity (`name`, `shortName`, `branch`, `institutionType`, `establishedYear`, `motto`, `address`, `cityProvince`, `mapsUrl`, `facebookUrl`, `phone`, `email`, `officeHours`, `storyTitle`, `storyParagraphs`, `mission`, `vision`, `coreValues`, `commuteLandmarks`) plus homepage hero (`heroImageUrl`, `heroImageAlt`, `heroSubtitle`). Both `/about` and the homepage "Distinctly Datamex Parañaque" band read `storyParagraphs` directly.
- **`admissions_config`:** `{ perks2026: AdmissionPerks2026, enrollmentSteps: EnrollmentStep[], requirementGroups: RequirementGroup[], faqs: FaqItem[] }`.
- **`academics_config`:** `{ pathways: AcademicPathwaySummary[], basicEdLevels: BasicEdLevel[], shsTracks: string[], shsStrands: ShsStrand[], bsitProgram: BsitProgram, soonToOfferCollege: string[] }`.
- **`campus_life_config`:** `{ facilities: CampusFacility[], campusLifeStrip: CampusLifeFrame[], uniformGuide: UniformGuide }`.

### Row-Level Security & Storage Bucket Rules
Follow Supabase Security Checklist strictly (`SECURITY INVOKER`, no `user_metadata`, `TO anon / authenticated` target clauses, `USING` + `WITH CHECK` on updates):
- Enable RLS + grant `USAGE` on `public` and explicit `SELECT` (or CRUD on content tables) to `anon, authenticated` so Data API access works under RLS policies.
- **`public.admin_users`:**
  - `SELECT` (`to authenticated`): `USING ((SELECT auth.uid()) = user_id)` — lets any signed-in user check if *their own* row exists, nothing else.
  - Zero `INSERT`/`UPDATE`/`DELETE` client policies (mutations occur strictly via initial SQL seed or verified server-side Service Role calls).
- **Content tables (`news_articles`, `campus_events`, `staff_members`, `site_sections`):**
  - Public `SELECT` (`to anon, authenticated`): `status = 'published'` (news/events), `is_active = true` (staff), `true` (sections).
  - Admin `SELECT` (`to authenticated`): `USING (EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = (SELECT auth.uid())))` (shows drafts/inactive rows too).
  - Admin `INSERT`: `WITH CHECK (EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = (SELECT auth.uid())))`.
  - Admin `UPDATE`: `USING (...) WITH CHECK (...)` matching the same `admin_users` exists check.
  - Admin `DELETE`: `USING (EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = (SELECT auth.uid())))`.
- **Storage bucket `campus-media`:**
  - Created with `public = true`, `file_size_limit = 5242880` (5 MB), `allowed_mime_types = ['image/jpeg', 'image/png', 'image/webp']`.
  - Storage `SELECT` (`to anon, authenticated`): `bucket_id = 'campus-media'`.
  - Storage `INSERT`, `UPDATE`, `DELETE` (`to authenticated`): `bucket_id = 'campus-media' AND EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = (SELECT auth.uid()))` (covering `INSERT + SELECT + UPDATE` required for Storage upserts).

---

## 5. Next.js 16 Application Architecture

### Route Organization & Auth Boundary
- Split existing `src/app/layout.tsx`:
  - Root `src/app/layout.tsx`: fonts (`Source Serif 4`, `Source Sans 3`), global metadata, Tailwind styles, base `<html><body>` shell.
  - Public group `src/app/(public)/layout.tsx`: Server Component fetching cached campus navigation snapshot (`getPublicLayoutSnapshot()`) and wrapping pages with `<SiteHeader campusInfo={...} searchData={...} />`, skip link, `<main id="main-content">`, and `<SiteFooter campusInfo={...} />`. Move `/`, `/about`, `/academics`, `/admissions`, `/campus-life`, `/news-events`, and `/news-events/[slug]` cleanly into `src/app/(public)/` — URL paths stay **100% identical**.
  - Admin routes `src/app/admin/`:
    - `src/app/admin/login/page.tsx`: clean credential sign-in card (email + password, plus plain guidance to contact the campus system owner for password resets—no automated email reset in v1) matching DCSA crest styling.
    - `src/app/admin/layout.tsx`: Server Component verifying both `supabase.auth.getUser()` AND `public.admin_users` membership before rendering the Admin Sidebar + Workspace header; unauthenticated requests redirect to `/admin/login`; authenticated non-admin accounts see an explicit "Not authorized for DCSA Admin" screen with a Sign Out button.
    - `src/proxy.ts`: Next.js 16 `proxy(request: NextRequest)` using `@supabase/ssr` `createServerClient` + `supabase.auth.getClaims()` to refresh Auth cookies cleanly on requests, forwarding refreshed cookies to Server Components and setting `Cache-Control: private, no-store` on auth cookie writes. Notice: if Supabase env vars aren't configured yet, `proxy` passes public requests safely through without crashing local preview/tests.

### Data Access, Caching & Fallback Layer (`src/lib/cms/`)
- `src/lib/supabase/client.ts`: browser Supabase client (`createBrowserClient`).
- `src/lib/supabase/server.ts`: cookie-aware SSR client (`createServerClient`) + `isSupabaseConfigured()` env helper + server-only `createAdminServiceClient()` (guards `SUPABASE_SERVICE_ROLE_KEY`, never imported in Client Components).
- `src/lib/cms/schemas.ts`: Zod validation schemas for News, Events, Staff, Campus Profile, Admissions Config, Academics Config, and Campus Life Config.
- `src/lib/cms/queries.ts`: cached public Server readers wrapped with Next.js `unstable_cache` and explicit tags (`"cms:news"`, `"cms:events"`, `"cms:staff"`, `"cms:campus_profile"`, `"cms:admissions_config"`, `"cms:academics_config"`, `"cms:campus_life_config"`, `"cms:all"`). **Crucial Rule:** inside `unstable_cache`, use an anonymous public Supabase client (no request `cookies()` inside `unstable_cache`), and fall back cleanly to static data in `src/data/*.ts` whenever `isSupabaseConfigured()` is false, tables are empty/unseeded, or an unreachable network error occurs in offline/test builds.
- `src/lib/cms/admin-queries.ts`: authenticated per-request readers (`createServerClient` with user cookies) fetching both `published` and `draft` records for `/admin`.
- `src/lib/search.ts`: convert `buildSearchIndex(snapshot)` into a pure function taking dynamic public data (with static exports preserved cleanly for unit tests!). `src/app/(public)/layout.tsx` passes prebuilt entries to `SiteHeader` -> `SearchDrawer` so header search always reflects edited announcements, programs, leadership, and perks without extra client API calls.
- **`src/app/(public)/news-events/[slug]/page.tsx`:** keep `export const dynamicParams = true` so newly published articles from `/admin` resolve live even after initial build, preserve `generateStaticParams()` returning published slugs (falling back cleanly to static articles during build without DB), and return `notFound()` whenever a slug is missing or still `'draft'`.

### Cache Invalidation on Admin Saves
Every Admin Server Action (`src/app/admin/actions/*.ts`):
1. Calls `requireVerifiedAdmin()` (verifies authenticated user via `getUser()` + `public.admin_users` membership).
2. Validates input payload with Zod (returning clean field error messages instead of throwing raw exceptions).
3. Performs insert/update/delete/upsert using the user's authenticated Supabase server client (so Postgres RLS is a second defense layer).
4. Calls `updateTag(...)` for affected section tags (`"cms:news"`, `"cms:all"`, etc.) for immediate read-your-own-writes consistency, plus `revalidatePath("/", "layout")` and targeted paths (`/news-events`, `/admissions`, `/academics`, `/campus-life`, `/about`).

---

## 6. `/admin` Interface & User Experience

Uses DCSA's crisp editorial palette (`#800000` primary action, `#2C2062` navy headers/badges, `#FFFFFF` / `#F3F3F3` surfaces, `0px` sharp structural borders, WCAG AAA contrast) with zero clutter:

- `/admin` (**Overview**): quick counts (Published/Draft news, upcoming events, active faculty rows, Supabase connection & seed status banner), shortcuts to the 6 editors, and a one-click **"Seed Default Campus Content"** action visible when tables are empty.
- `/admin/news` (**News & Advisories**): list view showing title, category badge, status (`Published` / `Draft`), date label, thumbnail preview; clean create/edit drawer or sub-route `/admin/news/[id]` supporting title, auto-generated/editable slug, category select, published date text, summary, paragraph list editor (add/remove/reorder paragraphs), image picker/uploader (`campus-media` Storage upload or existing `/images/...` selection + alt text + aspect-contain toggle for advisories), optional Facebook URL, and Publish / Save Draft / Delete buttons.
- `/admin/events` (**School Calendar Events**): create/edit/reorder events with month/day/title/time/location/category, Published/Draft toggle, and Delete.
- `/admin/profile` (**Campus Profile, Hero & Story**): structured tabs/sections editing hero headline/subtitle/image, campus contact (`phone`, optional `email`, office hours weekdays/Saturday/note, address, Facebook/Maps links), `storyTitle` & `storyParagraphs` (shared with homepage Distinctly Datamex), mission/vision, core values list, and commute landmarks list.
- `/admin/admissions` (**Admissions, 2026 Perks & FAQs**): structured editor for `ADMISSION_PERKS_2026` (K–JHS Tuition card, DepEd Voucher bullets + highlights, Bring-a-Friend reward, Aircon/WiFi amenities), 3 walk-in steps, Requirement Group checklists (`k10`, `shs`, `bsit`), and FAQ items.
- `/admin/academics` (**Academics & Programs**): editors for homepage Pathway summaries, K–10 Basic Ed cards, SHS tracks/strands (`alignedCodes` checkboxes + name/summary/idealFor), 4-Year BSIT Year 1–4 roadmap/competencies/careers, and "Soon to Offer" list.
- `/admin/campus-life` (**Facilities & Uniform Guide**): facilities photo cards + titles/descriptions, Campus Life photo strip (initialized with all 5 verified frames, supporting add/remove/reorder with adaptive desktop columns up to 5), and Official Uniform Guide photo/quote/level attire rules.
- `/admin/leadership` (**Leadership & Faculty**): grouped roster management (`Administration`, `Academic Coordinators`, `Basic Ed & SHS Faculty`) with Add, Edit, Up/Down Reorder, Active/Archive toggle, and Delete.
- `/admin/accounts` (**Admin Access & Passwords**): view authorized emails in `public.admin_users`, create a new school admin directly (`auth.admin.createUser` with `email_confirm: true` + initial temporary password + `public.admin_users` insert via server-only service client after verifying current admin), reset an existing admin's password, change your own password (`updateUser`), or revoke another admin's access (preventing self-lockout).

---

## 7. Seed Migration, Security & Testing Plan

### Database Bootstrap & Seeding
- Deliver `supabase/migrations/001_cms_schema.sql` containing all tables, indexes, RLS policies, and the `campus-media` storage bucket + policies as one self-contained copy-pasteable SQL file for the Supabase Dashboard SQL Editor (plus documentation steps).
- Deliver an idempotent seed utility (`src/lib/cms/seed.ts` + CLI `scripts/seed-cms.mjs` and `/admin` UI trigger if empty) that populates Supabase tables cleanly with 100% of current verified content from `src/data/*.ts`, without overwriting already customized database records.

### Testing Strategy
- Keep all existing **23 Vitest tests** green (components taking optional props cleanly default to static data when rendered standalone in unit tests).
- Add new unit/integration tests covering:
  - Zod schema validation & sanitization (`src/lib/cms/schemas.ts`) including slug generation, URL checks, and required fields.
  - Fallback behavior (`getPublicNews`, `getSiteSections`, `buildSearchIndex`) verifying zero crashes when Supabase is unconfigured or offline and strict filtering of `status === 'draft'` from public readers.
  - Auth guard & upload validation rules (`requireVerifiedAdmin` rejecting unauthenticated/non-allowlisted users; Storage uploader rejecting non-image MIME types or files `> 5 MB`).
- Full lint (`eslint .`), production build (`next build`), and live Playwright E2E verification once `.env.local` and Supabase SQL migration are configured (`login` -> edit perk/post -> reload public page -> revert test edit).

---

## 8. What's Left to the Builder

1. Install dependencies: `@supabase/supabase-js`, `@supabase/ssr`, `zod` (pinned in `package.json` & `package-lock.json`).
2. Wire `.env.local` (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`) and `.env.example` template.
3. Generate `supabase/migrations/001_cms_schema.sql` and exact step-by-step setup guide for running it in Supabase SQL Editor + creating/assigning the initial admin user (`cj5224751@gmail.com`).
4. Implement `(public)` route-group refactor cleanly preserving URLs, `src/proxy.ts`, Supabase server/browser clients, `src/lib/cms/*`, and `/admin` routes + modular editors.
5. Update `tests/*` and add CMS test coverage; verify full test suite, build, and Playwright end-to-end check.

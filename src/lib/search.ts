import {
  getDefaultPublicSiteSnapshot,
  type PublicSiteSnapshot,
} from "@/lib/cms/schemas";

export interface SearchResult {
  id: string;
  title: string;
  category: string;
  summary: string;
  href: string;
  keywords: string;
}

export function buildSearchIndex(snapshot: PublicSiteSnapshot): {
  quickLinks: SearchResult[];
  entries: SearchResult[];
} {
  const {
    campusProfile,
    admissionsConfig,
    academicsConfig,
    campusLifeConfig,
    news,
    events,
    leadership,
  } = snapshot;

  const { bsitProgram, basicEdLevels, shsStrands, soonToOfferCollege } =
    academicsConfig;
  const { perks2026, faqs } = admissionsConfig;

  const shsAlignedCodes = Array.from(
    new Set(shsStrands.flatMap((s) => s.alignedCodes))
  );
  const phoneDigits = campusProfile.phone
    ? campusProfile.phone.replace(/\D/g, "")
    : "";

  const quickLinks: SearchResult[] = [
    {
      id: "quick-bsit",
      title: `${bsitProgram.title} (${bsitProgram.durationYears}-Year ${bsitProgram.code})`,
      category: "College Program",
      summary: `${campusProfile.branch}'s ${bsitProgram.durationYears}-year undergraduate IT curriculum, Year 1–${bsitProgram.years.length} roadmap, and career pathways.`,
      href: "/academics#college-bsit",
      keywords: `${bsitProgram.code} ${bsitProgram.title} college ${bsitProgram.durationYears} years it computer programming ${bsitProgram.coreCompetencies.join(" ")} ${bsitProgram.careers.join(" ")}`,
    },
    {
      id: "quick-shs",
      title: "Senior High School — Academic & TechPro Strands",
      category: "Senior High",
      summary: `Grades 11–12 ${shsStrands.map((s) => s.name).join(", ")} (${shsAlignedCodes.join(", ")}).`,
      href: "/academics#senior-high",
      keywords: `shs senior high strands ${shsAlignedCodes.join(" ")} ${shsStrands.map((s) => `${s.name} ${s.track}`).join(" ")} techpro academic`,
    },
    {
      id: "quick-basiced",
      title: "Basic Education — Kinder to Grade 10",
      category: "Basic Education",
      summary: basicEdLevels
        .map((level) => `${level.name} (${level.grades})`)
        .join(", "),
      href: "/academics#basic-ed",
      keywords: `kinder elementary junior high basic education k-10 free tuition ${basicEdLevels.map((l) => `${l.name} ${l.grades}`).join(" ")}`,
    },
    {
      id: "quick-admissions",
      title: "Walk-In Admission Requirements & 2026 Voucher Perks",
      category: "Admissions",
      summary: `${perks2026.headline} checklists, ${perks2026.basicEdOffer.level} (${perks2026.basicEdOffer.highlight}), ${perks2026.bsitOffer?.highlight ?? "No Tuition Fee for 1st Year and 2nd Year"}, ${perks2026.shsVoucher.title}, and ${perks2026.referralPerk.title} (${perks2026.referralPerk.highlight}).`,
      href: "/admissions",
      keywords: `admissions enroll requirements form 138 sf10 form 137 long envelope psa transfer deped voucher free tuition no tuition fee 1st year 2nd year personal accident insurance early bird ${perks2026.headline} ${perks2026.referralPerk.highlight}`,
    },
    {
      id: "quick-visit",
      title: `Visit ${campusProfile.branch} Campus (Sucat Road)`,
      category: "About & Visit",
      summary: `${campusProfile.address}.`,
      href: "/about#visit",
      keywords: `address location map hours sucat dr a santos paranaque ${campusProfile.address} ${campusProfile.cityProvince} ${campusProfile.phone ?? ""} ${phoneDigits}`,
    },
  ];

  const publishedNews = news.filter((article) => article.status === "published");
  const publishedEvents = events.filter((evt) => evt.status === "published");
  const allLeadershipMembers = [
    ...leadership.administration,
    ...leadership.coordinators,
    ...leadership.faculty,
  ];
  const leadAdminName = leadership.administration[0]?.name;

  const entries: SearchResult[] = [
    ...quickLinks,
    ...basicEdLevels.map((level) => ({
      id: `basiced-${level.id}`,
      title: `${level.name} (${level.grades})`,
      category: "Basic Education",
      summary: level.description,
      href: "/academics#basic-ed",
      keywords: `${level.name} ${level.grades} ${level.focusAreas.join(" ")}`,
    })),
    ...shsStrands.map((strand) => ({
      id: `strand-${strand.id}`,
      title: `SHS ${strand.name} (${strand.alignedCodes.join(" / ")})`,
      category: strand.track,
      summary: strand.summary,
      href: "/academics#senior-high",
      keywords: `${strand.name} ${strand.alignedCodes.join(" ")} ${strand.track} ${strand.idealFor} senior high`,
    })),
    ...(soonToOfferCollege.length > 0
      ? [
          {
            id: "soon-to-offer",
            title: `Upcoming College Programs (Soon to Offer): ${soonToOfferCollege.join(", ")}`,
            category: "Upcoming College",
            summary: `Planned future college degrees at ${campusProfile.shortName} alongside active ${bsitProgram.durationYears}-Year ${bsitProgram.code}.`,
            href: "/academics#soon-to-offer",
            keywords: `${soonToOfferCollege.join(" ")} soon to offer upcoming college`,
          },
        ]
      : []),
    {
      id: "perks-2026",
      title: `${perks2026.headline} — Tuition Grants, BSIT Waiver & DepEd Voucher`,
      category: "Admissions Perks",
      summary: `${perks2026.basicEdOffer.highlight} (K–JHS); ${perks2026.bsitOffer?.highlight ?? "No Tuition Fee for 1st Year and 2nd Year"} (BSIT); ${perks2026.shsVoucher.items.join(", ")}.`,
      href: "/admissions#perks",
      keywords: `deped voucher no top-up free uniform id lace personal accident insurance allowance ${perks2026.bsitOffer?.highlight ?? ""} ${perks2026.shsVoucher.items.join(" ")} ${perks2026.shsVoucher.highlights.join(" ")} ${(perks2026.earlyBirdDiscounts ?? []).join(" ")} ${perks2026.referralPerk.highlight} bring a friend`,
    },
    ...publishedNews.map((article) => ({
      id: `news-${article.slug}`,
      title: article.title,
      category: `News • ${article.category}`,
      summary: article.summary,
      href: `/news-events/${article.slug}`,
      keywords: `${article.title} ${article.category} ${article.summary}`,
    })),
    ...publishedEvents.map((evt) => ({
      id: `event-${evt.id}`,
      title: `${evt.month} ${evt.day}: ${evt.title}`,
      category: "Campus Event",
      summary: `${evt.time} • ${evt.location}`,
      href: "/news-events#events",
      keywords: `${evt.title} ${evt.category} ${evt.location}`,
    })),
    ...faqs.map((faq) => ({
      id: `faq-${faq.id}`,
      title: faq.question,
      category: "Admissions FAQ",
      summary: faq.answer,
      href: "/admissions#faq",
      keywords: `${faq.question} ${faq.answer}`,
    })),
    {
      id: "campus-life",
      title: "Campus Life, Air-Conditioned Rooms & Computer Labs",
      category: "Campus Life",
      summary: `${campusLifeConfig.facilities.map((f) => f.title).join(", ")}, and ${perks2026.amenities.join(", ")}.`,
      href: "/campus-life",
      keywords: `campus life facilities computer laboratories air-conditioned wifi student ${campusLifeConfig.facilities.map((f) => f.title).join(" ")} ${perks2026.amenities.join(" ")}`,
    },
    ...((campusLifeConfig.annualSchoolEvents ?? []).length > 0
      ? [
          {
            id: "school-events-traditions",
            title: "Annual School Events & Campus Traditions",
            category: "Campus Life",
            summary: (campusLifeConfig.annualSchoolEvents ?? []).join(", "),
            href: "/campus-life#school-events",
            keywords: `school events traditions ${(campusLifeConfig.annualSchoolEvents ?? []).join(" ")}`,
          },
        ]
      : []),
    {
      id: "uniform-guide",
      title: `${campusLifeConfig.uniformGuide.title} — Senior High & College`,
      category: "Admissions & Campus Life",
      summary: campusLifeConfig.uniformGuide.description,
      href: "/admissions#uniform-guide",
      keywords: `uniform dress code attire senior high college bsit polo tie skirt slacks ${campusLifeConfig.uniformGuide.levels.map((l) => `${l.label} ${l.items.join(" ")}`).join(" ")}`,
    },
    {
      id: "leadership-faculty",
      title: "School Leadership & Faculty Directory",
      category: `About ${campusProfile.shortName}`,
      summary: leadAdminName
        ? `Administration, coordinators, and faculty led by ${leadAdminName}.`
        : "Administration, academic coordinators, and teaching faculty directory.",
      href: "/about#leadership",
      keywords: allLeadershipMembers.map((m) => `${m.name} ${m.role}`).join(" "),
    },
  ];

  return { quickLinks, entries };
}

export function filterSearchEntries(
  query: string,
  entries: SearchResult[]
): SearchResult[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return [];
  }

  const seen = new Set<string>();
  const matches: SearchResult[] = [];

  for (const item of entries) {
    const haystack =
      `${item.title} ${item.category} ${item.summary} ${item.keywords}`.toLowerCase();
    if (haystack.includes(normalized) && !seen.has(item.id)) {
      seen.add(item.id);
      matches.push(item);
    }
  }

  return matches;
}

const DEFAULT_SEARCH_INDEX = buildSearchIndex(getDefaultPublicSiteSnapshot());

export const QUICK_SEARCH_LINKS: SearchResult[] = DEFAULT_SEARCH_INDEX.quickLinks;

export function searchSite(query: string): SearchResult[] {
  return filterSearchEntries(query, DEFAULT_SEARCH_INDEX.entries);
}

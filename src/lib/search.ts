import {
  BASIC_ED_LEVELS,
  BSIT_PROGRAM,
  SHS_STRANDS,
  SOON_TO_OFFER_COLLEGE,
} from "@/data/academics";
import { ADMISSION_PERKS_2026, ADMISSIONS_FAQS } from "@/data/admissions";
import { CAMPUS_LEADERSHIP } from "@/data/campus";
import { CAMPUS_EVENTS } from "@/data/events";
import { NEWS_ARTICLES } from "@/data/news";

export interface SearchResult {
  id: string;
  title: string;
  category: string;
  summary: string;
  href: string;
  keywords: string;
}

export const QUICK_SEARCH_LINKS: SearchResult[] = [
  {
    id: "quick-bsit",
    title: `${BSIT_PROGRAM.title} (4-Year ${BSIT_PROGRAM.code})`,
    category: "College Program",
    summary: "Parañaque's 4-year undergraduate IT curriculum, Year 1–4 roadmap, and career pathways.",
    href: "/academics#college-bsit",
    keywords: `${BSIT_PROGRAM.code} ${BSIT_PROGRAM.title} college 4 years it computer programming ${BSIT_PROGRAM.coreCompetencies.join(" ")} ${BSIT_PROGRAM.careers.join(" ")}`,
  },
  {
    id: "quick-shs",
    title: "Senior High School — Academic & TechPro Strands",
    category: "Senior High",
    summary:
      "Grades 11–12 Business & Entrepreneurship, Arts/Social Sciences/Humanities, ICT Programming, and Hospitality & Tourism (ABM, HUMSS, GAS, ICT, HE).",
    href: "/academics#senior-high",
    keywords: "shs senior high strands abm humss gas ict he techpro academic",
  },
  {
    id: "quick-basiced",
    title: "Basic Education — Kinder to Grade 10",
    category: "Basic Education",
    summary: "Preschool (Kinder), Elementary (Grades 1–6), and Junior High School (Grades 7–10).",
    href: "/academics#basic-ed",
    keywords: "kinder elementary junior high basic education k-10 free tuition",
  },
  {
    id: "quick-admissions",
    title: "Walk-In Admission Requirements & 2026 Voucher Perks",
    category: "Admissions",
    summary:
      "2026 Open for Admission checklists, K–JHS Free Tuition, SHS DepEd Voucher (No Top-Up), and Bring a Friend PHP 500 reward.",
    href: "/admissions",
    keywords: "admissions enroll requirements form 138 psa transfer deped voucher free tuition",
  },
  {
    id: "quick-visit",
    title: "Visit Parañaque Campus (Sucat Road)",
    category: "About & Visit",
    summary: "8167 – Datamex Compound, Dr. A. Santos Ave., Sucat, Parañaque City, 1700.",
    href: "/about#visit",
    keywords: "address location map hours sucat dr a santos paranaque 09263150746",
  },
];

const SEARCH_INDEX: SearchResult[] = [
  ...QUICK_SEARCH_LINKS,
  ...BASIC_ED_LEVELS.map((level) => ({
    id: `basiced-${level.id}`,
    title: `${level.name} (${level.grades})`,
    category: "Basic Education",
    summary: level.description,
    href: "/academics#basic-ed",
    keywords: `${level.name} ${level.grades} ${level.focusAreas.join(" ")}`,
  })),
  ...SHS_STRANDS.map((strand) => ({
    id: `strand-${strand.id}`,
    title: `SHS ${strand.name} (${strand.alignedCodes.join(" / ")})`,
    category: strand.track,
    summary: strand.summary,
    href: "/academics#senior-high",
    keywords: `${strand.name} ${strand.alignedCodes.join(" ")} ${strand.track} ${strand.idealFor} senior high`,
  })),
  {
    id: "soon-to-offer",
    title: `Upcoming College Programs (Soon to Offer): ${SOON_TO_OFFER_COLLEGE.join(", ")}`,
    category: "Upcoming College",
    summary: "Planned future college degrees at DCSA Parañaque alongside active 4-Year BSIT.",
    href: "/academics#soon-to-offer",
    keywords: `${SOON_TO_OFFER_COLLEGE.join(" ")} soon to offer upcoming college`,
  },
  {
    id: "perks-2026",
    title: `${ADMISSION_PERKS_2026.headline} — DepEd Voucher & Tuition Benefits`,
    category: "Admissions Perks",
    summary: `${ADMISSION_PERKS_2026.basicEdOffer.highlight} for K–JHS; ${ADMISSION_PERKS_2026.shsVoucher.items.join(", ")}.`,
    href: "/admissions#perks",
    keywords: "deped voucher no top-up free uniform allowance 2500 500 bring a friend",
  },
  ...NEWS_ARTICLES.map((article) => ({
    id: `news-${article.slug}`,
    title: article.title,
    category: `News • ${article.category}`,
    summary: article.summary,
    href: `/news-events/${article.slug}`,
    keywords: `${article.title} ${article.category} ${article.summary}`,
  })),
  ...CAMPUS_EVENTS.map((evt) => ({
    id: `event-${evt.id}`,
    title: `${evt.month} ${evt.day}: ${evt.title}`,
    category: "Campus Event",
    summary: `${evt.time} • ${evt.location}`,
    href: "/news-events#events",
    keywords: `${evt.title} ${evt.category} ${evt.location}`,
  })),
  ...ADMISSIONS_FAQS.map((faq) => ({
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
    summary: "Fully air-conditioned classrooms, computer laboratories, free campus WiFi, and student community.",
    href: "/campus-life",
    keywords: "campus life facilities computer laboratories air-conditioned wifi student",
  },
  {
    id: "uniform-guide",
    title: "Official Uniform Guide — Senior High & College",
    category: "Admissions & Campus Life",
    summary: "School uniform standards for Senior High School and 4-Year BSIT College learners.",
    href: "/admissions#uniform-guide",
    keywords: "uniform dress code attire senior high college bsit polo tie skirt slacks",
  },
  {
    id: "leadership-faculty",
    title: "School Leadership & Faculty Directory",
    category: "About DCSA Parañaque",
    summary: `Administration, coordinators, and faculty led by ${CAMPUS_LEADERSHIP.administration[0].name}.`,
    href: "/about#leadership",
    keywords: `${[
      ...CAMPUS_LEADERSHIP.administration,
      ...CAMPUS_LEADERSHIP.coordinators,
      ...CAMPUS_LEADERSHIP.faculty,
    ]
      .map((m) => `${m.name} ${m.role}`)
      .join(" ")}`,
  },
];

export function searchSite(query: string): SearchResult[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return [];
  }

  const seen = new Set<string>();
  const matches: SearchResult[] = [];

  for (const item of SEARCH_INDEX) {
    const haystack = `${item.title} ${item.category} ${item.summary} ${item.keywords}`.toLowerCase();
    if (haystack.includes(normalized) && !seen.has(item.id)) {
      seen.add(item.id);
      matches.push(item);
    }
  }

  return matches;
}

import { BASIC_ED_LEVELS, BSIT_PROGRAM, SHS_STRANDS } from "@/data/academics";
import { ADMISSIONS_FAQS } from "@/data/admissions";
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
    title: "Senior High School — ABM, HUMSS, GAS, ICT & HE",
    category: "Senior High",
    summary: "Grades 11–12 Academic and TVL strands at DCSA Parañaque.",
    href: "/academics#senior-high",
    keywords: "shs senior high strands abm humss gas ict he",
  },
  {
    id: "quick-basiced",
    title: "Basic Education — Kinder to Grade 10",
    category: "Basic Education",
    summary: "Preschool (Kinder), Elementary (Grades 1–6), and Junior High School (Grades 7–10).",
    href: "/academics#basic-ed",
    keywords: "kinder elementary junior high basic education k-10",
  },
  {
    id: "quick-admissions",
    title: "Walk-In Admission Requirements",
    category: "Admissions",
    summary: "Document checklists for Kinder–Grade 10, Senior High, and BSIT applicants.",
    href: "/admissions",
    keywords: "admissions enroll requirements form 138 psa transfer",
  },
  {
    id: "quick-visit",
    title: "Visit Parañaque Campus (Sucat Road)",
    category: "About & Visit",
    summary: "8167 – Datamex Compound, Dr. A. Santos Ave., Sucat, Parañaque City, 1700.",
    href: "/about#visit",
    keywords: "address location map hours sucat dr a santos paranaque",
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
    id: `strand-${strand.code.toLowerCase()}`,
    title: `SHS ${strand.code} — ${strand.name}`,
    category: strand.track,
    summary: strand.summary,
    href: "/academics#senior-high",
    keywords: `${strand.code} ${strand.name} ${strand.track} ${strand.idealFor} senior high`,
  })),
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
    title: "Campus Life & Computer Laboratories",
    category: "Campus Life",
    summary: "Student spaces, IT laboratories, classrooms, and campus community at DCSA Parañaque.",
    href: "/campus-life",
    keywords: "campus life facilities computer laboratories classrooms student",
  },
  {
    id: "uniform-guide",
    title: "Official Uniform Guide — Senior High & College",
    category: "Admissions & Campus Life",
    summary: "School uniform standards for Senior High School and 4-Year BSIT College learners.",
    href: "/admissions#uniform-guide",
    keywords: "uniform dress code attire senior high college bsit polo tie skirt slacks",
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

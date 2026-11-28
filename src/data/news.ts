export type NewsCategory =
  | "BSIT"
  | "Senior High"
  | "Basic Education"
  | "Campus Notices";

export interface NewsArticle {
  slug: string;
  title: string;
  category: NewsCategory;
  publishedLabel: string;
  summary: string;
  image: string;
  imageAlt: string;
  /** Marked true for initial sample copy ready to be replaced with live school announcements. */
  isSample: boolean;
  paragraphs: string[];
}

export const NEWS_CATEGORIES: Array<"All" | NewsCategory> = [
  "All",
  "BSIT",
  "Senior High",
  "Basic Education",
  "Campus Notices",
];

/**
 * Editable Parañaque campus announcements and feature stories.
 * Replace entries marked `isSample: true` with verified school updates as needed.
 */
export const NEWS_ARTICLES: NewsArticle[] = [
  {
    slug: "paranaque-campus-walk-in-enrollment-guide",
    title: "Walk-In Admissions Desk Open for K–10, Senior High, and 4-Year BSIT",
    category: "Campus Notices",
    publishedLabel: "Campus Advisory",
    summary:
      "Families and incoming college freshmen can visit 8167 – Datamex Compound along Dr. A. Santos Ave. with verified requirements ready.",
    image: "/images/news-enrollment.jpg",
    imageAlt: "Registrar staff assisting incoming students and parents at the campus admissions desk",
    isSample: true,
    paragraphs: [
      "Datamex College of Saint Adeline – Parañaque welcomes parents, incoming Senior High School learners, and college IT applicants for walk-in credential review and enrollment guidance at our Sucat Road campus.",
      "To help families prepare before visiting 8167 – Datamex Compound, our website now lists complete documentary requirements across Basic Education (Kinder to Grade 10), Senior High School (ABM, HUMSS, GAS, ICT, and HE), and our 4-year Bachelor of Science in Information Technology degree.",
      "Applicants with pending credentials or questions about class schedules are encouraged to message our Official Facebook Page before visiting.",
    ],
  },
  {
    slug: "bsit-capstone-and-systems-showcase",
    title: "4-Year BSIT Students Spotlight Practical Web, Database, and Network Projects",
    category: "BSIT",
    publishedLabel: "College Feature",
    summary:
      "Senior BSIT cohorts demonstrate full-stack campus and local business solutions built during their capstone and laboratory coursework.",
    image: "/images/news-capstone.jpg",
    imageAlt: "BSIT college students presenting a software system on a large monitor to faculty",
    isSample: true,
    paragraphs: [
      "As the flagship undergraduate program of Datamex College of Saint Adeline – Parañaque, the 4-year Bachelor of Science in Information Technology places steady emphasis on hands-on software engineering, database reliability, and system administration.",
      "Throughout Years 3 and 4, student teams move beyond isolated coding exercises to architect end-to-end applications—spanning inventory tools, community portals, and network security setups—reviewed directly by faculty panels.",
      "Prospective college students interested in seeing how our computer laboratories support four years of guided technical growth can explore the full BSIT roadmap on our Academics page.",
    ],
  },
  {
    slug: "senior-high-five-strands-readiness",
    title: "Senior High School Highlights Five Pathways: ICT, ABM, HUMSS, GAS, and HE",
    category: "Senior High",
    publishedLabel: "Senior High",
    summary:
      "Academic and TVL students collaborate across classroom research, business planning, coding labs, and practical kitchen workshops.",
    image: "/images/news-shs.jpg",
    imageAlt: "Senior High School students collaborating in a bright daytime classroom",
    isSample: true,
    paragraphs: [
      "Grades 11 and 12 mark a decisive bridge between Junior High foundations and college or career readiness. At DCSA Parañaque, learners choose from five focused strands: ABM, HUMSS, and GAS under the Academic Track, alongside ICT and Home Economics (HE) under the TVL Track.",
      "Small seminar discussions, applied lab sessions, and attentive faculty mentoring allow students to explore real strengths—whether preparing for our 4-year BSIT program or pursuing business, humanities, and hospitality tracks.",
    ],
  },
  {
    slug: "basic-education-reading-and-science-discovery",
    title: "Building Early Curiosity Across Kinder to Grade 10 Basic Education",
    category: "Basic Education",
    publishedLabel: "Basic Education",
    summary:
      "Hands-on science inquiry, guided reading corners, and steady math mentorship anchor our K–10 classrooms in San Dionisio.",
    image: "/images/news-basiced.jpg",
    imageAlt: "Elementary and junior high learners exploring plants and illustrated science books with a teacher",
    isSample: true,
    paragraphs: [
      "Living out our commitment that every student matters begins in Kindergarten and continues steadily through Elementary and Junior High School.",
      "Across Grades 1 through 10, teachers combine foundational literacy and mathematics with interactive group work so younger learners enter Senior High School confident in both expression and problem-solving.",
    ],
  },
];

export function getNewsBySlug(slug: string): NewsArticle | undefined {
  return NEWS_ARTICLES.find((article) => article.slug === slug);
}

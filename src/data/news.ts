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
  imageContain?: boolean;
  sourceUrl?: string;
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
 * Verified Parañaque campus announcements and recent events sourced from
 * https://www.facebook.com/CollegeofStAdelineParanaque
 */
export const NEWS_ARTICLES: NewsArticle[] = [
  {
    slug: "fourth-year-bsit-ojt-assessment-moa-orientation",
    title: "4th-Year BSIT Students Attend OJT Assessment & MOA Orientation",
    category: "BSIT",
    publishedLabel: "November 29, 2026",
    summary:
      "Fourth-year BSIT students completed their On-the-Job Training assessment orientation and Memorandum of Agreement briefing at the DCSA Parañaque library.",
    image: "/images/news-ojt-orientation.jpg",
    imageAlt:
      "4th-Year BSIT students gathered in the DCSA Parañaque campus library for their OJT assessment and Memorandum of Agreement orientation",
    isSample: false,
    paragraphs: [
      "Fourth-year Bachelor of Science in Information Technology (BSIT) students at Datamex College of Saint Adeline – Parañaque gathered at the campus library for an On-the-Job Training (OJT) Assessment Orientation and Memorandum of Agreement (MOA) discussion.",
      "The session walked graduating practicum candidates through assessment criteria, internship documentation standards, and the MOA requirements that formalize student placements with partner host organizations.",
      "Faculty coordinators also addressed student questions on deployment timelines, workplace expectations, and required clearances ahead of their upcoming industry immersion.",
    ],
  },
  {
    slug: "bonifacio-day-advisory-november-30-2026",
    title: "No Classes and Office Work on November 30, 2026 (Bonifacio Day)",
    category: "Campus Notices",
    publishedLabel: "November 27, 2026",
    summary:
      "Campus classes and office operations at DCSA Parañaque are suspended on Monday, November 30, 2026, and resume Tuesday, December 1, 2026.",
    image: "/images/news-bonifacio.jpg",
    imageAlt: "Official DCSA Parañaque Advisory: No Classes and Office Work on Monday, November 30 for Bonifacio Day",
    imageContain: true,
    sourceUrl:
      "https://www.facebook.com/CollegeofStAdelineParanaque/posts/pfbid029xquCPGonu6NHydpKGxLqCtWy99CH64WnE1zPp5RjQCBxRgF3WiEnQzJnSPDcgdfl",
    isSample: false,
    paragraphs: [
      "Please be advised that there will be no classes and office work at Datamex College of Saint Adeline – Parañaque on Monday, November 30, 2026, in observance of Bonifacio Day (Regular Holiday).",
      "On this day, the campus community honors the birth and legacy of Andres Bonifacio, whose courage and dedication to the nation continue to inspire Filipino learners.",
      "Regular classes across Basic Education, Senior High School, and BSIT, as well as campus office operations, will resume on Tuesday, December 1, 2026.",
    ],
  },
  {
    slug: "tech-for-tomorrow-senior-high-ai-digital-skills",
    title: "Tech For Tomorrow: Senior High Learners Explore AI and Digital Skills",
    category: "Senior High",
    publishedLabel: "October 26, 2026",
    summary:
      "Grade 11 and Grade 12 Senior High School students joined interactive sessions on AI technology, modern digital tools, and live Q&A.",
    image: "/images/news-tech-tomorrow.jpg",
    imageAlt: "Datamex Senior High School students and speaker during the Tech For Tomorrow AI and Digital Skills seminar",
    sourceUrl: "https://www.facebook.com/CollegeofStAdelineParanaque",
    isSample: false,
    paragraphs: [
      "Datamex College of Saint Adeline – Parañaque welcomed Grade 11 and Grade 12 learners to \"Tech For Tomorrow: Empowering the Next Generation Through Innovation, AI, and Digital Skills.\"",
      "Organized alongside the Tech For Tomorrow DCSA BSIT Seminar team, the event featured practical discussions on artificial intelligence, workplace digital literacy, interactive Q&A exchanges, and student participation prizes.",
      "Faculty and administrators commended Senior High School participants for their enthusiasm in building practical skills for college and emerging tech careers.",
    ],
  },
  {
    slug: "basic-education-safety-drill-with-pnp-paranaque",
    title: "Basic Education Conducts Campus Safety Drill with PNP Parañaque",
    category: "Basic Education",
    publishedLabel: "October 19, 2026",
    summary:
      "In partnership with the PNP – Parañaque City Police Station, students, teachers, and staff practiced emergency response and campus safety protocols.",
    image: "/images/news-safety-drill.jpg",
    imageAlt: "PNP Parañaque City officers orienting DCSA Basic Education learners and staff in the campus courtyard",
    sourceUrl: "https://www.facebook.com/CollegeofStAdelineParanaque",
    isSample: false,
    paragraphs: [
      "To maintain a secure and prepared campus for every learner, the Basic Education Department of Datamex College of Saint Adeline – Parañaque conducted an Active Attack / Emergency Preparedness Drill in active partnership with the Philippine National Police (PNP) – Parañaque City Police Station.",
      "Primary, Junior High School, and Senior High School students, together with teachers and campus personnel, walked through rapid emergency response protocols and situational awareness procedures.",
      "The school extends its sincere gratitude to the officers of the PNP Parañaque City Police Station for guiding students and staff in strengthening campus readiness.",
    ],
  },
  {
    slug: "bsit-shs-basic-life-support-paranaque-drrmo",
    title: "1st-Year BSIT & Grade 11 Students Train in Basic Life Support with Parañaque DRRMO",
    category: "BSIT",
    publishedLabel: "October 15, 2026",
    summary:
      "DCSA NSTP-CWTS and the Parañaque City DRRMO led hands-on CPR, first aid, and typhoon preparedness seminars for college and SHS students.",
    image: "/images/news-drrmo.jpg",
    imageAlt: "Parañaque City DRRMO facilitator conducting Basic Life Support orientation with BSIT and Senior High students",
    sourceUrl: "https://www.facebook.com/CollegeofStAdelineParanaque",
    isSample: false,
    paragraphs: [
      "Through the Datamex NSTP-CWTS Department and the Parañaque City Disaster Risk Reduction and Management Office (DRRMO), 1st-Year BS Information Technology (BSIT) and Grade 11 Senior High School students completed two days of Basic Life Support and First Aid Orientation alongside the Ready and Resilient: Typhoon & Flood Awareness Seminar.",
      "Participants practiced hands-on CPR techniques, immediate emergency first aid steps, and community flood-preparedness strategies tailored for Metro Manila.",
      "The initiative reflects DCSA Parañaque's commitment to pairing technical IT and senior high education with real civic readiness and community service.",
    ],
  },
];

export function getNewsBySlug(slug: string): NewsArticle | undefined {
  return NEWS_ARTICLES.find((article) => article.slug === slug);
}

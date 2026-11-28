export interface AcademicPathwaySummary {
  id: "basic-ed" | "senior-high" | "college-bsit";
  title: string;
  levelLabel: string;
  summary: string;
  highlights: string[];
  href: string;
}

export interface BasicEdLevel {
  id: string;
  name: string;
  grades: string;
  description: string;
  focusAreas: string[];
}

export interface ShsStrand {
  code: "ABM" | "HUMSS" | "GAS" | "ICT" | "HE";
  name: string;
  track: "Academic Track" | "TVL Track";
  summary: string;
  idealFor: string;
}

export interface BsitYearRoadmap {
  year: string;
  title: string;
  focus: string;
}

export interface BsitProgram {
  code: "BSIT";
  title: string;
  durationYears: 4;
  tagline: string;
  overview: string;
  coreCompetencies: string[];
  years: BsitYearRoadmap[];
  careers: string[];
}

export const ACADEMIC_PATHWAYS: AcademicPathwaySummary[] = [
  {
    id: "basic-ed",
    title: "Basic Education (Kinder – Grade 10)",
    levelLabel: "Preschool • Elementary • Junior High",
    summary:
      "A warm, structured K–10 journey building early literacy, numeracy, scientific curiosity, and strong study habits.",
    highlights: [
      "Kinder early-learning readiness",
      "Grades 1–6 Elementary core subjects",
      "Grades 7–10 Junior High preparation",
    ],
    href: "/academics#basic-ed",
  },
  {
    id: "senior-high",
    title: "Senior High School (Grades 11 – 12)",
    levelLabel: "Academic & TVL Tracks",
    summary:
      "Five focused Senior High School strands preparing Parañaque youth for college degrees, entrepreneurship, and applied tech.",
    highlights: [
      "Academic Track: ABM, HUMSS, GAS",
      "TVL Track: ICT & Home Economics (HE)",
      "Guided transition into 4-year college study",
    ],
    href: "/academics#senior-high",
  },
  {
    id: "college-bsit",
    title: "College: 4-Year BSIT",
    levelLabel: "Bachelor of Science in Information Technology",
    summary:
      "Our flagship 4-year college degree at the Parañaque campus—centered on software development, networks, systems, and IT capstones.",
    highlights: [
      "4-year undergraduate IT curriculum",
      "Software, database & network lab training",
      "Capstone project & industry practicum (OJT)",
    ],
    href: "/academics#college-bsit",
  },
];

export const BASIC_ED_LEVELS: BasicEdLevel[] = [
  {
    id: "kinder",
    name: "Preschool (Kinder)",
    grades: "Kindergarten",
    description:
      "Encouraging, attentive early-childhood classrooms where young learners build social confidence, phonics, numbers, and curiosity through guided play and structured routines.",
    focusAreas: [
      "Early reading, phonics, and communication",
      "Foundational counting and motor coordination",
      "Social values, sharing, and classroom readiness",
    ],
  },
  {
    id: "elementary",
    name: "Elementary Education",
    grades: "Grades 1 – 6",
    description:
      "Steady mastery of English, Filipino, Mathematics, Science, and Social Studies paired with digital literacy and good study habits.",
    focusAreas: [
      "Reading comprehension and written expression",
      "Core problem-solving in Mathematics and Science",
      "Values formation and introductory computer familiarity",
    ],
  },
  {
    id: "junior-high",
    name: "Junior High School",
    grades: "Grades 7 – 10",
    description:
      "Preparing adolescents for Senior High School through analytical thinking, laboratory exploration, collaborative projects, and guided career awareness.",
    focusAreas: [
      "Intermediate Algebra, Geometry, and integrated Sciences",
      "Research writing, communication, and civic studies",
      "Academic and technology readiness for Senior High tracks",
    ],
  },
];

export const SHS_TRACKS = ["Academic Track", "TVL Track"] as const;

export const SHS_STRANDS: ShsStrand[] = [
  {
    code: "ABM",
    name: "Accountancy, Business, and Management",
    track: "Academic Track",
    summary:
      "Covers foundational accounting, business mathematics, economics, and enterprise planning for future finance, entrepreneurship, and corporate leaders.",
    idealFor: "Students interested in commerce, accounting, marketing, and business management.",
  },
  {
    code: "HUMSS",
    name: "Humanities and Social Sciences",
    track: "Academic Track",
    summary:
      "Develops critical reading, persuasive writing, civic inquiry, and social research for communication, education, and public-service pathways.",
    idealFor: "Students drawn to journalism, education, psychology, law, or social work.",
  },
  {
    code: "GAS",
    name: "General Academic Strand",
    track: "Academic Track",
    summary:
      "Offers balanced multidisciplinary coursework across humanities, social sciences, management, and applied electives so learners can explore broadly before college.",
    idealFor: "Students keeping multiple university degree options open while strengthening core skills.",
  },
  {
    code: "ICT",
    name: "Information and Communications Technology",
    track: "TVL Track",
    summary:
      "Builds practical computer proficiency across software productivity, introductory programming, web fundamentals, and hardware troubleshooting.",
    idealFor: "Students aiming for our 4-year BSIT degree or immediate technical literacy.",
  },
  {
    code: "HE",
    name: "Home Economics",
    track: "TVL Track",
    summary:
      "Focuses on hands-on hospitality, food preparation, service management, and livelihood skills rooted in disciplined practical training.",
    idealFor: "Students interested in culinary preparation, food enterprise, and service trades.",
  },
];

export const BSIT_PROGRAM: BsitProgram = {
  code: "BSIT",
  title: "Bachelor of Science in Information Technology",
  durationYears: 4,
  tagline:
    "Parañaque's flagship 4-year college degree preparing graduates to design, secure, and maintain real-world computing systems.",
  overview:
    "As the dedicated college degree offered at Datamex College of Saint Adeline – Parañaque, our 4-year BSIT program pairs structured computer science foundations with hands-on laboratory practice, collaborative software builds, and mentored industry practicum.",
  coreCompetencies: [
    "Application & Web Systems Development",
    "Database Architecture & Information Management",
    "Computer Networks, Systems Administration & Security",
    "Human-Computer Interaction, UI Design & Systems Integration",
  ],
  years: [
    {
      year: "Year 1",
      title: "Computing Foundations & Logic",
      focus:
        "Introduction to computing, structured programming fundamentals, discrete logic, web markup, and collegiate communication.",
    },
    {
      year: "Year 2",
      title: "Data Structures, Databases & Networking",
      focus:
        "Object-oriented programming, relational database design, networking concepts, operating systems, and interactive web applications.",
    },
    {
      year: "Year 3",
      title: "Enterprise Systems, Security & Electives",
      focus:
        "Systems integration, information assurance and cybersecurity principles, mobile/cloud platforms, and capstone research proposal.",
    },
    {
      year: "Year 4",
      title: "IT Capstone Project & Industry Practicum",
      focus:
        "Full team capstone system defense before faculty panels alongside supervised on-the-job training (OJT) with partner workplaces.",
    },
  ],
  careers: [
    "Software / Web Application Developer",
    "Systems & Network Administrator",
    "Database & Information Support Specialist",
    "IT Project Coordinator & QA Analyst",
  ],
};

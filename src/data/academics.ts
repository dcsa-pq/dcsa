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
  id: string;
  name: string;
  track: "Academic Strand" | "TechPro Strand";
  alignedCodes: Array<"ABM" | "HUMSS" | "GAS" | "ICT" | "HE">;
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
      "A warm, structured K–10 journey building early literacy, numeracy, scientific curiosity, and strong study habits—with 1-year free tuition for eligible new enrollees.",
    highlights: [
      "Kinder early-learning readiness",
      "Grades 1–6 Elementary & Grades 7–10 Junior High",
      "Free Tuition 1 Year (Misc Only), No Tuition Increase & Early Bird Discount",
    ],
    href: "/academics#basic-ed",
  },
  {
    id: "senior-high",
    title: "Senior High School (Grades 11 – 12)",
    levelLabel: "2026 Academic & TechPro Strands",
    summary:
      "Updated 2026 Academic and TechPro strands preparing Parañaque youth for college and careers—with DepEd Voucher full scholarship benefits.",
    highlights: [
      "Academic Strand: Business & Entrepreneurship; Arts, Social Sciences & Humanities (ABM, HUMSS, GAS)",
      "TechPro Strand: ICT Support & Programming; Hospitality & Tourism (ICT, HE)",
      "DepEd Voucher: Uniform & ID w/ Lace, Accident Insurance & Allowances",
    ],
    href: "/academics#senior-high",
  },
  {
    id: "college-bsit",
    title: "College: 4-Year BSIT",
    levelLabel: "Bachelor of Science in Information Technology",
    summary:
      "Our active 4-year college degree at the Parañaque campus—with No Tuition Fee for 1st Year & 2nd Year (pay miscellaneous only).",
    highlights: [
      "No Tuition Fee for 1st Year & 2nd Year (Misc Only) + Early Bird Discount",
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

export const SHS_TRACKS = ["Academic Strand", "TechPro Strand"] as const;

export const SHS_STRANDS: ShsStrand[] = [
  {
    id: "business-entrepreneurship",
    name: "Business and Entrepreneurship",
    track: "Academic Strand",
    alignedCodes: ["ABM", "GAS"],
    summary:
      "Covers business mathematics, accounting foundations, enterprise planning, and applied electives for future finance, management, and entrepreneurship pathways.",
    idealFor: "Students interested in commerce, accounting, marketing, and business leadership.",
  },
  {
    id: "arts-social-sciences-humanities",
    name: "Arts, Social Sciences, and Humanities",
    track: "Academic Strand",
    alignedCodes: ["HUMSS"],
    summary:
      "Develops critical reading, persuasive writing, civic inquiry, and social research for communication, education, humanities, and public-service degrees.",
    idealFor: "Students drawn to journalism, education, psychology, law, or community leadership.",
  },
  {
    id: "ict-support-programming",
    name: "ICT Support and Computer Programming Technologies",
    track: "TechPro Strand",
    alignedCodes: ["ICT"],
    summary:
      "Builds hands-on proficiency in computer systems support, introductory programming, web fundamentals, and hardware troubleshooting inside our air-conditioned labs.",
    idealFor: "Students preparing for our 4-year BSIT degree or technical computing roles.",
  },
  {
    id: "hospitality-tourism",
    name: "Hospitality and Tourism",
    track: "TechPro Strand",
    alignedCodes: ["HE"],
    summary:
      "Focuses on practical hospitality operations, food and beverage preparation, tourism fundamentals, and disciplined service management.",
    idealFor: "Students interested in culinary preparation, food enterprise, tourism, and hospitality services.",
  },
];

export const BSIT_PROGRAM: BsitProgram = {
  code: "BSIT",
  title: "Bachelor of Science in Information Technology",
  durationYears: 4,
  tagline:
    "Parañaque's active 4-year college degree preparing graduates to design, secure, and maintain real-world computing systems.",
  overview:
    "As the active undergraduate degree currently offered at Datamex College of Saint Adeline – Parañaque, our 4-year BSIT program pairs structured computer science foundations with hands-on laboratory practice, collaborative software builds, and mentored industry practicum—with No Tuition Fee for 1st Year and 2nd Year (pay miscellaneous only) and Early Bird Enrollment Discounts.",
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

/**
 * Upcoming college programs announced on the 2026 Parañaque campus admission poster.
 * Displayed separately as "Soon to Offer" (not yet active for enrollment).
 */
export const SOON_TO_OFFER_COLLEGE: string[] = [
  "Criminology",
  "Tourism",
  "Hospitality Management",
];

export interface EnrollmentStep {
  step: string;
  title: string;
  description: string;
}

export interface RequirementGroup {
  id: "k10" | "shs" | "bsit";
  label: string;
  subtitle: string;
  sections: Array<{
    audience: string;
    documents: string[];
  }>;
  notes: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const ENROLLMENT_STEPS: EnrollmentStep[] = [
  {
    step: "Step 1",
    title: "Prepare Your Documents",
    description:
      "Review the checklist below for Kinder–Grade 10, Senior High School, or 4-Year BSIT and gather original and photocopied records.",
  },
  {
    step: "Step 2",
    title: "Visit the Parañaque Admissions Desk",
    description:
      "Bring your documents to 8167 – Datamex Compound, Dr. A. Santos Ave., Sucat, Parañaque City for student assessment and credential verification.",
  },
  {
    step: "Step 3",
    title: "Confirm Section & Class Schedule",
    description:
      "Complete registration at the registrar window and receive your official class schedule, uniform guidance, and campus orientation date.",
  },
];

export const REQUIREMENT_GROUPS: RequirementGroup[] = [
  {
    id: "k10",
    label: "Kinder – Grade 10",
    subtitle: "Preschool, Elementary (Grades 1–6), and Junior High School (Grades 7–10)",
    sections: [
      {
        audience: "Incoming Kinder & Grade 1 Learners",
        documents: [
          "PSA Birth Certificate (original for verification and clear photocopy)",
          "Recent 2x2 ID photos (white background)",
          "Completed student information record at the Parañaque campus desk",
          "Medical / immunization record if requested during campus intake",
        ],
      },
      {
        audience: "Elementary & Junior High Transferees (Grades 2–10)",
        documents: [
          "Original Report Card (Form 138 / SF9) from previous school year",
          "PSA Birth Certificate (photocopy + original for verification)",
          "Certificate of Good Moral Character from previous school",
          "Learner Reference Number (LRN) from prior school records",
        ],
      },
    ],
    notes:
      "Parents or legal guardians should accompany Basic Education learners during campus registration and orientation.",
  },
  {
    id: "shs",
    label: "Senior High School",
    subtitle: "Grades 11 & 12 — ABM, HUMSS, GAS, ICT, and HE Strands",
    sections: [
      {
        audience: "Incoming Grade 11 Applicants",
        documents: [
          "Junior High School Report Card (Form 138 / SF9) showing completion of Grade 10",
          "PSA Birth Certificate (photocopy + original for verification)",
          "Certificate of Good Moral Character from Junior High School",
          "Junior High School Completion Certificate / ESC or QVR Voucher Certificate (if applicable)",
          "Two (2) recent 2x2 ID photos",
        ],
      },
      {
        audience: "Grade 11–12 Transferees",
        documents: [
          "Latest Senior High School Report Card (SF9) and School Form 10 (SF10) transfer request",
          "Certificate of Good Moral Character and Clearance from prior school",
          "PSA Birth Certificate and 2x2 ID photos",
        ],
      },
    ],
    notes:
      "Specify your preferred Senior High School strand (ABM, HUMSS, GAS, ICT, or HE) when meeting our admissions coordinator on campus.",
  },
  {
    id: "bsit",
    label: "College (4-Year BSIT)",
    subtitle: "Bachelor of Science in Information Technology — Freshmen & Transferees",
    sections: [
      {
        audience: "Incoming BSIT Freshmen",
        documents: [
          "Original Senior High School Report Card (Form 138 / SF9)",
          "Certificate of Graduation / Senior High School Diploma",
          "Certificate of Good Moral Character",
          "PSA Birth Certificate (photocopy + original for inspection)",
          "Recent 2x2 ID photos (white background)",
        ],
      },
      {
        audience: "College Transferees into BSIT",
        documents: [
          "Honorable Dismissal / Transfer Credential from previous college",
          "Official Transcript of Records (TOR) or Certified True Copy of Grades for subject crediting evaluation",
          "Certificate of Good Moral Character",
          "PSA Birth Certificate and recent 2x2 ID photos",
        ],
      },
    ],
    notes:
      "Currently, BS Information Technology (4-Year BSIT) is the active college degree offered at the Parañaque branch.",
  },
];

export const ADMISSIONS_FAQS: FaqItem[] = [
  {
    id: "faq-online-enrollment",
    question: "Is online pre-enrollment open on this website?",
    answer:
      "Not yet—admissions at DCSA Parañaque are currently handled directly at our campus admissions desk along Dr. A. Santos Ave. (Sucat Road). You can review all required documents here beforehand or message our Official Facebook Page for schedule updates.",
  },
  {
    id: "faq-programs",
    question: "Which college courses and Senior High strands are available in Parañaque?",
    answer:
      "At our Parañaque campus, we offer Kinder to Grade 10 (Basic Education), Senior High School with ABM, HUMSS, GAS, ICT, and HE strands, and our 4-year Bachelor of Science in Information Technology (BSIT) college degree.",
  },
  {
    id: "faq-hours",
    question: "When is the Parañaque Admissions and Registrar Office open?",
    answer:
      "Our campus desk accommodates walk-in inquiries Monday through Friday (8:00 AM – 5:00 PM) and Saturday mornings (8:00 AM – 12:00 PM), excluding declared holidays.",
  },
  {
    id: "faq-transferees",
    question: "Can college transferees have prior IT or general education units evaluated?",
    answer:
      "Yes. Bring an official copy of your grades or Transcript of Records together with your Transfer Credential (Honorable Dismissal) to the Parañaque campus for curriculum evaluation.",
  },
];

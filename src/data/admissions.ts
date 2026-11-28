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

export interface AdmissionPerks2026 {
  headline: string;
  basicEdOffer: {
    level: string;
    highlight: string;
    detail: string;
  };
  shsVoucher: {
    title: string;
    highlights: string[];
    items: string[];
    terms: string[];
  };
  bsitOffer: {
    level: string;
    highlight: string;
    detail: string;
  };
  referralPerk: {
    title: string;
    highlight: string;
    detail: string;
  };
  earlyBirdDiscounts: string[];
  amenities: string[];
}

export const ADMISSION_PERKS_2026: AdmissionPerks2026 = {
  headline: "2026 Open for Admission",
  basicEdOffer: {
    level: "Kindergarten to Junior High School",
    highlight: "Free Tuition Fee for 1 Year",
    detail: "Pay Miscellaneous Fee Only • No Tuition Fee Increase",
  },
  shsVoucher: {
    title: "Senior High School — DepEd Voucher Benefits",
    highlights: ["No Top-Up", "No Tuition Fee Increase", "S.Y. 2026 Full Scholarship"],
    items: [
      "Full scholarship program for all DepEd voucher recipients of S.Y. 2026",
      "Free 1 set of school uniform and ID with lace",
      "Free personal accident insurance",
      "₱2,500 Allowance for the whole school year",
      "₱500 Monthly Allowance from City Government (subject to terms & approval)",
    ],
    terms: [
      "Grade 10 completer from a DepEd public school",
      "Complete School Requirements",
      "Allowance subject for approval from the City Government of Parañaque",
    ],
  },
  bsitOffer: {
    level: "College — 4-Year BSIT",
    highlight: "No Tuition Fee for 1st Year and 2nd Year",
    detail: "Pay Miscellaneous Only • Early Bird Enrollment Discount Available",
  },
  referralPerk: {
    title: "Bring a Friend Program",
    highlight: "PHP 500 Reward",
    detail: "Bring in a friend and get PHP 500 reward for every enrolled friend.",
  },
  earlyBirdDiscounts: [
    "Early Bird Enrollment Discount for Kindergarten – Junior High School",
    "Early Bird Enrollment Discount for Grade 11 Non-Voucher Holder",
    "Early Bird Enrollment Discount for College (4-Year BSIT)",
  ],
  amenities: ["Fully Air-Conditioned Rooms", "Free Campus WiFi Access"],
};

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
    subtitle: "Kindergarten, Elementary (Grades 1–6), and Junior High School (Grades 7–10)",
    sections: [
      {
        audience: "Kindergarten Requirements",
        documents: [
          "Original PSA Birth Certificate",
          "2pcs 2x2 Picture",
          "1 Long Envelope",
        ],
      },
      {
        audience: "Elementary & Junior High School Requirements (Grades 1–10)",
        documents: [
          "Original PSA Birth Certificate",
          "Form 138 (School Card)",
          "SF10 (Form 137)",
          "Certificate of Good Moral Character",
          "2pcs 2x2 Picture",
          "1 Long Envelope",
        ],
      },
    ],
    notes:
      "Kindergarten to Junior High School includes Free Tuition Fee for 1 Year (pay miscellaneous fee only), No Tuition Fee Increase, and an Early Bird Enrollment Discount for K–JHS. Parents or guardians should accompany learners during registration.",
  },
  {
    id: "shs",
    label: "Senior High School",
    subtitle:
      "Grades 11 & 12 — Academic (Business & Entrepreneurship; Arts, Social Sciences & Humanities) & TechPro (ICT; Hospitality & Tourism)",
    sections: [
      {
        audience: "Incoming Grade 11 Applicants",
        documents: [
          "Form 138 (School Card) / SF9 showing completion of Grade 10",
          "Original PSA Birth Certificate",
          "SF10 (Form 137)",
          "Certificate of Good Moral Character from Junior High School",
          "Junior High School Completion Certificate / DepEd Voucher Certificate (for voucher recipients)",
          "2pcs 2x2 Picture",
          "1 Long Envelope",
        ],
      },
      {
        audience: "Grade 11–12 Transferees",
        documents: [
          "Latest Senior High School Report Card (Form 138 / SF9) and SF10 (Form 137)",
          "Certificate of Good Moral Character and Clearance from prior school",
          "Original PSA Birth Certificate",
          "2pcs 2x2 Picture and 1 Long Envelope",
        ],
      },
    ],
    notes:
      "DepEd Voucher recipients (S.Y. 2026) receive a Full Scholarship (No Top-Up, No Tuition Fee Increase), Free 1 set of school uniform and ID with lace, Free personal accident insurance, ₱2,500 whole-year allowance, and ₱500 monthly City Government allowance. Terms & Conditions: Grade 10 completer from a DepEd public school, Complete School Requirements, and allowance subject for approval from City Government of Parañaque. Grade 11 non-voucher holders enjoy an Early Bird Enrollment Discount.",
  },
  {
    id: "bsit",
    label: "College (4-Year BSIT)",
    subtitle: "Bachelor of Science in Information Technology — Freshmen & Transferees",
    sections: [
      {
        audience: "Incoming Freshman / New Student",
        documents: [
          "Original PSA Birth Certificate",
          "Form 138 (School Card)",
          "SF10 (Form 137)",
          "Certificate of Good Moral Character",
          "2pcs 2x2 Picture",
          "1 Long Envelope",
        ],
      },
      {
        audience: "Additional for Transferee",
        documents: [
          "Honorable Dismissal",
          "Copy of Grades (for evaluation)",
          "Transcript of Record",
          "Certificate of Good Moral Character",
        ],
      },
    ],
    notes:
      "Avail our No Tuition Fee for 1st Year and 2nd Year (pay miscellaneous only) plus the Early Bird Enrollment Discount for College. BS Information Technology (4-Year BSIT) is the active college degree offered at Parañaque (with Tourism, Criminology, and Hospitality Management soon to offer).",
  },
];

export const ADMISSIONS_FAQS: FaqItem[] = [
  {
    id: "faq-vouchers",
    question: "What tuition discounts, scholarships, and DepEd Voucher benefits are available?",
    answer:
      "Kindergarten to Junior High School includes Free Tuition Fee for 1 year (pay miscellaneous fee only) and No Tuition Fee Increase. Senior High School DepEd Voucher recipients (S.Y. 2026) get a Full Scholarship (No Top-Up, No Tuition Fee Increase), Free 1 set of school uniform and ID with lace, Free personal accident insurance, ₱2,500 allowance for the whole school year, and ₱500 monthly allowance from the City Government (terms apply: Grade 10 completer from a DepEd public school, complete requirements, and City Government approval). College BSIT enrollees enjoy No Tuition Fee for 1st Year and 2nd Year (pay miscellaneous only). Early Bird Enrollment Discounts (K–JHS, Grade 11 Non-Voucher, College) and a PHP 500 Bring-a-Friend reward are also available.",
  },
  {
    id: "faq-online-enrollment",
    question: "Is online pre-enrollment open on this website?",
    answer:
      "Not yet—admissions at DCSA Parañaque are handled directly at our campus admissions desk along Dr. A. Santos Ave. (Sucat Road), or you may call 0926-315-0746 / message our Official Facebook Page before visiting.",
  },
  {
    id: "faq-programs",
    question: "Which college courses and Senior High strands are available in Parañaque?",
    answer:
      "We currently offer Kinder to Grade 10, Senior High School Academic and TechPro strands (Business & Entrepreneurship, Arts/Social Sciences/Humanities, ICT Support & Computer Programming, Hospitality & Tourism—aligned with ABM, HUMSS, GAS, ICT, and HE), and our active 4-Year BSIT college degree. Criminology, Tourism, and Hospitality Management are listed as soon to offer.",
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

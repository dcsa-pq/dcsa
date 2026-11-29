export interface CampusFacility {
  title: string;
  description: string;
  image: string;
  imageAlt: string;
}

export interface CampusLifeFrame {
  id: string;
  title: string;
  caption: string;
  image: string;
  imageAlt: string;
}

export interface UniformLevelGuide {
  label: string;
  accent: "maroon" | "blue";
  image?: string;
  imageAlt?: string;
  items: string[];
}

export interface UniformGuide {
  eyebrow: string;
  title: string;
  description: string;
  image?: string;
  imageAlt?: string;
  levels: UniformLevelGuide[];
  note: string;
}

export interface CampusInfo {
  name: string;
  shortName: string;
  branch: string;
  institutionType: string;
  establishedYear: number;
  motto: string;
  address: string;
  cityProvince: string;
  mapsUrl: string;
  facebookUrl: string;
  /** Keep null until official Parañaque branch phone number is verified by school admin. */
  phone: string | null;
  /** Keep null until official Parañaque registrar email is verified by school admin. */
  email: string | null;
  officeHours: {
    note: string;
    weekdays: string;
    saturday: string;
  };
  /** Editable institutional narrative and mission/vision statements. */
  storyTitle: string;
  storyParagraphs: string[];
  mission: string;
  vision: string;
  coreValues: Array<{ title: string; summary: string }>;
  commuteLandmarks: string[];
  uniformGuide: UniformGuide;
  campusLifeStrip: CampusLifeFrame[];
  facilities: CampusFacility[];
  annualSchoolEvents: string[];
}

export const CAMPUS_INFO: CampusInfo = {
  name: "Datamex College of Saint Adeline – Parañaque",
  shortName: "DCSA Parañaque",
  branch: "Parañaque",
  institutionType: "Private Non-Sectarian School",
  establishedYear: 2010,
  motto: "Every Student Matters",
  address: "8167 – Datamex Compound, Dr. A. Santos Ave., Sucat, Parañaque City, 1700",
  cityProvince: "Brgy. San Dionisio, Parañaque City, Metro Manila 1700",
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=8167+Datamex+Compound+Dr.+A.+Santos+Ave.+Sucat+Paranaque+City+1700",
  facebookUrl: "https://www.facebook.com/CollegeofStAdelineParanaque",
  phone: "0926-315-0746",
  email: null,
  officeHours: {
    note: "Walk-in admissions & registrar assistance (confirm holiday schedules on our Official Facebook Page).",
    weekdays: "Monday – Friday, 8:00 AM – 5:00 PM",
    saturday: "Closed on weekends (Saturday – Sunday)",
  },
  storyTitle: "Every Student Matters at Datamex Parañaque",
  storyParagraphs: [
    "Since 2010, our Parañaque campus has guided learners seamlessly from Kinder and Junior High through Senior High tracks and a 4-year Bachelor of Science in Information Technology degree—combining small-class mentorship with practical lab training.",
  ],
  mission:
    "To deliver accessible, values-grounded, and technology-ready education across Basic Education, Senior High School, and Information Technology so every learner in Parañaque thrives academically and personally.",
  vision:
    "To be a trusted southern Metro Manila learning community where every student—from first-time Kinder learners to graduating BSIT professionals—is prepared for purposeful work, lifelong learning, and civic integrity.",
  coreValues: [
    {
      title: "Student-Centered Mentorship",
      summary:
        "Guided by our commitment that every student matters, faculty know learners by name and nurture steady academic growth.",
    },
    {
      title: "Practical Competence",
      summary:
        "Hands-on laboratory exercises, capstone builds, and structured classroom inquiry bridge theory with everyday skill.",
    },
    {
      title: "Integrity & Community",
      summary:
        "A disciplined, non-sectarian campus culture built on mutual respect, personal accountability, and family partnership.",
    },
  ],
  commuteLandmarks: [
    "Located along Dr. A. Santos Avenue (Sucat Road) inside Datamex Compound (8167) in Parañaque City.",
    "Accessible via public jeepneys, modern PUVs, and UV Express routes traveling Sucat Road between Kabihasnan/Baclaran and SLEX Sucat Interchange.",
    "Within the San Dionisio / Sucat commercial corridor, a short ride from major Parañaque residential subdivisions.",
  ],
  campusLifeStrip: [
    {
      id: "life-bsit-lab",
      title: "IT Laboratory Work",
      caption: "Hands-on software and systems practice in our BSIT computer labs.",
      image: "/images/life-1.jpg",
      imageAlt: "BSIT college student writing and testing code in a bright computer laboratory",
    },
    {
      id: "life-shs-he",
      title: "Senior High Practicum",
      caption: "Applied skills training for Senior High School Home Economics learners.",
      image: "/images/life-2.jpg",
      imageAlt: "Senior High School Home Economics students preparing pastries in a training kitchen",
    },
    {
      id: "life-study",
      title: "Collaborative Study",
      caption: "Senior High classmates preparing presentations and research in quiet study spaces.",
      image: "/images/life-3.jpg",
      imageAlt: "Senior High School students studying together with notebooks in a sunlit library",
    },
    {
      id: "life-basiced",
      title: "Early Reading & Inquiry",
      caption: "Foundational literacy and joyful discovery in Basic Education.",
      image: "/images/life-4.jpg",
      imageAlt: "Elementary learners reading an illustrated storybook together in a sunlit reading room",
    },
    {
      id: "life-courtyard",
      title: "Campus Community",
      caption: "Supportive peer community along our Parañaque campus walkways.",
      image: "/images/life-5.jpg",
      imageAlt: "Two smiling college students walking across a sunlit campus courtyard with books",
    },
  ],
  facilities: [
    {
      title: "Computer Laboratories",
      description:
        "Fully air-conditioned desktop workstation rooms equipped for programming, networking exercises, database management, and SHS ICT practical sessions.",
      image: "/images/bsit-lab.jpg",
      imageAlt: "DCSA Parañaque computer laboratory with dual-monitor workstations",
    },
    {
      title: "Fully Air-Conditioned Classrooms & Free Campus WiFi",
      description:
        "Comfortable, well-lit, air-conditioned instructional rooms with free campus WiFi access supporting Kinder through Grade 10 and Senior High seminar discussions.",
      image: "/images/news-shs.jpg",
      imageAlt: "Senior High School classroom discussion in natural daylight",
    },
    {
      title: "Practical Skills & Home Economics Spaces",
      description:
        "Guided workshop and kitchen training areas supporting TVL Home Economics competencies and student activities.",
      image: "/images/life-2.jpg",
      imageAlt: "Home Economics practicum training kitchen",
    },
    {
      title: "Admissions & Student Support Hall",
      description:
        "Accessible campus lobby and registrar window serving walk-in families, returning students, and prospective college applicants.",
      image: "/images/news-enrollment.jpg",
      imageAlt: "Campus admissions desk assisting parents and students",
    },
  ],
  uniformGuide: {
    eyebrow: "Suit Up for Your Future • Dress for Your Success",
    title: "Official Uniform Guide",
    description:
      "Official school attire for Senior High School and College learners at Datamex College of Saint Adeline – Parañaque, designed for comfort, discipline, and campus pride.",
    image: "/images/uniform-guide.jpg",
    imageAlt:
      "Datamex College of Saint Adeline – Parañaque Senior High School and College official uniforms showcase",
    levels: [
      {
        label: "Senior High School",
        accent: "blue",
        image: "/images/uniform-shs.png",
        imageAlt:
          "Datamex College of Saint Adeline – Parañaque Senior High School female and male official uniforms",
        items: [
          "White short-sleeve collared blouse or polo with checkered tie",
          "Checkered pleated skirt or tailored charcoal-gray trousers",
          "Black closed school shoes and official school ID lanyard",
        ],
      },
      {
        label: "College (4-Year BSIT)",
        accent: "maroon",
        image: "/images/uniform-college.png",
        imageAlt:
          "Datamex College of Saint Adeline – Parañaque College 4-Year BSIT male and female official uniforms",
        items: [
          "Crisp white short-sleeve polo/blouse with solid maroon tie or neck scarf",
          "Maroon tailored slacks or maroon pencil skirt",
          "Black closed shoes and official college ID",
        ],
      },
    ],
    note: "Uniform fitting and distribution guidelines are confirmed at the Parañaque campus desk upon enrollment.",
  },
  annualSchoolEvents: [
    "National Nutrition Month",
    "Family Day",
    "Career Guidance Week",
    "United Nations Month",
    "Buwan ng Wikang Pambansa",
    "IT Week",
    "Foundation Day",
    "Acquaintance Party",
    "Sports Fest",
    "Film Fest",
  ],
};

export interface StaffMember {
  name: string;
  role: string;
}

export interface CampusLeadership {
  administration: StaffMember[];
  coordinators: StaffMember[];
  faculty: StaffMember[];
}

export const CAMPUS_LEADERSHIP: CampusLeadership = {
  administration: [
    { name: "John Russell Benedict M. Ibay, MBA", role: "School Head" },
    { name: "Liza O. Fernandez, DCed., DHums", role: "School Administrator" },
    { name: "Benjar T. Balbuena", role: "School Registrar / Coordinator" },
    { name: "Eva Paula F. Bhady", role: "OIC / Principal" },
  ],
  coordinators: [
    { name: "Lolita V. Ramos", role: "Basic Education Coordinator" },
    { name: "Maria Gemma Sañosa", role: "Senior High School Coordinator & Basic Ed Faculty" },
  ],
  faculty: [
    { name: "Jannelle A. Barrantes, LPT", role: "Basic Education & Senior High School" },
    { name: "Maricoh Dianne Mclean, LPT", role: "Basic Education & Senior High School" },
    { name: "Jorvin O. Eltagonde", role: "Basic Education & Senior High School" },
    { name: "Melvin F. Libunao, LPT", role: "Basic Education & Senior High School" },
    { name: "Joseph D. Hiponia", role: "Senior High School" },
    { name: "Glenda Dy Dela Marquez, PhD, EDMGT", role: "Senior High School" },
    { name: "Randy S. Villanueva", role: "Senior High School" },
    { name: "Mary Jean B. Roxas", role: "Basic Education" },
  ],
};

export interface CampusEvent {
  id: string;
  month: string;
  day: string;
  title: string;
  time: string;
  location: string;
  category: string;
  /** Marked true for sample placeholder calendar dates editable by campus staff. */
  isSample: boolean;
}

/**
 * Editable Parañaque campus calendar items.
 * Update dates and room assignments before publishing seasonal school schedules.
 */
export const CAMPUS_EVENTS: CampusEvent[] = [
  {
    id: "evt-campus-orientation",
    month: "Jun",
    day: "12",
    title: "New Student & Parent Campus Orientation",
    time: "9:00 AM – 11:30 AM",
    location: "DCSA Parañaque Main Hall",
    category: "All Levels",
    isSample: true,
  },
  {
    id: "evt-bsit-showcase",
    month: "Jul",
    day: "18",
    title: "BSIT Systems & Capstone Exhibit",
    time: "1:00 PM – 4:30 PM",
    location: "College Computer Laboratory",
    category: "College (BSIT)",
    isSample: true,
  },
  {
    id: "evt-shs-track-fair",
    month: "Aug",
    day: "08",
    title: "Senior High Strand Showcase: ICT, ABM, HUMSS, GAS & HE",
    time: "10:00 AM – 3:00 PM",
    location: "Sucat Campus Courtyard & Classrooms",
    category: "Senior High",
    isSample: true,
  },
  {
    id: "evt-foundation-week",
    month: "Sep",
    day: "24",
    title: "DCSA Parañaque Academic & Literacy Week",
    time: "8:00 AM – 4:00 PM",
    location: "8167 – Datamex Compound, Sucat",
    category: "Basic Education",
    isSample: true,
  },
];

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

const MONTH_ORDER: Record<string, number> = {
  jan: 1,
  feb: 2,
  mar: 3,
  apr: 4,
  may: 5,
  jun: 6,
  jul: 7,
  aug: 8,
  sep: 9,
  oct: 10,
  nov: 11,
  dec: 12,
};

const PRESERVE_ACRONYMS = new Set([
  "DCSA",
  "BSIT",
  "SHS",
  "ICT",
  "ABM",
  "HUMSS",
  "GAS",
  "HE",
  "IT",
  "STEM",
  "TVL",
]);

function parseMonthOrder(month: string): number {
  const key = month.trim().slice(0, 3).toLowerCase();
  return MONTH_ORDER[key] ?? 99;
}

function parseStartDay(day: string): number {
  const match = /\d+/.exec(day.trim());
  return match ? Number.parseInt(match[0], 10) : 99;
}

function formatMonthLabel(month: string): string {
  const cleaned = month.trim();
  if (!cleaned) return cleaned;
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1).toLowerCase();
}

function normalizeAllCapsText(text: string): string {
  const trimmed = text.trim();
  if (!trimmed || trimmed !== trimmed.toUpperCase() || !/[A-Z]/.test(trimmed)) {
    return trimmed;
  }
  return trimmed
    .split(/\s+/)
    .map((word) => {
      const clean = word.replace(/[^A-Z0-9]/g, "");
      if (PRESERVE_ACRONYMS.has(clean)) {
        return word;
      }
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    })
    .join(" ");
}

function normalizeEventTime(time: string): string {
  const trimmed = time.trim();
  const rangeMatch =
    /^(\d{1,2}):(\d{2})\s*(AM|PM)\s*[–-]\s*(\d{1,2}):(\d{2})$/i.exec(trimmed);
  if (!rangeMatch) {
    return trimmed;
  }
  const startHour = Number.parseInt(rangeMatch[1], 10);
  const startMeridiem = rangeMatch[3].toUpperCase();
  const endHour = Number.parseInt(rangeMatch[4], 10);
  const endMeridiem =
    startMeridiem === "AM" && (endHour < startHour || endHour < 8) ? "PM" : startMeridiem;
  return `${rangeMatch[1]}:${rangeMatch[2]} ${startMeridiem} – ${rangeMatch[4]}:${rangeMatch[5]} ${endMeridiem}`;
}

/**
 * Sorts published campus events chronologically by calendar month/day and
 * normalizes accidental all-caps text or missing PM suffixes for public display.
 */
export function formatCampusEventsForDisplay<T extends CampusEvent>(events: T[]): T[] {
  return events
    .map((evt) => ({
      ...evt,
      month: formatMonthLabel(evt.month),
      title: normalizeAllCapsText(evt.title),
      location: normalizeAllCapsText(evt.location),
      time: normalizeEventTime(evt.time),
    }))
    .sort((a, b) => {
      const monthDiff = parseMonthOrder(a.month) - parseMonthOrder(b.month);
      if (monthDiff !== 0) return monthDiff;
      return parseStartDay(a.day) - parseStartDay(b.day);
    });
}

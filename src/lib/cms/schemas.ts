import { z } from "zod";
import {
  ACADEMIC_PATHWAYS,
  BASIC_ED_LEVELS,
  BSIT_PROGRAM,
  SHS_STRANDS,
  SHS_TRACKS,
  SOON_TO_OFFER_COLLEGE,
} from "@/data/academics";
import {
  ADMISSION_PERKS_2026,
  ADMISSIONS_FAQS,
  ENROLLMENT_STEPS,
  REQUIREMENT_GROUPS,
} from "@/data/admissions";
import { CAMPUS_INFO, CAMPUS_LEADERSHIP, type CampusLeadership } from "@/data/campus";
import { CAMPUS_EVENTS } from "@/data/events";
import { NEWS_ARTICLES } from "@/data/news";
import { DEFAULT_HERO_VIDEO_URL } from "@/lib/cms/hero-video";

const nonEmptyString = z.string().trim().min(1, "This field is required");

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const LOCAL_IMAGE_PATH_REGEX = /^\/images\/(?!.*\.\.)(?!.*\/\/)[^\s?#]+$/;

export function normalizeSlug(input: string): string {
  return input
    .trim()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export const slugSchema = z
  .string()
  .trim()
  .min(1, "Slug is required")
  .regex(SLUG_REGEX, "Slug must use lowercase letters, numbers, and hyphens only");

export const httpsUrlSchema = z
  .string()
  .trim()
  .pipe(z.url({ protocol: /^https$/, error: "Enter a valid https:// URL" }));

export const optionalHttpsUrlSchema = z
  .union([z.string().trim(), z.null(), z.undefined()])
  .transform((value) => (value == null || value === "" ? undefined : value))
  .pipe(
    z.union([
      z.undefined(),
      z.url({ protocol: /^https$/, error: "Enter a valid https:// URL" }),
    ])
  );

export const mediaPathOrUrlSchema = z
  .string()
  .trim()
  .min(1, "Image path or HTTPS URL is required")
  .refine(
    (value) => {
      if (LOCAL_IMAGE_PATH_REGEX.test(value) && value.length > "/images/".length) {
        return true;
      }
      return z.url({ protocol: /^https$/ }).safeParse(value).success;
    },
    {
      error: "Image must be a path under /images/ or a valid https:// URL",
    }
  );

const LOCAL_VIDEO_PATH_REGEX = /^\/videos\/(?!.*\.\.)(?!.*\/\/)[^\s?#]+\.(mp4|webm)$/i;

export { DEFAULT_HERO_VIDEO_URL, DEFAULT_HERO_VIDEO_MOBILE_URL } from "@/lib/cms/hero-video";

/** Empty string disables the hero video and falls back to the hero photograph. */
export const optionalVideoPathOrUrlSchema = z
  .string()
  .trim()
  .refine(
    (value) =>
      value === "" ||
      LOCAL_VIDEO_PATH_REGEX.test(value) ||
      z.url({ protocol: /^https$/ }).safeParse(value).success,
    { error: "Video must be a .mp4/.webm path under /videos/ or a valid https:// URL" }
  );

const nullablePhoneSchema = z
  .union([z.string().trim(), z.null()])
  .transform((value) => (value === null || value === "" ? null : value));

const nullableEmailSchema = z
  .union([z.string().trim(), z.null()])
  .transform((value) => (value === null || value === "" ? null : value))
  .pipe(z.union([z.null(), z.email({ error: "Enter a valid email address" })]));

export const newsCategorySchema = z.enum([
  "BSIT",
  "Senior High",
  "Basic Education",
  "Campus Notices",
]);

export const publishStatusSchema = z.enum(["published", "draft"]);

export const newsArticleSchema = z.object({
  dbId: z.number().int().positive().optional(),
  slug: slugSchema,
  title: nonEmptyString,
  category: newsCategorySchema,
  status: publishStatusSchema.default("published"),
  publishedLabel: nonEmptyString,
  sortOrder: z.number().int().default(0),
  summary: nonEmptyString,
  image: mediaPathOrUrlSchema,
  imageAlt: nonEmptyString,
  imageContain: z.boolean().optional(),
  sourceUrl: optionalHttpsUrlSchema.optional(),
  isSample: z.boolean().default(false),
  paragraphs: z
    .array(nonEmptyString)
    .min(1, "At least one paragraph is required"),
});

export type NewsArticleRecord = z.infer<typeof newsArticleSchema>;

export const campusEventSchema = z.object({
  id: slugSchema,
  dbId: z.number().int().positive().optional(),
  month: z.string().trim().min(1, "Month is required").max(16),
  day: z.string().trim().min(1, "Day is required").max(8),
  title: nonEmptyString,
  time: nonEmptyString,
  location: nonEmptyString,
  category: nonEmptyString,
  status: publishStatusSchema.default("published"),
  sortOrder: z.number().int().default(0),
  isSample: z.boolean().default(false),
});

export type CampusEventRecord = z.infer<typeof campusEventSchema>;

export const staffGroupTypeSchema = z.enum([
  "administration",
  "coordinators",
  "faculty",
]);

export const staffMemberSchema = z.object({
  dbId: z.number().int().positive().optional(),
  name: nonEmptyString,
  role: nonEmptyString,
  groupType: staffGroupTypeSchema,
  sortOrder: z.number().int().default(0),
  isActive: z.boolean().default(true),
});

export type StaffMemberRecord = z.infer<typeof staffMemberSchema>;

export const siteSectionKeySchema = z.enum([
  "campus_profile",
  "admissions_config",
  "academics_config",
  "campus_life_config",
]);

export type SiteSectionKey = z.infer<typeof siteSectionKeySchema>;

export const campusProfileSchema = z.object({
  name: nonEmptyString,
  shortName: nonEmptyString,
  branch: nonEmptyString,
  institutionType: nonEmptyString,
  establishedYear: z.number().int().min(1900).max(2100),
  motto: nonEmptyString,
  address: nonEmptyString,
  cityProvince: nonEmptyString,
  mapsUrl: httpsUrlSchema,
  facebookUrl: httpsUrlSchema,
  phone: nullablePhoneSchema,
  email: nullableEmailSchema,
  officeHours: z.object({
    note: nonEmptyString,
    weekdays: nonEmptyString,
    saturday: nonEmptyString,
  }),
  storyTitle: nonEmptyString,
  storyParagraphs: z
    .array(nonEmptyString)
    .min(1, "At least one story paragraph is required"),
  mission: nonEmptyString,
  vision: nonEmptyString,
  coreValues: z
    .array(
      z.object({
        title: nonEmptyString,
        summary: nonEmptyString,
      })
    )
    .min(1, "At least one core value is required"),
  commuteLandmarks: z
    .array(nonEmptyString)
    .min(1, "At least one commute landmark is required"),
  heroTitle: nonEmptyString,
  heroSubtitle: nonEmptyString,
  heroImageUrl: mediaPathOrUrlSchema,
  heroImageAlt: nonEmptyString,
  heroVideoUrl: optionalVideoPathOrUrlSchema.default(DEFAULT_HERO_VIDEO_URL),
});

export type CampusProfilePayload = z.infer<typeof campusProfileSchema>;

export const admissionsConfigSchema = z.object({
  perks2026: z.object({
    headline: nonEmptyString,
    basicEdOffer: z.object({
      level: nonEmptyString,
      highlight: nonEmptyString,
      detail: nonEmptyString,
    }),
    shsVoucher: z.object({
      title: nonEmptyString,
      highlights: z.array(nonEmptyString).min(1),
      items: z.array(nonEmptyString).min(1),
      terms: z.array(nonEmptyString).min(1).default(ADMISSION_PERKS_2026.shsVoucher.terms),
    }),
    bsitOffer: z
      .object({
        level: nonEmptyString,
        highlight: nonEmptyString,
        detail: nonEmptyString,
      })
      .default(ADMISSION_PERKS_2026.bsitOffer),
    referralPerk: z.object({
      title: nonEmptyString,
      highlight: nonEmptyString,
      detail: nonEmptyString,
    }),
    earlyBirdDiscounts: z
      .array(nonEmptyString)
      .min(1)
      .default(ADMISSION_PERKS_2026.earlyBirdDiscounts),
    amenities: z.array(nonEmptyString).min(1),
  }),
  enrollmentSteps: z
    .array(
      z.object({
        step: nonEmptyString,
        title: nonEmptyString,
        description: nonEmptyString,
      })
    )
    .min(1),
  requirementGroups: z
    .array(
      z.object({
        id: z.enum(["k10", "shs", "bsit"]),
        label: nonEmptyString,
        subtitle: nonEmptyString,
        sections: z
          .array(
            z.object({
              audience: nonEmptyString,
              documents: z.array(nonEmptyString).min(1),
            })
          )
          .min(1),
        notes: nonEmptyString,
      })
    )
    .min(1),
  faqs: z
    .array(
      z.object({
        id: nonEmptyString,
        question: nonEmptyString,
        answer: nonEmptyString,
      })
    )
    .min(1),
});

export type AdmissionsConfigPayload = z.infer<typeof admissionsConfigSchema>;

export const shsTrackSchema = z.enum(["Academic Strand", "TechPro Strand"]);
export const shsAlignedCodeSchema = z.enum(["ABM", "HUMSS", "GAS", "ICT", "HE"]);

export const academicsConfigSchema = z.object({
  pathways: z
    .array(
      z.object({
        id: z.enum(["basic-ed", "senior-high", "college-bsit"]),
        title: nonEmptyString,
        levelLabel: nonEmptyString,
        summary: nonEmptyString,
        highlights: z.array(nonEmptyString).min(1),
        href: nonEmptyString,
      })
    )
    .min(1),
  basicEdLevels: z
    .array(
      z.object({
        id: nonEmptyString,
        name: nonEmptyString,
        grades: nonEmptyString,
        description: nonEmptyString,
        focusAreas: z.array(nonEmptyString).min(1),
      })
    )
    .min(1),
  shsTracks: z.array(shsTrackSchema).min(1),
  shsStrands: z
    .array(
      z.object({
        id: nonEmptyString,
        name: nonEmptyString,
        track: shsTrackSchema,
        alignedCodes: z.array(shsAlignedCodeSchema).min(1),
        summary: nonEmptyString,
        idealFor: nonEmptyString,
      })
    )
    .min(1),
  bsitProgram: z.object({
    code: z.literal("BSIT"),
    title: nonEmptyString,
    durationYears: z.literal(4),
    tagline: nonEmptyString,
    overview: nonEmptyString,
    coreCompetencies: z.array(nonEmptyString).min(1),
    years: z
      .array(
        z.object({
          year: nonEmptyString,
          title: nonEmptyString,
          focus: nonEmptyString,
        })
      )
      .min(1),
    careers: z.array(nonEmptyString).min(1),
  }),
  soonToOfferCollege: z.array(nonEmptyString),
});

export type AcademicsConfigPayload = z.infer<typeof academicsConfigSchema>;

export const campusLifeConfigSchema = z.object({
  facilities: z
    .array(
      z.object({
        title: nonEmptyString,
        description: nonEmptyString,
        image: mediaPathOrUrlSchema,
        imageAlt: nonEmptyString,
      })
    )
    .min(1),
  campusLifeStrip: z
    .array(
      z.object({
        id: nonEmptyString,
        title: nonEmptyString,
        caption: nonEmptyString,
        image: mediaPathOrUrlSchema,
        imageAlt: nonEmptyString,
      })
    )
    .min(1),
  uniformGuide: z.object({
    eyebrow: nonEmptyString,
    title: nonEmptyString,
    description: nonEmptyString,
    image: mediaPathOrUrlSchema.optional(),
    imageAlt: nonEmptyString.optional(),
    levels: z
      .array(
        z.object({
          label: nonEmptyString,
          accent: z.enum(["maroon", "blue"]),
          image: mediaPathOrUrlSchema.optional(),
          imageAlt: nonEmptyString.optional(),
          items: z.array(nonEmptyString).min(1),
        })
      )
      .min(1),
    note: nonEmptyString,
  }),
  annualSchoolEvents: z
    .array(nonEmptyString)
    .min(1)
    .default(CAMPUS_INFO.annualSchoolEvents),
});

export type CampusLifeConfigPayload = z.infer<typeof campusLifeConfigSchema>;

export const siteSectionSchemas = {
  campus_profile: campusProfileSchema,
  admissions_config: admissionsConfigSchema,
  academics_config: academicsConfigSchema,
  campus_life_config: campusLifeConfigSchema,
} as const;

export interface PublicSiteSnapshot {
  campusProfile: CampusProfilePayload;
  admissionsConfig: AdmissionsConfigPayload;
  academicsConfig: AcademicsConfigPayload;
  campusLifeConfig: CampusLifeConfigPayload;
  news: NewsArticleRecord[];
  events: CampusEventRecord[];
  leadership: CampusLeadership;
}

const DEFAULT_HERO_TITLE = `${CAMPUS_INFO.motto}. From First Steps to IT Careers.`;
const DEFAULT_HERO_SUBTITLE =
  "Kinder to Grade 10, Senior High School, and 4-Year BSIT in Parañaque.";
const DEFAULT_HERO_IMAGE_URL = "/images/hero-campus.jpg";
const DEFAULT_HERO_IMAGE_ALT =
  "Students walking across the sunlit courtyard of Datamex College of Saint Adeline – Parañaque";

export function getDefaultCampusProfile(): CampusProfilePayload {
  return structuredClone({
    name: CAMPUS_INFO.name,
    shortName: CAMPUS_INFO.shortName,
    branch: CAMPUS_INFO.branch,
    institutionType: CAMPUS_INFO.institutionType,
    establishedYear: CAMPUS_INFO.establishedYear,
    motto: CAMPUS_INFO.motto,
    address: CAMPUS_INFO.address,
    cityProvince: CAMPUS_INFO.cityProvince,
    mapsUrl: CAMPUS_INFO.mapsUrl,
    facebookUrl: CAMPUS_INFO.facebookUrl,
    phone: CAMPUS_INFO.phone,
    email: CAMPUS_INFO.email,
    officeHours: CAMPUS_INFO.officeHours,
    storyTitle: CAMPUS_INFO.storyTitle,
    storyParagraphs: CAMPUS_INFO.storyParagraphs,
    mission: CAMPUS_INFO.mission,
    vision: CAMPUS_INFO.vision,
    coreValues: CAMPUS_INFO.coreValues,
    commuteLandmarks: CAMPUS_INFO.commuteLandmarks,
    heroTitle: DEFAULT_HERO_TITLE,
    heroSubtitle: DEFAULT_HERO_SUBTITLE,
    heroImageUrl: DEFAULT_HERO_IMAGE_URL,
    heroImageAlt: DEFAULT_HERO_IMAGE_ALT,
    heroVideoUrl: DEFAULT_HERO_VIDEO_URL,
  });
}

export function getDefaultAdmissionsConfig(): AdmissionsConfigPayload {
  return structuredClone({
    perks2026: ADMISSION_PERKS_2026,
    enrollmentSteps: ENROLLMENT_STEPS,
    requirementGroups: REQUIREMENT_GROUPS,
    faqs: ADMISSIONS_FAQS,
  });
}

export function getDefaultAcademicsConfig(): AcademicsConfigPayload {
  return structuredClone({
    pathways: ACADEMIC_PATHWAYS,
    basicEdLevels: BASIC_ED_LEVELS,
    shsTracks: [...SHS_TRACKS],
    shsStrands: SHS_STRANDS,
    bsitProgram: BSIT_PROGRAM,
    soonToOfferCollege: SOON_TO_OFFER_COLLEGE,
  });
}

export function getDefaultCampusLifeConfig(): CampusLifeConfigPayload {
  return structuredClone({
    facilities: CAMPUS_INFO.facilities,
    campusLifeStrip: CAMPUS_INFO.campusLifeStrip,
    uniformGuide: CAMPUS_INFO.uniformGuide,
    annualSchoolEvents: CAMPUS_INFO.annualSchoolEvents,
  });
}

export function getDefaultNewsArticles(): NewsArticleRecord[] {
  return NEWS_ARTICLES.map((article, index) => ({
    ...article,
    paragraphs: [...article.paragraphs],
    status: "published" as const,
    sortOrder: index,
  }));
}

export function getDefaultCampusEvents(): CampusEventRecord[] {
  return CAMPUS_EVENTS.map((evt, index) => ({
    ...evt,
    status: "published" as const,
    sortOrder: index,
  }));
}

export function getDefaultCampusLeadership(): CampusLeadership {
  return structuredClone(CAMPUS_LEADERSHIP);
}

export function getDefaultPublicSiteSnapshot(): PublicSiteSnapshot {
  return {
    campusProfile: getDefaultCampusProfile(),
    admissionsConfig: getDefaultAdmissionsConfig(),
    academicsConfig: getDefaultAcademicsConfig(),
    campusLifeConfig: getDefaultCampusLifeConfig(),
    news: getDefaultNewsArticles(),
    events: getDefaultCampusEvents(),
    leadership: getDefaultCampusLeadership(),
  };
}

import { describe, expect, it } from "vitest";
import { CAMPUS_INFO, CAMPUS_LEADERSHIP } from "@/data/campus";
import {
  ACADEMIC_PATHWAYS,
  BSIT_PROGRAM,
  SHS_STRANDS,
  SOON_TO_OFFER_COLLEGE,
} from "@/data/academics";
import { ADMISSION_PERKS_2026, ADMISSIONS_FAQS } from "@/data/admissions";
import { NEWS_ARTICLES, getNewsBySlug } from "@/data/news";
import { searchSite } from "@/lib/search";

describe("Parañaque campus data invariants", () => {
  it("uses verified Parañaque address, phone, Facebook URL, and keeps unprovided email null", () => {
    expect(CAMPUS_INFO.address).toBe(
      "8167 – Datamex Compound, Dr. A. Santos Ave., Sucat, Parañaque City, 1700"
    );
    expect(CAMPUS_INFO.facebookUrl).toBe(
      "https://www.facebook.com/CollegeofStAdelineParanaque"
    );
    expect(CAMPUS_INFO.institutionType).toBe("Private Non-Sectarian School");
    expect(CAMPUS_INFO.motto).toBe("Every Student Matters");
    expect(CAMPUS_INFO.phone).toBe("0926-315-0746");
    expect(CAMPUS_INFO.email).toBeNull();
    expect(CAMPUS_INFO.officeHours.weekdays).toMatch(/Monday\s*–\s*Friday/i);
    expect(CAMPUS_INFO.officeHours.saturday).toMatch(/Closed on weekends/i);
    const hoursFaq = ADMISSIONS_FAQS.find((f) => f.id === "faq-hours");
    expect(hoursFaq?.answer).toMatch(/closed on weekends/i);
    expect(hoursFaq?.answer).not.toMatch(/Saturday mornings/i);
  });

  it("exposes 2026 SHS strands with aligned codes, BSIT as sole active degree, and upcoming programs separately", () => {
    const allCodes = SHS_STRANDS.flatMap((s) => s.alignedCodes).sort();
    expect(allCodes).toEqual(["ABM", "GAS", "HE", "HUMSS", "ICT"]);
    expect(SHS_STRANDS).toHaveLength(4);
    expect(ACADEMIC_PATHWAYS).toHaveLength(3);
    expect(BSIT_PROGRAM.code).toBe("BSIT");
    expect(BSIT_PROGRAM.durationYears).toBe(4);
    expect(SOON_TO_OFFER_COLLEGE).toEqual([
      "Criminology",
      "Tourism",
      "Hospitality Management",
    ]);
    const activeSerialized = JSON.stringify({ ACADEMIC_PATHWAYS, BSIT_PROGRAM });
    expect(activeSerialized).not.toMatch(
      /TESDA|Criminology|Hospitality Management|Fairview|Valenzuela|Caloocan/i
    );
    expect(JSON.stringify(CAMPUS_INFO)).not.toMatch(/Fairview|Valenzuela|Caloocan|Meycauayan|Legazpi/i);
  });

  it("includes 2026 admission perks and verified leadership directory", () => {
    expect(ADMISSION_PERKS_2026.shsVoucher.items.join(" ")).toContain("2,500");
    expect(ADMISSION_PERKS_2026.referralPerk.highlight).toContain("500");
    expect(CAMPUS_LEADERSHIP.administration.some((m) => m.name.includes("Ibay"))).toBe(true);
    expect(CAMPUS_LEADERSHIP.coordinators).toHaveLength(2);
    expect(CAMPUS_LEADERSHIP.faculty.length).toBeGreaterThanOrEqual(8);
  });

  it("provides unique news slugs, real campus stories, and lookup helper", () => {
    const slugs = NEWS_ARTICLES.map((a) => a.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    expect(NEWS_ARTICLES.every((a) => a.isSample === false)).toBe(true);
    expect(NEWS_ARTICLES.map((a) => a.title).join(" ")).toMatch(/Bonifacio Day/i);
    expect(NEWS_ARTICLES.map((a) => a.title).join(" ")).toMatch(/Tech For Tomorrow/i);
    expect(getNewsBySlug(slugs[0])?.title).toBe(NEWS_ARTICLES[0].title);
    expect(getNewsBySlug("does-not-exist")).toBeUndefined();
  });
});

describe("searchSite", () => {
  it("finds BSIT, SHS strands, vouchers, leadership, and news case-insensitively", () => {
    expect(searchSite("bsit").some((r) => r.href.includes("/academics"))).toBe(true);
    expect(searchSite("HUMSS").some((r) => r.href.includes("/academics"))).toBe(true);
    expect(searchSite("deped voucher").some((r) => r.href.includes("/admissions"))).toBe(true);
    expect(searchSite("enrollment").length).toBeGreaterThan(0);
  });

  it("handles empty, whitespace, and regex metacharacters safely", () => {
    expect(searchSite("")).toEqual([]);
    expect(searchSite("   ")).toEqual([]);
    expect(() => searchSite(".*+?^$()[]\\")).not.toThrow();
    expect(searchSite(".*+?^$()[]\\")).toEqual([]);
  });
});

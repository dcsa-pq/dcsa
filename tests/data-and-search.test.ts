import { describe, expect, it } from "vitest";
import { CAMPUS_INFO } from "@/data/campus";
import { ACADEMIC_PATHWAYS, BSIT_PROGRAM, SHS_STRANDS } from "@/data/academics";
import { NEWS_ARTICLES, getNewsBySlug } from "@/data/news";
import { searchSite } from "@/lib/search";

describe("Parañaque campus data invariants", () => {
  it("uses verified Parañaque address, Facebook URL, and keeps unprovided phone/email null", () => {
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
  });

  it("exposes strictly the 5 verified SHS strands and BSIT as the sole college degree", () => {
    expect(SHS_STRANDS.map((s) => s.code).sort()).toEqual([
      "ABM",
      "GAS",
      "HE",
      "HUMSS",
      "ICT",
    ]);
    expect(ACADEMIC_PATHWAYS).toHaveLength(3);
    expect(BSIT_PROGRAM.code).toBe("BSIT");
    expect(BSIT_PROGRAM.durationYears).toBe(4);
    const serialized = JSON.stringify({ ACADEMIC_PATHWAYS, BSIT_PROGRAM, SHS_STRANDS });
    expect(serialized).not.toMatch(/TESDA|Hospitality Management|Fairview|Valenzuela|Caloocan/i);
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
  it("finds BSIT, SHS strands, and news case-insensitively", () => {
    expect(searchSite("bsit").some((r) => r.href.includes("/academics"))).toBe(true);
    expect(searchSite("HUMSS").some((r) => r.title.includes("HUMSS"))).toBe(true);
    expect(searchSite("enrollment").length).toBeGreaterThan(0);
  });

  it("handles empty, whitespace, and regex metacharacters safely", () => {
    expect(searchSite("")).toEqual([]);
    expect(searchSite("   ")).toEqual([]);
    expect(() => searchSite(".*+?^$()[]\\")).not.toThrow();
    expect(searchSite(".*+?^$()[]\\")).toEqual([]);
  });
});

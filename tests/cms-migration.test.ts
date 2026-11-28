import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const EXPECTED_TABLES = [
  "admin_users",
  "news_articles",
  "campus_events",
  "staff_members",
  "site_sections",
];

const EXPECTED_COLUMNS = [
  "slug_key",
  "time_label",
  "image_url",
  "image_alt",
  "image_contain",
  "published_label",
  "source_url",
  "is_sample",
  "sort_order",
  "group_type",
  "is_active",
  "display_name",
  "section_key",
];

describe("001_cms_schema.sql security invariants", () => {
  it("enables RLS on all CMS tables, uses SECURITY INVOKER allowlist checks, and configures campus-media storage", () => {
    const sqlPath = path.join(process.cwd(), "supabase/migrations/001_cms_schema.sql");
    const sql = fs.readFileSync(sqlPath, "utf8");

    for (const table of EXPECTED_TABLES) {
      expect(sql).toMatch(new RegExp(`ALTER TABLE public\\.${table} ENABLE ROW LEVEL SECURITY`, "i"));
    }

    expect(sql).not.toMatch(/user_metadata/i);
    expect(sql).not.toMatch(/auth\.role\(\)/i);
    expect(sql).not.toMatch(/SECURITY DEFINER/i);
    expect(sql).toMatch(/WITH CHECK/i);
    expect(sql).toMatch(/campus-media/i);
    expect(sql).toMatch(/5242880/);
  });

  it("defines exact snake_case columns, Data API grants, UPDATE USING+WITH CHECK, and Storage upsert policies", () => {
    const sqlPath = path.join(process.cwd(), "supabase/migrations/001_cms_schema.sql");
    const sql = fs.readFileSync(sqlPath, "utf8");

    for (const column of EXPECTED_COLUMNS) {
      expect(sql, `Missing column: ${column}`).toMatch(new RegExp(`\\b${column}\\b`));
    }

    expect(sql).toMatch(/GRANT USAGE ON SCHEMA public TO anon,\s*authenticated/i);
    expect(sql).toMatch(/EXISTS\s*\(\s*SELECT 1 FROM public\.admin_users WHERE user_id = \(SELECT auth\.uid\(\)\)\s*\)/i);
    expect(sql).toMatch(/ON public\.news_articles[\s\S]*FOR UPDATE[\s\S]*USING[\s\S]*WITH CHECK/i);
    expect(sql).toMatch(/ON public\.campus_events[\s\S]*FOR UPDATE[\s\S]*USING[\s\S]*WITH CHECK/i);
    expect(sql).toMatch(/ON public\.staff_members[\s\S]*FOR UPDATE[\s\S]*USING[\s\S]*WITH CHECK/i);
    expect(sql).toMatch(/ON public\.site_sections[\s\S]*FOR UPDATE[\s\S]*USING[\s\S]*WITH CHECK/i);

    for (const mime of ["image/jpeg", "image/png", "image/webp"]) {
      expect(sql).toContain(mime);
    }

    for (const op of ["SELECT", "INSERT", "UPDATE", "DELETE"]) {
      expect(sql).toMatch(new RegExp(`ON storage\\.objects[\\s\\S]*FOR ${op}`, "i"));
    }
  });

  it("documents required Supabase env vars in .env.example and pins Supabase + Zod dependencies", () => {
    const envExamplePath = path.join(process.cwd(), ".env.example");
    const envExample = fs.readFileSync(envExamplePath, "utf8");
    expect(envExample).toContain("NEXT_PUBLIC_SUPABASE_URL=");
    expect(envExample).toContain("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=");
    expect(envExample).toContain("SUPABASE_SERVICE_ROLE_KEY=");
    expect(envExample).not.toMatch(/sb_secret_[a-zA-Z0-9_-]{8,}/);

    const pkg = JSON.parse(fs.readFileSync(path.join(process.cwd(), "package.json"), "utf8"));
    for (const dep of ["@supabase/supabase-js", "@supabase/ssr", "zod"]) {
      const version = pkg.dependencies?.[dep];
      expect(version, `Missing pinned dependency ${dep}`).toBeTruthy();
      expect(version).toMatch(/^\d+\.\d+\.\d+/);
    }
  });
});

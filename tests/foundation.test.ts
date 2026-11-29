import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const REQUIRED_IMAGES = [
  "dcsa-crest.png",
  "hero-campus.jpg",
  "bsit-lab.jpg",
  "news-enrollment.jpg",
  "news-capstone.jpg",
  "news-shs.jpg",
  "news-basiced.jpg",
  "news-bonifacio.jpg",
  "news-tech-tomorrow.jpg",
  "news-safety-drill.jpg",
  "news-drrmo.jpg",
  "uniform-guide.jpg",
  "uniform-shs.png",
  "uniform-college.png",
  "life-1.jpg",
  "life-2.jpg",
  "life-3.jpg",
  "life-4.jpg",
  "life-5.jpg",
];

describe("foundation tokens and assets", () => {
  it("bundles the official DCSA crest and all local campus editorial images", () => {
    for (const file of REQUIRED_IMAGES) {
      const assetPath = path.join(process.cwd(), "public/images", file);
      expect(fs.existsSync(assetPath), `Missing image: ${file}`).toBe(true);
      expect(fs.statSync(assetPath).size, `Empty image: ${file}`).toBeGreaterThan(10_000);
    }
  });

  it("defines required UChicago-aligned maroon, DCSA crest blue, and reduced-motion rules", () => {
    const css = fs.readFileSync(path.join(process.cwd(), "src/app/globals.css"), "utf8");
    expect(css).toContain("--color-brand-maroon: #800000");
    expect(css).toContain("--color-brand-blue: #2C2062");
    expect(css).toContain("--color-brand-slate: #002A3A");
    expect(css).toContain("--color-surface-charcoal: #404040");
    expect(css).toContain("--color-surface-stone: #F3F3F3");
    expect(css).toContain("--color-text-primary: #2B2B2B");
    expect(css).toContain("@theme inline");
    expect(css).toContain("@utility dcsa-shield-clip");
    expect(css).toContain("prefers-reduced-motion");
  });

  it("pins eslint-config-next compatible TypeScript 5 and ESLint 9 versions", () => {
    const pkg = JSON.parse(fs.readFileSync(path.join(process.cwd(), "package.json"), "utf8"));
    expect(pkg.devDependencies.typescript).toMatch(/^\^5\./);
    expect(pkg.devDependencies.eslint).toMatch(/^\^9\./);
  });
});

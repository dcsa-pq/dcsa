import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import HomePage from "@/app/(public)/page";
import { getDefaultCampusProfile } from "@/lib/cms/schemas";

describe("Flagship Homepage", () => {
  it("renders hero motto, 3-button maroon action strip, 3 academic pathways, and 4-year BSIT spotlight", async () => {
    render(await HomePage());
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      /Every Student Matters/i
    );
    expect(screen.getByRole("link", { name: /Explore Programs/i })).toHaveAttribute(
      "href",
      "/academics"
    );
    expect(screen.getByRole("link", { name: /Admission Requirements/i })).toHaveAttribute(
      "href",
      "/admissions"
    );
    expect(screen.getByRole("link", { name: /Visit Parañaque Campus/i })).toHaveAttribute(
      "href",
      "/about#visit"
    );
    expect(
      screen.getByRole("heading", { name: "Basic Education (Kinder – Grade 10)" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Senior High School (Grades 11 – 12)" })
    ).toBeInTheDocument();
    expect(
      screen.getAllByText(/BS Information Technology|4-Year BSIT/i).length
    ).toBeGreaterThan(0);
  });

  it("renders Latest Campus News linking to detail routes, Distinctly Datamex split, and Upcoming Events", async () => {
    render(await HomePage());
    expect(
      screen.getByRole("heading", { name: /Latest Campus News/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /Distinctly Datamex Parañaque/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /Upcoming Events/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/Free Tuition Fee for 1 Year/i)).toBeInTheDocument();
    expect(screen.getAllByText(/PHP 500/i).length).toBeGreaterThan(0);
    const articleLinks = screen
      .getAllByRole("link")
      .filter((a) => a.getAttribute("href")?.startsWith("/news-events/"));
    expect(articleLinks.length).toBeGreaterThanOrEqual(4);
  });

  it("pins the hero image backdrop fixed within a tall centered hero frame and wires scroll trigger markers", async () => {
    const { container } = render(await HomePage());
    const heroSection = container.querySelector("[data-scroll-hero]");
    const heroBackdrop = container.querySelector("[data-hero-backdrop]");
    const heroCopy = container.querySelector("[data-scroll-hero-copy]");
    const h1 = screen.getByRole("heading", { level: 1 });

    expect(heroSection).toBeInTheDocument();
    expect(heroSection?.className).toContain("[clip-path:inset(0)]");
    expect(heroSection?.className).toContain("items-center");
    expect(heroSection?.className).toContain("lg:min-h-[660px]");
    expect(heroBackdrop).toBeInTheDocument();
    expect(heroBackdrop?.className).toContain("fixed");
    expect(heroCopy).toBeInTheDocument();
    expect(heroCopy?.className).toContain("text-center");
    expect(h1.className).toContain("lg:text-[62px]");
    expect(heroCopy).not.toHaveTextContent(/Private Non-Sectarian School/i);
    expect(heroCopy).not.toHaveTextContent(/Datamex College of Saint Adeline/i);
    expect(heroCopy).not.toHaveTextContent(/Dr\. A\. Santos/i);
    expect(getDefaultCampusProfile().heroSubtitle.length).toBeLessThanOrEqual(85);
    expect(container.querySelectorAll("[data-scroll-card]").length).toBeGreaterThanOrEqual(10);
    expect(container.querySelector("[data-scroll-parallax]")).toBeInTheDocument();
  });
});

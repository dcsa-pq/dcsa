import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import HomePage from "@/app/(public)/page";
import { CAMPUS_EVENTS, formatCampusEventsForDisplay } from "@/data/events";
import { getDefaultCampusProfile } from "@/lib/cms/schemas";

describe("Flagship Homepage", () => {
  it("renders hero motto, 3-button maroon action strip, 3 academic pathways, and 4-year BSIT spotlight", async () => {
    const { container } = render(await HomePage());
    expect(container.querySelector("[data-scroll-bsit]")?.className).toContain(
      "dcsa-blue-hatch"
    );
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
    const { container } = render(await HomePage());
    expect(
      screen.getByRole("heading", { name: /Latest Campus News/i })
    ).toBeInTheDocument();
    const watermark = container.querySelector("[data-crest-watermark]");
    expect(watermark).toBeInTheDocument();
    expect(watermark).toHaveAttribute("aria-hidden", "true");
    expect(watermark?.querySelector("img")).toHaveAttribute(
      "src",
      "/images/dcsa-crest-watermark.png"
    );
    expect(
      container.querySelector("[data-admissions-guide]")?.className
    ).toContain("dcsa-paper-grain");
    expect(
      screen.getByRole("heading", { name: /Distinctly Datamex Parañaque/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /Upcoming Events/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/Free Tuition Fee for 1 Year/i)).toBeInTheDocument();
    expect(screen.getAllByText(/PHP 500/i).length).toBeGreaterThan(0);
    expect(screen.queryByText(/Terms & Conditions Apply:/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/checklist below/i)).not.toBeInTheDocument();
    expect(
      container.querySelector('[data-admissions-guide] a[href="/academics#basic-ed"]')
    ).toBeInTheDocument();
    expect(
      container.querySelector('[data-admissions-guide] a[href="/academics#college-bsit"]')
    ).toBeInTheDocument();
    expect(
      container.querySelectorAll('[data-admissions-guide] a[href="/admissions#perks"]').length
    ).toBeGreaterThanOrEqual(3);
    const articleLinks = screen
      .getAllByRole("link")
      .filter((a) => a.getAttribute("href")?.startsWith("/news-events/"));
    expect(articleLinks.length).toBeGreaterThanOrEqual(4);
    const eventCards = screen
      .getAllByRole("link")
      .filter((a) => a.getAttribute("href") === "/news-events#events");
    expect(eventCards.length).toBeGreaterThanOrEqual(5);
  });

  it("pins the hero image backdrop fixed within an above-the-fold hero frame and wires scroll trigger markers", async () => {
    const { container } = render(await HomePage());
    const heroSection = container.querySelector("[data-scroll-hero]");
    const heroBackdrop = container.querySelector("[data-hero-backdrop]");
    const heroCopy = container.querySelector("[data-scroll-hero-copy]");
    const h1 = screen.getByRole("heading", { level: 1 });
    const primaryCta = screen.getByRole("link", { name: /Admission Requirements/i });

    expect(heroSection).toBeInTheDocument();
    expect(heroSection?.className).toContain("[clip-path:inset(0)]");
    expect(heroSection?.className).toContain("items-center");
    expect(heroSection?.className).toContain("lg:min-h-[500px]");
    expect(heroBackdrop).toBeInTheDocument();
    expect(heroBackdrop?.className).toContain("fixed");
    expect(heroCopy).toBeInTheDocument();
    expect(heroCopy?.className).toContain("text-center");
    expect(heroCopy?.firstElementChild?.tagName).toBe("H1");
    expect(h1.className).toContain("xl:text-[62px]");
    expect(primaryCta.className).toContain("border-white/85");
    expect(primaryCta.className).toContain("active:scale-[0.98]");
    expect(heroCopy).toHaveTextContent(/Parañaque Campus/i);
    expect(heroCopy).not.toHaveTextContent(/Datamex College of Saint Adeline/i);
    expect(heroCopy).not.toHaveTextContent(/Private Non-Sectarian School/i);
    expect(heroCopy).not.toHaveTextContent(/Dr\. A\. Santos/i);
    expect(getDefaultCampusProfile().heroSubtitle.length).toBeLessThanOrEqual(85);
    expect(container.querySelector("[data-pathways-grid]")?.className).toContain(
      "divide-border-hairline"
    );
    expect(container.querySelector("[data-enrollment-steps]")?.className).toContain(
      "divide-border-hairline"
    );
    expect(container.querySelectorAll("[data-tabular]").length).toBeGreaterThanOrEqual(10);
    expect(container.querySelector("[data-scroll-parallax]")).toBeInTheDocument();
  });

  it("sorts upcoming events chronologically and normalizes accidental all-caps text or missing PM suffix", () => {
    const formatted = formatCampusEventsForDisplay([
      CAMPUS_EVENTS[0],
      {
        id: "evt-dec-foundation",
        month: "DEC",
        day: "01-04",
        title: "DCSA FOUNDATION WEEK",
        time: "9:00 AM – 5:00",
        location: "SCHOOL GROUNDS",
        category: "All Levels",
        isSample: true,
      },
      CAMPUS_EVENTS[2],
      CAMPUS_EVENTS[3],
    ]);

    expect(formatted.map((evt) => evt.month)).toEqual(["Jun", "Aug", "Sep", "Dec"]);
    expect(formatted[3]).toMatchObject({
      title: "DCSA Foundation Week",
      time: "9:00 AM – 5:00 PM",
      location: "School Grounds",
    });
  });
});

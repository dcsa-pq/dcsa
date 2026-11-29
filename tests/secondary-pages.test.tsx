import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import CampusLifePage from "@/app/(public)/campus-life/page";
import NewsEventsPage from "@/app/(public)/news-events/page";
import NewsArticlePage, { generateStaticParams } from "@/app/(public)/news-events/[slug]/page";
import AboutPage from "@/app/(public)/about/page";
import { StructuredStatement } from "@/components/StructuredStatement";
import { NEWS_ARTICLES } from "@/data/news";

const notFoundMock = vi.fn(() => {
  throw new Error("NEXT_NOT_FOUND");
});

vi.mock("next/navigation", () => ({
  notFound: () => notFoundMock(),
}));

describe("Campus Life, News & Events, Article Detail, and About pages", () => {
  it("renders Campus Life facilities, aircon/wifi amenities, uniform guide, and community gallery", async () => {
    const { container } = render(await CampusLifePage());
    const laurel = container.querySelector("[data-pageheader-laurel]");
    expect(laurel).toBeInTheDocument();
    expect(laurel).toHaveAttribute("aria-hidden", "true");
    expect(laurel?.querySelector("img")).toHaveAttribute(
      "src",
      "/images/dcsa-laurel-watermark.png"
    );
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/Campus Life/i);
    expect(screen.queryByText(/Student Community • Sucat, Parañaque/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Learning Environment/i)).not.toBeInTheDocument();
    expect(screen.getByText(/Computer Laboratories/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Air-Conditioned/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Free Campus WiFi/i).length).toBeGreaterThan(0);
    expect(
      screen.getByRole("heading", { name: /Official Uniform Guide/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/National Nutrition Month/i)).toBeInTheDocument();
    expect(screen.getByText(/Buwan ng Wikang Pambansa/i)).toBeInTheDocument();
    expect(screen.getByText(/IT Week/i)).toBeInTheDocument();
  });

  it("filters news by category on /news-events and renders upcoming events", async () => {
    render(await NewsEventsPage());
    expect(screen.queryByText(/Updates & Calendar/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Parañaque Campus Schedule/i)).not.toBeInTheDocument();
    const bsitBtn = screen.getByRole("button", { name: /^BSIT$/i });
    fireEvent.click(bsitBtn);
    expect(bsitBtn).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("heading", { name: /Upcoming Events/i })).toBeInTheDocument();
  });

  it("generates static params and triggers notFound() for unknown article slugs", async () => {
    const params = await generateStaticParams();
    expect(params).toHaveLength(NEWS_ARTICLES.length);

    const ValidArticle = await NewsArticlePage({
      params: Promise.resolve({ slug: NEWS_ARTICLES[0].slug }),
    });
    render(ValidArticle);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      NEWS_ARTICLES[0].title
    );

    await expect(
      NewsArticlePage({ params: Promise.resolve({ slug: "unknown-slug-xyz" }) })
    ).rejects.toThrow("NEXT_NOT_FOUND");
    expect(notFoundMock).toHaveBeenCalled();
  });

  it("renders About & Visit page with leadership directory, verified Sucat address, phone, Google Maps, Facebook, and no null text", async () => {
    render(await AboutPage());
    expect(screen.getByText(/John Russell Benedict M\. Ibay, MBA/i)).toBeInTheDocument();
    expect(screen.getByText(/Eva Paula F\. Bhady/i)).toBeInTheDocument();
    expect(screen.getByText(/8167 – Datamex Compound/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /0926-315-0746/i })).toHaveAttribute(
      "href",
      "tel:09263150746"
    );
    expect(screen.getByRole("link", { name: /Official Facebook/i })).toHaveAttribute(
      "href",
      "https://www.facebook.com/CollegeofStAdelineParanaque"
    );
    expect(screen.getByRole("link", { name: /Open in Google Maps/i })).toBeInTheDocument();
    expect(screen.queryByText(/\bnull\b/i)).not.toBeInTheDocument();
  });

  it("renders multi-line and bulleted Mission/Vision text as structured paragraphs and HTML list items", () => {
    const pastedMission = `To continue its commitment in providing effective tools of learning so
as to produce quality graduates that can go global in their chosen field
of career.
The school aims to:
• Unfold the individual’s competency to increase talents.
• Produce young professionals equipped with academic
endowments that earn respect.
- Encourage originality and innovation.`;

    render(<StructuredStatement text={pastedMission} accent="maroon" />);

    expect(
      screen.getByText(/To continue its commitment in providing effective tools/i)
    ).toBeInTheDocument();
    expect(screen.getByText("The school aims to:")).toBeInTheDocument();
    const items = screen.getAllByRole("listitem");
    expect(items).toHaveLength(3);
    expect(items[0]).toHaveTextContent(/^Unfold the individual’s competency/i);
    expect(items[1]).toHaveTextContent(/academic endowments that earn respect\.$/i);
    expect(items[2]).toHaveTextContent(/^Encourage originality/i);
  });
});

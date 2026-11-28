import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

vi.mock("next/navigation", () => ({
  usePathname: () => "/academics",
}));

describe("SiteHeader and SearchDrawer", () => {
  it("renders centered DCSA crest and all 6 symmetric navigation routes", () => {
    render(<SiteHeader />);
    expect(screen.getByAltText(/Datamex College of Saint Adeline/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /^About$/i })).toHaveAttribute("href", "/about");
    expect(screen.getByRole("link", { name: /^Academics$/i })).toHaveAttribute(
      "aria-current",
      "page"
    );
    expect(screen.getByRole("link", { name: /^Admissions$/i })).toHaveAttribute(
      "href",
      "/admissions"
    );
    expect(screen.getByRole("link", { name: /^Campus Life$/i })).toHaveAttribute(
      "href",
      "/campus-life"
    );
    expect(screen.getByRole("link", { name: /^News & Events$/i })).toHaveAttribute(
      "href",
      "/news-events"
    );
  });

  it("opens SearchDrawer, filters results, shows no-results state, and closes on Escape", () => {
    render(<SiteHeader />);
    fireEvent.click(screen.getByRole("button", { name: /Search/i }));
    const input = screen.getByRole("searchbox");
    fireEvent.change(input, { target: { value: "BSIT" } });
    expect(screen.getByText(/Bachelor of Science in Information Technology/i)).toBeInTheDocument();
    fireEvent.change(input, { target: { value: "zzzz-no-match" } });
    expect(screen.getByText(/No matching pages or programs found/i)).toBeInTheDocument();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("searchbox")).not.toBeInTheDocument();
  });

  it("opens mobile menu drawer and closes on Escape", () => {
    render(<SiteHeader />);
    const toggle = screen.getByRole("button", { name: /Toggle navigation menu/i });
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    fireEvent.keyDown(document, { key: "Escape" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
  });
});

describe("SiteFooter", () => {
  it("renders verified address and Facebook link while omitting null phone/email", () => {
    render(<SiteFooter />);
    expect(screen.getByText(/8167 – Datamex Compound/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Facebook/i })).toHaveAttribute(
      "href",
      "https://www.facebook.com/CollegeofStAdelineParanaque"
    );
    expect(screen.queryByText(/\bnull\b/i)).not.toBeInTheDocument();
    expect(document.querySelector('a[href^="tel:"]')).toBeNull();
    expect(document.querySelector('a[href^="mailto:"]')).toBeNull();
  });
});

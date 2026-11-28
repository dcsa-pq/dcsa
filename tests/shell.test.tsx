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

  it("opens SearchDrawer above crest, keeps focus on Clear, traps Tab, and restores focus on Escape", () => {
    render(<SiteHeader />);
    const searchBtn = screen.getByRole("button", { name: /Search/i });
    fireEvent.click(searchBtn);

    const dialog = screen.getByRole("dialog", { name: /Search Datamex Parañaque/i });
    expect(dialog.className).toContain("z-50");

    const input = screen.getByRole("searchbox");
    expect(document.activeElement).toBe(input);

    fireEvent.change(input, { target: { value: "BSIT" } });
    expect(screen.getByText(/Bachelor of Science in Information Technology/i)).toBeInTheDocument();

    const clearBtn = screen.getByRole("button", { name: /^Clear$/i });
    fireEvent.click(clearBtn);
    expect(document.activeElement).toBe(input);

    fireEvent.change(input, { target: { value: "zzzz-no-match" } });
    expect(screen.getByText(/No matching pages or programs found/i)).toBeInTheDocument();

    // Shift+Tab from first focusable element wraps to last inside dialog
    input.focus();
    fireEvent.keyDown(dialog, { key: "Tab", shiftKey: true });
    expect(dialog.contains(document.activeElement)).toBe(true);
    expect(document.activeElement).not.toBe(input);

    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("searchbox")).not.toBeInTheDocument();
    expect(document.activeElement).toBe(searchBtn);
  });

  it("opens mobile menu drawer and restores focus to toggle button on Escape", () => {
    render(<SiteHeader />);
    const toggle = screen.getByRole("button", { name: /Toggle navigation menu/i });
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    fireEvent.keyDown(document, { key: "Escape" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(document.activeElement).toBe(toggle);
  });
});

describe("SiteFooter", () => {
  it("renders verified address, phone, and Facebook link while omitting null email", () => {
    render(<SiteFooter />);
    expect(screen.getByText(/8167 – Datamex Compound/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /0926-315-0746/i })).toHaveAttribute(
      "href",
      "tel:09263150746"
    );
    expect(screen.getByRole("link", { name: /Facebook/i })).toHaveAttribute(
      "href",
      "https://www.facebook.com/CollegeofStAdelineParanaque"
    );
    expect(screen.queryByText(/\bnull\b/i)).not.toBeInTheDocument();
    expect(document.querySelector('a[href^="mailto:"]')).toBeNull();
  });
});

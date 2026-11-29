import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { DragGuard } from "@/components/DragGuard";
import PublicTemplate from "@/app/(public)/template";
import PublicLoading from "@/app/(public)/loading";
import NewsArticleLoading from "@/app/(public)/news-events/[slug]/loading";

vi.mock("next/navigation", () => ({
  usePathname: () => "/academics",
}));

describe("SiteHeader and SearchDrawer", () => {
  it("renders centered top-0 DCSA curved shield wordmark spanning both header tiers and UChicago header typography", () => {
    const { container } = render(<SiteHeader />);
    const header = container.querySelector("header");
    expect(header?.className).toContain("font-header");
    expect(screen.getByAltText(/Datamex College of Saint Adeline/i)).toBeInTheDocument();
    const shield = container.querySelector("[data-header-shield]");
    expect(shield).toBeInTheDocument();
    expect(shield?.className).toContain("lg:top-0");
    expect(shield?.className).toContain("lg:absolute");
    expect(shield?.className).toContain("xl:w-[300px]");
    expect(shield).toHaveTextContent(/DATAMEX COLLEGE OF/i);
    expect(shield).toHaveTextContent(/SAINT ADELINE/i);
    expect(shield?.querySelector("[data-header-wordmark]")).toBeInTheDocument();

    const aboutLink = screen.getByRole("link", { name: /^About$/i });
    expect(aboutLink).toHaveAttribute("href", "/about");
    expect(aboutLink.className).toContain("dcsa-nav-link");
    expect(aboutLink.className).toContain("uppercase");
    expect(aboutLink.className).toContain("tracking-[0.5px]");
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
    expect(screen.queryByRole("link", { name: /^Visit Us$/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /^Visit Campus$/i })).not.toBeInTheDocument();
    const enrollBtn = screen.getByRole("link", { name: /^Enroll Now$/i });
    expect(enrollBtn).toHaveAttribute("href", "/admissions");
    expect(enrollBtn.className).toContain("bg-brand-maroon");
    expect(enrollBtn.className).toContain("text-[13px]");
    expect(enrollBtn.className).not.toContain("text-[11px]");
    expect(aboutLink.closest("ul")?.className).toContain("lg:justify-end");
    expect(enrollBtn.parentElement?.className).toContain("lg:justify-start");
  });

  it("stays pinned to the top and scales down the centered shield banner past the scroll threshold", () => {
    const scrollDescriptor = Object.getOwnPropertyDescriptor(window, "scrollY");
    let mockScrollY = 0;
    Object.defineProperty(window, "scrollY", {
      configurable: true,
      get: () => mockScrollY,
    });

    try {
      const { container } = render(<SiteHeader />);
      const header = container.querySelector("header");
      const shield = container.querySelector("[data-header-shield]");

      expect(header).toHaveAttribute("data-scrolled", "false");
      expect(header?.className).toContain("sticky");
      expect(header?.className).toContain("top-0");
      expect(shield?.className).toContain("lg:origin-top");
      expect(shield?.className).toContain("lg:scale-100");

      mockScrollY = 80;
      fireEvent.scroll(window);
      expect(header).toHaveAttribute("data-scrolled", "false");

      mockScrollY = 120;
      fireEvent.scroll(window);
      expect(header).toHaveAttribute("data-scrolled", "true");
      expect(shield?.className).toContain("lg:scale-[0.90]");
      expect(shield?.className).toContain("xl:scale-[0.86]");

      mockScrollY = 0;
      fireEvent.scroll(window);
      expect(header).toHaveAttribute("data-scrolled", "false");
      expect(shield?.className).toContain("lg:scale-100");
    } finally {
      if (scrollDescriptor) {
        Object.defineProperty(window, "scrollY", scrollDescriptor);
      }
    }
  });

  it("opens SearchDrawer above crest, supports '/' shortcut, keeps focus on Clear, traps Tab, and restores focus on Escape", () => {
    render(<SiteHeader />);
    fireEvent.keyDown(document, { key: "/" });
    expect(screen.getByRole("dialog", { name: /Search Datamex Parañaque/i })).toBeInTheDocument();
    fireEvent.keyDown(document, { key: "Escape" });

    const searchBtn = screen.getByRole("button", { name: /Search/i });
    expect(searchBtn.className).toContain("min-h-[44px]");
    fireEvent.click(searchBtn);

    const dialog = screen.getByRole("dialog", { name: /Search Datamex Parañaque/i });
    expect(dialog.className).toContain("z-50");
    expect(dialog.className).toContain("dcsa-drawer-enter");

    const input = screen.getByRole("searchbox");
    expect(input).toHaveAttribute("type", "text");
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
    expect(toggle.className).toContain("min-h-[44px]");
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(
      screen.getByRole("dialog", { name: /Mobile campus navigation/i }).className
    ).toContain("dcsa-drawer-enter");
    fireEvent.keyDown(document, { key: "Escape" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(document.activeElement).toBe(toggle);
  });

  it("wraps public routes in PublicTemplate with route transition bar and container", () => {
    const { container } = render(
      <PublicTemplate>
        <div>Route Content</div>
      </PublicTemplate>
    );
    expect(screen.getByText("Route Content")).toBeInTheDocument();
    expect(container.querySelector("[data-page-transition]")).toBeInTheDocument();
    expect(container.querySelector("[data-route-bar]")).toBeInTheDocument();
  });
});

describe("SiteFooter", () => {
  it("renders verified address, phone, and Facebook link while omitting null email", () => {
    const { container } = render(<SiteFooter />);
    const footer = container.querySelector("footer");
    expect(footer?.className).toContain("dcsa-footer-weave");
    const footerWatermark = footer?.querySelector("[data-footer-watermark]");
    expect(footerWatermark).toHaveAttribute("aria-hidden", "true");
    expect(footerWatermark?.querySelector("img")).toHaveAttribute(
      "src",
      "/images/dcsa-crest-watermark.png"
    );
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
    expect(screen.queryByRole("link", { name: /Staff Admin/i })).toBeNull();
  });

  it("renders dynamic CMS campus overrides across SiteHeader, SearchDrawer, and SiteFooter", () => {
    render(
      <>
        <SiteHeader
          campusInfo={{
            shortName: "DCSA Sucat",
            facebookUrl: "https://www.facebook.com/CustomTestPage",
          }}
          searchData={{
            quickLinks: [
              {
                id: "custom-quick",
                title: "Custom Scholarship Entry",
                category: "Scholarships",
                summary: "Custom summary from CMS",
                href: "/admissions",
                keywords: "custom scholarship",
              },
            ],
            entries: [
              {
                id: "custom-entry",
                title: "Custom Dynamic Announcement",
                category: "News",
                summary: "Live from CMS",
                href: "/news-events/custom",
                keywords: "dynamic cms custom",
              },
            ],
          }}
        />
        <SiteFooter
          campusInfo={{
            name: "DCSA Test Campus",
            institutionType: "Private Non-Sectarian School",
            establishedYear: 2010,
            address: "Custom Street, Parañaque",
            officeHours: {
              note: "Open",
              weekdays: "Mon–Fri 9AM",
              saturday: "Sat 9AM",
            },
            phone: "0999-000-1111",
            email: "registrar@example.com",
            facebookUrl: "https://www.facebook.com/CustomTestPage",
            mapsUrl: "https://maps.google.com/?q=Custom",
            motto: "Updated Motto",
          }}
        />
      </>
    );

    expect(screen.getByText(/Custom Street, Parañaque/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /0999-000-1111/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /registrar@example\.com/i })).toHaveAttribute(
      "href",
      "mailto:registrar@example.com"
    );

    fireEvent.click(screen.getByRole("button", { name: /Search/i }));
    expect(screen.getByText(/Custom Scholarship Entry/i)).toBeInTheDocument();
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "dynamic" } });
    expect(screen.getByText(/Custom Dynamic Announcement/i)).toBeInTheDocument();
  });
});

describe("Public route streaming loading skeletons", () => {
  it("renders accessible skeleton placeholders for public routes and article detail pages", () => {
    const { container: publicContainer } = render(<PublicLoading />);
    const publicStatus = publicContainer.querySelector('[role="status"][aria-busy="true"]');
    expect(publicStatus).toBeInTheDocument();
    expect(publicContainer.querySelectorAll(".dcsa-skeleton, .dcsa-skeleton-dark").length).toBeGreaterThanOrEqual(6);

    const { container: articleContainer } = render(<NewsArticleLoading />);
    const articleStatus = articleContainer.querySelector('[role="status"][aria-busy="true"]');
    expect(articleStatus).toBeInTheDocument();
    expect(articleContainer.querySelectorAll(".dcsa-skeleton, .dcsa-skeleton-dark").length).toBeGreaterThanOrEqual(5);
  });
});

describe("DragGuard", () => {
  it("prevents native dragstart on links, images, SVGs, and buttons while allowing input dragging", () => {
    render(
      <>
        <DragGuard />
        <a href="#top">
          <img src="/images/dcsa-crest.png" alt="Crest" />
        </a>
        <svg data-testid="icon" />
        <button type="button">Action</button>
        <input type="text" aria-label="Editable input" />
      </>
    );

    const link = screen.getByRole("link");
    const img = screen.getByAltText("Crest");
    const icon = screen.getByTestId("icon");
    const btn = screen.getByRole("button", { name: "Action" });
    const input = screen.getByLabelText("Editable input");

    for (const el of [link, img, icon, btn]) {
      const ev = new Event("dragstart", { bubbles: true, cancelable: true });
      el.dispatchEvent(ev);
      expect(ev.defaultPrevented).toBe(true);
    }

    const inputEv = new Event("dragstart", { bubbles: true, cancelable: true });
    input.dispatchEvent(inputEv);
    expect(inputEv.defaultPrevented).toBe(false);
  });
});

import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import AcademicsPage from "@/app/(public)/academics/page";
import AdmissionsPage from "@/app/(public)/admissions/page";

describe("Academics page", () => {
  it("renders Basic Ed K–10, 2026 Academic & TechPro SHS strands, active 4-Year BSIT, and Soon to Offer degrees", async () => {
    render(await AcademicsPage());
    expect(screen.queryByText(/Parañaque Campus Offerings/i)).not.toBeInTheDocument();
    expect(screen.getByText(/Kinder to Grade 10/i)).toBeInTheDocument();
    expect(screen.getByText(/Business and Entrepreneurship/i)).toBeInTheDocument();
    expect(screen.getByText(/Arts, Social Sciences, and Humanities/i)).toBeInTheDocument();
    expect(screen.getByText(/ICT Support and Computer Programming Technologies/i)).toBeInTheDocument();
    expect(screen.getByText(/Hospitality and Tourism/i)).toBeInTheDocument();
    for (const code of ["ABM", "HUMSS", "GAS", "ICT", "HE"]) {
      expect(screen.getAllByText(new RegExp(`\\b${code}\\b`)).length).toBeGreaterThan(0);
    }
    expect(
      screen.getByRole("heading", { name: /Bachelor of Science in Information Technology/i })
    ).toBeInTheDocument();
    expect(screen.getAllByText(/No Tuition Fee for 1st Year/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/Soon to Offer/i)).toBeInTheDocument();
    expect(screen.getByText(/Criminology/i)).toBeInTheDocument();
    expect(screen.getByText(/Year 1/i)).toBeInTheDocument();
    expect(screen.getByText(/Year 4/i)).toBeInTheDocument();
  });
});

describe("Admissions page and ARIA tabs", () => {
  it("supports click and keyboard arrow navigation across K–10, SHS, and BSIT requirements", async () => {
    render(await AdmissionsPage());
    expect(screen.queryByText(/DCSA Parañaque Admissions/i)).not.toBeInTheDocument();
    const tabs = screen.getAllByRole("tab");
    expect(tabs).toHaveLength(3);
    expect(tabs[0]).toHaveAttribute("aria-selected", "true");
    expect(screen.getAllByText(/1 Long Envelope/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/SF10 \(Form 137\)/i).length).toBeGreaterThan(0);

    fireEvent.keyDown(tabs[0], { key: "ArrowRight" });
    expect(tabs[1]).toHaveAttribute("aria-selected", "true");
    const panel = screen.getByRole("tabpanel");
    expect(panel).toHaveTextContent(/Senior High/i);
    expect(panel).toHaveTextContent(/Grade 10 completer from a DepEd public school/i);
    expect(panel.className).toContain("dcsa-panel-enter");

    fireEvent.keyDown(tabs[1], { key: "End" });
    expect(tabs[2]).toHaveAttribute("aria-selected", "true");
    const bsitPanel = screen.getByRole("tabpanel");
    expect(bsitPanel).toHaveTextContent(/BSIT/i);
    expect(bsitPanel).toHaveTextContent(/1 Long Envelope/i);
    expect(bsitPanel).toHaveTextContent(/Copy of Grades/i);

    fireEvent.keyDown(tabs[2], { key: "Home" });
    expect(tabs[0]).toHaveAttribute("aria-selected", "true");
  });

  it("toggles FAQ accordion items accessibly", async () => {
    render(await AdmissionsPage());
    const firstFaq = screen.getAllByRole("button", { expanded: false })[0];
    fireEvent.click(firstFaq);
    expect(firstFaq).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("region").className).toContain("dcsa-panel-enter");
  });

  it("displays 2026 tuition perks, DepEd voucher benefits, and the official uniform guide", async () => {
    render(await AdmissionsPage());
    expect(screen.getByText(/2026 Open for Admission/i)).toBeInTheDocument();
    expect(screen.getAllByText(/No Top-Up/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/No Tuition Fee for 1st Year/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/Free personal accident insurance/i)).toBeInTheDocument();
    expect(screen.getByText(/ID with lace/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Early Bird Enrollment Discount/i).length).toBeGreaterThan(0);
    expect(
      screen.getByRole("heading", { name: /Official Uniform Guide/i })
    ).toBeInTheDocument();
    expect(
      screen.getByAltText(/Senior High School female and male official uniforms/i)
    ).toHaveAttribute("src", "/images/uniform-shs.png");
    expect(
      screen.getByAltText(/College 4-Year BSIT male and female official uniforms/i)
    ).toHaveAttribute("src", "/images/uniform-college.png");
  });
});

import { describe, it, expect, afterEach } from "bun:test";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import AboutSection from "../../components/AboutSection";
import ExperienceCategories from "../../components/ExperienceCategories";
import Footer from "../../components/Footer";

afterEach(cleanup);

const routed = (node: React.ReactNode) => render(<MemoryRouter>{node}</MemoryRouter>);
const hrefs = (container: HTMLElement) => Array.from(container.querySelectorAll("a"), (a) => a.getAttribute("href"));

describe("secțiunea „Povestea noastră”", () => {
  it("afișează diptic-ul foto, descrierea și cardurile de beneficii în ordine", () => {
    routed(<AboutSection />);
    const photo = screen.getByAltText("Suită caldă și luminoasă Hotel Radu");
    const text = screen.getByText(/Am creat Hotel Radu/);
    const card = screen.getByText("Acces Smart Lock prin PIN");
    expect(photo.compareDocumentPosition(text) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(text.compareDocumentPosition(card) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it.each(["Acces Smart Lock prin PIN", "Room Service urmărit live", "Asistent AI Concierge 24/7", "Program VIP și puncte"])(
    "afișează cardul „%s”",
    (title) => {
      routed(<AboutSection />);
      expect(screen.getByText(title)).toBeTruthy();
    },
  );

  it("butoanele duc la camere și facilități", () => {
    const { container } = routed(<AboutSection />);
    expect(hrefs(container)).toEqual(expect.arrayContaining(["/camere", "/facilitati"]));
  });
});

describe("carusel „Experiențe”", () => {
  it("are câte un punct pentru fiecare dintre cele 5 experiențe", () => {
    routed(<ExperienceCategories />);
    for (let i = 1; i <= 5; i++) expect(screen.getByLabelText(`Experiența ${i}`)).toBeTruthy();
  });

  it("pe mobil, săgeata „înapoi” e dezactivată la primul card", () => {
    routed(<ExperienceCategories />);
    expect((screen.getByLabelText("Experiența anterioară") as HTMLButtonElement).disabled).toBe(true);
    expect((screen.getByLabelText("Experiența următoare") as HTMLButtonElement).disabled).toBe(false);
  });

  it("pe desktop, săgeata „următoarele” schimbă intervalul afișat", () => {
    const { container } = routed(<ExperienceCategories />);
    expect(container.textContent).toContain("01–03");
    fireEvent.click(screen.getByLabelText("Experiențele următoare"));
    expect(container.textContent).toContain("02–04");
  });

  it("pe desktop, „anterioare” de la început sare la final", () => {
    const { container } = routed(<ExperienceCategories />);
    fireEvent.click(screen.getByLabelText("Experiențele anterioare"));
    expect(container.textContent).toContain("03–05");
  });

  it.each([1, 2, 3])("punctul „Pagina %p” este disponibil", (n) => {
    routed(<ExperienceCategories />);
    fireEvent.click(screen.getByLabelText(`Pagina ${n}`));
    expect(screen.getByLabelText(`Pagina ${n}`).className).toContain("w-9");
  });

  it("toate imaginile au text alternativ, în afară de fundalul decorativ", () => {
    const { container } = routed(<ExperienceCategories />);
    const content = Array.from(container.querySelectorAll("a img"));
    expect(content.length).toBeGreaterThan(0);
    expect(content.every((img) => img.getAttribute("alt"))).toBe(true);
  });
});

describe("footer", () => {
  it.each([
    "/",
    "/camere",
    "/facilitati",
    "/places",
    "/contact",
    "/termeni-si-conditii",
    "/confidentialitate",
    "/cookies",
    "/gdpr",
    "tel:+40721234567",
    "mailto:contact@hotelradu.ro",
    "https://anpc.ro/ce-este-sal/",
    "https://ec.europa.eu/consumers/odr",
  ])("conține legătura %s", (href) => {
    const { container } = routed(<Footer />);
    expect(hrefs(container)).toContain(href);
  });

  it("legăturile externe din tab nou au rel=noopener", () => {
    const { container } = routed(<Footer />);
    const external = Array.from(container.querySelectorAll('a[target="_blank"]'));
    expect(external.length).toBeGreaterThan(0);
    expect(external.every((a) => a.getAttribute("rel")?.includes("noopener"))).toBe(true);
  });

  it("afișează anul curent la copyright", () => {
    const { container } = routed(<Footer />);
    expect(container.textContent).toContain(`© ${new Date().getFullYear()}`);
  });

  it("butonul „Înapoi sus” derulează la început", () => {
    const original = window.scrollTo;
    let target: unknown;
    window.scrollTo = ((options: unknown) => (target = options)) as typeof window.scrollTo;
    try {
      routed(<Footer />);
      fireEvent.click(screen.getByLabelText("Înapoi sus"));
    } finally {
      window.scrollTo = original;
    }
    expect(target).toEqual({ top: 0, behavior: "smooth" });
  });
});

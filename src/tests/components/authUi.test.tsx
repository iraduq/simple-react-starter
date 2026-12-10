import { describe, it, expect, afterEach } from "bun:test";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import AuthHeroPane from "../../components/auth/AuthHeroPane";
import LoginErrorAlert from "../../components/auth/LoginErrorAlert";
import PasswordRequirements from "../../components/auth/PasswordRequirements";
import { ToastProvider } from "../../components/Toast";
import ForgotPassword from "../../pages/ForgotPassword";
import { restoreFetch } from "../helpers/mockFetch";

afterEach(() => {
  cleanup();
  restoreFetch();
});

const routed = (node: React.ReactNode) =>
  render(
    <ToastProvider>
      <MemoryRouter>{node}</MemoryRouter>
    </ToastProvider>,
  );

const RULES = { length: false, lowercase: false, uppercase: false, number: false, symbol: false };

describe("PasswordRequirements", () => {
  it.each(["8-64 caractere", "O literă mică", "O literă mare", "Un număr", "Un simbol"])("afișează regula „%s”", (label) => {
    render(<PasswordRequirements passwordRules={RULES} />);
    expect(screen.getByText(label)).toBeTruthy();
  });

  it.each([0, 1, 3, 5])("colorează %p bare pentru %p reguli îndeplinite", (met) => {
    const rules = Object.fromEntries(Object.keys(RULES).map((k, i) => [k, i < met])) as typeof RULES;
    const { container } = render(<PasswordRequirements passwordRules={rules} />);
    expect(container.querySelectorAll("span.bg-emerald-500")).toHaveLength(met);
  });
});

describe("LoginErrorAlert", () => {
  it("anunță eroarea pentru cititoarele de ecran", () => {
    routed(<LoginErrorAlert loginError={{ message: "Parolă greșită.", deactivated: false }} />);
    expect(screen.getByRole("alert").textContent).toContain("Parolă greșită.");
    expect(screen.queryByText("Contactează-ne")).toBeNull();
  });

  it("pentru cont dezactivat oferă legătura spre contact", () => {
    routed(<LoginErrorAlert loginError={{ message: "x", deactivated: true }} />);
    expect(screen.getByText("Cont dezactivat")).toBeTruthy();
    expect(screen.getByText("Contactează-ne").getAttribute("href")).toBe("/contact");
  });
});

describe("AuthHeroPane", () => {
  it("afișează titlul și în antetul de mobil, și în panoul de desktop", () => {
    routed(<AuthHeroPane title="Titlu test" subtitle="Subtitlu test" />);
    expect(screen.getAllByText("Titlu test")).toHaveLength(2);
    expect(screen.getAllByText("Subtitlu test")).toHaveLength(2);
  });

  it("are legături „Înapoi acasă” spre pagina principală", () => {
    routed(<AuthHeroPane title="a" subtitle="b" />);
    const links = screen.getAllByRole("link", { name: /înapoi acasă/i });
    expect(links).toHaveLength(2);
    expect(links.every((l) => l.getAttribute("href") === "/")).toBe(true);
  });

  it("pune imaginea primită ca fundal", () => {
    const { container } = routed(<AuthHeroPane title="a" subtitle="b" bgImage="https://x.ro/a.jpg" />);
    expect(container.innerHTML).toContain("https://x.ro/a.jpg");
  });
});

describe("pagina „Ai uitat parola?”", () => {
  it("se randează cu un câmp de email", async () => {
    const { container } = routed(<ForgotPassword />);
    await waitFor(() => expect(container.querySelector('input[type="email"]')).toBeTruthy());
    fireEvent.change(container.querySelector('input[type="email"]')!, { target: { value: "ana@x.ro" } });
    expect((container.querySelector('input[type="email"]') as HTMLInputElement).value).toBe("ana@x.ro");
  });
});

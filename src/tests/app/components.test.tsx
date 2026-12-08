import { describe, it, expect, afterEach } from "bun:test";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import ProtectedRoute from "../../components/ProtectedRoute";
import LoginForm from "../../components/auth/LoginForm";
import { clearAuthSession } from "../../lib/session";

const realFetch = globalThis.fetch;

afterEach(() => {
  cleanup();
  clearAuthSession();
  globalThis.fetch = realFetch;
});

function LoginHarness({ onSubmit }: { onSubmit: (data: { email: string; password: string }) => void }) {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  return (
    <LoginForm
      formData={formData}
      setFormData={setFormData}
      isLoading={false}
      showPassword={showPassword}
      setShowPassword={setShowPassword}
      onForgotPasswordClick={() => {}}
      onSubmit={async (e) => {
        e.preventDefault();
        onSubmit(formData);
      }}
    />
  );
}

describe("LoginForm", () => {
  it("trimite emailul și parola introduse", () => {
    let sent: unknown;
    const { container } = render(<LoginHarness onSubmit={(data) => (sent = data)} />);

    fireEvent.change(screen.getByPlaceholderText("Adresa de email"), { target: { value: "ana@x.ro" } });
    fireEvent.change(screen.getByPlaceholderText("Parola"), { target: { value: "Parola123!" } });
    fireEvent.submit(container.querySelector("form")!);

    expect(sent).toEqual({ email: "ana@x.ro", password: "Parola123!" });
  });

  it("arată parola doar la cerere", () => {
    render(<LoginHarness onSubmit={() => {}} />);
    const field = screen.getByPlaceholderText("Parola") as HTMLInputElement;
    expect(field.type).toBe("password");

    fireEvent.click(screen.getByLabelText("Arată parola"));

    expect(field.type).toBe("text");
  });
});

describe("ProtectedRoute", () => {
  const open = () =>
    render(
      <MemoryRouter initialEntries={["/profil"]}>
        <Routes>
          <Route path="/profil" element={<ProtectedRoute>Date personale</ProtectedRoute>} />
          <Route path="/login" element={<p>Pagina de login</p>} />
        </Routes>
      </MemoryRouter>,
    );

  it("trimite vizitatorul neautentificat la login", async () => {
    globalThis.fetch = (async () => new Response("{}", { status: 401 })) as unknown as typeof fetch;

    open();

    expect(await screen.findByText("Pagina de login")).toBeTruthy();
    expect(screen.queryByText("Date personale")).toBeNull();
  });
});

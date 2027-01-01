import { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation, useSearchParams, Link } from "react-router-dom";
import { Mail } from "lucide-react";
import { API_URL } from "../lib/config";
import { markAuthSession } from "../lib/session";
import { fetchSession, notifySessionChange } from "../lib/auth";
import { humanizeError } from "../lib/errorMessages";
import { Banner } from "../components/feedback";
import AuthHeroPane from "../components/auth/AuthHeroPane";
import VerifyEmailForm from "../components/auth/VerifyEmailForm";

const resolveSafeNext = (nextParam: string | null | undefined): string | null => {
  if (!nextParam) return null;
  const trimmed = nextParam.trim();
  if (
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    trimmed === "/login" ||
    trimmed === "/verify-email"
  ) {
    return null;
  }
  return trimmed;
};

export default function VerifyEmail() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const locState = location.state as { email?: string; next?: string | null } | null;
  const email = locState?.email ?? "";
  const safeNext = resolveSafeNext(searchParams.get("next") ?? locState?.next);

  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (!email) {
      navigate("/register", { replace: true });
      return;
    }
    inputRefs.current[0]?.focus();
  }, [email, navigate]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = setTimeout(() => setResendCooldown((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [resendCooldown]);

  const handleCodeChange = (index: number, value: string) => {
    const digit = value.replace(/\D/g, "").slice(-1);
    const next = [...code];
    next[index] = digit;
    setCode(next);
    setError("");
    if (digit && index < 5) inputRefs.current[index + 1]?.focus();
    if (next.every((d) => d !== "") && digit) {
      verifyCode(next.join(""));
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !code[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!pasted) return;
    const next = ["", "", "", "", "", ""];
    pasted.split("").forEach((d, i) => (next[i] = d));
    setCode(next);
    setError("");
    if (pasted.length === 6) {
      verifyCode(pasted);
      inputRefs.current[5]?.focus();
    } else {
      inputRefs.current[Math.min(pasted.length, 5)]?.focus();
    }
  };

  const verifyCode = async (fullCode: string) => {
    setIsLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_URL}/auth/verify-email`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, code: fullCode }),
      });
      if (res.ok) {
        markAuthSession();
        await fetchSession(true);
        notifySessionChange();
        setSuccess("Cont verificat cu succes! Te redirecționăm...");
        const target = safeNext ?? "/profile";
        setTimeout(() => navigate(target, { replace: true }), 1200);
        return;
      }
      const data: unknown = res.headers.get("content-type")?.includes("application/json") ? await res.json().catch(() => null) : null;
      setError(humanizeError({ status: res.status, body: data }, "register").message);
      setCode(["", "", "", "", "", ""]);
      inputRefs.current[0]?.focus();
    } catch (err: unknown) {
      setError(humanizeError(err, "register").message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    if (resendCooldown > 0) return;
    setIsResending(true);
    setError("");
    try {
      const res = await fetch(`${API_URL}/auth/resend-code`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email }),
      });
      if (res.ok) {
        setSuccess("Un nou cod a fost trimis pe email.");
        setResendCooldown(30);
        setTimeout(() => setSuccess(""), 3000);
      } else {
        const data: unknown = res.headers.get("content-type")?.includes("application/json") ? await res.json().catch(() => null) : null;
        setError(humanizeError({ status: res.status, body: data }, "register").message);
      }
    } catch (err: unknown) {
      setError(humanizeError(err, "register").message);
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-white font-sans max-[899px]:bg-[radial-gradient(circle_at_top_right,#e6efff,#f4f7fb)]">
      <AuthHeroPane
        title="Aproape gata."
        subtitle="Confirmă adresa de email pentru a-ți activa contul și a te bucura de toate facilitățile Hotel Radu."
        bgImage="https://images.pexels.com/photos/258154/pexels-photo-258154.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop"
      />
      <div className="flex-1 flex items-center justify-center px-5 py-10 relative z-[3] max-[899px]:bg-transparent">
        <div className="w-full max-w-[420px] max-[899px]:bg-white max-[899px]:p-10 max-[899px]:rounded-3xl max-[899px]:shadow-[0_18px_50px_rgba(8,28,59,0.16)] max-[899px]:border max-[899px]:border-slate-200 max-[500px]:p-6">
          <Link to="/" className="flex flex-col items-center gap-1 mb-9 no-underline group" aria-label="Hotel Radu">
            <span className="text-[10px] tracking-[0.32em] leading-none text-[#c69a3f]">★ ★ ★</span>
            <span className="!font-['Plus_Jakarta_Sans',sans-serif] text-[18px] font-semibold leading-none tracking-[0.22em] uppercase text-[#132f57] transition-opacity group-hover:opacity-80">
              HOTEL RADU
            </span>
            <span className="text-[9.5px] font-medium tracking-[0.28em] uppercase text-slate-400">
              HOTEL · EFORIE NORD
            </span>
          </Link>
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#f8f6f1] border border-[#e7dfd0] mb-5">
              <Mail size={24} className="text-[#9c7624]" strokeWidth={1.7} />
            </div>
            <h1 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[27px] sm:text-[29px] font-semibold tracking-[-0.02em] text-[#132f57] mb-2 leading-tight">Verifică-ți emailul</h1>
            <p className="text-slate-500 text-[14.5px] m-0">Am trimis un cod de 6 cifre la <strong className="text-[#132f57] font-semibold">{email}</strong>. Introdu-l mai jos.</p>
          </div>
          {error && (
            <Banner
              variant="error"
              title="Cod invalid sau expirat"
              message={error}
              className="mb-5"
            />
          )}
          {success && (
            <Banner
              variant="success"
              title="Email verificat"
              message={success}
              className="mb-5"
            />
          )}
          <VerifyEmailForm code={code} inputRefs={inputRefs} isLoading={isLoading} isResending={isResending} resendCooldown={resendCooldown} onCodeChange={handleCodeChange} onKeyDown={handleKeyDown} onPaste={handlePaste} onSubmit={(e) => { e.preventDefault(); const full = code.join(""); if (full.length !== 6) setError("Introdu codul complet de 6 cifre."); else verifyCode(full); }} onResend={handleResend} />
          <p className="text-center mt-6 text-sm text-slate-500">
            <Link to="/register" className="text-[#1a3f75] font-semibold no-underline border-b border-transparent hover:text-[#9c7624] hover:border-[#9c7624] transition-colors duration-200">Schimbă adresa de email</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

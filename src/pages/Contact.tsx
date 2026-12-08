import { useEffect, useRef, useState } from "react";
import { apiFetch, ApiError } from "../lib/api";
import { useToast } from "../components/Toast";
import ContactHero from "../components/contact/ContactHero";
import ContactInfoList from "../components/contact/ContactInfoList";
import ContactForm from "../components/contact/ContactForm";
import WaveDivider from "../components/WaveDivider";

export default function Contact() {
  const { toast } = useToast();
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const [form, setForm] = useState({
    nume: "",
    email: "",
    telefon: "",
    mesaj: "",
  });
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<"idle" | "sent" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const v = videoRef.current;
    if (v) {
      v.play().catch(() => {});
    }
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (status !== "idle") setStatus("idle");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatus("idle");
    setErrorMessage("");

    try {
      await apiFetch("/contact", {
        method: "POST",
        body: JSON.stringify(form),
      });

      setStatus("sent");
      toast("Mesajul tău a fost trimis cu succes!", "success");
      setForm({ nume: "", email: "", telefon: "", mesaj: "" });
    } catch (err) {
      setStatus("error");
      if (err instanceof ApiError) {
        setErrorMessage(err.message);
        toast(err.message, "error");
      } else {
        const fallbackMsg = "Nu am putut trimite mesajul. Încearcă din nou.";
        setErrorMessage(fallbackMsg);
        toast(fallbackMsg, "error");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative bg-white text-[#081c3b] overflow-x-hidden min-h-screen">
      <ContactHero videoRef={videoRef} />

      <section className="relative bg-white pt-14 sm:pt-20 pb-32 lg:pb-44 z-10 overflow-hidden">
        {/* ── SUBTLE SUNLIT COASTAL ELEMENTS ON CRISP WHITE BACKGROUND ── */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 right-[-6%] w-[520px] h-[520px] rounded-full bg-[#e2be70]/[0.14] blur-[130px] z-0"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[35%] left-[-10%] w-[560px] h-[500px] rounded-full bg-[#38bdf8]/[0.09] blur-[140px] z-0"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-[14%] right-[-8%] w-[520px] h-[480px] rounded-full bg-[#c69a3f]/[0.11] blur-[140px] z-0"
        />

        {/* Flowing coastal silk wave contours across white canvas */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 900"
          fill="none"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full z-0 opacity-[0.44]"
        >
          <defs>
            <linearGradient id="contactWaveGold" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#c69a3f" stopOpacity="0" />
              <stop offset="50%" stopColor="#c69a3f" stopOpacity="0.48" />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="contactWaveSea" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0" />
              <stop offset="45%" stopColor="#38bdf8" stopOpacity="0.38" />
              <stop offset="100%" stopColor="#c69a3f" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M-60,150 C280,50 580,250 920,135 C1180,45 1340,170 1500,105"
            stroke="url(#contactWaveGold)"
            strokeWidth="1.6"
          />
          <path
            d="M-60,200 C300,100 600,300 940,185 C1200,95 1360,220 1500,155"
            stroke="url(#contactWaveSea)"
            strokeWidth="1.1"
          />
          <path
            d="M-60,640 C260,540 540,740 880,625 C1140,535 1320,660 1500,595"
            stroke="url(#contactWaveSea)"
            strokeWidth="1.4"
          />
          <path
            d="M-60,695 C280,595 560,795 900,680 C1160,590 1340,715 1500,650"
            stroke="url(#contactWaveGold)"
            strokeWidth="1.1"
          />
        </svg>

        {/* Subtle warm sand dot-grid accents */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 opacity-[0.22]"
          style={{
            backgroundImage:
              "radial-gradient(#c69a3f 1px, transparent 1px)",
            backgroundSize: "34px 34px",
            maskImage:
              "radial-gradient(ellipse 65% 45% at 88% 14%, black 0%, transparent 72%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 65% 45% at 88% 14%, black 0%, transparent 72%)",
          }}
        />

        <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <ContactInfoList />
            <ContactForm
              form={form}
              loading={loading}
              status={status}
              errorMessage={errorMessage}
              onChange={handleChange}
              onSubmit={handleSubmit}
            />
          </div>
        </div>

        {/* Fluid wave transition into dark Footer */}
        <WaveDivider to="dark" variant="c" />
      </section>
    </div>
  );
}

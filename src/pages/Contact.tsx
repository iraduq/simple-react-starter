import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { apiFetch, ApiError } from "../lib/api";
import { useToast } from "../components/Toast";
import ContactHero from "../components/contact/ContactHero";
import ContactInfoList from "../components/contact/ContactInfoList";
import ContactForm from "../components/contact/ContactForm";
import WaveDivider from "../components/WaveDivider";
import CoastalLightBackdrop from "../components/CoastalLightBackdrop";

export default function Contact() {
  const { toast } = useToast();
  const location = useLocation();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const prefillMessage =
    (location.state as { prefillMessage?: string } | null)?.prefillMessage || "";

  const [form, setForm] = useState({
    nume: "",
    email: "",
    telefon: "",
    mesaj: prefillMessage,
  });

  useEffect(() => {
    if (prefillMessage) {
      setForm((prev) => ({ ...prev, mesaj: prefillMessage }));
    }
  }, [prefillMessage]);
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

  const handleSelectTopic = (starter: string) => {
    setForm((prev) => {
      const current = prev.mesaj.trim();
      const isDefaultStarter =
        !current ||
        current.startsWith("Bună ziua! Aș dori informații") ||
        current.startsWith("Bună ziua! Am o întrebare") ||
        current.startsWith("Bună ziua! Solicit o ofertă");
      if (isDefaultStarter) {
        return { ...prev, mesaj: starter };
      }
      return prev;
    });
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

      <section className="relative bg-white pt-5 sm:pt-12 lg:pt-16 pb-20 sm:pb-28 lg:pb-36 z-10 overflow-hidden">
        {/* Sunlit coastal decorative elements on crisp white background */}
        <CoastalLightBackdrop idPrefix="contactPage" />

        <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 sm:gap-9 lg:gap-12 items-start">
            <ContactInfoList />
            <ContactForm
              form={form}
              loading={loading}
              status={status}
              errorMessage={errorMessage}
              onChange={handleChange}
              onSelectTopic={handleSelectTopic}
              onSubmit={handleSubmit}
            />
          </div>
        </div>

        {/* Fluid wave transition into dark Footer */}
        <WaveDivider to="dark" variant="c" goldAccent={false} />
      </section>
    </div>
  );
}

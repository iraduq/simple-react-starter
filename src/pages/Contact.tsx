import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { Car, Plane, TrainFront } from "lucide-react";
import { apiFetch } from "../lib/api";
import { humanizeError } from "../lib/errorMessages";
import { useToast } from "../components/Toast";
import ContactHero from "../components/contact/ContactHero";
import ContactInfoList from "../components/contact/ContactInfoList";
import ContactForm from "../components/contact/ContactForm";
import WaveDivider from "../components/WaveDivider";
import CoastalLightBackdrop from "../components/CoastalLightBackdrop";
import CoastalSideMargins from "../components/delight/CoastalSideMargins";

const ARRIVAL_MODES = [
  {
    icon: Car,
    title: "Cu mașina · A2",
    badge: "Parcare 24/7 + EV",
    detail: "Acces direct din Autostrada Soarelui, parcare gratuită supravegheată și stații EV 22kW.",
  },
  {
    icon: TrainFront,
    title: "Cu trenul · Constanța",
    badge: "15 min de gară",
    detail: "Putem programa transfer privat direct din Gara Constanța până la recepție.",
  },
  {
    icon: Plane,
    title: "Aeroport M. Kogălniceanu",
    badge: "25 min transfer",
    detail: "Transfer privat la cerere pentru zboruri interne și internaționale.",
  },
];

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
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const v = videoRef.current;
    if (v) {
      v.play().catch(() => {});
    }
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const fieldName = e.target.name;
    setForm((prev) => ({ ...prev, [fieldName]: e.target.value }));
    if (fieldErrors[fieldName]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[fieldName];
        return next;
      });
    }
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
    setFieldErrors({});

    try {
      await apiFetch("/contact", {
        method: "POST",
        body: JSON.stringify(form),
      });

      setStatus("sent");
      toast("Mesajul tău a fost trimis cu succes!", "success");
      setForm({ nume: "", email: "", telefon: "", mesaj: "" });
    } catch (err: unknown) {
      setStatus("error");
      const humanized = humanizeError(err, "contact");
      if (humanized.fieldErrors) {
        setFieldErrors(humanized.fieldErrors);
      }
      setErrorMessage(humanized.message);
      toast(humanized.message, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative bg-white text-[#081c3b] overflow-x-clip min-h-screen">
      <ContactHero videoRef={videoRef} />

      <section className="relative bg-white pt-5 sm:pt-12 lg:pt-16 pb-32 sm:pb-36 lg:pb-44 z-10 overflow-x-clip">
        {/* Sunlit coastal decorative elements on crisp white background */}
        <CoastalLightBackdrop idPrefix="contactPage" />
        <CoastalSideMargins theme="contact" />

        <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 sm:gap-9 lg:gap-12 items-start">
            <ContactInfoList />
            <ContactForm
              form={form}
              loading={loading}
              status={status}
              errorMessage={errorMessage}
              fieldErrors={fieldErrors}
              onChange={handleChange}
              onSelectTopic={handleSelectTopic}
              onSubmit={handleSubmit}
            />
          </div>

          {/* Compact 3-column arrival strip — practical, clean, generous clearance above footer wave */}
          <div className="mt-12 sm:mt-16 pt-10 border-t border-slate-200/75">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
              {ARRIVAL_MODES.map(({ icon: Icon, title, badge, detail }) => (
                <div
                  key={title}
                  className="group flex items-start gap-3.5 rounded-[22px] border border-slate-200/85 bg-white p-5 shadow-[0_12px_30px_-20px_rgba(15,41,80,0.16)] transition-all duration-200 hover:-translate-y-0.5 hover:border-sky-300"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-50 border border-sky-200/80 text-[#0284c7] transition-colors group-hover:bg-[#0f2950] group-hover:border-[#0f2950] group-hover:text-sky-200">
                    <Icon size={18} strokeWidth={1.9} />
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[14.5px] font-extrabold text-[#0f2950] m-0">
                        {title}
                      </h3>
                      <span className="rounded-full bg-sky-50 border border-sky-200/75 px-2 py-0.5 text-[10px] font-bold text-[#0369a1]">
                        {badge}
                      </span>
                    </div>
                    <p className="m-0 mt-1.5 text-[12.5px] text-slate-500 leading-[1.6]">
                      {detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Fluid wave transition into dark Footer */}
        <WaveDivider to="dark" variant="c" goldAccent={false} />
      </section>
    </div>
  );
}

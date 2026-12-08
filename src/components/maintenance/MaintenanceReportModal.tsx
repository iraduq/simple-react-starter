import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  DoorOpen,
  Droplets,
  Lightbulb,
  Send,
  Sparkles,
  Tv,
  Wind,
  Wrench,
  X,
  Zap,
} from "lucide-react";
import { apiFetch } from "../../lib/api";
import { useToast } from "../Toast";

interface MaintenanceReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  bookingCode?: string;
  unitNumber?: string;
  defaultGuestName?: string;
  defaultGuestPhone?: string;
}

const CATEGORIES = [
  {
    id: "ac",
    name: "Aer Condiționat",
    desc: "Nu răcește, zgomotos sau telecomandă defectă",
    icon: Wind,
    activeCard: "border-[#0284c7] bg-sky-50/75 ring-4 ring-sky-400/15",
    activeIcon:
      "bg-gradient-to-br from-[#0284c7] to-[#0ea5e9] text-white shadow-[0_8px_18px_-6px_rgba(2,132,199,0.55)]",
    idleIcon: "bg-sky-50 border border-sky-200/75 text-[#0284c7]",
    checkBg: "bg-[#0284c7]",
  },
  {
    id: "plumbing",
    name: "Instalații Sanitare",
    desc: "Presiune scăzută la duș, robinet sau scurgere",
    icon: Droplets,
    activeCard: "border-blue-500 bg-blue-50/75 ring-4 ring-blue-400/15",
    activeIcon:
      "bg-gradient-to-br from-[#1d4ed8] to-[#2563eb] text-white shadow-[0_8px_18px_-6px_rgba(37,99,235,0.5)]",
    idleIcon: "bg-blue-50 border border-blue-200/75 text-blue-600",
    checkBg: "bg-blue-600",
  },
  {
    id: "electrical",
    name: "Electricitate",
    desc: "Bec ars, priză sau întrerupător nefuncțional",
    icon: Lightbulb,
    activeCard: "border-amber-500 bg-amber-50/75 ring-4 ring-amber-400/15",
    activeIcon:
      "bg-gradient-to-br from-[#b45309] to-[#d97706] text-white shadow-[0_8px_18px_-6px_rgba(180,83,9,0.5)]",
    idleIcon: "bg-amber-50 border border-amber-200/75 text-amber-600",
    checkBg: "bg-amber-600",
  },
  {
    id: "tv_wifi",
    name: "TV și Wi-Fi",
    desc: "Semnal Wi-Fi slab, aplicații TV sau cablu",
    icon: Tv,
    activeCard: "border-indigo-500 bg-indigo-50/75 ring-4 ring-indigo-400/15",
    activeIcon:
      "bg-gradient-to-br from-[#3730a3] to-[#4f46e5] text-white shadow-[0_8px_18px_-6px_rgba(79,70,229,0.5)]",
    idleIcon: "bg-indigo-50 border border-indigo-200/75 text-indigo-600",
    checkBg: "bg-indigo-600",
  },
  {
    id: "housekeeping",
    name: "Curățenie",
    desc: "Prosoape suplimentare, cosmetice sau curățenie",
    icon: Sparkles,
    activeCard: "border-teal-500 bg-teal-50/75 ring-4 ring-teal-400/15",
    activeIcon:
      "bg-gradient-to-br from-[#0f766e] to-[#14b8a6] text-white shadow-[0_8px_18px_-6px_rgba(15,118,110,0.5)]",
    idleIcon: "bg-teal-50 border border-teal-200/75 text-teal-600",
    checkBg: "bg-teal-600",
  },
  {
    id: "other",
    name: "Alte Defecțiuni",
    desc: "Ușă, seif, balcon sau mobilier",
    icon: Wrench,
    activeCard: "border-[#133466] bg-slate-100/80 ring-4 ring-[#133466]/12",
    activeIcon:
      "bg-gradient-to-br from-[#0f2950] to-[#133466] text-white shadow-[0_8px_18px_-6px_rgba(15,41,80,0.5)]",
    idleIcon: "bg-slate-100 border border-slate-200/80 text-[#133466]",
    checkBg: "bg-[#133466]",
  },
];

const PRIORITIES = [
  {
    value: "normal",
    label: "Normal",
    sla: "Max 2 ore",
    icon: Clock,
    activeCls:
      "border-[#0284c7] bg-sky-50 text-[#0f2950] ring-2 ring-sky-400/20",
    dotCls: "bg-[#0284c7]",
  },
  {
    value: "high",
    label: "Ridicată",
    sla: "Max 1 oră",
    icon: Zap,
    activeCls:
      "border-amber-400 bg-amber-50 text-amber-900 ring-2 ring-amber-400/20",
    dotCls: "bg-amber-500",
  },
  {
    value: "urgent",
    label: "Urgentă",
    sla: "Max 30 min",
    icon: AlertTriangle,
    activeCls:
      "border-rose-400 bg-rose-50 text-rose-800 ring-2 ring-rose-400/20",
    dotCls: "bg-rose-500",
  },
] as const;

export default function MaintenanceReportModal({
  isOpen,
  onClose,
  bookingCode,
  unitNumber,
  defaultGuestName = "",
  defaultGuestPhone = "",
}: MaintenanceReportModalProps) {
  const { toast } = useToast();
  const [selectedCategory, setSelectedCategory] = useState("ac");
  const [priority, setPriority] = useState("normal");
  const [description, setDescription] = useState("");
  const [roomUnit, setRoomUnit] = useState(unitNumber || "Camera mea");
  const [guestName] = useState(defaultGuestName);
  const [guestPhone] = useState(defaultGuestPhone);
  const [submitting, setSubmitting] = useState(false);
  const [submittedTicket, setSubmittedTicket] = useState<any | null>(null);

  useEffect(() => {
    if (unitNumber) setRoomUnit(unitNumber);
  }, [unitNumber]);

  if (!isOpen) return null;

  const handleClose = () => {
    setSubmittedTicket(null);
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) {
      toast("Te rugăm să descrii problema pe scurt.", "error");
      return;
    }

    const catObj = CATEGORIES.find((c) => c.id === selectedCategory);
    const finalTitle = `Problemă ${catObj?.name || "Cameră"}`;

    setSubmitting(true);
    try {
      const res = await apiFetch<any>("/maintenance/report", {
        method: "POST",
        body: JSON.stringify({
          unit_number: roomUnit.trim(),
          booking_code: bookingCode || undefined,
          guest_name: guestName.trim() || "Oaspete Hotel Radu",
          guest_phone: guestPhone.trim() || undefined,
          category: selectedCategory,
          title: finalTitle,
          description: description.trim(),
          priority,
        }),
      });

      setSubmittedTicket(res);
      setDescription("");
      toast(
        `Tichetul #${res.ticket_code} a fost înregistrat. Un tehnician a fost notificat!`,
        "success",
      );
    } catch (err: any) {
      toast(err?.message || "Eroare la trimiterea solicitării.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-6 bg-[#06142c]/65 backdrop-blur-md font-sans">
      <div className="fixed inset-0" onClick={handleClose} aria-hidden="true" />

      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full max-w-[680px] max-h-[calc(100vh-2.5rem)] flex flex-col rounded-[28px] bg-white border border-slate-200/80 shadow-[0_36px_90px_-20px_rgba(2,8,20,0.65)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* ── TWILIGHT COASTAL NAVY HEADER ── */}
        <div className="relative shrink-0 overflow-hidden bg-gradient-to-br from-[#081c3b] via-[#0f2d5c] to-[#0c4a6e] px-6 sm:px-7 py-6 text-white">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-12 -right-10 w-48 h-48 rounded-full bg-sky-400/22 blur-3xl"
          />
          <svg
            aria-hidden="true"
            viewBox="0 0 600 130"
            fill="none"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.16]"
          >
            <path
              d="M-20,95 C140,40 300,130 480,70 C540,50 580,75 620,62"
              stroke="#7dd3fc"
              strokeWidth="1.3"
            />
          </svg>

          <div className="relative z-10 flex items-start justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 backdrop-blur-md px-3 py-1 mb-2.5">
                <span className="h-1.5 w-1.5 rounded-full bg-sky-300 animate-pulse" />
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-sky-200">
                  Hotel Radu · Asistență 24/7
                </span>
              </div>

              <h2 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[22px] sm:text-[26px] font-extrabold leading-tight !text-white tracking-[-0.025em] m-0">
                Asistență tehnică în cameră
              </h2>

              <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[11.5px] text-sky-100/85">
                {unitNumber && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/12 border border-white/15 px-2.5 py-0.5 font-semibold text-white">
                    <DoorOpen size={12} className="text-sky-300" />
                    Camera {unitNumber}
                  </span>
                )}
                {bookingCode && (
                  <span className="inline-flex items-center rounded-full bg-white/10 border border-white/15 px-2.5 py-0.5 font-mono font-bold text-sky-200">
                    #{bookingCode}
                  </span>
                )}
                {!unitNumber && !bookingCode && (
                  <span>Echipa noastră intervine în cel mai scurt timp</span>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={handleClose}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:bg-white hover:text-[#0f2950] cursor-pointer"
              aria-label="Închide"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* ── SCROLLABLE BODY ── */}
        <div className="flex-1 overflow-y-auto px-6 sm:px-7 py-6 space-y-5">
          {submittedTicket ? (
            <div className="space-y-6 text-center py-3">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200/90 shadow-xs">
                <CheckCircle2 size={32} />
              </div>

              <div>
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-sky-50 text-[#0369a1] border border-sky-200/85 text-[11.5px] font-mono font-bold tracking-wider">
                  Tichet #{submittedTicket.ticket_code}
                </span>
                <h4 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[22px] font-extrabold text-[#0f2950] tracking-[-0.02em] mt-3 m-0">
                  Solicitarea a fost transmisă echipei
                </h4>
                <p className="text-[13.5px] text-slate-500 mt-1.5 max-w-md mx-auto m-0">
                  Departamentul{" "}
                  <strong className="text-[#0f2950]">
                    {submittedTicket.department === "mentenanta"
                      ? "Mentenanță"
                      : submittedTicket.department === "housekeeping"
                        ? "Housekeeping"
                        : "IT"}
                  </strong>{" "}
                  a primit notificarea și pregătește intervenția.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-sky-50/55 border border-sky-100 text-left space-y-3.5">
                <div className="inline-flex items-center gap-2">
                  <span className="h-[2px] w-4 rounded-full bg-[#0284c7]" />
                  <p className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#0369a1] m-0">
                    Urmărire în timp real
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center gap-3 text-[13px] font-bold text-emerald-700">
                    <span className="w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0">
                      <Check size={12} strokeWidth={3} />
                    </span>
                    <span>1. Solicitare înregistrată în sistem</span>
                  </div>
                  <div className="flex items-center gap-3 text-[13px] font-bold text-[#0f2950]">
                    <span className="w-6 h-6 rounded-full bg-[#0284c7] text-white flex items-center justify-center text-[11px] font-extrabold animate-pulse shrink-0">
                      2
                    </span>
                    <span>
                      2. Alocare tehnician de serviciu (SLA:{" "}
                      {submittedTicket.sla_minutes} min)
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-[13px] font-medium text-slate-400">
                    <span className="w-6 h-6 rounded-full bg-white border border-slate-200 text-slate-400 flex items-center justify-center text-[11px] font-bold shrink-0">
                      3
                    </span>
                    <span>3. Reparație și verificare finală</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleClose}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0f2950] via-[#133466] to-[#0284c7] hover:from-[#133466] hover:to-[#0ea5e9] px-7 py-3 text-[13px] font-bold text-white shadow-[0_12px_26px_-10px_rgba(2,132,199,0.5)] transition-all cursor-pointer border-none"
              >
                <span>Am înțeles</span>
              </button>
            </div>
          ) : (
            <form
              id="maintenance-report-form"
              onSubmit={handleSubmit}
              className="space-y-5"
            >
              {/* ── 6 CHROMATIC CATEGORY CARDS ── */}
              <div>
                <div className="inline-flex items-center gap-2 mb-3">
                  <span className="h-[2px] w-4 rounded-full bg-[#0284c7]" />
                  <label className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#0369a1]">
                    Categoria defecțiunii
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {CATEGORIES.map((cat) => {
                    const Icon = cat.icon;
                    const isSelected = selectedCategory === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setSelectedCategory(cat.id)}
                        className={`relative p-3.5 rounded-2xl border text-left transition-all flex items-center gap-3 cursor-pointer ${
                          isSelected
                            ? cat.activeCard
                            : "border-slate-200/85 bg-white hover:border-sky-300 hover:bg-sky-50/35"
                        }`}
                      >
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-all ${
                            isSelected ? cat.activeIcon : cat.idleIcon
                          }`}
                        >
                          <Icon size={17} />
                        </div>
                        <div className="min-w-0 flex-1 pr-4">
                          <p className="text-[13.5px] font-bold text-[#0f2950] leading-tight m-0">
                            {cat.name}
                          </p>
                          <p className="text-[11.5px] text-slate-500 mt-0.5 line-clamp-1 m-0">
                            {cat.desc}
                          </p>
                        </div>
                        {isSelected && (
                          <span
                            className={`absolute top-2.5 right-2.5 flex h-4.5 w-4.5 items-center justify-center rounded-full text-white ${cat.checkBg}`}
                          >
                            <Check size={10} strokeWidth={3} />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* ── PRIORITY SEGMENTED PILLS ── */}
              <div>
                <label className="block text-[10.5px] font-bold uppercase tracking-[0.16em] text-slate-500 mb-2">
                  Nivel de urgență
                </label>
                <div className="grid grid-cols-3 gap-2.5">
                  {PRIORITIES.map((p) => {
                    const active = priority === p.value;
                    return (
                      <button
                        key={p.value}
                        type="button"
                        onClick={() => setPriority(p.value)}
                        className={`rounded-xl border px-3 py-2.5 text-left transition-all cursor-pointer ${
                          active
                            ? p.activeCls
                            : "border-slate-200/85 bg-white hover:border-sky-200 hover:bg-sky-50/40 text-slate-600"
                        }`}
                      >
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`h-2 w-2 rounded-full shrink-0 ${
                              active ? p.dotCls : "bg-slate-300"
                            }`}
                          />
                          <span className="text-[12.5px] font-bold leading-none">
                            {p.label}
                          </span>
                        </div>
                        <span className="block mt-1 text-[10.5px] opacity-75 font-medium">
                          {p.sla}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* ── ROOM UNIT & DESCRIPTION ── */}
              <div className="space-y-4">
                <div>
                  <label className="block text-[10.5px] font-bold uppercase tracking-[0.16em] text-slate-500 mb-1.5">
                    Număr cameră / suită
                  </label>
                  <input
                    type="text"
                    required
                    value={roomUnit}
                    onChange={(e) => setRoomUnit(e.target.value)}
                    placeholder="Ex: Camera 204"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200/90 bg-sky-50/35 focus:bg-white text-[13.5px] font-bold text-[#0f2950] placeholder:font-normal placeholder:text-slate-400 outline-none focus:border-[#0284c7] focus:ring-4 focus:ring-[#0284c7]/10 transition-all"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-[10.5px] font-bold uppercase tracking-[0.16em] text-slate-500">
                      Detaliază problema întâmpinată
                    </label>
                    <span className="text-[11px] font-semibold text-[#0284c7]">
                      Intervenție prioritară
                    </span>
                  </div>
                  <textarea
                    required
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Descrie pe scurt problema: ex. aerul condiționat face zgomot, presiune scăzută la apă caldă..."
                    className="w-full px-4 py-3 rounded-2xl border border-slate-200/90 bg-sky-50/35 focus:bg-white text-[13.5px] text-[#0f2950] placeholder:text-slate-400 outline-none focus:border-[#0284c7] focus:ring-4 focus:ring-[#0284c7]/10 resize-none transition-all leading-relaxed"
                  />
                </div>
              </div>
            </form>
          )}
        </div>

        {/* ── CLEAN COASTAL FOOTER TRAY ── */}
        {!submittedTicket && (
          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 bg-slate-50/85 px-6 sm:px-7 py-4 shrink-0">
            <button
              type="button"
              onClick={handleClose}
              className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-[12.5px] font-bold text-slate-600 hover:bg-slate-50 hover:text-[#0f2950] transition-colors cursor-pointer"
            >
              Anulează
            </button>
            <button
              type="submit"
              form="maintenance-report-form"
              disabled={submitting}
              className="group rounded-xl bg-gradient-to-r from-[#0f2950] via-[#133466] to-[#0284c7] hover:from-[#133466] hover:to-[#0ea5e9] px-6 py-2.5 text-[12.5px] font-bold text-white flex items-center gap-2 shadow-[0_12px_24px_-10px_rgba(2,132,199,0.55)] transition-all disabled:opacity-50 cursor-pointer border-none"
            >
              <Send size={13.5} className="text-sky-200" />
              <span>
                {submitting ? "Se transmite..." : "Trimite solicitarea"}
              </span>
              <ArrowRight
                size={13.5}
                className="text-sky-200 transition-transform group-hover:translate-x-0.5"
              />
            </button>
          </div>
        )}
      </motion.div>
    </div>,
    document.body,
  );
}

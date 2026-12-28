import { useEffect, useState, useMemo } from "react";
import * as LucideIcons from "lucide-react";
import {
  Plus,
  Trash2,
  Pencil,
  Search,
  Check,
  LayoutGrid,
  List,
  Sparkles,
  Bed,
  CheckCircle2,
  Hotel,
  Tag,
  type LucideIcon,
} from "lucide-react";
import {
  Card,
  SectionHeader,
  Button,
  Modal,
  Field,
  inputCls,
  TableSkeleton,
  Pagination,
  usePaged,
} from "./ui";
import { get, post, patch, del, list, errMsg, type Room } from "../../lib/admin";
import { useToast } from "../Toast";
import { useAdminLiveSync } from "../../context/AdminLiveSyncContext";

/* ─────────────── ICON ALIASES & NORMALIZATION ─────────────── */
const LEGACY_ALIASES: Record<string, string> = {
  wifi: "Wifi",
  internet: "Wifi",
  air: "Wind",
  wind: "Wind",
  ac: "Wind",
  bath: "Bath",
  shower: "ShowerHead",
  tv: "Tv",
  television: "Tv",
  drink: "Wine",
  wine: "Wine",
  minibar: "Wine",
  safe: "ShieldCheck",
  phone: "Phone",
  telephone: "Phone",
  hairdryer: "Sparkles",
  soap: "Sparkles",
  garden: "Trees",
  trees: "Trees",
  coffee: "Coffee",
  parking: "Car",
  car: "Car",
  kitchen: "Utensils",
  fireplace: "Flame",
  balcony: "Sun",
  terrace: "Sun",
  sea: "Waves",
  waves: "Waves",
  gym: "Dumbbell",
  fitness: "Dumbbell",
  key: "KeyRound",
  bed: "Bed",
  sound: "Volume2",
};

const ICON_LIBRARY: { name: string; icon: LucideIcon }[] = Object.entries(
  LucideIcons as unknown as Record<string, unknown>,
)
  .filter(
    ([k, v]) =>
      /^[A-Z][A-Za-z0-9]*$/.test(k) &&
      !k.endsWith("Icon") &&
      !["Icon", "LucideIcon", "createLucideIcon"].includes(k) &&
      (typeof v === "function" ||
        (typeof v === "object" && v !== null && "render" in (v as object))),
  )
  .map(([k, v]) => ({ name: k, icon: v as LucideIcon }));

const ICON_BY_NAME = new Map(
  ICON_LIBRARY.map((i) => [i.name.toLowerCase(), i]),
);

function resolveIcon(name?: string | null): { name: string; icon: LucideIcon } | null {
  if (!name) return null;
  let raw = name.trim();
  // Strip common prefixes like 'Lucide'
  if (raw.startsWith("Lucide") && raw.length > 6) {
    raw = raw.substring(6);
  }
  const clean = raw.toLowerCase().replace(/[\s_-]+/g, "");
  const alias = LEGACY_ALIASES[clean] || LEGACY_ALIASES[raw.toLowerCase()];
  const lookupKey = (alias ?? raw).replace(/[\s_-]+/g, "").toLowerCase();

  return ICON_BY_NAME.get(lookupKey) ?? null;
}

function FacilityIconBadge({
  name,
  size = "md",
}: {
  name?: string | null;
  size?: "sm" | "md" | "lg";
}) {
  const entry = resolveIcon(name);
  const IconComp = entry?.icon ?? Sparkles;

  const sizeClasses = {
    sm: "h-8 w-8 rounded-lg",
    md: "h-11 w-11 rounded-2xl",
    lg: "h-14 w-14 rounded-2xl",
  }[size];

  const iconSizes = {
    sm: 15,
    md: 20,
    lg: 26,
  }[size];

  return (
    <div
      className={`flex shrink-0 items-center justify-center bg-indigo-50/70 text-[#0d2c5c] border border-indigo-200/70 transition-transform group-hover:scale-105 ${sizeClasses}`}
    >
      <IconComp size={iconSizes} />
    </div>
  );
}

/* ─────────────── CATEGORY CLASSIFICATION ─────────────── */
function getCategoryInfo(name: string, icon?: string | null) {
  const text = `${name || ""} ${icon || ""}`.toLowerCase();
  if (
    text.includes("wifi") ||
    text.includes("internet") ||
    text.includes("tv") ||
    text.includes("telefon") ||
    text.includes("smart") ||
    text.includes("ecran")
  ) {
    return {
      key: "tech",
      label: "Tehnologie",
      badgeCls: "bg-blue-50 text-[#0d2c5c] border-blue-200",
      dotCls: "bg-blue-500",
    };
  }
  if (
    text.includes("aer") ||
    text.includes("clima") ||
    text.includes("ventil") ||
    text.includes("wind") ||
    text.includes("incalz") ||
    text.includes("caldura")
  ) {
    return {
      key: "comfort",
      label: "Climatizare",
      badgeCls: "bg-[#eef2f7] text-[#0d2c5c] border-[#e1e8f0]",
      dotCls: "bg-[#0d2c5c]",
    };
  }
  if (
    text.includes("baie") ||
    text.includes("dus") ||
    text.includes("cada") ||
    text.includes("uscator") ||
    text.includes("toalet") ||
    text.includes("sampon") ||
    text.includes("sapun") ||
    text.includes("cosmetic")
  ) {
    return {
      key: "wellness",
      label: "Baie",
      badgeCls: "bg-purple-50 text-purple-700 border-purple-200",
      dotCls: "bg-purple-500",
    };
  }
  if (
    text.includes("minibar") ||
    text.includes("frigider") ||
    text.includes("cafea") ||
    text.includes("bar") ||
    text.includes("vin") ||
    text.includes("bautur") ||
    text.includes("drink")
  ) {
    return {
      key: "drinks",
      label: "Minibar",
      badgeCls: "bg-[#f4f6f9] text-[#2a3b52] border-[#e1e8f0]",
      dotCls: "bg-[#6b7c99]",
    };
  }
  if (
    text.includes("vedere") ||
    text.includes("gradin") ||
    text.includes("balcon") ||
    text.includes("terasa") ||
    text.includes("mare") ||
    text.includes("munte") ||
    text.includes("plaja")
  ) {
    return {
      key: "view",
      label: "Vedere și exterior",
      badgeCls: "bg-[#e6f2ea] text-[#1f6b45] border-[#e1e8f0]",
      dotCls: "bg-[#1f6b45]",
    };
  }
  if (
    text.includes("seif") ||
    text.includes("parcare") ||
    text.includes("cheie") ||
    text.includes("secur")
  ) {
    return {
      key: "security",
      label: "Securitate și servicii",
      badgeCls: "bg-indigo-50 text-indigo-700 border-indigo-200",
      dotCls: "bg-indigo-500",
    };
  }
  return {
    key: "general",
    label: "Dotare Cameră",
    badgeCls: "bg-[#f4f6f9] text-[#2a3b52] border-[#e1e8f0]",
    dotCls: "bg-[#6b7c99]",
  };
}

/* ─────────────── POPULAR HOTEL ICONS (QUICK PICKER) ─────────────── */
const POPULAR_HOTEL_ICONS: { label: string; icon: string }[] = [
  { label: "Wi-Fi", icon: "Wifi" },
  { label: "Aer Condiționat", icon: "Wind" },
  { label: "Smart TV", icon: "Tv" },
  { label: "Minibar", icon: "Wine" },
  { label: "Seif", icon: "ShieldCheck" },
  { label: "Espressor", icon: "Coffee" },
  { label: "Baie Privată", icon: "Bath" },
  { label: "Vedere Grădină", icon: "Trees" },
  { label: "Cosmetice", icon: "Sparkles" },
  { label: "Telefon", icon: "Phone" },
  { label: "Parcare", icon: "Car" },
  { label: "Bucătărie", icon: "Utensils" },
  { label: "Șemineu", icon: "Flame" },
  { label: "Smart Lock", icon: "KeyRound" },
  { label: "Vedere Mare", icon: "Waves" },
  { label: "Terasă", icon: "Sun" },
];

/* ─────────────── PREDEFINED FACILITY SUGGESTIONS ─────────────── */
const FACILITY_SUGGESTIONS = [
  {
    name: "Wi-Fi Gratuit de Mare Viteză",
    icon: "Wifi",
    desc: "Internet wireless fibră optică nelimitat în cameră și pe terasă",
  },
  {
    name: "Aer Condiționat Digital",
    icon: "Wind",
    desc: "Climatizare individuală silențioasă cu telecomandă și control precis",
  },
  {
    name: "Smart TV 4K Ultra HD",
    icon: "Tv",
    desc: "Televizor plat cu aplicații de streaming Netflix, YouTube și canale HD",
  },
  {
    name: "Minibar Artizanal",
    icon: "Wine",
    desc: "Selecție de băuturi răcoritoare, sucuri naturale și vinuri alese",
  },
  {
    name: "Seif Electronic pentru Laptop",
    icon: "ShieldCheck",
    desc: "Seif digital securizat cu cifru electronic pentru obiecte de valoare",
  },
  {
    name: "Cosmetice Hoteliere Bio",
    icon: "Sparkles",
    desc: "Set de baie artizanal: șampon organic, gel de duș și loțiune hidratantă",
  },
  {
    name: "Uscător de Păr Profesional",
    icon: "Sparkles",
    desc: "Uscător de păr de înaltă performanță inclus în fiecare baie",
  },
  {
    name: "Aparat Cafea Nespresso",
    icon: "Coffee",
    desc: "Espressor de cafea cu set de capsule oferite din partea casei",
  },
  {
    name: "Balcon Privat cu Vedere",
    icon: "Sun",
    desc: "Balcon privat mobilat cu măsuță și scaune pentru relaxare în aer liber",
  },
];

/* ─────────────── MODERN ICON PICKER COMPONENT ─────────────── */
function IconPicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (val: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = query.toLowerCase().replace(/[\s_-]+/g, "").trim();
    const base = q
      ? ICON_LIBRARY.filter((i) => i.name.toLowerCase().includes(q))
      : ICON_LIBRARY;
    return base.slice(0, 96);
  }, [query]);

  const selected = resolveIcon(value);

  return (
    <div className="space-y-3">
      {/* QUICK PRESETS ROW */}
      <div>
        <span className="block text-[11px] font-bold uppercase tracking-wider text-[#6b7c99] mb-1.5">
          Selectare Rapidă (Cele mai populare dotări hoteliere)
        </span>
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
          {POPULAR_HOTEL_ICONS.map((p) => {
            const isPicked =
              value.toLowerCase() === p.icon.toLowerCase() ||
              value.toLowerCase() === p.label.toLowerCase();
            const IconComp = resolveIcon(p.icon)?.icon ?? Sparkles;

            return (
              <button
                type="button"
                key={p.icon}
                onClick={() => onChange(p.icon)}
                className={`flex flex-col items-center justify-center gap-1 rounded-xl p-2 text-center transition-all ${
                  isPicked
                    ? "bg-[#0d2c5c] text-white shadow-sm ring-2 ring-[#0d2c5c]"
                    : "border border-[#e1e8f0] bg-[#f8fafd] text-[#0d2c5c] hover:bg-white hover:border-[#cbd5e1]"
                }`}
                title={p.label}
              >
                <IconComp size={16} />
                <span className="text-[10px] font-semibold truncate w-full">
                  {p.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* FULL ICON PICKER DROPDOWN / SEARCH */}
      <div className="relative">
        <div
          onClick={() => setIsOpen(!isOpen)}
          className={`${inputCls} flex cursor-pointer items-center justify-between hover:border-[#0d2c5c]`}
        >
          {selected ? (
            <div className="flex items-center gap-2">
              {(() => {
                const Comp = selected.icon;
                return (
                  <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#f4f6f9] text-[#2a3b52]">
                    <Comp size={14} />
                  </span>
                );
              })()}
              <span className="text-sm font-semibold text-[#0d2c5c]">
                {selected.name}
              </span>
            </div>
          ) : (
            <span className="text-sm text-[#6b7c99]">
              Caută o altă iconiță (ex: wifi, tv, coffee, sun)…
            </span>
          )}
          <span className="text-xs font-semibold text-[#0d2c5c] underline">
            {isOpen ? "Închide" : "Explorează toate iconițele"}
          </span>
        </div>

        {isOpen && (
          <div className="absolute z-50 mt-1.5 w-full overflow-hidden rounded-2xl border border-[#cbd5e1] bg-white shadow-2xl">
            <div className="border-b border-[#e1e8f0] p-2.5 bg-[#f8fafd]">
              <div className="flex items-center gap-2 rounded-xl bg-white px-3 py-1.5 border border-[#cbd5e1]">
                <Search size={14} className="text-[#6b7c99]" />
                <input
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={`Caută în ${ICON_LIBRARY.length} de iconițe Lucide…`}
                  className="w-full bg-transparent text-xs text-[#0d2c5c] outline-none"
                />
              </div>
            </div>

            <div className="grid max-h-56 grid-cols-4 sm:grid-cols-6 gap-1.5 overflow-y-auto p-2">
              {filtered.map((item) => {
                const IconComp = item.icon;
                const isSelected = value.toLowerCase() === item.name.toLowerCase();
                return (
                  <button
                    type="button"
                    key={item.name}
                    title={item.name}
                    onClick={() => {
                      onChange(item.name);
                      setIsOpen(false);
                    }}
                    className={`flex flex-col items-center gap-1 rounded-xl p-2 text-[10px] transition-colors ${
                      isSelected
                        ? "bg-[#0d2c5c] text-white"
                        : "text-[#2a3b52] hover:bg-[#f4f6f9]"
                    }`}
                  >
                    <IconComp size={16} />
                    <span className="w-full truncate text-center">
                      {item.name}
                    </span>
                    {isSelected && <Check size={10} />}
                  </button>
                );
              })}
              {filtered.length === 0 && (
                <span className="col-span-full p-4 text-center text-xs text-[#6b7c99]">
                  Nicio iconiță găsită pentru căutarea ta.
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ─────────────── MAIN NOMENCLATURE TAB ─────────────── */
export default function NomenclatureTab() {
  useAdminLiveSync({
    topic: "nomenclature",
    onSync: () => void loadData(true),
  });
  const { toast } = useToast();

  const [items, setItems] = useState<any[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);

  // View Mode: grid or list
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");

  // Filter & Search
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

  // Modal State
  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<any | null>(null);
  const [form, setForm] = useState<{
    name: string;
    icon: string;
    description: string;
  }>({
    name: "",
    icon: "",
    description: "",
  });
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<any | null>(null);

  const loadData = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const [facs, fetchedRooms] = await Promise.all([
        get<unknown>("/rooms/facilities"),
        get<unknown>("/rooms"),
      ]);
      setItems(list<any>(facs));
      setRooms(Array.isArray(fetchedRooms) ? (fetchedRooms as Room[]) : []);
    } catch (e) {
      toast(errMsg(e), "error");
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  // Filtered facilities
  const filtered = useMemo(() => {
    return items.filter((it) => {
      const q = query.toLowerCase().trim();
      const cat = getCategoryInfo(it.name, it.icon);

      if (categoryFilter !== "all" && cat.key !== categoryFilter) {
        return false;
      }

      if (!q) return true;
      return (
        it.name?.toLowerCase().includes(q) ||
        it.description?.toLowerCase().includes(q) ||
        cat.label.toLowerCase().includes(q)
      );
    });
  }, [items, query, categoryFilter]);

  const paged = usePaged(filtered, 9);

  // Stats calculation
  const stats = useMemo(() => {
    const total = items.length;
    let assignedCount = 0;

    items.forEach((item) => {
      const isAssigned = rooms.some((r) =>
        r.facilities?.some((f: { id: number | string }) => f.id === item.id),
      );
      if (isAssigned) assignedCount++;
    });

    const techCount = items.filter(
      (i) => getCategoryInfo(i.name, i.icon).key === "tech",
    ).length;
    const comfortCount = items.filter((i) => {
      const k = getCategoryInfo(i.name, i.icon).key;
      return k === "comfort" || k === "wellness";
    }).length;

    return { total, assignedCount, techCount, comfortCount };
  }, [items, rooms]);

  const openCreate = () => {
    setEditTarget(null);
    setForm({
      name: "",
      icon: "Wifi",
      description: "",
    });
    setFormOpen(true);
  };

  const openEdit = (item: any) => {
    setEditTarget(item);
    setForm({
      name: item.name || "",
      icon: item.icon || "Wifi",
      description: item.description || "",
    });
    setFormOpen(true);
  };

  const handleApplySuggestion = (s: { name: string; icon: string; desc: string }) => {
    setForm({
      name: s.name,
      icon: s.icon,
      description: s.desc,
    });
  };

  const submit = async () => {
    if (!form.name.trim()) {
      toast("Numele facilității este obligatoriu.", "error");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        icon: form.icon.trim() || null,
        description: form.description.trim() || null,
      };

      if (editTarget) {
        await patch(`/rooms/facilities/${editTarget.id}`, payload);
        toast(`Facilitatea "${payload.name}" a fost actualizată.`, "success");
      } else {
        await post("/rooms/facilities", payload);
        toast(`Facilitatea "${payload.name}" a fost adăugată cu succes.`, "success");
      }

      setFormOpen(false);
      await loadData();
    } catch (e) {
      toast(errMsg(e), "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await del(`/rooms/facilities/${deleteTarget.id}`);
      toast(`Facilitatea "${deleteTarget.name}" a fost ștearsă.`, "success");
      setDeleteTarget(null);
      await loadData();
    } catch (e) {
      toast(errMsg(e), "error");
    }
  };

  return (
    <div className="w-full space-y-6">
      {/* SECTION HEADER WITH LIVE BADGE */}
      <SectionHeader
        eyebrow="Dotări și facilități"
        title="Nomenclator și facilități camere"
        description="Configurează dotările afișate pe paginile camerelor, iconițele asociate și acoperirea pe categorii de cazare."
        action={
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0d2c5c] px-5 py-2.5 text-[11.5px] font-extrabold text-white shadow-xs transition hover:bg-[#133b78] cursor-pointer"
          >
            <Plus size={15} /> Adaugă facilitate
          </button>
        }
      />

      {/* TOP KPI OVERVIEW CARDS */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { key: "all", label: "Total dotări", value: String(stats.total), hint: "Facilități disponibile", icon: Tag, bar: "bg-[#0d2c5c]", iconCls: "bg-slate-100 border-slate-200/70 text-[#0d2c5c]", valCls: "text-[#0d2c5c]", ring: "border-[#0d2c5c]/50 ring-4 ring-[#0d2c5c]/8" },
          { key: null, label: "Atribuite în camere", value: `${stats.assignedCount}/${stats.total}`, hint: "Afișate activ pe site", icon: CheckCircle2, bar: "bg-gradient-to-r from-emerald-500 to-teal-500", iconCls: "bg-emerald-50 border-emerald-200/80 text-emerald-700", valCls: "text-emerald-700", ring: "" },
          { key: "tech", label: "Tehnologie", value: String(stats.techCount), hint: "Wi-Fi, TV, Smart Lock", icon: Sparkles, bar: "bg-gradient-to-r from-blue-500 to-indigo-500", iconCls: "bg-indigo-50 border-indigo-200/80 text-indigo-700", valCls: "text-indigo-700", ring: "border-indigo-400/80 ring-4 ring-indigo-500/10" },
          { key: "comfort", label: "Confort și baie", value: String(stats.comfortCount), hint: "Climatizare și wellness", icon: Hotel, bar: "bg-gradient-to-r from-sky-500 to-cyan-500", iconCls: "bg-sky-50 border-sky-200/80 text-sky-700", valCls: "text-sky-700", ring: "border-sky-400/80 ring-4 ring-sky-500/10" },
        ].map((k) => {
          const Icon = k.icon;
          const active = k.key !== null && categoryFilter === k.key;
          const cardEl = (
            <Card className={`relative overflow-hidden transition-all h-full ${active ? k.ring : "hover:border-slate-300"}`}>
              <div className={`h-1 w-full ${k.bar}`} />
              <div className="p-4 sm:p-5 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <span className="block text-[10.5px] font-extrabold uppercase tracking-wider text-slate-400 truncate">
                    {k.label}
                  </span>
                  <p className={`!font-['Plus_Jakarta_Sans',sans-serif] mt-2 text-[28px] font-extrabold leading-none tabular-nums ${k.valCls}`}>
                    {k.value}
                  </p>
                  <span className="mt-1.5 block text-[11.5px] text-slate-500 truncate">{k.hint}</span>
                </div>
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${k.iconCls}`}>
                  <Icon size={18} />
                </span>
              </div>
            </Card>
          );
          if (k.key === null) return <div key={k.label}>{cardEl}</div>;
          return (
            <button key={k.label} type="button" onClick={() => setCategoryFilter(active && k.key !== "all" ? "all" : k.key!)} className="text-left cursor-pointer w-full">
              {cardEl}
            </button>
          );
        })}
      </div>

      {/* UNIFIED WORKSPACE CARD */}
      <Card className="p-6 sm:p-7 space-y-5">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[18px] font-extrabold text-slate-900">
                Catalog facilități
              </h3>
              <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 border border-indigo-200/80 text-[11px] font-extrabold text-indigo-700 tabular-nums">
                {filtered.length}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
              <div className="relative w-full sm:w-72">
                <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Caută facilitate (Wi-Fi, AC, Minibar)..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pl-9 pr-8 text-[12.5px] font-medium text-slate-800 placeholder:text-slate-400 focus:border-[#0d2c5c] focus:bg-white focus:outline-none transition"
                />
                {query && (
                  <button onClick={() => setQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer">
                    ×
                  </button>
                )}
              </div>

              <div className="inline-flex items-center gap-1 rounded-xl border border-slate-200/80 bg-slate-100/90 p-1 shrink-0 self-end sm:self-auto">
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                    viewMode === "grid" ? "bg-white text-slate-900 shadow-xs" : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  <LayoutGrid size={13} /> Carduri
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("table")}
                  className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                    viewMode === "table" ? "bg-white text-slate-900 shadow-xs" : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  <List size={13} /> Tabel
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {[
              { key: "all", label: `Toate (${items.length})`, dot: "bg-[#0d2c5c]", active: "bg-[#0d2c5c] text-white border-[#0d2c5c]" },
              { key: "tech", label: "Tehnologie", dot: "bg-indigo-500", active: "bg-indigo-600 text-white border-indigo-600" },
              { key: "comfort", label: "Climatizare", dot: "bg-sky-500", active: "bg-sky-600 text-white border-sky-600" },
              { key: "wellness", label: "Baie", dot: "bg-purple-500", active: "bg-purple-600 text-white border-purple-600" },
              { key: "drinks", label: "Mini-bar", dot: "bg-orange-500", active: "bg-orange-500 text-white border-orange-500" },
              { key: "view", label: "Vedere și terasă", dot: "bg-emerald-500", active: "bg-emerald-600 text-white border-emerald-600" },
            ].map((cat) => {
              const isAct = categoryFilter === cat.key;
              return (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => setCategoryFilter(cat.key)}
                  className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-[12px] font-bold transition cursor-pointer ${
                    isAct ? `${cat.active} shadow-xs` : "bg-white text-slate-600 border-slate-200/90 hover:bg-slate-50"
                  }`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${isAct ? "bg-white" : cat.dot}`} />
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* CONTENT: LOADING / EMPTY / GRID / TABLE */}
        {loading ? (
          <TableSkeleton rows={5} />
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-10 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 border border-indigo-200/80 mb-3">
              <Sparkles size={22} />
            </div>
            <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-base font-extrabold text-slate-900">
              Nicio facilitate găsită
            </h3>
            <p className="mt-1 text-xs text-slate-500 max-w-sm mx-auto">
              {query
                ? `Nicio dotare nu corespunde căutării "${query}". Încearcă un alt termen.`
                : "Nu există facilități configurate în această categorie."}
            </p>
            <button
              type="button"
              onClick={openCreate}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#0d2c5c] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#133b78] cursor-pointer"
            >
              <Plus size={14} /> Adaugă prima facilitate
            </button>
          </div>
        ) : viewMode === "grid" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {paged.slice.map((item) => {
              const cat = getCategoryInfo(item.name, item.icon);
              const assignedRooms = rooms.filter((r) =>
                r.facilities?.some((f: { id: number | string }) => f.id === item.id),
              );
              const allRoomsAssigned = rooms.length > 0 && assignedRooms.length === rooms.length;

              return (
                <div
                  key={item.id}
                  className="group relative flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 sm:h-[218px] transition-all duration-200 hover:border-slate-300 hover:shadow-[0_12px_30px_rgba(13,44,92,0.07)]"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <FacilityIconBadge name={item.icon} size="md" />
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => openEdit(item)}
                          className="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-indigo-50 hover:border-indigo-200 hover:text-[#0d2c5c] transition cursor-pointer"
                          title="Editează facilitatea"
                        >
                          <Pencil size={13} />
                        </button>
                        <button
                          onClick={() => setDeleteTarget(item)}
                          className="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-400 hover:bg-rose-50 hover:border-rose-200 hover:text-rose-600 transition cursor-pointer"
                          title="Șterge facilitatea"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <h4 className="!font-['Plus_Jakarta_Sans',sans-serif] truncate text-[15px] font-extrabold text-slate-900 leading-snug" title={item.name}>
                        {item.name}
                      </h4>
                    </div>

                    <span className={`mt-1.5 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10.5px] font-bold ${cat.badgeCls}`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${cat.dotCls}`} />
                      {cat.label}
                    </span>

                    <p className="mt-2.5 text-[12.5px] leading-relaxed text-slate-500 line-clamp-2">
                      {item.description || <span className="text-slate-400">Fără descriere detaliată</span>}
                    </p>
                  </div>

                  <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between text-[11.5px]">
                    <div className="flex items-center gap-1.5 text-slate-500 truncate">
                      <Bed size={13} className="text-slate-400 shrink-0" />
                      {allRoomsAssigned ? (
                        <span className="font-bold text-emerald-700 truncate">Toate camerele ({rooms.length})</span>
                      ) : assignedRooms.length > 0 ? (
                        <span className="truncate">
                          În <strong className="text-slate-800">{assignedRooms.length}</strong> tipuri de camere
                        </span>
                      ) : (
                        <span className="text-slate-400">Neatribuită încă</span>
                      )}
                    </div>
                    <span className="text-[10.5px] font-mono font-bold text-slate-400 shrink-0">#{item.id}</span>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[12.5px]">
              <thead>
                <tr className="border-b border-slate-200/80 text-[10.5px] font-extrabold uppercase tracking-wider text-slate-500">
                  <th className="py-3 pr-4">Dotare</th>
                  <th className="py-3 px-4">Categorie</th>
                  <th className="py-3 px-4">Descriere</th>
                  <th className="py-3 px-4">Acoperire camere</th>
                  <th className="py-3 pl-4 text-right">Acțiuni</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paged.slice.map((item) => {
                  const cat = getCategoryInfo(item.name, item.icon);
                  const assignedRooms = rooms.filter((r) =>
                    r.facilities?.some((f: { id: number | string }) => f.id === item.id),
                  );
                  const allRoomsAssigned = rooms.length > 0 && assignedRooms.length === rooms.length;

                  return (
                    <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 pr-4">
                        <div className="flex items-center gap-3">
                          <FacilityIconBadge name={item.icon} size="sm" />
                          <span className="font-bold text-slate-900 text-[13.5px]">{item.name}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10.5px] font-bold ${cat.badgeCls}`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${cat.dotCls}`} />
                          {cat.label}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-500 max-w-xs truncate">
                        {item.description || <span className="text-slate-300">—</span>}
                      </td>
                      <td className="py-3.5 px-4">
                        {allRoomsAssigned ? (
                          <span className="inline-flex items-center rounded-full border border-emerald-200/80 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                            Toate camerele ({rooms.length})
                          </span>
                        ) : assignedRooms.length > 0 ? (
                          <span className="text-[12px] font-bold text-slate-700">{assignedRooms.length} tipuri de camere</span>
                        ) : (
                          <span className="text-[11.5px] text-slate-400">Neatribuită</span>
                        )}
                      </td>
                      <td className="py-3.5 pl-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button onClick={() => openEdit(item)} className="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-indigo-50 hover:border-indigo-200 hover:text-[#0d2c5c] transition cursor-pointer" title="Editează">
                            <Pencil size={13} />
                          </button>
                          <button onClick={() => setDeleteTarget(item)} className="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-400 hover:bg-rose-50 hover:border-rose-200 hover:text-rose-600 transition cursor-pointer" title="Șterge">
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        {filtered.length > 0 && (
          <div className="mt-4 -mx-5 -mb-5 sm:-mx-6 sm:-mb-6">
            <Pagination
              page={paged.page}
              pages={paged.pages}
              total={paged.total}
              perPage={paged.perPage}
              onPage={paged.setPage}
              onPerPageChange={paged.setPerPage}
              perPageOptions={[9, 18, 36]}
            />
          </div>
        )}
      </Card>

      {/* ─────────────── MODAL CREARE / EDITARE ─────────────── */}
      <Modal
        open={formOpen}
        width="max-w-2xl"
        title={
          editTarget
            ? `Editează facilitatea: ${editTarget.name}`
            : "Adaugă o facilitate nouă"
        }
        onClose={() => setFormOpen(false)}
      >
        <div className="space-y-5">
          {/* LIVE PREVIEW CARD */}
          <div className="rounded-2xl border border-[#c7dcf2] bg-[#f4f9ff] p-4">
            <span className="block text-[11px] font-bold text-[#0369a1] mb-2">
              Previzualizare live în interfața oaspeților
            </span>
            <div className="flex items-center gap-3.5">
              <FacilityIconBadge name={form.icon} size="md" />
              <div>
                <h5 className="text-[14.5px] font-bold text-[#081c3b] m-0">
                  {form.name.trim() || "Numele facilității…"}
                </h5>
                <p className="text-[12px] text-slate-500 line-clamp-1 m-0 mt-0.5">
                  {form.description.trim() || "Descrierea va apărea aici…"}
                </p>
              </div>
            </div>
          </div>

          {/* PREDEFINED HOTEL SUGGESTION CHIPS (ONLY ON CREATE) */}
          {!editTarget && (
            <div>
              <span className="block text-xs font-semibold text-slate-600 mb-2">
                Preseturi rapide Hotel Radu (click pentru completare automată):
              </span>
              <div className="flex flex-wrap gap-2">
                {FACILITY_SUGGESTIONS.map((s) => (
                  <button
                    type="button"
                    key={s.name}
                    onClick={() => handleApplySuggestion(s)}
                    className="rounded-xl border border-[#d2e3f5] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#081c3b] hover:border-[#0284c7] hover:bg-[#eef6ff] hover:text-[#0369a1] transition-colors cursor-pointer"
                  >
                    + {s.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* NAME FIELD */}
          <Field label="Nume facilitate">
            <input
              className={inputCls}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="ex: Wi-Fi gratuit de mare viteză, Aer condiționat, Minibar"
            />
          </Field>

          {/* ICON PICKER */}
          <Field label="Iconiță vizuală">
            <IconPicker
              value={form.icon}
              onChange={(val) => setForm({ ...form, icon: val })}
            />
          </Field>

          {/* DESCRIPTION FIELD */}
          <Field label="Descriere pentru oaspeți (opțional)">
            <textarea
              className={`${inputCls} min-h-[80px] resize-y`}
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              placeholder="Descrie pe scurt beneficiul pentru oaspete (ex: Internet wireless nelimitat în cameră și balcon)…"
            />
          </Field>
        </div>

        <div className="mt-6 flex justify-end gap-2.5 border-t border-[#e5eef8] pt-4">
          <Button variant="ghost" onClick={() => setFormOpen(false)}>
            Renunță
          </Button>
          <Button disabled={saving} onClick={() => void submit()}>
            {saving
              ? "Se salvează…"
              : editTarget
              ? "Salvează modificările"
              : "Adaugă facilitatea"}
          </Button>
        </div>
      </Modal>

      {/* ─────────────── MODAL CONFIRMARE ȘTERGERE ─────────────── */}
      <Modal
        open={Boolean(deleteTarget)}
        title="Confirmare Ștergere Facilitate"
        onClose={() => setDeleteTarget(null)}
      >
        <div className="space-y-3">
          <p className="text-[13px] text-[#2a3b52]">
            Ești sigur că dorești să elimini facilitatea{" "}
            <strong className="text-[#0d2c5c]">{deleteTarget?.name}</strong> din
            nomenclator?
          </p>
          <p className="text-[11.5px] text-[#6b7c99]">
            Această acțiune o va deconecta automat de la toate camerele în care
            era afișată.
          </p>
        </div>
        <div className="mt-5 flex justify-end gap-2 border-t border-[#eef2f7] pt-4">
          <Button variant="ghost" onClick={() => setDeleteTarget(null)}>
            Anulează
          </Button>
          <Button variant="danger" onClick={() => void handleDelete()}>
            Șterge definitiv
          </Button>
        </div>
      </Modal>
    </div>
  );
}

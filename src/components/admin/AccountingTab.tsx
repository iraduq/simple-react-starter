import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  Archive,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Code2,
  Copy,
  Download,
  FileCode2,
  FileJson,
  FileSpreadsheet,
  FileText,
  ReceiptText,
  RefreshCw,
  Scale,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import { apiFetch } from "../../lib/api";
import {
  downloadAdminFile,
  downloadBookingInvoicePdf,
  fetchAdminText,
} from "../../lib/admin";
import { humanizeError } from "../../lib/errorMessages";
import { useToast } from "../Toast";
import { useAdminLiveSync } from "../../context/AdminLiveSyncContext";
import { Card, GhostButton, SectionHeader } from "./ui";

interface AccountingPeriod {
  scope?: "all" | "year" | "quarter" | "month";
  year: number;
  month: number;
  quarter?: number;
  label: string;
  slug?: string;
  basis: "stay" | "issue";
  status_filter: string;
}

interface AccountingCompany {
  name: string;
  cui: string;
  reg_com: string;
  address: string;
  iban: string;
  bank: string;
  email: string;
  phone: string;
  invoice_series: string;
  currency: string;
  vat_rate_percent: number;
}

interface AccountingSummary {
  total_documents: number;
  fiscal_documents: number;
  paid_count: number;
  storno_count: number;
  unpaid_count: number;
  cancelled_count: number;
  taxable_net_ron: number;
  vat_collected_ron: number;
  net_fiscal_revenue_ron: number;
  gross_collected_ron: number;
  total_refunded_ron: number;
  total_unpaid_ron: number;
  accommodation_gross_ron: number;
  extras_gross_ron: number;
  vip_discounts_ron: number;
  coupon_discounts_ron: number;
  total_discounts_ron: number;
}

interface VatBucket {
  vat_rate_percent: number;
  documents_count: number;
  taxable_net: number;
  vat_amount: number;
  gross_total: number;
}

interface ComplianceCheck {
  id: string;
  title: string;
  law_ref: string;
  status: "ok" | "warning";
  passed: number;
  total: number;
  detail: string;
}

interface AvailableMonth {
  year: number;
  month: number;
  label: string;
}

interface AccountingRow {
  source_type?: "booking" | "order" | "beach";
  booking_id: string;
  booking_code: string;
  invoice_no: string;
  doc_type: "FACTURA" | "STORNO" | "PROFORMA" | "ANULAT";
  doc_type_label: string;
  ubl_type_code: string;
  accounting_status: "paid" | "refunded" | "unpaid" | "cancelled";
  booking_status: string;
  payment_status: string;
  issue_date: string;
  check_in: string | null;
  check_out: string | null;
  nights: number;
  guest_name: string;
  guest_email: string;
  guest_phone: string;
  guest_trace_code: string | null;
  room_title: string;
  channel: string;
  rate_plan_code: string;
  rate_plan_label: string;
  payment_method: string;
  stripe_payment_intent_id: string | null;
  stripe_session_id: string | null;
  accommodation_gross: number;
  extras_gross: number;
  vat_rate_percent: number;
  net_amount: number;
  vat_amount: number;
  gross_amount: number;
  vip_tier: string | null;
  vip_percent: number;
  vip_discount_ron: number;
  coupon_code: string | null;
  coupon_discount_ron: number;
  total_discounts_ron: number;
  hg_237_checkin_ok: boolean;
  hg_237_status?: "ok" | "scheduled" | "pending";
  art_319_ok: boolean;
  oug_34_ok: boolean;
  efactura_ready: boolean;
}

interface MonthlyRegisterResponse {
  period: AccountingPeriod;
  company: AccountingCompany;
  summary: AccountingSummary;
  vat_breakdown: VatBucket[];
  compliance: {
    overall_score_percent: number;
    checks: ComplianceCheck[];
  };
  available_months: AvailableMonth[];
  rows: AccountingRow[];
  generated_at: string;
}

type StatusFilter = "all" | "fiscal" | "paid" | "refunded" | "unpaid" | "cancelled";

const STATUS_FILTER_OPTIONS: { key: StatusFilter; label: string }[] = [
  { key: "all", label: "Toate" },
  { key: "fiscal", label: "Fiscale (380+381)" },
  { key: "paid", label: "Achitate" },
  { key: "refunded", label: "Storno" },
  { key: "unpaid", label: "Proforme" },
  { key: "cancelled", label: "Anulate" },
];

const RO_MONTHS_SHORT = [
  "Ian", "Feb", "Mar", "Apr", "Mai", "Iun",
  "Iul", "Aug", "Sep", "Oct", "Nov", "Dec",
] as const;

const RO_MONTHS_FULL = [
  "Ianuarie", "Februarie", "Martie", "Aprilie", "Mai", "Iunie",
  "Iulie", "August", "Septembrie", "Octombrie", "Noiembrie", "Decembrie",
] as const;

const QUARTER_OPTIONS = [
  { q: 1, label: "T1", range: "Ian–Mar" },
  { q: 2, label: "T2", range: "Apr–Iun" },
  { q: 3, label: "T3", range: "Iul–Sep" },
  { q: 4, label: "T4", range: "Oct–Dec" },
] as const;

function fmtRon(n: number): string {
  return `${new Intl.NumberFormat("ro-RO", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n)} RON`;
}

function fmtShortDate(iso: string | null): string {
  if (!iso) return "—";
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return iso;
  return `${m[3]}.${m[2]}.${m[1]}`;
}

export default function AccountingTab() {
  const { toast } = useToast();
  const now = new Date();
  const [scope, setScope] = useState<"all" | "year" | "quarter" | "month">("all");
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [quarter, setQuarter] = useState<number>(Math.floor(now.getMonth() / 3) + 1);
  const [pickerYear, setPickerYear] = useState(now.getFullYear());
  const [basis, setBasis] = useState<"stay" | "issue">("stay");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [exportingKey, setExportingKey] = useState<string | null>(null);
  const [data, setData] = useState<MonthlyRegisterResponse | null>(null);
  const [periodMenuOpen, setPeriodMenuOpen] = useState(false);
  const periodMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!periodMenuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (
        periodMenuRef.current &&
        !periodMenuRef.current.contains(e.target as Node)
      ) {
        setPeriodMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPeriodMenuOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [periodMenuOpen]);

  const [xmlModal, setXmlModal] = useState<{
    open: boolean;
    loading: boolean;
    invoiceNo: string;
    bookingId: string;
    content: string;
  }>({
    open: false,
    loading: false,
    invoiceNo: "",
    bookingId: "",
    content: "",
  });
  const [copiedXml, setCopiedXml] = useState(false);

  const loadRegister = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      try {
        const qs = new URLSearchParams({
          scope,
          year: String(year),
          month: String(month),
          quarter: String(quarter),
          status_filter: statusFilter,
          basis,
        });
        const res = await apiFetch<MonthlyRegisterResponse>(
          `/api/accounting/monthly-register?${qs.toString()}`,
        );
        setData(res);
      } catch (err) {
        toast(humanizeError(err).message, "error");
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [scope, year, month, quarter, statusFilter, basis, toast],
  );

  useEffect(() => {
    void loadRegister();
  }, [loadRegister]);

  useAdminLiveSync({
    topic: "bookings",
    refetchOnFocus: false,
    onSync: () => void loadRegister(true),
  });

  const shiftPeriod = (delta: number) => {
    if (scope === "year") {
      const nextY = Math.max(2020, Math.min(2040, year + delta));
      setYear(nextY);
      setPickerYear(nextY);
      return;
    }
    if (scope === "quarter") {
      const totalQ = year * 4 + (quarter - 1) + delta;
      const nextY = Math.max(2020, Math.min(2040, Math.floor(totalQ / 4)));
      const nextQ = ((totalQ % 4) + 4) % 4 + 1;
      setYear(nextY);
      setPickerYear(nextY);
      setQuarter(nextQ);
      return;
    }
    const d = new Date(year, month - 1 + delta, 1);
    setYear(d.getFullYear());
    setPickerYear(d.getFullYear());
    setMonth(d.getMonth() + 1);
  };

  const activeMonthsSet = useMemo(() => {
    const s = new Set<string>();
    for (const m of data?.available_months ?? []) {
      s.add(`${m.year}-${m.month}`);
    }
    return s;
  }, [data?.available_months]);

  const activeYearsSet = useMemo(() => {
    const s = new Set<number>();
    for (const m of data?.available_months ?? []) {
      s.add(m.year);
    }
    return s;
  }, [data?.available_months]);

  const triggerLabel =
    scope === "all"
      ? "Toată perioada (Cumulat)"
      : scope === "year"
        ? `Anul ${year} (Cumulat)`
        : scope === "quarter"
          ? `Trimestrul T${quarter} · ${year}`
          : `${RO_MONTHS_FULL[month - 1] ?? month} ${year}`;

  const handleExport = async (
    kind: "csv" | "pdf" | "efactura-zip" | "saft-json",
  ) => {
    setExportingKey(kind);
    try {
      const qs = new URLSearchParams({
        scope,
        year: String(year),
        month: String(month),
        quarter: String(quarter),
        status_filter: statusFilter,
        basis,
      });
      const slug =
        scope === "all"
          ? "Toata_Perioada"
          : scope === "year"
            ? String(year)
            : scope === "quarter"
              ? `${year}-T${quarter}`
              : `${year}-${String(month).padStart(2, "0")}`;
      const map = {
        csv: {
          path: `/api/accounting/export/csv?${qs.toString()}`,
          file: `Jurnal_Vanzari_HotelRadu_${slug}.csv`,
          ok: "Jurnalul de Vânzări CSV (Excel) a fost descărcat.",
        },
        pdf: {
          path: `/api/accounting/export/pdf?${qs.toString()}`,
          file: `Raport_Contabil_HotelRadu_${slug}.pdf`,
          ok: "Raportul Contabil PDF (A4 Landscape) a fost descărcat.",
        },
        "efactura-zip": {
          path: `/api/accounting/export/efactura-zip?scope=${scope}&year=${year}&month=${month}&quarter=${quarter}&basis=${basis}`,
          file: `eFactura_RO_CIUS_HotelRadu_${slug}.zip`,
          ok: "Arhiva ZIP cu XML-urile ANAF e-Factura RO_CIUS a fost descărcată.",
        },
        "saft-json": {
          path: `/api/accounting/export/saft-json?${qs.toString()}`,
          file: `Audit_Contabil_SAFT_HotelRadu_${slug}.json`,
          ok: "Pachetul JSON de audit contabil SAF-T (D406) a fost descărcat.",
        },
      }[kind];

      await downloadAdminFile(map.path, map.file);
      toast(map.ok, "success");
    } catch (err) {
      toast(humanizeError(err).message, "error");
    } finally {
      setExportingKey(null);
    }
  };

  const handleOpenXmlPreview = async (row: AccountingRow) => {
    if (!row.efactura_ready) return;
    setXmlModal({
      open: true,
      loading: true,
      invoiceNo: row.invoice_no,
      bookingId: row.booking_id,
      content: "",
    });
    setCopiedXml(false);
    try {
      const xmlText = await fetchAdminText(
        `/api/accounting/export/efactura/${encodeURIComponent(row.booking_id)}?download=false`,
      );
      setXmlModal((prev) => ({ ...prev, loading: false, content: xmlText }));
    } catch (err) {
      toast(humanizeError(err).message, "error");
      setXmlModal((prev) => ({ ...prev, open: false, loading: false }));
    }
  };

  const handleDownloadSingleXml = async (row: AccountingRow) => {
    if (!row.efactura_ready) return;
    setExportingKey(`xml-${row.booking_id}`);
    try {
      await downloadAdminFile(
        `/api/accounting/export/efactura/${encodeURIComponent(row.booking_id)}?download=true`,
        `eFactura_${row.invoice_no}.xml`,
      );
      toast(`XML e-Factura ${row.invoice_no} descărcat.`, "success");
    } catch (err) {
      toast(humanizeError(err).message, "error");
    } finally {
      setExportingKey(null);
    }
  };

  const handleDownloadPdf = async (row: AccountingRow) => {
    setExportingKey(`pdf-${row.booking_id}`);
    try {
      await downloadBookingInvoicePdf(row.booking_code, row.invoice_no);
    } catch (err) {
      toast(humanizeError(err).message, "error");
    } finally {
      setExportingKey(null);
    }
  };

  const filteredRows = useMemo(() => {
    const rows = data?.rows ?? [];
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) =>
      [
        r.invoice_no,
        r.booking_code,
        r.guest_name,
        r.guest_email,
        r.room_title,
        r.payment_method,
        r.stripe_payment_intent_id || "",
        r.coupon_code || "",
      ]
        .join(" ")
        .toLowerCase()
        .includes(q),
    );
  }, [data, search]);

  const sm = data?.summary;
  const co = data?.company;
  const complianceScore = data?.compliance.overall_score_percent ?? 0;

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Conformitate legală RO · Cod Fiscal, e-Factura & HG 237/2001"
        title="Contabilitate lunară și e-Factura"
        description="Jurnal de vânzări lunar, defalcare TVA pentru decontul D300, export XML ANAF e-Factura RO_CIUS (UBL 2.1) și raport de conformitate."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {/* Custom Coastal Period Selector (Toată perioada · An · Trimestru · 12 Luni) */}
            <div ref={periodMenuRef} className="relative flex items-center gap-1">
              {scope !== "all" && (
                <button
                  type="button"
                  onClick={() => shiftPeriod(-1)}
                  aria-label="Perioada anterioară"
                  className="grid h-10 w-9 place-items-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:border-[#0284c7] hover:bg-[#eef6ff] hover:text-[#0f2950] transition cursor-pointer shadow-2xs"
                >
                  <ChevronLeft size={15} />
                </button>
              )}

              <button
                type="button"
                aria-haspopup="dialog"
                aria-expanded={periodMenuOpen}
                onClick={() => {
                  setPickerYear(year);
                  setPeriodMenuOpen((v) => !v);
                }}
                className={`inline-flex h-10 min-w-[220px] items-center justify-between gap-2.5 rounded-xl border px-3.5 text-[13px] font-bold transition cursor-pointer shadow-2xs ${
                  periodMenuOpen
                    ? "border-[#0284c7] bg-[#eef6ff] text-[#0f2950] ring-2 ring-[#0284c7]/15"
                    : "border-slate-200 bg-white text-[#0f2950] hover:border-[#0284c7]/60 hover:bg-[#f5f8fc]"
                }`}
              >
                <span className="inline-flex items-center gap-2 truncate">
                  <Calendar size={14} className="shrink-0 text-[#0284c7]" />
                  <span className="truncate">{triggerLabel}</span>
                </span>
                <ChevronDown
                  size={14}
                  className={`shrink-0 text-slate-400 transition-transform duration-150 ${
                    periodMenuOpen ? "rotate-180 text-[#0284c7]" : ""
                  }`}
                />
              </button>

              {scope !== "all" && (
                <button
                  type="button"
                  onClick={() => shiftPeriod(1)}
                  aria-label="Perioada următoare"
                  className="grid h-10 w-9 place-items-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:border-[#0284c7] hover:bg-[#eef6ff] hover:text-[#0f2950] transition cursor-pointer shadow-2xs"
                >
                  <ChevronRight size={15} />
                </button>
              )}

              {periodMenuOpen && (
                <div
                  role="dialog"
                  aria-label="Selector perioadă contabilă"
                  className="absolute right-0 top-12 z-40 w-[320px] sm:w-[440px] overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_24px_56px_-16px_rgba(8,28,59,0.28)]"
                >
                  <div className="flex flex-col sm:flex-row">
                    {/* Left Preset Rail */}
                    <div className="sm:w-[162px] shrink-0 bg-[#f6f9fd] p-2.5 border-b sm:border-b-0 sm:border-r border-slate-100 flex flex-row sm:flex-col gap-1 overflow-x-auto">
                      <div className="hidden sm:block px-2.5 pt-1 pb-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
                        Selecție rapidă
                      </div>
                      {[
                        {
                          key: "all",
                          label: "Toată perioada",
                          active: scope === "all",
                          onClick: () => {
                            setScope("all");
                            setPeriodMenuOpen(false);
                          },
                        },
                        {
                          key: "this_month",
                          label: `${RO_MONTHS_SHORT[now.getMonth()]} ${now.getFullYear()}`,
                          active:
                            scope === "month" &&
                            year === now.getFullYear() &&
                            month === now.getMonth() + 1,
                          onClick: () => {
                            setScope("month");
                            setYear(now.getFullYear());
                            setPickerYear(now.getFullYear());
                            setMonth(now.getMonth() + 1);
                            setPeriodMenuOpen(false);
                          },
                        },
                        {
                          key: "prev_month",
                          label: (() => {
                            const prev = new Date(
                              now.getFullYear(),
                              now.getMonth() - 1,
                              1,
                            );
                            return `${RO_MONTHS_SHORT[prev.getMonth()]} ${prev.getFullYear()}`;
                          })(),
                          active: (() => {
                            const prev = new Date(
                              now.getFullYear(),
                              now.getMonth() - 1,
                              1,
                            );
                            return (
                              scope === "month" &&
                              year === prev.getFullYear() &&
                              month === prev.getMonth() + 1
                            );
                          })(),
                          onClick: () => {
                            const prev = new Date(
                              now.getFullYear(),
                              now.getMonth() - 1,
                              1,
                            );
                            setScope("month");
                            setYear(prev.getFullYear());
                            setPickerYear(prev.getFullYear());
                            setMonth(prev.getMonth() + 1);
                            setPeriodMenuOpen(false);
                          },
                        },
                        {
                          key: "picker_year",
                          label: `Tot anul ${pickerYear}`,
                          active: scope === "year" && year === pickerYear,
                          onClick: () => {
                            setScope("year");
                            setYear(pickerYear);
                            setPeriodMenuOpen(false);
                          },
                        },
                      ].map((preset) => (
                        <button
                          key={preset.key}
                          type="button"
                          onClick={preset.onClick}
                          className={`flex items-center justify-between gap-2 whitespace-nowrap rounded-xl px-2.5 py-2 text-left text-[12.5px] transition cursor-pointer ${
                            preset.active
                              ? "bg-[#0f2950] font-bold text-white shadow-2xs"
                              : "font-semibold text-slate-600 hover:bg-white hover:text-[#0f2950]"
                          }`}
                        >
                          <span>{preset.label}</span>
                          {preset.active && (
                            <Check size={13} className="shrink-0 text-sky-300" />
                          )}
                        </button>
                      ))}
                    </div>

                    {/* Right Calendar Pane: Year + Borderless 12-Month Grid + Quarter Strip */}
                    <div className="flex-1 p-3.5 space-y-3">
                      {/* Year Navigation Header */}
                      <div className="flex items-center justify-between px-1">
                        <button
                          type="button"
                          onClick={() => setPickerYear((y) => Math.max(2020, y - 1))}
                          aria-label="Anul anterior"
                          className="grid h-7 w-7 place-items-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-[#0f2950] transition cursor-pointer"
                        >
                          <ChevronLeft size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setScope("year");
                            setYear(pickerYear);
                            setPeriodMenuOpen(false);
                          }}
                          title={`Selectează tot anul ${pickerYear}`}
                          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[14.5px] font-extrabold tracking-tight text-[#0f2950] hover:bg-[#eef6ff] transition cursor-pointer tabular-nums"
                        >
                          <span>{pickerYear}</span>
                          {activeYearsSet.has(pickerYear) && (
                            <span className="h-1.5 w-1.5 rounded-full bg-[#0284c7]" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => setPickerYear((y) => Math.min(2040, y + 1))}
                          aria-label="Anul următor"
                          className="grid h-7 w-7 place-items-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-[#0f2950] transition cursor-pointer"
                        >
                          <ChevronRight size={16} />
                        </button>
                      </div>

                      {/* Borderless 3x4 Month Grid */}
                      <div className="grid grid-cols-3 gap-1">
                        {RO_MONTHS_SHORT.map((mLabel, idx) => {
                          const mNum = idx + 1;
                          const active =
                            scope === "month" &&
                            year === pickerYear &&
                            month === mNum;
                          const hasActivity = activeMonthsSet.has(
                            `${pickerYear}-${mNum}`,
                          );
                          return (
                            <button
                              key={mNum}
                              type="button"
                              onClick={() => {
                                setScope("month");
                                setYear(pickerYear);
                                setMonth(mNum);
                                setPeriodMenuOpen(false);
                              }}
                              className={`flex flex-col items-center justify-center rounded-xl py-2 text-[12.5px] transition cursor-pointer ${
                                active
                                  ? "bg-[#0f2950] font-bold text-white shadow-2xs"
                                  : hasActivity
                                    ? "bg-[#eef6ff]/75 font-bold text-[#0f2950] hover:bg-[#dceeff]"
                                    : "font-medium text-slate-500 hover:bg-slate-100/80 hover:text-[#0f2950]"
                              }`}
                            >
                              <span>{mLabel}</span>
                              <span
                                className={`mt-0.5 h-1 w-1 rounded-full ${
                                  hasActivity
                                    ? active
                                      ? "bg-sky-300"
                                      : "bg-[#0284c7]"
                                    : "bg-transparent"
                                }`}
                              />
                            </button>
                          );
                        })}
                      </div>

                      {/* Single Segmented Quarter Strip */}
                      <div className="border-t border-slate-100 pt-2.5 flex items-center justify-between gap-2">
                        <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400">
                          Trimestru
                        </span>
                        <div className="inline-flex items-center rounded-xl bg-slate-100/80 p-0.5">
                          {QUARTER_OPTIONS.map((item) => {
                            const active =
                              scope === "quarter" &&
                              year === pickerYear &&
                              quarter === item.q;
                            return (
                              <button
                                key={item.q}
                                type="button"
                                title={`${item.label} (${item.range} ${pickerYear})`}
                                onClick={() => {
                                  setScope("quarter");
                                  setYear(pickerYear);
                                  setQuarter(item.q);
                                  setPeriodMenuOpen(false);
                                }}
                                className={`rounded-lg px-2.5 py-1 text-[11.5px] font-bold transition cursor-pointer ${
                                  active
                                    ? "bg-[#0f2950] text-white shadow-2xs"
                                    : "text-slate-600 hover:text-[#0f2950]"
                                }`}
                              >
                                {item.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Basis toggle */}
            <div className="inline-flex h-10 items-center rounded-xl border border-slate-200 bg-white p-1 text-[12px] font-bold shadow-2xs">
              <button
                type="button"
                onClick={() => setBasis("stay")}
                className={`h-full rounded-lg px-3 transition cursor-pointer ${
                  basis === "stay"
                    ? "bg-[#0f2950] text-white"
                    : "text-slate-600 hover:text-[#0f2950]"
                }`}
              >
                După check-in
              </button>
              <button
                type="button"
                onClick={() => setBasis("issue")}
                className={`h-full rounded-lg px-3 transition cursor-pointer ${
                  basis === "issue"
                    ? "bg-[#0f2950] text-white"
                    : "text-slate-600 hover:text-[#0f2950]"
                }`}
              >
                După emitere
              </button>
            </div>

            <GhostButton
              type="button"
              className="h-10"
              onClick={() => void loadRegister()}
              disabled={loading}
            >
              <RefreshCw
                size={14}
                className={loading ? "animate-spin" : undefined}
              />
              Reîncarcă
            </GhostButton>
          </div>
        }
      />

      {/* Coastal Navy Export Console & Monthly KPI Strip */}
      <div className="relative overflow-hidden rounded-3xl border border-[#1a3e72]/25 bg-gradient-to-br from-[#081c3b] via-[#0f2950] to-[#133466] p-5 sm:p-6 text-white shadow-[0_20px_44px_-24px_rgba(8,28,59,0.6)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-14 -top-14 h-52 w-52 rounded-full bg-[#0284c7]/25 blur-3xl"
        />

        <div className="relative flex flex-col gap-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-400/15 px-3 py-1 text-[11px] font-bold text-sky-200">
                <Scale size={12} />
                Pachet Contabil Lunar · {data?.period.label ?? `${month}/${year}`}
              </div>
              <h3 className="text-[18px] sm:text-[20px] font-extrabold tracking-tight text-white">
                {co?.name || "SC Hotel Radu Hospitality SRL"}
              </h3>
              <p className="text-[12.5px] text-sky-100/75 m-0">
                CUI: <strong className="text-white">{co?.cui || "—"}</strong>
                {co?.reg_com ? ` · ${co.reg_com}` : ""} · Serie{" "}
                <strong className="font-mono text-sky-300">
                  {co?.invoice_series || "HRD"}
                </strong>{" "}
                · TVA activ <strong className="text-white">{co?.vat_rate_percent ?? 11}%</strong>
              </p>
            </div>

            {/* 4 One-Click Accounting Export Buttons */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={exportingKey !== null || loading}
                onClick={() => void handleExport("pdf")}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0284c7] px-3.5 py-2.5 text-[12.5px] font-bold text-white shadow-sm hover:bg-[#0369a1] transition cursor-pointer disabled:opacity-60"
              >
                <FileText size={15} />
                {exportingKey === "pdf" ? "Generez PDF..." : "Raport PDF (A4)"}
              </button>
              <button
                type="button"
                disabled={exportingKey !== null || loading}
                onClick={() => void handleExport("csv")}
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2.5 text-[12.5px] font-bold text-white hover:bg-white/18 transition cursor-pointer disabled:opacity-60"
              >
                <FileSpreadsheet size={15} className="text-sky-300" />
                {exportingKey === "csv" ? "Export..." : "Jurnal CSV (Excel)"}
              </button>
              <button
                type="button"
                disabled={exportingKey !== null || loading}
                onClick={() => void handleExport("efactura-zip")}
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2.5 text-[12.5px] font-bold text-white hover:bg-white/18 transition cursor-pointer disabled:opacity-60"
              >
                <Archive size={15} className="text-sky-300" />
                {exportingKey === "efactura-zip"
                  ? "Împachetez..."
                  : "Pachet e-Factura ZIP"}
              </button>
              <button
                type="button"
                disabled={exportingKey !== null || loading}
                onClick={() => void handleExport("saft-json")}
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/6 px-3 py-2.5 text-[12.5px] font-bold text-sky-100 hover:bg-white/14 transition cursor-pointer disabled:opacity-60"
              >
                <FileJson size={15} className="text-sky-300" />
                {exportingKey === "saft-json" ? "Export..." : "SAF-T JSON"}
              </button>
            </div>
          </div>

          {/* 4 KPI Tiles */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="rounded-2xl border border-white/12 bg-white/8 p-4 backdrop-blur-sm">
              <div className="text-[10.5px] font-bold uppercase tracking-wider text-sky-200/80">
                Bază impozabilă (Net)
              </div>
              <div className="mt-1 text-[21px] font-extrabold tabular-nums text-white">
                {fmtRon(sm?.taxable_net_ron ?? 0)}
              </div>
              <div className="mt-1 text-[11.5px] text-sky-100/70">
                {sm?.fiscal_documents ?? 0} documente fiscale (380 + 381)
              </div>
            </div>

            <div className="rounded-2xl border border-white/12 bg-white/8 p-4 backdrop-blur-sm">
              <div className="text-[10.5px] font-bold uppercase tracking-wider text-sky-200/80">
                TVA colectat (Decont D300)
              </div>
              <div className="mt-1 text-[21px] font-extrabold tabular-nums text-sky-300">
                {fmtRon(sm?.vat_collected_ron ?? 0)}
              </div>
              <div className="mt-1 text-[11.5px] text-sky-100/70">
                Achitate: {sm?.paid_count ?? 0} · Storno: {sm?.storno_count ?? 0}
              </div>
            </div>

            <div className="rounded-2xl border border-sky-400/30 bg-sky-500/15 p-4 backdrop-blur-sm">
              <div className="text-[10.5px] font-bold uppercase tracking-wider text-sky-200">
                Venit fiscal net (cu TVA)
              </div>
              <div className="mt-1 text-[21px] font-extrabold tabular-nums text-white">
                {fmtRon(sm?.net_fiscal_revenue_ron ?? 0)}
              </div>
              <div className="mt-1 text-[11.5px] text-sky-100/80">
                Rambursat: {fmtRon(sm?.total_refunded_ron ?? 0)} · Proforme:{" "}
                {fmtRon(sm?.total_unpaid_ron ?? 0)}
              </div>
            </div>

            <div className="rounded-2xl border border-white/12 bg-white/8 p-4 backdrop-blur-sm">
              <div className="flex items-center justify-between gap-2 text-[10.5px] font-bold uppercase tracking-wider text-sky-200/80">
                <span>Conformitate legală</span>
                <span className="tabular-nums text-emerald-300">
                  {complianceScore}%
                </span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/15">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#38bdf8] to-emerald-400 transition-all duration-300"
                  style={{ width: `${complianceScore}%` }}
                />
              </div>
              <div className="mt-2 text-[11.5px] text-sky-100/75">
                Cod Fiscal · e-Factura · HG 237/2001 · OUG 34/2014
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mid 2-Column Grid: Compliance Matrix + D300 VAT & Discounts Breakdown */}
      <div className="grid gap-6 xl:grid-cols-12">
        {/* Compliance Checklist */}
        <Card className="xl:col-span-7 p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl border border-[#cce3f9] bg-[#eef6ff] text-[#0284c7]">
                <ShieldCheck size={18} />
              </div>
              <div>
                <div className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#0284c7]">
                  Audit conformitate România
                </div>
                <h4 className="text-[15.5px] font-extrabold text-[#0f2950]">
                  Verificări legale ANAF, HoReCa și protecția consumatorului
                </h4>
              </div>
            </div>
            <span
              className={`rounded-full border px-3 py-1 text-[11.5px] font-extrabold tabular-nums ${
                complianceScore === 100
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                  : "border-[#cce3f9] bg-[#eef6ff] text-[#0f2950]"
              }`}
            >
              Scor {complianceScore}%
            </span>
          </div>

          <div className="space-y-2.5">
            {(data?.compliance.checks ?? []).map((chk) => {
              const isOk = chk.status === "ok";
              return (
                <div
                  key={chk.id}
                  className={`flex items-start justify-between gap-3 rounded-2xl border px-3.5 py-3 ${
                    isOk
                      ? "border-slate-200/80 bg-[#f5f8fc]/70"
                      : "border-sky-200 bg-[#eef6ff]/70"
                  }`}
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    {isOk ? (
                      <CheckCircle2
                        size={16}
                        className="mt-0.5 shrink-0 text-emerald-600"
                      />
                    ) : (
                      <AlertTriangle
                        size={16}
                        className="mt-0.5 shrink-0 text-[#0284c7]"
                      />
                    )}
                    <div className="min-w-0 space-y-0.5">
                      <div className="text-[13px] font-bold text-[#0f2950]">
                        {chk.title}
                      </div>
                      <div className="text-[11px] font-semibold text-[#0284c7]">
                        {chk.law_ref}
                      </div>
                      <p className="text-[12px] text-slate-600 m-0 leading-snug">
                        {chk.detail}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 rounded-lg border px-2 py-0.5 text-[11px] font-extrabold tabular-nums ${
                      isOk
                        ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                        : "border-sky-200 bg-white text-[#0f2950]"
                    }`}
                  >
                    {chk.total > 0 ? `${chk.passed}/${chk.total}` : "Activ"}
                  </span>
                </div>
              );
            })}
          </div>
        </Card>

        {/* VAT D300 Breakdown & Revenue Split */}
        <Card className="xl:col-span-5 p-5 sm:p-6 space-y-5">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-3.5">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl border border-[#cce3f9] bg-[#eef6ff] text-[#0284c7]">
              <ReceiptText size={18} />
            </div>
            <div>
              <div className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#0284c7]">
                Decont TVA (D300) & Structură
              </div>
              <h4 className="text-[15.5px] font-extrabold text-[#0f2950]">
                Defalcare pe cote TVA și reduceri acordate
              </h4>
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200/80">
            <table className="w-full text-left text-[12px]">
              <thead className="bg-[#f5f8fc] text-[10.5px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-3 py-2.5">Cotă TVA</th>
                  <th className="px-3 py-2.5 text-center">Doc.</th>
                  <th className="px-3 py-2.5 text-right">Net</th>
                  <th className="px-3 py-2.5 text-right">TVA</th>
                  <th className="px-3 py-2.5 text-right">Brut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 tabular-nums">
                {(data?.vat_breakdown ?? []).map((b) => (
                  <tr key={b.vat_rate_percent} className="bg-white">
                    <td className="px-3 py-2.5 font-extrabold text-[#0f2950]">
                      TVA {b.vat_rate_percent}%
                    </td>
                    <td className="px-3 py-2.5 text-center text-slate-600">
                      {b.documents_count}
                    </td>
                    <td className="px-3 py-2.5 text-right text-slate-700">
                      {fmtRon(b.taxable_net)}
                    </td>
                    <td className="px-3 py-2.5 text-right font-bold text-[#0284c7]">
                      {fmtRon(b.vat_amount)}
                    </td>
                    <td className="px-3 py-2.5 text-right font-extrabold text-[#0f2950]">
                      {fmtRon(b.gross_total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Revenue & Deductions Summary */}
          <div className="rounded-2xl border border-slate-200/80 bg-[#f5f8fc] p-4 space-y-2 text-[12.5px] tabular-nums">
            <div className="flex items-center justify-between text-slate-600">
              <span>Venituri cazare (încasate)</span>
              <span className="font-bold text-[#0f2950]">
                {fmtRon(sm?.accommodation_gross_ron ?? 0)}
              </span>
            </div>
            <div className="flex items-center justify-between text-slate-600">
              <span>Room Service & servicii extra</span>
              <span className="font-bold text-[#0f2950]">
                {fmtRon(sm?.extras_gross_ron ?? 0)}
              </span>
            </div>
            <div className="flex items-center justify-between text-slate-600">
              <span>Reduceri automate VIP acordate</span>
              <span className="font-bold text-[#0284c7]">
                {(sm?.vip_discounts_ron ?? 0) > 0
                  ? `−${fmtRon(sm?.vip_discounts_ron ?? 0)}`
                  : fmtRon(0)}
              </span>
            </div>
            <div className="flex items-center justify-between text-slate-600">
              <span>Reduceri cupoane promoționale</span>
              <span className="font-bold text-[#0284c7]">
                {(sm?.coupon_discounts_ron ?? 0) > 0
                  ? `−${fmtRon(sm?.coupon_discounts_ron ?? 0)}`
                  : fmtRon(0)}
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-slate-200/80 pt-2 text-slate-700">
              <span>
                <strong className="font-bold">Facturi Storno / Rambursate</strong>
                <span className="block text-[10.5px] font-normal text-slate-400">
                  Anulează propria încasare (impact net 0 RON)
                </span>
              </span>
              <span
                className={`font-extrabold ${
                  (sm?.total_refunded_ron ?? 0) > 0
                    ? "text-rose-700"
                    : "text-slate-500"
                }`}
              >
                {(sm?.total_refunded_ron ?? 0) > 0
                  ? fmtRon(sm?.total_refunded_ron ?? 0)
                  : fmtRon(0)}
              </span>
            </div>
          </div>
        </Card>
      </div>

      {/* Monthly Sales Register Table */}
      <Card className="p-5 sm:p-6 space-y-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#0284c7]">
              Jurnal de Vânzări · {data?.period.label ?? ""}
            </div>
            <h4 className="text-[16px] font-extrabold text-[#0f2950]">
              Documente fiscale, stornări și XML e-Factura ({filteredRows.length})
            </h4>
          </div>

          <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2.5">
            <div className="relative">
              <Search
                size={14}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Caută factură, oaspete, Stripe PI..."
                className="h-9 w-full sm:w-64 rounded-xl border border-slate-200 bg-[#f5f8fc] pl-8 pr-3 text-[12.5px] text-[#0f2950] placeholder:text-slate-400 focus:border-[#0284c7] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-1 rounded-xl border border-slate-200 bg-[#f5f8fc] p-1">
              {STATUS_FILTER_OPTIONS.map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setStatusFilter(opt.key)}
                  className={`rounded-lg px-2.5 py-1 text-[11.5px] font-bold transition cursor-pointer ${
                    statusFilter === opt.key
                      ? "bg-[#0f2950] text-white shadow-2xs"
                      : "text-slate-600 hover:text-[#0f2950]"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-slate-200/80">
          <table className="w-full min-w-[820px] text-left text-[12.5px]">
            <thead className="bg-[#f5f8fc] text-[10.5px] font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-3.5 py-3">Factură & Tip</th>
                <th className="px-3.5 py-3">Emitere & Sejur</th>
                <th className="px-3.5 py-3">Oaspete & Cameră</th>
                <th className="px-3.5 py-3">Plată & Conformitate</th>
                <th className="px-3.5 py-3 text-right">Net / TVA / Brut</th>
                <th className="px-3.5 py-3 text-right">Export</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {loading ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-10 text-center text-slate-400"
                  >
                    Se încarcă registrul contabil lunar...
                  </td>
                </tr>
              ) : filteredRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-10 text-center text-slate-500"
                  >
                    Niciun document contabil găsit pentru criteriile selectate în{" "}
                    <strong>{data?.period.label}</strong>.
                  </td>
                </tr>
              ) : (
                filteredRows.map((r) => {
                  const badgeStyle =
                    r.accounting_status === "paid"
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                      : r.accounting_status === "refunded"
                        ? "border-rose-200 bg-rose-50 text-rose-700"
                        : r.accounting_status === "unpaid"
                          ? "border-[#cce3f9] bg-[#eef6ff] text-[#0369a1]"
                          : "border-slate-200 bg-slate-100 text-slate-500";
                  return (
                    <tr
                      key={r.booking_id}
                      className="hover:bg-[#f5f8fc]/70 transition-colors"
                    >
                      <td className="px-3.5 py-3 align-top">
                        <div className="font-mono text-[12.5px] font-extrabold text-[#0f2950]">
                          {r.invoice_no}
                        </div>
                        <span
                          className={`mt-1 inline-flex items-center rounded-md border px-2 py-0.5 text-[10px] font-extrabold ${badgeStyle}`}
                        >
                          {r.doc_type_label}
                        </span>
                      </td>

                      <td className="px-3.5 py-3 align-top tabular-nums">
                        <div className="font-semibold text-[#0f2950]">
                          {fmtShortDate(r.issue_date)}
                        </div>
                        <div className="mt-0.5 text-[11.5px] text-slate-500">
                          {fmtShortDate(r.check_in)} → {fmtShortDate(r.check_out)}{" "}
                          ({r.nights}n)
                        </div>
                      </td>

                      <td className="px-3.5 py-3 align-top">
                        <div className="font-bold text-[#0f2950]">
                          {r.guest_name}
                        </div>
                        <div className="text-[11.5px] text-slate-500 truncate max-w-[220px]">
                          {r.room_title} · {r.rate_plan_label}
                        </div>
                        {(r.vip_discount_ron > 0 || r.coupon_discount_ron > 0) && (
                          <div className="mt-1 flex flex-wrap gap-1">
                            {r.vip_discount_ron > 0 && (
                              <span className="rounded bg-[#eef6ff] px-1.5 py-0.5 text-[10px] font-bold text-[#0284c7]">
                                VIP {r.vip_tier} −{fmtRon(r.vip_discount_ron)}
                              </span>
                            )}
                            {r.coupon_discount_ron > 0 && (
                              <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
                                {r.coupon_code} −{fmtRon(r.coupon_discount_ron)}
                              </span>
                            )}
                          </div>
                        )}
                      </td>

                      <td className="px-3.5 py-3 align-top">
                        <div className="text-[12px] font-semibold text-slate-700">
                          {r.payment_method}
                        </div>
                        <div className="mt-1 flex flex-wrap gap-1">
                          <span
                            className={`rounded-md border px-1.5 py-0.5 text-[10px] font-bold ${
                              r.hg_237_checkin_ok
                                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                : r.hg_237_status === "scheduled"
                                  ? "border-[#cce3f9] bg-[#eef6ff] text-[#0369a1]"
                                  : "border-slate-200 bg-slate-50 text-slate-600"
                            }`}
                          >
                            HG 237:{" "}
                            {r.hg_237_checkin_ok
                              ? "OK"
                              : r.hg_237_status === "scheduled"
                                ? "Sosire viitoare"
                                : "Necazat"}
                          </span>
                          {r.efactura_ready && (
                            <span className="rounded-md border border-[#cce3f9] bg-[#eef6ff] px-1.5 py-0.5 text-[10px] font-bold text-[#0369a1]">
                              RO_CIUS UBL
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="px-3.5 py-3 align-top text-right tabular-nums">
                        <div
                          className={`text-[13.5px] font-extrabold ${
                            r.gross_amount < 0
                              ? "text-rose-700"
                              : r.gross_amount === 0
                                ? "text-slate-400"
                                : "text-[#0f2950]"
                          }`}
                        >
                          {fmtRon(r.gross_amount)}
                        </div>
                        <div className="mt-0.5 text-[11px] text-slate-500">
                          Net {fmtRon(r.net_amount)} · TVA {r.vat_rate_percent}% (
                          {fmtRon(r.vat_amount)})
                        </div>
                      </td>

                      <td className="px-3.5 py-3 align-top text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            title={
                              r.efactura_ready
                                ? "Previzualizează XML ANAF e-Factura (UBL 2.1)"
                                : "Indisponibil pentru documente nefiscale sau anulate (0 RON)"
                            }
                            disabled={!r.efactura_ready}
                            onClick={() => void handleOpenXmlPreview(r)}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#cce3f9] bg-[#eef6ff] px-2.5 py-1.5 text-[11.5px] font-bold text-[#0f2950] hover:border-[#0284c7] hover:bg-sky-100/70 transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:border-[#cce3f9] disabled:hover:bg-[#eef6ff]"
                          >
                            <Code2 size={13} className="text-[#0284c7]" />
                            XML
                          </button>
                          <button
                            type="button"
                            title={
                              r.efactura_ready
                                ? "Descarcă XML e-Factura RO_CIUS"
                                : "Indisponibil pentru documente nefiscale sau anulate (0 RON)"
                            }
                            disabled={!r.efactura_ready || exportingKey === `xml-${r.booking_id}`}
                            onClick={() => void handleDownloadSingleXml(r)}
                            className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:border-[#0284c7] hover:text-[#0284c7] transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:border-slate-200 disabled:hover:text-slate-600"
                          >
                            <FileCode2 size={14} />
                          </button>
                          {(!r.source_type || r.source_type === "booking") && (
                            <button
                              type="button"
                              title="Descarcă Factură PDF"
                              disabled={exportingKey === `pdf-${r.booking_id}`}
                              onClick={() => void handleDownloadPdf(r)}
                              className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:border-[#0284c7] hover:text-[#0284c7] transition cursor-pointer disabled:opacity-50"
                            >
                              <FileText size={14} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* UBL 2.1 ANAF e-Factura XML Inspector Modal */}
      {xmlModal.open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`XML e-Factura ${xmlModal.invoiceNo}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#081c3b]/70 p-4 backdrop-blur-xs"
          onClick={() => setXmlModal((prev) => ({ ...prev, open: false }))}
        >
          <div
            className="flex max-h-[85vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-[#1a3e72]/40 bg-[#081c3b] text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
              <div>
                <div className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-sky-300">
                  ANAF RO e-Factura · UBL 2.1 / CIUS-RO 1.0.1
                </div>
                <h4 className="mt-0.5 font-mono text-[16px] font-extrabold text-white">
                  eFactura_{xmlModal.invoiceNo}.xml
                </h4>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={!xmlModal.content}
                  onClick={() => {
                    void navigator.clipboard.writeText(xmlModal.content);
                    setCopiedXml(true);
                    toast("Codul XML e-Factura a fost copiat.", "success");
                    setTimeout(() => setCopiedXml(false), 2000);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3 py-1.5 text-[12px] font-bold text-white hover:bg-white/15 transition cursor-pointer"
                >
                  {copiedXml ? <Check size={13} /> : <Copy size={13} />}
                  {copiedXml ? "Copiat" : "Copiază XML"}
                </button>
                <button
                  type="button"
                  disabled={!xmlModal.bookingId}
                  onClick={() =>
                    void downloadAdminFile(
                      `/api/accounting/export/efactura/${encodeURIComponent(xmlModal.bookingId)}?download=true`,
                      `eFactura_${xmlModal.invoiceNo}.xml`,
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#0284c7] px-3 py-1.5 text-[12px] font-bold text-white hover:bg-[#0369a1] transition cursor-pointer"
                >
                  <Download size={13} />
                  Descarcă .xml
                </button>
                <button
                  type="button"
                  aria-label="Închide"
                  onClick={() =>
                    setXmlModal((prev) => ({ ...prev, open: false }))
                  }
                  className="grid h-8 w-8 place-items-center rounded-xl border border-white/15 bg-white/8 text-slate-300 hover:bg-white/15 hover:text-white transition cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-auto bg-[#06152e] p-5">
              {xmlModal.loading ? (
                <div className="py-12 text-center text-[13px] text-sky-200/80">
                  Se generează structura XML UBL 2.1 (CIUS-RO)...
                </div>
              ) : (
                <pre className="m-0 whitespace-pre font-mono text-[11.5px] leading-relaxed text-sky-100">
                  {xmlModal.content}
                </pre>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

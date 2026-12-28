export { LiveSyncBadge } from "../../context/AdminLiveSyncContext";
import { createPortal } from "react-dom";
import type React from "react";
import { useEffect, useState, type ReactNode } from "react";
import { X } from "lucide-react";

export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-2xl border border-[#e1e8f0] bg-white shadow-[0_1px_2px_rgba(13,44,92,0.04),0_12px_32px_rgba(13,44,92,0.05)] ${className}`}
    >
      {children}
    </div>
  );
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  action,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
      <div>
        {eyebrow && (
          <span className="block text-[11px] font-bold uppercase tracking-[0.18em] text-[#0284c7] mb-1.5">
            {eyebrow}
          </span>
        )}
        <h2
          className="font-sans text-[26px] md:text-[32px] font-bold text-[#133466] leading-tight tracking-[-0.025em]"
        >
          {title}
        </h2>
        {description && (
          <p className="mt-2 max-w-2xl text-[13.5px] font-normal leading-relaxed text-[#5a6f8c]">
            {description}
          </p>
        )}
      </div>
      {(action || actions) && <div>{action ?? actions}</div>}
    </div>
  );
}

type BtnProps = {
  children: ReactNode;
  onClick?: () => void;
  type?: "button" | "submit";
  variant?: "primary" | "gold" | "ghost" | "danger";
  size?: "sm" | "md";
  disabled?: boolean;
  className?: string;
  title?: string;
  "aria-label"?: string;
};

export function Button({
  children,
  onClick,
  type = "button",
  variant = "primary",
  size = "md",
  disabled,
  className = "",
  title,
  "aria-label": ariaLabel,
}: BtnProps) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-xl font-bold transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer";
  const sizes = size === "sm" ? "text-[11.5px] px-3.5 py-2" : "text-[12.5px] px-5 py-2.5";
  const variants: Record<string, string> = {
    primary:
      "bg-gradient-to-r from-[#0f2950] via-[#133466] to-[#0284c7] text-white shadow-[0_10px_22px_-10px_rgba(2,132,199,0.55)] hover:from-[#133466] hover:to-[#0ea5e9] border-none",
    gold: "bg-[#0284c7] text-white hover:bg-[#0369a1] border-none shadow-xs",
    ghost:
      "border border-slate-200/90 text-[#0f2950] bg-white hover:border-sky-300 hover:bg-sky-50/50",
    danger: "bg-rose-600 text-white hover:bg-rose-700 border-none shadow-xs",
  };
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      title={title}
      aria-label={ariaLabel}
      className={`${base} ${sizes} ${variants[variant]} ${className}`}
    >
      {children}
    </button>
  );
}

export function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 ml-0.5">
        {label}
      </span>
      {children}
      {error && <span className="block mt-1.5 text-[11.5px] font-semibold text-rose-600">{error}</span>}
    </label>
  );
}

export const inputCls =
  "w-full rounded-xl border border-slate-200/90 bg-white px-4 py-2.5 text-[13.5px] font-medium text-[#0f2950] outline-none transition-all focus:border-[#0284c7] focus:ring-2 focus:ring-[#0284c7]/15 placeholder:text-slate-400 placeholder:font-normal";

export function Badge({
  children,
  tone = "navy",
}: {
  children: ReactNode;
  tone?: "navy" | "gold" | "green" | "red" | "muted";
}) {
  const tones: Record<string, string> = {
    navy: "bg-sky-50 text-[#0369a1] border border-sky-200/80",
    gold: "bg-amber-50 text-amber-700 border border-amber-200/80",
    green: "bg-emerald-50 text-emerald-700 border border-emerald-200/80",
    red: "bg-rose-50 text-rose-700 border border-rose-200/80",
    muted: "bg-slate-100 text-slate-600 border border-slate-200/80",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] ${tones[tone]}`}
    >
      {children}
    </span>
  );
}

export const statusTone = (s?: string | null) =>
  s === "confirmed"
    ? "green"
    : s === "checked_in"
      ? "navy"
      : s === "pending"
        ? "gold"
        : s === "cancelled"
          ? "red"
        : s === "completed"
          ? "navy"
          : ("muted" as const);

export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-xl bg-[#eef2f7] ${className}`} />;
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-2 p-4">
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} className="h-11 w-full" />
      ))}
    </div>
  );
}

export function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="py-14 text-center">
      <p className="text-sm font-semibold text-[#0d2c5c]">{title}</p>
      {hint && <p className="mt-1 text-[13px] text-[#4f6280]">{hint}</p>}
    </div>
  );
}

export function Modal({
  open,
  title,
  onClose,
  children,
  width = "max-w-lg",
  subtitle,
  footer,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  width?: string;
  subtitle?: string;
  footer?: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-6 bg-[#081c3b]/60 backdrop-blur-md">
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
      <div
        className={`relative z-10 w-full ${width} max-h-[calc(100vh-2.5rem)] flex flex-col rounded-[28px] bg-white border border-slate-200/90 shadow-[0_32px_90px_-20px_rgba(8,28,59,0.45)] overflow-hidden animate-in fade-in zoom-in-95 duration-200`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Coastal Navy Header */}
        <div className="relative shrink-0 overflow-hidden bg-gradient-to-br from-[#081c3b] via-[#0f2950] to-[#133466] px-6 py-5 sm:px-7">
          <div className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-[#38bdf8]/15 blur-2xl" />
          <div className="pointer-events-none absolute -left-8 -bottom-10 h-28 w-28 rounded-full bg-[#0284c7]/20 blur-2xl" />
          <div className="relative flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-2 mb-1.5">
                <span className="h-[2px] w-4 rounded-full bg-[#38bdf8]" />
                <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-sky-300">
                  Hotel Radu · Admin
                </span>
              </div>
              <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] tracking-[-0.025em] text-[20px] sm:text-[23px] font-extrabold leading-tight !text-white m-0">
                {title}
              </h3>
              {subtitle && (
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-sky-100/80 m-0">
                  {subtitle}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white transition-all hover:bg-white/20 hover:border-white/30 cursor-pointer"
              aria-label="Închide"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-[#38bdf8] via-[#0284c7] to-transparent" />
        </div>

        {/* Body */}
        <div className="overflow-y-auto px-6 py-5 sm:px-7 sm:py-6 text-[#0f2950]">
          {children}
        </div>

        {/* Footer */}
        {footer && (
          <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-100 bg-slate-50/85 px-6 py-4 sm:px-7">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
/* ─────────────── SEARCH + PAGINARE ─────────────── */
export function SearchBox({
  value,
  onChange,
  placeholder = "Caută…",
  className = "",
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  className?: string;
}) {
  return (
    <div className={`relative w-full sm:max-w-xs ${className}`}>
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6b7c99]"
      >
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.5-3.5" />
      </svg>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`${inputCls} pl-10`}
      />
    </div>
  );
}

export function usePaged<T>(items: T[], initialPerPage = 10) {
  const [perPage, setPerPage] = useState(initialPerPage);
  const [page, setPage] = useState(1);
  const pages = Math.max(1, Math.ceil(items.length / perPage));
  const current = Math.min(page, pages);
  useEffect(() => {
    if (page !== current) setPage(current);
  }, [page, current]);
  const slice = items.slice((current - 1) * perPage, current * perPage);
  return { slice, page: current, pages, setPage, total: items.length, perPage, setPerPage };
}

export function Pagination({
  page,
  pages,
  total,
  perPage,
  onPage,
  onPerPageChange,
  perPageOptions = [10, 20, 50, 100],
}: {
  page: number;
  pages: number;
  total: number;
  perPage: number;
  onPage: (p: number) => void;
  onPerPageChange?: (size: number) => void;
  perPageOptions?: number[];
}) {
  if (total === 0) return null;
  const from = (page - 1) * perPage + 1;
  const to = Math.min(page * perPage, total);
  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-[#e5eef8] bg-[#f7faff] px-4 py-3 text-[13px] text-slate-600 sm:flex-row sm:px-5">
      <div className="inline-flex h-9 items-center overflow-hidden rounded-xl border border-[#d4e4f5] bg-white shadow-2xs divide-x divide-[#e6eff8]">
        <span className="inline-flex h-full items-center px-3 text-[12.5px] font-medium text-slate-500 tabular-nums">
          <strong className="font-bold text-[#081c3b]">
            {from}–{to}
          </strong>
          &nbsp;din&nbsp;<strong className="font-bold text-[#081c3b]">{total}</strong>
        </span>
        {onPerPageChange && (
          <label className="inline-flex h-full items-center bg-transparent hover:bg-[#f4f9ff] transition-colors cursor-pointer">
            <span className="sr-only">Afișează pe pagină</span>
            <select
              value={perPage}
              onChange={(e) => {
                onPerPageChange(Number(e.target.value));
                onPage(1);
              }}
              className="h-full border-none bg-transparent px-3 text-[13px] font-bold text-[#081c3b] outline-none cursor-pointer"
            >
              {perPageOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt} / pagină
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
      <div className="inline-flex h-9 items-center overflow-hidden rounded-xl border border-[#d4e4f5] bg-white shadow-2xs divide-x divide-[#e6eff8]">
        <button
          type="button"
          onClick={() => onPage(page - 1)}
          disabled={page <= 1}
          className="inline-flex h-full items-center justify-center border-none bg-transparent px-3.5 text-[13px] font-semibold text-[#081c3b] transition-colors hover:bg-[#f4f9ff] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
        >
          ‹ Anterior
        </button>
        <span className="inline-flex h-full min-w-[56px] items-center justify-center bg-[#f2f7fd] px-3 text-[13px] font-bold text-[#081c3b] tabular-nums">
          {page} / {pages}
        </span>
        <button
          type="button"
          onClick={() => onPage(page + 1)}
          disabled={page >= pages}
          className="inline-flex h-full items-center justify-center border-none bg-transparent px-3.5 text-[13px] font-semibold text-[#081c3b] transition-colors hover:bg-[#f4f9ff] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
        >
          Următor ›
        </button>
      </div>
    </div>
  );
}


export function PrimaryButton(props: BtnProps) {
  return <Button {...props} variant="primary" />;
}

export function GhostButton(props: BtnProps) {
  return <Button {...props} variant="ghost" />;
}

export const SearchInput = SearchBox;

export function TextInput({
  className = "",
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`${inputCls} ${className}`} />;
}

export function Select({
  className = "",
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select {...props} className={`${inputCls} ${className}`}>
      {children}
    </select>
  );
}

export function Textarea({
  className = "",
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={`${inputCls} ${className}`} />;
}

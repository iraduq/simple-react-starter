import { MapPin, Phone, Mail, Clock, ArrowUpRight } from "lucide-react";

export interface ContactInfoItem {
  icon: typeof MapPin;
  title: string;
  lines: string[];
  href?: string;
  external?: boolean;
  actionLabel?: string;
}

export const CONTACT_INFO: ContactInfoItem[] = [
  {
    icon: MapPin,
    title: "Locație",
    lines: ["Strada Mării Nr. 123, Mamaia", "Constanța, România · 150 m de plajă"],
    href: "https://www.google.com/maps/search/?api=1&query=44.2428,28.6227",
    external: true,
    actionLabel: "Deschide harta",
  },
  {
    icon: Phone,
    title: "Telefon & Parcare",
    lines: ["+40 721 234 567", "Parcare privată supravegheată 24/7"],
    href: "tel:+40721234567",
    actionLabel: "Sună acum",
  },
  {
    icon: Mail,
    title: "Email & Rezervări",
    lines: ["contact@hotelradu.ro", "Oferte directe & solicitări grupuri"],
    href: "mailto:contact@hotelradu.ro",
    actionLabel: "Scrie email",
  },
  {
    icon: Clock,
    title: "Recepție Non-stop",
    lines: ["Deschis 24/7 pentru oaspeți", "Check-in 15:00 · Check-out 11:00"],
  },
];

export default function ContactInfoList() {
  return (
    <div className="lg:col-span-5 flex flex-col gap-4 order-2 lg:order-1">
      <div className="mb-2">
        <div className="inline-flex items-center gap-2.5 mb-3">
          <span className="h-px w-8 bg-[#c69a3f]" />
          <span className="text-[11px] font-bold tracking-[0.22em] uppercase text-[#9c7624]">
            Informații directe
          </span>
        </div>
        <h2 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[clamp(1.75rem,3vw,2.35rem)] font-extrabold leading-[1.1] tracking-[-0.03em] text-[#081c3b] m-0">
          Suntem mereu <span className="text-[#9c7624]">aproape</span>
        </h2>
        <p className="mt-2.5 text-[14.5px] text-slate-600 leading-relaxed">
          Ne poți contacta direct telefonic, pe email sau printr-un mesaj rapid
          către recepție.
        </p>
      </div>

      <div className="flex flex-col gap-3.5">
        {CONTACT_INFO.map(({ icon: Icon, title, lines, href, external, actionLabel }) => {
          const cardClasses =
            "group flex items-start gap-4 p-4 sm:p-5 rounded-tl-[24px] rounded-br-[24px] rounded-tr-[12px] rounded-bl-[12px] border border-slate-200/85 bg-white shadow-[0_10px_28px_-16px_rgba(8,28,59,0.1)] transition-all duration-300 hover:border-[#c69a3f] hover:shadow-[0_18px_38px_-18px_rgba(8,28,59,0.16)] hover:-translate-y-0.5";

          const innerContent = (
            <>
              <div className="shrink-0 w-12 h-12 rounded-2xl bg-[#f8f6f1] border border-[#e7dfd0] text-[#9c7624] flex items-center justify-center transition-all duration-300 group-hover:bg-[#081c3b] group-hover:border-[#081c3b] group-hover:text-[#e2be70]">
                <Icon size={20} strokeWidth={1.9} />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[15.5px] font-bold text-[#081c3b] tracking-[-0.015em] leading-snug m-0">
                    {title}
                  </h3>
                  {actionLabel && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#9c7624] opacity-85 group-hover:opacity-100 shrink-0">
                      <span className="hidden sm:inline">{actionLabel}</span>
                      <ArrowUpRight
                        size={14}
                        className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      />
                    </span>
                  )}
                </div>

                <div className="space-y-0.5">
                  {lines.map((line, index) => (
                    <p
                      key={line}
                      className={
                        index === 0
                          ? "text-[14px] font-semibold text-slate-700 leading-relaxed break-words m-0"
                          : "text-[13px] text-slate-500 leading-relaxed break-words m-0"
                      }
                    >
                      {line}
                    </p>
                  ))}
                </div>
              </div>
            </>
          );

          if (href) {
            return (
              <a
                key={title}
                href={href}
                target={external ? "_blank" : undefined}
                rel={external ? "noopener noreferrer" : undefined}
                className={`${cardClasses} no-underline`}
              >
                {innerContent}
              </a>
            );
          }

          return (
            <div key={title} className={cardClasses}>
              {innerContent}
            </div>
          );
        })}
      </div>

      {/* Quick response card */}
      <div className="mt-1 relative overflow-hidden p-5 sm:p-6 rounded-tl-[26px] rounded-br-[26px] rounded-tr-[14px] rounded-bl-[14px] bg-[#081c3b] text-white border border-[#e2be70]/35 shadow-[0_18px_40px_-18px_rgba(8,28,59,0.45)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -top-10 w-36 h-36 rounded-full bg-[#c69a3f]/15 blur-2xl"
        />
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 mb-2">
            <span className="h-1.5 w-1.5 rounded-full bg-[#e2be70]" />
            <p className="text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#e2be70] m-0">
              Răspuns rapid
            </p>
          </div>
          <p className="text-[13.5px] text-white/85 leading-[1.7] m-0">
            Îți răspundem de obicei în mai puțin de{" "}
            <span className="text-[#e2be70] font-bold">24 de ore</span>. Pentru
            urgențe sau solicitări imediate, ne poți suna direct la recepție.
          </p>
          <a
            href="tel:+40721234567"
            className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-[#e2be70] text-white hover:text-[#081c3b] border border-white/20 hover:border-[#e2be70] text-[12px] font-bold tracking-[0.04em] transition-all duration-200 no-underline"
          >
            <Phone size={13.5} />
            <span>+40 721 234 567</span>
          </a>
        </div>
      </div>
    </div>
  );
}

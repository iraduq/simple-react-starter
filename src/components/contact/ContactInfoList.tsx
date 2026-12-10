import { MapPin, Phone, Mail, Clock, ArrowUpRight, Navigation } from "lucide-react";

export interface ContactInfoItem {
  icon: typeof MapPin;
  title: string;
  lines: string[];
  href?: string;
  external?: boolean;
  actionLabel?: string;
  badgeText?: string;
}

export const CONTACT_INFO: ContactInfoItem[] = [
  {
    icon: MapPin,
    title: "Locație",
    lines: ["Strada Mării Nr. 123, Eforie Nord", "Constanța, România · 150 m de plajă"],
    href: "https://www.google.com/maps/search/?api=1&query=44.2428,28.6227",
    external: true,
    actionLabel: "Hartă",
  },
  {
    icon: Phone,
    title: "Telefon & Parcare",
    lines: ["+40 721 234 567", "Parcare privată supravegheată 24/7"],
    href: "tel:+40721234567",
    actionLabel: "Sună",
  },
  {
    icon: Mail,
    title: "Email & Rezervări",
    lines: ["contact@hotelradu.ro", "Oferte directe & solicitări grupuri"],
    href: "mailto:contact@hotelradu.ro",
    actionLabel: "Email",
  },
  {
    icon: Clock,
    title: "Recepție Non-stop",
    lines: ["Deschis 24/7 pentru oaspeți", "Check-in 15:00 · Check-out 11:00"],
    badgeText: "24/7",
  },
];

export default function ContactInfoList() {
  return (
    <div className="lg:col-span-5 flex flex-col gap-3.5 sm:gap-4 order-2 lg:order-1">
      <div className="mb-1 sm:mb-2">
        <div className="inline-flex items-center gap-2.5 mb-2.5">
          <span className="h-px w-7 bg-[#0284c7]" />
          <span className="text-[10.5px] sm:text-[11px] font-bold tracking-[0.22em] uppercase text-[#0369a1]">
            Informații directe
          </span>
        </div>
        <h2 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[clamp(1.6rem,6vw,2.3rem)] font-extrabold leading-[1.12] tracking-[-0.03em] text-[#132f57] m-0">
          Suntem mereu <span className="text-[#0284c7]">aproape</span>
        </h2>
        <p className="mt-2 text-[14px] sm:text-[14.5px] text-slate-600 leading-relaxed m-0">
          Ne poți contacta direct telefonic, pe email sau printr-un mesaj rapid
          către recepție.
        </p>
      </div>

      <div className="flex flex-col gap-3">
        {CONTACT_INFO.map(
          ({ icon: Icon, title, lines, href, external, actionLabel, badgeText }) => {
            const cardClasses =
              "group flex items-start gap-3.5 p-4 sm:p-5 rounded-[20px] sm:rounded-[22px] border border-slate-200/85 bg-white shadow-[0_12px_28px_-18px_rgba(15,41,80,0.16)] transition-all duration-200 hover:border-sky-300 hover:shadow-[0_18px_38px_-18px_rgba(2,132,199,0.22)] hover:-translate-y-0.5 active:scale-[0.99]";

            const innerContent = (
              <>
                <div className="shrink-0 w-11 h-11 sm:w-12 sm:h-12 rounded-[14px] sm:rounded-2xl bg-gradient-to-br from-sky-50 to-sky-100/70 border border-sky-200/80 text-[#0284c7] flex items-center justify-center transition-all duration-200 group-hover:bg-[#0f2950] group-hover:from-[#0f2950] group-hover:to-[#15407d] group-hover:border-[#0f2950] group-hover:text-sky-200">
                  <Icon size={19} strokeWidth={1.9} />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[15px] sm:text-[15.5px] font-bold text-[#132f57] tracking-[-0.015em] leading-snug m-0 truncate">
                      {title}
                    </h3>
                    {actionLabel && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 border border-sky-200/80 px-2.5 py-0.5 text-[10.5px] font-bold text-[#0369a1] group-hover:bg-[#0284c7] group-hover:text-white group-hover:border-[#0284c7] transition-colors shrink-0">
                        <span>{actionLabel}</span>
                        <ArrowUpRight
                          size={12.5}
                          className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        />
                      </span>
                    )}
                    {!actionLabel && badgeText && (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200/80 px-2.5 py-0.5 text-[10.5px] font-bold text-emerald-700 shrink-0">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        <span>{badgeText}</span>
                      </span>
                    )}
                  </div>

                  <div className="space-y-0.5">
                    {lines.map((line, index) => (
                      <p
                        key={line}
                        className={
                          index === 0
                            ? "text-[13.5px] sm:text-[14px] font-semibold text-slate-700 leading-snug break-words m-0"
                            : "text-[12.5px] sm:text-[13px] text-slate-500 leading-snug break-words m-0"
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
          },
        )}
      </div>

      {/* Concierge / Quick response card */}
      <div
        className="mt-0.5 relative overflow-hidden p-5 sm:p-6 rounded-[22px] sm:rounded-[24px] text-white border border-sky-300/25 shadow-[0_18px_40px_-18px_rgba(8,28,59,0.45)]"
        style={{
          background:
            "radial-gradient(200px 150px at 96% 0%, rgba(125,211,252,0.24), transparent 72%), linear-gradient(135deg, #081c3b 0%, #12386e 60%, #026cac 100%)",
        }}
      >
        <div className="relative z-10">
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <div className="inline-flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              <p className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#7dd3fc] m-0">
                Recepție online 24/7
              </p>
            </div>
            <span className="text-[11px] font-semibold text-sky-200/80">
              Eforie Nord
            </span>
          </div>

          <p className="text-[13.5px] text-white/85 leading-[1.65] m-0">
            Răspundem de obicei în sub{" "}
            <span className="text-[#7dd3fc] font-bold">24 de ore</span>. Pentru
            urgențe sau sosiri imediate, apelează direct recepția.
          </p>

          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <a
              href="tel:+40721234567"
              className="inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-white text-[#081c3b] hover:bg-sky-50 font-bold text-[12.5px] transition-all duration-200 active:scale-[0.98] shadow-[0_10px_24px_-10px_rgba(0,0,0,0.4)] no-underline"
            >
              <Phone size={13.5} className="text-[#0284c7] shrink-0" />
              <span>Sună acum</span>
            </a>
            <a
              href="https://www.google.com/maps/search/?api=1&query=44.2428,28.6227"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-white/12 hover:bg-white/20 text-white border border-white/25 font-bold text-[12.5px] transition-all duration-200 active:scale-[0.98] no-underline"
            >
              <Navigation size={13.5} className="text-[#7dd3fc] shrink-0" />
              <span>Direcții</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

import { motion, useReducedMotion } from "framer-motion";
import { PROFILE_TABS, type TabKey } from "../../types/profile";

interface ProfileTabBarProps {
  currentTab: TabKey;
  onTabChange: (tab: TabKey) => void;
  reservationsCount?: number;
}

export default function ProfileTabBar({
  currentTab,
  onTabChange,
  reservationsCount = 0,
}: ProfileTabBarProps) {
  const reduced = useReducedMotion();

  return (
    <div className="inline-flex max-w-full rounded-[24px] border border-[#bfd7f0] bg-gradient-to-b from-[#eaf3fc]/95 to-[#dbe9f8]/95 p-[3px] shadow-[0_24px_54px_-18px_rgba(8,28,59,0.26),0_2px_10px_rgba(8,28,59,0.06)] backdrop-blur-xl">
      <nav
        aria-label="Secțiuni profil"
        className="inline-flex max-w-full rounded-[21px] border border-white bg-white/95 p-1.5"
      >
        <div className="flex items-center gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {PROFILE_TABS.map((t) => {
            const Icon = t.icon;
            const active = currentTab === t.key;
            const isDanger = t.key === "danger";
            const showBadge = t.key === "reservations" && reservationsCount > 0;

            return (
              <button
                key={t.key}
                type="button"
                onClick={() => onTabChange(t.key)}
                className={`relative inline-flex h-10 shrink-0 cursor-pointer select-none items-center gap-2 whitespace-nowrap rounded-[15px] border-none bg-transparent px-3.5 sm:px-4 text-[13.5px] font-semibold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[#0284c7]/45 ${
                  active
                    ? "text-white"
                    : isDanger
                      ? "text-slate-600 hover:bg-rose-50/90 hover:text-rose-700"
                      : "text-slate-600 hover:bg-[#f0f7ff] hover:text-[#081c3b]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="profileTabPillDock"
                    transition={
                      reduced
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 440, damping: 34 }
                    }
                    className={`absolute inset-0 rounded-[15px] ${
                      isDanger
                        ? "bg-gradient-to-b from-rose-500 to-rose-600 shadow-[0_10px_22px_-8px_rgba(225,29,72,0.55),inset_0_1px_0_rgba(255,255,255,0.28)]"
                        : "bg-gradient-to-b from-[#0f2d5e] to-[#081c3b] shadow-[0_10px_24px_-8px_rgba(8,28,59,0.6),inset_0_1px_0_rgba(125,211,252,0.32)]"
                    }`}
                  />
                )}

                <span className="relative z-10 inline-flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className={`hidden font-mono text-[13px] font-bold leading-none tabular-nums md:inline ${
                      active
                        ? isDanger
                          ? "text-rose-100/90"
                          : "text-sky-300"
                        : "text-[#0284c7]/75"
                    }`}
                  >
                    {t.index}
                  </span>
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      active
                        ? isDanger
                          ? "text-white"
                          : "text-sky-300"
                        : isDanger
                          ? "text-slate-400"
                          : "text-[#0284c7]"
                    }`}
                  />
                  <span>{t.label}</span>
                  {showBadge && (
                    <span
                      className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-bold tabular-nums ${
                        active
                          ? "bg-sky-400/25 text-sky-100 ring-1 ring-sky-300/35"
                          : "bg-[#e8f3ff] text-[#0369a1]"
                      }`}
                    >
                      {reservationsCount}
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

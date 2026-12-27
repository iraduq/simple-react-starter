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
    <nav
      aria-label="Secțiuni profil"
      className="inline-flex max-w-full rounded-2xl border border-[#dce6f2] bg-white p-1.5 shadow-[0_14px_38px_-14px_rgba(8,28,59,0.2)]"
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
              className={`relative inline-flex h-10 shrink-0 cursor-pointer select-none items-center gap-2 whitespace-nowrap rounded-xl border-none bg-transparent px-4 text-[13.5px] font-semibold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[#0284c7]/45 ${
                active
                  ? "text-white"
                  : isDanger
                    ? "text-slate-600 hover:bg-rose-50 hover:text-rose-700"
                    : "text-slate-600 hover:bg-[#f2f7fd] hover:text-[#081c3b]"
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
                  className={`absolute inset-0 rounded-xl ${
                    isDanger ? "bg-rose-600" : "bg-[#081c3b]"
                  }`}
                />
              )}

              <span className="relative z-10 inline-flex items-center gap-2">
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
                        ? "bg-white/20 text-white"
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
  );
}

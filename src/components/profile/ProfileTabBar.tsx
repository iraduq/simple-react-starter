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
      className="rounded-2xl border border-[#dce6f2] bg-white p-1.5 shadow-[0_14px_38px_-26px_rgba(8,28,59,0.15)]"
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
              className={`relative flex h-10 flex-1 shrink-0 cursor-pointer select-none items-center justify-center gap-2 whitespace-nowrap rounded-xl border-none bg-transparent px-4 text-[13px] font-semibold transition-colors duration-200 ${
                active
                  ? "text-white"
                  : isDanger
                    ? "text-rose-600 hover:bg-rose-50"
                    : "text-slate-600 hover:bg-[#f5f8fc] hover:text-[#081c3b]"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="profileActiveTabPill"
                  transition={
                    reduced
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 420, damping: 34 }
                  }
                  className={`absolute inset-0 rounded-xl ${
                    isDanger ? "bg-rose-600" : "bg-[#081c3b]"
                  }`}
                />
              )}

              <span className="relative z-10 inline-flex items-center gap-1.5">
                <Icon
                  className={`h-3.5 w-3.5 shrink-0 ${
                    active
                      ? isDanger
                        ? "text-white"
                        : "text-sky-300"
                      : isDanger
                        ? "text-rose-500"
                        : "text-[#0284c7]"
                  }`}
                />
                <span>{t.label}</span>
                {showBadge && (
                  <span
                    className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[10.5px] font-bold tabular-nums ${
                      active
                        ? "bg-white/20 text-white"
                        : "bg-[#eef6ff] text-[#0284c7]"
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

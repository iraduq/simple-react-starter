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
      className="border-b border-[#cbdcf0]"
    >
      <div className="-mb-px flex items-center gap-2 overflow-x-auto sm:gap-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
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
              className={`relative inline-flex h-12 shrink-0 cursor-pointer select-none items-center gap-2 whitespace-nowrap rounded-t-xl border-none bg-transparent px-3.5 text-[14px] font-semibold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[#0284c7]/45 sm:px-4 ${
                active
                  ? isDanger
                    ? "text-rose-700"
                    : "text-[#081c3b]"
                  : isDanger
                    ? "text-slate-600 hover:text-rose-700"
                    : "text-slate-600 hover:text-[#081c3b]"
              }`}
            >
              <Icon
                className={`h-4 w-4 shrink-0 transition-colors ${
                  active
                    ? isDanger
                      ? "text-rose-600"
                      : "text-[#0284c7]"
                    : isDanger
                      ? "text-slate-500"
                      : "text-slate-500"
                }`}
              />
              <span>{t.label}</span>
              {showBadge && (
                <span
                  className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-bold tabular-nums ${
                    active
                      ? "bg-[#081c3b] text-white"
                      : "bg-[#e6f2ff] text-[#0369a1]"
                  }`}
                >
                  {reservationsCount}
                </span>
              )}

              {active && (
                <motion.span
                  layoutId="profileTabUnderline"
                  transition={
                    reduced
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 460, damping: 36 }
                  }
                  className={`absolute right-1 bottom-0 left-1 h-[3px] rounded-full ${
                    isDanger ? "bg-rose-600" : "bg-[#0284c7]"
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}

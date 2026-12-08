import { motion } from "framer-motion";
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
  return (
    <div className="rounded-[22px] bg-white/95 backdrop-blur-md p-1.5 shadow-[0_18px_48px_-22px_rgba(19,52,102,0.22)] border border-slate-200/90">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-1">
        {PROFILE_TABS.map((t: any) => {
          const Icon = t.icon;
          const active = currentTab === t.key;
          const isDanger = t.key === "danger";
          const showBadge = t.key === "reservations" && reservationsCount > 0;

          return (
            <button
              key={t.key}
              type="button"
              onClick={() => onTabChange(t.key)}
              className={`relative flex items-center justify-center gap-2 px-3 py-2.5 rounded-2xl text-[12.5px] font-bold transition-colors duration-200 text-center select-none cursor-pointer border-none bg-transparent ${
                active
                  ? "text-white"
                  : isDanger
                    ? "text-rose-600 hover:bg-rose-50/90"
                    : "text-slate-600 hover:text-[#0f2950] hover:bg-sky-50/75"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="profileActiveTabPill"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className={`absolute inset-0 rounded-2xl ${
                    isDanger
                      ? "bg-gradient-to-r from-rose-600 to-rose-500 shadow-[0_8px_20px_-6px_rgba(225,29,72,0.55)]"
                      : "bg-gradient-to-r from-[#0f2950] via-[#133466] to-[#0284c7] shadow-[0_8px_22px_-6px_rgba(2,132,199,0.5)]"
                  }`}
                />
              )}

              <span className="relative z-10 flex items-center justify-center gap-1.5 min-w-0">
                <Icon
                  size={14.5}
                  className={`shrink-0 ${
                    active
                      ? isDanger
                        ? "text-white"
                        : "text-sky-200"
                      : isDanger
                        ? "text-rose-500"
                        : "text-[#0284c7]"
                  }`}
                />
                <span className="truncate">{t.label}</span>
                {showBadge && (
                  <span
                    className={`ml-0.5 inline-flex h-4.5 min-w-[18px] items-center justify-center rounded-full px-1 text-[10px] font-extrabold tabular-nums ${
                      active
                        ? "bg-white/20 text-white"
                        : "bg-sky-100 text-[#0284c7]"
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
    </div>
  );
}

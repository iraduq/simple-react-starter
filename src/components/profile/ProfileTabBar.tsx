import { PROFILE_TABS, type TabKey } from "../../types/profile";

interface ProfileTabBarProps {
  currentTab: TabKey;
  onTabChange: (tab: TabKey) => void;
}

export default function ProfileTabBar({ currentTab, onTabChange }: ProfileTabBarProps) {
  return (
    <div className="bg-white rounded-2xl p-1.5 shadow-sm border border-slate-200/80">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-1">
        {PROFILE_TABS.map((t: any) => {
          const Icon = t.icon;
          const active = currentTab === t.key;
          const isDanger = t.key === "danger";
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => onTabChange(t.key)}
              className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-[12.5px] font-semibold transition-all duration-200 text-center select-none cursor-pointer ${
                active
                  ? isDanger
                    ? "bg-rose-600 text-white shadow-xs"
                    : "bg-[#0d2c5c] text-white shadow-xs"
                  : isDanger
                    ? "text-rose-600 hover:bg-rose-50"
                    : "text-slate-600 hover:text-[#0d2c5c] hover:bg-slate-50"
              }`}
            >
              <Icon
                size={14.5}
                className={`shrink-0 ${
                  active
                    ? isDanger
                      ? "text-white"
                      : "text-[#e2be70]"
                    : isDanger
                      ? "text-rose-500"
                      : "text-slate-400"
                }`}
              />
              <span className="truncate">{t.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

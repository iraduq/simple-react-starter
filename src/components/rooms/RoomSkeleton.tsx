export default function RoomSkeleton() {
  return (
    <div className="rounded-[28px] overflow-hidden border border-slate-200/80 bg-white p-5 sm:p-7 shadow-[0_12px_36px_-22px_rgba(15,41,80,0.12)]">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-9 items-center">
        <div className="lg:col-span-7 space-y-2.5">
          <div className="h-[270px] sm:h-[340px] bg-slate-100 rounded-[22px] animate-pulse" />
          <div className="grid grid-cols-4 gap-2">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-[64px] bg-slate-100 rounded-xl animate-pulse" />
            ))}
          </div>
        </div>
        <div className="lg:col-span-5 space-y-4">
          <div className="flex justify-between">
            <div className="h-4 w-24 rounded-full bg-slate-100 animate-pulse" />
            <div className="h-6 w-24 rounded-full bg-slate-100 animate-pulse" />
          </div>
          <div className="h-8 w-3/4 rounded-xl bg-slate-200/80 animate-pulse" />
          <div className="flex gap-2">
            <div className="h-8 w-28 rounded-xl bg-sky-50 animate-pulse" />
            <div className="h-8 w-20 rounded-xl bg-sky-50 animate-pulse" />
          </div>
          <div className="h-16 w-full rounded-xl bg-slate-100 animate-pulse" />
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
            <div className="h-9 w-32 rounded-xl bg-slate-200/80 animate-pulse" />
            <div className="h-11 w-36 rounded-2xl bg-slate-200/80 animate-pulse" />
          </div>
        </div>
      </div>
    </div>
  );
}

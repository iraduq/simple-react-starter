export default function RoomSkeleton() {
  return (
    <div className="rounded-3xl overflow-hidden border border-slate-200/80 bg-white p-6 md:p-8 shadow-xs">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 h-[320px] sm:h-[380px] bg-slate-100 rounded-tl-[72px] rounded-br-[72px] rounded-tr-[18px] rounded-bl-[18px] animate-pulse" />
        <div className="lg:col-span-5 space-y-4">
          <div className="h-4 w-28 rounded bg-slate-100 animate-pulse" />
          <div className="h-8 w-3/4 rounded bg-slate-100 animate-pulse" />
          <div className="h-16 w-full rounded bg-slate-100 animate-pulse" />
          <div className="grid grid-cols-2 gap-3">
            <div className="h-14 rounded-xl bg-slate-100 animate-pulse" />
            <div className="h-14 rounded-xl bg-slate-100 animate-pulse" />
          </div>
          <div className="h-20 w-full rounded-2xl bg-slate-100 animate-pulse" />
        </div>
      </div>
    </div>
  );
}

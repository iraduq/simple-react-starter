import { motion } from "framer-motion";

export default function ChatRoomSkeleton() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      className="mt-2.5 w-full overflow-hidden rounded-[20px] border border-sky-100/90 bg-white/90 p-3 shadow-[0_12px_28px_-16px_rgba(15,41,80,0.18)] backdrop-blur-md"
      aria-label="Se caută camerele potrivite..."
    >
      <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl bg-slate-200/75">
        <div className="h-full w-full animate-pulse bg-gradient-to-r from-slate-200 via-sky-100/80 to-slate-200" />
      </div>
      <div className="mt-3 space-y-2 px-1">
        <div className="flex items-center justify-between gap-3">
          <div className="h-4 w-36 rounded-full bg-slate-200/85 animate-pulse" />
          <div className="h-4 w-16 rounded-full bg-sky-100/90 animate-pulse" />
        </div>
        <div className="h-3 w-4/5 rounded-full bg-slate-100 animate-pulse" />
        <div className="flex gap-2 pt-1">
          <div className="h-9 flex-1 rounded-xl bg-sky-100/80 animate-pulse" />
          <div className="h-9 w-24 rounded-xl bg-slate-100 animate-pulse" />
        </div>
      </div>
    </motion.div>
  );
}

import { useEffect, useState } from "react";
import { Check, Copy, Download, MapPin, Pause, Play, RotateCcw } from "lucide-react";
import HotelSceneLottie from "../HotelSceneLottie";
import HotelIconLottie from "../HotelIconLottie";
import { HOTEL_SCENES, ORDER_TRACKER_SCENES, type HotelSceneMeta } from "../sceneLottieData";
import { HOTEL_ICONS, type HotelIconMeta } from "../iconLottieData";
import { useToast } from "../../Toast";

const STEP_MS = 4500;

function downloadJson(name: string, data: unknown) {
  const blob = new Blob([JSON.stringify(data)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `hotel-radu-${name}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

function useCopy() {
  const { toast } = useToast();
  const [copied, setCopied] = useState<string | null>(null);
  const copy = (key: string, text: string) => {
    navigator.clipboard
      .writeText(text)
      .then(() => {
        setCopied(key);
        toast("Am copiat codul.", "success");
        setTimeout(() => setCopied(null), 2000);
      })
      .catch(() => toast("Nu am putut copia codul.", "error"));
  };
  return { copied, copy };
}

function SectionTitle({ eyebrow, title, children }: { eyebrow: string; title: string; children?: React.ReactNode }) {
  return (
    <div className="mb-7">
      <p className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.22em] text-[#c69a3f]">
        <span className="h-px w-8 bg-[#c69a3f]" />
        {eyebrow}
      </p>
      <h2 className="mt-2 font-['Cormorant_Garamond',serif] text-[34px] sm:text-[40px] leading-tight text-[#0d2c5c]">
        {title}
      </h2>
      {children && <p className="mt-2 max-w-2xl text-[14px] leading-relaxed text-[#64748b]">{children}</p>}
    </div>
  );
}

function OrderTrackerDemo() {
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);

  useEffect(() => {
    if (!auto) return;
    const timer = setInterval(() => setActive((i) => (i + 1) % ORDER_TRACKER_SCENES.length), STEP_MS);
    return () => clearInterval(timer);
  }, [auto]);

  const current = ORDER_TRACKER_SCENES[active];
  const progress = (active / (ORDER_TRACKER_SCENES.length - 1)) * 100;

  return (
    <div className="rounded-[28px] bg-[#0d2c5c] p-5 sm:p-8 shadow-[0_20px_60px_rgba(13,44,92,0.25)]">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#c69a3f]">Urmărirea comenzii</p>
          <h3 className="mt-1 font-['Cormorant_Garamond',serif] text-3xl sm:text-4xl text-white">Comanda ta #ORD-7783</h3>
        </div>
        <button
          type="button"
          onClick={() => setAuto((v) => !v)}
          className="shrink-0 inline-flex items-center gap-2 rounded-full border border-[#c69a3f]/60 px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-white hover:bg-white/10 transition cursor-pointer"
        >
          {auto ? <Pause size={13} className="text-[#c69a3f]" /> : <Play size={13} className="text-[#c69a3f]" />}
          {auto ? "Oprește" : "Pornește"}
        </button>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] items-center">
        <div className="rounded-2xl overflow-hidden ring-1 ring-[#c69a3f]/30">
          <HotelSceneLottie id={current.id} playKey={active} />
        </div>

        <div>
          <div className="relative h-1 rounded-full bg-white/10 overflow-hidden">
            <div
              className="absolute inset-y-0 left-0 rounded-full bg-[#c69a3f] transition-[width] duration-700"
              style={{ width: `${progress}%` }}
            />
          </div>
          <ol className="mt-5 space-y-2.5">
            {ORDER_TRACKER_SCENES.map((s, i) => {
              const done = i < active;
              const isActive = i === active;
              return (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setActive(i);
                      setAuto(false);
                    }}
                    className={`w-full flex items-center gap-3 rounded-xl border px-4 py-3 text-left transition cursor-pointer ${
                      isActive ? "border-[#c69a3f] bg-[#c69a3f]/15" : "border-white/10 hover:border-white/30"
                    }`}
                  >
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                        done || isActive ? "bg-[#c69a3f] text-[#0d2c5c]" : "bg-white/10 text-white/60"
                      }`}
                    >
                      {done ? <Check size={15} /> : s.step}
                    </span>
                    <span className={`text-sm font-bold ${isActive ? "text-white" : "text-white/60"}`}>{s.label}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </div>
  );
}

function SceneCard({ scene, copied, onCopy }: { scene: HotelSceneMeta; copied: boolean; onCopy: () => void }) {
  const [replay, setReplay] = useState(0);

  return (
    <article className="flex flex-col rounded-[22px] border border-[#e1e8f0] bg-white overflow-hidden shadow-[0_10px_34px_rgba(13,44,92,0.07)]">
      <div className="relative">
        <HotelSceneLottie id={scene.id} playKey={replay} />
        <button
          type="button"
          onClick={() => setReplay((k) => k + 1)}
          title="Pornește de la început"
          className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-[#0d2c5c]/70 border border-[#c69a3f]/50 text-[#c69a3f] hover:bg-[#0d2c5c] transition cursor-pointer"
        >
          <RotateCcw size={14} />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-['Cormorant_Garamond',serif] text-2xl text-[#0d2c5c]">{scene.title}</h3>
        <p className="mt-1 text-[13.5px] text-[#64748b] leading-relaxed">{scene.description}</p>

        <p className="mt-4 text-[11px] font-bold uppercase tracking-[0.16em] text-[#c69a3f]">Unde o poți pune</p>
        <ul className="mt-2 space-y-1.5">
          {scene.whereToUse.map((w) => (
            <li key={w} className="flex gap-2 text-[13px] text-[#334155]">
              <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rotate-45 bg-[#c69a3f]" />
              {w}
            </li>
          ))}
        </ul>
        <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-[#64748b]">
          <MapPin size={13} className="text-[#c69a3f]" />
          <code className="font-bold text-[#0d2c5c]">{scene.route}</code>
        </p>

        <div className="mt-auto pt-5 flex gap-2">
          <button
            type="button"
            onClick={onCopy}
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-[#0d2c5c] hover:bg-[#163c78] px-4 py-2 text-xs font-bold text-white transition cursor-pointer"
          >
            {copied ? <Check size={13} className="text-[#c69a3f]" /> : <Copy size={13} className="text-[#c69a3f]" />}
            {copied ? "Copiat" : "Copiază codul"}
          </button>
          <button
            type="button"
            onClick={() => downloadJson(scene.id, scene.animationData)}
            title="Descarcă fișierul .json"
            className="inline-flex items-center justify-center rounded-full border border-[#e1e8f0] hover:border-[#c69a3f] px-3 py-2 text-[#0d2c5c] transition cursor-pointer"
          >
            <Download size={14} />
          </button>
        </div>
      </div>
    </article>
  );
}

function IconCard({ icon, copied, onCopy }: { icon: HotelIconMeta; copied: boolean; onCopy: () => void }) {
  return (
    <article className="group flex flex-col items-center rounded-[20px] border border-[#e1e8f0] bg-white p-4 text-center transition hover:border-[#c69a3f]/60 hover:shadow-[0_10px_30px_rgba(13,44,92,0.08)]">
      <div className="flex h-[92px] w-[92px] items-center justify-center rounded-full bg-[#fdf8ec]">
        <HotelIconLottie id={icon.id} size={76} />
      </div>
      <h3 className="mt-3 text-[14px] font-bold text-[#0d2c5c]">{icon.title}</h3>
      <p className="mt-1 text-[12px] leading-snug text-[#64748b]">{icon.whereToUse}</p>
      <div className="mt-auto pt-3 flex gap-1.5">
        <button
          type="button"
          onClick={onCopy}
          title="Copiază codul"
          className="inline-flex items-center gap-1 rounded-full border border-[#e1e8f0] px-3 py-1.5 text-[11px] font-bold text-[#0d2c5c] hover:border-[#0d2c5c] transition cursor-pointer"
        >
          {copied ? <Check size={12} className="text-[#c69a3f]" /> : <Copy size={12} className="text-[#c69a3f]" />}
          {copied ? "Copiat" : "Cod"}
        </button>
        <button
          type="button"
          onClick={() => downloadJson(icon.id, icon.animationData)}
          title="Descarcă fișierul .json"
          className="inline-flex items-center rounded-full border border-[#e1e8f0] px-2.5 py-1.5 text-[#0d2c5c] hover:border-[#0d2c5c] transition cursor-pointer"
        >
          <Download size={12} />
        </button>
      </div>
    </article>
  );
}

export default function LottieScenesSection() {
  const { copied, copy } = useCopy();

  return (
    <>
      <section className="mt-10">
        <OrderTrackerDemo />
      </section>

      <section className="mt-16">
        <SectionTitle eyebrow="Scene animate" title="Pentru comenzi, rezervări și check-in">
          Fiecare card spune pe ce pagină s-ar potrivi scena. „Copiază codul” îți dă linia de pus în pagină.
        </SectionTitle>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {HOTEL_SCENES.map((s) => (
            <SceneCard
              key={s.id}
              scene={s}
              copied={copied === s.id}
              onCopy={() => copy(s.id, `<HotelSceneLottie id="${s.id}" />`)}
            />
          ))}
        </div>
      </section>

      <section className="mt-16">
        <SectionTitle eyebrow="Iconițe animate" title="Setul Hotel Radu">
          Douăzeci de iconițe în culorile site-ului, pentru butoane, liste și carduri. Le poți pune la orice mărime,
          de exemplu <code className="font-bold text-[#0d2c5c]">{'<HotelIconLottie id="icon-bell" size={48} />'}</code>.
        </SectionTitle>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {HOTEL_ICONS.map((i) => (
            <IconCard
              key={i.id}
              icon={i}
              copied={copied === i.id}
              onCopy={() => copy(i.id, `<HotelIconLottie id="${i.id}" size={48} />`)}
            />
          ))}
        </div>
      </section>
    </>
  );
}

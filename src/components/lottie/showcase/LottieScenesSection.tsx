import { useEffect, useState } from "react";
import { Check, Copy, Download, MapPin, Pause, Play, RotateCcw } from "lucide-react";
import HotelSceneLottie from "../HotelSceneLottie";
import { HOTEL_SCENES, ORDER_TRACKER_SCENES, type HotelSceneMeta } from "../sceneLottieData";
import { useToast } from "../../Toast";

const STEP_MS = 4200;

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
    <div className="rounded-[26px] border border-[#e1e8f0] bg-white p-5 sm:p-8 shadow-[0_12px_45px_rgba(13,44,92,0.06)]">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#c69a3f]">Exemplu: urmărirea comenzii</p>
          <h2 className="mt-1 font-['Outfit',sans-serif] text-2xl sm:text-3xl font-bold text-[#0d2c5c]">
            Comanda ta #ORD-7783
          </h2>
          <p className="mt-1 text-sm text-[#64748b] max-w-xl">
            Așa ar arăta pagina de comandă cu scenele de mai jos. Pașii se schimbă singuri la câteva secunde, sau
            poți da click pe unul.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setAuto((v) => !v)}
          className={`shrink-0 inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] border transition cursor-pointer ${
            auto
              ? "bg-[#0d2c5c] text-white border-[#0d2c5c]"
              : "bg-white text-[#0d2c5c] border-[#e1e8f0] hover:border-[#0d2c5c]"
          }`}
        >
          {auto ? <Pause size={13} className="text-[#c69a3f]" /> : <Play size={13} className="text-[#c69a3f]" />}
          {auto ? "Oprește" : "Pornește"}
        </button>
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] items-center">
        <div className="rounded-2xl bg-[#f8fafc] border border-[#eef2f7] overflow-hidden">
          <HotelSceneLottie id={current.id} playKey={active} />
        </div>

        <div>
          <div className="relative h-1.5 rounded-full bg-[#eef2f7] overflow-hidden">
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
                      isActive
                        ? "border-[#c69a3f] bg-[#fdf8ec]"
                        : "border-[#e1e8f0] bg-white hover:border-[#0d2c5c]/40"
                    }`}
                  >
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                        done
                          ? "bg-emerald-500 text-white"
                          : isActive
                            ? "bg-[#0d2c5c] text-white"
                            : "bg-[#eef2f7] text-[#64748b]"
                      }`}
                    >
                      {done ? <Check size={15} /> : s.step}
                    </span>
                    <span className={`text-sm font-bold ${isActive ? "text-[#0d2c5c]" : "text-[#64748b]"}`}>
                      {s.label}
                    </span>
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

function SceneCard({ scene }: { scene: HotelSceneMeta }) {
  const { toast } = useToast();
  const [replay, setReplay] = useState(0);
  const [copied, setCopied] = useState(false);

  const snippet = `<HotelSceneLottie id="${scene.id}" />`;

  const copy = () => {
    navigator.clipboard
      .writeText(snippet)
      .then(() => {
        setCopied(true);
        toast("Am copiat codul.", "success");
        setTimeout(() => setCopied(false), 2000);
      })
      .catch(() => toast("Nu am putut copia codul.", "error"));
  };

  const download = () => {
    const blob = new Blob([JSON.stringify(scene.animationData)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `hotel-radu-${scene.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <article className="flex flex-col rounded-[22px] border border-[#e1e8f0] bg-white overflow-hidden shadow-[0_8px_30px_rgba(13,44,92,0.05)]">
      <div className="relative bg-[#f8fafc] border-b border-[#eef2f7]">
        <HotelSceneLottie id={scene.id} playKey={replay} />
        <button
          type="button"
          onClick={() => setReplay((k) => k + 1)}
          title="Pornește de la început"
          className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 border border-[#e1e8f0] text-[#0d2c5c] hover:border-[#0d2c5c] transition cursor-pointer"
        >
          <RotateCcw size={14} />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-['Outfit',sans-serif] text-lg font-bold text-[#0d2c5c]">{scene.title}</h3>
        <p className="mt-1 text-[13.5px] text-[#64748b] leading-relaxed">{scene.description}</p>

        <p className="mt-4 text-[11px] font-bold uppercase tracking-[0.16em] text-[#c69a3f]">Unde o poți pune</p>
        <ul className="mt-2 space-y-1.5">
          {scene.whereToUse.map((w) => (
            <li key={w} className="flex gap-2 text-[13px] text-[#334155]">
              <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#c69a3f]" />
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
            onClick={copy}
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-[#0d2c5c] hover:bg-[#163c78] px-4 py-2 text-xs font-bold text-white transition cursor-pointer"
          >
            {copied ? <Check size={13} /> : <Copy size={13} />}
            {copied ? "Copiat" : "Copiază codul"}
          </button>
          <button
            type="button"
            onClick={download}
            title="Descarcă fișierul .json"
            className="inline-flex items-center justify-center rounded-full border border-[#e1e8f0] hover:border-[#0d2c5c] px-3 py-2 text-[#0d2c5c] transition cursor-pointer"
          >
            <Download size={14} />
          </button>
        </div>
      </div>
    </article>
  );
}

export default function LottieScenesSection() {
  return (
    <section className="mt-10">
      <OrderTrackerDemo />

      <div className="mt-12">
        <h2 className="font-['Outfit',sans-serif] text-2xl sm:text-3xl font-bold text-[#0d2c5c]">Scene animate</h2>
        <p className="mt-1 text-sm text-[#64748b] max-w-2xl">
          Fiecare card spune pe ce pagină s-ar potrivi scena. Butonul „Copiază codul” îți dă linia de pus în
          pagină, de exemplu <code className="font-bold text-[#0d2c5c]">{'<HotelSceneLottie id="scene-courier" />'}</code>.
        </p>
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {HOTEL_SCENES.map((s) => (
            <SceneCard key={s.id} scene={s} />
          ))}
        </div>
      </div>

      <div className="mt-14 border-t border-[#e1e8f0] pt-10">
        <h2 className="font-['Outfit',sans-serif] text-2xl sm:text-3xl font-bold text-[#0d2c5c]">Iconițe mici</h2>
        <p className="mt-1 text-sm text-[#64748b] max-w-2xl">
          Variantele pătrate, pentru butoane, badge-uri și liste.
        </p>
      </div>
    </section>
  );
}

import { useState } from "react";
import { Check, Copy, Download, Gauge, MapPin, RotateCcw } from "lucide-react";
import HotelSceneLottie from "../HotelSceneLottie";
import HotelIconLottie from "../HotelIconLottie";
import { HOTEL_SCENES, type HotelSceneMeta } from "../sceneLottieData";
import { HOTEL_ICONS, type HotelIconMeta } from "../iconLottieData";
import { useToast } from "../../Toast";
import OrderTrackerDemo from "./OrderTrackerDemo";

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
        toast(`Am copiat: ${text}`, "success");
        setTimeout(() => setCopied(null), 2000);
      })
      .catch(() => toast("Nu am putut copia codul.", "error"));
  };
  return { copied, copy };
}

function SectionTitle({ eyebrow, title, children }: { eyebrow: string; title: string; children?: React.ReactNode }) {
  return (
    <div className="mb-7">
      <p className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.22em] text-[#ff5a5f]">
        <span className="h-px w-8 bg-[#ff5a5f]" />
        {eyebrow}
      </p>
      <h2 className="mt-2 font-['Cormorant_Garamond',serif] text-[34px] sm:text-[40px] leading-tight text-[#2d1b4e]">
        {title}
      </h2>
      {children && <p className="mt-2 max-w-2xl text-[14px] leading-relaxed text-[#64748b]">{children}</p>}
    </div>
  );
}

function SceneCard({ scene, copied, onCopy }: { scene: HotelSceneMeta; copied: boolean; onCopy: (spd: number) => void }) {
  const [replay, setReplay] = useState(0);
  const [spd, setSpd] = useState<number>(scene.speed ?? 3.5);

  return (
    <article className="flex flex-col rounded-[22px] border border-[#e1e8f0] bg-white overflow-hidden shadow-[0_10px_34px_rgba(45,27,78,0.06)]">
      <div className="relative">
        <HotelSceneLottie id={scene.id} speed={spd} loop playKey={replay} />
        <button
          type="button"
          onClick={() => setReplay((k) => k + 1)}
          title="Pornește de la început"
          className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 border border-[#fed7aa] text-[#ff5a5f] hover:bg-white transition cursor-pointer shadow-xs"
        >
          <RotateCcw size={14} />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-['Cormorant_Garamond',serif] text-2xl font-bold text-[#2d1b4e]">{scene.title}</h3>
          <label className="inline-flex items-center gap-1.5 rounded-full bg-[#fff7ed] border border-[#fed7aa] px-2.5 py-1 text-[11px] font-bold text-[#ea580c]">
            <Gauge size={12} />
            <span>speed={spd}</span>
            <input
              type="number"
              min={0.5}
              max={10}
              step={0.5}
              value={spd}
              onChange={(e) => setSpd(Math.max(0.5, Number(e.target.value) || 3.5))}
              className="w-11 bg-transparent text-right font-mono font-bold text-[#2d1b4e] outline-none"
            />
          </label>
        </div>
        <p className="mt-1 text-[13.5px] text-[#64748b] leading-relaxed">{scene.description}</p>

        <p className="mt-4 text-[11px] font-bold uppercase tracking-[0.16em] text-[#ff5a5f]">Unde o poți pune</p>
        <ul className="mt-2 space-y-1.5">
          {scene.whereToUse.map((w) => (
            <li key={w} className="flex gap-2 text-[13px] text-[#334155]">
              <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rotate-45 bg-[#10b981]" />
              {w}
            </li>
          ))}
        </ul>
        <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-[#64748b]">
          <MapPin size={13} className="text-[#ff5a5f]" />
          <code className="font-bold text-[#2d1b4e]">{scene.route}</code>
        </p>

        <div className="mt-auto pt-5 flex gap-2">
          <button
            type="button"
            onClick={() => onCopy(spd)}
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-[#2d1b4e] hover:bg-[#4c1d95] px-4 py-2 text-xs font-bold text-white transition cursor-pointer"
          >
            {copied ? <Check size={13} className="text-[#10b981]" /> : <Copy size={13} className="text-[#fbbf24]" />}
            {copied ? "Copiat" : `Copiază speed={${spd}}`}
          </button>
          <button
            type="button"
            onClick={() => downloadJson(scene.id, scene.animationData)}
            title="Descarcă fișierul .json"
            className="inline-flex items-center justify-center rounded-full border border-[#e1e8f0] hover:border-[#ff5a5f] px-3 py-2 text-[#2d1b4e] transition cursor-pointer"
          >
            <Download size={14} />
          </button>
        </div>
      </div>
    </article>
  );
}

function IconCard({ icon, copied, onCopy }: { icon: HotelIconMeta; copied: boolean; onCopy: (spd: number) => void }) {
  const [spd, setSpd] = useState<number>(icon.speed ?? 3.5);

  return (
    <article className="group flex flex-col items-center rounded-[20px] border border-[#e1e8f0] bg-white p-4 text-center transition hover:border-[#ff5a5f]/50 hover:shadow-[0_10px_30px_rgba(255,90,95,0.1)]">
      <div className={`flex h-[94px] w-[94px] items-center justify-center rounded-full ${icon.bgTint}`}>
        <HotelIconLottie id={icon.id} size={76} speed={spd} loop />
      </div>
      <h3 className="mt-3 text-[14px] font-bold text-[#2d1b4e]">{icon.title}</h3>
      <p className="mt-1 text-[12px] leading-snug text-[#64748b]">{icon.whereToUse}</p>
      <label className="mt-2 inline-flex items-center gap-1 rounded-full bg-[#f8fafc] border border-[#e2e8f0] px-2.5 py-0.5 text-[11px] font-bold text-[#64748b]">
        <span>speed=</span>
        <input
          type="number"
          min={0.5}
          max={10}
          step={0.5}
          value={spd}
          onChange={(e) => setSpd(Math.max(0.5, Number(e.target.value) || 3.5))}
          className="w-10 bg-transparent text-center font-mono font-bold text-[#ff5a5f] outline-none"
        />
      </label>
      <div className="mt-auto pt-2.5 flex gap-1.5">
        <button
          type="button"
          onClick={() => onCopy(spd)}
          title="Copiază codul cu speed"
          className="inline-flex items-center gap-1 rounded-full border border-[#e1e8f0] px-3 py-1.5 text-[11px] font-bold text-[#2d1b4e] hover:border-[#ff5a5f] transition cursor-pointer"
        >
          {copied ? <Check size={12} className="text-[#10b981]" /> : <Copy size={12} className="text-[#ff5a5f]" />}
          {copied ? "Copiat" : "Cod"}
        </button>
        <button
          type="button"
          onClick={() => downloadJson(icon.id, icon.animationData)}
          title="Descarcă fișierul .json"
          className="inline-flex items-center rounded-full border border-[#e1e8f0] px-2.5 py-1.5 text-[#2d1b4e] hover:border-[#ff5a5f] transition cursor-pointer"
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
        <OrderTrackerDemo defaultSpeed={3.5} />
      </section>

      <section className="mt-16">
        <SectionTitle eyebrow="Scene animate în loop continuu" title="Culori vii, fără fundal albastru închis">
          Fiecare scenă rulează în loop non-stop și primește <code className="font-bold text-[#ff5a5f]">speed={`{3.5}`}</code> (sau îl poți modifica din <code className="font-bold text-[#2d1b4e]">SCENE_SPEEDS</code> în <code className="font-bold text-[#2d1b4e]">sceneLottieData.ts</code>).
        </SectionTitle>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {HOTEL_SCENES.map((s) => (
            <SceneCard
              key={s.id}
              scene={s}
              copied={copied === s.id}
              onCopy={(spd) => copy(s.id, `<HotelSceneLottie id="${s.id}" speed={${spd}} />`)}
            />
          ))}
        </div>
      </section>

      <section className="mt-16">
        <SectionTitle eyebrow="Iconițe animate în culori vesele" title="Setul de 20 iconițe în loop non-stop">
          Poți seta viteza individual pentru fiecare din <code className="font-bold text-[#2d1b4e]">ICON_SPEEDS</code> în <code className="font-bold text-[#2d1b4e]">iconLottieData.ts</code> sau direct în pagină:{" "}
          <code className="font-bold text-[#ff5a5f]">{'<HotelIconLottie id="icon-car" size={48} speed={3.5} />'}</code>.
        </SectionTitle>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {HOTEL_ICONS.map((i) => (
            <IconCard
              key={i.id}
              icon={i}
              copied={copied === i.id}
              onCopy={(spd) => copy(i.id, `<HotelIconLottie id="${i.id}" size={48} speed={${spd}} />`)}
            />
          ))}
        </div>
      </section>
    </>
  );
}

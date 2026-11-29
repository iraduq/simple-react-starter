import HotelSceneLottie from "../lottie/HotelSceneLottie";
import HotelIconLottie from "../lottie/HotelIconLottie";

export default function CheckInHeader() {
  return (
    <div className="mb-8 rounded-3xl border border-[#e1e8f0] bg-white p-6 sm:p-7 shadow-[0_10px_35px_rgba(13,44,92,0.05)]">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        <div className="md:col-span-7 text-center md:text-left">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#c69a3f]/30 bg-[#fdf8ec] px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-[#9c7624]">
            <HotelIconLottie id="icon-keycard" size={24} speed={3.5} />
            Check-in online și cheie digitală
          </span>
          <h1
            className="mt-3 text-[clamp(1.8rem,3.2vw,2.4rem)] text-[#0d2c5c] font-semibold leading-tight"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Acces Digital · Hotel Radu
          </h1>
          <p className="mt-2 text-[14px] text-[#6b7c99] leading-relaxed">
            Confirmă sosirea în câteva secunde și primești instant codul PIN și cheia digitală Smart Lock pentru ușa camerei tale, fără așteptare la recepție.
          </p>
        </div>

        <div className="md:col-span-5">
          <div className="max-w-[270px] mx-auto rounded-2xl overflow-hidden border border-[#ede9fe] shadow-sm">
            <HotelSceneLottie id="scene-keycard" speed={3.5} />
          </div>
        </div>
      </div>
    </div>
  );
}

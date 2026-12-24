import { Link } from "react-router-dom";
import { ArrowLeft, KeyRound, ShieldCheck, Sparkles } from "lucide-react";

interface AuthHeroPaneProps {
  title: string;
  subtitle: string;
  bgImage?: string;
}

export default function AuthHeroPane({
  title,
  subtitle,
  bgImage = "https://images.pexels.com/photos/1320684/pexels-photo-1320684.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop",
}: AuthHeroPaneProps) {
  return (
    <>
      {/* Antet doar pe telefon / tabletă, peste fotografia de fundal */}
      <header className="min-[900px]:hidden px-5 pt-6 pb-2 text-white text-center">
        <div className="flex justify-start">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/20 bg-white/10 backdrop-blur-md text-[12px] font-bold tracking-[0.06em] text-white/95 no-underline"
          >
            <ArrowLeft size={14} /> Înapoi acasă
          </Link>
        </div>
        <h2 className="mt-5 mx-auto max-w-[340px] text-[28px] font-extrabold tracking-[-0.03em] leading-[1.14] text-white">
          {title}
        </h2>
        <p className="mt-2.5 mx-auto max-w-[340px] text-[14.5px] leading-relaxed text-sky-100/85">
          {subtitle}
        </p>
      </header>

      <div
        className="fixed inset-0 -z-10 bg-cover bg-center min-[900px]:relative min-[900px]:z-0 min-[900px]:flex-[1.15] overflow-hidden"
        style={{ backgroundImage: `url(${bgImage})` }}
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(145deg, rgba(6,22,48,0.52) 0%, rgba(8,28,59,0.88) 60%, rgba(6,24,52,0.96) 100%)",
          }}
        />

        <svg
          className="absolute bottom-0 -right-px w-[13%] h-full z-[2] max-[899px]:hidden"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <polygon fill="#ffffff" points="0,100 100,0 100,100" />
        </svg>

        <div className="relative z-[3] h-full flex-col justify-between p-[48px_88px_56px_52px] text-white hidden min-[900px]:flex">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-white/20 bg-white/10 backdrop-blur-md text-[12.5px] font-bold tracking-[0.04em] text-white/95 hover:bg-white hover:text-[#081c3b] transition-all duration-200 self-start no-underline"
          >
            <ArrowLeft size={15} /> Înapoi acasă
          </Link>

          <div className="space-y-6">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-sky-300/30 bg-sky-400/15 px-3.5 py-1.5 backdrop-blur-sm mb-5">
                <span className="h-1.5 w-1.5 rounded-full bg-sky-300" />
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-sky-200">
                  Hotel Radu · Eforie Nord
                </span>
              </div>
              <h2 className="text-[clamp(2.3rem,3.6vw,3.3rem)] font-extrabold tracking-[-0.03em] leading-[1.08] mb-5 max-w-[520px] text-white">
                {title}
              </h2>
              <p className="text-[16.5px] leading-[1.7] text-sky-100/85 max-w-[460px] m-0">
                {subtitle}
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5 pt-2 max-w-[480px]">
              <span className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 text-[12.5px] font-semibold text-white/95 backdrop-blur-md">
                <KeyRound size={14} className="text-sky-300" />
                Self check-in &amp; PIN Smart Lock
              </span>
              <span className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 text-[12.5px] font-semibold text-white/95 backdrop-blur-md">
                <Sparkles size={14} className="text-sky-300" />
                Concierge AI 24/7
              </span>
              <span className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 text-[12.5px] font-semibold text-white/95 backdrop-blur-md">
                <ShieldCheck size={14} className="text-sky-300" />
                Tarif direct garantat
              </span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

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
    <header className="min-[900px]:hidden px-5 pt-5 text-white text-center">
      <div className="flex justify-start">
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full border border-white/20 bg-white/10 backdrop-blur-md text-[11px] font-bold uppercase tracking-[0.12em] text-white/90 no-underline"
        >
          <ArrowLeft size={14} /> Înapoi acasă
        </Link>
      </div>
      <h2 className="!font-['Plus_Jakarta_Sans',sans-serif] mt-5 mx-auto max-w-[340px] text-[26px] font-extrabold tracking-[-0.03em] leading-[1.15] text-white">
        {title}
      </h2>
      <p className="mt-2 mx-auto max-w-[340px] text-[13.5px] leading-relaxed text-white/80 font-light">
        {subtitle}
      </p>
    </header>
    <div
      className="fixed inset-0 -z-10 bg-cover bg-center min-[900px]:relative min-[900px]:z-0 min-[900px]:flex-[1.2] overflow-hidden"
      style={{ backgroundImage: `url(${bgImage})` }}
    >
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(135deg, rgba(6,22,48,0.55) 0%, rgba(8,28,59,0.92) 100%)",
        }}
      />

      <svg
        className="absolute bottom-0 -right-px w-[15%] h-full z-[2] max-[899px]:hidden"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
      >
        <polygon fill="#ffffff" points="0,100 100,0 100,100" />
      </svg>
      <div className="relative z-[3] h-full flex-col justify-between p-[50px_80px_80px_50px] text-white hidden min-[900px]:flex">
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/15 bg-white/10 backdrop-blur-md text-[12px] font-bold uppercase tracking-[0.12em] text-white/90 hover:bg-white hover:text-[#081c3b] transition-all duration-200 self-start no-underline"
        >
          <ArrowLeft size={15} /> Înapoi acasă
        </Link>
        <div>
          <div className="inline-flex items-center gap-2 mb-4">
            <span className="h-1.5 w-1.5 rounded-full bg-[#e2be70]" />
            <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#e2be70]">
              Hotel Radu · Mamaia
            </span>
          </div>
          <h2 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[clamp(2.1rem,3.6vw,3.1rem)] font-extrabold tracking-[-0.03em] leading-[1.08] mb-5 max-w-[500px] text-white">
            {title}
          </h2>
          <p className="text-[16px] leading-[1.7] text-white/80 font-light max-w-[440px]">
            {subtitle}
          </p>
        </div>
      </div>
    </div>
    </>
  );
}

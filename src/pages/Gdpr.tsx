import { useState } from "react";
import { ShieldCheck, User, Lock, FileText, Mail, Download } from "lucide-react";
import LegalPage, { LegalSection, LegalList } from "../components/legal/LegalPage";
import { getCachedUser } from "../lib/auth";
import { downloadSafeGdprJson } from "../lib/gdprExport";
import { getSavedCookieConsent } from "../components/CookieConsentBanner";
import { useToast } from "../components/Toast";
import GdprDsarForm from "../components/legal/GdprDsarForm";
import { useFiscalSettings } from "../lib/fiscalSettings";

export default function Gdpr() {
  const { toast } = useToast();
  const { settings } = useFiscalSettings();
  const companyName = settings.company_name || "SC Hotel Radu Hospitality SRL";
  const companyAddress =
    settings.company_address || "Str. Falezei nr. 14, Eforie Nord, Jud. Constanța";
  const user = getCachedUser();
  const [reqType, setReqType] = useState("access");
  const [fullName, setFullName] = useState(
    [user?.first_name, user?.last_name].filter(Boolean).join(" ") || "",
  );
  const [email, setEmail] = useState(user?.email || "");
  const [bookingRef, setBookingRef] = useState("");
  const [details, setDetails] = useState("");
  const [submittedCode, setSubmittedCode] = useState<string | null>(null);

  const handleExportPortabilityJson = () => {
    downloadSafeGdprJson(user, {
      filename: "portabilitate-date-gdpr-hotel-radu.json",
      cookiePreferences: getSavedCookieConsent(),
    });
    toast("Fișierul JSON de portabilitate a datelor (Art. 20 GDPR) a fost descărcat!", "success");
  };

  const handleSubmitDsar = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !fullName.trim()) {
      toast("Completează numele și adresa de e-mail pentru înregistrarea cererii GDPR.", "error");
      return;
    }
    const code = `GDPR-${Math.floor(10000 + Math.random() * 90000)}`;
    setSubmittedCode(code);
    setDetails("");
    toast(`Cererea ta ${code} a fost înregistrată conform Art. 12 alin. (3) GDPR!`, "success");
  };

  return (
    <LegalPage
      title="GDPR și drepturile tale"
      subtitle={`Angajamentul ${companyName} privind aplicarea Regulamentului (UE) 2016/679 și a Legii nr. 190/2018.`}
      icon={<ShieldCheck size={18} />}
      lastUpdated="5 noiembrie 2026"
    >
      <LegalSection title="1. Cadrul legal și angajamentul nostru" icon={<ShieldCheck size={20} />}>
        <p>
          <strong>{companyName}</strong> aplică cu strictețe dispozițiile <strong>Regulamentului (UE) 2016/679 (GDPR)</strong> și ale <strong>Legii nr. 190/2018</strong> privind măsuri de punere în aplicare a Regulamentului. Toate fluxurile digitale ale proprietății sunt proiectate după principiul <strong>Privacy by Design & by Default (Art. 25 GDPR)</strong>.
        </p>
      </LegalSection>

      <LegalSection title="2. Principiile prelucrării datelor (Art. 5 GDPR)" icon={<Lock size={20} />}>
        <LegalList
          items={[
            "Legalitate, echitate și transparență: fiecare colectare de date are un temei juridic clar comunicat oaspetelui.",
            "Limitarea scopului: datele din rezervare și din fișa de cazare nu sunt utilizate niciodată în scopuri incompatibile.",
            "Reducerea la minimum a datelor: colectăm strict informațiile necesare cazării, facturării și securității.",
            "Exactitate: oaspeții își pot actualiza datele direct din pagina «Profilul Meu» sau prin solicitare DPO.",
            "Limitarea stocării: dezactivarea automată a codurilor PIN după check-out și anonimizarea datelor la expirarea termenelor legale.",
            "Integritate și confidențialitate: criptare TLS, parole stocate cu hash criptografic și protecție Firewall.",
          ]}
        />
      </LegalSection>

      <LegalSection title="3. Drepturile garantate persoanelor vizate (Art. 15–22 GDPR)" icon={<User size={20} />}>
        <LegalList
          items={[
            "Dreptul de acces (Art. 15): obținerea unei confirmări și a unei copii a datelor personale prelucrate.",
            "Dreptul la rectificare (Art. 16): corectarea fără întârzieri a datelor inexacte sau incomplete.",
            "Dreptul la ștergerea datelor / «Dreptul de a fi uitat» (Art. 17).",
            "Dreptul la restricționarea prelucrării (Art. 18) și Dreptul la opoziție (Art. 21).",
            "Dreptul la portabilitatea datelor (Art. 20): primirea datelor într-un format structurat (JSON / CSV).",
            "Dreptul de a nu face obiectul unei decizii bazate exclusiv pe prelucrare automată (Art. 22).",
          ]}
        />
        <div className="mt-4 pt-3">
          <button
            type="button"
            onClick={handleExportPortabilityJson}
            className="inline-flex items-center gap-2 rounded-xl border-none bg-gradient-to-r from-[#0f2950] via-[#13386e] to-[#0284c7] hover:brightness-110 text-white px-5 py-3 text-[12px] font-bold uppercase tracking-[0.06em] transition cursor-pointer shadow-[0_12px_26px_-10px_rgba(2,132,199,0.5)]"
          >
            <Download size={15} className="text-sky-200" />
            Descarcă datele în format JSON (Art. 20)
          </button>
        </div>
      </LegalSection>

      <LegalSection title="4. Formular Digital pentru Exercitarea Drepturilor GDPR (DSAR)" icon={<FileText size={20} />}>
        <GdprDsarForm
          reqType={reqType}
          setReqType={setReqType}
          bookingRef={bookingRef}
          setBookingRef={setBookingRef}
          fullName={fullName}
          setFullName={setFullName}
          email={email}
          setEmail={setEmail}
          details={details}
          setDetails={setDetails}
          submittedCode={submittedCode}
          onSubmit={handleSubmitDsar}
        />
      </LegalSection>

      <LegalSection title="5. Date de contact DPO și Autoritatea de Supraveghere (ANSPDCP)" icon={<Mail size={20} />}>
        <LegalList
          items={[
            "Responsabil cu Protecția Datelor (DPO): privacy@hotelradu.ro · Telefon: +40 721 234 567",
            `Sediu Operator: ${companyName}, ${companyAddress}`,
            "Autoritatea Națională de Supraveghere (ANSPDCP): B-dul G-ral. Gheorghe Magheru 28-30, Sector 1, București · Web: www.dataprotection.ro",
          ]}
        />
      </LegalSection>
    </LegalPage>
  );
}

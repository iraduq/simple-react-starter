import type { FeedbackVariant } from "../../components/feedback";
import type { ConfirmTone } from "../../components/feedback";

export type AlertCategoryId =
  | "autentificare"
  | "cont"
  | "rezervari"
  | "plati"
  | "chat"
  | "admin"
  | "sistem"
  | "erori";

export type AlertFilterId = "toate" | AlertCategoryId;

export type AlertComponentKind =
  | "toast"
  | "banner"
  | "field-error"
  | "confirm"
  | "notice"
  | "loading"
  | "empty"
  | "error-page";

export interface CategoryMeta {
  id: AlertCategoryId;
  label: string;
  description: string;
}

export const ALERT_CATEGORIES: CategoryMeta[] = [
  {
    id: "autentificare",
    label: "Autentificare",
    description:
      "Login, verificare 2FA, înregistrare cont nou și fluxul de parolă uitată.",
  },
  {
    id: "cont",
    label: "Cont",
    description:
      "Profilul oaspetelui, setări 2FA, ștergere cont, recenzii și stare goală.",
  },
  {
    id: "rezervari",
    label: "Rezervări",
    description:
      "Disponibilitate, selecție date, reținere cameră, cupoane și self check-in cu PIN.",
  },
  {
    id: "plati",
    label: "Plăți",
    description:
      "Confirmare Stripe, card refuzat, verificare în curs și protecție tarif.",
  },
  {
    id: "chat",
    label: "Chat AI",
    description:
      "Asistentul digital Esy: autentificare, confirmări în conversație, voce și rețea.",
  },
  {
    id: "admin",
    label: "Admin",
    description:
      "Alerte operaționale pentru recepție, Revenue AI, RBAC și protecția cheilor secrete.",
  },
  {
    id: "sistem",
    label: "Sistem",
    description:
      "Notificări globale de conexiune, actualizare versiune și consimțământ cookie-uri.",
  },
  {
    id: "erori",
    label: "Erori și pagini speciale",
    description:
      "Paginile complete 404, 403, 500, 429, 503, versiune nouă, plată anulată și cardul local de recuperare.",
  },
];

export const KIND_LABELS: Record<AlertComponentKind, string> = {
  toast: "Toast",
  banner: "Banner în pagină",
  "field-error": "Eroare pe câmp",
  confirm: "Modal confirmare",
  notice: "Notificare persistentă",
  loading: "Încărcare",
  empty: "Stare goală",
  "error-page": "Pagină de eroare",
};

export interface AlertCatalogItem {
  id: string;
  category: AlertCategoryId;
  situation: string;
  where: string;
  kind: AlertComponentKind;
  variant: FeedbackVariant;
  title: string;
  message: string;
  badgeText?: string;
  actionLabel?: string;
  secondaryActionLabel?: string;
  /** Only for field-error previews */
  fieldLabel?: string;
  fieldValue?: string;
  fieldHint?: string;
  /** Only for confirm modals */
  confirmTone?: ConfirmTone;
  confirmLabel?: string;
  cancelLabel?: string;
  requirePasswordPreview?: boolean;
  /** Only for countdown notices (in seconds) */
  countdownSeconds?: number;
  /** Only for check-in PIN alert showcase */
  pinCode?: string;
  /** Only for error-page showcase items */
  errorPageKey?:
    | "404"
    | "403"
    | "403-auth"
    | "500"
    | "429"
    | "503"
    | "chunk"
    | "plata"
    | "plata-esuata"
    | "section";
  devRoute?: string;
}

export const ALERT_CATALOG: AlertCatalogItem[] = [
  /* ───────────────── 1. AUTENTIFICARE (+ ÎNREGISTRARE + PAROLĂ UITATĂ) ───────────────── */
  {
    id: "auth-wrong-password",
    category: "autentificare",
    situation: "Parolă greșită",
    where: "Login, după introducerea unei parole incorecte",
    kind: "banner",
    variant: "error",
    title: "Parola introdusă nu este corectă",
    message:
      "Te rugăm să verifici parola și să încerci din nou. Dacă ai uitat-o, o poți reseta în câteva secunde.",
    actionLabel: "Resetează parola",
  },
  {
    id: "auth-account-missing",
    category: "autentificare",
    situation: "Cont inexistent",
    where: "Login, când adresa de email nu este înregistrată",
    kind: "banner",
    variant: "error",
    title: "Nu am găsit un cont cu această adresă",
    message:
      "Verifică dacă ai scris corect adresa de email sau creează un cont nou pentru a-ți gestiona rezervările.",
    actionLabel: "Creează cont",
  },
  {
    id: "auth-too-many-attempts",
    category: "autentificare",
    situation: "Prea multe încercări",
    where: "Login sau resetare parolă, după depășirea limitei",
    kind: "banner",
    variant: "warning",
    title: "Prea multe încercări într-un timp scurt",
    message:
      "Pentru siguranța contului tău, autentificarea a fost oprită temporar. Încearcă din nou peste 60 de secunde.",
  },
  {
    id: "auth-session-expired",
    category: "autentificare",
    situation: "Sesiune expirată",
    where: "Global, la expirarea sesiunii cu redirecționare spre Login",
    kind: "toast",
    variant: "warning",
    title: "Sesiunea ta a expirat",
    message:
      "Te rugăm să te autentifici din nou pentru a continua în siguranță.",
  },
  {
    id: "auth-2fa-wrong",
    category: "autentificare",
    situation: "Cod 2FA greșit",
    where: "Login — verificare în doi pași, sub câmpul codului",
    kind: "field-error",
    variant: "error",
    title: "Cod de verificare incorect",
    message: "Codul din 6 cifre nu este valid sau a expirat.",
    fieldLabel: "Cod aplicație Authenticator",
    fieldValue: "491 028",
    fieldHint: "Verifică ceasul telefonului sau folosește un cod de rezervă.",
  },
  {
    id: "auth-2fa-accepted",
    category: "autentificare",
    situation: "Cod 2FA acceptat",
    where: "Login — după confirmarea codului de securitate 2FA",
    kind: "toast",
    variant: "success",
    title: "Verificare confirmată",
    message: "Codul 2FA a fost acceptat. Bine ai revenit la Hotel Radu!",
  },
  {
    id: "auth-login-success",
    category: "autentificare",
    situation: "Autentificare reușită",
    where: "Login, imediat după conectare",
    kind: "toast",
    variant: "success",
    title: "Bine ai revenit!",
    message: "Te-ai autentificat cu succes în contul tău Hotel Radu.",
  },
  {
    id: "auth-logout-success",
    category: "autentificare",
    situation: "Deconectat cu succes",
    where: "Navbar sau Profil, după apăsarea „Deloghează-te”",
    kind: "toast",
    variant: "info",
    title: "Te-ai deconectat cu succes",
    message: "Sesiunea ta a fost închisă în siguranță. Te așteptăm cu drag!",
  },
  {
    id: "register-weak-password",
    category: "autentificare",
    situation: "Înregistrare — parolă prea slabă",
    where: "Înregistrare, sub câmpul de parolă",
    kind: "field-error",
    variant: "error",
    title: "Parolă insuficient de sigură",
    message:
      "Parola trebuie să aibă cel puțin 8 caractere, o literă mare, o cifră și un simbol.",
    fieldLabel: "Parolă nouă",
    fieldValue: "vacanta",
    fieldHint: "Exemplu sigur: Mare2026!",
  },
  {
    id: "register-email-taken",
    category: "autentificare",
    situation: "Înregistrare — email deja folosit",
    where: "Înregistrare, când adresa există deja în sistem",
    kind: "banner",
    variant: "error",
    title: "Această adresă de email este deja înregistrată",
    message:
      "Dacă ai deja un cont la Hotel Radu, te poți autentifica direct sau poți reseta parola.",
    actionLabel: "Mergi la autentificare",
  },
  {
    id: "register-confirm-sent",
    category: "autentificare",
    situation: "Înregistrare — email de confirmare trimis",
    where: "Înregistrare / Verificare email, după crearea contului",
    kind: "banner",
    variant: "info",
    title: "Ți-am trimis codul de confirmare pe email",
    message:
      "Verifică inbox-ul (și folderul Spam) și introdu codul primit pentru a-ți activa contul.",
    actionLabel: "Retrimite codul",
  },
  {
    id: "register-account-created",
    category: "autentificare",
    situation: "Înregistrare — cont creat",
    where: "După confirmarea adresei de email",
    kind: "toast",
    variant: "success",
    title: "Contul tău a fost creat!",
    message:
      "Bine ai venit la Hotel Radu. Acum poți rezerva rapid și acumula puncte VIP.",
  },
  {
    id: "forgot-email-sent",
    category: "autentificare",
    situation: "Parolă uitată — email trimis",
    where: "Parolă uitată, după pasul 1",
    kind: "banner",
    variant: "info",
    title: "Instrucțiunile de resetare au fost trimise",
    message:
      "Dacă adresa există în sistem, vei primi în câteva clipe codul din 6 cifre pentru schimbarea parolei.",
  },
  {
    id: "forgot-link-expired",
    category: "autentificare",
    situation: "Parolă uitată — link sau cod expirat",
    where: "Parolă uitată, la introducerea unui cod expirat",
    kind: "banner",
    variant: "warning",
    title: "Codul de resetare a expirat",
    message:
      "Din motive de securitate, codurile sunt valabile 15 minute. Solicită unul nou și continuă.",
    actionLabel: "Trimite un cod nou",
  },
  {
    id: "forgot-password-changed",
    category: "autentificare",
    situation: "Parolă uitată — parolă schimbată",
    where: "Parolă uitată, pasul 2, înainte de redirecționare la Login",
    kind: "toast",
    variant: "success",
    title: "Parola a fost actualizată",
    message:
      "Te poți autentifica acum folosind noua ta parolă. Toate sesiunile vechi au fost închise.",
  },

  /* ───────────────── 2. CONT (+ RECENZII & STARE GOALĂ) ───────────────── */
  {
    id: "account-profile-saved",
    category: "cont",
    situation: "Date personale salvate",
    where: "Profil — Date personale, după salvare",
    kind: "toast",
    variant: "success",
    title: "Datele tale au fost salvate",
    message: "Modificările de profil au fost actualizate cu succes.",
  },
  {
    id: "account-2fa-enabled",
    category: "cont",
    situation: "2FA activat",
    where: "Profil — Securitate, după activarea autentificării în doi pași",
    kind: "banner",
    variant: "success",
    title: "Autentificarea în doi pași (2FA) este activă",
    message:
      "Contul tău este acum protejat suplimentar. Păstrează codurile de rezervă într-un loc sigur.",
    actionLabel: "Descarcă codurile",
  },
  {
    id: "account-backup-codes-copied",
    category: "cont",
    situation: "Coduri de rezervă copiate",
    where: "Profil — Modal 2FA, la apăsarea „Copiază codurile”",
    kind: "toast",
    variant: "info",
    title: "Coduri de rezervă copiate",
    message:
      "Cele 8 coduri de recuperare au fost copiate în clipboard. Salvează-le în siguranță.",
  },
  {
    id: "account-2fa-disabled",
    category: "cont",
    situation: "2FA dezactivat",
    where: "Profil — Securitate, după dezactivarea 2FA",
    kind: "toast",
    variant: "warning",
    title: "Autentificarea 2FA a fost dezactivată",
    message:
      "Poți reactiva protecția în doi pași oricând din secțiunea Securitate.",
  },
  {
    id: "account-delete-confirm",
    category: "cont",
    situation: "Ștergere cont (confirmare distructivă)",
    where: "Profil — GDPR & confidențialitate, buton „Șterge contul”",
    kind: "confirm",
    variant: "error",
    confirmTone: "destructive",
    title: "Ești sigur că vrei să ștergi contul?",
    message:
      "Această acțiune este ireversibilă. Datele personale, punctele VIP și istoricul de preferințe vor fi șterse definitiv conform GDPR.",
    confirmLabel: "Șterge contul definitiv",
    cancelLabel: "Păstrează contul",
  },
  {
    id: "reviews-thank-you",
    category: "cont",
    situation: "Recenzii — mulțumim pentru părere",
    where: "Formular recenzie / feedback după sejur, evaluare pozitivă",
    kind: "toast",
    variant: "success",
    title: "Îți mulțumim pentru părerea ta!",
    message:
      "Recenzia ta ajută alți oaspeți și ne bucură enorm echipa de la Hotel Radu.",
  },
  {
    id: "reviews-reception-notified",
    category: "cont",
    situation: "Recenzii — oaspete nemulțumit",
    where: "Formular feedback în timpul/după sejur, notă scăzută",
    kind: "banner",
    variant: "warning",
    title: "Ne pare rău, recepția a fost anunțată",
    message:
      "Îți mulțumim că ne-ai spus. Un coleg de la recepție a primit alerta și va lua legătura cu tine cât mai curând pentru a remedia situația.",
  },
  {
    id: "account-empty-bookings",
    category: "cont",
    situation: "Stare goală — nicio rezervare încă",
    where: "Rezervările mele, când oaspetele nu are încă niciun sejur",
    kind: "empty",
    variant: "info",
    title: "Nu ai încă nicio rezervare",
    message:
      "Când îți planifici următoarea escapadă la Eforie Nord, rezervările, codurile PIN și facturile tale vor apărea aici.",
    actionLabel: "Explorează camerele",
  },

  /* ───────────────── 3. REZERVĂRI ───────────────── */
  {
    id: "booking-room-unavailable",
    category: "rezervari",
    situation: "Camera nu mai e disponibilă",
    where: "Detaliu cameră, la alegerea unor date ocupate",
    kind: "banner",
    variant: "error",
    title: "Camera nu mai este disponibilă în perioada aleasă",
    message:
      "Un alt oaspete a rezervat ultimele unități pentru aceste date. Îți putem arăta alternative libere în aceleași zile.",
    actionLabel: "Vezi alte camere libere",
  },
  {
    id: "booking-invalid-dates",
    category: "rezervari",
    situation: "Datele selectate sunt invalide",
    where: "Selector Check-in / Check-out, sub câmpul de date",
    kind: "field-error",
    variant: "error",
    title: "Interval de sejur invalid",
    message: "Data de check-out trebuie să fie după data de check-in.",
    fieldLabel: "Perioadă sejur",
    fieldValue: "18 Aug 2026 → 16 Aug 2026",
    fieldHint: "Alege cel puțin o noapte de cazare.",
  },
  {
    id: "booking-room-hold-timer",
    category: "rezervari",
    situation: "Camera ținută 10 minute (cu cronometru)",
    where: "Rezumat rezervare / Checkout, în timpul blocării temporare",
    kind: "notice",
    variant: "warning",
    title: "Camera ta este rezervată temporar",
    message:
      "Am blocat Luxury Suite exclusiv pentru tine timp de 10 minute. Finalizează plata înainte ca timpul să expire.",
    countdownSeconds: 582,
    actionLabel: "Continuă spre plată",
    secondaryActionLabel: "Eliberează camera",
  },
  {
    id: "booking-confirmed",
    category: "rezervari",
    situation: "Rezervare confirmată",
    where: "Pagina BookingSuccess, după confirmarea rezervării",
    kind: "banner",
    variant: "success",
    title: "Rezervarea ta #HR-8421 este confirmată!",
    message:
      "Ți-am trimis voucherul, codul QR de check-in rapid și factura pe adresa ta de email. Abia așteptăm să te primim la mare!",
    actionLabel: "Vezi rezervarea",
  },
  {
    id: "booking-cancel-confirm",
    category: "rezervari",
    situation: "Confirmare anulare rezervare (distructivă)",
    where: "Rezervările mele, la apăsarea butonului „Anulează rezervarea”",
    kind: "confirm",
    variant: "error",
    confirmTone: "destructive",
    title: "Anulezi rezervarea #HR-8421?",
    message:
      "Camera Deluxe Double (14–17 Aug 2026) va fi eliberată imediat, iar suma achitată va fi rambursată automat conform politicii flexibile.",
    confirmLabel: "Da, anulează rezervarea",
    cancelLabel: "Păstrează rezervarea",
  },
  {
    id: "booking-cancelled",
    category: "rezervari",
    situation: "Rezervare anulată",
    where: "Rezervările mele, după confirmarea anulării",
    kind: "toast",
    variant: "info",
    title: "Rezervarea a fost anulată",
    message:
      "Confirmarea anulării și detaliile rambursării au fost trimise pe email.",
  },
  {
    id: "booking-cancel-too-late",
    category: "rezervari",
    situation: "Anulare imposibilă (prea târziu)",
    where: "Rezervările mele, când termenul de anulare gratuită a trecut",
    kind: "banner",
    variant: "warning",
    title: "Anularea online nu mai este disponibilă",
    message:
      "Termenul limită de anulare gratuită a fost depășit sau planul tarifar este nerambursabil. Contactează recepția dacă ai o situație specială.",
    actionLabel: "Contactează recepția",
  },
  {
    id: "booking-coupon-applied",
    category: "rezervari",
    situation: "Cod de reducere aplicat",
    where: "Detaliu cameră, după validarea cuponului promoțional",
    kind: "toast",
    variant: "success",
    title: "Codul VARA2026 a fost aplicat",
    message: "Ai economisit 120 RON (−15%) la totalul sejurului tău.",
  },
  {
    id: "booking-coupon-expired",
    category: "rezervari",
    situation: "Cod de reducere expirat",
    where: "Detaliu cameră, sub inputul de cupon promoțional",
    kind: "field-error",
    variant: "error",
    title: "Cupon expirat",
    message: "Codul „PRIMAVARA25” a expirat și nu mai poate fi aplicat.",
    fieldLabel: "Cod promoțional",
    fieldValue: "PRIMAVARA25",
    fieldHint: "Încearcă un cod activ din contul tău VIP.",
  },
  {
    id: "booking-checkin-pin-success",
    category: "rezervari",
    situation: "Check-in online reușit cu PIN afișat",
    where: "Pagina Self Check-in, după generarea codului Smart Lock",
    kind: "banner",
    variant: "success",
    title: "Self Check-in finalizat cu succes!",
    message:
      "Camera 301 (Luxury Suite) este pregătită pentru tine. Tastează codul PIN de mai jos pe clanța inteligentă la sosire.",
    pinCode: "4829#",
    actionLabel: "Copiază PIN-ul",
  },
  {
    id: "booking-checkin-wrong-name",
    category: "rezervari",
    situation: "Nume de familie incorect la check-in",
    where: "Pagina Check-in, verificare identitate oaspete",
    kind: "field-error",
    variant: "error",
    title: "Numele nu corespunde rezervării",
    message:
      "Numele de familie introdus nu coincide cu cel al titularului rezervării.",
    fieldLabel: "Nume de familie titular",
    fieldValue: "Ionescu",
    fieldHint: "Introdu numele exact așa cum apare pe confirmarea primită pe email.",
  },
  {
    id: "booking-low-risk-confirm",
    category: "rezervari",
    situation: "Confirmare acțiune cu risc scăzut",
    where: "Detaliu cameră, la aplicarea unui upgrade rapid de plan",
    kind: "confirm",
    variant: "info",
    confirmTone: "standard",
    title: "Adaugi mic dejun inclus la sejur?",
    message:
      "Tariful se va actualiza cu +70 RON/noapte (2 adulți × 35 RON) și include bufet suedez zilnic între 07:30 și 10:30.",
    confirmLabel: "Actualizează planul",
    cancelLabel: "Rămân la Flexibil",
  },

  /* ───────────────── 4. PLĂȚI ───────────────── */
  {
    id: "payment-success",
    category: "plati",
    situation: "Plată reușită",
    where: "După întoarcerea de la Stripe, plată confirmată prin webhook",
    kind: "toast",
    variant: "success",
    title: "Plata a fost confirmată",
    message:
      "Am primit 1.240 RON prin Stripe. Factura fiscală și confirmarea au fost trimise pe email.",
  },
  {
    id: "payment-declined",
    category: "plati",
    situation: "Plată refuzată",
    where: "Checkout / Stripe, când banca refuză tranzacția",
    kind: "notice",
    variant: "error",
    title: "Plata cu cardul a fost refuzată",
    message:
      "Banca emitentă nu a autorizat tranzacția. Verifică fondurile disponibile sau încearcă un alt card — camera rămâne blocată câteva minute.",
    actionLabel: "Reîncearcă plata",
    secondaryActionLabel: "Anulează",
  },
  {
    id: "payment-verifying",
    category: "plati",
    situation: "Plată în verificare",
    where: "Pagina BookingSuccess, cât timp se confirmă webhook-ul Stripe",
    kind: "loading",
    variant: "info",
    title: "Se verifică plata…",
    message:
      "Confirmăm tranzacția cu procesatorul de plăți. Te rugăm să nu închizi această fereastră.",
  },
  {
    id: "payment-amount-mismatch",
    category: "plati",
    situation: "Sumă nepotrivită",
    where: "Checkout, dacă tariful s-a modificat între timp pe server",
    kind: "banner",
    variant: "error",
    title: "Tariful s-a actualizat între timp",
    message:
      "Suma trimisă nu mai corespunde tarifului curent calculat pe server. Reîncarcă oferta pentru a vedea prețul exact înainte de plată.",
    actionLabel: "Recalculează tariful",
  },

  /* ───────────────── 5. CHAT AI ───────────────── */
  {
    id: "chat-login-required",
    category: "chat",
    situation: "Autentifică-te ca să vorbești cu asistentul",
    where: "Chat AI Esy, acțiune personalizată pentru vizitator neautentificat",
    kind: "banner",
    variant: "info",
    title: "Autentifică-te pentru asistență personalizată",
    message:
      "Intră în cont ca să poți confirma rezervări, comanda Room Service și vedea codul PIN direct din conversația cu Esy.",
    actionLabel: "Autentifică-te",
  },
  {
    id: "chat-cancel-confirm",
    category: "chat",
    situation: "Confirmare de anulare în chat",
    where: "Chat AI Esy, înainte de anularea unei rezervări din conversație",
    kind: "notice",
    variant: "warning",
    title: "Ești sigur că vrei să anulezi rezervarea?",
    message:
      "Dacă confirmi, rezervarea #HR-8421 (14–17 Aug) va fi anulată imediat. Poți renunța dacă te-ai răzgândit.",
    actionLabel: "Confirmă",
    secondaryActionLabel: "Renunț",
  },
  {
    id: "chat-mic-blocked",
    category: "chat",
    situation: "Microfon blocat",
    where: "Chat AI Esy, când browserul refuză accesul la microfon",
    kind: "banner",
    variant: "warning",
    title: "Accesul la microfon este blocat",
    message:
      "Permite accesul la microfon din setările browserului pentru a vorbi cu Esy, sau scrie mesajul direct în câmpul de mai jos.",
    actionLabel: "Cum activez",
  },
  {
    id: "chat-voice-started",
    category: "chat",
    situation: "Conversație vocală pornită",
    where: "Chat AI Esy, la pornirea înregistrării / modului vocal",
    kind: "toast",
    variant: "info",
    title: "Conversație vocală pornită",
    message: "Te ascult! Spune-mi ce cameră sau perioadă cauți la Eforie Nord.",
  },
  {
    id: "chat-server-unreachable",
    category: "chat",
    situation: "Serverul nu răspunde",
    where: "Chat AI Esy, timeout sau indisponibilitate temporară",
    kind: "notice",
    variant: "error",
    title: "Asistentul nu răspunde momentan",
    message:
      "Conexiunea către server a fost întreruptă temporar. Poți reîncerca mesajul sau ne poți contacta direct la recepție.",
    actionLabel: "Reîncearcă",
    secondaryActionLabel: "Sună recepția",
  },

  /* ───────────────── 6. ADMIN / PERSONAL ───────────────── */
  {
    id: "admin-unhappy-guest-urgent",
    category: "admin",
    situation: "Caz nou de oaspete nemulțumit (urgent)",
    where: "Admin — Recuperare oaspeți & alertă live în panou",
    kind: "notice",
    variant: "error",
    badgeText: "Urgent",
    title: "Caz nou de oaspete nemulțumit · Camera 204",
    message:
      "Oaspetele a raportat presiune scăzută la duș (evaluare 2★). Necesită preluare de către recepție în sub 15 minute.",
    actionLabel: "Preia cazul",
    secondaryActionLabel: "Vezi detalii",
  },
  {
    id: "admin-new-price-proposal",
    category: "admin",
    situation: "Propunere nouă de preț",
    where: "Admin — Manager venituri AI, recomandare dinamică",
    kind: "notice",
    variant: "info",
    badgeText: "Revenue AI",
    title: "Propunere nouă de tarif pentru weekendul 15–17 Aug",
    message:
      "Gradul de ocupare a atins 86%. Recomandare: +12% la Deluxe Double (de la 340 RON la 380 RON/noapte).",
    actionLabel: "Aplică tariful",
    secondaryActionLabel: "Amână",
  },
  {
    id: "admin-price-applied",
    category: "admin",
    situation: "Preț aplicat",
    where: "Admin — Prețuri & calendar, după aprobarea tarifului",
    kind: "toast",
    variant: "success",
    title: "Tariful a fost aplicat cu succes",
    message:
      "Noile prețuri sunt active live pe site și sincronizate în calendar.",
  },
  {
    id: "admin-forbidden",
    category: "admin",
    situation: "Acțiune interzisă (fără permisiune)",
    where: "Admin — protecție RBAC 403 pe acțiuni restricționate",
    kind: "banner",
    variant: "error",
    title: "Nu ai permisiunea pentru această acțiune",
    message:
      "Rolul tău actual nu include dreptul de modificare pentru această secțiune. Contactează administratorul principal.",
  },
  {
    id: "admin-reauth-secret-keys",
    category: "admin",
    situation: "Parola cerută din nou pentru chei secrete",
    where: "Admin — Variabile și Cloud, înainte de dezvăluirea cheilor API",
    kind: "confirm",
    variant: "info",
    confirmTone: "standard",
    title: "Confirmă parola pentru a accesa cheile secrete",
    message:
      "Pentru protecția configurărilor sensibile (Stripe, SMTP, Gemini), introdu din nou parola contului tău de administrator.",
    confirmLabel: "Confirmă și continuă",
    cancelLabel: "Anulează",
    requirePasswordPreview: true,
  },

  /* ───────────────── 7. SISTEM ───────────────── */
  {
    id: "system-offline",
    category: "sistem",
    situation: "Fără internet",
    where: "Global — bară persistentă la pierderea conexiunii",
    kind: "notice",
    variant: "warning",
    badgeText: "Offline",
    title: "Conexiunea la internet a fost întreruptă",
    message:
      "Unele informații și rezervările în timp real nu se pot actualiza. Verifică rețeaua și reîncearcă.",
    actionLabel: "Reîncearcă",
  },
  {
    id: "system-new-version",
    category: "sistem",
    situation: "Nouă versiune disponibilă",
    where: "Global — după un deploy nou al aplicației",
    kind: "notice",
    variant: "info",
    badgeText: "Actualizare",
    title: "O nouă versiune Hotel Radu este disponibilă",
    message:
      "Am adus îmbunătățiri de viteză și confort. Reîncarcă pagina pentru a beneficia de cea mai recentă versiune.",
    actionLabel: "Reîncarcă acum",
    secondaryActionLabel: "Mai târziu",
  },
  {
    id: "system-cookies",
    category: "sistem",
    situation: "Consimțământ cookie-uri",
    where: "Global — banner persistent la prima vizită",
    kind: "notice",
    variant: "info",
    badgeText: "GDPR",
    title: "Folosim cookie-uri pentru o experiență mai bună",
    message:
      "Cookie-urile esențiale păstrează sesiunea și coșul active. Poți accepta toate categoriile sau personaliza preferințele tale.",
    actionLabel: "Acceptă toate",
    secondaryActionLabel: "Preferințe",
  },

  /* ════════════════════════════════════════════════════════════════════════
     8. ERORI ȘI PAGINI SPECIALE
  ════════════════════════════════════════════════════════════════════════ */
  {
    id: "error-page-404",
    category: "erori",
    situation: "Pagina nu există (404)",
    where: "Orice rută inexistentă (inclusiv în zona /admin/*)",
    kind: "error-page",
    variant: "info",
    title: "Pagina nu există",
    message:
      "Este posibil ca linkul să fie vechi sau adresa să fi fost tastată greșit. Poți căuta rapid sau reveni la camere.",
    errorPageKey: "404",
    devRoute: "/dev/eroare/404",
  },
  {
    id: "error-page-403-auth",
    category: "erori",
    situation: "Acces restricționat — neautentificat (403)",
    where: "Pagini protejate când sesiunea lipsește — buton Autentifică-te cu revenire",
    kind: "error-page",
    variant: "warning",
    title: "Nu ai acces aici",
    message:
      "Autentifică-te în contul tău Hotel Radu pentru a continua. Vei reveni direct la pagina dorită.",
    errorPageKey: "403-auth",
    devRoute: "/dev/eroare/403-auth",
  },
  {
    id: "error-page-403-perm",
    category: "erori",
    situation: "Acces restricționat — fără permisiune (403)",
    where: "Zona /admin accesată cu un cont fără rol de personal",
    kind: "error-page",
    variant: "warning",
    title: "Nu ai acces aici",
    message:
      "Contul tău nu are permisiunea necesară pentru această secțiune. Solicită activarea de la administrator sau recepție.",
    errorPageKey: "403",
    devRoute: "/dev/eroare/403",
  },
  {
    id: "error-page-500",
    category: "erori",
    situation: "Eroare internă neașteptată (500)",
    where: "ErrorBoundary global sau răspuns 500 cu cod de referință X-Request-ID",
    kind: "error-page",
    variant: "error",
    title: "Ceva nu a mers la noi",
    message:
      "Am întâmpinat o problemă temporară. Poți încerca din nou sau comunica recepției codul de referință.",
    errorPageKey: "500",
    devRoute: "/dev/eroare/500",
  },
  {
    id: "error-page-429",
    category: "erori",
    situation: "Prea multe încercări (429)",
    where: "Rate limiting cu header Retry-After și numărătoare automată",
    kind: "error-page",
    variant: "warning",
    title: "Prea multe încercări",
    message:
      "Afișează secundele rămase și reactivează automat butonul la finalul pauzei.",
    errorPageKey: "429",
    devRoute: "/dev/eroare/429",
  },
  {
    id: "error-page-503",
    category: "erori",
    situation: "Serverul pornește (503)",
    where: "Când serverul revine din modul de economisire — reîncercare automată + bară de progres",
    kind: "error-page",
    variant: "info",
    title: "Hotelul se trezește, durează câteva secunde",
    message:
      "Reîncercăm automat în fundal cu backoff progresiv până când serverul răspunde.",
    errorPageKey: "503",
    devRoute: "/dev/eroare/503",
  },
  {
    id: "error-page-chunk",
    category: "erori",
    situation: "Versiune nouă a site-ului (ChunkLoadError)",
    where: "După un deploy nou când un modul JS vechi nu mai există",
    kind: "error-page",
    variant: "info",
    title: "Există o versiune nouă a site-ului",
    message:
      "Reîncarcă pagina pentru a încărca cea mai recentă versiune, fără ecran alb.",
    errorPageKey: "chunk",
    devRoute: "/dev/eroare/chunk",
  },
  {
    id: "error-page-payment",
    category: "erori",
    situation: "Plată anulată sau eșuată (Stripe)",
    where: "Revenire de pe Stripe pe /plata-anulata sau /plata-esuata",
    kind: "error-page",
    variant: "warning",
    title: "Plata a fost anulată",
    message:
      "Nu s-a retras nicio sumă de pe card. Poți relua plata sau alege altă cameră.",
    errorPageKey: "plata",
    devRoute: "/dev/eroare/plata",
  },
  {
    id: "error-page-section",
    category: "erori",
    situation: "Card local de eroare pe secțiune",
    where: "ErrorBoundary izolat pentru Chat AI sau un tab din panoul Admin",
    kind: "error-page",
    variant: "error",
    title: "Această secțiune nu s-a putut încărca",
    message:
      "Restul aplicației continuă să funcționeze normal. Apasă pentru a reîncărca doar această secțiune.",
    errorPageKey: "section",
  },
];

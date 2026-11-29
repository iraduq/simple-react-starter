import { Compass, CreditCard, KeyRound, Mail, Megaphone, ShieldCheck, Sparkles, Utensils, Wifi } from "lucide-react";

export interface EmailTemplateItem {
  id: string; slug: string; name: string; description?: string | null; subject: string;
  html_content: string; design_json?: string | null; variables_hint?: string | null;
  is_active: boolean; updated_at?: string | null;
}

export interface VisualConfig {
  headerTitle: string; headerSubtitle: string; badgeText: string; headerBg: string; headline: string; bodyText: string;
  hasCodeBox: boolean; codeBoxLabel: string; codeBoxValue: string; codeBoxNote: string; hasBookingTable: boolean;
  hasCtaButton: boolean; ctaButtonText: string; ctaButtonUrl: string; ctaButtonColor: string;
  hasQrCode: boolean; qrInstruction: string; footerContact: string; footerCopyright: string;
}

export interface SubscriberStats {
  active_count: number; unsubscribed_count: number; total_count: number;
  subscribers?: Array<{ id: string | number; email: string; is_subscribed: boolean; created_at?: string | null; updated_at?: string | null }>;
}

export const SAMPLE_PREVIEW_VARS: Record<string, string> = {
  code: "849201", guest_name: "Alexandru Ionescu", booking_code: "BK-90421", room_title: "Suită Deluxe cu Vedere la Mare",
  room_unit_number: "204", room_label: "Camera 204 (Suită Deluxe)", check_in: "15.07.2026", check_out: "20.07.2026",
  total_price: "2.450,00", amount: "420,00", total_amount: "145,00", subtotal: "165,00", discount_amount: "20,00",
  items_list: "&bull; 2x Aperol Spritz (76 lei)<br>&bull; 1x Platou Fructe de Mare (89 lei)", estimated_time: "20-25 minute",
  login_time: "16 nov. 2026, 18:30", device_info: "Chrome 122 &middot; Windows 11 PC", ip_address: "86.124.95.12",
  location: "București, România", secure_account_url: "https://hotelradu.ro/profile", portal_url: "https://hotelradu.ro/profile",
  receipt_url: "https://hotelradu.ro/places", order_url: "https://hotelradu.ro/comanda/ORD-7783", wifi_ssid: "HotelRadu_Guests_5G",
  wifi_password: "VacantaLaMare2026", reception_phone: "+40 700 000 000", payment_intent_id: "pi_3Mtwx2LkdIwHu7ix28aEEac1",
  payment_date: "16 nov. 2026, 18:32", description: "Cazare Suită Deluxe și room service",
  qr_code_url: "https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=HOTEL-RADU-BK-90421",
  wifi_qr_code_url: "https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=WIFI:S:HotelRadu_Guests_5G;T:WPA;P:VacantaLaMare2026;;",
  email: "alexandru.ionescu@yahoo.com",
  unsubscribe_url: "https://backend-licenta-i0lr.onrender.com/email-templates/newsletter/unsubscribe-one-click?token=demo",
};

export const MERGE_TAGS = [
  { tag: "{{guest_name}}", label: "Nume oaspete", cls: "bg-blue-50 text-[#003580] border-blue-200 hover:bg-blue-100" },
  { tag: "{{booking_code}}", label: "Cod rezervare", cls: "bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100" },
  { tag: "{{room_title}}", label: "Denumire cameră", cls: "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100" },
  { tag: "{{room_unit_number}}", label: "Număr cameră", cls: "bg-teal-50 text-teal-800 border-teal-200 hover:bg-teal-100" },
  { tag: "{{check_in}}", label: "Data check-in", cls: "bg-sky-50 text-sky-800 border-sky-200 hover:bg-sky-100" },
  { tag: "{{check_out}}", label: "Data check-out", cls: "bg-sky-50 text-sky-800 border-sky-200 hover:bg-sky-100" },
  { tag: "{{total_price}}", label: "Total rezervare (RON)", cls: "bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100" },
  { tag: "{{amount}}", label: "Sumă Stripe (RON)", cls: "bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100" },
  { tag: "{{code}}", label: "Cod OTP / promo", cls: "bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100" },
  { tag: "{{wifi_ssid}}", label: "Rețea Wi-Fi", cls: "bg-violet-50 text-violet-700 border-violet-200 hover:bg-violet-100" },
  { tag: "{{wifi_password}}", label: "Parolă Wi-Fi", cls: "bg-violet-50 text-violet-700 border-violet-200 hover:bg-violet-100" },
  { tag: "{{unsubscribe_url}}", label: "Link Dezabonare", cls: "bg-rose-50 text-[#FF385C] border-rose-200 hover:bg-rose-100" },
];

export interface TemplateVisualMeta {
  category: "security" | "payments" | "stay" | "dining" | "marketing";
  categoryLabel: string; tileCls: string; pillCls: string; ringActiveCls: string;
  accentBarCls: string; borderHex: string; linkCls: string; icon: any; triggerWhen: string;
}

export const TEMPLATE_METAS: Record<string, TemplateVisualMeta> = {
  new_login: { category: "security", categoryLabel: "Securitate Cont", tileCls: "bg-gradient-to-br from-[#003580] to-blue-600 text-white shadow-[0_8px_18px_-4px_rgba(0,53,128,0.45)]", pillCls: "bg-blue-50 text-[#003580] border border-blue-200", ringActiveCls: "border-[#003580] ring-2 ring-[#003580]/15 bg-blue-50/15", accentBarCls: "bg-gradient-to-r from-[#003580] to-blue-600", borderHex: "#003580", linkCls: "text-[#003580]", icon: ShieldCheck, triggerWhen: "La logarea de pe un dispozitiv nou, browser nou sau IP necunoscut." },
  login_success: { category: "security", categoryLabel: "Autentificare", tileCls: "bg-gradient-to-br from-indigo-600 to-blue-600 text-white shadow-[0_8px_18px_-4px_rgba(79,70,229,0.45)]", pillCls: "bg-indigo-50 text-indigo-700 border border-indigo-200", ringActiveCls: "border-indigo-600 ring-2 ring-indigo-600/15 bg-indigo-50/15", accentBarCls: "bg-gradient-to-r from-indigo-600 to-blue-600", borderHex: "#4f46e5", linkCls: "text-indigo-700", icon: ShieldCheck, triggerWhen: "La fiecare autentificare reușită a oaspetelui în contul web." },
  verification_otp: { category: "security", categoryLabel: "Cod OTP", tileCls: "bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-[0_8px_18px_-4px_rgba(245,158,11,0.45)]", pillCls: "bg-amber-50 text-amber-800 border border-amber-200", ringActiveCls: "border-amber-500 ring-2 ring-amber-500/20 bg-amber-50/15", accentBarCls: "bg-gradient-to-r from-amber-500 to-orange-600", borderHex: "#f59e0b", linkCls: "text-amber-700", icon: KeyRound, triggerWhen: "La înregistrarea unui cont nou sau retrimiterea codului OTP de 6 cifre." },
  password_reset: { category: "security", categoryLabel: "Resetare Parolă", tileCls: "bg-gradient-to-br from-orange-500 to-rose-500 text-white shadow-[0_8px_18px_-4px_rgba(249,115,22,0.45)]", pillCls: "bg-orange-50 text-orange-800 border border-orange-200", ringActiveCls: "border-orange-500 ring-2 ring-orange-500/20 bg-orange-50/15", accentBarCls: "bg-gradient-to-r from-orange-500 to-rose-500", borderHex: "#f97316", linkCls: "text-orange-700", icon: KeyRound, triggerWhen: "Când un oaspete solicită recuperarea sau resetarea parolei." },
  payment_success: { category: "payments", categoryLabel: "Plată Stripe", tileCls: "bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-[0_8px_18px_-4px_rgba(16,185,129,0.45)]", pillCls: "bg-emerald-50 text-emerald-800 border border-emerald-200", ringActiveCls: "border-emerald-500 ring-2 ring-emerald-500/20 bg-emerald-50/15", accentBarCls: "bg-gradient-to-r from-emerald-500 to-teal-600", borderHex: "#10b981", linkCls: "text-emerald-700", icon: CreditCard, triggerWhen: "Imediat după ce plata prin card este confirmată în Stripe." },
  booking_confirmation: { category: "stay", categoryLabel: "Confirmare Sejur", tileCls: "bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-[0_8px_18px_-4px_rgba(16,185,129,0.45)]", pillCls: "bg-emerald-50 text-emerald-800 border border-emerald-200", ringActiveCls: "border-emerald-500 ring-2 ring-emerald-500/20 bg-emerald-50/15", accentBarCls: "bg-gradient-to-r from-emerald-500 to-teal-600", borderHex: "#10b981", linkCls: "text-emerald-700", icon: Compass, triggerWhen: "La confirmarea rezervării cu detaliile camerei, PIN Smart Lock și QR Wi-Fi." },
  welcome_guest: { category: "stay", categoryLabel: "Ghid Oaspete", tileCls: "bg-gradient-to-br from-sky-500 to-blue-600 text-white shadow-[0_8px_18px_-4px_rgba(14,165,233,0.45)]", pillCls: "bg-sky-50 text-sky-800 border border-sky-200", ringActiveCls: "border-sky-500 ring-2 ring-sky-500/20 bg-sky-50/15", accentBarCls: "bg-gradient-to-r from-sky-500 to-blue-600", borderHex: "#0ea5e9", linkCls: "text-sky-700", icon: Compass, triggerWhen: "Cu 24h înainte de sosire cu instrucțiuni de check-in, parcare și plajă." },
  wifi_access: { category: "stay", categoryLabel: "Wi-Fi & QR", tileCls: "bg-gradient-to-br from-violet-500 to-purple-600 text-white shadow-[0_8px_18px_-4px_rgba(139,92,246,0.45)]", pillCls: "bg-violet-50 text-violet-800 border border-violet-200", ringActiveCls: "border-violet-500 ring-2 ring-violet-500/20 bg-violet-50/15", accentBarCls: "bg-gradient-to-r from-violet-500 to-purple-600", borderHex: "#8b5cf6", linkCls: "text-violet-700", icon: Wifi, triggerWhen: "La trimiterea manuală din recepție sau solicitarea accesului Wi-Fi cu cod QR." },
  order_room_service: { category: "dining", categoryLabel: "Room Service", tileCls: "bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-[0_8px_18px_-4px_rgba(245,158,11,0.45)]", pillCls: "bg-amber-50 text-amber-800 border border-amber-200", ringActiveCls: "border-amber-500 ring-2 ring-amber-500/20 bg-amber-50/15", accentBarCls: "bg-gradient-to-r from-amber-500 to-orange-600", borderHex: "#f59e0b", linkCls: "text-amber-700", icon: Utensils, triggerWhen: "La plasarea sau achitarea unei comenzi de mâncare/băutură la cameră." },
  seasonal_campaign: { category: "marketing", categoryLabel: "Ofertă Sezon", tileCls: "bg-gradient-to-br from-[#FF385C] to-rose-600 text-white shadow-[0_8px_18px_-4px_rgba(255,56,92,0.45)]", pillCls: "bg-rose-50 text-[#FF385C] border border-rose-200", ringActiveCls: "border-[#FF385C] ring-2 ring-[#FF385C]/20 bg-rose-50/15", accentBarCls: "bg-gradient-to-r from-[#FF385C] to-rose-600", borderHex: "#FF385C", linkCls: "text-[#FF385C]", icon: Sparkles, triggerWhen: "La transmiterea unei campanii promoționale din panoul de administrare." },
  newsletter_welcome: { category: "marketing", categoryLabel: "Abonare Nouă", tileCls: "bg-gradient-to-br from-teal-500 to-emerald-600 text-white shadow-[0_8px_18px_-4px_rgba(20,184,166,0.45)]", pillCls: "bg-teal-50 text-teal-800 border border-teal-200", ringActiveCls: "border-teal-500 ring-2 ring-teal-500/20 bg-teal-50/15", accentBarCls: "bg-gradient-to-r from-teal-500 to-emerald-600", borderHex: "#14b8a6", linkCls: "text-teal-700", icon: Mail, triggerWhen: "Trimis automat imediat ce un client se abonează la newsletter-ul de pe site." },
  newsletter_campaign: { category: "marketing", categoryLabel: "Newsletter", tileCls: "bg-gradient-to-br from-[#FF385C] to-pink-600 text-white shadow-[0_8px_18px_-4px_rgba(255,56,92,0.45)]", pillCls: "bg-rose-50 text-[#FF385C] border border-rose-200", ringActiveCls: "border-[#FF385C] ring-2 ring-[#FF385C]/20 bg-rose-50/15", accentBarCls: "bg-gradient-to-r from-[#FF385C] to-pink-600", borderHex: "#FF385C", linkCls: "text-[#FF385C]", icon: Megaphone, triggerWhen: "Șablonul de newsletter editabil de admin pentru trimiterea către abonați." },
};

export const CATEGORIES = [
  { id: "all", label: "Toate (12)", dot: "bg-blue-500", activeCls: "bg-blue-600 text-white border-blue-600 shadow-sm", idleCls: "bg-white text-slate-700 border-slate-200 hover:bg-blue-50/60" },
  { id: "security", label: "Cont & Securitate (4)", dot: "bg-[#003580]", activeCls: "bg-[#003580] text-white border-[#003580] shadow-sm", idleCls: "bg-blue-50/60 text-[#003580] border-blue-200 hover:bg-blue-100/70" },
  { id: "payments", label: "Plăți Stripe (1)", dot: "bg-emerald-500", activeCls: "bg-emerald-600 text-white border-emerald-600 shadow-sm", idleCls: "bg-emerald-50/60 text-emerald-800 border-emerald-200 hover:bg-emerald-100/70" },
  { id: "stay", label: "Sejur & Cazare (3)", dot: "bg-sky-500", activeCls: "bg-sky-600 text-white border-sky-600 shadow-sm", idleCls: "bg-sky-50/60 text-sky-800 border-sky-200 hover:bg-sky-100/70" },
  { id: "dining", label: "Room Service (1)", dot: "bg-amber-500", activeCls: "bg-amber-500 text-white border-amber-500 shadow-sm", idleCls: "bg-amber-50/70 text-amber-800 border-amber-200 hover:bg-amber-100/70" },
  { id: "marketing", label: "Newsletter (3)", dot: "bg-[#FF385C]", activeCls: "bg-[#FF385C] text-white border-[#FF385C] shadow-sm", idleCls: "bg-rose-50/60 text-[#FF385C] border-rose-200 hover:bg-rose-100/70" },
];

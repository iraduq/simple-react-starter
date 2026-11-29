import { Compass, CreditCard, KeyRound, Mail, Megaphone, ShieldCheck, Sparkles, Utensils, Wifi } from "lucide-react";

export interface EmailTemplateItem {
  id: string;
  slug: string;
  name: string;
  description?: string | null;
  subject: string;
  html_content: string;
  design_json?: string | null;
  variables_hint?: string | null;
  is_active: boolean;
  updated_at?: string | null;
}

export interface VisualConfig {
  headerTitle: string;
  headerSubtitle: string;
  badgeText: string;
  headerBg: string;
  headline: string;
  bodyText: string;
  hasCodeBox: boolean;
  codeBoxLabel: string;
  codeBoxValue: string;
  codeBoxNote: string;
  hasBookingTable: boolean;
  hasCtaButton: boolean;
  ctaButtonText: string;
  ctaButtonUrl: string;
  ctaButtonColor: string;
  hasQrCode: boolean;
  qrInstruction: string;
  footerContact: string;
  footerCopyright: string;
}

export interface SubscriberStats {
  active_count: number;
  unsubscribed_count: number;
  total_count: number;
  subscribers?: Array<{
    id: string | number;
    email: string;
    is_subscribed: boolean;
    created_at?: string | null;
    updated_at?: string | null;
  }>;
}

export const SAMPLE_PREVIEW_VARS: Record<string, string> = {
  code: "849201",
  guest_name: "Alexandru Ionescu",
  booking_code: "BK-90421",
  room_title: "Suită Deluxe cu Vedere la Mare",
  room_unit_number: "204",
  room_label: "Camera 204 (Suită Deluxe)",
  check_in: "15.07.2026",
  check_out: "20.07.2026",
  total_price: "2.450,00",
  amount: "420,00",
  total_amount: "145,00",
  subtotal: "165,00",
  discount_amount: "20,00",
  items_list: "&bull; 2x Aperol Spritz (76 lei)<br>&bull; 1x Platou Fructe de Mare (89 lei)",
  estimated_time: "20-25 minute",
  login_time: "16 nov. 2026, 18:30",
  device_info: "Chrome 122 &middot; Windows 11 PC",
  ip_address: "86.124.95.12",
  location: "București, România",
  secure_account_url: "https://hotelradu.ro/profile",
  portal_url: "https://hotelradu.ro/profile",
  receipt_url: "https://hotelradu.ro/places",
  order_url: "https://hotelradu.ro/comanda/ORD-7783",
  wifi_ssid: "HotelRadu_Guests_5G",
  wifi_password: "VacantaLaMare2026",
  reception_phone: "+40 700 000 000",
  payment_intent_id: "pi_3Mtwx2LkdIwHu7ix28aEEac1",
  payment_date: "16 nov. 2026, 18:32",
  description: "Cazare Suită Deluxe și room service",
  qr_code_url: "https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=HOTEL-RADU-BK-90421",
  wifi_qr_code_url: "https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=WIFI:S:HotelRadu_Guests_5G;T:WPA;P:VacantaLaMare2026;;",
  email: "alexandru.ionescu@yahoo.com",
  unsubscribe_url: "https://backend-licenta-i0lr.onrender.com/email-templates/newsletter/unsubscribe-one-click?token=demo",
};

export const MERGE_TAGS = [
  { tag: "{{guest_name}}", label: "Nume oaspete" },
  { tag: "{{email}}", label: "Adresă email abonat" },
  { tag: "{{unsubscribe_url}}", label: "Link 1-Click Dezabonare" },
  { tag: "{{code}}", label: "Cod OTP / promoțional" },
  { tag: "{{amount}}", label: "Sumă plată Stripe (RON)" },
  { tag: "{{booking_code}}", label: "Cod rezervare" },
  { tag: "{{room_title}}", label: "Denumire cameră" },
  { tag: "{{room_unit_number}}", label: "Număr cameră" },
  { tag: "{{check_in}}", label: "Data check-in" },
  { tag: "{{check_out}}", label: "Data check-out" },
  { tag: "{{total_price}}", label: "Total rezervare (RON)" },
  { tag: "{{login_time}}", label: "Ora și data logării" },
  { tag: "{{device_info}}", label: "Dispozitiv și browser" },
  { tag: "{{ip_address}}", label: "Adresă IP" },
  { tag: "{{wifi_ssid}}", label: "Nume rețea Wi-Fi" },
  { tag: "{{wifi_password}}", label: "Parolă Wi-Fi" },
];

export const TEMPLATE_METAS: Record<
  string,
  {
    category: "security" | "payments" | "stay" | "dining" | "marketing";
    categoryLabel: string;
    badgeTone: "navy" | "green" | "gold" | "muted";
    iconColorCls: string;
    icon: any;
    triggerWhen: string;
  }
> = {
  new_login: { category: "security", categoryLabel: "Cont & Securitate", badgeTone: "navy", iconColorCls: "text-[#003580]", icon: ShieldCheck, triggerWhen: "La logarea de pe un dispozitiv nou, browser nou sau IP necunoscut." },
  login_success: { category: "security", categoryLabel: "Cont & Securitate", badgeTone: "navy", iconColorCls: "text-[#003580]", icon: ShieldCheck, triggerWhen: "La fiecare autentificare reușită a oaspetelui în contul web." },
  verification_otp: { category: "security", categoryLabel: "Cont & Securitate", badgeTone: "gold", iconColorCls: "text-[#c69a3f]", icon: KeyRound, triggerWhen: "La înregistrarea unui cont nou sau retrimiterea codului OTP de 6 cifre." },
  password_reset: { category: "security", categoryLabel: "Cont & Securitate", badgeTone: "gold", iconColorCls: "text-[#c69a3f]", icon: KeyRound, triggerWhen: "Când un oaspete solicită recuperarea sau resetarea parolei." },
  payment_success: { category: "payments", categoryLabel: "Plăți Stripe", badgeTone: "green", iconColorCls: "text-[#1f6b45]", icon: CreditCard, triggerWhen: "Imediat după ce plata prin card este confirmată în Stripe." },
  booking_confirmation: { category: "stay", categoryLabel: "Sejur & Cazare", badgeTone: "green", iconColorCls: "text-[#1f6b45]", icon: Compass, triggerWhen: "La confirmarea rezervării cu detaliile camerei, PIN Smart Lock și QR Wi-Fi." },
  welcome_guest: { category: "stay", categoryLabel: "Sejur & Cazare", badgeTone: "navy", iconColorCls: "text-[#0d2c5c]", icon: Compass, triggerWhen: "Cu 24h înainte de sosire cu instrucțiuni de check-in, parcare și plajă." },
  wifi_access: { category: "stay", categoryLabel: "Sejur & Cazare", badgeTone: "muted", iconColorCls: "text-[#003580]", icon: Wifi, triggerWhen: "La trimiterea manuală din recepție sau solicitarea accesului Wi-Fi cu cod QR." },
  order_room_service: { category: "dining", categoryLabel: "Room Service", badgeTone: "gold", iconColorCls: "text-[#c69a3f]", icon: Utensils, triggerWhen: "La plasarea sau achitarea unei comenzi de mâncare/băutură la cameră." },
  seasonal_campaign: { category: "marketing", categoryLabel: "Newsletter", badgeTone: "gold", iconColorCls: "text-[#FF385C]", icon: Sparkles, triggerWhen: "La transmiterea unei campanii promoționale din panoul de administrare." },
  newsletter_welcome: { category: "marketing", categoryLabel: "Newsletter", badgeTone: "green", iconColorCls: "text-[#1f6b45]", icon: Mail, triggerWhen: "Trimis automat imediat ce un client se abonează la newsletter-ul de pe site." },
  newsletter_campaign: { category: "marketing", categoryLabel: "Newsletter", badgeTone: "navy", iconColorCls: "text-[#FF385C]", icon: Megaphone, triggerWhen: "Șablonul de newsletter editabil de admin pentru trimiterea către abonați." },
};

export const CATEGORIES = [
  { id: "all", label: "Toate (12)" },
  { id: "security", label: "Cont & Securitate (4)" },
  { id: "payments", label: "Plăți Stripe (1)" },
  { id: "stay", label: "Sejur & Cazare (3)" },
  { id: "dining", label: "Room Service (1)" },
  { id: "marketing", label: "Newsletter (3)" },
];

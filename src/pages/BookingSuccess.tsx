import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CreditCard, Loader2 } from "lucide-react";
import { apiFetch } from "../lib/api";
import { downloadBookingInvoicePdf } from "../lib/admin";
import { humanizeError } from "../lib/errorMessages";
import { PaymentIssueView } from "../components/errors/ErrorPageShell";
import {
  type BookingConfirmationDetails,
  RATE_PLAN_LABELS,
  calcNights,
} from "../types/bookingSuccess";
import BookingSuccessHero from "../components/booking/BookingSuccessHero";
import StayDetailsCard from "../components/booking/StayDetailsCard";
import DigitalPassCard from "../components/booking/DigitalPassCard";
import CoastalConfettiBurst from "../components/ui-delight/CoastalConfettiBurst";
import CoastalLightBackdrop from "../components/CoastalLightBackdrop";

export default function BookingSuccess() {
  const [searchParams] = useSearchParams();
  const bookingIdParam = searchParams.get("booking_id");
  const sessionId = searchParams.get("session_id");
  const isCancelledReturn =
    searchParams.get("cancelled") === "1" ||
    searchParams.get("cancelled") === "true" ||
    searchParams.get("status") === "cancelled";
  const isFailedReturn = searchParams.get("status") === "failed";

  const requestKey = sessionId
    ? `session:${sessionId}`
    : bookingIdParam
      ? `booking:${bookingIdParam}`
      : null;

  const [details, setDetails] = useState<BookingConfirmationDetails | null>(
    bookingIdParam ? { booking_id: bookingIdParam, booking_code: bookingIdParam } : null
  );
  const [settledKey, setSettledKey] = useState<string | null>(null);
  const [confirmError, setConfirmError] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const confirmedSessionRef = useRef<string | null>(null);

  const confirming = Boolean(requestKey) && settledKey !== requestKey;

  useEffect(() => {
    if (sessionId) {
      if (confirmedSessionRef.current === sessionId) return;
      confirmedSessionRef.current = sessionId;
      let active = true;
      const key = `session:${sessionId}`;

      apiFetch<BookingConfirmationDetails>(
        `/payments/confirm-session?session_id=${encodeURIComponent(sessionId)}`,
        { method: "POST" }
      )
        .then((res) => {
          if (active) {
            setConfirmError(null);
            setDetails(res);
          }
        })
        .catch((err: unknown) => {
          if (active) setConfirmError(humanizeError(err, "payment").message);
        })
        .finally(() => {
          if (active) setSettledKey(key);
        });

      return () => {
        active = false;
      };
    }

    if (bookingIdParam) {
      let active = true;
      const key = `booking:${bookingIdParam}`;
      apiFetch<{
        id: string;
        booking_code: string;
        check_in?: string;
        check_out?: string;
        guests_adults?: number;
        guests_children?: number;
        total_price?: number;
        rate_plan_code?: string;
        special_requests?: string | null;
        access_pin?: string | null;
        room?: { title?: string; size_sqm?: number; images?: { image_url: string }[] };
        room_unit?: { unit_number?: string };
      }>(`/bookings/${encodeURIComponent(bookingIdParam)}`)
        .then((b) => {
          if (!active) return;
          setConfirmError(null);
          setDetails({
            status: "confirmed",
            booking_id: b.id,
            booking_code: b.booking_code,
            room_title: b.room?.title ?? null,
            room_image: b.room?.images?.[0]?.image_url ?? null,
            room_size_sqm: b.room?.size_sqm ?? null,
            unit_number: b.room_unit?.unit_number ?? null,
            check_in: b.check_in ?? null,
            check_out: b.check_out ?? null,
            guests_adults: b.guests_adults,
            guests_children: b.guests_children,
            rate_plan_code: b.rate_plan_code ?? null,
            total_price: b.total_price ?? null,
            special_requests: b.special_requests ?? null,
            access_pin: b.access_pin ?? null,
          });
        })
        .catch(() => {})
        .finally(() => {
          if (active) setSettledKey(key);
        });

      return () => {
        active = false;
      };
    }
  }, [sessionId, bookingIdParam]);

  const bookingCode = details?.booking_code || details?.booking_id || "";
  const nights = useMemo(
    () => calcNights(details?.check_in, details?.check_out),
    [details?.check_in, details?.check_out]
  );
  const qrImageSrc = details?.qr_data_url
    ? details.qr_data_url
    : bookingCode
      ? `https://api.qrserver.com/v1/create-qr-code/?size=220x220&color=081c3b&data=${encodeURIComponent(
          bookingCode
        )}`
      : "";

  const ratePlanLabel =
    (details?.rate_plan_code && RATE_PLAN_LABELS[details.rate_plan_code]) ||
    details?.rate_plan_code ||
    "Tarif standard";

  async function handleCopyCode() {
    if (!bookingCode) return;
    try {
      await navigator.clipboard.writeText(bookingCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2200);
    } catch {}
  }

  async function handleDownloadInvoice() {
    if (!bookingCode) return;
    setDownloadingPdf(true);
    setPdfError(null);
    try {
      await downloadBookingInvoicePdf(bookingCode, bookingCode);
    } catch (err: unknown) {
      setPdfError(humanizeError(err, "payment").message);
    } finally {
      setDownloadingPdf(false);
    }
  }

  function handleAddToCalendar() {
    if (!bookingCode || !details?.check_in || !details?.check_out) return;
    const fmt = (iso: string) => iso.slice(0, 10).replace(/-/g, "");
    const title = `Sejur Hotel Radu — ${details.room_title || "Rezervare"} (#${bookingCode})`;
    const desc = [
      `Cod rezervare: #${bookingCode}`,
      details.unit_number ? `Camera: ${details.unit_number}` : null,
      details.access_pin ? `PIN Smart Lock: ${details.access_pin}` : null,
      "Check-in: 14:00 | Check-out: 11:00 | Wi-Fi: HotelRadu_Guests_5G",
    ]
      .filter(Boolean)
      .join("\\n");
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Hotel Radu//Booking//RO",
      "BEGIN:VEVENT",
      `UID:${bookingCode}@hotelradu.ro`,
      `DTSTART;VALUE=DATE:${fmt(details.check_in)}`,
      `DTEND;VALUE=DATE:${fmt(details.check_out)}`,
      `SUMMARY:${title}`,
      "LOCATION:Hotel Radu, Eforie Nord, România",
      `DESCRIPTION:${desc}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `HotelRadu-${bookingCode}.ics`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (isCancelledReturn || isFailedReturn) {
    return <PaymentIssueView reason={isFailedReturn ? "failed" : "cancelled"} />;
  }

  if (confirming) {
    return (
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-white px-4 pt-28 pb-20">
        <CoastalLightBackdrop idPrefix="bookingConfirming" />
        <div className="relative z-10 w-full max-w-md rounded-[28px] border border-[#dce6f2] bg-white p-10 text-center shadow-[0_24px_60px_-24px_rgba(8,28,59,0.15)]">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#cce3f9] bg-[#eef6ff]">
            <Loader2 className="h-8 w-8 animate-spin text-[#0284c7]" />
          </div>
          <p className="mb-2 text-xs font-semibold text-[#0284c7]">
            Hotel Radu · Eforie Nord
          </p>
          <h1 className="mb-2 text-2xl font-bold text-[#081c3b]">
            Confirmăm rezervarea ta...
          </h1>
          <p className="text-sm leading-relaxed text-slate-500">
            Verificăm plata prin Stripe, alocăm camera și generăm permisul digital QR.
          </p>
        </div>
      </div>
    );
  }

  if (confirmError) {
    return (
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-white px-4 pt-28 pb-20">
        <CoastalLightBackdrop idPrefix="bookingConfirmError" />
        <div
          role="alert"
          className="relative z-10 w-full max-w-md rounded-[28px] border border-rose-200 bg-white p-8 text-center shadow-[0_24px_60px_-24px_rgba(8,28,59,0.14)]"
        >
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
            <CreditCard className="h-7 w-7" />
          </div>
          <h1 className="mb-2 text-2xl font-bold text-[#081c3b]">
            Confirmare în așteptare
          </h1>
          <p className="mb-6 text-sm leading-relaxed text-slate-600">{confirmError}</p>
          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="w-full cursor-pointer rounded-xl border-none bg-gradient-to-r from-[#081c3b] via-[#0f2950] to-[#0284c7] py-3 text-sm font-semibold text-white transition hover:brightness-110"
            >
              Încearcă din nou
            </button>
            <Link
              to="/profile"
              className="w-full rounded-xl border border-[#cce3f9] bg-[#eef6ff] py-3 text-sm font-semibold text-[#0f2950] transition-colors hover:bg-[#e0f0ff] no-underline"
            >
              Vezi rezervările mele
            </Link>
            <Link
              to="/"
              className="w-full rounded-xl border border-slate-200 py-3 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 no-underline"
            >
              Înapoi acasă
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen overflow-x-clip bg-white">
      <CoastalConfettiBurst trigger={Boolean(bookingCode)} />

      <BookingSuccessHero
        guestName={details?.guest_name}
        guestEmail={details?.guest_email}
        bookingCode={bookingCode}
        checkIn={details?.check_in}
        unitNumber={details?.unit_number}
      />

      <div className="relative bg-white pt-8 pb-24 sm:pt-10 sm:pb-28">
        <CoastalLightBackdrop idPrefix="bookingSuccessPage" />

        <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-12 lg:gap-8">
            <div className="lg:col-span-7">
              <StayDetailsCard
                details={details}
                nights={nights}
                ratePlanLabel={ratePlanLabel}
              />
            </div>

            <div className="lg:sticky lg:top-28 lg:col-span-5">
              <DigitalPassCard
                bookingCode={bookingCode}
                qrImageSrc={qrImageSrc}
                unitNumber={details?.unit_number}
                accessPin={details?.access_pin}
                copiedCode={copiedCode}
                onCopyCode={handleCopyCode}
                downloadingPdf={downloadingPdf}
                pdfError={pdfError}
                onDownloadInvoice={handleDownloadInvoice}
                onAddToCalendar={
                  details?.check_in && details?.check_out
                    ? handleAddToCalendar
                    : undefined
                }
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

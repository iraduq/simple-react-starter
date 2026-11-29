import React from "react";

/** Logo vectorial autentic Booking.com (Emblema B. în albastru regal #003580 + punctul cyan #009fe3) */
export function BookingLogo({ size = 32, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
    >
      <rect width="40" height="40" rx="10" fill="#003580" />
      <path
        d="M11 10.5H19.2C23.1 10.5 25.5 12.4 25.5 15.4C25.5 17.5 24.2 19.1 22.3 19.7C24.7 20.3 26.3 22.1 26.3 24.7C26.3 28.2 23.6 30.2 19.2 30.2H11V10.5ZM18.4 18.2C20.2 18.2 21.3 17.3 21.3 15.9C21.3 14.5 20.2 13.7 18.4 13.7H15.2V18.2H18.4ZM18.8 26.9C20.8 26.9 22 25.9 22 24.3C22 22.7 20.8 21.7 18.8 21.7H15.2V26.9H18.8Z"
        fill="white"
      />
      <circle cx="29.8" cy="27.5" r="2.8" fill="#00AEEF" />
    </svg>
  );
}

/** Logo vectorial autentic Airbnb (Simbolul Bélo în Rausch Coral #FF385C) */
export function AirbnbLogo({ size = 32, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
    >
      <rect width="40" height="40" rx="10" fill="#FF385C" />
      <path
        d="M20 9.5C18.3 9.5 16.9 10.6 16.1 12.2C14.1 16.1 11.4 21.6 10.5 23.8C9.7 25.8 10.4 28.4 12.4 29.7C14.3 30.9 17.1 30.6 19.1 28.5L20 27.5L20.9 28.5C22.9 30.6 25.7 30.9 27.6 29.7C29.6 28.4 30.3 25.8 29.5 23.8C28.6 21.6 25.9 16.1 23.9 12.2C23.1 10.6 21.7 9.5 20 9.5ZM20 12.3C20.7 12.3 21.3 12.7 21.7 13.5C23.6 17.2 26.2 22.5 27 24.6C27.5 25.7 27.1 27 26.1 27.6C25.1 28.2 23.6 27.9 22.3 26.5L21.5 25.6C22.5 24.1 23.1 22.5 23.1 21C23.1 19 21.7 17.4 20 17.4C18.3 17.4 16.9 19 16.9 21C16.9 22.5 17.5 24.1 18.5 25.6L17.7 26.5C16.4 27.9 14.9 28.2 13.9 27.6C12.9 27 12.5 25.7 13 24.6C13.8 22.5 16.4 17.2 18.3 13.5C18.7 12.7 19.3 12.3 20 12.3ZM20 19.7C20.6 19.7 21.1 20.2 21.1 21C21.1 21.9 20.6 22.9 20 23.8C19.4 22.9 18.9 21.9 18.9 21C18.9 20.2 19.4 19.7 20 19.7Z"
        fill="white"
      />
    </svg>
  );
}

/** Logo vectorial autentic Expedia (Emblema Avion & Glob în #00005A și Galben #FFC72C) */
export function ExpediaLogo({ size = 32, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
    >
      <rect width="40" height="40" rx="10" fill="#0A1931" />
      <circle cx="20" cy="20" r="11.5" stroke="#FFC72C" strokeWidth="2.2" />
      <path
        d="M14.5 23.8L18.8 19.8L13.5 15.2L15.3 13.8L22.2 17.4L25.8 14.1C26.5 13.4 27.6 13.4 28.2 14C28.8 14.6 28.8 15.7 28.1 16.4L24.8 20L28.4 26.9L27 28.7L22.4 23.4L18.4 27.7L18.1 25.2L15.5 24.9L14.5 23.8Z"
        fill="#FFC72C"
      />
    </svg>
  );
}

export function OtaChannelLogo({ channel, size = 32 }: { channel: string; size?: number }) {
  const key = channel.toLowerCase();
  if (key.includes("airbnb")) return <AirbnbLogo size={size} />;
  if (key.includes("expedia")) return <ExpediaLogo size={size} />;
  return <BookingLogo size={size} />;
}

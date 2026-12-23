interface IconProps {
  size?: number;
  className?: string;
}

/** Exact WhatsApp phone-in-bubble brand mark (decorative by default). */
export function WhatsAppIcon({ size = 18, className }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
      style={{ flexShrink: 0 }}
    >
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2Zm5.8 14.11c-.25.7-1.43 1.34-1.98 1.42-.52.08-1.18.11-1.91-.12-.44-.14-1.01-.33-1.74-.65-3.06-1.32-5.06-4.41-5.21-4.61-.15-.21-1.24-1.65-1.24-3.15s.79-2.24 1.07-2.55c.28-.31.61-.39.81-.39h.59c.19 0 .44-.07.69.52.25.6.86 2.1.94 2.25.08.15.13.33.03.53-.1.21-.15.33-.31.51-.15.18-.32.4-.46.54-.15.15-.31.31-.13.62.18.31.79 1.3 1.7 2.11 1.17 1.04 2.15 1.36 2.46 1.52.31.15.49.13.67-.08.18-.21.77-.9.97-1.21.21-.31.41-.26.69-.15.28.1 1.79.84 2.1.99.31.15.51.23.59.36.08.13.08.74-.17 1.44Z" />
    </svg>
  );
}

/** Exact Instagram camera brand mark. */
export function InstagramIcon({ size = 18, className }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
      style={{ flexShrink: 0 }}
    >
      <defs>
        <linearGradient id="tsg-ig-grad" x1="2" y1="22" x2="22" y2="2" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F58529" />
          <stop offset="50%" stopColor="#DD2A7B" />
          <stop offset="100%" stopColor="#8134AF" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="20" height="20" rx="6" fill="url(#tsg-ig-grad)" />
      <circle cx="12" cy="12" r="4.2" stroke="#FFFFFF" strokeWidth="1.9" />
      <circle cx="17.3" cy="6.7" r="1.25" fill="#FFFFFF" />
    </svg>
  );
}

/** Exact 4-color Google "G" emblem. */
export function GoogleGIcon({ size = 18, className }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={className}
      style={{ flexShrink: 0 }}
    >
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09Z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23Z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62Z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53Z"
      />
    </svg>
  );
}

/** Exact Google Maps multicolor location pin. */
export function GoogleMapsPinIcon({ size = 18, className }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={className}
      style={{ flexShrink: 0 }}
    >
      <path
        fill="#EA4335"
        d="M12 2a7.5 7.5 0 0 0-7.5 7.5c0 1.98.78 3.78 2.05 5.12l5.45-6.62 3.87-4.7A7.46 7.46 0 0 0 12 2Z"
      />
      <path fill="#1A73E8" d="M15.87 3.3 12 8l-5.45 6.62c1.1 1.16 2.35 2.38 3.47 3.95l7.91-9.6A7.47 7.47 0 0 0 15.87 3.3Z" />
      <path fill="#FBBC05" d="M4.5 9.5c0 1.98.78 3.78 2.05 5.12L12 8l-3.78-4.6A7.5 7.5 0 0 0 4.5 9.5Z" />
      <path
        fill="#34A853"
        d="M12 22s.85-1.45 2.02-3.43l3.91-4.74A7.48 7.48 0 0 0 19.5 9.5c0-1.66-.54-3.19-1.46-4.43l-8.02 13.5C11.15 20.15 12 22 12 22Z"
      />
      <circle cx="12" cy="9.5" r="2.75" fill="#FFFFFF" />
    </svg>
  );
}


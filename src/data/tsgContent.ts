export const NAV_LINKS = [
  { href: '#home', label: 'Home' },
  { href: '#programs', label: 'Programs' },
  { href: '#method', label: 'How It Works' },
  { href: '#why', label: 'Why TSG' },
  { href: '#stories', label: 'Testimonials' },
  { href: '#faq', label: 'FAQ' },
  { href: '#contact', label: 'Contact' },
] as const;

export function buildWhatsAppMessageUrl(whatsappDigits: string, message: string): string {
  const digits = whatsappDigits.replace(/\D/g, '') || '919936765931';
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function copyMessageQuietly(message: string): void {
  try {
    void navigator.clipboard?.writeText(message);
  } catch {
    // Clipboard access may be unavailable; WhatsApp URL still pre-fills the exact text
  }
}

export function buildDemoWhatsAppUrl(whatsappDigits: string): string {
  return buildWhatsAppMessageUrl(
    whatsappDigits,
    'Hi, I want to book my FREE 1-to-1 demo with The Skill Gurukul. Please share the available timings.',
  );
}

export function buildChatWhatsAppUrl(whatsappDigits: string): string {
  return buildWhatsAppMessageUrl(
    whatsappDigits,
    'Hello! I visited The Skill Gurukul website and I would like to book a FREE 1-to-1 Demo Class. Please share the details.',
  );
}

export function buildPersonalizedDemoWhatsAppUrl(
  whatsappDigits: string,
  name: string,
  mobile: string,
): string {
  const message = `Hi, I'm ${name.trim()} (${mobile.trim()}). I just requested my FREE 1-to-1 demo on The Skill Gurukul website. Please share the available timings.`;
  return buildWhatsAppMessageUrl(whatsappDigits, message);
}

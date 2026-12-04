'use client';

import { usePathname } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { useTranslation } from '@/context/LanguageContext';
import { useSettings } from '@/context/SettingsContext';
import { useUi } from '@/context/UiContext';
import { buildWhatsAppUrl } from '@/lib/whatsapp-link';

export function FloatingWhatsApp() {
  const pathname = usePathname();
  const { isCartOpen } = useCart();
  const { isDiagnosticOpen, isScratchCardOpen } = useUi();
  const { language } = useTranslation();
  const { settings } = useSettings();
  const href = buildWhatsAppUrl(settings.storeWhatsApp);

  if (!href || /^\/(admin|customer|checkout)(\/|$)/.test(pathname ?? '')
    || isCartOpen || isDiagnosticOpen || isScratchCardOpen) return null;

  const productPage = /^\/products\/[^/]+\/?$/.test(pathname ?? '');
  const mobileBottom = productPage
    ? 'bottom-[calc(9.75rem+env(safe-area-inset-bottom,0px))]'
    : 'bottom-[calc(5rem+env(safe-area-inset-bottom,0px))]';
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={language === 'AR' ? 'راسلونا على واتساب' : 'Contactez-nous sur WhatsApp'}
      className={`fixed right-4 z-50 grid h-14 w-14 place-items-center rounded-full motion-safe:transition-transform motion-safe:hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#087b50] sm:right-6 lg:bottom-6 ${mobileBottom}`}
    >
      <svg aria-hidden="true" viewBox="1 1 22 22" width="56" height="56" className="drop-shadow-md">
        <defs>
          <linearGradient id="floating-whatsapp-green" x2="0%" y2="100%">
            <stop stopColor="#5cdb68" />
            <stop offset="100%" stopColor="#16ac38" />
          </linearGradient>
        </defs>
        <path d="M12.04 2a9.84 9.84 0 0 0-8.5 14.8L2 22l5.35-1.4A9.85 9.85 0 1 0 12.04 2Z" className="fill-white" />
        <path d="M12.04 20.02a8.15 8.15 0 0 1-4.15-1.13l-.3-.18-3.18.84.85-3.1-.2-.32a8.18 8.18 0 1 1 6.98 3.89Z" fill="url(#floating-whatsapp-green)" />
        <path className="fill-white" d="M16.52 13.89c-.24-.12-1.45-.72-1.68-.8-.22-.08-.39-.12-.55.12-.16.25-.63.8-.77.96-.14.16-.28.18-.53.06-.24-.12-1.03-.38-1.96-1.21-.72-.65-1.21-1.45-1.35-1.69-.14-.24-.02-.38.11-.5.11-.11.24-.28.36-.43.12-.14.16-.24.24-.41.08-.16.04-.3-.02-.43-.06-.12-.55-1.33-.75-1.82-.2-.48-.4-.41-.55-.42h-.47c-.16 0-.43.06-.65.3s-.85.83-.85 2.02.87 2.35.99 2.51c.12.16 1.71 2.61 4.14 3.66.58.25 1.03.4 1.38.51.58.18 1.11.16 1.53.09.47-.07 1.45-.59 1.65-1.16.2-.57.2-1.06.14-1.16-.06-.1-.22-.16-.47-.28Z" />
      </svg>
    </a>
  );
}

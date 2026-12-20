import { WhatsAppIcon } from "@/components/ui/whatsapp-icon";
import { siteConfig } from "@/config/site";
import { waLink } from "@/lib/whatsapp";

/**
 * Floating click-to-chat button (bottom-right). Opens WhatsApp with the store's number
 * (NEXT_PUBLIC_WHATSAPP_NUMBER) and a greeting. Hidden until that number is set.
 */
export function WhatsAppButton() {
  const href = waLink(siteConfig.contact.whatsapp, "Hi STICKSTORE! I have a question about an order.");
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with STICKSTORE on WhatsApp"
      data-wa-float
      className="group fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full border-2 border-ink bg-[#25D366] p-3.5 text-white shadow-sticker transition-transform duration-200 hover:-translate-y-0.5 active:translate-y-0 md:bottom-6 md:right-6 in-data-[bottom-bar]:bottom-28 in-data-[bottom-bar]:md:bottom-28"
    >
      <WhatsAppIcon className="size-7" />
      <span className="hidden max-w-0 overflow-hidden whitespace-nowrap font-display text-sm font-bold text-ink transition-[max-width] duration-300 group-hover:max-w-40 md:inline">
        Chat with us
      </span>
    </a>
  );
}

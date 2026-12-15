import { WHATSAPP_ICON_PATH } from "@/lib/whatsapp";

export function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden focusable="false">
      <path d={WHATSAPP_ICON_PATH} />
    </svg>
  );
}

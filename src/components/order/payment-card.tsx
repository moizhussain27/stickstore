import { CopyButton } from "@/components/order/copy-button";
import { WhatsAppIcon } from "@/components/ui/whatsapp-icon";
import { cn, formatPrice } from "@/lib/utils";

type Bank = { bankName: string; accountTitle: string; accountNumber: string };

/** "03001234567" → "0300 1234567"; bank account numbers and IBANs stay as entered. */
function displayNumber(value: string) {
  return /^03\d{9}$/.test(value) ? `${value.slice(0, 4)} ${value.slice(4)}` : value;
}

/**
 * "Send money" card on the order page for prepaid orders: amount, account, and a button that
 * opens the store's WhatsApp chat for the screenshot. Green when the account is an Easypaisa one.
 */
export function PaymentCard({
  bank,
  total,
  orderNumber,
  whatsappHref,
}: {
  bank: Bank | null;
  total: number;
  orderNumber: string;
  whatsappHref: string | null;
}) {
  const isEasypaisa = /easy\s*paisa/i.test(bank?.bankName ?? "");

  return (
    <section aria-label="How to pay" className="mt-6 overflow-hidden rounded-3xl border-2 border-ink bg-card">
      <div className={cn("px-5 pb-12 pt-5 text-card sm:px-7 sm:pt-6", isEasypaisa ? "bg-[#00703c]" : "bg-ink")}>
        <div className="flex items-center justify-between gap-4 text-sm font-semibold">
          <p>{bank ? `Pay with ${bank.bankName}` : "Pay by transfer"}</p>
          <p className="font-mono">{orderNumber}</p>
        </div>
        <p className="mt-6 text-sm">Amount to send</p>
        <p className="font-display text-[clamp(2.75rem,11vw,4.25rem)] font-black leading-none tracking-tight">{formatPrice(total)}</p>
      </div>

      <div className="-mt-7 rounded-t-3xl bg-card px-5 pb-5 pt-6 sm:px-7 sm:pb-7">
        {bank ? (
          <>
            <div className="flex items-center gap-4">
              <span
                aria-hidden
                className={cn(
                  "grid size-12 shrink-0 place-items-center rounded-full font-display text-xl font-black text-card",
                  isEasypaisa ? "bg-[#00703c]" : "bg-ink",
                )}
              >
                {bank.accountTitle.trim().charAt(0).toUpperCase()}
              </span>
              <div className="min-w-0">
                <p className="text-xs text-ink-soft">Send to</p>
                <p className="break-words font-display text-lg font-black leading-tight">{bank.accountTitle}</p>
              </div>
            </div>

            <div
              className={cn(
                "mt-5 flex items-center justify-between gap-2 rounded-2xl px-3.5 py-3 sm:px-4",
                isEasypaisa ? "bg-[#e3f5ea]" : "bg-paper",
              )}
            >
              <div className="min-w-0">
                <p className="text-xs text-ink-soft">{isEasypaisa ? "Easypaisa number" : "Account number"}</p>
                <p className="select-all break-all font-mono text-base font-bold sm:text-xl">{displayNumber(bank.accountNumber)}</p>
              </div>
              <CopyButton value={bank.accountNumber.replace(/\s/g, "")} label="account number" />
            </div>
          </>
        ) : (
          <p className="text-sm leading-relaxed">Message us on WhatsApp and we&apos;ll send you the account details.</p>
        )}

        {whatsappHref && (
          <>
            <p className="mt-6 text-sm leading-relaxed text-ink-soft">
              {bank ? "Paid? Take a screenshot and attach it in our WhatsApp chat. " : ""}
              We start printing once we&apos;ve received your payment.
            </p>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 flex min-h-14 w-full items-center justify-center gap-2 rounded-full border-2 border-ink bg-[#25D366] px-3 py-3 text-center font-display text-base font-bold text-ink shadow-sticker-sm transition-transform hover:-translate-y-0.5 active:translate-y-0"
            >
              <WhatsAppIcon className="size-6 shrink-0" />
              {bank ? "Send screenshot" : "Get account details"}
            </a>
          </>
        )}
      </div>
    </section>
  );
}

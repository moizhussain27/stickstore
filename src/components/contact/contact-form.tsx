"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/ui/whatsapp-icon";
import { siteConfig } from "@/config/site";
import { waLink } from "@/lib/whatsapp";

const contactSchema = z.object({
  fullName: z.string().trim().min(2, "Please enter your name."),
  phone: z.string().trim().min(7, "Please enter a valid phone or WhatsApp number."),
  email: z.string().trim().email("Enter a valid email address.").or(z.literal("")),
  topic: z.enum(["Custom Poster / Design", "Order Help", "Bulk / Event Order", "General Question"]),
  message: z.string().trim().min(10, "Please share a few more details (at least 10 characters)."),
});

type ContactValues = z.infer<typeof contactSchema>;

export function ContactForm() {
  // The ready-to-send WhatsApp chat, kept so it can be opened again if the browser blocked it.
  const [chat, setChat] = useState<{ name: string; href: string } | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { topic: "Custom Poster / Design", email: "" },
  });

  const onSubmit = (values: ContactValues) => {
    const text = [
      `Hi STICKSTORE! I'm ${values.fullName}.`,
      `Topic: ${values.topic}`,
      values.message,
      `My number: ${values.phone}${values.email ? `\nEmail: ${values.email}` : ""}`,
    ].join("\n\n");
    const href = waLink(siteConfig.contact.whatsapp, text);
    if (!href) return;
    window.open(href, "_blank", "noopener");
    setChat({ name: values.fullName, href });
    reset();
  };

  if (chat) {
    return (
      <div className="rounded-3xl border-2 border-ink bg-card p-8 shadow-sticker">
        <CheckCircle2 className="size-10 text-leaf" />
        <h2 className="mt-4 text-2xl font-black">One more tap, {chat.name}.</h2>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">
          Your message is written out in WhatsApp. Press send there and it reaches us. WhatsApp didn&apos;t open?
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a href={chat.href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-leaf px-6 font-display text-sm font-bold text-card">
            <WhatsAppIcon className="size-5" />
            Open WhatsApp
          </a>
          <Button type="button" variant="outline" onClick={() => setChat(null)}>
            Write another message
          </Button>
        </div>
      </div>
    );
  }

  const inputClass =
    "mt-1.5 w-full rounded-xl border-2 border-ink bg-paper px-4 py-3 text-sm text-ink placeholder:text-ink-mute focus:bg-card focus:outline-none focus:ring-2 focus:ring-peel";

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="rounded-3xl border-2 border-ink bg-card p-6 shadow-sticker sm:p-8"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="c-name" className="label text-ink-soft">
            Full Name *
          </label>
          <input id="c-name" type="text" placeholder="Your name" {...register("fullName")} className={inputClass} />
          {errors.fullName && <p className="mt-1.5 text-xs font-medium text-peel">{errors.fullName.message}</p>}
        </div>

        <div>
          <label htmlFor="c-phone" className="label text-ink-soft">
            Phone / WhatsApp *
          </label>
          <input id="c-phone" type="tel" placeholder="03XX-XXXXXXX" {...register("phone")} className={inputClass} />
          {errors.phone && <p className="mt-1.5 text-xs font-medium text-peel">{errors.phone.message}</p>}
        </div>
      </div>

      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="c-email" className="label text-ink-soft">
            Email (Optional)
          </label>
          <input id="c-email" type="email" placeholder="you@example.com" {...register("email")} className={inputClass} />
          {errors.email && <p className="mt-1.5 text-xs font-medium text-peel">{errors.email.message}</p>}
        </div>

        <div>
          <label htmlFor="c-topic" className="label text-ink-soft">
            Topic
          </label>
          <select id="c-topic" {...register("topic")} className={inputClass}>
            <option value="Custom Poster / Design">Custom Poster / Design</option>
            <option value="Order Help">Order Help</option>
            <option value="Bulk / Event Order">Bulk / Event Order</option>
            <option value="General Question">General Question</option>
          </select>
        </div>
      </div>

      <div className="mt-5">
        <label htmlFor="c-message" className="label text-ink-soft">
          Message *
        </label>
        <textarea
          id="c-message"
          rows={5}
          placeholder="Tell us about your order, custom print size, or question..."
          {...register("message")}
          className={inputClass}
        />
        {errors.message && <p className="mt-1.5 text-xs font-medium text-peel">{errors.message.message}</p>}
      </div>

      <Button type="submit" size="lg" disabled={isSubmitting} className="mt-6 w-full sm:w-auto">
        <WhatsAppIcon className="size-5" />
        Send on WhatsApp
      </Button>
    </form>
  );
}

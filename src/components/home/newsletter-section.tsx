"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { BrandMark } from "@/components/layout/logo";
import { Button } from "@/components/ui/button";

const schema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
});

type FormValues = z.infer<typeof schema>;

export function NewsletterSection() {
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = (values: FormValues) => {
    setSubmittedEmail(values.email);
    reset();
  };

  return (
    <section className="container-x pb-24 pt-6 md:pb-32" aria-labelledby="newsletter-title">
      <div className="grid items-center gap-8 rounded-[1.75rem] border-2 border-ink bg-card p-7 shadow-sticker-lg sm:p-10 lg:grid-cols-12 lg:p-14">
        <div className="flex flex-col items-start lg:col-span-5">
          <BrandMark variant="stacked" tone="light" alt="STICKSTORE" className="h-20 w-auto sm:h-24" />
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-ink-soft">
            New poster drops, fresh sticker sheets, and flash bundle deals — straight to your inbox, never spam.
          </p>
        </div>

        <div className="lg:col-span-7">
          <p className="label mb-2 text-peel">Newsletter</p>
          <h2 id="newsletter-title" className="text-[clamp(1.8rem,4vw,2.8rem)] font-black">
            First dibs on new prints.
          </h2>

          {submittedEmail ? (
            <div className="mt-6 flex items-start gap-3 rounded-2xl border-2 border-ink bg-paper p-5">
              <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-leaf" />
              <div>
                <p className="font-display text-sm font-bold">You&apos;re on the STICKSTORE list.</p>
                <p className="mt-1 text-xs text-ink-soft">
                  We&apos;ve noted <span className="font-mono font-semibold text-ink">{submittedEmail}</span> for upcoming drops and seasonal offers.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmittedEmail(null)}
                  className="mt-3 font-display text-xs font-bold text-peel underline underline-offset-4"
                >
                  Use a different email
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-start">
              <div className="flex-1">
                <label htmlFor="newsletter-email" className="sr-only">
                  Email address
                </label>
                <input
                  id="newsletter-email"
                  type="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  {...register("email")}
                  className="h-12 w-full rounded-full border-2 border-ink bg-paper px-5 text-sm text-ink placeholder:text-ink-mute focus:bg-card focus:outline-none focus:ring-2 focus:ring-peel"
                />
                {errors.email && (
                  <p role="alert" className="mt-2 pl-4 text-xs font-medium text-peel">
                    {errors.email.message}
                  </p>
                )}
              </div>
              <Button type="submit" disabled={isSubmitting} className="shrink-0">
                Join List
                <ArrowRight className="size-4" strokeWidth={2.5} />
              </Button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

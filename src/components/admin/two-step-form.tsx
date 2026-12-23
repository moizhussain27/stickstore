"use client";

import { useState, useTransition } from "react";
import { startTwoStepSetup, verifyCode, type SetupState } from "@/app/admin/actions/auth";
import { ActionForm, SubmitButton } from "./form";
import { adminButton, Field, Input } from "./ui";

export function TwoStepForm({ isSetUp }: { isSetUp: boolean }) {
  const [setup, setSetup] = useState<SetupState>({});
  const [pending, start] = useTransition();

  if (isSetUp)
    return (
      <>
        <p className="mt-3 text-sm text-ink-soft">Open your authenticator app and enter the 6-digit code for Stickstore.</p>
        <CodeForm factorId={null} />
      </>
    );

  if (!setup.factorId)
    return (
      <div className="mt-3 space-y-4 text-sm text-ink-soft">
        <p>
          One more lock for your store. Install <b>Google Authenticator</b> on your phone first (free, from the Play Store or App
          Store), then tap the button.
        </p>
        <button type="button" disabled={pending} onClick={() => start(async () => setSetup(await startTwoStepSetup()))} className={`${adminButton("peel")} w-full`}>
          {pending ? "Starting…" : "Set up 2-step login"}
        </button>
        {setup.error && <p role="alert" className="font-medium text-peel-deep">{setup.error}</p>}
      </div>
    );

  return (
    <div className="mt-3 space-y-4 text-sm text-ink-soft">
      <p>
        <b>On a computer:</b> in Google Authenticator tap <b>+</b>, then <b>Scan a QR code</b>.
      </p>
      {/* eslint-disable-next-line @next/next/no-img-element -- one-time QR code, already inline */}
      <img src={setup.qr} alt="QR code for your authenticator app" className="mx-auto size-48 rounded-xl border-2 border-line bg-white p-2" />
      <p>
        <b>On this phone:</b>{" "}
        <a href={setup.uri} className="font-semibold text-peel underline underline-offset-4">
          open it in the authenticator app
        </a>
        , or choose <b>Enter a setup key</b> and type:
      </p>
      <p className="select-all break-all rounded-xl bg-paper-deep px-3 py-2 font-mono text-xs text-ink">{setup.secret}</p>
      <p>Keep this key private. Then enter the 6-digit code the app shows:</p>
      <CodeForm factorId={setup.factorId} />
    </div>
  );
}

function CodeForm({ factorId }: { factorId: string | null }) {
  return (
    <ActionForm action={verifyCode.bind(null, factorId)} className="mt-4 flex flex-col gap-4">
      <Field label="6-digit code" htmlFor="code">
        <Input id="code" name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={7} required className="text-center font-mono text-lg tracking-[0.3em]" />
      </Field>
      <SubmitButton variant="peel" className="w-full" pendingLabel="Checking…">
        Continue
      </SubmitButton>
    </ActionForm>
  );
}

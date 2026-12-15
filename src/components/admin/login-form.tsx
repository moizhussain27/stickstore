"use client";

import { signIn } from "@/app/admin/actions/auth";
import { ActionForm, SubmitButton } from "./form";
import { Field, Input } from "./ui";

export function LoginForm() {
  return (
    <ActionForm action={signIn} className="mt-6 flex flex-col gap-4">
      <Field label="Email" htmlFor="email">
        <Input id="email" name="email" type="email" autoComplete="username" required />
      </Field>
      <Field label="Password" htmlFor="password">
        <Input id="password" name="password" type="password" autoComplete="current-password" required />
      </Field>
      <SubmitButton variant="peel" className="mt-2 w-full" pendingLabel="Signing in…">
        Sign in
      </SubmitButton>
    </ActionForm>
  );
}

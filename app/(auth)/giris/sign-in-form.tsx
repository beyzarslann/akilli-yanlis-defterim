"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { signIn, type SignInState } from "../actions";

export function SignInForm() {
  const [state, formAction, pending] = useActionState<SignInState, FormData>(signIn, {});

  return (
    <form action={formAction} className="flex flex-col gap-5" noValidate>
      <Field
        name="email"
        label="E-posta"
        type="email"
        autoComplete="email"
        required
        defaultValue={state.values?.email}
        errors={state.fieldErrors?.email}
      />
      <Field
        name="password"
        label="Şifre"
        type="password"
        autoComplete="current-password"
        required
        errors={state.fieldErrors?.password}
      />

      {state.error && (
        <p role="alert" className="rounded-control border border-ac2 px-3.5 py-2.5 text-sm text-ac2">
          {state.error}
        </p>
      )}

      <Button type="submit" disabled={pending} className="mt-1">
        {pending ? "Giriş yapılıyor…" : "Giriş yap"}
      </Button>
    </form>
  );
}

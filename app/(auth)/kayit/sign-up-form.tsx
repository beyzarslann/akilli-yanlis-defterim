"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import type { ExamOption } from "@/lib/exams";
import { signUp, type SignUpState } from "../actions";

export function SignUpForm({ exams }: { exams: ExamOption[] }) {
  const [state, formAction, pending] = useActionState<SignUpState, FormData>(signUp, {});
  const v = state.values;
  const selectedExam = v?.exam_id || exams.find((e) => e.enabled)?.id;
  const examError = state.fieldErrors?.exam_id?.[0];

  return (
    <form action={formAction} className="flex flex-col gap-5" noValidate>
      <fieldset className="flex flex-col gap-2" aria-describedby={examError ? "exam-error" : undefined}>
        <legend className="mb-2 text-sm font-medium">Hangi sınava hazırlanıyorsun?</legend>
        <div className="grid grid-cols-3 gap-2">
          {exams.map((exam) => (
            <label
              key={exam.id}
              className={`relative flex min-h-14 flex-col items-center justify-center rounded-control border border-ln bg-sf2 px-2 text-center font-heading font-semibold transition-colors has-checked:border-ac has-checked:text-ac has-focus-visible:outline-2 has-focus-visible:outline-ac ${
                exam.enabled ? "cursor-pointer hover:border-mu" : "cursor-not-allowed text-mu opacity-70"
              }`}
            >
              <input
                type="radio"
                name="exam_id"
                value={exam.id}
                defaultChecked={exam.id === selectedExam}
                disabled={!exam.enabled}
                className="sr-only"
              />
              {exam.name}
              {!exam.enabled && <span className="font-body text-xs font-normal">Yakında</span>}
            </label>
          ))}
        </div>
        {examError && (
          <p id="exam-error" className="text-sm text-ac2">
            {examError}
          </p>
        )}
      </fieldset>

      <Field
        name="display_name"
        label="Adın (isteğe bağlı)"
        autoComplete="given-name"
        maxLength={50}
        defaultValue={v?.display_name}
        errors={state.fieldErrors?.display_name}
      />
      <Field
        name="email"
        label="E-posta"
        type="email"
        autoComplete="email"
        required
        defaultValue={v?.email}
        errors={state.fieldErrors?.email}
      />
      <Field
        name="password"
        label="Şifre"
        type="password"
        autoComplete="new-password"
        required
        minLength={8}
        hint="En az 8 karakter."
        errors={state.fieldErrors?.password}
      />

      {state.error && (
        <p role="alert" className="rounded-control border border-ac2 px-3.5 py-2.5 text-sm text-ac2">
          {state.error}
        </p>
      )}

      <Button type="submit" disabled={pending} className="mt-1">
        {pending ? "Hesap oluşturuluyor…" : "Hesap oluştur"}
      </Button>
    </form>
  );
}

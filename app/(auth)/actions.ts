"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { authErrorMessage } from "@/lib/auth-errors";
import { ENABLED_EXAM_IDS } from "@/lib/exams";
import { createClient } from "@/lib/supabase/server";

// What the form gets back after a failed submit. Typed values are returned
// so the form can show them again (React resets the form after an action).
// The password is never sent back.
export type SignUpState = {
  error?: string;
  fieldErrors?: Partial<Record<"display_name" | "email" | "password" | "exam_id", string[]>>;
  values?: { display_name: string; email: string; exam_id: string };
};

// Runs on the server: the browser's own checks (required, type=email) can be skipped.
const signUpSchema = z.object({
  display_name: z.string().trim().max(50, "Ad en fazla 50 karakter olabilir."),
  email: z.string().trim().pipe(z.email("Geçerli bir e-posta adresi yaz.")),
  password: z
    .string()
    .min(8, "Şifre en az 8 karakter olmalı.")
    .max(72, "Şifre en fazla 72 karakter olabilir."),
  exam_id: z.enum(ENABLED_EXAM_IDS, "Lütfen bir sınav seç."),
});

export async function signUp(_prev: SignUpState, formData: FormData): Promise<SignUpState> {
  const raw = {
    display_name: String(formData.get("display_name") ?? ""),
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
    exam_id: String(formData.get("exam_id") ?? ""),
  };
  const values = { display_name: raw.display_name, email: raw.email, exam_id: raw.exam_id };

  const parsed = signUpSchema.safeParse(raw);
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors, values };
  }

  const { display_name, email, password, exam_id } = parsed.data;
  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email,
    password,
    // Read by the on_auth_user_created trigger to fill the profiles row.
    options: { data: { exam_id, display_name: display_name || null } },
  });

  if (error) {
    return { error: authErrorMessage(error.code), values };
  }

  // Email confirmation is off for now, so signUp also signs the user in.
  // redirect() throws, so it must stay outside any try/catch.
  redirect("/");
}

export type SignInState = {
  error?: string;
  fieldErrors?: Partial<Record<"email" | "password", string[]>>;
  values?: { email: string };
};

// Sign-in only checks that fields are filled: rules like "min 8 characters"
// belong to sign-up, and Supabase decides whether the password is right.
const signInSchema = z.object({
  email: z.string().trim().pipe(z.email("Geçerli bir e-posta adresi yaz.")),
  password: z.string().min(1, "Şifreni yaz."),
});

export async function signIn(_prev: SignInState, formData: FormData): Promise<SignInState> {
  const raw = {
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
  };
  const values = { email: raw.email };

  const parsed = signInSchema.safeParse(raw);
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors, values };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) {
    return { error: authErrorMessage(error.code), values };
  }

  redirect("/");
}

export async function signOut() {
  const supabase = await createClient();
  // Ends this browser's session and clears the auth cookies.
  await supabase.auth.signOut();
  redirect("/giris");
}

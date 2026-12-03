import Link from "next/link";
import { getExams } from "@/lib/exams";
import { SignUpForm } from "./sign-up-form";

export const metadata = { title: "Kayıt ol · Akıllı Yanlış Defterim" };

export default async function SignUpPage() {
  // Cached reference data (lib/exams.ts): this page can still be prerendered.
  const exams = await getExams();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-3xl font-bold tracking-tight">Kayıt ol</h1>
        <p className="mt-1 text-mu">Yanlışlarını tek bir defterde topla.</p>
      </div>

      <SignUpForm exams={exams} />

      <p className="text-sm text-mu">
        Zaten hesabın var mı?{" "}
        <Link href="/giris" className="font-semibold underline-offset-4 hover:underline">
          Giriş yap
        </Link>
      </p>
    </div>
  );
}

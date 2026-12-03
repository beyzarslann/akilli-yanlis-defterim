import Link from "next/link";
import { SignInForm } from "./sign-in-form";

export const metadata = { title: "Giriş yap · Akıllı Yanlış Defterim" };

export default function SignInPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-3xl font-bold tracking-tight">Giriş yap</h1>
        <p className="mt-1 text-mu">Defterine kaldığın yerden devam et.</p>
      </div>

      <SignInForm />

      <p className="text-sm text-mu">
        Hesabın yok mu?{" "}
        <Link href="/kayit" className="font-semibold underline-offset-4 hover:underline">
          Kayıt ol
        </Link>
      </p>
    </div>
  );
}

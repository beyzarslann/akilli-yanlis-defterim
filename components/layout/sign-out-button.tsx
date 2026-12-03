import { LogOut } from "lucide-react";
import { signOut } from "@/app/(auth)/actions";

// A form, not an onClick: sign-out works even before JavaScript loads.
export function SignOutButton({ compact = false }: { compact?: boolean }) {
  return (
    <form action={signOut}>
      <button
        type="submit"
        className={`flex min-h-11 items-center gap-3 rounded-control text-sm font-medium text-mu transition-colors hover:bg-sf2 hover:text-tx ${
          compact ? "min-w-11 justify-center" : "w-full px-3.5"
        }`}
      >
        <LogOut aria-hidden size={18} />
        <span className={compact ? "sr-only" : ""}>Çıkış yap</span>
      </button>
    </form>
  );
}

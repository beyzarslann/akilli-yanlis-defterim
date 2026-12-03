import { Logo } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/theme-toggle";

// Shell for sign-in and sign-up: no sidebar, one notebook-paper card.
export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center gap-6 px-4 py-12">
      <div className="absolute top-4 right-4">
        <ThemeToggle compact />
      </div>

      <Logo />

      {/* paper: lined background with a margin line at 44px, so content starts at 64px. */}
      <main className="paper w-full max-w-md rounded-card border border-ln py-8 pr-6 pl-16">
        {children}
      </main>

      {/* Decoration only (Caveat): hidden from screen readers. */}
      <p aria-hidden className="hand text-2xl">
        Her yanlış, bir sonraki doğrunun notu.
      </p>
    </div>
  );
}

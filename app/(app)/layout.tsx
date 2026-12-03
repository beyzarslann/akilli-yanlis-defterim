import { Suspense } from "react";
import { Logo } from "@/components/layout/logo";
import { NavLinks, NavLinksView } from "@/components/layout/nav-links";
import { SignOutButton } from "@/components/layout/sign-out-button";
import { ThemeToggle } from "@/components/theme-toggle";

// Shell for signed-in pages: sidebar on desktop, top bar + bottom menu on mobile.
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="min-h-dvh md:flex">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-dvh w-[260px] shrink-0 flex-col gap-7 border-r border-ln bg-sf px-[18px] py-7 md:flex">
        <Logo />
        <nav aria-label="Ana menü">
          <Suspense fallback={<NavLinksView pathname={null} layout="sidebar" />}>
            <NavLinks layout="sidebar" />
          </Suspense>
        </nav>
        <div className="mt-auto flex flex-col gap-2">
          <ThemeToggle />
          <SignOutButton />
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-10 flex items-center justify-between border-b border-ln bg-sf px-4 py-2 md:hidden">
        <Logo />
        <div className="flex items-center gap-1">
          <ThemeToggle compact />
          <SignOutButton compact />
        </div>
      </header>

      <main className="mx-auto max-w-[1100px] min-w-0 flex-1 px-5 pt-6 pb-28 md:px-11 md:py-9">
        {children}
      </main>

      {/* Mobile bottom menu */}
      <nav
        aria-label="Ana menü"
        className="fixed inset-x-0 bottom-0 z-10 border-t border-ln bg-sf pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        <Suspense fallback={<NavLinksView pathname={null} layout="bottom" />}>
          <NavLinks layout="bottom" />
        </Suspense>
      </nav>
    </div>
  );
}

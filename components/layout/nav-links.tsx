"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { isActive, navItems } from "./nav-items";

type Layout = "sidebar" | "bottom";

const styles: Record<Layout, { list: string; link: string }> = {
  sidebar: {
    list: "flex flex-col gap-1.5",
    link: "flex min-h-11 items-center gap-3 rounded-[10px] px-3.5 py-3 font-medium",
  },
  bottom: {
    list: "grid grid-cols-4",
    link: "flex min-h-14 flex-col items-center justify-center gap-1 text-xs font-medium",
  },
};

// Pure view: also used as the Suspense fallback (pathname = null, nothing active).
export function NavLinksView({ pathname, layout }: { pathname: string | null; layout: Layout }) {
  const s = styles[layout];
  return (
    <ul className={s.list}>
      {navItems.map(({ href, label, icon: Icon }) => {
        const active = pathname !== null && isActive(pathname, href);
        return (
          <li key={href}>
            <Link
              href={href}
              aria-current={active ? "page" : undefined}
              className={`${s.link} transition-colors ${
                active ? "bg-sf2 text-tx" : "text-mu hover:bg-sf2 hover:text-tx"
              }`}
            >
              <Icon aria-hidden size={layout === "sidebar" ? 20 : 22} />
              {label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

// usePathname can suspend on pages with unknown dynamic params (/soru/[id]),
// so callers wrap this in <Suspense> with NavLinksView as the fallback.
export function NavLinks({ layout }: { layout: Layout }) {
  const pathname = usePathname();
  return <NavLinksView pathname={pathname} layout={layout} />;
}

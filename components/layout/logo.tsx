import Link from "next/link";

// Notebook mark + name, as in the design. The link goes to the home page.
export function Logo() {
  return (
    <Link href="/" className="flex min-h-11 items-center gap-3 text-tx">
      <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden>
        <rect width="34" height="34" rx="9" fill="var(--ac)" />
        <line x1="10" y1="6" x2="10" y2="28" stroke="var(--bg)" strokeWidth="2" />
        <path
          d="M15 17.5l3.5 3.5 7-7.5"
          fill="none"
          stroke="#fff"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="font-heading text-[17px] leading-tight font-bold tracking-[-0.02em]">
        Akıllı Yanlış
        <br />
        Defterim
      </span>
    </Link>
  );
}

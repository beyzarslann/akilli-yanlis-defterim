import { BookOpen, CirclePlus, House, RotateCcw, type LucideIcon } from "lucide-react";

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
};

// Order follows the design. "Analiz" comes back when its page exists.
export const navItems: NavItem[] = [
  { href: "/", label: "Ana Sayfa", icon: House },
  { href: "/soru-ekle", label: "Soru Ekle", icon: CirclePlus },
  { href: "/defterim", label: "Defterim", icon: BookOpen },
  { href: "/tekrar", label: "Tekrar", icon: RotateCcw },
];

// Decides which menu item is highlighted for the current URL.
export function isActive(pathname: string, href: string): boolean {
  // A question (/soru/...) belongs to the notebook.
  if (pathname.startsWith("/soru/")) return href === "/defterim";
  // The page itself and its sub-pages. The added "/" keeps similar names apart
  // and stops "/" (Ana Sayfa) from matching every page.
  return pathname === href || pathname.startsWith(`${href}/`);
}

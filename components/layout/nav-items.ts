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
  // TODO(Beyza): Which item should be highlighted on these pages?
  //   /                  -> Ana Sayfa only (every path starts with "/")
  //   /defterim/...      -> Defterim? (sub-pages, if we add them)
  //   /soru/abc-123      -> question detail: Defterim, or nothing?
  // For now only an exact match is highlighted.
  return pathname === href;
}

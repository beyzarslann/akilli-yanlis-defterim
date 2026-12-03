import type { Metadata } from "next";
import { Caveat, Inter, Space_Grotesk } from "next/font/google";
import { THEME_STORAGE_KEY } from "@/lib/theme";
import "./globals.css";

// latin-ext is needed for Turkish letters (ğ, ş, ı, İ).
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "latin-ext"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin", "latin-ext"],
});

const caveat = Caveat({
  variable: "--font-caveat",
  subsets: ["latin", "latin-ext"],
});

export const metadata: Metadata = {
  title: "Akıllı Yanlış Defterim",
  description: "Yanlış sorularını kaydet, çözümünü öğren, zamanı gelince tekrar et.",
};

// Runs while the HTML is parsed, before the first paint, so a saved light
// theme never flashes dark. Anything but "light" falls back to dark.
const themeScript = `(function(){try{if(localStorage.getItem("${THEME_STORAGE_KEY}")==="light")document.documentElement.setAttribute("data-theme","light")}catch(e){}})()`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // The script may change data-theme before React hydrates; keep the DOM's value.
    <html
      lang="tr"
      data-theme="dark"
      suppressHydrationWarning
      className={`${inter.variable} ${spaceGrotesk.variable} ${caveat.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-full">{children}</body>
    </html>
  );
}

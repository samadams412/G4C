import "./globals.css";
import type { ReactNode } from "react";
import { Fraunces, Public_Sans } from "next/font/google";
import Nav from "./Nav";

const fraunces = Fraunces({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-display" });
const publicSans = Public_Sans({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-sans" });

export const metadata = {
  title: "Eventify",
};

// Runs before first paint: a saved choice wins, otherwise follow the OS. Setting
// data-theme here (not in React) avoids a light flash on dark devices.
const THEME_SCRIPT = `try{var t=localStorage.getItem("theme");document.documentElement.dataset.theme=t||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light")}catch(e){}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // suppressHydrationWarning: data-theme is set by THEME_SCRIPT before React hydrates.
    <html lang="en" className={`${fraunces.variable} ${publicSans.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="bg-background font-body text-on-background">
        <Nav />
        {children}
      </body>
    </html>
  );
}

import type { Metadata, Viewport } from "next";
import "@fontsource-variable/rubik";
import "@fontsource-variable/source-serif-4";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://lumi.aseer.design"),
  title: { default: "Lumi", template: "%s | Lumi" },
  description:
    "An AI guide that helps international students in Finland find official answers and check them. Research prototype.",
  // Search engines stay out until launch.
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#14213D", interactiveWidget: "resizes-content" };

/** Runs before the first paint, so a dark screen never flashes white. */
const colours = `(()=>{const d=document.documentElement,q=matchMedia("(prefers-color-scheme:dark)");let c="auto";try{c=localStorage.getItem("lumi-theme")||c}catch{}
const set=()=>{const c=d.dataset.choice;d.dataset.theme=c==="auto"?(q.matches?"dark":"light"):c};d.dataset.choice=c;set();q.addEventListener("change",set)})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: colours }} />
        {children}
      </body>
    </html>
  );
}

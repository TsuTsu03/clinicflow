import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible_Mono, Atkinson_Hyperlegible_Next } from "next/font/google";
import "./globals.css";

const text = Atkinson_Hyperlegible_Next({ subsets: ["latin"], variable: "--font-text" });
const code = Atkinson_Hyperlegible_Mono({ subsets: ["latin"], variable: "--font-code", preload: false });

const title = "ClinicFlow: clinic scheduling demo";
const description =
  "A working clinic schedule that runs entirely in your browser: conflict-free booking, an automatic waitlist, role-based access and a verifiable audit log. Fictional people only.";

export const metadata: Metadata = {
  metadataBase: new URL("https://clinicflow-beige.vercel.app"),
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: { title, description, url: "/", type: "website" },
};

export const viewport: Viewport = { themeColor: "#12353a" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${text.variable} ${code.variable}`}>
      <body>
        {children}
        <noscript>ClinicFlow runs entirely in the browser and needs JavaScript.</noscript>
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  weight: ["300", "400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "KaamIQ — Offline-First Construction Safety Intelligence",
  description: "AI-powered safety assistant, contextual hazard analyzer, and multilingual compliance platform for construction workers and supervisors.",
  manifest: "/manifest.json",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${jakarta.variable} font-sans bg-[#0b0d14] text-slate-100 antialiased min-h-screen selection:bg-amber-500 selection:text-black`}>
        {children}
      </body>
    </html>
  );
}

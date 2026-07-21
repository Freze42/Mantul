import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "RunTrack Pro — Your Running Companion",
  description: "Track runs, monitor VO2Max, and get AI coaching for your running journey.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="bg-slate-950 text-slate-100 antialiased min-h-screen">{children}</body>
    </html>
  );
}

import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CodeSnap — AI Code Explainer",
  description: "Paste any code. Get instant AI explanations and documentation.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
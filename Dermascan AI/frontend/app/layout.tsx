import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DermaScan AI",
  description: "Minimal skin lesion screening with Vision Transformer & Attention Rollout.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="bg-canvas text-ink-primary antialiased selection:bg-pastel-lavender/25 selection:text-pastel-lavender">
        {children}
      </body>
    </html>
  );
}

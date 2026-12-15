import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Bug Time Machine",
  description: "Inspect captured failed API requests.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="site-header">
          <div className="container header-inner">
            <Link href="/" className="brand">
              Bug Time Machine
            </Link>
            <span className="tagline">Stop guessing. Rewind. Reproduce. Fix.</span>
          </div>
        </header>
        <main className="container">{children}</main>
      </body>
    </html>
  );
}

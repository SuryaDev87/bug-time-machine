import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import ThemeToggle from "../components/ThemeToggle";
import "./globals.css";

export const metadata: Metadata = {
  title: "Bug Time Machine",
  description: "Inspect captured failed API requests.",
};

// Applies the saved (or system) theme before the page paints, so there is no flash.
const themeScript = `try { var t = localStorage.getItem("btm-theme"); if (t !== "light" && t !== "dark") { t = window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark"; } document.documentElement.dataset.theme = t; } catch (e) {}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <header className="site-header">
          <div className="container header-inner">
            <Link href="/" className="brand">
              <span className="brand-mark" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none">
                  <path
                    d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <span className="brand-text">
                Bug Time Machine
                <span className="brand-sub">
                  Stop guessing. Rewind. Reproduce. Fix.
                </span>
              </span>
            </Link>
            <ThemeToggle />
          </div>
        </header>
        <main className="container">{children}</main>
        <footer className="site-footer">
          <div className="container">
            Bug Time Machine &#183; local error capture and replay
          </div>
        </footer>
      </body>
    </html>
  );
}

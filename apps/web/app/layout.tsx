import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Imperium",
  description: "A Roman strategy game of towns, legions and succession.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen font-serif antialiased">
        <header className="border-b-4 border-gold bg-imperial text-parchment">
          <nav className="mx-auto flex max-w-6xl items-center gap-6 px-6 py-3">
            <Link href="/" className="font-display text-2xl tracking-[0.2em]">
              IMPERIUM
            </Link>
            <Link href="/buildings" className="hover:underline">
              Buildings
            </Link>
            <Link href="/login" className="ml-auto hover:underline">
              Sign in
            </Link>
          </nav>
        </header>
        <main className="mx-auto max-w-6xl px-6 py-8">{children}</main>
      </body>
    </html>
  );
}

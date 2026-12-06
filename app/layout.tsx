import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "OpenFlow · Placement practice",
  description:
    "Open-source DSA, aptitude and CS interview practice with worked solutions and timed mocks.",
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <a className="skip" href="#content">
          Skip navigation
        </a>
        <header>
          <nav className="wrap top" aria-label="Main navigation">
            <Link className="brand" href="/">
              OpenFlow
            </Link>
            <div>
              <Link href="/dashboard">Practice</Link>
              <Link href="/mock">Mock</Link>
              <a href="https://github.com/ali0786mehdi/OpenFlow/blob/main/CONTRIBUTING.md">
                Contribute ↗
              </a>
            </div>
          </nav>
        </header>
        <div id="content">{children}</div>
      </body>
    </html>
  );
}

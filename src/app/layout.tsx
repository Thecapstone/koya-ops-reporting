import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Executive Operations Dashboard",
  description: "Operational performance, business health, and AI powered executive insights.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}

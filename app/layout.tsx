import type { Metadata } from "next";
import { Geist, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/components/auth-provider";

const body = Geist({ subsets: ["latin"], variable: "--font-body-src" });
const display = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display-src",
});

export const metadata: Metadata = {
  title: "InkSpace",
  description: "A place to write, publish, and read.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${body.variable} ${display.variable}`}>
      <body className="bg-paper font-body text-ink antialiased">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
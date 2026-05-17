import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Link from "next/link";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AI RAG System",
  description: "Upload PDFs and chat with their content using AI",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <nav className="border-b">
          <div className="mx-auto flex max-w-5xl items-center gap-6 px-4 py-3">
            <Link
              href="/"
              className="text-sm font-medium transition-opacity hover:opacity-70"
            >
              Home
            </Link>
            <Link
              href="/upload"
              className="text-sm font-medium transition-opacity hover:opacity-70"
            >
              Upload
            </Link>
            <Link
              href="/chat"
              className="text-sm font-medium transition-opacity hover:opacity-70"
            >
              Chat
            </Link>
          </div>
        </nav>
        {children}
      </body>
    </html>
  );
}

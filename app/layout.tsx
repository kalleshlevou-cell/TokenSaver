import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toast";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "TokenSaver — Find out what your LLM bill should actually be",
  description:
    "TokenSaver analyses your LLM usage across providers and shows exactly how much you could save with model switching, caching, batching, and intelligent routing.",
  openGraph: {
    title: "TokenSaver — Find out what your LLM bill should actually be",
    description:
      "Paste your LLM workload and get an instant breakdown of savings from model switching, caching, batching, and routing.",
    url: "https://tokensaver.app",
    siteName: "TokenSaver",
    type: "website",
    images: [
      {
        url: "https://tokensaver.app/og-default.png",
        width: 1200,
        height: 630,
        alt: "TokenSaver",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "TokenSaver — Find out what your LLM bill should actually be",
    description:
      "Paste your LLM workload and get an instant breakdown of savings from model switching, caching, batching, and routing.",
    images: ["https://tokensaver.app/og-default.png"],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Toaster>{children}</Toaster>
      </body>
    </html>
  );
}

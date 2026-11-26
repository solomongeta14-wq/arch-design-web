import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ArchFlowProvider } from "@/lib/store";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ArchFlow — Architecture & Engineering Design Approval System",
  description:
    "Multi-organization architecture and engineering project workflow platform with immutable drawing revisions, version-bound review comments, and traceable approval history.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen bg-[#F5F7FA] text-[#172033] antialiased">
        <ArchFlowProvider>{children}</ArchFlowProvider>
      </body>
    </html>
  );
}

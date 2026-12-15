import type { Metadata } from "next";
import { Toaster } from "sonner";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Aldermoor University Portal", template: "%s · Aldermoor University" },
  description: "Official academic portal and public website for Aldermoor University.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="font-sans antialiased selection:bg-brand/20 selection:text-heading">
        {children}
        <Toaster richColors position="top-right" closeButton />
      </body>
    </html>
  );
}

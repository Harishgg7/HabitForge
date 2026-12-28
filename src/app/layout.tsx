import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Kairo | The right moment is now",
  applicationName: "Kairo",
  description:
    "Plan your day, track actual time and restart with a two-minute focus session.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-dvh antialiased selection:bg-[#55E6DC] selection:text-[#10121B]">
        {children}
      </body>
    </html>
  );
}

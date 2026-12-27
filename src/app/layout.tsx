import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: "HabitForge — Voice Resolution Coach & Comeback Engine",
  description:
    "Restart skills after interruptions with Sarvam Prism memory decay mapping, voice check-ins, and 5-minute warm-up quests.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={plusJakarta.variable}>
      <body className="min-h-dvh antialiased selection:bg-[#D9FA6D] selection:text-[#18181B]">
        {children}
      </body>
    </html>
  );
}

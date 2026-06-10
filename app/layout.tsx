import type { Metadata } from "next";
import { Press_Start_2P } from "next/font/google";
import "./globals.css";

// next/font — загрузка шрифтов в Next.js
// Next.js скачивает шрифт при сборке и хостит локально.
// Быстрее чем загрузка с Google Fonts в рантайме.
//
// Press Start 2P — пиксельный шрифт, идеально для NES.
// variable: "--font-pixel" создаёт CSS-переменную.
const pixelFont = Press_Start_2P({
  weight: "400",
  subsets: ["latin", "cyrillic"],
  variable: "--font-pixel",
});

// Metadata API — SEO и соцсети.
// Next.js автоматически генерирует <head> теги из этого объекта.
//
// Vue 2 аналог: vue-meta плагин или <head> в Nuxt.
// В Next.js — встроено, типизировано, без плагинов.
export const metadata: Metadata = {
  title: {
    default: "Super Mario Bros.",
    template: "%s | Super Mario Bros.",  // для вложенных страниц
  },
  description: "NES-style Mario game built with Next.js — learning project",
  keywords: ["mario", "nes", "next.js", "game", "pixel art"],
  openGraph: {
    title: "Super Mario Bros.",
    description: "classic NES Mario in your browser",
    type: "website",
  },
};

// Root Layout — обёртка для ВСЕХ страниц
// Vue 2 аналог: App.vue, {children} = <router-view />
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${pixelFont.variable} antialiased`}>
        {children}
      </body>
    </html>
  );
}

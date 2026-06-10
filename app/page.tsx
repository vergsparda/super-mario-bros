// app/page.tsx → роут /
// Title Screen — стартовый экран как в оригинальной Mario NES.
// Server Component — никакого JS не нужно, кроме Link для навигации.

import Link from "next/link";
// ☝️ next/link — SPA-навигация без перезагрузки страницы.
// Vue 2 аналог: <router-link to="/game">

export default function TitleScreen() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-black font-pixel">

      {/* Заголовок */}
      <h1 className="text-[24px] text-[#e52521] mb-[48px] text-center leading-[36px]">
        SUPER<br />MARIO BROS.
      </h1>

      {/* Копирайт как в оригинале */}
      <p className="text-[10px] text-white mb-[32px]">
        ©1985 NINTENDO
      </p>

      {/* Кнопка старта — ведёт на /game */}
      <Link
        href="/game"
        className="text-[12px] text-white animate-pulse hover:text-[#fab800]"
      >
        {/* animate-pulse — Tailwind анимация мигания
            hover:text-[#fab800] — жёлтый при наведении
            ☝️ hover: — это Tailwind "модификатор",
            применяет стиль только при наведении мыши.
            В Vue 2 для этого нужен был :class + mouseenter. */}
        ▶ START GAME
      </Link>

      {/* Подсказка */}
      <p className="text-[8px] text-gray-600 mt-[64px]">
        BUILT WITH NEXT.JS
      </p>
    </div>
  );
}

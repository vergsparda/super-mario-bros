// app/not-found.tsx — кастомная 404 страница
// ============================================
// Next.js автоматически показывает этот компонент
// когда пользователь заходит на несуществующий URL.
//
// Vue 2 аналог: { path: '*', component: NotFound } в vue-router.
// Разница: в Next.js не нужно прописывать роут — файл = роут.
//
// Это Server Component — кнопка "домой" через Link (без JS).

import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-black font-pixel text-white">

      {/* GAME OVER — как в оригинале */}
      <h1 className="text-[24px] text-[#e52521] mb-8">
        GAME OVER
      </h1>

      <p className="text-[10px] mb-2">WORLD  404</p>
      <p className="text-[10px] mb-8 text-gray-400">PAGE NOT FOUND</p>

      {/* Кнопка возврата */}
      <Link
        href="/"
        className="text-[10px] text-[#fab800] animate-pulse hover:text-white"
      >
        ▶ CONTINUE
      </Link>
    </div>
  );
}

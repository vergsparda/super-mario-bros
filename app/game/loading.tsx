// app/game/loading.tsx — UI загрузки для роута /game
// ============================================
// Next.js автоматически оборачивает page.tsx в React Suspense.
// Пока страница грузится — показывается этот компонент.
//
// Vue 2 аналог: нет прямого. В Vue нужно было вручную
// делать v-if="loading" + спиннер. В Next.js — один файл.
//
// Когда виден: при первом заходе на /game или при навигации
// с другой страницы (если есть серверные данные для загрузки).

export default function GameLoading() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-black font-pixel text-white">
      <p className="text-[10px] mb-4">WORLD  1-1</p>
      <p className="text-[14px] mb-8">✕  3</p>
      <p className="text-[10px] animate-pulse">LOADING...</p>
    </div>
  );
}

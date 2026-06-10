// app/error.tsx — обработка ошибок
// ============================================
// Ловит ВСЕ необработанные ошибки в дочерних компонентах.
// Next.js автоматически оборачивает страницы в Error Boundary.
//
// ВАЖНО: error.tsx ОБЯЗАН быть Client Component ("use client"),
// потому что Error Boundary в React работает только на клиенте.
//
// Vue 2 аналог: Vue.config.errorHandler или errorCaptured хук.

"use client";

export default function Error({
  error,
  reset,
}: {
  error: Error;      // объект ошибки
  reset: () => void; // функция для повторной попытки (перерендер)
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-black font-pixel text-white">
      <h1 className="text-[16px] text-[#e52521] mb-4">
        SYSTEM ERROR
      </h1>

      <p className="text-[8px] text-gray-400 mb-6 max-w-[400px] text-center">
        {error.message}
      </p>

      {/* reset() перерендерит страницу без полной перезагрузки */}
      <button
        onClick={reset}
        className="text-[10px] text-[#fab800] animate-pulse hover:text-white"
      >
        ▶ TRY AGAIN
      </button>
    </div>
  );
}

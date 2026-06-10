import { useEffect, useRef } from "react";

// ============================================
// useGameLoop — запуск/остановка game loop
// ============================================
// Принимает callback-функцию, вызывает её ~60 раз в секунду.
// При размонтировании — автоматически останавливает.
//
// Vue 2 аналог: mixin, который в mounted() запускает
// requestAnimationFrame, а в beforeDestroy() останавливает.

export function useGameLoop(callback: () => void) {
  // Храним callback в ref, чтобы game loop всегда вызывал
  // актуальную версию функции (а не замыкание из первого рендера).
  const callbackRef = useRef(callback);
  callbackRef.current = callback;

  const animationIdRef = useRef<number>(0);

  useEffect(() => {
    const loop = () => {
      callbackRef.current(); // вызываем актуальный callback
      animationIdRef.current = requestAnimationFrame(loop);
    };

    animationIdRef.current = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(animationIdRef.current);
    };
  }, []); // пустые зависимости — запуск один раз
}

import { useEffect, useRef } from "react";

// ============================================
// useKeyboard — обработка клавиатуры
// ============================================
// Возвращает Set зажатых клавиш. Обновляется автоматически.
//
// Vue 2 аналог: mixin, который в mounted() подписывается
// на keydown/keyup, а в beforeDestroy() отписывается.

const GAME_KEYS = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", " "];

export function useKeyboard() {
  const keysRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (GAME_KEYS.includes(e.key)) {
        e.preventDefault();
      }
      keysRef.current.add(e.key);
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.key);
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, []);

  return keysRef;
}

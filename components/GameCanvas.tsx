"use client";

import { useRef, useReducer } from "react";
import { LEVEL_1_1, CANVAS_WIDTH, CANVAS_HEIGHT } from "@/game/level";
import { drawLevel } from "@/game/renderer";
import { createMario, updateMario, drawMario } from "@/game/entities/Mario";
import { createGoomba, updateGoomba, drawGoomba, checkMarioGoombaCollision, squishGoomba } from "@/game/entities/Goomba";
import { gameReducer, INITIAL_HUD_STATE } from "@/game/state";
import { useKeyboard } from "@/hooks/useKeyboard";
import { useGameLoop } from "@/hooks/useGameLoop";

export default function GameCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const marioRef = useRef(createMario());
  // Губма: патрулирует на земле (колонка 8, строка 13 = верх земли)
  const goombaRef = useRef(createGoomba(8, 13));
  const keysRef = useKeyboard();

  // ============================================
  // useReducer — аналог Vuex store, но локальный.
  //
  // Сравнение с Vue 2:
  //   const store = new Vuex.Store({ state, mutations })
  //   store.commit('ADD_SCORE', 100)
  //
  // React:
  //   const [hud, dispatch] = useReducer(reducer, initialState)
  //   dispatch({ type: 'ADD_SCORE', points: 100 })
  //
  // hud      — текущий стейт (readonly, React обновит UI при изменении)
  // dispatch — функция для отправки действий (как store.commit)
  // ============================================
  const [hud, dispatch] = useReducer(gameReducer, INITIAL_HUD_STATE);

  // Счётчик кадров для тикания таймера
  // useRef, а не useState — не нужен ре-рендер при каждом кадре
  const frameCountRef = useRef(0);

  useGameLoop(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const mario = marioRef.current;
    const goomba = goombaRef.current;

    // UPDATE
    updateMario(mario, keysRef.current, LEVEL_1_1.blocks);
    updateGoomba(goomba, LEVEL_1_1.blocks);

    // Коллизия Марио ↔ Goomba
    const hit = checkMarioGoombaCollision(
      mario.position, 32, 32, mario.velocity.y, goomba,
    );
    if (hit === "stomp") {
      // Прыгнул на Губму → сплющить + очки + отскок
      squishGoomba(goomba);
      mario.velocity.y = -3;  // небольшой отскок (обычный прыжок = -6.3)
      dispatch({ type: "ADD_SCORE", points: 100 });
    } else if (hit === "hurt") {
      // Коснулся сбоку → потеря жизни + респавн
      dispatch({ type: "LOSE_LIFE" });
      mario.position.x = 2 * 32;
      mario.position.y = 13 * 32 - 32;
      mario.velocity.x = 0;
      mario.velocity.y = 0;
      mario.isGrounded = true;
    }

    // Тикаем таймер: каждые 24 кадра (~0.4 сек при 60fps)
    frameCountRef.current++;
    if (frameCountRef.current >= 24) {
      frameCountRef.current = 0;
      dispatch({ type: "TICK_TIME" });
    }

    // RENDER
    drawLevel(ctx, LEVEL_1_1, CANVAS_WIDTH, CANVAS_HEIGHT);
    drawGoomba(ctx, goomba);
    drawMario(ctx, marioRef.current);
  });

  // Форматирование для HUD (с ведущими нулями, как в NES)
  const scoreText = String(hud.score).padStart(6, "0");
  const coinsText = String(hud.coins).padStart(2, "0");

  return (
    <div className="relative">
      <canvas
        ref={canvasRef}
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        className="border-2 border-white"
      />

      {/* HUD — absolute-оверлей поверх Canvas */}
      <div className="absolute top-0 left-0 right-0 font-pixel text-white text-[10px] flex justify-between px-4 pt-4 pointer-events-none">
        <div className="flex flex-col items-start">
          <span>MARIO</span>
          <span>{scoreText}</span>
        </div>
        <div className="flex mt-auto items-center gap-1">
          <svg width="10" height="14" viewBox="0 0 5 7">
            <g className="animate-nes-shimmer" fill="#fab800">
              <rect x="1" y="0" width="2" height="1"/>
              <rect x="0" y="1" width="4" height="4"/>
              <rect x="1" y="5" width="2" height="1"/>
            </g>
            <rect x="3" y="0" width="1" height="1" fill="#000"/>
            <rect x="4" y="1" width="1" height="4" fill="#000"/>
            <rect x="0" y="5" width="1" height="1" fill="#000"/>
            <rect x="3" y="5" width="1" height="1" fill="#000"/>
            <rect x="4" y="5" width="1" height="1" fill="#a0340c"/>
            <rect x="1" y="6" width="2" height="1" fill="#000"/>
            <rect x="3" y="6" width="1" height="1" fill="#a0340c"/>
          </svg>
          <span>x{coinsText}</span>
        </div>
        <div className="flex flex-col items-center">
          <span>WORLD</span>
          <span>{hud.world}</span>
        </div>
        <div className="flex flex-col items-end">
          <span>TIME</span>
          <span>{hud.time}</span>
        </div>
      </div>
    </div>
  );
}

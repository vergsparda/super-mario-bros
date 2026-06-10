// app/game/page.tsx → роут /game
// Server Component — рендерит обёртку.
// Вся интерактивность (Canvas + HUD) внутри GameCanvas (Client Component).

import type { Metadata } from "next";
import GameCanvas from "@/components/GameCanvas";

// Metadata для этой страницы — перезаписывает title из layout.
// template из layout: "%s | Super Mario Bros." → "World 1-1 | Super Mario Bros."
export const metadata: Metadata = {
  title: "World 1-1",
};

export default function GamePage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-black">
      <GameCanvas />

      <p className="font-pixel text-gray-600 text-[8px] mt-3">
        ARROWS MOVE / SPACE JUMP
      </p>
    </div>
  );
}

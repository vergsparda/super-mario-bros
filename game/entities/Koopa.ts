import type { Position, Velocity, Direction, Block } from "../types";
import { TILE, CANVAS_HEIGHT } from "../level";

// ============================================
// Константы
// ============================================
const KOOPA_WIDTH = 32;      // 16 NES-пикселей × 2
const KOOPA_HEIGHT = 32;
const KOOPA_SPEED = 0.8;     // медленнее Марио (2.0)
const GRAVITY = 0.15;
const PIXEL = 2;

// ============================================
// Палитра NES Koopa Troopa (зелёный)
// ============================================
const COLOR: Record<string, string> = {
  G: "#00A800",  // тёмно-зелёный (панцирь)
  L: "#50E850",  // светло-зелёный (блик панциря)
  Y: "#E39D25",  // жёлтый/кожа
  W: "#FCFCFC",  // белый (глаза)
  "0": "#000000", // чёрный (контур)
};

// ============================================
// Спрайты 16×16 — ПЛЕЙСХОЛДЕРЫ
// Можешь перерисовать как делал с Марио!
// ============================================

// Ходьба кадр 1
const SPRITE_WALK1 = [
  "................",  // 0
  "....000000......",  // 1
  "...0LLLLLL0.....",  // 2
  "..0LLLLLLLL0....",  // 3
  "..0L0LL0LL00....",  // 4
  "..0LWLLWLL00....",  // 5  — глаза (W = белые)
  "..0LLLLLLLL0....",  // 6
  "..0GGGGGGGG0....",  // 7  — начало панциря
  "..0GGLLLLGG0....",  // 8  — блик
  "..0GGLLLLGG0....",  // 9
  "..0GGGGGGGG0....",  // 10
  "...0GGGGGG0.....",  // 11
  "...00YYYY00.....",  // 12 — ноги (жёлтые)
  "...0YY00YY0.....",  // 13
  "..0YY0..0YY0....",  // 14
  "..000....000....",  // 15
];

// Ходьба кадр 2 (ноги в другой позиции)
const SPRITE_WALK2 = [
  "................",  // 0
  "....000000......",  // 1
  "...0LLLLLL0.....",  // 2
  "..0LLLLLLLL0....",  // 3
  "..0L0LL0LL00....",  // 4
  "..0LWLLWLL00....",  // 5
  "..0LLLLLLLL0....",  // 6
  "..0GGGGGGGG0....",  // 7
  "..0GGLLLLGG0....",  // 8
  "..0GGLLLLGG0....",  // 9
  "..0GGGGGGGG0....",  // 10
  "...0GGGGGG0.....",  // 11
  "...00YYYY00.....",  // 12
  "....0YYYY0......",  // 13
  "...0YY00YY0.....",  // 14
  "...000..000.....",  // 15
];

const WALK_FRAMES = [SPRITE_WALK1, SPRITE_WALK2];

// ============================================
// Функция отрисовки спрайта (аналог Mario.ts)
// ============================================
function drawSprite(ctx: CanvasRenderingContext2D, sprite: string[]) {
  for (let row = 0; row < sprite.length; row++) {
    for (let col = 0; col < sprite[row].length; col++) {
      const char = sprite[row][col];
      if (char === ".") continue;
      const color = COLOR[char];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(col * PIXEL, row * PIXEL, PIXEL, PIXEL);
    }
  }
}

// ============================================
// Состояние Koopa
// ============================================
export interface KoopaState {
  position: Position;
  velocity: Velocity;
  direction: Direction;
  isAlive: boolean;
  animationFrame: number;
}

/** Создаёт черепашку на указанной позиции (col, row — сетка тайлов) */
export function createKoopa(col: number, row: number): KoopaState {
  return {
    position: { x: col * TILE, y: row * TILE - KOOPA_HEIGHT },
    velocity: { x: -KOOPA_SPEED, y: 0 },  // идёт влево
    direction: "left",
    isAlive: true,
    animationFrame: 0,
  };
}

// ============================================
// UPDATE — AI + физика
// ============================================
// Простой AI: идёт в одну сторону, разворачивается при:
// 1. Столкновении со стеной (боковая коллизия)
// 2. Достижении края платформы (нет земли впереди)
export function updateKoopa(koopa: KoopaState, blocks: Block[]) {
  if (!koopa.isAlive) return;

  // Гравитация
  koopa.velocity.y += GRAVITY;
  koopa.position.x += koopa.velocity.x;
  koopa.position.y += koopa.velocity.y;

  // Анимация
  koopa.animationFrame++;

  // Коллизии с блоками
  let isGrounded = false;

  for (const block of blocks) {
    const bx = block.position.x;
    const by = block.position.y;
    const bw = block.size.width;
    const bh = block.size.height;

    const kRight = koopa.position.x + KOOPA_WIDTH;
    const kBottom = koopa.position.y + KOOPA_HEIGHT;
    const blockRight = bx + bw;
    const blockBottom = by + bh;

    const isColliding =
      koopa.position.x < blockRight &&
      kRight > bx &&
      koopa.position.y < blockBottom &&
      kBottom > by;

    if (!isColliding) continue;

    const overlapLeft = kRight - bx;
    const overlapRight = blockRight - koopa.position.x;
    const overlapTop = kBottom - by;
    const overlapBottom = blockBottom - koopa.position.y;
    const minOverlap = Math.min(overlapLeft, overlapRight, overlapTop, overlapBottom);

    if (minOverlap === overlapTop) {
      // Стоит на блоке
      koopa.position.y = by - KOOPA_HEIGHT;
      koopa.velocity.y = 0;
      isGrounded = true;
    } else if (minOverlap === overlapLeft || minOverlap === overlapRight) {
      // Упёрся в стену → развернуться
      reverseDirection(koopa);
      // Вытолкнуть из стены
      if (minOverlap === overlapLeft) {
        koopa.position.x = bx - KOOPA_WIDTH;
      } else {
        koopa.position.x = blockRight;
      }
    }
  }

  // Проверка края платформы: если стоит на земле,
  // смотрим есть ли блок под следующим шагом.
  // Нет блока → разворот (чтобы не падал с платформы).
  if (isGrounded) {
    const lookAheadX = koopa.direction === "left"
      ? koopa.position.x - 2
      : koopa.position.x + KOOPA_WIDTH + 2;
    const belowY = koopa.position.y + KOOPA_HEIGHT + 4;

    const hasGroundAhead = blocks.some((block) => {
      const bx = block.position.x;
      const by = block.position.y;
      return (
        lookAheadX >= bx &&
        lookAheadX < bx + block.size.width &&
        belowY >= by &&
        belowY < by + block.size.height
      );
    });

    if (!hasGroundAhead) {
      reverseDirection(koopa);
    }
  }

  // Упал за экран → мёртв
  if (koopa.position.y > CANVAS_HEIGHT) {
    koopa.isAlive = false;
  }
}

/** Разворачивает черепашку */
function reverseDirection(koopa: KoopaState) {
  koopa.velocity.x = -koopa.velocity.x;
  koopa.direction = koopa.velocity.x < 0 ? "left" : "right";
}

// ============================================
// RENDER
// ============================================
export function drawKoopa(ctx: CanvasRenderingContext2D, koopa: KoopaState) {
  if (!koopa.isAlive) return;

  const px = koopa.position.x;
  const py = koopa.position.y;
  const facingRight = koopa.direction === "right";

  // Переключение кадров (каждые 12 тиков)
  const frameIndex = Math.floor(koopa.animationFrame / 12) % 2;
  const sprite = WALK_FRAMES[frameIndex];

  ctx.save();

  if (facingRight) {
    ctx.translate(px + KOOPA_WIDTH, py);
    ctx.scale(-1, 1);
  } else {
    ctx.translate(px, py);
  }

  drawSprite(ctx, sprite);

  ctx.restore();
}

// ============================================
// Коллизия Марио ↔ Koopa
// ============================================
// Возвращает:
//   "stomp"  — Марио прыгнул сверху (победа)
//   "hurt"   — Марио коснулся сбоку/снизу (проигрыш)
//   null     — нет столкновения
export function checkMarioKoopaCollision(
  marioPos: Position,
  marioW: number,
  marioH: number,
  marioVelY: number,
  koopa: KoopaState,
): "stomp" | "hurt" | null {
  if (!koopa.isAlive) return null;

  const mx = marioPos.x;
  const my = marioPos.y;
  const kx = koopa.position.x;
  const ky = koopa.position.y;

  // AABB проверка
  const isColliding =
    mx < kx + KOOPA_WIDTH &&
    mx + marioW > kx &&
    my < ky + KOOPA_HEIGHT &&
    my + marioH > ky;

  if (!isColliding) return null;

  // Марио падает сверху?
  // Условие: нижняя грань Марио в верхней четверти Koopa + Марио летит вниз
  const marioBottom = my + marioH;
  const koopaTopQuarter = ky + KOOPA_HEIGHT * 0.25;

  if (marioVelY > 0 && marioBottom <= koopaTopQuarter + marioVelY) {
    return "stomp";
  }

  return "hurt";
}

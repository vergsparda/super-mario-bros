import type { Position, Velocity, Direction, MarioAnimationState, Block } from "../types";
import { TILE, CANVAS_WIDTH, CANVAS_HEIGHT } from "../level";

// ============================================
// Константы
// ============================================
const PLAYER_WIDTH = 32;       // 16 NES-пикселей × 2
const PLAYER_HEIGHT = 32;      // 16 NES-пикселей × 2
const CROUCH_HEIGHT = 22;      // приседание — Марио ниже
const MOVE_SPEED = 2;
const JUMP_FORCE = -6.3;
const GRAVITY = 0.15;
const GROUND_Y = 13 * TILE;
const PIXEL = 2;               // масштаб: 1 NES-пиксель = 2×2 на Canvas

// ============================================
// Палитра NES Mario (по референсу mario.jpg)
// ============================================
const COLOR: Record<string, string> = {
  R: "#B53120", // красный — кепка, комбинезон
  S: "#E39D25", // кожа/оранжевый — лицо, руки
  B: "#6A6B04", // коричневый/оливковый — волосы, усы, ботинки
};

// ============================================
// Спрайты (16×16 NES-пикселей каждый)
// Каждая строка = 16 символов
// . = прозрачный, R = красный, S = кожа, B = коричневый
// Контент отцентрирован: сдвиг +1 пиксель для idle/run/crouch
// ============================================

// Стоит (idle)
const SPRITE_IDLE = [
  "....RRRRR.......",  // row 0
  "...RRRRRRRRR....",  // row 1
  "...BBBSSBS......",  // row 2
  "..BSBSSSBSSS....",  // row 3
  "..BSBBSSSBSSS...",  // row 4
  "..BBSSSSBBBB....",  // row 5
  "....SSSSSSS.....",  // row 6
  "....BRBBB.......",  // row 7
  "..BBBRBBRBBB....",  // row 8
  ".BBBBRBBRBBBB...",  // row 9
  ".SSBRSRRSRBSS...",  // row 10
  ".SSSRRRRRRSSS...",  // row 11
  ".SSRRRRRRRRSS...",  // row 12
  "...RRR..RRR.....",  // row 13
  "..BBB....BBB....",  // row 14
  ".BBBB....BBBB...",  // row 15
];

// Бег кадр 1
const SPRITE_RUN1 = [
  "....RRRRR.......",  // row 0
  "...RRRRRRRRR....",  // row 1
  "...BBBSSBS......",  // row 2
  "..BSBSSSBSSS....",  // row 3
  "..BSBBSSSBSSS...",  // row 4
  "..BBSSSSBBBB....",  // row 5
  "....SSSSSSS.....",  // row 6
  "...BBRBBBB......",  // row 7
  "..BBBBBRRB......",  // row 8
  "..BBBRRSRRS.....",  // row 9
  "..BBBBRRRRR.....",  // row 10
  "..RBBSSSRRR.....",  // row 11
  "...RBSSRRR......",  // row 12
  "....RRRBBB......",  // row 13
  "....BBBBBBB.....",  // row 14
  "....BBBB........",  // row 15
];

// Бег кадр 2
const SPRITE_RUN2 = [
  "................",  // row 0
  ".....RRRRR......",  // row 1
  "....RRRRRRRRR...",  // row 2
  "....BBBSSBS.....",  // row 3
  "...BSBSSSBSSS...",  // row 4
  "...BSBBSSSBSSS..",  // row 5
  "...BBSSSSBBBB...",  // row 6
  ".....SSSSSSS....",  // row 7
  "....BBBBRB.S....",  // row 8
  "...SBBBBBBSSS...",  // row 9
  "..SSRBBBBBSS....",  // row 10
  "..BBRRRRRRR.....",  // row 11
  "..BRRRRRRRR.....",  // row 12
  ".BBRRR.RRR......",  // row 13
  ".B....BBB.......",  // row 14
  "......BBBB......",  // row 15
];

// Бег кадр 3
const SPRITE_RUN3 = [
  ".....RRRRR......",  // row 0
  "....RRRRRRRRR...",  // row 1
  "....BBBSSBS.....",  // row 2
  "...BSBSSSBSSS...",  // row 3
  "...BSBBSSSBSSS..",  // row 4
  "...BBSSSSBBBB...",  // row 5
  ".....SSSSSSS....",  // row 6
  "...BBBRRBB......",  // row 7
  ".SSBBBRRRBBBSSS.",  // row 8
  ".SSS.BRSRRRBBSS.",  // row 9
  ".SS..RRRRRR..B..",  // row 10
  "....RRRRRRRRBB..",  // row 11
  "...RRRRRRRRRBB..",  // row 12
  "..BBRRR...RRBB..",  // row 13
  "..BBB...........",  // row 14
  "...BBB..........",  // row 15
];

// Прыжок
const SPRITE_JUMP = [
  "............SSS.",  // row 0
  ".....RRRRR..SSS.",  // row 1
  "....RRRRRRRRRSS.",  // row 2
  "....BBBSSBS.BBB.",  // row 3
  "...BSBSSSBSSBBB.",  // row 4
  "...BSBBSSSBSSSB.",  // row 5
  "...BBSSSSBBBBB..",  // row 6
  ".....SSSSSSSB...",  // row 7
  "..BBBBBRBBBRB...",  // row 8
  "SBBBBBBBRBBBR..B",  // row 9
  "SSSBBBBBRRRRR..B",  // row 10
  "SSS.RRBRRSRRSRBB",  // row 11
  ".S.BRRRRRRRRRRBB",  // row 12
  "..BBBRRRRRRRRRBB",  // row 13
  ".BBBRRRRRRR.....",  // row 14
  ".B..RRRR........",  // row 15
];

// Приседание — Марио сжимается (16×16 пикселей)
const SPRITE_CROUCH = [
  "................",  // row 0
  "................",  // row 1
  "................",  // row 2
  "................",  // row 3
  "................",  // row 4
  "....RRRRR.......",  // row 5
  "...RRRRRRR......",  // row 6
  "...BBBSSBS......",  // row 7
  "..BSBSSSBSSS....",  // row 8
  "..BSBBSSSBSS....",  // row 9
  "...BBSSSSBB.....",  // row 10
  "...RRRRRR.......",  // row 11
  "..RRRRRRRR......",  // row 12
  ".RRRRBBBBRR.....",  // row 13
  ".SSSBSBSBSS.....",  // row 14
  "...BBBBBBB......",  // row 15
];

const RUN_FRAMES = [SPRITE_RUN1, SPRITE_RUN2, SPRITE_RUN3];

// ============================================
// Функция отрисовки спрайта
// ============================================
function drawSprite(ctx: CanvasRenderingContext2D, sprite: string[]) {
  for (let row = 0; row < sprite.length; row++) {
    for (let col = 0; col < sprite[row].length; col++) {
      const char = sprite[row][col];
      if (char === "." || char === "b") continue; // прозрачный (b = мелкая опечатка, тоже пропускаем)
      const color = COLOR[char];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(col * PIXEL, row * PIXEL, PIXEL, PIXEL);
    }
  }
}

// ============================================
// Состояние Марио
// ============================================
export interface MarioState {
  position: Position;
  velocity: Velocity;
  direction: Direction;
  animation: MarioAnimationState;
  isGrounded: boolean;
  animationFrame: number;
}

export function createMario(): MarioState {
  return {
    position: { x: 2 * TILE, y: GROUND_Y - PLAYER_HEIGHT },
    velocity: { x: 0, y: 0 },
    direction: "right",
    animation: "idle",
    isGrounded: true,
    animationFrame: 0,
  };
}

// ============================================
// Получить текущую высоту хитбокса
// ============================================
function getHeight(mario: MarioState): number {
  return mario.animation === "crouching" ? CROUCH_HEIGHT : PLAYER_HEIGHT;
}

// ============================================
// UPDATE
// ============================================
export function updateMario(mario: MarioState, keys: Set<string>, blocks: Block[]) {
  // Движение
  // В воздухе: двигаться можно, но направление спрайта фиксируется.
  // Поворот только на земле — как в оригинале NES.
  if (keys.has("ArrowLeft")) {
    mario.velocity.x = -MOVE_SPEED;
    if (mario.isGrounded) mario.direction = "left";
  } else if (keys.has("ArrowRight")) {
    mario.velocity.x = MOVE_SPEED;
    if (mario.isGrounded) mario.direction = "right";
  } else {
    mario.velocity.x = 0;
  }

  // Прыжок
  if ((keys.has(" ") || keys.has("ArrowUp")) && mario.isGrounded) {
    mario.velocity.y = JUMP_FORCE;
    mario.isGrounded = false;
  }

  // Гравитация
  mario.velocity.y += GRAVITY;
  mario.position.x += mario.velocity.x;
  mario.position.y += mario.velocity.y;

  // Границы Canvas
  mario.position.x = Math.max(0, Math.min(CANVAS_WIDTH - PLAYER_WIDTH, mario.position.x));

  mario.isGrounded = false;

  // Коллизии — всегда используем полную высоту хитбокса.
  // Визуальное приседание реализовано через спрайт (пустые строки сверху).
  // Если уменьшить хитбокс при приседании, низ Марио "взлетает"
  // над землёй, isGrounded → false, и анимация ломается.
  const currentHeight = PLAYER_HEIGHT;

  for (const block of blocks) {
    const bx = block.position.x;
    const by = block.position.y;
    const bw = block.size.width;
    const bh = block.size.height;

    const playerRight = mario.position.x + PLAYER_WIDTH;
    const playerBottom = mario.position.y + currentHeight;
    const blockRight = bx + bw;
    const blockBottom = by + bh;

    const isColliding =
      mario.position.x < blockRight &&
      playerRight > bx &&
      mario.position.y < blockBottom &&
      playerBottom > by;

    if (!isColliding) continue;

    const overlapLeft = playerRight - bx;
    const overlapRight = blockRight - mario.position.x;
    const overlapTop = playerBottom - by;
    const overlapBottom = blockBottom - mario.position.y;
    const minOverlap = Math.min(overlapLeft, overlapRight, overlapTop, overlapBottom);

    if (minOverlap === overlapTop) {
      mario.position.y = by - currentHeight;
      mario.velocity.y = 0;
      mario.isGrounded = true;
    } else if (minOverlap === overlapBottom) {
      mario.position.y = blockBottom;
      mario.velocity.y = 0;
    } else if (minOverlap === overlapLeft) {
      mario.position.x = bx - PLAYER_WIDTH;
    } else if (minOverlap === overlapRight) {
      mario.position.x = blockRight;
    }
  }

  // Респавн
  if (mario.position.y > CANVAS_HEIGHT) {
    mario.position.x = 2 * TILE;
    mario.position.y = GROUND_Y - PLAYER_HEIGHT;
    mario.velocity.y = 0;
    mario.isGrounded = true;
  }

  // Определяем анимацию
  if (!mario.isGrounded) {
    mario.animation = "jumping";
  } else if (mario.velocity.x !== 0) {
    mario.animation = "running";
    mario.animationFrame++;
  } else {
    mario.animation = "idle";
    mario.animationFrame = 0;
  }
}

// ============================================
// RENDER
// ============================================
export function drawMario(ctx: CanvasRenderingContext2D, mario: MarioState) {
  const px = mario.position.x;
  const py = mario.position.y;
  const facingRight = mario.direction === "right";

  // Выбираем спрайт
  let sprite: string[];
  switch (mario.animation) {
    case "jumping":
      sprite = SPRITE_JUMP;
      break;
    case "crouching":
      sprite = SPRITE_CROUCH;
      break;
    case "running": {
      const frameIndex = Math.floor(mario.animationFrame / 6) % 3;
      sprite = RUN_FRAMES[frameIndex];
      break;
    }
    default:
      sprite = SPRITE_IDLE;
  }

  ctx.save();

  if (!facingRight) {
    ctx.translate(px + PLAYER_WIDTH, py);
    ctx.scale(-1, 1);
  } else {
    ctx.translate(px, py);
  }

  drawSprite(ctx, sprite);

  ctx.restore();
}

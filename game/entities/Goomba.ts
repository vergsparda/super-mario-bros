import type { Position, Velocity, Direction, Block } from "../types";
import { TILE, CANVAS_HEIGHT } from "../level";

// ============================================
// Константы
// ============================================
const GOOMBA_WIDTH = 32;     // 16 NES-пикселей × 2
const GOOMBA_HEIGHT = 32;
const GOOMBA_SPEED = 0.6;   // медленнее Марио
const GRAVITY = 0.15;
const PIXEL = 2;

// Время показа спрайта смерти (кадры, ~1 сек при 60fps)
const SQUISH_DURATION = 60;

// ============================================
// Палитра NES Goomba
// ============================================
const COLOR: Record<string, string> = {
  B: "#c84c0c",  // коричневый (голова)
  S: "#e8a060",  // кожа/лицо
  "0": "#000000", // чёрный (контур, глаза, ноги)
};

// ============================================
// Спрайты 16×16 — по референсу
// B = коричневый, S = кожа, 0 = чёрный, . = прозрачный
// ============================================

// Ходьба кадр 1 (ноги врозь)
const SPRITE_WALK1 = [
  "......BBBB......",  // 0  — макушка
  ".....BBBBBB.....",  // 1
  "....BBBBBBBB....",  // 2
  "...BBBBBBBBBB...",  // 3
  "..B00BBBBBB00B..",  // 4  — брови
  ".BBBS0BBBB0SBBB.",  // 5  — глаза
  ".BBBS000000SBBB.",  // 6
  "BBBBS0SBBS0SBBBB",  // 7  — лицо
  "BBBBSSSBBSSSBBBB",  // 8
  "BBBBBBBBBBBBBBBB",  // 9  — тело
  ".BBBBSSSSSSBBBB.",  // 10 — ноги начинаются
  "....SSSSSSSS....",  // 11
  "..00SSSSSSSS....",  // 12
  ".00000SSSSS00...",  // 13
  ".000000SSS000...",  // 14
  "..00000SS000....",  // 15
];

// Ходьба кадр 2 (ноги ближе)
const SPRITE_WALK2 = [
  "......BBBB......",  // 0  — макушка
  ".....BBBBBB.....",  // 1
  "....BBBBBBBB....",  // 2
  "...BBBBBBBBBB...",  // 3
  "..B00BBBBBB00B..",  // 4  — брови
  ".BBBS0BBBB0SBBB.",  // 5  — глаза
  ".BBBS000000SBBB.",  // 6
  "BBBBS0SBBS0SBBBB",  // 7  — лицо
  "BBBBSSSBBSSSBBBB",  // 8
  "BBBBBBBBBBBBBBBB",  // 9  — тело
  ".BBBBSSSSSSBBBB.",  // 10 — ноги начинаются
  "....SSSSSSSS....",  // 11
  "....SSSSSSSS00..",  // 12
  "...00SSSSS00000.",  // 13
  "...000SSS000000.",  // 14
  "....000SS00000..",  // 15
];

// Смерть (сплющенный) — плоский спрайт внизу тайла
const SPRITE_SQUISHED = [
  "................",  // 0
  "................",  // 1
  "................",  // 2
  "................",  // 3
  "................",  // 4
  "................",  // 5
  "................",  // 6
  "................",  // 7
  "......BBBB......",  // 8
  "...BBBBBBBBBB...",  // 9
  ".BB000BBBB000BB.",  // 10
  "BBSSSS0000SSSSBB",  // 11
  "BBBBBBBBBBBBBBBB",  // 12
  "...SSSSSSSSSSS..",  // 13
  "SSSSSSSSSSSSSSS.",  // 14
  ".00000....00000.",  // 15
];

const WALK_FRAMES = [SPRITE_WALK1, SPRITE_WALK2];

// ============================================
// Отрисовка спрайта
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
// Состояние Goomba
// ============================================
export interface GoombaState {
  position: Position;
  velocity: Velocity;
  direction: Direction;
  isAlive: boolean;
  // Когда Марио прыгает на Губму, она не исчезает сразу —
  // показываем сплющенный спрайт несколько кадров.
  squishTimer: number;      // 0 = живой, >0 = отсчёт до исчезновения
  respawnTimer: number;     // 0 = не нужен респавн, >0 = отсчёт до появления
  spawnCol: number;         // колонка спавна (для респавна)
  spawnRow: number;         // строка спавна
  animationFrame: number;
}

// 15 секунд × 60 fps = 900 кадров
const RESPAWN_DELAY = 900;

/** Создаёт Губму на указанной позиции (col, row — сетка тайлов) */
export function createGoomba(col: number, row: number): GoombaState {
  return {
    position: { x: col * TILE, y: row * TILE - GOOMBA_HEIGHT },
    velocity: { x: -GOOMBA_SPEED, y: 0 },  // идёт влево
    direction: "left",
    isAlive: true,
    squishTimer: 0,
    respawnTimer: 0,
    spawnCol: col,
    spawnRow: row,
    animationFrame: 0,
  };
}

// ============================================
// UPDATE — AI + физика
// ============================================
export function updateGoomba(goomba: GoombaState, blocks: Block[]) {
  // Сплющенный — отсчитываем таймер до исчезновения
  if (goomba.squishTimer > 0) {
    goomba.squishTimer--;
    if (goomba.squishTimer <= 0) {
      goomba.isAlive = false;
      goomba.respawnTimer = RESPAWN_DELAY; // запускаем отсчёт респавна
    }
    return; // сплющенный не двигается
  }

  // Мёртвый — отсчитываем респавн
  if (!goomba.isAlive) {
    if (goomba.respawnTimer > 0) {
      goomba.respawnTimer--;
      if (goomba.respawnTimer <= 0) {
        // Респавн на начальной позиции
        goomba.position.x = goomba.spawnCol * TILE;
        goomba.position.y = goomba.spawnRow * TILE - GOOMBA_HEIGHT;
        goomba.velocity = { x: -GOOMBA_SPEED, y: 0 };
        goomba.direction = "left";
        goomba.isAlive = true;
        goomba.animationFrame = 0;
      }
    }
    return;
  }

  // Гравитация
  goomba.velocity.y += GRAVITY;
  goomba.position.x += goomba.velocity.x;
  goomba.position.y += goomba.velocity.y;

  // Анимация
  goomba.animationFrame++;

  // Коллизии с блоками (AABB)
  for (const block of blocks) {
    const bx = block.position.x;
    const by = block.position.y;
    const bw = block.size.width;
    const bh = block.size.height;

    const gRight = goomba.position.x + GOOMBA_WIDTH;
    const gBottom = goomba.position.y + GOOMBA_HEIGHT;
    const blockRight = bx + bw;
    const blockBottom = by + bh;

    const isColliding =
      goomba.position.x < blockRight &&
      gRight > bx &&
      goomba.position.y < blockBottom &&
      gBottom > by;

    if (!isColliding) continue;

    const overlapLeft = gRight - bx;
    const overlapRight = blockRight - goomba.position.x;
    const overlapTop = gBottom - by;
    const overlapBottom = blockBottom - goomba.position.y;
    const minOverlap = Math.min(overlapLeft, overlapRight, overlapTop, overlapBottom);

    // Приоритет: если вертикальный overlap маленький (< 4px),
    // это точно "стоит на блоке", а не "врезался в стену".
    // Без этого Губма путает швы между блоками земли за стены,
    // потому что горизонтальный overlap (0.1px) < вертикальный (0.15px).
    const isLandingOnTop = overlapTop < 4 && overlapTop <= overlapBottom;

    if (isLandingOnTop || minOverlap === overlapTop) {
      // Стоит на блоке
      goomba.position.y = by - GOOMBA_HEIGHT;
      goomba.velocity.y = 0;
    } else if (minOverlap === overlapLeft) {
      // Упёрся в стену справа → влево
      goomba.position.x = bx - GOOMBA_WIDTH;
      goomba.velocity.x = -GOOMBA_SPEED;
      goomba.direction = "left";
    } else if (minOverlap === overlapRight) {
      // Упёрся в стену слева → вправо
      goomba.position.x = blockRight;
      goomba.velocity.x = GOOMBA_SPEED;
      goomba.direction = "right";
    }
  }

  // Обнаружение пропасти: есть ли земля впереди?
  // Проверяем точку под передним краем Губмы.
  const lookAheadX = goomba.direction === "left"
    ? goomba.position.x - 2
    : goomba.position.x + GOOMBA_WIDTH + 2;
  const belowY = goomba.position.y + GOOMBA_HEIGHT + 4;

  const hasGroundAhead = blocks.some((block) =>
    lookAheadX >= block.position.x &&
    lookAheadX < block.position.x + block.size.width &&
    belowY >= block.position.y &&
    belowY < block.position.y + block.size.height
  );

  if (!hasGroundAhead) {
    // Пропасть или край экрана → разворот
    if (goomba.direction === "left") {
      goomba.velocity.x = GOOMBA_SPEED;
      goomba.direction = "right";
    } else {
      goomba.velocity.x = -GOOMBA_SPEED;
      goomba.direction = "left";
    }
  }

  // Упал за экран
  if (goomba.position.y > CANVAS_HEIGHT) {
    goomba.isAlive = false;
  }
}

// ============================================
// RENDER
// ============================================
export function drawGoomba(ctx: CanvasRenderingContext2D, goomba: GoombaState) {
  // Полностью мёртвый — не рисуем
  if (!goomba.isAlive && goomba.squishTimer <= 0) return;

  const px = goomba.position.x;
  const py = goomba.position.y;

  let sprite: string[];

  if (goomba.squishTimer > 0) {
    // Сплющенный
    sprite = SPRITE_SQUISHED;
  } else {
    // Ходьба (переключение кадров каждые 12 тиков)
    const frameIndex = Math.floor(goomba.animationFrame / 18) % 2;
    sprite = WALK_FRAMES[frameIndex];
  }

  ctx.save();
  ctx.translate(px, py);
  drawSprite(ctx, sprite);
  ctx.restore();
}

// ============================================
// Столкновение Марио ↔ Goomba
// ============================================
export function checkMarioGoombaCollision(
  marioPos: Position,
  marioW: number,
  marioH: number,
  marioVelY: number,
  goomba: GoombaState,
): "stomp" | "hurt" | null {
  // Мёртвая или уже сплющенная — не проверяем
  if (!goomba.isAlive || goomba.squishTimer > 0) return null;

  const mx = marioPos.x;
  const my = marioPos.y;
  const kx = goomba.position.x;
  const ky = goomba.position.y;

  // AABB
  const isColliding =
    mx < kx + GOOMBA_WIDTH &&
    mx + marioW > kx &&
    my < ky + GOOMBA_HEIGHT &&
    my + marioH > ky;

  if (!isColliding) return null;

  // Марио падает сверху?
  const marioBottom = my + marioH;
  const goombaTopQuarter = ky + GOOMBA_HEIGHT * 0.25;

  if (marioVelY > 0 && marioBottom <= goombaTopQuarter + marioVelY) {
    return "stomp";
  }

  return "hurt";
}

/** Запускает анимацию сплющивания (вызывать при "stomp") */
export function squishGoomba(goomba: GoombaState) {
  goomba.squishTimer = SQUISH_DURATION;
  goomba.velocity.x = 0;
}

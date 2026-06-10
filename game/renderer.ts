import type { Block, Level } from "./types";

// ============================================
// Рендерер — отрисовка уровня на Canvas
// ============================================
// Каждый тип блока рисуется по-своему.
// Пока рисуем "пиксель-артом" из прямоугольников,
// позже можно заменить на спрайты (картинки).

/** Рисует один блок на Canvas в зависимости от типа */
function drawBlock(ctx: CanvasRenderingContext2D, block: Block) {
  const { x, y } = block.position;
  const { width, height } = block.size;

  switch (block.type) {
    case "ground":
      drawGround(ctx, x, y, width, height);
      break;
    case "brick":
      drawBrick(ctx, x, y, width, height);
      break;
    case "question":
      drawQuestion(ctx, x, y, width, height);
      break;
    case "pipe":
      drawPipe(ctx, x, y, width, height);
      break;
  }
}

// ============================================
// Отрисовка каждого типа блока
// ============================================

// Пиксельная карта блока земли 16×16 (NES running-bond кирпич)
// C = кирпич (#c84c0c), e = раствор (#e8a060), 0 = тень (#000)
const GROUND_TILE = [
  "Ceeeeeeee0CeeeeC", // 0  — верхний раствор
  "eCCCCCCCC0eCCCC0", // 1  — диагональный шаг раствора (широкий)
  "eCCCCCCCC0eCCCC0", // 2
  "eCCCCCCCC0eCCCC0", // 3  — раствор сужается
  "eCCCCCCCC0e0CCC0", // 4  — шаг раствора: col 8→тень, col 9→раствор
  "eCCCCCCCC0C00000C", // 5  — тень проступает справа
  "eCCCCCCCC0eeeee0", // 6
  "eCCCCCCCC0eCCCC0", // 7  — нижняя тень верхних кирпичей
  "eCCCCCCCC0eCCCC0", // 8  — верхний раствор нижних кирпичей
  "eCCCCCCCC0eCCCC0", // 9  — нижний ряд (со смещением)
  "00CCCCCC0eCCCCC0", // 10
  "ee00CCCC0eCCCCC0", // 11
  "eCee0000eCCCCCC0", // 12
  "eCCCeee0eCCCCCC0", // 13
  "eCCCCCC0eCCCCC00", // 14 — нижняя тень
  "C000000Ce000000C", // 15
];

const GROUND_COLORS: Record<string, string> = {
  C: "#c84c0c",
  e: "#e8a060",
  "0": "#000000",
};

function drawGround(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  const p = w / 16; // размер одного NES-пикселя на canvas
  for (let row = 0; row < 16; row++) {
    const line = GROUND_TILE[row];
    for (let col = 0; col < 16; col++) {
      const ch = line[col];
      ctx.fillStyle = GROUND_COLORS[ch] ?? "#000";
      ctx.fillRect(x + col * p, y + row * p, p, p);
    }
  }
}

// Пиксельная карта кирпичного блока 16×16 (NES running-bond)
// C = кирпич (#c84c0d), P = раствор (#fcbcb0), 0 = тень (#000)
const BRICK_TILE = [
  "PPPPPPPPPPPPPPPP", // 0  — раствор
  "CCCCCCC0CCCCCCC0", // 1  — ряд A
  "CCCCCCC0CCCCCCC0", // 2
  "0000000000000000", // 3  — тень
  "CCC0CCCCCCC0CCCC", // 4  — ряд B (смещённый)
  "CCC0CCCCCCC0CCCC",
  "CCC0CCCCCCC0CCCC", // 5
  "0000000000000000", // 9  — тень
  "CCCCCCC0CCCCCCC0",
  "CCCCCCC0CCCCCCC0", // 13 — ряд A
  "CCCCCCC0CCCCCCC0", // 14
  "0000000000000000",
  "CCC0CCCCCCC0CCCC",
  "CCC0CCCCCCC0CCCC", // 10 — ряд B
  "CCC0CCCCCCC0CCCC", // 11
  "0000000000000000", // 12 — тень // 15 — тень
];

const BRICK_COLORS: Record<string, string> = {
  C: "#c84c0d",
  P: "#fcbcb0",
  "0": "#000000",
};

function drawBrick(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  const p = w / 16;
  for (let row = 0; row < 16; row++) {
    const line = BRICK_TILE[row];
    for (let col = 0; col < 16; col++) {
      const ch = line[col];
      ctx.fillStyle = BRICK_COLORS[ch] ?? "#000";
      ctx.fillRect(x + col * p, y + row * p, p, p);
    }
  }
}

// Пиксельная карта блока с вопросом 16×16 (NES-стиль)
// B = коричневый (#c84c0c) — подсветка (лево/верх)
// Y = жёлтый (#fc9839) — заливка
// 0 = чёрный (#000) — тень (право/низ)
// . = прозрачный (фон просвечивает — скруглённые углы)
const QUESTION_TILE = [
  ".BBBBBBBBBBBBBB.", // 0  — верхняя рамка, углы прозрачные
  "BYYYYYYYYYYYYYY0", // 1
  "BY0YYYYYYYYYY0Y0", // 2  — декоративные точки
  "BYYYYBBBBBYYYYY0", // 3  — верх знака "?"
  "BYYYBB000BBYYYY0", // 4
  "BYYYBB0YYBB0YYY0", // 5
  "BYYYBB0YYBB0YYY0", // 6
  "BYYYY00YBBB0YYY0", // 7  — изгиб "?"
  "BYYYYYYBB000YYY0", // 8
  "BYYYYYYBB0YYYYY0", // 9
  "BYYYYYYY00YYYYY0", // 10
  "BYYYYYYBBYYYYYY0", // 11 — точка "?"
  "BYYYYYYBB0YYYYY0", // 12
  "BY0YYYYY00YYY0Y0", // 13 — декоративные точки
  "BYYYYYYYYYYYYYY0", // 14
  "0000000000000000", // 15 — нижняя тень
];

const QUESTION_COLORS: Record<string, string> = {
  B: "#c84c0c",
  Y: "#fc9839",
  "0": "#000000",
};

/**
 * NES-мерцание для жёлтых пикселей блока с вопросом.
 * Цикл 1.5 секунды, дискретные переключения (как steps(1) в CSS):
 *   0–1000ms   → обычный жёлтый
 *   1000–1150ms → тёмно-оранжевый
 *   1150–1350ms → чёрный
 *   1350–1500ms → тёмно-оранжевый
 *
 * Аналог CSS-анимации nes-shimmer из globals.css,
 * но для Canvas — CSS-анимации на canvas не работают.
 */
function getQuestionShimmerColor(time: number): string {
  const t = time % 1500;
  if (t < 1000) return "#fc9839"; // обычный жёлтый
  if (t < 1150) return "#a0340c"; // тёмно-оранжевый
  if (t < 1350) return "#000000"; // чёрный
  return "#a0340c";               // тёмно-оранжевый
}

function drawQuestion(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  const p = w / 16;
  const shimmerY = getQuestionShimmerColor(performance.now());

  for (let row = 0; row < 16; row++) {
    const line = QUESTION_TILE[row];
    for (let col = 0; col < 16; col++) {
      const ch = line[col];
      if (ch === ".") continue; // прозрачный — фон просвечивает
      // Y-пиксели мерцают, остальные — статичные
      ctx.fillStyle = ch === "Y" ? shimmerY : (QUESTION_COLORS[ch] ?? "#000");
      ctx.fillRect(x + col * p, y + row * p, p, p);
    }
  }
}

// ============================================
// Пиксельные карты трубы (4 тайла 16×16)
// L = светло-зелёный (блик), G = тёмно-зелёный, 0 = чёрный, . = прозрачный
// Раструб (cap) — полная ширина, с чёрной рамкой.
// Корпус (body) — уже на 2px с каждой стороны (. = небо).
// ============================================

const PIPE_CAP_LEFT = [
  "0000000000000000",  // 0  — верхняя рамка
  "0LLLLLLLLLLLLLLL",  // 1  — блик сверху
  "0GGGGGLLLLLLGGGG",  // 2
  "0LLLGGLLLLLLGLLG",  // 3
  "0LLLGGLLLLLLGLLG",  // 4
  "0LLLGGLLLLLLGLLG",  // 5
  "0LLLGGLLLLLLGLLG",  // 6
  "0LLLGGLLLLLLGLLG",  // 7
  "0LLLGGLLLLLLGLLG",  // 8
  "0LLLGGLLLLLLGLLG",  // 9
  "0LLLGGLLLLLLGLLG",  // 10
  "0LLLGGLLLLLLGLLG",  // 11
  "0LLLGGLLLLLLGLLG",  // 12
  "0LLLGGLLLLLLGLLG",  // 13
  "0000000000000000",  // 14 — блик снизу
  "..00000000000000",  // 15 — нижняя рамка
];

const PIPE_CAP_RIGHT = [
  "0000000000000000",  // 0
  "LLLLLLLLLLLLLLL0",  // 1
  "GGGGGGGGGGGGGGG0",  // 2  — шахматный паттерн → блик
  "GGGGGGGGGLGLGLL0",  // 3
  "GGGGGGGGGGLGLLL0",  // 4
  "GGGGGGGGGLGLGLL0",  // 5
  "GGGGGGGGGGLGLLL0",  // 6
  "GGGGGGGGGLGLGLL0",  // 7
  "GGGGGGGGGGLGLLL0",  // 8
  "GGGGGGGGGLGLGLL0",  // 9
  "GGGGGGGGGGLGLLL0",  // 10
  "GGGGGGGGGLGLGLL0",  // 11
  "GGGGGGGGGGLGLLL0",  // 12
  "GGGGGGGGGLGLGLL0",  // 13
  "0000000000000000",  // 14
  "00000000000000..",  // 15
];

const PIPE_BODY_LEFT = [
  "..0LLLGGLLLLLGLL",
  "..0LLLGGLLLLLGLL",
  "..0LLLGGLLLLLGLL",
  "..0LLLGGLLLLLGLL",
  "..0LLLGGLLLLLGLL",
  "..0LLLGGLLLLLGLL",
  "..0LLLGGLLLLLGLL",
  "..0LLLGGLLLLLGLL",
  "..0LLLGGLLLLLGLL",
  "..0LLLGGLLLLLGLL",
  "..0LLLGGLLLLLGLL",
  "..0LLLGGLLLLLGLL",
  "..0LLLGGLLLLLGLL",
  "..0LLLGGLLLLLGLL",
  "..0LLLGGLLLLLGLL",
  "..0LLLGGLLLLLGLL",
];

const PIPE_BODY_RIGHT = [
  "GGGGGGGGLGLLL0..",
  "GGGGGGGGGLGLL0..",
  "GGGGGGGGLGLLL0..",
  "GGGGGGGGGLGLL0..",
  "GGGGGGGGLGLLL0..",
  "GGGGGGGGGLGLL0..",
  "GGGGGGGGLGLLL0..",
  "GGGGGGGGGLGLL0..",
  "GGGGGGGGLGLLL0..",
  "GGGGGGGGGLGLL0..",
  "GGGGGGGGLGLLL0..",
  "GGGGGGGGGLGLL0..",
  "GGGGGGGGLGLLL0..",
  "GGGGGGGGGLGLL0..",
  "GGGGGGGGLGLLL0..",
  "GGGGGGGGGLGLL0..",
];

const PIPE_COLORS: Record<string, string> = {
  L: "#80d00d",  // светло-зелёный (блик)
  G: "#00a800",  // тёмно-зелёный (основной)
  "0": "#000000",
};

function drawPipeTile(
  ctx: CanvasRenderingContext2D,
  tile: string[],
  x: number,
  y: number,
  p: number,
) {
  for (let row = 0; row < 16; row++) {
    const line = tile[row];
    for (let col = 0; col < 16; col++) {
      const ch = line[col];
      if (ch === ".") continue;
      ctx.fillStyle = PIPE_COLORS[ch] ?? "#000";
      ctx.fillRect(x + col * p, y + row * p, p, p);
    }
  }
}

function drawPipe(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  const tileSize = w / 2; // ширина одного тайла (труба = 2 тайла шириной)
  const p = tileSize / 16; // размер одного NES-пикселя

  // Раструб (верхний ряд тайлов)
  drawPipeTile(ctx, PIPE_CAP_LEFT, x, y, p);
  drawPipeTile(ctx, PIPE_CAP_RIGHT, x + tileSize, y, p);

  // Корпус (повторяется вниз от раструба)
  for (let row = 1; row < h / tileSize; row++) {
    drawPipeTile(ctx, PIPE_BODY_LEFT, x, y + row * tileSize, p);
    drawPipeTile(ctx, PIPE_BODY_RIGHT, x + tileSize, y + row * tileSize, p);
  }
}

// ============================================
// Главная функция — рисует весь уровень
// ============================================

/** Рисует фон + все блоки уровня */
export function drawLevel(ctx: CanvasRenderingContext2D, level: Level, canvasWidth: number, canvasHeight: number) {
  // Фон (небо)
  ctx.fillStyle = level.backgroundColor;
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  // Все блоки
  for (const block of level.blocks) {
    drawBlock(ctx, block);
  }
}

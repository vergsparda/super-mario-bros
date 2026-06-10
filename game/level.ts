import type { Block, Level } from "./types";

// ============================================
// Размер одного блока (тайла) в пикселях
// В оригинальной Mario NES = 16x16, у нас масштаб x2 = 32x32
// ============================================
export const TILE = 32;
export const CANVAS_WIDTH = 512;
export const CANVAS_HEIGHT = 480;

// ============================================
// Хелпер-функции для создания блоков
// ============================================
// Вместо того чтобы вручную писать { position: { x: 128, y: 192 }, size: { width: 32, height: 32 }, type: "brick" }
// для каждого блока — делаем функции-хелперы.

/** Создаёт блок по координатам сетки (колонка, строка) */
function tile(col: number, row: number, type: Block["type"]): Block {
  // col и row — позиция на сетке (0, 1, 2, ...)
  // Умножаем на TILE чтобы получить пиксельные координаты
  return {
    position: { x: col * TILE, y: row * TILE },
    size: { width: TILE, height: TILE },
    type,
  };
}

/** Создаёт трубу (2 блока шириной, height блоков высотой) */
function pipe(col: number, bottomRow: number, height: number): Block {
  return {
    position: { x: col * TILE, y: (bottomRow - height + 1) * TILE },
    size: { width: TILE * 2, height: TILE * height },
    type: "pipe",
  };
}

/** Создаёт горизонтальный ряд блоков */
function row(startCol: number, endCol: number, rowIndex: number, type: Block["type"]): Block[] {
  const blocks: Block[] = [];
  for (let col = startCol; col <= endCol; col++) {
    blocks.push(tile(col, rowIndex, type));
  }
  return blocks;
}

export const LEVEL_1_1: Level = {
  backgroundColor: "#6b8cff",

  blocks: [
    // Земля — два ряда внизу (строки 6 и 7, на всю ширину)
    ...row(0, 15, 13, "ground"),
    ...row(0, 15, 14, "ground"),

    // Верхний ряд блоков (строка 3)
    tile(2, 9, "question"),   // вопросительный блок (монетка)
    tile(6, 9, "brick"),
    tile(7, 9, "question"),
    tile(8, 9, "brick"),
    tile(9, 9, "question"),
    tile(10, 9, "brick"),

    // Одиночный вопросительный блок ниже (строка 4)
    tile(7, 5, "question"),

    // Труба (колонки 13-14, высота 2 блока)
    pipe(13, 12, 2),
  ],
};

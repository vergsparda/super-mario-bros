// ============================================
// 📐 БАЗОВЫЕ ТИПЫ
// ============================================

/** Позиция объекта на Canvas (x, y координаты в пикселях) */
export interface Position {
  x: number;
  y: number;
}

/** Скорость объекта (пиксели за кадр) */
export interface Velocity {
  x: number;
  y: number;
}

/** Размеры объекта */
export interface Size {
  width: number;
  height: number;
}

/**
 * Хитбокс — прямоугольник для проверки столкновений (AABB).
 * Комбинация позиции + размеров.
 *
 * Используем type + & (intersection) вместо interface extends,
 * чтобы VS Code показывал все поля при наведении курсора.
 */
export type BoundingBox = Position & Size;
//                        ^^^^^^^^   ^^^^
//  Intersection type (&) — "склеивает" два типа в один.
//  Наведи курсор → увидишь: { x: number; y: number; width: number; height: number }

// ============================================
// 🎮 НАПРАВЛЕНИЯ И СОСТОЯНИЯ
// ============================================

/**
 * Type alias + Union type — переменная может быть ТОЛЬКО одним из этих значений.
 *
 * Сравнение с Vue 2:
 *   Vue: props: { direction: { type: String, validator: v => ['left','right'].includes(v) } }
 *   TS:  direction: Direction   — и всё, компилятор сам проверит!
 */
export type Direction = "left" | "right";

/** Статус игры */
export type GameStatus = "menu" | "playing" | "paused" | "gameover";

/** Состояние анимации Марио */
export type MarioAnimationState = "idle" | "running" | "jumping" | "crouching";

// ============================================
// 🍄 ИГРОВЫЕ СУЩНОСТИ
// ============================================

/** Марио — главный персонаж */
export interface Mario {
  position: Position;
  velocity: Velocity;
  size: Size;
  direction: Direction;
  animationState: MarioAnimationState;
  isGrounded: boolean;  // стоит на земле?
  isAlive: boolean;
}

/** Черепашка Koopa Troopa — враг */
export interface Koopa {
  position: Position;
  velocity: Velocity;
  size: Size;
  direction: Direction;
  isAlive: boolean;
}

// ============================================
// 🧱 УРОВЕНЬ
// ============================================

/** Тип блока на уровне */
export type BlockType = "ground" | "brick" | "question" | "pipe";

/** Один блок уровня */
export interface Block {
  position: Position;
  size: Size;
  type: BlockType;
}

/** Данные уровня — массив блоков */
export interface Level {
  blocks: Block[];
  backgroundColor: string;  // цвет неба
}

// ============================================
// 🎯 ОБЩЕЕ СОСТОЯНИЕ ИГРЫ
// ============================================

/** Всё состояние игры в одном месте */
export interface GameState {
  status: GameStatus;
  mario: Mario;
  enemies: Koopa[];     // массив врагов (пока один, но типизируем под расширение)
  level: Level;
  score: number;
  lives: number;
  time: number;         // оставшееся время (как в оригинале)
}

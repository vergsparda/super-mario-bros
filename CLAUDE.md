# Super Mario Bros — Next.js Learning Project

## Проект
- Путь: `/Users/vrgsprd/Projects/pet_projects/super-mario-bros`
- Фреймворк: Next.js 16 (App Router) + TypeScript + Tailwind CSS v4
- Пакетный менеджер: npm
- Цель: обучение Next.js через создание стартовой локации Super Mario Bros NES

## Ученик
- Бэкграунд: Vue 2, React Native (базовый React)
- TypeScript: базовый
- Важно давать сравнения с Vue 2 при объяснениях

## План обучения (12 шагов)
Полный план: см. `/Users/vrgsprd/.claude/plans/jazzy-yawning-feigenbaum.md`

## Текущий прогресс
- **Шаг 1 (Инициализация)** — ГОТОВ.
- **Шаг 2 (TypeScript)** — ГОТОВ.
- **Шаг 3 (React-хуки)** — ГОТОВ.
- **Шаг 4 (Client vs Server Components)** — ГОТОВ.
- **Шаг 5 (Tailwind CSS)** — ГОТОВ.
- **Шаг 6 (Роутинг)** — ГОТОВ.
- **Шаг 7 (Canvas + уровень)** — ГОТОВ. level.ts + renderer.ts + коллизии AABB.
- **Шаг 8 (Custom Hooks)** — ГОТОВ. useKeyboard + useGameLoop. Объяснено: custom hooks ≈ mixins в Vue 2, но без конфликтов имён.
- **Шаг 9 (Марио — физика, анимация)** — ГОТОВ. Спрайты, физика, коллизии, HUD, useReducer для HUD-стейта.
- **Шаг 10 (Враг — Goomba)** — ГОТОВ. Goomba.ts (AI, коллизии, squish, респавн 15с). Koopa.ts создан но отложен.
- **Шаг 11 (Next.js фичи)** — ГОТОВ. not-found.tsx, loading.tsx, error.tsx, Metadata API (OG, template).
- **Шаг 12 (Сборка и деплой)** — В ПРОЦЕССЕ.

## Что создано в проекте
- `app/layout.tsx` — Root Layout, шрифт Press Start 2P, metadata
- `app/page.tsx` — Title Screen с Link на /game
- `app/game/page.tsx` — Игровой экран, HUD как absolute-оверлей поверх Canvas (монетка SVG с мерцанием)
- `app/globals.css` — Tailwind + font-pixel + @keyframes nes-shimmer (fill-анимация)
- `game/state.ts` — gameReducer + GameHUDState + GameAction (useReducer для HUD)
- `components/GameCanvas.tsx` — Client Component, useKeyboard + useGameLoop + useReducer, HUD-оверлей внутри
- `hooks/useKeyboard.ts` — подписка на клавиатуру, возвращает Set зажатых клавиш
- `hooks/useGameLoop.ts` — requestAnimationFrame loop, принимает callback
- `game/types.ts` — типы игровых сущностей
- `game/level.ts` — данные уровня 1-1 (блоки, трубы). TILE=32, CANVAS 512×480.
- `game/renderer.ts` — отрисовка блоков по типу. Ground использует пиксельную карту 16×16 (GROUND_TILE).
- `game/entities/Mario.ts` — спрайты 16×16, физика, коллизии AABB, анимация (idle/run/jump). Приседание отключено.

## Что уже объяснено
- Всё из шагов 1-8
- Custom hooks: что возвращают и зачем, почему useGameLoop не сохраняется в переменную (ничего не возвращает)
- Имя переменной при вызове хука — любое, не обязано совпадать с именем внутри хука

## Заметки
- Пользователь экспериментирует с кодом: менял JUMP_FORCE (-6.3), GRAVITY (0.15), GROUND_Y (13*TILE), переставлял блоки в level.ts
- Пользователь сам перерисовывал спрайты Марио по референсу — AI-варианты не устроили
- Пользователь вручную доработал пиксельную карту GROUND_TILE под свой дизайн
- **Стейт-менеджер**: после основных шагов попробовать Zustand или Valtio. Пока только встроенные инструменты React.
- next/font генерирует уникальные имена шрифтов — нельзя использовать "Press Start 2P" напрямую в Canvas
- Для очистки кеша CSS: `rm -rf .next`

## Сессия 2026-02-24 — Что сделали

1. **Паддинг спрайтов до 16×16** — все спрайты Марио дополнены точками до 16×16. PLAYER_WIDTH → 32.
2. **Центрирование спрайтов** — спрайты отцентрированы (сдвиг +1 для 14px контента в 16px рамке). CROUCH — тот же сдвиг.
3. **Фикс бага приседания** — CROUCH_HEIGHT делал Марио "парящим" → isGrounded=false → спрайт прыжка. Фикс: PLAYER_HEIGHT для всех коллизий.
4. **Отключение приседания** — полностью удалена логика (isCrouching, обработка клавиши, анимация).
5. **HUD внутри Canvas** — HTML-оверлей `position: absolute` + `pointer-events-none` поверх GameCanvas.
6. **Пиксель-арт монетка** — инлайн SVG 5×7, три цвета (#fab800, #000, #a0340c).
7. **NES-мерцание монетки** — CSS @keyframes nes-shimmer с fill-анимацией. Оранжевые пиксели в `<g>` с анимацией, контур вне группы. steps(1) для дискретности.
8. **Редизайн блока земли** — drawGround() переписан на пиксельную карту 16×16 (GROUND_TILE). Пользователь вручную доработал карту.

### Известные проблемы:
- GROUND_TILE строка 5 содержит 17 символов вместо 16 (баг)
- `getHeight()` в Mario.ts не используется (ESLint)
- `h` параметр в drawGround() не используется (ESLint)
- Мерцание для блоков с вопросами — СДЕЛАНО (getQuestionShimmerColor, performance.now(), цикл 1.5с)

## Сессия 2026-03-19 — Что сделали

1. **Пиксельная карта блока с вопросом** — QUESTION_TILE 16×16, палитра B/Y/0, точка "." = прозрачный (скруглённые углы).
2. **NES-мерцание блока "?"** — getQuestionShimmerColor() через performance.now(). Цикл 1.5с. Только Y-пиксели мерцают, B и 0 — статичные.
3. **useReducer для HUD** — game/state.ts: GameHUDState, GameAction (Discriminated Union), gameReducer (чистая функция). Подключен в GameCanvas.tsx.
4. **HUD стал динамическим** — переехал из Server Component (page.tsx) в Client Component (GameCanvas.tsx). Таймер тикает через dispatch в game loop (каждые 24 кадра).
5. **Объяснено**: useReducer ≈ Vuex store.commit(), useRef vs useReducer (60fps physics vs редкие UI-обновления).

### Запланировано на будущее:
- Переменная высота прыжка (зажал = выше, отпустил раньше = ниже)
- Прощающие хитбоксы (coyote time, input buffer)

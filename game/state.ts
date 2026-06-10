// ============================================
// Reducer для игрового HUD (score, coins, lives, time)
// ============================================
//
// Чистая функция — никакого React, никаких хуков.
// Принимает текущий стейт + действие → возвращает НОВЫЙ стейт.
//
// Сравнение с Vue 2 / Vuex:
//   Vuex mutation:  (state, payload) => { state.score += payload }  ← мутирует!
//   React reducer:  (state, action) => ({ ...state, score: ... })   ← новый объект!
//
// Почему новый объект? React сравнивает стейт по ссылке (===).
// Если вернуть тот же объект — React решит "ничего не изменилось" и НЕ перерисует UI.

// ============================================
// Тип стейта
// ============================================
export interface GameHUDState {
  score: number;
  coins: number;
  lives: number;
  time: number;   // обратный отсчёт (от 400 до 0, как в оригинале)
  world: string;  // "1-1"
}

// ============================================
// Начальные значения
// ============================================
export const INITIAL_HUD_STATE: GameHUDState = {
  score: 0,
  coins: 0,
  lives: 3,
  time: 400,
  world: "1-1",
};

// ============================================
// Типы действий (actions)
// ============================================
// В Vuex:   store.commit('ADD_SCORE', 100)
// В React:  dispatch({ type: 'ADD_SCORE', points: 100 })
//
// Discriminated Union — TS точно знает какие поля у какого action.
// Попробуй dispatch({ type: 'ADD_SCORE' }) без points — будет ошибка!
export type GameAction =
  | { type: "ADD_SCORE"; points: number }
  | { type: "COLLECT_COIN" }
  | { type: "LOSE_LIFE" }
  | { type: "TICK_TIME" }
  | { type: "RESET" };

// ============================================
// Reducer — вся логика в одном месте
// ============================================
export function gameReducer(state: GameHUDState, action: GameAction): GameHUDState {
  switch (action.type) {
    case "ADD_SCORE":
      return { ...state, score: state.score + action.points };

    case "COLLECT_COIN":
      // Монетка = +1 к счётчику + 200 очков (как в оригинале)
      return {
        ...state,
        coins: state.coins + 1,
        score: state.score + 200,
      };

    case "LOSE_LIFE":
      return { ...state, lives: state.lives - 1 };

    case "TICK_TIME":
      return { ...state, time: Math.max(0, state.time - 1) };

    case "RESET":
      return INITIAL_HUD_STATE;

    default:
      return state;
  }
}

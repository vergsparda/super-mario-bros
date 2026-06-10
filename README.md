# 🍄 Super Mario Bros — Next.js Edition

A pixel-perfect recreation of the **Super Mario Bros (NES)** starting level, built from scratch on HTML Canvas.
This is a learning project for exploring **Next.js 16 (App Router)**, React hooks, and game-loop fundamentals.

<p align="center">
  <img alt="Next.js" src="https://img.shields.io/badge/Next.js-16-black?logo=next.js" />
  <img alt="React" src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white" />
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind_CSS-4-38BDF8?logo=tailwindcss&logoColor=white" />
</p>

---

## ✨ Features

- 🎮 **Custom game engine** on `<canvas>` — 60 FPS loop via `requestAnimationFrame`
- 🕹️ **Mario physics** — gravity, jumping, run/idle/jump animations, AABB collisions
- 👾 **Enemies** — Goomba AI with stomp (squish) mechanic and respawn
- 🧱 **Hand-drawn pixel art** — 16×16 tile maps for ground & `?` blocks with NES-style shimmer
- 📊 **Live HUD** — score, coins, timer (managed with `useReducer`)
- ⌨️ **Keyboard input** via a reusable custom hook

## 🎯 Controls

| Key | Action |
| --- | --- |
| `←` / `→` | Move |
| `↑` / `Space` | Jump |

## 🛠️ Tech Stack

- **Next.js 16** (App Router) + **React 19**
- **TypeScript**
- **Tailwind CSS v4**
- **HTML Canvas API** (rendering & game loop)

## 🚀 Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000), then press **Play** to enter the game at `/game`.

## 📁 Project Structure

```
app/            # App Router pages (title screen, /game, error & not-found)
components/     # GameCanvas — client component with the game loop
game/           # Engine: level data, renderer, entities (Mario, Goomba), state
hooks/          # useKeyboard, useGameLoop
```

---

> Built as a hands-on way to learn Next.js — coming from a Vue 2 / React Native background.

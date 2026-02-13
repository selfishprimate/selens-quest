# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Selen's Quest is a 16-bit retro side-scrolling platformer built as a Valentine's Day gift. The player helps Selen rescue 3 cats and find her boyfriend across 4 levels.

## Commands

```bash
npm install          # Install dependencies
npm run dev          # Start dev server at http://localhost:3000
npm run build        # Build static export to out/ directory
npm start            # Start production server
```

## Architecture

**Tech Stack:** Next.js 15 + React 19 + TypeScript, with vanilla JavaScript game engine using HTML5 Canvas API.

**Key Files:**
- `public/game.js` - Core game engine (~1400 lines): physics, rendering, state management, all game logic
- `app/page.tsx` - React wrapper that loads the game canvas and mobile controls
- `app/globals.css` - Retro styling with "Press Start 2P" font and neon pink theme
- `app/layout.tsx` - SEO metadata and font loading

**Game State Machine:**
`title` → `story` → `playing` → `levelComplete` → (repeat for 4 levels) → `ending`

Also handles `gameOver` state.

**Game Loop Pattern:**
1. Update physics (gravity, velocity, collision)
2. Process input (keyboard/touch)
3. Update game objects (player, enemies, collectibles)
4. Render (background → platforms → objects → HUD → effects)

**Physics Constants (carefully balanced for game feel):**
- `GRAVITY = 0.35`
- `JUMP_FORCE = -6.5`
- `MOVE_SPEED = 1.8`
- `FRICTION = 0.82`

## Rendering

All pixel art is procedurally drawn using Canvas `fillRect` operations - no external sprite sheets. Each level has its own color palette. Internal resolution is 400x250, scaled 2x to 800x500.

## Deployment

Configured for static export (`output: 'export'`). Build outputs to `out/` directory for deployment to Vercel, Netlify, GitHub Pages, etc.

## Important Considerations

- Physics changes affect game feel - test after modifications
- Mobile touch controls are critical - always verify on mobile layout
- Level data is coupled to rendering logic in game.js
- Pixel art changes need visual verification

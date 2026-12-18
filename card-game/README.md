# Steam & Skewers 🍢🍜 — Night Market Card Duel

A tiny, original, fully offline card battler in a single HTML file.
You run a night-market food stall 🐼; across the lane, Auntie Raccoon 🦝
runs hers. Serve recipe cards, chain flavors, and steal the crowd —
first stall reduced to 0 ❤️ reputation loses the night.

**Play it:** open `game/index.html` in any browser. No build step, no
network, no external assets — all CSS and JavaScript are inline.
`main.ts` documents the same rules in typed TypeScript for reviewers.

> v2 note: this game was re-themed from a dark-fantasy "ember/lantern"
> duel after scouting showed that name and mood were heavily saturated.
> Same core mechanic, completely different stall: bright night-market
> colors, striped awnings, string lights, and food everywhere.

## Rules (also shown on the first screen, above the hand)

- Both stalls start at **24 ❤️ reputation** with a shuffled 32-card
  recipe deck (16 unique cards × 2 copies, across four flavors:
  🌶️ Spicy, 🍯 Sweet, 🍋 Sour, 🍢 Smoky).
- Each turn you gain **3 ⚡ stove heat**; unspent heat cools off.
  Cards cost 1–3 heat. Click a card in your hand to serve it.
- **Flavor chain (the signature mechanic):** serve two cards of the
  same flavor in one turn and the second is **+2 stronger** (more
  damage, guard, healing, or spice); a third is **+4**. Chainable
  cards glow gold and display their bonus right on the card, so the
  best next move is readable at a glance. Sequencing your hand
  matters as much as the cards themselves.
- **🧤 Apron guard** absorbs hits before reputation and persists
  between turns.
- **🌶️ Too-spicy** stings at the start of the victim's turn, then
  fades by 1 — a slow clock that punishes turtling.
- At end of turn you draw back up to a **hand of 5**. When a deck runs
  out, the discard pile is reshuffled into it.
- Auntie Raccoon plays by a readable heuristic: she takes lethal
  damage when she can, heals when hurt, keeps her apron guard up, and
  gets a scoring bonus for continuing her own flavor chain — so she
  visibly chases combos like a rival, not a dice roll.

## Presentation / juice

- First screen is screenshot-ready: title, string lights, a
  dashed-ticket banner spelling out the signature rule
  ("Chain the SAME flavor → 2nd card +2, 3rd card +4"), both stalls
  with striped awnings, reputation bars, and a turn badge.
- Cards deal in with a staggered fan (rotation + lift per position),
  lift and scale on hover, and chainable cards pulse gold.
- Hits shake the stall and float a `-N ❤️ / 🔗+bonus` number;
  reputation bars animate with a springy easing; winning fires a
  hand-written canvas confetti burst.

## Inspiration & credits (ideas only — no code or assets copied)

Researched on GitHub before this pass; everything shipped here is
hand-written for this game, with no dependencies:

- [deck-of-cards/deck-of-cards](https://github.com/deck-of-cards/deck-of-cards)
  (~3.1k stars) — card fan/deal transform feel. Its bundled vector
  card art has separate terms, so no artwork was used.
- [catdad/canvas-confetti](https://github.com/catdad/canvas-confetti)
  (~12.9k stars, ISC) — the idea of a lightweight canvas confetti
  burst on victory; ours is a small original particle loop.
- [kaplayjs/kaplay](https://github.com/kaplayjs/kaplay)
  (~1.9k stars, MIT) — "juice" vocabulary: shake, pop, springy motion.
  Not adopted as a dependency (single-file/offline constraint).
- [boardgameio/boardgame.io](https://github.com/boardgameio/boardgame.io)
  (~12.5k stars, MIT) — turn-based state-machine design; our game
  state is pure data and `render()` only paints it.
- [animate-css/animate.css](https://github.com/animate-css/animate.css)
  (~83k stars, Hippocratic License) — reviewed but **not** copied,
  due to its non-permissive license; all keyframes here are original.

## Why it's fun

Every turn is a small menu-planning puzzle: serve the cheap spicy
skewer now, or hold the pair for a +2 chain? Ghost-pepper Auntie and
hide behind Sugar Glass Armor, or race her down with Dragon Breath
Noodles? Games last about 3–6 minutes and usually end close, because
healing, apron guard, and too-spicy keep both reputation bars moving
in both directions.

## Files

- `game/index.html` — the complete game (markup, styles, logic).
- `main.ts` — typed mirror of the core rules and card pool.
- `LICENSE` — MIT.

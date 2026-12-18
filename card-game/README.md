# Emberfall Duels 🔥🌊

A tiny, original, fully offline card battler in a single HTML file.
You are the Ember Fox 🦊; your rival is the Sage Owl 🦉. First duelist
reduced to 0 HP loses.

**Play it:** open `game/index.html` in any browser. No build step, no
network, no external assets — all CSS and JavaScript are inline.
`main.ts` documents the same rules in typed TypeScript for reviewers.

## Rules

- Both duelists start at **24 HP** with a shuffled 32-card deck
  (16 unique cards × 2 copies, across four elements: 🔥 Fire, 🌊 Tide,
  🌿 Thorn, ⭐ Star).
- Each turn you gain **3 energy**; unspent energy is lost. Cards cost
  1–3 energy. Click a card in your hand to play it.
- **Combo sparks (the signature mechanic):** playing two cards of the
  same element in one turn makes the second card **+2 stronger**
  (more damage, shield, healing, or burn); a third in a row makes it
  **+4**. Sequencing your hand matters as much as the cards themselves.
- **Shield** absorbs damage before HP and persists between turns.
- **Burn** deals its damage at the start of the victim's turn, then
  fades by 1 — a slow clock that punishes turtling.
- At end of turn you draw back up to a **hand of 5**. When a deck runs
  out, the discard pile is reshuffled into it.
- The Sage Owl plays by a readable heuristic: it takes lethal damage
  when it can, heals when hurt, keeps a shield up, and chains elements
  for combo bonuses — so it feels like a duelist, not a dice roll.

## Why it's fun

Every turn is a small puzzle: spend energy now or save the pair for a
combo? Burn the Owl and stall behind Bark Armor, or race it down with
Inferno Sigil? Games last about 3–6 minutes and almost always end in a
close finish, because healing, shields, and burn keep both HP bars
moving in both directions.

## Files

- `game/index.html` — the complete game (markup, styles, logic).
- `main.ts` — typed mirror of the core rules and card pool.
- `LICENSE` — MIT.

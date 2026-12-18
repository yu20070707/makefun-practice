// Steam & Skewers — Night Market Card Duel
// Core logic (TypeScript mirror of game/index.html).
// The shipped game is a single self-contained HTML file, fully offline,
// no external assets; this file documents the same rules in typed form
// for reviewers and future ports. State is pure data, rendering is separate
// (turn-based state-machine style, cf. boardgame.io's design philosophy).

export type Flavor = "spicy" | "sweet" | "sour" | "smoky";
export type CardKind = "damage" | "shield" | "heal" | "burn" | "draw";
export type Rider = "draw1" | "guard3" | "guard4" | null;

export interface Card {
  name: string;
  elem: Flavor; // flavor family; chaining the same flavor is the core move
  cost: number; // stove heat, 1..3
  icon: string;
  kind: CardKind;
  amount: number;
  text: string;
  rider: Rider; // small secondary effect, if any
}

export interface Fighter {
  hp: number; // reputation, starts at MAX_HP
  shield: number; // apron guard: absorbs hits before reputation
  burn: number; // "too-spicy": stings at start of owner's turn, then -1
  deck: Card[];
  hand: Card[];
  discard: Card[];
}

export const MAX_HP = 24;
export const HAND_SIZE = 5;
export const ENERGY_PER_TURN = 3;

export const POOL: Card[] = [
  { name: "Chili Skewer",        elem: "spicy", cost: 1, icon: "🍢", kind: "damage", amount: 4,  text: "Steal 4 ❤️ of crowd buzz.",        rider: null },
  { name: "Volcano Hotpot",      elem: "spicy", cost: 2, icon: "🍲", kind: "damage", amount: 7,  text: "Steal 7 ❤️ of crowd buzz.",        rider: null },
  { name: "Ghost Pepper Dare",   elem: "spicy", cost: 1, icon: "🌶️", kind: "burn",   amount: 2,  text: "Apply 2 Too-spicy.",               rider: null },
  { name: "Dragon Breath Noodles",elem:"spicy", cost: 3, icon: "🍜", kind: "damage", amount: 11, text: "Steal 11 ❤️. The crowd gasps.",    rider: null },
  { name: "Sour Plum Fizz",      elem: "sour",  cost: 1, icon: "🥤", kind: "damage", amount: 3,  text: "Steal 3 ❤️. Draw a card.",         rider: "draw1" },
  { name: "Pickle Shield Platter",elem:"sour",  cost: 1, icon: "🥒", kind: "shield", amount: 6,  text: "Gain 6 🧤 Apron guard.",           rider: null },
  { name: "Yuzu Shaved Ice",     elem: "sour",  cost: 2, icon: "🍧", kind: "heal",   amount: 7,  text: "Restore 7 ❤️ reputation.",         rider: null },
  { name: "Tamarind Splash",     elem: "sour",  cost: 2, icon: "🍋", kind: "damage", amount: 6,  text: "Steal 6 ❤️. Gain 3 🧤.",           rider: "guard3" },
  { name: "Honey Glaze Wings",   elem: "sweet", cost: 1, icon: "🍗", kind: "damage", amount: 4,  text: "Steal 4 ❤️ of crowd buzz.",        rider: null },
  { name: "Sugar Glass Armor",   elem: "sweet", cost: 2, icon: "🍭", kind: "shield", amount: 10, text: "Gain 10 🧤 Apron guard.",          rider: null },
  { name: "Mango Sticky Rice",   elem: "sweet", cost: 2, icon: "🥭", kind: "heal",   amount: 6,  text: "Restore 6 ❤️. Draw a card.",       rider: "draw1" },
  { name: "Caramel Trap",        elem: "sweet", cost: 1, icon: "🍮", kind: "burn",   amount: 1,  text: "Apply 1 Too-spicy. Gain 4 🧤.",    rider: "guard4" },
  { name: "Charcoal Star Grill", elem: "smoky", cost: 2, icon: "⭐", kind: "damage", amount: 8,  text: "Steal 8 ❤️ of crowd buzz.",        rider: null },
  { name: "Secret Sauce Swap",   elem: "smoky", cost: 1, icon: "🎲", kind: "draw",   amount: 2,  text: "Draw 2 recipe cards.",             rider: null },
  { name: "Midnight Banquet",    elem: "smoky", cost: 3, icon: "🌙", kind: "heal",   amount: 10, text: "Restore 10 ❤️ reputation.",        rider: null },
  { name: "Smoke Signal Sausage",elem: "smoky", cost: 1, icon: "🌭", kind: "damage", amount: 5,  text: "Steal 5 ❤️ of crowd buzz.",        rider: null },
];

/** Flavor chain: 2nd same-flavor card in a turn is +2, 3rd+ is +4. */
export function comboBonus(chainCount: number): number {
  return chainCount >= 3 ? 4 : chainCount === 2 ? 2 : 0;
}

/** Hits land on apron guard first; returns reputation actually lost. */
export function dealDamage(target: Fighter, amount: number): number {
  const absorbed = Math.min(target.shield, amount);
  target.shield -= absorbed;
  target.hp -= amount - absorbed;
  return amount - absorbed;
}

/** Too-spicy stings at the start of the victim's turn, then fades by 1. */
export function applyBurn(f: Fighter): number {
  if (f.burn <= 0) return 0;
  const dealt = dealDamage(f, f.burn);
  f.burn = Math.max(0, f.burn - 1);
  return dealt;
}

/**
 * Turn structure (both stalls):
 *  1. Too-spicy stings.  2. Gain 3 stove heat (unspent heat cools off).
 *  3. Serve any affordable cards; same-flavor chains earn +2/+4 bonuses,
 *     and chainable cards glow gold in the UI showing their bonus.
 *  4. Draw back up to 5 cards. Empty deck reshuffles the discard pile.
 * First stall reduced to 0 reputation loses the crowd.
 *
 * Auntie Raccoon AI heuristic: take lethal damage when available, heal
 * when at <=12 HP, keep a small apron guard up, otherwise serve the
 * highest-value affordable card — with a small score bonus for
 * continuing her own flavor chain, so she visibly chases combos too.
 */

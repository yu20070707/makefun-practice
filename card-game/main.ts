// Emberfall Duels — core logic (TypeScript mirror of game/index.html)
// The shipped game is a single self-contained HTML file; this file documents
// the same rules in typed form for reviewers and future ports.

export type Element = "fire" | "tide" | "thorn" | "star";
export type CardKind = "damage" | "shield" | "heal" | "burn" | "draw";

export interface Card {
  name: string;
  elem: Element;
  cost: number; // energy, 1..3
  icon: string;
  kind: CardKind;
  amount: number;
  text: string;
}

export interface Fighter {
  hp: number; // starts at MAX_HP
  shield: number; // absorbs damage before HP
  burn: number; // damage at start of owner's turn, then -1
  deck: Card[];
  hand: Card[];
  discard: Card[];
}

export const MAX_HP = 24;
export const HAND_SIZE = 5;
export const ENERGY_PER_TURN = 3;

export const POOL: Card[] = [
  { name: "Ember Jab",    elem: "fire",  cost: 1, icon: "🔥", kind: "damage", amount: 4,  text: "Deal 4 damage." },
  { name: "Cinder Wave",  elem: "fire",  cost: 2, icon: "🌋", kind: "damage", amount: 7,  text: "Deal 7 damage." },
  { name: "Kindle",       elem: "fire",  cost: 1, icon: "🕯️", kind: "burn",   amount: 2,  text: "Apply 2 Burn." },
  { name: "Inferno Sigil",elem: "fire",  cost: 3, icon: "☄️", kind: "damage", amount: 11, text: "Deal 11 damage." },
  { name: "Tide Slap",    elem: "tide",  cost: 1, icon: "🌊", kind: "damage", amount: 3,  text: "Deal 3 damage. Draw a card." },
  { name: "Mist Veil",    elem: "tide",  cost: 1, icon: "🌫️", kind: "shield", amount: 6,  text: "Gain 6 Shield." },
  { name: "Healing Rain", elem: "tide",  cost: 2, icon: "🌧️", kind: "heal",   amount: 7,  text: "Restore 7 HP." },
  { name: "Riptide",      elem: "tide",  cost: 2, icon: "🌀", kind: "damage", amount: 6,  text: "Deal 6 damage. Gain 3 Shield." },
  { name: "Thorn Lash",   elem: "thorn", cost: 1, icon: "🌿", kind: "damage", amount: 4,  text: "Deal 4 damage." },
  { name: "Bark Armor",   elem: "thorn", cost: 2, icon: "🌳", kind: "shield", amount: 10, text: "Gain 10 Shield." },
  { name: "Sap Feast",    elem: "thorn", cost: 2, icon: "🍯", kind: "heal",   amount: 6,  text: "Restore 6 HP. Draw a card." },
  { name: "Bramble Trap", elem: "thorn", cost: 1, icon: "🪤", kind: "burn",   amount: 1,  text: "Apply 1 Burn. Gain 4 Shield." },
  { name: "Star Bolt",    elem: "star",  cost: 2, icon: "⭐", kind: "damage", amount: 8,  text: "Deal 8 damage." },
  { name: "Fate Twist",   elem: "star",  cost: 1, icon: "🎲", kind: "draw",   amount: 2,  text: "Draw 2 cards." },
  { name: "Nova Heart",   elem: "star",  cost: 3, icon: "💜", kind: "heal",   amount: 10, text: "Restore 10 HP." },
  { name: "Meteor Wink",  elem: "star",  cost: 1, icon: "🌠", kind: "damage", amount: 5,  text: "Deal 5 damage." },
];

/** Combo sparks: 2nd same-element card in a turn is +2, 3rd+ is +4. */
export function comboBonus(chainCount: number): number {
  return chainCount >= 3 ? 4 : chainCount === 2 ? 2 : 0;
}

/** Damage hits Shield first; returns HP actually lost. */
export function dealDamage(target: Fighter, amount: number): number {
  const absorbed = Math.min(target.shield, amount);
  target.shield -= absorbed;
  target.hp -= amount - absorbed;
  return amount - absorbed;
}

/** Burn ticks at the start of the victim's turn, then fades by 1. */
export function applyBurn(f: Fighter): number {
  if (f.burn <= 0) return 0;
  const dealt = dealDamage(f, f.burn);
  f.burn = Math.max(0, f.burn - 1);
  return dealt;
}

/**
 * Turn structure (both duelists):
 *  1. Burn ticks.  2. Gain 3 energy (unspent energy is lost).
 *  3. Play any affordable cards; same-element chains earn combo bonuses.
 *  4. Draw back up to 5 cards. Empty deck reshuffles the discard pile.
 * First duelist reduced to 0 HP loses.
 *
 * Rival AI heuristic: take lethal damage when available, heal when at
 * <=12 HP, keep a small shield up, otherwise play the highest-value
 * affordable card; it also benefits from combo chains.
 */

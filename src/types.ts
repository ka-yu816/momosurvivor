/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum GameState {
  START = "START",
  PLAYING = "PLAYING",
  UPGRADE = "UPGRADE",
  CHEST = "CHEST",
  BONUS = "BONUS",
  GAME_OVER = "GAME_OVER",
  VICTORY = "VICTORY"
}

export interface PlayerStats {
  hp: number;
  maxHp: number;
  level: number;
  xp: number;
  xpToNextLevel: number;
  speed: number;
  damageMultiplier: number;
  pickupRange: number;
  coins: number;
  kills: number;
}

export enum WeaponId {
  KATANA = "katana",
  SHIBA_INU = "shiba_inu",
  MONKEY = "monkey",
  PHEASANT = "pheasant",
  PEACH_SHIELD = "peach_shield",
  DANGO_BAG = "dango_bag",
  TABI = "tabi",
  UCHIDE_MALLET = "uchide_mallet"
}

export interface WeaponState {
  id: WeaponId;
  level: number;
  name: string;
  jpName: string;
  description: string;
  lastFired: number;
  cooldown: number; // in milliseconds
  damage: number;
  isRare?: boolean;
}

export interface UpgradeOption {
  id: WeaponId;
  name: string;
  jpName: string;
  description: string;
  level: number;
  isNew: boolean;
  iconType: "katana" | "dog" | "monkey" | "bird" | "shield" | "dango" | "shoe" | "mallet";
  isRare?: boolean;
}

export interface Position {
  x: number;
  y: number;
}

export interface Velocity {
  x: number;
  y: number;
}

export enum EnemyType {
  RED_ONI = "RED_ONI",     // Balanced
  BLUE_ONI = "BLUE_ONI",   // Fast, low HP
  BLACK_ONI = "BLACK_ONI", // Slow, tanky
  TENGU = "TENGU",         // Strategic distance, dashes in
  BOSS_URA = "BOSS_URA",   // Huge boss
  GOLD_ONI = "GOLD_ONI",
  GOLD_ONI_LARGE = "GOLD_ONI_LARGE"
}

export interface Enemy {
  id: string;
  type: EnemyType;
  x: number;
  y: number;
  vx: number;
  vy: number;
  hp: number;
  maxHp: number;
  speed: number;
  damage: number;
  radius: number;
  color: string;
  hornCount: number;
  scoreValue: number;
  xpValue: number;
  isBoss: boolean;
  flashUntil: number; // game time in ms to flash red when damaged
  killedByDog?: boolean; // track if hit or targeted by dog for auto-collect loot
  isGlowing?: boolean; // track if enemy is a glowing enemy that drops chest
}

export interface Projectile {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  damage: number;
  penetration: number; // number of enemies it can pierce
  piercedOniIds: string[]; // prevent multi-hits in the same tick
  lifetime: number;
  maxLifetime: number;
  color: string;
  type: "peach_pit" | "wind_gust" | "bite" | "katana_slash" | "shield_peach";
  angle?: number; // for visual rotation or sword arcs
}

export interface Companion {
  type: "dog" | "monkey" | "pheasant";
  x: number; // current absolute position
  y: number;
  angle: number; // for orbital motion or heading
  state: string; // "idle", "attacking", "cooldown"
  actionTimer: number;
}

export interface Gem {
  id: string;
  x: number;
  y: number;
  value: number; // XP amount
  color: string;
  type: "xp" | "coin" | "peach"; // XP, wealth, or health restoration
  magnetized: boolean;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  alpha: number;
  radius: number;
  lifetime: number;
  maxLifetime: number;
  text?: string; // Floating text (e.g. damage counters)
  fontSize?: number;
}

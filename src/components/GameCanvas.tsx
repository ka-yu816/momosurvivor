/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState, useImperativeHandle, forwardRef } from "react";
import { GameState, PlayerStats, WeaponState, WeaponId, Enemy, EnemyType, Projectile, Companion, Gem, Particle, Position } from "../types";
import { audio } from "../utils/audio";
import { WEAPON_METADATA_MAP, getUpgradeOptions } from "../utils/gameData";

// --- Retro 2D Pixel-Art Palettes ---
const PALETTE_MOMOTARO = {
  "d": "#1e293b", // Jet-black hair
  "s": "#fed7aa", // Peach skin apricot tone
  "h": "#ffffff", // Crisp white headband
  "p": "#ec4899", // Vivid pink brand stamping
  "b": "#2563eb", // Intense samurai royal blue
  "w": "#f8fafc", // White cross sashes
  "g": "#fbbf24", // Glimmering gold obi sashes
};

const PALETTE_MOMOTARO_AWAKEN = {
  "d": "#b45309", // 明るい茶髪・黄金に馴染む髪
  "s": "#ffedd5", // 美しい肌
  "h": "#fef08a", // 黄金のハチマキ
  "p": "#ef4444", // 鮮烈な赤のマーク
  "b": "#fbbf24", // 燦然と輝く黄金の羽織
  "w": "#fef08a", // 黄金のタスキ
  "g": "#d97706", // 黄金の帯
};

const PALETTE_SHIBA = {
  "o": "#d97706", // Shiba Orange-gold
  "w": "#ffffff", // White fur
  "b": "#111115", // Eye/nose
  "p": "#fda4af", // Ear pink
  "g": "#10b981", // Bandana
};

const PALETTE_MONKEY = {
  "m": "#854d0e", // Rich deep macaque fur brown
  "f": "#fca5a5", // Peach-blossom pink face
  "b": "#0f172a", // Dark navy sparkling eyes
  "w": "#ffffff", // White headband / accessories
  "p": "#f43f5e", // Crimson red headband peach/crest stamp
  "y": "#fbbf24", // Golden medallion/accents
  "d": "#1e293b", // Samurai tabi boots
};

const PALETTE_PHEASANT = {
  "t": "#0f766e", // Forest Teal
  "r": "#ef4444", // Cheek scarlet
  "y": "#fbbf24", // Golden beak
  "w": "#3b82f6", // Wing trim blue
  "b": "#111115", // Eye
  "s": "#a78bfa", // Tail feathers purple
};

const PALETTE_RED_ONI = {
  "r": "#dc2626", // Red body
  "y": "#fbbf24", // Horns / eyes
  "b": "#0f172a", // Indigo hair/pants
  "w": "#ffffff", // White fangs
};

const PALETTE_BLUE_ONI = {
  "c": "#2563eb", // Blue body
  "y": "#fbbf24", // Yellow horns
  "b": "#0f172a", // Hair/pants
  "w": "#ffffff", // Fangs
};

const PALETTE_BLACK_ONI = {
  "k": "#374151", // Charcoal shell
  "y": "#fbbf24", // Bright gold horns
  "b": "#7c3aed", // Pants/hair violet
  "w": "#ffffff", // Fangs
};

const PALETTE_TENGU = {
  "r": "#b91c1c", // Ruby mask
  "k": "#0f172a", // Hood/cap
  "w": "#ffffff", // Feather highlights
  "y": "#fbbf24", // Bright eyes
};

const PALETTE_BOSS_URA = {
  "d": "#7f1d1d", // Mahogany demon skin
  "y": "#fbbf24", // Glowing three horns
  "k": "#0c0c0e", // Beard / void shadow
  "g": "#ea580c", // Volcano shoulder pads
  "p": "#a78bfa", // Purple demonic aura lines
  "w": "#ffffff", // Fangs
};

const PALETTE_GOLD_ONI = {
  "r": "#fbbf24", // Golden body skin
  "y": "#fef08a", // Bright yellow horns / eyes
  "b": "#d97706", // Solid amber hair / waist-cloth
  "w": "#ffffff", // White fangs
};

const PALETTE_XP_DANGO = {
  "p": "#f472b6", // Strawberry pink dango
  "w": "#ffffff", // Classic white dango
  "g": "#10b981", // Yomogi green dango
  "s": "#d97706", // Bamboo stick
};

const PALETTE_KOBAN = {
  "o": "#b45309", // Outline copper
  "y": "#fbbf24", // Glowing gold Koban
  "b": "#d97706", // Stamp details
};

const PALETTE_PEACH = {
  "p": "#ec4899", // Sacred pink peach
  "w": "#fbcfe8", // Sheen highlight
  "o": "#ea580c", // Dusk shadow
  "g": "#10b981", // Leaf crown
};

// --- Retro 2D Pixel-Art Sprite Matrices (16x16 Grid) ---
const SPRITE_MOMOTARO = [
  "     dddddd     ", // Hair
  "    dddddddd    ",
  "   ddhhhhhhdd   ", // Headband
  "  dhhhppphhhd   ", // Headband with peach insignia
  "  dhhppppphhd   ",
  "  dsssdssdsssd  ", // Face with eyes (d)
  "  dssssssssssd  ",
  "   dssssssssd   ",
  "     ssssss     ", // Neck
  "   bbbbbbbbbb   ", // Blue Kimono torso starts
  "  bbwwbbbbwwbb  ", // Crossed white tasuki sash
  "  bbbwwbbwwbbb  ",
  "  bbbbggggbbbb  ", // Golden belt
  "   bbbb  bbbb   ", // Pants / socks
  "   bbb    bbb   ",
  "   dd      dd   "  // Sandals/boots
];

const SPRITE_SHIBA = [
  "    oo    oo    ",
  "   oop   oop    ",
  "   ooo   ooo    ",
  "  oooooooooooo  ",
  "  ooobooobooww  ",
  "  ooobooobooww  ",
  "  ooowwwwwwoww  ",
  "   owwwbwwwow   ",
  "    owwwwwww    ",
  "     gggggg     ",
  "   ooggooggoo   ",
  "  oooooooooooo  ",
  "  oooooooooooo  ",
  "  ooo ooo ooo   ",
  "  oo   oo  oo   ",
  "  dd   dd  dd   "
];

const SPRITE_MONKEY = [
  "     mmmmmm     ", // Fur crown
  "    mmmmmmmm    ",
  "   mmwwwwwwmm   ", // White martial headband
  "  mmwwppppwwmm  ", // Crimson red headband peach stamp
  "  mmffffffffmm  ", // Cute peach-blossom face
  " m mffbffffffm m", // Side-ears and sparkling black eyes
  " m mffffbfffm  m",
  "  mmfffbbfffmm  ",
  "   mffffffffm   ",
  "    mmmmmmmm    ", // Strong martial arts body
  "   mmwwmwwmwm   ", // White battle sash crossed over brown fur
  "  mmmmmmmmmmmm  ",
  "  mmmmmmmmmmmm  ",
  "   mmmm  mmmm   ", // Agile legs
  "   mmm    mmm   ",
  "   dd      dd   "  // Ninja tabi feet
];

const SPRITE_PHEASANT = [
  "      tttt      ",
  "     tttrrt     ",
  "    tttrrrry    ",
  "    tttrb ryy   ",
  "     tttrryy    ",
  "      ttttt     ",
  "    tttttttt    ",
  "   ttttwwwwtt   ",
  "  ttttwwwwwwtt  ",
  "  ttttwwwwwwtt  ",
  "   tttttttttt   ",
  "   ss tttt ss   ",
  "  ss   tt   ss  ",
  "  s          s  ",
  " yy          yy ",
  "                "
];

const SPRITE_RED_ONI = [
  "     yy  yy     ",
  "     yy  yy     ",
  "    bbbbbbbb    ",
  "   bbbbbbbbbb   ",
  "  bbrrrrrrrrb   ",
  "  brrrrrrrrrr   ",
  " rryrryrryrry   ",
  " rryrrryrrryr   ",
  " rrrrrrrrrrr    ",
  " rrw rrw rrw    ",
  "  rrrrrrrrrr    ",
  "   bbbbbbbb     ",
  "   bbbbbbbb     ",
  "   b rrrrb      ",
  "   r    r       ",
  "  rr    rr      "
];

const SPRITE_BLUE_ONI = [
  "       yy       ",
  "       yy       ",
  "    bbbbbbbb    ",
  "   bbbbbbbbbb   ",
  "  bbccccccccb   ",
  "  bcccccccccc   ",
  " ccyccyccyccy   ",
  " ccycccyccycc   ",
  " ccccccccccc    ",
  " ccw ccw ccw    ",
  "  cccccccccc    ",
  "   bbbbbbbb     ",
  "   bbbbbbbb     ",
  "   b ccccb      ",
  "   c    c       ",
  "  cc    cc      "
];

const SPRITE_BLACK_ONI = [
  "    yy    yy    ",
  "    yy    yy    ",
  "   bbbbbbbbbb   ",
  "  bbbbbbbbbbbb  ",
  "  bbkkkkkkkkb   ",
  "  bkkkkkkkkkk   ",
  " kkykkykkykky   ",
  " kkykkkykkkyk   ",
  " kkkkkkkkkkk    ",
  " kkw kkw kkw    ",
  "  kkkkkkkkkk    ",
  "   bbbbbbbb     ",
  "   bbbbbbbb     ",
  "   b kkkkb      ",
  "   k    k       ",
  "  kk    kk      "
];

const SPRITE_TENGU = [
  "     kkkk       ",
  "    kkkkkk      ",
  "   wwrrrrww     ",
  "  wwwrrrrwww    ",
  "  wwrrrrrrww    ",
  "  wyyyyyyyw     ",
  "  yrrryrrry     ",
  "  yrr rrrry     ",
  "  rrrrrrrrr     ",
  "  rrrrrrrr      ",
  "   rrrrrr       ",
  "   kkkkkk       ",
  "   kkkkkk       ",
  "  kk   kk       ",
  "  kk   kk       ",
  "                "
];

const SPRITE_BOSS_URA = [
  "   yy  yy  yy   ",
  "   yy  yy  yy   ",
  "  kkkkkkkkkkkk  ",
  " kkkkkkkkkkkkkk ",
  " kkdddddddddydk ",
  " kddddddddddddk ",
  " kddyddyddydddk ",
  " ddydydydydydd  ",
  " ddddddddddddd  ",
  " ddw ddw ddwdd  ",
  "  dddddddddddd  ",
  "   gggggggg     ",
  "   gggggggg     ",
  "   p ggggp      ",
  "   p    p       ",
  "  pp    pp      "
];

const SPRITE_XP_DANGO = [
  "      pp      ",
  "     pppp     ",
  "      pp      ",
  "      ww      ",
  "     wwww     ",
  "      ww      ",
  "      gg      ",
  "     gggg     ",
  "      gg      ",
  "      ss      ",
  "      ss      ",
  "              "
];

const SPRITE_KOBAN = [
  "    oooo    ",
  "  ooyyyyoo  ",
  " ooyybyyooy ",
  " ooyybyyooy ",
  " ooyybyyooy ",
  " ooyybyyooy ",
  "  ooyyyyoo  ",
  "    oooo    "
];

const SPRITE_PEACH = [
  "      gg      ",
  "    gggggg    ",
  "   ggppwwpp   ",
  "  gppwwwwppp  ",
  "  ppwwwwwppp  ",
  "  ppppppoopp  ",
  "   ppppoopp   ",
  "    pooopp    ",
  "     pppp     "
];

// --- High Performance Pixel-Art Drawer Helper ---
const drawPixelMask = (
  ctx: CanvasRenderingContext2D,
  cx: number, cy: number,
  matrix: string[],
  palette: Record<string, string>,
  size: number,
  flip: boolean = false
) => {
  const rows = matrix.length;
  const cols = matrix[0].length;
  const pxW = size / cols;
  const pxH = size / rows;
  
  ctx.save();
  ctx.translate(cx, cy);
  if (flip) {
    ctx.scale(-1, 1);
  }
  
  const startX = -size / 2;
  const startY = -size / 2;
  
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const char = matrix[r][c];
      if (char !== " " && char !== "_" && char !== ".") {
        const color = palette[char];
        if (color) {
          ctx.fillStyle = color;
          ctx.fillRect(
            startX + c * pxW - 0.2,
            startY + r * pxH - 0.2,
            pxW + 0.4,
            pxH + 0.4
          );
        }
      }
    }
  }
  ctx.restore();
};


interface GameCanvasProps {
  onLevelUp: (options: any[]) => void;
  onOpenChest: (coinsAdded: number, bonusItem?: { type: string; name: string; description: string }) => void;
  onGameOver: (stats: { kills: number; coins: number; time: string; isVictory: boolean; level: number }) => void;
  isPaused: boolean;
  isAwakened?: boolean;
  activeWeapons: WeaponState[];
  onAddCoin: (amount: number) => void;
  onStateChange: (state: GameState) => void;
  onStatsUpdate: (stats: {
    hp: number;
    maxHp: number;
    level: number;
    xp: number;
    xpToNextLevel: number;
    kills: number;
    coins: number;
    time: string;
  }) => void;
}

export interface GameCanvasHandle {
  restartGame: () => void;
  startBonusStage: () => void;
  applyUpgrade: (weaponId: WeaponId) => void;
  claimBonusReward: (coins: number, bonusItem?: { type: string; name: string; description: string }) => void;
  addXp: (amount: number) => void;
  healPlayer: (percent: number) => void;
}

export const GameCanvas = forwardRef<GameCanvasHandle, GameCanvasProps>(
  ({ onLevelUp, onOpenChest, onGameOver, isPaused, isAwakened = false, activeWeapons, onAddCoin, onStateChange, onStatsUpdate }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const requestRef = useRef<number | null>(null);

    // Dynamic scale states to fit desktop or mobile fully
    const [dimensions, setDimensions] = useState({ width: 800, height: 600 });

    // Gameplay parameters stored in refs for the hot loop (to prevent stale react state inside requestAnimationFrame)
    const stateRef = useRef<{
      gameTime: number; // in-game time in milliseconds
      hasTakenDamage: boolean; // tracks if any damage was taken
      bonusStageActive: boolean; // remains true during special stage
      bonusStageTimer: number; // 3-minute remaining countdown in milliseconds
      player: {
        x: number;
        y: number;
        radius: number;
        hp: number;
        maxHp: number;
        level: number;
        xp: number;
        xpToNextLevel: number;
        kills: number;
        coins: number;
        speed: number;
        dodgeChance: number; // Tabi upgrades
        magnetRange: number; // Dango upgrades
        damageMultiplier: number;
        lastRegenTime: number;
        iFrames: number; // invincibility frame timer
        isMoving: boolean;
        facingAngle: number;
      };
      keys: { [key: string]: boolean };
      touch: { active: boolean; startX: number; startY: number; currX: number; currY: number };
      enemies: Enemy[];
      projectiles: Projectile[];
      gems: Gem[];
      particles: Particle[];
      companions: {
        dog: Companion & { name: string; targetOniId: string | null };
        monkey: Companion;
        pheasant: Companion & { orbitRadius: number };
      };
      spawnTimer: number;
      bossSpawned: boolean;
      totalActiveWeapons: WeaponState[];
    }>({
      gameTime: 0,
      hasTakenDamage: false,
      bonusStageActive: false,
      bonusStageTimer: 180000,
      player: {
        x: 400,
        y: 300,
        radius: 16,
        hp: 100,
        maxHp: 100,
        level: 1,
        xp: 0,
        xpToNextLevel: 10,
        kills: 0,
        coins: 0,
        speed: 3.5,
        dodgeChance: 0,
        magnetRange: 80,
        damageMultiplier: 1.0,
        lastRegenTime: 0,
        iFrames: 0,
        isMoving: false,
        facingAngle: 0,
      },
      keys: {},
      touch: { active: false, startX: 0, startY: 0, currX: 0, currY: 0 },
      enemies: [],
      projectiles: [],
      gems: [],
      particles: [],
      companions: {
        dog: { type: "dog", x: 400, y: 300, angle: 0, state: "idle", actionTimer: 0, name: "シロ", targetOniId: null },
        monkey: { type: "monkey", x: 400, y: 300, angle: 0, state: "idle", actionTimer: 0 },
        pheasant: { type: "pheasant", x: 400, y: 300, angle: 0, state: "idle", actionTimer: 0, orbitRadius: 75 },
      },
      spawnTimer: 0,
      bossSpawned: false,
      totalActiveWeapons: [],
    });

    const isPausedRef = useRef(isPaused);
    const lastAnnouncedMinuteRef = useRef(0);

    // Keep activeWeapons sync'd with ref for loop access
    useEffect(() => {
      stateRef.current.totalActiveWeapons = activeWeapons;
    }, [activeWeapons]);

    useEffect(() => {
      isPausedRef.current = isPaused;
    }, [isPaused]);

    // Handle Resize smoothly to let the viewport take full dimensions
    useEffect(() => {
      const handleResize = () => {
        // Find available width from screen, capped at 832px to fit perfectly within max-w-4xl (896px) without overflow or right-leaning shift.
        let targetWidth = window.innerWidth - 32;
        if (targetWidth > 832) {
          targetWidth = 832;
        } else if (targetWidth < 320) {
          targetWidth = 320;
        }

        // Calculate height to fit comfortably inside the viewport without pushing anything down
        let targetHeight = Math.floor(targetWidth * 0.56); // elegant responsive ratio
        
        // Ensure height doesn't exceed screen vertical bounds
        const maxAllowedHeight = window.innerHeight - 260;
        if (targetHeight > maxAllowedHeight) {
          targetHeight = maxAllowedHeight;
        }
        
        // Strict safe bounds
        if (targetHeight < 250) targetHeight = 250;
        if (targetHeight > 460) targetHeight = 460;

        setDimensions({
          width: targetWidth,
          height: targetHeight,
        });
      };

      handleResize();
      window.addEventListener("resize", handleResize);
      return () => window.removeEventListener("resize", handleResize);
    }, []);

    // Expose control handles to parent Component
    useImperativeHandle(ref, () => ({
      restartGame: () => {
        // Reset full game state
        lastAnnouncedMinuteRef.current = 0;
        stateRef.current = {
          gameTime: 0,
          hasTakenDamage: false,
          bonusStageActive: false,
          bonusStageTimer: 180000,
          player: {
            x: dimensions.width / 2,
            y: dimensions.height / 2,
            radius: 16,
            hp: 100,
            maxHp: 100,
            level: 1,
            xp: 0,
            xpToNextLevel: 10,
            kills: 0,
            coins: 0,
            speed: 3.5,
            dodgeChance: 0,
            magnetRange: 80,
            damageMultiplier: 1.0,
            lastRegenTime: 0,
            iFrames: 0,
            isMoving: false,
            facingAngle: 0,
          },
          keys: {},
          touch: { active: false, startX: 0, startY: 0, currX: 0, currY: 0 },
          enemies: [],
          projectiles: [],
          gems: [],
          particles: [],
          companions: {
            dog: { type: "dog", x: dimensions.width / 2, y: dimensions.height / 2, angle: 0, state: "idle", actionTimer: 0, name: "シロ", targetOniId: null },
            monkey: { type: "monkey", x: dimensions.width / 2, y: dimensions.height / 2, angle: 0, state: "idle", actionTimer: 0 },
            pheasant: { type: "pheasant", x: dimensions.width / 2, y: dimensions.height / 2, angle: 0, state: "idle", actionTimer: 0, orbitRadius: 75 },
          },
          spawnTimer: 0,
          bossSpawned: false,
          totalActiveWeapons: [
            {
              id: WeaponId.KATANA,
              level: 1,
              name: "Peach Katana",
              jpName: "桃の宝刀 (桃斬り)",
              description: "桃太郎の基本攻撃。前方へ鋭い斬撃を放ち、敵を退けます。",
              lastFired: 0,
              cooldown: 1200,
              damage: 18,
            },
          ],
        };

        // Create starting healing dango near Momotaro to onboard user visually
        stateRef.current.gems.push({
          id: "start_dango_1",
          x: dimensions.width / 2 - 100,
          y: dimensions.height / 2 - 50,
          value: 12, // Increased from 2 for rapid leveling at the start!
          color: "#fff",
          type: "xp",
          magnetized: false,
        });

        audio.playLevelUp();
        audio.startBGM();
      },
      startBonusStage: () => {
        lastAnnouncedMinuteRef.current = 0;
        const game = stateRef.current;

        // 既存の状態を維持しつつ、ボーナスステージ仕様に切り替える
        game.gameTime = 0;
        game.hasTakenDamage = true; // 結果表示への意図しない遷移を防ぐ
        game.bonusStageActive = true;
        game.bonusStageTimer = 180000; // 3分間 (180,000ms)

        // プレイヤーのHPを全回復
        game.player.hp = game.player.maxHp;
        game.player.x = dimensions.width / 2;
        game.player.y = dimensions.height / 2;
        game.player.vx = 0;
        game.player.vy = 0;
        game.player.isMoving = false;

        // 既存の武器の攻撃クールダウン・発射時刻をリセットして動くようにする
        game.totalActiveWeapons.forEach((w) => {
          w.lastFired = 0;
        });

        // 盤面上の敵・弾・ジェムを一度クリーンアップ
        game.enemies = [];
        game.projectiles = [];
        game.gems = [];
        game.particles = [];

        // お供の位置をリスタート
        game.companions.dog.x = game.player.x;
        game.companions.dog.y = game.player.y;
        game.companions.monkey.x = game.player.x;
        game.companions.monkey.y = game.player.y;
        game.companions.pheasant.x = game.player.x;
        game.companions.pheasant.y = game.player.y;

        game.spawnTimer = 0;
        game.bossSpawned = true; // 通常ボスをバイパス

        // ポーズを確実に解除
        isPausedRef.current = false;

        audio.playLevelUp();
        audio.startBGM();
      },
      applyUpgrade: (weaponId: WeaponId) => {
        // Redo and recalculate all active stats fully dynamically to prevent passive leakage or ghost stats on weapon replacement
        const p = stateRef.current.player;
        const totalWeapons = stateRef.current.totalActiveWeapons;

        // Reset default player base stats first
        p.speed = 3.5;
        p.dodgeChance = 0;
        p.magnetRange = 80;
        p.damageMultiplier = 1.0;

        // Cumulative recalculation of active slots
        const dango = totalWeapons.find((w) => w.id === WeaponId.DANGO_BAG);
        if (dango) {
          p.magnetRange = 80 + dango.level * 40;
          p.maxHp = 100 + (dango.level === 5 ? 50 : 0);
          if (p.hp > p.maxHp) p.hp = p.maxHp;
        } else {
          p.maxHp = 100;
          if (p.hp > p.maxHp) p.hp = p.maxHp;
        }

        const tabi = totalWeapons.find((w) => w.id === WeaponId.TABI);
        if (tabi) {
          p.speed = 3.5 + tabi.level * 0.4;
          p.dodgeChance = tabi.level * 0.08;
        }

        const mallet = totalWeapons.find((w) => w.id === WeaponId.UCHIDE_MALLET);
        if (mallet) {
          p.damageMultiplier = 1.0 + mallet.level * 0.12;
        }

        // お供3匹（犬、猿、キジ）が全て揃っていると「桃太郎覚醒状態」となる
        const hasDog = totalWeapons.some((w) => w.id === WeaponId.SHIBA_INU);
        const hasMonkey = totalWeapons.some((w) => w.id === WeaponId.MONKEY);
        const hasPheasant = totalWeapons.some((w) => w.id === WeaponId.PHEASANT);
        const isAwakened = hasDog && hasMonkey && hasPheasant;

        if (isAwakened) {
          p.speed *= 1.30; // 金色の神速（移動速度+30%）
          p.damageMultiplier *= 1.50; // 覚醒・鬼神の力（全武器ダメージ+50%）
        }

        // Quick audio confirmation
        audio.playHeal();
      },
      addXp: (amount: number) => {
        const game = stateRef.current;
        const p = game.player;
        if (p.level < 100) {
          p.xp += amount;
          spawnParticles(p.x, p.y - 30, "#22c55e", 0, `＋${amount} EXP!`, 15);
          if (p.xp >= p.xpToNextLevel) {
            triggerPlayerLevelUp(game);
          }
        } else {
          p.xp = p.xpToNextLevel;
        }
      },
      healPlayer: (percent: number) => {
        const p = stateRef.current.player;
        const heal = Math.floor(p.maxHp * (percent / 100));
        p.hp = Math.min(p.maxHp, p.hp + heal);
        spawnParticles(p.x, p.y, "#ec4899", 15);
        spawnParticles(p.x, p.y - 20, "#ec4899", 0, "🍑 体力回復!", 15);
        audio.playHeal();
      },
      claimBonusReward: (coins: number, bonusItem?: { type: string; name: string; description: string }) => {
        const p = stateRef.current.player;
        if (coins > 0) {
          p.coins += coins;
          onAddCoin(coins);
        }
        if (bonusItem) {
          if (bonusItem.type === "phantom_peach") {
            p.maxHp += 25;
            p.hp = p.maxHp; // Full Heal + Max Hp Increase
            spawnParticles(p.x, p.y, "#ec4899", 20);
            spawnParticles(p.x, p.y - 30, "#ec4899", 0, "🍑 黄金桃: 最大体力+25＆全回復!", 15);
            audio.playHeal();
          } else if (bonusItem.type === "spirit_potion") {
            p.xp += 50;
            spawnParticles(p.x, p.y, "#22c55e", 20);
            spawnParticles(p.x, p.y - 30, "#22c55e", 0, "🍶 仙薬: お供大奮闘 経験値+50!", 15);
            audio.playLevelUp();
            if (p.level < 100 && p.xp >= p.xpToNextLevel) {
              triggerPlayerLevelUp(stateRef.current);
            }
          }
        }
      },
    }));

    // Particle generator utility
    const spawnParticles = (x: number, y: number, color: string, count: number, text?: string, size?: number) => {
      const parts = stateRef.current.particles;
      if (text) {
        parts.push({
          x,
          y,
          vx: (Math.random() - 0.5) * 1.5,
          vy: -2 - Math.random() * 1.5,
          color,
          alpha: 1.0,
          radius: 0,
          lifetime: 0,
          maxLifetime: 60, // 1 second
          text,
          fontSize: size || 14,
        });
        return;
      }

      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const s = Math.random() * 2 + 1;
        parts.push({
          x,
          y,
          vx: Math.cos(angle) * s,
          vy: Math.sin(angle) * s,
          color,
          alpha: 1.0,
          radius: Math.random() * 4 + 2,
          lifetime: 0,
          maxLifetime: Math.random() * 30 + 15,
        });
      }
    };

    // --- Core Spawner AI & Waves Configuration ---
    const handleSpawning = (gameState: typeof stateRef.current) => {
      gameState.spawnTimer++;

      if (gameState.bonusStageActive) {
        // Special Bonus Stage Spawning Rules (extremely rapid spawning of golden ghosts!)
        const maxEnemies = 150;
        const spawnRate = 10; // spawn every 1/6 second
        const activeOni = gameState.enemies.length;
        if (gameState.spawnTimer >= spawnRate && activeOni < maxEnemies) {
          gameState.spawnTimer = 0;
          spawnRandomEnemy(gameState);
        }
        return; // Skip normal stage difficulty scaling and bosses
      }

      const seconds = Math.floor(gameState.gameTime / 1000);
      let maxEnemies = 100;
      let spawnRate = 45; // lower is faster (frames between spawns)

      // Scale difficulty with game minutes
      if (seconds < 60) {
        maxEnemies = 40;
        spawnRate = 60;
      } else if (seconds < 120) {
        maxEnemies = 70;
        spawnRate = 45;
      } else if (seconds < 180) {
        maxEnemies = 100;
        spawnRate = 35;
      } else if (seconds < 240) {
        maxEnemies = 130;
        spawnRate = 25;
      } else {
        maxEnemies = 160;
        spawnRate = 18;
      }

      // Broadcast warning if 2-minute cycle advances and monsters toughen up
      const currentCycle = Math.floor(seconds / 120);
      if (currentCycle > lastAnnouncedMinuteRef.current && currentCycle <= 2) {
        lastAnnouncedMinuteRef.current = currentCycle;
        const p = gameState.player;
        spawnParticles(
          p.x,
          p.y - 120,
          "#ef4444",
          0,
          `👹 【警告】鬼の邪気が増大し、肉体と攻撃力が大幅に強化された！ (2分経過) 👹`,
          15
        );
        audio.playOniDeath(); // Audio alert cue
      }

      // Final Boss Minute (Now 100s for testing)
      if (seconds >= 100 && !gameState.bossSpawned) {
        gameState.bossSpawned = true;
        spawnBoss(gameState);
      }

      const activeOni = gameState.enemies.length;
      if (gameState.spawnTimer >= spawnRate && activeOni < maxEnemies) {
        gameState.spawnTimer = 0;
        spawnRandomEnemy(gameState);
      }
    };

    const spawnRandomEnemy = (gameState: typeof stateRef.current) => {
      const p = gameState.player;
      const seconds = Math.floor(gameState.gameTime / 1000);

      // Determine spawns based on distance from player to avoid drawing right in their viewport
      const spawnDist = 450;
      const angle = Math.random() * Math.PI * 2;
      const spawnX = p.x + Math.cos(angle) * spawnDist;
      const spawnY = p.y + Math.sin(angle) * spawnDist;

      // Restrict boundaries to active canvas buffer
      if (spawnX < -150 || spawnX > dimensions.width + 150 || spawnY < -150 || spawnY > dimensions.height + 150) {
        return;
      }

      if (gameState.bonusStageActive) {
        // Special Golden Oni Spawning
        const isLarge = Math.random() < 0.05; // 5% chance of large rare gold-oni

        const finalHp = 1; // Dies in a single hit!
        const speed = isLarge ? 0.8 + Math.random() * 0.3 : 1.2 + Math.random() * 0.6; // Swift normal golden ghost or heavy golden phantom
        const damage = 0; // 0 damage for a completely safe wealth run
        const radius = isLarge ? 32 : 16;
        const color = isLarge ? "#fbbf24" : "#eab308"; // Golden slate colors
        const hornCount = isLarge ? 3 : 1;
        const scoreValue = isLarge ? 1000 : 100;
        const type = isLarge ? EnemyType.GOLD_ONI_LARGE : EnemyType.GOLD_ONI;

        gameState.enemies.push({
          id: `oni_${Date.now()}_${Math.random()}`,
          type,
          x: spawnX,
          y: spawnY,
          vx: 0,
          vy: 0,
          hp: finalHp,
          maxHp: finalHp,
          speed: speed,
          damage: damage,
          radius,
          color,
          hornCount,
          scoreValue,
          xpValue: 0,
          isBoss: false,
          flashUntil: 0,
          isGlowing: isLarge, // sparkly gold aura indicators
        });
        return;
      }

      // Probability weights based on elapsed time (seconds)
      const r = Math.random();
      let type = EnemyType.RED_ONI;
      let hp = 15; // 敵を適度にタフにする (元12)
      let speed = 1.35;
      let damage = 6; // 敵の基礎攻撃力を引き上げ (元4)
      let radius = 15;
      let color = "#e11d48"; // Rose-red
      let xpValue = 2; // Doubled from 1
      let scoreValue = 10;
      let hornCount = 1;

      // Scale Stats of monsters every 2 minutes (120s steps)
      const stage = Math.floor(seconds / 120);
      const statMultiplier = 1.0 + stage * 0.35; // 段階的な難易度上昇を少し強めに再調整 (元0.20)

      if (seconds < 60) {
        // Only red and blue
        if (r < 0.3) {
          type = EnemyType.BLUE_ONI;
          hp = 8; speed = 2.0; damage = 4; radius = 12; color = "#2563eb"; // Blue
        }
      } else if (seconds < 120) {
        // Introduce armored Black Oni
        if (r < 0.40) {
          type = EnemyType.BLUE_ONI;
          hp = 8; speed = 2.1; damage = 4; radius = 12; color = "#2563eb";
        } else if (r < 0.60) {
          type = EnemyType.BLACK_ONI;
          hp = 30; speed = 0.8; damage = 10; radius = 20; color = "#374151"; hornCount = 2; xpValue = 3; scoreValue = 30; // Dark slate
        }
      } else if (seconds < 240) {
        // Introduce Tengu (flying high speed dashes)
        if (r < 0.25) {
          type = EnemyType.BLUE_ONI;
          hp = 10; speed = 2.4; damage = 4; radius = 12; color = "#2563eb";
        } else if (r < 0.50) {
          type = EnemyType.BLACK_ONI;
          hp = 40; speed = 0.8; damage = 12; radius = 20; color = "#374151"; hornCount = 2; xpValue = 3; scoreValue = 30;
        } else if (r < 0.70) {
          type = EnemyType.TENGU;
          hp = 20; speed = 1.2; damage = 7; radius = 14; color = "#9333ea"; hornCount = 0; xpValue = 4; scoreValue = 50; // Purple Tengu
        }
      } else {
        // High density endgame
        if (r < 0.3) {
          type = EnemyType.BLACK_ONI;
          hp = 55; speed = 0.9; damage = 15; radius = 22; color = "#1f2937"; hornCount = 2; xpValue = 4; scoreValue = 50;
        } else if (r < 0.6) {
          type = EnemyType.TENGU;
          hp = 26; speed = 1.4; damage = 9; radius = 15; color = "#9333ea"; hornCount = 0; xpValue = 4; scoreValue = 50;
        }
      }

      const isGlowing = Math.random() < 0.15;

      gameState.enemies.push({
        id: `oni_${Date.now()}_${Math.random()}`,
        type,
        x: spawnX,
        y: spawnY,
        vx: 0,
        vy: 0,
        hp: Math.floor(hp * statMultiplier),
        maxHp: Math.floor(hp * statMultiplier),
        speed: speed,
        damage: Math.floor(damage * statMultiplier),
        radius,
        color,
        hornCount,
        scoreValue,
        xpValue,
        isBoss: false,
        flashUntil: 0,
        isGlowing,
      });
    };

    const spawnBoss = (gameState: typeof stateRef.current) => {
      // Spawn Warm/Ura (Final Mythical Red Demon King)
      const p = gameState.player;
      gameState.enemies.push({
        id: "ura_boss_final",
        type: EnemyType.BOSS_URA,
        x: p.x,
        y: p.y - 300, // Spawn from above
        vx: 0,
        vy: 0,
        hp: 3500,
        maxHp: 3500,
        speed: 1.1,
        damage: 28,
        radius: 40,
        color: "#7f1d1d", // Dark mahogany red
        hornCount: 3,
        scoreValue: 5000,
        xpValue: 100,
        isBoss: true,
        flashUntil: 0,
      });

      spawnParticles(p.x, p.y - 300, "#9333ea", 40);
      spawnParticles(p.x, p.y - 300, "#ea580c", 40);
      // Large heavy notification
      spawnParticles(p.x, p.y - 320, "#ea580c", 0, "🔥 最終ボス・温羅（ウラ）出現！ 🔥", 20);
      audio.playVictory();
    };

    // --- Key and Touch Bindings Setup ---
    useEffect(() => {
      const handleKeyDown = (e: KeyboardEvent) => {
        const k = e.key.toLowerCase();
        stateRef.current.keys[k] = true;
        // Arrow keys
        if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(e.key)) {
          stateRef.current.keys[e.key] = true;
          e.preventDefault(); // Prevent page scrolling
        }
      };

      const handleKeyUp = (e: KeyboardEvent) => {
        const k = e.key.toLowerCase();
        stateRef.current.keys[k] = false;
        if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(e.key)) {
          stateRef.current.keys[e.key] = false;
        }
      };

      window.addEventListener("keydown", handleKeyDown);
      window.addEventListener("keyup", handleKeyUp);

      return () => {
        window.removeEventListener("keydown", handleKeyDown);
        window.removeEventListener("keyup", handleKeyUp);
      };
    }, []);

    // Handling touch drag controls for mobile screens
    const handleTouchStart = (e: React.TouchEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const t = e.touches[0];
      const x = t.clientX - rect.left;
      const y = t.clientY - rect.top;

      stateRef.current.touch = {
        active: true,
        startX: x,
        startY: y,
        currX: x,
        currY: y,
      };
    };

    const handleTouchMove = (e: React.TouchEvent<HTMLCanvasElement>) => {
      const state = stateRef.current;
      if (!state.touch.active) return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const t = e.touches[0];
      state.touch.currX = t.clientX - rect.left;
      state.touch.currY = t.clientY - rect.top;
    };

    const handleTouchEnd = () => {
      stateRef.current.touch.active = false;
    };

    // --- Primary Game Update Frame ---
    useEffect(() => {
      const updateFrame = () => {
        if (!isPausedRef.current) {
          const game = stateRef.current;

          // Increment game time
          game.gameTime += 1000 / 60;

          // Handle Bonus Stage timer subtraction
          if (game.bonusStageActive) {
            game.bonusStageTimer -= 1000 / 60;
            if (game.bonusStageTimer <= 0) {
              game.bonusStageTimer = 0;
              isPausedRef.current = true;
              audio.stopBGM();
              audio.playVictory();
              onStateChange(GameState.VICTORY);

              const mins = Math.floor(game.gameTime / 60000);
              const secs = Math.floor((game.gameTime % 60000) / 1000);
              const timeStr = `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;

              onGameOver({
                kills: game.player.kills,
                coins: game.player.coins,
                time: timeStr,
                isVictory: true,
                level: game.player.level,
              });
            }
          }

          // 1. Update Player position based on inputs
          updatePlayerVelocity(game);

          // 2. Process passive weapons / Automatic active fire triggers
          triggerAutomaticWeapons(game);

          // 3. Update active projectiles position and collision
          updateProjectiles(game);

          // 4. Update companions motion & attack logic
          updateCompanions(game);

          // 5. Update enemies (paths towards player, collision among themselves to separate them elegantly)
          updateEnemies(game);

          // 6. Update Gems/Coins (magnetic pulls, collection)
          updateGems(game);

          // 7. Update active particle visual effects
          updateParticles(game);

          // 8. Auto-Spawning and Waves management
          handleSpawning(game);

          // Dispatch real-time statistics updates to parent HUD
          let timeStr = "";
          if (game.bonusStageActive) {
            const bMins = Math.floor(game.bonusStageTimer / 60000);
            const bSecs = Math.floor((game.bonusStageTimer % 60000) / 1000);
            timeStr = `特別! ${bMins.toString().padStart(2, "0")}:${bSecs.toString().padStart(2, "0")}`;
          } else {
            const mins = Math.floor(game.gameTime / 60000);
            const secs = Math.floor((game.gameTime % 60000) / 1000);
            timeStr = `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
          }

          onStatsUpdate({
            hp: game.player.hp,
            maxHp: game.player.maxHp,
            level: game.player.level,
            xp: game.player.xp,
            xpToNextLevel: game.player.xpToNextLevel,
            kills: game.player.kills,
            coins: game.player.coins,
            time: timeStr,
          });
        }

        // Draw everything on our high fidelity Canvas!
        draw();

        requestRef.current = requestAnimationFrame(updateFrame);
      };

      requestRef.current = requestAnimationFrame(updateFrame);

      return () => {
        if (requestRef.current) {
          cancelAnimationFrame(requestRef.current);
        }
      };
    }, [dimensions]);

    // Handle WASD and touch vectors
    const updatePlayerVelocity = (game: typeof stateRef.current) => {
      const p = game.player;
      const keys = game.keys;
      const touch = game.touch;

      let dx = 0;
      let dy = 0;

      // Keyboard Controls
      if (keys["w"] || keys["arrowup"]) dy -= 1;
      if (keys["s"] || keys["arrowdown"]) dy += 1;
      if (keys["a"] || keys["arrowleft"]) dx -= 1;
      if (keys["d"] || keys["arrowright"]) dx += 1;

      // Touch Controls (vector offset calculates velocity)
      if (touch.active) {
        const ox = touch.currX - touch.startX;
        const oy = touch.currY - touch.startY;
        const dist = Math.sqrt(ox * ox + oy * oy);
        if (dist > 10) {
          // normalize and apply velocity
          dx = ox / dist;
          dy = oy / dist;
        }
      }

      // Check if player speed is actually active
      p.isMoving = dx !== 0 || dy !== 0;

      if (p.isMoving) {
        // Normalize vector to avoid faster diagonal speed
        const length = Math.sqrt(dx * dx + dy * dy);
        const actualSpeed = p.speed;

        p.x += (dx / length) * actualSpeed;
        p.y += (dy / length) * actualSpeed;

        // Keep player strictly bound inside the canvas margins with safety offset
        const margin = 20;
        if (p.x < margin) p.x = margin;
        if (p.x > dimensions.width - margin) p.x = dimensions.width - margin;
        if (p.y < margin) p.y = margin;
        if (p.y > dimensions.height - margin) p.y = dimensions.height - margin;
      }

      // Update facing angle towards the nearest enemy for auto-aiming, or fallback to movement direction
      const targetEnemy = findNearestEnemy(p.x, p.y, game.enemies);
      if (targetEnemy) {
        p.facingAngle = Math.atan2(targetEnemy.y - p.y, targetEnemy.x - p.x);
      } else if (p.isMoving) {
        p.facingAngle = Math.atan2(dy, dx);
      }

      // Decrement iFrames
      if (p.iFrames > 0) {
        p.iFrames--;
      }

      // Handle Dango Bag passive automatic item healing (Regeneration)
      const dangoBag = game.totalActiveWeapons.find((w) => w.id === WeaponId.DANGO_BAG);
      if (dangoBag && dangoBag.level >= 2) {
        const timeNeeded = dangoBag.level >= 5 ? 1000 : 3000; // Super high level heals 1hp per second!
        if (game.gameTime - p.lastRegenTime >= timeNeeded) {
          p.lastRegenTime = game.gameTime;
          const healAmount = dangoBag.level >= 4 ? 2 : 1;
          p.hp = Math.min(p.maxHp, p.hp + healAmount);
          if (p.hp < p.maxHp) {
            spawnParticles(p.x, p.y - 20, "#10b981", 3); // green sparks
          }
        }
      }
    };

    // --- Automatic Weapon Triggering Engine ---
    const triggerAutomaticWeapons = (game: typeof stateRef.current) => {
      const p = game.player;
      const now = game.gameTime;

      game.totalActiveWeapons.forEach((weapon) => {
        // Shields require no periodic active fire since they run continuously below in updateProjectiles!
        if (weapon.id === WeaponId.PEACH_SHIELD) {
          // Ensure active orbiting shield peaches match level setting
          const countWanted = weapon.level === 5 ? 4 : (weapon.level >= 4 ? 3 : (weapon.level >= 2 ? 2 : 1));
          const currentShields = game.projectiles.filter((proj) => proj.type === "shield_peach");

          if (currentShields.length !== countWanted) {
            // Rebuild shield array entirely
            game.projectiles = game.projectiles.filter((proj) => proj.type !== "shield_peach");
            for (let i = 0; i < countWanted; i++) {
              game.projectiles.push({
                id: `shield_peach_${Date.now()}_${i}`,
                x: p.x,
                y: p.y,
                vx: 0,
                vy: 0,
                radius: weapon.level >= 3 ? 14 : 10,
                damage: Math.floor(weapon.damage * p.damageMultiplier),
                penetration: Infinity,
                piercedOniIds: [],
                lifetime: 0,
                maxLifetime: Infinity,
                color: "#f87171",
                type: "shield_peach",
                angle: (i / countWanted) * Math.PI * 2, // offset distributed orbits
              });
            }
          }
          return;
        }

        // Tabi/Dango are passive and has no fire rate
        if (weapon.id === WeaponId.TABI || weapon.id === WeaponId.DANGO_BAG || weapon.id === WeaponId.UCHIDE_MALLET) {
          return;
        }

        // Standard timing fire check
        if (weapon.lastFired > now) {
          weapon.lastFired = 0;
        }
        if (now - weapon.lastFired >= weapon.cooldown) {
          weapon.lastFired = now;
          fireWeapon(weapon, game);
        }
      });
    };

    const fireWeapon = (w: WeaponState, game: typeof stateRef.current) => {
      const p = game.player;
      const dmg = Math.floor(w.damage * p.damageMultiplier);

      if (w.id === WeaponId.KATANA) {
        // Fire Peach Slash(es)
        audio.playSlash();

        const baseAngle = p.facingAngle;
        const slashRadius = w.level >= 3 ? 36 : 24;

        if (w.level === 5) {
          // Extreme Cherry Blossom Dance: Spin slash 4 directions!
          for (let i = 0; i < 4; i++) {
            const angle = baseAngle + (i * Math.PI / 2);
            game.projectiles.push({
              id: `katana_${Date.now()}_${i}`,
              x: p.x + Math.cos(angle) * 20,
              y: p.y + Math.sin(angle) * 20,
              vx: Math.cos(angle) * 3.5,
              vy: Math.sin(angle) * 3.5,
              radius: slashRadius + 12,
              damage: dmg,
              penetration: 8,
              piercedOniIds: [],
              lifetime: 0,
              maxLifetime: 18, // remains for ~18 frames
              color: "#fb7185", // bright pink
              type: "katana_slash",
              angle: angle,
            });
          }
        } else if (w.level >= 4) {
          // Double slash: front and back!
          const angles = [baseAngle, baseAngle + Math.PI];
          angles.forEach((angle, i) => {
            game.projectiles.push({
              id: `katana_${Date.now()}_${i}`,
              x: p.x + Math.cos(angle) * 15,
              y: p.y + Math.sin(angle) * 15,
              vx: Math.cos(angle) * 3.0,
              vy: Math.sin(angle) * 3.0,
              radius: slashRadius,
              damage: dmg,
              penetration: 5,
              piercedOniIds: [],
              lifetime: 0,
              maxLifetime: 15,
              color: "#f43f5e",
              type: "katana_slash",
              angle: angle,
            });
          });
        } else {
          // Standard frontal slash
          game.projectiles.push({
            id: `katana_${Date.now()}_0`,
            x: p.x + Math.cos(baseAngle) * 15,
            y: p.y + Math.sin(baseAngle) * 15,
            vx: Math.cos(baseAngle) * 2.5,
            vy: Math.sin(baseAngle) * 2.5,
            radius: slashRadius,
            damage: dmg,
            penetration: 3 + w.level,
            piercedOniIds: [],
            lifetime: 0,
            maxLifetime: 15,
            color: "#fda4af",
            type: "katana_slash",
            angle: baseAngle,
          });
        }
      }

      // Companion Monkey Fire is triggered via the main automatic timer
      if (w.id === WeaponId.MONKEY) {
        audio.playMonkeyThrow();
        const onScreenEnemies = game.enemies.filter((oni) => oni.x >= 0 && oni.x <= dimensions.width && oni.y >= 0 && oni.y <= dimensions.height);
        const target = findNearestEnemy(p.x, p.y, onScreenEnemies);

        // Toss direction
        let angle = p.facingAngle;
        if (target) {
          angle = Math.atan2(target.y - p.y, target.x - p.x);
        } else {
          angle = Math.random() * Math.PI * 2;
        }

        const isVolcano = w.level === 5;
        const bulletRadius = isVolcano ? 12 : 6;
        const maxLife = isVolcano ? 50 : 40;
        const penetrationCount = isVolcano ? 10 : (w.level >= 2 ? 2 : 1);

        if (w.level >= 3 && !isVolcano) {
          // Toss 2 seeds split by small offset angle
          [-0.2, 0.2].forEach((offsetAngle, idx) => {
            const finalAngle = angle + offsetAngle;
            game.projectiles.push({
              id: `monkey_pit_${Date.now()}_${idx}`,
              x: game.companions.monkey.x,
              y: game.companions.monkey.y,
              vx: Math.cos(finalAngle) * 6,
              vy: Math.sin(finalAngle) * 6,
              radius: bulletRadius,
              damage: dmg,
              penetration: penetrationCount,
              piercedOniIds: [],
              lifetime: 0,
              maxLifetime: maxLife,
              color: "#f97316", // Orange seed
              type: "peach_pit",
            });
          });
        } else {
          // Standard single or giant volcano ball
          game.projectiles.push({
            id: `monkey_pit_${Date.now()}`,
            x: game.companions.monkey.x,
            y: game.companions.monkey.y,
            vx: Math.cos(angle) * (isVolcano ? 5.0 : 6.0),
            vy: Math.sin(angle) * (isVolcano ? 5.0 : 6.0),
            radius: bulletRadius,
            damage: dmg,
            penetration: penetrationCount,
            piercedOniIds: [],
            lifetime: 0,
            maxLifetime: maxLife,
            color: isVolcano ? "#ea580c" : "#f59e0b", // fiery lava or orange pit
            type: "peach_pit",
          });
        }
      }

      // Companion Shiba Inu Charge
      if (w.id === WeaponId.SHIBA_INU) {
        const dog = game.companions.dog;
        // Search an Oni target (on screen only)
        const onScreenEnemies = game.enemies.filter((oni) => oni.x >= 0 && oni.x <= dimensions.width && oni.y >= 0 && oni.y <= dimensions.height);
        const nearOni = findNearestEnemy(dog.x, dog.y, onScreenEnemies);
        if (nearOni) {
          dog.state = "attacking";
          dog.targetOniId = nearOni.id;
          dog.actionTimer = 35; // charge attack lasts for 35 frames
          audio.playBite();
        }
      }

      // Companion Pheasant Gale swoop
      if (w.id === WeaponId.PHEASANT) {
        const pheasant = game.companions.pheasant;
        audio.playPheasant();
        pheasant.state = "attacking";
        pheasant.actionTimer = 40; // swoop attack state lasts for 40 frames

        const angle = Math.random() * Math.PI * 2;
        // Create wind gusts around player
        const windCount = w.level === 5 ? 5 : (w.level >= 3 ? 3 : 1);
        for (let i = 0; i < windCount; i++) {
          const extraAngle = angle + (i * Math.PI * 2) / windCount;
          game.projectiles.push({
            id: `wind_${Date.now()}_${i}`,
            x: pheasant.x,
            y: pheasant.y,
            vx: Math.cos(extraAngle) * 4.5,
            vy: Math.sin(extraAngle) * 4.5,
            radius: w.level >= 4 ? 35 : 20,
            damage: dmg,
            penetration: Infinity, // pierces completely
            piercedOniIds: [],
            lifetime: 0,
            maxLifetime: 50,
            color: w.level === 5 ? "#a78bfa" : "#cbd5e1", // purple breeze or standard grey
            type: "wind_gust",
          });
        }
      }
    };

    const findNearestEnemy = (x: number, y: number, enemies: Enemy[]): Enemy | null => {
      if (enemies.length === 0) return null;
      let nearest: Enemy | null = null;
      let minDist = Infinity;
      enemies.forEach((enemy) => {
        const dx = enemy.x - x;
        const dy = enemy.y - y;
        const dist = dx * dx + dy * dy;
         if (dist < minDist) {
           minDist = dist;
           nearest = enemy;
         }
      });
      return nearest;
    };

    // --- Physics & Collision Updates ---
    const updateProjectiles = (game: typeof stateRef.current) => {
      const p = game.player;

      game.projectiles = game.projectiles.filter((proj) => {
        // Handle custom orbits for Peach Shield shields
        if (proj.type === "shield_peach") {
          // Increment shields angle
          const shieldWeapon = game.totalActiveWeapons.find((w) => w.id === WeaponId.PEACH_SHIELD);
          if (!shieldWeapon) return false; // Shield uninstalled

          const speedMult = shieldWeapon.level >= 2 ? 0.06 : 0.04;
          proj.angle = (proj.angle || 0) + speedMult;

          const orbitRadius = shieldWeapon.level >= 3 ? 70 : 54;
          proj.x = p.x + Math.cos(proj.angle) * orbitRadius;
          proj.y = p.y + Math.sin(proj.angle) * orbitRadius;

          // Sync damage values in case player passive buff changed
          proj.damage = Math.floor(shieldWeapon.damage * p.damageMultiplier);

          // Shield doesn't die / expires in standard tick
          return true;
        }

        // Standard physics for sliding projectiles
        if (proj.type === "wind_gust") {
          const nearestOni = findNearestEnemy(proj.x, proj.y, game.enemies);
          if (nearestOni) {
            const dx = nearestOni.x - proj.x;
            const dy = nearestOni.y - proj.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist > 5) {
              const speed = 6.2; // Highly active snappy homing wind gales
              const targetVx = (dx / dist) * speed;
              const targetVy = (dy / dist) * speed;
              const lerpFactor = 0.22; // Very snappy lock-on homing responsiveness
              proj.vx += (targetVx - proj.vx) * lerpFactor;
              proj.vy += (targetVy - proj.vy) * lerpFactor;
            }
          }
        }

        proj.x += proj.vx;
        proj.y += proj.vy;
        proj.lifetime++;

        // Delete if out of lifespan or screen boundary
        if (proj.lifetime >= proj.maxLifetime) {
          return false;
        }

        if (proj.x < -100 || proj.x > dimensions.width + 100 || proj.y < -100 || proj.y > dimensions.height + 100) {
          return false;
        }

        return proj.penetration > 0;
      });
    };

    const updateCompanions = (game: typeof stateRef.current) => {
      const p = game.player;
      const comps = game.companions;

      const keys = game.totalActiveWeapons;
      const hasDog = keys.some((w) => w.id === WeaponId.SHIBA_INU);
      const hasMonkey = keys.some((w) => w.id === WeaponId.MONKEY);
      const hasPheasant = keys.some((w) => w.id === WeaponId.PHEASANT);

      // 1. Shiba Inu (Follows player or charges nearest Oni)
      if (hasDog) {
        const dog = comps.dog;
        if (dog.state === "attacking" && dog.targetOniId) {
          // Seek the target Oni
          const oni = game.enemies.find((e) => e.id === dog.targetOniId);
          const isOnScreen = oni && oni.x >= 0 && oni.x <= dimensions.width && oni.y >= 0 && oni.y <= dimensions.height;
          if (oni && isOnScreen) {
            const dx = oni.x - dog.x;
            const dy = oni.y - dog.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist > 15) {
              const speed = 7.0; // Charge fast
              dog.x += (dx / dist) * speed;
              dog.y += (dy / dist) * speed;
              dog.angle = Math.atan2(dy, dx);
            }

            // check collision to damage target
            if (dist < oni.radius + 18) {
              damageEnemy(oni, Math.floor(35 * p.damageMultiplier), game, "bite");
              dog.state = "cooldown";
              dog.actionTimer = 20; // barking reset
            }
          } else {
            dog.state = "cooldown";
            dog.actionTimer = 15;
          }
        } else {
          // Return towards Momotaro
          const dogTargetX = p.x - Math.cos(p.facingAngle) * 35;
          const dogTargetY = p.y - Math.sin(p.facingAngle) * 35;
          const dx = dogTargetX - dog.x;
          const dy = dogTargetY - dog.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          // Chase player slowly
          if (dist > 25) {
            const followSpeed = p.isMoving ? p.speed + 0.5 : 2.5;
            dog.x += (dx / dist) * followSpeed;
            dog.y += (dy / dist) * followSpeed;
            dog.angle = Math.atan2(dy, dx);
          } else {
            dog.angle = p.facingAngle; // align with Momotaro
          }

          if (dog.actionTimer > 0) {
            dog.actionTimer--;
          } else {
            dog.state = "idle";
          }
        }
      } else {
        // Unlocked yet? Place outside
        comps.dog.x = p.x;
        comps.dog.y = p.y;
      }

      // 2. Monkey (Perches on Momotaro's other shoulder or dances nearby)
      if (hasMonkey) {
        const monkey = comps.monkey;
        // Orbital bobbing near player
        monkey.angle += 0.05;
        const monkeyX = p.x + Math.cos(monkey.angle) * 24;
        const monkeyY = p.y + Math.sin(monkey.angle) * 24 - 10;
        monkey.x = monkey.x + (monkeyX - monkey.x) * 0.2;
        monkey.y = monkey.y + (monkeyY - monkey.y) * 0.2;
      } else {
        comps.monkey.x = p.x;
        comps.monkey.y = p.y;
      }

      // 3. Pheasant (Flies in wide orbits around player)
      if (hasPheasant) {
        const pheasant = comps.pheasant;
        const pheasantWeapon = keys.find((w) => w.id === WeaponId.PHEASANT)!;

        // circular orbit
        const speed = pheasantWeapon.level >= 2 ? 0.045 : 0.03;
        pheasant.angle += speed;

        const baseRadius = pheasantWeapon.level >= 3 ? 100 : 70;
        const targetX = p.x + Math.cos(pheasant.angle) * baseRadius;
        const targetY = p.y + Math.sin(pheasant.angle) * baseRadius;

        pheasant.x = targetX;
        pheasant.y = targetY;

        // Damage enemies that pheasant touches directly (on screen only)
        game.enemies.forEach((oni) => {
          const isOnScreen = oni.x >= 0 && oni.x <= dimensions.width && oni.y >= 0 && oni.y <= dimensions.height;
          if (!isOnScreen) return;
          const dx = oni.x - pheasant.x;
          const dy = oni.y - pheasant.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < oni.radius + 12) {
            damageEnemy(oni, Math.floor(10 * p.damageMultiplier), game, "pheasant_contact");
          }
        });
      } else {
        comps.pheasant.x = p.x;
        comps.pheasant.y = p.y;
      }
    };

    const updateEnemies = (game: typeof stateRef.current) => {
      const p = game.player;

      game.enemies = game.enemies.filter((oni) => {
        // Core Enemy AI: Walk directly towards player
        const dx = p.x - oni.x;
        const dy = p.y - oni.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        // Avoid division by zero
        if (dist > 2) {
          oni.vx = (dx / dist) * oni.speed;
          oni.vy = (dy / dist) * oni.speed;
        }

        // Custom Tengu pattern: every 120 frames, dash in!
        if (oni.type === EnemyType.TENGU) {
          const frames = Math.floor(game.gameTime / 16.6) % 120;
          if (frames < 25) {
            // Dash charge!
            oni.vx *= 1.6;
            oni.vy *= 1.6;
          }
        }

        // Apply velocities
        oni.x += oni.vx;
        oni.y += oni.vy;

        // --- Collision Avoidance (Separation Force) ---
        // Pushes overlap Oni entities apart, looking highly organic!
        game.enemies.forEach((other) => {
          if (oni.id !== other.id) {
            const odx = other.x - oni.x;
            const ody = other.y - oni.y;
            const odist = Math.sqrt(odx * odx + ody * ody);
            const minDist = oni.radius + other.radius;

            if (odist < minDist && odist > 0) {
              const overlap = minDist - odist;
              const moveX = (odx / odist) * overlap * 0.15;
              const moveY = (ody / odist) * overlap * 0.15;

              oni.x -= moveX;
              oni.y -= moveY;
              other.x += moveX;
              other.y += moveY;
            }
          }
        });

        // --- Collision Player vs Oni ---
        if (dist < oni.radius + p.radius && p.hp > 0) {
          if (p.iFrames <= 0) {
            triggerPlayerHit(oni, game);
          }
        }

        // --- Collision Projectiles vs Oni ---
        game.projectiles.forEach((proj) => {
          // Check if this Oni has already been pierced by this specific projectile in this loop
          if (proj.piercedOniIds.includes(oni.id)) return;

          const pdx = oni.x - proj.x;
          const pdy = oni.y - proj.y;
          const pdist = Math.sqrt(pdx * pdx + pdy * pdy);

          if (pdist < oni.radius + proj.radius) {
            // Apply damage
            damageEnemy(oni, proj.damage, game, proj.type);
            proj.penetration--;
            proj.piercedOniIds.push(oni.id);

            // knockback away from projectile vector
            const kickMult = proj.type === "katana_slash" ? 22 : 6;
            const pLength = Math.sqrt(proj.vx * proj.vx + proj.vy * proj.vy) || 1;
            oni.x += (proj.vx / pLength) * kickMult;
            oni.y += (proj.vy / pLength) * kickMult;
          }
        });

        // Filter out dead Oni
        if (oni.hp <= 0) {
          onOniSlain(oni, game);
          return false;
        }

        return true;
      });
    };

    const damageEnemy = (oni: Enemy, damageAmount: number, game: typeof stateRef.current, source: string) => {
      // Check luck mallet for critical strike hit chance
      const mallet = game.totalActiveWeapons.find((w) => w.id === WeaponId.UCHIDE_MALLET);
      const isCrit = mallet && Math.random() < (0.1 + mallet.level * 0.05);
      let finalDmg = isCrit ? Math.floor(damageAmount * 2.0) : damageAmount;

      // 覚醒桃太郎状態ならすべての鬼を一撃で倒す
      if (isAwakened) {
        finalDmg = Math.max(finalDmg, oni.hp);
      }

      if (source === "bite") {
        oni.killedByDog = true;
      }

      oni.hp -= finalDmg;
      oni.flashUntil = game.gameTime + 130; // flash bright red for 130 milliseconds

      // SFX for contact
      if (Math.random() < 0.25) {
        audio.playOniDeath(); // light pop sound on contact
      }

      // Splat pink/yellow particles on hit
      spawnParticles(oni.x, oni.y, isCrit ? "#facc15" : "#fda4af", 4);
      spawnParticles(oni.x, oni.y - 12, isCrit ? "#facc15" : "#fff", 0, isCrit ? `${finalDmg} 爆! ` : `${finalDmg}`);
    };

    const triggerPlayerHit = (oni: Enemy, game: typeof stateRef.current) => {
      const p = game.player;

      // Handle dodge chance (Tabi Shoes)
      if (Math.random() < p.dodgeChance) {
        spawnParticles(p.x, p.y - 20, "#cbd5e1", 0, "見切り! (Dodge)", 12);
        p.iFrames = 30; // give short safe period
        audio.playShieldDeflect();
        return;
      }

      // Handle Tabi level 5 shockwave back dodge defense
      const tabi = game.totalActiveWeapons.find((w) => w.id === WeaponId.TABI);
      if (tabi && tabi.level === 5 && Math.random() < 0.45) {
        audio.playShieldDeflect();
        spawnParticles(p.x, p.y - 20, "#a78bfa", 12);
        spawnParticles(p.x, p.y - 20, "#a78bfa", 0, "風走の術！", 14);

        // Repel nearby Oni
        game.enemies.forEach((other) => {
          const dx = other.x - p.x;
          const dy = other.y - p.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 180) {
            other.hp -= 20;
            other.x += (dx / dist) * 70;
            other.y += (dy / dist) * 70;
          }
        });
        p.iFrames = 40;
        return;
      }

      // Apply damage
      if (!game.bonusStageActive) {
        game.hasTakenDamage = true;
      }
      p.hp = Math.max(0, p.hp - oni.damage);
      p.iFrames = 45; // 0.75 second invincibility frames
      audio.playPlayerHurt();

      // splat blood red sparkles on Momotaro
      spawnParticles(p.x, p.y, "#ef4444", 8);

      if (p.hp <= 0) {
        onPlayerDied(game);
      }
    };

    const updateGems = (game: typeof stateRef.current) => {
      const p = game.player;

      game.gems = game.gems.filter((gem) => {
        const dx = p.x - gem.x;
        const dy = p.y - gem.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        // Magnet trigger pull
        if (dist < p.magnetRange || gem.magnetized) {
          gem.magnetized = true;
          const pullSpeed = 6.0;
          gem.x += (dx / dist) * pullSpeed;
          gem.y += (dy / dist) * pullSpeed;
        }

        // On Collection overlapping
        if (dist < p.radius + 12) {
          if (gem.type === "xp") {
            // Give XP
            if (p.level < 100) {
              p.xp += gem.value;
              audio.playCoin();
              spawnParticles(gem.x, gem.y, "#22c55e", 4);

              // Level up checks
              if (p.xp >= p.xpToNextLevel) {
                triggerPlayerLevelUp(game);
              }
            } else {
              p.xp = p.xpToNextLevel;
              audio.playCoin();
              spawnParticles(gem.x, gem.y, "#ca8a04", 4);
            }
          } else if (gem.type === "coin") {
            // Give Gold
            const mallet = game.totalActiveWeapons.find((w) => w.id === WeaponId.UCHIDE_MALLET);
            const valueMult = mallet && mallet.level >= 4 ? 2 : 1;
            const val = gem.value * valueMult;

            p.coins += val;
            onAddCoin(val);

            audio.playCoin();
            // Yellow Koban particles
            spawnParticles(gem.x, gem.y, "#eab308", 4);
          } else if (gem.type === "peach") {
            // Heal 25% health!
            const heal = Math.floor(p.maxHp * 0.25);
            p.hp = Math.min(p.maxHp, p.hp + heal);
            audio.playHeal();
            spawnParticles(gem.x, gem.y, "#ec4899", 8);
            spawnParticles(p.x, p.y - 20, "#ec4899", 0, "🍑 体力回復!", 14);
          }
          return false;
        }
        return true;
      });
    };

    const triggerPlayerLevelUp = (game: typeof stateRef.current) => {
      if (game.bonusStageActive) {
        return; // ボーナスステージではレベルが上がらない
      }
      const p = game.player;
      if (p.level >= 100) {
        p.xp = p.xpToNextLevel;
        return;
      }
      p.xp -= p.xpToNextLevel;
      p.level += 1;
      p.xpToNextLevel = Math.floor(p.xpToNextLevel * 1.35) + 6;

      if (p.level >= 100) {
        p.xp = p.xpToNextLevel;
      }

      audio.playLevelUp();
      spawnParticles(p.x, p.y - 25, "#eab308", 12);
      spawnParticles(p.x, p.y - 30, "#eab308", 0, "✨ レベルアップ！ ✨", 16);

      // Trigger pause loop and selection
      isPausedRef.current = true;

      // Select upgrades choices
      const options = getUpgradeOptions(game.totalActiveWeapons);
      onLevelUp(options);
    };

    const updateParticles = (game: typeof stateRef.current) => {
      game.particles = game.particles.filter((part) => {
        part.x += part.vx;
        part.y += part.vy;
        part.lifetime++;

        // Fade out alpha opacity
        part.alpha = Math.max(0, 1.0 - part.lifetime / part.maxLifetime);

        return part.lifetime < part.maxLifetime;
      });
    };

    const onOniSlain = (oni: Enemy, game: typeof stateRef.current) => {
      const p = game.player;
      p.kills += 1;

      const isMagn = !!oni.killedByDog;

      // Special Bonus Stage Drop Override
      if (game.bonusStageActive) {
        if (oni.type === EnemyType.GOLD_ONI_LARGE) {
          // Large Gold Oni drops a motherlode of gold Koban coins (Jackpot!)
          const counts = 6 + Math.floor(Math.random() * 5); // 6 to 10 golden coin gems
          for (let i = 0; i < counts; i++) {
            game.gems.push({
              id: `gem_bonus_large_${Date.now()}_${Math.random()}_${i}`,
              x: oni.x + (Math.random() - 0.5) * 60,
              y: oni.y + (Math.random() - 0.5) * 60,
              value: 10, // premium gold value
              color: "#f59e0b", // deep warm precious amber gold
              type: "coin",
              magnetized: true, // auto magnet pull for extra joy!
            });
          }
          // Massive celebratory sparks!
          spawnParticles(oni.x, oni.y, "#fbbf24", 20);
          spawnParticles(oni.x, oni.y - 15, "#fbbf24", 0, "👑 伝説の千両鬼！大吉兆！ 👑", 16);
          audio.playVictory();
        } else {
          // Normal Golden Oni drops 1 gold coin
          game.gems.push({
            id: `gem_bonus_${Date.now()}_${Math.random()}`,
            x: oni.x,
            y: oni.y,
            value: 1,
            color: "#fbbf24",
            type: "coin",
            magnetized: isMagn,
          });
          spawnParticles(oni.x, oni.y, "#fbbf24", 3);
        }
        return; // Bypass normal item drop checks
      }

      // Spawning Koban (Coins) or Kibi Dango (XP Gems)
      const kobandropChance = oni.type === EnemyType.BLACK_ONI ? 0.35 : 0.08;
      const mallet = game.totalActiveWeapons.find((w) => w.id === WeaponId.UCHIDE_MALLET);
      const coinDropBonus = mallet ? (mallet.level * 0.15) : 0;
      const dropCoin = Math.random() < (kobandropChance + coinDropBonus);

      if (dropCoin) {
        game.gems.push({
          id: `gem_${Date.now()}_${Math.random()}`,
          x: oni.x,
          y: oni.y,
          value: oni.type === EnemyType.BOSS_URA ? 50 : 1, // coins added
          color: "#fbbf24", // gold Koban coin color
          type: "coin",
          magnetized: isMagn,
        });
      } else {
        // Standard Dango (XP) drop
        game.gems.push({
          id: `gem_${Date.now()}_${Math.random()}`,
          x: oni.x,
          y: oni.y,
          value: oni.xpValue,
          color: "#ffffff", // white dango dumpling
          type: "xp",
          magnetized: isMagn,
        });
      }

      // Special Glowing Oni chests drops OR Boss Ura drops
      if (oni.isGlowing && !oni.isBoss) {
        // glowing enemies drop treasure chests with a 4% probability (less than 5%)
        if (Math.random() < 0.04) {
          onOpenChest(0);
          audio.playVictory();
        }
      }

      // Special Boss / Elite chests drops
      if (oni.isBoss) {
        // Drop a high-quality Chest!
        onOpenChest(Math.floor(Math.random() * 80) + 120); // triggers roulette in Parent
        audio.playVictory();

        p.coins += 100;
        onAddCoin(100);

        // Drop multiple peaches to help heal!
        for (let i = 0; i < 3; i++) {
          game.gems.push({
            id: `peach_${Date.now()}_${i}`,
            x: oni.x + (Math.random() - 0.5) * 50,
            y: oni.y + (Math.random() - 0.5) * 50,
            value: 1,
            color: "#ec4899",
            type: "peach",
            magnetized: isMagn,
          });
        }
      } else if (!game.bonusStageActive && Math.random() < 0.003) {
        // Random normal health peach drop (Significantly reduced probability from 0.035 to 0.003)
        game.gems.push({
          id: `peach_${Date.now()}`,
          x: oni.x,
          y: oni.y,
          value: 1,
          color: "#ec4899", // bright peach pink
          type: "peach",
          magnetized: isMagn,
        });
      }
    };

    const onPlayerDied = (game: typeof stateRef.current) => {
      audio.stopBGM();
      audio.playGameOver();
      isPausedRef.current = true;
      onStateChange(GameState.GAME_OVER);

      const mins = Math.floor(game.gameTime / 60000);
      const secs = Math.floor((game.gameTime % 60000) / 1000);
      const timeStr = `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;

      onGameOver({
        kills: game.player.kills,
        coins: game.player.coins,
        time: timeStr,
        isVictory: false,
        level: game.player.level,
      });
    };

    // Checking Victory condition (e.g. killed the final Boss Ura (Warm))
    useEffect(() => {
      const interval = setInterval(() => {
        if (isPausedRef.current) return;

        const game = stateRef.current;
        // If 5 minutes survived AND Boss Ura is killed
        const bossAlive = game.enemies.some((oni) => oni.id === "ura_boss_final");
        const seconds = Math.floor(game.gameTime / 1000);

        // Victory Condition: Survive 2:00 (120s) or defeat Chief Ura
        if ((seconds >= 120 || (game.bossSpawned && !bossAlive)) && !game.bonusStageActive) {
          audio.stopBGM();
          audio.playVictory();
          isPausedRef.current = true;
          onStateChange(GameState.VICTORY);

          const mins = Math.floor(game.gameTime / 60000);
          const secs = Math.floor((game.gameTime % 60000) / 1000);
          const timeStr = `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;

          onGameOver({
            kills: game.player.kills,
            coins: game.player.coins,
            time: timeStr,
            isVictory: true,
            level: game.player.level,
          });
        }
      }, 1000);

      return () => clearInterval(interval);
    }, []);

    // --- High Fidelity Canvas Rendering ---
    const draw = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const game = stateRef.current;
      const p = game.player;

      // Clear Canvas
      ctx.fillStyle = "#1e293b"; // dark space slate
      ctx.fillRect(0, 0, dimensions.width, dimensions.height);

      // Draw standard traditional Tatami / grid flooring to assist with movement feel
      drawFlooring(ctx);

      // Draw dropping Koban coins & round Kibi Dango dumplings
      drawGems(ctx, game.gems);

      // Draw active player projectiles
      drawProjectiles(ctx, game.projectiles);

      // Draw the helpful animal companions (Shiba Inu, Monkey, Pheasant)
      drawCompanions(ctx, game.companions, game.totalActiveWeapons);

      // Draw active enemies (Oni) and Boss Ura
      drawEnemies(ctx, game.enemies, game.gameTime);

      // Draw Momotaro (The Player hero)
      drawPlayer(ctx, p);

      // Draw floating particles/text indicators
      drawParticles(ctx, game.particles);

      // Draw touch joysticks for mobile screens
      if (game.touch.active) {
        drawTouchControls(ctx, game.touch);
      }
    };

    const drawFlooring = (ctx: CanvasRenderingContext2D) => {
      // Clear with soft retro garden flooring background (#111113)
      ctx.fillStyle = "#111113";
      ctx.fillRect(0, 0, dimensions.width, dimensions.height);

      // Draw traditional staggered Japanese tatami mats (each block 120px * 60px)
      ctx.strokeStyle = "#1a1a1d"; // subtle tile seam
      ctx.lineWidth = 1.5;
      const tW = 120;
      const tH = 60;

      for (let x = -tW; x < dimensions.width + tW; x += tW) {
        for (let y = 0; y < dimensions.height + tH; y += tH) {
          // Stagger alternate columns for authentic tatami layout feel
          const offset = (Math.floor(y / tH) % 2) * (tW / 2);
          const px = x + offset;

          ctx.strokeRect(px, y, tW, tH);

          // Render subtle straw fibers (horizontal micro-dotted stitch rows) in light opacity
          ctx.strokeStyle = "#161619";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(px + 4, y + tH / 2);
          ctx.lineTo(px + tW - 4, y + tH / 2);
          ctx.stroke();
          ctx.strokeStyle = "#1a1a1d"; // restore
          ctx.lineWidth = 2;
        }
      }

      // Draw stylized pixelated traditional Japanese clouds in low opacity
      ctx.fillStyle = "rgba(253, 164, 182, 0.04)"; // Cherry pink clouds
      drawPixelCloud(ctx, 160, 110);
      drawPixelCloud(ctx, 720, 390);
    };

    const drawPixelCloud = (ctx: CanvasRenderingContext2D, x: number, y: number) => {
      const cloudBlocks = [
        [0, 1, 1, 1, 1, 0],
        [1, 1, 1, 1, 1, 1],
        [0, 1, 1, 1, 1, 0]
      ];
      const pS = 6;
      for (let r = 0; r < cloudBlocks.length; r++) {
        for (let c = 0; c < cloudBlocks[r].length; c++) {
          if (cloudBlocks[r][c] === 1) {
            ctx.fillRect(x + c * pS, y + r * pS, pS, pS);
          }
        }
      }
    };

    const drawPlayer = (ctx: CanvasRenderingContext2D, p: typeof stateRef.current.player) => {
      ctx.save();

      // Flashing opacity during invincibility frames
      if (p.iFrames > 0 && Math.floor(p.iFrames / 3) % 2 === 0) {
        ctx.globalAlpha = 0.355;
      }

      const px = p.x;
      const py = p.y;

      // Flip character sprite depending on facing angle
      const flipLeft = Math.cos(p.facingAngle) < 0;

      // Check if we are in Awakened state (all 3 companions owned)
      const totalWeapons = stateRef.current.totalActiveWeapons;
      const hasDog = totalWeapons.some((w) => w.id === WeaponId.SHIBA_INU);
      const hasMonkey = totalWeapons.some((w) => w.id === WeaponId.MONKEY);
      const hasPheasant = totalWeapons.some((w) => w.id === WeaponId.PHEASANT);
      const isAwakened = hasDog && hasMonkey && hasPheasant;

      if (isAwakened) {
        // Render shimmering gold aura around Momotaro
        ctx.save();
        ctx.shadowColor = "#f59e0b";
        ctx.shadowBlur = 20;
        ctx.fillStyle = "rgba(251, 191, 36, 0.22)";
        ctx.beginPath();
        ctx.arc(px, py, 24, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Radiating pulse ring
        const pulse = Math.abs(Math.sin(Date.now() / 200)) * 7;
        ctx.strokeStyle = "rgba(245, 158, 11, 0.7)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(px, py, 20 + pulse, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Render pixelated body of Momotaro (use golden palette if awakened)
      const activePalette = isAwakened ? PALETTE_MOMOTARO_AWAKEN : PALETTE_MOMOTARO;
      drawPixelMask(ctx, px, py, SPRITE_MOMOTARO, activePalette, 38, flipLeft);

      // Draw stylized pixel sword blade extended outwards
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(p.facingAngle);
      
      // Upgrade blade colors for Gold Momotaro
      ctx.fillStyle = isAwakened ? "#fef08a" : "#ffffff"; // gold blade or steel blade
      ctx.fillRect(8, 4, 14, 3);
      ctx.fillStyle = isAwakened ? "#ca8a04" : "#fbbf24"; // deep gold or golden guard
      ctx.fillRect(6, 3, 2, 5);
      ctx.fillStyle = isAwakened ? "#ef4444" : "#ef4444"; // red wrap
      ctx.fillRect(4, 4, 2, 3);

      ctx.restore();
      ctx.restore();
    };

    const drawCompanions = (
      ctx: CanvasRenderingContext2D,
      comps: typeof stateRef.current.companions,
      activeWeapons: WeaponState[]
    ) => {
      const hasDog = activeWeapons.some((w) => w.id === WeaponId.SHIBA_INU);
      const hasMonkey = activeWeapons.some((w) => w.id === WeaponId.MONKEY);
      const hasPheasant = activeWeapons.some((w) => w.id === WeaponId.PHEASANT);

      // 1. Shiba Inu (シロ)
      if (hasDog) {
        const flipLeft = Math.cos(comps.dog.angle) < 0;
        drawPixelMask(ctx, comps.dog.x, comps.dog.y, SPRITE_SHIBA, PALETTE_SHIBA, 26, flipLeft);
      }

      // 2. Monkey (キジ)
      if (hasMonkey) {
        const flipLeft = comps.monkey.angle ? Math.cos(comps.monkey.angle) < 0 : false;
        drawPixelMask(ctx, comps.monkey.x, comps.monkey.y, SPRITE_MONKEY, PALETTE_MONKEY, 24, flipLeft);
      }

      // 3. Pheasant (サクラ)
      if (hasPheasant) {
        const flipLeft = Math.cos(comps.pheasant.angle) < 0;
        drawPixelMask(ctx, comps.pheasant.x, comps.pheasant.y, SPRITE_PHEASANT, PALETTE_PHEASANT, 24, flipLeft);
      }
    };

    const drawEnemies = (ctx: CanvasRenderingContext2D, enemies: Enemy[], now: number) => {
      enemies.forEach((oni) => {
        ctx.save();

        const isFlashing = now <= oni.flashUntil;

        // Custom pixel size based on size hitbox
        const renderSize = oni.radius * 2 * 1.32;

        let sprite: string[] = SPRITE_RED_ONI;
        let palette: Record<string, string> = PALETTE_RED_ONI;

        if (oni.type === EnemyType.BLUE_ONI) {
          sprite = SPRITE_BLUE_ONI;
          palette = PALETTE_BLUE_ONI;
        } else if (oni.type === EnemyType.BLACK_ONI) {
          sprite = SPRITE_BLACK_ONI;
          palette = PALETTE_BLACK_ONI;
        } else if (oni.type === EnemyType.TENGU) {
          sprite = SPRITE_TENGU;
          palette = PALETTE_TENGU;
        } else if (oni.type === EnemyType.BOSS_URA) {
          sprite = SPRITE_BOSS_URA;
          palette = PALETTE_BOSS_URA;
        } else if (oni.type === EnemyType.GOLD_ONI || oni.type === EnemyType.GOLD_ONI_LARGE) {
          sprite = SPRITE_RED_ONI;
          palette = PALETTE_GOLD_ONI;
        }

        // Draw deep demonic energy halo around Boss Ura
        if (oni.isBoss) {
          ctx.strokeStyle = "rgba(167, 139, 250, 0.55)";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(oni.x, oni.y, oni.radius + 10, 0, Math.PI * 2);
          ctx.stroke();
        } else if (oni.isGlowing) {
          // Pulse glowing gold aura
          const pulse = 10 + Math.sin(now / 120) * 4;
          ctx.strokeStyle = "rgba(251, 191, 36, 0.8)";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(oni.x, oni.y, oni.radius + pulse, 0, Math.PI * 2);
          ctx.stroke();

          ctx.fillStyle = "rgba(251, 191, 36, 0.12)";
          ctx.beginPath();
          ctx.arc(oni.x, oni.y, oni.radius + pulse, 0, Math.PI * 2);
          ctx.fill();
        }

        // Hit flash logic
        if (isFlashing) {
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(oni.x, oni.y, oni.radius, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const flipLeft = oni.vx < 0;
          drawPixelMask(ctx, oni.x, oni.y, sprite, palette, renderSize, flipLeft);
        }

        // Draw spiked metal bat (Kanabo)
        ctx.save();
        ctx.translate(oni.x, oni.y);
        ctx.rotate(0.3 + Math.sin(now / 150) * 0.2);
        
        ctx.fillStyle = "#1e293b"; // dark steel handle
        ctx.fillRect(oni.radius * 0.5, -1, oni.radius * 1.1, 3);
        ctx.fillStyle = "#334155"; // spiked head
        ctx.fillRect(oni.radius * 0.8, -3, oni.radius * 0.8, 6);
        ctx.fillStyle = "#fbbf24"; // golden spikes
        ctx.fillRect(oni.radius * 1.0, -4, 2, 1);
        ctx.fillRect(oni.radius * 1.3, 3, 2, 1);
        
        ctx.restore();

        // Draw Boss HP panel
        if (oni.isBoss) {
          const barW = oni.radius * 2.2;
          const barH = 5;
          const barX = oni.x - barW / 2;
          const barY = oni.y - oni.radius - 24;

          // BG
          ctx.fillStyle = "rgba(0,0,0,0.7)";
          ctx.fillRect(barX, barY, barW, barH);
          // FG
          const pct = Math.max(0, oni.hp / oni.maxHp);
          ctx.fillStyle = "#ef4444";
          ctx.fillRect(barX, barY, barW * pct, barH);

          // Tag
          ctx.font = "bold 9px monospace";
          ctx.fillStyle = "#fecdd3";
          ctx.textAlign = "center";
          ctx.fillText("温羅 (URA)", oni.x, barY - 4);
        }

        // Draw Golden Oni info tags separately
        if (oni.type === EnemyType.GOLD_ONI) {
          ctx.font = "bold 9px sans-serif";
          ctx.fillStyle = "#fef08a";
          ctx.textAlign = "center";
          ctx.fillText("こがね鬼", oni.x, oni.y - oni.radius - 8);
        } else if (oni.type === EnemyType.GOLD_ONI_LARGE) {
          ctx.font = "bold 11px sans-serif";
          ctx.fillStyle = "#fbbf24";
          ctx.textAlign = "center";
          ctx.fillText("✨千両大鬼✨", oni.x, oni.y - oni.radius - 12);
        }

        ctx.restore();
      });
    };

    const drawProjectiles = (ctx: CanvasRenderingContext2D, projectiles: Projectile[]) => {
      projectiles.forEach((proj) => {
        ctx.save();

        if (proj.type === "katana_slash") {
          // Thick retro slash blocks representing swing vector
          ctx.strokeStyle = proj.color;
          ctx.lineWidth = 5;
          ctx.lineCap = "square";

          ctx.beginPath();
          const arcAng = 0.8;
          ctx.arc(
            proj.x,
            proj.y,
            proj.radius,
            (proj.angle || 0) - arcAng,
            (proj.angle || 0) + arcAng
          );
          ctx.stroke();

          // White pixelate blade center glow
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(
            proj.x,
            proj.y,
            proj.radius,
            (proj.angle || 0) - arcAng * 0.7,
            (proj.angle || 0) + arcAng * 0.7
          );
          ctx.stroke();

        } else if (proj.type === "shield_peach" || proj.type === "peach_pit") {
          // Render beautiful pixel-art orbiting peach
          drawPixelMask(ctx, proj.x, proj.y, SPRITE_PEACH, PALETTE_PEACH, proj.radius * 2.1);

        } else if (proj.type === "wind_gust") {
          // Pixel wind blocks forming rotating rectangles
          ctx.strokeStyle = proj.color;
          ctx.lineWidth = 2.5;
          ctx.strokeRect(proj.x - proj.radius / 2, proj.y - proj.radius / 2, proj.radius, proj.radius);
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 1;
          ctx.strokeRect(proj.x - proj.radius / 4, proj.y - proj.radius / 4, proj.radius / 2, proj.radius / 2);
        }

        ctx.restore();
      });
    };

    const drawGems = (ctx: CanvasRenderingContext2D, gems: Gem[]) => {
      gems.forEach((gem) => {
        ctx.save();

        if (gem.type === "coin") {
          drawPixelMask(ctx, gem.x, gem.y, SPRITE_KOBAN, PALETTE_KOBAN, 18);
        } else if (gem.type === "xp") {
          drawPixelMask(ctx, gem.x, gem.y, SPRITE_XP_DANGO, PALETTE_XP_DANGO, 16);
        } else if (gem.type === "peach") {
          drawPixelMask(ctx, gem.x, gem.y, SPRITE_PEACH, PALETTE_PEACH, 18);
        }

        ctx.restore();
      });
    };

    const drawParticles = (ctx: CanvasRenderingContext2D, particles: Particle[]) => {
      particles.forEach((p) => {
        ctx.save();
        ctx.globalAlpha = p.alpha;

        if (p.text) {
          // Render pixelated text markers using monospace font family
          ctx.font = `bold ${p.fontSize}px monospace`;
          ctx.fillStyle = p.color;
          ctx.textAlign = "center";
          ctx.strokeStyle = "#000000";
          ctx.lineWidth = 3.5;
          ctx.strokeText(p.text, p.x, p.y);
          ctx.fillText(p.text, p.x, p.y);
        } else {
          // Render retro square block sparks instead of vectors
          ctx.fillStyle = p.color;
          ctx.fillRect(p.x - p.radius, p.y - p.radius, p.radius * 2, p.radius * 2);
        }

        ctx.restore();
      });
    };

    const drawTouchControls = (
      ctx: CanvasRenderingContext2D,
      touch: typeof stateRef.current.touch
    ) => {
      ctx.save();
      ctx.lineWidth = 2;

      // Base flat octagonal ring
      ctx.strokeStyle = "rgba(255, 255, 255, 0.16)";
      ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
      ctx.beginPath();
      ctx.arc(touch.startX, touch.startY, 48, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Drag Puck
      ctx.fillStyle = "rgba(253, 164, 182, 0.6)"; 
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.5;
      ctx.beginPath();

      const dx = touch.currX - touch.startX;
      const dy = touch.currY - touch.startY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      let puckX = touch.currX;
      let puckY = touch.currY;
      if (dist > 40) {
        puckX = touch.startX + (dx / dist) * 40;
        puckY = touch.startY + (dy / dist) * 40;
      }

      ctx.arc(puckX, puckY, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.restore();
    };

    return (
      <div className="relative flex flex-col items-center select-none w-full max-w-full">
        {/* Border Traditional Japanese Rope (Shimenawa) style banner in high contrast responsive outer border */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-amber-500 rounded-t-xl" />
        <canvas
          id="momotaro_game_canvas"
          ref={canvasRef}
          width={dimensions.width}
          height={dimensions.height}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          className="border border-slate-700 bg-slate-900 rounded-xl overflow-hidden shadow-2xl touch-none cursor-crosshair w-full object-contain"
        />
        {/* Direct touch controls instruction hint */}
        <div className="flex sm:hidden mt-2 text-center text-[10px] text-slate-400 font-sans tracking-wide">
          画面上をドラッグしてお供と一緒に桃太郎を操作
        </div>
      </div>
    );
  }
);

GameCanvas.displayName = "GameCanvas";
export default GameCanvas;

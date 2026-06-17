/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { WeaponState, WeaponId } from "../types";
import { Footprints, Swords, Shield, Heart } from "lucide-react";

// Thematic ranking titles based on the current level
export function getPlayerRank(level: number): string {
  if (level < 5) return "Peach Infant";
  if (level < 10) return "Young Warrior";
  if (level < 15) return "Kibitsu Hero";
  if (level < 20) return "Oni Banisher";
  if (level < 30) return "General";
  return "Celestial Prince";
}

// Icon getter for weapons
export function getWeaponEmoji(id: WeaponId): string {
  switch (id) {
    case WeaponId.KATANA:
      return "⚔️";
    case WeaponId.SHIBA_INU:
      return "🐕";
    case WeaponId.MONKEY:
      return "🐒";
    case WeaponId.PHEASANT:
      return "🦅";
    case WeaponId.PEACH_SHIELD:
      return "🍑";
    case WeaponId.DANGO_BAG:
      return "🍡";
    case WeaponId.TABI:
      return "👟";
    case WeaponId.UCHIDE_MALLET:
      return "🔨";
    default:
      return "✨";
  }
}

interface HUDHeaderProps {
  level: number;
  xp: number;
  xpToNextLevel: number;
  kills: number;
  coins: number;
  survivalTime: string;
}

export function HUDHeader({
  level,
  xp,
  xpToNextLevel,
  kills,
  coins,
  survivalTime,
}: HUDHeaderProps) {
  const xpPercent = Math.min(100, Math.max(0, (xp / xpToNextLevel) * 100));

  return (
    <header className="w-full flex flex-col justify-center px-4 sm:px-8 py-3 bg-[#0d0d0d]/90 border border-[#2a2a2a]/40 rounded-t-xl select-none z-20 font-sans">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 items-center w-full mb-2.5">
        <div className="flex flex-col items-center sm:items-start text-center sm:text-left">
          <span className="text-[10px] uppercase tracking-wider text-[#666] font-semibold">PLAYER ACTIVE RANK</span>
          <span className="text-xs font-serif italic text-[#d4af37] font-bold tracking-wide mt-0.5 whitespace-nowrap">
            Lv.{level} — {getPlayerRank(level)}
          </span>
        </div>
        <div className="flex flex-col items-center">
          <span className="text-[10px] uppercase tracking-wider text-[#666] font-semibold">DEMONS SLAIN</span>
          <span className="text-base sm:text-lg font-serif italic text-red-500 font-bold tracking-wide mt-0.5">
            {kills.toLocaleString()}
          </span>
        </div>
        <div className="flex flex-col items-center">
          <span className="text-[10px] uppercase tracking-wider text-[#666] font-semibold">GOLD COINS</span>
          <span className="text-base sm:text-lg font-serif italic text-[#d4af37] font-bold tracking-wide mt-0.5">
            {coins.toLocaleString()}
          </span>
        </div>
        <div className="flex flex-col items-center sm:items-end text-center sm:text-right">
          <span className="text-[10px] uppercase tracking-wider text-[#666] font-semibold">SURVIVED TIME</span>
          <span className="text-base sm:text-lg font-serif tracking-wider text-white font-bold mt-0.5">
            {survivalTime}
          </span>
        </div>
      </div>
      
      {/* Golden Sophisticated Experience Bar */}
      <div className="w-full h-2 bg-[#121212] rounded-full overflow-hidden border border-[#262626] relative flex items-center">
        <div
          style={{ width: `${xpPercent}%` }}
          className="h-full bg-gradient-to-r from-[#d4af37] via-[#f5e093] to-[#d4af37] shadow-[0_0_8px_rgba(212,175,55,0.6)] transition-all duration-300"
        />
        <div className="absolute right-2 text-[8px] font-mono font-medium text-[#8a8a8a] uppercase tracking-widest pointer-events-none">
          XP: {xp}/{xpToNextLevel}
        </div>
      </div>
    </header>
  );
}

interface HUDFooterProps {
  hp: number;
  maxHp: number;
  activeWeapons: WeaponState[];
}

export function HUDFooter({ hp, maxHp, activeWeapons }: HUDFooterProps) {
  const hpPercent = Math.min(100, Math.max(0, (hp / maxHp) * 100));

  return (
    <footer className="w-full bg-[#0d0d0d] border-t border-[#1e1e1e] flex flex-col sm:flex-row items-center px-4 sm:px-8 py-3.5 gap-4 rounded-b-xl select-none">
      <div className="flex items-center gap-3 w-full sm:w-auto">
        <span className="text-[10px] uppercase text-[#666] tracking-widest font-semibold w-16 sm:w-20">
          EQUIPPED
        </span>
        <div className="flex gap-2.5 overflow-x-auto py-1 scrollbar-none">
          {activeWeapons.map((w) => (
            <div
              key={w.id}
              className="relative w-11 h-11 bg-[#141414] border border-[#2b2b2b] hover:border-[#d4af37] rounded flex items-center justify-center text-xl transition-all duration-200 group cursor-default shadow-md"
              title={`${w.jpName} (Lv.${w.level})`}
            >
              <span className="group-hover:scale-110 transition-transform">{getWeaponEmoji(w.id)}</span>
              <span className="absolute bottom-0 right-0.5 text-[8px] sm:text-[9px] font-bold font-serif italic text-[#d4af37]">
                L.{w.level}
              </span>
            </div>
          ))}

          {/* Empty slots for visual consistency */}
          {Array.from({ length: Math.max(0, 6 - activeWeapons.length) }).map((_, idx) => (
            <div
              key={`empty_${idx}`}
              className="w-11 h-11 bg-[#0f0f0f] border border-[#1a1a1a] border-dashed rounded flex items-center justify-center text-xs text-[#333] select-none"
            >
              •
            </div>
          ))}
        </div>
      </div>

      <div className="flex-grow hidden sm:block" />

      {/* Health Gauge Container */}
      <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-start mt-2 sm:mt-0">
        <div className="flex flex-col items-start sm:items-end">
          <span className="text-[10px] uppercase text-[#666] font-semibold tracking-wider flex items-center gap-1">
            <Heart className="w-3 h-3 text-red-500 fill-red-500/10" />
            HP GAUGE
          </span>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-xs font-mono font-bold text-slate-300">
              {hp}/{maxHp}
            </span>
            <div className="w-36 h-2.5 bg-[#141414] rounded-full overflow-hidden border border-red-950/40">
              <div
                style={{ width: `${hpPercent}%` }}
                className="h-full bg-gradient-to-r from-red-700 to-red-500 shadow-[0_0_8px_rgba(220,38,38,0.5)] transition-all duration-300"
              />
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

// Default export compatibility wrapper for any fallback pages
export default function HUD(props: HUDHeaderProps & HUDFooterProps) {
  return (
    <div className="w-full flex flex-col rounded-xl border border-[#2a2a2a] overflow-hidden shadow-2xl">
      <HUDHeader
        level={props.level}
        xp={props.xp}
        xpToNextLevel={props.xpToNextLevel}
        kills={props.kills}
        coins={props.coins}
        survivalTime={props.survivalTime}
      />
      <HUDFooter
        hp={props.hp}
        maxHp={props.maxHp}
        activeWeapons={props.activeWeapons}
      />
    </div>
  );
}

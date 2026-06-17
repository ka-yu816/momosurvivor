/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { RotateCcw, Swords, Calendar, Award, Coins, Sparkles } from "lucide-react";

interface GameOverScreenProps {
  kills: number;
  coins: number;
  time: string;
  isVictory: boolean;
  level: number;
  onRestart: () => void;
  onStartBonusStage: () => void;
}

export default function GameOverScreen({
  kills,
  coins,
  time,
  isVictory,
  level,
  onRestart,
  onStartBonusStage,
}: GameOverScreenProps) {
  return (
    <div
      id="game_over_screen"
      className="flex flex-col items-center justify-center p-6 sm:p-12 min-h-[500px] text-[#e0e0e0] bg-[#0c0c0c] border border-[#222] rounded-2xl shadow-[0_10px_50px_rgba(0,0,0,0.8)] max-w-xl mx-auto text-center relative overflow-hidden select-none"
    >
      {/* Background radial overlay */}
      <div className={`absolute top-0 left-0 w-full h-[3px] ${isVictory ? "bg-gradient-to-r from-[#d4af37] via-[#f7e4a1] to-[#d4af37]" : "bg-red-800"}`} />

      {/* Decorative Aura */}
      <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
        <div className={`absolute inset-0 bg-radial ${isVictory ? "from-[#d4af37]/10" : "from-red-950/20"} to-transparent`} />
      </div>

      {/* Header Stamp Badge */}
      <div className="z-10 mb-6 font-sans">
        {isVictory ? (
          <div className="space-y-4 animate-bounce-slow">
            <span className="inline-block px-4 py-1.5 bg-[#d4af37]/10 text-[#d4af37] font-mono text-[10px] tracking-widest font-bold rounded-full border border-[#d4af37]/30 uppercase">
              ✦ CONQUEROR OF ONIGASHIMA ✦
            </span>
            <h1 className="text-3xl sm:text-4xl font-serif font-bold text-transparent bg-clip-text bg-gradient-to-r from-[#d4af37] via-[#f7e4a1] to-[#d4af37] tracking-wider select-none drop-shadow-md whitespace-nowrap">
              VICTORY & PEACE
            </h1>
            <p className="text-xs sm:text-sm text-[#8a8a8a] max-w-sm mx-auto leading-relaxed">
              You successfully survived 5 minutes and defeated the fearsome Archdemon Lord &quot;Ura&quot;! Peace returns to the land!
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <span className="inline-block px-4 py-1.5 bg-red-950/40 text-red-400 font-mono text-[10px] tracking-widest font-bold rounded-full border border-red-900/30 uppercase">
              👹 DEFEATED IN BATTLE 👹
            </span>
            <h1 className="text-3xl sm:text-4xl font-serif font-bold text-red-500 tracking-wider select-none whitespace-nowrap">
              GAME OVER
            </h1>
            <p className="text-xs sm:text-sm text-[#8a8a8a] max-w-sm mx-auto leading-relaxed">
              Overwhelmed by the endless demonic horde... Refuel on magical Kibi Dango dumplings and try again!
            </p>
          </div>
        )}
      </div>

      {/* Statistics board card */}
      <div className="w-full max-w-md bg-[#111] border border-[#1f1f1f] rounded-xl p-5 mb-8 z-10 font-mono">
        {/* Score blocks */}
        <div className="grid grid-cols-2 gap-4">
          <div className="p-3 bg-[#141414] border border-[#222] rounded flex flex-col items-center">
            <Award className="w-4 h-4 text-[#d4af37] mb-1" />
            <span className="text-[8px] text-[#666] uppercase tracking-wider font-mono">LEVEL REACHED</span>
            <span className="text-lg font-serif font-bold text-white italic mt-1">Lv.{level}</span>
          </div>

          <div className="p-3 bg-[#141414] border border-[#222] rounded flex flex-col items-center">
            <Swords className="w-4 h-4 text-red-500 mb-1" />
            <span className="text-[8px] text-[#666] uppercase tracking-wider font-mono">TOTAL KILLS</span>
            <span className="text-lg font-serif font-bold text-white italic mt-1">{kills.toLocaleString()}</span>
          </div>

          <div className="p-3 bg-[#141414] border border-[#222] rounded flex flex-col items-center">
            <Coins className="w-4 h-4 text-[#d4af37] mb-1" />
            <span className="text-[8px] text-[#666] uppercase tracking-wider font-mono">GOLD COINS</span>
            <span className="text-lg font-serif font-bold text-[#d4af37] italic mt-1">{coins.toLocaleString()}</span>
          </div>

          <div className="p-3 bg-[#141414] border border-[#222] rounded flex flex-col items-center">
            <Calendar className="w-4 h-4 text-slate-400 mb-1" />
            <span className="text-[8px] text-[#666] uppercase tracking-wider font-mono">SURVIVED TIME</span>
            <span className="text-lg font-serif font-bold text-white italic mt-1">{time}</span>
          </div>
        </div>
      </div>

      {/* Lore commentary slogan */}
      <div className="text-xs text-[#8a8a8a] font-serif italic mb-8 max-w-xs leading-relaxed z-10 pointer-events-none">
        {isVictory ? (
          "\"Momotaro's ultimate courage and the bond with his animal companions will be sung as a epic legend for generations to come.\""
        ) : (
          "\"Fall seven times, stand up eight. Armed with magical Kibi Dango, return stronger and defeat the Oni!\""
        )}
      </div>

      {/* Retry and Bonus Action Buttons */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full max-w-md z-10">
        <button
          id="start_bonus_btn"
          onClick={onStartBonusStage}
          className="flex items-center justify-center gap-2 px-6 py-3.5 w-full bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 text-black hover:brightness-110 rounded-xl text-sm font-serif italic font-bold uppercase transition-all tracking-widest cursor-pointer shadow-[0_0_20px_rgba(251,191,36,0.61)] border-2 border-yellow-300 animate-pulse whitespace-nowrap"
        >
          <Sparkles className="w-4 h-4 shrink-0" />
          ボーナスステージへ突入！
        </button>

        <button
          id="restart_game_btn"
          onClick={onRestart}
          className="flex items-center justify-center gap-2 px-6 py-3.5 w-full bg-[#111] border-2 border-[#d4af37]/60 text-[#d4af37] hover:bg-[#d4af37] hover:text-black rounded-xl text-sm font-serif italic font-bold uppercase transition-all tracking-widest cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="w-4 h-4 shrink-0" />
          {isVictory ? "もう一度最初から" : "最初から再挑戦"}
        </button>
      </div>
    </div>
  );
}

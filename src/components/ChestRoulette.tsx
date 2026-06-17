/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Coins, Sparkles, AlertCircle, ArrowRight } from "lucide-react";
import { audio } from "../utils/audio";

interface ChestRouletteProps {
  coinsAdded: number; // random coins generated to give
  onClaim: () => void;
}

export default function ChestRoulette({ coinsAdded, onClaim }: ChestRouletteProps) {
  const [chestState, setChestState] = useState<"closed" | "opening" | "opened">("closed");
  const [tickerCoins, setTickerCoins] = useState(0);

  // Trigger ticker count up on open state selection
  useEffect(() => {
    if (chestState === "opened") {
      audio.playVictory();
      let curr = 0;
      const step = Math.ceil(coinsAdded / 30);
      const interval = setInterval(() => {
        curr += step;
        if (curr >= coinsAdded) {
          curr = coinsAdded;
          clearInterval(interval);
        }
        setTickerCoins(curr);
        audio.playCoin();
      }, 35);

      return () => clearInterval(interval);
    }
  }, [chestState, coinsAdded]);

  const handleOpenChest = () => {
    if (chestState === "closed") {
      setChestState("opening");
      setTimeout(() => {
        setChestState("opened");
      }, 800);
    }
  };

  return (
    <div
      id="chest_modal"
      className="absolute inset-0 bg-black/85 backdrop-blur-md flex flex-col justify-center items-center z-50 p-6 rounded-2xl select-none text-[#e0e0e0] text-center"
    >
      <div className="space-y-1.5 mb-6 animate-fade-in pointer-events-none">
        <span className="inline-flex items-center gap-1.5 bg-[#d4af37]/10 text-[#d4af37] font-mono text-[10px] sm:text-xs px-2.5 py-1 rounded-full border border-[#d4af37]/20 tracking-wider uppercase">
          <Sparkles className="w-3.5 h-3.5 text-[#d4af37]" />
          SPOILS OF BATTLE
        </span>
        <h2 className="text-2xl sm:text-3xl font-serif italic text-[#d4af37] tracking-wider uppercase">
          VICTORY CHEST UNLOCKED
        </h2>
        <p className="text-xs text-[#8a8a8a] max-w-sm mx-auto">
          Fallen Oni commanders left behind a heavy chest of golden Koban coins. Claim your treasure!
        </p>
      </div>

      {/* Main Interactive Chest Sprite Container */}
      <div className="relative w-64 h-64 sm:w-72 sm:h-72 flex items-center justify-center mb-8 bg-[#111] border border-[#2a2a2a] rounded-2xl p-4">
        {chestState === "closed" && (
          <button
            onClick={handleOpenChest}
            className="group flex flex-col items-center justify-center gap-4 transition-transform hover:scale-105 active:scale-95 cursor-pointer w-full h-full"
          >
            {/* Pulsing glow ring */}
            <div className="absolute inset-x-0 mx-auto w-36 h-36 rounded-full bg-[#d4af37]/5 blur-xl group-hover:bg-[#d4af37]/10 animate-pulse pointer-events-none" />
            <div className="text-8xl select-none animate-bounce-slow filter drop-shadow-[0_10px_20px_rgba(212,175,55,0.15)]">
              📦
            </div>
            <span className="px-5 py-2.5 bg-transparent border border-[#d4af37] hover:bg-[#d4af37] hover:text-black rounded text-xs font-mono font-bold tracking-widest text-[#d4af37] uppercase transition-all duration-300">
              Open Chest
            </span>
          </button>
        )}

        {chestState === "opening" && (
          <div className="flex flex-col items-center justify-center animate-pulse">
            <div className="text-7xl select-none animate-spin-slow text-[#d4af37]">
              ✨
            </div>
            <p className="text-xs font-mono font-bold text-[#d4af37] tracking-widest uppercase mt-4">
              Opening...
            </p>
          </div>
        )}

        {chestState === "opened" && (
          <div className="flex flex-col items-center justify-center animate-fade-in text-center space-y-4">
            {/* Opened and glowing Koban fountain */}
            <div className="absolute inset-x-0 mx-auto w-40 h-40 rounded-full bg-[#d4af37]/10 blur-2xl pointer-events-none" />
            <div className="text-7xl select-none filter drop-shadow-[0_10px_25px_rgba(212,175,55,0.3)]">
              💰
            </div>
            <div className="space-y-1">
              <span className="text-[9px] text-[#666] uppercase tracking-widest font-mono font-medium">
                Gold Obtained
              </span>
              <div className="flex items-center justify-center gap-2">
                <Coins className="w-6 h-6 text-[#d4af37] shrink-0" />
                <span className="text-3xl sm:text-4xl font-serif italic font-extrabold text-[#d4af37]">
                  +{tickerCoins}
                </span>
                <span className="text-[10px] font-mono text-[#8a8a8a] self-end mb-1 uppercase">Coins</span>
              </div>
            </div>
            <div className="flex flex-col gap-1">
              <span className="inline-block px-3 py-1 text-[11px] text-amber-300 bg-amber-500/10 rounded font-sans border border-amber-500/20 font-medium">
                ✦ 宝箱特典：さらに装備・お供のレベルアップ昇格が得られます！
              </span>
            </div>
          </div>
        )}
      </div>

      {chestState === "opened" && (
        <button
          id="claim_chest_btn"
          onClick={onClaim}
          className="flex items-center gap-2 bg-gradient-to-r from-amber-500 to-yellow-500 text-black hover:scale-[1.03] active:scale-[0.98] px-8 py-3 rounded font-serif font-bold italic shadow-[0_0_15px_rgba(245,158,11,0.4)] transition-all cursor-pointer tracking-wider text-sm uppercase font-extrabold"
        >
          報酬を獲得して強化へ進む
          <ArrowRight className="w-4 h-4 shrink-0" />
        </button>
      )}

      {chestState !== "opened" && (
        <div className="text-[10px] text-[#555] font-mono tracking-wider uppercase">
          KOBAN SHOWER AWAITS INSIDE THE BOSS CACHE
        </div>
      )}
    </div>
  );
}

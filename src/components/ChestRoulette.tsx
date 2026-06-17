/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Sparkles, ArrowRight } from "lucide-react";
import { audio } from "../utils/audio";

interface ChestRouletteProps {
  reward: {
    type: "xp" | "heal" | "dango";
    value: number;
    jpName: string;
    description: string;
  } | null;
  onClaim: () => void;
}

export default function ChestRoulette({ reward, onClaim }: ChestRouletteProps) {
  const [chestState, setChestState] = useState<"closed" | "opening" | "opened">("closed");

  useEffect(() => {
    if (chestState === "opened") {
      audio.playVictory();
    }
  }, [chestState]);

  const handleOpenChest = () => {
    if (chestState === "closed") {
      setChestState("opening");
      setTimeout(() => {
        setChestState("opened");
      }, 800);
    }
  };

  const getRewardIcon = () => {
    if (!reward) return "📦";
    if (reward.type === "xp") return "🍡";
    if (reward.type === "heal") return "🍑";
    return "🍘"; // 吉備団子
  };

  return (
    <div
      id="chest_modal"
      className="absolute inset-0 bg-black/90 backdrop-blur-md flex flex-col justify-center items-center z-50 p-6 rounded-2xl select-none text-[#e0e0e0] text-center animate-fade-in"
    >
      <div className="space-y-1.5 mb-6 pointer-events-none">
        <span className="inline-flex items-center gap-1.5 bg-[#d4af37]/10 text-[#d4af37] font-mono text-[10px] sm:text-xs px-2.5 py-1 rounded-full border border-[#d4af37]/20 tracking-wider uppercase">
          <Sparkles className="w-3.5 h-3.5 text-[#d4af37]" />
          戦利品の宝箱
        </span>
        <h2 className="text-2xl sm:text-3xl font-serif italic text-[#d4af37] tracking-wider uppercase">
          恩賞の宝箱を開放！
        </h2>
        <p className="text-xs text-[#8a8a8a] max-w-sm mx-auto">
          敗走した鬼の将が残した、秘められた恩賞の宝箱です。何が入っているでしょうか…？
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
            <div className="text-8xl select-none animate-bounce-slow filter drop-shadow-[0_10px_20px_rgba(212,175,55,0.15)] pointer-events-none">
              🎁
            </div>
            <span className="px-5 py-2.5 bg-transparent border border-[#d4af37] hover:bg-[#d4af37] hover:text-black rounded text-xs font-mono font-bold tracking-widest text-[#d4af37] uppercase transition-all duration-300">
              宝箱を開ける
            </span>
          </button>
        )}

        {chestState === "opening" && (
          <div className="flex flex-col items-center justify-center animate-pulse">
            <div className="text-7xl select-none animate-spin-slow text-[#d4af37]">
              ✨
            </div>
            <p className="text-xs font-mono font-bold text-[#d4af37] tracking-widest uppercase mt-4">
              開封中...
            </p>
          </div>
        )}

        {chestState === "opened" && reward && (
          <div className="flex flex-col items-center justify-center animate-fade-in text-center space-y-4">
            <div className="absolute inset-x-0 mx-auto w-40 h-40 rounded-full bg-[#d4af37]/10 blur-2xl pointer-events-none" />
            <div className="text-7xl select-none filter drop-shadow-[0_10px_25px_rgba(212,175,55,0.3)] animate-pulse">
              {getRewardIcon()}
            </div>
            <div className="space-y-1">
              <span className="text-[9px] text-[#666] uppercase tracking-widest font-mono font-medium">
                獲得した恩賞
              </span>
              <h3 className="text-lg sm:text-xl font-bold text-[#fbbf24] font-serif">
                {reward.jpName}
              </h3>
              <p className="text-xs text-[#b3b3b3] max-w-[220px] mx-auto pt-0.5 leading-relaxed font-sans">
                {reward.description}
              </p>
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
          恩賞を受け取る
          <ArrowRight className="w-4 h-4 shrink-0" />
        </button>
      )}

      {chestState !== "opened" && (
        <div className="text-[10px] text-[#555] font-mono tracking-wider uppercase">
          TALE OF MOMOTARO — SPECIAL REWARDS INSIDE
        </div>
      )}
    </div>
  );
}

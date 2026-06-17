/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { UpgradeOption, WeaponId, WeaponState } from "../types";
import { Sparkles, ArrowLeftRight, Check, X, ShieldAlert } from "lucide-react";

interface UpgradeScreenProps {
  options: UpgradeOption[];
  activeWeapons: WeaponState[];
  onSelectUpgrade: (option: UpgradeOption, replaceWeaponId?: WeaponId) => void;
}

export default function UpgradeScreen({ options, activeWeapons, onSelectUpgrade }: UpgradeScreenProps) {
  // Sub-stage for weapon replacement/swapping choice
  const [swappingTarget, setSwappingTarget] = useState<UpgradeOption | null>(null);
  // Whether to show slot vs swap choice helper (when slots < 6)
  const [showSlotChoice, setShowSlotChoice] = useState<boolean>(false);

  const getIcon = (type: UpgradeOption["iconType"]) => {
    switch (type) {
      case "katana":
        return <span className="text-3xl select-none">⚔️</span>;
      case "dog":
        return <span className="text-3xl select-none">🐕</span>;
      case "monkey":
        return <span className="text-3xl select-none">🐒</span>;
      case "bird":
        return <span className="text-3xl select-none">🐦</span>;
      case "shield":
        return <span className="text-3xl select-none">🍑</span>;
      case "dango":
        return <span className="text-3xl select-none">🍡</span>;
      case "shoe":
        return <span className="text-3xl select-none">👟</span>;
      case "mallet":
        return <span className="text-3xl select-none">🔨</span>;
      default:
        return <span className="text-3xl select-none">✨</span>;
    }
  };

  const getIconFromId = (id: WeaponId) => {
    switch (id) {
      case WeaponId.KATANA: return "⚔️";
      case WeaponId.SHIBA_INU: return "🐕";
      case WeaponId.MONKEY: return "🐒";
      case WeaponId.PHEASANT: return "🐦";
      case WeaponId.PEACH_SHIELD: return "🍑";
      case WeaponId.DANGO_BAG: return "🍡";
      case WeaponId.TABI: return "👟";
      case WeaponId.UCHIDE_MALLET: return "🔨";
      default: return "✨";
    }
  };

  const getRankName = (lvl: number) => {
    if (lvl === 1) return "新規獲得 (Lv.1)";
    if (lvl === 2) return "第二段階 (Lv.2)";
    if (lvl === 3) return "第三段階 (Lv.3)";
    if (lvl === 4) return "第四段階 (Lv.4)";
    return "🔥 極限進化 (MAX)";
  };

  // Click card action
  const handleCardClick = (opt: UpgradeOption) => {
    if (opt.isNew) {
      if (activeWeapons.length >= 6) {
        // Enforce replacement if active inventory is full
        setSwappingTarget(opt);
        setShowSlotChoice(false);
      } else {
        // Automatically equip directly to empty slot without replacement choice
        onSelectUpgrade(opt);
      }
    } else {
      // Direct levelling upgrade
      onSelectUpgrade(opt);
    }
  };

  // If player is in slot choice or weapon replacement mode
  if (swappingTarget) {
    return (
      <div
        id="upgrade_modal_swap"
        className="absolute inset-0 bg-black/90 backdrop-blur-md flex flex-col justify-center items-center z-50 p-4 sm:p-8 rounded-2xl select-none"
      >
        <div className="text-center space-y-2 mb-6 max-w-xl animate-fade-in">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#d4af37]/10 text-[#d4af37] font-mono text-[10px] sm:text-xs border border-[#d4af37]/20 tracking-[0.2em] uppercase font-bold">
            <ArrowLeftRight className="w-3.5 h-3.5 text-[#d4af37]" />
            装備の持ち替え・構成選択
          </span>
          <h2 className="text-xl sm:text-2xl font-serif text-[#d4af37] tracking-wide font-bold">
            {showSlotChoice ? "獲得方法の選択" : "どの装備と持ち替えますか？"}
          </h2>
          <p className="text-[10px] sm:text-xs uppercase tracking-widest text-[#888] font-sans">
            {showSlotChoice 
              ? "空きスロットにそのまま追加するか、既存の装備と入れ替えてください"
              : "現在装備している術から、新しい術に上書きするものを選択してください"}
          </p>
        </div>

        {/* Dual Panel Layout for Weapon Replacement */}
        <div className="flex flex-col lg:flex-row gap-6 items-center justify-center w-full max-w-3xl px-2">
          
          {/* New Weapon Preview */}
          <div className="flex flex-col items-center bg-[#181212] border border-red-950/40 p-6 rounded-lg text-center w-64 max-w-sm shadow-xl shrink-0">
            <span className="text-[10px] font-sans font-bold tracking-widest text-[#ef4444] px-2 py-0.5 bg-red-950/20 border border-red-900/30 rounded mb-3">
              新規獲得
            </span>
            <div className="w-14 h-14 bg-[#111] border border-red-950/50 flex items-center justify-center p-3 mb-3">
              {getIcon(swappingTarget.iconType)}
            </div>
            <h3 className="text-lg font-serif font-bold text-white mb-0.5">{swappingTarget.jpName}</h3>
            <p className="text-[10px] text-[#8a8a8a] font-mono tracking-widest uppercase mb-4">{swappingTarget.name}</p>
            <p className="text-xs text-[#aaa] leading-relaxed italic border-t border-[#2a1a1a] pt-3 px-1">
              {swappingTarget.description}
            </p>
          </div>

          {/* Action Choice Phase (Only if player has < 6 weapons and has empty slot) */}
          {showSlotChoice ? (
            <div className="flex flex-col gap-4 w-full sm:w-80 justify-center">
              <button
                onClick={() => onSelectUpgrade(swappingTarget)}
                className="flex items-center justify-between bg-gradient-to-r from-[#173e20] to-[#142f1b] hover:from-[#22572e] hover:to-[#1a3c23] border border-green-800/60 hover:border-green-500 p-4 rounded text-left transition-all duration-200 shadow-md group cursor-pointer"
              >
                <div>
                  <h4 className="text-sm font-bold text-green-300">空きスロットに追加する</h4>
                  <p className="text-[11px] text-[#aaa] mt-1 font-sans leading-relaxed">
                    現在の装備枠（現在 {activeWeapons.length}/6）の空きスロットにこの術をそのまま追加します。
                  </p>
                </div>
                <Check className="w-5 h-5 text-green-400 font-bold ml-2 shrink-0 group-hover:scale-110 transition-transform" />
              </button>
 
              <button
                onClick={() => setShowSlotChoice(false)}
                className="flex items-center justify-between bg-[#1b1b1b] hover:bg-[#252525] border border-[#333] hover:border-[#8a8a8a] p-4 rounded text-left transition-all duration-200 shadow-md group cursor-pointer"
              >
                <div>
                  <h4 className="text-sm font-bold text-[#e0e0e0]">既存の装備と入れ替える</h4>
                  <p className="text-[11px] text-[#8a8a8a] mt-1 font-sans leading-relaxed">
                    現在装備している術から1つを選択し、新しい術に上書きして入れ替えます。
                  </p>
                </div>
                <ArrowLeftRight className="w-5 h-5 text-[#8a8a8a] ml-2 shrink-0 group-hover:scale-110 transition-transform" />
              </button>
            </div>
          ) : (
            /* Active Inventory Selection Grid for Swap */
            <div className="flex flex-col gap-3 w-full">
              <div className="text-[11px] text-[#ef4444] font-semibold tracking-wider mb-1 flex items-center gap-1.5 justify-center lg:justify-start">
                <ShieldAlert className="w-4 h-4 text-[#ef4444]" />
                上書きする既存スロットの術を選択してください：
              </div>
              <div className="grid grid-cols-2 gap-3 max-h-[220px] overflow-y-auto pr-1">
                {activeWeapons.map((w) => (
                  <button
                    key={w.id}
                    onClick={() => onSelectUpgrade(swappingTarget, w.id)}
                    className="flex items-center gap-3 bg-[#131313] hover:bg-red-950/20 border border-[#262626] hover:border-[#ef4444] p-3 text-left transition-all duration-200 cursor-pointer rounded shadow group"
                  >
                    <div className="w-10 h-10 bg-[#0c0c0c] border border-[#1e1e1e] flex items-center justify-center text-xl shrink-0 group-hover:scale-105 transition-transform">
                      {getIconFromId(w.id)}
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-white group-hover:text-[#ef4444] transition-colors line-clamp-1">
                        {w.jpName}
                      </h4>
                      <p className="text-[9px] text-[#777] font-sans italic">
                        Lv.{w.level} ({w.name})
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Back / Close button */}
        <button
          onClick={() => {
            setSwappingTarget(null);
            setShowSlotChoice(false);
          }}
          className="mt-8 px-5 py-2 hover:bg-[#1a1a1a] border border-[#2d2d2d] hover:border-[#ef4444]/40 text-xs text-[#8a8a8a] hover:text-[#ef4444] tracking-wider transition-all duration-300 rounded flex items-center gap-1.5 cursor-pointer leading-none"
        >
          <X className="w-3.5 h-3.5" />
          選択肢へ戻る
        </button>
      </div>
    );
  }

  return (
    <div
      id="upgrade_modal"
      className="absolute inset-0 bg-black/85 backdrop-blur-md flex flex-col justify-center items-center z-50 p-4 sm:p-8 rounded-2xl select-none"
    >
      <div className="text-center space-y-1.5 mb-8 max-w-xl animate-fade-in">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#d4af37]/10 text-[#d4af37] text-[10px] sm:text-xs border border-[#d4af37]/20 tracking-wider font-bold">
          <Sparkles className="w-3.5 h-3.5 text-[#d4af37] animate-pulse" />
          吉備団子の恵み（神秘の祝福）
        </span>
        <h2 className="text-2xl sm:text-3xl font-serif text-[#d4af37] tracking-wide font-bold">
          秘術・更なる守護の選択
        </h2>
        <p className="text-[10px] sm:text-xs tracking-wider text-[#666] font-medium font-sans">
          進むべき道、新たなる力を選びなされ、桃太郎様
        </p>
      </div>

      {/* Upgrade Cards Layout */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 w-full max-w-4xl justify-center px-2">
        {options.map((opt, index) => {
          const isMax = opt.level === 5;
          const isRare = !!opt.isRare;
          return (
            <button
              key={`${opt.id}_${index}`}
              onClick={() => handleCardClick(opt)}
              className={`flex flex-col items-center p-6 text-center transition-all duration-300 cursor-pointer transform hover:scale-[1.03] active:scale-[0.98] group relative overflow-hidden flex-1 shadow-lg ${
                isRare 
                  ? "bg-gradient-to-b from-[#221405] to-[#110a02] border-2 border-amber-500 shadow-[0_0_18px_rgba(245,158,11,0.3)] hover:shadow-[0_0_28px_rgba(245,158,11,0.55)]" 
                  : "bg-[#161616] hover:bg-[#1b1b1b] border border-[#2d2d2d] hover:border-[#d4af37]"
              }`}
            >
              {/* Highlight flash line on top of active card */}
              <div className={`absolute top-0 left-0 w-full h-[2px] scale-x-0 group-hover:scale-x-100 transition-transform duration-300 ${isRare ? "bg-amber-400" : "bg-[#d4af37]"}`} />

              {/* Lvl and NEW badges */}
              <div className="absolute top-3 right-3 flex gap-1 font-sans items-center">
                {isRare && (
                  <span className="bg-gradient-to-r from-amber-500 to-yellow-300 text-black text-[8px] sm:text-[9.5px] font-bold tracking-widest px-2 py-0.5 rounded shadow-[0_0_10px_rgba(245,158,11,0.4)] animate-pulse shrink-0">
                    ★極レア★
                  </span>
                )}
                {opt.isNew ? (
                  <span className={`text-[8px] sm:text-[9px] font-bold tracking-wider px-2 py-0.5 rounded shrink-0 ${isRare ? "bg-amber-500/20 text-amber-300 border border-amber-500/30" : "bg-[#d4af37]/10 border border-[#d4af37]/40 text-[#d4af37]"}`}>
                    新規習得
                  </span>
                ) : (
                  <span className={`text-[8px] sm:text-[9px] font-bold tracking-wider px-2 py-0.5 rounded shrink-0 ${isMax ? "bg-amber-500 text-black animate-pulse" : isRare ? "bg-amber-500/20 text-amber-300 border border-amber-500/30" : "bg-[#111] border border-[#333] text-[#8a8a8a]"}`}>
                    能力強化
                  </span>
                )}
              </div>

              {/* Visual Icon frame */}
              <div className={`w-14 h-14 flex items-center justify-center p-3 mb-4.5 transition-all duration-300 ${
                isRare 
                  ? "bg-amber-950/40 border-2 border-amber-500/50 shadow-[0_0_10px_rgba(245,158,11,0.2)] group-hover:bg-amber-500/20" 
                  : "bg-[#111] border border-[#2a2a2a] group-hover:bg-[#d4af37]/10 group-hover:border-[#d4af37]/30"
              }`}>
                {getIcon(opt.iconType)}
              </div>

              {/* Japanese localized titles of weapon */}
              <h3 className={`text-lg font-serif font-bold group-hover:text-amber-400 transition-colors leading-snug ${isRare ? "text-amber-200" : "text-white"}`}>
                {opt.jpName}
              </h3>
              <p className={`text-[10px] font-mono font-semibold mt-1 uppercase tracking-widest ${isRare ? "text-amber-400/80" : "text-[#666]"}`}>
                {opt.name}
              </p>

              {/* Detailed specification bonus content */}
              <p className={`text-xs mt-4.5 leading-relaxed font-sans line-clamp-4 min-h-[3.5rem] whitespace-pre-line ${isRare ? "text-amber-100/90 font-medium" : "text-[#8a8a8a]"}`}>
                {opt.description}
              </p>

              {/* Rank and level designation at bottom */}
              <div className={`mt-auto pt-4.5 w-full border-t text-[10px] font-mono font-bold tracking-widest uppercase ${isRare ? "border-amber-500/20 text-amber-400" : "border-[#1f1f1f] text-[#d4af37]"}`}>
                {getRankName(opt.level)}
              </div>
            </button>
          );
        })}
      </div>

      <div className="mt-8 text-[11px] text-[#555] font-serif tracking-widest">
        — どれ一つ無駄な術なし お好みの業を選びなされ —
      </div>
    </div>
  );
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { UpgradeOption, WeaponId, WeaponState } from "../types";
import { Sparkles, ArrowLeftRight, Check, X, ShieldAlert, RefreshCw } from "lucide-react";

interface UpgradeScreenProps {
  options: UpgradeOption[];
  activeWeapons: WeaponState[];
  onSelectUpgrade: (option: UpgradeOption, replaceWeaponId?: WeaponId) => void;
  kibiDangoStock: number;
  onReroll: () => void;
}

export default function UpgradeScreen({
  options,
  activeWeapons,
  onSelectUpgrade,
  kibiDangoStock,
  onReroll,
}: UpgradeScreenProps) {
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
        className="absolute inset-0 bg-black/90 backdrop-blur-md flex flex-col justify-center items-center z-50 p-4 sm:p-8 rounded-2xl select-none animate-fade-in"
      >
        <div className="text-center space-y-2 mb-6 max-w-xl animate-fade-in">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#d4af37]/10 text-[#d4af37] font-mono text-[10px] sm:text-xs border border-[#d4af37]/20 tracking-[0.2em] uppercase font-bold">
            <ArrowLeftRight className="w-3.5 h-3.5 text-[#d4af37]" />
            装備の持ち替え・構成選択
          </span>
          <h2 className="text-xl sm:text-2xl font-serif text-[#d4af37] tracking-wide font-bold">
            {showSlotChoice ? "獲得方法の選択" : "どの装備と持ち替めますか？"}
          </h2>
          <p className="text-[10px] sm:text-xs uppercase tracking-widest text-[#888] font-sans leading-relaxed">
            すでに術スロット(最大6)が全て埋まっております。新しき術「{swappingTarget.jpName}」を修得するため、いずれかの既存の術を持ち替えて外す必要があります。
          </p>
        </div>

        {/* List of current Active inventory of user to choose to swap out */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 w-full max-w-2xl px-4 justify-center">
          {activeWeapons.map((weapon) => {
            return (
              <button
                key={weapon.id}
                onClick={() => onSelectUpgrade(swappingTarget, weapon.id)}
                className="flex flex-col items-center bg-[#181818]/90 hover:bg-red-950/20 hover:border-red-500/60 transition-all border border-[#2d2d2d] py-5 px-3 rounded-lg text-center transform hover:scale-[1.03] active:scale-[0.98] cursor-pointer group relative overflow-hidden"
              >
                {/* Delete cross hover glow indicator */}
                <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity p-1 text-red-500">
                  <X className="w-3 h-3" />
                </div>

                <div className="w-11 h-11 flex items-center justify-center bg-black/40 border border-[#333] mb-3 group-hover:border-red-500/40 text-2xl">
                  {getIconFromId(weapon.id)}
                </div>
                <h4 className="text-xs font-serif font-black text-rose-100">{weapon.jpName}</h4>
                <p className="text-[8px] font-mono font-medium text-slate-500 mt-0.5 uppercase tracking-wider">
                  Level {weapon.level}
                </p>

                <div className="mt-2.5 text-[8.5px] text-red-400 font-mono font-bold uppercase tracking-widest bg-red-900/10 px-2 py-0.5 rounded border border-red-950 opacity-0 group-hover:opacity-100 transition-all">
                  捨てる
                </div>
              </button>
            );
          })}
        </div>

        {/* Back and abort button */}
        <button
          onClick={() => setSwappingTarget(null)}
          className="mt-8 text-xs font-mono font-bold tracking-widest text-[#8a8a8a] border border-[#222] bg-[#0c0c0c] hover:bg-neutral-900 px-6 py-2.5 rounded transition-all cursor-pointer hover:text-white uppercase flex items-center gap-1.5"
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
        <h2 className="text-2xl sm:text-3xl font-serif text-[#d4af37] tracking-wide font-bold animate-fade-in">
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

      {/* 秘伝の吉備団子再抽選スロット */}
      <div className="mt-8 flex flex-col items-center gap-3 bg-[#111]/90 border border-[#222] rounded-xl px-6 py-4 max-w-sm w-full animate-fade-in shadow-inner">
        <div className="flex items-center gap-2.5">
          <span className="text-xs text-[#a0a0a0] font-bold tracking-wider font-sans">きび団子ストック（再抽選用）:</span>
          <div className="flex items-center gap-1.5">
            {[1, 2, 3].map((idx) => {
              const active = kibiDangoStock >= idx;
              return (
                <div
                  key={idx}
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-xs transition-all duration-300 shadow ${
                    active 
                      ? "bg-amber-500 border border-amber-400 scale-110 animate-pulse text-black" 
                      : "bg-[#181818] border border-[#2d2d2d] text-[#444]"
                  }`}
                  title={active ? "きび団子を所持しています" : "空スロット"}
                >
                  {active ? "🍡" : "×"}
                </div>
              );
            })}
          </div>
        </div>

        <button
          onClick={onReroll}
          disabled={kibiDangoStock <= 0}
          className={`flex items-center gap-2 px-5 py-2.5 rounded font-sans font-bold text-[11px] tracking-wider transition-all uppercase cursor-pointer w-full justify-center ${
            kibiDangoStock > 0
              ? "bg-gradient-to-r from-amber-600 to-yellow-500 hover:from-amber-500 hover:to-yellow-400 text-black shadow-[0_0_15px_rgba(245,158,11,0.35)] hover:scale-[1.02] active:scale-[0.98]"
              : "bg-[#161616] border border-[#2d2d2d] text-[#555] cursor-not-allowed"
          }`}
        >
          <RefreshCw className={`w-3.5 h-3.5 shrink-0 ${kibiDangoStock > 0 ? "animate-spin" : ""}`} />
          きび団子を消費して再抽選する ({kibiDangoStock}/3)
        </button>
      </div>

      <div className="mt-4 text-[10px] text-[#555] font-serif tracking-widest uppercase">
        — どれ一つ無駄な術なし お好みの業を選びなされ —
      </div>
    </div>
  );
}

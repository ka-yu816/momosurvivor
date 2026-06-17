/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { audio } from "../utils/audio";
import { Play, Volume2, VolumeX, Shield, Swords, Sparkles, Footprints } from "lucide-react";

interface StartScreenProps {
  onStartGame: () => void;
}

export default function StartScreen({ onStartGame }: StartScreenProps) {
  const [isMuted, setIsMuted] = useState(audio.getMutedState());

  const handleMuteToggle = () => {
    const muted = audio.toggleMute();
    setIsMuted(muted);
  };

  return (
    <div
      id="start_screen"
      className="flex flex-col items-center justify-center p-4 sm:p-6 md:p-8 min-h-[440px] md:min-h-[520px] text-[#e0e0e0] bg-[#0c0c0c] border border-[#222] rounded-2xl relative overflow-hidden shadow-[0_10px_50px_rgba(0,0,0,0.8)] max-w-4xl mx-auto selection:bg-[#d4af37] selection:text-black w-full"
    >
      {/* Decorative Traditional Japanese cloud-like background elements */}
      <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
        <div className="absolute top-10 left-10 w-32 h-32 rounded-full bg-[#d4af37]/20 blur-3xl" />
        <div className="absolute bottom-10 right-10 w-44 h-44 rounded-full bg-red-950/40 blur-3xl" />
      </div>

      {/* Traditional ornament divider */}
      <div className="absolute top-4 left-1/2 transform -translate-x-1/2 text-center text-[#d4af37] text-xs uppercase tracking-[0.4em] opacity-40 select-none pointer-events-none">
        ⚔️ 鬼ヶ島伝承 ⚔️
      </div>

      {/* Title logo block with elegant serif typography */}
      <div className="text-center z-10 space-y-2 sm:space-y-3 max-w-lg mb-4 sm:mb-6 uppercase">
        <span className="inline-block px-4 py-1.5 bg-[#d4af37]/10 text-[#d4af37] font-mono text-[10px] sm:text-xs rounded-full border border-[#d4af37]/30 tracking-widest">
          ✦ JAPANESE SURVIVAL ACTION ✦
        </span>
        <h1 className="text-2xl sm:text-4xl md:text-5xl font-serif font-bold tracking-widest text-[#d4af37] mb-2 select-none drop-shadow-[0_4px_12px_rgba(0,0,0,0.7)] whitespace-nowrap">
          MOMOTARO <span className="text-white">SURVIVOR</span>
        </h1>
        <p className="text-xs sm:text-sm text-[#8a8a8a] font-sans leading-relaxed tracking-wide normal-case">
          Become Momotaro and fight off waves of invading Oni demons.
          Unite with your loyal Shiba Inu, Monkey, and Pheasant companions to bring peace back to the land!
        </p>
      </div>

      {/* Main characters portfolio grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 w-full mb-8 z-10 max-w-3xl">
        <div className="p-4 rounded-xl bg-[#121212] border border-[#222] hover:border-[#d4af37]/30 transition-all duration-300 flex flex-col items-center text-center group">
          <div className="w-12 h-12 rounded-full bg-red-950/40 border border-red-900/30 flex items-center justify-center text-2xl mb-2.5 group-hover:scale-105 transition-transform">
            🍑
          </div>
          <span className="text-sm font-serif font-bold text-white group-hover:text-[#d4af37] transition-colors">桃太郎 (Master)</span>
          <span className="text-[10px] text-[#666] group-hover:text-[#8a8a8a] mt-1.5 px-1 leading-relaxed">
            前方へ鋭い桜色の斬撃。主人の基本攻撃。
          </span>
        </div>

        <div className="p-4 rounded-xl bg-[#121212] border border-[#222] hover:border-[#d4af37]/30 transition-all duration-300 flex flex-col items-center text-center group">
          <div className="w-12 h-12 rounded-full bg-amber-950/40 border border-amber-900/30 flex items-center justify-center text-2xl mb-2.5 group-hover:scale-105 transition-transform">
            🐕
          </div>
          <span className="text-sm font-serif font-bold text-white group-hover:text-[#d4af37] transition-colors">忠義の柴犬</span>
          <span className="text-[10px] text-[#666] group-hover:text-[#8a8a8a] mt-1.5 px-1 leading-relaxed">
            一番近い鬼に猛追し牙で噛みつくお供。
          </span>
        </div>

        <div className="p-4 rounded-xl bg-[#121212] border border-[#222] hover:border-[#d4af37]/30 transition-all duration-300 flex flex-col items-center text-center group">
          <div className="w-12 h-12 rounded-full bg-orange-950/40 border border-orange-900/30 flex items-center justify-center text-2xl mb-2.5 group-hover:scale-105 transition-transform">
            🐒
          </div>
          <span className="text-sm font-serif font-bold text-white group-hover:text-[#d4af37] transition-colors">温泉湯けむり猿</span>
          <span className="text-[10px] text-[#666] group-hover:text-[#8a8a8a] mt-1.5 px-1 leading-relaxed">
            ランダムの鬼へ熱い桃の種を投擲。
          </span>
        </div>

        <div className="p-4 rounded-xl bg-[#121212] border border-[#222] hover:border-[#d4af37]/30 transition-all duration-300 flex flex-col items-center text-center group">
          <div className="w-12 h-12 rounded-full bg-emerald-950/40 border border-emerald-900/30 flex items-center justify-center text-2xl mb-2.5 group-hover:scale-105 transition-transform">
            🦅
          </div>
          <span className="text-sm font-serif font-bold text-white group-hover:text-[#d4af37] transition-colors">疾風の青雉</span>
          <span className="text-[10px] text-[#666] group-hover:text-[#8a8a8a] mt-1.5 px-1 leading-relaxed">
            主人の周りを高速旋回し風刃で斬る。
          </span>
        </div>
      </div>

      {/* Control guidelines */}
      <div className="w-full max-w-2xl bg-black/40 border border-[#1e1e1e] rounded-xl p-3 sm:p-4 mb-4 sm:mb-6 text-center z-10">
        <h3 className="text-xs font-semibold text-[#8a8a8a] uppercase tracking-[0.2em] mb-2 flex items-center justify-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-[#d4af37]" />
          操作方法 (Controls)
        </h3>
        <p className="text-xs text-[#8a8a8a] leading-relaxed">
          キーボード： <span className="font-mono bg-[#141414] border border-[#2a2a2a] px-2 py-0.5 rounded text-[#d4af37] mx-0.5">W, A, S, D</span> または <span className="font-mono bg-[#141414] border border-[#2a2a2a] px-2 py-0.5 rounded text-[#d4af37] mx-0.5">矢印キー</span> で移動。
          <br className="hidden sm:block" />
          タッチ操作： 画面をドラッグ・スワイプしてバーチャルポインターで移動。
          <span className="text-slate-400 block sm:inline sm:ml-2">※ 攻撃はすべて自動でおこなわれます！</span>
        </p>
      </div>

      {/* Bottom control hub (Play button, Sound settings toggle) */}
      <div className="flex flex-col sm:flex-row gap-4 w-full justify-center items-center z-10 max-w-md">
        <button
          id="btn_play_now"
          onClick={() => {
            // Wake Up Audio Context
            audio.playLevelUp();
            onStartGame();
          }}
          className="flex items-center justify-center gap-2 px-10 py-3.5 w-full sm:w-auto bg-transparent border-2 border-[#d4af37] text-[#d4af37] hover:bg-[#d4af37] hover:text-black hover:scale-[1.02] active:scale-[0.98] text-base font-serif font-bold italic rounded-xl shadow-lg transition-all cursor-pointer tracking-widest uppercase"
        >
          <Play className="w-4 h-4 fill-current shrink-0" />
          いざ、鬼ヶ島征伐へ！
        </button>

        <button
          id="btn_mute_toggle"
          onClick={handleMuteToggle}
          className="flex items-center justify-center gap-2 px-6 py-3.5 w-full sm:w-auto bg-[#141414] hover:bg-[#1a1a1a] text-[#8a8a8a] hover:text-white text-xs font-semibold rounded-xl border border-[#222] transform active:scale-[0.97] transition-all cursor-pointer"
        >
          {isMuted ? (
            <>
              <VolumeX className="w-4 h-4 text-red-500" />
              音：静音
            </>
          ) : (
            <>
              <Volume2 className="w-4 h-4 text-[#d4af37]" />
              音：奏楽あり
            </>
          )}
        </button>
      </div>

      <div className="mt-4 sm:mt-6 text-[10px] text-[#555] font-mono tracking-wider select-none uppercase">
        Ver 1.0.0 — SURVIVE 5 MINUTES AND CONQUER BOSS ONI &quot;URA&quot;
      </div>
    </div>
  );
}

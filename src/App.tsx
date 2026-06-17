/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from "react";
import { GameState, WeaponState, WeaponId, UpgradeOption } from "./types";
import { INITIAL_WEAPONS, WEAPON_METADATA_MAP, getUpgradeOptions } from "./utils/gameData";
import GameCanvas, { GameCanvasHandle } from "./components/GameCanvas";
import { HUDHeader, HUDFooter } from "./components/HUD";
import StartScreen from "./components/StartScreen";
import UpgradeScreen from "./components/UpgradeScreen";
import ChestRoulette from "./components/ChestRoulette";
import GameOverScreen from "./components/GameOverScreen";
import { Sparkles, Trophy, Skull } from "lucide-react";
import { audio } from "./utils/audio";

export default function App() {
  const [state, setState] = useState<GameState>(GameState.START);
  const [activeWeapons, setActiveWeapons] = useState<WeaponState[]>(INITIAL_WEAPONS);
  const [chestCoinsEarned, setChestCoinsEarned] = useState(0);
  const [upgradeChoices, setUpgradeChoices] = useState<UpgradeOption[]>([]);

  // 桃太郎のカスタムステート
  const [kibiDangoStock, setKibiDangoStock] = useState<number>(0);
  const [isAwakened, setIsAwakened] = useState<boolean>(false);
  const [showPersonaCutIn, setShowPersonaCutIn] = useState<boolean>(false);
  const [chestReward, setChestReward] = useState<{
    type: "xp" | "heal" | "dango";
    value: number;
    jpName: string;
    description: string;
  } | null>(null);

  // Direct stats state to sync React HUD variables
  const [stats, setStats] = useState({
    hp: 100,
    maxHp: 100,
    level: 1,
    xp: 0,
    xpToNextLevel: 10,
    kills: 0,
    coins: 0,
    time: "00:00"
  });

  const [transitionPhase, setTransitionPhase] = useState<"idle" | "fadeout" | "fadein">("idle");

  // Cached summary statistics for Game Over Screen
  const [finalStats, setFinalStats] = useState({
    kills: 0,
    coins: 0,
    time: "00:00",
    isVictory: false,
    level: 1
  });

  const canvasHandleRef = useRef<GameCanvasHandle | null>(null);

  // Dynamically hide scrollbars on viewport during active gameplay phases to maximize focus and alignment
  React.useEffect(() => {
    const isGameplay = state === GameState.PLAYING || state === GameState.UPGRADE || state === GameState.CHEST || state === GameState.BONUS;
    if (isGameplay) {
      document.documentElement.style.overflow = "hidden";
      document.body.style.overflow = "hidden";
    } else {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
    }
    return () => {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
    };
  }, [state]);

  // Restart trigger
  const triggerStart = () => {
    setActiveWeapons([
      {
        id: WeaponId.KATANA,
        level: 1,
        name: "Peach Katana",
        jpName: "桃の宝刀 (桃斬り)",
        description: "桃太郎の基本攻撃。前方へ鋭い斬撃を放ち、敵を退けます。",
        lastFired: 0,
        cooldown: 1200,
        damage: 18,
      }
    ]);
    setStats({
      hp: 100,
      maxHp: 100,
      level: 1,
      xp: 0,
      xpToNextLevel: 10,
      kills: 0,
      coins: 0,
      time: "00:00"
    });
    setKibiDangoStock(0);
    setIsAwakened(false);
    setShowPersonaCutIn(false);
    setChestReward(null);
    setState(GameState.PLAYING);

    // Give requestAnimationFrame delta tick time to mount DOM element before reboot call
    setTimeout(() => {
      canvasHandleRef.current?.restartGame();
    }, 50);
  };

  // Upgrades management
  const handleLevelUpChoices = (options: UpgradeOption[]) => {
    setUpgradeChoices(options);
    setState(GameState.UPGRADE);
  };

  const handleSelectUpgrade = (choice: UpgradeOption, replaceWeaponId?: WeaponId) => {
    let list = [...activeWeapons];

    if (replaceWeaponId) {
      // Find index of weapon to replace
      const replaceIdx = list.findIndex((w) => w.id === replaceWeaponId);
      if (replaceIdx !== -1) {
        const meta = WEAPON_METADATA_MAP[choice.id];
        const details = meta.levels[0];
        const isRare = !!choice.isRare;
        list[replaceIdx] = {
          id: choice.id,
          level: 1,
          name: isRare ? `★Rare★ ${meta.name}` : meta.name,
          jpName: isRare ? `✨極・${meta.jpName}` : meta.jpName,
          description: details.description,
          lastFired: 0,
          cooldown: isRare ? Math.floor(details.cooldown * 0.8) : details.cooldown,
          damage: isRare ? Math.floor(details.damage * 1.4) : details.damage,
          isRare: isRare,
        };
      }
    } else {
      const existingIdx = list.findIndex((w) => w.id === choice.id);

      if (existingIdx === -1) {
        // Purchase level 1 weapon
        const meta = WEAPON_METADATA_MAP[choice.id];
        const details = meta.levels[0];
        const isRare = !!choice.isRare;
        list.push({
          id: choice.id,
          level: 1,
          name: isRare ? `★Rare★ ${meta.name}` : meta.name,
          jpName: isRare ? `✨極・${meta.jpName}` : meta.jpName,
          description: details.description,
          lastFired: 0,
          cooldown: isRare ? Math.floor(details.cooldown * 0.8) : details.cooldown,
          damage: isRare ? Math.floor(details.damage * 1.4) : details.damage,
          isRare: isRare,
        });
      } else {
        // Increment Level
        const existing = list[existingIdx];
        const nextLevel = existing.level + 1;
        const meta = WEAPON_METADATA_MAP[choice.id];
        const details = meta.levels[nextLevel - 1];
        const isRare = existing.isRare || !!choice.isRare;

        list[existingIdx] = {
          ...existing,
          level: nextLevel,
          name: isRare ? `★Rare★ ${meta.name}` : meta.name,
          jpName: isRare ? `✨極・${meta.jpName}` : meta.jpName,
          description: details.description,
          cooldown: isRare ? Math.floor(details.cooldown * 0.8) : details.cooldown,
          damage: isRare ? Math.floor(details.damage * 1.4) : details.damage,
          isRare: isRare,
        };
      }
    }

    setActiveWeapons(list);

    // お供が3匹すべて揃っているかチェックし、初めて揃った場合は桃太郎覚醒
    const hasDog = list.some((w) => w.id === WeaponId.SHIBA_INU);
    const hasMonkey = list.some((w) => w.id === WeaponId.MONKEY);
    const hasPheasant = list.some((w) => w.id === WeaponId.PHEASANT);

    if (hasDog && hasMonkey && hasPheasant && !isAwakened) {
      setIsAwakened(true);
      setShowPersonaCutIn(true);
    }

    setState(GameState.PLAYING);

    // Call Canvas to apply stats triggers
    setTimeout(() => {
      canvasHandleRef.current?.applyUpgrade(choice.id);
    }, 20);
  };

  // きび団子による選択肢再抽選
  const handleDangoReroll = () => {
    if (kibiDangoStock <= 0) return;
    setKibiDangoStock((prev) => Math.max(0, prev - 1));
    const newOptions = getUpgradeOptions(activeWeapons);
    setUpgradeChoices(newOptions);
    audio.playCoin();
  };

  // Coins chest opening
  const handleOpenChest = (coinsAddedBefore: number) => {
    const r = Math.random();
    let reward;
    if (r < 0.40) {
      reward = {
        type: "xp" as const,
        value: 120,
        jpName: "修練の団子徳用包み (経験値+120)",
        description: "旅路を進めるための豊かな経験が宿り、お供との絆を深めます。"
      };
    } else if (r < 0.70) {
      reward = {
        type: "heal" as const,
        value: 50,
        jpName: "無病息災の神桃 (HP50%回復)",
        description: "一口かじればみずみずしい桃香が広がり、体力が半分回復します。"
      };
    } else {
      reward = {
        type: "dango" as const,
        value: 1,
        jpName: "秘伝の吉備団子 (再選択ストック+1)",
        description: "レベルアップのお供を選ぶ際、消費して新しい選択肢に引き直すことができます(最大3つ所持可能)。"
      };
    }
    setChestReward(reward);
    setState(GameState.CHEST);
  };

  const handleClaimChestCoins = () => {
    if (chestReward) {
      if (chestReward.type === "xp") {
        canvasHandleRef.current?.addXp(chestReward.value);
      } else if (chestReward.type === "heal") {
        canvasHandleRef.current?.healPlayer(50); // HP 50% recovery
      } else if (chestReward.type === "dango") {
        setKibiDangoStock((prev) => Math.min(3, prev + 1));
      }
    }
    setState(GameState.PLAYING);
  };

  // Game over summaries mapping
  const handleGameOverStats = (scores: typeof finalStats) => {
    setFinalStats(scores);
  };

  // トリガー：暗転してからボーナスステージへ突入する
  const triggerBonusStage = () => {
    // 1. 黒画面フェードアウト起動
    setTransitionPhase("fadeout");
    audio.playCoin(); // テンションを上げる小判音

    // 2. 800ms（完全に黒くなった瞬間）に状態を BONUS に切り替え、極お供&武器をセット
    setTimeout(() => {
      setIsAwakened(true);
      setKibiDangoStock(3);
      
      // アイテムやレベルなどのステータスはそのまま維持し、HPのみ全回復させ、時間を 00:00 にリセット
      setStats((prev) => ({
        ...prev,
        hp: prev.maxHp,
        time: "00:00"
      }));

      setState(GameState.BONUS);

      // Canvas側のボーナス初期化を叩く
      setTimeout(() => {
        canvasHandleRef.current?.startBonusStage();
      }, 50);

      // フェードイン移行
      setTransitionPhase("fadein");

      // さらに800ms後に transitionPhase をアイドルに戻す
      setTimeout(() => {
        setTransitionPhase("idle");
      }, 800);
    }, 800);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-[#e0e0e0] flex flex-col p-4 sm:p-6 font-sans antialiased selection:bg-[#d4af37] selection:text-black relative">
      {/* Background Texture/Grid */}
      <div className="absolute inset-0 opacity-[0.05] pointer-events-none" style={{ backgroundImage: "radial-gradient(#888 1px, transparent 1px)", backgroundSize: "32px 32px" }}></div>

      {/* Decorative Traditional Japanese cloud and cherry blossom style background rail banner */}
      {(state === GameState.START || state === GameState.GAME_OVER || state === GameState.VICTORY) && (
        <header className="w-full max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 pb-4 mb-3 border-b border-[#222] select-none z-10 animate-fade-in">
          <div className="flex flex-col sm:flex-row items-center gap-3 text-center sm:text-left">
            <div className="w-9 h-9 rounded-full bg-gradient-to-r from-red-800 to-[#d4af37] flex items-center justify-center text-md font-bold text-white shadow-[0_0_15px_rgba(212,175,55,0.2)] animate-pulse mx-auto sm:mx-0">
              🍑
            </div>
            <div>
              <h1 className="text-xl font-serif font-bold tracking-wider text-white flex flex-col sm:flex-row items-center gap-2">
                MOMOTARO SURVIVOR
                <span className="text-[9px] uppercase font-mono px-2 py-0.5 bg-[#d4af37]/10 text-[#d4af37] border border-[#d4af37]/30 rounded">
                  PEACH TRIAL
                </span>
              </h1>
              <p className="text-[10px] uppercase tracking-widest text-[#666] font-medium mt-0.5">
                Defeat the demonic Oni horde with your loyal companions
              </p>
            </div>
          </div>

          <div className="flex items-center gap-5 text-[11px] uppercase tracking-wider font-mono text-[#8a8a8a] justify-center sm:justify-start">
            <span className="flex items-center gap-1.5">
              <Trophy className="w-3.5 h-3.5 text-[#d4af37]" />
              GOAL: 5:00 MINUTES
            </span>
            <span className="flex items-center gap-1.5">
              <Skull className="w-3.5 h-3.5 text-red-500 animate-pulse" />
              BOSS: DEMON LORD URA
            </span>
          </div>
        </header>
      )}

      {/* Main router stage */}
      <main className="flex-grow flex flex-col justify-center py-2 sm:py-4 select-none z-10">
        {state === GameState.START && (
          <StartScreen onStartGame={triggerStart} />
        )}

        {/* Active hot loop HUD + Canvas combo */}
        {(state === GameState.PLAYING || state === GameState.UPGRADE || state === GameState.CHEST || state === GameState.BONUS) && (
          <div className="w-full flex flex-col gap-0.5 relative max-w-4xl mx-auto rounded-xl overflow-hidden border border-[#1e1e1e] bg-[#0c0c0c] shadow-2xl shadow-black/80">
            {/* Top Sophisticated HUD Header */}
            <HUDHeader
              level={stats.level}
              xp={stats.xp}
              xpToNextLevel={stats.xpToNextLevel}
              kills={stats.kills}
              coins={stats.coins}
              survivalTime={stats.time}
            />

            {/* Graphics engine Canvas nested elegantly inside */}
            <div className="w-full relative overflow-hidden bg-black/60 border-y border-[#181818]">
              <GameCanvas
                ref={canvasHandleRef}
                isPaused={(state !== GameState.PLAYING && state !== GameState.BONUS) || showPersonaCutIn}
                isAwakened={isAwakened}
                activeWeapons={activeWeapons}
                onLevelUp={handleLevelUpChoices}
                onOpenChest={handleOpenChest}
                onGameOver={handleGameOverStats}
                onAddCoin={(amount) => {
                  setStats((prev) => ({ ...prev, coins: prev.coins + amount }));
                }}
                onStateChange={setState}
                onStatsUpdate={(newStats) => {
                  setStats((prev) => ({
                    ...prev,
                    hp: newStats.hp,
                    maxHp: newStats.maxHp,
                    level: newStats.level,
                    xp: newStats.xp,
                    xpToNextLevel: newStats.xpToNextLevel,
                    kills: newStats.kills,
                    coins: newStats.coins,
                    time: newStats.time
                  }));
                }}
              />

              {/* Interactive modals that overlay canvas to halt gameticks temporarily */}
              {state === GameState.UPGRADE && (
                <UpgradeScreen
                  options={upgradeChoices}
                  activeWeapons={activeWeapons}
                  onSelectUpgrade={handleSelectUpgrade}
                  kibiDangoStock={kibiDangoStock}
                  onReroll={handleDangoReroll}
                />
              )}

              {state === GameState.CHEST && (
                <ChestRoulette
                  reward={chestReward}
                  onClaim={handleClaimChestCoins}
                />
              )}

              {/* Persona 5R Style Awakened Cut-In Overlay */}
              <PersonaCutIn
                active={showPersonaCutIn}
                onClose={() => setShowPersonaCutIn(false)}
              />
            </div>

            {/* Sophisticated HUDFooter with HP and Items slots */}
            <HUDFooter
              hp={stats.hp}
              maxHp={stats.maxHp}
              activeWeapons={activeWeapons}
            />
          </div>
        )}

        {/* Ending stats report */}
        {(state === GameState.GAME_OVER || state === GameState.VICTORY) && (
          <GameOverScreen
            kills={finalStats.kills}
            coins={finalStats.coins}
            time={finalStats.time}
            isVictory={finalStats.isVictory}
            level={finalStats.level}
            onRestart={triggerStart}
            onStartBonusStage={triggerBonusStage}
          />
        )}
      </main>

      {/* Aesthetic layout footer credentials */}
      {(state === GameState.START || state === GameState.GAME_OVER || state === GameState.VICTORY) && (
        <footer className="w-full text-center text-[10px] text-slate-500 font-mono py-4 mt-6 border-t border-[#1e1e1e] select-none z-10 animate-fade-in font-sans">
          <div>© 2026 MOMOTARO SURVIVOR PRODUCTION COMMITTEE — HIGH PERFORMANCE HTML5 CANVAS ENGINE</div>
          <div className="text-[9px] text-[#666] mt-0.5 uppercase tracking-widest">WASD / Arrow Keys or Drag to Move | Weapons fire automatically</div>
        </footer>
      )}

      {/* 暗転エフェクト（ぼーなすすてーじ突入用） */}
      {transitionPhase !== "idle" && (
        <div 
          id="transition_overlay"
          className={`fixed inset-0 z-[999] flex flex-col items-center justify-center bg-black transition-opacity duration-700 pointer-events-none ${
            transitionPhase === "fadeout" ? "opacity-100" : "opacity-0"
          }`}
        >
          {/* 黄金の文字と雲が暗転中に浮かぶ風流な演出 */}
          {transitionPhase === "fadeout" && (
            <div className="text-center flex flex-col gap-4 items-center animate-fade-in select-none">
              <div className="w-16 h-16 rounded-full bg-gradient-to-r from-yellow-500 to-amber-400 flex items-center justify-center text-3xl shadow-[0_0_20px_rgba(251,191,36,0.61)] border-2 border-white animate-spin-slow">
                🍑
              </div>
              <div>
                <div className="text-[#d4af37] font-serif italic text-3xl sm:text-4xl font-bold tracking-[0.25em] drop-shadow-[0_0_15px_rgba(212,175,55,0.8)]">
                  💰 黄金の鬼ヶ島 💰
                </div>
                <div className="text-[10px] sm:text-xs uppercase tracking-widest text-[#8a8a8a] font-mono mt-3">
                  Entering Special Wealth Bonus Stage
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

interface PersonaCutInProps {
  active: boolean;
  onClose: () => void;
}

function PersonaCutIn({ active, onClose }: PersonaCutInProps) {
  useEffect(() => {
    if (active) {
      audio.playVictory();
      const timer = setTimeout(() => {
        onClose();
      }, 1400); // Speed up the cut-in slightly to 1400ms
      return () => clearTimeout(timer);
    }
  }, [active, onClose]);

  if (!active) return null;

  return (
    <div className="absolute inset-0 z-[100] flex items-center justify-center overflow-hidden bg-black/60 select-none animate-fade-in">
      {/* Stripe slashes skew line-art background */}
      <div className="absolute inset-0 bg-[#e11d48] origin-left skew-y-[-11deg] scale-y-[0.24] translate-y-[-10%] shadow-[0_0_80px_rgba(225,29,72,0.95)] border-y-8 border-yellow-300 animate-[p5-slide-left_0.35s_ease-out_forwards] z-10" />
      <div className="absolute inset-0 bg-neutral-900 origin-right skew-y-[-11deg] scale-y-[0.26] translate-y-[-5%] shadow-2xl animate-[p5-slide-right_0.4s_ease-out_forwards] z-0" />
      <div className="absolute inset-0 skew-y-[-11deg] bg-[linear-gradient(90deg,transparent_20%,rgba(0,0,0,0.85)_40%,#ef4444_50%,rgba(0,0,0,0.85)_60%,transparent_80%)] scale-y-[0.24] translate-y-[-10%] animate-[p5-streak_1.8s_linear_infinite] z-12 pointer-events-none" />

      {/* Extreme eye-pop slot box */}
      <div className="absolute w-[300px] sm:w-[450px] h-[100px] sm:h-[120px] skew-x-[-12deg] bg-black border-4 border-yellow-300 shadow-[0_0_50px_rgba(251,191,36,0.61)] z-20 flex flex-col items-center justify-center animate-[p5-eye-pop_0.4s_cubic-bezier(0.175,0.885,0.32,1.275)_forwards] translate-y-[-8%]">
        <div className="absolute inset-0 bg-[linear-gradient(45deg,#222_25%,transparent_25%),linear-gradient(-45deg,#222_25%,transparent_25%)] bg-[size:10px_10px] opacity-25" />
        
        <div className="relative font-bold text-yellow-300 text-2xl sm:text-3xl font-serif tracking-[0.2em] italic flex flex-col justify-center items-center gap-1 z-30">
          <div className="flex gap-2 sm:gap-4 items-center justify-center">
            <span className="text-red-500 text-3xl sm:text-4xl font-extrabold select-none animate-pulse">✨</span>
            <span className="text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] whitespace-nowrap">桃太郎・覚醒</span>
            <span className="text-red-500 text-3xl sm:text-4xl font-extrabold select-none animate-pulse">✨</span>
          </div>
          <span className="text-[9px] sm:text-[11px] font-mono tracking-[0.3em] font-medium text-yellow-400 uppercase select-none">
            - THE AWAKENED GOLD -
          </span>
        </div>
      </div>

      <div className="absolute top-[34%] left-[8%] sm:left-[15%] text-white font-black italic tracking-widest text-sm sm:text-lg font-serif skew-x-[-15deg] z-25 opacity-0 animate-[p5-callout-1_0.5s_0.25s_ease-out_forwards]">
        三匹のしもべが集いし時、
      </div>
      <div className="absolute bottom-[38%] right-[8%] sm:right-[15%] text-[#fbbf24] font-black italic tracking-widest text-sm sm:text-lg font-serif skew-x-[-15deg] z-25 opacity-0 animate-[p5-callout-2_0.5s_0.4s_ease-out_forwards]">
        比類なき黄金の力、今ここに目覚める！
      </div>

      <style>{`
        @keyframes p5-slide-left {
          0% { transform: scale-y(0) skewY(-11deg) translateX(-100%); }
          100% { transform: scale-y(0.24) skewY(-11deg) translateX(0); }
        }
        @keyframes p5-slide-right {
          0% { transform: scale-y(0) skewY(-11deg) translateX(100%); }
          100% { transform: scale-y(0.26) skewY(-11deg) translateX(0); }
        }
        @keyframes p5-eye-pop {
          0% { transform: scale(0.1) rotate(-15deg) translateY(-8%); opacity: 0; }
          70% { transform: scale(1.15) rotate(3deg) translateY(-8%); }
          100% { transform: scale(1.0) rotate(0deg) translateY(-8%); opacity: 1; }
        }
        @keyframes p5-streak {
          0% { background-position: -800px 0; }
          100% { background-position: 800px 0; }
        }
        @keyframes p5-callout-1 {
          0% { transform: skewX(-15deg) translateX(-50px); opacity: 0; }
          100% { transform: skewX(-15deg) translateX(0); opacity: 1; }
        }
        @keyframes p5-callout-2 {
          0% { transform: skewX(-15deg) translateX(50px); opacity: 0; }
          100% { transform: skewX(-15deg) translateX(0); opacity: 1; }
        }
      `}</style>
    </div>
  );
}


/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from "react";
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
    const isGameplay = state === GameState.PLAYING || state === GameState.UPGRADE || state === GameState.CHEST;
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
    setState(GameState.PLAYING);

    // Call Canvas to apply stats triggers
    setTimeout(() => {
      canvasHandleRef.current?.applyUpgrade(choice.id);
    }, 20);
  };

  // Coins chest opening
  const handleOpenChest = (coinsAdded: number) => {
    setChestCoinsEarned(coinsAdded);
    setState(GameState.CHEST);
  };

  const handleClaimChestCoins = () => {
    canvasHandleRef.current?.claimBonusReward(chestCoinsEarned);
    const options = getUpgradeOptions(activeWeapons);
    if (options.length > 0) {
      setUpgradeChoices(options);
      setState(GameState.UPGRADE);
    } else {
      setState(GameState.PLAYING);
    }
  };

  // Game over summaries mapping
  const handleGameOverStats = (scores: typeof finalStats) => {
    setFinalStats(scores);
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
        {(state === GameState.PLAYING || state === GameState.UPGRADE || state === GameState.CHEST) && (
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
                isPaused={state !== GameState.PLAYING}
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
                />
              )}

              {state === GameState.CHEST && (
                <ChestRoulette
                  coinsAdded={chestCoinsEarned}
                  onClaim={handleClaimChestCoins}
                />
              )}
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
          />
        )}
      </main>

      {/* Aesthetic layout footer credentials */}
      {(state === GameState.START || state === GameState.GAME_OVER || state === GameState.VICTORY) && (
        <footer className="w-full text-center text-[10px] text-slate-500 font-mono py-4 mt-6 border-t border-[#1e1e1e] select-none z-10 animate-fade-in">
          <div>© 2026 MOMOTARO SURVIVOR PRODUCTION COMMITTEE — HIGH PERFORMANCE HTML5 CANVAS ENGINE</div>
          <div className="text-[9px] text-[#666] mt-0.5 uppercase tracking-widest">WASD / Arrow Keys or Drag to Move | Weapons fire automatically</div>
        </footer>
      )}
    </div>
  );
}


/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { WeaponId, WeaponState, UpgradeOption } from "../types";

export const INITIAL_WEAPONS: WeaponState[] = [
  {
    id: WeaponId.KATANA,
    level: 1,
    name: "Peach Katana",
    jpName: "桃の宝刀 (桃斬り)",
    description: "桃太郎の基本攻撃。前方へ鋭い斬撃を放ち、敵を退けます。",
    lastFired: 0,
    cooldown: 1200, // 1.2s
    damage: 18,
  }
];

export interface WeaponMetadata {
  id: WeaponId;
  name: string;
  jpName: string;
  iconType: UpgradeOption["iconType"];
  levels: {
    description: string;
    cooldown: number;
    damage: number;
    perLevelBonus: string;
  }[];
}

export const WEAPON_METADATA_MAP: Record<WeaponId, WeaponMetadata> = {
  [WeaponId.KATANA]: {
    id: WeaponId.KATANA,
    name: "Peach Katana",
    jpName: "桃の宝刀",
    iconType: "katana",
    levels: [
      { description: "前方に桃色の斬撃を繰り出します。", cooldown: 1200, damage: 18, perLevelBonus: "新規獲得" },
      { description: "攻撃速度が上昇し、ダメージが増加します。", cooldown: 1000, damage: 25, perLevelBonus: "攻撃速度+15%、ダメージ+35%" },
      { description: "斬撃が巨大化し、ノックバック距離が伸びます。", cooldown: 900, damage: 32, perLevelBonus: "攻撃範囲+30%、ダメージ+28%" },
      { description: "前後両方向に桃色の斬撃を放つようになります。", cooldown: 800, damage: 45, perLevelBonus: "全方位斬撃、ダメージ+40%" },
      { description: "極限進化：桃刃の乱舞。周囲全方向に超高速で桜色の巨大斬撃を放ちます。", cooldown: 650, damage: 62, perLevelBonus: "極限桜斬撃、クールダウン大幅短縮" }
    ]
  },
  [WeaponId.SHIBA_INU]: {
    id: WeaponId.SHIBA_INU,
    name: "Loyal Shiba Inu",
    jpName: "忠義の柴犬 (お供)",
    iconType: "dog",
    levels: [
      { description: "お供の柴犬を召喚！一番近い鬼に突撃し、噛みつき攻撃を浴びせます。", cooldown: 2500, damage: 25, perLevelBonus: "お供召喚" },
      { description: "柴犬の移動速度が上がり、噛みつきのダメージが増加します。", cooldown: 2200, damage: 35, perLevelBonus: "突撃速度+25%、ダメージ+40%" },
      { description: "噛みつき攻撃が噛み砕きになり、周囲の敵も巻き込む範囲攻撃になります。", cooldown: 1900, damage: 50, perLevelBonus: "範囲攻撃化、ダメージ+42%" },
      { description: "頼もしい2匹目の柴犬を召喚し、交互に連続突撃します。", cooldown: 1600, damage: 60, perLevelBonus: "柴犬2匹召喚、連鎖攻撃" },
      { description: "極限進化：黄金の疾風神犬。黄金の輝きを放ちながら、凄まじい威力の突撃を連発します。", cooldown: 1300, damage: 85, perLevelBonus: "黄金疾風神犬、威力極大化" }
    ]
  },
  [WeaponId.MONKEY]: {
    id: WeaponId.MONKEY,
    name: "温泉湯けむり猿",
    jpName: "隠密の温泉猿 (お供)",
    iconType: "monkey",
    levels: [
      { description: "お供の温泉猿を召喚！ランダムな敵に高熱の桃の種（弾）を投げつけます。", cooldown: 1500, damage: 15, perLevelBonus: "お供召喚" },
      { description: "投擲速度が上がり、種が敵を1体貫通するようになります。", cooldown: 1200, damage: 22, perLevelBonus: "貫通+1、攻撃速度+20%" },
      { description: "一度に2方向へ同時に種を投げつけるようになります。", cooldown: 1000, damage: 30, perLevelBonus: "同時投射数2、ダメージ+35%" },
      { description: "種が着弾時に爆発し、熱湯スプラッシュダメージを与えます。", cooldown: 900, damage: 45, perLevelBonus: "爆発攻撃化、ダメージ+50%" },
      { description: "極限進化：噴火火山大猿。巨大な溶岩きびだんごを投げ、画面中の鬼を炎上させます。", cooldown: 700, damage: 70, perLevelBonus: "溶岩団子、超広範囲炎上" }
    ]
  },
  [WeaponId.PHEASANT]: {
    id: WeaponId.PHEASANT,
    name: "Gale Pheasant",
    jpName: "疾風の青雉 (お供)",
    iconType: "bird",
    levels: [
      { description: "お供の青雉を召喚！主人の周りを旋回し、触れた敵を切り裂きます。", cooldown: 4000, damage: 12, perLevelBonus: "お供召喚" },
      { description: "青雉の旋回半径と飛行速度が上昇します。", cooldown: 3600, damage: 18, perLevelBonus: "旋回速度+30%、範囲拡大" },
      { description: "突っ切る時にカマイタチの竜巻を発生させ、近くの敵を吸い込みます。", cooldown: 3200, damage: 26, perLevelBonus: "吸引竜巻発生、ダメージ+45%" },
      { description: "さらに強力なカッター旋風を纏い、敵を無限に貫通します。", cooldown: 2800, damage: 38, perLevelBonus: "無限貫通、弾幕拡大" },
      { description: "極限進化：鳳凰・緑風天。青雉が美しき不死鳥のごとき姿となり、広大な竜巻で一掃します。", cooldown: 2200, damage: 55, perLevelBonus: "不死鳥覚醒、巨大竜巻多段ヒット" }
    ]
  },
  [WeaponId.PEACH_SHIELD]: {
    id: WeaponId.PEACH_SHIELD,
    name: "Peach Barrier",
    jpName: "吉備の桃盾 (バリア)",
    iconType: "shield",
    levels: [
      { description: "周囲を回転する結界の桃を1個召喚。接触した敵にダメージと極小ノックバックを与えます。", cooldown: 0, damage: 10, perLevelBonus: "桃盾1召喚" },
      { description: "桃の数が2個に増え、回転速度がアップします。", cooldown: 0, damage: 15, perLevelBonus: "桃盾2個、速度+20%" },
      { description: "桃が巨大化し、邪気を払うオーラを放ちます。", cooldown: 0, damage: 22, perLevelBonus: "盾サイズ+35%、ダメージ+45%" },
      { description: "桃の数が3個になり、鉄壁の守りとなります。", cooldown: 0, damage: 30, perLevelBonus: "桃盾3個化" },
      { description: "極限進化：神木大社・守護結界。黄金の桃4個が輝き、近づいた鬼を瞬時に神聖な光で焼き払います。", cooldown: 0, damage: 45, perLevelBonus: "黄金桃4個、最大防御陣" }
    ]
  },
  [WeaponId.DANGO_BAG]: {
    id: WeaponId.DANGO_BAG,
    name: "Dango Bag",
    jpName: "きびだんごの大袋",
    iconType: "dango",
    levels: [
      { description: "大量のきびだんごを携帯。吸引範囲（経験値・アイテム引き寄せ）が30%増加します。", cooldown: 0, damage: 0, perLevelBonus: "吸引+30%" },
      { description: "体力が3秒ごとに1自動回復するようになります。", cooldown: 0, damage: 0, perLevelBonus: "秒間回復追加、吸引+20%" },
      { description: "吸引範囲がさらに50%増加し、遠くの団子が飛び出します。", cooldown: 0, damage: 0, perLevelBonus: "吸引+50%、移動速度+5%" },
      { description: "自動回復量が2倍(3秒ごとに2回復)になります。", cooldown: 0, damage: 0, perLevelBonus: "秒間回復+100%" },
      { description: "極限進化：不死鳥の団子茶屋。お腹がいっぱいになり最大体力が+50増加し、常時リジェネが超強化します。", cooldown: 0, damage: 0, perLevelBonus: "最大HP+50、自動回復大幅強化、吸引+100%" }
    ]
  },
  [WeaponId.TABI]: {
    id: WeaponId.TABI,
    name: "Godspeed Tabi",
    jpName: "神速の足袋 (速度)",
    iconType: "shoe",
    levels: [
      { description: "軽やかな足袋を履くことで、移動速度が15%上昇します。", cooldown: 0, damage: 0, perLevelBonus: "スピード+15%" },
      { description: "敵の攻撃を避ける身のこなしを習得：回避率が10%付与されます。", cooldown: 0, damage: 0, perLevelBonus: "回避率+10%" },
      { description: "移動速度がさらに15%上昇（計+30%）します。", cooldown: 0, damage: 0, perLevelBonus: "スピード+15%" },
      { description: "回避率がさらに10%増加（計+20%）します。", cooldown: 0, damage: 0, perLevelBonus: "回避率+10%" },
      { description: "極限進化：そよ風の縮地法。敵にぶつかった際に、確率で周囲の全ての鬼を弾き飛ばしダメージを与えます。", cooldown: 0, damage: 0, perLevelBonus: "スピード+20%、衝撃波返し習得" }
    ]
  },
  [WeaponId.UCHIDE_MALLET]: {
    id: WeaponId.UCHIDE_MALLET,
    name: "Luck Mallet",
    jpName: "御宝の小槌 (幸運)",
    iconType: "mallet",
    levels: [
      { description: "打ち出の小槌。小判の出現率と全ダメージが5%上昇します。", cooldown: 0, damage: 0, perLevelBonus: "ダメージ+5%、運気上昇" },
      { description: "倒した鬼の小判ドロップ率が15%上昇します。", cooldown: 0, damage: 0, perLevelBonus: "小判ドロップ+15%" },
      { description: "すべての武器のクリティカルヒット率が10%上昇します。", cooldown: 0, damage: 0, perLevelBonus: "会心率+10%、ダメージ+5%" },
      { description: "小判ドロップ率がさらに20%上昇し、コイン価値が2倍になります。", cooldown: 0, damage: 0, perLevelBonus: "収益2倍、小判ドロップ+20%" },
      { description: "極限進化：一獲千金・七福大尽。クリティカル時に画面中の鬼に黄金の雨が降り注ぎ、確率でコインに変えます。", cooldown: 0, damage: 0, perLevelBonus: "黄金の雷、全武器ダメージ+15%" }
    ]
  }
};

/**
 * Returns a list of random potential upgrades for the player to select.
 * It will look at existing weapons, and decide if they should be upgraded (up to level 5max)
 * or if a new weapon should be unlocked.
 */
export function getUpgradeOptions(currentWeapons: WeaponState[]): UpgradeOption[] {
  const options: UpgradeOption[] = [];

  // Iterate over all possible weapon IDs
  const allWeaponIds = Object.values(WeaponId);

  allWeaponIds.forEach((id) => {
    const existing = currentWeapons.find((w) => w.id === id);
    const meta = WEAPON_METADATA_MAP[id];

    if (!existing) {
      // テストプレイ中のため、お供(犬、猿、キジ)の出現率制限を解除（お供の排出確率100%）
      // Available to purchase (Level 1)
      const isRare = Math.random() < 0.05;
      options.push({
        id,
        name: isRare ? `★Rare★ ${meta.name}` : meta.name,
        jpName: isRare ? `✨極・${meta.jpName}` : meta.jpName,
        description: isRare 
          ? `【★極上・レア特典★ 攻撃効果+40% ＆ 充填速度+20%！】\n${meta.levels[0].description}`
          : meta.levels[0].description,
        level: 1,
        isNew: true,
        iconType: meta.iconType,
        isRare: isRare
      });
    } else if (existing.level < 5) {
      // テストプレイ中のため、お供(犬、猿、キジ)の出現率制限を解除
      // Available to upgrade (Level + 1)
      const nextLevel = existing.level + 1;
      const isRare = Math.random() < 0.05;
      options.push({
        id,
        name: isRare ? `★Rare★ ${meta.name}` : meta.name,
        jpName: isRare ? `✨極・${meta.jpName}` : meta.jpName,
        description: isRare 
          ? `【★極上・レア特典★ 攻撃効果+40% ＆ 充填速度+20%！】\n${meta.levels[nextLevel - 1].description}`
          : meta.levels[nextLevel - 1].description,
        level: nextLevel,
        isNew: false,
        iconType: meta.iconType,
        isRare: isRare
      });
    }
  });

  // テストプレイ用：犬、猿、キジを最優先で出現させる（出現率100%）
  const prioritized = options.filter(
    (opt) =>
      opt.id === WeaponId.SHIBA_INU ||
      opt.id === WeaponId.MONKEY ||
      opt.id === WeaponId.PHEASANT
  );
  const others = options.filter(
    (opt) =>
      opt.id !== WeaponId.SHIBA_INU &&
      opt.id !== WeaponId.MONKEY &&
      opt.id !== WeaponId.PHEASANT
  );

  const shuffledPri = prioritized.sort(() => 0.5 - Math.random());
  const shuffledOthers = others.sort(() => 0.5 - Math.random());

  const combined = [...shuffledPri, ...shuffledOthers];
  return combined.slice(0, 3);
}

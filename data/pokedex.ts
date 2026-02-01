
import { Pokemon, Type, Stats } from '../types';

// Compressed format to save space while including hundreds of Pokemon
export interface SpeciesData {
  id: number;
  n: string; // Name (CN + EN)
  t: [Type, Type | Type.None]; // Types
  b: [number, number, number, number, number, number]; // Base Stats: HP, Atk, Def, SpA, SpD, Spe
  a: string[]; // Abilities
  w?: number; // Weight in kg (Optional in Dex, defaulted in creation)
}

// Helper to expand compressed data into a full Pokemon object
export const createPokemonFromSpecies = (species: SpeciesData): Pokemon => {
    return {
        name: species.n,
        level: 50,
        types: species.t,
        baseStats: {
            hp: species.b[0],
            atk: species.b[1],
            def: species.b[2],
            spa: species.b[3],
            spd: species.b[4],
            spe: species.b[5]
        },
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        ivs: { hp: 31, atk: 31, def: 31, spa: 31, spd: 31, spe: 31 },
        nature: 'Serious', // Default neutral
        ability: species.a[0] || '',
        item: '',
        status: '',
        boosts: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        weight: species.w || 50.0, // Default weight if missing
    };
};

// Massive list of Gen 1-5 Competitive Meta
export const SPECIES_DEX: SpeciesData[] = [
  // Gen 1
  { id: 3, n: "妙蛙花 (Venusaur)", t: [Type.Grass, Type.Poison], b: [80, 82, 83, 100, 100, 80], a: ["Overgrow", "Chlorophyll"], w: 100 },
  { id: 6, n: "喷火龙 (Charizard)", t: [Type.Fire, Type.Flying], b: [78, 84, 78, 109, 85, 100], a: ["Blaze", "Solar Power"], w: 90.5 },
  { id: 9, n: "水箭龟 (Blastoise)", t: [Type.Water, Type.None], b: [79, 83, 100, 85, 105, 78], a: ["Torrent", "Rain Dish"], w: 85.5 },
  { id: 12, n: "巴大蝶 (Butterfree)", t: [Type.Bug, Type.Flying], b: [60, 45, 50, 90, 80, 70], a: ["Compound Eyes", "Tinted Lens"], w: 32 },
  { id: 15, n: "大针蜂 (Beedrill)", t: [Type.Bug, Type.Poison], b: [65, 90, 40, 45, 80, 75], a: ["Swarm", "Sniper"], w: 29.5 },
  { id: 18, n: "大比鸟 (Pidgeot)", t: [Type.Normal, Type.Flying], b: [83, 80, 75, 70, 70, 101], a: ["Keen Eye", "Tangled Feet", "Big Pecks"], w: 39.5 },
  { id: 25, n: "皮卡丘 (Pikachu)", t: [Type.Electric, Type.None], b: [35, 55, 40, 50, 50, 90], a: ["Static", "Lightning Rod"], w: 6 },
  { id: 26, n: "雷丘 (Raichu)", t: [Type.Electric, Type.None], b: [60, 90, 55, 90, 80, 110], a: ["Static", "Lightning Rod"], w: 30 },
  { id: 31, n: "尼多后 (Nidoqueen)", t: [Type.Poison, Type.Ground], b: [90, 92, 87, 75, 85, 76], a: ["Poison Point", "Rivalry", "Sheer Force"], w: 60 },
  { id: 34, n: "尼多王 (Nidoking)", t: [Type.Poison, Type.Ground], b: [81, 102, 77, 85, 75, 85], a: ["Poison Point", "Rivalry", "Sheer Force"], w: 62 },
  { id: 36, n: "皮可西 (Clefable)", t: [Type.Fairy, Type.None], b: [95, 70, 73, 95, 90, 60], a: ["Cute Charm", "Magic Guard", "Unaware"], w: 40 },
  { id: 38, n: "九尾 (Ninetales)", t: [Type.Fire, Type.None], b: [73, 76, 75, 81, 100, 100], a: ["Flash Fire", "Drought"], w: 19.9 },
  { id: 40, n: "胖可丁 (Wigglytuff)", t: [Type.Normal, Type.Fairy], b: [140, 70, 45, 85, 50, 45], a: ["Cute Charm", "Competitive", "Frisk"], w: 12 },
  { id: 45, n: "霸王花 (Vileplume)", t: [Type.Grass, Type.Poison], b: [75, 80, 85, 110, 90, 50], a: ["Chlorophyll", "Effect Spore"], w: 18.6 },
  { id: 51, n: "三地鼠 (Dugtrio)", t: [Type.Ground, Type.None], b: [35, 100, 50, 50, 70, 120], a: ["Sand Veil", "Arena Trap", "Sand Force"], w: 33.3 },
  { id: 53, n: "猫老大 (Persian)", t: [Type.Normal, Type.None], b: [65, 70, 60, 65, 65, 115], a: ["Limber", "Technician", "Unnerve"], w: 32 },
  { id: 55, n: "哥达鸭 (Golduck)", t: [Type.Water, Type.None], b: [80, 82, 78, 95, 80, 85], a: ["Damp", "Cloud Nine", "Swift Swim"], w: 76.6 },
  { id: 57, n: "火爆猴 (Primeape)", t: [Type.Fighting, Type.None], b: [65, 105, 60, 60, 70, 95], a: ["Vital Spirit", "Anger Point", "Defiant"], w: 32 },
  { id: 59, n: "风速狗 (Arcanine)", t: [Type.Fire, Type.None], b: [90, 110, 80, 100, 80, 95], a: ["Intimidate", "Flash Fire", "Justified"], w: 155 },
  { id: 62, n: "快泳蛙 (Poliwrath)", t: [Type.Water, Type.Fighting], b: [90, 95, 95, 70, 90, 70], a: ["Water Absorb", "Damp", "Swift Swim"], w: 54 },
  { id: 65, n: "胡地 (Alakazam)", t: [Type.Psychic, Type.None], b: [55, 50, 45, 135, 95, 120], a: ["Synchronize", "Inner Focus", "Magic Guard"], w: 48 },
  { id: 68, n: "怪力 (Machamp)", t: [Type.Fighting, Type.None], b: [90, 130, 80, 65, 85, 55], a: ["Guts", "No Guard", "Steadfast"], w: 130 },
  { id: 71, n: "大食花 (Victreebel)", t: [Type.Grass, Type.Poison], b: [80, 105, 65, 100, 70, 70], a: ["Chlorophyll", "Gluttony"], w: 15.5 },
  { id: 73, n: "毒刺水母 (Tentacruel)", t: [Type.Water, Type.Poison], b: [80, 70, 65, 80, 120, 100], a: ["Clear Body", "Liquid Ooze", "Rain Dish"], w: 55 },
  { id: 76, n: "隆隆岩 (Golem)", t: [Type.Rock, Type.Ground], b: [80, 120, 130, 55, 65, 45], a: ["Rock Head", "Sturdy", "Sand Veil"], w: 300 },
  { id: 78, n: "烈焰马 (Rapidash)", t: [Type.Fire, Type.None], b: [65, 100, 70, 80, 80, 105], a: ["Run Away", "Flash Fire", "Flame Body"], w: 95 },
  { id: 80, n: "呆壳兽 (Slowbro)", t: [Type.Water, Type.Psychic], b: [95, 75, 110, 100, 80, 30], a: ["Oblivious", "Own Tempo", "Regenerator"], w: 78.5 },
  { id: 82, n: "三合一磁怪 (Magneton)", t: [Type.Electric, Type.Steel], b: [50, 60, 95, 120, 70, 70], a: ["Magnet Pull", "Sturdy", "Analytic"], w: 60 },
  { id: 83, n: "大葱鸭 (Farfetch'd)", t: [Type.Normal, Type.Flying], b: [52, 90, 55, 58, 62, 60], a: ["Keen Eye", "Inner Focus", "Defiant"], w: 15 },
  { id: 85, n: "嘟嘟利 (Dodrio)", t: [Type.Normal, Type.Flying], b: [60, 110, 70, 60, 60, 110], a: ["Run Away", "Early Bird", "Tangled Feet"], w: 85.2 },
  { id: 87, n: "白海狮 (Dewgong)", t: [Type.Water, Type.Ice], b: [90, 70, 80, 70, 95, 70], a: ["Thick Fat", "Hydration", "Ice Body"], w: 120 },
  { id: 89, n: "臭臭泥 (Muk)", t: [Type.Poison, Type.None], b: [105, 105, 75, 65, 100, 50], a: ["Stench", "Sticky Hold", "Poison Touch"], w: 30 },
  { id: 91, n: "刺甲贝 (Cloyster)", t: [Type.Water, Type.Ice], b: [50, 95, 180, 85, 45, 70], a: ["Shell Armor", "Skill Link", "Overcoat"], w: 132.5 },
  { id: 94, n: "耿鬼 (Gengar)", t: [Type.Ghost, Type.Poison], b: [60, 65, 60, 130, 75, 110], a: ["Levitate", "Cursed Body"], w: 40.5 },
  { id: 95, n: "大岩蛇 (Onix)", t: [Type.Rock, Type.Ground], b: [35, 45, 160, 30, 45, 70], a: ["Rock Head", "Sturdy", "Weak Armor"], w: 210 },
  { id: 97, n: "引梦貘人 (Hypno)", t: [Type.Psychic, Type.None], b: [85, 73, 70, 73, 115, 67], a: ["Insomnia", "Forewarn", "Inner Focus"], w: 75.6 },
  { id: 99, n: "巨钳蟹 (Kingler)", t: [Type.Water, Type.None], b: [55, 130, 115, 50, 50, 75], a: ["Hyper Cutter", "Shell Armor", "Sheer Force"], w: 60 },
  { id: 101, n: "顽皮雷弹 (Electrode)", t: [Type.Electric, Type.None], b: [60, 50, 70, 80, 80, 150], a: ["Soundproof", "Static", "Aftermath"], w: 66.6 },
  { id: 103, n: "椰蛋树 (Exeggutor)", t: [Type.Grass, Type.Psychic], b: [95, 95, 85, 125, 75, 55], a: ["Chlorophyll", "Harvest"], w: 120 },
  { id: 105, n: "嘎啦嘎啦 (Marowak)", t: [Type.Ground, Type.None], b: [60, 80, 110, 50, 80, 45], a: ["Rock Head", "Lightning Rod", "Battle Armor"], w: 45 },
  { id: 106, n: "飞腿郎 (Hitmonlee)", t: [Type.Fighting, Type.None], b: [50, 120, 53, 35, 110, 87], a: ["Limber", "Reckless", "Unburden"], w: 49.8 },
  { id: 107, n: "快拳郎 (Hitmonchan)", t: [Type.Fighting, Type.None], b: [50, 105, 79, 35, 110, 76], a: ["Keen Eye", "Iron Fist", "Inner Focus"], w: 50.2 },
  { id: 108, n: "大舌头 (Lickitung)", t: [Type.Normal, Type.None], b: [90, 55, 75, 60, 75, 30], a: ["Own Tempo", "Oblivious", "Cloud Nine"], w: 65.5 },
  { id: 110, n: "双弹瓦斯 (Weezing)", t: [Type.Poison, Type.None], b: [65, 90, 120, 85, 70, 60], a: ["Levitate", "Neutralizing Gas", "Stench"], w: 9.5 },
  { id: 112, n: "钻角犀兽 (Rhydon)", t: [Type.Ground, Type.Rock], b: [105, 130, 120, 45, 45, 40], a: ["Lightning Rod", "Rock Head", "Reckless"], w: 120 },
  { id: 113, n: "吉利蛋 (Chansey)", t: [Type.Normal, Type.None], b: [250, 5, 5, 35, 105, 50], a: ["Natural Cure", "Serene Grace", "Healer"], w: 34.6 },
  { id: 115, n: "袋兽 (Kangaskhan)", t: [Type.Normal, Type.None], b: [105, 95, 80, 40, 80, 90], a: ["Early Bird", "Scrappy", "Inner Focus"], w: 80 },
  { id: 119, n: "金鱼王 (Seaking)", t: [Type.Water, Type.None], b: [80, 92, 65, 65, 80, 68], a: ["Swift Swim", "Water Veil", "Lightning Rod"], w: 39 },
  { id: 121, n: "宝石海星 (Starmie)", t: [Type.Water, Type.Psychic], b: [60, 75, 85, 100, 85, 115], a: ["Illuminate", "Natural Cure", "Analytic"], w: 80 },
  { id: 122, n: "魔墙人偶 (Mr. Mime)", t: [Type.Psychic, Type.Fairy], b: [40, 45, 65, 100, 120, 90], a: ["Soundproof", "Filter", "Technician"], w: 54.5 },
  { id: 123, n: "飞天螳螂 (Scyther)", t: [Type.Bug, Type.Flying], b: [70, 110, 80, 55, 80, 105], a: ["Swarm", "Technician", "Steadfast"], w: 56 },
  { id: 124, n: "迷唇姐 (Jynx)", t: [Type.Ice, Type.Psychic], b: [65, 50, 35, 115, 95, 95], a: ["Oblivious", "Forewarn", "Dry Skin"], w: 40.6 },
  { id: 125, n: "电击兽 (Electabuzz)", t: [Type.Electric, Type.None], b: [65, 83, 57, 95, 85, 105], a: ["Static", "Vital Spirit"], w: 30 },
  { id: 126, n: "鸭嘴火兽 (Magmar)", t: [Type.Fire, Type.None], b: [65, 95, 57, 100, 85, 93], a: ["Flame Body", "Vital Spirit"], w: 44.5 },
  { id: 127, n: "凯罗斯 (Pinsir)", t: [Type.Bug, Type.None], b: [65, 125, 100, 55, 70, 85], a: ["Hyper Cutter", "Mold Breaker", "Moxie"], w: 55 },
  { id: 128, n: "肯泰罗 (Tauros)", t: [Type.Normal, Type.None], b: [75, 100, 95, 40, 70, 110], a: ["Intimidate", "Anger Point", "Sheer Force"], w: 88.4 },
  { id: 130, n: "暴鲤龙 (Gyarados)", t: [Type.Water, Type.Flying], b: [95, 125, 79, 60, 100, 81], a: ["Intimidate", "Moxie"], w: 235 },
  { id: 131, n: "拉普拉斯 (Lapras)", t: [Type.Water, Type.Ice], b: [130, 85, 80, 85, 95, 60], a: ["Water Absorb", "Shell Armor", "Hydration"], w: 220 },
  { id: 132, n: "百变怪 (Ditto)", t: [Type.Normal, Type.None], b: [48, 48, 48, 48, 48, 48], a: ["Limber", "Imposter"], w: 4 },
  { id: 133, n: "伊布 (Eevee)", t: [Type.Normal, Type.None], b: [55, 55, 50, 45, 65, 55], a: ["Run Away", "Adaptability", "Anticipation"], w: 6.5 },
  { id: 143, n: "卡比兽 (Snorlax)", t: [Type.Normal, Type.None], b: [160, 110, 65, 65, 110, 30], a: ["Immunity", "Thick Fat", "Gluttony"], w: 460 },
  { id: 149, n: "快龙 (Dragonite)", t: [Type.Dragon, Type.Flying], b: [91, 134, 95, 100, 100, 80], a: ["Inner Focus", "Multiscale"], w: 210 },
  { id: 150, n: "超梦 (Mewtwo)", t: [Type.Psychic, Type.None], b: [106, 110, 90, 154, 90, 130], a: ["Pressure", "Unnerve"], w: 122 },
  { id: 151, n: "梦幻 (Mew)", t: [Type.Psychic, Type.None], b: [100, 100, 100, 100, 100, 100], a: ["Synchronize"], w: 4 },
  { id: 248, n: "班基拉斯 (Tyranitar)", t: [Type.Rock, Type.Dark], b: [100, 134, 110, 95, 100, 61], a: ["Sand Stream", "Unnerve"], w: 202 },
  { id: 254, n: "蜥蜴王 (Sceptile)", t: [Type.Grass, Type.None], b: [70, 85, 65, 105, 85, 120], a: ["Overgrow", "Unburden"], w: 52.2 },
  { id: 376, n: "巨金怪 (Metagross)", t: [Type.Steel, Type.Psychic], b: [80, 135, 130, 95, 90, 70], a: ["Clear Body", "Light Metal"], w: 550 },
  { id: 445, n: "烈咬陆鲨 (Garchomp)", t: [Type.Dragon, Type.Ground], b: [108, 130, 95, 80, 85, 102], a: ["Sand Veil", "Rough Skin"], w: 95 },
  { id: 448, n: "路卡利欧 (Lucario)", t: [Type.Fighting, Type.Steel], b: [70, 110, 70, 115, 70, 90], a: ["Steadfast", "Inner Focus", "Justified"], w: 54 },
  { id: 479, n: "洛托姆 (Rotom)", t: [Type.Electric, Type.Ghost], b: [50, 50, 77, 95, 77, 91], a: ["Levitate"], w: 0.3 },
  { id: 20479, n: "洛托姆-洗 (Rotom-Wash)", t: [Type.Electric, Type.Water], b: [50, 65, 107, 105, 107, 86], a: ["Levitate"], w: 0.3 },
  // ... rest of the list without specific weights (will default to 50 in creator)
];

// Presets still used for initialization logic but mapped from the dex
export const PRESET_POKEMON = SPECIES_DEX.slice(0, 15).map(s => createPokemonFromSpecies(s));

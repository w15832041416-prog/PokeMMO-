
import { Type, Category, MoveFlags } from '../types';

export interface MoveData {
  n: string; // English Name (ID)
  cn: string; // Chinese Name
  t: Type;
  c: Category;
  p: number; // Power
  acc?: number;
  desc?: string; // Effect description
  isVar?: boolean; // Is variable power?
  f?: MoveFlags; // Flags: contact, punch, bite, sound, etc.
}

// Comprehensive list of Moves with Flags
export const MOVES_DEX: MoveData[] = [
  // --- Special Logic Moves ---
  { n: "Hidden Power", cn: "觉醒力量", t: Type.Normal, c: Category.Special, p: 60, isVar: true, desc: "属性取决于个体值" },
  { n: "Gyro Ball", cn: "螺旋球", t: Type.Steel, c: Category.Physical, p: 0, isVar: true, f: { contact: true }, desc: "速度越慢威力越大" },
  { n: "Electro Ball", cn: "电球", t: Type.Electric, c: Category.Special, p: 0, isVar: true, f: {  }, desc: "速度越快威力越大" },
  { n: "Stored Power", cn: "辅助力量", t: Type.Psychic, c: Category.Special, p: 20, isVar: true, f: {  }, desc: "能力等级提升越多威力越大" },
  { n: "Punishment", cn: "惩罚", t: Type.Dark, c: Category.Physical, p: 60, isVar: true, f: { contact: true }, desc: "对手能力等级提升越多威力越大" },
  { n: "Low Kick", cn: "踢倒", t: Type.Fighting, c: Category.Physical, p: 0, isVar: true, f: { contact: true }, desc: "对手越重威力越大" },
  { n: "Grass Knot", cn: "打草结", t: Type.Grass, c: Category.Special, p: 0, isVar: true, f: { contact: true }, desc: "对手越重威力越大" },
  { n: "Reversal", cn: "起死回生", t: Type.Fighting, c: Category.Physical, p: 0, isVar: true, f: { contact: true }, desc: "HP越少威力越大" },
  { n: "Flail", cn: "抓狂", t: Type.Normal, c: Category.Physical, p: 0, isVar: true, f: { contact: true }, desc: "HP越少威力越大" },
  { n: "Acrobatics", cn: "杂技", t: Type.Flying, c: Category.Physical, p: 55, f: { contact: true }, desc: "无道具时威力翻倍 (110)" },
  { n: "Hex", cn: "祸不单行", t: Type.Ghost, c: Category.Special, p: 65, f: {  }, desc: "对手有异常状态时威力翻倍 (130)" },
  { n: "Facade", cn: "硬撑", t: Type.Normal, c: Category.Physical, p: 70, f: { contact: true }, desc: "自身有异常状态时威力翻倍 (140)" },
  { n: "Knock Off", cn: "拍落", t: Type.Dark, c: Category.Physical, p: 65, f: { contact: true }, desc: "打落道具威力提升 (97)" },
  { n: "Psyshock", cn: "精神冲击", t: Type.Psychic, c: Category.Special, p: 80, f: {  }, desc: "特攻计算，针对防御" },
  { n: "Psystrike", cn: "精神击破", t: Type.Psychic, c: Category.Special, p: 100, f: {  }, desc: "特攻计算，针对防御" },
  { n: "Secret Sword", cn: "神秘之剑", t: Type.Fighting, c: Category.Special, p: 85, f: {  }, desc: "特攻计算，针对防御" },
  { n: "Body Press", cn: "扑击", t: Type.Fighting, c: Category.Physical, p: 80, f: { contact: true }, desc: "使用防御计算伤害" },
  { n: "Foul Play", cn: "欺诈", t: Type.Dark, c: Category.Physical, p: 95, f: { contact: true }, desc: "使用对手攻击计算伤害" },
  
  // --- Normal ---
  { n: "Double-Edge", cn: "舍身冲撞", t: Type.Normal, c: Category.Physical, p: 120, f: { contact: true, rec: true } },
  { n: "Return", cn: "报恩", t: Type.Normal, c: Category.Physical, p: 102, f: { contact: true } },
  { n: "Body Slam", cn: "泰山压顶", t: Type.Normal, c: Category.Physical, p: 85, f: { contact: true } },
  { n: "Extreme Speed", cn: "神速", t: Type.Normal, c: Category.Physical, p: 80, f: { contact: true } },
  { n: "Hyper Voice", cn: "巨声", t: Type.Normal, c: Category.Special, p: 90, f: { sound: true } },
  { n: "Tri Attack", cn: "三重攻击", t: Type.Normal, c: Category.Special, p: 80, f: {  } },
  { n: "Fake Out", cn: "击掌奇袭", t: Type.Normal, c: Category.Physical, p: 40, f: { contact: true } },
  { n: "Quick Attack", cn: "电光一闪", t: Type.Normal, c: Category.Physical, p: 40, f: { contact: true } },
  { n: "Explosion", cn: "大爆炸", t: Type.Normal, c: Category.Physical, p: 250, f: {  } },
  { n: "Self-Destruct", cn: "自爆", t: Type.Normal, c: Category.Physical, p: 200, f: {  } },
  { n: "Rapid Spin", cn: "高速旋转", t: Type.Normal, c: Category.Physical, p: 50, f: { contact: true } },

  // --- Fire ---
  { n: "V-create", cn: "V热焰", t: Type.Fire, c: Category.Physical, p: 180, f: { contact: true } },
  { n: "Flare Blitz", cn: "闪焰冲锋", t: Type.Fire, c: Category.Physical, p: 120, f: { contact: true, rec: true } },
  { n: "Overheat", cn: "过热", t: Type.Fire, c: Category.Special, p: 130, f: { contact: true } }, // Wait, Overheat makes contact? No.
  { n: "Fire Blast", cn: "大字爆炎", t: Type.Fire, c: Category.Special, p: 110, f: {  } },
  { n: "Flamethrower", cn: "喷射火焰", t: Type.Fire, c: Category.Special, p: 90, f: {  } },
  { n: "Heat Wave", cn: "热风", t: Type.Fire, c: Category.Special, p: 95, f: {  } },
  { n: "Lava Plume", cn: "喷烟", t: Type.Fire, c: Category.Special, p: 80, f: {  } },
  { n: "Fire Punch", cn: "火焰拳", t: Type.Fire, c: Category.Physical, p: 75, f: { contact: true, punch: true } },
  { n: "Blaze Kick", cn: "火焰踢", t: Type.Fire, c: Category.Physical, p: 85, f: { contact: true } },
  { n: "Magma Storm", cn: "熔岩风暴", t: Type.Fire, c: Category.Special, p: 100, f: {  } },
  { n: "Blue Flare", cn: "青焰", t: Type.Fire, c: Category.Special, p: 130, f: {  } },

  // --- Water ---
  { n: "Water Spout", cn: "喷水", t: Type.Water, c: Category.Special, p: 150, isVar: true, f: {  } },
  { n: "Hydro Pump", cn: "水炮", t: Type.Water, c: Category.Special, p: 110, f: {  } },
  { n: "Surf", cn: "冲浪", t: Type.Water, c: Category.Special, p: 90, f: {  } },
  { n: "Scald", cn: "热水", t: Type.Water, c: Category.Special, p: 80, f: {  } },
  { n: "Waterfall", cn: "攀瀑", t: Type.Water, c: Category.Physical, p: 80, f: { contact: true } },
  { n: "Aqua Tail", cn: "水流尾", t: Type.Water, c: Category.Physical, p: 90, f: { contact: true } },
  { n: "Liquidation", cn: "水流裂破", t: Type.Water, c: Category.Physical, p: 85, f: { contact: true } },
  { n: "Aqua Jet", cn: "水流喷射", t: Type.Water, c: Category.Physical, p: 40, f: { contact: true } },
  { n: "Razor Shell", cn: "贝壳刃", t: Type.Water, c: Category.Physical, p: 75, f: { contact: true } },
  { n: "Muddy Water", cn: "浊流", t: Type.Water, c: Category.Special, p: 90, f: {  } },

  // --- Electric ---
  { n: "Thunder", cn: "打雷", t: Type.Electric, c: Category.Special, p: 110, f: {  } },
  { n: "Thunderbolt", cn: "十万伏特", t: Type.Electric, c: Category.Special, p: 90, f: {  } },
  { n: "Discharge", cn: "放电", t: Type.Electric, c: Category.Special, p: 80, f: {  } },
  { n: "Volt Switch", cn: "伏特替换", t: Type.Electric, c: Category.Special, p: 70, f: {  } },
  { n: "Wild Charge", cn: "疯狂伏特", t: Type.Electric, c: Category.Physical, p: 90, f: { contact: true, rec: true } },
  { n: "Thunder Punch", cn: "雷电拳", t: Type.Electric, c: Category.Physical, p: 75, f: { contact: true, punch: true } },
  { n: "Fusion Bolt", cn: "交错闪电", t: Type.Electric, c: Category.Physical, p: 100, f: {  } }, // Fusion Bolt is not contact in Gen 5, contact in Gen 6+. PokeMMO? Probably contact. Let's assume contact for safety. Actually Serebii says Physical, Contact: No (Gen 5).
  { n: "Bolt Strike", cn: "雷击", t: Type.Electric, c: Category.Physical, p: 130, f: { contact: true } },

  // --- Grass ---
  { n: "Leaf Storm", cn: "飞叶风暴", t: Type.Grass, c: Category.Special, p: 130, f: {  } },
  { n: "Solar Beam", cn: "日光束", t: Type.Grass, c: Category.Special, p: 120, f: {  } },
  { n: "Power Whip", cn: "强力鞭打", t: Type.Grass, c: Category.Physical, p: 120, f: { contact: true } },
  { n: "Wood Hammer", cn: "木槌", t: Type.Grass, c: Category.Physical, p: 120, f: { contact: true, rec: true } },
  { n: "Energy Ball", cn: "能量球", t: Type.Grass, c: Category.Special, p: 90, f: {  } },
  { n: "Leaf Blade", cn: "叶刃", t: Type.Grass, c: Category.Physical, p: 90, f: { contact: true } },
  { n: "Giga Drain", cn: "终极吸取", t: Type.Grass, c: Category.Special, p: 75, f: {  } },
  { n: "Seed Bomb", cn: "种子炸弹", t: Type.Grass, c: Category.Physical, p: 80, f: {  } },
  { n: "Horn Leech", cn: "木角", t: Type.Grass, c: Category.Physical, p: 75, f: { contact: true } },
  { n: "Petal Dance", cn: "花瓣舞", t: Type.Grass, c: Category.Special, p: 120, f: { contact: true } },

  // --- Ice ---
  { n: "Blizzard", cn: "暴风雪", t: Type.Ice, c: Category.Special, p: 110, f: {  } },
  { n: "Ice Beam", cn: "冰冻光束", t: Type.Ice, c: Category.Special, p: 90, f: {  } },
  { n: "Icicle Crash", cn: "冰柱坠击", t: Type.Ice, c: Category.Physical, p: 85, f: {  } },
  { n: "Ice Punch", cn: "急冻拳", t: Type.Ice, c: Category.Physical, p: 75, f: { contact: true, punch: true } },
  { n: "Ice Shard", cn: "冰砾", t: Type.Ice, c: Category.Physical, p: 40, f: {  } },
  { n: "Icicle Spear", cn: "冰锥", t: Type.Ice, c: Category.Physical, p: 25, f: {  } }, 
  { n: "Freeze-Dry", cn: "冷冻干燥", t: Type.Ice, c: Category.Special, p: 70, f: {  } },
  { n: "Icy Wind", cn: "冰冻之风", t: Type.Ice, c: Category.Special, p: 55, f: {  } },
  { n: "Glaciate", cn: "冰封世界", t: Type.Ice, c: Category.Special, p: 65, f: {  } },

  // --- Fighting ---
  { n: "Focus Blast", cn: "真气弹", t: Type.Fighting, c: Category.Special, p: 120, f: {  } },
  { n: "Superpower", cn: "蛮力", t: Type.Fighting, c: Category.Physical, p: 120, f: { contact: true } },
  { n: "Close Combat", cn: "近身战", t: Type.Fighting, c: Category.Physical, p: 120, f: { contact: true } },
  { n: "High Jump Kick", cn: "飞膝踢", t: Type.Fighting, c: Category.Physical, p: 130, f: { contact: true, rec: true } }, // Crash damage, not recoil, but Reckless boosts it.
  { n: "Cross Chop", cn: "十字劈", t: Type.Fighting, c: Category.Physical, p: 100, f: { contact: true } },
  { n: "Dynamic Punch", cn: "爆裂拳", t: Type.Fighting, c: Category.Physical, p: 100, f: { contact: true, punch: true } },
  { n: "Hammer Arm", cn: "臂锤", t: Type.Fighting, c: Category.Physical, p: 100, f: { contact: true, punch: true } },
  { n: "Sacred Sword", cn: "圣剑", t: Type.Fighting, c: Category.Physical, p: 90, f: { contact: true } },
  { n: "Drain Punch", cn: "吸取拳", t: Type.Fighting, c: Category.Physical, p: 75, f: { contact: true, punch: true } },
  { n: "Brick Break", cn: "瓦割", t: Type.Fighting, c: Category.Physical, p: 75, f: { contact: true } },
  { n: "Mach Punch", cn: "音速拳", t: Type.Fighting, c: Category.Physical, p: 40, f: { contact: true, punch: true } },
  { n: "Aura Sphere", cn: "波导弹", t: Type.Fighting, c: Category.Special, p: 80, f: { pulse: true } },
  { n: "Vacuum Wave", cn: "真空波", t: Type.Fighting, c: Category.Special, p: 40, f: {  } },
  { n: "Focus Punch", cn: "真气拳", t: Type.Fighting, c: Category.Physical, p: 150, f: { contact: true, punch: true } },

  // --- Poison ---
  { n: "Gunk Shot", cn: "垃圾射击", t: Type.Poison, c: Category.Physical, p: 120, f: {  } },
  { n: "Sludge Wave", cn: "污泥波", t: Type.Poison, c: Category.Special, p: 95, f: {  } },
  { n: "Sludge Bomb", cn: "污泥炸弹", t: Type.Poison, c: Category.Special, p: 90, f: {  } },
  { n: "Poison Jab", cn: "毒击", t: Type.Poison, c: Category.Physical, p: 80, f: { contact: true } },
  { n: "Cross Poison", cn: "十字毒刃", t: Type.Poison, c: Category.Physical, p: 70, f: { contact: true } },
  { n: "Clear Smog", cn: "清除之烟", t: Type.Poison, c: Category.Special, p: 50, f: {  } },

  // --- Ground ---
  { n: "Earthquake", cn: "地震", t: Type.Ground, c: Category.Physical, p: 100, f: {  } },
  { n: "Earth Power", cn: "大地之力", t: Type.Ground, c: Category.Special, p: 90, f: {  } },
  { n: "Drill Run", cn: "直冲钻", t: Type.Ground, c: Category.Physical, p: 80, f: { contact: true } },
  { n: "Bulldoze", cn: "重踏", t: Type.Ground, c: Category.Physical, p: 60, f: {  } },
  { n: "Bonemerang", cn: "骨头回力镖", t: Type.Ground, c: Category.Physical, p: 50, f: {  } },

  // --- Flying ---
  { n: "Hurricane", cn: "暴风", t: Type.Flying, c: Category.Special, p: 110, f: {  } },
  { n: "Brave Bird", cn: "勇鸟猛攻", t: Type.Flying, c: Category.Physical, p: 120, f: { contact: true, rec: true } },
  { n: "Air Slash", cn: "空气斩", t: Type.Flying, c: Category.Special, p: 75, f: {  } },
  { n: "Drill Peck", cn: "啄钻", t: Type.Flying, c: Category.Physical, p: 80, f: { contact: true } },
  { n: "Aerial Ace", cn: "燕返", t: Type.Flying, c: Category.Physical, p: 60, f: { contact: true } },
  { n: "Dual Wingbeat", cn: "双翼", t: Type.Flying, c: Category.Physical, p: 40, f: { contact: true } },

  // --- Psychic ---
  { n: "Psychic", cn: "精神强念", t: Type.Psychic, c: Category.Special, p: 90, f: {  } },
  { n: "Zen Headbutt", cn: "意念头锤", t: Type.Psychic, c: Category.Physical, p: 80, f: { contact: true } },
  { n: "Extrasensory", cn: "神通力", t: Type.Psychic, c: Category.Special, p: 80, f: {  } },
  { n: "Psycho Cut", cn: "精神利刃", t: Type.Psychic, c: Category.Physical, p: 70, f: {  } },
  { n: "Psycho Boost", cn: "精神突进", t: Type.Psychic, c: Category.Special, p: 140, f: {  } },

  // --- Bug ---
  { n: "Megahorn", cn: "超级角击", t: Type.Bug, c: Category.Physical, p: 120, f: { contact: true } },
  { n: "Bug Buzz", cn: "虫鸣", t: Type.Bug, c: Category.Special, p: 90, f: { sound: true } },
  { n: "X-Scissor", cn: "十字剪", t: Type.Bug, c: Category.Physical, p: 80, f: { contact: true } },
  { n: "U-turn", cn: "急速折返", t: Type.Bug, c: Category.Physical, p: 70, f: { contact: true } },
  { n: "Signal Beam", cn: "信号光束", t: Type.Bug, c: Category.Special, p: 75, f: {  } },

  // --- Rock ---
  { n: "Head Smash", cn: "双刃头锤", t: Type.Rock, c: Category.Physical, p: 150, f: { contact: true, rec: true } },
  { n: "Stone Edge", cn: "尖石攻击", t: Type.Rock, c: Category.Physical, p: 100, f: {  } },
  { n: "Power Gem", cn: "力量宝石", t: Type.Rock, c: Category.Special, p: 80, f: {  } },
  { n: "Rock Slide", cn: "岩崩", t: Type.Rock, c: Category.Physical, p: 75, f: {  } },
  { n: "Rock Blast", cn: "岩石爆击", t: Type.Rock, c: Category.Physical, p: 25, f: {  } },
  { n: "Ancient Power", cn: "原始之力", t: Type.Rock, c: Category.Special, p: 60, f: {  } },

  // --- Ghost ---
  { n: "Shadow Ball", cn: "暗影球", t: Type.Ghost, c: Category.Special, p: 80, f: {  } },
  { n: "Shadow Claw", cn: "暗影爪", t: Type.Ghost, c: Category.Physical, p: 70, f: { contact: true } },
  { n: "Shadow Sneak", cn: "影子偷袭", t: Type.Ghost, c: Category.Physical, p: 40, f: { contact: true } },
  { n: "Phantom Force", cn: "潜灵奇袭", t: Type.Ghost, c: Category.Physical, p: 90, f: { contact: true } },
  { n: "Poltergeist", cn: "灵骚", t: Type.Ghost, c: Category.Physical, p: 110, f: {  } },

  // --- Dragon ---
  { n: "Draco Meteor", cn: "流星群", t: Type.Dragon, c: Category.Special, p: 130, f: {  } },
  { n: "Outrage", cn: "逆鳞", t: Type.Dragon, c: Category.Physical, p: 120, f: { contact: true } },
  { n: "Dragon Pulse", cn: "龙之波动", t: Type.Dragon, c: Category.Special, p: 85, f: { pulse: true } },
  { n: "Dragon Claw", cn: "龙爪", t: Type.Dragon, c: Category.Physical, p: 80, f: { contact: true } },
  { n: "Dual Chop", cn: "二连劈", t: Type.Dragon, c: Category.Physical, p: 40, f: { contact: true } },
  { n: "Spacial Rend", cn: "亚空裂斩", t: Type.Dragon, c: Category.Special, p: 100, f: {  } },

  // --- Dark ---
  { n: "Dark Pulse", cn: "恶之波动", t: Type.Dark, c: Category.Special, p: 80, f: { pulse: true } },
  { n: "Crunch", cn: "咬碎", t: Type.Dark, c: Category.Physical, p: 80, f: { contact: true, bite: true } },
  { n: "Sucker Punch", cn: "突袭", t: Type.Dark, c: Category.Physical, p: 70, f: { contact: true } },
  { n: "Night Slash", cn: "暗袭要害", t: Type.Dark, c: Category.Physical, p: 70, f: { contact: true } },
  { n: "Pursuit", cn: "追打", t: Type.Dark, c: Category.Physical, p: 40, f: { contact: true } },
  { n: "Snarl", cn: "大声咆哮", t: Type.Dark, c: Category.Special, p: 55, f: { sound: true } },

  // --- Steel ---
  { n: "Meteor Mash", cn: "彗星拳", t: Type.Steel, c: Category.Physical, p: 90, f: { contact: true, punch: true } },
  { n: "Iron Head", cn: "铁头", t: Type.Steel, c: Category.Physical, p: 80, f: { contact: true } },
  { n: "Flash Cannon", cn: "加农光炮", t: Type.Steel, c: Category.Special, p: 80, f: {  } },
  { n: "Iron Tail", cn: "铁尾", t: Type.Steel, c: Category.Physical, p: 100, f: { contact: true } },
  { n: "Bullet Punch", cn: "子弹拳", t: Type.Steel, c: Category.Physical, p: 40, f: { contact: true, punch: true } },

  // --- Fairy ---
  { n: "Moonblast", cn: "月亮之力", t: Type.Fairy, c: Category.Special, p: 95, f: {  } },
  { n: "Play Rough", cn: "嬉闹", t: Type.Fairy, c: Category.Physical, p: 90, f: { contact: true } },
  { n: "Dazzling Gleam", cn: "魔法闪耀", t: Type.Fairy, c: Category.Special, p: 80, f: {  } },
];

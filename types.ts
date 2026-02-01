
export enum Type {
  Normal = 'Normal', Fire = 'Fire', Water = 'Water', Electric = 'Electric',
  Grass = 'Grass', Ice = 'Ice', Fighting = 'Fighting', Poison = 'Poison',
  Ground = 'Ground', Flying = 'Flying', Psychic = 'Psychic', Bug = 'Bug',
  Rock = 'Rock', Ghost = 'Ghost', Dragon = 'Dragon', Dark = 'Dark',
  Steel = 'Steel', Fairy = 'Fairy', None = 'None'
}

export enum Category {
  Physical = 'Physical',
  Special = 'Special',
  Status = 'Status'
}

export interface Stats {
  hp: number;
  atk: number;
  def: number;
  spa: number;
  spd: number;
  spe: number;
}

export interface Pokemon {
  name: string;
  level: number;
  types: [Type, Type | Type.None];
  baseStats: Stats;
  evs: Stats;
  ivs: Stats;
  nature: string;
  ability: string;
  item: string;
  status: string; // 'Burn', 'Paralysis', etc.
  boosts: Stats; // -6 to +6
  currentHp?: number; // For both attacker (Reversal/Water Spout) and defender
  hasItem?: boolean; // For Knock Off calculation logic
  weight: number; // In kg, for Low Kick, Grass Knot, Heavy Slam
}

export interface MoveFlags {
  contact?: boolean; // Makes contact (Tough Claws, Rough Skin)
  punch?: boolean;   // Iron Fist
  bite?: boolean;    // Strong Jaw
  sound?: boolean;   // Soundproof, Punk Rock
  pulse?: boolean;   // Mega Launcher
  rec?: boolean;     // Recoil (Reckless)
}

export interface Move {
  name: string;
  type: Type;
  category: Category;
  power: number;
  accuracy: number;
  hits: number; // For multi-hit moves
  isCrit: boolean;
  flags?: MoveFlags;
  desc?: string;
  isVar?: boolean;
}

export interface DamageResult {
  min: number;
  max: number;
  rolls: number[]; // Array of possible damage values
  koChanceText: string;
  effectiveness: number;
  finalBp: number; // To display the calculated BP
}

export interface Environment {
  weather: 'None' | 'Sun' | 'Rain' | 'Sand' | 'Hail';
  terrain: 'None' | 'Electric' | 'Grassy' | 'Psychic' | 'Misty';
  isSingles: boolean;
  isReflect: boolean;    // Physical damage reduction
  isLightScreen: boolean; // Special damage reduction
}

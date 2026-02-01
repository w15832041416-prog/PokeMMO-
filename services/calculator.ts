
import { Pokemon, Move, Environment, Stats, Category, Type, DamageResult } from '../types';
import { getTypeEffectiveness, NATURE_MULTIPLIERS } from '../constants';
import { MOVES_DEX } from '../data/moves';

// --- Helper Functions ---

export const calculateStat = (base: number, iv: number, ev: number, level: number, natureMult: number, isHp: boolean): number => {
  if (isHp) {
    if (base === 1) return 1; // Shedinja
    return Math.floor(((2 * base + iv + Math.floor(ev / 4)) * level) / 100) + level + 10;
  }
  return Math.floor((Math.floor(((2 * base + iv + Math.floor(ev / 4)) * level) / 100) + 5) * natureMult);
};

const getStageMultiplier = (stage: number): number => {
  const num = stage >= 0 ? 2 + stage : 2;
  const den = stage >= 0 ? 2 : 2 - stage;
  return num / den;
};

export const calculateHP = (p: Pokemon): number => {
    return calculateStat(p.baseStats.hp, p.ivs.hp, p.evs.hp, p.level, 1, true);
};

// Check for type enhancing items (1.2x modifier typically)
const getTypeEnhancingItemMultiplier = (item: string, moveType: Type): number => {
    const map: Record<string, Type> = {
        'Silk Scarf': Type.Normal, 'Charcoal': Type.Fire, 'Mystic Water': Type.Water,
        'Magnet': Type.Electric, 'Miracle Seed': Type.Grass, 'Never-Melt Ice': Type.Ice,
        'Black Belt': Type.Fighting, 'Poison Barb': Type.Poison, 'Soft Sand': Type.Ground,
        'Sharp Beak': Type.Flying, 'Twisted Spoon': Type.Psychic, 'Silver Powder': Type.Bug,
        'Hard Stone': Type.Rock, 'Spell Tag': Type.Ghost, 'Dragon Fang': Type.Dragon,
        'Black Glasses': Type.Dark, 'Metal Coat': Type.Steel,
    };
    if (map[item] === moveType) return 1.2;
    return 1.0;
};

const getResistBerryMultiplier = (item: string, moveType: Type, effectiveness: number): number => {
    if (effectiveness <= 1) return 1.0; // Only triggers on super effective
    
    const map: Record<string, Type> = {
        'Occa Berry': Type.Fire, 'Passho Berry': Type.Water, 'Wacan Berry': Type.Electric,
        'Rindo Berry': Type.Grass, 'Yache Berry': Type.Ice, 'Chople Berry': Type.Fighting,
        'Kebia Berry': Type.Poison, 'Shuca Berry': Type.Ground, 'Coba Berry': Type.Flying,
        'Payapa Berry': Type.Psychic, 'Tanga Berry': Type.Bug, 'Charti Berry': Type.Rock,
        'Kasib Berry': Type.Ghost, 'Haban Berry': Type.Dragon, 'Colbur Berry': Type.Dark,
        'Babiri Berry': Type.Steel, 'Roseli Berry': Type.Fairy
    };

    if (map[item] === moveType) return 0.5;
    if (item === 'Enigma Berry' && effectiveness > 1) return 1.0; // Enigma heals, doesn't reduce dmg in modern gens usually (gen 4 was different)
    return 1.0;
};

// --- Hidden Power Logic (Gen 3-5) ---
const calculateHiddenPower = (ivs: Stats): { type: Type, power: number } => {
    const types = [
        Type.Fighting, Type.Flying, Type.Poison, Type.Ground, Type.Rock, Type.Bug,
        Type.Ghost, Type.Steel, Type.Fire, Type.Water, Type.Grass, Type.Electric,
        Type.Psychic, Type.Ice, Type.Dragon, Type.Dark
    ];
    
    // Type Calculation
    const tVal = (
        (ivs.hp % 2) + 
        (2 * (ivs.atk % 2)) + 
        (4 * (ivs.def % 2)) + 
        (8 * (ivs.spe % 2)) + 
        (16 * (ivs.spa % 2)) + 
        (32 * (ivs.spd % 2))
    );
    const typeIndex = Math.floor((tVal * 15) / 63);
    
    // Power Calculation
    const pVal = (
        ((ivs.hp % 4 >= 2 ? 1 : 0)) + 
        (2 * (ivs.atk % 4 >= 2 ? 1 : 0)) + 
        (4 * (ivs.def % 4 >= 2 ? 1 : 0)) + 
        (8 * (ivs.spe % 4 >= 2 ? 1 : 0)) + 
        (16 * (ivs.spa % 4 >= 2 ? 1 : 0)) + 
        (32 * (ivs.spd % 4 >= 2 ? 1 : 0))
    );
    const power = Math.floor((pVal * 40) / 63) + 30;

    return { type: types[typeIndex], power };
};

// --- Base Power Calculation Logic ---
const calculateBasePower = (
    attacker: Pokemon, 
    defender: Pokemon, 
    move: Move, 
    stats: { speA: number, speD: number },
    currentHpA: number,
    maxHpA: number
): { bp: number, type: Type } => {
    let bp = move.power;
    let type = move.type;

    // 1. Hidden Power
    if (move.name === 'Hidden Power' || move.name === '觉醒力量') {
        const hpCalc = calculateHiddenPower(attacker.ivs);
        // Only use calculated values if user hasn't manually overridden them in UI (we assume if it's 60 in Move object, it might be manual, but here we strictly calculate based on IVs if it's the specific move)
        // Actually, for better UX, if the Move object passed in has default 60 (or whatever), we overwrite it with real calc.
        // But if the user selects "Hidden Power", the MovePanel might send standard data.
        return { bp: hpCalc.power, type: hpCalc.type };
    }

    // 2. Speed Based
    if (move.name === 'Gyro Ball' || move.name === '螺旋球') {
        bp = Math.min(150, Math.floor((25 * stats.speD / Math.max(1, stats.speA)) + 1));
    }
    else if (move.name === 'Electro Ball' || move.name === '电球') {
        const r = stats.speA / Math.max(1, stats.speD);
        if (r >= 4) bp = 150; 
        else if (r >= 3) bp = 120; 
        else if (r >= 2) bp = 80; 
        else if (r >= 1) bp = 60; 
        else bp = 40;
    }

    // 3. Weight Based
    else if (move.name === 'Low Kick' || move.name === '踢倒' || move.name === 'Grass Knot' || move.name === '打草结') {
        const w = defender.weight;
        if (w >= 200) bp = 120;
        else if (w >= 100) bp = 100;
        else if (w >= 50) bp = 80;
        else if (w >= 25) bp = 60;
        else if (w >= 10) bp = 40;
        else bp = 20;
    }
    else if (move.name === 'Heavy Slam' || move.name === '重磅冲撞' || move.name === 'Heat Crash' || move.name === '高温重压') {
        const r = attacker.weight / Math.max(0.1, defender.weight);
        if (r >= 5) bp = 120;
        else if (r >= 4) bp = 100;
        else if (r >= 3) bp = 80;
        else if (r >= 2) bp = 60;
        else bp = 40;
    }

    // 4. HP Based
    else if (move.name === 'Eruption' || move.name === '喷火' || move.name === 'Water Spout' || move.name === '喷水') {
        bp = Math.floor((150 * currentHpA) / maxHpA);
        if (bp < 1) bp = 1;
    }
    else if (move.name === 'Flail' || move.name === '抓狂' || move.name === 'Reversal' || move.name === '起死回生') {
        const p = Math.floor((48 * currentHpA) / maxHpA);
        if (p <= 1) bp = 200;
        else if (p <= 4) bp = 150;
        else if (p <= 9) bp = 100;
        else if (p <= 16) bp = 80;
        else if (p <= 32) bp = 40;
        else bp = 20;
    }
    else if (move.name === 'Crush Grip' || move.name === '捏碎' || move.name === 'Wring Out' || move.name === '绞紧') {
        const currentHpD = defender.currentHp !== undefined ? defender.currentHp : calculateHP(defender);
        const maxHpD = calculateHP(defender);
        bp = 120 * (currentHpD / maxHpD);
        if (bp < 1) bp = 1; // Gen 5 mechanics typically don't go below 1, simplified formula is 120 * (HP/MaxHP)
    }

    // 5. Stat Based
    else if (move.name === 'Stored Power' || move.name === '辅助力量') {
        const boostSum = Object.values(attacker.boosts).reduce((a, b) => a + (b > 0 ? b : 0), 0);
        bp = 20 + (20 * boostSum);
    }
    else if (move.name === 'Punishment' || move.name === '惩罚') {
        const boostSum = Object.values(defender.boosts).reduce((a, b) => a + (b > 0 ? b : 0), 0);
        bp = Math.min(200, 60 + (20 * boostSum));
    }
    else if (move.name === 'Acrobatics' || move.name === '杂技') {
        // Checking for Flying Gem happens later usually, but basic check:
        // In Gen 5, if no item, 110. Flying Gem consumes itself then boosts.
        // Simplified: if item is empty or is Flying Gem (consumed)
        if (!attacker.item || attacker.item === 'Flying Gem') bp = 110;
        else bp = 55;
    }
    else if (move.name === 'Hex' || move.name === '祸不单行') {
        if (defender.status !== '') bp = 130; // Gen 5 Hex was 50->100, Gen 6+ is 65->130. PokeMMO uses Gen 8 usually. Assuming Gen 8 values (65 base).
        else bp = 65;
    }
    else if ((move.name === 'Facade' || move.name === '硬撑') && attacker.status !== '') {
        bp = 140;
    }
    // Weather Ball base power logic is handled in calculateDamage due to Environment dependency

    return { bp, type };
};

// --- Main Calculation Logic ---

export const calculateDamage = (
  attacker: Pokemon,
  defender: Pokemon,
  move: Move,
  env: Environment
): DamageResult & { effectiveness: number, finalBp: number } => {

  if (move.category === Category.Status) {
      return { rolls: [0], min: 0, max: 0, effectiveness: 0, koChanceText: 'Status move', finalBp: 0 };
  }

  // --- 0. Prepare Context ---
  const dexMove = MOVES_DEX.find(m => m.n === move.name);
  const flags = move.flags || dexMove?.f || {};
  const isPhysical = move.category === Category.Physical;
  const isSpecial = move.category === Category.Special;

  // Ability Flags
  const hasMoldBreaker = ['Mold Breaker', 'Teravolt', 'Turboblaze', '破格', '兆级电压', '涡轮火焰'].includes(attacker.ability);
  const hasDefAbility = (name: string) => !hasMoldBreaker && defender.ability === name;

  // ==========================================
  // 1. STAT CALCULATION (Raw Stats)
  // ==========================================
  const atkNature = NATURE_MULTIPLIERS[attacker.nature];
  const defNature = NATURE_MULTIPLIERS[defender.nature];

  // Helper to calculate a single stat
  const getStat = (p: Pokemon, s: keyof Stats, n: { plus: string, minus: string }) => {
      let mult = 1.0;
      // Strict check: Only apply if NOT Neutral (neutral defined as plus === minus)
      // This prevents floating point issues like 1.1 * 0.9 = 0.99
      if (n.plus !== n.minus) { 
          if (n.plus === s) mult = 1.1;
          if (n.minus === s) mult = 0.9;
      }
      return calculateStat(p.baseStats[s], p.ivs[s], p.evs[s], p.level, mult, false);
  };

  let stats = {
      atk: getStat(attacker, 'atk', atkNature),
      def: getStat(defender, 'def', defNature),
      spa: getStat(attacker, 'spa', atkNature),
      spd: getStat(defender, 'spd', defNature),
      speA: getStat(attacker, 'spe', atkNature),
      speD: getStat(defender, 'spe', defNature)
  };

  // Speed Modifiers (Paralysis, Scarf, Abilities)
  if (attacker.status === 'Paralysis' && attacker.ability !== 'Quick Feet') stats.speA = Math.floor(stats.speA * 0.5);
  if (defender.status === 'Paralysis' && defender.ability !== 'Quick Feet') stats.speD = Math.floor(stats.speD * 0.5);
  if (attacker.item === 'Choice Scarf') stats.speA = Math.floor(stats.speA * 1.5);
  if (defender.item === 'Choice Scarf') stats.speD = Math.floor(stats.speD * 1.5);
  
  if (attacker.ability === 'Swift Swim' && env.weather === 'Rain') stats.speA *= 2;
  if (attacker.ability === 'Chlorophyll' && env.weather === 'Sun') stats.speA *= 2;
  if (attacker.ability === 'Sand Rush' && env.weather === 'Sand') stats.speA *= 2;
  if (attacker.ability === 'Slush Rush' && env.weather === 'Hail') stats.speA *= 2;
  if (attacker.ability === 'Unburden') stats.speA *= 2;

  // Apply Stages to Speed
  stats.speA = Math.floor(stats.speA * getStageMultiplier(attacker.boosts.spe));
  stats.speD = Math.floor(stats.speD * getStageMultiplier(defender.boosts.spe));

  // ==========================================
  // 2. STAT MODIFIERS (Abilities/Items affecting Stats)
  // ==========================================

  // Attack
  if (attacker.ability === 'Huge Power' || attacker.ability === 'Pure Power') stats.atk *= 2;
  if (attacker.ability === 'Guts' && attacker.status !== '') stats.atk = Math.floor(stats.atk * 1.5);
  if (attacker.item === 'Choice Band') stats.atk = Math.floor(stats.atk * 1.5);
  if (attacker.ability === 'Hustle') stats.atk = Math.floor(stats.atk * 1.5);
  
  // Defense / Sp.Def
  if (defender.item === 'Eviolite') {
      stats.def = Math.floor(stats.def * 1.5);
      stats.spd = Math.floor(stats.spd * 1.5);
  }
  if (defender.item === 'Assault Vest') stats.spd = Math.floor(stats.spd * 1.5);
  if (hasDefAbility('Marvel Scale') && defender.status !== '') stats.def = Math.floor(stats.def * 1.5);
  if (env.weather === 'Sand' && (defender.types.includes(Type.Rock))) stats.spd = Math.floor(stats.spd * 1.5);

  // Sp. Attack
  if (attacker.item === 'Choice Specs') stats.spa = Math.floor(stats.spa * 1.5);
  if (attacker.ability === 'Solar Power' && env.weather === 'Sun') stats.spa = Math.floor(stats.spa * 1.5);
  if (attacker.item === 'Light Ball' && attacker.name.includes('Pikachu')) {
      stats.atk *= 2;
      stats.spa *= 2;
  }
  if (attacker.item === 'Thick Club' && (attacker.name.includes('Marowak') || attacker.name.includes('Cubone'))) {
      stats.atk *= 2;
  }
  if (attacker.item === 'Deep Sea Tooth' && attacker.name.includes('Clamperl')) {
      stats.spa *= 2;
  }

  // ==========================================
  // 3. SELECT A & D (Offensive/Defensive Stats)
  // ==========================================
  let A = isPhysical ? stats.atk : stats.spa;
  let D = isPhysical ? stats.def : stats.spd;
  let stageA = isPhysical ? attacker.boosts.atk : attacker.boosts.spa;
  let stageD = isPhysical ? defender.boosts.def : defender.boosts.spd;

  // Special Move Cases
  if (move.name === 'Foul Play' || move.name === '欺诈') {
      // Uses Target's Attack stat
      const targetAtkNature = NATURE_MULTIPLIERS[defender.nature];
      let targetAtk = getStat(defender, 'atk', targetAtkNature);
      if (hasDefAbility('Huge Power') || hasDefAbility('Pure Power')) targetAtk *= 2;
      A = targetAtk;
      stageA = defender.boosts.atk;
  }
  else if (move.name === 'Body Press' || move.name === '扑击') {
      // Uses User's Defense
      A = getStat(attacker, 'def', atkNature);
      stageA = attacker.boosts.def;
  }
  else if (['Psyshock', 'Psystrike', 'Secret Sword', '精神冲击', '神秘之剑', '精神击破'].includes(move.name) || (dexMove?.cn || '').includes('精神冲击')) {
      // Targets Defense instead of SpD
      D = stats.def;
      stageD = defender.boosts.def;
  }

  // Apply Stages (Unaware Check)
  if (attacker.ability === 'Unaware') stageD = 0;
  if (hasDefAbility('Unaware')) stageA = 0;
  
  // Crit ignores negative Attack stages and positive Defense stages
  if (move.isCrit) {
      if (stageA < 0) stageA = 0;
      if (stageD > 0) stageD = 0;
  }

  A = Math.floor(A * getStageMultiplier(stageA));
  D = Math.floor(D * getStageMultiplier(stageD));

  // ==========================================
  // 4. BASE POWER CALCULATION (Updated)
  // ==========================================
  const maxHpA = calculateHP(attacker);
  const currentHpA = attacker.currentHp !== undefined ? attacker.currentHp : maxHpA;

  const { bp: calculatedBP, type: calculatedType } = calculateBasePower(attacker, defender, move, stats, currentHpA, maxHpA);
  
  let BP = calculatedBP;
  let MoveType = calculatedType;

  // Weather Ball Type Change
  if (move.name === 'Weather Ball' || move.name === '气象球') {
      if (env.weather === 'Sun') { MoveType = Type.Fire; BP = 100; }
      else if (env.weather === 'Rain') { MoveType = Type.Water; BP = 100; }
      else if (env.weather === 'Sand') { MoveType = Type.Rock; BP = 100; }
      else if (env.weather === 'Hail') { MoveType = Type.Ice; BP = 100; }
      else BP = 50;
  }

  // Analytic (Check Speed)
  if (attacker.ability === 'Analytic' && stats.speA < stats.speD) {
      BP = Math.floor(BP * 1.3);
  }

  // Modifiers affecting BP
  if (attacker.ability === 'Technician' && BP <= 60) BP = Math.floor(BP * 1.5);
  if (attacker.ability === 'Iron Fist' && flags.punch) BP = Math.floor(BP * 1.2);
  if (attacker.ability === 'Strong Jaw' && flags.bite) BP = Math.floor(BP * 1.5);
  if (attacker.ability === 'Mega Launcher' && flags.pulse) BP = Math.floor(BP * 1.5);
  if (attacker.ability === 'Reckless' && flags.rec) BP = Math.floor(BP * 1.2);
  if (attacker.ability === 'Sheer Force') BP = Math.floor(BP * 1.3);
  if (attacker.ability === 'Sand Force' && env.weather === 'Sand' && [Type.Rock, Type.Ground, Type.Steel].includes(MoveType)) {
       BP = Math.floor(BP * 1.3);
  }
  // Gem (Gen 5: 1.5x)
  if (attacker.item && attacker.item.includes('Gem')) {
      const gemType = attacker.item.split(' ')[0];
      if (gemType === MoveType || (gemType === 'Normal' && MoveType === Type.Normal)) {
          BP = Math.floor(BP * 1.5);
      }
  }
  // Items
  if (attacker.item === 'Muscle Band' && isPhysical) BP = Math.floor(BP * 1.1);
  if (attacker.item === 'Wise Glasses' && isSpecial) BP = Math.floor(BP * 1.1);
  BP = Math.floor(BP * getTypeEnhancingItemMultiplier(attacker.item, MoveType));


  // ==========================================
  // 5. BASE DAMAGE
  // ==========================================
  let baseDamage = Math.floor(Math.floor(Math.floor(2 * attacker.level / 5 + 2) * BP * A / D) / 50) + 2;


  // ==========================================
  // 6. DAMAGE MODIFIERS (Multipliers)
  // ==========================================
  
  // 6.1 Targets (Doubles - 0.75x)
  if (!env.isSingles && (move.name === 'Earthquake' || move.name === 'Rock Slide' || move.name === 'Surf' || move.name === 'Hyper Voice')) {
      baseDamage = Math.floor(baseDamage * 0.75);
  }

  // 6.2 Weather
  if (env.weather === 'Sun') {
      if (MoveType === Type.Fire) baseDamage = Math.floor(baseDamage * 1.5);
      else if (MoveType === Type.Water) baseDamage = Math.floor(baseDamage * 0.5);
  } else if (env.weather === 'Rain') {
      if (MoveType === Type.Water) baseDamage = Math.floor(baseDamage * 1.5);
      else if (MoveType === Type.Fire) baseDamage = Math.floor(baseDamage * 0.5);
  }

  // 6.3 Crit
  if (move.isCrit) {
      const critMult = attacker.ability === 'Sniper' ? 2.25 : 1.5;
      baseDamage = Math.floor(baseDamage * critMult);
  }

  // 6.4 STAB
  if (attacker.types.includes(MoveType)) {
      const stabMult = attacker.ability === 'Adaptability' ? 2.0 : 1.5;
      baseDamage = Math.floor(baseDamage * stabMult);
  }

  // 6.5 Type Effectiveness
  let typeMult = getTypeEffectiveness(MoveType, defender.types[0]);
  if (defender.types[1] !== Type.None) {
      typeMult *= getTypeEffectiveness(MoveType, defender.types[1]);
  }

  // Freeze-Dry Check
  if ((move.name === 'Freeze-Dry' || move.name === '冷冻干燥') && defender.types.includes(Type.Water)) {
      typeMult *= 4; 
  }

  // Immunity Abilities (Bypassed by Mold Breaker)
  if (hasDefAbility('Levitate') && MoveType === Type.Ground) typeMult = 0;
  if (hasDefAbility('Volt Absorb') && MoveType === Type.Electric) typeMult = 0;
  if (hasDefAbility('Water Absorb') && MoveType === Type.Water) typeMult = 0;
  if (hasDefAbility('Flash Fire') && MoveType === Type.Fire) typeMult = 0;
  if (hasDefAbility('Dry Skin') && MoveType === Type.Water) typeMult = 0;
  if (hasDefAbility('Sap Sipper') && MoveType === Type.Grass) typeMult = 0;
  if (hasDefAbility('Storm Drain') && MoveType === Type.Water) typeMult = 0;
  if (hasDefAbility('Motor Drive') && MoveType === Type.Electric) typeMult = 0;
  if (hasDefAbility('Wonder Guard') && typeMult <= 1) typeMult = 0;

  baseDamage = Math.floor(baseDamage * typeMult);

  // 6.6 Burn
  if (attacker.status === 'Burn' && isPhysical && attacker.ability !== 'Guts' && move.name !== 'Facade' && move.name !== '硬撑') {
      baseDamage = Math.floor(baseDamage * 0.5);
  }

  // 6.7 Other Final Modifiers
  // Screens (Reflect/Light Screen) - Ignored by Crit and Infiltrator
  if (!move.isCrit && attacker.ability !== 'Infiltrator') {
      const screenMult = env.isSingles ? 0.5 : 0.66; // approx 2/3 for doubles
      if (env.isReflect && isPhysical) baseDamage = Math.floor(baseDamage * screenMult);
      if (env.isLightScreen && isSpecial) baseDamage = Math.floor(baseDamage * screenMult);
  }

  // Life Orb
  if (attacker.item === 'Life Orb') baseDamage = Math.floor(baseDamage * 1.3);

  // Expert Belt
  if (attacker.item === 'Expert Belt' && typeMult > 1) baseDamage = Math.floor(baseDamage * 1.2);

  // Tinted Lens
  if (attacker.ability === 'Tinted Lens' && typeMult < 1 && typeMult > 0) baseDamage = Math.floor(baseDamage * 2.0);

  // Solid Rock / Filter / Multiscale (Reduced by Mold Breaker)
  if ((hasDefAbility('Solid Rock') || hasDefAbility('Filter')) && typeMult > 1) baseDamage = Math.floor(baseDamage * 0.75);

  if (hasDefAbility('Multiscale') && (!defender.currentHp || defender.currentHp === 100)) baseDamage = Math.floor(baseDamage * 0.5);

  // Tough Claws
  if (attacker.ability === 'Tough Claws' && flags.contact) baseDamage = Math.floor(baseDamage * 1.3);

  // Punk Rock (Defender)
  if (hasDefAbility('Punk Rock') && flags.sound) baseDamage = Math.floor(baseDamage * 0.5);

  // Dry Skin (Fire weakness)
  if (hasDefAbility('Dry Skin') && MoveType === Type.Fire) baseDamage = Math.floor(baseDamage * 1.25);

  // Resist Berries
  baseDamage = Math.floor(baseDamage * getResistBerryMultiplier(defender.item, MoveType, typeMult));

  // ==========================================
  // 7. ROLLS (Random Factor 0.85 - 1.00)
  // ==========================================
  const rolls = [];
  for (let i = 85; i <= 100; i++) {
      rolls.push(Math.floor(baseDamage * i / 100));
  }

  // Multi-Hit Handling
  let hits = move.hits;
  if (attacker.ability === 'Skill Link' && [2,3,4,5].includes(move.hits) && move.hits < 5) {
      hits = 5; // Skill Link forces max hits
  }
  
  if (hits > 1) {
      for (let i = 0; i < rolls.length; i++) {
          rolls[i] = rolls[i] * hits;
      }
  }

  return {
      rolls,
      min: rolls[0],
      max: rolls[rolls.length - 1],
      effectiveness: typeMult,
      koChanceText: '',
      finalBp: BP
  };
};

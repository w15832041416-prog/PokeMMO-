
import React from 'react';
import { DamageResult, Pokemon } from '../types';
import { calculateHP } from '../services/calculator';

interface ResultCardProps {
  result: DamageResult;
  defender: Pokemon;
  effectiveness: number;
}

const ResultCard: React.FC<ResultCardProps> = ({ result, defender, effectiveness }) => {
  const maxHP = calculateHP(defender);
  const currentHP = defender.currentHp !== undefined ? defender.currentHp : maxHP;
  
  // Percentages relative to MAX HP
  const pctCurrent = (currentHP / maxHP) * 100;
  const pctMinDmg = (result.min / maxHP) * 100;
  const pctMaxDmg = (result.max / maxHP) * 100;
  
  // Calculate segments (All relative to 0-100 scale of the bar)
  // 1. Safe End: Where the HP bar stops if MAX damage is rolled (Minimum surviving HP)
  const safeEnd = Math.max(0, pctCurrent - pctMaxDmg);
  
  // 2. Risk End: Where the HP bar stops if MIN damage is rolled (Maximum surviving HP)
  // The area between Safe End and Risk End is the "Range" (At Risk)
  const riskEnd = Math.max(0, pctCurrent - pctMinDmg);

  // Widths for the segments
  const widthSafe = safeEnd;
  const widthRisk = riskEnd - safeEnd;
  const widthGuaranteed = Math.max(0, pctCurrent - riskEnd); // The rest of current HP that is definitely gone

  // Text Displays
  const minText = ((result.min / maxHP) * 100).toFixed(1);
  const maxText = ((result.max / maxHP) * 100).toFixed(1);

  // KO Logic
  const guaranteedKO = result.rolls.filter(r => r >= currentHP).length;
  const koChance = (guaranteedKO / 16) * 100;
  
  let hitText = "";
  if (koChance >= 100) {
      hitText = "确定一击必杀 (Guaranteed OHKO)";
  } else if (koChance > 0) {
      hitText = `${koChance.toFixed(1)}% 几率一击必杀`;
  } else {
      const avgDmg = (result.min + result.max) / 2;
      const hits = Math.ceil(currentHP / avgDmg);
      if (hits <= 1) hitText = "确定一击必杀";
      else if (hits === 2) hitText = "确定两击必杀 (Guaranteed 2HKO)";
      else if (hits === 3) hitText = "确定三击必杀 (Guaranteed 3HKO)";
      else if (hits === 4) hitText = "确定四击必杀 (Guaranteed 4HKO)";
      else hitText = `约需 ${hits} 次攻击击倒`;
      
      if (hits === 2 && result.max * 2 >= currentHP && result.min * 2 < currentHP) {
           hitText = "高概率两击必杀 (Possible 2HKO)";
      }
  }

  let effectText = "";
  if (effectiveness > 1) effectText = "效果绝佳!";
  if (effectiveness < 1 && effectiveness > 0) effectText = "效果不好...";
  if (effectiveness === 0) effectText = "无效!";

  const getHpColor = (pct: number) => {
      if (pct > 50) return 'bg-green-500';
      if (pct > 20) return 'bg-yellow-500';
      return 'bg-red-500';
  };

  return (
    <div className="bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700 rounded-xl p-5 shadow-2xl relative overflow-hidden transition-all duration-300">
        {/* Glow effect based on effectiveness */}
        {effectiveness > 1 && <div className="absolute top-0 right-0 w-32 h-32 bg-red-500 blur-[60px] opacity-20 pointer-events-none"></div>}
        {effectiveness < 1 && <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500 blur-[60px] opacity-20 pointer-events-none"></div>}

        <div className="flex justify-between items-end mb-2 relative z-10">
            <div>
                <span className="text-xs text-gray-400 block mb-0.5">预估伤害 (Damage) {result.finalBp > 0 && <span className="text-gray-500 font-mono">BP:{result.finalBp}</span>}</span>
                <h1 className="text-3xl font-black text-white tracking-tighter leading-none">
                    {minText}% <span className="text-lg text-gray-500 font-normal">-</span> {maxText}%
                </h1>
            </div>
            <div className="text-right">
                <span className={`block font-bold text-lg ${effectiveness > 1 ? 'text-red-400' : effectiveness < 1 ? 'text-blue-400' : 'text-gray-400'}`}>
                    {effectText}
                </span>
                <span className="text-xs text-gray-500 font-mono">
                    {result.min} - {result.max} HP
                </span>
            </div>
        </div>

        {/* Visual HP Bar */}
        <div className="relative mt-5 mb-1">
            <div className="flex justify-between text-[10px] text-gray-500 font-bold mb-1 uppercase tracking-wider">
                <span>HP 状态</span>
                <span>{currentHP} / {maxHP}</span>
            </div>
            
            {/* Bar Container */}
            <div className="w-full h-7 bg-gray-950 rounded-full overflow-hidden relative shadow-inner border border-gray-700/50 flex">
                {/* Segment 1: Safe HP (Remains after max damage) */}
                <div 
                    className={`h-full transition-all duration-300 ${getHpColor(widthSafe)}`} 
                    style={{ width: `${widthSafe}%` }}
                ></div>

                {/* Segment 2: Risk Range (Might be lost) */}
                <div 
                    className="h-full bg-yellow-500/90 animate-pulse relative"
                    style={{ width: `${widthRisk}%` }}
                >
                    {/* Stripes pattern for better visibility */}
                    <div className="absolute inset-0 w-full h-full opacity-30" 
                         style={{backgroundImage: 'linear-gradient(45deg, #000 25%, transparent 25%, transparent 50%, #000 50%, #000 75%, transparent 75%, transparent)', backgroundSize: '10px 10px'}}>
                    </div>
                </div>

                {/* Segment 3: Guaranteed Loss (Will definitely be lost) */}
                <div 
                    className="h-full bg-red-600 border-l border-red-800"
                    style={{ width: `${widthGuaranteed}%` }}
                ></div>
                
                {/* Remaining Empty Space is handled by flex container not being filled if sum < 100 */}
            </div>
            
            {/* Legend for clarity */}
            <div className="flex gap-4 mt-2 justify-center opacity-80">
                 <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-green-500"></div>
                    <span className="text-[10px] text-gray-500">剩余</span>
                 </div>
                 <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
                    <span className="text-[10px] text-gray-500">浮动</span>
                 </div>
                 <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-red-600"></div>
                    <span className="text-[10px] text-gray-500">必扣</span>
                 </div>
            </div>
        </div>

        <div className="mt-3 flex flex-col md:flex-row md:items-center justify-between gap-2 text-xs font-mono relative z-10">
            <div className="flex items-center gap-2">
                 <span className={`px-2 py-1 rounded bg-gray-950 border border-gray-700 font-bold ${koChance >= 100 ? 'text-red-400 border-red-900/50' : koChance > 0 ? 'text-orange-400 border-orange-900/50' : 'text-blue-400 border-blue-900/50'}`}>
                    {hitText}
                 </span>
            </div>
            {currentHP < maxHP && (
                <span className="text-gray-500">
                    (基于当前 {((currentHP/maxHP)*100).toFixed(0)}% HP 计算)
                </span>
            )}
        </div>
    </div>
  );
};

export default ResultCard;

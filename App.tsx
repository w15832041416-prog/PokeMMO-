
import React, { useState, useMemo } from 'react';
import PokemonCard from './components/PokemonCard';
import MovePanel from './components/MovePanel';
import ResultCard from './components/ResultCard';
import { Pokemon, Move, Environment, Type, Category } from './types';
import { calculateDamage, calculateHP } from './services/calculator';
import { PRESET_POKEMON } from './data/pokedex';

// Initial Empty States
const defaultStats = { hp: 100, atk: 100, def: 100, spa: 100, spd: 100, spe: 100 };
const defaultEvs = { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 }; // Correct EVs default to 0
const defaultBoosts = { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 };

// Using presets to initialize
const initialAttacker: Pokemon = {
  ...PRESET_POKEMON[0] as any, // Garchomp
  level: 50,
  evs: { ...defaultEvs, atk: 252, spe: 252 },
  ivs: { hp: 31, atk: 31, def: 31, spa: 31, spd: 31, spe: 31 },
  nature: 'Jolly',
  item: '',
  status: '',
  boosts: { ...defaultBoosts }
};

const initialDefender: Pokemon = {
  ...PRESET_POKEMON[5] as any, // Starmie
  level: 50,
  evs: { ...defaultEvs, hp: 252, def: 4 },
  ivs: { hp: 31, atk: 31, def: 31, spa: 31, spd: 31, spe: 31 },
  nature: 'Bold',
  item: '',
  status: '',
  boosts: { ...defaultBoosts }
};

const initialMove: Move = {
  name: 'Earthquake', // Use English ID key for consistency
  type: Type.Ground,
  category: Category.Physical,
  power: 100,
  accuracy: 100,
  hits: 1,
  isCrit: false
};

const initialEnv: Environment = {
  weather: 'None',
  terrain: 'None',
  isSingles: true,
  isReflect: false,
  isLightScreen: false
};

// Decorative Watermark Sticker - Moved to static position to avoid blocking view
const WatermarkSticker = () => (
  <div className="flex justify-center items-center mt-8 mb-4 pointer-events-none select-none opacity-90 scale-95 lg:scale-100">
     <div className="relative transform -rotate-2 bg-gray-900/80 backdrop-blur-md border border-pink-400/40 rounded-full py-2 pl-2 pr-4 flex items-center gap-3 shadow-lg hover:rotate-0 transition-transform duration-300">
        {/* Pink Anime Girl Icon (SVG) */}
        <div className="w-10 h-10 rounded-full border-2 border-pink-300 bg-pink-50 overflow-hidden relative shadow-inner shrink-0 flex items-center justify-center">
            <svg viewBox="0 0 100 100" className="w-full h-full">
                {/* Hair Back */}
                <path d="M10,50 Q10,10 50,10 Q90,10 90,50 L90,85 Q50,95 10,85 Z" fill="#F472B6" />
                {/* Face */}
                <circle cx="50" cy="55" r="32" fill="#FFE4C4" />
                {/* Bangs */}
                <path d="M15,45 Q50,65 85,45 Q85,25 50,25 Q15,25 15,45" fill="#F472B6" />
                {/* Eyes */}
                <circle cx="38" cy="60" r="4" fill="#1F2937" />
                <circle cx="62" cy="60" r="4" fill="#1F2937" />
                {/* Shine */}
                <circle cx="40" cy="58" r="1.5" fill="white" />
                <circle cx="64" cy="58" r="1.5" fill="white" />
                {/* Blush */}
                <ellipse cx="28" cy="66" rx="3" ry="1.5" fill="#FBCFE8" />
                <ellipse cx="72" cy="66" rx="3" ry="1.5" fill="#FBCFE8" />
                {/* Mouth */}
                <path d="M46,72 Q50,75 54,72" fill="none" stroke="#DB2777" strokeWidth="2" strokeLinecap="round" />
            </svg>
        </div>
        
        <div className="flex flex-col">
            <span className="text-[10px] text-pink-300 font-bold leading-none mb-0.5">更多攻略请在</span>
            <span className="text-xs text-white font-black leading-none">咸鱼搜索 <span className="text-yellow-400">攻略研究所</span></span>
        </div>
        
        {/* Decorative Tape Element */}
        <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-6 h-3 bg-white/30 rotate-2 backdrop-blur-sm border-l border-r border-white/10 shadow-sm"></div>
     </div>
  </div>
);

// Mini Sticky Result Component
const StickyResultBar = ({ min, max, maxHP, rolls, currentHP }: { min: number, max: number, maxHP: number, rolls: number[], currentHP: number }) => {
    const minText = ((min / maxHP) * 100).toFixed(1);
    const maxText = ((max / maxHP) * 100).toFixed(1);
    const guaranteedKO = rolls.filter(r => r >= currentHP).length;
    const koChance = (guaranteedKO / 16) * 100;
    
    let koColor = 'text-gray-400';
    if(koChance >= 100) koColor = 'text-red-400';
    else if(koChance > 0) koColor = 'text-orange-400';

    return (
        <div 
            className="fixed bottom-0 left-0 right-0 bg-gray-900/95 border-t border-gray-700 pt-3 px-3 z-50 backdrop-blur-md shadow-[0_-5px_15px_rgba(0,0,0,0.5)] lg:hidden"
            style={{ paddingBottom: 'calc(0.75rem + env(safe-area-inset-bottom))' }}
        >
            <div className="max-w-md mx-auto flex justify-between items-center">
                <div className="flex flex-col">
                     <span className="text-[10px] text-gray-500 font-bold uppercase">伤害范围 (Range)</span>
                     <span className="text-xl font-black text-white leading-none">
                         {minText}% <span className="text-gray-600">-</span> {maxText}%
                     </span>
                </div>
                <div className="text-right">
                    <span className={`text-sm font-bold ${koColor}`}>
                         {koChance >= 100 ? '确一 (OHKO)' : koChance > 0 ? `${koChance.toFixed(0)}% 几率击杀` : '无法击杀'}
                    </span>
                    <div className="w-24 h-1.5 bg-gray-800 rounded-full mt-1 overflow-hidden ml-auto">
                        <div className="h-full bg-gradient-to-r from-green-500 to-red-500" style={{width: `${Math.min(100, koChance)}%`}}></div>
                    </div>
                </div>
            </div>
        </div>
    );
};

function App() {
  const [attacker, setAttacker] = useState<Pokemon>(initialAttacker);
  const [defender, setDefender] = useState<Pokemon>(initialDefender);
  const [move, setMove] = useState<Move>(initialMove);
  const [env, setEnv] = useState<Environment>(initialEnv);

  // Real-time calculation
  const result = useMemo(() => {
    return calculateDamage(attacker, defender, move, env);
  }, [attacker, defender, move, env]);

  const handleSwap = () => {
      if(navigator.vibrate) navigator.vibrate(15);
      const tempAttacker = { ...attacker };
      const tempDefender = { ...defender };
      setAttacker(tempDefender);
      setDefender(tempAttacker);
  };

  const defMaxHP = calculateHP(defender);
  const defCurrentHP = defender.currentHp !== undefined ? defender.currentHp : defMaxHP;

  return (
    <div className="min-h-screen bg-[#0d1117] text-gray-100 font-sans selection:bg-primary-500/30">
      <div className="max-w-md lg:max-w-7xl mx-auto pb-28 lg:pb-12 relative">
        
        {/* Header - Added Safe Area Top Padding */}
        <header 
            className="flex items-center justify-between px-4 lg:px-6 border-b border-gray-800 bg-[#0d1117] sticky top-0 z-40 bg-opacity-90 backdrop-blur-sm"
            style={{ paddingTop: 'calc(0.75rem + env(safe-area-inset-top))', paddingBottom: '0.75rem' }}
        >
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse"></div>
            <h1 className="ml-1 font-bold text-lg tracking-tight text-gray-200">PokeMMO <span className="text-primary-400">DMG</span></h1>
          </div>
          <button 
             onClick={() => {
                 if(navigator.vibrate) navigator.vibrate(10);
                 setAttacker(initialAttacker);
                 setDefender(initialDefender);
                 setMove(initialMove);
                 setEnv(initialEnv);
             }}
             className="text-xs font-bold px-3 py-1.5 bg-gray-800 rounded border border-gray-700 text-gray-400 active:bg-gray-700 active:scale-95 transition-all hover:bg-gray-700 hover:text-white"
          >
              重置
          </button>
        </header>

        <div className="p-4 lg:p-6 space-y-5 lg:space-y-0">
            
            {/* Desktop Grid Layout (3 Columns) vs Mobile Flex Column */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                
                {/* 1. Attacker Column (Left) */}
                <div className="lg:col-span-4 order-2 lg:order-1">
                    <PokemonCard role="Attacker" pokemon={attacker} setPokemon={setAttacker} />
                </div>

                {/* 2. Middle Column (Result + Moves + Swap) */}
                <div className="lg:col-span-4 order-1 lg:order-2 flex flex-col gap-5">
                    {/* Result Area */}
                    <ResultCard result={result} defender={defender} effectiveness={result.effectiveness} />
                    
                    {/* Swap Button Area */}
                    {/* Mobile: Negative margin overlap */}
                    <div className="flex items-center justify-center -my-5 lg:my-0 relative z-10 lg:z-0 pointer-events-none lg:pointer-events-auto">
                        <button 
                            onClick={handleSwap}
                            className="pointer-events-auto flex items-center justify-center w-14 h-14 rounded-full bg-gray-800 border-4 border-[#0d1117] text-gray-400 active:text-primary-400 hover:text-primary-400 active:bg-gray-900 active:scale-95 transition-all shadow-xl group touch-manipulation lg:w-full lg:h-12 lg:rounded-xl lg:border lg:border-gray-700 lg:bg-gray-800 lg:hover:bg-gray-750"
                            title="交换位置"
                        >
                            <span className="hidden lg:inline mr-2 text-sm font-bold">交换攻防方 (Swap)</span>
                            <svg className="w-6 h-6 group-active:rotate-180 transition-transform duration-300 lg:hidden" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4"></path>
                            </svg>
                            <svg className="w-5 h-5 hidden lg:block" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"></path>
                            </svg>
                        </button>
                    </div>

                    <div className="hidden lg:block">
                        <MovePanel move={move} setMove={setMove} env={env} setEnv={setEnv} />
                    </div>
                </div>

                {/* 3. Defender Column (Right) */}
                <div className="lg:col-span-4 order-3 lg:order-3">
                    <PokemonCard role="Defender" pokemon={defender} setPokemon={setDefender} />
                </div>

                {/* Mobile: Move Panel comes last */}
                <div className="lg:hidden order-4">
                     <MovePanel move={move} setMove={setMove} env={env} setEnv={setEnv} />
                </div>

            </div>

            {/* Watermark Sticker - Placed statically here to act as a signature/footer badge without blocking view */}
            <WatermarkSticker />

            <footer className="text-center text-[10px] text-gray-600 pt-2 pb-2">
                 PokeMMO 分析器 运筹帷幄
            </footer>
        </div>
      </div>
      
      {/* Sticky Bottom Result for Real-time Feedback while scrolling - Mobile Only */}
      <StickyResultBar 
        min={result.min} 
        max={result.max} 
        rolls={result.rolls}
        maxHP={defMaxHP}
        currentHP={defCurrentHP}
      />
    </div>
  );
}

export default App;

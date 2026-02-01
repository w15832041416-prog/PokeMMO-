
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Move, Type, Category, Environment } from '../types';
import { TYPE_CN } from '../constants';
import { MOVES_DEX, MoveData } from '../data/moves';

interface MovePanelProps {
  move: Move;
  setMove: (m: Move) => void;
  env: Environment;
  setEnv: (e: Environment) => void;
}

const MovePanel: React.FC<MovePanelProps> = ({ move, setMove, env, setEnv }) => {
  const types = Object.keys(Type).filter(k => isNaN(Number(k)) && k !== 'None');
  
  // UI State
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [isManualMode, setIsManualMode] = useState(false); // Toggle for manual input override
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Sync searchQuery when move changes externally
  useEffect(() => {
     const knownMove = MOVES_DEX.find(m => m.n === move.name);
     if (knownMove) {
        // We do not set search query here to avoid overwriting user input
     }
  }, [move.name]);

  // Focus search on open
  useEffect(() => {
      if (isSearching && inputRef.current) {
          inputRef.current.focus();
      }
  }, [isSearching]);

  // Click outside to close search
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setIsSearching(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredMoves = useMemo(() => {
      if (!searchQuery) return MOVES_DEX.slice(0, 50); 
      const lowerQ = searchQuery.toLowerCase();
      // Sort by match quality: exact match > starts with > includes
      return MOVES_DEX.filter(m => 
          m.n.toLowerCase().includes(lowerQ) || 
          m.cn.includes(lowerQ)
      ).sort((a, b) => {
          const aStarts = a.n.toLowerCase().startsWith(lowerQ) || a.cn.startsWith(lowerQ);
          const bStarts = b.n.toLowerCase().startsWith(lowerQ) || b.cn.startsWith(lowerQ);
          if (aStarts && !bStarts) return -1;
          if (!aStarts && bStarts) return 1;
          return 0;
      }).slice(0, 50);
  }, [searchQuery]);

  const handleSelectMove = (m: MoveData) => {
      setMove({
          ...move,
          name: m.n,
          type: m.t,
          category: m.c,
          power: m.p, // Variable moves might have 0 power, dealt with in calculator or manual mode
          accuracy: m.acc || 100,
          flags: m.f,
          isVar: m.isVar
      });
      setSearchQuery("");
      setIsSearching(false);
      setIsManualMode(false); 
      if(navigator.vibrate) navigator.vibrate(10);
  };

  const getMoveDisplayName = () => {
      const knownMove = MOVES_DEX.find(m => m.n === move.name);
      if (knownMove) return `${knownMove.cn} (${knownMove.n})`;
      return move.name;
  };

  return (
    <div className="bg-gray-850 border border-gray-750 rounded-xl p-4 shadow-lg pb-6">
       <div className="flex justify-between items-center mb-3">
           <h2 className="text-xs font-bold uppercase tracking-wider text-gray-400">技能选择 & 环境</h2>
           <button 
               onClick={() => {
                   setIsManualMode(!isManualMode);
                   if(navigator.vibrate) navigator.vibrate(5);
               }}
               className={`text-[10px] px-3 py-1.5 rounded-lg border transition-colors touch-manipulation active:scale-95 ${isManualMode ? 'bg-primary-500/20 text-primary-400 border-primary-500' : 'bg-gray-800 text-gray-500 border-gray-700'}`}
           >
               {isManualMode ? '自定义模式: 开启' : '自定义模式: 关闭'}
           </button>
       </div>
       
       {/* Main Move Selector */}
       <div className="mb-6 relative" ref={searchContainerRef}>
           {!isSearching ? (
               <div 
                   className="w-full bg-gray-900 text-white p-4 rounded-xl cursor-pointer hover:bg-gray-800 active:bg-gray-800 active:scale-[0.99] border border-gray-700 transition-all flex justify-between items-center group shadow-md"
                   onClick={() => {
                       setSearchQuery("");
                       setIsSearching(true);
                       if(navigator.vibrate) navigator.vibrate(5);
                   }}
               >
                   <div className="flex items-center gap-4 overflow-hidden">
                       <span className={`flex-shrink-0 w-10 h-10 flex items-center justify-center rounded-full bg-gray-800 border border-gray-600 font-bold text-sm shadow-inner ${move.category === Category.Physical ? 'text-orange-400' : 'text-blue-400'}`}>
                           {move.category === Category.Physical ? '物' : '特'}
                       </span>
                       <div className="flex flex-col truncate">
                           <span className="font-bold text-xl truncate group-hover:text-primary-400 transition-colors">{getMoveDisplayName()}</span>
                           <span className={`text-sm ${move.type === Type.None ? 'text-gray-500' : 'text-gray-400'}`}>
                               {move.power > 0 ? `基础威力 ${move.power}` : '变化威力 (自动计算)'} · {TYPE_CN[move.type]}
                           </span>
                       </div>
                   </div>
                   <svg className="w-6 h-6 text-gray-600 group-hover:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
               </div>
           ) : (
               <div className="relative">
                   <input 
                       ref={inputRef}
                       type="text"
                       placeholder="搜索技能名称..."
                       className="w-full bg-gray-950 text-white border-2 border-primary-500 rounded-xl p-4 outline-none text-lg shadow-xl"
                       value={searchQuery}
                       onChange={(e) => setSearchQuery(e.target.value)}
                   />
                   <div className="absolute top-full left-0 right-0 mt-2 bg-gray-900 border border-gray-700 rounded-xl shadow-2xl max-h-[60vh] overflow-y-auto z-50 no-scrollbar">
                       {filteredMoves.map(m => (
                           <div 
                               key={m.n}
                               className="px-5 py-4 active:bg-gray-800 cursor-pointer border-b border-gray-800 last:border-0 flex flex-col"
                               onClick={() => handleSelectMove(m)}
                           >
                               <div className="flex justify-between items-center">
                                   <span className="font-bold text-gray-200 text-lg">{m.cn}</span>
                                   <span className={`text-[10px] px-2 py-1 rounded bg-gray-700 text-gray-300`}>{TYPE_CN[m.t]}</span>
                               </div>
                               <div className="flex justify-between items-center mt-1">
                                    <span className="text-sm text-gray-500">{m.n}</span>
                                    <span className="text-xs font-mono text-gray-400">
                                        {m.c === Category.Physical ? '物理' : '特殊'} {m.p > 0 ? m.p : '-'}
                                    </span>
                               </div>
                               {m.desc && <span className="text-xs text-yellow-600 mt-1">{m.desc}</span>}
                           </div>
                       ))}
                       {filteredMoves.length === 0 && (
                           <div className="px-5 py-4 text-gray-500 text-base">未找到技能</div>
                       )}
                   </div>
               </div>
           )}
       </div>

       {/* Detailed Inputs (Hidden unless manual mode or needed) */}
       {(isManualMode) && (
           <div className="grid grid-cols-3 gap-3 mb-6 animate-fade-in bg-gray-900/50 p-3 rounded-lg border border-gray-800">
               <div className="col-span-1">
                   <label className="text-xs text-gray-500 block mb-1.5 font-bold">威力</label>
                   <input 
                       type="number"
                       value={move.power}
                       onChange={(e) => setMove({...move, power: parseInt(e.target.value) || 0})}
                       className="w-full bg-gray-950 text-white p-2 rounded border border-gray-700 text-center font-bold text-base focus:border-primary-500 outline-none"
                   />
               </div>
               <div className="col-span-1">
                   <label className="text-xs text-gray-500 block mb-1.5 font-bold">属性</label>
                   <select 
                        value={move.type}
                        onChange={(e) => setMove({...move, type: e.target.value as Type})}
                        className="w-full bg-gray-950 text-white p-2 rounded text-xs outline-none border border-gray-700 focus:border-primary-500 h-[42px]"
                   >
                        {types.map(t => <option key={t} value={t}>{TYPE_CN[t]}</option>)}
                   </select>
               </div>
               <div className="col-span-1">
                   <label className="text-xs text-gray-500 block mb-1.5 font-bold">分类</label>
                   <select 
                        value={move.category}
                        onChange={(e) => setMove({...move, category: e.target.value as Category})}
                        className="w-full bg-gray-950 text-white p-2 rounded text-xs outline-none border border-gray-700 focus:border-primary-500 h-[42px]"
                   >
                        <option value={Category.Physical}>物理</option>
                        <option value={Category.Special}>特殊</option>
                   </select>
               </div>
           </div>
       )}

       <div className="mb-6">
            <div 
                className={`flex items-center justify-center py-3 rounded-lg border border-gray-700 cursor-pointer transition-all active:scale-[0.98] ${move.isCrit ? 'bg-red-500/10 border-red-500/50' : 'bg-gray-950 active:bg-gray-800'}`} 
                onClick={() => {
                    setMove({...move, isCrit: !move.isCrit});
                    if(navigator.vibrate) navigator.vibrate(10);
                }}
            >
                <span className={`text-sm font-bold ${move.isCrit ? 'text-red-400' : 'text-gray-500'}`}>
                    {move.isCrit ? '🔥 击中要害 (Critical Hit)' : '普通命中 (Normal)'}
                </span>
            </div>
       </div>

       {/* Environment Toggles */}
       <div>
           <label className="text-[10px] text-gray-500 block mb-3 font-bold uppercase tracking-wide">场地状态 (Weather & Screens)</label>
           <div className="grid grid-cols-3 gap-3 mb-3">
               <button 
                 onClick={() => {
                     setEnv({...env, weather: env.weather === 'Sun' ? 'None' : 'Sun'});
                     if(navigator.vibrate) navigator.vibrate(5);
                 }}
                 className={`py-3 rounded-lg text-xs font-bold border transition-all active:scale-95 ${env.weather === 'Sun' ? 'bg-orange-500/20 border-orange-500 text-orange-400' : 'bg-gray-950 border-gray-700 text-gray-500'}`}
               >
                 ☀️ 晴天
               </button>
               <button 
                 onClick={() => {
                     setEnv({...env, weather: env.weather === 'Rain' ? 'None' : 'Rain'});
                     if(navigator.vibrate) navigator.vibrate(5);
                 }}
                 className={`py-3 rounded-lg text-xs font-bold border transition-all active:scale-95 ${env.weather === 'Rain' ? 'bg-blue-500/20 border-blue-500 text-blue-400' : 'bg-gray-950 border-gray-700 text-gray-500'}`}
               >
                 🌧️ 雨天
               </button>
               <button 
                 onClick={() => {
                     setEnv({...env, weather: env.weather === 'Sand' ? 'None' : 'Sand'});
                     if(navigator.vibrate) navigator.vibrate(5);
                 }}
                 className={`py-3 rounded-lg text-xs font-bold border transition-all active:scale-95 ${env.weather === 'Sand' ? 'bg-yellow-600/20 border-yellow-600 text-yellow-500' : 'bg-gray-950 border-gray-700 text-gray-500'}`}
               >
                 🌪️ 沙暴
               </button>
           </div>
           
           <div className="grid grid-cols-2 gap-3">
               <button 
                 onClick={() => {
                     setEnv({...env, isReflect: !env.isReflect});
                     if(navigator.vibrate) navigator.vibrate(5);
                 }}
                 className={`py-3 rounded-lg text-xs font-bold border transition-all active:scale-95 ${env.isReflect ? 'bg-pink-500/20 border-pink-500 text-pink-400' : 'bg-gray-950 border-gray-700 text-gray-500'}`}
               >
                 ▣ 反射壁
               </button>
               <button 
                 onClick={() => {
                     setEnv({...env, isLightScreen: !env.isLightScreen});
                     if(navigator.vibrate) navigator.vibrate(5);
                 }}
                 className={`py-3 rounded-lg text-xs font-bold border transition-all active:scale-95 ${env.isLightScreen ? 'bg-indigo-500/20 border-indigo-500 text-indigo-400' : 'bg-gray-950 border-gray-700 text-gray-500'}`}
               >
                 □ 光墙
               </button>
           </div>
       </div>
    </div>
  );
};

export default MovePanel;

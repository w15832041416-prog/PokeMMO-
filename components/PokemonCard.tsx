
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Pokemon, Type, Stats } from '../types';
import StatBar from './StatBar';
import { STATUS_CN, TYPE_CN, NATURE_MULTIPLIERS, ABILITY_CN, ITEM_CN } from '../constants';
import { SPECIES_DEX, createPokemonFromSpecies } from '../data/pokedex';
import { calculateStat } from '../services/calculator';

interface PokemonCardProps {
  role: 'Attacker' | 'Defender';
  pokemon: Pokemon;
  setPokemon: (p: Pokemon) => void;
}

const STAT_LABELS: Record<keyof Stats, string> = {
    hp: 'HP',
    atk: '攻击',
    def: '防御',
    spa: '特攻',
    spd: '特防',
    spe: '速度'
};

// --- Internal Helper Components ---

// Reusable Searchable Dropdown Component
interface SearchableSelectProps {
    label: string;
    value: string;
    onChange: (val: string) => void;
    options: { value: string; label: string; group?: string }[];
    placeholder?: string;
}

const SearchableSelect: React.FC<SearchableSelectProps> = ({ label, value, onChange, options, placeholder = "搜索..." }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [query, setQuery] = useState("");
    const containerRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    // Close when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // Focus input when opened
    useEffect(() => {
        if (isOpen && inputRef.current) {
            inputRef.current.focus();
            setQuery(""); 
        }
    }, [isOpen]);

    const filteredOptions = useMemo(() => {
        if (!query) return options;
        const lowerQ = query.toLowerCase();
        return options.filter(opt => 
            opt.label.toLowerCase().includes(lowerQ) || 
            opt.value.toLowerCase().includes(lowerQ)
        );
    }, [options, query]);

    const currentLabel = options.find(o => o.value === value)?.label || value || "未选择";

    return (
        <div className="relative" ref={containerRef}>
            <label className="text-[10px] text-gray-500 block mb-1.5 font-bold uppercase tracking-wide">{label}</label>
            {!isOpen ? (
                <div 
                    className="w-full bg-gray-950 rounded-lg py-3 px-3 text-sm border border-gray-700 text-gray-300 cursor-pointer active:border-primary-500 active:bg-gray-900 transition-colors flex justify-between items-center shadow-sm"
                    onClick={() => {
                        if(navigator.vibrate) navigator.vibrate(5);
                        setIsOpen(true);
                    }}
                >
                    <span className="truncate mr-2">{currentLabel}</span>
                    <svg className="w-5 h-5 text-gray-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                </div>
            ) : (
                <div className="absolute top-0 left-0 right-0 z-50">
                    <input 
                        ref={inputRef}
                        type="text"
                        className="w-full bg-gray-950 text-white border-2 border-primary-500 rounded-t-lg py-3 px-3 outline-none text-base shadow-xl"
                        placeholder={placeholder}
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                    />
                    <div className="bg-gray-900 border-x border-b border-gray-700 rounded-b-lg max-h-60 overflow-y-auto shadow-2xl no-scrollbar">
                        {filteredOptions.length === 0 && <div className="p-3 text-gray-500 text-sm text-center">无匹配项</div>}
                        {filteredOptions.map((opt) => (
                            <div 
                                key={opt.value}
                                className={`px-4 py-3 text-sm cursor-pointer active:bg-gray-800 border-b border-gray-800 last:border-0 flex flex-col ${opt.value === value ? 'bg-gray-800/80 text-primary-400' : 'text-gray-300'}`}
                                onClick={() => {
                                    if(navigator.vibrate) navigator.vibrate(10);
                                    onChange(opt.value);
                                    setIsOpen(false);
                                }}
                            >
                                <span className="font-bold">{opt.label}</span>
                                {opt.value && <span className="text-[10px] text-gray-600 font-mono">{opt.value}</span>}
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

// --- Main Component ---

const PokemonCard: React.FC<PokemonCardProps> = ({ role, pokemon, setPokemon }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  
  // Search State for Pokemon Name
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setIsSearching(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredPokemon = useMemo(() => {
      if (!searchQuery) return SPECIES_DEX.slice(0, 20); 
      const lowerQ = searchQuery.toLowerCase();
      return SPECIES_DEX.filter(p => 
          p.n.toLowerCase().includes(lowerQ) || 
          p.id.toString() === lowerQ
      ).slice(0, 50);
  }, [searchQuery]);

  const handleSelectPokemon = (species: typeof SPECIES_DEX[0]) => {
      const newMon = createPokemonFromSpecies(species);
      setPokemon({
          ...newMon,
          level: pokemon.level, 
          status: '',
          boosts: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 }
      });
      setSearchQuery("");
      setIsSearching(false);
      if(navigator.vibrate) navigator.vibrate(10);
  };

  const updateBoost = (stat: keyof Stats, val: number) => {
    setPokemon({
      ...pokemon,
      boosts: { ...pokemon.boosts, [stat]: val }
    });
  };
  
  const updateStatValue = (category: 'baseStats' | 'ivs' | 'evs', stat: keyof Stats, val: string) => {
      let num = parseInt(val);
      if (isNaN(num)) num = 0;
      
      if (category === 'ivs') num = Math.min(31, Math.max(0, num));
      if (category === 'evs') num = Math.min(252, Math.max(0, num));
      if (category === 'baseStats') num = Math.max(999, Math.max(1, num));

      setPokemon({
          ...pokemon,
          [category]: { ...pokemon[category], [stat]: num }
      });
  };

  const getRealStat = (stat: keyof Stats) => {
      const nature = NATURE_MULTIPLIERS[pokemon.nature];
      let mult = 1.0;
      // Strict check: Only apply if NOT Neutral (neutral defined as plus === minus)
      if (nature.plus !== nature.minus) {
        if (nature.plus === stat) mult = 1.1;
        if (nature.minus === stat) mult = 0.9;
      }
      return calculateStat(
          pokemon.baseStats[stat],
          pokemon.ivs[stat],
          pokemon.evs[stat],
          pokemon.level,
          mult,
          stat === 'hp'
      );
  };

  const maxHP = getRealStat('hp');
  const currentHP = pokemon.currentHp !== undefined ? pokemon.currentHp : maxHP;
  
  useEffect(() => {
     if (pokemon.currentHp === undefined || pokemon.currentHp > maxHP) {
         setPokemon({ ...pokemon, currentHp: maxHP });
     }
  }, [maxHP]);

  const updateCurrentHP = (val: number) => {
      setPokemon({ ...pokemon, currentHp: Math.min(maxHP, Math.max(0, val)) });
  };

  const handleNatureClick = (stat: keyof Stats, type: 'plus' | 'minus') => {
      if (stat === 'hp') return;
      if(navigator.vibrate) navigator.vibrate(5);

      const currentConfig = NATURE_MULTIPLIERS[pokemon.nature];
      let newPlus = currentConfig.plus;
      let newMinus = currentConfig.minus;

      // Update the target pointer directly
      if (type === 'plus') {
          newPlus = stat;
      } else {
          newMinus = stat;
      }
      
      // Fallback safeguard (should not happen with new constants, but good for safety)
      if (!newPlus) newPlus = 'spe';
      if (!newMinus) newMinus = 'spe';

      // Find the Nature matching this specific combination (including Neutrals like Atk/Atk)
      const foundNature = Object.entries(NATURE_MULTIPLIERS).find(([_, config]) => 
          config.plus === newPlus && config.minus === newMinus
      );
      
      setPokemon({
          ...pokemon,
          nature: foundNature ? foundNature[0] : 'Serious'
      });
  };

  const dexEntry = useMemo(() => SPECIES_DEX.find(s => s.n === pokemon.name), [pokemon.name]);
  
  const abilityOptions = useMemo(() => {
      const native = dexEntry ? dexEntry.a : [pokemon.ability];
      const all = Array.from(new Set([...native, ...Object.keys(ABILITY_CN).filter(k => k !== '')])).sort();
      
      return all.map(a => ({
          value: a,
          label: (native.includes(a) ? '★ ' : '') + (ABILITY_CN[a] || a)
      }));
  }, [dexEntry, pokemon.ability]);

  const itemOptions = useMemo(() => {
      return Object.keys(ITEM_CN).map(k => ({
          value: k,
          label: ITEM_CN[k]
      }));
  }, []);

  const statusOptions = useMemo(() => {
      return Object.keys(STATUS_CN).map(k => ({
          value: k,
          label: STATUS_CN[k]
      }));
  }, []);

  const QuickButton = ({ label, onClick, active }: { label: string, onClick: () => void, active?: boolean }) => (
      <button 
        onClick={(e) => {
            if(navigator.vibrate) navigator.vibrate(5);
            onClick();
        }}
        className={`px-3 py-2 rounded-lg text-xs font-bold border transition-all flex-1 text-center touch-manipulation active:scale-95 ${active 
            ? 'bg-primary-500 text-white border-primary-600 shadow-md' 
            : 'bg-gray-800 text-gray-400 border-gray-700 hover:bg-gray-700'}`}
      >
        {label}
      </button>
  );

  const getNatureColor = (stat: keyof Stats) => {
      const nature = NATURE_MULTIPLIERS[pokemon.nature];
      // Note: We intentionally allow color even if neutral (plus === minus) 
      // so the user can see their selection in the grid
      if (nature.plus === stat) return 'text-red-400'; 
      if (nature.minus === stat) return 'text-blue-400'; 
      return 'text-gray-400';
  };

  return (
    <div className={`relative bg-gray-850 border border-gray-750 rounded-xl p-4 shadow-lg transition-all duration-300 ${role === 'Attacker' ? 'border-l-4 border-l-primary-500' : 'border-l-4 border-l-red-500'}`}>
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1 mr-3 min-w-0">
          <h2 className={`text-xs font-extrabold uppercase tracking-widest mb-1 ${role === 'Attacker' ? 'text-primary-400' : 'text-red-400'}`}>
            {role === 'Attacker' ? '进攻方 (Attacker)' : '防守方 (Defender)'}
          </h2>
          
          {/* Custom Searchable Pokemon Selector */}
          <div className="relative" ref={searchContainerRef}>
              {!isSearching ? (
                  <div 
                    className="w-full bg-transparent text-xl font-bold text-white cursor-pointer active:opacity-70 transition-opacity py-1 truncate flex items-center"
                    onClick={() => {
                        setSearchQuery("");
                        setIsSearching(true);
                        if(navigator.vibrate) navigator.vibrate(5);
                    }}
                  >
                      <span className="truncate">{pokemon.name}</span>
                      <svg className="w-5 h-5 ml-1 flex-shrink-0 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                  </div>
              ) : (
                  <div className="relative">
                      <input 
                        type="text"
                        autoFocus
                        placeholder="搜索..."
                        className="w-full bg-gray-950 text-white border-2 border-primary-500 rounded-lg px-3 py-2.5 outline-none text-base shadow-lg"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                      />
                      <div className="absolute top-full left-0 right-0 mt-1 bg-gray-900 border border-gray-700 rounded-lg shadow-2xl max-h-64 overflow-y-auto z-50 no-scrollbar">
                          {filteredPokemon.map(p => (
                              <div 
                                key={p.id}
                                className="px-4 py-3 active:bg-gray-800 cursor-pointer text-base text-gray-300 flex justify-between items-center border-b border-gray-800 last:border-0"
                                onClick={() => handleSelectPokemon(p)}
                              >
                                  <span>{p.n}</span>
                              </div>
                          ))}
                      </div>
                  </div>
              )}
          </div>

          <div className="flex gap-1.5 mt-2">
            {pokemon.types.map((t, i) => t !== Type.None && (
                <span key={i} className={`text-[10px] px-2 py-0.5 rounded border border-gray-600 bg-gray-800 text-gray-300 font-mono`}>
                    {TYPE_CN[t] || t}
                </span>
            ))}
          </div>
        </div>
        
        <div className="text-right flex flex-col items-end shrink-0">
            <button 
                onClick={() => {
                  setIsExpanded(!isExpanded);
                  if(navigator.vibrate) navigator.vibrate(5);
                }}
                className={`text-xs font-bold px-4 py-2.5 rounded-lg transition-all mb-1 active:scale-95 touch-manipulation ${isExpanded ? 'bg-primary-500 text-white shadow-md' : 'bg-gray-800 text-gray-400 border border-gray-700'}`}
            >
                {isExpanded ? '完成 (Done)' : '编辑属性'}
            </button>
            {!isExpanded && (
                <span className="text-xs text-gray-500 font-mono mt-1">Lv.{pokemon.level}</span>
            )}
        </div>
      </div>

      <div className="space-y-4">
        {!isExpanded && (
            <>
                <div className="mb-2">
                      <StatBar 
                          label="HP" 
                          value={getRealStat('hp')} 
                          max={getRealStat('hp')} 
                          color={role === 'Attacker' ? "bg-green-500" : "bg-green-500"} 
                          isBoostable={false}
                      />
                      {/* Current HP Slider - Thick Touch Target */}
                      <div className="flex items-center gap-3 mt-2 bg-gray-900/50 p-2 rounded-lg border border-gray-800">
                          <span className="text-[10px] text-gray-500 font-bold uppercase w-8 text-right whitespace-nowrap">当前HP</span>
                          <input 
                              type="range" 
                              min="0" max={maxHP} 
                              value={currentHP}
                              onChange={(e) => updateCurrentHP(parseInt(e.target.value))}
                              className="flex-1 h-6 appearance-none bg-transparent cursor-pointer"
                              style={{
                                backgroundImage: `linear-gradient(to right, #22c55e 0%, #22c55e ${(currentHP/maxHP)*100}%, #4a5568 ${(currentHP/maxHP)*100}%, #4a5568 100%)`,
                                backgroundSize: '100% 4px',
                                backgroundRepeat: 'no-repeat',
                                backgroundPosition: 'center'
                              }}
                          />
                          <span className="text-xs font-mono font-bold text-gray-300 w-12 text-right">
                              {((currentHP/maxHP)*100).toFixed(0)}%
                          </span>
                      </div>
                  </div>

                {role === 'Attacker' && (
                    <>
                        <StatBar label="攻击" value={getRealStat('atk')} isBoostable boost={pokemon.boosts.atk} onBoostChange={(v) => updateBoost('atk', v)} color="bg-orange-500" />
                        <StatBar label="特攻" value={getRealStat('spa')} isBoostable boost={pokemon.boosts.spa} onBoostChange={(v) => updateBoost('spa', v)} color="bg-blue-500" />
                    </>
                )}
                {role === 'Defender' && (
                    <>
                        <StatBar label="防御" value={getRealStat('def')} isBoostable boost={pokemon.boosts.def} onBoostChange={(v) => updateBoost('def', v)} color="bg-yellow-500" />
                        <StatBar label="特防" value={getRealStat('spd')} isBoostable boost={pokemon.boosts.spd} onBoostChange={(v) => updateBoost('spd', v)} color="bg-purple-500" />
                    </>
                )}
                <div className="flex justify-end pt-1 gap-3 border-t border-gray-800 mt-2 pt-2">
                     <span className="text-xs text-gray-500 font-mono">速度: <span className="text-white font-bold">{getRealStat('spe')}</span></span>
                     {pokemon.item && <span className="text-xs text-yellow-600 truncate max-w-[120px] font-bold">{ITEM_CN[pokemon.item] || pokemon.item}</span>}
                </div>
            </>
        )}

        {isExpanded && (
            <div className="animate-fade-in bg-gray-900/30 -mx-2 px-2 pb-2 rounded-lg">
                
                {/* Level Control */}
                <div className="flex items-center justify-between mb-4 bg-gray-800 p-3 rounded-lg border border-gray-700 shadow-sm mt-2">
                    <label className="text-xs font-bold text-gray-400 uppercase">等级 (Lv)</label>
                    <div className="flex items-center gap-4 flex-1 ml-4">
                        <input 
                            type="range" 
                            min="1" max="100" 
                            value={pokemon.level}
                            onChange={(e) => setPokemon({...pokemon, level: parseInt(e.target.value)})}
                             className="flex-1 h-6 appearance-none bg-transparent cursor-pointer"
                              style={{
                                backgroundImage: `linear-gradient(to right, #0ea5e9 0%, #0ea5e9 ${pokemon.level}%, #4a5568 ${pokemon.level}%, #4a5568 100%)`,
                                backgroundSize: '100% 4px',
                                backgroundRepeat: 'no-repeat',
                                backgroundPosition: 'center'
                              }}
                        />
                        <input
                            type="number"
                            value={pokemon.level}
                            onChange={(e) => setPokemon({...pokemon, level: Math.min(100, Math.max(1, parseInt(e.target.value) || 1))})}
                            className="w-12 bg-gray-950 text-white text-center rounded-lg border border-gray-600 py-2 text-base font-bold outline-none focus:border-primary-500"
                            onFocus={(e) => e.target.select()}
                        />
                    </div>
                </div>

                {/* Stat Rows */}
                <div className="space-y-4">
                    {(['hp', 'atk', 'def', 'spa', 'spd', 'spe'] as const).map((stat) => {
                        const natureConfig = NATURE_MULTIPLIERS[pokemon.nature];
                        const isPlus = natureConfig.plus === stat;
                        const isMinus = natureConfig.minus === stat;

                        return (
                        <div key={stat} className="bg-gray-800/50 rounded-lg border border-gray-700/50 p-3 relative">
                            {/* Header Row: Label + Nature Buttons + Value + Boost */}
                            <div className="flex items-center justify-between mb-3">
                                <div className="flex items-center gap-3">
                                    <span className={`text-base font-bold uppercase w-8 ${getNatureColor(stat)}`}>
                                        {STAT_LABELS[stat]}
                                    </span>
                                    {stat !== 'hp' && (
                                        <div className="flex gap-1">
                                            <button 
                                                onClick={() => handleNatureClick(stat, 'plus')}
                                                className={`w-8 h-8 flex items-center justify-center rounded-lg text-xs font-bold border transition-all touch-manipulation active:scale-95 ${isPlus ? 'bg-red-500 text-white border-red-600' : 'bg-gray-900 text-gray-600 border-gray-700'}`}
                                            >+</button>
                                            <button 
                                                onClick={() => handleNatureClick(stat, 'minus')}
                                                className={`w-8 h-8 flex items-center justify-center rounded-lg text-xs font-bold border transition-all touch-manipulation active:scale-95 ${isMinus ? 'bg-blue-500 text-white border-blue-600' : 'bg-gray-900 text-gray-600 border-gray-700'}`}
                                            >-</button>
                                        </div>
                                    )}
                                </div>
                                <div className="flex items-center gap-2">
                                     <span className={`font-mono font-bold text-lg ${getNatureColor(stat)}`}>
                                         {getRealStat(stat)}
                                     </span>
                                     {stat !== 'hp' && (
                                         <div className="flex items-center bg-gray-900 rounded-lg border border-gray-700 overflow-hidden ml-2">
                                             <button 
                                                onClick={() => updateBoost(stat, Math.max(-6, pokemon.boosts[stat] - 1))}
                                                className="w-9 h-9 flex items-center justify-center hover:bg-gray-800 active:bg-gray-700 text-red-400 text-xl font-bold leading-none touch-manipulation"
                                             >-</button>
                                             <span className={`w-8 text-center text-sm font-mono font-bold border-l border-r border-gray-700 ${pokemon.boosts[stat] > 0 ? 'text-green-400' : pokemon.boosts[stat] < 0 ? 'text-red-400' : 'text-gray-500'}`}>
                                                 {pokemon.boosts[stat] > 0 ? `+${pokemon.boosts[stat]}` : pokemon.boosts[stat]}
                                             </span>
                                             <button 
                                                onClick={() => updateBoost(stat, Math.min(6, pokemon.boosts[stat] + 1))}
                                                className="w-9 h-9 flex items-center justify-center hover:bg-gray-800 active:bg-gray-700 text-green-400 text-xl font-bold leading-none touch-manipulation"
                                             >+</button>
                                         </div>
                                     )}
                                </div>
                            </div>

                            {/* Controls Grid */}
                            <div className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-3 items-center">
                                {/* IV Row */}
                                <div className="text-xs font-bold text-orange-400/80 uppercase text-right">IV</div>
                                <div className="flex gap-2 items-center">
                                    <input 
                                        type="text" 
                                        inputMode="numeric" 
                                        pattern="[0-9]*"
                                        className="w-14 bg-gray-950 text-center py-2 rounded-lg border border-gray-700 outline-none text-orange-300 font-mono text-base focus:border-orange-500 transition-colors"
                                        value={pokemon.ivs[stat]}
                                        onChange={(e) => updateStatValue('ivs', stat, e.target.value)}
                                        onFocus={(e) => e.target.select()}
                                    />
                                    <div className="flex gap-1.5 flex-1">
                                        <QuickButton label="0" onClick={() => updateStatValue('ivs', stat, '0')} active={pokemon.ivs[stat] === 0} />
                                        <QuickButton label="31" onClick={() => updateStatValue('ivs', stat, '31')} active={pokemon.ivs[stat] === 31} />
                                    </div>
                                </div>

                                {/* EV Row */}
                                <div className="text-xs font-bold text-blue-400/80 uppercase text-right">EV</div>
                                <div className="flex gap-2 items-center">
                                    <input 
                                        type="text" 
                                        inputMode="numeric" 
                                        pattern="[0-9]*"
                                        className="w-14 bg-gray-950 text-center py-2 rounded-lg border border-gray-700 outline-none text-blue-300 font-mono text-base focus:border-blue-500 transition-colors"
                                        value={pokemon.evs[stat]}
                                        onChange={(e) => updateStatValue('evs', stat, e.target.value)}
                                        onFocus={(e) => e.target.select()}
                                    />
                                    <div className="flex gap-1.5 flex-1">
                                        <QuickButton label="0" onClick={() => updateStatValue('evs', stat, '0')} active={pokemon.evs[stat] === 0} />
                                        <QuickButton label="4" onClick={() => updateStatValue('evs', stat, '4')} active={pokemon.evs[stat] === 4} />
                                        <QuickButton label="252" onClick={() => updateStatValue('evs', stat, '252')} active={pokemon.evs[stat] === 252} />
                                    </div>
                                </div>
                            </div>
                        </div>
                    )})}
                </div>
                
                {/* Configs with Searchable Selects */}
                <div className="mt-6 pt-4 border-t border-gray-800 grid grid-cols-1 gap-5">
                    <div className="bg-gray-800 p-3 rounded-lg border border-gray-700 flex items-center gap-3">
                         <label className="text-xs text-gray-400 font-bold uppercase whitespace-nowrap">体重 (kg)</label>
                         <input 
                             type="number"
                             step="0.1"
                             className="flex-1 bg-gray-950 text-white p-2 rounded-lg border border-gray-600 font-mono text-base text-right outline-none focus:border-primary-500"
                             value={pokemon.weight}
                             onChange={(e) => setPokemon({...pokemon, weight: parseFloat(e.target.value) || 0})}
                         />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <SearchableSelect 
                            label="特性 (Ability)"
                            value={pokemon.ability}
                            onChange={(val) => setPokemon({...pokemon, ability: val})}
                            options={abilityOptions}
                        />
                        
                        <SearchableSelect 
                            label="携带道具 (Item)"
                            value={pokemon.item}
                            onChange={(val) => setPokemon({...pokemon, item: val})}
                            options={itemOptions}
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <SearchableSelect 
                            label="状态 (Status)"
                            value={pokemon.status}
                            onChange={(val) => setPokemon({...pokemon, status: val})}
                            options={statusOptions}
                        />
                        <button 
                            className="bg-gray-800 hover:bg-gray-700 active:bg-gray-600 text-xs mt-auto py-3 rounded-lg border border-gray-700 text-gray-400 transition-all active:scale-95 h-[46px] font-bold" 
                            onClick={() => {
                                if(navigator.vibrate) navigator.vibrate(10);
                                setPokemon({...pokemon, boosts: {hp:0, atk:0, def:0, spa:0, spd:0, spe:0}});
                            }}
                        >
                            重置等级 (Reset)
                        </button>
                    </div>
                </div>
            </div>
        )}
      </div>
    </div>
  );
};

export default PokemonCard;

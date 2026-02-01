
import React from 'react';

interface StatBarProps {
  label: string;
  value: number;
  max?: number;
  color?: string;
  isBoostable?: boolean;
  boost?: number;
  onBoostChange?: (val: number) => void;
}

const StatBar: React.FC<StatBarProps> = ({ label, value, max = 255, color = "bg-primary-500", isBoostable, boost = 0, onBoostChange }) => {
  const percentage = Math.min(100, (value / max) * 100);
  
  const handleBoost = (newVal: number) => {
      // Haptic feedback if available
      if (navigator.vibrate) navigator.vibrate(10);
      if (onBoostChange) onBoostChange(newVal);
  };

  return (
    <div className="flex items-center text-xs mb-2 gap-3 select-none">
      <span className="w-8 font-mono font-bold text-gray-400 uppercase shrink-0">{label}</span>
      
      {/* Bar Container */}
      <div className="flex-1 flex flex-col justify-center gap-0.5">
          <div className="flex justify-between items-end px-1">
             <span className="font-mono text-white font-bold text-sm leading-none">{value}</span>
             {isBoostable && boost !== 0 && (
                 <span className={`text-[10px] font-bold ${boost > 0 ? 'text-green-400' : 'text-red-400'}`}>
                     {boost > 0 ? '+' : ''}{boost}
                 </span>
             )}
          </div>
          <div className="bg-gray-800 h-2.5 rounded-full overflow-hidden relative shadow-inner border border-gray-700/50">
            <div 
              className={`h-full absolute left-0 top-0 transition-all duration-300 ${color}`} 
              style={{ width: `${percentage}%` }}
            />
          </div>
      </div>
      
      {/* Boost Controls - Large Touch Targets */}
      {isBoostable && onBoostChange && (
         <div className="flex gap-1 ml-1 shrink-0">
           <button 
             onClick={() => handleBoost(Math.max(-6, boost - 1))}
             className="w-8 h-8 flex items-center justify-center bg-gray-800 hover:bg-gray-750 active:bg-gray-700 border border-gray-700 rounded-lg text-red-400 font-bold text-lg touch-manipulation transition-transform active:scale-95"
           >−</button>
           <button 
             onClick={() => handleBoost(Math.min(6, boost + 1))}
             className="w-8 h-8 flex items-center justify-center bg-gray-800 hover:bg-gray-750 active:bg-gray-700 border border-gray-700 rounded-lg text-green-400 font-bold text-lg touch-manipulation transition-transform active:scale-95"
           >+</button>
         </div>
      )}
      {!isBoostable && <div className="w-[70px]"></div>} 
      {/* Spacer to align with boostable bars if needed, though hidden for consistency usually */}
    </div>
  );
};

export default StatBar;

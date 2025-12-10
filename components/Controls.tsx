
import React from 'react';
import { Play, Pause, RotateCcw } from 'lucide-react';

interface ControlsProps {
  isActive: boolean;
  onToggle: () => void;
  onReset: () => void;
  onExit: () => void;
}

const Controls: React.FC<ControlsProps> = ({ isActive, onToggle, onReset }) => {
  return (
    <div className="flex items-center justify-center gap-10">
      <button 
        onClick={onReset}
        className="p-4 text-zinc-500 hover:text-white transition-colors"
        title="Reset"
      >
        <RotateCcw strokeWidth={1} size={24} />
      </button>

      <button 
        onClick={onToggle}
        className="w-20 h-20 rounded-full bg-white text-black flex items-center justify-center hover:bg-zinc-200 transition-all active:scale-95 shadow-[0_0_30px_rgba(255,255,255,0.15)]"
        title={isActive ? "Pause" : "Start"}
      >
        {isActive ? <Pause strokeWidth={1} size={32} /> : <Play strokeWidth={1} size={32} fill="currentColor" className="ml-1" />}
      </button>

      {/* Placeholder to balance layout */}
       <div className="w-14"></div> 
    </div>
  );
};

export default Controls;

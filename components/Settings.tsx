
import React from 'react';
import { Phase, BreathAction } from '../types';
import { Settings as SettingsIcon, X } from 'lucide-react';

interface SettingsProps {
  phases: Phase[];
  isOpen: boolean;
  onToggle: () => void;
  onUpdatePhase: (index: number, duration: number) => void;
}

const Settings: React.FC<SettingsProps> = ({ phases, isOpen, onToggle, onUpdatePhase }) => {
  if (!isOpen) {
    return (
      <button 
        onClick={onToggle}
        className="absolute top-4 right-4 p-2 text-zinc-600 hover:text-white transition-colors"
      >
        <SettingsIcon size={24} />
      </button>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl w-full max-w-md p-6 relative">
        <button 
          onClick={onToggle}
          className="absolute top-4 right-4 text-zinc-500 hover:text-white"
        >
          <X size={24} />
        </button>

        <h3 className="text-xl font-bold font-serif mb-6 text-white">Adjust Duration (Seconds)</h3>
        
        <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
          {phases.map((phase, idx) => (
            <div key={idx} className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <div className="flex flex-col">
                <span className="font-medium text-zinc-300">
                  {phase.action === BreathAction.INHALE && 'Inhale'}
                  {phase.action === BreathAction.EXHALE && 'Exhale'}
                  {phase.action.includes('Hold') && 'Hold'}
                  {phase.action === BreathAction.PREPARE && 'Prepare'}
                </span>
                <span className="text-xs text-zinc-500">{phase.nostril ? `Nostril: ${phase.nostril}` : 'Both/None'}</span>
              </div>
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => onUpdatePhase(idx, Math.max(1, phase.duration - 1))}
                  className="w-8 h-8 rounded-full bg-zinc-800 hover:bg-zinc-700 text-white flex items-center justify-center text-lg font-bold"
                >
                  -
                </button>
                <span className="w-8 text-center font-mono font-bold text-teal-500">{phase.duration}s</span>
                <button 
                  onClick={() => onUpdatePhase(idx, phase.duration + 1)}
                  className="w-8 h-8 rounded-full bg-zinc-800 hover:bg-zinc-700 text-white flex items-center justify-center text-lg font-bold"
                >
                  +
                </button>
              </div>
            </div>
          ))}
        </div>

        <p className="mt-6 text-xs text-zinc-600 text-center italic">
          Adjust timing to your comfort. Never force the breath.
        </p>
      </div>
    </div>
  );
};

export default Settings;

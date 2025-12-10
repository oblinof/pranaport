
import React, { useState, useEffect, useRef } from 'react';
import { Exercise, Phase, BreathAction } from '../types';
import BreathingVisual from './BreathingVisual';
import Controls from './Controls';
import Settings from './Settings';
import { soundEngine } from '../audio';
import { X, Volume2, VolumeX, Activity, Check } from 'lucide-react';

interface SessionProps {
  exercise: Exercise;
  onExit: () => void;
}

const Session: React.FC<SessionProps> = ({ exercise, onExit }) => {
  const [isActive, setIsActive] = useState(false);
  const [isSessionComplete, setIsSessionComplete] = useState(false);
  const [currentPhaseIndex, setCurrentPhaseIndex] = useState(0);
  const [timeLeftInPhase, setTimeLeftInPhase] = useState(0);
  const [roundsCompleted, setRoundsCompleted] = useState(0);
  
  const [isMuted, setIsMuted] = useState(false);
  const [isBinauralActive, setIsBinauralActive] = useState(true);
  
  const [phases, setPhases] = useState<Phase[]>([...exercise.phases]);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const currentPhase = phases[currentPhaseIndex];
  const currentPattern = currentPhase.visualPattern || exercise.defaultPattern;

  useEffect(() => {
    setTimeLeftInPhase(phases[0].duration);
    soundEngine.init();
    return () => {
      soundEngine.stopBinauralAndPads();
    };
  }, []);

  useEffect(() => {
    let interval: number | undefined;
    if (isActive && !isSessionComplete) {
      interval = window.setInterval(() => {
        setTimeLeftInPhase((prev) => {
          if (prev <= 0.1) {
            handlePhaseComplete();
            return 0;
          }
          return prev - 0.1;
        });
      }, 100);
    }
    return () => clearInterval(interval);
  });

  useEffect(() => {
    if (isActive && !isMuted && !isSessionComplete) {
      soundEngine.startBreathingSound(currentPhase.action, currentPhase.duration);
    }
  }, [currentPhaseIndex, isActive, isMuted, currentPhase, isSessionComplete]);

  useEffect(() => {
    if (isActive && isBinauralActive && !isMuted) {
      soundEngine.startBinauralAndPads();
    } else {
      if (!isSessionComplete) {
        soundEngine.stopBinauralAndPads();
      }
    }
  }, [isActive, isBinauralActive, isMuted, isSessionComplete]);

  const handlePhaseComplete = () => {
    const nextIndex = currentPhaseIndex + 1;
    if (nextIndex >= phases.length) {
      if (phases.length > 20 || roundsCompleted >= exercise.defaultRounds) {
        setIsActive(false);
        setIsSessionComplete(true);
        if (!isMuted) {
            soundEngine.playCompletionSound();
        }
      } else {
        setRoundsCompleted(prev => prev + 1);
        setCurrentPhaseIndex(0);
        setTimeLeftInPhase(phases[0].duration);
      }
    } else {
      setCurrentPhaseIndex(nextIndex);
      setTimeLeftInPhase(phases[nextIndex].duration);
    }
  };

  const handleToggle = () => {
    if (!isActive) soundEngine.init(); 
    setIsActive(!isActive);
  };
  
  const handleReset = () => {
    setIsActive(false);
    setIsSessionComplete(false);
    setCurrentPhaseIndex(0);
    setRoundsCompleted(0);
    setTimeLeftInPhase(phases[0].duration);
    soundEngine.stopBinauralAndPads();
  };

  const handleExit = () => {
    soundEngine.stopBinauralAndPads();
    onExit();
  };

  const updatePhaseDuration = (index: number, newDuration: number) => {
    const newPhases = [...phases];
    newPhases[index].duration = newDuration;
    setPhases(newPhases);
    if (index === currentPhaseIndex) {
      setTimeLeftInPhase(newDuration);
    }
  };

  const progress = 1 - (timeLeftInPhase / currentPhase.duration);
  const secondsDisplay = Math.ceil(timeLeftInPhase);

  return (
    <div className="relative flex flex-col h-[100dvh] w-full overflow-hidden bg-black text-white">
      
      {/* BACKGROUND LAYER (Visuals) */}
      <BreathingVisual 
          action={isSessionComplete ? BreathAction.PREPARE : currentPhase.action} 
          duration={currentPhase.duration}
          progress={isSessionComplete ? 0 : progress}
          pattern={currentPattern}
      />

      {/* COMPLETION OVERLAY */}
      {isSessionComplete && (
        <div className="absolute inset-0 z-[60] flex flex-col items-center justify-center bg-black/60 backdrop-blur-md animate-fade-in">
             <div className="glass-panel p-8 rounded-2xl flex flex-col items-center max-w-xs text-center border border-white/20 shadow-2xl">
                <div className="w-16 h-16 rounded-full bg-white text-black flex items-center justify-center mb-6">
                    <Check size={32} strokeWidth={3} />
                </div>
                <h2 className="text-2xl font-serif text-white mb-2">Namaste</h2>
                <p className="text-zinc-400 text-sm mb-8">Practice completed.</p>
                <button 
                    onClick={handleExit}
                    className="px-8 py-3 bg-white text-black font-medium rounded-full hover:bg-zinc-200 transition-colors w-full tracking-wide"
                >
                    Close
                </button>
             </div>
        </div>
      )}

      {/* UI LAYER - Top Bar */}
      <div className="relative z-50 flex items-center justify-between p-6">
        <button 
            onClick={handleExit} 
            className="p-2 -ml-2 text-gray-400 hover:text-white transition-colors rounded-full hover:bg-white/10"
        >
          <X strokeWidth={1} size={28} />
        </button>
        
        <div className="flex items-center gap-2">
            <div className="hidden md:flex flex-col items-end mr-4">
                <span className="text-xs text-white/50 uppercase tracking-widest">{exercise.sanskritName}</span>
                <span className="text-xs text-white font-serif">{exercise.title}</span>
            </div>
          <button 
            onClick={() => setIsBinauralActive(!isBinauralActive)}
            className={`p-2 rounded-full border transition-all ${isBinauralActive ? 'bg-white text-black border-white' : 'bg-black/40 text-gray-500 border-zinc-800'}`}
          >
            <Activity strokeWidth={1.5} size={18} />
          </button>
          <button 
            onClick={() => setIsMuted(!isMuted)}
            className={`p-2 rounded-full border transition-all ${!isMuted ? 'bg-white text-black border-white' : 'bg-black/40 text-gray-500 border-zinc-800'}`}
          >
             {isMuted ? <VolumeX strokeWidth={1.5} size={18} /> : <Volume2 strokeWidth={1.5} size={18} />}
          </button>
        </div>
      </div>

      {/* CENTERED DISPLAY - The core focus */}
      <div className={`relative z-20 flex-1 flex flex-col justify-center items-center w-full pointer-events-none transition-opacity duration-500 ${isSessionComplete ? 'opacity-0' : 'opacity-100'}`}>
        
        {/* Dynamic Instruction */}
        <div className="text-center mb-4">
            <h2 className="text-2xl md:text-4xl font-serif text-white/90 drop-shadow-[0_0_15px_rgba(0,0,0,0.8)]">
               {currentPhase.instruction}
            </h2>
             <p className="text-sm md:text-base text-teal-400 font-medium tracking-widest uppercase mt-2 drop-shadow-md">
                {currentPhase.nostril ? `Nostril: ${currentPhase.nostril}` : ''}
            </p>
        </div>

         {/* GIANT TIMER */}
         <div className="relative flex items-center justify-center my-6">
             {/* Text Timer */}
            <div className="font-mono text-[8rem] md:text-[12rem] leading-none text-white font-light tracking-tighter tabular-nums drop-shadow-2xl">
                {secondsDisplay}
            </div>
            {/* Cycle indicator */}
            <div className="absolute -bottom-8 text-white/40 text-sm font-mono tracking-widest uppercase">
                 Cycle {roundsCompleted + 1} / {exercise.defaultRounds}
            </div>
         </div>

      </div>

      {/* BOTTOM CONTROLS */}
      <div className={`relative z-20 pb-12 pt-4 w-full flex justify-center pointer-events-none transition-opacity duration-500 ${isSessionComplete ? 'opacity-0' : 'opacity-100'}`}>
         <div className="pointer-events-auto">
            <Controls 
                isActive={isActive} 
                onToggle={handleToggle} 
                onReset={handleReset} 
                onExit={handleExit}
            />
         </div>
      </div>

      <Settings 
        isOpen={isSettingsOpen} 
        onToggle={() => setIsSettingsOpen(!isSettingsOpen)} 
        phases={phases}
        onUpdatePhase={updatePhaseDuration}
      />
    </div>
  );
};

export default Session;

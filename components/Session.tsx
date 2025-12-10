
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
      // Safety cleanup, though handleExit normally handles it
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
      // NOTE: We do NOT stop pads if session is complete, they keep playing
      if (!isSessionComplete) {
        soundEngine.stopBinauralAndPads();
      }
    }
  }, [isActive, isBinauralActive, isMuted, isSessionComplete]);

  const handlePhaseComplete = () => {
    const nextIndex = currentPhaseIndex + 1;
    if (nextIndex >= phases.length) {
      if (phases.length > 20 || roundsCompleted >= exercise.defaultRounds) {
        // Session Complete logic
        setIsActive(false);
        setIsSessionComplete(true);
        if (!isMuted) {
            soundEngine.playCompletionSound();
        }
        // Background music continues...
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
                <h2 className="text-2xl font-serif text-white mb-2">Congratulations</h2>
                <p className="text-zinc-400 text-sm mb-8">You have completed the routine.</p>
                <button 
                    onClick={handleExit}
                    className="px-8 py-3 bg-white text-black font-medium rounded-full hover:bg-zinc-200 transition-colors w-full tracking-wide"
                >
                    Go Back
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

      {/* UI LAYER - Information & Instruction (Top Half) */}
      <div className={`relative z-20 flex-1 flex flex-col items-center w-full px-6 pt-4 pointer-events-none transition-opacity duration-500 ${isSessionComplete ? 'opacity-0' : 'opacity-100'}`}>
        
        {/* Header Badge */}
        <div className="glass-panel px-5 py-2 rounded-full mb-8 backdrop-blur-md">
            <h2 className="font-serif text-base md:text-lg text-white tracking-wide">{exercise.title}</h2>
            <p className="text-[10px] text-gray-400 uppercase tracking-widest text-center mt-1">Cycle {roundsCompleted + 1}</p>
        </div>

        {/* Dynamic Instruction */}
        <div className="max-w-md text-center">
            <p className="text-xl md:text-3xl font-serif text-white leading-tight drop-shadow-lg transition-all duration-500">
               {currentPhase.instruction}
            </p>
        </div>

      </div>

      {/* UI LAYER - Bottom Half (Timer & Controls) */}
      <div className={`relative z-20 flex-1 flex flex-col justify-end items-center pb-8 w-full pointer-events-none transition-opacity duration-500 ${isSessionComplete ? 'opacity-0' : 'opacity-100'}`}>
         
         {/* Timer */}
         <div className="mb-8 md:mb-12">
           <div className="font-mono text-5xl md:text-7xl text-white font-light tracking-tighter opacity-90">
             {Math.ceil(timeLeftInPhase)}<span className="text-lg md:text-2xl text-zinc-500 ml-1">s</span>
           </div>
         </div>

         {/* Controls */}
         <div className="pointer-events-auto pb-4">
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

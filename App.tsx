
import React, { useState } from 'react';
import { exercises, generateRoutine } from './data';
import { Exercise } from './types';
import Session from './components/Session';
import { soundEngine } from './audio';
import { Wind, BookOpen, Clock, Disc } from 'lucide-react';

function App() {
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null);

  const handleSelection = (exercise: Exercise) => {
    soundEngine.init();
    setSelectedExercise(exercise);
  };

  const handleTimeSelection = (minutes: number) => {
    soundEngine.init();
    const routine = generateRoutine(minutes);
    setSelectedExercise(routine);
  };

  return (
    <div className="min-h-screen flex flex-col bg-black text-white selection:bg-white selection:text-black">
      {/* Header */}
      {!selectedExercise && (
        <header className="sticky top-0 z-30 bg-black/90 backdrop-blur-md border-b border-zinc-900">
          <div className="max-w-xl mx-auto px-6 py-5 flex items-center justify-between">
            <div className="flex items-center gap-3 text-white">
              <Wind strokeWidth={1.5} size={24} />
              <h1 className="text-2xl font-serif tracking-tight">Pranaport</h1>
            </div>
          </div>
        </header>
      )}

      <main className="flex-1 w-full max-w-xl mx-auto">
        
        {selectedExercise ? (
          <Session 
            exercise={selectedExercise} 
            onExit={() => setSelectedExercise(null)} 
          />
        ) : (
          <div className="space-y-12 animate-fade-in p-6 pb-20 pt-10">
            
            {/* 1. GUIDED ROUTINES (First Priority) */}
            <div>
              <h3 className="text-[10px] font-bold tracking-[0.2em] text-zinc-500 uppercase mb-4 text-center">Guided Routines</h3>
              <div className="grid grid-cols-4 gap-2 md:gap-4 px-1">
                {[5, 10, 15, 30].map((min) => (
                   <button
                   key={min}
                   onClick={() => handleTimeSelection(min)}
                   className="group flex flex-col items-center justify-center py-4 px-2 md:p-6 bg-zinc-900 border border-zinc-800 hover:border-zinc-500 hover:bg-zinc-800 hover:shadow-[0_0_20px_rgba(255,255,255,0.05)] transition-all duration-300 rounded-xl"
                 >
                   <Clock strokeWidth={1} size={20} className="text-zinc-400 group-hover:text-white mb-2 transition-colors md:w-6 md:h-6" />
                   <span className="text-white font-serif text-base md:text-lg">{min}m</span>
                 </button>
                ))}
              </div>
            </div>

            {/* 2. CLASSIC PRACTICE */}
            <div className="space-y-4">
              <h3 className="text-[10px] font-bold tracking-[0.2em] text-zinc-500 uppercase mb-4 text-center">Classic Practice</h3>
              <div className="grid grid-cols-1 gap-4">
                {exercises.map((ex) => (
                  <button
                    key={ex.id}
                    onClick={() => handleSelection(ex)}
                    className="w-full group bg-zinc-900/50 p-6 border border-zinc-800 hover:border-zinc-600 hover:bg-zinc-900 hover:shadow-[0_0_20px_rgba(255,255,255,0.05)] transition-all duration-300 text-left relative overflow-hidden rounded-xl"
                  >
                    <div className="relative z-10">
                      <div className="flex justify-between items-baseline mb-2">
                        <h4 className="font-serif text-xl text-white group-hover:text-zinc-200">
                          {ex.title}
                        </h4>
                        {ex.ratio && (
                          <span className="text-[10px] font-mono border border-zinc-800 bg-black/50 px-2 py-0.5 text-zinc-400 rounded">
                            {ex.ratio}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-zinc-400 font-light mb-4 line-clamp-2 leading-relaxed">
                        {ex.description}
                      </p>
                      
                      <div className="flex items-center gap-6 text-[10px] text-zinc-600 tracking-wide uppercase font-medium">
                        <span className="flex items-center gap-1.5">
                           <Disc size={12} /> {ex.defaultRounds} Cycles
                        </span>
                        <span className="flex items-center gap-1.5">
                           <BookOpen size={12} /> {ex.sanskritName}
                        </span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
            
            <div className="text-center pt-8 opacity-30">
                <p className="text-[9px] text-zinc-600 uppercase tracking-widest">Inhale · Hold · Exhale</p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;

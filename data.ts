
import { Exercise, BreathAction, Nostril, Phase } from './types';

// Definiciones base (Base exercises)
const baseExercises: Exercise[] = [
  {
    id: 'deep-breathing',
    title: 'Deep Breathing',
    sanskritName: 'Prana Kriya',
    description: 'The fundamental base. Full inhalation and steady exhalation to calm the nervous system.',
    difficulty: 'Beginner',
    defaultRounds: 10,
    ratio: '1:1',
    defaultPattern: 'waves', // Bridget Riley style flow
    phases: [
      { action: BreathAction.INHALE, nostril: Nostril.BOTH, duration: 5, instruction: "Expand chest fully" },
      { action: BreathAction.EXHALE, nostril: Nostril.BOTH, duration: 5, instruction: "Release completely" }
    ]
  },
  {
    id: 'ujjayi',
    title: 'Ocean Breath',
    sanskritName: 'Ujjayi',
    description: 'Constrict the throat slightly to create a soft ocean sound. Focus on the passage of air.',
    difficulty: 'Beginner',
    defaultRounds: 15,
    ratio: '1:1',
    defaultPattern: 'waves',
    phases: [
      { action: BreathAction.INHALE, nostril: Nostril.BOTH, duration: 6, instruction: "Inhale with sound" },
      { action: BreathAction.EXHALE, nostril: Nostril.BOTH, duration: 6, instruction: "Exhale with sound" }
    ]
  },
  {
    id: 'nadi-shodhana',
    title: 'Channel Cleaning',
    sanskritName: 'Nadi Shodhana',
    description: 'Balances the solar and lunar energies. Alternate nostril breathing without retention.',
    difficulty: 'Beginner',
    defaultRounds: 12,
    defaultPattern: 'spiral', // Hypnotic spiral
    phases: [
      { action: BreathAction.INHALE, nostril: Nostril.LEFT, duration: 4, instruction: "Inhale Left" },
      { action: BreathAction.EXHALE, nostril: Nostril.RIGHT, duration: 4, instruction: "Exhale Right" },
      { action: BreathAction.INHALE, nostril: Nostril.RIGHT, duration: 4, instruction: "Inhale Right" },
      { action: BreathAction.EXHALE, nostril: Nostril.LEFT, duration: 4, instruction: "Exhale Left" }
    ]
  },
  {
    id: 'sukh-purvak',
    title: 'Easy Retention',
    sanskritName: 'Sukh Purvak',
    description: 'The classic 1:4:2 ratio. Inhale 1 count, hold 4 counts, exhale 2 counts.',
    difficulty: 'Advanced',
    defaultRounds: 10,
    ratio: '1:4:2',
    defaultPattern: 'interference', // Complex Moiré
    phases: [
      { action: BreathAction.INHALE, nostril: Nostril.LEFT, duration: 4, instruction: "Inhale Left (4s)" },
      { action: BreathAction.HOLD_FULL, nostril: Nostril.NONE, duration: 16, instruction: "Hold Breath (16s)" },
      { action: BreathAction.EXHALE, nostril: Nostril.RIGHT, duration: 8, instruction: "Exhale Right (8s)" },
      { action: BreathAction.INHALE, nostril: Nostril.RIGHT, duration: 4, instruction: "Inhale Right (4s)" },
      { action: BreathAction.HOLD_FULL, nostril: Nostril.NONE, duration: 16, instruction: "Hold Breath (16s)" },
      { action: BreathAction.EXHALE, nostril: Nostril.LEFT, duration: 8, instruction: "Exhale Left (8s)" }
    ]
  },
  {
    id: 'viloma',
    title: 'Interrupted Breath',
    sanskritName: 'Viloma I',
    description: 'Interrupted inhalation. Inhale for 2s, pause for 2s, until full. Smooth exhalation.',
    difficulty: 'Intermediate',
    defaultRounds: 8,
    ratio: 'Stepped',
    defaultPattern: 'geometric',
    phases: [
      { action: BreathAction.INHALE, nostril: Nostril.BOTH, duration: 2, instruction: "Sip Air" },
      { action: BreathAction.HOLD_FULL, nostril: Nostril.NONE, duration: 2, instruction: "Pause" },
      { action: BreathAction.INHALE, nostril: Nostril.BOTH, duration: 2, instruction: "Sip Air" },
      { action: BreathAction.HOLD_FULL, nostril: Nostril.NONE, duration: 2, instruction: "Pause" },
      { action: BreathAction.INHALE, nostril: Nostril.BOTH, duration: 2, instruction: "Sip Air" },
      { action: BreathAction.HOLD_FULL, nostril: Nostril.NONE, duration: 2, instruction: "Pause" },
      { action: BreathAction.EXHALE, nostril: Nostril.BOTH, duration: 8, instruction: "Long Exhale" }
    ]
  },
  {
    id: 'sama-vritti',
    title: 'Box Breathing',
    sanskritName: 'Sama Vritti',
    description: 'Square breathing. Equal duration for inhale, hold, exhale, and empty hold.',
    difficulty: 'Intermediate',
    defaultRounds: 10,
    ratio: '1:1:1:1',
    defaultPattern: 'geometric', // Triangle Tunnel
    phases: [
      { action: BreathAction.INHALE, nostril: Nostril.BOTH, duration: 4, instruction: "Inhale (4s)" },
      { action: BreathAction.HOLD_FULL, nostril: Nostril.NONE, duration: 4, instruction: "Hold Full (4s)" },
      { action: BreathAction.EXHALE, nostril: Nostril.BOTH, duration: 4, instruction: "Exhale (4s)" },
      { action: BreathAction.HOLD_EMPTY, nostril: Nostril.NONE, duration: 4, instruction: "Hold Empty (4s)" }
    ]
  },
  {
    id: 'kapalabhati',
    title: 'Skull Shining',
    sanskritName: 'Kapalabhati',
    description: 'Rapid, energizing breathing. Active exhalations to cleanse the frontal brain.',
    difficulty: 'Intermediate',
    defaultRounds: 30, 
    ratio: 'Fast',
    defaultPattern: 'interference', // High energy Moiré
    phases: [
       { action: BreathAction.EXHALE, nostril: Nostril.BOTH, duration: 0.8, instruction: "Pump" },
       { action: BreathAction.INHALE, nostril: Nostril.BOTH, duration: 0.5, instruction: "Relax" }
    ]
  }
];

export const exercises = baseExercises;

export const generateRoutine = (minutes: number): Exercise => {
  const totalSeconds = minutes * 60;
  let builtPhases: Phase[] = [];
  let currentSeconds = 0;

  const addRounds = (exerciseId: string, durationLimit: number) => {
    const ex = baseExercises.find(e => e.id === exerciseId);
    if (!ex) return;
    
    const roundDuration = ex.phases.reduce((acc, p) => acc + p.duration, 0);
    const count = Math.floor(durationLimit / roundDuration);
    
    // Inject visual pattern into phases so it changes during the routine
    const phasesWithPattern = ex.phases.map(p => ({
      ...p,
      visualPattern: ex.defaultPattern
    }));
    
    for (let i = 0; i < count; i++) {
      builtPhases = [...builtPhases, ...phasesWithPattern];
    }
    currentSeconds += count * roundDuration;
  };

  // 1. Warmup (Deep Breathing)
  addRounds('deep-breathing', totalSeconds * 0.15);
  
  // 2. Preparation (Ujjayi)
  addRounds('ujjayi', totalSeconds * 0.25);

  // 3. Main Body
  const mainExercise = minutes >= 15 ? 'sukh-purvak' : 'nadi-shodhana';
  const remainingTime = totalSeconds - currentSeconds - (totalSeconds * 0.1); 
  addRounds(mainExercise, remainingTime);

  // 4. Meditation Phase
  const meditationTime = totalSeconds - currentSeconds;
  if (meditationTime > 0) {
    builtPhases.push({
      action: BreathAction.PREPARE,
      nostril: Nostril.NONE,
      duration: meditationTime,
      instruction: "Silent Meditation",
      visualPattern: 'waves' 
    });
  }

  return {
    id: `routine-${minutes}`,
    title: `Guided Routine (${minutes} min)`,
    sanskritName: 'Integrated Practice',
    description: 'Automatically generated sequence: Prana Kriya, Ujjayi, Main Practice, and Meditation.',
    difficulty: 'Intermediate',
    defaultRounds: 1,
    defaultPattern: 'waves', 
    phases: builtPhases
  };
};


import { Exercise, BreathAction, Nostril, Phase } from './types';

// Definiciones base (Base exercises)
const baseExercises: Exercise[] = [
  {
    id: 'deep-breathing',
    title: 'Deep Breathing',
    sanskritName: 'Basic',
    description: 'The fundamental base. Full inhalation and steady exhalation to calm the nervous system.',
    difficulty: 'Beginner',
    defaultRounds: 10,
    ratio: '1:1',
    defaultPattern: 'waves', // Bridget Riley style flow
    phases: [
      { action: BreathAction.INHALE, nostril: Nostril.BOTH, duration: 5, instruction: "Expand chest" },
      { action: BreathAction.EXHALE, nostril: Nostril.BOTH, duration: 5, instruction: "Relax abdomen" }
    ]
  },
  {
    id: 'exercise-3',
    title: 'Alternate Balance',
    sanskritName: 'Exercise Nº 3',
    description: 'Balances brain hemispheres by alternating nostrils without retention.',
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
    title: 'Rhythm 1:4:2',
    sanskritName: 'Sukh Purvak',
    description: 'Advanced technique with long retention. Inhale 1 count, hold 4, exhale 2.',
    difficulty: 'Intermediate',
    defaultRounds: 12,
    ratio: '1:4:2',
    defaultPattern: 'interference', // Complex Moiré
    phases: [
      { action: BreathAction.INHALE, nostril: Nostril.LEFT, duration: 4, instruction: "Inhale Left (4s)" },
      { action: BreathAction.HOLD_FULL, nostril: Nostril.NONE, duration: 16, instruction: "Hold (16s)" },
      { action: BreathAction.EXHALE, nostril: Nostril.RIGHT, duration: 8, instruction: "Exhale Right (8s)" },
      { action: BreathAction.INHALE, nostril: Nostril.RIGHT, duration: 4, instruction: "Inhale Right (4s)" },
      { action: BreathAction.HOLD_FULL, nostril: Nostril.NONE, duration: 16, instruction: "Hold (16s)" },
      { action: BreathAction.EXHALE, nostril: Nostril.LEFT, duration: 8, instruction: "Exhale Left (8s)" }
    ]
  },
  {
    id: 'triangle',
    title: 'Triangle Calm',
    sanskritName: 'Triangular',
    description: 'Equalizes inhalation, retention, and exhalation times to stabilize the mind.',
    difficulty: 'Intermediate',
    defaultRounds: 10,
    ratio: '1:1:1',
    defaultPattern: 'geometric', // Triangle Tunnel
    phases: [
      { action: BreathAction.INHALE, nostril: Nostril.BOTH, duration: 6, instruction: "Inhale (6s)" },
      { action: BreathAction.HOLD_FULL, nostril: Nostril.NONE, duration: 6, instruction: "Hold (6s)" },
      { action: BreathAction.EXHALE, nostril: Nostril.BOTH, duration: 6, instruction: "Exhale (6s)" }
    ]
  },
  {
    id: 'kapalabhati',
    title: 'Fire Energy',
    sanskritName: 'Kapalabhati',
    description: 'Rapid, energizing breathing. Active exhalations to cleanse and awaken.',
    difficulty: 'Intermediate',
    defaultRounds: 20, 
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

  // 1. Warmup (Deep Breathing - Waves)
  addRounds('deep-breathing', totalSeconds * 0.2);

  // 2. Activation (Kapalabhati - Interference)
  if (minutes >= 10) {
    addRounds('kapalabhati', totalSeconds * 0.15);
  }

  // 3. Main Body
  const mainExercise = minutes >= 15 ? 'sukh-purvak' : 'exercise-3';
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
    sanskritName: 'Full Session',
    description: 'Automatically generated sequence: Warmup, Activation, and Meditation.',
    difficulty: 'Intermediate',
    defaultRounds: 1,
    defaultPattern: 'waves', 
    phases: builtPhases
  };
};

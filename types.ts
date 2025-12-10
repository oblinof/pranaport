
export enum BreathAction {
  INHALE = 'Inhale (Purak)',
  HOLD_FULL = 'Hold Full (Antar Kumbhak)',
  EXHALE = 'Exhale (Rechak)',
  HOLD_EMPTY = 'Hold Empty (Bahya Kumbhak)',
  PREPARE = 'Get Ready'
}

export enum Nostril {
  LEFT = 'Left',
  RIGHT = 'Right',
  BOTH = 'Both',
  NONE = ''
}

export type VisualPattern = 'interference' | 'waves' | 'spiral' | 'geometric';

export interface Phase {
  action: BreathAction;
  nostril: Nostril;
  duration: number; // in seconds (matras)
  instruction?: string;
  visualPattern?: VisualPattern; // Pattern specific to this phase/exercise
}

export interface Exercise {
  id: string;
  title: string;
  sanskritName?: string;
  description: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  defaultRounds: number;
  phases: Phase[]; // The sequence of one full round
  ratio?: string; // e.g., "1:4:2"
  defaultPattern: VisualPattern;
}

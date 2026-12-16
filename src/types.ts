export type ExperienceLevel = 'zero' | 'sometimes' | 'regular';
export type TrainingIntensity = 'easy' | 'normal' | 'hard';
export type AppPhase = 'diagnosis' | 'habit' | 'countdown';

export interface UserProfile {
  age: number;
  experience: ExperienceLevel;
  intensity: TrainingIntensity;
}

export interface YearlySimulation {
  year: 1 | 2 | 3;
  phaseTitle: string;
  predictedTime: string;
  predictedMinutes: number;
  timeHeadline: string;
  statGains: {
    stamina: number;
    mental: number;
    strength: number;
  };
  rewards: string[];
  coachComment: string;
}

export interface SimulationResult {
  predictedTime: string;
  predictedMinutes: number;
  timeHeadline: string;
  statGains: {
    stamina: number;
    mental: number;
    strength: number;
  };
  rewards: string[];
  coachComment: string;
  yearly: YearlySimulation[];
}

export interface UserStats {
  stamina: number; // 0 - 100
  mental: number;  // 0 - 100
  strength: number; // 0 - 100
  addictionLevel: number; // 0 - 100
  dopamine: number; // 0 - 100
  anandamide: number; // 0 - 100
}

export interface StampRecord {
  dayIndex: number;
  dateKey?: string;
  dateLabel: string;
  type: 'normal' | 'rescue' | 'race';
  note: string;
}

export interface AccentMission {
  id: string;
  title: string;
  description: string;
  brainTag: string;
  bonusXp: string;
}

export interface RaceEntry {
  raceName: string;
  targetTime: string;
  targetMinutes: number;
  entryFee: number;
  totalDays: number;
  daysRemaining: number;
  weeklyQuotaRuns: number;
  weeklyCompletedRuns: number;
  loopCount: number;
}

export interface CompletedRace {
  raceName: string;
  finishTime: string;
  finishMinutes?: number;
  completedDay: number;
  loopNumber: number;
}

export interface AppState {
  phase: AppPhase;
  profile: UserProfile;
  simulation: SimulationResult | null;
  stats: UserStats;
  currentDay: number; // 0-indexed virtual day for demo/date advancing
  streak: number;
  stamps: StampRecord[];
  lastCompletedDay: number | null;
  lastCompletedDateKey: string | null;
  shoesReadyDay: number | null;
  currentAccentId: string;
  habitPromptDismissed: boolean;
  race: RaceEntry | null;
  completedRaces: CompletedRace[];
}

import { ACCENT_MISSIONS } from '../data/coachingData';
import { AppState } from '../types';

export const STORAGE_KEY = 'marathon_addiction_maker_v1';

export function createInitialState(): AppState {
  return {
    phase: 'diagnosis',
    profile: {
      age: 30,
      experience: 'zero',
      intensity: 'normal',
    },
    simulation: null,
    stats: {
      stamina: 18,
      mental: 20,
      strength: 15,
      addictionLevel: 8,
      dopamine: 22,
      anandamide: 15,
    },
    currentDay: 0,
    streak: 0,
    stamps: [],
    lastCompletedDay: null,
    lastCompletedDateKey: null,
    shoesReadyDay: null,
    currentAccentId: ACCENT_MISSIONS[0].id,
    habitPromptDismissed: false,
    race: null,
    completedRaces: [],
  };
}

export function loadAppState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const initial = createInitialState();
    const migratedRace = parsed.race
      ? {
          ...parsed.race,
          weeklyQuotaRuns:
            typeof parsed.race.weeklyQuotaRuns === 'number'
              ? parsed.race.weeklyQuotaRuns
              : 3,
          weeklyCompletedRuns:
            typeof parsed.race.weeklyCompletedRuns === 'number'
              ? parsed.race.weeklyCompletedRuns
              : 0,
        }
      : null;
    return {
      ...initial,
      ...parsed,
      profile: { ...initial.profile, ...(parsed.profile ?? {}) },
      stats: { ...initial.stats, ...(parsed.stats ?? {}) },
      stamps: Array.isArray(parsed.stamps) ? parsed.stamps : [],
      completedRaces: Array.isArray(parsed.completedRaces)
        ? parsed.completedRaces
        : [],
      race: migratedRace,
    };
  } catch {
    return createInitialState();
  }
}

export function saveAppState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in private browsing
  }
}

export function clearAppState(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
}

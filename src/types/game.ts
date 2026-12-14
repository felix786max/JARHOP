export type ScreenId = 'title' | 'hub' | 'game';
export type GameMode = 'classic' | 'endless';
export type ThemeId = 'mint' | 'sky' | 'amber';
export type VesselStyleId = 'meadow' | 'sky' | 'amber';

export interface SettingsState {
  sound: boolean;
  faces: boolean;
  guide: boolean;
  reduceMotion: boolean;
  highContrast: boolean;
  theme: ThemeId;
  vesselStyle: VesselStyleId;
}

export interface StatsState {
  bestScore: number;
  totalBanked: number;
  totalMerges: number;
  highestOrb: number;
  streakDays: number;
  unlockedLevel: number;
  vipUnlocked: boolean;
}

export interface OrbPaletteEntry {
  light: string;
  mid: string;
  dark: string;
}

export interface RoundSummary {
  won: boolean;
  mode: GameMode;
  level: number;
  score: number;
  goal: number;
  rating: string;
}

export interface PaceState {
  text: string;
  cls: 'pace-excellent' | 'pace-good' | 'pace-fear' | 'pace-keep';
}

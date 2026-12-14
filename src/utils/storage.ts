import { SettingsState, StatsState, ThemeId } from '../types/game';

const SETTINGS_KEY = 'mergloo_settings_v1';

export const DEFAULT_SETTINGS: SettingsState = {
  sound: true,
  faces: true,
  guide: true,
  reduceMotion: false,
  highContrast: false,
  theme: 'mint',
  vesselStyle: 'meadow',
};

export const DEFAULT_STATS: StatsState = {
  bestScore: 0,
  totalBanked: 0,
  totalMerges: 0,
  highestOrb: 2,
  streakDays: 3,
  unlockedLevel: 1,
  vipUnlocked: false,
};

export function loadSettings(): SettingsState {
  try {
    const savedTheme = (localStorage.getItem('mergloo_theme') as ThemeId | null) || null;
    const raw = localStorage.getItem(SETTINGS_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      theme: savedTheme && ['mint', 'sky', 'amber'].includes(savedTheme) ? savedTheme : parsed.theme || 'mint',
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettingsToStorage(settings: SettingsState): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    localStorage.setItem('mergloo_theme', settings.theme);
  } catch {
    // Ignore storage errors
  }
}

export function loadStats(): StatsState {
  try {
    return {
      unlockedLevel: Number(localStorage.getItem('mergloo_unlocked') || localStorage.getItem('jh_unlocked') || 1),
      vipUnlocked: (localStorage.getItem('mergloo_vip') || localStorage.getItem('jh_vip')) === '1',
      bestScore: Number(localStorage.getItem('mergloo_best') || localStorage.getItem('jh_best') || 0),
      totalBanked: Number(localStorage.getItem('mergloo_banked') || localStorage.getItem('jh_banked') || 0),
      totalMerges: Number(localStorage.getItem('mergloo_merges') || localStorage.getItem('jh_merges') || 0),
      highestOrb: Number(localStorage.getItem('mergloo_highest') || localStorage.getItem('jh_highest') || 2),
      streakDays: Number(localStorage.getItem('mergloo_streak') || localStorage.getItem('jh_streak') || 3),
    };
  } catch {
    return DEFAULT_STATS;
  }
}

export function saveStatsToStorage(stats: StatsState): void {
  try {
    localStorage.setItem('mergloo_unlocked', String(stats.unlockedLevel));
    localStorage.setItem('mergloo_vip', stats.vipUnlocked ? '1' : '0');
    localStorage.setItem('mergloo_best', String(stats.bestScore));
    localStorage.setItem('mergloo_banked', String(stats.totalBanked));
    localStorage.setItem('mergloo_merges', String(stats.totalMerges));
    localStorage.setItem('mergloo_highest', String(stats.highestOrb));
    localStorage.setItem('mergloo_streak', String(stats.streakDays));
  } catch {
    // Ignore storage errors
  }
}

import { OrbPaletteEntry, VesselStyleId } from '../types/game';

export const MERGLOO_MASCOT_PATH = '/assets/aistudio/Gemini_Generated_Image_b62z8ib62z8ib62z_347fef66.jpeg';

export const LEVEL_GOALS = [
  450, 700, 1000, 1400, 1850, 2400, 3000, 3700, 4500, 5400, 6400, 7500, 8800, 10200, 12000,
];

// Orb colors harmonized directly with the JARHOP mascot artwork (2 orange, 4 violet, 8 lime, 16 sky, 32 pink, ...)
export const ORB_PALETTE: Record<number, OrbPaletteEntry> = {
  2: { light: '#fde68a', mid: '#f59e0b', dark: '#b45309' },
  4: { light: '#e9d5ff', mid: '#9333ea', dark: '#581c87' },
  8: { light: '#d9f99d', mid: '#65a30d', dark: '#365314' },
  16: { light: '#bae6fd', mid: '#0284c7', dark: '#075985' },
  32: { light: '#fbcfe8', mid: '#ec4899', dark: '#9d174d' },
  64: { light: '#fed7aa', mid: '#ea580c', dark: '#9a3412' },
  128: { light: '#a7f3d0', mid: '#0d9488', dark: '#115e59' },
  256: { light: '#c7d2fe', mid: '#4f46e5', dark: '#312e81' },
  512: { light: '#f5d0fe', mid: '#c026d3', dark: '#701a75' },
  1024: { light: '#fecaca', mid: '#dc2626', dark: '#7f1d1d' },
  2048: { light: '#fef08a', mid: '#eab308', dark: '#854d0e' },
  4096: { light: '#99f6e4', mid: '#14b8a6', dark: '#134e4a' },
};

export const VESSEL_STYLES: Array<{
  id: VesselStyleId;
  name: string;
  border: string;
  zone: string;
  labelColor: string;
}> = [
  { id: 'meadow', name: 'Meadow', border: '#14b8a6', zone: 'rgba(20, 184, 166, 0.11)', labelColor: 'rgba(13, 148, 136, 0.65)' },
  { id: 'sky', name: 'Sky', border: '#0ea5e9', zone: 'rgba(14, 165, 233, 0.11)', labelColor: 'rgba(2, 132, 199, 0.65)' },
  { id: 'amber', name: 'Amber', border: '#f59e0b', zone: 'rgba(245, 158, 11, 0.12)', labelColor: 'rgba(180, 83, 9, 0.65)' },
];

export function getLevelGoal(level: number): number {
  return LEVEL_GOALS[(level - 1) % LEVEL_GOALS.length];
}

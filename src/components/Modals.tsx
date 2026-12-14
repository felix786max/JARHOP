import React from 'react';
import { X } from 'lucide-react';
import { LEVEL_GOALS, VESSEL_STYLES } from '../data/gameConfig';
import { GameMode, RoundSummary, SettingsState, StatsState, ThemeId, VesselStyleId } from '../types/game';
import { soundEngine } from '../utils/sound';

interface ModalShellProps {
  title: string;
  onClose?: () => void;
  children: React.ReactNode;
}

const ModalShell: React.FC<ModalShellProps> = ({ title, onClose, children }) => (
  <div
    className="fixed inset-0 z-50 bg-teal-950/40 backdrop-blur-xs flex items-center justify-center p-4"
    onClick={(e) => {
      if (e.target === e.currentTarget && onClose) {
        soundEngine.playClick();
        onClose();
      }
    }}
  >
    <div className="w-full max-w-[380px] card-mergloo rounded-3xl p-5 flex flex-col gap-3.5 max-h-[88dvh] overflow-y-auto">
      {title && (
        <div className="flex items-center justify-between pb-2.5 border-b border-[var(--border-card)]">
          <h3 className="font-display font-extrabold text-xl text-[var(--text-dark)]">{title}</h3>
          {onClose && (
            <button
              type="button"
              aria-label="Close"
              onClick={() => {
                soundEngine.playClick();
                onClose();
              }}
              className="w-8 h-8 rounded-xl bg-[var(--surface-soft)] border border-[var(--border-card)] text-[var(--text-dark)] flex items-center justify-center cursor-pointer hover:brightness-95"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      )}
      {children}
    </div>
  </div>
);

interface ModesModalProps {
  mode: GameMode;
  selectedLevel: number;
  stats: StatsState;
  onSelectMode: (mode: GameMode) => void;
  onSelectLevel: (level: number) => void;
  onStartMode: (mode: GameMode, level: number) => void;
  onUnlockVip: () => void;
  onClose: () => void;
}

export const ModesModal: React.FC<ModesModalProps> = ({
  mode,
  selectedLevel,
  stats,
  onSelectMode,
  onSelectLevel,
  onStartMode,
  onUnlockVip,
  onClose,
}) => {
  const maxUnlocked = stats.vipUnlocked ? 15 : stats.unlockedLevel;

  return (
    <ModalShell title="Game Modes" onClose={onClose}>
      <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-[var(--surface-soft)] border border-[var(--border-card)]">
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onSelectMode('classic');
          }}
          className={`py-2 rounded-xl text-xs font-extrabold cursor-pointer transition-colors ${
            mode === 'classic'
              ? 'bg-white text-[var(--primary-dark)] shadow-xs'
              : 'text-[var(--text-muted)]'
          }`}
        >
          Classic Levels
        </button>
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onSelectMode('endless');
            onStartMode('endless', selectedLevel);
          }}
          className={`py-2 rounded-xl text-xs font-extrabold cursor-pointer transition-colors ${
            mode === 'endless'
              ? 'bg-white text-[var(--primary-dark)] shadow-xs'
              : 'text-[var(--text-muted)]'
          }`}
        >
          Endless Basin
        </button>
      </div>

      <div className="grid grid-cols-5 gap-2">
        {LEVEL_GOALS.map((_, idx) => {
          const lvl = idx + 1;
          const unlocked = lvl <= maxUnlocked;
          return (
            <button
              key={lvl}
              type="button"
              disabled={!unlocked}
              onClick={() => {
                soundEngine.playClick();
                onSelectMode('classic');
                onSelectLevel(lvl);
                onStartMode('classic', lvl);
              }}
              className={`aspect-square rounded-2xl font-display font-extrabold text-sm flex flex-col items-center justify-center transition-transform cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                unlocked
                  ? 'btn-mergloo border-b-[3px] text-white'
                  : 'bg-[var(--surface-soft)] border border-[var(--border-card)] text-[var(--text-muted)]'
              }`}
            >
              {unlocked ? <span>{lvl}</span> : <span className="text-xs">🔒 {lvl}</span>}
            </button>
          );
        })}
      </div>

      <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3 flex items-center justify-between gap-3">
        <div>
          <h4 className="font-display font-extrabold text-sm text-amber-950">👑 VIP All-Levels Pass</h4>
          <p className="text-xs font-semibold text-amber-800">
            {stats.vipUnlocked ? 'All 15 stages unlocked!' : 'Unlock all 15 stages instantly'}
          </p>
        </div>
        <button
          type="button"
          disabled={stats.vipUnlocked}
          onClick={() => {
            soundEngine.playWin();
            onUnlockVip();
          }}
          className="btn-mergloo px-3.5 py-2 text-xs whitespace-nowrap"
        >
          {stats.vipUnlocked ? 'Unlocked ✓' : 'Unlock $1.99'}
        </button>
      </div>
    </ModalShell>
  );
};

export const StatsModal: React.FC<{ stats: StatsState; onClose: () => void }> = ({ stats, onClose }) => (
  <ModalShell title="Statistics" onClose={onClose}>
    <div className="grid grid-cols-2 gap-2.5">
      <div className="rounded-2xl bg-[var(--surface-soft)] border border-[var(--border-card)] p-3.5 text-center">
        <div className="text-[10px] font-extrabold uppercase tracking-wider text-[var(--text-muted)]">Best Score</div>
        <div className="font-display font-black text-2xl text-[var(--text-dark)] font-tabular mt-1">{stats.bestScore}</div>
      </div>
      <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3.5 text-center">
        <div className="text-[10px] font-extrabold uppercase tracking-wider text-amber-800">Total Banked</div>
        <div className="font-display font-black text-2xl text-amber-950 font-tabular mt-1">{stats.totalBanked}</div>
      </div>
      <div className="rounded-2xl bg-sky-50 border border-sky-200 p-3.5 text-center">
        <div className="text-[10px] font-extrabold uppercase tracking-wider text-sky-800">Total Merges</div>
        <div className="font-display font-black text-2xl text-sky-950 font-tabular mt-1">{stats.totalMerges}</div>
      </div>
      <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3.5 text-center">
        <div className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-800">Highest Orb</div>
        <div className="font-display font-black text-2xl text-emerald-950 font-tabular mt-1">{stats.highestOrb}</div>
      </div>
    </div>
  </ModalShell>
);

export const AchievementsModal: React.FC<{ stats: StatsState; onClose: () => void }> = ({ stats, onClose }) => {
  const items = [
    { title: 'First Merge', desc: 'Merge two matching orbs', done: stats.totalMerges >= 1 },
    { title: 'Smart Banker', desc: 'Bank 250+ total points', done: stats.totalBanked >= 250 },
    { title: 'Sweet 64 Orb', desc: 'Reach a 64 orb', done: stats.highestOrb >= 64 },
    { title: 'JARHOP Master', desc: 'Score 1,200+ in a run', done: stats.bestScore >= 1200 },
  ];

  return (
    <ModalShell title="Achievements" onClose={onClose}>
      <div className="flex flex-col gap-2">
        {items.map((a) => (
          <div
            key={a.title}
            className={`rounded-2xl p-3 border flex items-center justify-between gap-2 ${
              a.done
                ? 'bg-amber-50 border-amber-300'
                : 'bg-[var(--surface-soft)] border-[var(--border-card)] opacity-70'
            }`}
          >
            <div>
              <h4 className="font-display font-extrabold text-sm text-[var(--text-dark)]">
                {a.done ? '🏅' : '🔒'} {a.title}
              </h4>
              <p className="text-xs font-semibold text-[var(--text-muted)]">{a.desc}</p>
            </div>
            <span className="text-xs font-extrabold text-[var(--primary-dark)] shrink-0">
              {a.done ? 'Unlocked' : 'Locked'}
            </span>
          </div>
        ))}
      </div>
    </ModalShell>
  );
};

interface SettingsModalProps {
  settings: SettingsState;
  onChange: (next: SettingsState) => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ settings, onChange, onClose }) => {
  const toggle = (key: keyof Pick<SettingsState, 'sound' | 'faces' | 'guide' | 'reduceMotion' | 'highContrast'>) => {
    soundEngine.playClick();
    onChange({ ...settings, [key]: !settings[key] });
  };

  const setTheme = (theme: ThemeId) => {
    soundEngine.playClick();
    onChange({ ...settings, theme });
  };

  const cycleVessel = () => {
    soundEngine.playClick();
    const idx = VESSEL_STYLES.findIndex((v) => v.id === settings.vesselStyle);
    const next: VesselStyleId = VESSEL_STYLES[(idx + 1) % VESSEL_STYLES.length].id;
    onChange({ ...settings, vesselStyle: next });
  };

  const currentVesselName = VESSEL_STYLES.find((v) => v.id === settings.vesselStyle)?.name || 'Meadow';

  return (
    <ModalShell title="Settings" onClose={onClose}>
      <div className="flex flex-col divide-y divide-[var(--border-card)]">
        {[
          { key: 'sound' as const, label: 'Sound Effects' },
          { key: 'faces' as const, label: 'Cute Orb Faces' },
          { key: 'guide' as const, label: 'Aim Guide Line' },
          { key: 'reduceMotion' as const, label: 'Reduce Motion' },
          { key: 'highContrast' as const, label: 'High Contrast Text' },
        ].map((item) => (
          <label key={item.key} className="flex items-center justify-between py-2.5 cursor-pointer text-sm font-bold text-[var(--text-dark)]">
            <span>{item.label}</span>
            <input
              type="checkbox"
              checked={settings[item.key]}
              onChange={() => toggle(item.key)}
              className="w-4 h-4 accent-teal-600 cursor-pointer"
            />
          </label>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'mint' as const, label: 'Meadow Mint' },
          { id: 'sky' as const, label: 'Sky Island' },
          { id: 'amber' as const, label: 'Sunlit Amber' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTheme(t.id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border cursor-pointer ${
              settings.theme === t.id
                ? 'bg-[var(--primary)] text-white border-transparent'
                : 'bg-[var(--surface-soft)] text-[var(--text-dark)] border-[var(--border-card)]'
            }`}
          >
            {t.label}
          </button>
        ))}

        <button
          type="button"
          onClick={cycleVessel}
          className="px-3 py-1.5 rounded-xl text-xs font-extrabold border bg-[var(--surface-soft)] text-[var(--text-dark)] border-[var(--border-card)] cursor-pointer"
        >
          Basin: {currentVesselName}
        </button>
      </div>

      <div className="rounded-2xl bg-[var(--surface-soft)] border border-[var(--border-card)] p-3 text-xs text-[var(--text-muted)] leading-relaxed">
        <strong className="text-[var(--text-dark)]">How to Play:</strong> Slide to aim and release to drop vibrant number orbs. Matching numbers merge into higher orbs. Merges in the <strong>2× Surge Zone</strong> earn double points!
      </div>
    </ModalShell>
  );
};

interface ResultModalProps {
  summary: RoundSummary;
  onPrimary: () => void;
  onHub: () => void;
}

export const ResultModal: React.FC<ResultModalProps> = ({ summary, onPrimary, onHub }) => {
  const isFinalClear = summary.won && summary.mode === 'classic' && summary.level >= 15;
  return (
    <ModalShell title="">
      <div className="text-center">
        <h4 className="font-display font-black text-2xl text-[var(--primary-dark)]">
          {isFinalClear ? '🏆 All Levels Cleared!' : summary.won ? '🎉 Level Cleared!' : 'Basin Full!'}
        </h4>
        <p className="text-sm font-bold text-[var(--text-muted)] mt-1">
          Performance Rating: {summary.rating}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <div className="rounded-2xl bg-[var(--surface-soft)] border border-[var(--border-card)] p-3 text-center">
          <div className="text-[10px] font-extrabold uppercase tracking-wider text-[var(--text-muted)]">Run Score</div>
          <div className="font-display font-black text-2xl text-[var(--text-dark)] font-tabular mt-1">{summary.score}</div>
        </div>
        <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3 text-center">
          <div className="text-[10px] font-extrabold uppercase tracking-wider text-amber-800">Goal</div>
          <div className="font-display font-black text-2xl text-amber-950 font-tabular mt-1">
            {summary.mode === 'endless' ? '∞' : summary.goal}
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => {
          soundEngine.playClick();
          onPrimary();
        }}
        className="btn-mergloo w-full py-3.5 text-base"
      >
        {isFinalClear ? '↻ Play Again' : summary.won ? 'Next Level ➔' : '↻ Try Again'}
      </button>

    <button
      type="button"
      onClick={() => {
        soundEngine.playClick();
        onHub();
      }}
      className="w-full py-2.5 rounded-2xl bg-[var(--surface-soft)] border border-[var(--border-card)] text-xs font-extrabold text-[var(--text-dark)] cursor-pointer"
    >
      Back to Hub
    </button>
  </ModalShell>
  );
};

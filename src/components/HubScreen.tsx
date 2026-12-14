import React, { useEffect, useRef, useState } from 'react';
import { Award, BarChart3, Compass, Play, SlidersHorizontal } from 'lucide-react';
import { getLevelGoal, MERGLOO_MASCOT_PATH } from '../data/gameConfig';
import { GameMode, StatsState } from '../types/game';
import { soundEngine } from '../utils/sound';

interface HubScreenProps {
  stats: StatsState;
  selectedMode: GameMode;
  selectedLevel: number;
  onStartPlay: () => void;
  onOpenModal: (modal: 'modes' | 'stats' | 'ach' | 'settings') => void;
  onBackTitle: () => void;
}

export const HubScreen: React.FC<HubScreenProps> = ({
  stats,
  selectedMode,
  selectedLevel,
  onStartPlay,
  onOpenModal,
  onBackTitle,
}) => {
  const [excited, setExcited] = useState(false);
  const timerRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const pulseFluffy = () => {
    soundEngine.playFluffy();
    setExcited(true);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setExcited(false), 260);
  };

  const goal = getLevelGoal(selectedLevel);

  return (
    <section className="flex-1 flex flex-col justify-between gap-3 py-1">
      {/* Top Profile & Streak Header */}
      <header className="card-mergloo rounded-3xl p-3.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={pulseFluffy}
            title="Tap Fluffy!"
            aria-label="Tap Fluffy DP"
            className={`w-14 h-14 rounded-2xl overflow-hidden border-2 border-teal-400 shadow-md shrink-0 cursor-pointer transition-transform duration-150 ${
              excited ? 'scale-110 -rotate-3' : 'hover:scale-105'
            }`}
          >
            <img
              src={MERGLOO_MASCOT_PATH}
              alt="JARHOP mascot avatar"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-[50%_38%]"
            />
          </button>

          <div className="min-w-0">
            <div className="font-display font-black text-2xl leading-none tracking-tight">
              <span className="brand-merg">JAR</span>
              <span className="brand-loo">HOP</span>
            </div>
            <p className="text-xs font-bold text-[var(--text-muted)] mt-1 truncate">
              Sky Island Merge
            </p>
          </div>
        </div>

        <div className="text-right pl-3 border-l border-[var(--border-card)] shrink-0">
          <div className="font-display font-black text-lg text-amber-600 font-tabular leading-none">
            ★ {stats.streakDays}d
          </div>
          <div className="text-[10px] font-extrabold uppercase tracking-wider text-[var(--text-muted)] mt-1">
            Streak
          </div>
        </div>
      </header>

      {/* Featured Launch Banner */}
      <div className="card-mergloo rounded-3xl p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--primary)]">
              {selectedMode === 'endless' ? 'Endless Sky Basin' : `Classic · Stage ${selectedLevel}`}
            </div>
            <div className="font-display font-extrabold text-lg text-[var(--text-dark)] leading-tight mt-0.5 font-tabular">
              {selectedMode === 'endless'
                ? `Best Score: ${stats.bestScore.toLocaleString()}`
                : `Target Goal: ${goal.toLocaleString()} pts`}
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onOpenModal('modes');
            }}
            className="px-3 py-1.5 rounded-xl bg-[var(--surface-soft)] border border-[var(--border-card)] text-xs font-extrabold text-[var(--primary-dark)] hover:brightness-95 cursor-pointer whitespace-nowrap"
          >
            Switch
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onStartPlay();
          }}
          className="btn-mergloo w-full py-3.5 px-5 text-base flex items-center justify-center gap-2"
        >
          <Play className="w-5 h-5 fill-current" />
          <span>{selectedMode === 'endless' ? 'Play Endless Basin' : `Play Level ${selectedLevel}`}</span>
        </button>
      </div>

      {/* 2x2 Navigation Grid */}
      <section className="grid grid-cols-2 gap-3 flex-1 min-h-0" aria-label="Hub Options">
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onOpenModal('modes');
          }}
          className="card-mergloo rounded-3xl p-4 flex flex-col items-start justify-between text-left hover:-translate-y-0.5 transition-transform cursor-pointer"
        >
          <div className="w-10 h-10 rounded-2xl bg-teal-50 border border-teal-200 text-teal-600 flex items-center justify-center">
            <Compass className="w-5 h-5" />
          </div>
          <div className="mt-2">
            <div className="font-display font-extrabold text-base text-[var(--text-dark)]">Game Modes</div>
            <div className="text-xs font-semibold text-[var(--text-muted)]">15 Levels &amp; Endless</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onOpenModal('stats');
          }}
          className="card-mergloo rounded-3xl p-4 flex flex-col items-start justify-between text-left hover:-translate-y-0.5 transition-transform cursor-pointer"
        >
          <div className="w-10 h-10 rounded-2xl bg-sky-50 border border-sky-200 text-sky-600 flex items-center justify-center">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div className="mt-2">
            <div className="font-display font-extrabold text-base text-[var(--text-dark)]">Statistics</div>
            <div className="text-xs font-semibold text-[var(--text-muted)] font-tabular">
              Best {stats.bestScore.toLocaleString()}
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onOpenModal('ach');
          }}
          className="card-mergloo rounded-3xl p-4 flex flex-col items-start justify-between text-left hover:-translate-y-0.5 transition-transform cursor-pointer"
        >
          <div className="w-10 h-10 rounded-2xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center">
            <Award className="w-5 h-5" />
          </div>
          <div className="mt-2">
            <div className="font-display font-extrabold text-base text-[var(--text-dark)]">Achievements</div>
            <div className="text-xs font-semibold text-[var(--text-muted)]">Stickers &amp; milestones</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onOpenModal('settings');
          }}
          className="card-mergloo rounded-3xl p-4 flex flex-col items-start justify-between text-left hover:-translate-y-0.5 transition-transform cursor-pointer"
        >
          <div className="w-10 h-10 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center">
            <SlidersHorizontal className="w-5 h-5" />
          </div>
          <div className="mt-2">
            <div className="font-display font-extrabold text-base text-[var(--text-dark)]">Settings</div>
            <div className="text-xs font-semibold text-[var(--text-muted)]">Themes, audio &amp; rules</div>
          </div>
        </button>
      </section>

      {/* Bottom Back Button */}
      <div className="flex justify-center pt-1">
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onBackTitle();
          }}
          className="px-6 py-2.5 rounded-2xl bg-white/90 border border-[var(--border-card)] text-xs font-extrabold text-[var(--text-dark)] shadow-xs hover:brightness-95 cursor-pointer"
        >
          ← Back
        </button>
      </div>
    </section>
  );
};

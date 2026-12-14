import React, { useEffect, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { getLevelGoal, ORB_PALETTE } from '../data/gameConfig';
import { GameMode, PaceState, RoundSummary, SettingsState, StatsState } from '../types/game';
import { soundEngine } from '../utils/sound';
import { JarCanvas } from './JarCanvas';

interface GameScreenProps {
  mode: GameMode;
  level: number;
  runKey: number;
  stats: StatsState;
  settings: SettingsState;
  paused: boolean;
  onRestart: () => void;
  onReturnHub: () => void;
  onBankScore: (amount: number) => void;
  onMergeEvent: (newVal: number, newRunScore: number) => void;
  onRoundEnd: (summary: RoundSummary) => void;
}

export const GameScreen: React.FC<GameScreenProps> = ({
  mode,
  level,
  runKey,
  stats,
  settings,
  paused,
  onRestart,
  onReturnHub,
  onBankScore,
  onMergeEvent,
  onRoundEnd,
}) => {
  const goal = getLevelGoal(level);

  const [runScore, setRunScore] = useState(0);
  const [bankTrigger, setBankTrigger] = useState(0);
  const [nextOrb, setNextOrb] = useState(4);
  const [sparkle, setSparkle] = useState(20);
  const [pace, setPace] = useState<PaceState>({ text: '👍 GOOD PACE', cls: 'pace-good' });
  const [hintVisible, setHintVisible] = useState(true);

  useEffect(() => {
    setRunScore(0);
    setSparkle(20);
    setPace({ text: '👍 GOOD PACE', cls: 'pace-good' });
    setHintVisible(true);
    const timer = window.setTimeout(() => setHintVisible(false), 3200);
    return () => window.clearTimeout(timer);
  }, [runKey]);

  const mult = sparkle >= 100 ? '2×' : sparkle >= 50 ? '1.5×' : '1×';
  const pal = ORB_PALETTE[nextOrb] || ORB_PALETTE[4];

  const handleBank = () => {
    if (runScore <= 0) return;
    soundEngine.playBank();
    onBankScore(runScore);
    setRunScore(0);
    setBankTrigger((n) => n + 1);
    setPace({ text: '💰 BANKED!', cls: 'pace-excellent' });
  };

  return (
    <section className="flex-1 flex flex-col gap-2 min-h-0">
      {/* Top HUD Card */}
      <div className="card-mergloo rounded-3xl p-3 flex flex-col gap-2.5 shrink-0">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-display font-black text-lg leading-none shrink-0">
              <span className="brand-merg">Merg</span>
              <span className="brand-loo">loo</span>
            </span>
            <span className="text-[11px] font-extrabold text-[var(--primary-dark)] bg-[var(--surface-soft)] border border-[var(--border-card)] px-2.5 py-0.5 rounded-lg truncate font-tabular">
              {mode === 'endless'
                ? 'ENDLESS BASIN'
                : `LVL ${String(level).padStart(2, '0')} · GOAL ${goal}`}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              title="Restart"
              aria-label="Restart level"
              onClick={() => {
                soundEngine.playClick();
                onRestart();
              }}
              className="w-8 h-8 rounded-xl bg-[var(--surface-soft)] border border-[var(--border-card)] text-[var(--text-dark)] flex items-center justify-center hover:brightness-95 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onReturnHub();
              }}
              className="px-3 h-8 rounded-xl bg-[var(--surface-soft)] border border-[var(--border-card)] text-xs font-extrabold text-[var(--text-dark)] hover:brightness-95 cursor-pointer whitespace-nowrap"
            >
              ← Back
            </button>
          </div>
        </div>

        {/* Score Strip + Bank Action */}
        <div className="grid grid-cols-4 gap-2 items-stretch">
          <div className="rounded-2xl bg-[var(--surface-soft)] border border-[var(--border-card)] px-2 py-1.5 text-center">
            <div className="text-[9px] font-extrabold uppercase tracking-wider text-[var(--text-muted)]">Score</div>
            <div className="font-display font-black text-base text-[var(--text-dark)] font-tabular leading-tight">
              {runScore}
            </div>
          </div>
          <div className="rounded-2xl bg-amber-50/80 border border-amber-200/80 px-2 py-1.5 text-center">
            <div className="text-[9px] font-extrabold uppercase tracking-wider text-amber-800">Best</div>
            <div className="font-display font-black text-base text-amber-950 font-tabular leading-tight">
              {stats.bestScore}
            </div>
          </div>
          <div className="rounded-2xl bg-sky-50/80 border border-sky-200/80 px-2 py-1.5 text-center">
            <div className="text-[9px] font-extrabold uppercase tracking-wider text-sky-800">Banked</div>
            <div className="font-display font-black text-base text-sky-950 font-tabular leading-tight">
              {stats.totalBanked}
            </div>
          </div>
          <button
            type="button"
            disabled={runScore <= 0}
            onClick={handleBank}
            className="btn-mergloo px-2 text-xs leading-tight rounded-2xl"
          >
            Bank Score
          </button>
        </div>
      </div>

      {/* Status & Surge Strip */}
      <div className="card-mergloo rounded-2xl px-3 py-2 flex items-center justify-between gap-2.5 shrink-0">
        <div className={`pace-chip ${pace.cls}`}>{pace.text}</div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between text-[10px] font-extrabold text-[var(--text-muted)] mb-1">
            <span>✦ Surge Zone</span>
            <span className="font-tabular text-[var(--primary-dark)]">{mult}</span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-slate-200/80 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-teal-400 to-amber-400 transition-all duration-200"
              style={{ width: `${Math.min(100, sparkle)}%` }}
            />
          </div>
        </div>

        <div className="flex items-center gap-1.5 pl-2 border-l border-[var(--border-card)] shrink-0">
          <span className="text-[11px] font-bold text-[var(--text-muted)]">Next</span>
          <span
            className="w-6 h-6 rounded-full border border-white shadow-xs flex items-center justify-center font-display font-black text-xs text-white"
            style={{
              background: `radial-gradient(circle at 35% 30%, ${pal.light}, ${pal.mid} 60%, ${pal.dark})`,
            }}
          >
            {nextOrb}
          </span>
        </div>
      </div>

      {/* Basin Arena */}
      <div
        className="card-mergloo rounded-3xl p-1.5 flex-1 min-h-0 relative overflow-hidden"
        onPointerDown={() => setHintVisible(false)}
      >
        <JarCanvas
          runKey={runKey}
          bankTrigger={bankTrigger}
          mode={mode}
          level={level}
          settings={settings}
          paused={paused}
          onScoreChange={setRunScore}
          onNextOrbChange={setNextOrb}
          onSparkleChange={setSparkle}
          onPaceChange={setPace}
          onMergeEvent={onMergeEvent}
          onRoundEnd={onRoundEnd}
        />

        <div
          className="absolute bottom-3.5 left-1/2 -translate-x-1/2 bg-teal-950/90 text-white text-[11px] font-bold px-3.5 py-1.5 rounded-xl border border-teal-300/40 whitespace-nowrap pointer-events-none transition-opacity duration-300"
          style={{ opacity: hintVisible ? 1 : 0 }}
        >
          Slide to aim, release to drop · Same numbers merge
        </div>
      </div>
    </section>
  );
};

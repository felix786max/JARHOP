import { useCallback, useEffect, useState } from 'react';
import { GameScreen } from './components/GameScreen';
import { HubScreen } from './components/HubScreen';
import {
  AchievementsModal,
  ModesModal,
  ResultModal,
  SettingsModal,
  StatsModal,
} from './components/Modals';
import { TitleScreen } from './components/TitleScreen';
import { GameMode, RoundSummary, ScreenId, SettingsState, StatsState } from './types/game';
import { soundEngine } from './utils/sound';
import {
  loadSettings,
  loadStats,
  saveSettingsToStorage,
  saveStatsToStorage,
} from './utils/storage';

type ActiveModal = 'modes' | 'stats' | 'ach' | 'settings' | null;

export default function App() {
  const [screen, setScreen] = useState<ScreenId>('title');
  const [mode, setMode] = useState<GameMode>('classic');
  const [selectedLevel, setSelectedLevel] = useState<number>(1);
  const [runKey, setRunKey] = useState<number>(1);

  const [settings, setSettings] = useState<SettingsState>(() => loadSettings());
  const [stats, setStats] = useState<StatsState>(() => loadStats());
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const [roundSummary, setRoundSummary] = useState<RoundSummary | null>(null);

  useEffect(() => {
    const body = document.body;
    body.classList.remove('theme-sky', 'theme-amber', 'high-contrast', 'reduce-motion');
    if (settings.theme === 'sky') body.classList.add('theme-sky');
    if (settings.theme === 'amber') body.classList.add('theme-amber');
    if (settings.highContrast) body.classList.add('high-contrast');
    if (settings.reduceMotion) body.classList.add('reduce-motion');

    soundEngine.enabled = settings.sound;
    saveSettingsToStorage(settings);
  }, [settings]);

  useEffect(() => {
    saveStatsToStorage(stats);
  }, [stats]);

  const startPlay = (targetMode = mode, targetLevel = selectedLevel) => {
    setMode(targetMode);
    setSelectedLevel(targetLevel);
    setRoundSummary(null);
    setActiveModal(null);
    setRunKey((k) => k + 1);
    setScreen('game');
  };

  const handleMergeEvent = useCallback((newVal: number, newRunScore: number) => {
    setStats((prev) => ({
      ...prev,
      totalMerges: prev.totalMerges + 1,
      highestOrb: Math.max(prev.highestOrb, newVal),
      bestScore: Math.max(prev.bestScore, newRunScore),
    }));
  }, []);

  const handleBankScore = useCallback((amount: number) => {
    setStats((prev) => ({
      ...prev,
      totalBanked: prev.totalBanked + amount,
    }));
  }, []);

  const handleRoundEnd = useCallback((summary: RoundSummary) => {
    if (summary.won && summary.mode === 'classic') {
      setStats((prev) => ({
        ...prev,
        unlockedLevel:
          summary.level >= prev.unlockedLevel && prev.unlockedLevel < 15
            ? summary.level + 1
            : prev.unlockedLevel,
      }));
    }
    setRoundSummary(summary);
  }, []);

  return (
    <div className="mergloo-shell">
      {screen === 'title' && <TitleScreen onEnterWorld={() => setScreen('hub')} />}

      {screen === 'hub' && (
        <HubScreen
          stats={stats}
          selectedMode={mode}
          selectedLevel={selectedLevel}
          onStartPlay={() => startPlay(mode, selectedLevel)}
          onOpenModal={(m) => setActiveModal(m)}
          onBackTitle={() => setScreen('title')}
        />
      )}

      {screen === 'game' && (
        <GameScreen
          mode={mode}
          level={selectedLevel}
          runKey={runKey}
          stats={stats}
          settings={settings}
          paused={Boolean(activeModal || roundSummary)}
          onRestart={() => startPlay(mode, selectedLevel)}
          onReturnHub={() => {
            setRoundSummary(null);
            setScreen('hub');
          }}
          onBankScore={handleBankScore}
          onMergeEvent={handleMergeEvent}
          onRoundEnd={handleRoundEnd}
        />
      )}

      {activeModal === 'modes' && (
        <ModesModal
          mode={mode}
          selectedLevel={selectedLevel}
          stats={stats}
          onSelectMode={setMode}
          onSelectLevel={setSelectedLevel}
          onStartMode={(m, l) => startPlay(m, l)}
          onUnlockVip={() =>
            setStats((prev) => ({
              ...prev,
              vipUnlocked: true,
              unlockedLevel: 15,
            }))
          }
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'stats' && (
        <StatsModal stats={stats} onClose={() => setActiveModal(null)} />
      )}

      {activeModal === 'ach' && (
        <AchievementsModal stats={stats} onClose={() => setActiveModal(null)} />
      )}

      {activeModal === 'settings' && (
        <SettingsModal
          settings={settings}
          onChange={setSettings}
          onClose={() => setActiveModal(null)}
        />
      )}

      {roundSummary && (
        <ResultModal
          summary={roundSummary}
          onPrimary={() => {
            if (roundSummary.won && roundSummary.mode === 'classic') {
              const nextLvl = roundSummary.level < 15 ? roundSummary.level + 1 : 15;
              startPlay('classic', nextLvl);
            } else {
              startPlay(roundSummary.mode, roundSummary.level);
            }
          }}
          onHub={() => {
            setRoundSummary(null);
            setScreen('hub');
          }}
        />
      )}
    </div>
  );
}

import React, { useState } from 'react';
import { MERGLOO_MASCOT_PATH } from '../data/gameConfig';
import { soundEngine } from '../utils/sound';

interface TitleScreenProps {
  onEnterWorld: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({ onEnterWorld }) => {
  const [bouncing, setBouncing] = useState(false);

  const handleMascotTap = () => {
    soundEngine.playFluffy();
    setBouncing(true);
    setTimeout(() => setBouncing(false), 300);
  };

  return (
    <section className="flex-1 flex flex-col items-center justify-between py-3 px-1 text-center">
      {/* Subtle Top Evolution Header */}
      <div className="flex items-center gap-2 text-xs font-extrabold tracking-widest uppercase text-[var(--text-muted)]">
        <span className="w-6 h-6 rounded-full bg-amber-400 text-white flex items-center justify-center shadow-xs font-display">2</span>
        <span aria-hidden="true">·</span>
        <span className="w-6 h-6 rounded-full bg-lime-500 text-white flex items-center justify-center shadow-xs font-display">8</span>
        <span aria-hidden="true">·</span>
        <span className="w-6 h-6 rounded-full bg-sky-500 text-white flex items-center justify-center shadow-xs font-display">16</span>
        <span aria-hidden="true">·</span>
        <span className="w-6 h-6 rounded-full bg-pink-500 text-white flex items-center justify-center shadow-xs font-display">32</span>
      </div>

      {/* Integrated Mascot + Mergloo Wordmark Showcase */}
      <div className="w-full max-w-[332px] flex flex-col items-center">
        <button
          type="button"
          onClick={handleMascotTap}
          aria-label="Tap Fluffy Mascot"
          className={`relative w-full aspect-square rounded-[32px] overflow-hidden border-4 border-white shadow-[0_20px_42px_rgba(13,148,136,0.22)] cursor-pointer transition-transform duration-200 animate-float-gentle focus:outline-none focus-visible:ring-4 focus-visible:ring-teal-400 ${
            bouncing ? 'scale-[1.04]' : 'hover:scale-[1.015]'
          }`}
        >
          <img
            src={MERGLOO_MASCOT_PATH}
            alt="Mergloo fluffy mascot with number orbs"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />

          {/* Seamless Bottom Scrim + Carved Mergloo Title Lockup */}
          <div className="absolute inset-x-0 bottom-0 pt-14 pb-4 px-4 bg-gradient-to-t from-teal-950/90 via-teal-950/50 to-transparent flex flex-col items-center">
            <h1 className="font-display font-black text-[2.65rem] leading-none tracking-tight drop-shadow-[0_3px_6px_rgba(0,0,0,0.55)]">
              <span className="text-teal-200">Merg</span>
              <span className="text-amber-300">loo</span>
            </h1>
            <span className="mt-1 text-[11px] font-bold tracking-[0.2em] uppercase text-white/90 drop-shadow">
              Drop · Match · Evolve
            </span>
          </div>
        </button>
      </div>

      {/* Primary Action Footer */}
      <div className="w-full max-w-[332px] flex flex-col items-center gap-2.5">
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onEnterWorld();
          }}
          className="btn-mergloo w-full py-3.5 px-6 text-lg tracking-wide"
        >
          Enter Mergloo ➔
        </button>
        <p className="text-[11px] font-bold tracking-wider uppercase text-[var(--text-muted)]">
          15 Classic Stages · Endless Sky Basin
        </p>
      </div>
    </section>
  );
};

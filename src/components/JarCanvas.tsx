import React, { useEffect, useRef } from 'react';
import { getLevelGoal, ORB_PALETTE, VESSEL_STYLES } from '../data/gameConfig';
import { GameMode, PaceState, RoundSummary, SettingsState } from '../types/game';
import { soundEngine } from '../utils/sound';

interface OrbEntity {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  val: number;
  merged: boolean;
  settledTicks: number;
}

interface MergeFx {
  x: number;
  y: number;
  text: string;
  sub?: string;
  color: string;
  life: number;
}

export interface JarCanvasProps {
  runKey: number;
  bankTrigger: number;
  mode: GameMode;
  level: number;
  settings: SettingsState;
  paused: boolean;
  onScoreChange: (runScore: number) => void;
  onNextOrbChange: (nextVal: number) => void;
  onSparkleChange: (sparkle: number) => void;
  onPaceChange: (pace: PaceState) => void;
  onMergeEvent: (newVal: number, newRunScore: number) => void;
  onRoundEnd: (summary: RoundSummary) => void;
}

function getRadius(val: number): number {
  return Math.min(44, 17 + Math.log2(val) * 4);
}

function spawnNextVal(): number {
  const pool = [2, 2, 4, 4, 8];
  return pool[Math.floor(Math.random() * pool.length)];
}

function traceRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radii: number | [number, number, number, number],
) {
  const [tl, tr, br, bl] = Array.isArray(radii) ? radii : [radii, radii, radii, radii];
  const rTL = Math.max(0, Math.min(tl, w / 2, h / 2));
  const rTR = Math.max(0, Math.min(tr, w / 2, h / 2));
  const rBR = Math.max(0, Math.min(br, w / 2, h / 2));
  const rBL = Math.max(0, Math.min(bl, w / 2, h / 2));

  ctx.beginPath();
  ctx.moveTo(x + rTL, y);
  ctx.lineTo(x + w - rTR, y);
  if (rTR > 0) ctx.quadraticCurveTo(x + w, y, x + w, y + rTR);
  ctx.lineTo(x + w, y + h - rBR);
  if (rBR > 0) ctx.quadraticCurveTo(x + w, y + h, x + w - rBR, y + h);
  ctx.lineTo(x + rBL, y + h);
  if (rBL > 0) ctx.quadraticCurveTo(x, y + h, x, y + h - rBL);
  ctx.lineTo(x, y + rTL);
  if (rTL > 0) ctx.quadraticCurveTo(x, y, x + rTL, y);
  ctx.closePath();
}

export const JarCanvas: React.FC<JarCanvasProps> = ({
  runKey,
  bankTrigger,
  mode,
  level,
  settings,
  paused,
  onScoreChange,
  onNextOrbChange,
  onSparkleChange,
  onPaceChange,
  onMergeEvent,
  onRoundEnd,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const settingsRef = useRef(settings);
  const pausedRef = useRef(paused);
  const runScoreRef = useRef(0);
  const callbacksRef = useRef({
    onScoreChange,
    onNextOrbChange,
    onSparkleChange,
    onPaceChange,
    onMergeEvent,
    onRoundEnd,
  });

  useEffect(() => {
    callbacksRef.current = {
      onScoreChange,
      onNextOrbChange,
      onSparkleChange,
      onPaceChange,
      onMergeEvent,
      onRoundEnd,
    };
  }, [onScoreChange, onNextOrbChange, onSparkleChange, onPaceChange, onMergeEvent, onRoundEnd]);

  useEffect(() => {
    settingsRef.current = settings;
    soundEngine.enabled = settings.sound;
  }, [settings]);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    if (bankTrigger > 0) {
      runScoreRef.current = 0;
      callbacksRef.current.onScoreChange(0);
    }
  }, [bankTrigger]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resizeCanvas();

    const ro = new ResizeObserver(() => resizeCanvas());
    ro.observe(canvas);

    let orbs: OrbEntity[] = [];
    const fxList: MergeFx[] = [];
    runScoreRef.current = 0;
    let sparkle = 20;
    let currentOrbVal = 2;
    let nextOrbVal = 4;
    let aimRatio = 0.5;
    let dragging = false;
    let dropLock = false;
    let dropLockTimeout: number | undefined;
    let roundEnded = false;
    let dangerActive = false;
    let winTimeout: number | undefined;
    let lastMergeTime = Date.now();
    let rafId = 0;

    callbacksRef.current.onScoreChange(0);
    callbacksRef.current.onNextOrbChange(nextOrbVal);
    callbacksRef.current.onSparkleChange(sparkle);
    callbacksRef.current.onPaceChange({ text: '👍 GOOD PACE', cls: 'pace-good' });

    const getVesselBox = () => {
      const w = canvas.clientWidth || 360;
      const h = canvas.clientHeight || 460;
      const padX = 14;
      const top = 56;
      const bottom = h - 10;
      return {
        left: padX,
        right: w - padX,
        top,
        bottom,
        width: w - padX * 2,
        height: bottom - top,
        doubleY: top + (bottom - top) * 0.52,
      };
    };

    const dropOrb = () => {
      if (pausedRef.current || dropLock || roundEnded) return;
      const vessel = getVesselBox();
      const r = getRadius(currentOrbVal);
      const x = Math.max(vessel.left + r, Math.min(vessel.right - r, vessel.left + aimRatio * vessel.width));
      orbs.push({
        x,
        y: vessel.top - 6,
        vx: (Math.random() - 0.5) * 0.3,
        vy: 1.4,
        r,
        val: currentOrbVal,
        merged: false,
        settledTicks: 0,
      });
      soundEngine.playDrop();
      currentOrbVal = nextOrbVal;
      nextOrbVal = spawnNextVal();
      callbacksRef.current.onNextOrbChange(nextOrbVal);
      dropLock = true;
      dropLockTimeout = window.setTimeout(() => {
        dropLock = false;
      }, 240);
    };

    const setAim = (clientX: number) => {
      const rect = canvas.getBoundingClientRect();
      const vessel = getVesselBox();
      if (vessel.width <= 0) return;
      aimRatio = Math.max(0, Math.min(1, (clientX - rect.left - vessel.left) / vessel.width));
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (pausedRef.current || roundEnded) return;
      dragging = true;
      setAim(e.clientX);
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (dragging && !pausedRef.current && !roundEnded) {
        setAim(e.clientX);
      }
    };

    const handlePointerUp = () => {
      if (!dragging) return;
      dragging = false;
      dropOrb();
    };

    const handlePointerCancel = () => {
      dragging = false;
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (pausedRef.current || roundEnded) return;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        aimRatio = Math.max(0, aimRatio - 0.05);
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        aimRatio = Math.min(1, aimRatio + 0.05);
      } else if (e.key === ' ' || e.key === 'Enter') {
        if (document.activeElement?.tagName !== 'BUTTON') {
          e.preventDefault();
          dropOrb();
        }
      }
    };

    canvas.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerCancel);
    window.addEventListener('keydown', handleKeyDown);

    const finishRound = (won: boolean) => {
      if (roundEnded) return;
      roundEnded = true;
      const goal = getLevelGoal(level);
      if (won) soundEngine.playWin();
      else soundEngine.playGameOver();
      callbacksRef.current.onRoundEnd({
        won,
        mode,
        level,
        score: runScoreRef.current,
        goal,
        rating: won ? 'Excellent Speed!' : 'Keep Trying!',
      });
    };

    const drawOrb = (x: number, y: number, r: number, val: number) => {
      const pal = ORB_PALETTE[val] || ORB_PALETTE[2];
      const grad = ctx.createRadialGradient(x - r * 0.32, y - r * 0.35, r * 0.12, x, y, r);
      grad.addColorStop(0, pal.light);
      grad.addColorStop(0.55, pal.mid);
      grad.addColorStop(1, pal.dark);

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.48)';
      ctx.beginPath();
      ctx.ellipse(x - r * 0.28, y - r * 0.34, r * 0.34, r * 0.18, -0.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.lineWidth = settingsRef.current.highContrast ? 2.5 : 2;
      ctx.strokeStyle = settingsRef.current.highContrast ? '#09090b' : 'rgba(255, 255, 255, 0.78)';
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = `900 ${Math.max(12, Math.floor(r * 0.72))}px Outfit, system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.34)';
      ctx.shadowBlur = 3;
      ctx.fillText(String(val), x, settingsRef.current.faces ? y - 2 : y + 1);
      ctx.shadowBlur = 0;

      if (settingsRef.current.faces && r >= 22) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
        ctx.beginPath();
        ctx.arc(x - r * 0.28, y + r * 0.27, 1.7, 0, Math.PI * 2);
        ctx.arc(x + r * 0.28, y + r * 0.27, 1.7, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const updatePhysics = () => {
      if (pausedRef.current || roundEnded) return;
      const vessel = getVesselBox();
      const gravity = 0.42;

      for (const o of orbs) {
        o.vy += gravity;
        o.x += o.vx;
        o.y += o.vy;
        o.vx *= 0.99;

        if (o.x - o.r < vessel.left) {
          o.x = vessel.left + o.r;
          o.vx = Math.abs(o.vx) * 0.45;
        }
        if (o.x + o.r > vessel.right) {
          o.x = vessel.right - o.r;
          o.vx = -Math.abs(o.vx) * 0.45;
        }
        if (o.y + o.r > vessel.bottom) {
          o.y = vessel.bottom - o.r;
          o.vy = -o.vy * 0.2;
          if (Math.abs(o.vy) < 0.5) o.vy = 0;
        }
      }

      for (let pass = 0; pass < 3; pass++) {
        for (let i = 0; i < orbs.length; i++) {
          for (let j = i + 1; j < orbs.length; j++) {
            const a = orbs[i];
            const b = orbs[j];
            if (a.merged || b.merged) continue;
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const dist = Math.hypot(dx, dy);
            const minDist = a.r + b.r;

            if (dist < minDist) {
              if (pass === 0 && a.val === b.val) {
                a.merged = true;
                b.merged = true;
                const nextVal = a.val * 2;
                const mx = (a.x + b.x) / 2;
                const my = (a.y + b.y) / 2;
                const inDouble = my >= vessel.doubleY;
                const mult = sparkle >= 100 ? 2 : sparkle >= 50 ? 1.5 : 1;
                const gained = Math.round(nextVal * (inDouble ? 2 : 1) * mult);

                runScoreRef.current += gained;
                sparkle = Math.min(100, sparkle + (inDouble ? 20 : 12));
                soundEngine.playMerge(nextVal, inDouble);

                const now = Date.now();
                const dt = (now - lastMergeTime) / 1000;
                lastMergeTime = now;
                if (inDouble || dt < 2.2) {
                  callbacksRef.current.onPaceChange({ text: '🔥 EXCELLENT SPEED', cls: 'pace-excellent' });
                } else if (dt < 4.5) {
                  callbacksRef.current.onPaceChange({ text: '👍 GOOD PACE', cls: 'pace-good' });
                } else {
                  callbacksRef.current.onPaceChange({ text: '⚡ KEEP TRYING', cls: 'pace-keep' });
                }

                orbs.push({
                  x: mx,
                  y: my,
                  vx: 0,
                  vy: -2,
                  r: getRadius(nextVal),
                  val: nextVal,
                  merged: false,
                  settledTicks: 0,
                });

                if (!settingsRef.current.reduceMotion) {
                  fxList.push({
                    x: mx,
                    y: my - 6,
                    text: `+${gained}`,
                    sub: inDouble ? '2× SURGE!' : undefined,
                    color: inDouble ? '#0f766e' : '#b45309',
                    life: 1,
                  });
                }

                callbacksRef.current.onScoreChange(runScoreRef.current);
                callbacksRef.current.onSparkleChange(sparkle);
                callbacksRef.current.onMergeEvent(nextVal, runScoreRef.current);

                if (mode === 'classic' && runScoreRef.current >= getLevelGoal(level) && !winTimeout) {
                  winTimeout = window.setTimeout(() => finishRound(true), 260);
                }
              } else {
                const overlap = (minDist - dist) * 0.5;
                const nx = dist > 0.0001 ? dx / dist : 1;
                const ny = dist > 0.0001 ? dy / dist : 0;
                a.x -= nx * overlap;
                a.y -= ny * overlap;
                b.x += nx * overlap;
                b.y += ny * overlap;
                a.vx *= 0.84;
                b.vx *= 0.84;
              }
            }
          }
        }

        for (const o of orbs) {
          if (o.merged) continue;
          if (o.x - o.r < vessel.left) o.x = vessel.left + o.r;
          if (o.x + o.r > vessel.right) o.x = vessel.right - o.r;
          if (o.y + o.r > vessel.bottom) {
            o.y = vessel.bottom - o.r;
            if (o.vy > 0) o.vy = 0;
          }
        }
      }

      orbs = orbs.filter((o) => !o.merged);

      let danger = false;
      for (const o of orbs) {
        if (Math.abs(o.vy) < 0.8 && o.y - o.r < vessel.top + 32) {
          danger = true;
          o.settledTicks += 1;
          if (o.settledTicks > 75 && !winTimeout) {
            finishRound(false);
            return;
          }
        } else {
          o.settledTicks = 0;
        }
      }
      if (danger && !dangerActive) {
        dangerActive = true;
        callbacksRef.current.onPaceChange({ text: '⚠️ BASIN HIGH', cls: 'pace-fear' });
      } else if (!danger && dangerActive) {
        dangerActive = false;
        callbacksRef.current.onPaceChange({ text: '👍 GOOD PACE', cls: 'pace-good' });
      }
    };

    const drawGame = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (w <= 0 || h <= 0) return;

      const vessel = getVesselBox();
      const vTheme = VESSEL_STYLES.find((v) => v.id === settingsRef.current.vesselStyle) || VESSEL_STYLES[0];

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
      traceRoundedRect(ctx, vessel.left, vessel.top, vessel.width, vessel.height, 24);
      ctx.fill();

      ctx.fillStyle = vTheme.zone;
      traceRoundedRect(ctx, vessel.left, vessel.doubleY, vessel.width, vessel.bottom - vessel.doubleY, [0, 0, 24, 24]);
      ctx.fill();

      ctx.save();
      ctx.setLineDash([6, 6]);
      ctx.strokeStyle = vTheme.border;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(vessel.left + 8, vessel.doubleY);
      ctx.lineTo(vessel.right - 8, vessel.doubleY);
      ctx.stroke();
      ctx.restore();

      if (dangerActive) {
        ctx.save();
        ctx.setLineDash([5, 5]);
        ctx.strokeStyle = 'rgba(220, 38, 38, 0.72)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(vessel.left + 10, vessel.top + 32);
        ctx.lineTo(vessel.right - 10, vessel.top + 32);
        ctx.stroke();
        ctx.restore();
      }

      ctx.fillStyle = vTheme.labelColor;
      ctx.font = '800 10px Outfit, system-ui, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('✦ 2× SURGE ZONE', vessel.right - 10, vessel.doubleY + 15);

      ctx.strokeStyle = vTheme.border;
      ctx.lineWidth = 3;
      traceRoundedRect(ctx, vessel.left, vessel.top, vessel.width, vessel.height, 24);
      ctx.stroke();

      const curR = getRadius(currentOrbVal);
      const px = Math.max(vessel.left + curR, Math.min(vessel.right - curR, vessel.left + aimRatio * vessel.width));
      const py = 27;

      if (settingsRef.current.guide && !roundEnded) {
        ctx.save();
        ctx.setLineDash([5, 5]);
        ctx.strokeStyle = 'rgba(13, 148, 136, 0.40)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(px, py + curR);
        ctx.lineTo(px, vessel.bottom);
        ctx.stroke();
        ctx.restore();
      }

      if (!roundEnded) drawOrb(px, py, curR, currentOrbVal);
      for (const o of orbs) drawOrb(o.x, o.y, o.r, o.val);

      for (let i = fxList.length - 1; i >= 0; i--) {
        const fx = fxList[i];
        fx.y -= 0.7;
        fx.life -= 0.028;
        if (fx.life <= 0) {
          fxList.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = Math.max(0, fx.life);
        ctx.textAlign = 'center';
        ctx.font = '900 15px Outfit, system-ui, sans-serif';
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#ffffff';
        ctx.strokeText(fx.text, fx.x, fx.y);
        ctx.fillStyle = fx.color;
        ctx.fillText(fx.text, fx.x, fx.y);
        if (fx.sub) {
          ctx.font = '900 10px Outfit, system-ui, sans-serif';
          ctx.strokeText(fx.sub, fx.x, fx.y - 14);
          ctx.fillStyle = '#d97706';
          ctx.fillText(fx.sub, fx.x, fx.y - 14);
        }
        ctx.restore();
      }
    };

    const loop = () => {
      updatePhysics();
      drawGame();
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);

    return () => {
      ro.disconnect();
      cancelAnimationFrame(rafId);
      if (dropLockTimeout) clearTimeout(dropLockTimeout);
      if (winTimeout) clearTimeout(winTimeout);
      canvas.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerCancel);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [runKey, mode, level]);

  return <canvas id="gameCanvas" ref={canvasRef} aria-label="JARHOP Sky Basin Arena" />;
};

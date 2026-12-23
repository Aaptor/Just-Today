import { useMemo } from 'react';
import { formatDurationShort, LOCATION_PRESETS } from '../lib/generator';
import { playStepSelect } from '../lib/sound';
import { AVATAR_UNLOCK_POINTS } from '../lib/storage';
import type { AvatarConfig, WorkoutPreferences } from '../types';
import { BackgroundDoodles } from './BackgroundDoodles';
import { MascotAvatar } from './MascotAvatar';

interface StartScreenProps {
  totalPoints: number;
  avatarConfig: AvatarConfig;
  hasActivePlan: boolean;
  remainingCount: number;
  doneForToday: boolean;
  lastPreferences: WorkoutPreferences;
  soundOn: boolean;
  onToggleSound: () => void;
  onStartSetup: () => void;
  onResumePlan: () => void;
  onQuickLaunch: () => void;
  onOpenAvatar: () => void;
  onOpenAbout: () => void;
}

const SPLASH_TEXTS_LOCKED = [
  'NO SKIPPING LEGS!',
  '2000 PTS = DRIP UNLOCK!',
  'ONE MORE REP!',
  'WATER CHECK!',
  'ZERO EXCUSES!',
  'FASTER THAN SCROLLING!',
  'GRIT THOSE TEETH!',
  'CUSTOMIZE ME AT 2K PTS!',
  'PROGRESSIVE OVERLOAD!',
  'JUST TODAY!',
];

const SPLASH_TEXTS_UNLOCKED = [
  'MASCOT DRIP UNLOCKED!',
  'LOOKING SHARP!',
  'NO SKIPPING LEGS!',
  'ONE MORE REP!',
  'WATER CHECK!',
  'CERTIFIED GRINDER!',
  'JUST TODAY!',
];

function formatHudDate(): string {
  const now = new Date();
  const weekday = new Intl.DateTimeFormat('en-US', { weekday: 'short' })
    .format(now)
    .toUpperCase();
  const month = new Intl.DateTimeFormat('en-US', { month: 'short' })
    .format(now)
    .toUpperCase();
  const day = String(now.getDate()).padStart(2, '0');
  return `${weekday} // ${month} ${day}`;
}

export function StartScreen({
  totalPoints,
  avatarConfig,
  hasActivePlan,
  remainingCount,
  doneForToday,
  lastPreferences,
  soundOn,
  onToggleSound,
  onStartSetup,
  onResumePlan,
  onQuickLaunch,
  onOpenAvatar,
  onOpenAbout,
}: StartScreenProps) {
  const avatarUnlocked = totalPoints >= AVATAR_UNLOCK_POINTS;
  const unlockProgress = Math.min(1, totalPoints / AVATAR_UNLOCK_POINTS);

  const splashText = useMemo(() => {
    const pool = avatarUnlocked ? SPLASH_TEXTS_UNLOCKED : SPLASH_TEXTS_LOCKED;
    return pool[Math.floor(Math.random() * pool.length)];
  }, [avatarUnlocked]);

  const handleStart = () => {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(12);
    }
    playStepSelect(0);
    onStartSetup();
  };

  const handleResume = () => {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(12);
    }
    playStepSelect(2);
    onResumePlan();
  };

  const handleQuick = () => {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(12);
    }
    playStepSelect(3);
    onQuickLaunch();
  };

  const showResume = hasActivePlan && !doneForToday && remainingCount > 0;
  const quickSummary = `${lastPreferences.difficulty.toUpperCase()} / ${formatDurationShort(lastPreferences.duration).toUpperCase()} / ${LOCATION_PRESETS[lastPreferences.location].label.toUpperCase()}`;

  return (
    <div className="start-screen">
      {/* Artsy diagonal poster slashes & mascot doing random workout stuff */}
      <BackgroundDoodles variant="menu" />
      <div className="start-backdrop" aria-hidden="true">
        <div className="start-ghost-mascot">
          <MascotAvatar
            config={avatarConfig}
            mood={doneForToday ? 'proud' : 'angry'}
          />
        </div>
      </div>

      <header className="start-topbar">
        <span className="start-date">{formatHudDate()}</span>

        <div className="start-topbar-right">
          <span className="points-pill">
            {totalPoints.toLocaleString()} pts
          </span>
          <button
            type="button"
            className={`sound-btn ${soundOn ? '' : 'is-muted'}`}
            onClick={onToggleSound}
            aria-label={soundOn ? 'Mute sound effects' : 'Enable sound effects'}
            title={soundOn ? 'Sound ON' : 'Sound OFF'}
          >
            {soundOn ? (
              <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path
                  d="M3 8H6.5L11 4V16L6.5 12H3V8Z"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinejoin="miter"
                />
                <path
                  d="M14 7.2C15.2 8.2 15.2 11.8 14 12.8M16.2 5C18.3 7.2 18.3 12.8 16.2 15"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="square"
                />
              </svg>
            ) : (
              <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path
                  d="M3 8H6.5L11 4V16L6.5 12H3V8Z"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinejoin="miter"
                />
                <path
                  d="M14 8L18 12M18 8L14 12"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="square"
                />
              </svg>
            )}
          </button>
        </div>
      </header>

      <main className="start-main">
        {/* Off-axis poster hero */}
        <div className="start-hero tile-enter">
          <div className="start-hero-top">
            <button
              type="button"
              className="start-mark"
              onClick={() => {
                playStepSelect(1);
                onOpenAvatar();
              }}
              aria-label="Open Mascot Studio"
              title={
                avatarUnlocked
                  ? 'Customize Mascot'
                  : `Mascot Studio (unlocks at ${AVATAR_UNLOCK_POINTS.toLocaleString()} pts)`
              }
            >
              <MascotAvatar
                config={avatarConfig}
                mood={doneForToday ? 'proud' : 'angry'}
              />
            </button>

            <div className="start-hero-meta">
              <p className="start-tagline">ONE PLAN. TODAY ONLY.</p>
              {doneForToday && (
                <div className="start-status-badge">// TODAY CLEARED</div>
              )}
            </div>
          </div>

          <div className="start-title-wrap">
            <h1 className="start-title">
              <span className="title-line-top">JUST</span>
              <span className="title-line-bottom">TODAY</span>
            </h1>
            <span className="mc-splash" aria-hidden="true">
              {splashText}
            </span>
          </div>
        </div>

        {/* Asymmetric scattered kinetic menu buttons */}
        <div className="start-actions">
          {showResume ? (
            <>
              <button
                type="button"
                className="start-primary-btn"
                onClick={handleResume}
              >
                <span>RESUME TODAY ▸▸</span>
                <span className="start-btn-sub">
                  {remainingCount} {remainingCount === 1 ? 'MOVE' : 'MOVES'} LEFT
                </span>
              </button>

              <div className="start-split-row">
                <button
                  type="button"
                  className="start-secondary-btn"
                  onClick={handleStart}
                >
                  <span>NEW SETUP</span>
                </button>
                <button
                  type="button"
                  className="start-about-pill"
                  onClick={() => {
                    playStepSelect(1);
                    onOpenAbout();
                  }}
                >
                  <span>? BRIEFING</span>
                </button>
              </div>
            </>
          ) : (
            <>
              <button
                type="button"
                className="start-primary-btn"
                onClick={handleStart}
              >
                <span>{doneForToday ? 'NEW RUN ▸▸' : 'START TODAY ▸▸'}</span>
              </button>

              <button
                type="button"
                className="start-secondary-btn is-offset-right"
                onClick={handleQuick}
              >
                <span>QUICK RUN ▸</span>
                <span className="start-secondary-meta">{quickSummary}</span>
              </button>
            </>
          )}

          <div className="start-bottom-cluster">
            <button
              type="button"
              className={`start-studio-btn ${avatarUnlocked ? 'is-unlocked' : ''}`}
              onClick={() => {
                playStepSelect(2);
                onOpenAvatar();
              }}
            >
              <span className="start-studio-row">
                <span>
                  {avatarUnlocked ? '★ MASCOT' : '🔒 MASCOT'}
                </span>
                <span className="start-studio-pts">
                  {avatarUnlocked
                    ? 'DRIP'
                    : `${totalPoints.toLocaleString()}/${AVATAR_UNLOCK_POINTS.toLocaleString()}`}
                </span>
              </span>
              {!avatarUnlocked && (
                <span className="start-studio-bar" aria-hidden="true">
                  <span
                    className="start-studio-fill"
                    style={{ transform: `scaleX(${unlockProgress})` }}
                  />
                </span>
              )}
            </button>

            {!showResume && (
              <button
                type="button"
                className="start-about-pill"
                onClick={() => {
                  playStepSelect(1);
                  onOpenAbout();
                }}
              >
                <span>// ABOUT</span>
                <span className="start-about-sub">HOW TO TRAIN</span>
              </button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

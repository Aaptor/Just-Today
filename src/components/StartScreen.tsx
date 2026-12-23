import { useMemo } from 'react';
import { formatDurationShort, LOCATION_PRESETS } from '../lib/generator';
import { pickQuip } from '../lib/quips';
import { countAffordableNewItems } from '../lib/shop';
import { playStepSelect } from '../lib/sound';
import type {
  AvatarConfig,
  OwnedAvatarItems,
  WorkoutPreferences,
} from '../types';
import { BackgroundDoodles } from './BackgroundDoodles';
import { MascotAvatar } from './MascotAvatar';

interface StartScreenProps {
  totalPoints: number;
  avatarConfig: AvatarConfig;
  ownedItems: OwnedAvatarItems;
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
  onOpenSync: () => void;
}

const SPLASH_TEXTS = [
  'CLIVE THINKS YOU’LL QUIT!',
  'PUT A CONE ON CLIVE!',
  'PROVE CLIVE WRONG!',
  'DUCT TAPE AT 450 PTS!',
  'SOGGY SOCK AT 650 PTS!',
  'CLIVE BET AGAINST YOU!',
  'RUIN CLIVE’S DAY!',
  'CLOWN WIG AT 2000 PTS!',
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
  ownedItems,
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
  onOpenSync,
}: StartScreenProps) {
  const affordableCount = countAffordableNewItems(totalPoints, ownedItems);

  const splashText = useMemo(() => {
    if (affordableCount > 0 && Math.random() < 0.35) {
      return `${affordableCount} NEW WAYS TO ANNOY CLIVE!`;
    }
    return SPLASH_TEXTS[Math.floor(Math.random() * SPLASH_TEXTS.length)];
  }, [affordableCount]);

  const menuQuip = useMemo(() => pickQuip('menu'), []);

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
            mood={doneForToday ? 'furious' : 'disappointed'}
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
            className="sound-btn sync-trigger-btn"
            onClick={() => {
              playStepSelect(1);
              onOpenSync();
            }}
            aria-label="Cloud sync and backup"
            title="Cloud Sync & Backup"
          >
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path
                d="M5.5 14.5H14.5A3 3 0 0 0 15 8.6A4.5 4.5 0 0 0 6.3 7.6A3.2 3.2 0 0 0 5.5 14.5Z"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinejoin="miter"
              />
              <path
                d="M10 9.5V13.5M8.2 11.2L10 9.4L11.8 11.2"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="square"
              />
            </svg>
          </button>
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
              aria-label="Open Annoy Clive Spite Shop"
              title="Open Annoy Clive Spite Shop"
            >
              <MascotAvatar
                config={avatarConfig}
                mood={doneForToday ? 'furious' : 'disappointed'}
                idleSolemn={true}
              />
            </button>

            <div className="start-hero-meta">
              {menuQuip && (
                <div className="mascot-speech-bubble" role="note">
                  <span className="mascot-speaker-name">CLIVE:</span> {menuQuip}
                </div>
              )}
              <p className="start-tagline">ONE PLAN. PROVE CLIVE WRONG.</p>
              {doneForToday && (
                <div className="start-status-badge">
                  // CLIVE PROVED WRONG TODAY
                </div>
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
                <span>
                  {doneForToday
                    ? 'HUMILIATE HIM AGAIN ▸▸'
                    : 'PROVE CLIVE WRONG ▸▸'}
                </span>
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
              className={`start-studio-btn ${affordableCount > 0 ? 'is-unlocked' : ''}`}
              onClick={() => {
                playStepSelect(2);
                onOpenAvatar();
              }}
            >
              <span className="start-studio-row">
                <span>★ ANNOY CLIVE</span>
                <span className="start-studio-pts">
                  {affordableCount > 0
                    ? `${affordableCount} READY`
                    : `${totalPoints.toLocaleString()} PTS`}
                </span>
              </span>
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
                <span className="start-about-sub">MEET CLIVE &amp; RULES</span>
              </button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

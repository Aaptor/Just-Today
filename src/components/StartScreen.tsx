import { formatDurationShort, LOCATION_PRESETS } from '../lib/generator';
import { playStepSelect } from '../lib/sound';
import type { WorkoutPreferences } from '../types';

interface StartScreenProps {
  totalPoints: number;
  hasActivePlan: boolean;
  remainingCount: number;
  doneForToday: boolean;
  lastPreferences: WorkoutPreferences;
  soundOn: boolean;
  onToggleSound: () => void;
  onStartSetup: () => void;
  onResumePlan: () => void;
  onQuickLaunch: () => void;
  onOpenAbout: () => void;
}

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
  hasActivePlan,
  remainingCount,
  doneForToday,
  lastPreferences,
  soundOn,
  onToggleSound,
  onStartSetup,
  onResumePlan,
  onQuickLaunch,
  onOpenAbout,
}: StartScreenProps) {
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
        <div className="start-hero tile-enter">
          <div className="start-mark" aria-hidden="true">
            <svg viewBox="0 0 64 64" fill="none">
              <polygon
                points="13,4 51,4 60,13 60,51 51,60 13,60 4,51 4,13"
                stroke="currentColor"
                strokeWidth="3.2"
                strokeLinejoin="miter"
              />
              <path
                d="M14 21L29 27.5M50 21L35 27.5"
                stroke="currentColor"
                strokeWidth="4.5"
                strokeLinecap="square"
              />
              <rect x="19" y="29.5" width="6.5" height="6.5" fill="currentColor" />
              <rect x="38.5" y="29.5" width="6.5" height="6.5" fill="currentColor" />
              <path
                d="M19 46.5L27 42L35 45L45 41"
                stroke="currentColor"
                strokeWidth="4.2"
                strokeLinecap="square"
                strokeLinejoin="miter"
              />
            </svg>
          </div>

          <h1 className="start-title">JUST TODAY</h1>
          <p className="start-tagline">ONE PLAN. TODAY ONLY.</p>

          {doneForToday && (
            <div className="start-status-badge">// TODAY CLEARED</div>
          )}
        </div>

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
              <button
                type="button"
                className="start-secondary-btn"
                onClick={handleStart}
              >
                NEW SETUP
              </button>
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
                className="start-secondary-btn"
                onClick={handleQuick}
              >
                <span>QUICK RUN</span>
                <span className="start-secondary-meta">{quickSummary}</span>
              </button>
            </>
          )}

          <button
            type="button"
            className="start-about-btn"
            onClick={() => {
              playStepSelect(1);
              onOpenAbout();
            }}
          >
            // ABOUT &amp; HOW TO TRAIN
          </button>
        </div>
      </main>
    </div>
  );
}

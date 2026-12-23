import { useMemo } from 'react';
import {
  getCliveDisplayTitle,
  hasEntitlement,
} from '../lib/entitlements';
import { pickQuip } from '../lib/quips';
import { countAffordableNewItems } from '../lib/shop';
import { playStepSelect } from '../lib/sound';
import { pickCustomTitleQuip, SHARON_BOYFRIEND_QUIPS } from '../lib/tipJar';
import type {
  AvatarConfig,
  OwnedAvatarItems,
  SupporterPerks,
  WorkoutPreferences,
} from '../types';
import { ActivityHeatmap } from './ActivityHeatmap';
import { BackgroundDoodles } from './BackgroundDoodles';
import { MascotAvatar } from './MascotAvatar';

interface StartScreenProps {
  totalPoints: number;
  dailyPoints: Record<string, number>;
  avatarConfig: AvatarConfig;
  ownedItems: OwnedAvatarItems;
  hasActivePlan: boolean;
  remainingCount: number;
  doneForToday: boolean;
  lastPreferences: WorkoutPreferences;
  soundOn: boolean;
  showCliveQuip?: boolean;
  supporterPerks?: SupporterPerks;
  menuToast?: {
    id: number;
    text: string;
    mood: 'smug' | 'disappointed' | 'furious';
  } | null;
  onToggleSound: () => void;
  onStartSetup: () => void;
  onStartFailureMode: () => void;
  onResumePlan: () => void;
  onOpenAvatar: () => void;
  onOpenAbout: () => void;
  onOpenSync: () => void;
  onOpenSettings: () => void;
  onOpenTipJar: () => void;
}

const SPLASH_TEXTS = [
  'COUNTY TRIALS ’98!',
  'STOP PISSING ABOUT!',
  'SHORTS IN NOVEMBER!',
  'NO HALF-ARSED REPS!',
  'NO NOTES FROM MUM!',
  'LAPS OF THE ASTRO!',
  'CRUSTY PLIMSOLLS!',
  'DUCT TAPE: 450 PTS!',
  'OAT MILK BANNED!',
  '2 SETS TO FAILURE!',
  'ZERO JUNK VOLUME!',
  'KIT ON, CHAMP!',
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
  dailyPoints,
  avatarConfig,
  ownedItems,
  hasActivePlan,
  remainingCount,
  doneForToday,
  lastPreferences,
  soundOn,
  showCliveQuip = true,
  supporterPerks,
  menuToast,
  onToggleSound,
  onStartSetup,
  onStartFailureMode,
  onResumePlan,
  onOpenAvatar,
  onOpenAbout,
  onOpenSync,
  onOpenSettings,
  onOpenTipJar,
}: StartScreenProps) {
  const affordableCount = countAffordableNewItems(totalPoints, ownedItems);

  const splashText = useMemo(() => {
    if (affordableCount > 0 && Math.random() < 0.35) {
      return `${affordableCount} NEW ITEMS IN WARDROBE!`;
    }
    return SPLASH_TEXTS[Math.floor(Math.random() * SPLASH_TEXTS.length)];
  }, [affordableCount]);

  const hasSharon = hasEntitlement(supporterPerks, 'girlfriend-sharon');
  const isOverlord = hasEntitlement(supporterPerks, 'pe-overlord');
  const hasCustomTitle =
    hasEntitlement(supporterPerks, 'custom-title') &&
    Boolean(supporterPerks?.customTitle?.trim());
  const customTitleText = supporterPerks?.customTitle?.trim() ?? '';
  const menuQuip = useMemo(() => {
    const roll = Math.random();
    if (hasCustomTitle && roll < 0.42) {
      return pickCustomTitleQuip(customTitleText, 'menu');
    }
    if (hasSharon && roll < 0.72) {
      return SHARON_BOYFRIEND_QUIPS[
        Math.floor(Math.random() * SHARON_BOYFRIEND_QUIPS.length)
      ];
    }
    return pickQuip('menu');
  }, [hasCustomTitle, customTitleText, hasSharon]);
  const coverPlateLabel = getCliveDisplayTitle(supporterPerks);
  // Comical occasional realistic pointing hand nagging you toward START TODAY (~42% of menu visits)
  const showMenuPointingHand = useMemo(() => Math.random() < 0.42, []);

  const handleStart = () => {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(12);
    }
    playStepSelect(0);
    onStartSetup();
  };

  const handleFailureMode = () => {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate([16, 22, 18]);
    }
    playStepSelect(3);
    onStartFailureMode();
  };

  const handleResume = () => {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(12);
    }
    playStepSelect(2);
    onResumePlan();
  };

  const showResume = hasActivePlan && !doneForToday && remainingCount > 0;
  const isResumingFailure = lastPreferences.mode === 'failure';

  return (
    <div className="start-screen">
      {/* Artsy diagonal poster slashes & mascot doing random workout stuff */}
      <BackgroundDoodles variant="menu" />
      <div className="start-backdrop" aria-hidden="true">
        <div className="start-ghost-mascot">
          <MascotAvatar
            config={avatarConfig}
            mood={doneForToday ? 'furious' : 'smug'}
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
            className="sound-btn"
            onClick={() => {
              playStepSelect(1);
              onOpenSettings();
            }}
            aria-label="Open settings"
            title="Settings"
          >
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path
                d="M8.4 2.4H11.6L12.1 4.4C12.7 4.6 13.3 4.9 13.8 5.3L15.7 4.7L17.3 7.5L15.8 8.8C15.9 9.2 15.9 9.6 15.9 10C15.9 10.4 15.9 10.8 15.8 11.2L17.3 12.5L15.7 15.3L13.8 14.7C13.3 15.1 12.7 15.4 12.1 15.6L11.6 17.6H8.4L7.9 15.6C7.3 15.4 6.7 15.1 6.2 14.7L4.3 15.3L2.7 12.5L4.2 11.2C4.1 10.8 4.1 10.4 4.1 10C4.1 9.6 4.1 9.2 4.2 8.8L2.7 7.5L4.3 4.7L6.2 5.3C6.7 4.9 7.3 4.6 7.9 4.4L8.4 2.4Z"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinejoin="miter"
              />
              <circle
                cx="10"
                cy="10"
                r="2.4"
                stroke="currentColor"
                strokeWidth="1.6"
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

      {menuToast && (
        <div
          key={menuToast.id}
          className="board-quip-toast is-menu-toast"
          role="status"
          aria-live="polite"
        >
          <span className="board-quip-avatar" aria-hidden="true">
            <MascotAvatar config={avatarConfig} mood={menuToast.mood} />
          </span>
          <span className="board-quip-text">
            <span className="mascot-speaker-name">CLIVE:</span> “{menuToast.text}”
          </span>
        </div>
      )}

      <main className="start-main">
        {/* Retro game cover hero: Mr. Clive IS the face of Just Today */}
        <div className="start-hero tile-enter">
          <div className="start-cover-row">
            <button
              type="button"
              className={`start-mark is-cover-face ${
                isOverlord ? 'is-overlord-cover' : ''
              }`}
              onClick={() => {
                playStepSelect(1);
                onOpenAvatar();
              }}
              aria-label="Open Clive's Wardrobe"
              title="Dress Mr. Clive"
            >
              <span className="start-cover-corner tl" aria-hidden="true" />
              <span className="start-cover-corner br" aria-hidden="true" />
              {hasSharon && (
                <span
                  className="clive-sharon-badge"
                  title="Taken: Sharon from Accounts"
                >
                  <img
                    src={`${import.meta.env.BASE_URL}clive/sharon.png`}
                    alt=""
                    aria-hidden="true"
                    className="clive-sharon-mini-img"
                  />
                  <span>♥ SHARON</span>
                </span>
              )}
              {isOverlord && (
                <span className="clive-overlord-seal" aria-hidden="true">
                  ★
                </span>
              )}
              <MascotAvatar
                config={avatarConfig}
                mood="smug"
                idleSolemn={true}
              />
              <span className="start-cover-plate" aria-hidden="true">
                {coverPlateLabel}
              </span>
            </button>

            <div className="start-cover-title-col">
              <h1 className="start-title">
                <span className="title-line-top">KIT</span>
                <span className="title-line-bottom">ON</span>
              </h1>
              <p className="start-tagline">
                4 COMPOUNDS. 2 SETS TO FAILURE. MAX TIME EFFICIENCY.
              </p>
              <span className="mc-splash" aria-hidden="true">
                {splashText}
              </span>
              {doneForToday && (
                <div className="start-status-badge">// TODAY CLEARED</div>
              )}
            </div>
          </div>

          {showCliveQuip && menuQuip && (
            <div className="mascot-speech-bubble is-cover-bubble" role="note">
              <span className="mascot-speaker-name">CLIVE:</span> {menuQuip}
            </div>
          )}
        </div>

        {/* Asymmetric scattered kinetic menu buttons */}
        <div className="start-actions">
          {showResume ? (
            <>
              <button
                type="button"
                className={`start-primary-btn ${
                  isResumingFailure ? 'is-failure-resume' : ''
                }`}
                onClick={handleResume}
              >
                <span>
                  {isResumingFailure
                    ? 'RESUME FAILURE RUN ▸▸'
                    : 'RESUME TODAY ▸▸'}
                </span>
                <span className="start-btn-sub">
                  {remainingCount} {remainingCount === 1 ? 'MOVE' : 'MOVES'} LEFT
                </span>
              </button>

              <button
                type="button"
                className="start-failure-btn"
                onClick={handleFailureMode}
              >
                <span className="start-failure-top">
                  <span className="start-failure-title">
                    ☠ NEW FAILURE RUN ▸▸
                  </span>
                  <span className="start-failure-badge">RECOMMENDED</span>
                </span>
                <span className="start-failure-meta">
                  4 COMPOUNDS · 2 SETS TO FAILURE · MAX TIME EFFICIENCY
                </span>
              </button>

              <div className="start-split-row">
                <button
                  type="button"
                  className="start-secondary-btn"
                  onClick={handleStart}
                >
                  <span>STANDARD MODE</span>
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
              <div className="start-primary-wrap">
                <button
                  type="button"
                  className="start-primary-btn is-failure-primary"
                  onClick={handleFailureMode}
                >
                  <span className="start-primary-top">
                    <span>
                      {doneForToday
                        ? '☠ NEW FAILURE RUN ▸▸'
                        : '☠ FAILURE MODE ▸▸'}
                    </span>
                    <span className="start-primary-badge">RECOMMENDED</span>
                  </span>
                  <span className="start-btn-sub">
                    4 COMPOUNDS · 2 SETS TO FAILURE · MAX TIME EFFICIENCY
                  </span>
                </button>
                {showMenuPointingHand && (
                  <img
                    src={`${import.meta.env.BASE_URL}clive/hand-point.webp`}
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    className="real-hand-menu-point"
                  />
                )}
              </div>

              <button
                type="button"
                className="start-secondary-btn start-standard-alt-btn"
                onClick={handleStart}
              >
                <span>STANDARD MODE ▸</span>
                <span className="start-secondary-meta">
                  CUSTOM DIFFICULTY · 20M–90M · FULL DECK
                </span>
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
                <span>★ DRESS CLIVE</span>
                <span className="start-studio-pts">
                  {affordableCount > 0
                    ? `${affordableCount} AVAILABLE`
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
                <span className="start-about-sub">RULES &amp; CLIVE</span>
              </button>
            )}
          </div>

          <ActivityHeatmap dailyPoints={dailyPoints} />

          <button
            type="button"
            className="start-tip-btn"
            onClick={() => {
              playStepSelect(1);
              onOpenTipJar();
            }}
          >
            <span>★ RENAME CLIVE OR BUY HIM A GIRLFRIEND</span>
            <span className="start-tip-tag">PERKS ▸</span>
          </button>
        </div>
      </main>
    </div>
  );
}

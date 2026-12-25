import {
  type CSSProperties,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  getCliveDisplayTitle,
  hasEntitlement,
} from '../lib/entitlements';
import { pickQuip } from '../lib/quips';
import { countAffordableNewItems } from '../lib/shop';
import {
  playPointsDepositFinish,
  playPointsDepositTick,
  playStepSelect,
} from '../lib/sound';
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
  pointsDeposit?: {
    id: number;
    from: number;
    earned: number;
    to: number;
  } | null;
  onPointsDepositDone?: () => void;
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
  pointsDeposit = null,
  onPointsDepositDone,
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
  const previousAffordableCount = pointsDeposit
    ? countAffordableNewItems(pointsDeposit.from, ownedItems)
    : affordableCount;
  const newlyUnlockedGear = Math.max(
    0,
    affordableCount - previousAffordableCount
  );

  // 2-stage Arcade Points Bank-In animation when returning from a completed workout
  const [bankPhase, setBankPhase] = useState<
    'idle' | 'counting' | 'locked' | 'flying' | 'caught'
  >(() => (pointsDeposit && pointsDeposit.earned > 0 ? 'counting' : 'idle'));
  const [bankDisplayPts, setBankDisplayPts] = useState<number>(() =>
    pointsDeposit && pointsDeposit.earned > 0 ? pointsDeposit.from : totalPoints
  );
  const [caughtDelta, setCaughtDelta] = useState<number | null>(null);
  const bankTimersRef = useRef<number[]>([]);
  const bankRafRef = useRef<number | null>(null);
  const depositFinishedRef = useRef<boolean>(false);
  const lastPlayedDepositIdRef = useRef<number | null>(null);

  const clearBankTimers = useCallback(() => {
    bankTimersRef.current.forEach((id) => window.clearTimeout(id));
    bankTimersRef.current = [];
    if (bankRafRef.current !== null) {
      cancelAnimationFrame(bankRafRef.current);
      bankRafRef.current = null;
    }
  }, []);

  const finishBankIntoPill = useCallback(
    (earned: number, finalTotal: number, playFinishChime: boolean) => {
      if (depositFinishedRef.current) return;
      depositFinishedRef.current = true;
      clearBankTimers();
      setBankDisplayPts(finalTotal);
      setBankPhase('caught');
      setCaughtDelta(earned);
      if (playFinishChime) {
        playPointsDepositFinish();
      }
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        navigator.vibrate([16, 24, 18]);
      }
      const settleId = window.setTimeout(() => {
        setBankPhase('idle');
        setCaughtDelta(null);
        onPointsDepositDone?.();
      }, 1150);
      bankTimersRef.current.push(settleId);
    },
    [clearBankTimers, onPointsDepositDone]
  );

  useEffect(() => {
    if (!pointsDeposit || pointsDeposit.earned <= 0) {
      setBankDisplayPts(totalPoints);
      return;
    }
    if (lastPlayedDepositIdRef.current === pointsDeposit.id) {
      return;
    }
    lastPlayedDepositIdRef.current = pointsDeposit.id;

    depositFinishedRef.current = false;
    clearBankTimers();

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      finishBankIntoPill(pointsDeposit.earned, pointsDeposit.to, true);
      return;
    }

    setBankPhase('counting');
    setBankDisplayPts(pointsDeposit.from);
    setCaughtDelta(null);

    const startDelay = 240;
    const countDuration = Math.min(
      1150,
      Math.max(680, 520 + pointsDeposit.earned * 1.4)
    );
    let lastTickAt = 0;

    const kickId = window.setTimeout(() => {
      const startTime = performance.now();
      const step = (now: number) => {
        const elapsed = now - startTime;
        const t = Math.min(1, elapsed / countDuration);
        const eased = 1 - Math.pow(1 - t, 3);
        const current = Math.round(
          pointsDeposit.from + pointsDeposit.earned * eased
        );
        setBankDisplayPts(current);

        // Rising crisp steel-counter ticks throttled so audio stays clean
        if (now - lastTickAt >= 68 && t < 0.98) {
          lastTickAt = now;
          playPointsDepositTick(t);
        }

        if (t < 1) {
          bankRafRef.current = requestAnimationFrame(step);
        } else {
          setBankDisplayPts(pointsDeposit.to);
          setBankPhase('locked');
          playPointsDepositFinish();
          if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
            navigator.vibrate([18, 28, 22]);
          }

          const flyId = window.setTimeout(() => {
            setBankPhase('flying');
            const catchId = window.setTimeout(() => {
              finishBankIntoPill(pointsDeposit.earned, pointsDeposit.to, false);
            }, 340);
            bankTimersRef.current.push(catchId);
          }, 720);
          bankTimersRef.current.push(flyId);
        }
      };

      bankRafRef.current = requestAnimationFrame(step);
    }, startDelay);

    bankTimersRef.current.push(kickId);

    return () => {
      clearBankTimers();
    };
  }, [pointsDeposit, clearBankTimers, finishBankIntoPill]);

  const showBankOverlay =
    Boolean(pointsDeposit && pointsDeposit.earned > 0) &&
    (bankPhase === 'counting' ||
      bankPhase === 'locked' ||
      bankPhase === 'flying');
  const pillDisplayValue =
    bankPhase === 'counting' || bankPhase === 'locked' || bankPhase === 'flying'
      ? (pointsDeposit?.from ?? totalPoints)
      : totalPoints;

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
          <span className="points-pill-wrap">
            <span
              className={`points-pill ${
                bankPhase === 'caught' ? 'is-banking-catch' : ''
              }`}
            >
              {pillDisplayValue.toLocaleString()} pts
            </span>
            {bankPhase === 'caught' && caughtDelta !== null && (
              <span className="points-pill-delta" aria-hidden="true">
                +{caughtDelta.toLocaleString()}
              </span>
            )}
          </span>
          <button
            type="button"
            className="sound-btn sync-trigger-btn"
            onClick={() => {
              playStepSelect(1);
              onOpenSync();
            }}
            aria-label="Sign in and account sync"
            title="Sign In & Sync"
          >
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <circle
                cx="10"
                cy="7"
                r="3.2"
                stroke="currentColor"
                strokeWidth="1.8"
              />
              <path
                d="M4 16.2C4.6 13.4 7 12 10 12C13 12 15.4 13.4 16 16.2"
                stroke="currentColor"
                strokeWidth="1.8"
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
              className={`start-studio-btn ${affordableCount > 0 ? 'is-unlocked' : ''} ${
                bankPhase === 'caught' && newlyUnlockedGear > 0
                  ? 'is-fresh-unlock-pulse'
                  : ''
              }`}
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

      {showBankOverlay && pointsDeposit && (
        <div
          className={`points-bank-overlay is-phase-${bankPhase}`}
          role="status"
          aria-live="polite"
          onClick={() =>
            finishBankIntoPill(
              pointsDeposit.earned,
              pointsDeposit.to,
              bankPhase === 'counting'
            )
          }
        >
          <div className="points-bank-stage">
            <span className="points-bank-corner tl" aria-hidden="true" />
            <span className="points-bank-corner tr" aria-hidden="true" />
            <span className="points-bank-corner bl" aria-hidden="true" />
            <span className="points-bank-corner br" aria-hidden="true" />

            <span className="points-bank-kicker">
              {bankPhase === 'locked' || bankPhase === 'flying'
                ? '// ★ POINTS BANKED'
                : '// DEPOSITING WORKOUT POINTS'}
            </span>

            <span className="points-bank-ticket">
              +{pointsDeposit.earned.toLocaleString()} PTS
            </span>

            <div
              className={`points-bank-counter ${
                bankPhase === 'locked' ? 'is-slammed' : ''
              }`}
            >
              <span className="points-bank-num">
                {bankDisplayPts.toLocaleString()}
              </span>
              <span className="points-bank-unit">PTS</span>
            </div>

            <div className="points-bank-sub">
              {bankPhase === 'locked' || bankPhase === 'flying' ? (
                newlyUnlockedGear > 0 ? (
                  <span className="points-bank-unlock-callout">
                    ★ {newlyUnlockedGear} NEW WARDROBE ITEM
                    {newlyUnlockedGear === 1 ? '' : 'S'} AFFORDABLE!
                  </span>
                ) : (
                  <span className="points-bank-locked-callout">
                    ★ BALANCE UPDATED · {pointsDeposit.from.toLocaleString()} →{' '}
                    {pointsDeposit.to.toLocaleString()}
                  </span>
                )
              ) : (
                <span className="points-bank-hint">TAP ANYWHERE TO SKIP</span>
              )}
            </div>

            {bankPhase === 'locked' && (
              <div className="points-bank-sparks" aria-hidden="true">
                {Array.from({ length: 12 }).map((_, i) => {
                  const angle = (i / 12) * Math.PI * 2;
                  const dist = i % 2 === 0 ? 118 : 88;
                  const tx = Math.round(Math.cos(angle) * dist);
                  const ty = Math.round(Math.sin(angle) * dist);
                  return (
                    <span
                      key={i}
                      className={`points-bank-spark ${
                        i % 3 === 0 ? 'is-crimson' : i % 3 === 1 ? 'is-white' : ''
                      }`}
                      style={
                        {
                          '--spark-x': `${tx}px`,
                          '--spark-y': `${ty}px`,
                        } as CSSProperties
                      }
                    />
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

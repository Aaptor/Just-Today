import { useEffect, useMemo, useRef, useState } from 'react';
import { getCliveDisplayTitle, hasEntitlement } from '../lib/entitlements';
import { buildCliveReportCard, pickQuip } from '../lib/quips';
import { shareOrDownloadCard } from '../lib/shareCard';
import { countAffordableNewItems } from '../lib/shop';
import { playStepSelect } from '../lib/sound';
import { pickCustomTitleQuip, SHARON_VICTORY_QUIPS } from '../lib/tipJar';
import type {
  AvatarConfig,
  OwnedAvatarItems,
  SupporterPerks,
  WorkoutMode,
} from '../types';
import { BackgroundDoodles } from './BackgroundDoodles';
import { MascotAvatar } from './MascotAvatar';

interface CompletionViewProps {
  earnedPoints: number;
  totalPoints: number;
  completedCount: number;
  plannedCount: number;
  sessionSeconds?: number;
  mode?: WorkoutMode;
  avatarConfig: AvatarConfig;
  ownedItems: OwnedAvatarItems;
  supporterPerks?: SupporterPerks;
  canUndo: boolean;
  onUndo: () => void;
  onOpenAvatar: () => void;
  onOpenTipJar: () => void;
  onBackToMenu: () => void;
  onStartFresh: () => void;
}

export function CompletionView({
  earnedPoints,
  totalPoints,
  completedCount,
  plannedCount,
  sessionSeconds,
  mode = 'standard',
  avatarConfig,
  ownedItems,
  supporterPerks,
  canUndo,
  onUndo,
  onOpenAvatar,
  onOpenTipJar,
  onBackToMenu,
  onStartFresh,
}: CompletionViewProps) {
  const isFailure = mode === 'failure';
  const isZero = completedCount <= 0;
  const isPartial = !isZero && completedCount < plannedCount;

  const hasCustomTitle =
    hasEntitlement(supporterPerks, 'custom-title') &&
    Boolean(supporterPerks?.customTitle?.trim());
  const customTitleText = supporterPerks?.customTitle?.trim() ?? '';

  const subtitleLine = useMemo(() => {
    if (isZero) {
      return 'Zero exercises completed and you tapped Done? What a load of absolute bollocks. Straight into the crusty lost-property plimsolls tomorrow.';
    }
    if (isPartial) {
      return `Bottling it at ${completedCount} of ${plannedCount}? Got a sick note from your mum too, champ? Half-arsed, frankly.`;
    }
    if (hasCustomTitle && Math.random() < 0.55) {
      return pickCustomTitleQuip(customTitleText, 'victory');
    }
    if (isFailure) {
      return 'Survived Failure Mode without spewing? Fair play, lad. Still piss-easy next to my ’98 county-trial pre-season, obviously.';
    }
    return (
      pickQuip('victory', true) ??
      'Full time. Obviously you’ve got my god-tier PE coaching to thank.'
    );
  }, [
    isZero,
    isPartial,
    isFailure,
    completedCount,
    plannedCount,
    hasCustomTitle,
    customTitleText,
  ]);
  const previousTotal = Math.max(0, totalPoints - earnedPoints);
  const affordableCount = countAffordableNewItems(totalPoints, ownedItems);

  const [displayEarned, setDisplayEarned] = useState(0);
  const [displayTotal, setDisplayTotal] = useState(previousTotal);
  const [shareState, setShareState] = useState<
    'idle' | 'busy' | 'shared' | 'downloaded'
  >('idle');
  const mascotWrapRef = useRef<HTMLDivElement | null>(null);

  const hasSharon = hasEntitlement(supporterPerks, 'girlfriend-sharon');
  const isOverlord = hasEntitlement(supporterPerks, 'pe-overlord');
  const displayTitle = getCliveDisplayTitle(supporterPerks);
  const sharonSpriteUrl = `${import.meta.env.BASE_URL}clive/sharon.png`;

  const reportCard = useMemo(
    () =>
      buildCliveReportCard({
        completedCount,
        plannedCount,
        isFailure,
        sessionSeconds,
      }),
    [completedCount, plannedCount, isFailure, sessionSeconds]
  );

  const sharonVictoryLine = useMemo(() => {
    if (!hasSharon || isZero) return null;
    return SHARON_VICTORY_QUIPS[
      Math.floor(Math.random() * SHARON_VICTORY_QUIPS.length)
    ];
  }, [hasSharon, isZero]);

  const handleShareVerdict = async () => {
    if (shareState === 'busy') return;
    playStepSelect(2);
    setShareState('busy');
    try {
      const svgEl =
        mascotWrapRef.current?.querySelector<SVGSVGElement>('svg') ?? null;
      const result = await shareOrDownloadCard(
        {
          variant: 'verdict',
          kicker: isOverlord
            ? 'KIT ON // ★ PE OVERLORD VERDICT'
            : 'KIT ON // OFFICIAL PE VERDICT',
          badge: isFailure ? '☠ FAILURE MODE' : 'STANDARD RUN',
          nameplate: displayTitle,
          isOverlord,
          sharonPortraitUrl: hasSharon ? sharonSpriteUrl : undefined,
          coachStamp: `GRADE: ${reportCard.grade}`,
          coachWatermark: `TRAINED BY ${displayTitle} · ${reportCard.gradeLabel}`,
          headline: isZero
            ? 'EARLY EXIT'
            : isPartial
              ? 'SESSION LOGGED'
              : isFailure
                ? 'FAILURE SURVIVED'
                : 'STAGE CLEAR',
          quote: subtitleLine,
          stats: [
            { label: 'EARNED', value: `+${earnedPoints} PTS` },
            {
              label: 'EXERCISES',
              value: `${completedCount} / ${plannedCount}`,
            },
            { label: 'TOTAL PTS', value: totalPoints.toLocaleString() },
          ],
          footerUrl: 'KITON.ARKODAY.COM',
          footerSub: '4 COMPOUNDS · 2 SETS TO FAILURE',
          filename: 'kit-on-verdict.png',
          shareText: `Cleared ${completedCount}/${plannedCount} on Kit On (+${earnedPoints} pts). ${displayTitle}’s verdict: "${subtitleLine}" — https://kiton.arkoday.com`,
        },
        svgEl
      );
      if (result === 'shared' || result === 'downloaded') {
        setShareState(result);
        window.setTimeout(() => setShareState('idle'), 2600);
      } else {
        setShareState('idle');
      }
    } catch {
      setShareState('idle');
    }
  };

  useEffect(() => {
    const startTotal = Math.max(0, totalPoints - earnedPoints);
    const duration = 700;
    const startTime = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplayEarned(Math.round(earnedPoints * eased));
      setDisplayTotal(Math.round(startTotal + earnedPoints * eased));
      if (t < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [earnedPoints, totalPoints]);

  return (
    <div className="victory-screen" aria-live="polite">
      <BackgroundDoodles variant="victory" />
      <div className="victory-frame tile-enter">
        <span className="hype-corner tl" aria-hidden="true" />
        <span className="hype-corner tr" aria-hidden="true" />
        <span className="hype-corner bl" aria-hidden="true" />
        <span className="hype-corner br" aria-hidden="true" />

        <div
          ref={mascotWrapRef}
          className="victory-mascot"
          aria-hidden="true"
        >
          <MascotAvatar
            config={avatarConfig}
            mood={isZero ? 'disappointed' : 'smug'}
          />
        </div>

        <span className="completion-kicker">
          {isZero
            ? `// 0 OF ${plannedCount} COMPLETED`
            : isPartial
              ? `// ${completedCount} OF ${plannedCount} COMPLETED`
              : isFailure
                ? '// ☠ FAILURE MODE CLEARED'
                : '// STAGE CLEAR'}
        </span>
        <h1 className="victory-title">
          {isZero
            ? 'EARLY EXIT'
            : isPartial
              ? 'SESSION LOGGED'
              : isFailure
                ? 'SURVIVED'
                : 'WELL DONE'}
        </h1>
        <p className="victory-line">CLIVE: “{subtitleLine}”</p>

        <div className="clive-report-card" aria-label="Clive's official PE report card">
          <div className="clive-report-head">
            <span className="clive-report-kicker">
              // PE DEPT REPORT CARD
            </span>
            <span
              className={`clive-grade-stamp ${
                isZero || isPartial ? 'is-fail' : ''
              }`}
            >
              GRADE: {reportCard.grade}
            </span>
          </div>
          <p className="clive-report-note">
            <strong>{reportCard.gradeLabel}:</strong> {reportCard.gradeNote}
          </p>
          {reportCard.pacingNote && (
            <p className="clive-report-pace">
              <strong>STOPWATCH:</strong> {reportCard.pacingNote}
            </p>
          )}
          <div className="clive-benchmark-row">
            <span className="clive-benchmark-you">
              YOU: {completedCount}/{plannedCount} DONE
            </span>
            <span className="clive-benchmark-clive">
              CLIVE (’98): {reportCard.benchmark1998}
            </span>
          </div>
        </div>

        {sharonVictoryLine && (
          <div className="sharon-reaction-strip is-victory">
            <img
              src={sharonSpriteUrl}
              alt=""
              aria-hidden="true"
              className="sharon-mini-head"
            />
            <span>
              <strong className="sharon-speaker-name">SHARON:</strong> “
              {sharonVictoryLine}”
            </span>
          </div>
        )}

        <p className="completion-points">+{displayEarned} PTS</p>
        <p className="completion-subtitle">
          BALANCE // {displayTotal.toLocaleString()} PTS
        </p>

        <button
          type="button"
          className={`share-card-btn ${
            shareState === 'shared' || shareState === 'downloaded'
              ? 'is-done'
              : ''
          }`}
          disabled={shareState === 'busy'}
          onClick={handleShareVerdict}
        >
          {shareState === 'busy'
            ? 'RENDERING CARD...'
            : shareState === 'shared'
              ? '✓ VERDICT SHARED!'
              : shareState === 'downloaded'
                ? '✓ VERDICT PNG SAVED!'
                : '↗ SHARE VERDICT CARD'}
        </button>

        <button
          type="button"
          className="victory-tip-btn"
          onClick={() => {
            playStepSelect(1);
            onOpenTipJar();
          }}
        >
          ★ RENAME CLIVE OR BUY HIM A GIRLFRIEND
        </button>

        {affordableCount > 0 && (
          <button
            type="button"
            className="victory-unlock-banner"
            onClick={onOpenAvatar}
          >
            ★ DRESS CLIVE ({affordableCount} AVAILABLE) ▸▸
          </button>
        )}

        {canUndo && (
          <button
            type="button"
            className="completion-undo-btn"
            onClick={onUndo}
          >
            ↶ UNDO FINISH
          </button>
        )}
      </div>

      <div className="victory-actions">
        <button
          type="button"
          className="start-secondary-btn"
          onClick={onBackToMenu}
        >
          MAIN MENU
        </button>
        <button
          type="button"
          className="start-primary-btn"
          onClick={onStartFresh}
        >
          NEW RUN ▸▸
        </button>
      </div>
    </div>
  );
}

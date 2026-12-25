import { useState } from 'react';
import { getCliveDisplayTitle, hasEntitlement } from '../lib/entitlements';
import { playClivePoke, playStepSelect } from '../lib/sound';
import type { AvatarConfig, SupporterPerks } from '../types';
import { MascotAvatar } from './MascotAvatar';
import '../styles/signin-lanyard.css';

export interface CliveLanyardCardProps {
  avatarConfig: AvatarConfig;
  supporterPerks?: SupporterPerks;
  variant?: 'full' | 'compact';
}

const BASE_REACTIONS: readonly string[] = [
  'Mind the laminate, mate — paid £2.50 for that pouch in 2006.',
  "Stop flicking my staff pass, I'm not a bloody cat toy.",
  "Yes, it still says Acting Head of PE. The paperwork's been 'processing' since 2004.",
  "County Trials '98 clearance, sunshine. Show some bloody respect.",
  "Keep poking that clip and I'll have you doing bleep tests in the rain.",
];

const SHARON_REACTION =
  "Oi — mind Sharon's corner sticker. She laminated that herself in Accounts.";

const OVERLORD_REACTION =
  'Solid gold PE Overlord clasp, mate. Cost the department three sets of hockey bibs.';

const BARCODE_BARS: readonly { x: number; w: number }[] = [
  { x: 0, w: 3 },
  { x: 5, w: 2 },
  { x: 9, w: 4 },
  { x: 15, w: 2 },
  { x: 19, w: 2 },
  { x: 24, w: 5 },
  { x: 31, w: 2 },
  { x: 36, w: 3 },
  { x: 41, w: 2 },
  { x: 45, w: 4 },
  { x: 51, w: 2 },
  { x: 56, w: 3 },
  { x: 61, w: 5 },
  { x: 68, w: 2 },
  { x: 72, w: 2 },
  { x: 77, w: 4 },
  { x: 83, w: 2 },
  { x: 87, w: 3 },
  { x: 93, w: 2 },
  { x: 97, w: 5 },
  { x: 104, w: 2 },
  { x: 108, w: 3 },
  { x: 113, w: 2 },
  { x: 118, w: 4 },
  { x: 124, w: 2 },
  { x: 128, w: 3 },
  { x: 134, w: 2 },
  { x: 138, w: 4 },
  { x: 144, w: 2 },
  { x: 148, w: 3 },
  { x: 153, w: 2 },
  { x: 157, w: 3 },
];

export function CliveLanyardCard({
  avatarConfig,
  supporterPerks,
  variant = 'full',
}: CliveLanyardCardProps) {
  const [tapCount, setTapCount] = useState(0);
  const [swingKey, setSwingKey] = useState(0);

  const isOverlord = hasEntitlement(supporterPerks, 'pe-overlord');
  const hasSharon = hasEntitlement(supporterPerks, 'girlfriend-sharon');
  const displayTitle = getCliveDisplayTitle(supporterPerks);

  const reactions: string[] = [...BASE_REACTIONS];
  if (hasSharon) reactions.push(SHARON_REACTION);
  if (isOverlord) reactions.push(OVERLORD_REACTION);

  const activeReaction =
    tapCount > 0 ? reactions[(tapCount - 1) % reactions.length] : null;

  const cliveMood: 'smug' | 'disappointed' | 'furious' =
    tapCount === 0
      ? 'smug'
      : tapCount % 3 === 0
        ? 'furious'
        : tapCount % 3 === 2
          ? 'disappointed'
          : 'smug';

  const handleFlickLanyard = () => {
    const nextTap = tapCount + 1;
    setTapCount(nextTap);
    setSwingKey((k) => k + 1);

    if (nextTap === 1 || nextTap % 2 === 1) {
      playStepSelect(1);
    } else {
      playClivePoke(1);
    }

    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(10);
    }
  };

  return (
    <div
      className={`clive-lanyard-wrap is-${variant} ${
        isOverlord ? 'is-overlord' : ''
      }`}
    >
      <button
        type="button"
        className="clive-lanyard-trigger"
        onClick={handleFlickLanyard}
        aria-label={`Inspect ${displayTitle}'s Oakridge Comprehensive staff pass`}
      >
        <div
          key={swingKey}
          className={`clive-lanyard-pendulum ${
            swingKey > 0 ? 'is-swinging' : ''
          }`}
        >
          {/* Woven crimson lanyard strap */}
          <div className="clive-lanyard-strap-rig" aria-hidden="true">
            <span className="clive-lanyard-band is-left">
              <span className="clive-lanyard-weave-text">PE DEPT · 1998</span>
            </span>
            <span className="clive-lanyard-band is-right">
              <span className="clive-lanyard-weave-text">PE DEPT · 1998</span>
            </span>
            <span className="clive-lanyard-collar" />
          </div>

          {/* Chunky pixel metal clip */}
          <div className="clive-lanyard-clip" aria-hidden="true">
            <span className="clive-clip-ring" />
            <span className="clive-clip-body">
              <span className="clive-clip-rivet" />
            </span>
            <span className="clive-clip-jaw" />
          </div>

          {/* Laminated plastic-sheen ID card */}
          <div className="clive-id-pouch">
            <div className="clive-id-slot" aria-hidden="true" />
            <div className="clive-id-sheen" aria-hidden="true" />

            <div className="clive-id-card">
              <div className="clive-id-header">
                <span className="clive-id-school">
                  OAKRIDGE COMPREHENSIVE // STAFF PASS
                </span>
                {isOverlord && (
                  <span className="clive-id-gold-pip" aria-hidden="true">
                    ★
                  </span>
                )}
              </div>

              <div className="clive-id-body">
                <div className="clive-id-photo-frame" aria-hidden="true">
                  <MascotAvatar
                    config={avatarConfig}
                    mood={cliveMood}
                    className="clive-id-avatar"
                  />
                  <span className="clive-id-photo-stamp">EST.98</span>
                </div>

                <div className="clive-id-details">
                  <div className="clive-id-name-row">
                    <span className="clive-id-name">{displayTitle}</span>
                  </div>
                  <p className="clive-id-role">ACTING HEAD OF PE · SINCE 2004</p>

                  <div className="clive-id-meta-grid">
                    <div className="clive-id-meta-cell">
                      <span className="clive-id-meta-label">ID:</span>
                      <span className="clive-id-meta-val">#0098-PE</span>
                    </div>
                    <div className="clive-id-meta-cell">
                      <span className="clive-id-meta-label">EXP:</span>
                      <span className="clive-id-meta-val is-crimson">NEVER</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="clive-id-footer">
                <svg
                  className="clive-id-barcode"
                  viewBox="0 0 160 18"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  {BARCODE_BARS.map((bar) => (
                    <rect
                      key={bar.x}
                      x={bar.x}
                      y={0}
                      width={bar.w}
                      height={18}
                      fill="#11100F"
                    />
                  ))}
                </svg>
                <span className="clive-id-serial">0098-PE · OAKRIDGE</span>
              </div>
            </div>

            {hasSharon && (
              <span
                className="clive-id-sharon-sticker"
                title="Sharon from Accounts"
              >
                ♥ SHARON
              </span>
            )}
          </div>
        </div>
      </button>

      {activeReaction ? (
        <div
          key={`quip-${tapCount}`}
          className="clive-lanyard-reaction"
          role="status"
          aria-live="polite"
        >
          <span className="clive-lanyard-speaker">{displayTitle}:</span> “
          {activeReaction}”
        </div>
      ) : (
        <span className="clive-lanyard-hint" aria-hidden="true">
          TAP PASS TO FLICK LANYARD
        </span>
      )}
    </div>
  );
}

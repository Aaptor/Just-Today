import { useEffect, useState } from 'react';
import {
  getCloudSession,
  isCloudConfigured,
  restoreVerifiedPurchases,
  sendMagicLink,
} from '../lib/cloudSync';
import { playBack, playRemove, playStageClear, playStepSelect } from '../lib/sound';
import {
  CLIVE_TIP_TIERS,
  type CliveTipTier,
  CUSTOM_TITLE_PRESETS,
  getTipCheckoutUrl,
  pickCustomTitleQuip,
  purchasePerkWithPoints,
  redeemSupporterCode,
} from '../lib/tipJar';
import type { AvatarConfig, SupporterPerks } from '../types';
import { MascotAvatar } from './MascotAvatar';

interface CliveTipModalProps {
  avatarConfig: AvatarConfig;
  supporterPerks: SupporterPerks;
  totalPoints: number;
  initialNotice?: string | null;
  onUpdatePerks: (next: SupporterPerks, bonusPoints?: number) => void;
  onPurchaseWithPoints: (next: SupporterPerks, pointsSpent: number) => void;
  onClose: () => void;
}

export function CliveTipModal({
  avatarConfig,
  supporterPerks,
  totalPoints,
  initialNotice = null,
  onUpdatePerks,
  onPurchaseWithPoints,
  onClose,
}: CliveTipModalProps) {
  const [selectedId, setSelectedId] = useState<CliveTipTier['id']>('girlfriend');
  const [codeInput, setCodeInput] = useState('');
  const [titleDraft, setTitleDraft] = useState(
    supporterPerks.customTitle || 'HEAD OF PE (REAL)'
  );
  const [liveCliveLine, setLiveCliveLine] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(initialNotice);
  const [restoreEmail, setRestoreEmail] = useState('');
  const [signedInEmail, setSignedInEmail] = useState<string | null>(null);
  const [restoreBusy, setRestoreBusy] = useState(false);

  const cloudReady = isCloudConfigured();

  useEffect(() => {
    if (!cloudReady) return;
    let active = true;
    getCloudSession().then((session) => {
      if (active && session.email) {
        setSignedInEmail(session.email);
      }
    });
    return () => {
      active = false;
    };
  }, [cloudReady]);

  const handleSendRestoreLink = async () => {
    if (restoreBusy || !restoreEmail.trim()) return;
    setRestoreBusy(true);
    playStepSelect(1);
    const res = await sendMagicLink(restoreEmail, 'restore=1');
    setRestoreBusy(false);
    if (!res.ok) {
      playRemove();
      setNotice(res.error ?? 'Could not send verification link.');
      return;
    }
    playStageClear();
    setNotice(
      `Verification link sent to ${restoreEmail.trim()}! Click it on this device to restore every perk you bought on Stripe.`
    );
  };

  const handleCheckRestoredPurchases = async () => {
    if (restoreBusy) return;
    setRestoreBusy(true);
    playStepSelect(1);
    const res = await restoreVerifiedPurchases(supporterPerks);
    setRestoreBusy(false);
    if (!res.ok) {
      playRemove();
      setNotice(res.error ?? 'Could not check Stripe purchases.');
      return;
    }
    if (res.restoredIds.length === 0) {
      setNotice(
        `No Stripe purchases found yet for ${res.email ?? 'this email'}. Make sure you use the exact email entered at Stripe checkout.`
      );
      return;
    }
    playStageClear();
    onUpdatePerks(res.nextPerks, res.bonusPoints);
    if (res.nextPerks.customTitle) {
      setTitleDraft(res.nextPerks.customTitle);
    }
    setNotice(
      `Restored ${res.restoredIds.length} verified Stripe perk${
        res.restoredIds.length === 1 ? '' : 's'
      } for ${res.email}!`
    );
  };

  const selectedTier =
    CLIVE_TIP_TIERS.find((t) => t.id === selectedId) ?? CLIVE_TIP_TIERS[1];
  const checkoutUrl = getTipCheckoutUrl(selectedTier);

  const isTierOwned = (id: CliveTipTier['id']) => {
    if (id === 'title') return supporterPerks.hasCustomTitle;
    if (id === 'girlfriend') return supporterPerks.hasGirlfriend;
    return supporterPerks.hasOverlordBundle;
  };

  const selectedOwned = isTierOwned(selectedTier.id);
  const hasPointOption = typeof selectedTier.pointPrice === 'number';
  const canAffordPoints =
    !selectedOwned &&
    hasPointOption &&
    totalPoints >= (selectedTier.pointPrice ?? Infinity);
  const pointsDeficit = hasPointOption
    ? Math.max(0, (selectedTier.pointPrice ?? 0) - totalPoints)
    : 0;

  const handleBuyWithPoints = () => {
    const res = purchasePerkWithPoints(
      selectedTier.id,
      supporterPerks,
      totalPoints
    );
    if (!res.ok) {
      playRemove();
      setNotice(res.message);
      return;
    }
    playStageClear();
    onPurchaseWithPoints(res.nextPerks, res.pointsSpent);
    if (res.nextPerks.customTitle) {
      setTitleDraft(res.nextPerks.customTitle);
    }
    setNotice(res.message);
  };

  const handleProceed = () => {
    if (!checkoutUrl) {
      playStepSelect(0);
      setNotice(
        'Checkout link not connected yet — paste your Ko-fi, Buy Me a Coffee, or Stripe Payment Link in src/lib/tipJar.ts to go live. (You can test any reward right now using the Unlock Code box below!)'
      );
      return;
    }
    playStageClear();
    window.open(checkoutUrl, '_blank', 'noopener,noreferrer');
    setNotice(
      'Opened checkout in a new tab! Enter the unlock code from your thank-you note below to activate your reward immediately.'
    );
  };

  const handleRedeemCode = () => {
    const res = redeemSupporterCode(codeInput, supporterPerks);
    if (!res.ok) {
      playRemove();
      setNotice(res.message);
      return;
    }
    playStageClear();
    onUpdatePerks(res.nextPerks, res.bonusPoints);
    if (res.nextPerks.customTitle) {
      setTitleDraft(res.nextPerks.customTitle);
    }
    setCodeInput('');
    setNotice(res.message);
  };

  const handleSaveTitle = (nextTitle: string) => {
    const cleaned = nextTitle.trim().toUpperCase().slice(0, 24);
    setTitleDraft(cleaned);
    onUpdatePerks({
      ...supporterPerks,
      hasCustomTitle: true,
      customTitle: cleaned,
    });
    playStepSelect(2);
    setLiveCliveLine(pickCustomTitleQuip(cleaned, 'set'));
    setNotice(
      cleaned
        ? `Clive’s nameplate updated to “${cleaned}” across the app!`
        : 'Reset Clive’s nameplate back to MR. CLIVE.'
    );
  };

  return (
    <div
      className="sync-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tip-modal-title"
      onClick={() => {
        playBack();
        onClose();
      }}
    >
      <div
        className="sync-modal tip-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sync-modal-head">
          <div>
            <span className="about-kicker">
              // PE DEPARTMENT PERKS · {totalPoints.toLocaleString()} PTS
            </span>
            <h2 id="tip-modal-title" className="tip-modal-title">
              SPONSOR MR. CLIVE’S DIGNITY
            </h2>
          </div>
          <button
            type="button"
            className="sync-close-btn"
            onClick={() => {
              playBack();
              onClose();
            }}
            aria-label="Close supporter perks"
          >
            ×
          </button>
        </div>

        <div className="tip-clive-header">
          <div className="tip-clive-portrait" aria-hidden="true">
            <MascotAvatar
              config={avatarConfig}
              mood={
                selectedTier.id === 'overlord'
                  ? 'furious'
                  : selectedTier.id === 'girlfriend'
                    ? 'smug'
                    : 'disappointed'
              }
            />
          </div>
          <p className="tip-clive-quote">
            <span className="mascot-speaker-name">CLIVE:</span> “
            {liveCliveLine ?? selectedTier.cliveLine}”
          </p>
        </div>

        <div className="tip-tier-list" role="radiogroup" aria-label="Supporter reward tiers">
          {CLIVE_TIP_TIERS.map((tier) => {
            const active = tier.id === selectedTier.id;
            const owned = isTierOwned(tier.id);
            return (
              <button
                key={tier.id}
                type="button"
                role="radio"
                aria-checked={active}
                className={`tip-tier-btn ${active ? 'is-selected' : ''} ${
                  owned ? 'is-owned-tier' : ''
                }`}
                onClick={() => {
                  playStepSelect(tier.id === 'overlord' ? 2 : 1);
                  setSelectedId(tier.id);
                  setLiveCliveLine(null);
                  setNotice(null);
                }}
              >
                <span className="tip-tier-price-col">
                  <span className="tip-tier-price">{tier.amountLabel}</span>
                  <span className="tip-tier-pts">
                    {typeof tier.pointPrice === 'number'
                      ? tier.pointPrice >= 1000
                        ? `${Number((tier.pointPrice / 1000).toFixed(1))}K PTS`
                        : `${tier.pointPrice} PTS`
                      : '£ ONLY'}
                  </span>
                </span>
                <span className="tip-tier-copy">
                  <span className="tip-tier-name">
                    {tier.title}{' '}
                    {owned && <span className="tip-owned-pill">UNLOCKED ✓</span>}
                  </span>
                  <span className="tip-tier-sub">{tier.subtitle}</span>
                </span>
                <span className="tip-tier-mark" aria-hidden="true">
                  {active ? '◆' : '◇'}
                </span>
              </button>
            );
          })}
        </div>

        <p className="tip-perk-detail">
          <strong>INCLUDES:</strong> {selectedTier.perkSummary}
        </p>

        {/* Live Custom Title Editor once unlocked */}
        {supporterPerks.hasCustomTitle && (
          <div className="tip-custom-title-box">
            <span className="tip-unlock-label">
              // EDIT CLIVE’S CUSTOM TITLE (LIVE EVERYWHERE)
            </span>
            <div className="tip-code-row">
              <input
                type="text"
                className="tip-input"
                maxLength={24}
                value={titleDraft}
                onChange={(e) => setTitleDraft(e.target.value)}
                placeholder="e.g. CHIEF BOTTLEJOB"
                aria-label="Custom title for Mr. Clive"
              />
              <button
                type="button"
                className="tip-apply-btn"
                onClick={() => handleSaveTitle(titleDraft)}
              >
                SET ▸
              </button>
            </div>
            <div className="tip-preset-row">
              {CUSTOM_TITLE_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  className="tip-preset-chip"
                  onClick={() => handleSaveTitle(preset)}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>
        )}

        {notice && (
          <p className="tip-notice" role="status">
            {notice}
          </p>
        )}

        <button
          type="button"
          className="tip-checkout-btn"
          disabled={selectedOwned}
          onClick={handleProceed}
        >
          {selectedOwned
            ? `✓ ${selectedTier.title} UNLOCKED`
            : `UNLOCK INSTANTLY FOR ${selectedTier.amountLabel} · ${selectedTier.title} ↗`}
        </button>

        {hasPointOption ? (
          <button
            type="button"
            className={`tip-points-btn ${canAffordPoints ? 'is-ready' : ''}`}
            disabled={!canAffordPoints}
            onClick={handleBuyWithPoints}
          >
            {selectedOwned
              ? '✓ PERMANENTLY OWNED (SURVIVES RESET)'
              : canAffordPoints
                ? `★ UNLOCK WITH ${selectedTier.pointPrice!.toLocaleString()} PTS (PERMANENT)`
                : `OR GRIND ${selectedTier.pointPrice!.toLocaleString()} PTS (${pointsDeficit.toLocaleString()} MORE NEEDED)`}
          </button>
        ) : (
          <p className="tip-fineprint">
            {selectedOwned
              ? '✓ PERMANENTLY OWNED (SURVIVES RESET)'
              : '♥ SHARON CAN’T BE BOUGHT WITH WORKOUT POINTS — £4 DIRECT UNLOCK ONLY'}
          </p>
        )}

        {/* Instant offline unlock-code box for supporters */}
        <div className="tip-redeem-box">
          <span className="tip-unlock-label">
            // ALREADY CHIPPED IN? ENTER UNLOCK CODE
          </span>
          <div className="tip-code-row">
            <input
              type="text"
              className="tip-input"
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && codeInput.trim()) {
                  handleRedeemCode();
                }
              }}
              placeholder="ENTER CODE FROM RECEIPT"
              aria-label="Supporter unlock code"
            />
            <button
              type="button"
              className="tip-apply-btn"
              disabled={!codeInput.trim()}
              onClick={handleRedeemCode}
            >
              CLAIM
            </button>
          </div>
        </div>

        {/* Automatic Email-Verified Stripe Purchase Restore (survives uninstall / new device) */}
        {cloudReady && (
          <div className="tip-redeem-box tip-restore-box">
            <span className="tip-unlock-label">
              // REINSTALLED OR NEW DEVICE? RESTORE BY EMAIL
            </span>
            {signedInEmail ? (
              <div className="tip-restore-signed-in">
                <span className="tip-restore-email">
                  VERIFIED: {signedInEmail}
                </span>
                <button
                  type="button"
                  className="tip-apply-btn"
                  disabled={restoreBusy}
                  onClick={handleCheckRestoredPurchases}
                >
                  {restoreBusy ? 'CHECKING...' : '↻ RESTORE'}
                </button>
              </div>
            ) : (
              <div className="tip-code-row">
                <input
                  type="email"
                  className="tip-input"
                  value={restoreEmail}
                  onChange={(e) => setRestoreEmail(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && restoreEmail.trim()) {
                      handleSendRestoreLink();
                    }
                  }}
                  placeholder="STRIPE CHECKOUT EMAIL"
                  aria-label="Email used at Stripe checkout"
                />
                <button
                  type="button"
                  className="tip-apply-btn"
                  disabled={restoreBusy || !restoreEmail.trim()}
                  onClick={handleSendRestoreLink}
                >
                  {restoreBusy ? 'SENDING...' : 'VERIFY'}
                </button>
              </div>
            )}
          </div>
        )}

        <p className="tip-fineprint">
          EARN WITH POINTS OR SUPPORT INSTANTLY · PERKS STAY EVEN AFTER RESET
        </p>
      </div>
    </div>
  );
}

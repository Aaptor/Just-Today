import { type CSSProperties, useState } from 'react';
import {
  COLOR_SHOP,
  EYEWEAR_SHOP,
  getCliveAnnoyanceLabel,
  getCliveAnnoyanceScore,
  getDraftUnownedCost,
  getHindranceReaction,
  HEADGEAR_SHOP,
  OUTFIT_SHOP,
} from '../lib/shop';
import {
  playBack,
  playEquipToggle,
  playStageClear,
  playSwap,
} from '../lib/sound';
import type { AvatarConfig, OwnedAvatarItems } from '../types';
import { AVATAR_COLOR_HEX, MascotAvatar } from './MascotAvatar';

interface AvatarScreenProps {
  currentConfig: AvatarConfig;
  ownedItems: OwnedAvatarItems;
  totalPoints: number;
  onBack: () => void;
  onPurchaseAndSave: (nextConfig: AvatarConfig, cost: number) => void;
}

type CliveShopMood = 'disappointed' | 'angry' | 'furious';

const MOOD_LABELS: Record<CliveShopMood, string> = {
  disappointed: 'DISAPPOINTED',
  angry: 'ANGRY',
  furious: 'FUMING',
};

const INITIAL_REACTION =
  'Don’t even think about putting any of that rubbish on me.';

export function AvatarScreen({
  currentConfig,
  ownedItems,
  totalPoints,
  onBack,
  onPurchaseAndSave,
}: AvatarScreenProps) {
  const [draft, setDraft] = useState<AvatarConfig>(currentConfig);
  const [moodOverride, setMoodOverride] = useState<CliveShopMood | null>(null);
  const [reaction, setReaction] = useState<string>(INITIAL_REACTION);

  const unownedCost = getDraftUnownedCost(draft, ownedItems);
  const canAfford = totalPoints >= unownedCost;
  const deficit = Math.max(0, unownedCost - totalPoints);

  const annoyanceScore = getCliveAnnoyanceScore(draft);
  const annoyanceLabel = getCliveAnnoyanceLabel(annoyanceScore);
  const clampedScore = Math.max(0, Math.min(100, annoyanceScore));

  const autoMood: CliveShopMood =
    annoyanceScore >= 50
      ? 'furious'
      : annoyanceScore >= 25
        ? 'angry'
        : 'disappointed';
  const mood: CliveShopMood = moodOverride ?? autoMood;

  const handleCycleMood = () => {
    const nextMood: CliveShopMood =
      mood === 'disappointed'
        ? 'angry'
        : mood === 'angry'
          ? 'furious'
          : 'disappointed';
    playEquipToggle(nextMood === 'furious');
    setMoodOverride(nextMood);
  };

  const handleRandomize = () => {
    playSwap();
    const pick = <T,>(arr: T[]): T =>
      arr[Math.floor(Math.random() * arr.length)];
    const nextDraft: AvatarConfig = {
      color: pick(COLOR_SHOP).value,
      headgear: pick(HEADGEAR_SHOP).value,
      eyewear: pick(EYEWEAR_SHOP).value,
      outfit: pick(OUTFIT_SHOP).value,
    };
    setDraft(nextDraft);
    setMoodOverride(null);

    const candidates: Array<
      ['color' | 'headgear' | 'eyewear' | 'outfit', string]
    > = [];
    if (nextDraft.headgear !== 'none') {
      candidates.push(['headgear', nextDraft.headgear]);
    }
    if (nextDraft.eyewear !== 'none') {
      candidates.push(['eyewear', nextDraft.eyewear]);
    }
    if (nextDraft.outfit !== 'none') {
      candidates.push(['outfit', nextDraft.outfit]);
    }
    const [category, id] =
      candidates.length > 0
        ? pick(candidates)
        : (['color', nextDraft.color] as const);
    setReaction(getHindranceReaction(category, id));
  };

  const handleConfirm = () => {
    if (!canAfford) return;
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(unownedCost > 0 ? [18, 35, 20] : 12);
    }
    playStageClear();
    onPurchaseAndSave(draft, unownedCost);
  };

  return (
    <div className="about-screen">
      <header className="about-topbar">
        <div className="about-topbar-inner">
          <button
            type="button"
            className="about-back-btn"
            onClick={() => {
              playBack();
              onBack();
            }}
          >
            ← MENU
          </button>
          <div className="start-topbar-right">
            <span className="about-tag">// ANNOY CLIVE</span>
            <span className="points-pill">
              {totalPoints.toLocaleString()} pts
            </span>
          </div>
        </div>
      </header>

      <main className="avatar-main">
        <section className="avatar-stage">
          <span className="hype-corner tl" aria-hidden="true" />
          <span className="hype-corner tr" aria-hidden="true" />
          <span className="hype-corner bl" aria-hidden="true" />
          <span className="hype-corner br" aria-hidden="true" />

          <MascotAvatar
            config={draft}
            mood={mood}
            className="avatar-preview-svg"
          />

          <div
            className="clive-reaction-bubble"
            role="status"
            aria-live="polite"
          >
            <span className="mascot-speaker-name">CLIVE:</span> “{reaction}”
          </div>

          <div
            className="clive-rage-meter"
            role="progressbar"
            aria-label="Clive's annoyance level"
            aria-valuenow={clampedScore}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div className="clive-rage-head">
              <span>
                // CLIVE&apos;S ANNOYANCE · {annoyanceScore}% · {annoyanceLabel}
              </span>
            </div>
            <div className="clive-rage-track">
              <div
                className="clive-rage-fill"
                style={{ width: `${clampedScore}%` }}
              />
            </div>
          </div>

          <div className="avatar-stage-controls">
            <button
              type="button"
              className="avatar-mini-btn"
              onClick={handleCycleMood}
            >
              MOOD: {MOOD_LABELS[mood]}
            </button>
            <button
              type="button"
              className="avatar-mini-btn"
              onClick={handleRandomize}
            >
              ↻ RANDOM HUMILIATION
            </button>
          </div>
        </section>

        <section className="avatar-controls">
          <div className="avatar-group">
            <span className="avatar-group-label">// HUMILIATING PAINT</span>
            <div className="avatar-chip-row">
              {COLOR_SHOP.map((item) => {
                const info = AVATAR_COLOR_HEX[item.value];
                const active = draft.color === item.value;
                const isOwned = ownedItems.colors.includes(item.value);
                return (
                  <button
                    key={item.value}
                    type="button"
                    className={`avatar-chip ${active ? 'active' : ''} ${
                      isOwned ? 'is-owned' : ''
                    }`}
                    style={{ '--chip-color': info.hex } as CSSProperties}
                    onClick={() => {
                      playEquipToggle(true);
                      setDraft((prev) => ({ ...prev, color: item.value }));
                      setReaction(getHindranceReaction('color', item.value));
                    }}
                  >
                    <span
                      className="avatar-swatch"
                      style={{ backgroundColor: info.hex }}
                    />
                    <span>{item.label}</span>
                    {!isOwned && (
                      <span className="chip-price">{item.price}</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="avatar-group">
            <span className="avatar-group-label">// HEAD HINDRANCES</span>
            <div className="avatar-chip-row">
              {HEADGEAR_SHOP.map((item) => {
                const active = draft.headgear === item.value;
                const isOwned = ownedItems.headgear.includes(item.value);
                return (
                  <button
                    key={item.value}
                    type="button"
                    className={`avatar-chip ${active ? 'active' : ''} ${
                      isOwned ? 'is-owned' : ''
                    }`}
                    onClick={() => {
                      playEquipToggle(item.value !== 'none');
                      setDraft((prev) => ({ ...prev, headgear: item.value }));
                      setReaction(getHindranceReaction('headgear', item.value));
                    }}
                  >
                    <span>{item.label}</span>
                    {!isOwned && (
                      <span className="chip-price">{item.price}</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="avatar-group">
            <span className="avatar-group-label">// FACE ANNOYANCES</span>
            <div className="avatar-chip-row">
              {EYEWEAR_SHOP.map((item) => {
                const active = draft.eyewear === item.value;
                const isOwned = ownedItems.eyewear.includes(item.value);
                return (
                  <button
                    key={item.value}
                    type="button"
                    className={`avatar-chip ${active ? 'active' : ''} ${
                      isOwned ? 'is-owned' : ''
                    }`}
                    onClick={() => {
                      playEquipToggle(item.value !== 'none');
                      setDraft((prev) => ({ ...prev, eyewear: item.value }));
                      setReaction(getHindranceReaction('eyewear', item.value));
                    }}
                  >
                    <span>{item.label}</span>
                    {!isOwned && (
                      <span className="chip-price">{item.price}</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="avatar-group">
            <span className="avatar-group-label">// BODY HINDRANCES</span>
            <div className="avatar-chip-row">
              {OUTFIT_SHOP.map((item) => {
                const active = draft.outfit === item.value;
                const isOwned = ownedItems.outfits.includes(item.value);
                return (
                  <button
                    key={item.value}
                    type="button"
                    className={`avatar-chip ${active ? 'active' : ''} ${
                      isOwned ? 'is-owned' : ''
                    }`}
                    onClick={() => {
                      playEquipToggle(item.value !== 'none');
                      setDraft((prev) => ({ ...prev, outfit: item.value }));
                      setReaction(getHindranceReaction('outfit', item.value));
                    }}
                  >
                    <span>{item.label}</span>
                    {!isOwned && (
                      <span className="chip-price">{item.price}</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <button
        type="button"
        className={`wizard-go-bar ${canAfford ? '' : 'is-locked-bar'}`}
        disabled={!canAfford}
        onClick={handleConfirm}
      >
        {unownedCost === 0
          ? 'LOCK IN HUMILIATION ▸▸'
          : canAfford
            ? `INFLICT & EQUIP // ${unownedCost.toLocaleString()} PTS ▸▸`
            : `NEED ${deficit.toLocaleString()} MORE PTS TO ANNOY CLIVE`}
      </button>
    </div>
  );
}

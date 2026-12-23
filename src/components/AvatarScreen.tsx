import { type CSSProperties, useState } from 'react';
import {
  COLOR_SHOP,
  EYEWEAR_SHOP,
  getDraftUnownedCost,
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

export function AvatarScreen({
  currentConfig,
  ownedItems,
  totalPoints,
  onBack,
  onPurchaseAndSave,
}: AvatarScreenProps) {
  const [draft, setDraft] = useState<AvatarConfig>(currentConfig);
  const [mood, setMood] = useState<'angry' | 'solemn' | 'proud'>('angry');

  const unownedCost = getDraftUnownedCost(draft, ownedItems);
  const canAfford = totalPoints >= unownedCost;
  const deficit = Math.max(0, unownedCost - totalPoints);

  const handleRandomize = () => {
    playSwap();
    const pick = <T,>(arr: T[]): T =>
      arr[Math.floor(Math.random() * arr.length)];
    setDraft({
      color: pick(COLOR_SHOP).value,
      headgear: pick(HEADGEAR_SHOP).value,
      eyewear: pick(EYEWEAR_SHOP).value,
      outfit: pick(OUTFIT_SHOP).value,
    });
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
            <span className="about-tag">// MASCOT SHOP</span>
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

          <div className="avatar-stage-controls">
            <button
              type="button"
              className="avatar-mini-btn"
              onClick={() => {
                playEquipToggle(mood === 'angry');
                setMood((m) =>
                  m === 'angry' ? 'solemn' : m === 'solemn' ? 'proud' : 'angry'
                );
              }}
            >
              MOOD: {mood.toUpperCase()}
            </button>
            <button
              type="button"
              className="avatar-mini-btn"
              onClick={handleRandomize}
            >
              ↻ TRY RANDOM
            </button>
          </div>
        </section>

        <section className="avatar-controls">
          <div className="avatar-group">
            <span className="avatar-group-label">// COLOR</span>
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
            <span className="avatar-group-label">// HEADGEAR</span>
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
            <span className="avatar-group-label">// EYEWEAR</span>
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
            <span className="avatar-group-label">// GEAR</span>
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
          ? 'SAVE & EQUIP ▸▸'
          : canAfford
            ? `BUY & EQUIP // ${unownedCost.toLocaleString()} PTS ▸▸`
            : `NEED ${deficit.toLocaleString()} MORE PTS (${unownedCost.toLocaleString()} TOTAL)`}
      </button>
    </div>
  );
}

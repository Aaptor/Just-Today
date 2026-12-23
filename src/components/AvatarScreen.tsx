import { type CSSProperties, useState } from 'react';
import {
  playBack,
  playEquipToggle,
  playStageClear,
  playSwap,
} from '../lib/sound';
import { AVATAR_UNLOCK_POINTS } from '../lib/storage';
import type {
  AvatarColor,
  AvatarConfig,
  AvatarEyewear,
  AvatarHeadgear,
  AvatarOutfit,
} from '../types';
import { AVATAR_COLOR_HEX, MascotAvatar } from './MascotAvatar';

interface AvatarScreenProps {
  currentConfig: AvatarConfig;
  totalPoints: number;
  onBack: () => void;
  onSave: (next: AvatarConfig) => void;
}

const COLORS: AvatarColor[] = [
  'volt',
  'cyan',
  'magenta',
  'solar',
  'violet',
  'orange',
];

const HEADGEAR: { value: AvatarHeadgear; label: string }[] = [
  { value: 'none', label: 'None' },
  { value: 'headband', label: 'Headband' },
  { value: 'cap', label: 'Cap' },
  { value: 'crown', label: 'Crown' },
  { value: 'halo', label: 'Halo' },
  { value: 'horns', label: 'Horns' },
];

const EYEWEAR: { value: AvatarEyewear; label: string }[] = [
  { value: 'none', label: 'None' },
  { value: 'shades', label: 'Shades' },
  { value: 'visor', label: 'Visor' },
  { value: 'eyepatch', label: 'Eyepatch' },
  { value: 'scouter', label: 'Scouter' },
];

const OUTFITS: { value: AvatarOutfit; label: string }[] = [
  { value: 'none', label: 'None' },
  { value: 'hoodie', label: 'Hoodie' },
  { value: 'chain', label: 'Chain' },
  { value: 'scarf', label: 'Scarf' },
  { value: 'cape', label: 'Cape' },
];

export function AvatarScreen({
  currentConfig,
  totalPoints,
  onBack,
  onSave,
}: AvatarScreenProps) {
  const unlocked = totalPoints >= AVATAR_UNLOCK_POINTS;
  const remaining = Math.max(0, AVATAR_UNLOCK_POINTS - totalPoints);

  const [draft, setDraft] = useState<AvatarConfig>(currentConfig);
  const [mood, setMood] = useState<'angry' | 'proud'>('angry');

  const handleRandomize = () => {
    playSwap();
    const pick = <T,>(arr: T[]): T =>
      arr[Math.floor(Math.random() * arr.length)];
    setDraft({
      color: pick(COLORS),
      headgear: pick(HEADGEAR).value,
      eyewear: pick(EYEWEAR).value,
      outfit: pick(OUTFITS).value,
    });
  };

  const handleEquip = () => {
    if (!unlocked) return;
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(15);
    }
    playStageClear();
    onSave(draft);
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
          <span className="about-tag">
            {unlocked ? '// MASCOT STUDIO' : '// PREVIEW MODE'}
          </span>
        </div>
      </header>

      <main className="avatar-main">
        {!unlocked && (
          <div className="avatar-lock-banner">
            <span>
              LOCKED // REACH {AVATAR_UNLOCK_POINTS.toLocaleString()} PTS TO
              EQUIP ({remaining.toLocaleString()} PTS TO GO)
            </span>
          </div>
        )}

        <section className="avatar-stage">
          <span className="hype-corner tl" aria-hidden="true" />
          <span className="hype-corner tr" aria-hidden="true" />
          <span className="hype-corner bl" aria-hidden="true" />
          <span className="hype-corner br" aria-hidden="true" />

          <MascotAvatar config={draft} mood={mood} className="avatar-preview-svg" />

          <div className="avatar-stage-controls">
            <button
              type="button"
              className="avatar-mini-btn"
              onClick={() => {
                playEquipToggle(mood === 'angry');
                setMood((m) => (m === 'angry' ? 'proud' : 'angry'));
              }}
            >
              MOOD: {mood.toUpperCase()}
            </button>
            <button
              type="button"
              className="avatar-mini-btn"
              onClick={handleRandomize}
            >
              ↻ RANDOMIZE
            </button>
          </div>
        </section>

        <section className="avatar-controls">
          <div className="avatar-group">
            <span className="avatar-group-label">// COLOR</span>
            <div className="avatar-chip-row">
              {COLORS.map((c) => {
                const info = AVATAR_COLOR_HEX[c];
                const active = draft.color === c;
                return (
                  <button
                    key={c}
                    type="button"
                    className={`avatar-chip ${active ? 'active' : ''}`}
                    style={{ '--chip-color': info.hex } as CSSProperties}
                    onClick={() => {
                      playEquipToggle(true);
                      setDraft((prev) => ({ ...prev, color: c }));
                    }}
                  >
                    <span
                      className="avatar-swatch"
                      style={{ backgroundColor: info.hex }}
                    />
                    {info.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="avatar-group">
            <span className="avatar-group-label">// HEADGEAR</span>
            <div className="avatar-chip-row">
              {HEADGEAR.map((item) => {
                const active = draft.headgear === item.value;
                return (
                  <button
                    key={item.value}
                    type="button"
                    className={`avatar-chip ${active ? 'active' : ''}`}
                    onClick={() => {
                      playEquipToggle(item.value !== 'none');
                      setDraft((prev) => ({ ...prev, headgear: item.value }));
                    }}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="avatar-group">
            <span className="avatar-group-label">// EYEWEAR</span>
            <div className="avatar-chip-row">
              {EYEWEAR.map((item) => {
                const active = draft.eyewear === item.value;
                return (
                  <button
                    key={item.value}
                    type="button"
                    className={`avatar-chip ${active ? 'active' : ''}`}
                    onClick={() => {
                      playEquipToggle(item.value !== 'none');
                      setDraft((prev) => ({ ...prev, eyewear: item.value }));
                    }}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="avatar-group">
            <span className="avatar-group-label">// GEAR</span>
            <div className="avatar-chip-row">
              {OUTFITS.map((item) => {
                const active = draft.outfit === item.value;
                return (
                  <button
                    key={item.value}
                    type="button"
                    className={`avatar-chip ${active ? 'active' : ''}`}
                    onClick={() => {
                      playEquipToggle(item.value !== 'none');
                      setDraft((prev) => ({ ...prev, outfit: item.value }));
                    }}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <button
        type="button"
        className={`wizard-go-bar ${unlocked ? '' : 'is-locked-bar'}`}
        disabled={!unlocked}
        onClick={handleEquip}
      >
        {unlocked
          ? 'EQUIP MASCOT ▸▸'
          : `UNLOCKS AT ${AVATAR_UNLOCK_POINTS.toLocaleString()} PTS`}
      </button>
    </div>
  );
}

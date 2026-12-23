import { type CSSProperties, useEffect, useRef, useState } from 'react';
import { LOCATION_PRESETS } from '../lib/generator';
import {
  playBack,
  playEquipToggle,
  playStepSelect,
} from '../lib/sound';
import {
  loadEquipmentForLocation,
  saveEquipmentForLocation,
} from '../lib/storage';
import type {
  AvatarConfig,
  Difficulty,
  DurationMinutes,
  Equipment,
  LocationPreset,
  WorkoutPreferences,
} from '../types';
import { BackgroundDoodles } from './BackgroundDoodles';
import { MascotAvatar } from './MascotAvatar';

interface SetupWizardProps {
  initialPreferences: WorkoutPreferences;
  avatarConfig: AvatarConfig;
  canCancel: boolean;
  soundOn: boolean;
  rememberGearByLocation?: boolean;
  onToggleSound: () => void;
  onCancel: () => void;
  onComplete: (prefs: WorkoutPreferences) => void;
}

const DIFFICULTY_OPTIONS: {
  value: Difficulty;
  label: string;
  tone: string;
  multiplier: string;
  bars: 1 | 2 | 3;
  code: string;
}[] = [
  {
    value: 'easy',
    label: 'Easy',
    tone: 'tone-sage',
    multiplier: '1× PTS',
    bars: 1,
    code: '01',
  },
  {
    value: 'medium',
    label: 'Medium',
    tone: 'tone-sand',
    multiplier: '2× PTS',
    bars: 2,
    code: '02',
  },
  {
    value: 'hard',
    label: 'Hard',
    tone: 'tone-rose',
    multiplier: '3× PTS',
    bars: 3,
    code: '03',
  },
];

const DURATION_OPTIONS: {
  value: DurationMinutes;
  label: string;
  tone: string;
  movesLabel: string;
  bars: 1 | 2 | 3 | 4;
  code: string;
}[] = [
  {
    value: 20,
    label: '20 min',
    tone: 'tone-sky',
    movesLabel: '5 MOVES',
    bars: 1,
    code: '20',
  },
  {
    value: 40,
    label: '40 min',
    tone: 'tone-sage',
    movesLabel: '6 MOVES',
    bars: 2,
    code: '40',
  },
  {
    value: 60,
    label: '1 hour',
    tone: 'tone-lavender',
    movesLabel: '8 MOVES',
    bars: 3,
    code: '60',
  },
  {
    value: 90,
    label: '1 hr 30',
    tone: 'tone-peach',
    movesLabel: '10 MOVES',
    bars: 4,
    code: '90',
  },
];

const LOCATION_OPTIONS: {
  value: LocationPreset;
  label: string;
  sub: string;
  tag: string;
  tone: string;
  code: string;
}[] = [
  {
    value: 'home',
    label: 'Home',
    sub: 'LIVING ROOM',
    tag: 'INDOOR',
    tone: 'tone-sand',
    code: '01',
  },
  {
    value: 'quiet',
    label: 'Quiet',
    sub: 'SMALL SPACE',
    tag: 'NO JUMPING',
    tone: 'tone-lavender',
    code: '02',
  },
  {
    value: 'gym',
    label: 'Gym',
    sub: 'MACHINES + FREE',
    tag: 'FULL GEAR',
    tone: 'tone-sky',
    code: '03',
  },
  {
    value: 'outdoors',
    label: 'Outdoors',
    sub: 'PARK / YARD',
    tag: 'OPEN AIR',
    tone: 'tone-sage',
    code: '04',
  },
];

const EQUIPMENT_OPTIONS: {
  value: Equipment;
  label: string;
  tone: string;
  code: string;
}[] = [
  { value: 'bodyweight', label: 'Bodyweight', tone: 'tone-sage', code: '01' },
  { value: 'dumbbells', label: 'Dumbbells', tone: 'tone-sky', code: '02' },
  { value: 'bands', label: 'Bands', tone: 'tone-lavender', code: '03' },
  { value: 'pullup-bar', label: 'Pull-up Bar', tone: 'tone-sand', code: '04' },
  { value: 'kettlebell', label: 'Kettlebell', tone: 'tone-peach', code: '05' },
  { value: 'full-gym', label: 'Full Gym', tone: 'tone-rose', code: '06' },
];

const SLASH_DELAY_MS = 140;

function lightTap() {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    navigator.vibrate(10);
  }
}

function DifficultyFace({ level }: { level: Difficulty }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      className="wizard-diff-icon"
      aria-hidden="true"
    >
      <polygon
        points="13,4 51,4 60,13 60,51 51,60 13,60 4,51 4,13"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinejoin="miter"
      />
      {level === 'easy' && (
        <>
          {/* Chill flat brows + easygoing smirk */}
          <path
            d="M16 23H27M37 23H48"
            stroke="currentColor"
            strokeWidth="4"
            strokeLinecap="square"
          />
          <rect x="19" y="29" width="6" height="6" fill="currentColor" />
          <rect x="39" y="29" width="6" height="6" fill="currentColor" />
          <path
            d="M21 43L31 45L44 41"
            stroke="currentColor"
            strokeWidth="4"
            strokeLinecap="square"
            strokeLinejoin="miter"
          />
        </>
      )}
      {level === 'medium' && (
        <>
          {/* Signature fierce angry face */}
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
        </>
      )}
      {level === 'hard' && (
        <>
          {/* Full beast-mode rage: steep collided brows, razor wedge eyes, jagged snarl */}
          <path
            d="M13 17L30 27.5M51 17L34 27.5"
            stroke="currentColor"
            strokeWidth="5"
            strokeLinecap="square"
          />
          <polygon points="16,27 28,31 20,36" fill="currentColor" />
          <polygon points="48,27 36,31 44,36" fill="currentColor" />
          <path
            d="M16 46L22 40L28 46L34 40L40 46L48 40"
            stroke="currentColor"
            strokeWidth="4.2"
            strokeLinecap="square"
            strokeLinejoin="miter"
          />
        </>
      )}
    </svg>
  );
}

function DurationDial({ minutes }: { minutes: DurationMinutes }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      className="wizard-diff-icon"
      aria-hidden="true"
    >
      <polygon
        points="15,4 49,4 60,15 60,49 49,60 15,60 4,49 4,15"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinejoin="miter"
      />
      {minutes === 20 && (
        <polygon points="32,32 32,12 52,32" fill="currentColor" opacity="0.9" />
      )}
      {minutes === 40 && (
        <polygon
          points="32,32 32,12 52,12 52,52 32,52"
          fill="currentColor"
          opacity="0.9"
        />
      )}
      {minutes === 60 && (
        <polygon
          points="32,32 32,12 52,12 52,52 12,52 12,32"
          fill="currentColor"
          opacity="0.9"
        />
      )}
      {minutes === 90 && (
        <>
          <polygon
            points="19,12 45,12 52,19 52,45 45,52 19,52 12,45 12,19"
            fill="currentColor"
            opacity="0.22"
          />
          <polygon
            points="35,12 18,35 31,35 28,52 46,29 33,29"
            fill="currentColor"
          />
        </>
      )}
      {minutes !== 90 && (
        <rect x="29.5" y="29.5" width="5" height="5" fill="#0B0D12" />
      )}
    </svg>
  );
}

function LocationIcon({ location }: { location: LocationPreset }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      className="wizard-diff-icon"
      aria-hidden="true"
    >
      <polygon
        points="15,4 49,4 60,15 60,49 49,60 15,60 4,49 4,15"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinejoin="miter"
      />
      {location === 'home' && (
        <>
          <path
            d="M15 31L32 16L49 31"
            stroke="currentColor"
            strokeWidth="4.2"
            strokeLinecap="square"
            strokeLinejoin="miter"
          />
          <path
            d="M21 29V47H43V29"
            stroke="currentColor"
            strokeWidth="3.8"
            strokeLinejoin="miter"
          />
          <rect x="28.5" y="36" width="7" height="11" fill="currentColor" />
        </>
      )}
      {location === 'quiet' && (
        <>
          {/* Crisp geometric muted-sound / hush icon */}
          <polygon
            points="15,27 24,27 34,18 34,46 24,37 15,37"
            fill="currentColor"
          />
          <path
            d="M40 26L50 38M50 26L40 38"
            stroke="currentColor"
            strokeWidth="4.2"
            strokeLinecap="square"
          />
        </>
      )}
      {location === 'gym' && (
        <>
          {/* Sharp geometric barbell */}
          <path
            d="M16 32H48"
            stroke="currentColor"
            strokeWidth="4.4"
            strokeLinecap="square"
          />
          <rect x="14" y="22" width="6" height="20" fill="currentColor" />
          <rect x="44" y="22" width="6" height="20" fill="currentColor" />
          <rect x="21" y="25" width="4" height="14" fill="currentColor" />
          <rect x="39" y="25" width="4" height="14" fill="currentColor" />
        </>
      )}
      {location === 'outdoors' && (
        <>
          {/* Angular twin mountain peaks + diamond sun */}
          <polygon
            points="13,47 28,23 37,37 42,30 51,47"
            stroke="currentColor"
            strokeWidth="3.8"
            strokeLinejoin="miter"
            fill="currentColor"
            fillOpacity="0.22"
          />
          <polygon points="43,15 48,20 43,25 38,20" fill="currentColor" />
        </>
      )}
    </svg>
  );
}

function EquipmentIcon({ equipment }: { equipment: Equipment }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      className="wizard-diff-icon"
      aria-hidden="true"
    >
      <polygon
        points="15,4 49,4 60,15 60,49 49,60 15,60 4,49 4,15"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinejoin="miter"
      />
      {equipment === 'bodyweight' && (
        <>
          {/* Geometric athletic figure */}
          <polygon points="32,12 37,17 32,22 27,17" fill="currentColor" />
          <path
            d="M17 26H47M32 24V38M22 50L32 37L42 50"
            stroke="currentColor"
            strokeWidth="4"
            strokeLinecap="square"
            strokeLinejoin="miter"
          />
        </>
      )}
      {equipment === 'dumbbells' && (
        <>
          {/* Compact geometric dumbbell */}
          <path
            d="M21 32H43"
            stroke="currentColor"
            strokeWidth="4.4"
            strokeLinecap="square"
          />
          <rect x="14" y="22" width="7" height="20" fill="currentColor" />
          <rect x="43" y="22" width="7" height="20" fill="currentColor" />
        </>
      )}
      {equipment === 'bands' && (
        <>
          {/* Sharp tension loop band */}
          <polygon
            points="21,18 43,18 49,24 49,40 43,46 21,46 15,40 15,24"
            stroke="currentColor"
            strokeWidth="4"
            strokeLinejoin="miter"
          />
          <path
            d="M24 32H40"
            stroke="currentColor"
            strokeWidth="3.2"
            strokeDasharray="4 4"
          />
        </>
      )}
      {equipment === 'pullup-bar' && (
        <>
          {/* Pull-up bar frame + upward arrow */}
          <path
            d="M14 21H50M18 21V46M46 21V46"
            stroke="currentColor"
            strokeWidth="4"
            strokeLinecap="square"
          />
          <path
            d="M26 37L32 30L38 37"
            stroke="currentColor"
            strokeWidth="3.8"
            strokeLinecap="square"
            strokeLinejoin="miter"
          />
        </>
      )}
      {equipment === 'kettlebell' && (
        <>
          {/* Angular kettlebell handle + bell */}
          <path
            d="M24 27V19L28 15H36L40 19V27"
            stroke="currentColor"
            strokeWidth="4"
            strokeLinejoin="miter"
          />
          <polygon
            points="21,27 43,27 48,34 45,49 19,49 16,34"
            fill="currentColor"
          />
        </>
      )}
      {equipment === 'full-gym' && (
        <>
          {/* Squat rack uprights + loaded barbell */}
          <path
            d="M17 17V49M47 17V49M13 28H51"
            stroke="currentColor"
            strokeWidth="3.8"
            strokeLinecap="square"
          />
          <rect x="11" y="21" width="5" height="14" fill="currentColor" />
          <rect x="48" y="21" width="5" height="14" fill="currentColor" />
        </>
      )}
    </svg>
  );
}

export function SetupWizard({
  initialPreferences,
  avatarConfig,
  canCancel,
  soundOn,
  rememberGearByLocation = true,
  onToggleSound,
  onCancel,
  onComplete,
}: SetupWizardProps) {
  const isFailureMode = initialPreferences.mode === 'failure';
  const minStep = isFailureMode ? 2 : 0;
  const [step, setStep] = useState<number>(minStep);
  const [draft, setDraft] = useState<WorkoutPreferences>(initialPreferences);
  const [slashingKey, setSlashingKey] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const advanceWithSlash = (key: string, nextAction: () => void) => {
    if (slashingKey !== null) return;
    setSlashingKey(key);
    timerRef.current = window.setTimeout(() => {
      setSlashingKey(null);
      nextAction();
    }, SLASH_DELAY_MS);
  };

  const handleSelectDifficulty = (difficulty: Difficulty) => {
    lightTap();
    playStepSelect(0);
    advanceWithSlash(`diff-${difficulty}`, () => {
      setDraft((prev) => ({ ...prev, difficulty }));
      setStep(1);
    });
  };

  const handleSelectDuration = (duration: DurationMinutes) => {
    lightTap();
    playStepSelect(1);
    advanceWithSlash(`dur-${duration}`, () => {
      setDraft((prev) => ({ ...prev, duration }));
      setStep(2);
    });
  };

  const handleSelectLocation = (location: LocationPreset) => {
    lightTap();
    playStepSelect(2);
    const nextEquipment = rememberGearByLocation
      ? loadEquipmentForLocation(location)
      : [...LOCATION_PRESETS[location].defaultEquipment];
    advanceWithSlash(`loc-${location}`, () => {
      setDraft((prev) => ({
        ...prev,
        location,
        equipment: nextEquipment,
      }));
      setStep(3);
    });
  };

  const handleToggleEquipment = (eq: Equipment) => {
    lightTap();
    const exists = draft.equipment.includes(eq);
    playEquipToggle(!exists);
    setDraft((prev) => {
      const has = prev.equipment.includes(eq);
      let nextEquipment: Equipment[];
      if (has) {
        nextEquipment = prev.equipment.filter((item) => item !== eq);
        if (nextEquipment.length === 0) {
          nextEquipment = ['bodyweight'];
        }
      } else {
        nextEquipment = [...prev.equipment, eq];
      }
      return { ...prev, equipment: nextEquipment };
    });
  };

  const handleFinish = () => {
    lightTap();
    playStepSelect(3);
    if (rememberGearByLocation) {
      saveEquipmentForLocation(draft.location, draft.equipment);
    }
    onComplete(draft);
  };

  const showBack = step > minStep || canCancel;
  const handleBack = () => {
    if (slashingKey !== null) return;
    playBack();
    if (step > minStep) {
      setStep((s) => s - 1);
    } else if (canCancel) {
      onCancel();
    }
  };

  const getSlashClass = (key: string) => {
    if (slashingKey === null) return '';
    return slashingKey === key ? 'is-slash-picked' : 'is-slash-dismissed';
  };

  return (
    <div className={`wizard-full ${isFailureMode ? 'is-failure-mode' : ''}`}>
      <BackgroundDoodles variant="wizard" />
      {showBack && (
        <button
          type="button"
          className="wizard-floating-back"
          onClick={handleBack}
          aria-label="Go back"
        >
          ←
        </button>
      )}

      {isFailureMode && (
        <div className="wizard-mode-badge" aria-label="Failure Mode">
          ☠ FAILURE MODE · 4 COMPOUNDS · 2 SETS
        </div>
      )}

      <div className="wizard-floating-mascot" aria-hidden="true">
        <MascotAvatar config={avatarConfig} mood="smug" idleSolemn={true} />
      </div>

      <button
        type="button"
        className={`wizard-floating-sound ${soundOn ? '' : 'is-muted'}`}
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

      {step === 0 && (
        <div key="step-0" className="fighter-banners">
          {DIFFICULTY_OPTIONS.map((opt, idx) => {
            const key = `diff-${opt.value}`;
            return (
              <button
                key={opt.value}
                type="button"
                style={{ '--tile-index': idx } as CSSProperties}
                className={`fighter-banner ${opt.tone} ${
                  draft.difficulty === opt.value ? 'is-selected' : ''
                } ${getSlashClass(key)}`}
                onClick={() => handleSelectDifficulty(opt.value)}
              >
                <span className="fighter-ghost-num" aria-hidden="true">
                  {opt.code}
                </span>

                <span className="fighter-top-tag">{opt.multiplier}</span>

                <span className="fighter-portrait-wrap">
                  <DifficultyFace level={opt.value} />
                </span>

                <span className="fighter-bottom">
                  <span className="fighter-label">{opt.label}</span>
                  <span className="fighter-meter" aria-hidden="true">
                    {[1, 2, 3].map((barIdx) => (
                      <span
                        key={barIdx}
                        className={`fighter-bar ${
                          barIdx <= opt.bars ? 'is-lit' : ''
                        }`}
                      />
                    ))}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      )}

      {step === 1 && (
        <div key="step-1" className="fighter-banners fighter-banners-4">
          {DURATION_OPTIONS.map((opt, idx) => {
            const key = `dur-${opt.value}`;
            return (
              <button
                key={opt.value}
                type="button"
                style={{ '--tile-index': idx } as CSSProperties}
                className={`fighter-banner ${opt.tone} ${
                  draft.duration === opt.value ? 'is-selected' : ''
                } ${getSlashClass(key)}`}
                onClick={() => handleSelectDuration(opt.value)}
              >
                <span className="fighter-ghost-num" aria-hidden="true">
                  {opt.code}
                </span>

                <span className="fighter-top-tag">{opt.movesLabel}</span>

                <span className="fighter-portrait-wrap">
                  <DurationDial minutes={opt.value} />
                </span>

                <span className="fighter-bottom">
                  <span className="fighter-label">{opt.label}</span>
                  <span className="fighter-meter" aria-hidden="true">
                    {[1, 2, 3, 4].map((barIdx) => (
                      <span
                        key={barIdx}
                        className={`fighter-bar ${
                          barIdx <= opt.bars ? 'is-lit' : ''
                        }`}
                      />
                    ))}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      )}

      {step === 2 && (
        <div key="step-2" className="fighter-banners fighter-banners-4">
          {LOCATION_OPTIONS.map((opt, idx) => {
            const key = `loc-${opt.value}`;
            return (
              <button
                key={opt.value}
                type="button"
                style={{ '--tile-index': idx } as CSSProperties}
                className={`fighter-banner ${opt.tone} ${
                  draft.location === opt.value ? 'is-selected' : ''
                } ${getSlashClass(key)}`}
                onClick={() => handleSelectLocation(opt.value)}
              >
                <span className="fighter-ghost-num" aria-hidden="true">
                  {opt.code}
                </span>

                <span className="fighter-top-tag">{opt.tag}</span>

                <span className="fighter-portrait-wrap">
                  <LocationIcon location={opt.value} />
                </span>

                <span className="fighter-bottom">
                  <span className="fighter-label">{opt.label}</span>
                  <span className="fighter-sub">{opt.sub}</span>
                </span>
              </button>
            );
          })}
        </div>
      )}

      {step === 3 && (
        <div key="step-3" className="wizard-equip-layout">
          <div className="armory-grid">
            {EQUIPMENT_OPTIONS.map((eq, idx) => {
              const active = draft.equipment.includes(eq.value);
              return (
                <button
                  key={eq.value}
                  type="button"
                  style={{ '--tile-index': idx } as CSSProperties}
                  className={`armory-card ${
                    active ? `${eq.tone} is-equip-selected` : 'is-equip-neutral'
                  }`}
                  aria-pressed={active}
                  onClick={() => handleToggleEquipment(eq.value)}
                >
                  <span className="fighter-ghost-num" aria-hidden="true">
                    {eq.code}
                  </span>

                  <span className="armory-icon-box">
                    <EquipmentIcon equipment={eq.value} />
                  </span>

                  <span className="armory-copy">
                    <span className="armory-label">{eq.label}</span>
                    <span className="armory-status">
                      {active ? 'ACTIVE ◆' : 'OFF'}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
          <button
            type="button"
            className={`wizard-go-bar ${isFailureMode ? 'is-failure-bar' : ''}`}
            onClick={handleFinish}
          >
            {isFailureMode ? 'LAUNCH FAILURE ▸▸' : 'GO ▸▸'}
          </button>
        </div>
      )}
    </div>
  );
}

import { type CSSProperties, useState } from 'react';
import {
  loadEquipmentForLocation,
  saveEquipmentForLocation,
} from '../lib/storage';
import type {
  Difficulty,
  DurationMinutes,
  Equipment,
  LocationPreset,
  WorkoutPreferences,
} from '../types';

interface SetupWizardProps {
  initialPreferences: WorkoutPreferences;
  canCancel: boolean;
  onCancel: () => void;
  onComplete: (prefs: WorkoutPreferences) => void;
}

const DIFFICULTY_OPTIONS: {
  value: Difficulty;
  label: string;
  tone: string;
}[] = [
  { value: 'easy', label: 'Easy', tone: 'tone-sage' },
  { value: 'medium', label: 'Medium', tone: 'tone-sand' },
  { value: 'hard', label: 'Hard', tone: 'tone-rose' },
];

const DURATION_OPTIONS: {
  value: DurationMinutes;
  label: string;
  tone: string;
}[] = [
  { value: 10, label: '10 min', tone: 'tone-sky' },
  { value: 20, label: '20 min', tone: 'tone-sage' },
  { value: 30, label: '30 min', tone: 'tone-lavender' },
  { value: 45, label: '45 min', tone: 'tone-peach' },
];

const LOCATION_OPTIONS: {
  value: LocationPreset;
  label: string;
  tone: string;
}[] = [
  { value: 'home', label: 'Home', tone: 'tone-sand' },
  { value: 'quiet', label: 'Quiet / Small Space', tone: 'tone-lavender' },
  { value: 'gym', label: 'Gym', tone: 'tone-sky' },
  { value: 'outdoors', label: 'Outdoors', tone: 'tone-sage' },
];

const EQUIPMENT_OPTIONS: {
  value: Equipment;
  label: string;
  tone: string;
}[] = [
  { value: 'bodyweight', label: 'Bodyweight', tone: 'tone-sage' },
  { value: 'dumbbells', label: 'Dumbbells', tone: 'tone-sky' },
  { value: 'bands', label: 'Bands', tone: 'tone-lavender' },
  { value: 'pullup-bar', label: 'Pull-up Bar', tone: 'tone-sand' },
  { value: 'kettlebell', label: 'Kettlebell', tone: 'tone-peach' },
  { value: 'full-gym', label: 'Full Gym', tone: 'tone-rose' },
];

function lightTap() {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    navigator.vibrate(10);
  }
}

export function SetupWizard({
  initialPreferences,
  canCancel,
  onCancel,
  onComplete,
}: SetupWizardProps) {
  const [step, setStep] = useState<number>(0);
  const [draft, setDraft] = useState<WorkoutPreferences>(initialPreferences);

  const handleSelectDifficulty = (difficulty: Difficulty) => {
    lightTap();
    setDraft((prev) => ({ ...prev, difficulty }));
    setStep(1);
  };

  const handleSelectDuration = (duration: DurationMinutes) => {
    lightTap();
    setDraft((prev) => ({ ...prev, duration }));
    setStep(2);
  };

  const handleSelectLocation = (location: LocationPreset) => {
    lightTap();
    const rememberedEquipment = loadEquipmentForLocation(location);
    setDraft((prev) => ({
      ...prev,
      location,
      equipment: rememberedEquipment,
    }));
    setStep(3);
  };

  const handleToggleEquipment = (eq: Equipment) => {
    lightTap();
    setDraft((prev) => {
      const exists = prev.equipment.includes(eq);
      let nextEquipment: Equipment[];
      if (exists) {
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
    saveEquipmentForLocation(draft.location, draft.equipment);
    onComplete(draft);
  };

  const showBack = step > 0 || canCancel;
  const handleBack = () => {
    if (step > 0) {
      setStep((s) => s - 1);
    } else if (canCancel) {
      onCancel();
    }
  };

  return (
    <div className="wizard-full">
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

      {step === 0 && (
        <div key="step-0" className="wizard-tiles wizard-stack-3">
          {DIFFICULTY_OPTIONS.map((opt, idx) => (
            <button
              key={opt.value}
              type="button"
              style={{ '--tile-index': idx } as CSSProperties}
              className={`wizard-tile tile-enter ${opt.tone} ${
                draft.difficulty === opt.value ? 'is-selected' : ''
              }`}
              onClick={() => handleSelectDifficulty(opt.value)}
            >
              <span className="wizard-tile-label">{opt.label}</span>
            </button>
          ))}
        </div>
      )}

      {step === 1 && (
        <div key="step-1" className="wizard-tiles wizard-stack-4">
          {DURATION_OPTIONS.map((opt, idx) => (
            <button
              key={opt.value}
              type="button"
              style={{ '--tile-index': idx } as CSSProperties}
              className={`wizard-tile tile-enter ${opt.tone} ${
                draft.duration === opt.value ? 'is-selected' : ''
              }`}
              onClick={() => handleSelectDuration(opt.value)}
            >
              <span className="wizard-tile-label">{opt.label}</span>
            </button>
          ))}
        </div>
      )}

      {step === 2 && (
        <div key="step-2" className="wizard-tiles wizard-stack-4">
          {LOCATION_OPTIONS.map((opt, idx) => (
            <button
              key={opt.value}
              type="button"
              style={{ '--tile-index': idx } as CSSProperties}
              className={`wizard-tile tile-enter ${opt.tone} ${
                draft.location === opt.value ? 'is-selected' : ''
              }`}
              onClick={() => handleSelectLocation(opt.value)}
            >
              <span className="wizard-tile-label">{opt.label}</span>
            </button>
          ))}
        </div>
      )}

      {step === 3 && (
        <div key="step-3" className="wizard-equip-layout">
          <div className="wizard-tiles wizard-stack-6">
            {EQUIPMENT_OPTIONS.map((eq, idx) => {
              const active = draft.equipment.includes(eq.value);
              return (
                <button
                  key={eq.value}
                  type="button"
                  style={{ '--tile-index': idx } as CSSProperties}
                  className={`wizard-tile tile-enter ${
                    active ? `${eq.tone} is-equip-selected` : 'is-equip-neutral'
                  }`}
                  aria-pressed={active}
                  onClick={() => handleToggleEquipment(eq.value)}
                >
                  <span className="wizard-tile-label">{eq.label}</span>
                  {active && (
                    <span className="wizard-tile-check" aria-hidden="true">
                      ◆
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            style={{ '--tile-index': EQUIPMENT_OPTIONS.length } as CSSProperties}
            className="wizard-go-bar tile-enter"
            onClick={handleFinish}
          >
            GO ▸▸
          </button>
        </div>
      )}
    </div>
  );
}

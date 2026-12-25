import { useState } from 'react';
import { getCliveDisplayTitle, hasEntitlement } from '../lib/entitlements';
import {
  playBack,
  playEquipToggle,
  playRemove,
  playStepSelect,
} from '../lib/sound';
import type { AppSettings, CliveInterruptMode, SupporterPerks } from '../types';

interface SettingsScreenProps {
  settings: AppSettings;
  soundOn: boolean;
  musicOn: boolean;
  supporterPerks?: SupporterPerks;
  onUpdateSettings: (next: AppSettings) => void;
  onToggleSound: () => void;
  onToggleMusic: () => void;
  onReplayCutscene: () => void;
  onReplayOnboarding?: () => void;
  onOpenSync: () => void;
  onOpenTipJar?: () => void;
  onResetAll: () => void;
  onBack: () => void;
}

const INTERRUPT_OPTIONS: {
  value: CliveInterruptMode;
  label: string;
  hint: string;
}[] = [
  { value: 'off', label: 'OFF', hint: 'Clive stays quiet when you clear moves.' },
  {
    value: 'occasional',
    label: 'OCCASIONAL',
    hint: 'Clive sometimes objects and adds +1 extra set (~28% chance, max 2 per run).',
  },
  {
    value: 'relentless',
    label: 'RELENTLESS',
    hint: 'Clive frequently rejects completions and tacks on +1 extra set (max 3 per run).',
  },
];

export function SettingsScreen({
  settings,
  soundOn,
  musicOn,
  supporterPerks,
  onUpdateSettings,
  onToggleSound,
  onToggleMusic,
  onReplayCutscene,
  onReplayOnboarding,
  onOpenSync,
  onOpenTipJar,
  onResetAll,
  onBack,
}: SettingsScreenProps) {
  const [confirmingReset, setConfirmingReset] = useState(false);

  const toggleBool = (
    key: Exclude<keyof AppSettings, 'cliveInterrupts'>
  ) => {
    const nextVal = !settings[key];
    playEquipToggle(nextVal);
    onUpdateSettings({ ...settings, [key]: nextVal });
  };

  const setInterruptMode = (mode: CliveInterruptMode) => {
    playStepSelect(mode === 'off' ? 0 : mode === 'occasional' ? 1 : 2);
    onUpdateSettings({ ...settings, cliveInterrupts: mode });
  };

  const activeInterruptHint =
    INTERRUPT_OPTIONS.find((o) => o.value === settings.cliveInterrupts)?.hint ??
    '';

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
          <span className="about-tag">// SETTINGS</span>
        </div>
      </header>

      <main className="settings-main">
        {/* Section 1: Clive & Interference */}
        <section className="settings-card" aria-label="Clive settings">
          <div className="settings-section-head">
            <span className="settings-kicker">// CLIVE &amp; INTERFERENCE</span>
          </div>

          <div className="settings-block">
            <div className="settings-row-copy">
              <h2 className="settings-label">CLIVE SET INTERRUPTS</h2>
              <p className="settings-desc">{activeInterruptHint}</p>
            </div>
            <div
              className="settings-segmented"
              role="radiogroup"
              aria-label="Clive interrupt frequency"
            >
              {INTERRUPT_OPTIONS.map((opt) => {
                const active = settings.cliveInterrupts === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    className={`settings-seg-btn ${active ? 'is-active' : ''} ${
                      opt.value === 'relentless' ? 'is-intense' : ''
                    }`}
                    onClick={() => setInterruptMode(opt.value)}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="settings-divider" />

          <div className="settings-row">
            <div className="settings-row-copy">
              <h2 className="settings-label">CLIVE COMMENTARY</h2>
              <p className="settings-desc">
                Allow Clive to chime in with remarks on the menu and during sets.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.cliveQuips}
              className={`settings-switch ${settings.cliveQuips ? 'is-on' : ''}`}
              onClick={() => toggleBool('cliveQuips')}
            >
              {settings.cliveQuips ? 'ON' : 'OFF'}
            </button>
          </div>

          <div className="settings-divider" />

          <div className="settings-row">
            <div className="settings-row-copy">
              <h2 className="settings-label">INTRO CHECK-IN CUTSCENE</h2>
              <p className="settings-desc">
                Play Clive’s tap-through inspection cutscene on your first new
                session each visit.
              </p>
            </div>
            <div className="settings-row-actions">
              <button
                type="button"
                className="settings-mini-action"
                onClick={() => {
                  playStepSelect(1);
                  onReplayCutscene();
                }}
              >
                REPLAY ▸
              </button>
              <button
                type="button"
                role="switch"
                aria-checked={settings.introCutscene}
                className={`settings-switch ${settings.introCutscene ? 'is-on' : ''}`}
                onClick={() => toggleBool('introCutscene')}
              >
                {settings.introCutscene ? 'ON' : 'OFF'}
              </button>
            </div>
          </div>

          {onReplayOnboarding && (
            <>
              <div className="settings-divider" />
              <div className="settings-row">
                <div className="settings-row-copy">
                  <h2 className="settings-label">FIRST-TIME VENDETTA INTRO</h2>
                  <p className="settings-desc">
                    Replay how you accidentally insulted Mr. Clive and started his
                    lifelong vendetta (runs once on first install).
                  </p>
                </div>
                <button
                  type="button"
                  className="settings-mini-action"
                  onClick={() => {
                    playStepSelect(2);
                    onReplayOnboarding();
                  }}
                >
                  REPLAY ▸
                </button>
              </div>
            </>
          )}
        </section>

        {/* Section 2: Audio, Haptics & Flow */}
        <section className="settings-card" aria-label="Audio and haptics">
          <div className="settings-section-head">
            <span className="settings-kicker">// AUDIO, HAPTICS &amp; FLOW</span>
          </div>

          <div className="settings-row">
            <div className="settings-row-copy">
              <h2 className="settings-label">SOUND EFFECTS</h2>
              <p className="settings-desc">
                Master audio switch for gym iron clicks, boxing bell countdown,
                and steel clear chimes.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={soundOn}
              className={`settings-switch ${soundOn ? 'is-on' : ''}`}
              onClick={onToggleSound}
            >
              {soundOn ? 'ON' : 'OFF'}
            </button>
          </div>

          <div className="settings-divider" />

          <div className="settings-row">
            <div className="settings-row-copy">
              <h2 className="settings-label">WORKOUT MUSIC</h2>
              <p className="settings-desc">
                Heavy industrial soundtrack in Failure Mode, and escalating
                momentum as you clear exercises in standard runs.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={musicOn && soundOn}
              className={`settings-switch ${musicOn && soundOn ? 'is-on' : ''}`}
              onClick={onToggleMusic}
            >
              {musicOn && soundOn ? 'ON' : 'OFF'}
            </button>
          </div>

          <div className="settings-divider" />

          <div className="settings-row">
            <div className="settings-row-copy">
              <h2 className="settings-label">HAPTIC VIBRATION</h2>
              <p className="settings-desc">
                Tactile phone buzz on taps, exercise clears, and interrupts.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.hapticsEnabled}
              className={`settings-switch ${settings.hapticsEnabled ? 'is-on' : ''}`}
              onClick={() => toggleBool('hapticsEnabled')}
            >
              {settings.hapticsEnabled ? 'ON' : 'OFF'}
            </button>
          </div>

          <div className="settings-divider" />

          <div className="settings-row">
            <div className="settings-row-copy">
              <h2 className="settings-label">LAUNCH COUNTDOWN</h2>
              <p className="settings-desc">
                Show the 3-2-1 crosshair launch screen before revealing today’s deck.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.launchCountdown}
              className={`settings-switch ${settings.launchCountdown ? 'is-on' : ''}`}
              onClick={() => toggleBool('launchCountdown')}
            >
              {settings.launchCountdown ? 'ON' : 'OFF'}
            </button>
          </div>
        </section>

        {/* Section 3: Workout Display & Memory */}
        <section className="settings-card" aria-label="Workout display settings">
          <div className="settings-section-head">
            <span className="settings-kicker">// WORKOUT DISPLAY &amp; MEMORY</span>
          </div>

          <div className="settings-row">
            <div className="settings-row-copy">
              <h2 className="settings-label">EXERCISE POSE ILLUSTRATIONS</h2>
              <p className="settings-desc">
                Display custom geometric form silhouettes on workout cards.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.showPoseIllustrations}
              className={`settings-switch ${
                settings.showPoseIllustrations ? 'is-on' : ''
              }`}
              onClick={() => toggleBool('showPoseIllustrations')}
            >
              {settings.showPoseIllustrations ? 'ON' : 'OFF'}
            </button>
          </div>

          <div className="settings-divider" />

          <div className="settings-row">
            <div className="settings-row-copy">
              <h2 className="settings-label">REMEMBER GEAR PER LOCATION</h2>
              <p className="settings-desc">
                Automatically recall your selected equipment for Home, Quiet, Gym,
                and Outdoors.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.rememberGearByLocation}
              className={`settings-switch ${
                settings.rememberGearByLocation ? 'is-on' : ''
              }`}
              onClick={() => toggleBool('rememberGearByLocation')}
            >
              {settings.rememberGearByLocation ? 'ON' : 'OFF'}
            </button>
          </div>
        </section>

        {/* Section 4: Data, Sync & Reset */}
        <section className="settings-card settings-card-danger" aria-label="Data and reset">
          <div className="settings-section-head">
            <span className="settings-kicker">// DATA &amp; RESET</span>
          </div>

          <div className="settings-row">
            <div className="settings-row-copy">
              <h2 className="settings-label">SUPPORTER PERKS &amp; CUSTOM TITLE</h2>
              <p className="settings-desc">
                {hasEntitlement(supporterPerks, 'pe-overlord')
                  ? `Active: ★ PE Overlord · Title: ${getCliveDisplayTitle(supporterPerks)} · ♥ Sharon`
                  : hasEntitlement(supporterPerks, 'custom-title') ||
                      hasEntitlement(supporterPerks, 'girlfriend-sharon')
                    ? `Active: ${
                        hasEntitlement(supporterPerks, 'custom-title')
                          ? `Title (${getCliveDisplayTitle(supporterPerks)})`
                          : ''
                      }${
                        hasEntitlement(supporterPerks, 'custom-title') &&
                        hasEntitlement(supporterPerks, 'girlfriend-sharon')
                          ? ' · '
                          : ''
                      }${
                        hasEntitlement(supporterPerks, 'girlfriend-sharon')
                          ? '♥ Sharon from Accounts'
                          : ''
                      }`
                    : 'Rename Clive, buy him a girlfriend (Sharon), unlock exclusive Gold gear, or claim a receipt code.'}
              </p>
            </div>
            {onOpenTipJar && (
              <button
                type="button"
                className="sync-btn sync-btn-secondary"
                onClick={() => {
                  playStepSelect(1);
                  onOpenTipJar();
                }}
              >
                MANAGE PERKS ▸
              </button>
            )}
          </div>

          <div className="settings-divider" />

          <div className="settings-row">
            <div className="settings-row-copy">
              <h2 className="settings-label">SIGN IN &amp; ACCOUNT PASS</h2>
              <p className="settings-desc">
                1-tap email sign-in to sync points, Clive’s wardrobe &amp; Stripe
                perks across devices, or use an offline backup code.
              </p>
            </div>
            <button
              type="button"
              className="sync-btn sync-btn-secondary"
              onClick={() => {
                playStepSelect(1);
                onOpenSync();
              }}
            >
              SIGN IN ▸
            </button>
          </div>

          <div className="settings-divider" />

          {!confirmingReset ? (
            <div className="settings-row">
              <div className="settings-row-copy">
                <h2 className="settings-label">RESET EVERYTHING (0 PTS)</h2>
                <p className="settings-desc">
                  Clear points, activity calendar, point-bought wardrobe items,
                  today’s plan, and restore default settings. Unlocked perks
                  (bought with money or points) are always kept.
                </p>
              </div>
              <button
                type="button"
                className="sync-btn sync-btn-danger"
                onClick={() => {
                  playStepSelect(0);
                  setConfirmingReset(true);
                }}
              >
                RESET ALL ▸
              </button>
            </div>
          ) : (
            <div className="settings-confirm-box">
              <p className="settings-desc">
                <strong>Confirm full reset?</strong> This wipes your points back
                to 0, clears your activity heat map, and resets workouts &amp;
                settings to defaults. Any unlocked perks (Custom Title, Sharon,
                Overlord — bought with money or points) stay unlocked forever.
              </p>
              <div className="sync-actions">
                <button
                  type="button"
                  className="sync-btn sync-btn-danger-solid"
                  onClick={() => {
                    playRemove();
                    onResetAll();
                  }}
                >
                  YES, WIPE EVERYTHING
                </button>
                <button
                  type="button"
                  className="sync-btn sync-btn-ghost"
                  onClick={() => {
                    playBack();
                    setConfirmingReset(false);
                  }}
                >
                  CANCEL
                </button>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

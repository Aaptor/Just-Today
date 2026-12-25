import { type FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  type CloudSessionInfo,
  decodeBackupCode,
  encodeBackupCode,
  getCloudSession,
  isCloudConfigured,
  mergeSnapshots,
  onCloudAuthChange,
  restoreVerifiedPurchases,
  sendMagicLink,
  signOutCloud,
  type SyncSnapshot,
  syncWithCloud,
} from '../lib/cloudSync';
import { EMPTY_SUPPORTER_PERKS } from '../lib/entitlements';
import {
  playBack,
  playExerciseClear,
  playRemove,
  playStageClear,
  playStepSelect,
} from '../lib/sound';
import type { AvatarConfig, OwnedAvatarItems, SupporterPerks } from '../types';
import { CliveLanyardCard } from './CliveLanyardCard';
import '../styles/signin-lanyard.css';

export interface SignInScreenProps {
  avatarConfig: AvatarConfig;
  supporterPerks?: SupporterPerks;
  snapshot: SyncSnapshot;
  onApplyMerged: (merged: SyncSnapshot) => void;
  onPerksRestored?: (nextPerks: SupporterPerks, bonusPoints: number) => void;
  onBack: () => void;
}

interface StatusMessage {
  tone: 'ok' | 'err';
  text: string;
}

function countUnlockedDrip(owned: OwnedAvatarItems): number {
  return (
    Math.max(0, owned.colors.length - 1) +
    Math.max(0, owned.headgear.length - 1) +
    Math.max(0, owned.eyewear.length - 1) +
    Math.max(0, owned.outfits.length - 1)
  );
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to legacy textarea copy
    }
  }

  if (typeof document === 'undefined') return false;
  try {
    const el = document.createElement('textarea');
    el.value = text;
    el.setAttribute('readonly', '');
    el.style.position = 'fixed';
    el.style.opacity = '0';
    document.body.appendChild(el);
    el.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(el);
    return ok;
  } catch {
    return false;
  }
}

export function SignInScreen({
  avatarConfig,
  supporterPerks,
  snapshot,
  onApplyMerged,
  onPerksRestored,
  onBack,
}: SignInScreenProps) {
  const configured = isCloudConfigured();

  const [session, setSession] = useState<CloudSessionInfo>({
    email: null,
    userId: null,
  });
  const [checkingSession, setCheckingSession] = useState<boolean>(configured);
  const [emailInput, setEmailInput] = useState<string>('');
  const [sendingLink, setSendingLink] = useState<boolean>(false);
  const [syncing, setSyncing] = useState<boolean>(false);
  const [status, setStatus] = useState<StatusMessage | null>(null);

  const [copied, setCopied] = useState<boolean>(false);
  const [pasteCode, setPasteCode] = useState<string>('');
  const [backupStatus, setBackupStatus] = useState<StatusMessage | null>(null);

  const copyTimerRef = useRef<number | null>(null);

  const backupCode = useMemo(() => encodeBackupCode(snapshot), [snapshot]);
  const unlockedCount = useMemo(
    () => countUnlockedDrip(snapshot.ownedItems),
    [snapshot.ownedItems]
  );

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!configured) {
      setCheckingSession(false);
      return;
    }

    let cancelled = false;
    setCheckingSession(true);

    getCloudSession()
      .then((info) => {
        if (!cancelled) {
          setSession(info);
          setCheckingSession(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setCheckingSession(false);
        }
      });

    const unsubscribe = onCloudAuthChange((next) => {
      if (!cancelled) {
        setSession(next);
        setCheckingSession(false);
      }
    });

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [configured]);

  const handleBack = () => {
    playBack();
    onBack();
  };

  const handleSendMagicLink = async (event: FormEvent) => {
    event.preventDefault();
    if (sendingLink || !emailInput.trim()) return;

    setSendingLink(true);
    setStatus(null);
    const result = await sendMagicLink(emailInput);
    setSendingLink(false);

    if (result.ok) {
      playStepSelect(2);
      setStatus({
        tone: 'ok',
        text: `1-TAP SIGN-IN LINK SENT TO ${emailInput.trim().toUpperCase()} — OPEN IT ON THIS DEVICE TO CONNECT.`,
      });
    } else {
      playRemove();
      setStatus({
        tone: 'err',
        text: (result.error ?? 'COULD NOT SEND SIGN-IN LINK.').toUpperCase(),
      });
    }
  };

  const handleSyncAndRestore = async () => {
    if (syncing) return;

    setSyncing(true);
    setStatus(null);

    const syncResult = await syncWithCloud(snapshot);
    const perksBase =
      syncResult.ok && syncResult.merged?.supporterPerks
        ? syncResult.merged.supporterPerks
        : (supporterPerks ?? snapshot.supporterPerks ?? EMPTY_SUPPORTER_PERKS);

    const perksResult = await restoreVerifiedPurchases(perksBase);
    setSyncing(false);

    if (syncResult.ok && syncResult.merged) {
      const finalMerged: SyncSnapshot = perksResult.ok
        ? { ...syncResult.merged, supporterPerks: perksResult.nextPerks }
        : syncResult.merged;

      onApplyMerged(finalMerged);

      if (
        perksResult.ok &&
        onPerksRestored &&
        (perksResult.restoredIds.length > 0 || perksResult.bonusPoints > 0)
      ) {
        onPerksRestored(perksResult.nextPerks, perksResult.bonusPoints);
      }

      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        navigator.vibrate(14);
      }

      if (perksResult.ok && perksResult.restoredIds.length > 0) {
        playStageClear();
      } else {
        playExerciseClear(1);
      }

      const mergedUnlocks = countUnlockedDrip(finalMerged.ownedItems);
      const perksSuffix =
        perksResult.ok && perksResult.restoredIds.length > 0
          ? ` · ${perksResult.restoredIds.length} PERK${
              perksResult.restoredIds.length === 1 ? '' : 'S'
            } VERIFIED`
          : '';

      setStatus({
        tone: 'ok',
        text: `SYNCED — ${finalMerged.history.totalPoints.toLocaleString()} PTS · ${mergedUnlocks} UNLOCKS${perksSuffix}`,
      });
      return;
    }

    if (perksResult.ok && perksResult.restoredIds.length > 0) {
      onPerksRestored?.(perksResult.nextPerks, perksResult.bonusPoints);
      playStageClear();
      setStatus({
        tone: 'ok',
        text: `RESTORED ${perksResult.restoredIds.length} STRIPE PERK${
          perksResult.restoredIds.length === 1 ? '' : 'S'
        } — CLOUD SYNC RETRY NEEDED.`,
      });
      return;
    }

    playRemove();
    setStatus({
      tone: 'err',
      text: (
        syncResult.error ??
        perksResult.error ??
        'SYNC FAILED — TRY AGAIN.'
      ).toUpperCase(),
    });
  };

  const handleSignOut = async () => {
    if (syncing) return;

    setSyncing(true);
    await signOutCloud();
    setSyncing(false);
    setSession({ email: null, userId: null });
    playBack();
    setStatus({
      tone: 'ok',
      text: 'SIGNED OUT — LOCAL PROGRESS KEPT SAFE ON THIS DEVICE.',
    });
  };

  const handleCopyCode = async () => {
    const ok = await copyTextToClipboard(backupCode);
    if (ok) {
      playStepSelect(1);
      setCopied(true);
      setBackupStatus(null);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopied(false);
      }, 2000);
    } else {
      setBackupStatus({
        tone: 'err',
        text: 'CLIPBOARD BLOCKED — SELECT AND COPY THE CODE MANUALLY.',
      });
    }
  };

  const handleRestoreBackupCode = () => {
    const decoded = decodeBackupCode(pasteCode);
    if (!decoded) {
      playRemove();
      setBackupStatus({
        tone: 'err',
        text: 'INVALID CODE — PASTE THE FULL JT1-... STRING.',
      });
      return;
    }

    const merged = mergeSnapshots(snapshot, decoded);
    onApplyMerged(merged);
    if (merged.supporterPerks && onPerksRestored) {
      onPerksRestored(merged.supporterPerks, 0);
    }
    setPasteCode('');
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate([12, 24, 16]);
    }
    playExerciseClear(2);

    const mergedUnlocks = countUnlockedDrip(merged.ownedItems);
    setBackupStatus({
      tone: 'ok',
      text: `MERGED & RESTORED — ${merged.history.totalPoints.toLocaleString()} PTS · ${mergedUnlocks} UNLOCKS`,
    });
  };

  const isSignedIn = Boolean(session.userId);

  return (
    <div className="about-screen signin-screen">
      <header className="about-topbar">
        <div className="about-topbar-inner">
          <button
            type="button"
            className="about-back-btn"
            onClick={handleBack}
            aria-label="Back"
          >
            ← BACK
          </button>
          <span className="about-tag">// ACCOUNT PASS</span>
        </div>
      </header>

      <main className="signin-main">
        {/* Compact hanging Mr. Clive Oakridge Staff Pass */}
        <section
          className="signin-lanyard-stage"
          aria-label="Mr. Clive staff pass"
        >
          <CliveLanyardCard
            avatarConfig={avatarConfig}
            supporterPerks={supporterPerks}
            variant="compact"
          />
        </section>

        {/* Main 1-Step Check-In Card */}
        <section
          className="signin-card"
          aria-labelledby="signin-pass-heading"
        >
          <div className="signin-card-head">
            <span className="signin-kicker">// PE DEPT PASS CHECK-IN</span>
            {!configured ? (
              <span className="signin-pill is-muted">LOCAL MODE</span>
            ) : isSignedIn ? (
              <span className="signin-pill is-verified">VERIFIED</span>
            ) : (
              <span className="signin-pill">1-TAP EMAIL</span>
            )}
          </div>

          <h1 id="signin-pass-heading" className="signin-title">
            {isSignedIn ? 'PASS CHECKED IN' : 'SAVE YOUR KIT TO CLOUD'}
          </h1>

          <p className="signin-copy">
            Sign in with email to keep your points, Clive&apos;s wardrobe, and
            Stripe perks safe across reinstalls or new devices. No password
            needed.
          </p>

          {!configured ? (
            <div className="signin-local-box">
              <p className="signin-hint">
                Cloud email sign-in isn&apos;t connected on this build yet. Your
                progress is saved on this device, and you can copy an offline{' '}
                <code className="signin-inline-code">JT1-...</code> backup code
                below anytime.
              </p>
              <button
                type="button"
                className="signin-btn signin-btn-ghost"
                onClick={handleBack}
              >
                CONTINUE WITHOUT ACCOUNT
              </button>
            </div>
          ) : checkingSession ? (
            <p className="signin-hint">CHECKING PE DEPARTMENT REGISTER...</p>
          ) : isSignedIn ? (
            <div className="signin-signed-in">
              <div className="signin-verified-badge" role="status">
                <span className="signin-verified-dot" aria-hidden="true" />
                <div className="signin-verified-copy">
                  <span className="signin-verified-label">SIGNED IN AS</span>
                  <span className="signin-verified-email">
                    {session.email ?? 'VERIFIED ACCOUNT'}
                  </span>
                </div>
              </div>

              <div className="signin-action-stack">
                <button
                  type="button"
                  className="signin-btn signin-btn-primary"
                  onClick={handleSyncAndRestore}
                  disabled={syncing}
                >
                  {syncing ? 'SYNCING...' : '↻ SYNC & RESTORE PERKS'}
                </button>
                <button
                  type="button"
                  className="signin-btn signin-btn-ghost"
                  onClick={handleSignOut}
                  disabled={syncing}
                >
                  SIGN OUT
                </button>
              </div>
            </div>
          ) : (
            <form className="signin-form" onSubmit={handleSendMagicLink}>
              <label htmlFor="signin-email-input" className="signin-field-label">
                EMAIL ADDRESS
              </label>
              <input
                id="signin-email-input"
                type="email"
                className="signin-input"
                value={emailInput}
                onChange={(event) => {
                  setEmailInput(event.target.value);
                  if (status) setStatus(null);
                }}
                placeholder="you@domain.com"
                autoComplete="email"
                inputMode="email"
                required
              />

              <div className="signin-action-stack">
                <button
                  type="submit"
                  className="signin-btn signin-btn-primary"
                  disabled={sendingLink || !emailInput.trim()}
                >
                  {sendingLink
                    ? 'SENDING LINK...'
                    : 'SEND 1-TAP SIGN-IN LINK ▸▸'}
                </button>
                <button
                  type="button"
                  className="signin-btn signin-btn-ghost"
                  onClick={handleBack}
                >
                  CONTINUE WITHOUT ACCOUNT
                </button>
              </div>
            </form>
          )}

          {status && (
            <p
              className={`signin-status ${
                status.tone === 'ok' ? 'is-ok' : 'is-err'
              }`}
              role="status"
            >
              {status.text}
            </p>
          )}
        </section>

        {/* Collapsible Offline Backup Code Drawer */}
        <details className="signin-offline-details">
          <summary className="signin-offline-summary">
            <span className="signin-offline-summary-left">
              <span className="signin-offline-kicker">// MANUAL TRANSFER</span>
              <span className="signin-offline-title">
                Offline Backup Code (
                <code className="signin-inline-code">JT1-...</code>)
              </span>
            </span>
            <span className="signin-offline-caret" aria-hidden="true">
              ▼
            </span>
          </summary>

          <div className="signin-offline-body">
            <p className="signin-hint">
              Move points, Clive&apos;s unlocked drip, and perks between any
              phone or browser with zero account required.
            </p>

            <div className="signin-code-box">
              <div className="signin-code-meta">
                <span>
                  {snapshot.history.totalPoints.toLocaleString()} PTS ·{' '}
                  {unlockedCount} UNLOCKS
                </span>
                <button
                  type="button"
                  className="signin-btn-mini"
                  onClick={handleCopyCode}
                >
                  {copied ? 'COPIED ✓' : 'COPY CODE'}
                </button>
              </div>
              <textarea
                className="signin-code-preview"
                value={backupCode}
                readOnly
                rows={3}
                aria-label="Your Kit On offline backup code"
                onFocus={(event) => event.currentTarget.select()}
              />
            </div>

            <div className="signin-offline-divider" aria-hidden="true" />

            <div className="signin-restore-box">
              <label
                htmlFor="signin-backup-paste"
                className="signin-field-label"
              >
                PASTE CODE TO RESTORE
              </label>
              <textarea
                id="signin-backup-paste"
                className="signin-textarea"
                value={pasteCode}
                onChange={(event) => {
                  setPasteCode(event.target.value);
                  if (backupStatus) setBackupStatus(null);
                }}
                placeholder="JT1-..."
                rows={2}
                spellCheck={false}
              />
              <button
                type="button"
                className="signin-btn signin-btn-secondary"
                onClick={handleRestoreBackupCode}
                disabled={!pasteCode.trim()}
              >
                MERGE &amp; RESTORE CODE ▸
              </button>
            </div>

            {backupStatus && (
              <p
                className={`signin-status ${
                  backupStatus.tone === 'ok' ? 'is-ok' : 'is-err'
                }`}
                role="status"
              >
                {backupStatus.text}
              </p>
            )}
          </div>
        </details>
      </main>
    </div>
  );
}

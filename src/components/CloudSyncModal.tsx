import { type FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  type CloudSessionInfo,
  decodeBackupCode,
  encodeBackupCode,
  getCloudSession,
  isCloudConfigured,
  mergeSnapshots,
  onCloudAuthChange,
  sendMagicLink,
  signOutCloud,
  type SyncSnapshot,
  syncWithCloud,
} from '../lib/cloudSync';
import {
  playBack,
  playExerciseClear,
  playRemove,
  playStepSelect,
} from '../lib/sound';
import type { OwnedAvatarItems } from '../types';

export interface CloudSyncModalProps {
  snapshot: SyncSnapshot;
  onApplyMerged: (merged: SyncSnapshot) => void;
  onResetAll: () => void;
  onClose: () => void;
}

interface StatusBanner {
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

export function CloudSyncModal({
  snapshot,
  onApplyMerged,
  onResetAll,
  onClose,
}: CloudSyncModalProps) {
  const configured = isCloudConfigured();

  const [session, setSession] = useState<CloudSessionInfo>({
    email: null,
    userId: null,
  });
  const [checkingSession, setCheckingSession] = useState<boolean>(configured);
  const [emailInput, setEmailInput] = useState<string>('');
  const [sendingLink, setSendingLink] = useState<boolean>(false);
  const [syncing, setSyncing] = useState<boolean>(false);
  const [cloudStatus, setCloudStatus] = useState<StatusBanner | null>(null);

  const [copied, setCopied] = useState<boolean>(false);
  const [pasteCode, setPasteCode] = useState<string>('');
  const [transferStatus, setTransferStatus] = useState<StatusBanner | null>(
    null
  );
  const [confirmingReset, setConfirmingReset] = useState<boolean>(false);

  const copyTimerRef = useRef<number | null>(null);

  const backupCode = useMemo(() => encodeBackupCode(snapshot), [snapshot]);
  const unlockedCount = useMemo(
    () => countUnlockedDrip(snapshot.ownedItems),
    [snapshot.ownedItems]
  );

  const handleClose = () => {
    playBack();
    onClose();
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        playBack();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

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

  const handleSendMagicLink = async (event: FormEvent) => {
    event.preventDefault();
    if (sendingLink) return;

    setSendingLink(true);
    setCloudStatus(null);
    const result = await sendMagicLink(emailInput);
    setSendingLink(false);

    if (result.ok) {
      playStepSelect(2);
      setCloudStatus({
        tone: 'ok',
        text: 'MAGIC LINK SENT — OPEN IT ON THIS DEVICE TO CONNECT.',
      });
    } else {
      setCloudStatus({
        tone: 'err',
        text: (result.error ?? 'COULD NOT SEND MAGIC LINK.').toUpperCase(),
      });
    }
  };

  const handleSyncNow = async () => {
    if (syncing) return;

    setSyncing(true);
    setCloudStatus(null);
    const result = await syncWithCloud(snapshot);
    setSyncing(false);

    if (result.ok && result.merged) {
      onApplyMerged(result.merged);
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        navigator.vibrate(14);
      }
      playExerciseClear(1);
      const mergedUnlocks = countUnlockedDrip(result.merged.ownedItems);
      setCloudStatus({
        tone: 'ok',
        text: `SYNCED — ${result.merged.history.totalPoints.toLocaleString()} PTS · ${mergedUnlocks} UNLOCKS`,
      });
    } else {
      setCloudStatus({
        tone: 'err',
        text: (result.error ?? 'SYNC FAILED — TRY AGAIN.').toUpperCase(),
      });
    }
  };

  const handleSignOut = async () => {
    if (syncing) return;

    setSyncing(true);
    await signOutCloud();
    setSyncing(false);
    setSession({ email: null, userId: null });
    playBack();
    setCloudStatus({
      tone: 'ok',
      text: 'SIGNED OUT — LOCAL DATA KEPT SAFE ON THIS DEVICE.',
    });
  };

  const handleCopyCode = async () => {
    const ok = await copyTextToClipboard(backupCode);
    if (ok) {
      playStepSelect(1);
      setCopied(true);
      setTransferStatus(null);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopied(false);
      }, 2000);
    } else {
      setTransferStatus({
        tone: 'err',
        text: 'CLIPBOARD BLOCKED — SELECT AND COPY THE CODE MANUALLY.',
      });
    }
  };

  const handleMergeRestore = () => {
    const decoded = decodeBackupCode(pasteCode);
    if (!decoded) {
      setTransferStatus({
        tone: 'err',
        text: 'INVALID CODE — MAKE SURE THE FULL JT1-... STRING WAS PASTED.',
      });
      return;
    }

    const merged = mergeSnapshots(snapshot, decoded);
    onApplyMerged(merged);
    setPasteCode('');
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate([12, 24, 16]);
    }
    playExerciseClear(2);

    const mergedUnlocks = countUnlockedDrip(merged.ownedItems);
    setTransferStatus({
      tone: 'ok',
      text: `MERGED & RESTORED — ${merged.history.totalPoints.toLocaleString()} PTS · ${mergedUnlocks} UNLOCKS`,
    });
  };

  return (
    <div
      className="sync-backdrop"
      role="presentation"
      onClick={handleClose}
    >
      <div
        className="sync-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="sync-modal-title"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="sync-header">
          <div className="sync-header-copy">
            <span className="sync-kicker">// CROSS-DEVICE DATA</span>
            <h2 id="sync-modal-title" className="sync-title">
              DATA, SYNC &amp; RESET
            </h2>
          </div>
          <button
            type="button"
            className="sync-close-btn"
            onClick={handleClose}
            aria-label="Close sync modal"
          >
            ✕
          </button>
        </header>

        <div className="sync-body">
          {/* Section 1: Live Cloud Sync (Supabase) */}
          <section className="sync-section" aria-label="Live Cloud Sync">
            <div className="sync-section-head">
              <h3 className="sync-section-title">LIVE CLOUD SYNC (SUPABASE)</h3>
              {!configured ? (
                <span className="sync-badge sync-badge-local">
                  LOCAL-ONLY MODE
                </span>
              ) : session.userId ? (
                <span className="sync-badge sync-badge-live">CONNECTED</span>
              ) : (
                <span className="sync-badge sync-badge-ready">READY</span>
              )}
            </div>

            {!configured ? (
              <div className="sync-local-note">
                <p className="sync-copy">
                  Your points, unlocked mascot drip, and preferences are saved
                  locally on this device. Add{' '}
                  <code className="sync-inline-code">VITE_SUPABASE_URL</code>{' '}
                  and{' '}
                  <code className="sync-inline-code">
                    VITE_SUPABASE_ANON_KEY
                  </code>{' '}
                  to <code className="sync-inline-code">.env.local</code> (or
                  GitHub Pages Secrets) using{' '}
                  <code className="sync-inline-code">CLOUD_SYNC_SETUP.md</code>{' '}
                  to turn on automatic cloud sync.
                </p>
              </div>
            ) : checkingSession ? (
              <p className="sync-hint">CHECKING CLOUD SESSION...</p>
            ) : session.userId ? (
              <div className="sync-connected">
                <div className="sync-account-row">
                  <span className="sync-account-label">SIGNED IN AS</span>
                  <span className="sync-account-email">
                    {session.email ?? 'CONNECTED ACCOUNT'}
                  </span>
                </div>
                <p className="sync-hint">
                  Smart-merge keeps your highest points, unions all unlocked
                  drip, and adopts your newest settings.
                </p>
                <div className="sync-actions">
                  <button
                    type="button"
                    className="sync-btn sync-btn-primary"
                    onClick={handleSyncNow}
                    disabled={syncing}
                  >
                    {syncing ? 'SYNCING...' : 'SYNC NOW ▸'}
                  </button>
                  <button
                    type="button"
                    className="sync-btn sync-btn-ghost"
                    onClick={handleSignOut}
                    disabled={syncing}
                  >
                    SIGN OUT
                  </button>
                </div>
              </div>
            ) : (
              <form className="sync-form" onSubmit={handleSendMagicLink}>
                <p className="sync-copy">
                  Sign in password-free with an email magic link to merge your
                  progress across devices.
                </p>
                <div className="sync-input-row">
                  <input
                    type="email"
                    className="sync-input"
                    value={emailInput}
                    onChange={(event) => setEmailInput(event.target.value)}
                    placeholder="you@domain.com"
                    autoComplete="email"
                    aria-label="Email address for magic link"
                    required
                  />
                  <button
                    type="submit"
                    className="sync-btn sync-btn-primary"
                    disabled={sendingLink || !emailInput.trim()}
                  >
                    {sendingLink ? 'SENDING...' : 'SEND MAGIC LINK ▸'}
                  </button>
                </div>
              </form>
            )}

            {cloudStatus && (
              <p
                className={`sync-status ${
                  cloudStatus.tone === 'ok'
                    ? 'sync-status-ok'
                    : 'sync-status-err'
                }`}
                role="status"
              >
                {cloudStatus.text}
              </p>
            )}
          </section>

          {/* Section 2: Instant Transfer Code (Works Offline / Now) */}
          <section className="sync-section" aria-label="Instant Transfer Code">
            <div className="sync-section-head">
              <h3 className="sync-section-title">
                INSTANT TRANSFER CODE (WORKS NOW)
              </h3>
              <span className="sync-badge sync-badge-ready">OFFLINE READY</span>
            </div>

            <p className="sync-copy">
              Move your points, unlocked mascot drip, and workout preferences
              between any phone or browser — no account required.
            </p>

            <div className="sync-code-box">
              <div className="sync-code-meta">
                <span>
                  {snapshot.history.totalPoints.toLocaleString()} PTS ·{' '}
                  {unlockedCount} UNLOCKS
                </span>
                <button
                  type="button"
                  className="sync-btn sync-btn-secondary"
                  onClick={handleCopyCode}
                >
                  {copied ? 'COPIED ✓' : 'COPY CODE'}
                </button>
              </div>
              <textarea
                className="sync-code-preview"
                value={backupCode}
                readOnly
                rows={3}
                aria-label="Your Just Today transfer code"
                onFocus={(event) => event.currentTarget.select()}
              />
            </div>

            <div className="sync-divider" aria-hidden="true" />

            <div className="sync-import">
              <label htmlFor="sync-import-input" className="sync-field-label">
                PASTE CODE FROM ANOTHER DEVICE
              </label>
              <textarea
                id="sync-import-input"
                className="sync-textarea"
                value={pasteCode}
                onChange={(event) => {
                  setPasteCode(event.target.value);
                  if (transferStatus) setTransferStatus(null);
                }}
                placeholder="JT1-..."
                rows={2}
                spellCheck={false}
              />
              <div className="sync-actions">
                <button
                  type="button"
                  className="sync-btn sync-btn-primary"
                  onClick={handleMergeRestore}
                  disabled={!pasteCode.trim()}
                >
                  MERGE &amp; RESTORE ▸
                </button>
              </div>
            </div>

            {transferStatus && (
              <p
                className={`sync-status ${
                  transferStatus.tone === 'ok'
                    ? 'sync-status-ok'
                    : 'sync-status-err'
                }`}
                role="status"
              >
                {transferStatus.text}
              </p>
            )}
          </section>

          {/* Section 3: Full Factory Reset */}
          <section
            className="sync-section sync-section-danger"
            aria-label="Reset app data"
          >
            <div className="sync-section-head">
              <h3 className="sync-section-title">RESET EVERYTHING</h3>
              <span className="sync-badge sync-badge-danger">0 PTS</span>
            </div>

            {!confirmingReset ? (
              <>
                <p className="sync-copy">
                  Wipe points back to <strong>0</strong>, strip all unlocked
                  hindrances off Clive, clear today’s plan, and restore default
                  settings.
                </p>
                <div className="sync-actions">
                  <button
                    type="button"
                    className="sync-btn sync-btn-danger"
                    onClick={() => {
                      playStepSelect(0);
                      setConfirmingReset(true);
                    }}
                  >
                    RESET ALL DATA ▸
                  </button>
                </div>
              </>
            ) : (
              <>
                <p className="sync-copy">
                  <strong>Are you sure?</strong> This resets your points to 0,
                  removes Clive’s unlocked gear, and clears today’s progress on
                  this device.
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
              </>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

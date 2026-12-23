import {
  type CSSProperties,
  type MouseEvent,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  getCliveDisplayTitle,
  getEffectiveOwnedItems,
  hasEntitlement,
} from '../lib/entitlements';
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
import { pickWardrobeBackhandedLine } from '../lib/quips';
import {
  playBack,
  playClivePoke,
  playEquipToggle,
  playStageClear,
  playStepSelect,
  playSwap,
} from '../lib/sound';
import { shareOrDownloadCard } from '../lib/shareCard';
import {
  pickCustomTitleQuip,
  SHARON_POKE_INTERVENTIONS,
  SHARON_WARDROBE_REACTIONS,
} from '../lib/tipJar';
import type { AvatarConfig, OwnedAvatarItems, SupporterPerks } from '../types';
import { BackgroundDoodles } from './BackgroundDoodles';
import { AVATAR_COLOR_HEX, MascotAvatar } from './MascotAvatar';

interface AvatarScreenProps {
  currentConfig: AvatarConfig;
  ownedItems: OwnedAvatarItems;
  totalPoints: number;
  supporterPerks?: SupporterPerks;
  onOpenTipJar?: () => void;
  onBack: () => void;
  onPurchaseAndSave: (nextConfig: AvatarConfig, cost: number) => void;
}

type CliveShopMood = 'smug' | 'disappointed' | 'furious';
type WardrobeTab = 'head' | 'face' | 'body' | 'coat' | 'all';

interface PokeBurst {
  id: number;
  x: number;
  y: number;
  text: string;
  angry: boolean;
}

const MOOD_LABELS: Record<CliveShopMood, string> = {
  smug: 'SMUG',
  disappointed: 'OFFENDED',
  furious: 'UNRAVELLED',
};

const INITIAL_REACTION =
  'Oi! Get your grubby mitts off the Acting Head of PE before I make you run laps till you spew.';

const POKE_LINES_UNFAZED = [
  'Is that supposed to bother me? I survived ’98 county rugby trials, mate.',
  'Tickles, sunshine. Soft liberal wrists as usual.',
  'Go on then, wear your finger out. Doesn’t faze a seasoned professional.',
  'Pathetic little prod, that. Put half that energy into your press-ups.',
];

const POKE_LINES_MILD = [
  'Oi! Watch the face, sunshine — do I look like a bloody iPad?',
  'Keep your greasy sausage fingers off the merchandise, lad.',
  'Bloody leftists think they can just touch anything they like with zero consequences. Hands off!',
  'Touch my comb-over again and you’re doing bleep tests in the rain.',
  'Stop prodding me like a supermarket avocado, you absolute melt.',
];

const POKE_LINES_HEATED = [
  'Keep jabbing my forehead and I’ll have you doing bear crawls through dog shit on the rugby pitch.',
  'Oi, dickhead — is this some woke liberal protest? One more poke and you’re doing burpees till your eyeballs pop.',
  'Pack it in! I’m a ’98 county-trial athlete, not an HR stress ball for snowflakes.',
  'You’ve got a lot of nerve poking a man who got put on a warning by HR for telling Year 10 to grow a pair.',
  'Bloody soft leftists ruined respect for authority! Finger off my noggin right now!',
];

const POKE_LINES_MELTDOWN = [
  'STOP FINGER-BLASTING MY FACE! I AM THE ACTING HEAD OF PE, NOT A BLOODY TAMAGOTCHI!',
  'RIGHT, THAT’S IT — TEN LAPS OF THE ASTRO IN YOUR PANTS! NO LIBERAL SAFE SPACES, NO NOTES FROM MUM!',
  'KEEP POKING ME AND I’LL SHOVE THIS WHISTLE SO FAR UP YOUR ARSE YOU’LL PLAY THE NATIONAL ANTHEM WHEN YOU FART!',
  'BLOODY LEFTISTS AND HR SNOWFLAKES HAVE DESTROYED THIS COUNTRY — CAN’T EVEN STAND IN MY OWN WARDROBE WITHOUT GETTING PRODDED!',
  'MY BLOOD PRESSURE IS THROUGH THE CEILING, YOU LITTLE WEAPON — I DON’T CARE WHAT THE SENSITIVITY SEMINAR SAID, TOUCH ME AGAIN!',
];

const POKE_BURST_UNFAZED = ['MEH', 'WEAK!', 'TICKLES', 'NICE TRY'];
const POKE_BURST_MILD = ['OI!', 'HEY!', 'OY!', 'WATCH IT!'];
const POKE_BURST_HEATED = ['OI!!', 'PACK IT IN!', 'DON’T!', '💢'];
const POKE_BURST_MELTDOWN = ['F*** OFF!', 'DETENTION!', 'LAPS!!', '💢💢'];

export function AvatarScreen({
  currentConfig,
  ownedItems,
  totalPoints,
  supporterPerks,
  onOpenTipJar,
  onBack,
  onPurchaseAndSave,
}: AvatarScreenProps) {
  const [draft, setDraft] = useState<AvatarConfig>(currentConfig);
  const [moodOverride, setMoodOverride] = useState<CliveShopMood | null>(null);
  const [reaction, setReaction] = useState<string>(() => {
    if (
      hasEntitlement(supporterPerks, 'custom-title') &&
      supporterPerks?.customTitle?.trim()
    ) {
      return pickCustomTitleQuip(supporterPerks.customTitle, 'wardrobe');
    }
    return INITIAL_REACTION;
  });
  const [sharonComment, setSharonComment] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<WardrobeTab>('head');

  // Escalating poke state
  const [pokeCount, setPokeCount] = useState<number>(0);
  const [pokeHeat, setPokeHeat] = useState<number>(0);
  const [pokeJoltKey, setPokeJoltKey] = useState<number>(0);
  const [pokeDir, setPokeDir] = useState<'left' | 'right' | 'center'>('center');
  const [bursts, setBursts] = useState<PokeBurst[]>([]);
  const [handSwatKey, setHandSwatKey] = useState<number>(0);
  const [showHandSwat, setShowHandSwat] = useState<boolean>(false);
  const [shareState, setShareState] = useState<
    'idle' | 'busy' | 'shared' | 'downloaded'
  >('idle');

  const coolTimerRef = useRef<number | null>(null);
  const swatTimerRef = useRef<number | null>(null);
  const cliveStageRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    return () => {
      if (coolTimerRef.current !== null) {
        window.clearTimeout(coolTimerRef.current);
      }
      if (swatTimerRef.current !== null) {
        window.clearTimeout(swatTimerRef.current);
      }
    };
  }, []);

  const hasSharon = hasEntitlement(supporterPerks, 'girlfriend-sharon');
  const isOverlord = hasEntitlement(supporterPerks, 'pe-overlord');
  const effectiveOwned = getEffectiveOwnedItems(ownedItems, supporterPerks);

  const unownedCost = getDraftUnownedCost(draft, effectiveOwned);
  const canAfford = totalPoints >= unownedCost;
  const deficit = Math.max(0, unownedCost - totalPoints);

  const gearAnnoyance = getCliveAnnoyanceScore(draft);
  const totalAnnoyance = Math.min(100, gearAnnoyance + pokeHeat);
  const annoyanceLabel =
    pokeHeat >= 68
      ? 'SWATTING YOUR HAND'
      : pokeHeat >= 44
        ? 'BOILING OVER'
        : getCliveAnnoyanceLabel(totalAnnoyance);
  const clampedScore = Math.max(0, Math.min(100, totalAnnoyance));
  const composureScore = 100 - clampedScore;

  const autoMood: CliveShopMood =
    totalAnnoyance >= 78
      ? 'furious'
      : totalAnnoyance >= 38
        ? 'disappointed'
        : 'smug';
  const mood: CliveShopMood = moodOverride ?? autoMood;

  const stageHeatClass =
    mood === 'furious' || composureScore <= 22
      ? 'is-meltdown'
      : mood === 'disappointed' || composureScore <= 60
        ? 'is-rattled'
        : 'is-calm';

  const handlePokeClive = (e: MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const relX =
      e.clientX > 0 ? ((e.clientX - rect.left) / rect.width) * 100 : 50;
    const relY =
      e.clientY > 0 ? ((e.clientY - rect.top) / rect.height) * 100 : 42;

    const nextCount = pokeCount + 1;
    // Stubborn PE-teacher composure: each poke chips just +4 heat,
    // so you have to keep prodding relentlessly to break him.
    const nextHeat = Math.min(100, pokeHeat + 4);
    const nextTotal = Math.min(100, gearAnnoyance + nextHeat);
    const tier: 0 | 1 | 2 | 3 =
      nextCount >= 16 || nextTotal >= 78
        ? 3
        : nextCount >= 10 || nextTotal >= 56
          ? 2
          : nextCount >= 5 || nextTotal >= 34
            ? 1
            : 0;
    const soundTier: 1 | 2 | 3 = tier === 0 ? 1 : tier;

    setPokeCount(nextCount);
    setPokeHeat(nextHeat);
    setMoodOverride(null);
    setPokeDir(relX < 42 ? 'right' : relX > 58 ? 'left' : 'center');
    setPokeJoltKey((k) => k + 1);

    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(tier === 3 ? [22, 18, 28] : tier === 2 ? 16 : 8);
    }
    playClivePoke(soundTier);

    const pool =
      tier === 3
        ? POKE_LINES_MELTDOWN
        : tier === 2
          ? POKE_LINES_HEATED
          : tier === 1
            ? POKE_LINES_MILD
            : POKE_LINES_UNFAZED;
    const hasCustomName =
      hasEntitlement(supporterPerks, 'custom-title') &&
      Boolean(supporterPerks?.customTitle?.trim());
    if (hasCustomName && nextCount % 5 === 0) {
      setReaction(
        pickCustomTitleQuip(supporterPerks!.customTitle, 'wardrobe')
      );
    } else {
      setReaction(pool[(nextCount - 1) % pool.length]);
    }

    if (hasSharon && (nextCount >= 10 || (nextCount >= 3 && nextCount % 2 === 1))) {
      setSharonComment(
        SHARON_POKE_INTERVENTIONS[
          (nextCount - 1) % SHARON_POKE_INTERVENTIONS.length
        ]
      );
    }

    const burstPool =
      tier === 3
        ? POKE_BURST_MELTDOWN
        : tier === 2
          ? POKE_BURST_HEATED
          : tier === 1
            ? POKE_BURST_MILD
            : POKE_BURST_UNFAZED;
    const burstId = Date.now() + nextCount;
    const nextBurst: PokeBurst = {
      id: burstId,
      x: Math.max(14, Math.min(86, relX)),
      y: Math.max(14, Math.min(80, relY)),
      text: burstPool[nextCount % burstPool.length],
      angry: tier >= 2,
    };
    setBursts((prev) => [...prev.slice(-4), nextBurst]);
    window.setTimeout(() => {
      setBursts((prev) => prev.filter((b) => b.id !== burstId));
    }, 680);

    // Earned meltdown reward: realistic hand swats back once you push him to poke 18 (and every 6th poke after)
    if (nextCount === 18 || (nextCount > 18 && (nextCount - 18) % 6 === 0)) {
      setShowHandSwat(true);
      setHandSwatKey((k) => k + 1);
      if (swatTimerRef.current !== null) {
        window.clearTimeout(swatTimerRef.current);
      }
      swatTimerRef.current = window.setTimeout(() => {
        setShowHandSwat(false);
      }, 950);
    }

    // Regains composure steadily once you stop prodding him for 5.5s
    if (coolTimerRef.current !== null) {
      window.clearTimeout(coolTimerRef.current);
    }
    coolTimerRef.current = window.setTimeout(() => {
      setPokeHeat(0);
    }, 5500);
  };

  const handleCycleMood = () => {
    const nextMood: CliveShopMood =
      mood === 'smug'
        ? 'disappointed'
        : mood === 'disappointed'
          ? 'furious'
          : 'smug';
    playEquipToggle(nextMood === 'furious');
    setMoodOverride(nextMood);
  };

  const handleRandomize = () => {
    playSwap();
    const pick = <T,>(arr: T[]): T =>
      arr[Math.floor(Math.random() * arr.length)];
    const allowedColors = COLOR_SHOP.filter(
      (i) => !i.requiredEntitlement || hasEntitlement(supporterPerks, i.requiredEntitlement)
    );
    const allowedHeadgear = HEADGEAR_SHOP.filter(
      (i) => !i.requiredEntitlement || hasEntitlement(supporterPerks, i.requiredEntitlement)
    );
    const allowedOutfits = OUTFIT_SHOP.filter(
      (i) => !i.requiredEntitlement || hasEntitlement(supporterPerks, i.requiredEntitlement)
    );
    const nextDraft: AvatarConfig = {
      color: pick(allowedColors).value,
      headgear: pick(allowedHeadgear).value,
      eyewear: pick(EYEWEAR_SHOP).value,
      outfit: pick(allowedOutfits).value,
    };
    setDraft(nextDraft);
    setMoodOverride(null);
    setPokeJoltKey((k) => k + 1);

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

  const equippedLabels = [
    HEADGEAR_SHOP.find((i) => i.value === draft.headgear && i.value !== 'none')
      ?.label,
    EYEWEAR_SHOP.find((i) => i.value === draft.eyewear && i.value !== 'none')
      ?.label,
    OUTFIT_SHOP.find((i) => i.value === draft.outfit && i.value !== 'none')
      ?.label,
    COLOR_SHOP.find((i) => i.value === draft.color && i.value !== 'volt')?.label,
  ].filter(Boolean) as string[];

  const displayTitle = getCliveDisplayTitle(supporterPerks);
  const sharonSpriteUrl = `${import.meta.env.BASE_URL}clive/sharon.png`;

  const triggerSharonWardrobeQuip = (itemValue: string) => {
    if (!hasSharon || itemValue === 'none' || itemValue === 'volt') return;
    setSharonComment(
      SHARON_WARDROBE_REACTIONS[
        Math.floor(Math.random() * SHARON_WARDROBE_REACTIONS.length)
      ]
    );
  };

  const pickItemReaction = (
    category: 'color' | 'headgear' | 'eyewear' | 'outfit',
    value: string,
    price: number
  ): string => {
    if (value !== 'none' && value !== 'volt' && Math.random() < 0.3) {
      return pickWardrobeBackhandedLine(price);
    }
    return getHindranceReaction(category, value);
  };

  const handleShareClive = async () => {
    if (shareState === 'busy') return;
    playStepSelect(2);
    setShareState('busy');
    try {
      const svgEl =
        cliveStageRef.current?.querySelector<SVGSVGElement>('svg') ?? null;
      const shareTags = [
        ...(isOverlord ? ['★ PE OVERLORD'] : []),
        ...(hasSharon ? ['♥ TAKEN · SHARON'] : []),
        ...(equippedLabels.length > 0
          ? equippedLabels
          : ['ORIGINAL GRIME', 'COUNTY TRIALS ’98']),
      ];
      const result = await shareOrDownloadCard(
        {
          variant: 'wardrobe',
          kicker: isOverlord
            ? 'KIT ON // ★ PE OVERLORD EDITION'
            : 'KIT ON // CLIVE’S WARDROBE',
          badge: `COMPOSURE ${composureScore}%`,
          nameplate: displayTitle,
          isOverlord,
          sharonPortraitUrl: hasSharon ? sharonSpriteUrl : undefined,
          headline:
            composureScore <= 22
              ? `${displayTitle} UNRAVELLED`
              : displayTitle,
          quote: reaction,
          composure: { percent: composureScore, label: annoyanceLabel },
          tags: shareTags,
          footerUrl: 'KITON.ARKODAY.COM',
          footerSub: 'DRESS MR. CLIVE WITH WORKOUT POINTS',
          filename: 'kit-on-clive.png',
          shareText: `Look what I did to ${displayTitle} on Kit On (Composure: ${composureScore}%) — https://kiton.arkoday.com`,
        },
        svgEl
      );
      if (result === 'shared' || result === 'downloaded') {
        setShareState(result);
        window.setTimeout(() => setShareState('idle'), 2600);
      } else {
        setShareState('idle');
      }
    } catch {
      setShareState('idle');
    }
  };

  const tabCounts = {
    head: `${effectiveOwned.headgear.length}/${HEADGEAR_SHOP.length}`,
    face: `${effectiveOwned.eyewear.length}/${EYEWEAR_SHOP.length}`,
    body: `${effectiveOwned.outfits.length}/${OUTFIT_SHOP.length}`,
    coat: `${effectiveOwned.colors.length}/${COLOR_SHOP.length}`,
  };

  const showGroup = (tab: Exclude<WardrobeTab, 'all'>) =>
    activeTab === 'all' || activeTab === tab;

  return (
    <div className="about-screen avatar-screen">
      <BackgroundDoodles variant="menu" />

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
            <span className="about-tag">// CLIVE’S WARDROBE</span>
            <span className="points-pill">
              {totalPoints.toLocaleString()} pts
            </span>
          </div>
        </div>
      </header>

      <main className="avatar-main avatar-showroom-layout">
        {/* Grand extravagant spotlight stage making Mr. Clive the huge centerpiece */}
        <section
          className={`avatar-stage avatar-stage-grand ${stageHeatClass} ${
            isOverlord ? 'is-overlord-stage' : ''
          } ${pokeJoltKey > 0 ? 'has-been-poked' : ''}`}
        >
          <div className="avatar-marquee-bar" aria-hidden="true">
            <span className="avatar-marquee-dot" />
            <span className="avatar-marquee-title">
              {isOverlord
                ? `★ PE OVERLORD STAGE // ${displayTitle}`
                : `LIVE FITTING STAGE // ${displayTitle}`}
            </span>
            <span className="avatar-marquee-status">
              {pokeCount > 0 ? `POKED ×${pokeCount}` : 'EST. 1998'}
            </span>
          </div>

          <div className="avatar-spotlight-arena">
            <span className="hype-corner tl" aria-hidden="true" />
            <span className="hype-corner tr" aria-hidden="true" />
            <span className="hype-corner bl" aria-hidden="true" />
            <span className="hype-corner br" aria-hidden="true" />

            {/* Retro pixel arcade crosshairs & radial beams */}
            <div className="avatar-stage-reticle" aria-hidden="true">
              <span className="reticle-ring outer" />
              <span className="reticle-ring inner" />
              <span className="reticle-axis h" />
              <span className="reticle-axis v" />
            </div>

            {/* Interactive giant clickable Clive */}
            <button
              ref={cliveStageRef}
              type="button"
              className="avatar-poke-target"
              onClick={handlePokeClive}
              aria-label="Mr. Clive"
            >
              <span
                key={pokeJoltKey}
                className={`avatar-poke-jolt ${
                  pokeJoltKey > 0 ? `is-jolting dir-${pokeDir}` : ''
                }`}
              >
                <MascotAvatar
                  config={draft}
                  mood={mood}
                  className="avatar-preview-svg"
                />
              </span>
            </button>

            {/* Floating pixel comic-impact bursts where you poked him */}
            <div className="avatar-poke-bursts" aria-hidden="true">
              {bursts.map((burst) => (
                <span
                  key={burst.id}
                  className={`avatar-poke-burst ${burst.angry ? 'is-angry' : ''}`}
                  style={{ left: `${burst.x}%`, top: `${burst.y}%` }}
                >
                  {burst.text}
                </span>
              ))}
            </div>

            {/* Comical realistic photographic hand swatting your cursor away on repeat pokes */}
            {showHandSwat && (
              <img
                key={handSwatKey}
                src={`${import.meta.env.BASE_URL}clive/hand-grab.webp`}
                alt=""
                aria-hidden="true"
                draggable={false}
                className="avatar-real-hand-swat"
              />
            )}

            {hasSharon && (
              <div
                className="avatar-sharon-polaroid"
                aria-label="Clive's girlfriend Sharon from Accounts"
              >
                <img
                  src={sharonSpriteUrl}
                  alt="Sharon from Accounts"
                  className="sharon-pixel-thumb"
                  draggable={false}
                />
                <span className="sharon-copy">
                  <strong>♥ SHARON</strong>
                  <span>ACCOUNTS</span>
                </span>
              </div>
            )}

            {/* Stepped pixel plinth nameplate beneath Clive */}
            <div className="avatar-stage-plinth">
              <span className="avatar-plinth-name">{displayTitle}</span>
              <span className="avatar-plinth-sub">
                {pokeCount === 0
                  ? supporterPerks?.hasGirlfriend
                    ? '♥ TAKEN (SHARON)'
                    : 'ACTING HEAD OF PE'
                  : composureScore > 62
                    ? 'UNFAZED'
                    : composureScore > 22
                      ? 'CRACKING...'
                      : 'TOTAL MELTDOWN'}
              </span>
            </div>
          </div>

          {/* Active loadout tags */}
          {equippedLabels.length > 0 && (
            <div className="avatar-loadout-strip" aria-label="Equipped items">
              {equippedLabels.map((lbl) => (
                <span key={lbl} className="avatar-loadout-tag">
                  ◆ {lbl}
                </span>
              ))}
            </div>
          )}

          <div
            className={`clive-reaction-bubble ${composureScore <= 22 ? 'is-furious-bubble' : ''}`}
            role="status"
            aria-live="polite"
          >
            <span className="mascot-speaker-name">CLIVE:</span> “{reaction}”
          </div>

          {hasSharon && sharonComment && (
            <div className="sharon-reaction-strip" role="status">
              <img
                src={sharonSpriteUrl}
                alt=""
                aria-hidden="true"
                className="sharon-mini-head"
              />
              <span>
                <strong className="sharon-speaker-name">SHARON:</strong> “
                {sharonComment}”
              </span>
            </div>
          )}

          <div
            className="clive-rage-meter"
            role="progressbar"
            aria-label="Clive's composure level"
            aria-valuenow={composureScore}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div className="clive-rage-head">
              <span>
                // COMPOSURE · {composureScore}% · {annoyanceLabel}
              </span>
            </div>
            <div className="clive-rage-track">
              <div
                className="clive-rage-fill"
                style={{ width: `${composureScore}%` }}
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
              ↻ RANDOMIZE
            </button>
            <button
              type="button"
              className={`avatar-mini-btn is-share-btn ${
                shareState === 'shared' || shareState === 'downloaded'
                  ? 'is-done'
                  : ''
              }`}
              disabled={shareState === 'busy'}
              onClick={handleShareClive}
            >
              {shareState === 'busy'
                ? 'SAVING...'
                : shareState === 'shared'
                  ? '✓ SHARED!'
                  : shareState === 'downloaded'
                    ? '✓ PNG SAVED!'
                    : '↗ SHARE CARD'}
            </button>
          </div>
        </section>

        {/* Sleek tabbed wardrobe rack */}
        <section className="avatar-controls avatar-rack">
          <div
            className="avatar-tabs"
            role="tablist"
            aria-label="Wardrobe categories"
          >
            {(
              [
                { id: 'head', label: 'HEAD', count: tabCounts.head },
                { id: 'face', label: 'FACE', count: tabCounts.face },
                { id: 'body', label: 'BODY', count: tabCounts.body },
                { id: 'coat', label: 'COAT', count: tabCounts.coat },
                { id: 'all', label: 'ALL', count: '' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                className={`avatar-tab-btn ${
                  activeTab === tab.id ? 'is-active' : ''
                }`}
                onClick={() => {
                  playStepSelect(1);
                  setActiveTab(tab.id);
                }}
              >
                <span>{tab.label}</span>
                {tab.count && <span className="avatar-tab-count">{tab.count}</span>}
              </button>
            ))}
          </div>

          {showGroup('head') && (
            <div className="avatar-group">
              <span className="avatar-group-label">// HEAD</span>
              <div className="avatar-chip-row">
                {HEADGEAR_SHOP.map((item) => {
                  const active = draft.headgear === item.value;
                  const isLockedByPerk =
                    Boolean(item.requiredEntitlement) &&
                    !hasEntitlement(supporterPerks, item.requiredEntitlement!);
                  const isOwned = effectiveOwned.headgear.includes(item.value);
                  return (
                    <button
                      key={item.value}
                      type="button"
                      className={`avatar-chip ${active ? 'active' : ''} ${
                        isOwned ? 'is-owned' : ''
                      } ${isLockedByPerk ? 'is-overlord-locked' : ''}`}
                      onClick={() => {
                        if (isLockedByPerk) {
                          playStepSelect(1);
                          onOpenTipJar?.();
                          return;
                        }
                        playEquipToggle(item.value !== 'none');
                        setDraft((prev) => ({ ...prev, headgear: item.value }));
                        setReaction(
                          pickItemReaction('headgear', item.value, item.price)
                        );
                        triggerSharonWardrobeQuip(item.value);
                        setPokeJoltKey((k) => k + 1);
                      }}
                    >
                      <span>{item.label}</span>
                      {isLockedByPerk ? (
                        <span className="chip-price is-overlord-tag">
                          ★ OVERLORD
                        </span>
                      ) : (
                        !isOwned && (
                          <span className="chip-price">{item.price}</span>
                        )
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {showGroup('face') && (
            <div className="avatar-group">
              <span className="avatar-group-label">// FACE</span>
              <div className="avatar-chip-row">
                {EYEWEAR_SHOP.map((item) => {
                  const active = draft.eyewear === item.value;
                  const isOwned = effectiveOwned.eyewear.includes(item.value);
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
                        setReaction(
                          pickItemReaction('eyewear', item.value, item.price)
                        );
                        triggerSharonWardrobeQuip(item.value);
                        setPokeJoltKey((k) => k + 1);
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
          )}

          {showGroup('body') && (
            <div className="avatar-group">
              <span className="avatar-group-label">// BODY</span>
              <div className="avatar-chip-row">
                {OUTFIT_SHOP.map((item) => {
                  const active = draft.outfit === item.value;
                  const isLockedByPerk =
                    Boolean(item.requiredEntitlement) &&
                    !hasEntitlement(supporterPerks, item.requiredEntitlement!);
                  const isOwned = effectiveOwned.outfits.includes(item.value);
                  return (
                    <button
                      key={item.value}
                      type="button"
                      className={`avatar-chip ${active ? 'active' : ''} ${
                        isOwned ? 'is-owned' : ''
                      } ${isLockedByPerk ? 'is-overlord-locked' : ''}`}
                      onClick={() => {
                        if (isLockedByPerk) {
                          playStepSelect(1);
                          onOpenTipJar?.();
                          return;
                        }
                        playEquipToggle(item.value !== 'none');
                        setDraft((prev) => ({ ...prev, outfit: item.value }));
                        setReaction(
                          pickItemReaction('outfit', item.value, item.price)
                        );
                        triggerSharonWardrobeQuip(item.value);
                        setPokeJoltKey((k) => k + 1);
                      }}
                    >
                      <span>{item.label}</span>
                      {isLockedByPerk ? (
                        <span className="chip-price is-overlord-tag">
                          ★ OVERLORD
                        </span>
                      ) : (
                        !isOwned && (
                          <span className="chip-price">{item.price}</span>
                        )
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {showGroup('coat') && (
            <div className="avatar-group">
              <span className="avatar-group-label">// COAT</span>
              <div className="avatar-chip-row">
                {COLOR_SHOP.map((item) => {
                  const info = AVATAR_COLOR_HEX[item.value];
                  const active = draft.color === item.value;
                  const isLockedByPerk =
                    Boolean(item.requiredEntitlement) &&
                    !hasEntitlement(supporterPerks, item.requiredEntitlement!);
                  const isOwned = effectiveOwned.colors.includes(item.value);
                  return (
                    <button
                      key={item.value}
                      type="button"
                      className={`avatar-chip ${active ? 'active' : ''} ${
                        isOwned ? 'is-owned' : ''
                      } ${isLockedByPerk ? 'is-overlord-locked' : ''}`}
                      style={{ '--chip-color': info.hex } as CSSProperties}
                      onClick={() => {
                        if (isLockedByPerk) {
                          playStepSelect(1);
                          onOpenTipJar?.();
                          return;
                        }
                        playEquipToggle(true);
                        setDraft((prev) => ({ ...prev, color: item.value }));
                        setReaction(
                          pickItemReaction('color', item.value, item.price)
                        );
                        triggerSharonWardrobeQuip(item.value);
                        setPokeJoltKey((k) => k + 1);
                      }}
                    >
                      <span
                        className="avatar-swatch"
                        style={{ backgroundColor: info.hex }}
                      />
                      <span>{item.label}</span>
                      {isLockedByPerk ? (
                        <span className="chip-price is-overlord-tag">
                          ★ OVERLORD
                        </span>
                      ) : (
                        !isOwned && (
                          <span className="chip-price">{item.price}</span>
                        )
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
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

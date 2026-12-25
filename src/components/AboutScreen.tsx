import { useEffect, useState } from 'react';
import { getCliveDisplayTitle, hasEntitlement } from '../lib/entitlements';
import { pickCustomTitleQuip, SHARON_DESK_ASIDES } from '../lib/tipJar';
import {
  playBack,
  playEquipToggle,
  playReluctantLift,
  playRemove,
  playStageClear,
  playStepSelect,
} from '../lib/sound';
import type { AvatarConfig, SupporterPerks } from '../types';
import { CliveLanyardCard } from './CliveLanyardCard';
import { CliveStoryView } from './CliveStoryView';
import { MascotAvatar } from './MascotAvatar';

interface AboutScreenProps {
  avatarConfig: AvatarConfig;
  supporterPerks?: SupporterPerks;
  onBack: () => void;
  onStartSetup: () => void;
  onOpenTipJar?: () => void;
}

type BriefingTab = 'story' | 'clive' | 'playbook';

interface DeskArtifact {
  id: string;
  code: string;
  title: string;
  shortTag: string;
  claimLabel: string;
  claim: string;
  reality: string;
  cliveReaction: string;
  lockedUntil?: number;
}

const DESK_ARTIFACTS: DeskArtifact[] = [
  {
    id: 'trials',
    code: '01',
    title: 'COUNTY TRIALS ’98',
    shortTag: 'PROGRAMME',
    claimLabel: 'CLIVE’S VERSION',
    claim:
      '“Inches from a semi-pro contract. Took a brutal touchline challenge in the third round.”',
    reality:
      'Match-day physiotherapist log: pulled left hamstring during the warm-up jog 9 minutes before kick-off. Never touched the ball.',
    cliveReaction:
      'Oi! That pitch was an absolute bog, sunshine! Put that bloody programme back!',
  },
  {
    id: 'bleep',
    code: '02',
    title: 'BLEEP TEST BINDER',
    shortTag: 'LVL 11.2',
    claimLabel: 'STAFFROOM RECORD',
    claim:
      '“Unbeaten Level 11.2. Set it in front of the whole department. Don’t bother checking.”',
    reality:
      'Laminated sheet shows “11.2” written in blue Biro over thick Tipp-Ex. Witness signature (“C. Clive”) matches the athlete signature.',
    cliveReaction:
      'The ink smudged in the sports-hall humidity! Stop poking your nose into my bloody binder!',
  },
  {
    id: 'shorts',
    code: '03',
    title: 'NOVEMBER SHORTS',
    shortTag: '3°C SLEET',
    claimLabel: 'WEATHER POLICY',
    claim:
      '“Polyester shorts in November. It’s never cold — people are just not moving fast enough.”',
    reality:
      'Maintains a 2000W fan heater directly under the PE office desk on setting 3 and wears thermal base-shorts nobody is allowed to mention.',
    cliveReaction:
      'That heater is strictly for drying damp rugby bibs, mate! Mind your own bloody business!',
  },
  {
    id: 'crate',
    code: '04',
    title: 'LOST-PROPERTY CRATE',
    shortTag: 'KIT BIN',
    claimLabel: 'DISCIPLINE TOOL',
    claim:
      '“Forget your kit, you borrow from the crate. Builds character and personal responsibility.”',
    reality:
      'Contains 14 exclusively left-footed plimsolls, one rock-stiff 2007 Umbro top that stands up on its own, and a whistle encrusted with mystery salt.',
    cliveReaction:
      'Nothing builds grit faster than running cross-country in two crusty left plimsolls, champ.',
  },
  {
    id: 'mug',
    code: '05',
    title: 'STAFFROOM MUG',
    shortTag: '4 SUGARS',
    claimLabel: 'DAILY FUEL',
    claim:
      '“Fuels an elite touchline mindset. Hydration and focus — that’s what separates pros.”',
    reality:
      'Chipped mug reading “WORLD’S OKAYEST COACH” — bought it himself at Leigh Delamere services in 2011. Loudly refuses oat milk in the staffroom (“proper builder’s tea or instant granules, end of”).',
    cliveReaction:
      'It was an ironic purchase, you melt! Four sugars is rapid-release glycogen!',
  },
  {
    id: 'incident',
    code: '06',
    title: 'THE 2009 INCIDENT',
    shortTag: 'CLASSIFIED',
    claimLabel: 'OFFICIAL EXCUSE',
    claim:
      '“I don’t demonstrate press-ups anymore purely to protect an old rotator-cuff war wound.”',
    reality:
      'Attempted one “explosive clap press-up” in front of Year 11, audibly split both his polo shirt and his boxers mid-air, blamed “uneven sports-hall parquet,” and has coached exclusively from a folding chair ever since.',
    cliveReaction:
      'OI!! WHO THE HELL GAVE YOU CLEARANCE FOR FILE 06?! SHUT THAT RIGHT NOW — LAPS OF THE ASTROTURF TILL YOU SPEW!!',
    lockedUntil: 3,
  },
];

interface DrawerNotePage {
  id: string;
  dateStamp: string;
  title: string;
  lines: string[];
  crossedOut?: string;
  footnote: string;
  cliveShout: string;
  isSharonNote?: boolean;
}

const SHARON_DRAWER_PAGE: DrawerNotePage = {
  id: 'sharon-note',
  dateStamp: 'TUE 12:35 PM · FROM ACCOUNTS ♥',
  title: 'POST-IT FROM SHARON (ACCOUNTS)',
  lines: [
    'Clive love — left your shepherd’s pie in the staffroom fridge behind the oat milk so you don’t have a meltdown.',
    'Please stop timing me unloading the Tesco shop on your Casio stopwatch. Four minutes is plenty fast for two bags of tins.',
    'Also take your Boots “Comfort Cloud” insoles out of the office microwave before the caretaker finds them. See you at Nando’s at seven. ♥',
  ],
  footnote: 'LOVE, SHARON (ACCOUNTS) — X',
  cliveShout:
    'OI!! DON’T TOUCH SHARON’S NOTE!! THAT’S PRIVATE COUPLES CORRESPONDENCE — TELL CAROL I’M THRIVING!!',
  isSharonNote: true,
};

const DRAWER_NOTE_PAGES: DrawerNotePage[] = [
  {
    id: 'staffroom',
    dateStamp: 'THU 1:18 PM · PE OFFICE',
    title: 'THE STATE OF THIS BLOODY STAFFROOM',
    lines: [
      'Another staff meeting, another hour of soft liberals banging on about “inclusive non-competitive rounders”. Utter bollocks. Back in ’98 you either caught the ball or took it off your forehead and built character.',
      'Someone replaced the semi-skimmed with oat milk AGAIN. Looked right at the Art teacher — smug leftist smirk all over his face. If I can’t get proper four-sugar builder’s tea in my own school, what’s the bloody point of civilisation?',
      'Reminder: keep the PE cupboard locked. Caught Year 9 hiding my Mitre footballs behind the gymnastics mats.',
    ],
    crossedOut: 'Ask Sandra from Geography if she fancies a pint at the Red Lion on Friday',
    footnote: 'NO. STAY FOCUSED ON DEPARTMENT STANDARDS.',
    cliveShout:
      'OI!! SHUT THAT BOTTOM DRAWER RIGHT NOW! THOSE ARE CONFIDENTIAL DEPARTMENT NOTES, NOT RANTS!',
  },
  {
    id: 'acting',
    dateStamp: 'SUN 11:47 PM · FLAT 4B',
    title: 'WHY I AM STILL “ACTING” HEAD OF PE',
    lines: [
      'Twenty-two years. TWENTY-TWO. Still got “Acting” taped onto my laminated door sign like I’m some temporary supply teacher from Slough.',
      'Clearly the soft leftists on the governing board are intimidated by raw 1998 county-trial presence. Too much spine for them. They’d rather promote somebody who leads “mindful breathing” in dry indoor trainers.',
      'Radiator in Flat 4B is making that banging noise again. Tapped it with a dumbbell. Still banging. Everything in this country is falling to bits.',
    ],
    crossedOut: 'Maybe ask the Headmaster nicely about the permanent title',
    footnote: 'LEVEL 11.2 IS REAL. DO NOT LET THEM FORGET IT.',
    cliveShout:
      'YOU HAVE ZERO RIGHT READING MY LATE-NIGHT THOUGHTS, YOU NOSY LITTLE MELT! CLOSE THE NOTEPAD!',
  },
  {
    id: 'bollocks-list',
    dateStamp: 'WED 8:09 AM · STAFF CAR PARK',
    title: 'THINGS THAT ARE ABSOLUTE BOLLOCKS',
    lines: [
      '1. Participation ribbons — single-handedly ruined an entire generation’s calves.',
      '2. That liberal art teacher parking his silver Prius two inches over the white line next to my 2009 Vauxhall Astra.',
      '3. Parents writing sick notes for “mild drizzle” when I’m standing on the touchline in polyester shorts at 3°C.',
      '4. Anyone whining that Failure Mode is “too intense” — soft leftists, the lot of them. Two all-out sets or go home.',
      '5. The 2009 sports-hall parquet floor. STILL UNEVEN. Nothing wrong with my hamstring OR my boxers.',
    ],
    footnote: 'PS: CHECK TYRE PRESSURE ON THE ASTRA BEFORE MOT.',
    cliveShout:
      'THAT IS A PRIVATE GRIEVANCE LOG!! PUT THE PEN DOWN AND START WARMING UP BEFORE I LOSE MY RAG!',
  },
  {
    id: 'carol',
    dateStamp: 'FRI 10:55 PM · FLAT 4B',
    title: 'CAROL & THE STOPWATCH (COMPLETELY OVER IT)',
    lines: [
      'Still cannot believe she brought up the Tesco unloading time in the 2016 mediation. Four minutes eighteen seconds WAS sluggish — anyone with basic spatial awareness shaves thirty seconds off by double-bagging the tinned beans.',
      'Anyway, completely over it. Thriving, frankly. Had a microwave lasagne, did twelve imaginary shadow-presses in the hallway mirror, still got the shoulders of a semi-pro centre-half.',
      'Saw a bloke at Petrol Station who looked like my old ’98 trials coach. Hid behind the screenwash display just in case. Totally normal tactical manoeuvre.',
    ],
    crossedOut: 'Text Carol happy birthday next Tuesday',
    footnote: 'DO NOT TEXT HER. SHE TOOK THE GOOD TOASTER.',
    cliveShout:
      'OH BLOODY HELL — STOP READING PAGE FOUR RIGHT NOW!! THAT’S PERSONAL PROPERTY, YOU CHEEKY LITTLE SHIT!!',
  },
  {
    id: 'manifesto',
    dateStamp: 'MON 3:14 PM · DESK HEATER ON 3',
    title: 'DRAFT LETTER TO HEADMASTER (DO NOT SEND YET)',
    lines: [
      'Dear Headmaster — Following twenty-two years of unmatched touchline leadership, I formally request: (A) immediate removal of the word “Acting” from my door, and (B) immediate reinstatement of British Bulldog on tarmac.',
      'The bloody liberals on the PTA have turned PE into a cushioned nap club. One proper Failure Mode session a day would sort half this school out faster than any “wellbeing assembly”.',
      'Also require a new 2000W under-desk fan heater — STRICTLY FOR DRYING DAMP RUGBY BIBS and not because my knees go purple in November.',
    ],
    footnote: 'SIGNED: C. CLIVE (COUNTY TRIALS ’98 · LVL 11.2)',
    cliveShout:
      'THAT DRAFT WASN’T EVEN FINISHED! GET OUT OF MY DESK DRAWER BEFORE I SIGN YOU UP FOR CROSS-COUNTRY IN HAIL!',
  },
  {
    id: 'hairline',
    dateStamp: 'TUE 7:12 AM · BATHROOM MIRROR',
    title: 'HAIRLINE LOG (STRICTLY EYES ONLY)',
    lines: [
      'Forehead measurement check: Oct 2024 was 7.4cm. Today is 9.1cm. Pretty sure the bathroom lightbulb in Flat 4B is just distorting it. Definitely not receding — just maturing into an alpha dome.',
      'Two strands swept left-to-right with Tesco Extra-Hold gel STILL reads as a full head of hair from fifteen yards as long as nobody opens the sports-hall fire doors.',
      'Note to self: NEVER try filling in the crown with a black whiteboard marker before Parents’ Evening again. Sweated through it under the hall lights and had to tell Mrs. Patel it was “tactical rugby mud”.',
    ],
    crossedOut: 'Look up budget hair transplant flights from Luton to Istanbul',
    footnote: 'REAL MEN DON’T GO TO TURKEY. JASON STATHAM LOOKS HARD.',
    cliveShout:
      'OI!! PUT THAT PAGE DOWN RIGHT NOW!! IT WAS A PERMANENT MARKER ACCIDENT — I’M NOT BALD, I’M AERODYNAMIC!!',
  },
  {
    id: 'mirror-talks',
    dateStamp: 'SAT 1:04 AM · 3 CANS OF CARLING',
    title: 'HALLWAY MIRROR AFFIRMATIONS (BURN THIS)',
    lines: [
      'Say it ten times before bed: “You ARE still semi-pro material, Clive. 1998 wasn’t that long ago. The Year 10s DO respect your lanyard. Your calves are still terrifying.”',
      'Draft poem (DO NOT SHOW ANYONE): “Roses are red, my Astra is grey / Why did you take the Dualit toaster away / Four minutes eighteen was a fair Tesco time / Come back Carol I’ll stop shouting at nine.”',
      'Also stop blasting ABBA’s Dancing Queen in the Astra in Tesco car park. Nearly got spotted by Liam from 10B — had to slam it onto talkSPORT and pretend I was coughing.',
    ],
    crossedOut: 'Rehearse my tough-guy glare in the mirror for 20 mins before Monday assembly',
    footnote: 'BURN THIS PAGE IMMEDIATELY. DO NOT LEAVE IN DRAWER.',
    cliveShout:
      'OH CHRIST ON A BIKE — STOP READING PAGE SEVEN!! I WAS JUST CHECKING THE CAR SPEAKERS FOR BASS RESPONSE!! SHUT IT!!',
  },
  {
    id: 'knees-confession',
    dateStamp: 'FRI 2:41 PM · LOCKED IN PE CUPBOARD',
    title: 'THE YEAR 8 ROUNDERS SHOELACE INCIDENT',
    lines: [
      'Need to get my story straight. Crouched down on one knee to tie my trainer during Year 8 rounders, BOTH knees cracked like a shotgun and locked solid. Could not physically stand back up.',
      'Pretended I was “inspecting the pitch drainage” on all fours for fourteen full minutes until the bell rang and everyone left, then rolled onto my stomach and army-crawled to the wooden bench.',
      'Also had to buy “Comfort Cloud” orthopedic gel insoles from Boots after getting winded climbing the two flights to Flat 4B. Ripped the foam label off so nobody in the staffroom sees.',
    ],
    crossedOut: 'Book GP appointment for knees and lower back',
    footnote: 'IF ANYONE FINDS THIS I AM MOVING TO MILTON KEYNES UNDER A NEW NAME.',
    cliveShout:
      'THAT’S IT!! FULL DETENTION FOR LIFE!! I WAS CHECKING THE SOIL MOISTURE ON THAT PITCH!! CLOSE MY BLOODY DRAWER!!',
  },
];

const EFFORT_STAGES = [
  {
    level: 1,
    tag: 'TOO LIGHT · 5+ RIR',
    bars: 2,
    tone: 'is-muted',
    caption: 'Feels breezy. Good for warming up, but muscles get zero reason to adapt.',
    clive: 'Are we working out or stretching for assembly, sunshine? Put some bloody arse into it.',
  },
  {
    level: 2,
    tag: 'STEADY · 3–4 RIR',
    bars: 4,
    tone: 'is-mid',
    caption: 'Heart rate climbs and reps feel honest — solid base work, not quite peak stimulus.',
    clive: 'Getting warmer, champ. Still look like you’ve got three in the tank.',
  },
  {
    level: 3,
    tag: 'SWEET SPOT · 1–2 RIR ★',
    bars: 6,
    tone: 'is-sweet',
    caption:
      'Last 2–3 reps visibly slow down while form stays crisp. Maximum hypertrophy & strength stimulus.',
    clive: 'Now THAT’S proper graft. Almost reminds me of my ’98 pre-season.',
  },
  {
    level: 4,
    tag: 'ABSOLUTE FAILURE ☠',
    bars: 8,
    tone: 'is-failure',
    caption:
      'Muscles physically cannot complete another clean rep. Save this for Failure Mode or final sets.',
    clive: 'Empty tank! Whistle’s out — don’t puke on my newly varnished sports-hall floor.',
  },
];

const OVERLOAD_STEPS = [
  { week: 'WK 01', rx: '3 × 8 REPS', note: 'Baseline: crisp control, 2 reps left in tank.' },
  { week: 'WK 02', rx: '3 × 10 REPS', note: 'Nudge +1–2 reps with the exact same setup.' },
  { week: 'WK 03', rx: '3 × 10 (3s DOWN)', note: 'Slow the lowering phase to raise tension.' },
  { week: 'WK 04', rx: 'NEXT WEIGHT / ANGLE', note: 'Level up load or leverage, then climb again.' },
];

const TEMPO_PHASES = [
  { label: 'LOWER (3s)', pct: 25, cue: 'Resist gravity — own the eccentric.' },
  { label: 'LOWER (2s)', pct: 55, cue: 'Stay tight, zero bouncing at the bottom.' },
  { label: 'PAUSE (1s)', pct: 80, cue: 'Dead stop. Kill all momentum.' },
  { label: 'DRIVE UP (1s)', pct: 100, cue: 'Explode smoothly back to lockout!' },
];

const HABIT_GRIDS = {
  perfect: {
    label: '“PERFECT” 90-MIN SPREADSHEET',
    stat: '3 / 28 DAYS DONE · BURNT OUT WK 1',
    cells: [
      1, 1, 0, 1, 0, 0, 0,
      0, 0, 0, 0, 0, 0, 0,
      0, 0, 0, 0, 0, 0, 0,
      0, 0, 0, 0, 0, 0, 0,
    ],
  },
  today: {
    label: 'KIT ON (20–40 MIN, 3×/WK)',
    stat: '13 / 28 DAYS DONE · UNSTOPPABLE',
    cells: [
      1, 0, 1, 0, 1, 0, 0,
      1, 0, 1, 0, 0, 1, 0,
      1, 0, 0, 1, 0, 1, 0,
      1, 0, 1, 0, 1, 0, 1,
    ],
  },
};

export function AboutScreen({
  avatarConfig,
  supporterPerks,
  onBack,
  onStartSetup,
  onOpenTipJar,
}: AboutScreenProps) {
  const [activeTab, setActiveTab] = useState<BriefingTab>('story');

  // Clive Desk state
  const [openedIds, setOpenedIds] = useState<string[]>([]);
  const [selectedArtifactId, setSelectedArtifactId] = useState<string | null>(
    null
  );
  const [revealedRealityIds, setRevealedRealityIds] = useState<string[]>([]);
  const [deskShakeKey, setDeskShakeKey] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [notePageIdx, setNotePageIdx] = useState(0);

  // Interactive Playbook state
  const [drillIndex, setDrillIndex] = useState(0);
  const [effortIdx, setEffortIdx] = useState(0);
  const [overloadIdx, setOverloadIdx] = useState(0);
  const [tempoRunning, setTempoRunning] = useState(false);
  const [tempoStep, setTempoStep] = useState(0);
  const [habitMode, setHabitMode] = useState<'today' | 'perfect'>('today');

  useEffect(() => {
    if (!tempoRunning) return;
    const id = window.setInterval(() => {
      setTempoStep((prev) => {
        const next = (prev + 1) % TEMPO_PHASES.length;
        playStepSelect(next === 3 ? 3 : 0);
        return next;
      });
    }, 850);
    return () => window.clearInterval(id);
  }, [tempoRunning]);

  const unlockedCount = openedIds.length;
  const totalFiles = DESK_ARTIFACTS.length;
  const incidentUnlocked = unlockedCount >= 3;
  const incidentOpened = openedIds.includes('incident');

  const selectedArtifact =
    DESK_ARTIFACTS.find((a) => a.id === selectedArtifactId) ?? null;
  const isRealityRevealed =
    selectedArtifact !== null &&
    revealedRealityIds.includes(selectedArtifact.id);

  const hasSharon = hasEntitlement(supporterPerks, 'girlfriend-sharon');
  const displayTitle = getCliveDisplayTitle(supporterPerks);
  const drawerPages = hasSharon
    ? [...DRAWER_NOTE_PAGES, SHARON_DRAWER_PAGE]
    : DRAWER_NOTE_PAGES;

  // Dynamic Clive mood escalates as you dig deeper into his life!
  const safePageIdx = Math.min(notePageIdx, drawerPages.length - 1);
  const activeDrawerPage = drawerPages[safePageIdx];
  const cliveMood: 'smug' | 'disappointed' | 'furious' =
    incidentOpened || (drawerOpen && notePageIdx >= 3)
      ? 'furious'
      : drawerOpen || unlockedCount >= 3 || isRealityRevealed
        ? 'disappointed'
        : 'smug';

  const cliveLiveQuote = (() => {
    if (drawerOpen) {
      return activeDrawerPage.cliveShout;
    }
    if (selectedArtifact) {
      if (isRealityRevealed) return selectedArtifact.cliveReaction;
      return selectedArtifact.claim.replace(/^“|”$/g, '');
    }
    if (unlockedCount === 0) {
      if (
        hasEntitlement(supporterPerks, 'custom-title') &&
        supporterPerks?.customTitle?.trim()
      ) {
        return pickCustomTitleQuip(supporterPerks.customTitle, 'desk');
      }
      return 'Quick briefing, sunshine. Tap a file on my desk if you want to admire real 1998 PE pedigree — and don’t go snooping.';
    }
    if (incidentOpened) {
      return 'That file was strictly confidential! Close the binder and start warming up immediately!';
    }
    return `You’ve opened ${unlockedCount} of ${totalFiles} files. Enough noseying about — check the Playbook or hit Start.`;
  })();

  const handleToggleDrawer = () => {
    const next = !drawerOpen;
    setDrawerOpen(next);
    if (next) {
      playReluctantLift();
      setDeskShakeKey((k) => k + 1);
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        navigator.vibrate([16, 22, 16]);
      }
    } else {
      playBack();
    }
  };

  const handleFlipNotePage = (nextIdx: number) => {
    setNotePageIdx(nextIdx);
    playStepSelect(nextIdx >= 3 ? 3 : 1);
    if (nextIdx >= 3) {
      setDeskShakeKey((k) => k + 1);
    }
  };

  const handleOpenArtifact = (artifact: DeskArtifact) => {
    if (artifact.lockedUntil && unlockedCount < artifact.lockedUntil) {
      playRemove();
      return;
    }

    const isFirstOpen = !openedIds.includes(artifact.id);
    if (isFirstOpen) {
      setOpenedIds((prev) => [...prev, artifact.id]);
    }
    setSelectedArtifactId(artifact.id);

    if (artifact.id === 'incident') {
      if (!revealedRealityIds.includes('incident')) {
        setRevealedRealityIds((prev) => [...prev, 'incident']);
      }
      setDeskShakeKey((k) => k + 1);
      playReluctantLift();
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        navigator.vibrate([25, 30, 35]);
      }
    } else {
      playStepSelect(isFirstOpen ? 2 : 1);
    }
  };

  const handleRevealReality = (id: string) => {
    if (!revealedRealityIds.includes(id)) {
      setRevealedRealityIds((prev) => [...prev, id]);
      playEquipToggle(true);
      if (id === 'incident') {
        setDeskShakeKey((k) => k + 1);
      }
    } else {
      playStepSelect(0);
    }
  };

  const handleBack = () => {
    setTempoRunning(false);
    playBack();
    onBack();
  };

  const handleStart = () => {
    setTempoRunning(false);
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(12);
    }
    playStepSelect(0);
    onStartSetup();
  };

  const currentEffort = EFFORT_STAGES[effortIdx];
  const currentOverload = OVERLOAD_STEPS[overloadIdx];
  const currentTempo = TEMPO_PHASES[tempoStep];
  const currentHabit = HABIT_GRIDS[habitMode];

  return (
    <div className="about-screen">
      <header className="about-topbar">
        <div className="about-topbar-inner">
          <button
            type="button"
            className="about-back-btn"
            onClick={handleBack}
            aria-label="Back to main menu"
          >
            ← MENU
          </button>
          <span className="about-tag">
            // BRIEFING · {unlockedCount}/{totalFiles} FILES
          </span>
        </div>
      </header>

      <main className="about-main">
        {/* Top 3-Mode Pixel Cartridge Switcher */}
        <div className="briefing-tabs is-three" role="tablist" aria-label="Briefing sections">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'story'}
            className={`briefing-tab-btn ${activeTab === 'story' ? 'is-active' : ''}`}
            onClick={() => {
              setTempoRunning(false);
              playStepSelect(0);
              setActiveTab('story');
            }}
          >
            <span>STORY</span>
            <span className="briefing-tab-pill">EP.01</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'clive'}
            className={`briefing-tab-btn ${activeTab === 'clive' ? 'is-active' : ''}`}
            onClick={() => {
              setTempoRunning(false);
              playStepSelect(1);
              setActiveTab('clive');
            }}
          >
            <span>DESK</span>
            <span className="briefing-tab-pill">
              {unlockedCount}/{totalFiles}
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'playbook'}
            className={`briefing-tab-btn ${activeTab === 'playbook' ? 'is-active' : ''}`}
            onClick={() => {
              playStepSelect(2);
              setActiveTab('playbook');
            }}
          >
            <span>PLAYBOOK</span>
            <span className="briefing-tab-pill">4</span>
          </button>
        </div>

        {activeTab === 'story' ? (
          <CliveStoryView
            avatarConfig={avatarConfig}
            onOpenDesk={() => setActiveTab('clive')}
            onOpenPlaybook={() => setActiveTab('playbook')}
          />
        ) : activeTab === 'clive' ? (
          <section
            key={`desk-${deskShakeKey}`}
            className={`briefing-desk-panel ${
              deskShakeKey > 0 && incidentOpened ? 'is-desk-rattled' : ''
            }`}
            aria-label="Mr. Clive's PE Office Desk"
          >
            {/* Hanging Oakridge Comprehensive Staff ID Lanyard */}
            <CliveLanyardCard
              avatarConfig={avatarConfig}
              supporterPerks={supporterPerks}
              variant="full"
            />

            {/* Live reacting Mr. Clive Mugshot + Speech Feed */}
            <div className="briefing-clive-stage">
              <div className="about-mugshot-stage is-compact" aria-hidden="true">
                <span className="about-mugshot-line is-top">5&apos;8&quot;</span>
                <span className="about-mugshot-line is-mid">5&apos;7&quot;</span>
                <span className="about-mugshot-line is-bot">5&apos;6&quot;</span>
                <div className="about-mascot is-desk-size">
                  <MascotAvatar config={avatarConfig} mood={cliveMood} />
                </div>
                {hasSharon && (
                  <span
                    className="desk-sharon-sticker"
                    title="Sharon from Accounts"
                  >
                    <img
                      src={`${import.meta.env.BASE_URL}clive/sharon.png`}
                      alt=""
                      className="clive-sharon-mini-img"
                    />
                    <span>♥</span>
                  </span>
                )}
                <span className="about-mugshot-tag">
                  {incidentOpened
                    ? 'COMPOSURE: LOST'
                    : unlockedCount >= 3
                      ? 'SWEATING'
                      : supporterPerks?.hasCustomTitle &&
                          supporterPerks.customTitle
                        ? displayTitle
                        : 'HEAD OF PE (ACTING)'}
                </span>
              </div>

              <div className="briefing-live-feed" role="status" aria-live="polite">
                <div className="briefing-feed-head">
                  <span className="about-kicker">// {displayTitle}</span>
                  <span className="briefing-progress-dots" aria-hidden="true">
                    {DESK_ARTIFACTS.map((art) => (
                      <span
                        key={art.id}
                        className={`briefing-dot ${
                          openedIds.includes(art.id) ? 'is-lit' : ''
                        } ${art.id === 'incident' ? 'is-secret' : ''}`}
                      />
                    ))}
                  </span>
                </div>
                <p className="briefing-live-quote">“{cliveLiveQuote}”</p>
              </div>
            </div>

            {/* Interactive 2x3 PE Office Evidence Desk */}
            <div className="desk-grid-head">
              <span className="about-section-label">
                // TAP ITEMS ON CLIVE’S DESK TO DIG DEEPER
              </span>
              {!incidentUnlocked && (
                <span className="desk-unlock-hint">
                  OPEN {3 - unlockedCount} MORE TO UNLOCK #06
                </span>
              )}
              {incidentUnlocked && !incidentOpened && (
                <span className="desk-unlock-hint is-ready">
                  FILE #06 UNLOCKED!
                </span>
              )}
              {incidentOpened && (
                <span className="desk-unlock-hint is-cleared">
                  CASE FILE EXPOSED
                </span>
              )}
            </div>

            <div className="desk-grid">
              {DESK_ARTIFACTS.map((art) => {
                const isLocked =
                  art.lockedUntil !== undefined &&
                  unlockedCount < art.lockedUntil;
                const isOpened = openedIds.includes(art.id);
                const isSelected = selectedArtifactId === art.id;
                const isExposed = revealedRealityIds.includes(art.id);
                return (
                  <button
                    key={art.id}
                    type="button"
                    className={`desk-item-btn ${isSelected ? 'is-selected' : ''} ${
                      isOpened ? 'is-opened' : ''
                    } ${isLocked ? 'is-locked' : ''} ${
                      art.id === 'incident' ? 'is-classified' : ''
                    }`}
                    onClick={() => handleOpenArtifact(art)}
                    aria-pressed={isSelected}
                  >
                    <span className="desk-item-top">
                      <span className="desk-item-code">#{art.code}</span>
                      <span className="desk-item-badge">
                        {isLocked
                          ? 'LOCKED'
                          : isExposed
                            ? 'EXPOSED'
                            : isOpened
                              ? 'READ'
                              : art.shortTag}
                      </span>
                    </span>
                    <span className="desk-item-title">
                      {isLocked ? '??? [SEALED FILE]' : art.title}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Active Evidence Inspector Drawer */}
            {selectedArtifact ? (
              <article
                key={selectedArtifact.id}
                className={`desk-inspector ${
                  selectedArtifact.id === 'incident' ? 'is-classified' : ''
                }`}
              >
                {selectedArtifact.id === 'incident' && (
                  <img
                    src={`${import.meta.env.BASE_URL}clive/hand-grab.webp`}
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    className="real-hand-desk-snatch"
                  />
                )}
                <div className="desk-inspector-head">
                  <span className="desk-inspector-title">
                    FILE #{selectedArtifact.code} // {selectedArtifact.title}
                  </span>
                  <span className="desk-inspector-tag">
                    {selectedArtifact.claimLabel}
                  </span>
                </div>

                <p className="desk-claim-text">{selectedArtifact.claim}</p>

                {isRealityRevealed ? (
                  <div className="desk-reality-box">
                    <span className="desk-reality-kicker">
                      // ACTUAL EVIDENCE
                    </span>
                    <p className="desk-reality-text">
                      {selectedArtifact.reality}
                    </p>
                    {hasSharon && SHARON_DESK_ASIDES[selectedArtifact.id] && (
                      <div className="sharon-desk-aside">
                        <img
                          src={`${import.meta.env.BASE_URL}clive/sharon.png`}
                          alt=""
                          aria-hidden="true"
                          className="sharon-mini-head"
                        />
                        <span>
                          <strong className="sharon-speaker-name">SHARON:</strong>{' '}
                          “{SHARON_DESK_ASIDES[selectedArtifact.id]}”
                        </span>
                      </div>
                    )}
                  </div>
                ) : (
                  <button
                    type="button"
                    className="desk-factcheck-btn"
                    onClick={() => handleRevealReality(selectedArtifact.id)}
                  >
                    FLIP FILE / FACT-CHECK CLIVE ▸▸
                  </button>
                )}
              </article>
            ) : (
              <div className="desk-empty-prompt">
                <span>
                  SELECT ANY EVIDENCE FOLDER ABOVE TO UNCOVER CLIVE’S REAL PE
                  HISTORY.
                </span>
              </div>
            )}

            {/* Pullable Bottom Desk Drawer: Crumpled Lined Paper Notepad with Clive's Ramblings & Vents */}
            <div className={`desk-drawer-unit ${drawerOpen ? 'is-open' : ''}`}>
              <button
                type="button"
                className="desk-drawer-pull"
                onClick={handleToggleDrawer}
                aria-expanded={drawerOpen}
              >
                <span className="desk-drawer-meta">
                  <span className="desk-drawer-kicker">
                    // BOTTOM DESK DRAWER
                  </span>
                  <span className="desk-drawer-title">
                    {drawerOpen
                      ? 'SHUT DRAWER (HIDE NOTEPAD) ▲'
                      : `PULL OPEN DRAWER · CRUMPLED NOTEPAD [${drawerPages.length} PAGES] ▼`}
                  </span>
                </span>
                <span className="desk-drawer-handle" aria-hidden="true" />
              </button>

              {drawerOpen && (
                <div className="desk-drawer-cavity">
                  <article
                    key={activeDrawerPage.id}
                    className={`clive-paper-page ${
                      activeDrawerPage.isSharonNote ? 'is-sharon-note' : ''
                    }`}
                    aria-label={`Clive's notepad page ${safePageIdx + 1} of ${drawerPages.length}`}
                  >
                    <div className="paper-perf-edge" aria-hidden="true" />
                    <div className="paper-margin-line" aria-hidden="true" />
                    <span className="paper-tea-ring" aria-hidden="true" />

                    <div className="paper-page-inner">
                      <div className="paper-page-header">
                        <span className="paper-stamp">
                          {activeDrawerPage.isSharonNote
                            ? '♥ FROM SHARON (ACCOUNTS)'
                            : 'PRIVATE // DO NOT READ'}
                        </span>
                        <span className="paper-date">
                          {activeDrawerPage.dateStamp}
                        </span>
                      </div>

                      <h3 className="paper-title">{activeDrawerPage.title}</h3>

                      <div className="paper-lines">
                        {activeDrawerPage.lines.map((line, i) => (
                          <p key={i} className="paper-line">
                            {line}
                          </p>
                        ))}
                      </div>

                      {activeDrawerPage.crossedOut && (
                        <p className="paper-crossed-out">
                          <del>{activeDrawerPage.crossedOut}</del>
                        </p>
                      )}

                      <p className="paper-footnote">
                        — {activeDrawerPage.footnote}
                      </p>
                    </div>
                  </article>

                  <div className="paper-nav-bar">
                    <button
                      type="button"
                      className="paper-nav-btn"
                      onClick={() =>
                        handleFlipNotePage(
                          (safePageIdx + drawerPages.length - 1) %
                            drawerPages.length
                        )
                      }
                    >
                      ‹ PREV PAGE
                    </button>
                    <span className="paper-nav-count">
                      PAGE 0{safePageIdx + 1} / 0{drawerPages.length}
                    </span>
                    <button
                      type="button"
                      className="paper-nav-btn"
                      onClick={() =>
                        handleFlipNotePage((safePageIdx + 1) % drawerPages.length)
                      }
                    >
                      NEXT PAGE ›
                    </button>
                  </div>
                </div>
              )}
            </div>

            {onOpenTipJar && (
              <button
                type="button"
                className="start-tip-btn desk-tip-btn"
                onClick={() => {
                  playStepSelect(1);
                  onOpenTipJar();
                }}
              >
                <span>★ RENAME CLIVE OR BUY HIM A GIRLFRIEND</span>
                <span className="start-tip-tag">PERKS ▸</span>
              </button>
            )}
          </section>
        ) : (
          /* TAB 2: INTERACTIVE 4-DRILL TRAINING PLAYBOOK */
          <section className="playbook-panel" aria-label="Interactive training rules">
            <div className="playbook-intro">
              <span className="about-kicker">
                // 4 COMPOUNDS. 2 SETS TO FAILURE. MAX TIME EFFICIENCY.
              </span>
              <p className="about-copy">
                <strong>Kit On</strong> leads with <strong>Failure Mode</strong>
                — 4 heavy full-body compounds, 2 sets each, pushing Set 2 to
                true muscular failure for maximum growth stimulus in minimum
                time. Standard Mode is always one tap away whenever you want
                custom duration or difficulty.
              </p>
            </div>

            {/* Horizontal 4-Drill Switcher */}
            <div className="playbook-pills" role="tablist" aria-label="Training principles">
              {[
                { code: '01', label: 'EFFORT' },
                { code: '02', label: 'OVERLOAD' },
                { code: '03', label: 'TEMPO' },
                { code: '04', label: 'HABIT' },
              ].map((pill, idx) => (
                <button
                  key={pill.code}
                  type="button"
                  role="tab"
                  aria-selected={drillIndex === idx}
                  className={`playbook-pill-btn ${
                    drillIndex === idx ? 'is-active' : ''
                  }`}
                  onClick={() => {
                    if (idx !== 2) setTempoRunning(false);
                    playStepSelect(idx);
                    setDrillIndex(idx);
                  }}
                >
                  <span className="playbook-pill-code">{pill.code}</span>
                  <span>{pill.label}</span>
                </button>
              ))}
            </div>

            {/* Active Interactive Drill Card */}
            <article key={drillIndex} className="playbook-stage-card">
              {drillIndex === 0 && (
                <>
                  <div className="playbook-card-head">
                    <span className="about-rule-code">01</span>
                    <h2 className="about-rule-title">PUSH CLOSE TO FAILURE</h2>
                  </div>
                  <p className="about-copy">
                    Effort drives adaptation. Pick a load or angle where the
                    final 2–3 reps genuinely slow down.
                  </p>
                  <div className="interactive-widget">
                    <div className="widget-row-head">
                      <span className={`widget-status ${currentEffort.tone}`}>
                        {currentEffort.tag}
                      </span>
                      <button
                        type="button"
                        className="widget-action-btn"
                        onClick={() => {
                          const next = (effortIdx + 1) % EFFORT_STAGES.length;
                          setEffortIdx(next);
                          if (next === 2) playStageClear();
                          else playStepSelect(next);
                        }}
                      >
                        PUSH HARDER ▸
                      </button>
                    </div>
                    <div className="widget-meter-bars" aria-hidden="true">
                      {Array.from({ length: 8 }).map((_, i) => (
                        <span
                          key={i}
                          className={`widget-bar ${
                            i < currentEffort.bars
                              ? `is-lit ${currentEffort.tone}`
                              : ''
                          }`}
                        />
                      ))}
                    </div>
                    <p className="widget-caption">{currentEffort.caption}</p>
                    <p className="widget-clive-note">
                      CLIVE: “{currentEffort.clive}”
                    </p>
                  </div>
                </>
              )}

              {drillIndex === 1 && (
                <>
                  <div className="playbook-card-head">
                    <span className="about-rule-code">02</span>
                    <h2 className="about-rule-title">PROGRESSIVE OVERLOAD</h2>
                  </div>
                  <p className="about-copy">
                    Your body only levels up when asked to do slightly more over
                    time. Tap to climb the 4-week overload ladder:
                  </p>
                  <div className="interactive-widget">
                    <div className="widget-row-head">
                      <span className="widget-status is-sweet">
                        {currentOverload.week} · {currentOverload.rx}
                      </span>
                      <button
                        type="button"
                        className="widget-action-btn"
                        onClick={() => {
                          const next = (overloadIdx + 1) % OVERLOAD_STEPS.length;
                          setOverloadIdx(next);
                          playStepSelect(next);
                        }}
                      >
                        NUDGE UP +
                      </button>
                    </div>
                    <div className="overload-stairs" aria-hidden="true">
                      {OVERLOAD_STEPS.map((st, idx) => (
                        <button
                          key={st.week}
                          type="button"
                          className={`overload-step ${
                            idx <= overloadIdx ? 'is-lit' : ''
                          } ${idx === overloadIdx ? 'is-current' : ''}`}
                          style={{ height: `${34 + idx * 18}px` }}
                          onClick={() => {
                            setOverloadIdx(idx);
                            playStepSelect(idx);
                          }}
                        >
                          <span>{st.week}</span>
                        </button>
                      ))}
                    </div>
                    <p className="widget-caption">{currentOverload.note}</p>
                  </div>
                </>
              )}

              {drillIndex === 2 && (
                <>
                  <div className="playbook-card-head">
                    <span className="about-rule-code">03</span>
                    <h2 className="about-rule-title">CONTROL EVERY REP</h2>
                  </div>
                  <p className="about-copy">
                    Own the lowering phase instead of bouncing. Heavy compounds
                    always come first while you’re fresh.
                  </p>
                  <div className="interactive-widget">
                    <div className="widget-row-head">
                      <span className="widget-status is-sweet">
                        {currentTempo.label}
                      </span>
                      <button
                        type="button"
                        className="widget-action-btn"
                        onClick={() => {
                          const next = !tempoRunning;
                          setTempoRunning(next);
                          playEquipToggle(next);
                        }}
                      >
                        {tempoRunning ? 'STOP TEMPO ■' : 'RUN TEMPO ▸'}
                      </button>
                    </div>
                    <div className="tempo-track" aria-hidden="true">
                      <div
                        className="tempo-fill"
                        style={{ width: `${currentTempo.pct}%` }}
                      />
                    </div>
                    <p className="widget-caption">{currentTempo.cue}</p>
                  </div>
                </>
              )}

              {drillIndex === 3 && (
                <>
                  <div className="playbook-card-head">
                    <span className="about-rule-code">04</span>
                    <h2 className="about-rule-title">
                      CONSISTENCY &gt; PERFECTION
                    </h2>
                  </div>
                  <p className="about-copy">
                    A 20-minute Easy run you actually finish destroys a perfect
                    90-minute routine you skip.
                  </p>
                  <div className="interactive-widget">
                    <div className="widget-row-head">
                      <span
                        className={`widget-status ${
                          habitMode === 'today' ? 'is-sweet' : 'is-muted'
                        }`}
                      >
                        {currentHabit.label}
                      </span>
                      <button
                        type="button"
                        className="widget-action-btn"
                        onClick={() => {
                          const next =
                            habitMode === 'today' ? 'perfect' : 'today';
                          setHabitMode(next);
                          playEquipToggle(next === 'today');
                        }}
                      >
                        COMPARE ⇄
                      </button>
                    </div>
                    <div className="habit-preview-grid" aria-hidden="true">
                      {currentHabit.cells.map((lit, idx) => (
                        <span
                          key={idx}
                          className={`habit-preview-cell ${
                            lit ? 'is-lit' : ''
                          } ${habitMode === 'perfect' && lit ? 'is-burnout' : ''}`}
                        />
                      ))}
                    </div>
                    <p className="widget-caption">{currentHabit.stat}</p>
                  </div>
                </>
              )}

              <div className="playbook-nav-row">
                <button
                  type="button"
                  className="playbook-nav-btn"
                  onClick={() => {
                    setTempoRunning(false);
                    const prev = (drillIndex + 3) % 4;
                    playStepSelect(prev);
                    setDrillIndex(prev);
                  }}
                >
                  ‹ PREV DRILL
                </button>
                <span className="playbook-nav-count">
                  0{drillIndex + 1} / 04
                </span>
                <button
                  type="button"
                  className="playbook-nav-btn"
                  onClick={() => {
                    setTempoRunning(false);
                    const next = (drillIndex + 1) % 4;
                    playStepSelect(next);
                    setDrillIndex(next);
                  }}
                >
                  NEXT DRILL ›
                </button>
              </div>
            </article>
          </section>
        )}
      </main>

      <button
        type="button"
        className="wizard-go-bar is-failure-bar"
        onClick={handleStart}
      >
        ☠ START FAILURE RUN ▸▸
      </button>
    </div>
  );
}

import { tracks } from "../../habitforge.mjs";

export type TrackId = "dsa" | "german";
export type ForgeSkinId = "obsidian" | "frostfall" | "solar";

export interface QuestItem {
  id: string;
  trackId: TrackId;
  title: string;
  question: string;
  choices: string[];
  correctIndex: number;
  explanation: string;
  refresherTitle: string;
  refresherSteps: string[];
  warmupTask: string;
}

export type ChallengeStage =
  | {
      kind: "choice";
      prompt: string;
      choices: string[];
      correctIndex: number;
      explanation: string;
    }
  | {
      kind: "sequence";
      prompt: string;
      instruction: string;
      items: string[];
      correctOrder: number[];
      explanation: string;
    };

export interface TopicMasteryEntry {
  tier: number;
  bestCombo: number;
  runs: number;
  lastPracticedDate: string;
  lastPrismState?: "solid" | "rusty" | "faded";
}

export interface DailyContractState {
  date: string;
  completed: string[];
  chestClaimed: boolean;
}

export interface PrismTopicResult {
  id: string;
  name: string;
  state: "solid" | "rusty" | "faded";
  probabilities: {
    solid: number;
    rusty: number;
    faded: number;
  };
  score: number;
  confidence: number;
  refresher: string;
  warmup: string;
}

export interface VoicePlanItem {
  title: string;
  task: string;
}

export interface ForgeState {
  wins: string[];
  scans: number;
  voiceCheckIns: number;
  streak: number;
  examShield: boolean;
  shieldNote: string;
  quickSave5m: boolean;
  demoShowcase: boolean;
  activeTrack: TrackId;
  weeklyMinutes: number;
  lastActiveDate: string;
  dailyDate: string;
  dailyXpByDay: number[];
  prismResults: PrismTopicResult[];
  voicePlan: { goal: string; plan: VoicePlanItem[] } | null;
  voicePlanDone: number[];
  activityLog: Record<string, { quests: number; scans: number }>;
  bonusXp?: number;
  topicMastery?: Record<string, TopicMasteryEntry>;
  dailyContract?: DailyContractState;
  shieldCharges?: number;
  soundEnabled?: boolean;
  activeSkin?: ForgeSkinId;
  bossClears?: TrackId[];
  bestCombo?: number;
  notesReviewedCount?: number;
  quickSavesCount?: number;
}

export const QUEST_BANK: Record<string, QuestItem> = {
  traversal: {
    id: "traversal",
    trackId: "dsa",
    title: "Binary Trees · Traversals",
    question: "A tree has root 4, left child 2 and right child 6. Which order is inorder?",
    choices: ["4, 2, 6", "2, 4, 6", "2, 6, 4"],
    correctIndex: 1,
    explanation: "Inorder visits the left subtree (2), then root (4), then right subtree (6).",
    refresherTitle: "Binary Tree Traversals in 60s",
    refresherSteps: [
      "Inorder (L → Root → R): yields sorted order on a Binary Search Tree.",
      "Preorder (Root → L → R): captures tree structure top-down for cloning.",
      "Postorder (L → R → Root): visits children first—ideal for deleting or evaluating subtrees.",
    ],
    warmupTask: "Draw root 4 with children 2 and 6, then trace all three traversal orders aloud.",
  },
  bst: {
    id: "bst",
    trackId: "dsa",
    title: "Binary Search Trees",
    question: "You are searching for 7 in a BST. Root is 8 and left child is 5. Which moves reach 7?",
    choices: ["Left, then right", "Right, then left", "Left, then left"],
    correctIndex: 0,
    explanation: "7 < 8 goes left to 5; then 7 > 5 goes right to reach 7 in O(log n) average time.",
    refresherTitle: "BST & Pointer Navigation",
    refresherSteps: [
      "Compare target against the current node value at every step.",
      "Target < node moves to left pointer; target > node moves to right pointer.",
      "Balanced trees halve the remaining nodes each step → O(log n) search.",
    ],
    warmupTask: "Trace searching for 7 from root 8 → 5 → 7 and state the worst-case skewed height.",
  },
  graphs: {
    id: "graphs",
    trackId: "dsa",
    title: "BFS & DFS Graph Paths",
    question: "You need the shortest path in an unweighted graph. Which traversal explores layer by layer?",
    choices: ["DFS with recursion", "DFS with a stack", "BFS with a queue"],
    correctIndex: 2,
    explanation: "BFS uses a FIFO queue to explore level by level, guaranteeing minimum edges.",
    refresherTitle: "BFS Queue vs DFS Stack",
    refresherSteps: [
      "BFS uses a Queue (FIFO) and guarantees shortest hop count in unweighted graphs.",
      "DFS uses Recursion or a Stack (LIFO) to dive deep down one branch before backtracking.",
      "Track a visited set in both to prevent infinite cycles.",
    ],
    warmupTask: "Given edges A–B, A–C, B–D, write out BFS visit order starting at A.",
  },
  greetings: {
    id: "greetings",
    trackId: "german",
    title: "German Greetings",
    question: "Which greeting means good morning?",
    choices: ["Tschüss", "Guten Morgen", "Gute Nacht"],
    correctIndex: 1,
    explanation: "Guten Morgen means good morning. Tschüss is casual goodbye.",
    refresherTitle: "Everyday German Greetings",
    refresherSteps: [
      "Hallo / Guten Tag — friendly hello / formal good day.",
      "Guten Morgen — morning greeting until roughly 11 AM.",
      "Tschüss (casual) vs Auf Wiedersehen (formal) for goodbye.",
    ],
    warmupTask: "Say Hallo, Guten Morgen, and Tschüss aloud three times.",
  },
  introductions: {
    id: "introductions",
    trackId: "german",
    title: "German Introductions",
    question: "Which sentence tells someone you are from Chennai?",
    choices: ["Ich komme aus Chennai.", "Ich heiße Chennai.", "Guten Tag, Chennai."],
    correctIndex: 0,
    explanation: "Use 'Ich komme aus [city]' to say where you come from; 'Ich heiße' gives your name.",
    refresherTitle: "Introducing Yourself in German",
    refresherSteps: [
      "Name: 'Ich heiße Mia.' or 'Ich bin Mia.'",
      "Origin: 'Ich komme aus Chennai.'",
      "Polite question: 'Woher kommen Sie?' (Where are you from?)",
    ],
    warmupTask: "Speak two complete sentences introducing your name and city in German.",
  },
  numbers: {
    id: "numbers",
    trackId: "german",
    title: "German Numbers 1–5",
    question: "Complete the sequence: Eins, zwei, drei, …",
    choices: ["fünf", "sechs", "vier"],
    correctIndex: 2,
    explanation: "Eins (1), zwei (2), drei (3), vier (4), fünf (5).",
    refresherTitle: "Counting Eins to Fünf",
    refresherSteps: [
      "1: eins, 2: zwei, 3: drei.",
      "4: vier (sounds like 'fear'), 5: fünf.",
      "Practice counting backward: fünf, vier, drei, zwei, eins.",
    ],
    warmupTask: "Count 1 to 5 in German twice without looking at notes.",
  },
};

export const TOPIC_CHALLENGES: Record<string, ChallengeStage[]> = {
  traversal: [
    {
      kind: "choice",
      prompt: QUEST_BANK.traversal.question,
      choices: QUEST_BANK.traversal.choices,
      correctIndex: QUEST_BANK.traversal.correctIndex,
      explanation: QUEST_BANK.traversal.explanation,
    },
    {
      kind: "sequence",
      prompt: "Trace Postorder traversal on root 4 (left 2, right 6).",
      instruction: "Tap the nodes in Postorder visit order (Left → Right → Root).",
      items: ["Root 4", "Left 2", "Right 6"],
      correctOrder: [1, 2, 0],
      explanation: "Postorder visits both children (2, then 6) before returning to root 4.",
    },
    {
      kind: "choice",
      prompt: "Which traversal creates an exact structural copy of a tree from the top down?",
      choices: ["Preorder (Root, L, R)", "Inorder (L, Root, R)", "Postorder (L, R, Root)"],
      correctIndex: 0,
      explanation: "Preorder visits each root before its subtrees, making top-down reconstruction trivial.",
    },
  ],
  bst: [
    {
      kind: "choice",
      prompt: QUEST_BANK.bst.question,
      choices: QUEST_BANK.bst.choices,
      correctIndex: QUEST_BANK.bst.correctIndex,
      explanation: QUEST_BANK.bst.explanation,
    },
    {
      kind: "sequence",
      prompt: "Order the decisions to find 7 in a BST rooted at 8 (left child 5).",
      instruction: "Tap the comparison steps from root to target.",
      items: ["7 > 5 → go right", "7 < 8 → go left", "Match 7!"],
      correctOrder: [1, 0, 2],
      explanation: "Start at root 8 (go left to 5), then compare with 5 (go right to 7).",
    },
    {
      kind: "choice",
      prompt: "If nodes are inserted in sorted order 1, 2, 3, 4 into an unbalanced BST, search degrades to:",
      choices: ["O(1)", "O(log n)", "O(n)"],
      correctIndex: 2,
      explanation: "Sorted inserts create a skewed chain of height n, resulting in O(n) search.",
    },
  ],
  graphs: [
    {
      kind: "choice",
      prompt: QUEST_BANK.graphs.question,
      choices: QUEST_BANK.graphs.choices,
      correctIndex: QUEST_BANK.graphs.correctIndex,
      explanation: QUEST_BANK.graphs.explanation,
    },
    {
      kind: "sequence",
      prompt: "Graph edges: A–B, A–C, B–D. Trace BFS starting at A (neighbors sorted alphabetically).",
      instruction: "Tap the nodes in Breadth-First visit order.",
      items: ["D", "B", "A", "C"],
      correctOrder: [2, 1, 3, 0],
      explanation: "BFS visits start A, then distance-1 neighbors B and C, then distance-2 node D.",
    },
    {
      kind: "choice",
      prompt: "Why do both BFS and DFS maintain a visited set on general graphs?",
      choices: [
        "To keep nodes sorted",
        "To avoid infinite loops on cycles",
        "To turn recursion into O(1) space",
      ],
      correctIndex: 1,
      explanation: "Cyclic graphs will revisit nodes endlessly without tracking what has already been seen.",
    },
  ],
  greetings: [
    {
      kind: "choice",
      prompt: QUEST_BANK.greetings.question,
      choices: QUEST_BANK.greetings.choices,
      correctIndex: QUEST_BANK.greetings.correctIndex,
      explanation: QUEST_BANK.greetings.explanation,
    },
    {
      kind: "sequence",
      prompt: "Order a polite German day from morning greeting to casual goodbye.",
      instruction: "Tap morning → daytime → goodbye.",
      items: ["Tschüss", "Guten Tag", "Guten Morgen"],
      correctOrder: [2, 1, 0],
      explanation: "Guten Morgen (morning) → Guten Tag (good day) → Tschüss (bye!).",
    },
    {
      kind: "choice",
      prompt: "You are leaving a formal job interview in Berlin. Which farewell fits best?",
      choices: ["Auf Wiedersehen", "Guten Morgen", "Hallo"],
      correctIndex: 0,
      explanation: "Auf Wiedersehen is polite and formal; Tschüss is for friends and family.",
    },
  ],
  introductions: [
    {
      kind: "choice",
      prompt: QUEST_BANK.introductions.question,
      choices: QUEST_BANK.introductions.choices,
      correctIndex: QUEST_BANK.introductions.correctIndex,
      explanation: QUEST_BANK.introductions.explanation,
    },
    {
      kind: "sequence",
      prompt: "Build the German sentence: 'I come from Chennai.'",
      instruction: "Tap the words in grammatical order.",
      items: ["Chennai", "komme", "Ich", "aus"],
      correctOrder: [2, 1, 3, 0],
      explanation: "Ich (I) + komme (come) + aus (from) + Chennai.",
    },
    {
      kind: "choice",
      prompt: "How do you politely ask a stranger where they are from?",
      choices: ["Wie heißt du?", "Woher kommen Sie?", "Guten Abend!"],
      correctIndex: 1,
      explanation: "Woher kommen Sie? uses the formal 'Sie' to ask where someone comes from.",
    },
  ],
  numbers: [
    {
      kind: "choice",
      prompt: QUEST_BANK.numbers.question,
      choices: QUEST_BANK.numbers.choices,
      correctIndex: QUEST_BANK.numbers.correctIndex,
      explanation: QUEST_BANK.numbers.explanation,
    },
    {
      kind: "sequence",
      prompt: "Arrange German numbers from 1 to 5 in ascending order.",
      instruction: "Tap eins through fünf.",
      items: ["drei", "fünf", "eins", "vier", "zwei"],
      correctOrder: [2, 4, 0, 3, 1],
      explanation: "1 eins, 2 zwei, 3 drei, 4 vier, 5 fünf.",
    },
    {
      kind: "choice",
      prompt: "What is 'zwei + drei' in German?",
      choices: ["vier", "fünf", "eins"],
      correctIndex: 1,
      explanation: "2 (zwei) + 3 (drei) = 5 (fünf).",
    },
  ],
};

export const BOSS_GAUNTLETS: Record<
  TrackId,
  { title: string; subtitle: string; badge: string; stages: ChallengeStage[] }
> = {
  dsa: {
    title: "Ember Citadel · DSA Boss Trial",
    subtitle: "Clear 4 rapid trials across Trees, BSTs, and Graphs to claim the DSA Crown.",
    badge: "DSA BOSS GAUNTLET",
    stages: [
      TOPIC_CHALLENGES.traversal[1],
      TOPIC_CHALLENGES.bst[2],
      TOPIC_CHALLENGES.graphs[1],
      {
        kind: "choice",
        prompt: "Final Boss: Which combination gives sorted keys from a BST and shortest unweighted hops?",
        choices: [
          "Inorder traversal + BFS queue",
          "Preorder traversal + DFS stack",
          "Postorder traversal + BFS queue",
        ],
        correctIndex: 0,
        explanation: "Inorder yields sorted BST keys, while BFS with a queue finds shortest unweighted paths.",
      },
    ],
  },
  german: {
    title: "Frostfall Gate · German Boss Trial",
    subtitle: "Chain greetings, introductions, and numbers under pressure to claim the German Crown.",
    badge: "GERMAN BOSS GAUNTLET",
    stages: [
      TOPIC_CHALLENGES.greetings[2],
      TOPIC_CHALLENGES.introductions[1],
      TOPIC_CHALLENGES.numbers[1],
      {
        kind: "choice",
        prompt: "Final Boss: Complete 'Guten Morgen, ich ____ Leo und komme ____ Berlin.'",
        choices: ["komme / heiße", "heiße / aus", "aus / vier"],
        correctIndex: 1,
        explanation: "'Ich heiße Leo und komme aus Berlin' — My name is Leo and I come from Berlin.",
      },
    ],
  },
};

export const FORGE_RANKS = [
  { level: 1, minXp: 0, title: "Apprentice Spark" },
  { level: 2, minXp: 100, title: "Ember Keeper" },
  { level: 3, minXp: 250, title: "Recall Smith" },
  { level: 4, minXp: 450, title: "Streak Warden" },
  { level: 5, minXp: 700, title: "Comeback Vanguard" },
  { level: 6, minXp: 1000, title: "Grand Forgemaster" },
] as const;

export const FORGE_SKINS: Array<{
  id: ForgeSkinId;
  name: string;
  unlockLevel: number;
  desc: string;
  swatch: string;
}> = [
  {
    id: "obsidian",
    name: "Obsidian Ember",
    unlockLevel: 1,
    desc: "Classic dark forge with violet & lime glow",
    swatch: "from-[#A78BFA] to-[#D9FA6D]",
  },
  {
    id: "frostfall",
    name: "Frostfall Horizon",
    unlockLevel: 3,
    desc: "Unlocks at Lv. 3 · Glacial cyan & sapphire aura",
    swatch: "from-[#38BDF8] to-[#818CF8]",
  },
  {
    id: "solar",
    name: "Solar Apex",
    unlockLevel: 5,
    desc: "Unlocks at Lv. 5 · Molten amber & rose prism",
    swatch: "from-[#FBBF24] to-[#FB7185]",
  },
];

export const DAILY_MISSIONS = [
  {
    id: "spark",
    label: "Complete 1 quest run or study deck",
    shortLabel: "Spark Practice",
  },
  {
    id: "combo",
    label: "Hit a 2× combo streak in any mode",
    shortLabel: "Chain 2× Combo",
  },
  {
    id: "reforge",
    label: "Reforge recall, scan, or 5m Quick Save",
    shortLabel: "Comeback Action",
  },
] as const;

export function getLevelInfo(xp: number) {
  let rankIdx = 0;
  for (let i = 0; i < FORGE_RANKS.length; i++) {
    if (xp >= FORGE_RANKS[i].minXp) rankIdx = i;
  }
  const current = FORGE_RANKS[rankIdx];
  const next = FORGE_RANKS[rankIdx + 1];
  if (!next) {
    const extraLevels = Math.floor((xp - current.minXp) / 350);
    const level = current.level + extraLevels;
    const floor = current.minXp + extraLevels * 350;
    const span = 350;
    const xpInLevel = xp - floor;
    return {
      level,
      title: current.title,
      xpInLevel,
      levelSpan: span,
      xpToNext: span - xpInLevel,
      pct: Math.min(100, Math.round((xpInLevel / span) * 100)),
      nextTitle: "Legend Tier " + (level + 1),
    };
  }
  const span = next.minXp - current.minXp;
  const xpInLevel = xp - current.minXp;
  return {
    level: current.level,
    title: current.title,
    xpInLevel,
    levelSpan: span,
    xpToNext: next.minXp - xp,
    pct: Math.min(100, Math.round((xpInLevel / span) * 100)),
    nextTitle: next.title,
  };
}

export const DEMO_SHOWCASE_METRICS = {
  streak: 12,
  streakDelta: "+5%",
  xp: 1920,
  xpDelta: "+12%",
  dsaPct: 71,
  germanPct: 32,
  solidPct: 92,
  rustyPct: 64,
  fadedPct: 28,
  shieldedPct: 14,
  weeklyDurationLabel: "14h 20m",
  focusedShare: 62,
  comebackShare: 24,
  shieldedShare: 14,
  weekDays: [
    { day: "Sun", xp: 139, tone: "lime" as const, shielded: false },
    { day: "Mon", xp: 98, tone: "lime" as const, shielded: false },
    { day: "Tue", xp: 32, tone: "pink" as const, shielded: false },
    { day: "Wed", xp: 32, tone: "pink" as const, shielded: false },
    { day: "Thu", xp: 0, tone: "shield" as const, shielded: true },
    { day: "Fri", xp: 0, tone: "empty" as const, shielded: false },
    { day: "Sat", xp: 0, tone: "empty" as const, shielded: false },
  ],
};

export function todayIsoDate(now = new Date()): string {
  return now.toLocaleDateString("en-CA");
}

export function createInitialState(date = todayIsoDate()): ForgeState {
  return {
    wins: [],
    scans: 0,
    voiceCheckIns: 0,
    streak: 0,
    examShield: false,
    shieldNote: "",
    quickSave5m: false,
    demoShowcase: false,
    activeTrack: "dsa",
    weeklyMinutes: 0,
    lastActiveDate: "",
    dailyDate: date,
    dailyXpByDay: [0, 0, 0, 0, 0, 0, 0],
    prismResults: [],
    voicePlan: null,
    voicePlanDone: [],
    activityLog: {},
    bonusXp: 0,
    topicMastery: {},
    dailyContract: { date, completed: [], chestClaimed: false },
    shieldCharges: 1,
    soundEnabled: true,
    activeSkin: "obsidian",
    bossClears: [],
    bestCombo: 0,
    notesReviewedCount: 0,
    quickSavesCount: 0,
  };
}

export function getDailyContract(state: ForgeState, date = todayIsoDate()): DailyContractState {
  if (state.dailyContract?.date === date) {
    return {
      date,
      completed: Array.isArray(state.dailyContract.completed) ? state.dailyContract.completed : [],
      chestClaimed: !!state.dailyContract.chestClaimed,
    };
  }
  return { date, completed: [], chestClaimed: false };
}

function addContractStep(contract: DailyContractState, stepId: string): DailyContractState {
  if (contract.completed.includes(stepId)) return contract;
  return { ...contract, completed: [...contract.completed, stepId] };
}

export function syncDailyWindow(state: ForgeState, date = todayIsoDate()): ForgeState {
  const contract = getDailyContract(state, date);
  if (state.dailyDate === date) {
    return state.dailyContract?.date === date ? state : { ...state, dailyContract: contract };
  }
  let nextStreak = state.streak || 0;
  if (!state.examShield && state.lastActiveDate) {
    const prev = new Date(`${state.lastActiveDate}T00:00:00`);
    const curr = new Date(`${date}T00:00:00`);
    const daysApart = Math.round((curr.getTime() - prev.getTime()) / 86400000);
    if (daysApart > 1) {
      nextStreak = 0;
    }
  }
  return {
    ...state,
    streak: nextStreak,
    dailyXpByDay:
      new Date(date + "T12:00:00").getDay() <= new Date(state.dailyDate + "T12:00:00").getDay() ||
      Date.parse(date) - Date.parse(state.dailyDate) >= 7 * 86400000
        ? Array(7).fill(0)
        : state.dailyXpByDay,
    dailyDate: date,
    dailyContract: contract,
  };
}

function nextStreakValue(synced: ForgeState, date: string): number {
  const shouldIncrementStreak =
    synced.lastActiveDate !== date &&
    (synced.examShield ||
      Math.round(
        (new Date(`${date}T00:00:00`).getTime() -
          new Date(`${synced.lastActiveDate}T00:00:00`).getTime()) /
          86400000
      ) === 1);
  return Math.max(1, synced.streak + Number(shouldIncrementStreak));
}

export function applyQuestCompletion(
  state: ForgeState,
  topicId: string,
  xpBonus = 30,
  now = new Date()
): ForgeState {
  const date = todayIsoDate(now);
  const synced = syncDailyWindow(state, date);
  const freshWin = !synced.wins.includes(topicId);
  const wins = freshWin ? [...synced.wins, topicId] : synced.wins;
  const dayIdx = now.getDay();
  const dailyXpByDay = [...synced.dailyXpByDay];
  if (freshWin) {
    dailyXpByDay[dayIdx] = (dailyXpByDay[dayIdx] || 0) + xpBonus;
  }
  const streak = nextStreakValue(synced, date);

  return {
    ...synced,
    wins,
    activityLog: recordActivity(synced, date, "quests"),
    weeklyMinutes: synced.weeklyMinutes + (synced.quickSave5m ? 5 : 15),
    streak,
    lastActiveDate: date,
    dailyXpByDay,
  };
}

export function getTopicHeat(
  state: ForgeState,
  topicId: string,
  now = new Date()
): {
  heat: number;
  tier: number;
  status: "unforged" | "cold" | "cooling" | "hot";
  label: string;
  needsReforge: boolean;
} {
  const entry = state.topicMastery?.[topicId];
  const won = state.wins.includes(topicId);
  const prismMatch = state.prismResults.find((r) => r.id === topicId);

  if (!won && !entry && !prismMatch) {
    return { heat: 0, tier: 0, status: "unforged", label: "Unforged", needsReforge: false };
  }

  let heat = won || entry ? 100 : 50;
  const lastDate = entry?.lastPracticedDate || state.lastActiveDate;
  if (lastDate && !state.examShield) {
    const todayStr = todayIsoDate(now);
    const daysApart = Math.max(
      0,
      Math.round(
        (new Date(`${todayStr}T00:00:00`).getTime() - new Date(`${lastDate}T00:00:00`).getTime()) /
          86400000
      )
    );
    heat = Math.max(15, heat - daysApart * 15);
  }

  const prismState = prismMatch?.state || entry?.lastPrismState;
  if (prismState === "faded") heat = Math.min(heat, 18);
  else if (prismState === "rusty") heat = Math.min(heat, 48);

  const tier = entry?.tier ?? (won ? 1 : 0);
  if (heat < 35) {
    return { heat, tier, status: "cold", label: "Cold · 2× Reforge", needsReforge: true };
  }
  if (heat < 70) {
    return { heat, tier, status: "cooling", label: "Cooling · 2× Reforge", needsReforge: true };
  }
  return { heat, tier, status: "hot", label: tier >= 3 ? "Masterforged" : "Hot", needsReforge: false };
}

export function applyReforgeRound(
  state: ForgeState,
  payload: {
    topicId: string;
    combo: number;
    firstTryClears: number;
    totalStages: number;
    wasQuickSprint?: boolean;
    now?: Date;
  }
): {
  state: ForgeState;
  xpEarned: number;
  reforged: boolean;
  leveledUp: boolean;
  newLevel: number;
} {
  const now = payload.now || new Date();
  const date = todayIsoDate(now);
  const prevXp = computeLiveXp(state);
  const prevLevel = getLevelInfo(prevXp).level;
  const preHeat = getTopicHeat(state, payload.topicId, now);
  const wasCooling = preHeat.needsReforge;

  const isFresh = !state.wins.includes(payload.topicId);
  const afterQuest = applyQuestCompletion(state, payload.topicId, 30, now);

  const comboBonus = payload.combo >= 2 ? payload.combo * 5 : 0;
  const masteryBonus = payload.firstTryClears * 10;
  const reforgeBonus = wasCooling ? 25 : 0;
  const sprintBonus = payload.wasQuickSprint ? 15 : 0;
  const extraXp = comboBonus + masteryBonus + reforgeBonus + sprintBonus;

  const dayIdx = now.getDay();
  const dailyXpByDay = [...afterQuest.dailyXpByDay];
  dailyXpByDay[dayIdx] = (dailyXpByDay[dayIdx] || 0) + extraXp;

  const prevEntry = afterQuest.topicMastery?.[payload.topicId];
  const perfectRun = payload.firstTryClears >= payload.totalStages;
  const nextTier = Math.min(3, Math.max(prevEntry?.tier || 1, perfectRun ? (prevEntry?.tier || 1) + 1 : 1));

  let contract = addContractStep(getDailyContract(afterQuest, date), "spark");
  if (payload.combo >= 2) contract = addContractStep(contract, "combo");
  if (wasCooling || payload.wasQuickSprint) contract = addContractStep(contract, "reforge");

  // Grant +1 Exam Shield charge whenever crossing a 3-day streak milestone
  const earnedStreakShield =
    afterQuest.streak > (state.streak || 0) && afterQuest.streak % 3 === 0 ? 1 : 0;

  const updatedState: ForgeState = {
    ...afterQuest,
    dailyXpByDay,
    bonusXp: (afterQuest.bonusXp || 0) + extraXp,
    bestCombo: Math.max(afterQuest.bestCombo || 0, payload.combo),
    quickSavesCount: (afterQuest.quickSavesCount || 0) + (payload.wasQuickSprint ? 1 : 0),
    shieldCharges: (afterQuest.shieldCharges ?? 1) + earnedStreakShield,
    dailyContract: contract,
    topicMastery: {
      ...(afterQuest.topicMastery || {}),
      [payload.topicId]: {
        tier: nextTier,
        bestCombo: Math.max(prevEntry?.bestCombo || 0, payload.combo),
        runs: (prevEntry?.runs || 0) + 1,
        lastPracticedDate: date,
        lastPrismState: "solid",
      },
    },
  };

  const nextLevel = getLevelInfo(computeLiveXp(updatedState)).level;
  return {
    state: updatedState,
    xpEarned: (isFresh ? 30 : 0) + extraXp,
    reforged: wasCooling,
    leveledUp: nextLevel > prevLevel,
    newLevel: nextLevel,
  };
}

export function applyNotesSession(
  state: ForgeState,
  payload: { masteredCount: number; maxCombo: number; deckCompleted: boolean },
  now = new Date()
): { state: ForgeState; xpEarned: number; leveledUp: boolean; newLevel: number } {
  const date = todayIsoDate(now);
  const synced = syncDailyWindow(state, date);
  const prevLevel = getLevelInfo(computeLiveXp(synced)).level;

  const xpEarned = payload.masteredCount * 5 + (payload.deckCompleted ? 15 : 0);
  if (xpEarned <= 0) {
    return { state: synced, xpEarned: 0, leveledUp: false, newLevel: prevLevel };
  }

  const dayIdx = now.getDay();
  const dailyXpByDay = [...synced.dailyXpByDay];
  dailyXpByDay[dayIdx] = (dailyXpByDay[dayIdx] || 0) + xpEarned;

  let contract = addContractStep(getDailyContract(synced, date), "spark");
  if (payload.maxCombo >= 2) contract = addContractStep(contract, "combo");

  const nextState: ForgeState = {
    ...synced,
    streak: nextStreakValue(synced, date),
    lastActiveDate: date,
    weeklyMinutes: synced.weeklyMinutes + 5,
    activityLog: recordActivity(synced, date, "quests"),
    dailyXpByDay,
    bonusXp: (synced.bonusXp || 0) + xpEarned,
    bestCombo: Math.max(synced.bestCombo || 0, payload.maxCombo),
    notesReviewedCount: (synced.notesReviewedCount || 0) + payload.masteredCount,
    dailyContract: contract,
  };
  const newLevel = getLevelInfo(computeLiveXp(nextState)).level;
  return { state: nextState, xpEarned, leveledUp: newLevel > prevLevel, newLevel };
}

export function applyBossClear(
  state: ForgeState,
  trackId: TrackId,
  payload: { combo: number },
  now = new Date()
): { state: ForgeState; xpEarned: number; firstCrown: boolean; leveledUp: boolean; newLevel: number } {
  const date = todayIsoDate(now);
  const synced = syncDailyWindow(state, date);
  const prevLevel = getLevelInfo(computeLiveXp(synced)).level;

  const existing = synced.bossClears || [];
  const firstCrown = !existing.includes(trackId);
  const xpEarned = (firstCrown ? 60 : 25) + payload.combo * 5;

  const dayIdx = now.getDay();
  const dailyXpByDay = [...synced.dailyXpByDay];
  dailyXpByDay[dayIdx] = (dailyXpByDay[dayIdx] || 0) + xpEarned;

  let contract = addContractStep(getDailyContract(synced, date), "spark");
  contract = addContractStep(contract, "reforge");
  if (payload.combo >= 2) contract = addContractStep(contract, "combo");

  const nextState: ForgeState = {
    ...synced,
    streak: nextStreakValue(synced, date),
    lastActiveDate: date,
    weeklyMinutes: synced.weeklyMinutes + 10,
    activityLog: recordActivity(synced, date, "quests"),
    dailyXpByDay,
    bonusXp: (synced.bonusXp || 0) + xpEarned,
    bestCombo: Math.max(synced.bestCombo || 0, payload.combo),
    bossClears: firstCrown ? [...existing, trackId] : existing,
    dailyContract: contract,
  };
  const newLevel = getLevelInfo(computeLiveXp(nextState)).level;
  return { state: nextState, xpEarned, firstCrown, leveledUp: newLevel > prevLevel, newLevel };
}

export function claimDailyChest(
  state: ForgeState,
  now = new Date()
): { state: ForgeState; claimed: boolean; xpEarned: number; leveledUp: boolean; newLevel: number } {
  const date = todayIsoDate(now);
  const synced = syncDailyWindow(state, date);
  const prevLevel = getLevelInfo(computeLiveXp(synced)).level;
  const contract = getDailyContract(synced, date);
  const ready = DAILY_MISSIONS.every((m) => contract.completed.includes(m.id)) && !contract.chestClaimed;
  if (!ready) {
    return { state: synced, claimed: false, xpEarned: 0, leveledUp: false, newLevel: prevLevel };
  }

  const xpEarned = 50;
  const dayIdx = now.getDay();
  const dailyXpByDay = [...synced.dailyXpByDay];
  dailyXpByDay[dayIdx] = (dailyXpByDay[dayIdx] || 0) + xpEarned;

  const nextState: ForgeState = {
    ...synced,
    dailyXpByDay,
    bonusXp: (synced.bonusXp || 0) + xpEarned,
    shieldCharges: (synced.shieldCharges ?? 1) + 1,
    dailyContract: { ...contract, chestClaimed: true },
  };
  const newLevel = getLevelInfo(computeLiveXp(nextState)).level;
  return { state: nextState, claimed: true, xpEarned, leveledUp: newLevel > prevLevel, newLevel };
}

export function applyPrismResults(
  state: ForgeState,
  results: PrismTopicResult[],
  isSample: boolean,
  now = new Date()
): ForgeState {
  const date = todayIsoDate(now);
  if (isSample) return state;
  const synced = syncDailyWindow(state, date);
  const dayIdx = now.getDay();
  const dailyXpByDay = [...synced.dailyXpByDay];
  dailyXpByDay[dayIdx] = (dailyXpByDay[dayIdx] || 0) + 20;

  const nextMastery = { ...(synced.topicMastery || {}) };
  for (const r of results) {
    const prev = nextMastery[r.id];
    nextMastery[r.id] = {
      tier: prev?.tier ?? (synced.wins.includes(r.id) ? 1 : 0),
      bestCombo: prev?.bestCombo ?? 0,
      runs: prev?.runs ?? 0,
      lastPracticedDate: prev?.lastPracticedDate ?? date,
      lastPrismState: r.state,
    };
  }

  const contract = addContractStep(getDailyContract(synced, date), "reforge");

  return {
    ...synced,
    streak: Math.max(1, synced.streak + Number(synced.lastActiveDate !== date)),
    scans: synced.scans + 1,
    activityLog: recordActivity(synced, date, "scans"),
    prismResults: results,
    weeklyMinutes: synced.weeklyMinutes + 5,
    lastActiveDate: date,
    dailyXpByDay,
    topicMastery: nextMastery,
    dailyContract: contract,
  };
}

function recordActivity(state: ForgeState, date: string, key: "quests" | "scans") {
  const log = { ...state.activityLog };
  const item = log[date] || { quests: 0, scans: 0 };
  log[date] = { ...item, [key]: item[key] + 1 };
  return Object.fromEntries(
    Object.entries(log)
      .sort(([a], [b]) => b.localeCompare(a))
      .slice(0, 31)
  );
}

export function weeklyActivity(state: ForgeState, now = new Date()) {
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(now);
    date.setDate(date.getDate() - index);
    return todayIsoDate(date);
  });
  const counts = days.map((day) => state.activityLog?.[day] || { quests: 0, scans: 0 });
  return {
    activeDays: counts.filter((x) => x.quests + x.scans > 0).length,
    quests: counts.reduce((s, x) => s + x.quests, 0),
    scans: counts.reduce((s, x) => s + x.scans, 0),
    shield: state.examShield,
  };
}

export function toggleExamShieldState(state: ForgeState, note?: string): ForgeState {
  const nextShield = !state.examShield;
  const currentCharges = state.shieldCharges ?? 1;
  const nextCharges = nextShield ? Math.max(0, currentCharges - 1) : currentCharges;
  return {
    ...state,
    examShield: nextShield,
    shieldCharges: nextCharges,
    shieldNote: note !== undefined ? note.trim() : state.shieldNote,
  };
}

export function computeLiveXp(state: ForgeState): number {
  return (
    state.wins.length * 30 +
    state.scans * 20 +
    state.voiceCheckIns * 25 +
    state.voicePlanDone.length * 10 +
    (state.bonusXp || 0)
  );
}

export function getEarnedBadges(state: ForgeState) {
  return [
    { name: "First Spark", desc: "Clear your first quest", won: state.wins.length > 0 },
    {
      name: "DSA Explorer",
      desc: "Clear all 3 DSA topics",
      won: ["traversal", "bst", "graphs"].every((id) => state.wins.includes(id)),
    },
    {
      name: "German Voice",
      desc: "Clear all 3 German topics",
      won: ["greetings", "introductions", "numbers"].every((id) => state.wins.includes(id)),
    },
    { name: "Prism Calibrated", desc: "Complete a live Sarvam Prism scan", won: state.scans > 0 },
    { name: "Shield Bearer", desc: "Protect a streak with Exam Shield", won: state.examShield },
    { name: "Combo Smith", desc: "Hit a 3× answer streak in any run", won: (state.bestCombo || 0) >= 3 },
    { name: "Deck Master", desc: "Master 5+ cards in My Study Cards", won: (state.notesReviewedCount || 0) >= 5 },
    { name: "Boss Conqueror", desc: "Defeat a Track Boss Gauntlet", won: (state.bossClears?.length || 0) > 0 },
  ];
}

export interface DuelChallenge {
  challenger: string;
  track: TrackId;
  xp: number;
  level: number;
  bestCombo: number;
  bossCleared: boolean;
}

export function encodeDuelChallenge(challenge: DuelChallenge): string {
  const json = JSON.stringify(challenge);
  if (typeof btoa === "function") {
    return btoa(unescape(encodeURIComponent(json))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  return Buffer.from(json, "utf8").toString("base64url");
}

export function decodeDuelChallenge(token: string): DuelChallenge | null {
  try {
    const clean = token.trim().replace(/^.*duel=/, "").split("&")[0];
    if (!clean || clean.length > 512) return null;
    const b64 = clean.replace(/-/g, "+").replace(/_/g, "/");
    const json =
      typeof atob === "function"
        ? decodeURIComponent(escape(atob(b64)))
        : Buffer.from(clean, "base64url").toString("utf8");
    const parsed = JSON.parse(json) as Partial<DuelChallenge>;
    if (
      typeof parsed.challenger !== "string" ||
      (parsed.track !== "dsa" && parsed.track !== "german") ||
      typeof parsed.xp !== "number" ||
      !Number.isFinite(parsed.xp) ||
      typeof parsed.level !== "number" ||
      !Number.isFinite(parsed.level)
    ) {
      return null;
    }
    return {
      challenger: parsed.challenger.slice(0, 32),
      track: parsed.track,
      xp: Math.max(0, Math.round(parsed.xp)),
      level: Math.max(1, Math.round(parsed.level)),
      bestCombo: Math.max(0, Math.round(parsed.bestCombo || 0)),
      bossCleared: !!parsed.bossCleared,
    };
  } catch {
    return null;
  }
}

export function computeDashboardMetrics(state: ForgeState, now = new Date()) {
  if (state.demoShowcase) {
    return {
      isDemo: true,
      ...DEMO_SHOWCASE_METRICS,
      hasShieldOnThu: true,
    };
  }

  const liveXp = computeLiveXp(state);
  const levelInfo = getLevelInfo(liveXp);
  const dsaIds = tracks.dsa.topics.map((t) => t.id);
  const germanIds = tracks.german.topics.map((t) => t.id);
  const dsaPct = Math.round(
    (dsaIds.filter((id) => state.wins.includes(id)).length / dsaIds.length) * 100
  );
  const germanPct = Math.round(
    (germanIds.filter((id) => state.wins.includes(id)).length / germanIds.length) * 100
  );

  let solidPct = 0;
  let rustyPct = 0;
  let fadedPct = 0;
  if (state.prismResults.length > 0) {
    const n = state.prismResults.length;
    solidPct = Math.round(
      (state.prismResults.reduce((acc, r) => acc + r.probabilities.solid, 0) / n) * 100
    );
    rustyPct = Math.round(
      (state.prismResults.reduce((acc, r) => acc + r.probabilities.rusty, 0) / n) * 100
    );
    fadedPct = Math.round(
      (state.prismResults.reduce((acc, r) => acc + r.probabilities.faded, 0) / n) * 100
    );
  }

  const shieldedPct = 0;
  const labels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const todayIdx = now.getDay();
  const weekDays = labels.map((day, idx) => {
    const xp = state.dailyXpByDay[idx] || 0;
    const isShieldedDay = state.examShield && idx === todayIdx;
    const tone: "lime" | "pink" | "shield" | "empty" = isShieldedDay
      ? "shield"
      : xp >= 30
        ? "lime"
        : xp > 0
          ? "pink"
          : "empty";
    return { day, xp, tone, shielded: isShieldedDay };
  });

  const week = weeklyActivity(state, now);
  const weeklyDurationLabel = week.activeDays + (week.activeDays === 1 ? " day" : " days");
  const total = week.quests + week.scans;
  const comebackShare = total ? Math.round((100 * week.scans) / total) : 0;
  const focusedShare = total ? 100 - comebackShare : 0;
  const shieldedShare = 0;

  return {
    isDemo: false,
    streak: state.streak || 0,
    streakDelta: state.examShield ? "Shielded" : state.lastActiveDate === todayIsoDate(now) ? "Today" : "Start",
    xp: liveXp,
    xpDelta: "Lv. " + levelInfo.level,
    dsaPct,
    germanPct,
    solidPct,
    rustyPct,
    fadedPct,
    shieldedPct,
    weeklyDurationLabel,
    focusedShare,
    comebackShare,
    shieldedShare,
    weekDays,
    hasShieldOnThu: state.examShield,
  };
}

export function nextPractice(track: TrackId, wins: string[], after?: string) {
  const list = Object.values(QUEST_BANK).filter((q) => q.trackId === track);
  const start = list.findIndex((q) => q.id === after) + 1;
  const ordered = list.slice(start).concat(list.slice(0, start));
  return ordered.find((q) => !wins.includes(q.id)) || ordered[0];
}

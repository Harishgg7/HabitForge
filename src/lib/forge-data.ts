import { tracks } from "../../habitforge.mjs";

export type TrackId = "dsa" | "german";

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
  activityLog: Record<string, {quests:number; scans:number}>;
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
  };
}

export function syncDailyWindow(state: ForgeState, date = todayIsoDate()): ForgeState {
  if (state.dailyDate === date) return state;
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
    dailyXpByDay: new Date(date+"T12:00:00").getDay() <= new Date(state.dailyDate+"T12:00:00").getDay() ||
      Date.parse(date)-Date.parse(state.dailyDate) >= 7*86400000 ? Array(7).fill(0) : state.dailyXpByDay,
    dailyDate: date,
  };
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
  const shouldIncrementStreak =
    synced.lastActiveDate !== date &&
    (synced.examShield ||
      Math.round(
        (new Date(`${date}T00:00:00`).getTime() -
          new Date(`${synced.lastActiveDate}T00:00:00`).getTime()) /
          86400000
      ) === 1);

  return {
    ...synced,
    wins,
    activityLog: recordActivity(synced, date, "quests"),
    weeklyMinutes: synced.weeklyMinutes + (synced.quickSave5m ? 5 : 15),
    streak: Math.max(1, synced.streak + Number(shouldIncrementStreak)),
    lastActiveDate: date,
    dailyXpByDay,
  };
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
  return {
    ...synced,
    streak: Math.max(1, synced.streak + Number(synced.lastActiveDate !== date)),
    scans: synced.scans + 1,
    activityLog: recordActivity(synced, date, "scans"),
    prismResults: results,
    weeklyMinutes: synced.weeklyMinutes + 5,
    lastActiveDate: date,
    dailyXpByDay,
  };
}

function recordActivity(state: ForgeState, date: string, key: "quests" | "scans") {
  const log = {...state.activityLog};
  const item = log[date] || {quests:0, scans:0};
  log[date] = {...item, [key]:item[key]+1};
  return Object.fromEntries(Object.entries(log).sort(([a],[b])=>b.localeCompare(a)).slice(0, 31));
}

export function weeklyActivity(state: ForgeState, now = new Date()) {
  const days = Array.from({length:7}, (_,index)=>{const date=new Date(now); date.setDate(date.getDate()-index); return todayIsoDate(date);});
  const counts = days.map(day=>state.activityLog?.[day] || {quests:0, scans:0});
  return {activeDays:counts.filter(x=>x.quests+x.scans>0).length, quests:counts.reduce((s,x)=>s+x.quests,0), scans:counts.reduce((s,x)=>s+x.scans,0), shield:state.examShield};
}

export function toggleExamShieldState(state: ForgeState, note?: string): ForgeState {
  const nextShield = !state.examShield;
  return {
    ...state,
    examShield: nextShield,
    shieldNote: note !== undefined ? note.trim() : state.shieldNote,
  };
}

export function computeLiveXp(state: ForgeState): number {
  return (
    state.wins.length * 30 +
    state.scans * 20 +
    state.voiceCheckIns * 25 +
    state.voicePlanDone.length * 10
  );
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
  const comebackShare = total ? Math.round(100 * week.scans / total) : 0;
  const focusedShare = total ? 100 - comebackShare : 0;
  const shieldedShare = 0;

  return {
    isDemo: false,
    streak: state.streak || 0,
    streakDelta: state.examShield ? "Shielded" : state.lastActiveDate === todayIsoDate(now) ? "Today" : "Start",
    xp: liveXp,
    xpDelta: "Lv. " + (1 + Math.floor(liveXp/100)),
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
  const list = Object.values(QUEST_BANK).filter(q => q.trackId === track);
  const start = list.findIndex(q => q.id === after) + 1;
  const ordered = list.slice(start).concat(list.slice(0,start));
  return ordered.find(q => !wins.includes(q.id)) || ordered[0];
}

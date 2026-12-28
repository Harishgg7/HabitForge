export type TrackId = "dsa" | "german";

export interface QuestItem {
  id: string;
  trackId: TrackId;
  title: string;
  question: string;
  choices: string[];
  correctIndex: number;
  hint: string;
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
    hint: "Think about where the root belongs between its two children.",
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
    hint: "Compare the target with each node separately.",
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
    hint: "Look for the traversal that processes older discoveries first.",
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
    hint: "Look for the word for morning, rather than night or a farewell.",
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
    hint: "Look for a phrase about origin, not a name.",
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
    hint: "You need the number after three and before five.",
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

// Local practice is independent of the smaller, provider-supported recall schema.
function exercise(trackId:TrackId, id:string, title:string, question:string,
  choices:[string,string,string], correctIndex:0|1|2, hint:string, explanation:string, warmupTask:string):QuestItem {
  return {id,trackId,title,question,choices,correctIndex,hint,explanation,warmupTask,
    refresherTitle:title,refresherSteps:[hint,explanation]};
}

const extra = [
  exercise("german","cafe-order","Order politely",
    "You want a coffee. Which sentence is a polite request?",
    ["Ich mache einen Kaffee.", "Ich möchte einen Kaffee, bitte.", "Ich trinke keinen Kaffee."],1,
    "Look for the verb that softens a wish into a request.",
    "Ich möchte means “I would like”. Kaffee is masculine, so the object takes einen. Keinen would mean no coffee.",
    "Order a tea instead. Use einen Tee."),
  exercise("german","cafe-takeaway","Here or to go?",
    "The barista asks “Hier trinken oder zum Mitnehmen?” You have a train to catch. What do you say to take your drink with you?",
    ["Zum Mitnehmen, bitte.", "Hier, bitte.", "Ohne Milch, bitte."],0,
    "Mit means “with”. Look for the phrase about taking something along.",
    "Zum Mitnehmen means “to go”. Hier means “here”, and ohne Milch means “without milk”.",
    "Ask for a coffee to go in one sentence."),
  exercise("german","cafe-bill","Split the bill",
    "“Zusammen oder getrennt?” Each friend wants to pay for their own meal. Which reply fits?",
    ["Zusammen, bitte.", "Mit Karte, bitte.", "Getrennt, bitte."],2,
    "The question is about separate bills, not the payment method.",
    "Getrennt means separately. Zusammen means together. Mit Karte says you want to pay by card.",
    "Say you want to pay together by card."),
  exercise("german","station","Ask for directions",
    "Ask a stranger how to get to the railway station.",
    ["Wann kommt der Zug?", "Wie komme ich zum Bahnhof?", "Woher kommen Sie?"],1,
    "Look for “how” and a destination.",
    "Wie komme ich …? asks how to get somewhere. Zum is short for zu dem. Wann asks when, and woher asks where someone is from.",
    "Ask the way to the museum using zum Museum."),
  exercise("german","turns","Follow the route",
    "“Gehen Sie geradeaus und biegen Sie an der zweiten Ampel links ab.” Where do you turn?",
    ["Left at the first light", "Right at the second light", "Left at the second light"],2,
    "Find both the ordinal before Ampel and the direction before ab.",
    "Geradeaus means straight ahead. An der zweiten Ampel means at the second traffic light. Links is left, rechts is right.",
    "Change the instruction to turn right at the first light."),
  exercise("german","platform","Catch the train",
    "Your train is announced as “Abfahrt um halb acht von Gleis vier.” Which departure matches?",
    ["07:30, platform 4", "08:30, platform 4", "07:30, platform 5"],0,
    "In German, halb points toward the coming hour.",
    "Halb acht is halfway to eight, or 7:30. Gleis vier means track four.",
    "Announce a train at 8:30 from track two."),
  exercise("german","morning","Describe your morning",
    "Which sentence means “I get up at seven every day”?",
    ["Ich stehe jeden Tag um sieben auf.", "Ich gehe jeden Tag um sieben aus.", "Ich schlafe jeden Tag um sieben ein."],0,
    "Look for the two parts of the separable verb aufstehen.",
    "Aufstehen splits into stehe and auf here. Ausgehen means to go out and einschlafen means to fall asleep.",
    "Say when you get up on Saturdays using samstags."),
  exercise("german","plans","Make plans",
    "A friend asks “Hast du am Freitag Zeit?” You are busy until six. Which reply suggests a time after that?",
    ["Ich kann nur vor sechs.", "Um fünf passt es mir.", "Ab halb sieben habe ich Zeit."],2,
    "Vor means before, ab means starting from. Work out the half hour.",
    "Ab halb sieben means from 6:30 onwards. The other replies suggest before six or at five.",
    "Offer a meeting time from seven onwards."),
  exercise("german","delay","Explain a delay",
    "Finish the message “Ich komme später, weil …” using standard written German.",
    ["der Bus hat Verspätung.", "der Bus Verspätung hat.", "hat der Bus Verspätung."],1,
    "Weil introduces a subordinate clause. Find the conjugated verb.",
    "After weil, the finite verb normally goes at the end. Der Bus hat Verspätung becomes weil der Bus Verspätung hat.",
    "Explain a delay using weil and der Zug instead of der Bus."),
  exercise("dsa","indexing","Read a list",
    "In Python, names = ['Ada', 'Lin', 'Sam']. What does names[1] return?",
    ["'Ada'", "'Lin'", "'Sam'"],1,
    "Python counts positions starting at zero.",
    "Ada is at index 0, Lin at 1 and Sam at 2. An index identifies a position, not a count.",
    "Predict names[-1] and names[0]."),
  exercise("dsa","filter-loop","Trace a loop",
    "Start total at 0. For each x in [3, 2, 4, 1], add x to total only when x % 2 == 0. What is total?",
    ["2", "10", "6"],2,
    "A remainder of zero on division by two identifies even values.",
    "Only 2 and 4 pass the test. Adding them gives 6. The number of matches is 2, while the unfiltered sum is 10.",
    "Change the condition to keep odd values and predict the sum."),
  exercise("dsa","frequency","Count repeats",
    "A Python dictionary counts words. Which update handles both a new word w and a repeated one?",
    ["counts[w] = counts.get(w, 0) + 1", "counts[w] = 1", "counts[w] = counts[w] + 1"],0,
    "Think about what happens when the key is missing on the first visit.",
    "get(w, 0) returns zero for an unseen word. Adding one preserves earlier counts. Direct indexing fails for a missing key.",
    "Trace the counts after red, blue, red."),
  exercise("dsa","stack","Undo an edit",
    "An undo stack receives edits A, B and C in order. Undo twice, then push D. Which edit is now on top?",
    ["A", "D", "B"],1,
    "A stack removes the most recently added item first.",
    "Undo removes C and then B, leaving A. Pushing D places it above A.",
    "Write the stack from bottom to top after one more undo."),
  exercise("dsa","queue","Process requests",
    "A queue receives A, B and C. Serve one request, then add D. Which request is served next in FIFO order?",
    ["B", "C", "D"],0,
    "A new arrival joins the back of the queue.",
    "A leaves first. B has waited longest among B, C and D, so it leaves next.",
    "Compare the result if the requests were kept in a stack."),
  exercise("dsa","binary-search","Halve a search",
    "Search [2, 5, 7, 9, 14] for 9. The middle index is 2. With inclusive bounds, what happens next?",
    ["Set high to 1", "Set low to 2", "Set low to 3"],2,
    "The list is sorted. Exclude the middle value that you already checked.",
    "7 is less than 9, so indices 0 through 2 cannot match. The new low is mid + 1, which is 3.",
    "Trace the same search for 5."),
  exercise("dsa","tree-depth","Count tree edges",
    "A tree has edges A–B, A–C, B–D and D–E. With root A at depth zero, what is the depth of E?",
    ["4", "3", "2"],1,
    "Trace the route from the root and count edges, not nodes.",
    "The path A → B → D → E crosses three edges. The four nodes include the root at depth zero.",
    "Find the depth of C and D."),
  exercise("dsa","visited","Avoid a cycle",
    "In a BFS of a triangle A–B–C–A, when should each vertex be marked visited to prevent duplicate queue entries?",
    ["When it is first enqueued", "Only after its neighbours have been processed", "After the queue is empty"],0,
    "Two different vertices may discover the same neighbour before it is processed.",
    "Marking at enqueue time reserves each vertex immediately. Later edges to it cannot add a duplicate.",
    "Trace the queue from A, visiting neighbours alphabetically."),
  exercise("dsa","weighted","Choose the cheapest path",
    "Roads cost A–B = 9, A–C = 2 and C–B = 3. What is the cheapest route from A to B?",
    ["A → B for 9", "A → C → B for 6", "A → C → B for 5"],2,
    "Add edge costs along each route. Fewer hops need not be cheaper.",
    "Going via C costs 2 + 3 = 5. BFS minimises hops, while Dijkstra’s algorithm minimises cost with nonnegative weights.",
    "Change the direct road cost to 4 and compare again."),
];

for (const item of extra) QUEST_BANK[item.id]=item;

export const practiceUnits: Record<TrackId,{title:string;ids:string[]}[]> = {
  german:[
    {title:"First words",ids:["greetings","introductions","numbers"]},
    {title:"At a café",ids:["cafe-order","cafe-takeaway","cafe-bill"]},
    {title:"Getting around",ids:["station","turns","platform"]},
    {title:"Daily life",ids:["morning","plans","delay"]},
  ],
  dsa:[
    {title:"Python basics",ids:["indexing","filter-loop","frequency"]},
    {title:"Stacks, queues & search",ids:["stack","queue","binary-search"]},
    {title:"Trees & graphs",ids:["traversal","bst","graphs"]},
    {title:"Routes & costs",ids:["tree-depth","visited","weighted"]},
  ]
};

export function practiceQuestions(track:TrackId) {
  return practiceUnits[track].flatMap(unit=>unit.ids.map(id=>QUEST_BANK[id]));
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
  const dsaIds = practiceQuestions("dsa").map((t) => t.id);
  const germanIds = practiceQuestions("german").map((t) => t.id);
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
  const list = practiceQuestions(track);
  const latest = after ?? [...wins].reverse().find(id=>QUEST_BANK[id]?.trackId===track);
  const start = list.findIndex(q => q.id === latest) + 1;
  const ordered = list.slice(start).concat(list.slice(0,start));
  return ordered.find(q => !wins.includes(q.id)) || ordered[0];
}

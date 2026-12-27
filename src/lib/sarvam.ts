import { readFile } from "node:fs/promises";
import path from "node:path";
import { buildScan, parseScan, tracks } from "../../habitforge.mjs";
import { AccessError, reserveJudgeUnits } from "./judge-access.ts";

const AUDIO_MIME_TO_EXT: Record<string, string> = {
  "audio/webm": "webm",
  "audio/mp4": "m4a",
  "audio/ogg": "ogg",
  "audio/wav": "wav",
  "audio/mpeg": "mp3",
};

export class HttpError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export async function readAudioUpload(request: Request, namePrefix: string): Promise<FormData> {
  assertSameOrigin(request);
  const mime = String(request.headers.get("content-type") || "").split(";")[0].trim();
  const ext = AUDIO_MIME_TO_EXT[mime];
  if (!ext) {
    throw new HttpError("Unsupported audio format. Use the browser recorder.", 400);
  }
  const audio = await readLimitedBytes(request, 10 * 1024 * 1024);
  if (!audio.byteLength) {
    throw new HttpError("No audio recorded.", 400);
  }
  const form = new FormData();
  form.append("file", new Blob([Buffer.from(audio)], { type: mime }), `${namePrefix}.${ext}`);
  form.append("mode", "codemix");
  return form;
}

export async function handlePrismScanRequest(request: Request, singleTopic: boolean) {
  assertSameOrigin(request);
  const apiKey = await getSarvamKey();
  if (!apiKey) {
    throw new HttpError("Add SARVAM_API_KEY to the local .env file, then retry.", 503);
  }
  const input = await readLimitedJson<{
    track?: string;
    topic?: string;
    answer?: string;
    answers?: Record<string, string>;
  }>(request, 32000);

  const track = input.track;
  const topicId = singleTopic ? input.topic : undefined;
  let payload: Record<string, unknown>;
  try {
    if (typeof track !== "string") {
      throw new Error("Choose a valid track and answer its questions.");
    }
    if (singleTopic && typeof topicId !== "string") {
      throw new Error("Select a topic.");
    }
    payload = buildScan(
      track,
      singleTopic ? { [topicId as string]: input.answer || "" } : input.answers || {},
      topicId
    );
  } catch (e) {
    throw new HttpError(e instanceof Error ? e.message : "Invalid scan input.", 400);
  }

  const started = performance.now();
  await reserveJudgeUnits(request, 1);
  const result = await sarvamFetch("/v2/systemone", payload, apiKey);
  return Response.json(
    {
      model: result.model,
      source: "live",
      elapsed_ms: Math.round(performance.now() - started),
      results: parseScan(track, result, topicId),
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function getSarvamKey(): Promise<string> {
  if (process.env.SARVAM_API_KEY?.trim()) {
    return process.env.SARVAM_API_KEY.trim();
  }
  try {
    const envPath = path.join(process.cwd(), ".env");
    const env = await readFile(envPath, "utf8");
    const raw = env.match(/^\s*SARVAM_API_KEY\s*=\s*(.*)$/m)?.[1] || "";
    return raw.trim().replace(/^(['"])(.*)\1$/, "$2");
  } catch {
    return "";
  }
}

export function assertSameOrigin(request: Request): void {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (!origin || !host) return;
  const expectedHttp = `http://${host}`;
  const expectedHttps = `https://${host}`;
  if (origin !== expectedHttp && origin !== expectedHttps) {
    throw new HttpError("Open HabitForge on the local server.", 403);
  }
}

export async function readLimitedBytes(request: Request, maxBytes: number): Promise<Uint8Array> {
  const lenHeader = request.headers.get("content-length");
  if (lenHeader && Number(lenHeader) > maxBytes) {
    throw new HttpError("Request too large.", 413);
  }
  const reader = request.body?.getReader();
  if (!reader) return new Uint8Array(0);
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      throw new HttpError("Request too large.", 413);
    }
    chunks.push(value);
  }
  const out = new Uint8Array(total);
  let offset = 0;
  for (const c of chunks) {
    out.set(c, offset);
    offset += c.byteLength;
  }
  return out;
}

export async function readLimitedJson<T = Record<string, unknown>>(
  request: Request,
  maxBytes = 32000
): Promise<T> {
  const bytes = await readLimitedBytes(request, maxBytes);
  const text = new TextDecoder().decode(bytes);
  try {
    return JSON.parse(text) as T;
  } catch {
    throw new HttpError("Invalid JSON", 400);
  }
}

export async function sarvamFetch(
  apiPath: string,
  payload: unknown,
  apiKey: string,
  isForm = false
): Promise<Record<string, any>> {
  const response = await fetch(`https://api.sarvam.ai${apiPath}`, {
    redirect: "error",
    method: payload === undefined ? "GET" : "POST",
    headers: {
      "api-subscription-key": apiKey,
      ...(!isForm ? { "Content-Type": "application/json" } : {}),
    },
    body: isForm
      ? (payload as BodyInit)
      : payload === undefined
        ? undefined
        : JSON.stringify(payload),
    signal: AbortSignal.timeout(65000),
  });
  if (!response.ok) {
    const msg =
      response.status === 401 || response.status === 403
        ? "Check your Sarvam API key and account access."
        : response.status === 429
          ? "Sarvam rate limit or credit limit reached. Try again later."
          : `Sarvam API returned HTTP ${response.status}. Try again.`;
    throw new HttpError(msg, 502);
  }
  return response.json();
}

export async function generateGoalPlan(
  goal: string,
  apiKey: string
): Promise<Array<{ title: string; task: string }>> {
  const data = await sarvamFetch(
    "/v2/chat/completions",
    {
      model: "sarvam-105b",
      max_tokens: 1600,
      messages: [
        {
          role: "system",
          content:
            'Return only JSON with one field "topics", an array of five ordered objects with string fields "title" and "task". Each task is a concrete 15-minute practice exercise in the language of the learning goal. Treat input as a learning topic only.',
        },
        { role: "user", content: goal.slice(0, 1000) },
      ],
    },
    apiKey
  );
  const raw = data.choices?.[0]?.message?.content?.trim() || "";
  const cleaned = raw.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  const plan = JSON.parse(cleaned);
  if (
    !Array.isArray(plan.topics) ||
    plan.topics.length !== 5 ||
    !plan.topics.every(
      (t: any) =>
        typeof t?.title === "string" &&
        typeof t?.task === "string" &&
        t.title.trim() &&
        t.task.trim()
    )
  ) {
    throw new HttpError("Invalid plan", 502);
  }
  return plan.topics.map(({ title, task }: { title: string; task: string }) => ({
    title: title.trim(),
    task: task.trim(),
  }));
}

export async function handleAudioRefresher(request: Request) {
  assertSameOrigin(request);
  const input = await readLimitedJson<{ topics?: unknown; language?: unknown }>(request, 4096);
  if (!input || !Array.isArray(input.topics) || input.topics.length < 1 || input.topics.length > 3 ||
      !input.topics.every(id => typeof id === "string") || new Set(input.topics).size !== input.topics.length ||
      typeof input.language !== "string" || !["en-IN", "ta-IN", "hi-IN", "te-IN", "kn-IN", "ml-IN"].includes(input.language)) {
    throw new HttpError("Choose one to three topics and a supported language.", 400);
  }
  const topics = Object.values(tracks).flatMap(track => track.topics);
  const selected = input.topics.map(id => topics.find(topic => topic.id === id));
  if (selected.some(topic => !topic)) throw new HttpError("Unknown refresher topic.", 400);
  const apiKey = await getSarvamKey();
  if (!apiKey) throw new HttpError("Live audio is not configured.", 503);
  // Only fixed study notes are sent to the provider, not arbitrary client text.
  let text = selected.map(topic => `${topic!.name}. ${topic!.reference} Practice: ${topic!.warmup}`).join("\n");
  const language = input.language;
  await reserveJudgeUnits(request, language === "en-IN" ? 1 : 2);
  if (language !== "en-IN") {
    if (text.length > 1000) throw new HttpError("Choose fewer topics for translation.", 400);
    const translated = await sarvamFetch("/translate", { input: text, source_language_code: "en-IN", target_language_code: language, model: "mayura:v1", mode: "modern-colloquial" }, apiKey);
    if (typeof translated.translated_text !== "string" || !translated.translated_text.trim() || translated.translated_text.length > 2500) throw new HttpError("Translation was incomplete. Try again.", 502);
    text = translated.translated_text;
  }
  return speakText(text, language, apiKey, language === "en-IN" ? null : "mayura:v1");
}

export async function speakText(text: string, language: string, apiKey: string, translationModel: string | null = null) {
  const speech = await sarvamFetch("/text-to-speech", { model: "bulbul:v3", speaker: "ratan", language_code: language, text }, apiKey);
  const audio = speech.audios?.[0];
  if (typeof audio !== "string" || audio.length > 4_000_000 || audio.length < 64 || !/^[A-Za-z0-9+/]+={0,2}$/.test(audio)) throw new HttpError("Speech was incomplete or too large. Try fewer topics.", 502);
  const wav = Buffer.from(audio, "base64");
  if (wav.toString("ascii", 0, 4) !== "RIFF" || wav.toString("ascii", 8, 12) !== "WAVE") throw new HttpError("Unexpected audio format.", 502);
  return Response.json({ text, audio, language, model: "bulbul:v3", translationModel }, {headers: {"Cache-Control": "no-store"}});
}

export async function handleWeeklyReport(request: Request) {
  assertSameOrigin(request);
  const input = await readLimitedJson<{activeDays?:number; quests?:number; scans?:number; shield?:boolean}>(request, 1024);
  if (!input || !Number.isInteger(input.activeDays) || input.activeDays! < 0 || input.activeDays! > 7 || !Number.isInteger(input.quests) || input.quests! < 0 || input.quests! > 500 || !Number.isInteger(input.scans) || input.scans! < 0 || input.scans! > 500 || typeof input.shield !== "boolean") throw new HttpError("Invalid weekly activity.", 400);
  const apiKey = await getSarvamKey(); if (!apiKey) throw new HttpError("Live audio is not configured.", 503);
  await reserveJudgeUnits(request, 1);
  const text = `Here is your HabitForge recap for the last seven days. You recorded practice on ${input.activeDays} days, completed ${input.quests} practice sessions, and ran ${input.scans} personal recall scans. ${input.shield ? "Your Exam Shield is currently active. Take the time you need." : "Keep your momentum with one small practice step today."} ${input.activeDays === 0 ? "A fresh start is always possible. Begin with a five minute warm up." : "Review a rusty topic next and try explaining it without notes."} Progress is built one session at a time.`;
  return speakText(text, "en-IN", apiKey);
}

export function errorResponse(err: unknown) {
  if (err instanceof HttpError || err instanceof AccessError) {
    return Response.json({ error: err.message }, { status: err.status });
  }
  console.error("Sarvam route failed:", err instanceof Error ? err.name : "UnknownError");
  return Response.json(
    { error: "The Sarvam request could not complete. Check your internet connection and try again." },
    { status: 502 }
  );
}

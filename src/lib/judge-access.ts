import { createHmac, createHash, randomBytes, timingSafeEqual } from "node:crypto";

export class AccessError extends Error {
  status: number;
  constructor(message: string, status: number) { super(message); this.status = status; }
}
const COOKIE = "hf_judge";
const TTL = 12 * 3600;
const digest = (value: string) => createHash("sha256").update(value).digest();
export function requiresJudgeAccess(request: Request) {
  return process.env.VERCEL === "1" || process.env.HF_REQUIRE_ACCESS === "1" || !["localhost", "127.0.0.1", "[::1]"].includes(new URL(request.url).hostname);
}
function config() {
  const code = process.env.HF_JUDGE_CODE || "";
  const secret = process.env.HF_SESSION_SECRET || "";
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || "";
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || "";
  const globalCap = Number(process.env.HF_GLOBAL_UNITS || "60");
  const sessionCap = Number(process.env.HF_SESSION_UNITS || "15");
  if (code.length < 16 || secret.length < 32 || !/^https:\/\/[a-z0-9.-]+\.upstash\.io\/?$/i.test(url) || !token || !Number.isSafeInteger(globalCap) || globalCap < 1 || !Number.isSafeInteger(sessionCap) || sessionCap < 1) return null;
  return { code, secret, url, token, globalCap, sessionCap };
}
function signature(payload: string, secret: string) { return createHmac("sha256", secret).update(payload).digest("base64url"); }
export function judgeStatus(request: Request) {
  if (!requiresJudgeAccess(request)) return { accessRequired: false, authorized: true, accessReady: true };
  const c = config();
  return { accessRequired: true, authorized: !!(c && readSession(request, c.secret)), accessReady: !!c };
}
function readSession(request: Request, secret: string): string | null {
  const token = request.headers.get("cookie")?.split(";").map(x => x.trim()).find(x => x.startsWith(COOKIE + "="))?.slice(COOKIE.length + 1) || "";
  const [id, expires, sig, extra] = token.split(".");
  if (extra || !/^[a-f0-9]{32}$/.test(id || "") || !/^\d{10}$/.test(expires || "") || Number(expires) <= Date.now()/1000 || !sig) return null;
  return timingSafeEqual(digest(sig), digest(signature(`${id}.${expires}`, secret))) ? id : null;
}
export function unlockJudge(request: Request, submitted: unknown) {
  const c = config();
  if (!c) throw new AccessError("Judge access is not configured yet.", 503);
  if (typeof submitted !== "string" || submitted.length > 256 || !timingSafeEqual(digest(submitted), digest(c.code))) throw new AccessError("Invalid access code.", 401);
  const payload = `${randomBytes(16).toString("hex")}.${Math.floor(Date.now()/1000)+TTL}`;
  const cookie = `${COOKIE}=${payload}.${signature(payload,c.secret)}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${TTL}${new URL(request.url).protocol === "https:" || process.env.VERCEL === "1" ? "; Secure" : ""}`;
  return Response.json({ authorized: true }, { headers: { "Set-Cookie": cookie, "Cache-Control": "no-store" } });
}
// One atomic reservation across all serverless instances. No counter reset; owner must deliberately raise the global ceiling.
const RESERVE = `local g=tonumber(redis.call('GET',KEYS[1]) or '0'); local s=tonumber(redis.call('GET',KEYS[2]) or '0'); local n=tonumber(ARGV[1]); if g+n>tonumber(ARGV[2]) or s+n>tonumber(ARGV[3]) then return 0 end; redis.call('INCRBY',KEYS[1],n); redis.call('INCRBY',KEYS[2],n); redis.call('EXPIRE',KEYS[2],43200); return 1`;
export async function reserveJudgeUnits(request: Request, units: number) {
  if (!requiresJudgeAccess(request)) return;
  const c = config();
  if (!c) throw new AccessError("Live judge access is not configured.", 503);
  const session = readSession(request, c.secret);
  if (!session) throw new AccessError("Unlock live AI with the judge access code first.", 401);
  let result;
  try {
    const res = await fetch(c.url, {method:"POST", headers:{Authorization:`Bearer ${c.token}`, "Content-Type":"application/json"}, body:JSON.stringify(["EVAL",RESERVE,2,"habitforge:judge:global:v1",`habitforge:judge:session:${session}`,units,c.globalCap,c.sessionCap]), cache:"no-store", redirect:"error", signal:AbortSignal.timeout(5000)});
    if (!res.ok) throw new Error();
    result = (await res.json()).result;
  } catch { throw new AccessError("The quota service is unavailable. Live requests are paused.", 503); }
  if (result === 0) throw new AccessError("Live demo quota reached. Offline practice remains available.", 429);
  if (result !== 1) throw new AccessError("The quota service is unavailable. Live requests are paused.", 503);
}

import {
  errorResponse,
  generateGoalPlan,
  getSarvamKey,
  HttpError,
  readAudioUpload,
  sarvamFetch,
} from "@/lib/sarvam";
import { reserveJudgeUnits } from "@/lib/judge-access";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const apiKey = await getSarvamKey();
    if (!apiKey) {
      throw new HttpError("Add your Sarvam API key before using voice.", 503);
    }
    const form = await readAudioUpload(request, "goal");
    await reserveJudgeUnits(request, 2);

    const dictated = await sarvamFetch("/v2/dictate", form, apiKey, true);
    const goal = String(dictated.text || dictated.transcript || "").trim();
    if (!goal) {
      throw new HttpError("No goal detected. Please record again.", 422);
    }
    const plan = await generateGoalPlan(goal, apiKey);
    return Response.json({ goal, plan }, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    return errorResponse(err);
  }
}

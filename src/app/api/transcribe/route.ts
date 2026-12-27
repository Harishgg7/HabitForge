import {
  errorResponse,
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
    const form = await readAudioUpload(request, "answer");
    form.append("model", "saaras:v4");
    await reserveJudgeUnits(request, 1);

    const data = await sarvamFetch("/speech-to-text", form, apiKey, true);
    if (typeof data.transcript !== "string" || !data.transcript.trim()) {
      throw new HttpError("No speech detected. Try speaking again.", 502);
    }
    return Response.json(
      { transcript: data.transcript, model: "saaras:v4" },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    return errorResponse(err);
  }
}

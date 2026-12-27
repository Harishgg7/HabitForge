import { errorResponse, handleAudioRefresher } from "@/lib/sarvam";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    return await handleAudioRefresher(request);
  } catch (error) {
    return errorResponse(error);
  }
}

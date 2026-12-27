import { unlockJudge } from "@/lib/judge-access";
import { assertSameOrigin, errorResponse, readLimitedJson } from "@/lib/sarvam";
export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const input = await readLimitedJson<{code?:unknown}>(request, 1024);
    return unlockJudge(request, input?.code);
  } catch (error) { return errorResponse(error); }
}

import { getSarvamKey } from "@/lib/sarvam";
import { judgeStatus } from "@/lib/judge-access";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const access = judgeStatus(request);
  const configured = !!(await getSarvamKey()) && access.authorized && access.accessReady;
  return Response.json(
    { configured, model: "sarvam-prism", ...access },
    { headers: { "Cache-Control": "no-store" } }
  );
}

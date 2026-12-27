import { errorResponse, handlePrismScanRequest } from "@/lib/sarvam";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    return await handlePrismScanRequest(request, false);
  } catch (err) {
    return errorResponse(err);
  }
}

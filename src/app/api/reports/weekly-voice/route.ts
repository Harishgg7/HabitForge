import { errorResponse, handleWeeklyReport } from "@/lib/sarvam";
export async function POST(request: Request) {
  try { return await handleWeeklyReport(request); }
  catch (error) { return errorResponse(error); }
}

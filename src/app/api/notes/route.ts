import { parseNotes } from "@/lib/doc-ai";
import { errorResponse } from "@/lib/sarvam";

export const maxDuration = 60;

export async function POST(request: Request) {
  try { return await parseNotes(request); }
  catch (error) { return errorResponse(error); }
}

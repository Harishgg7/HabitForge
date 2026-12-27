import {coach} from "@/lib/day-coach";
import {errorResponse} from "@/lib/sarvam";

export const maxDuration=60;
export async function POST(request:Request){
  try {return await coach(request);}
  catch(error){return errorResponse(error);}
}

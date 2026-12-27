import { assertSameOrigin, getSarvamKey, HttpError, readLimitedBytes } from "./sarvam.ts";
import { reserveJudgeUnits } from "./judge-access.ts";

const failure = "Document AI could not read this PDF. Paste the text instead.";
const invalid = "Use a simple PDF of 1–3 pages, up to 2 MB. Try printing the selected pages to PDF.";

// Conservative preflight for simple print-to-PDF files. Reject ambiguous page
// trees and compressed objects. Budget each job for the provider's full Parse
// limit (20 pages), never trust a client page count for quota decisions.
export function preflightPdf(bytes: Uint8Array) {
  const raw = Buffer.from(bytes).toString("latin1");
  const pages = raw.match(/\/Type\s*\/Page\b/g)?.length || 0;
  const counts = [...raw.matchAll(/\/Count\s+(\d+)\b/g)];
  if (!raw.startsWith("%PDF-") || !raw.trimEnd().endsWith("%%EOF") ||
      /\/(?:ObjStm|Encrypt|EmbeddedFile|JavaScript|Launch|OpenAction|Prev)\b/.test(raw) ||
      (raw.match(/\/Type\s*\/Pages\b/g)||[]).length !== 1 ||
      pages < 1 || pages > 3 || counts.length !== 1 || Number(counts[0][1]) !== pages)
    throw new HttpError(invalid,400);
}

export async function parseNotes(request:Request) {
  assertSameOrigin(request);
  if(request.headers.get("content-type")!=="application/pdf") throw new HttpError(invalid,415);
  const bytes = await readLimitedBytes(request,2*1024*1024);
  preflightPdf(bytes);
  const key = await getSarvamKey();
  if(!key) throw new HttpError("Use pasted notes until live AI is available.",503);
  await reserveJudgeUnits(request,10);
  const signal = AbortSignal.any([request.signal,AbortSignal.timeout(48000)]);
  async function call(path:string, body?:FormData) {
    const response = await fetch("https://api.sarvam.ai/doc-ai/v1/job/"+path,{
      method:body?"POST":"GET",body,signal,redirect:"error",cache:"no-store",
      headers:{"api-subscription-key":key}
    });
    if(!response.ok) throw new HttpError(failure,502);
    return response.json();
  }
  const form = new FormData();
  form.append("file",new Blob([Buffer.from(bytes)],{type:"application/pdf"}),"notes.pdf");
  form.append("language","en-IN");
  form.append("output_format","json");
  form.append("content_type","mixed");
  let job = await call("parse",form);
  const id = job?.job_id;
  if(typeof id!=="string" || !/^[a-zA-Z0-9_-]{1,150}$/.test(id)) throw new HttpError(failure,502);
  for(let i=0; i<16 && job?.status!=="completed"; i++) {
    if(!job || ["rejected","failed","partially_completed"].includes(job.status))
      throw new HttpError(failure,502);
    await new Promise(resolve=>setTimeout(resolve,2000));
    job = await call(id+"/status");
  }
  if(job?.status!=="completed") throw new HttpError("The PDF is taking too long. Paste your notes instead.",504);
  const result = await call(id+"/results");
  const pages = result?.documents?.[0]?.pages;
  if(result?.job_id!==id || !Array.isArray(pages) || pages.length>3 || result.documents.length!==1)
    throw new HttpError(failure,502);
  const lines:string[] = [];
  for(const page of pages) {
    if(!Array.isArray(page?.blocks)) throw new HttpError(failure,502);
    for(const block of page.blocks) if(typeof block?.text==="string") lines.push(block.text.trim());
  }
  const text = lines.join("\n").trim();
  if(!text) throw new HttpError(failure,502);
  return Response.json({text:text.slice(0,12000),truncated:text.length>12000},{headers:{"Cache-Control":"no-store"}});
}

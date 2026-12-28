import { readJournal } from "@/lib/day";
import { NextRequest,NextResponse } from "next/server";
import { accounts,lifetime } from "@/lib/accounts";
import { HttpError, readLimitedJson } from "@/lib/sarvam";

export const runtime="nodejs";
const reply=(status:number,data:unknown={})=>NextResponse.json(data,{status,headers:{"Cache-Control":"no-store"}});
const cookie="kairo_account_v1";
let hashing=false;
export async function POST(request:NextRequest){
  const host=request.headers.get("host");
  if(process.env.VERCEL||!/^127\.0\.0\.1:\d+$/.test(host||"")||
    request.headers.get("origin")!=="http://"+host||
    request.headers.get("content-type")!=="application/json")return reply(403);
  try{
    const body=await readLimitedJson(request,2_000_000);
    const token=request.cookies.get(cookie)?.value||"";
    if(!body||typeof body.action!=="string")return reply(400);
    const db=accounts();
    if(body.action==="session")return reply(200,{profile:db.session(token)??null});
    if(body.action==="save"){
      const {binding,revision,journal,skills}=body;
      if(typeof binding!=="string"||typeof revision!=="number"||
        !(journal===null||typeof journal==="string")||!(skills===null||typeof skills==="string"))return reply(400);
      const current=db.session(token);
      if(!current||current.binding!==binding)return reply(401);
      // A lost response may cause the client to replay the last committed snapshot.
      if(current.revision===revision+1&&current.journal===journal&&current.skills===skills)return reply(200);
      if(current.revision!==revision)return reply(409);
      if((current.journal!==null&&journal===null)||(current.skills!==null&&skills===null))return reply(400);
      if(journal!==null)readJournal(journal);
      if(skills!==null){
        const state=JSON.parse(skills);
        if(!Array.isArray(state?.wins)||!state.wins.every((id:unknown)=>typeof id==="string")||
          !Array.isArray(state.prismResults)||!Array.isArray(state.dailyXpByDay)||
          !["german","dsa"].includes(state.activeTrack))return reply(400);
      }
      if(!db.save(token,binding,revision,journal,skills))return reply(409);
      return reply(200);
    }
    let next="";
    const active=db.session(token);
    if(body.action==="logout"&&(!active||active.binding!==body.binding))return reply(401);
    if(body.action!=="logout"){
      // A stale guest tab must not replace another tab's authenticated session.
      if(active)return reply(409,{reason:"active-session"});
      if(!["register","login"].includes(String(body.action))||typeof body.name!=="string"||typeof body.password!=="string")return reply(400);
      if(hashing)return reply(429);
      hashing=true;
      try{
        const result=await db.authenticate(body.name.trim().toLowerCase(),body.password,body.action==="register");
        if(typeof result==="number")return reply(result);
        next=result;
      }finally{hashing=false;}
    }
    db.logout(token);
    const response=reply(200);
    const options={httpOnly:true,sameSite:"strict" as const,maxAge:next?lifetime:0};
    // Only the account endpoint needs the credential. The page receives a non-authorizing hint.
    response.cookies.set(cookie,next,{...options,path:"/api/account"});
    response.cookies.set("kairo_signed",next?"1":"",{...options,path:"/"});
    return response;
  }catch(error){
    if(error instanceof HttpError)return reply(error.status);
    if(error instanceof SyntaxError||(error instanceof Error&&error.message==="Invalid journal"))return reply(400);
    return reply(503);
  }
}

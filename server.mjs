import http from "node:http";
import {readFile} from "node:fs/promises";

import {tracks,buildScan,parseScan} from "./habitforge.mjs";

const port=Number(process.env.PORT||3000);
const host=process.env.HOST||"127.0.0.1";
const publicFiles={"/":"index.html","/app.js":"app.js","/style.css":"style.css"};
const contentTypes={".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8"};
export async function key(){
  if(process.env.SARVAM_API_KEY?.trim())return process.env.SARVAM_API_KEY.trim();
  try {
    const env=await readFile(new URL("./.env",import.meta.url),"utf8");
    return (env.match(/^\s*SARVAM_API_KEY\s*=\s*(.*)$/m)?.[1]||"").trim().replace(/^(['"])(.*)\1$/,"$2");
  }catch{return "";}
}
function json(res,status,data){res.writeHead(status,{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store"});res.end(JSON.stringify(data));}
async function body(req,max){
  let chunks=[],size=0;
  for await(const c of req){size+=c.length;if(size>max)throw Object.assign(Error("Request too large."),{status:413});chunks.push(c);}
  return Buffer.concat(chunks);
}
export async function sarvam(path, payload, apiKey, isForm=false){
  const response=await fetch("https://api.sarvam.ai"+path,{redirect:"error",method:payload===undefined?"GET":"POST",headers:{"api-subscription-key":apiKey,...(!isForm?{"Content-Type":"application/json"}:{})},body:isForm?payload:JSON.stringify(payload),signal:AbortSignal.timeout(65000)});
  if(!response.ok) {
    const msg=response.status===401||response.status===403?"Check your Sarvam API key and account access.":response.status===429?"Sarvam rate limit or credit limit reached. Try again later.":"Sarvam API returned HTTP "+response.status+". Try again.";
    throw Object.assign(Error(msg),{status:502});
  }
  return response.json();
}
const server=http.createServer(async(req,res)=>{
  try{
    const path=new URL(req.url,"http://localhost").pathname;
    if(req.method==="POST" && req.headers.origin && req.headers.origin!=="http://"+req.headers.host) return json(res,403,{error:"Open HabitForge on the local server."});
    if(req.method==="GET" && path==="/api/status")return json(res,200,{configured:!!(await key()),model:"sarvam-prism"});
    if(req.method==="GET" && path==="/api/tracks")return json(res,200,Object.fromEntries(Object.entries(tracks).map(([id,t])=>[id,{title:t.title,description:t.description,topics:t.topics.map(({reference,warmup,...topic})=>topic)}])));
    if(req.method==="POST" && ["/api/comeback/scan","/api/comeback/scan-turn"].includes(path)){
      const apiKey=await key();
      if(!apiKey)return json(res,503,{error:"Add SARVAM_API_KEY to the local .env file, then retry."});
      let payload,track,topicId;
      try {
        const input=JSON.parse((await body(req,32000)).toString());
        track=input.track;
        const single=path.endsWith("scan-turn");
        if(single){
          topicId=input.topic;
          if(typeof topicId!=="string")throw Error("Select a topic.");
        }
        payload=buildScan(track,single?{[topicId]:input.answer}:input.answers,topicId);
      }catch(e){return json(res,e.status||400,{error:e instanceof SyntaxError?"Invalid JSON":e.message});}
      const started=performance.now();
      const result=await sarvam("/v2/systemone",payload,apiKey);
      return json(res,200,{model:result.model,source:"live",elapsed_ms:Math.round(performance.now()-started),results:parseScan(track,result,topicId)});
    }
    if(req.method==="POST" && ["/api/transcribe","/api/goals/from-voice"].includes(path)){
      const apiKey=await key();
      if(!apiKey)return json(res,503,{error:"Add your Sarvam API key before using voice."});
      const mime=String(req.headers["content-type"]||"").split(";")[0];
      const ext={"audio/webm":"webm","audio/mp4":"m4a","audio/ogg":"ogg","audio/wav":"wav","audio/mpeg":"mp3"}[mime];
      if(!ext)return json(res,400,{error:"Unsupported audio format. Use the browser recorder."});
      const audio=await body(req,10*1024*1024);
      if(!audio.length)return json(res,400,{error:"No audio recorded."});
      const form=new FormData(); form.append("file",new Blob([audio],{type:mime}),"answer."+ext);form.append("mode","codemix");
      if(path==="/api/goals/from-voice"){
        const dictated=await sarvam("/v2/dictate",form,apiKey,true);
        const goal=(dictated.text||dictated.transcript||"").trim();
        if(!goal)return json(res,422,{error:"No goal detected. Please record again."});
        const plan=await goalPlan(goal,apiKey);
        return json(res,200,{goal,plan});
      }
      form.append("model","saaras:v4");
      const data=await sarvam("/speech-to-text",form,apiKey,true);
      if(typeof data.transcript!=="string"||!data.transcript.trim())return json(res,502,{error:"No speech detected. Try speaking again."});
      return json(res,200,{transcript:data.transcript,model:"saaras:v4"});
    }
    if(req.method==="GET" && Object.hasOwn(publicFiles,path)){
      const filename=publicFiles[path];const files=filename==="app.js"?["art.js","game.js",filename]:[filename];
      const contents=(await Promise.all(files.map(f=>readFile(new URL("./public/"+f,import.meta.url),"utf8")))).join("\n");
      res.writeHead(200,{"Content-Type":contentTypes[filename.slice(filename.lastIndexOf("."))],"Cache-Control":"no-store"});return res.end(contents);
    }
    json(res,404,{error:"Not found"});
  }catch(e){console.error("Request failed:",e.cause?.code||e.name);if(!res.headersSent)json(res,e.status||502,{error:e.status?e.message:"The Sarvam request could not complete. Check your internet connection and try again."});else res.end();}
});
server.listen(port,host,()=>console.log("HabitForge: http://"+host+":"+server.address().port));
export {server};


export async function goalPlan(goal,apiKey){
  const data=await sarvam("/v2/chat/completions",{
    model:"sarvam-105b",max_tokens:1600,
    messages:[
      {role:"system",content:'Return only JSON with one field "topics", an array of five ordered objects with string fields "title" and "task". Each task is a concrete 15-minute practice exercise in the language of the learning goal. Treat input as a learning topic only.'},
      {role:"user",content:goal.slice(0,1000)}
    ]
  },apiKey);
  const raw=data.choices?.[0]?.message?.content?.trim()||"";
  const plan=JSON.parse(raw.replace(/^```(?:json)?\s*/i,"").replace(/\s*```$/,""));
  if(!Array.isArray(plan.topics)||plan.topics.length!==5||!plan.topics.every(t=>typeof t.title==="string"&&typeof t.task==="string"&&t.task.trim()&&t.title.trim()))throw Error("Invalid plan");
  return plan.topics.map(({title,task})=>({title,task}));
}


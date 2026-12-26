// Opt-in live calls with synthetic input only. Uses Sarvam account credits.
import {tracks} from './habitforge.mjs';
process.env.PORT='0';process.env.HOST='127.0.0.1';
const {server,key,sarvam,goalPlan}=await import('./server.mjs');
if(!server.listening)await new Promise(r=>server.once('listening',r));
const base='http://127.0.0.1:'+server.address().port;
const apiKey=await key();
const ensure=(yes,msg)=>{if(!yes)throw Error(msg)};
async function check(name,fn){
 try{const result=await fn();console.log('PASS',name);return result}
 catch(e){console.error('FAILED',name,e.cause?.code||e.message);process.exitCode=1}
}
function studySheet(){
 const text='BT /F1 16 Tf 45 710 Td (DSA - Binary trees and breadth first search) Tj ET';
 const objects=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [3 0 R] /Count 1 >>','<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>','<< /Length '+text.length+' >>\nstream\n'+text+'\nendstream'];
 let pdf='%PDF-1.4\n',refs='0000000000 65535 f \n';
 objects.forEach((o,i)=>{refs+=String(pdf.length).padStart(10,'0')+' 00000 n \n';pdf+=(i+1)+' 0 obj\n'+o+'\nendobj\n'});
 return new Blob([pdf+'xref\n0 6\n'+refs+'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+pdf.length+'\n%%EOF'],{type:'application/pdf'});
}
try{
 ensure(apiKey,'Set SARVAM_API_KEY in .env');
 const goal='I want to learn binary trees for fifteen minutes a day.';
 await check('Prism',async()=>{
  const answers=Object.fromEntries(tracks.dsa.topics.map(t=>[t.id,t.example]));
  const r=await fetch(base+'/api/comeback/scan',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({track:'dsa',answers})});
  const data=await r.json();ensure(data.results?.length===3,data.error||'Incomplete response');
  console.table(data.results.map(({name,state,score})=>({name,state,score})));
 });
 const audio=await check('Bulbul',async()=>{
  const r=await sarvam('/text-to-speech',{model:'bulbul:v3',speaker:'shubh',language_code:'en-IN',text:goal},apiKey);
  ensure(r.audios?.[0]?.length>100,'Empty audio');return new Blob([Buffer.from(r.audios[0],'base64')],{type:'audio/wav'});
 });
 if(audio){
  for(const path of ['/v2/dictate','/speech-to-text'])await check(path,async()=>{
   const form=new FormData();form.append('file',audio,'goal.wav');form.append('mode','codemix');
   if(path==='/speech-to-text')form.append('model','saaras:v4');
   const data=await sarvam(path,form,apiKey,true);ensure((data.text||data.transcript)?.trim(),'Empty transcript');
  });
 }else console.log('SKIPPED Dictate and Saaras because no test audio was returned.');
 await check('105B',()=>goalPlan(goal,apiKey));
 await check('Document AI',async()=>{
  const form=new FormData();form.append('file',studySheet(),'practice.pdf');
  const {job_id}=await sarvam('/doc-ai/v1/job/parse',form,apiKey,true);ensure(job_id,'No job id');
  for(let i=0;i<30;i++){
   await new Promise(r=>setTimeout(r,2000));
   const state=await sarvam('/doc-ai/v1/job/'+encodeURIComponent(job_id)+'/status',undefined,apiKey);
   if(state.status==='completed')return;
   ensure(!['failed','rejected','partially_completed'].includes(state.status),'Document job did not finish successfully');
  }
  throw Error('Job still pending after one minute');
 });
}finally{server.close()}

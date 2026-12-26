const $=id=>document.getElementById(id);
let tracks={},recorder=null,stream=null,timer=null,busy=false,recordingButton=null;
const micIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3m-4 0h8"/></svg>';
function el(tag,cls,text){const node=document.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node;}
async function api(path,options){const response=await fetch(path,options);const result=await response.json();if(!response.ok)throw Error(result.error||"Request failed");return result;}
function error(message){$("error").hidden=!message;$("error").textContent=message||"";}
function updateCount(){const n=[...document.querySelectorAll("textarea")].filter(x=>x.value.trim()).length;$("answered").textContent=n+" of 3 answered";$("submit").disabled=busy||!!recorder||n!==3||offline;}
function lockControls(lock){busy=lock;$("track").disabled=lock;$("sample").disabled=lock;$("reset").disabled=lock;document.querySelectorAll("textarea,.mic").forEach(e=>{e.disabled=lock||(offline&&e.classList.contains("mic"));});updateCount();}
function hideResults(){$("placeholder").hidden=false;$("results").hidden=true;$("results").replaceChildren();$("recovery").hidden=true;}
function renderTrack(){if(!tracks[$("track").value])return;hideResults();error();$("questions").replaceChildren();const track=tracks[$("track").value];$("track-description").textContent=track.description;
  track.topics.forEach((t,index)=>{const item=el("div","question");const label=el("label","question-label");label.htmlFor="answer-"+t.id;label.append(el("span","q-number",String(index+1).padStart(2,"0")),document.createTextNode(t.name));const prompt=el("p","",t.question);const row=el("div","answer-row");const input=el("textarea");input.id="answer-"+t.id;input.maxLength=2000;input.rows=2;input.placeholder="Speak or type what you remember…";input.addEventListener("input",()=>{hideResults();error();updateCount()});
  const mic=el("button","mic");mic.type="button";mic.disabled=offline;if(offline)mic.title="Start the server for voice";mic.innerHTML=micIcon+"<span>Speak</span>";mic.setAttribute("aria-label","Record answer for "+t.name);mic.onclick=()=>record(input,mic);row.append(input,mic);item.append(label,prompt,row);$("questions").append(item);});updateCount();}
async function status(){try{const s=await api("/api/status");$("connection").textContent=s.configured?"API key configured":"API key needed";$("signal").classList.toggle("ready",s.configured);}catch{$("connection").textContent="Backend unavailable";}}
function fillSamples(){if(busy||recorder)return;const track=tracks[$("track").value];if(!track)return;track.topics.forEach(t=>{$("answer-"+t.id).value=t.example});hideResults();updateCount();}
async function record(input,button,goalMode=false){
  if(recorder){if(recordingButton===button&&recorder.state==="recording")recorder.stop();return;}
  if(busy)return;error();lockControls(true);
  try{
    if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw Error("Microphone unavailable here. You can type your answer instead.");
    stream=await navigator.mediaDevices.getUserMedia({audio:true});recorder=new MediaRecorder(stream);recordingButton=button;
    const chunks=[];recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
    recorder.onstop=async()=>{
      clearTimeout(timer);stream.getTracks().forEach(t=>t.stop());stream=null;button.classList.remove("recording");button.innerHTML=micIcon+"<span>Wait…</span>";button.disabled=true;
      try{if(goalMode)input.textContent="Building your plan…";const audio=new Blob(chunks,{type:recorder.mimeType||"audio/webm"});const result=await api(goalMode?"/api/goals/from-voice":"/api/transcribe",{method:"POST",headers:{"Content-Type":audio.type},body:audio});if(goalMode){game.plan=result;save();recorder=null;voicePlan()}else{input.value=result.transcript;hideResults();}}catch(e){if(goalMode)input.textContent=e.message;else error(e.message);}
      finally{recorder=null;recordingButton=null;button.innerHTML=micIcon+"<span>Speak</span>";lockControls(false);}};
    recorder.start();button.disabled=false;button.classList.add("recording");button.innerHTML=micIcon+"<span>Stop</span>";timer=setTimeout(()=>{if(recorder?.state==="recording")recorder.stop()},29000);
  }catch(e){stream?.getTracks().forEach(t=>t.stop());stream=null;recorder=null;recordingButton=null;if(goalMode)input.textContent=e.message;else error(e.message);lockControls(false);}
}
function renderResults(data){
  const personal=!demo&&getTopics().every(t=>$("answer-"+t.id).value.trim()!==t.example);
  if(personal){today();if(!game.daily.includes("scan"))game.scans++;mark("scan")}
  $("connection").textContent="Prism verified";
  $("placeholder").hidden=true;$("results").hidden=false;$("results").replaceChildren();
  const percent=v=>Math.round(v*100)+"%";
  for(const r of data.results){const card=el("div","result-card");const title=el("div","result-title");title.append(el("span","",r.name),el("span","state "+r.state,r.state+" · "+percent(r.confidence)));const bar=el("div","bar");const probs=el("div","probabilities");
    for(const k of ["solid","rusty","faded"]){const segment=el("span",k);segment.style.width=(100*r.probabilities[k])+"%";bar.append(segment);probs.append(el("span","",k+" "+percent(r.probabilities[k])));}
    const meta=el("div","result-meta");meta.append(el("span","","Recall depth "+r.score.toFixed(1)+"/4"),el("span","",r.confidence<.7?"Review recommended":""));card.append(title,bar,probs,meta);$("results").append(card);}
  $("results").append(el("p","live-note","● Live Sarvam Prism result · "+(data.elapsed_ms/1000).toFixed(2)+"s"));
  const needs=data.results.filter(r=>r.state!=="solid"||r.confidence<.7);
  const recovery=$("recovery-content");recovery.replaceChildren();$("recovery").hidden=false;
  if(!needs.length){recovery.append(el("p","description","Your recall looks solid. Continue to the next topic."));return;}
  recovery.append(el("p","description","Targeted study-note reminders based on your scan; skip the topics you recalled confidently."));
  needs.forEach(r=>{const row=el("div","refresh-row");row.append(el("strong","",r.name),el("span","",r.refresher));recovery.append(row);});
  const target=[...needs].sort((a,b)=>a.score-b.score)[0];const warmup=el("div","warmup");warmup.append(el("strong","","Your next 5-minute task"),el("span","",target.warmup));recovery.append(warmup);
  recovery.append(action("Try a warm-up","violet",()=>quest(getTopics().findIndex(t=>t.id===target.id),true)));
}
$("scan-form").addEventListener("submit",async e=>{e.preventDefault();if(busy||recorder)return;error();hideResults();const track=$("track").value;const answers={};tracks[track].topics.forEach(t=>{answers[t.id]=$("answer-"+t.id).value.trim()});lockControls(true);$("submit").textContent="Analyzing with Prism…";
try{const result=await api("/api/comeback/scan",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({track,answers})});renderResults(result);if(!demo&&window.innerWidth<1000)$("map").scrollIntoView({behavior:"smooth",block:"start"});}
catch(e){error(e.message);$("error").scrollIntoView({block:"nearest"});}finally{$("submit").innerHTML="Analyze my recall <span>↗</span>";lockControls(false);}});
$("track").onchange=()=>{renderTrack();game.track=$("track").value;save();drawTrail()};
$("sample").onclick=fillSamples;$("reset").onclick=()=>{if(!busy&&!recorder)renderTrack();};
try{
 tracks=offline?globalThis.previewTracks:await api("/api/tracks");
 $("track").replaceChildren();
 for(const [id,t] of Object.entries(tracks))$("track").append(new Option(t.title,id));
 $("track").disabled=false;
 if(Object.hasOwn(tracks,game.track))$("track").value=game.track;
 setupGame();renderTrack();if(!offline)status();
}catch(e){error(e.message);}
if(demo && tracks.dsa){
  document.body.classList.add("demo");
  const start=el("button","primary","Record 15s demo");
  const info=el("span","demo-info","Share this HabitForge tab only. The sample scan runs automatically.");
  const tools=el("div","demo-tools");
  const back=el("a","brand","HabitForge");back.href="/";tools.append(back,info,start);
  document.querySelector(".head").replaceChildren(tools);$("demoTools").hidden=true;
  fillSamples();
  const handle=crypto.randomUUID();
  navigator.mediaDevices?.setCaptureHandleConfig?.({handle,permittedOrigins:[location.origin]});
  start.onclick=async()=>{
    if(busy||recorder)return;
    let capture;
    start.disabled=true;
    try{
      if(!navigator.mediaDevices?.getDisplayMedia)throw Error("Open this page in desktop Chrome or Edge.");
      capture=await navigator.mediaDevices.getDisplayMedia({video:{displaySurface:"browser"},audio:false,preferCurrentTab:true});
      const track=capture.getVideoTracks()[0];
      if(track.getSettings().displaySurface!=="browser" || (track.getCaptureHandle && track.getCaptureHandle()?.handle!==handle))throw Error("Choose the HabitForge browser tab only.");
      const mime=["video/mp4;codecs=avc1.42001f","video/webm;codecs=vp8","video/webm"].find(t=>MediaRecorder.isTypeSupported(t));
      const video=new MediaRecorder(capture,mime?{mimeType:mime,videoBitsPerSecond:5000000}:undefined);
      const parts=[];
      video.ondataavailable=e=>{if(e.data.size)parts.push(e.data)};
      $("track").value="dsa";renderTrack();window.scrollTo(0,0);
      let done=false;
      video.onstop=()=>{
        track.stop();start.disabled=false;start.textContent="Record 15s demo";
        if(!done||!parts.length||$("results").hidden||!$("results").querySelector(".live-note")){
          info.textContent="Recording skipped. Check the scan result and retry.";return;
        }
        const link=el("a","subtle","Save recording");
        link.download="HabitForge-Prism-"+Date.now()+(video.mimeType.includes("mp4")?".mp4":".webm");
        link.href=URL.createObjectURL(new Blob(parts,{type:video.mimeType}));
        info.replaceChildren(link);link.click();
      };
      video.start(500);
      const began=performance.now();
      const tick=setInterval(()=>{
        if(video.state!=="recording"){clearInterval(tick);return;}
        const ms=performance.now()-began;
        info.textContent="DSA · Sample answers · Live Prism scan";start.textContent=Math.max(0,Math.ceil((15000-ms)/1000))+"s";
        if(ms>=15000){clearInterval(tick);done=true;video.stop();}
      },100);
      const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
      await wait(1300);
      if(video.state!=="recording")return;
      fillSamples();
      await wait(2200);
      if(video.state!=="recording")return;
      $("scan-form").requestSubmit();
      await wait(6600);
      if(video.state==="recording"&&!$("recovery").hidden)$("recovery").scrollIntoView({behavior:"smooth",block:"end"});
    }catch(e){capture?.getTracks().forEach(t=>t.stop());start.disabled=false;info.textContent=e.message;}
  };
}



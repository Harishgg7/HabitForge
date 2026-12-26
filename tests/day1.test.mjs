import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import {tracks} from '../habitforge.mjs';
process.env.PORT='0';
process.env.HOST='127.0.0.1';
process.env.SARVAM_API_KEY='test-only-sentinel';
const {server}=await import('../server.mjs');
if(!server.listening)await new Promise(resolve=>server.once('listening',resolve));
const url='http://127.0.0.1:'+server.address().port;
test.after(()=>server.close());
test('dashboard, static bundle and offline build contain no test key',async()=>{
 for(const path of ['/','/app.js','/style.css','/api/status','/api/tracks']){
  const res=await fetch(url+path);assert.equal(res.status,200);
  const text=await res.text();assert.ok(!text.includes(process.env.SARVAM_API_KEY));
  if(path==='/app.js')new vm.Script('(async()=>{'+text+'})()');
 }
 assert.equal((await fetch(url+'/.env')).status,404);
 const html=await readFile(new URL('../HabitForge.html',import.meta.url),'utf8');
 assert.ok(html.includes('globalThis.previewTracks=')&&!html.includes('test-only-sentinel'));
 new vm.Script('(async()=>{'+html.split('<script type="module">')[1].split('</script>')[0]+'})()');
});
test('origin guard refuses cross-site POST',async()=>{
 const res=await fetch(url+'/api/comeback/scan',{method:'POST',headers:{origin:'https://invalid.example'}});
 assert.equal(res.status,403);
});
test('single scan, full scan and voice goal through HTTP with stubbed provider',async t=>{
 const real=globalThis.fetch,seen=[];
 t.mock.method(globalThis,'fetch',async (endpoint,opt)=>{
  if(!endpoint.startsWith('https://api.sarvam.ai/'))return real(endpoint,opt);
  assert.equal(opt.headers['api-subscription-key'],'test-only-sentinel');
  seen.push(endpoint.split('/').at(-1));
  if(endpoint.endsWith('/dictate'))return Response.json({text:'Learn DSA'});
  if(endpoint.endsWith('/speech-to-text'))return Response.json({transcript:'trees'});
  if(endpoint.endsWith('/completions'))return Response.json({choices:[{message:{content:JSON.stringify({topics:Array(5).fill({title:'Arrays',task:'Practice'})})}}]});
  const answers={};
  for(const k of Object.keys(JSON.parse(opt.body).questions)){
   answers[k]=k.endsWith('state')?{type:'choice',choice:'rusty',probabilities:{rusty:.6,solid:.3,faded:.1}}:{type:'score',score:2};
  }
  return Response.json({model:'sarvam-prism',answers});
 });
 const post=async(path,body,type='application/json')=>{
  const r=await real(url+'/api/'+path,{method:'POST',headers:{'content-type':type},body:typeof body==='string'?body:JSON.stringify(body)});
  assert.equal(r.status,200);return r.json();
 };
 assert.equal((await post('comeback/scan-turn',{track:'dsa',topic:'bst',answer:'Go left if smaller.'})).results.length,1);
 assert.equal((await post('comeback/scan',{track:'german',answers:Object.fromEntries(tracks.german.topics.map(t=>[t.id,t.example]))})).results.length,3);
 assert.equal((await post('goals/from-voice','fixture','audio/webm')).plan.length,5);
 assert.equal((await post('transcribe','fixture','audio/webm')).transcript,'trees');
 assert.deepEqual(seen,['systemone','systemone','dictate','completions','speech-to-text']);
});
test('quest progression, retry, daily reset and XP persist locally',async()=>{
 const game=await readFile(new URL('../public/game.js',import.meta.url),'utf8');
 const ctx={tracks,location:{protocol:'file:'},localStorage:{setItem(k,v){this.saved=v}},assert};
 vm.runInNewContext(game+`
 drawTrail=()=>{};
 const $=()=>({value:'dsa'});
 let box;
 openCard=(a,title)=>box={title,items:[],append(...items){this.items.push(...items)}};
 action=(title,c,fn)=>({title,fn});el=()=>({setAttribute(){}});
 quest(1);assert.equal(box.title,'Quest locked');
 quest(0);box.items[0].fn({currentTarget:{classList:{add(){}}}});assert.equal(getXP(),0);
 box.items[1].fn();assert.equal(getXP(),30);
 quest(0);box.items[1].fn();assert.equal(getXP(),30);
 quest(1);box.items[0].fn();assert.equal(getXP(),60);
 assert.equal(JSON.parse(localStorage.saved).wins.length,2);
 game.date='old';today();assert.equal(game.daily.length,0);assert.equal(getXP(),60);
 for(const track of Object.values(tracks))for(const t of track.topics)assert.ok(challenges[t.id]);
 `,ctx);
});

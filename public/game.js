const challenges={
 traversal:["A tree has root 4, left child 2 and right child 6. Which order is inorder?",["4, 2, 6","2, 4, 6","2, 6, 4"],1,"Inorder visits the left subtree, the root, then the right subtree."],
 bst:["You are looking for 7 in a binary search tree. The root is 8 and its left child is 5. Where do you go?",["Left, then right","Right, then left","Left, then left"],0,"7 is smaller than 8 and larger than 5. Follow those two comparisons."],
 graphs:["You need the shortest path in an unweighted graph. Which traversal explores nodes one layer at a time?",["DFS with recursion","DFS with a stack","BFS with a queue"],2,"A queue processes each layer before the next one."],
 greetings:["Which greeting means good morning?",["Tschüss","Guten Morgen","Gute Nacht"],1,"Morgen means morning. Tschüss is a farewell."],
 introductions:["Which sentence tells someone you are from Chennai?",["Ich komme aus Chennai.","Ich heiße Chennai.","Guten Tag, Chennai."],0,"Use Ich komme aus followed by the place you are from."],
 numbers:["Complete the sequence. Eins, zwei, drei, …",["fünf","sechs","vier"],2,"Drei is three, vier is four, and fünf is five."]
};
const icons=['tree','tower','crystal'];
const offline=location.protocol==='file:'||!!globalThis.previewTracks;
const demo=location.search==='?demo'&&!offline;
const gameKey='habitforge-trail-v2';
const dateKey=()=>new Date().toLocaleDateString('en-CA');
let game={wins:[],daily:[],date:dateKey(),track:'dsa',scans:0};
try{const saved=JSON.parse(localStorage.getItem(gameKey));if(saved&&Array.isArray(saved.wins)&&Array.isArray(saved.daily))game={...game,...saved}}catch{}
function save(){try{localStorage.setItem(gameKey,JSON.stringify(game))}catch{}}
function today(){if(game.date!==dateKey()){game.date=dateKey();game.daily=[]}}
function getXP(){return game.wins.length*30+game.scans*20}
function mark(key){today();if(!game.daily.includes(key))game.daily.push(key);save();drawTrail()}
function getTopics(){return tracks[$('track').value].topics}
function icon(name){const c=el('canvas');c.width=c.height=24;c.dataset.art=name;return c}
function action(label,cls,fn){const btn=el('button',cls,label);btn.type='button';btn.onclick=fn;return btn}
function drawTrail(){
 today();
 const topics=getTopics(),won=t=>game.wins.includes(t.id),current=topics.findIndex(t=>!won(t));
 const cleared=topics.filter(won).length;
 $('count').textContent=cleared+' / '+topics.length+' quests';
 $('locationName').textContent=$('track').value==='dsa'?'Ember Valley':'Frostfall Lake';
 const xp=getXP(),lvl=Math.floor(xp/60)+1;
 $('level').textContent='Lv. '+lvl;
 $('levelShield').textContent=lvl;
 $('rankLabel').textContent='Level '+lvl;
 $('rank').textContent=['Explorer','Pathfinder','Ranger','Trailblazer'][Math.min(lvl-1,3)];
 $('xp').textContent=xp+' XP';
 $('fill').style.width=xp%60/60*100+'%';
 $('fill').parentElement.setAttribute('aria-valuenow',xp%60);
 $('nextLevel').textContent=(60-xp%60)+' XP to level '+(lvl+1);
 $('trophyCount').textContent=(Number(game.wins.length>0)+Number(game.scans>0)+Object.values(tracks).filter(t=>t.topics.every(won)).length)+'/4';
 $('path').replaceChildren();
 topics.forEach((t,i)=>{
  const state=won(t)?'cleared':i===current?'now':'locked';
  const btn=action('','node '+state,()=>quest(i));
  btn.style.left=sites[i][0]/384*100+'%';
  btn.style.top=sites[i][1]/176*100+'%';
  const label=el('span','nodeName',t.name);
  label.prepend(glyph(won(t)?'check':state==='now'?'play':'lock'));
  btn.append(label);
  btn.setAttribute('aria-label',t.name+' '+(state==='now'?'current quest':state));
  $('path').append(btn);
 });
 $('nextTag').textContent=current<0?'Trail complete':'Quest '+(current+1)+' of 3';
 if(current>=0)$('nextTag').append(el('span','reward','+30 XP'));
 $('nextName').textContent=current<0?'All three quests cleared':topics[current].name;
 $('play').textContent=current<0?'Replay':'Play quest';
 $('play').append(glyph('right'));
 $('play').onclick=()=>quest(Math.max(0,current));
 const missions=[['practice','Try a challenge','scroll'],['win','Clear a quest','sword'],['scan','Complete a memory scan','crystal']];
 $('missions').replaceChildren();
 for(const [key,label,art] of missions){
  const done=game.daily.includes(key),row=action('','mission'+(done?' done':''),()=>{
    if(key==='scan')focusScan(true);
    else quest(Math.max(0,current));
  });
  const status=el('i');
  if(done)status.append(glyph('check'));
  row.append(icon(art),el('span','',label),status);
  row.setAttribute('aria-label',label+(done?', complete':', incomplete'));
  if(offline&&key==='scan'){row.disabled=true;status.replaceChildren(glyph('lock'));row.title='Requires the live app'}
  $('missions').append(row);
 }
 $('dailyCount').textContent=game.daily.length+'/3';
 paintIcons();paintLand($('track').value,current);
}
function openCard(art,title,text){
 const box=$('dialogBody'),h=el('h3','',title);h.id='modalTitle';
 box.classList.remove('quiz');
 box.replaceChildren(icon(art),h,el('p','',text));paintIcons(box);
 if(!$('modal').open)$('modal').showModal();
 return box;
}
function quest(i,recovery=false){
 const topics=getTopics(),t=topics[i],first=topics.findIndex(x=>!game.wins.includes(x.id));
 if(!recovery&&first!==-1&&i>first&&!game.wins.includes(t.id)){
  const box=openCard('chest','Quest locked','Clear '+topics[first].name+' to continue along this trail.');
  box.append(action('Play '+topics[first].name,'violet',()=>quest(first)));return;
 }
 const [q,choices,correct,explanation]=challenges[t.id];
 const box=openCard(icons[i],t.name,q);
 box.classList?.add('quiz');
 const feedback=el('p','feedback');feedback.setAttribute('role','status');
 choices.forEach((choice,j)=>box.append(action(choice,'answer',e=>{
  mark('practice');
  if(j!==correct){e.currentTarget.classList.add('wrong');e.currentTarget.disabled=true;feedback.textContent='Try again. '+explanation;return}
  const fresh=!game.wins.includes(t.id);
  if(fresh)game.wins.push(t.id);
  mark('win');
  const next=topics.findIndex(x=>!game.wins.includes(x.id));
  const finish=openCard('chest',fresh?'Quest cleared! +30 XP':'Practice complete',explanation);
  finish.append(action(next<0?'View trophies':'Next quest →','gold',()=>next<0?trophies():quest(next)));
 })));
 box.append(feedback);
}
function trophies(){
 const box=openCard('trophy','Trophy room',getXP()+' XP earned on this device. First clears award 30 XP. Your first personal scan each day earns 20 XP.');
 for(const [title,desc,won] of [
  ['First spark','Clear your first challenge',game.wins.length>0],
  ['Forest keeper','Complete the DSA trail',tracks.dsa.topics.every(t=>game.wins.includes(t.id))],
  ['Wordsmith','Complete the German trail',tracks.german.topics.every(t=>game.wins.includes(t.id))],
  ['Back in action','Complete a personal Prism scan',game.scans>0]
 ]){
  const line=el('div','award badge'+(won?' won':''),title);line.prepend(icon(({ 'First spark':'flame','Forest keeper':'tree',Wordsmith:'scroll','Back in action':'crystal'})[title]));line.append(el('small','',desc));line.append(glyph(won?'check':'lock'));box.append(line);paintIcons(line);
 }
}
function focusScan(show){
 if(!show&&(busy||recorder))return;
 $('scan').hidden=!show;
 $('dashboard').hidden=show;
 $('pageTitle').textContent=show?'Memory scan':'Quest map';
 document.title='HabitForge · '+$('pageTitle').textContent;
 $('error').hidden=true;
 $('homeNav').classList.toggle('selected',!show);
 $('scanNav').classList.toggle('selected',show);
 window.scrollTo({top:0,behavior:'smooth'});
}
function setupGame(){
 $('goal').onclick=voicePlan;
 $('brand').onclick=e=>{e.preventDefault();focusScan(false)};
 $('homeNav').onclick=$('closeScan').onclick=()=>focusScan(false);
 $('scanNav').onclick=$('scanStart').onclick=()=>focusScan(true);
 $('profile').onclick=$('allBadges').onclick=$('badges').onclick=trophies;
 $('modal').oncancel=e=>{if(busy)e.preventDefault()};
 $('close').onclick=()=>{if(!busy)$('modal').close()};
 if(offline){
  $('connection').textContent='Offline preview · Progress saved on this device';
  $('demoTools').replaceChildren(el('span','','Start-HabitForge.cmd enables live AI'));
  $('hint').textContent='Open Start-HabitForge.cmd to enable Sarvam voice and recall scoring. The skill trail is playable offline.';
 }
 if(demo){$('dashboard').hidden=true;$('scan').hidden=false;$('track').value='dsa'}
 drawTrail();
}

function voicePlan(){
 if(recorder)return;
 const box=openCard('crystal','Your voice plan',offline?'Open Start-HabitForge.cmd to turn a spoken goal into five practice sessions.':'Describe a skill you want to learn in under 29 seconds. Sarvam Dictate and 105B will create five 15-minute sessions. Your plan stays in this browser.');
 if(game.plan){
  box.append(el('strong','',game.plan.goal));
  game.plan.plan.forEach((t,i)=>{const row=el('div','award',(i+1)+'. '+t.title);row.append(el('small','',t.task));box.append(row)});
 }
 if(!offline){
  const message=el('p'),button=action('Speak your goal','violet',()=>record(message,button,true));
  box.append(message,button);
 }
}


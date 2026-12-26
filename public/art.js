// Original low-resolution sprites and landscape. Pixels stay sharp at any zoom.
const palette={x:'#14122b',d:'#32224e',p:'#62448e',v:'#a473ff',w:'#fff1cd',s:'#d3a7ff',y:'#ffcf60',o:'#ff9135',r:'#e64446',b:'#76304c',t:'#174153',g:'#1a8d80',l:'#58dfaa',m:'#c1ff9e',a:'#689bff',c:'#7ff8ff',h:'#e5e8ff',n:'#586285'};
const sprites={
 knight:[
 '       xxxx','      xrrrox','    xxrroox','   xrrrxxx','   xbbxxxxx','  xxnnnhhhxx','  xnnnhhhhhhx',' xnnhhhhwwhhx',' xnnnhhhhhhhhx',' xnnxxxxxxxxxx',' xnnxdxxcxccxx',' xnnxdxxcxccxx','  xnnxxxxxxxx','xxxrrrrroooox','xrrrbbrrrrrxx','xxbbxnnnhhxx',' xbxnnxhyhnhx','  xxhnxhhhnhx','   xxxbbbbxx','    xnnxxnnx','   xxxx xxxx'],
 flame:['        o','       oo','      ooo','      oyoo','     oyyoo  o','  o ooyyyoooo','  oooyyyyyyoo',' ooyyyywyyyyoo',' oyyyywwyyyyyo','royyywwwyyyyyo','rooywwwwwyyyyo','rroywwwwwyyyo',' rroowwwyyyo','  rrrooooorr','    rrrrrr'],
 tree:['        m','       lml','      llmlg','      llllg','     lllllgg','    gllglgggg','      lllgg','     lllllgg','    lllglgggg','   gllgggggggt','     gllgggg','    llglggggg','   llgggggggtt','  gggggggtttttt',' ttttttttttttttt','       bo','       bo','      bboo'],
 tower:['        rrro','        rrr','        br','        n','       hhh','      hhhhn','     hhhhnnn','    hhhnnnnnn','    nnnnynnnn','    nnnnynnnn','    ddddddddd','  h h h h h h h','  hhhhhhhhnnnnn','   nnnnhhnnnnn','   hnhnnnnnndd','   nhnnxxxnndn','   nnnxxxxxdnd','   dnnxoooxdnd','  ddddxoooxdddd'],
 crystal:['        w','       wcs','      wccvs','     wccavvv','    wcccavvvp','   wcccaaavvvp','  wcccaaaavvvvp','  wcaaaaavvvvvp','   wcaavvvvppp','    wavvvvppp','     vvvvppp','      vvvpp','       vvp','        v'],
 chest:['  yyyyyyyyyyy',' yyooyooooyyyo',' yoooyooooyooo',' yoooyooooyooo','yyyyyyyyyyyyyyy','bbbbbbyyybbbbbb','yoobbbyxybbbooy','yooobbyyybbbooy','yoobbbbbbbbbooy','yyyyyyyyyyyyyyy'],
 trophy:['    yyyyyyyyy','  yywyyyyyyyoyy',' yy ywyyyyyyo yy',' y  ywyyyyyyo  y',' yy oyyyyyyyo yy','  yyooyyyyyyoyy','    ooyyyyyo','     ooyyyo','       oyo','       oyo','      oyyyo','    yyyyyyyyy','   obbbbbbbbbo','   ooyyyyyyyoo']
};
function sprite(ctx,name,x,y,z=1){
 const rows=sprites[name], width=Math.max(...rows.map(r=>r.length));
 rows.forEach((row,j)=>[...row].forEach((p,i)=>{
  if(!palette[p])return;
  ctx.fillStyle=palette[p];ctx.fillRect(Math.round(x+(i-width/2)*z),Math.round(y+(j-rows.length)*z),z,z);
 }));
}
function paintIcons(parent=document){
 parent.querySelectorAll('[data-art]').forEach(c=>{
  const ctx=c.getContext('2d'), key=c.dataset.art;
  ctx.clearRect(0,0,24,24);sprite(ctx,key,12,Math.round((24+sprites[key].length)/2));
 });
}
Object.assign(sprites,{
 sword:['              hh','            hhcw','           hhcwa','          hhcwa','         hhcwa','        hhcwa','       hhcwa','  y   hhcwa','  oy hhcwa','   oyycwa','    oyyya','   pbyyyo','  pb  oyy',' pp    oo','yo','oy'],
 scroll:['   wwwwwwwwwww','  wywwwwwwwwwyo','  wyoyyyyyyyyyo','   wwwwwwwwwyo','   wybbbbbywyo','  wwwwwwwwwyo','  wybbbbbywyo','  wwwwwwwwyo','  wybbbywwyo',' wwwwwwwwyo',' wwwwwwwwyo','oyyyyyyyyyoo','oyooooooooyo',' boooooooob'],
 wave:['       c','    l  c  a','    l  c  a',' a  c  c  a  s',' a  c  c  a  s',' c  c  a  v  s',' c  a  a  v  v',' a  a  v  s  v','    a  v  s','    v  s  s','       s']
});
const symbols={
 map:'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3z M9 2v17M15 5v17',
 wave:'M3 10v4m4-8v12m5-16v20m5-15v10m4-7v4',
 trophy:'M6 3h12v6a6 6 0 0 1-12 0z M6 5H2v2a5 5 0 0 0 5 5m11-7h4v2a5 5 0 0 1-5 5m-5 3v5m-5 1h10',
 mic:'M9 5a3 3 0 1 1 6 0v7a3 3 0 1 1-6 0z M5 10v2a7 7 0 0 0 14 0v-2M12 19v3',
 book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
 down:'M6 9l6 6 6-6',pin:'M20 10c0 5-8 12-8 12s-8-7-8-12a8 8 0 1 1 16 0 M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
 lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 15v2',check:'M4 12l5 5L20 6',play:'M7 4l13 8-13 8z',
 right:'M9 6l6 6-6 6'
};
function glyph(name){
 const span=document.createElement('span');span.setAttribute('aria-hidden','true');
 span.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="'+symbols[name]+'"/></svg>';
 return span;
}
document.querySelectorAll('[data-symbol]').forEach(s=>s.replaceChildren(glyph(s.dataset.symbol)));
const sites=[[68,117],[192,77],[316,108]];
const world=document.getElementById('world'),view=world.getContext('2d');
const land=document.createElement('canvas');land.width=384;land.height=176;
const b=land.getContext('2d');
let seed=14,active=0;
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
function rect(ctx,x,y,w,h,c){
 ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))
}
function box(x,y,w,h,c){rect(b,x,y,w,h,c)}
function ellipse(x,y,rx,ry,c){
 for(let i=-ry;i<=ry;i++){const r=Math.round(rx*Math.sqrt(1-i*i/(ry*ry)));box(x-r,y+i,2*r+1,1,c)}
}
function fir(x,y,h,colors){
 box(x-1,y-h,2,h,colors[0]);
 for(let i=1;i<h-2;i++){
  const r=Math.floor(i*.24*(.56+(i%Math.max(3,Math.floor(h/5)))/(h/5)*.6));
  box(x-r,y-h+i,2*r+1,1,colors[0]);
  if(r>0)box(x-r,y-h+i,r+1,1,colors[1]);
  if(r>1&&rand()>.32)box(x-r,y-h+i,Math.ceil(r*.4),1,colors[2]);
 }
}
function island(x,y,r){
 for(let i=0;i<15;i++)box(x-r-9+rand()*2*r,y+11+rand()*10,rand()*17+3,1,'#dfadff7a');
 ellipse(x,y+12,r+1,6,'#341c56');
 ellipse(x,y+10,r+3,6,'#76ceda');
 for(let dx=-r;dx<=r;dx++){
  const curve=Math.sqrt(1-(dx/r)**2),base=y+Math.round(5*curve);
  const h=3+Math.floor(7*curve+rand()*3);
  box(x+dx,y-1,1,h+base-y,'#261d47');
  box(x+dx,y,1,h+base-y-3,['#4c325a','#643862','#855376','#49355c'][Math.floor((dx+r)/4)%4]);
  if(rand()>.72)box(x+dx,base,1,h-2,'#302248');
 }
 ellipse(x,y,r,8,'#174047');ellipse(x,y-2,r,8,'#398563');ellipse(x,y-3,r-2,7,'#94bd67');
 ellipse(x+3,y-3,r-9,5,'#ddba77');
 for(let k=0;k<92;k++){
  let d=(rand()*2-1)*(r-2),a=(rand()*2-1)*6*Math.sqrt(1-d*d/(r*r));
  if(Math.abs(d)>r*.5||Math.abs(a)>3)box(x+d,y-3+a,1+rand()*3,1,['#306c50','#65a255','#ffe093','#326645'][k%4]);
 }
 for(let k=0;k<12;k++){
  let dx=(rand()*2-1)*(r-4),dy=y+Math.floor(5*Math.sqrt(1-dx*dx/(r*r)));
  box(x+dx,dy,2,rand()*5+1,'#215555');box(x+dx,dy,1,rand()*3+1,'#58a373')
 }
}
function fortress(x,y,w,h){
 box(x,y-h,w,h,'#37294d');box(x+1,y-h,w-2,h-1,'#857297');box(x+1,y-h,3,h-1,'#efad94');
 box(x+w-4,y-h,3,h,'#554374');
 for(let i=0;i<12;i++)box(x+2+rand()*(w-5),y-h+rand()*(h-2),2,1,'#654974');
 for(let i=5;i<h-2;i+=9){box(x+Math.floor(w/2)-1,y-h+i,3,5,'#332049');box(x+Math.floor(w/2),y-h+i+1,1,3,'#ffd37a')}
 for(let j=0;j<w+6;j++){
  const r=Math.floor(j*.51);
  box(x+Math.floor(w/2)-r,y-h-w-6+j,r*2+1,1,'#31204f');
  box(x+Math.floor(w/2)-r+1,y-h-w-6+j,r,1,'#875489');
  if(j>2)box(x+Math.floor(w/2)-r+1,y-h-w-6+j,1,1,'#ffac87')
 }
 box(x-2,y-h-1,w+4,2,'#352345')
}
function paintLand(which,current){
 active=current;seed=which==='german'?352:147;
 const winter=which==='german';
 const sky=b.createLinearGradient(0,0,0,99);
 const hues=winter?['#28236f','#5856af','#55bace','#ffdeac','#97b6ea']:['#422983','#a751a1','#ec7b96','#ffc181','#ffdd91'];
 hues.forEach((c,i)=>sky.addColorStop(i*.25,c));box(0,0,384,176,sky);
 for(let i=0;i<130;i++){let x=rand()*384,y=rand()*44;box(x,y,1,1,'#fff4d999');if(i%13===0){box(x-1,y,3,1,'#ffebcc');box(x,y-1,1,3,'#ffebcc')}}
 for(let r=42;r>17;r-=5)ellipse(253,55,r,r,'#ffbb6519');
 ellipse(253,55,18,18,winter?'#e1fdff':'#fff2b2');
 for(let i=0;i<23;i++){
  const x=rand()*398-20,y=12+rand()*57;
  for(let j=0;j<6;j++)box(x+rand()*35,y-rand()*5,rand()*20+4,rand()*2+1,y<31?'#eeaae340':'#ffe0bc66');
  box(x,y,rand()*34+12,1,'#fff6bf8c')
 }
 const ridge=(base,amp,phase,color,light)=>{
  for(let x=0;x<384;x++){
   const y=base+amp*(.5*Math.sin(x*.059+phase)+.31*Math.sin(x*.13)+.14*Math.sin(x*.29+phase))+.9*rand();
   box(x,y,1,107-y,color);if(Math.sin(x*.059+phase+1.5)>.2)box(x,y,1,1+rand()*4,light)
  }
 };
 ridge(73,26,1,winter?'#738ac1':'#b3598c','#ffb390');
 ridge(88,19,5,winter?'#485fa1':'#694584','#97579d');
 for(let i=0;i<210;i++){let x=rand()*384;fir(x,106,5+rand()*13+Math.sin(x*.058)*6,['#41366b','#503077','#65437a'])}
 const lake=b.createLinearGradient(0,102,0,176);lake.addColorStop(0,'#a473ae');lake.addColorStop(.21,'#635698');lake.addColorStop(.6,'#374879');lake.addColorStop(1,'#172443');box(0,102,384,74,lake);
 for(let i=0;i<430;i++){let x=rand()*384,y=102+rand()*74;box(x,y,rand()*12,1,Math.abs(x-250)<17+rand()*23?'#ffba9588':i%2?'#b58fe152':'#303e763d')}
 for(let k=0;k<2;k++){
  const a=sites[k],c=sites[k+1];
  for(let t=0;t<1;t+=.049){
   const x=a[0]+(c[0]-a[0])*t,y=a[1]+(c[1]-a[1])*t+Math.sin(Math.PI*t)*(k?-9:9)-2;
   box(x-1,y-1,5,4,'#3b285b99');box(x,y,3,2,k<active||active<0?'#87ffcf':'#ffedb4');
  }
 }
 const leaves=['#183350','#1e5855','#61a969'];
 sites.forEach(([x,y],i)=>{
  island(x,y,i===1?39:41);
  if(i===0){
   for(const [dx,h] of [[-27,28],[-18,40],[-10,24],[22,35],[30,24]])fir(x+dx,y-4,h,leaves);
   box(x-5,y-16,12,14,'#a95443');box(x-8,y-14,17,2,'#4a3041');
   for(let n=0;n<12;n++)box(x-n,y-26+n,2*n,1,n<6?'#ffba61':'#ec7942');
   box(x-3,y-10,6,8,'#492040');box(x-1,y-9,2,5,'#ffe668')
  }else if(i===1){
   fir(x-27,y-3,23,leaves);fir(x+28,y-3,18,leaves);
   fortress(x-16,y-4,10,21);fortress(x+6,y-5,11,25);fortress(x-6,y-6,12,32);
   box(x,y-64,1,13,'#371d47');box(x+1,y-64,10,6,'#ed435c');box(x+10,y-62,6,4,'#ff804d');
   box(x-17,y-13,36,9,'#775882');box(x-4,y-11,8,8,'#371d47');box(x-2,y-9,4,6,'#ffbc60');
   for(let j=0;j<7;j++)box(x-17+j*5,y-16,3,4,'#da98a1')
  }else{
   fir(x-29,y-4,22,leaves);fir(x+24,y-3,31,leaves);
   for(let j=0;j<3;j++)box(x-16+j*2,y-4-j*3,32-j*4,3,j%2?'#9b78bd':'#493476');
   ellipse(x,y-25,19,21,'#b28aff40');sprite(b,'crystal',x,y-9,2);
   sprite(b,'crystal',x+16,y-5);sprite(b,'crystal',x-16,y-5)
  }
 });
 for(let i=0;i<5;i++){let x=rand()*34+109,y=rand()*25+22;box(x,y,2,1,'#4b2b59');box(x+2,y+1,1,1,'#4b2b59');box(x+3,y,2,1,'#4b2b59')}
 for(let i=0;i<116;i++){let x=rand()*384;fir(x,185,rand()*14+8+Math.pow(Math.abs((x-192)/192),9)*78,['#0e142b','#151b36','#222447'])}
 if(active>=0){
  const [x,y]=sites[active];
  ellipse(x-10,y+1,10,2,'#4a344e');sprite(b,'knight',x-10,y+1);
 }else sprite(b,'chest',sites[2][0]-8,110);
 if(winter){box(0,0,384,176,'#75cfff23')}
 animateWorld(0);
}
function animateWorld(t){
 view.drawImage(land,0,0);
 for(let k=0;k<28;k++){
  const x=(k*137)%384,y=116+(k*11)%50;
  rect(view,x+Math.sin(t/1300+k)*3,y,3,1,'#ffead99d')
 }
 for(let k=0;k<21;k++){
  const x=(k*83)%384,y=11+(k*23)%81;
  if(Math.sin(k+t/720)>.6)rect(view,x,y,1,1,'#fff5c8');
 }
 if(active>=0){
  const [x,y]=sites[active],cy=y-30+Math.round(1.6*Math.sin(t/320));
  for(let j=0;j<5;j++)rect(view,x-14+j,cy+j,9-j*2,1,'#ffdf5b')
 }
}
function paintPortal(){
 const ctx=document.getElementById('portal').getContext('2d');
 const px=(x,y,w,h,c)=>rect(ctx,x,y,w,h,c);
 const glow=ctx.createRadialGradient(52,32,1,52,32,55);
 glow.addColorStop(0,'#ae79fa');glow.addColorStop(1,'#43267300');px(0,0,112,56,glow);
 for(let n=0;n<7;n++)px(7+n*4,54-n*2,90-n*8,2,n%2?'#422a72':'#8e61ce');
 for(let y=-20;y<=10;y++){
  const half=y<0?Math.round(Math.sqrt(400-y*y)):20;
  px(52-half,32+y,half*2+1,1,'#553880');
  if(half>5)px(57-half,32+y,half*2-9,1,'#c9afff');
  if(half>7)px(59-half,32+y,half*2-13,1,'#9251ff');
  if(half>9)px(61-half,32+y,half*2-17,1,'#3a2168');
 }
 for(let i=0;i<17;i++){
  const a=i*Math.PI/16;px(50+Math.cos(a)*19,30-Math.sin(a)*19,4,4,i%2?'#ad79ee':'#734391')
 }
 for(let i=0;i<4;i++){px(31,27+i*4,6,3,'#8856bd');px(68,27+i*4,6,3,'#7148a9')}
 for(let i=0;i<34;i++)px(6+i*47%93,7+i*19%36,1,1,'#f3d5ff');
 sprite(ctx,'crystal',52,39);sprite(ctx,'crystal',27,49);sprite(ctx,'crystal',78,49)
}
paintIcons();paintPortal();
if(!matchMedia('(prefers-reduced-motion: reduce)').matches)setInterval(()=>{if(!document.hidden&&world.offsetWidth)animateWorld(performance.now())},120);

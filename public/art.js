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
function scene(){
 const world=document.getElementById('world'),ctx=world.getContext('2d');
 const base=document.createElement('canvas');base.width=440;base.height=120;
 const b=base.getContext('2d');let seed=157;
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
 function box(x,y,w,h,color){b.fillStyle=color;b.fillRect(Math.floor(x),Math.floor(y),w,h)}
 const sky=b.createLinearGradient(0,0,0,98);
 ['#33266b','#7046a1','#be62a0','#ff917d','#ffd775','#fc9793'].forEach((color,i)=>sky.addColorStop(i/5,color));
 box(0,0,440,120,sky);
 for(let i=0;i<112;i++){let x=rnd()*440,y=rnd()*42;box(x,y,1,1,'#ffedca99');if(i%14===0){box(x-1,y,3,1,'#fff5d8');box(x,y-1,1,3,'#fff5d8')}}
 const disk=(x,y,r,color)=>{for(let dy=-r;dy<=r;dy++){let dx=Math.round(Math.sqrt(r*r-dy*dy));box(x-dx,y+dy,2*dx+1,1,color)}};
 disk(305,58,31,'#ffbc6f26');disk(305,58,25,'#ffbc6f4d');disk(305,58,20,'#ffed9e');
 for(let i=0;i<24;i++){
  let x=150+rnd()*300,y=11+rnd()*49;
  for(let j=0;j<7;j++)box(x+rnd()*34,y-rnd()*5,5+Math.floor(rnd()*27),1+Math.floor(rnd()*3),y<30?'#b47acf55':'#f899ae77');
  box(x-4,y,33,1,'#ffd59880')
 }
 const ridge=(points,color,edge,rough)=>{
  for(let i=1;i<points.length;i++){
   let [a,y1]=points[i-1],[end,y2]=points[i];
   for(let x=a;x<end;x++){
    let y=Math.round(y1+(x-a)*(y2-y1)/(end-a)+Math.sin(x*.47)*rough+rnd()*rough);
    box(x,y,1,120-y,color);
    if(y1<y2)box(x,y,1,Math.floor(rnd()*5)+1,edge);
   }
  }
 };
 ridge([[0,46],[140,55],[177,20],[203,63],[228,42],[273,74],[285,65],[302,78],[332,55],[358,70],[398,29],[440,57]],'#95518c','#e58797',1.5);
 ridge([[0,37],[189,74],[207,54],[242,83],[274,75],[309,91],[356,69],[394,58],[420,38],[440,63]],'#714286','#ad5e94',1);
 for(let i=0;i<50;i++){let y=84+rnd()*28;box(300+rnd()*52-26,y,Math.round(rnd()*15+1),1,'#f1909e77')}
 function tower(x,y,w,h){
  box(x,y-h,w,h,'#392c64');box(x,y-h,2,h,'#c77297');box(x+w-3,y-h,3,h,'#28234d');
  for(let j=0;j<w+4;j++){let v=Math.round(j*.56);box(x+w/2-v,y-h-w-3+j,v*2+1,1,'#37265a');box(x+w/2-v,y-h-w-3+j,1,1,'#f59b84')}
  for(let k=4;k<h-1;k+=8){box(x+3,y-h+k,1,3,'#ffcf70');if(w>7)box(x+6,y-h+k,1,3,'#f98d62')}
  box(x-1,y-h+1,w+2,2,'#281c48');
 }
 tower(357,70,9,26);tower(373,68,9,32);tower(364,68,12,43);tower(351,72,7,17);tower(382,69,7,20);
 box(370,3,1,12,'#291f42');box(371,4,7,3,'#ff594f');box(377,5,5,2,'#ffa25a');
 ridge([[0,79],[173,74],[233,90],[290,109],[326,89],[349,67],[385,62],[407,78],[440,65]],'#372b61','#714584',1);
 function pine(x,y,h,color){
  box(x,y-h,1,h,color);
  for(let i=3;i<h-2;i++){let w=Math.floor(i*.22*(.55+(i%6)/10));box(x-w,y-h+i,w*2+1,1,color)}
 }
 for(let i=0;i<95;i++){let x=rnd()*440;pine(x,102+Math.sin(x*.04)*9,6+rnd()*14,'#2e2556')}
 for(let i=0;i<32;i++){let x=391+rnd()*60;pine(x,100-(x-391)*.6,11+rnd()*32,'#201d44')}
 for(let i=0;i<42;i++){let x=130+rnd()*100;pine(x,106,15+rnd()*45,'#1a193a')}
 ridge([[0,80],[195,78],[227,85],[253,84],[268,88],[289,93],[296,104],[290+25,116],[340,119],[403,82],[440,75]],'#17162e','#422954',.8);
 for(let i=0;i<88;i++){let x=218+rnd()*73;box(x,85+Math.max(0,(x-254)*.25)+rnd()*6,1+rnd()*4,1,rnd()>.6?'#e97a4c':'#8f4558')}
 for(let i=0;i<30;i++){let x=390+rnd()*53;pine(x,116,15+rnd()*41,'#141329')}
 for(let i=0;i<5;i++){let x=308+rnd()*30,y=22+rnd()*14;box(x,y,2,1,'#582f64');box(x+2,y+1,1,1,'#582f64');box(x+3,y,2,1,'#582f64')}
 sprite(b,'knight',247,87,2);
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
 function draw(t){
  ctx.drawImage(base,0,0);
  const glow=ctx.createRadialGradient(277,86,1,277,86,15+Math.sin(t/180)*2);
  glow.addColorStop(0,'#ffbc42af');glow.addColorStop(1,'#ff531000');ctx.fillStyle=glow;ctx.fillRect(257,66,40,40);
  sprite(ctx,'flame',277,91+Math.round(Math.sin(t/130)));
  for(let j=0;j<10;j++){const dy=(t/112+j*7)%21;ctx.fillStyle=dy<13?'#ffea74':'#ffac6888';ctx.fillRect(Math.round(277+Math.sin(j*25+dy/3)*5),Math.round(83-dy),1,1)}
 }
 draw(0);if(!still)setInterval(()=>{if(!document.hidden)draw(performance.now())},110);
}
scene();paintIcons();

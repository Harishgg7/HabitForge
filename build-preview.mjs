import {readFile, writeFile} from 'node:fs/promises';
import {tracks} from './habitforge.mjs';
const get = name => readFile(new URL('public/'+name,import.meta.url),'utf8');
const [html,css,art,game,app]=await Promise.all(['index.html','style.css','art.js','game.js','app.js'].map(get));
const publicData=Object.fromEntries(Object.entries(tracks).map(([id,t])=>[id,{...t,topics:t.topics.map(({reference,warmup,...x})=>x)}]));
const code='globalThis.previewTracks='+JSON.stringify(publicData)+';\n'+art+'\n'+game+'\n'+app.replace(/^import .*$/gm,'');
await writeFile(new URL('./HabitForge.html',import.meta.url),html
 .replace(/<link rel="stylesheet".*?<\/script>/,()=>'<style>'+css+'</style>')
 .replace('</body>',()=>'<script type="module">'+code+'</script></body>'));

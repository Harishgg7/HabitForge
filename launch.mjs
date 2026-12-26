import {spawn} from 'node:child_process';
import {existsSync} from 'node:fs';
import {once} from 'node:events';
import {join} from 'node:path';
import {createServer} from 'node:net';

process.env.HOST='127.0.0.1';
const probe=createServer();
try{
 probe.listen(4317,process.env.HOST);
 await once(probe,'listening');
 await new Promise(resolve=>probe.close(resolve));
 process.env.PORT='4317';
}catch{process.env.PORT='0'}
const {server}=await import('./server.mjs');
if(!server.listening)await once(server,'listening');
const base='http://127.0.0.1:'+server.address().port+'/';
const check=await fetch(base+'api/status',{signal:AbortSignal.timeout(5000)});
if(!check.ok)throw Error('Local status check failed');
console.log('Open this address in your browser if it does not open automatically:\n\n  '+base+'\n');
if(process.argv.includes('--check')){
 server.close();
}else{
 const candidates=[process.env.ProgramFiles,process.env['ProgramFiles(x86)'],process.env.LOCALAPPDATA]
  .filter(Boolean).flatMap(root=>[join(root,'Google','Chrome','Application','chrome.exe'),join(root,'Microsoft','Edge','Application','msedge.exe')]);
 const browser=candidates.find(existsSync)||'explorer.exe';
 const child=spawn(browser,[base],{detached:true,stdio:'ignore',windowsHide:true});
 child.on('error',()=>console.log('Copy the link above into Chrome.'));
 child.unref();
}

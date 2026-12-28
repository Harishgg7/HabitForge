import { randomBytes, createHash, scrypt, timingSafeEqual } from "node:crypto";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";

export const lifetime = 12 * 3600;
const random = () => randomBytes(32).toString("hex");
const digest = (value:string) => createHash("sha256").update(value).digest("hex");
const derive = (password:string,salt:string) => new Promise<Buffer>((resolve,reject)=>
  scrypt(password,salt,64,{N:131072,r:8,p:1,maxmem:192*1024*1024},
    (error,key)=>error?reject(error):resolve(key)));

export function openAccounts(file:string) {
  const db=new DatabaseSync(file);
  db.exec(`
    PRAGMA busy_timeout=3000;
    CREATE TABLE IF NOT EXISTS users(name TEXT PRIMARY KEY, salt TEXT, verifier TEXT,
      revision INTEGER DEFAULT 0, journal TEXT, skills TEXT);
    CREATE TABLE IF NOT EXISTS sessions(hash TEXT PRIMARY KEY, owner TEXT, binding TEXT, expires INTEGER);
    CREATE TABLE IF NOT EXISTS attempts(at INTEGER);
  `);
  const session=(token:string,now=Date.now())=>db.prepare(
    "SELECT name,binding,expires,revision,journal,skills FROM sessions JOIN users ON users.name=sessions.owner WHERE hash=? AND expires>?"
  ).get(digest(token),now);
  return {
    session,
    close:()=>db.close(),
    logout:(token:string)=>db.prepare("DELETE FROM sessions WHERE hash=?").run(digest(token)),
    save(token:string,binding:string,revision:number, journal:string|null,skills:string|null){
      return db.prepare(`UPDATE users SET journal=?,skills=?,revision=revision+1
        WHERE revision=? AND name=(SELECT owner FROM sessions WHERE hash=? AND binding=? AND expires>?)`)
        .run(journal,skills,revision,digest(token),binding,Date.now()).changes===1;
    },
    async authenticate(name:string,password:string,create:boolean,now=Date.now()){
      if(!/^[a-z0-9_-]{3,32}$/.test(name)||password.length<12||password.length>128)return 400;
      db.prepare("DELETE FROM attempts WHERE at<=?").run(now-60000);
      if(!db.prepare("INSERT INTO attempts SELECT ? WHERE (SELECT COUNT(*) FROM attempts)<10").run(now).changes)return 429;
      const user=db.prepare("SELECT salt,verifier FROM users WHERE name=?").get(name);
      const salt=String(user?.salt??random());
      const key=await derive(password,salt);
      if(create){
        if(!db.prepare("INSERT OR IGNORE INTO users(name,salt,verifier) VALUES(?,?,?)").run(name,salt,key.toString("hex")).changes)return 409;
      }else if(!user||!timingSafeEqual(key,Buffer.from(String(user.verifier),"hex")))return 401;
      db.prepare("DELETE FROM sessions WHERE expires<=?").run(now);
      const token=random();
      db.prepare("INSERT INTO sessions VALUES(?,?,?,?)").run(digest(token),name,random(),now+lifetime*1000);
      return token;
    }
  };
}

let store:ReturnType<typeof openAccounts>|undefined;
export function accounts(){
  const dir=join(process.cwd(),"data");
  mkdirSync(dir,{recursive:true,mode:0o700});
  return store??=openAccounts(process.env.KAIRO_TEST_DB==="1"?":memory:":join(dir,"accounts.sqlite"));
}

"use client";
import {createContext,useContext,useEffect,useRef,useState,type ReactNode} from "react";
import "./account.css";
import {Eye,EyeOff,Monitor} from "lucide-react";

type Profile={name:string;binding:string;expires:number;revision:number;journal:string|null;skills:string|null};
type Store=Pick<Storage,"getItem"|"setItem">;
const guest:Store={
  getItem:key=>localStorage.getItem(key),
  setItem:(key,value)=>localStorage.setItem(key,value)
};
const Account=createContext<{store:Store;name?:string;open?:()=>void}>({store:guest});
export const useAccount=()=>useContext(Account);
export function AccountButton(){
  const {open,name}=useAccount();
  return open?<button className="account-button" aria-haspopup="dialog" title={name?"Account: "+name:"Sign in"} onClick={open}>{name||"Sign in"}</button>:<span className="guest-label">Guest</span>;
}
async function request(action:string,body:object={}){
  const response=await fetch("/api/account",{method:"POST",headers:{"Content-Type":"application/json"},
    body:JSON.stringify({action,...body}),signal:AbortSignal.timeout(12000),cache:"no-store"});
  if(response.status===409&&(await response.json()).reason==="active-session")throw new Error("active-session");
  if(!response.ok)throw new Error(String(response.status));
  return response.json();
}

export function AccountRoot({local,signed,children}:{local:boolean;signed:boolean;children:ReactNode}){
  const dialog=useRef<HTMLDialogElement>(null);
  const [profile,setProfile]=useState<Profile|null|undefined>(signed?undefined:null);
  const [create,toggle]=useState(false);
  const [visible,reveal]=useState(false);
  const channelRef=useRef<BroadcastChannel|null>(null);
  const [error,fail]=useState("");
  const [busy,wait]=useState(false);
  const [sync,status]=useState("");
  const [store,setStore]=useState<Store>(guest);
  const pending=useRef(Promise.resolve());
  const blocked=useRef(false);
  const dirty=useRef(false);
  const retry=useRef(()=>{});
  const [expired,lock]=useState(false);
  const [retryable,allowRetry]=useState(false);
  useEffect(()=>{
    if(!local)return;
    let alive=true;
    let expiry:ReturnType<typeof setTimeout>;
    const channel=typeof BroadcastChannel==="function"?new BroadcastChannel("kairo-account"):null;
    channelRef.current=channel;
    let ended=false;
    const expire=()=>{
      ended=true;
      dirty.current=false;
      blocked.current=true;
      lock(true);
    };
    // Guest tabs retain their own unsaved drafts. Never automatically open another user's data.
    if(channel)channel.onmessage=()=>{if(signed)expire();};
    const protect=(event:BeforeUnloadEvent)=>{if(dirty.current){event.preventDefault();event.returnValue=true;}};
    window.addEventListener("beforeunload",protect);
    const reconnect=()=>retry.current();
    window.addEventListener("online",reconnect);
    const check=async()=>{
      try{
        const {profile:p}:{profile:Profile|null}=await request("session");
        if(!alive||ended)return;
        if(!p){setProfile(null);return;}
        expiry=setTimeout(expire,Math.max(0,p.expires-Date.now()));
        // Account records stay in memory. Never fall back to guest keys after a failed write.
        const slot=(key:string)=>key==="habitforge-journal-v1"?"journal":"skills";
        let writing=false;
        let generation=0;
        // Remain on the same revision until the server acknowledges that exact pair.
        let snapshot:Pick<Profile,"journal"|"skills"|"binding"|"revision">|undefined;
        let sent=0;
        const flush=()=>{
          if(writing||!alive||ended||!dirty.current||Date.now()>=p.expires)return;
          writing=true;
          allowRetry(false);
          status("Saving changes...");
          pending.current=(async()=>{
            while(alive&&!ended&&dirty.current){
              if(!snapshot){
                const {journal,skills,binding,revision}=p;
                snapshot={journal,skills,binding,revision};
                sent=generation;
              }
              await request("save",snapshot);
              if(!alive||ended)return;
              p.revision++;
              snapshot=undefined;
              dirty.current=sent!==generation;
            }
            blocked.current=false;
            status("");
          })().catch((e:Error)=>{
            blocked.current=true;
            if(e.message==="401"){expire();return;}
            if(e.message==="413"||e.message==="400"){
              status("Save rejected. Keep this tab open and copy your latest changes before reloading.");
              return;
            }
            if(e.message==="409"){
              status("A newer version exists in another tab. Copy any unsaved changes before reloading.");
              return;
            }
            status("Changes are only in this tab. Keep it open and retry when connected.");
            allowRetry(true);
          }).finally(()=>{writing=false;});
        };
        retry.current=flush;
        const accountStore:Store={
          getItem:key=>p[slot(key)],
          setItem(key,value){
            if(!alive||ended||p[slot(key)]===value)return;
            p[slot(key)]=value;
            generation++;
            dirty.current=true;
            if(!blocked.current)flush();
          }
        };
        setStore(accountStore);setProfile(p);
      }catch{if(alive)fail("Cannot open your account. Check the local server and retry.");}
    };
    if(signed)void check();
    const restore=(event:PageTransitionEvent)=>{if(event.persisted)location.reload();};
    window.addEventListener("pageshow",restore);
    return ()=>{alive=false;channel?.close();window.removeEventListener("online",reconnect);window.removeEventListener("beforeunload",protect);clearTimeout(expiry);window.removeEventListener("pageshow",restore);};
  },[local,signed]);
  if(expired)return <main className="account-wait"><h1>Session ended</h1><p>Your session expired or changed in another tab. Only saved changes are kept.</p><button onClick={()=>location.reload()}>Open Kairo</button></main>;
  if(profile===undefined)return <main className="account-wait" role="status">{error||"Opening your account..."}{error&&<button onClick={()=>location.reload()}>Retry</button>}</main>;
  async function submit(form:HTMLFormElement){
    wait(true);fail("");
    const values=new FormData(form);
    try{
      await pending.current;
      if(blocked.current&&!confirm("Sign out and discard unsaved changes?")){wait(false);return;}
      await request(profile?"logout":create?"register":"login",{binding:profile?.binding,name:values.get("name"),password:values.get("password")});
      form.reset();
      dirty.current=false;
      channelRef.current?.postMessage("changed");
      location.reload();
    }catch(e){
      const code=e instanceof Error?e.message:"";
      if(profile&&code==="401"){lock(true);return;}
      if(profile){fail("Sign-out failed. Reconnect to the local server and try again. You are still signed in.");wait(false);return;}
      fail(code==="active-session"?"Already signed in on another tab. Save your guest edits, then reload this page.":code==="401"?"Check your username and password.":code==="409"?"Username taken. Try another or sign in.":code==="429"?"Too many attempts. Try again in a minute.":"Could not connect. Check the local server and retry.");
      wait(false);
    }
  }
  return <Account.Provider value={{store,name:profile?.name,open:local?()=>{fail("");dialog.current?.showModal();}:undefined}}>
    {sync&&<div role="status" className="account-status">{sync}{retryable&&<button onClick={()=>retry.current()}>Retry saving</button>}</div>}
    {children}
    {local&&<dialog ref={dialog} className="account-panel" aria-labelledby="account-title" onCancel={e=>{if(busy)e.preventDefault();}}
      onClose={()=>{dialog.current?.querySelector("form")?.reset();fail("");toggle(false);reveal(false);}}>
      <form method="post" onSubmit={e=>{e.preventDefault();void submit(e.currentTarget);}}>
        <small className="account-caption"><Monitor size={16} aria-hidden="true"/>Kairo &middot; This PC only</small>
        <h2 id="account-title">{profile?profile.name:create?"Create account":"Sign in"}</h2>
        <p>{profile?sync||"Your tasks and practice are saved on this PC.":create?"Start with an empty planner and your own practice history.":"Return to your planner and practice on this PC."}</p>
        {!profile&&<>
          <label>Username{create&&<small>3 to 32 letters, numbers, underscores or hyphens</small>}<input name="name" required autoCapitalize="none" spellCheck={false} autoComplete="username" pattern="[a-zA-Z0-9_\-]{3,32}" title="3-32 letters, numbers, underscores or hyphens" maxLength={32}/></label>
          <div><label htmlFor="local-password">Password</label>
            <div className="password-field">
              <input id="local-password" name="password" type={visible?"text":"password"} required minLength={12} maxLength={128} autoComplete={create?"new-password":"current-password"}/>
              <button type="button" aria-label={visible?"Hide password":"Show password"} onClick={()=>reveal(!visible)}>{visible?<EyeOff size={18}/>:<Eye size={18}/>}</button>
            </div>
          </div>
          {create&&<p>Use a unique password of at least 12 characters. There’s no password reset.</p>}
        </>}
        {error&&<p role="alert">{error}</p>}
        <button disabled={busy} className="submit">{busy?"Please wait...":profile?"Sign out":create?"Create account":"Sign in"}</button>
        {!profile&&<button type="button" disabled={busy} onClick={()=>{toggle(!create);reveal(false);fail("");}}>{create?"I have an account":"Create a local account"}</button>}
        <p className="guest-note">{profile?"Signing out returns you to the shared guest planner.":"Guest activity stays separate and visible to anyone using this browser."} Save open edits before switching.</p>
        <button type="button" disabled={busy} onClick={()=>dialog.current?.close()}>{profile?"Back to Kairo":"Continue as guest"}</button>
      </form>
    </dialog>}
  </Account.Provider>;
}

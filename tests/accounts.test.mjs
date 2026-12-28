import {mkdtempSync,unlinkSync,rmdirSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import test from "node:test";
import assert from "node:assert/strict";
import {openAccounts,lifetime} from "../src/lib/accounts.ts";

test("local accounts isolate records, reject stale sessions and expire",async t=>{
  const db=openAccounts(":memory:");
  t.after(()=>db.close());
  const password="synthetic-test-only";
  const a=await db.authenticate("alpha",password,true);
  const b=await db.authenticate("bravo",password,true);
  assert.equal(typeof a,"string");
  assert.equal(typeof b,"string");
  assert.equal(await db.authenticate("alpha","wrong password",false),401);
  const profile=db.session(a);
  assert.ok(db.save(a,profile.binding,0,"private","practice"));
  assert.equal(db.save(a,profile.binding,0,"stale",null),false);
  assert.equal(db.save(b,profile.binding,0,"cross",null),false);
  assert.equal(db.session(b).journal,null);
  assert.equal(db.session(a,Date.now()+lifetime*1000),undefined);
  db.logout(a);
  assert.equal(db.session(a),undefined);
  assert.equal(db.save(a,profile.binding,1,null,null),false);
  const again=await db.authenticate("alpha",password,false);
  assert.equal(db.session(again).journal,"private");
  assert.equal(db.session(again).skills,"practice");
});

test("account and session survive a database restart, logout stays revoked",async()=>{
  const dir=mkdtempSync(join(tmpdir(),"kairo-fixture-"));
  const file=join(dir,"fixture.sqlite");
  let db=openAccounts(file);
  try{
    const token=await db.authenticate("offline","synthetic fixture",true);
    const session=db.session(token);
    assert.ok(db.save(token,session.binding,0,"journal","skills"));
    db.close();
    db=openAccounts(file);
    assert.equal(db.session(token).journal,"journal");
    db.logout(token);
    db.close();
    db=openAccounts(file);
    assert.equal(db.session(token),undefined);
    const next=await db.authenticate("offline","synthetic fixture",false);
    assert.equal(db.session(next).skills,"skills");
  }finally{
    db.close();
    unlinkSync(file);
    rmdirSync(dir);
  }
});

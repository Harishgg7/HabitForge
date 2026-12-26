import assert from "node:assert/strict";
import {test} from "node:test";
import {tracks,buildScan,parseScan} from "../habitforge.mjs";

test("scan builds official criteria-based schema for 3 topics",()=>{
 const responses=Object.fromEntries(tracks.dsa.topics.map(t=>[t.id,t.example]));
 const data=buildScan("dsa",responses);
 assert.equal(data.model,"sarvam-prism");
 assert.equal(Object.keys(data.questions).length,6);
 for(const q of Object.values(data.questions)){assert.ok(q.criteria);assert.equal(q.options,undefined);assert.equal(q.levels,undefined);}
 assert.equal(data.state.answers.length,3);
});
test("rejects blank responses",()=>assert.throws(()=>buildScan("dsa",{})));
test("normalizes a documented response fixture (not live)",()=>{
 const answers={};
 for(const t of tracks.dsa.topics){
  answers[t.id+"_state"]={type:"choice",choice:"rusty",confidence:0.5,probabilities:{solid:0.2,rusty:0.7,faded:0.1}};
  answers[t.id+"_depth"]={type:"score",score:2.1};
 }
 const result=parseScan("dsa",{model:"sarvam-prism",answers});
 assert.equal(result.length,3);assert.equal(result[0].confidence,.7);assert.equal(result[0].score,2.1);
});
test("rejects incomplete or wrong-model responses",()=>{assert.throws(()=>parseScan("dsa",{model:"sarvam-prism"}));assert.throws(()=>parseScan("dsa",{model:"other"}));});

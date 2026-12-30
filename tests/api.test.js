import test from "node:test";
import assert from "node:assert/strict";
import {api} from "../src/api.js";
import {retrieve} from "../src/retrieval.js";
import {scenarios} from "../src/rules.js";
const request=(path,body)=>new Request("https://local.test"+path,body?{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)}:{});
for(const s of scenarios)test("scenario retrieves "+s.rule+" — "+s.title,async()=>{
 const r=await api(request("/api/ask",{question:s.question,format:s.format}));
 assert.equal(r.status,200);const d=await r.json();assert.equal(d.sources[0].id,s.rule);assert.equal(d.decision,s.choices[s.correct]);assert.equal(d.mode,"retrieval-only");
});
test("unsupported question abstains",async()=>{const d=await(await api(request("/api/ask",{question:"What is the capital of France?",format:"T20"}))).json();assert.equal(d.grounded,false);assert.equal(d.sources.length,0)});
test("free-hit note excluded outside indexed T20 conditions",()=>assert.ok(retrieve("What happens on a free hit?","Test").every(r=>r.id!=="FH-21")));
test("invalid input rejected",async()=>assert.equal((await api(request("/api/ask",{question:"",format:"T20"}))).status,400));
test("long inputs rejected",async()=>assert.equal((await api(request("/api/ask",{question:"x".repeat(601)}))).status,400));
test("health and rules endpoints return JSON",async()=>{assert.equal((await(await api(request("/api/health"))).json()).index,11);assert.equal((await(await api(request("/api/rules"))).json()).scenarios.length,6)});
test("malformed JSON rejected",async()=>assert.equal((await api(new Request("https://local.test/api/ask",{method:"POST",body:"{"}))).status,400));
test("method required",async()=>assert.equal((await api(request("/api/ask"))).status,405));

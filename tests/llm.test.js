import test from "node:test";
import assert from "node:assert/strict";
import {api} from "../src/api.js";
import {questionBank} from "../src/quiz.js";
// Stub only the outbound provider call: this checks the request/response wiring,
// not actual model quality or availability.
const req=(path,body)=>new Request("https://local.test"+path,body?{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)}:{});
test("unconfigured LLM status is honest",async()=>{const d=await(await api(req("/api/llm"))).json();assert.equal(d.configured,false);assert.equal(d.available,false)});
test("Ollama model probe and grounded generation via OpenAI-compatible endpoint",async()=>{
 const saved=globalThis.fetch,env={LLM_BASE_URL:"http://127.0.0.1:11434/v1",LLM_MODEL:"llama3.2"};
 let called=false;
 globalThis.fetch=async(url,opts)=>{
  if(String(url).endsWith("/models"))return Response.json({data:[{id:"llama3.2:latest"}]});
  assert.equal(url,"http://127.0.0.1:11434/v1/chat/completions");
  const data=JSON.parse(opts.body);assert.equal(data.model,"llama3.2");assert.match(data.messages[0].content,/Verified MCQ decision: Not out caught/);assert.match(data.messages[0].content,/FH-21/);called=true;return Response.json({choices:[{message:{content:"A free hit cannot result in a caught dismissal. See [FH-21]."}}]});
 };
 try{const status=await(await api(req("/api/llm"),env)).json();assert.equal(status.available,true);const d=await(await api(req("/api/ask",{question:questionBank[0].question,format:"T20"}),env)).json();assert.equal(d.mode,"llm-rag");assert.equal(d.decision,"Not out caught");assert.equal(d.sources[0].id,"FH-21");assert.ok(called)}finally{globalThis.fetch=saved}
});
test("provider failure falls back to verified rule-based answer",async()=>{
 const saved=globalThis.fetch;globalThis.fetch=async()=>{throw Error("offline")};
 try{const d=await(await api(req("/api/ask",{question:questionBank[0].question,format:"T20"}),{LLM_BASE_URL:"http://127.0.0.1:11434/v1",LLM_MODEL:"llama3.2"})).json();assert.equal(d.mode,"retrieval-only");assert.equal(d.decision,"Not out caught");assert.match(d.note,/unavailable/)}finally{globalThis.fetch=saved}
});

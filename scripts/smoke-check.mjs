import fs from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";
import worker from "../dist/server/index.js";
import {questionBank} from "../src/quiz.js";
const html=fs.readFileSync("public/index.html","utf8"),app=fs.readFileSync("public/app.js","utf8"),quiz=fs.readFileSync("public/quiz.js","utf8");
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length,"Duplicate HTML IDs");
const nodes=new Map(),requests=[],storage=new Map();
function el(id){if(!nodes.has(id))nodes.set(id,{id,value:"",hidden:false,disabled:false,innerHTML:"",textContent:"",className:"",dataset:{},classList:{toggle(){},add(){},remove(){}},addEventListener(){},setAttribute(){},focus(){},scrollIntoView(){}});return nodes.get(id)}
const context=vm.createContext({document:{getElementById:el,querySelectorAll(){return[]},querySelector:()=>el("sidebar"),body:el("body"),addEventListener(){}},window:{scrollTo(){},confirm(){return true}},navigator:{clipboard:{writeText:async()=>{}}},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},setTimeout,clearTimeout,URLSearchParams,fetch:async(p,opts)=>{requests.push([p,opts?.body]);return worker.fetch(new Request("https://test.local"+p,opts))},console});
vm.runInContext(app,context);vm.runInContext(quiz,context);
for(let i=0;i<40&&el("bank-count").textContent!==30;i++)await new Promise(r=>setTimeout(r,25));
assert.equal(el("bank-count").textContent,30);assert.match(el("topic-list").innerHTML,/Dismissals/);
el("quiz-topic").value="All";el("quiz-level").value="All";el("quiz-count").value="5";
await vm.runInContext("startQuiz()",context);assert.equal(vm.runInContext("session.questions.length",context),5);
for(let i=0;i<5;i++){const id=vm.runInContext("session.questions[session.index].id",context);vm.runInContext("session.selected[session.questions[session.index].id]="+questionBank.find(q=>q.id===id).correct,context);await vm.runInContext("advanceQuiz()",context);assert.match(el("quiz-feedback").innerHTML,/Correct decision/);await vm.runInContext("advanceQuiz()",context)}
assert.match(el("result-summary").innerHTML,/100%/);assert.equal(JSON.parse(storage.get("cricassist-training-v1")).length,1);
vm.runInContext('setTrainingMode("mock")',context);await vm.runInContext("startQuiz()",context);
const before=requests.filter(([p])=>p==="/api/quiz/grade").length;
for(let i=0;i<5;i++){const id=vm.runInContext("session.questions[session.index].id",context);vm.runInContext("session.selected[session.questions[session.index].id]="+questionBank.find(q=>q.id===id).correct,context);await vm.runInContext("advanceQuiz()",context)}
const calls=requests.filter(([p])=>p==="/api/quiz/grade");assert.equal(calls.length,before+1);assert.equal(JSON.parse(calls.at(-1)[1]).answers.length,5);assert.match(el("result-summary").innerHTML,/100%/);assert.equal(JSON.parse(storage.get("cricassist-training-v1")).length,2);
el("question").value="A batter is caught on a free hit. Is the batter out?";
vm.runInContext('setFormat("T20")',context);await vm.runInContext("ask()",context);assert.match(el("answer").innerHTML,/Not out/);assert.match(el("evidence").innerHTML,/Free hit/);
console.log("PASS: frontend logic exercised against the built backend: quiz practice, mock exam, progress, RAG review and evidence.");

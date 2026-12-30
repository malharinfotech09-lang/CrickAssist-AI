import fs from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";
import {questionBank} from "../src/quiz.js";
const html=fs.readFileSync("dist/pages/index.html","utf8"),app=fs.readFileSync("dist/pages/app.js","utf8"),quiz=fs.readFileSync("dist/pages/quiz.js","utf8");
assert.match(html, /GitHub Pages demo/);
assert.match(html, /src="\.\/browser-api\.js"/);
assert.match(html, /href="\.\/styles\.css"/);
assert.doesNotMatch(html, /(?:src|href)="\/(?!\/)/);
assert.match(fs.readFileSync("dist/pages/styles.css","utf8"), /url\('\.\/stadium\.webp'\)/);
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length,"Duplicate HTML IDs");
const nodes=new Map(),requests=[],storage=new Map();
function el(id){if(!nodes.has(id))nodes.set(id,{id,value:"",hidden:false,disabled:false,innerHTML:"",textContent:"",className:"",dataset:{},classList:{toggle(){},add(){},remove(){}},addEventListener(){},setAttribute(){},focus(){},scrollIntoView(){}});return nodes.get(id)}
const context=vm.createContext({document:{getElementById:el,querySelectorAll(){return[]},querySelector:()=>el("sidebar"),body:el("body"),addEventListener(){}},window:{scrollTo(){},confirm(){return true}},navigator:{clipboard:{writeText:async()=>{}}},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},setTimeout,clearTimeout,URLSearchParams,URL,Request,Response,performance,fetch:async()=>{throw Error("Static demo must not use network APIs")},console});
vm.runInContext(fs.readFileSync("dist/pages/browser-api.js","utf8"),context);
const originalFetch=context.pagesFetch;
context.pagesFetch=async(p,opts)=>{requests.push([p,opts?.body]);return originalFetch(p,opts)};
vm.runInContext(app,context);vm.runInContext(quiz,context);
for(let i=0;i<40&&el("bank-count").textContent!==30;i++)await new Promise(r=>setTimeout(r,25));
assert.equal(el("bank-count").textContent,30);assert.match(el("healthstatus").textContent,/Browser engine ready/);assert.match(el("topic-list").innerHTML,/Dismissals/);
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
assert.match(el("answer").innerHTML,/No LLM is running/);
assert.equal(vm.runInContext("last.execution",context),"in-browser");
console.log("PASS: Pages demo uses browser-only practice, mock exam, progress, rule retrieval and evidence; no network calls.");

import {rules,scenarios} from "./rules.js";
const stop=new Set("a an the is are can could would should what if and to of on in my me it this that how does do be with for from when while they their he she we i batters batter batsman batsmen ball out cricket".split(" "));
export function tokens(str){return str.toLowerCase().replace(/free[- ]?hit/g,"freehit").replace(/no[- ]?ball/g,"noball").replace(/run[- ]?out/g,"runout").match(/[a-z0-9]+/g)?.filter(x=>!stop.has(x))||[]}
const counts=rules.map(r=>tokens(r.title+" "+r.keywords+" "+r.summary));
const df=new Map(); for(const c of counts) for(const t of new Set(c)) df.set(t,(df.get(t)||0)+1);
const idf=t=>1+Math.log((rules.length+1)/((df.get(t)||0)+1));
function vector(ts){const m=new Map();for(const token of ts)m.set(token,(m.get(token)||0)+1);for(const [t,n] of m)m.set(t,(1+Math.log(n))*idf(t));return m}
function cosine(a,b){let dot=0,n1=0,n2=0;for(const [t,n] of a){dot+=n*(b.get(t)||0);n1+=n*n}for(const n of b.values())n2+=n*n;return n1&&n2?dot/Math.sqrt(n1*n2):0}
const vectors=counts.map(vector);
const exact=(q,s)=>q.trim().toLowerCase()===s.question.toLowerCase();
export function retrieve(question,format="T20"){
 const q=vector(tokens(question));const scenario=scenarios.find(s=>exact(question,s));
 const normalized=question.toLowerCase();
 if(/free[- ]?hit/.test(normalized)&&format!=="T20")return [];
 const intent=/free[- ]?hit/.test(normalized)?"FH-21":/stump/.test(normalized)&&/wide/.test(normalized)?"ST-39":/run.?out/.test(normalized)?"RO-38":/lbw|leg before wicket/.test(normalized)&&/no.?ball/.test(normalized)?"NB-21":/lbw|leg before wicket/.test(normalized)?"LB-36":/count|six valid/.test(normalized)&&/over/.test(normalized)?"OV-17":null;
 return rules.map((rule,i)=>({...rule,score:Math.min(1,cosine(q,vectors[i])+(rule.id===intent?0.35:0)+(scenario?.rule===rule.id?0.25:0))})).filter(r=>r.format==="All"||r.format===format).filter(r=>r.score>=0.11).sort((a,b)=>b.score-a.score).slice(0,3).map(r=>({...r,score:Math.round(r.score*1000)/1000}));
}
export function evidenceAnswer(question,format,sources){
 if(!sources.length)return {answer:"The indexed rule notes do not contain enough evidence to answer this question. Try a cricket-law scenario or consult the official playing conditions.",decision:"Insufficient evidence",grounded:false};
 const scenario=scenarios.find(s=>exact(question,s)&&s.rule===sources[0].id);
 return {answer:scenario?scenario.answer+" "+sources[0].summary:sources[0].summary,decision:scenario?scenario.choices[scenario.correct]:"Relevant rule found",grounded:true};
}

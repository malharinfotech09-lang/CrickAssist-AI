// Real model verification — deliberately fails rather than counting fallback as success.
import {api} from "../src/api.js";
const env={...process.env,LLM_BASE_URL:process.env.LLM_BASE_URL||"http://127.0.0.1:11434/v1",LLM_MODEL:process.env.LLM_MODEL||"llama3.2",LLM_TIMEOUT_MS:process.env.LLM_TIMEOUT_MS||"120000"};
const request=(path,body)=>new Request("http://local.test"+path,body?{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)}:{});
try {
 const status=await(await api(request("/api/llm"),env)).json();
 if(!status.available)throw Error("Model is not available ("+status.status+"). Start Ollama and run: ollama pull "+env.LLM_MODEL);
 const result=await(await api(request("/api/ask",{question:"In T20 cricket, what happens if a striker is caught from a free hit?",format:"T20"}),env)).json();
 if(result.mode!=="llm-rag"||!result.answer||!result.sources.some(s=>s.id==="FH-21"))throw Error("Model was reached but the RAG generation check did not complete.");
 console.log("PASS: "+status.model+" returned an actual response from retrieved rule context.");
 console.log("Sources:",result.sources.map(s=>s.law+" ("+s.id+")").join(", "));
 console.log("Response:",result.answer);
 console.log("Note: an end-to-end model response is not proof of factual correctness. Verify the official rule.");
}catch(e){console.error("FAIL:",e.message);process.exitCode=1}

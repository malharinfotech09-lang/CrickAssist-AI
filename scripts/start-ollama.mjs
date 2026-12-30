// Local-only launcher; the Ollama desktop app/service must already be running.
process.env.LLM_BASE_URL ||= "http://127.0.0.1:11434/v1";
process.env.LLM_MODEL ||= "llama3.2";
process.env.LLM_TIMEOUT_MS ||= "90000";
try{
 const base=process.env.LLM_BASE_URL.replace(/\/$/,"");
 const response=await fetch(base+"/models",{signal:AbortSignal.timeout(4000)});
 const data=await response.json();
 if(response.ok&&data.data?.some(m=>m.id===process.env.LLM_MODEL||m.id===process.env.LLM_MODEL+":latest"))
  console.log("Ollama model available:",process.env.LLM_MODEL);
 else console.warn("Model not found. Run: ollama pull "+process.env.LLM_MODEL);
}catch{console.warn("Ollama is not reachable. Start Ollama, then run: ollama pull llama3.2. The app will still work in rule-only mode.");}
await import("../server.mjs");

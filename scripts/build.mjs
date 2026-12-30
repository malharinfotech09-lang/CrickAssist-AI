import fs from "node:fs";
import path from "node:path";
const read=p=>fs.readFileSync(p,"utf8");
const modules=["src/rules.js","src/retrieval.js","src/quiz.js","src/api.js"].map(p=>read(p).replace(/^import .*?;\s*$/gm,"").replace(/^export /gm,"")).join("\n");
const files=["public/index.html","public/styles.css","public/app.js","public/quiz.js","public/stadium.webp","src/rules.js","src/retrieval.js","src/quiz.js","src/api.js","scripts/build.mjs","scripts/start-ollama.mjs","scripts/smoke-check.mjs","scripts/verify-ollama.mjs","server.mjs","tests/api.test.js","tests/quiz.test.js","tests/llm.test.js","tests/retrieval.test.js","package.json",".github/workflows/ci-cd.yml","Dockerfile",".dockerignore",".gitignore","README.md",".openai/hosting.json"];
// A dependency-free ZIP writer using STORE (no compression).
function crc32(buf){let crc=0xffffffff;for(const b of buf){crc^=b;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}return(crc^0xffffffff)>>>0}
function zip(files){const local=[],central=[];let offset=0;for(const name of files){const b=name===".openai/hosting.json"?Buffer.from(JSON.stringify({project_id:"local-cricassist"})):fs.readFileSync(name),n=Buffer.from("cricassist-ai/"+name),crc=crc32(b);const h=Buffer.alloc(30);h.writeUInt32LE(0x04034b50,0);h.writeUInt16LE(20,4);h.writeUInt16LE(0x21,12);h.writeUInt32LE(crc,14);h.writeUInt32LE(b.length,18);h.writeUInt32LE(b.length,22);h.writeUInt16LE(n.length,26);local.push(h,n,b);const c=Buffer.alloc(46);c.writeUInt32LE(0x02014b50,0);c.writeUInt16LE(20,4);c.writeUInt16LE(20,6);c.writeUInt16LE(0x21,14);c.writeUInt32LE(crc,16);c.writeUInt32LE(b.length,20);c.writeUInt32LE(b.length,24);c.writeUInt16LE(n.length,28);c.writeUInt32LE(offset,42);central.push(c,n);offset+=h.length+n.length+b.length}const cd=Buffer.concat(central),end=Buffer.alloc(22);end.writeUInt32LE(0x06054b50,0);end.writeUInt16LE(files.length,8);end.writeUInt16LE(files.length,10);end.writeUInt32LE(cd.length,12);end.writeUInt32LE(offset,16);return Buffer.concat([...local,cd,end])}
const assets={
 "/":{type:"text/html; charset=utf-8",content:read("public/index.html")},
 "/styles.css":{type:"text/css; charset=utf-8",content:read("public/styles.css")},
 "/app.js":{type:"text/javascript; charset=utf-8",content:read("public/app.js")},
 "/quiz.js":{type:"text/javascript; charset=utf-8",content:read("public/quiz.js")},
 "/stadium.webp":{type:"image/webp",data:fs.readFileSync("public/stadium.webp").toString("base64")},
 "/project.zip":{type:"application/zip",data:zip(files).toString("base64")}
};
const worker=modules+"\nconst assets="+JSON.stringify(assets)+";\n"+`
export default {async fetch(request,env={}) {
 const pathname=new URL(request.url).pathname;
 if(pathname.startsWith("/api/")) return api(request,env);
 if(request.method!=="GET"&&request.method!=="HEAD")return new Response("Method not allowed",{status:405});
 const asset=assets[pathname];if(!asset)return new Response("Not found",{status:404});
 const body=asset.data?Uint8Array.from(atob(asset.data),c=>c.charCodeAt(0)):asset.content;
 const headers={"Content-Type":asset.type,"X-Content-Type-Options":"nosniff","Cache-Control":"no-cache","Referrer-Policy":"strict-origin-when-cross-origin"};
 if(pathname==="/project.zip")headers["Content-Disposition"]='attachment; filename="cricassist-ai.zip"';
 return new Response(request.method==="HEAD"?null:body,{headers});
}};
`;
fs.mkdirSync("dist/server",{recursive:true});fs.mkdirSync("dist/.openai",{recursive:true});fs.writeFileSync("dist/server/index.js",worker);fs.copyFileSync(".openai/hosting.json","dist/.openai/hosting.json");
fs.writeFileSync("dist/cricassist-ai.zip",zip(files));
console.log("Built Worker, embedded assets, and source ZIP:",worker.length,"bytes");

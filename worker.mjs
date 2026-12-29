const origin = 'https://alpatovsnap.github.io';
const gate = '3a3d56fef09185e430851953f0b55308e6a23dd8c7430111a6c05bcacd1581e6';
const enc = new TextEncoder();
async function digest(s) {
  const b = await crypto.subtle.digest('SHA-256', enc.encode(s));
  return Array.from(new Uint8Array(b), n=>n.toString(16).padStart(2,'0')).join('');
}
const attributes=['intelligence','looks','luck','charisma','money','calm','sleep'];
const num=(v,max)=>Number.isInteger(v)&&v>=0&&v<=max;
const picks=(v,n,m)=>Array.isArray(v)&&new Set(v).size===n&&v.length===n&&v.every(i=>num(i,m)&&i>0);
function valid(a) {
  if(!Array.isArray(a)||!a.length||a.length>5) return false;
  return a.every((v,i)=>[
    ()=>v && Object.keys(v).length===7 && attributes.every(k=>num(v[k],100)) && Object.values(v).reduce((x,y)=>x+y,0)===100,
    ()=>picks(v,3,12),()=>picks(v,2,6),()=>num(v,8)&&v>0,()=>num(v,90000000000)
  ][i]());
}
export default {
 async fetch(req,env) {
  const headers={'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type','Cache-Control':'no-store'};
  const reply=(status,data={})=>Response.json(data,{status,headers});
  if(new URL(req.url).pathname!='/save') return reply(404);
  if(req.method==='OPTIONS') return new Response(null,{status:204,headers});
  if(req.method!=='POST'||req.headers.get('Origin')!==origin) return reply(403);
  if(+req.headers.get('Content-Length')>4096) return reply(413);
  const raw=await req.text();
  if(raw.length>4096) return reply(413);
  let p;
  try {p=JSON.parse(raw)} catch {return reply(400)}
  if(!p||typeof p.invite!=='string'||await digest(p.invite)!==gate) return reply(403);
  const {id,name,answers,version,step}=p;
  if(typeof id!=='string'||!/^[a-f0-9]{32}$/.test(id)||typeof name!=='string'||!name.trim()||name.length>60||
     !valid(answers)||!num(version,10000)||!num(step,answers.length)||!step) return reply(400);
  const key=await digest(id);
  const path='https://api.github.com/repos/alpatovsnap/secret_santa_results/contents/prototype/'+key+'.json';
  const gh={Authorization:'Bearer '+env.GITHUB_TOKEN,'User-Agent':'Santa-Worker','Content-Type':'application/json','Cache-Control':'no-cache'};
  const fingerprint=await digest(JSON.stringify({name,answers,step}));
  const success=()=>reply(200,{version:version+1,key});
  try {
    const get=await fetch(path,{headers:gh,cache:'no-store'});
    let sha;
    if(get.ok) {
      const file=await get.json();
      sha=file.sha;
      const prev=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(file.content),c=>c.charCodeAt(0))));
      if(prev.version===version+1&&prev.fingerprint===fingerprint) return success();
      if(prev.version!==version||prev.finished||answers.length<prev.answers.length) return reply(409);
    } else if(get.status!==404||version!==0) return reply(502);
    const record={name,version:version+1,updated:new Date().toISOString(),step,finished:step===5,answers,
      rubles:answers.length===5?answers[4]*100000:null,fingerprint};
    const content=btoa(String.fromCharCode(...enc.encode(JSON.stringify(record,null,2))));
    const put=await fetch(path,{method:'PUT',headers:gh,body:JSON.stringify({message:'Prototype: question '+step,content,sha})});
    if(!put.ok) return reply(put.status===409?409:502);
    return success();
  } catch {return reply(502)}
 }
};
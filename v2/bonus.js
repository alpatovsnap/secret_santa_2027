// Only an actual visit to the bonus page can unlock the achievement.
(() => {
 const key='santa27-v2-bonus', valid=s=>typeof s==='string' && /^p(0[1-9]|1[01])-[a-f0-9]{32}$/.test(s);
 const report=document.getElementById('report');
 function channel(suffix=''){
  try{return new BroadcastChannel(key+suffix)}catch{return null}
 }
 if(!report){
  // Keep the invitation in its own tab. Do not guess from saved playthroughs.
  const token=location.hash.slice(1);
  const current=valid(token)?token:'';
  try{sessionStorage.setItem(key,current)}catch{}
  let bus;
  function listen(){
   bus=channel();
   if(bus)bus.onmessage=({data})=>{
    if(typeof data!=='string'||!/^reply-[0-9a-f-]{36}$/.test(data)||location.hash.slice(1)!==token)return;
    const reply=channel(data);
    reply?.postMessage({current});
    reply?.close();
   };
  }
  listen();
  addEventListener('pagehide',()=>bus?.close());
  addEventListener('pageshow',e=>{if(e.persisted)listen()});
  return;
 }
 async function identify(){
  // A copied URL in a new tab has no fragment. Ask only open game tabs.
  try{
   const own=sessionStorage.getItem(key);
   if(own!==null)return own;
  }catch{}
  if(!crypto.randomUUID)return '';
  const id='reply-'+crypto.randomUUID(),bus=channel(),reply=channel(id);
  if(!bus||!reply)return '';
  const candidates=new Set();
  reply.onmessage=({data})=>{
   if(data?.current===''||valid(data?.current))candidates.add(data.current);
  };
  bus.postMessage(id);
  await new Promise(done=>setTimeout(done,650));
  bus.close();
  reply.close();
  return candidates.size===1?[...candidates][0]:'';
 }
 async function visit(){
  const invite=await identify();
  if(!valid(invite))return;
  const back=document.getElementById('escape');
  back.hash=invite;
  const api='https://script.google.com/macros/s/AKfycbyWhT3nfES4LuERJXQRESl5S7Q4S5KI23m_0UUSHTR2C3LCQz7QKH6ASeNHp3wQcIFc/exec';
  const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),12000);
  report.textContent='Барашек докладывает о визите организатору…';
  try{
   const res=await fetch(api,{method:'POST',credentials:'omit',keepalive:true,signal:ctrl.signal,
    body:JSON.stringify({action:'adminVisit',invite})});
   const data=await res.json();
   if(!res.ok||data.recorded!==true||data.slot!=='№'+invite.slice(1,3)||!data.participant)throw Error();
   const name=data.participant.replace(/\s+[А-ЯЁ]\.$/,'');
   document.getElementById('hello').textContent='Ну здравствуй, '+name+'!';
   if(Array.isArray(data.eggs)){
    const eggKey='santa27-eggs-'+invite;
    const found=new Set(data.eggs);
    try{
     for(const id of JSON.parse(localStorage.getItem(eggKey)||'[]'))found.add(id);
     localStorage.setItem(eggKey,JSON.stringify([...found]));
    }catch{}
    document.getElementById('eggCount').textContent=found.size+' из 48';
    document.getElementById('eggs').hidden=false;
   }
   report.textContent='О визите доложено в службу безопасности Северного полюса. И организатору тоже.';
  }catch{
   report.textContent='Связь с Северным полюсом барахлит. Барашек пока держит тебя на карандаше.';
  }finally{clearTimeout(timer)}
 }
 if(new URLSearchParams(location.search).has('preview'))return;
 if(document.prerendering)document.addEventListener('prerenderingchange',visit,{once:true});
 else visit();
})();

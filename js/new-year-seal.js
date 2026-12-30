'use strict';
function NewYearSeal(site, options = {}){
 const cfg = Object.assign({ mode: 'demo', releaseAt: '2027-01-01T00:00:00+08:00', demoUnlocked: true, legacyOrigin: '' }, options);
 const isDemo = cfg.mode !== 'api' || !site;
 const release = Date.parse(cfg.releaseAt);
 const base = isDemo ? null : new URL('/api/year/', site);
 const legacy = (!isDemo && cfg.legacyOrigin) ? new URL('/api/year/', cfg.legacyOrigin) : null;
 const enc=new TextEncoder(),dec=new TextDecoder('utf-8',{fatal:true});
 function encode(bytes){
   let raw='';for(let i=0;i<bytes.length;i+=8192)raw+=String.fromCharCode(...bytes.subarray(i,i+8192));
   return btoa(raw).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')
 }
 function decode(value){
   return Uint8Array.from(atob(value.replace(/-/g,'+').replace(/_/g,'/')),s=>s.charCodeAt(0))
 }
 let anchor=null;
 const now=()=>anchor?anchor.wall+Math.max(0,performance.now()-anchor.mono):release;
 const ready=()=>anchor?.ready===true;
 async function once(action,id,root){
   if(isDemo){
     const wall = cfg.demoUnlocked ? Math.max(Date.now(), release) : Date.now();
     const isReady = wall >= release;
     anchor = { ready: isReady, wall, mono: performance.now() };
     return { now: wall, release, ready: isReady };
   }
   if(root!==base && (action!=='open'||!ready()||!/^[\w-]{32}$/.test(id)))throw Error('wait');
   const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),7800);
   try{
     const res=await fetch(new URL(action,root),{redirect:'error',method:action==='clock'?'GET':'POST',body:id,credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',signal:ctrl.signal});
     if(res.status===423)throw Error('wait');
     if(!res.ok)throw Error([502,503,504].includes(res.status)?'transient':'unavailable');
     const result=await res.json();
     if(result.release!==release||!Number.isSafeInteger(result.now)||result.ready!==(result.now>=release))throw Error('clock');
     if(!anchor||!anchor.ready||result.ready)anchor={ready:result.ready,wall:result.now,mono:performance.now()};
     return result
   }finally{clearTimeout(timer)}
 }
 // Temporary gateway errors can occur before the request reaches the function.
 // Retry only transient failures. No timeouts, IDs or keys are taken from URL fields.
 async function request(action,id,root=base){
   for(let i=0;;i++){
     try{return await once(action,id,root)}catch(e){
       const max=e.message==='transient'?2:(e.name==='TypeError'||e.name==='AbortError')?1:0;
       if(i>=max||root!==base||(action==='open'&&id.length===32))throw e;
       await new Promise(done=>setTimeout(done,i===0?650:1600))
     }
   }
 }
 let pending=null;
 function clock(){
   if(anchor&&!ready()&&now()<release-1000&&performance.now()-anchor.mono<8000)
     return Promise.resolve({now:now(),ready:false,release});
   if(!pending)pending=request('clock').finally(()=>{pending=null});
   return pending
 }
 function parse(token){
   if(typeof token!=='string'||token.length>8000000)throw Error('invalid');
   const parts=token.split('.');
   if(parts.length!==5||!['r','b'].includes(parts[0])||parts[1].length>90||!/^(?:cn2-)?[\w-]{32}$/.test(parts[2])||!/^[\w-]{16}$/.test(parts[3])||!/^[\w-]{22,}$/.test(parts[4]))throw Error('invalid');
   const [style,name,id,iv,body]=parts;
   return {theme:style==='b'?'blue':'red',to:dec.decode(decode(name)),id,iv,body,header:parts.slice(0,3).join('.')}
 }
 async function unseal(packet){
   if(!ready())throw Error('wait');
   if(isDemo){
     const demo = (window.NY2027_CONFIG && window.NY2027_CONFIG.demoLetter) || {};
     return { to: packet?.to || demo.to || '', from: demo.from || '你的朋友', body: demo.body || '', theme: packet?.theme || 'red' };
   }
   let result;
   try{result=await request('open',packet.id)}catch(err){
     // Old links still require the original service. Never retry a lock response.
     if(err.message==='wait'||packet.id.length!==32||!legacy)throw err;
     result=await request('open',packet.id,legacy)
   }
   const {id,key}=result;
   if(!result.ready||id!==packet.id||typeof key!=='string'||decode(key).length!==32)throw Error('wait');
   const k=await crypto.subtle.importKey('raw',decode(key),'AES-GCM',false,['decrypt']);
   const decrypted=await crypto.subtle.decrypt({name:'AES-GCM',iv:decode(packet.iv),additionalData:enc.encode(packet.header)},k,decode(packet.body));
   return {...JSON.parse(dec.decode(decrypted)),to:packet.to,theme:packet.theme}
 }
 return {parse,unseal,release,clock,now,ready,synced:()=>!!anchor,legacy:token=>JSON.parse(dec.decode(decode(token)))}
}

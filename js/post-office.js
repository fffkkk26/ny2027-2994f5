'use strict';
function PostOffice(origin, options = {}){
 const cfg = Object.assign({ mode: 'demo', releaseAt: '2027-01-01T00:00:00+08:00', demoUnlocked: true }, options);
 const isDemo = cfg.mode !== 'api' || !origin;
 const base = isDemo ? null : new URL('/api/mail/', origin);
 const encoder=new TextEncoder(),decoder=new TextDecoder('utf-8',{fatal:true}),bytes=s=>encoder.encode(s);
 const release=Date.parse(cfg.releaseAt);
 const random=n=>crypto.getRandomValues(new Uint8Array(n));
 const join=(...parts)=>{const out=new Uint8Array(parts.reduce((a,b)=>a+b.length,0));let i=0;for(const p of parts){out.set(p,i);i+=p.length}return out};
 function b64(data){
   let s='';for(let i=0;i<data.length;i+=8192)s+=String.fromCharCode(...data.subarray(i,i+8192));
   return btoa(s).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
 }
 function un64(s){
   if(typeof s!=='string'||!/^[\w-]*$/.test(s))throw Error('format');
   const a=Uint8Array.from(atob(s.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0));
   if(b64(a)!==s)throw Error('format');return a
 }
 const allowed=v=>typeof v==='string'&&/^[\w-]{43}$/.test(v)&&un64(v).length===32;
 
 async function call(action,body={}){
  for(let i=0;;i++){
   const cancel=new AbortController(),timer=setTimeout(()=>cancel.abort(),18000);
   try{
     let payload=body;
     
     const r=await fetch(new URL(action,base),{method:'POST',credentials:'omit',redirect:'error',cache:'no-store',referrerPolicy:'no-referrer',signal:cancel.signal,body:JSON.stringify(payload)});
     if(!r.ok)throw Error(({410:'gone',423:'wait',429:'full',409:'conflict',403:'denied',413:'size'})[r.status]||(r.status>=500?'retry':'service'));
     const out=await r.json();
     if(out.release!==release||!Number.isSafeInteger(out.now)||out.ready!==(out.now>=release)||(!/^cn3-[\w-]{32}$/.test(out.id))||(body.id&&out.id!==body.id))throw Error('service');
     return out
   }catch(e){
     if(i>=2||!(e.message==='retry'||e.name==='TypeError'||e.name==='AbortError'))throw e
   }finally{clearTimeout(timer)}
   await new Promise(done=>setTimeout(done,i===0?680:1750))
  }
 }
 // The random link secret stays in the fragment. The server sees only a separate id.
 function parse(token){
   if(typeof token!=='string'||token.length>255)throw Error('format');
   const [t,to,id,seed,flag,...rest]=token.split('.');
   if(!['r','b'].includes(t)||!/^cn3-[\w-]{32}$/.test(id)||!allowed(seed)||!/^[np][0-4]$/.test(flag)||to.length>84||rest.length)throw Error('format');
   return {modern:true,token,id,seed,to:decoder.decode(un64(to)),theme:t==='b'?'blue':'red',password:flag[0]==='p',count:Number(flag[1])}
 }
 async function passwordBits(pass,salt){
   const k=await crypto.subtle.importKey('raw',bytes(pass.normalize('NFC')),'PBKDF2',false,['deriveBits']);
   return new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',iterations:600000,salt},k,256))
 }
 async function envelope(p,secret,pass){
   if(!allowed(secret))throw Error('service');
   const seed=un64(p.seed);
   const extra=p.password?await passwordBits(pass,seed):new Uint8Array(0);
   const key=await crypto.subtle.importKey('raw',join(un64(secret),extra),'HKDF',false,['deriveKey']);
   return crypto.subtle.deriveKey({name:'HKDF',hash:'SHA-256',salt:seed,info:bytes('ny27/mail/v3')},key,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
 }
 async function unlock(parcel,key,header){
   const data=un64(parcel);
   const clear=await crypto.subtle.decrypt({name:'AES-GCM',iv:data.slice(0,12),additionalData:bytes(header)},key,data.slice(12));
   return JSON.parse(decoder.decode(clear))
 }
 async function read(p,pass){
   if(p.password&&!pass)throw Error('password');
   if(isDemo){
     const demo = (window.NY2027_CONFIG && window.NY2027_CONFIG.demoLetter) || {};
     return { to: p?.to || demo.to || '', from: demo.from || '你的朋友', body: demo.body || '', photos: [], theme: p?.theme || 'red' };
   }
   const out=await call('fetch',{id:p.id});
   if(!out.ready||!out.key||!out.parcel||out.parcel.length>1500000)throw Error('wait');
   const data=await unlock(out.parcel,await envelope(p,out.key,pass),p.token);
   if(!Array.isArray(data.photos)||data.photos.length!==p.count||data.photos.some(s=>typeof s!=='string'||!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(s)))throw Error('format');
   return {...data,to:p.to,theme:p.theme}
 }
 async function check(id){if(isDemo)return;if(!(await call('check',{id})).ok)throw Error('service')}
 return {parse,read,check}
}
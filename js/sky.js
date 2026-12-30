"use strict";
const sky=(()=>{
 const canvas=document.getElementById("sky"),ctx=canvas.getContext('2d'),pi=Math.PI,T=2*pi;
 const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
 let W,H,M,D,last=0,stars=[],dust=[],rockets=[],sparks=[],flashes=[],lights=[],words=[],meteor=[],word="",until=0,mode="home",auto=0,lightTime=0,nextStar=0;
 const rand=(a,b)=>a+Math.random()*(b-a),choose=a=>a[Math.floor(Math.random()*a.length)];
 const colors=['#ffd07a','#ffb96a','#fff1bd','#89cdfc','#b5a2ff','#ff8ba9'];
 const sprites=new Map();
 function glow(x,y,r,c,a){
   if(!sprites.has(c)){
     const q=document.createElement("canvas");q.width=q.height=128;const g=q.getContext('2d'),grad=g.createRadialGradient(64,64,0,64,64,64);
     grad.addColorStop(0,c);grad.addColorStop(.2,c+'85');grad.addColorStop(1,c+'00');g.fillStyle=grad;g.fillRect(0,0,128,128);sprites.set(c,q)
   }
   ctx.globalAlpha=Math.max(0,Math.min(1,a));ctx.drawImage(sprites.get(c),x-r,y-r,2*r,2*r)
 }
 function star(x,y,r,c,a){
   glow(x,y,r*3,c,.2*a);ctx.globalAlpha=a;ctx.fillStyle=c;ctx.beginPath();
   ctx.moveTo(x,y-r);ctx.quadraticCurveTo(x+r*.05,y-r*.1,x+r*.8,y);ctx.quadraticCurveTo(x+r*.05,y+r*.1,x,y+r);ctx.quadraticCurveTo(x-r*.05,y+r*.1,x-r*.8,y);ctx.quadraticCurveTo(x-r*.05,y-r*.1,x,y-r);ctx.fill()
 }
 function resize(){
   const r=canvas.getBoundingClientRect();
   W=Math.max(1,r.width);H=Math.max(1,r.height);M=Math.min(W,H);D=Math.min(devicePixelRatio,1.75,Math.sqrt(3600000/(W*H)));
   canvas.width=Math.floor(W*D);canvas.height=Math.floor(H*D);ctx.setTransform(D,0,0,D,0,0);
   stars=Array.from({length:Math.min(490,Math.floor(W*H/2300)+72)},()=>({x:Math.random()*W,y:Math.random()*H*.75,r:rand(.45,1.48),a:rand(0,T),s:rand(.4,1.75),c:choose(["#fff2cd","#ffd387","#b7d9ff"])}));
   if(word) write(word,Math.max(.2,until-performance.now()/1000),false);
 }
 function motes(x,y,n=3,speed=22){
  if(reduced)return;
  for(let i=0;i<n;i++){const a=rand(0,T),v=rand(8,speed);dust.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rand(.42,1.36),size:rand(1,4)})}
  if(dust.length>240)dust.splice(0,dust.length-240)
 }
 function launch(x=rand(.13,.87)*W,y=rand(.15,.44)*H,type=choose(['globe','willow','ring','heart','peony','fall']),color=choose(colors),size=1){
  if(rockets.length>14)return;
  rockets.push({x,y:Math.min(y,H*.72),origin:x+rand(-.11,.11)*W,t:0,time:reduced?.045:rand(.58,1.05),type,color,size})
 }
 // Sample a mirrored outline once, then let each pin of light fly under the usual drag and gravity.
 let ram;
 function ramStars(){
   if(ram)return ram;
   ram=[];
   const curve=document.createElementNS('http://www.w3.org/2000/svg','path');
   for(const sign of [-1,1]){
     function trace(path,col){
       curve.setAttribute('d',path);
       const length=curve.getTotalLength(),n=Math.ceil(length/1.65);
       for(let i=0;i<n;i++){
         const p=curve.getPointAtLength(i*length/n);
         ram.push([sign*p.x/47,p.y/47,col])
       }
     }
     trace('M0 -31 Q6 -31 9 -27 Q17 -29 20 -24 Q29 -23 29 -14 Q36 -9 32 0 Q37 8 30 13 Q26 22 18 21 Q13 27 6 24 Q3 27 0 27');
     trace('M0 20 C19 20 31 10 24 -5 Q21 -2 16 -7 Q10 -1 6 -6 Q3 -3 0 -4');
     trace('M27 -20 C39 -33 53 -18 44 -8 C38 0 29 -10 36 -15 Q41 -17 39 -11','#ffd273');
     trace('M33 1 Q39 -3 47 2 Q42 12 33 8');
     trace('M8 4 Q11 -1 14 4','#fff2cb');
     trace('M0 9 Q3 13 5 10','#fff2cb');
     trace('M15 8 L19 7','#ff9790')
   }
   const curl='M-6 -6 C-12 -12 -5 -20 2 -16 C7 -13 3 -9 0 -11';
   curve.setAttribute('d',curl);
   for(let s=0;s<curve.getTotalLength();s+=1.6){
     const p=curve.getPointAtLength(s);ram.push([p.x/47,p.y/47,'#fff6d6'])
   }
   ram.push([0,.13,'#fff0c6'],[0,.17,'#fff0c6']);
   return ram
 }
 function burst(f){
   const {x,y,type,color}=f, v=M*rand(.23,.37)*f.size,n=reduced?32:W<600?133:218;
   flashes.push({x,y,color,t:0});let tilt=rand(-.55,.55);
   if(type==='lamb'){
     const speed=M*.39*f.size;
     ramStars().forEach(([u,b,tint],i)=>{
       let life=rand(2.2,2.8);
       sparks.push({x,y,vx:u*speed,vy:b*speed-M*.075,color:tint||color,life,ttl:life,phase:rand(0,pi),index:i,trail:[],ram:true})
     })
   }else for(let i=0;i<n;i++){
     const a=T*i/n,k=Math.sqrt(1-Math.pow(rand(-1,1),2));let u=Math.cos(a)*k,b=Math.sin(a)*k,c=i%9===0?'#fff5d2':color;
     if(type==='heart'){u=Math.pow(Math.sin(a),3);b=-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/16}
     if(type==='ring'&&i%3){u=Math.cos(a)*1.15;b=Math.sin(a)*.4+tilt*u;c='#ffe7a9'}
     if(type==='ring'&&i%3===0){u*=.5;b*=.5}
     if(type==='willow'){c=i%7===0?'#fff4c9':mode==='studio'?color:choose(colors.slice(0,3));b-=.21}
     if(type==='peony'&&i%3===0){u*=.4;b*=.4;c='#fff0ac'}
     if(type==='fall'){u*=.77;b=b*.58-.23;c=i%3===0?'#fff2c9':mode==='studio'?color:'#e6c4ff'}
     const life=rand(1,1.95)*(type==='willow'||type==='fall'?1.65:1);
     sparks.push({x,y,vx:u*v,vy:b*v,color:c,life,ttl:life,phase:rand(0,pi),index:i,fall:type==='willow'||type==='fall',trail:[]})
   }
   if(sparks.length>2400)sparks.splice(0,sparks.length-2400)
 }
 function drawFire(dt,t){
  for(const f of rockets){
   f.t+=dt;const k=Math.min(1,f.t/f.time),x=f.origin+k*(f.x-f.origin), y=f.y+(H*(document.body.dataset.theme==='red'?.87:.81)-f.y)*(1-k)**1.6;
   if(k>=1){burst(f);continue}
   glow(x,y,13,'#ffa44e',.9);star(x,y,3,'#fff9cf',1);
   for(let i=0;i<26;i++){
     let l=Math.max(0,k-i*.0052);ctx.fillStyle='#ffdb91';ctx.globalAlpha=(1-i/26)**2;
     ctx.fillRect(f.origin+l*(f.x-f.origin)+rand(-1.1,1.1),f.y+(H*.81-f.y)*(1-l)**1.6,1.7,3)
   }
  }
  rockets=rockets.filter(f=>f.t<f.time);
  for(const f of flashes){
    f.t+=dt;glow(f.x,f.y,M*.68,f.color,.3*Math.exp(-f.t*3));glow(f.x,f.y,M*.17,'#ffedc0',Math.exp(-f.t*9));
    for(let i=0;i<40;i++){const a=1-i/43;ctx.fillStyle=f.color;ctx.globalAlpha=a*Math.exp(-f.t*1.3)*.56;ctx.fillRect(f.x+Math.sin(t*2+i*47)*M*.048-M*.07*a,H*((document.body.dataset.theme==='red'?.872:.819)+i*.0037),M*.14*a,1.5)}
  }
  flashes=flashes.filter(f=>f.t<2.65);
  const drag=Math.exp(-1.35*dt);
  for(const p of sparks){
   p.ttl-=dt;if(p.ttl<=0)continue;
   const q=p.trail;q.push(p.x,p.y);if(q.length>(p.fall?20:10))q.splice(0,2);
   p.vx*=drag;p.vy=drag*p.vy+M*(p.fall?.147:.097)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
   const life=Math.min(1,p.ttl/p.life*1.5),a=life*(.74+.26*Math.cos(24*t+p.phase*8));
   ctx.strokeStyle=ctx.fillStyle=p.color;ctx.lineWidth=p.index%7===0?1.65:1;ctx.globalAlpha=a*(p.ram?.33:.74);
   ctx.beginPath();ctx.moveTo(q[0],q[1]);ctx.quadraticCurveTo(q[2]||p.x,q[3]||p.y,p.x,p.y);ctx.stroke();
   if(p.ram){
     const fade=Math.min(1,(p.life-p.ttl)*2.8);
     glow(p.x,p.y,7,p.color,fade*life*.89);
     ctx.globalAlpha=fade*(a+life)/2;ctx.fillRect(p.x-1.35,p.y-1.35,2.7,2.7);continue
   }
   if(p.index%4===0)glow(p.x,p.y,6,p.color,a*.55);
   ctx.globalAlpha=a;ctx.fillRect(p.x-1,p.y-1,2.1,2.1)
  }
  sparks=sparks.filter(p=>p.ttl>0)
 }
 function write(txt,seconds,animate=true,tint){
   word=txt;const now=performance.now()/1000;until=now+seconds;
   if(!txt){words=[];return}
   let q=document.createElement("canvas");q.width=1100;q.height=260;
   const c=q.getContext("2d"),number=/^\d+$/.test(txt);c.fillStyle="#fff";
   c.textAlign="center";c.textBaseline="middle";
   c.font=number?'bold 308px "Times New Roman",serif':'bold '+Math.min(189,Math.floor(1090/Array.from(txt).length))+'px "STSong",serif';
   c.fillText(txt,550,140,1070);let box=c.getImageData(0,0,1100,260).data;
   let unit=Math.min(W*(number?1.08:.91),H*1.01)/1100,points=[];
   const gap=number?5:4;
   for(let y=0;y<260;y+=gap)for(let x=0;x<1100;x+=gap)if(box[4*(1100*y+x)+3]>70){
     const i=points.length,dx=W/2+(x-550)*unit,dy=H*.36+(y-130)*unit,z=words[i];
     points.push({x:z?z.x:Math.random()*W,y:z?z.y:Math.random()*H*.76,dx,dy,phase:rand(0,T),born:now+(animate?rand(0,.45):0),speed:animate&&!reduced?1:.001,color:tint||choose(colors.slice(0,3))})
   }
   words=points
 }
 function drawWords(t){
  if(!word)return;
  const left=until-t;if(left<-.95){word='';words=[];return}
  let r=Math.max(1.38,Math.min(W*.88,H*1.01)/320);
  const a=Math.min(1,Math.max(0,(left+.44)*2)),w=Math.min(W*.63,H*.69);
  ctx.save();ctx.globalCompositeOperation='source-over';ctx.translate(W/2,H*.36);ctx.scale(w,w*.34);
  const shade=ctx.createRadialGradient(0,0,0,0,0,1);
  const tone=document.body.dataset.theme==='red'?'#240408':'#020b22';
  shade.addColorStop(0,tone+'ed');shade.addColorStop(.65,tone+'b8');shade.addColorStop(1,tone+'00');
  ctx.globalAlpha=a;ctx.fillStyle=shade;ctx.fillRect(-1,-1,2,2);ctx.restore();
  for(const p of words){
    let k=Math.min(1,Math.max(0,(t-p.born)/p.speed)),h=1-(1-k)**3,exit=Math.max(0,-left);
    let x=p.x+(p.dx-p.x)*h+Math.cos(p.phase)*exit*exit*M*.61,y=p.y+(p.dy-p.y)*h+Math.sin(p.phase)*exit*exit*M*.5;
    ctx.fillStyle=p.color;ctx.globalAlpha=Math.min(1,k*4)*(1-exit)*(.78+.22*Math.sin(t*6+p.phase));ctx.fillRect(x,y,r,r)
  }
 }
 function lamp(t,dt){
   if(lights.length<45||t-lightTime<.04&&lights.length<100){
    for(let i=0;i<44;i++)lights.push({x:Math.random(),y:rand(.6,1.16),a:rand(0,T),v:rand(.024,.09)})
   }
   if(lights.length<150&&Math.random()<.4)lights.push({x:Math.random(),y:.9,a:rand(0,T),v:rand(.024,.09)});
   lights.forEach(p=>{
     p.y-=dt*p.v*(reduced?.18:1);if(p.y<-.1){p.y=.88;p.x=Math.random()}
     let x=p.x*W+Math.cos(t*.6+p.a)*20,y=p.y*H,w=Math.max(2,p.v*p.v*M*4.8*(p.y+.25)),a=Math.max(0,Math.min(1,(.89-p.y)*9))*(.84+.14*Math.sin(t*3+p.a));
     if(p.x>.18&&p.x<.82&&p.y<.62&&p.y>.27)a*=.24;
     glow(x,y,w*2,'#ff832b',a*.6);ctx.save();ctx.translate(x,y);ctx.rotate(Math.sin(t+p.a)*.12);ctx.globalAlpha=a;ctx.fillStyle='#ff8032';
     ctx.beginPath();ctx.moveTo(-w*.29,w*.59);ctx.bezierCurveTo(-w*.8,-w*.88,-w*.38,-w*.74,w*.3,-w*.72);ctx.quadraticCurveTo(w*.75,-w*.62,w*.29,w*.59);ctx.closePath();ctx.fill();
     ctx.fillStyle='#ffdb81';ctx.beginPath();ctx.ellipse(0,w*.58,w*.32,w*.08,0,0,T);ctx.fill()
     glow(0,w*.27,w*.65,'#ffe999',a);ctx.restore()
   })
 }
 let seasonIndex=0,party=[],lastShower=-8;
 for(let n=0;n<90;n++)party.push({x:Math.random(),y:Math.random(),r:rand(2,6),a:rand(0,6.28),v:rand(.026,.093)});
 function dance(t,dt,red){
   const album=mode==='album',spring=album&&seasonIndex===0,autumn=album&&seasonIndex===2,winter=album&&seasonIndex===3;
   let amount=album?78:mode==='home'?32:mode==='show'?75:0;
   if(!red&&!album)return;
   for(let i=0;i<amount;i++){
    const p=party[i];p.y=(p.y+dt*p.v*(album?2:1))%1;
    const x=p.x*W+Math.sin(p.a+t)*15,y=H*p.y;
    if(!album&&x>.27*W&&x<W*.73&&mode==='home')continue;
    ctx.save();ctx.translate(x,y);ctx.rotate(p.a+t*(.6+p.r*.21));ctx.scale(1,Math.cos(t*1.4+p.a));
    ctx.fillStyle=spring?'#ff9eb6':autumn?'#ff8533':winter?'#ddf0ff':album?'#55fdd0':i%2?'#ffa733':'#ffe6aa';
    ctx.globalAlpha=album?.71:.34+.24*Math.sin(t*1.7+p.a);
    if(album){ctx.beginPath();ctx.ellipse(0,0,p.r*1.4,p.r*.75,0,0,T);ctx.fill()}
    else{ctx.fillRect(-p.r,-p.r*.4,p.r*2,p.r*.8)}
    ctx.restore()
   }
 }
 function frame(ms){
   requestAnimationFrame(frame);if(mode==='fair'||ms-last<(reduced?48:15)||document.hidden)return;
   const t=ms/1000,dt=Math.min(.05,(ms-last)/1000);last=ms;
   ctx.clearRect(0,0,W,H);ctx.globalCompositeOperation="lighter";
   stars.forEach((s,i)=>{
     let a=.5+.42*Math.sin(s.a+t*s.s*(reduced?.1:1));
     if(i%24===0)star(s.x,s.y,s.r*4.8,s.c,a);
     else{ctx.globalAlpha=a;ctx.fillStyle=s.c;ctx.fillRect(s.x,s.y,s.r,s.r)}
   });
   if(!reduced) dance(t,dt,document.body.dataset.theme==='red');
   if(!reduced&&t-lastShower<2.4&&Math.random()<.18)meteor.push({x:rand(.2,1.4)*W,y:rand(-.2,.54)*H,k:0});
   if(!reduced&&t>nextStar){nextStar=t+rand(4,8);meteor.push({x:rand(.48,1.13)*W,y:rand(-.1,.21)*H,k:0})}
   for(let s of meteor){
    s.k+=dt*.78;let x=s.x-s.k*M*.56,y=s.y+s.k*M*.32;
    let g=ctx.createLinearGradient(x,y,x+150,y-86);g.addColorStop(0,'#ffdf97');g.addColorStop(1,'#ffecbc00');
    ctx.strokeStyle=g;ctx.globalAlpha=Math.max(0,Math.sin(pi*s.k));ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+150,y-86);ctx.stroke();glow(x,y,7,'#ffbe77',ctx.globalAlpha)
   }meteor=meteor.filter(p=>p.k<1);
   if(mode==="show"&&auto>0&&t>=auto){auto=t+(reduced?2:rand(.45,1.1));if(word)launch(choose([.11,.89])*W,rand(.14,.45)*H);else launch()}
   if(mode==='lanterns')lamp(t,dt);
   if(rockets.length||sparks.length||flashes.length)drawFire(dt,t);
   for(let p of dust){p.x+=dt*p.vx;p.y+=dt*p.vy;p.vy+=dt*26;p.life-=dt;if(p.life>0)star(p.x,p.y,p.size,'#ffdb87',Math.min(1,p.life))}
   dust=dust.filter(p=>p.life>0);drawWords(t)
 }
 addEventListener("resize",resize);resize();requestAnimationFrame(frame);
 return {motes,launch,write,reduced,shower(){lastShower=performance.now()/1000},season(i){seasonIndex=i},scene(m){
    if(m==='ending'&&mode==='lanterns')return;
    if(m==='lanterns'&&mode==='lanterns')return;
    mode=m;auto=0;word="";words=[];rockets=[];sparks=[];flashes=[];lights=[];lightTime=performance.now()/1000;
 },start(){auto=performance.now()/1000+.42},salute(){
    for(let i=0;i<(reduced?2:6);i++)launch(W*(.1+i*.16),H*(mode==='lanterns'?rand(.12,.21):word&&i>0&&i<5?rand(.12,.19):rand(.17,.46)),['willow','ring','globe','heart','fall','willow'][i],colors[i],1.1)
 }}
})();

"use strict";
/* Twelve curved paper gores, projected from a rotating body. All coordinates below
   are in lantern units. The small cross inside the two hoops holds the wick. */
const wishLamp=(()=>{
 const surface=document.getElementById('lanternBody'),ctx=surface.getContext('2d');
 const {sin,cos,PI}=Math,step=PI/6,reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const ringProfile=[[-109,29],[-105,55],[-98,73],[-90,84],[-79,90],[-62,94],[-46,95],[-26,93],[-4,89],[19,84],[43,77],[68,69],[88,62],[99,59],[107,57]];
 let phase=0,drag=false,velocity=0,last=0,launchTime=0,mats=[],tilt=.28,roll=0;
 const golden=(g,w,h)=>{let f=g.createLinearGradient(0,0,w,h);['#fff2a8','#e5932b','#fff2b0','#efb449','#fff4c6'].forEach((c,i)=>f.addColorStop(i/4,c));return f};
 function material(i){
  const c=document.createElement('canvas');c.width=156;c.height=640;
  const g=c.getContext('2d'),fo=g.createLinearGradient(0,0,0,640);
  ['#66110c','#b7210f','#e74111','#f4520d','#ff7512','#ffad2c','#ffde62','#ffef9e','#ffe071'].forEach((s,n)=>fo.addColorStop(n/8,s));
  g.fillStyle=fo;g.fillRect(0,0,156,640);
  const rim=g.createLinearGradient(0,0,156,0);
  for(const [at,cl] of [[0,'#38100099'],[.03,'#9e180d50'],[.2,'#ffe59412'],[.7,'#fff4a117'],[.96,'#a81c0522'],[1,'#8c1b0077']])rim.addColorStop(at,cl);
  g.fillStyle=rim;g.fillRect(0,0,156,640);
  for(let j=0;j<40;j++){
    const x=Math.random()*170-10,y=Math.random()*600;
    g.strokeStyle=j%2?'#6d200612':'#fff79e27';g.lineWidth=Math.random()*1.35;
    g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.random()*20-10,y+44);g.lineTo(x-2,y+Math.random()*124+20);g.stroke()
  }
  let m=g.getImageData(0,0,156,640);
  for(let j=0;j<m.data.length;j+=4){let n=(Math.random()-.5)*23+2*sin((j/4)%156*2);for(let a=0;a<3;a++)m.data[j+a]+=n}
  g.putImageData(m,0,0);g.fillStyle=golden(g,156,640);g.strokeStyle=g.fillStyle;
  for(let j=0;j<60;j++){
    let x=Math.random()*156,y=55+Math.random()*492;
    g.globalAlpha=.22+Math.random()*.59;g.beginPath();g.arc(x,y,Math.random()*2.5,0,PI*2);g.fill()
  }
  g.globalAlpha=.96;
  for(let y of [80,86,553,561,619]){g.fillRect(0,y,156,2);g.fillStyle='#9c30087d';g.fillRect(0,y+2,156,2);g.fillStyle=golden(g,156,640)}
  for(let j=0;j<6;j++){
    g.beginPath();g.arc(j*31-2,584,15.5,PI,2*PI);g.lineWidth=2.6;g.stroke();
    g.beginPath();g.arc(j*31-2,584,10,PI,2*PI);g.stroke()
  }
  g.lineWidth=1.5;
  if(i%3===0){
    g.save();g.translate(78,297);g.scale(.89,1.04);
    for(let q of [82,72]){
      g.beginPath();g.moveTo(0,-q*1.33);g.quadraticCurveTo(q*.3,-q*.59,q,0);g.quadraticCurveTo(q*.3,q*.59,0,q*1.33);g.quadraticCurveTo(-q*.3,q*.59,-q,0);g.quadraticCurveTo(-q*.3,-q*.59,0,-q*1.33);
      g.fillStyle='#a0200aaa';g.fill();g.strokeStyle=golden(g,100,140);g.lineWidth=2;g.stroke()
    }
    g.fillStyle=golden(g,50,40);g.textAlign='center';g.textBaseline='middle';g.font='bold 94px KaiTi, STKaiti, "Songti SC", serif';
    g.fillText('福喜安顺'[i/3],0,3);g.restore()
  }else{
    g.save();if(i%3===1){g.translate(156,0);g.scale(-1,1)}
    g.strokeStyle='#8c220bac';g.lineWidth=4;g.beginPath();g.moveTo(160,428);g.bezierCurveTo(135,390,130,236,40,174);g.moveTo(120,305);g.lineTo(52,282);g.lineTo(28,238);g.moveTo(76,214);g.lineTo(88,155);g.stroke();
    for(let [x,y,r] of [[44,172,17],[88,146,23],[53,273,22],[27,240,13],[125,300,28],[102,245,15],[130,377,16],[76,206,14]]){
      g.save();g.translate(x,y);
      g.fillStyle=golden(g,15,20);g.strokeStyle='#b8490b';g.lineWidth=1.4;
      for(let j=0;j<5;j++){g.rotate(PI*.4);g.beginPath();g.ellipse(0,r*.7,r*.49,r*.7,0,0,PI*2);g.fill();g.stroke()}
      g.beginPath();g.fillStyle='#9a3607';g.arc(0,0,r*.23,0,PI*2);g.fill();g.restore()
    }g.restore()
  }
  return c
 }
 function rad(g,x,y,r,c){
  const a=g.createRadialGradient(x,y,1,x,y,r);c.forEach(([s,col])=>a.addColorStop(s,col));g.fillStyle=a;g.fillRect(x-r,y-r,2*r,2*r)
 }
 function project(y,r,a){
  const x=sin(a)*r,z=cos(a)*r, yy=y*cos(tilt)-z*sin(tilt), zz=y*sin(tilt)+z*cos(tilt),s=575/(575-zz);
  return [(x*cos(roll)-yy*sin(roll))*s,(x*sin(roll)+yy*cos(roll))*s,zz]
 }
 function path(g,ps,close=false){
   g.beginPath();g.moveTo(...ps[0].slice(0,2));for(let i=1;i<ps.length;i++)g.lineTo(ps[i][0],ps[i][1]);if(close)g.closePath()
 }
 function wire(g,ps,color,width){path(g,ps);g.lineWidth=width;g.strokeStyle=color;g.stroke()}
 function ring(y,r){return Array.from({length:49},(_,j)=>project(y,r,PI*j/24+phase))}
 function draw(now){
  if(document.body.dataset.scene!=='wishPage'){last=0;return}
  requestAnimationFrame(draw);
  if(now-last<(reduce?42:27))return;
  if(!mats.length)mats=Array.from({length:12},(_,i)=>material(i));
  const t=now/1000,dt=Math.min(.055,(now-last)/1000);last=now;
  const lift=launchTime?Math.min(1,(now-launchTime)/4100):0;
  if(!drag){phase+=velocity*dt+lift*dt*3.2;velocity*=Math.exp(-dt*3.5)}
  tilt=.36+(reduce?0:.063*sin(t*1.32))+lift*.29;
  roll=reduce?0:.065*sin(t*1.35)+.09*lift;
  const angle=phase+(reduce?0:.163*sin(t*.77));
  const g=ctx;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,1088,1216);
  g.setTransform(2.52,0,0,2.52,544,603+(reduce?0:13*sin(1.9*t)));g.lineJoin='round';
  rad(g,0,60,158,[[0,'#ffea9399'],[.46,'#ff740938'],[1,'#ff570000']]);
  const front=Array.from({length:12},(_,j)=>j).sort((i,j)=>cos(angle+i*step)-cos(angle+j*step));
  const bottom=ring(107,57);path(g,bottom,true);g.fillStyle='#d04e08';g.fill();
  // Give the paper body an opaque underlay for the texture seams.
  const base=g.createLinearGradient(0,-104,0,95);
  base.addColorStop(0,'#c93210');base.addColorStop(.54,'#f88520');base.addColorStop(1,'#ffce50');
  g.fillStyle=base;
  for(const i of front){
   let a=angle+step*(i-.5),b=a+step;
   path(g,ringProfile.map(([y,r])=>project(y,r,a)).concat([...ringProfile].reverse().map(([y,r])=>project(y,r,b))),true);g.fill();
  }
  for(const i of front){
   const a=angle+step*(i-.5),b=a+step;
   let mesh=ringProfile.map(([y,r])=>[project(y,r,a),project(y,r,b)]);
   const side=1-Math.max(0,cos(a+step*.5));let shade=side*.37+.036*(1+sin(i*5));
   for(let j=0;j<mesh.length-1;j++){
     let [A,B]=mesh[j],[D,C]=mesh[j+1];
     if((B[0]-A[0])*(D[1]-A[1])-(B[1]-A[1])*(D[0]-A[0])<0)continue;
     const v=(ringProfile[j][0]+109)/216*640,v2=(ringProfile[j+1][0]+109)/216*640;
     // Draw each quadrilateral as two matching textured triangles.
     function tri(o,u,k,v0,dy,dir){
       const m=(u[0]-o[0])/156,n=(u[1]-o[1])/156,e=(k[0]-o[0])/dy,f=(k[1]-o[1])/dy;
       const cx=(o[0]+u[0]+k[0])/3,cy=(o[1]+u[1]+k[1])/3;
       g.save();path(g,[o,u,k].map(([x,y])=>[x+(x-cx)*.045,y+(y-cy)*.06]),true);g.clip();
       g.transform(m*dir,n*dir,e,f,o[0],o[1]);g.drawImage(mats[i],dir===1?0:-156,-v0);g.restore()
     }
     tri(A,B,D,v,v2-v,1);tri(C,D,B,v2,v-v2,-1);
     path(g,[A,B,C,D],true);g.fillStyle='rgba(89,2,0,'+shade+')';g.fill();
     wire(g,[A,D],'#87290eb0',1.12);wire(g,[A,D],'#ffd88799',.42);
   }
  }
  const back=ring(107,57);path(g,back,true);g.save();g.clip();
  const [x,y]=project(107,0,0),flame=3*sin(13*t)+2*cos(17*t);
  rad(g,x,y-2,75,[[0,'#fffece'],[.24,'#ffac26'],[.63,'#ed650a'],[1,'#75120a']]);
  for(let i=0;i<12;i++)wire(g,[project(107,57,i*step+angle),[x,y-70]],'#7f1e0b69',1.5);
  g.restore();
  wire(g,back,'#812c0c',3.6);wire(g,ring(108,56),'#ffc867',1.2);wire(g,ring(106,55),'#ffe19b',.55);
  for(let a of [angle,angle+PI/2])wire(g,[project(108,56,a),[x,y+5],project(108,56,a+PI)],'#781b09',1.4);
  g.fillStyle='#752204';g.beginPath();g.ellipse(x,y+5,10,4,roll,0,2*PI);g.fill();g.strokeStyle='#ffc774';g.lineWidth=1.3;g.stroke();
  g.globalCompositeOperation='lighter';rad(g,x,y-45,101+flame,[[0,'#ffbf4d44'],[.5,'#ff820f26'],[1,'#ff4f0000']]);
  rad(g,x,y-4,42+flame,[[0,'#ffda9b84'],[.55,'#ff921f36'],[1,'#ff700000']]);
  g.globalCompositeOperation="source-over";
  g.beginPath();g.moveTo(x+flame,y-28-flame);g.bezierCurveTo(x-4,y-18,x-16,y+3,x,y+4);g.bezierCurveTo(x+15,y+3,x+2,y-14,x+flame,y-28-flame);
  const flameLight=g.createLinearGradient(0,y-30,0,y+4);flameLight.addColorStop(0,'#ffaf1d');flameLight.addColorStop(.48,'#fff9c0');flameLight.addColorStop(1,'#ffffe1');g.fillStyle=flameLight;g.fill();g.globalCompositeOperation='source-over'
 }
 let sy=0,sx=0,px=0,pt=0;
 const el=surface.parentElement;
 return {
  show(){launchTime=0;drag=false;phase=0;velocity=.1;if(!last)requestAnimationFrame(draw)},
  fly(){launchTime=performance.now()},
  bind(fn){
    el.onpointerdown=e=>{drag=true;px=sx=e.clientX;sy=e.clientY;pt=e.timeStamp;velocity=0;el.setPointerCapture(e.pointerId);el.style.cursor='grabbing'};
    el.onpointermove=e=>{if(!drag)return;let delta=(e.clientX-px)*.017;phase+=delta;velocity=Math.max(-5,Math.min(5,delta*1000/Math.max(8,e.timeStamp-pt)));pt=e.timeStamp;px=e.clientX};
    el.onpointerup=e=>{if(!drag)return;drag=false;el.style.cursor='grab';if(sy-e.clientY>36||Math.hypot(e.clientX-sx,e.clientY-sy)<7)fn()};
    el.onpointercancel=()=>{drag=false;el.style.cursor='grab'};
    el.onclick=e=>{if(!e.detail)fn()}
  }
 }
})();

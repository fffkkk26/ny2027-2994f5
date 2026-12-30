'use strict';
function riverPlaza($,titles,booth){
 const cv=$('square'),ctx=cv.getContext('2d',{alpha:false}),map=$('mini'),book=$('guidebook'),
   visit=$('visit'),quest=$('quest'),tips=$('walkTips'),joy=$('joystick'),quay=$('quay'),shops=$('kiosks'),
   tau=Math.PI*2,cos=Math.cos,sin=Math.sin,sqrt=Math.sqrt,abs=Math.abs,hyp=Math.hypot,
   rand=(a,b)=>a+Math.random()*(b-a),clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),pt=(x,y)=>({x,y}),
   distance=(a,b)=>hyp(a.x-b.x,a.y-b.y),active=()=>!$('fair').hidden,paused=()=>!active()||document.querySelector('dialog[open]'),
   reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const MW=1536,MH=1024,cam={x:0,y:0},drawActor=winterFriends(ctx);
 let W,H,dpr,sx,sy,now=0,prev=0,raf=0,started=false,moved=false,pointer=null,near=null,activeHint='',target=null,afterWalk=null,arriveAt=0;
 const keys=new Set(),stick=pt(0,0);
 // Ground anchors are the front edges of each shop. Atlas rectangles leave out the neighbours.
 const stalls=[
   [264,373,184,8,1,401,391],[516,316,166,436,0,376,394],[1272,373,180,844,0,399,394],
   [193,616,201,0,412,410,407],[768,272,168,419,399,416,428],[1020,316,172,841,400,406,416],
   [1343,616,196,3,827,400,418],[351,851,207,410,829,430,424],[1185,851,194,849,820,400,428]
 ].map(([x,y,w,...crop],id)=>({x,y,w,h:w*crop[3]/crop[2],crop,id,title:titles[id],door:pt(x+(id>=7?(id===7?140:-140):0),y+(id>=7?5:133))}));
 function friend(kind,x,y,size){return {kind,x,y,size,walk:0,faceX:0,faceY:1,phase:0,wave:0,path:[],next:rand(2,6),chat:0}}
 const hero=friend(0,768,586,1.11),others=[friend(1,460,558,.78),friend(2,1071,564,.85),friend(3,666,794,.84)];
 const smallTalk=[
   [],
   ['小羊，新年快乐！一起去放灯吧。','听说捡到五颗星，天上会开花！','我把好运藏在那边的红包里啦。'],
   ['元旦快乐！分你一颗奶糖。','去邮局写封信给未来的自己吧。','我的新年愿望是天天有鱼吃。'],
   ['小羊，来跳一支新年舞吧！','今年也要好好吃饭，早点睡哦。','我在这里等第一朵烟花。']
 ];
 const gems=[[766,401],[402,480],[1134,480],[547,715],[989,715]].map(([x,y],i)=>({x,y,i,got:false}));
 let round=0,count=0,awardEnd=-1,starPing=null,burstAt=0,scoreWait=0;
 const particles=[],sparkles=[],snow=Array.from({length:reduced?24:115},()=>({x:rand(0,MW),y:rand(0,MH),r:rand(.7,2.55),v:rand(19,47)}));
 const trio=$('lambTrio').getContext('2d'),badge=$('sheepBadge').getContext('2d');
 festivalLamb(badge,60,126,1.09);
 const greetingLines=['咩～ 新年快乐！','送你一朵小红梅！','愿你天天喜气洋洋！','平安顺遂，好运常来！'];
 const hoofprints=[];
 let awardStart=0,stepLength=0,side=1,say=0;
 function welcome(){
   stop();hero.cheer=now+1.05;hero.wave=now+1.5;hero.chat=now+2.4;hero.line=greetingLines[say++%greetingLines.length];
   hero.faceX=0;hero.faceY=1;
   for(const a of others)a.chat=0;
   burst(hero.x,hero.y-73,16,118,'#ffbf6b',1)
 }
 function newYearTrio(){
   const t=now-awardStart;
   trio.clearRect(0,0,660,272);
   for(const i of [-1,1,0]){
     const phase=t*5+i*1.1,hop=reduced?0:Math.max(0,sin(phase));
     festivalLamb(trio,330+i*192,248-hop*23,i?1.7:1.96,{
       faceX:-i*.32,silk:i<0?['#55ded1','#0b9c99','#13565e']:i>0?['#ffc947','#ed7526','#aa321e']:null,
       wave:i&&cos(phase)<.05?0:100,t:1+t,walk:hop*.2,phase
     })
   }
 }
 function trail(x,y){
   if(reduced)return;
   stepLength+=hyp(hero.x-x,hero.y-y);
   if(stepLength>=29){
     side=-side;stepLength%=29;
     const a=Math.atan2(hero.y-y,hero.x-x);
     hoofprints.push({x:x-27*cos(a)-side*sin(a)*10,y:y-22*sin(a)+side*cos(a)*8,a,stamp:now})
   }
   while(hoofprints.length&&now-hoofprints[0].stamp>1.18)hoofprints.shift()
 }
 function tracks(){
   for(const p of hoofprints){
     ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.a);
     ctx.globalAlpha=Math.max(0,.77-(now-p.stamp)*.65);
     for(let s of [-1,1]){
       ctx.save();ctx.translate(0,s*3.5);ctx.rotate(s*-.28);
       oval(ctx,0,0,5.4,2.5,'#ffe3a3');ctx.restore()
     }
     ctx.restore()
   }
 }
 // A pair of hand-painted ram lanterns hung on the wharf.
 function festivalLantern(x,y,side){
   const c=ctx;
   c.save();c.translate(x,y);c.rotate(reduced?0:.041*sin(now*1.7+side));
   c.lineJoin='round';c.lineCap='round';
   function stroke(shape,col,w){
     c.strokeStyle=col;c.lineWidth=w;c.stroke(new Path2D(shape))
   }
   halo(c,0,3,72,62,'#ff7c1988');
   stroke('M0 -31 V59','#6c1e1a',4);
   stroke('M0 -31 V57','#ffce6b',1.8);
   for(const i of [-2,-1,0,1,2])stroke('M0 32 Q'+i+' 41 '+(i*3)+' 57',i%2?'#ffa339':'#ce1922',2.6);
   oval(c,0,32,5,5,'#ffdc67');oval(c,0,33,3,3,'#ee5231');
   const red=c.createRadialGradient(-4,-7,2,0,1,34);
   red.addColorStop(0,'#ffad37');red.addColorStop(.58,'#f72b10');red.addColorStop(1,'#74071e');
   oval(c,0,0,29,25,red);
   c.strokeStyle='#fcaa44';c.lineWidth=1.5;c.stroke();
   stroke('M-6 -24 C-27 -18 -27 17 -6 24 M6 -24 C27 -18 27 17 6 24','#ffb249',1);
   for(const j of [-1,1]){
     oval(c,0,j*24,12,4.7,'#782017');oval(c,0,j*23,10,3.1,'#ffbc42');
     c.save();c.scale(j,1);
     stroke('M6 -6 C8 -17 20 -9 15 -3 C12 0 8 -3 12 -6 M7 -1 Q14 -4 13 3 Q9 6 7 2','#ffe693',2.8);
     c.restore()
   }
   oval(c,0,1,8,9.8,'#ffe695');oval(c,0,-4,8,4.6,'#fff9c9');
   oval(c,-3,1,1.2,1.7,'#a2291a');oval(c,3,1,1.2,1.7,'#a2291a');
   stroke('M-1 5 Q0 7 1 5','#a2291a',1.4);
   c.restore()
 }
 function resize(){
   W=cv.clientWidth;H=cv.clientHeight;if(!W||!H)return;
   dpr=Math.min(Math.max(1,devicePixelRatio||1),2,Math.max(1,2200/Math.max(W,H)));
   cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);
   const k=Math.max(H<540?.55:.69,W/MW,H/MH);
   sx=Math.max(k*.89,W/MW);sy=Math.max(k*.90,H/MH);
   if(W/H<.85)sx=sy=Math.max(.72,H/MH);
   follow(1)
 }
 function follow(f){
   const vw=W/sx,vh=H/sy;
   cam.x+=(clamp(hero.x-vw*.5,0,MW-vw)-cam.x)*f;
   cam.y+=(clamp(hero.y-vh*(vh<780?.595:.56),0,MH-vh)-cam.y)*f
 }
 // Characters move on the paving only. Find a short path around footprints and trim turns with line-of-sight tests.
 function clear(x,y){
   if(x<95||x>1441||y<241||y>926||y>890&&abs(x-768)>543)return false;
   for(const b of stalls)if(((x-b.x)/(b.w*.48+19))**2+((y-b.y+31)/64)**2<1)return false;
   return true
 }
 function openLine(a,b){
   let n=Math.max(1,Math.ceil(distance(a,b)/9));
   for(let i=1;i<=n;i++)if(!clear(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n))return false;
   return true
 }
 let grid;
 function pathTo(a,b){
   if(clear(b.x,b.y)&&openLine(a,b))return [b];
   if(!grid){
     grid=[];
     for(let x=106;x<=1440;x+=23)for(let y=248;y<=926;y+=22)if(clear(x,y))grid.push(pt(x,y));
   }
   if(!clear(b.x,b.y))b=grid.reduce((best,g)=>distance(b,g)<distance(b,best)?g:best);
   // A visibility graph needs only nodes near the obstacles.
   const corners=[b];
   for(const s of stalls)for(let i=0;i<14;i++){
     let x=s.x+(s.w*.48+26)*cos(i*tau/14),y=s.y-31+71*sin(i*tau/14);
     if(clear(x,y))corners.push(pt(x,y))
   }
   const queue=[{at:a,g:0,f:0,path:[]}],seen=new Set(),cost=new Map();
   while(queue.length){
     queue.sort((p,q)=>q.f-p.f);
     const cur=queue.pop();
     if(cur.at===b)return cur.path;
     if(seen.has(cur.at))continue;
     seen.add(cur.at);
     for(let n of corners){
       if(seen.has(n))continue;
       let g=cur.g+distance(cur.at,n);
       if(g>=(cost.get(n)??Infinity)||!openLine(cur.at,n))continue;
       cost.set(n,g);queue.push({at:n,g,f:g+distance(n,b),path:[...cur.path,n]})
     }
   }
   return []
 }
 function stop(){
   hero.path=[];target=null;afterWalk=null;arriveAt=0
 }
 function go(p,then,focus){
   stop();hero.path=pathTo(hero,p);if(!hero.path.length)return;
   target=focus||hero.path[hero.path.length-1];afterWalk=then;moved=true;
   cv.focus({preventScroll:true})
 }
 function walk(a,dt,speed,dx,dy){
   const x=a.x,y=a.y;
   if(dx||dy){
     const scale=dt*speed/Math.max(1,hyp(dx,dy)),vx=dx*scale,vy=dy*scale*.84;
     if(clear(x+vx,y))a.x+=vx;if(clear(a.x,y+vy))a.y+=vy
   }else{
     let left=dt*speed;
     while(left>0&&a.path.length){
       const end=a.path[0],r=distance(a,end);
       if(r<=left){a.x=end.x;a.y=end.y;a.path.shift();left-=r}
       else{a.x+=(end.x-a.x)*left/r;a.y+=(end.y-a.y)*left/r;left=0}
     }
   }
   const dist=hyp(a.x-x,a.y-y);
   if(dist>.005){a.phase+=dist*.091;a.faceX=(a.x-x)/dist;a.faceY=(a.y-y)/dist}
   a.walk+=(Number(dist>.005)-a.walk)*Math.min(1,dt*18);
   if(!a.kind&&!a.path.length&&!dx&&!dy&&a.walk<.02){a.faceX*=.82;a.faceY=1}
 }
 function approach(item){
   if(item.kind){
     item.path=[];item.next=now+9;
     let d=distance(hero,item);
     if(d<104)return talk(item);
     const mid=pt(item.x+75*(hero.x-item.x)/d,item.y+68*(hero.y-item.y)/d);
     go(clear(mid.x,mid.y)?mid:item,()=>talk(item),item)
   }else if(item.door){
     if(near===item)return booth(item.id);
     go(item.door,()=>booth(item.id),item)
   }else go(item)
 }
 function talk(a){
   hero.chat=0;a.wave=hero.wave=now+1.75;a.chat=now+3.35;a.path=[];a.next=now+4.4;a.faceY=1;
   a.faceX=clamp((hero.x-a.x)/160,-.6,.6);a.line=smallTalk[a.kind][a.seq||0];a.seq=((a.seq||0)+1)%3;
   burst(a.x,a.y-80,13,69,'#ffa24f',.75)
 }
 function starGuide(){
   if(book.open)book.close();
   if(count===5){
     if(now<awardEnd){awardEnd=now-.01;$('award').hidden=true;hero.wave=0;for(let a of others)a.wave=0;particles.length=0}
     round++;scoreWait=now+.5;
     const spots=[[652,375],[337,579],[1201,584],[648,800],[959,715],[884,380],[521,468],[954,513],[432,680],[902,845]];
     const open=spots.filter(([x,y])=>hyp(x-hero.x,y-hero.y)>112);
     gems.forEach((g,i)=>{const [x,y]=open[(round*3+i)%open.length];Object.assign(g,{x,y,got:false})});
     count=0;syncStars();starPing=null;return
   }
   const closest=gems.filter(g=>!g.got).sort((a,b)=>distance(hero,a)-distance(hero,b))[0];go(closest)
 }
 function syncStars(){
   const done=count===5;
   quest.querySelector('b').textContent=done?(now<awardEnd?'5 / 5':'再玩一次'):count+' / 5';
   quest.querySelector('span').textContent=done?'星光满载':'集星放烟花';
   $('guideStar').textContent=done?'重新收集星星':'寻找下一颗星星';
   quest.title=done?'重新收集星星':'寻找下一颗星星';
   quest.setAttribute('aria-label',done?quest.title:quest.title+'，已收集 '+count+' / 5，集齐放烟花')
 }
 function collect(g){
   g.got=true;count++;syncStars();hero.wave=now+.7;
   burst(g.x,g.y-32,22,128,'#ffe36f',.85);starPing={x:g.x,y:g.y-66,until:now+1.1};
   if(count===5){
     awardStart=now;hero.chat=0;awardEnd=now+(reduced?3.5:5.8);burstAt=now;syncStars();hero.wave=awardEnd;
     for(let a of others){
       a.wave=awardEnd;a.chat=0;a.next=awardEnd+2;
       const x=clamp(hero.x,320,1216),y=clamp(hero.y,440,715);
       a.path=pathTo(a,pt(x+(a.kind-2)*122,y+96))
     }
     $('award').hidden=false;
     scoreWait=now+.6
   }
 }
 function interact(){
   if(!near){welcome();return}stop();if(near.kind)talk(near);else booth(near.id)
 }
 function update(dt){
   let dx=stick.x+Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft')),
       dy=stick.y+Number(keys.has('s')||keys.has('arrowdown'))-Number(keys.has('w')||keys.has('arrowup'));
   if(dx||dy){stop();moved=true}
   if(awardEnd>now&&target?.door&&hero.path.length===0)arriveAt=awardEnd;
   const px=hero.x,py=hero.y;
   walk(hero,dt,hero.path.length?365:272,dx,dy);
   trail(px,py);
   if(hyp(px-hero.x,py-hero.y)>.05)hero.chat=hero.cheer=0;
   if(target&&!hero.path.length){
     if(!arriveAt)arriveAt=now+.17;
     if(now>=arriveAt){
       const cb=afterWalk;stop();if(cb){cb();if(!active())return}
     }
   }
   follow(reduced?1:1-Math.exp(-dt*8));
   for(let a of others){
     if(!a.path.length&&now>=a.next&&distance(hero,a)>132&&a!==target){
       let p=pt(rand(295,1241),rand(388,849));
       if(clear(p.x,p.y)&&distance(hero,p)>130){
         a.path=pathTo(a,p);a.next=now+distance(a,p)/64+rand(2.4,7.5)
       }
     }
     walk(a,dt,awardEnd>now?155:67,0,0);
     if(!a.path.length&&a.walk<.03&&a.chat<now){a.faceY=1;a.faceX*=.92}
   }
   // Yield to the player and to earlier walkers when paths cross.
   const group=[hero,...others];
   for(let i=1;i<group.length;i++){
     const a=group[i];
     for(let j=0;j<i;j++){
       const b=group[j],dx=a.x-b.x,dy=a.y-b.y,len=hyp(dx,dy*.96),gap=j?64:78;
       if(len>=gap)continue;
       const push=Math.min(gap-len,dt*220),nx=dx/(len||1)||1,ny=dy/(len||1);
       for(let [vx,vy] of [[nx,ny],[-ny,nx],[ny,-nx]]){
         const x=a.x+vx*push,y=a.y+vy*push;
         if(clear(x,y)){a.x=x;a.y=y;break}
       }
       if(a.path.length){
         a.path=[];a.next=now+rand(1,3);a.faceY=1
       }
     }
   }
   for(let g of gems)if(!g.got&&distance(hero,g)<52&&now>=scoreWait)collect(g);
   near=stalls.filter(b=>hyp((hero.x-b.x)*.87,hero.y-b.y+4)<149&&hero.y>b.y-74).sort((a,b)=>distance(hero,a)-distance(hero,b))[0]||
     others.find(a=>distance(hero,a)<104&&a.chat<now);
   const hint=now>awardEnd&&!target&&near?(near.kind?'拜个年':near.title):'';
   if(hint!==activeHint){
     activeHint=hint;visit.hidden=!hint;tips.hidden=!!hint;
     if(hint){const k=document.createElement('kbd');k.textContent='E';visit.replaceChildren(k,hint)}
   }
   if(moved&&tips.style.opacity!=='0')tips.style.opacity='0';
   if(!moved&&now>12)tips.style.opacity='.25';
   if(awardEnd>now){
     newYearTrio();if(now>burstAt)fireworks()
   }else if(!$('award').hidden){$('award').hidden=true;syncStars()}
   for(let i=particles.length-1;i>=0;i--){
     let p=particles[i];p.life-=dt;if(p.life<=0){particles.splice(i,1);continue}
     const drag=Math.exp(-dt*1.29);p.x+=p.u*dt;p.y+=p.v*dt;p.u*=drag;p.v=p.v*drag+dt*p.gravity
   }
 }
 const floor=document.createElement('canvas');floor.width=MW;floor.height=MH;
 function oval(c,x,y,w,h,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fill()}
 function halo(c,x,y,w,h,color){
   c.save();c.translate(x,y);c.scale(w,h);
   const g=c.createRadialGradient(0,0,0,0,0,1);
   g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
 }
 function landscape(){
   const c=floor.getContext('2d');c.drawImage(quay,0,0,MW,MH);
   const shade=c.createLinearGradient(0,215,0,976);shade.addColorStop(0,'#180c3200');shade.addColorStop(.5,'#0b06222b');shade.addColorStop(1,'#17072024');
   c.fillStyle=shade;c.fillRect(60,210,1416,761);
   for(const s of stalls){
     const {x,y,w}=s;
     halo(c,x,y-34,w*.89,w*.43,'#080522ec');halo(c,x,y-12,w*.71,w*.23,'#0b0415fa');
     c.save();c.globalCompositeOperation='screen';
     halo(c,x,y+27,w,w*.63,'#ff82274a');
     halo(c,x,y+12,w*.62,w*.24,'#ff8f3387');
     c.restore();
     for(let side of [-1,1])halo(c,x+side*w*.37,y+3,40,12,'#280809a9')
   }
   // Strings of warm bulbs hang behind the booths.
   for(let [x,y,x1,y1,n,d] of [[85,163,264,243,9,35],[264,242,515,207,11,36],[1020,203,1270,240,11,36],[1272,240,1456,166,9,32],[75,373,195,497,8,19],[1344,495,1468,358,8,20],[54,611,341,738,15,37],[1193,738,1482,609,15,37]]){
     const point=f=>pt(x+f*(x1-x),y+(y1-y)*f+4*d*f*(1-f));
     c.beginPath();c.moveTo(x,y);c.quadraticCurveTo((x+x1)/2,(y+y1)/2+2*d,x1,y1);c.strokeStyle='#402033';c.lineWidth=2.4;c.stroke();
     c.strokeStyle='#ffcb7288';c.lineWidth=1;c.stroke();
     for(let i=1;i<n;i++){
       const p=point(i/n);p.y+=4;halo(c,p.x,p.y,15,15,'#ff8822aa');oval(c,p.x,p.y,2.45,3.3,'#fff1aa');sparkles.push(p)
     }
   }
 }
 function star(c,x,y,r){
   c.save();c.translate(x,y);c.lineJoin='round';c.beginPath();
   for(let i=0;i<10;i++){
     let a=i*tau/10-Math.PI/2,v=r*(i%2?.53:1);
     c.lineTo(v*cos(a),v*sin(a))
   }
   c.closePath();let grad=c.createLinearGradient(0,-r,0,r);
   grad.addColorStop(0,'#fffed1');grad.addColorStop(.46,'#ffe150');grad.addColorStop(1,'#f67d0c');
   c.fillStyle=grad;c.fill();c.strokeStyle='#fff4b3';c.lineWidth=2.5;c.stroke();
   c.clip();c.fillStyle='#fffcc4a6';
   for(let i=0;i<5;i++){c.beginPath();c.moveTo(0,0);c.lineTo(0,-r);c.lineTo(.4*r,-r*.39);c.fill();c.rotate(tau/5)}
   c.restore()
 }
 function glint(x,y,r){
   ctx.beginPath();ctx.moveTo(x-r*.7,y);ctx.quadraticCurveTo(x,y,x,y-r);
   ctx.quadraticCurveTo(x,y,x+r*.7,y);ctx.quadraticCurveTo(x,y,x,y+r);ctx.quadraticCurveTo(x,y,x-r*.7,y);ctx.fillStyle='#fff7bf';ctx.fill()
 }
 function floorStar(g){
   const {x,y,i}=g,t=now*2.75+i*6.6,Y=y-31+4.1*sin(t);
   halo(ctx,x,y,39,12,'#ffe772b0');
   halo(ctx,x,Y,44+sin(t)*6,44+sin(t)*6,'#ffb223b8');
   star(ctx,x,Y,19.6+1.4*cos(t));
   for(let a=0;a<3;a++)glint(x+26*cos(t*.65+a*2.09),Y-24*sin(t*.65+a*2.09),3+2*sin(t*1.5+a))
 }
 function pathMarker(){
   if(!target)return;
   ctx.save();ctx.strokeStyle='#ffe1a188';ctx.setLineDash([2,10]);ctx.lineWidth=3;ctx.lineCap='round';ctx.lineDashOffset=-now*31;
   ctx.beginPath();ctx.moveTo(hero.x,hero.y);
   for(let p of hero.path)ctx.lineTo(p.x,p.y);
   ctx.stroke();ctx.setLineDash([]);
   let p=hero.path.at(-1)||hero;ctx.strokeStyle='#fff8be';ctx.lineWidth=2;ctx.beginPath();
   ctx.ellipse(p.x,p.y,17+cos(now*7)*3,8+cos(now*7),0,0,tau);ctx.stroke();ctx.restore()
 }
 function playerMark(){
   const x=hero.x,y=hero.y-139+sin(now*3)*3;
   ctx.save();ctx.translate(x,y);ctx.lineJoin='round';
   ctx.beginPath();ctx.moveTo(-10,-6);ctx.lineTo(0,7);ctx.lineTo(10,-6);ctx.lineTo(0,-3);ctx.closePath();
   ctx.strokeStyle='#7b310e';ctx.lineWidth=4;ctx.stroke();ctx.fillStyle='#ffd36a';ctx.fill();ctx.strokeStyle='#fff5b5';ctx.lineWidth=1.6;ctx.stroke();ctx.restore()
 }
 function drawShop(c,b,mini=false){
   let {x,y,w,h,crop}=b,picked=!mini&&(target===b||pointer===b||near===b);
   if(picked)halo(c,x,y-h*.45,w*.77,h*.79,'#ffb33edd');
   const behind=!mini&&hero.y<y-12&&hero.y>y-h&&abs(hero.x-x)<w*.6;
   if(behind)c.globalAlpha=.48;
   c.drawImage(shops,...crop,x-w/2,y-h,w,h);
   c.globalAlpha=1;
   if(mini)return;
   c.save();c.translate(x,y+1);let z=clamp(1/sy,.86,1.72);c.scale(z*sy/sx,z);
   const hw=~~(b.title.length*8.65)+18,hh=15.7;
   c.beginPath();c.moveTo(-hw+7,-hh);c.lineTo(hw-7,-hh);c.quadraticCurveTo(hw-6,-hh+6,hw,-hh+7);
   c.lineTo(hw,hh-7);c.quadraticCurveTo(hw-6,hh-6,hw-7,hh);c.lineTo(-hw+7,hh);c.quadraticCurveTo(-hw+6,hh-6,-hw,hh-7);c.lineTo(-hw,-hh+7);c.quadraticCurveTo(-hw+6,-hh+6,-hw+7,-hh);c.closePath();
   const bg=c.createLinearGradient(0,-hh,0,hh);
   bg.addColorStop(0,picked?'#fff0b5':'#952126');bg.addColorStop(1,picked?'#ffb550':'#4d0b1b');
   c.fillStyle=bg;c.shadowColor='#220616e0';c.shadowBlur=5;c.shadowOffsetY=3;c.fill();c.shadowColor='transparent';
   c.strokeStyle='#471723';c.lineWidth=4;c.stroke();c.strokeStyle=picked?'#fffcdd':'#ffce76';c.lineWidth=1.45;c.stroke();
   c.fillStyle=picked?'#6f1624':'#fff2c7';c.font='600 16px "PingFang SC","Microsoft YaHei UI",system-ui,sans-serif';
   c.textAlign='center';c.textBaseline='middle';c.fillText(b.title,0,1);
   for(let side of [-1,1]){c.save();c.translate(side*(hw-8),0);c.rotate(Math.PI/4);c.fillRect(-1.6,-1.6,3.2,3.2);c.restore()}
   c.restore()
 }
 function greetings(a){
   const x=clamp(a.x,cam.x+135/sx,cam.x+W/sx-135/sx),y=Math.min(a.y-123,hero.y-151);
   ctx.save();ctx.translate(x,y);ctx.scale(1/sx,1/sy);
   ctx.font='15px "PingFang SC","Microsoft YaHei",sans-serif';const w=ctx.measureText(a.line).width/2+13;
   ctx.fillStyle='#fff3d4';ctx.strokeStyle='#74222a';ctx.lineWidth=1.6;ctx.beginPath();ctx.roundRect(-w,-33,w*2,36,14);ctx.fill();ctx.stroke();
   ctx.beginPath();ctx.moveTo(-7,1);ctx.lineTo(0,11);ctx.lineTo(7,1);ctx.fill();
   ctx.textAlign='center';ctx.fillStyle='#561324';ctx.fillText(a.line,0,-10);ctx.restore()
 }
 function burst(x,y,n,v,color,life,gravity=95){
   if(reduced)n=Math.min(n,6);
   for(let i=0;i<n;i++){
     const angle=i*tau/n+rand(-.045,.045),speed=v*rand(.47,1.1),l=life*rand(.74,1.26);
     particles.push({x,y,u:speed*cos(angle),v:speed*sin(angle),life:l,max:l,color:i%4===0?'#fff6b8':color,gravity})
   }
 }
 function fireworks(){
   burstAt=now+(reduced?2:.52);
   const x=cam.x+rand(.12,.88)*W/sx,y=cam.y+rand(.16,.58)*H/sy;
   burst(x,y,86,338,['#ffd85c','#ff5e56','#ffa8bb','#92e9ff'][Math.floor(rand(0,4))],1.7,143);
   burst(x,y,40,205,'#fff3cd',1.3,135)
 }
 function lightShow(){
   ctx.save();
   if(awardEnd>now){
     ctx.fillStyle='rgba(17,4,33,'+Math.min(.58,(awardEnd-now)*.73)+')';ctx.fillRect(cam.x,cam.y,W/sx,H/sy)
   }
   ctx.globalCompositeOperation='lighter';ctx.lineCap='round';
   for(let p of particles){
     ctx.globalAlpha=Math.min(1,p.life/p.max*2);
     ctx.strokeStyle=p.color;
     if(p.gravity>130){
       const a=ctx.globalAlpha;ctx.globalAlpha*=.25;ctx.lineWidth=1.5;
       ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.quadraticCurveTo(p.x-p.u*.22,p.y-p.v*.22,p.x-p.u*.38,p.y-p.v*.38+11);ctx.stroke();ctx.globalAlpha=a
     }
     ctx.lineWidth=p.life>1?2.5:1.85;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x-p.u*.06,p.y-p.v*.06);ctx.stroke();
     oval(ctx,p.x,p.y,2.4,2.4,p.color)
   }
   ctx.restore();
   if(starPing&&starPing.until>now){
     ctx.save();ctx.fillStyle='#fff3a7';ctx.textAlign='center';ctx.font='bold 24px Georgia';ctx.shadowBlur=8;ctx.shadowColor='#bd461a';
     ctx.fillText('+1',starPing.x,starPing.y-32*(1+now-starPing.until));ctx.restore()
   }
 }
 function weather(){
   const t=reduced?0:now;
   for(let i=0;i<sparkles.length;i++)if(sin(t*3+i)>.45){
     const p=sparkles[i];oval(ctx,p.x,p.y,3,3.4,'#fffade')
   }
   for(let x of [195,265,793,918,997,1025,1188,1263,1397]){
     let y=x===195?69:x===265?112:x===793?82:x===918?86:x===997?102:x===1025?136:x===1188?132:x===1263?105:102;
     halo(ctx,x,y,22,20,'#ffb93365');
     const f=(t*.56+x*.071)%1;
     ctx.beginPath();ctx.ellipse(x,y+6,13+f*24,2.5+f*5,0,.02,3.09);
     ctx.strokeStyle='rgba(255,200,130,'+(.52-f*.52)+')';ctx.lineWidth=1.2;ctx.stroke()
   }
   for(let i=0;i<50;i++){
     const x=163+(i*123%1250),y=45+(i*187%97);if(x>305&&x<605)continue;
     const f=sin(i*789+t*1.9);if(f>.4)oval(ctx,x,y,f*8,.85,'#ffe2a799')
   }
   for(const p of snow){
     const y=(p.y+p.v*t)%MH,x=(p.x+sin(t+p.y)*11+t*13)%MW;
     oval(ctx,x,y,p.r,p.r,p.r>1.7?'#fffbefaa':'#fffef777')
   }
 }
 function render(){
   ctx.setTransform(dpr*sx,0,0,dpr*sy,-cam.x*dpr*sx,-cam.y*dpr*sy);
   ctx.drawImage(floor,0,0);festivalLantern(678,137,-1);festivalLantern(861,137,1);tracks();pathMarker();
   const objs=[...stalls,...gems.filter(g=>!g.got),...others,hero];
   objs.sort((a,b)=>a.y-b.y);
   for(let a of objs){
     if(a.x<cam.x-140||a.x>cam.x+W/sx+140)continue;
     if(a.door)drawShop(ctx,a);
     else if(a.kind!==undefined)drawActor(a,now);
     else floorStar(a)
   }
   if(hero.chat>now)greetings(hero);else playerMark();weather();
   for(let a of others)if(a.chat>now)greetings(a);
   lightShow()
 }
 function overview(){
   const c=map.getContext('2d');c.setTransform(.5,0,0,.5,0,0);c.drawImage(floor,0,0);
   for(let b of stalls)drawShop(c,b,true);
   for(let g of gems)if(!g.got)star(c,g.x,g.y,34);
   oval(c,hero.x,hero.y,39,39,'#143458');oval(c,hero.x,hero.y,32,32,'#fffcec');oval(c,hero.x,hero.y,24,24,'#05d6df')
 }
 function hit(p){
   return gems.find(g=>!g.got&&hyp(g.x-p.x,g.y-28-p.y)<40)||
     others.find(a=>hyp(a.x-p.x,a.y-38-p.y)<40)||
     stalls.find(b=>abs(b.x-p.x)<b.w*.48&&p.y>b.y-b.h&&p.y<b.y+22)
 }
 function useMap(p){
   if(p.y<217&&p.x>630&&p.x<906)return approach(stalls[4]);
   const obj=hit(p);
   if(obj){stop();approach(obj)}
   else if(hyp(hero.x-p.x,(hero.y-60-p.y)*.8)<48)welcome();
   else go(pt(clamp(p.x,104,1430),clamp(p.y,254,915)))
 }
 const worldPoint=e=>pt(cam.x+e.clientX/sx,cam.y+e.clientY/sy);
 cv.onpointermove=e=>{
   if(e.pointerType!=='mouse')return;
   const p=worldPoint(e);pointer=hit(p);cv.style.cursor=pointer||hyp(hero.x-p.x,(hero.y-60-p.y)*.8)<48?'pointer':'default'
 };
 cv.onpointerleave=()=>pointer=null;
 cv.onclick=e=>{if(!paused()&&started)useMap(worldPoint(e))};
 map.onclick=e=>{
   const r=map.getBoundingClientRect(),p=pt((e.clientX-r.x)*MW/r.width,(e.clientY-r.y)*MH/r.height);book.close();useMap(p)
 };
 function guide(){
   stop();release();if(started)overview();map.hidden=!started;book.showModal()
 }
 function release(){
   keys.clear();stick.x=stick.y=0;joy.firstElementChild.style.transform='';stick.id=null
 }
 function steer(e){
   const r=joy.getBoundingClientRect(),x=e.clientX-r.x-r.width/2,y=e.clientY-r.y-r.height/2,
     len=hyp(x,y),max=r.width*.35,f=Math.max(max,len);
   stick.x=len<4?0:x/f;stick.y=len<4?0:y/f;
   joy.firstElementChild.style.transform='translate('+stick.x*max+'px,'+stick.y*max+'px)'
 }
 joy.onpointerdown=e=>{e.preventDefault();joy.setPointerCapture(e.pointerId);stick.id=e.pointerId;steer(e)};
 joy.onpointermove=e=>{if(stick.id===e.pointerId)steer(e)};
 joy.onpointerup=joy.onlostpointercapture=joy.onpointercancel=e=>{if(e.pointerId===stick.id)release()};
 const moveKeys=['w','a','s','d','arrowup','arrowright','arrowdown','arrowleft'];
 addEventListener('keydown',e=>{
   if(paused()||e.metaKey||e.altKey||e.ctrlKey)return;
   const key=e.key.toLowerCase();
   if(moveKeys.includes(key)){
     keys.add(key);e.preventDefault();cv.focus({preventScroll:true})
   }else if(!e.repeat&&key==='m'){e.preventDefault();guide()}
   else if(!e.repeat&&(key==='e'||(key===' '&&e.target.tagName!=='BUTTON'))){e.preventDefault();interact()}
 });
 addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
 addEventListener('blur',release);
 addEventListener('resize',()=>{if(active()){resize();if(started)render()}});
 document.addEventListener('visibilitychange',()=>{release();prev=0});
 quest.onclick=$('guideStar').onclick=starGuide;
 visit.onclick=interact;$('guide').onclick=guide;
 if(matchMedia('(pointer:coarse)').matches||innerWidth<680)tips.firstElementChild.innerText='摇杆或点地移动\n轻点摊位游玩';
 function frame(ts){
   if(!active()){release();stop();raf=0;return}
   raf=requestAnimationFrame(frame);
   if(paused()||document.hidden){prev=ts;return}
   if(prev&&ts-prev<1000/(reduced?34:64))return;
   const dt=prev?Math.min(.115,(ts-prev)/1000):0;prev=ts;now+=dt;update(dt);
   if(active())render()
 }
 function start(){
   resize();release();stop();hero.faceX=0;hero.faceY=1;hero.walk=0;prev=0;pointer=null;cv.focus({preventScroll:true});
   const launch=()=>{
     if(!started){landscape();started=true;$('loadingTown').hidden=true}
     if(active()){render();if(!raf)raf=requestAnimationFrame(frame)}
   };
   if([quay,shops].every(a=>a.complete&&a.naturalWidth))launch();
   else Promise.all([quay.decode(),shops.decode()]).then(launch).catch(()=>{
     $('loadingTown').textContent='画面暂未载入，可从右上方导览进入各个摊位。'
   })
 }
 return {start}
}

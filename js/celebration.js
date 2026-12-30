"use strict";
function celebration({$,page,later,notify,poster,launchWish,who,startFilm}){
 const fair=$('fair'),stage=$('stage'),titles=['新年红包','好运转盘','新年盲盒','年度幸运签','心愿星河','烟花工坊','时光邮局','告别 2026','四季回顾'];
 const facts=[
 ['绽放','始终有人为你的每一点进步鼓掌。','玫瑰红','#cf2641'],
 ['相逢','有期待的日子，也有如期而至的好消息。','湖水蓝','#39a5c9'],
 ['收获','那些认真做过的事，会在新的季节结出果实。','琥珀金','#e6a535'],
 ['自在','按自己的步子走，也能抵达想去的地方。','松石绿','#169578'],
 ['勇气','多迈出那一步，或许就会发现新的风景。','柿子橙','#f3712a'],
 ['惊喜','日常生活里，还藏着许多没有拆开的礼物。','鸢尾紫','#9260d6'],
 ['圆满','在意的人常在身边，想做的事也渐渐有了眉目。','胭脂粉','#ed8a95'],
 ['启程','地图上那些小小的标记，会变成你亲眼看过的风景。','远山青','#557f8b']
 ];
 const packets=[['喜气洋洋','小羊给你拜年啦！愿你出门有好运，回家有欢笑。'],['喜事成双','好消息会结伴来敲门，记得给自己留点庆祝的时间。'],['平安顺遂','愿你每次出发都有好天气，每次回家都有一盏灯。'],['万事胜意','想去的地方都能去，想见的人都能见。'],['步步高升','愿你的每一次认真，都换来一份漂亮的成绩。'],['福气满满','祝你饭桌上有好菜，身边有好朋友，心里有好盼头。']];
 const gifts=[['一场流星雨','趁星光还在，许一个愿望吧。','shower'],['一张快乐假条','今天批准你偷个懒。去散一会儿步，看看晚霞。','rest'],['一颗心形烟花','送你一朵只在此刻绽放的烟花。','heart'],['一枚开花的种子','愿你心里一直保留着春天。','blossom']];
 const pick=n=>Math.floor(Math.random()*n),choose=a=>a[pick(a.length)];
 const create=(name,c,txt)=>{const e=document.createElement(name);if(c)e.className=c;if(txt!=null)e.textContent=txt;return e};
 function charm(i){const icon=create('span','charm');icon.style.backgroundImage='url("'+$('charms').src+'")';icon.style.backgroundPosition=(i%3*50)+'% '+(Math.floor(i/3)*50)+'%';icon.setAttribute('aria-hidden','true');return icon}
 const p=t=>create('p','',t),small=t=>create('small','',t),strong=t=>create('strong','',t);
 function btn(label,fn,cl='primary'){const b=create('button',cl,label);b.onclick=fn;return b}
 function actions(...els){const wrap=create('div','actions');wrap.append(...els);return wrap}
 function plaza(){
  page('fair');fair.scrollTop=0;town.start()
 }
 const fortuneKeys=new Map();let currentName='',known,currentGift=-1,lastPacket=-1;
 function getLuck(name=who()){
  name=name.trim()||'你';if(!fortuneKeys.has(name)){
   let n=2027;for(let c of name)n=(n*37+c.codePointAt(0))%10949;
   fortuneKeys.set(name,{index:n%8,number:Math.floor(n/8)%99+1,name})
  }return fortuneKeys.get(name)
 }
 function luck(){return known||getLuck()}
 function change(){known=null;currentName=''}
 function posterNow(){poster(luck(),facts[luck().index])}
 function saveButton(){return btn('保存年度海报',posterNow)}
 function luckInfo(f){
  const [title,line,color,code]=facts[f.index],tag=create('div','strip');
  const dot=create('i');dot.style.backgroundColor=code;
  tag.append('幸运色 ',dot,color,'　 ·　 幸运数 '+f.number);
  stage.replaceChildren(strong(f.name+'的年度关键词'),create('div','luckyWord',title),p(line),tag,actions(btn('换个名字',()=>reveal(3),'glass'),saveButton()))
 }
 function sign(){
  const box=create('input');box.placeholder='写下你的名字';box.setAttribute('aria-label','名字');box.maxLength=15;
  box.value=currentName||(who()==='亲爱的你'?'':who());
  function draw(){currentName=box.value.trim()||'你';known=getLuck(currentName);luckInfo(known);cheer()}
  stage.append(charm(3),box,btn('抽取我的年度签',draw),small('新年小彩头，仅供娱乐'));
  box.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)draw()}
 }
 function cheer(kind='globe'){
  sky.motes(innerWidth*.5,innerHeight*.5,115,360);
  for(let x of [.12,.88])sky.launch(x*innerWidth,innerHeight*.3,kind,choose(['#ffe995','#ff8265','#94d8ff']),1.32)
 }
 function reveal(i){
  if(i===3){stage.replaceChildren();sign();return}
  const icon=charm(i),open=btn(i===0?'拆红包':'打开盲盒',take);
  stage.replaceChildren(icon,p(i===0?'收下这份新年好彩头':'猜一猜，盒子里藏着什么？'),open);
  if(i===0)stage.append(small('祝福红包，不含现金'));
  icon.style.cursor='pointer';icon.onclick=take;
  function take(){
   if(open.disabled)return;open.disabled=true;
   icon.classList.add('openingPrize');cheer(i===0?'willow':'heart');
   later(sky.reduced?.01:.82,()=>{
    let a=i===0?packets:gifts,j=pick(a.length);
    if(j===(i===0?lastPacket:currentGift))j=(j+1)%a.length;
    if(i===0)lastPacket=j;else currentGift=j;
    const [title,line,type]=a[j],mark=charm(i===0?i:[3,8,5,4][j]);mark.classList.add('medal');
    stage.replaceChildren(mark,strong(title),create('p','giftResult',line),actions(btn('再开一次',()=>reveal(i),'glass'),btn('去放烟花',studio)));
    if(type==='shower')sky.shower();
    if(type==='heart')cheer('heart');
    if(type==='blossom')cheer('peony');
    if(type==='rest')mark.animate([{transform:'rotate(-12deg)'},{transform:'rotate(12deg)'},{transform:'rotate(0)'}],{duration:1200});
   })
  }
 }
 function wheel(){
   const frame=create('div','wheelFrame'),disc=create('canvas');disc.id='wheel';disc.width=disc.height=670;frame.append(disc);
   const g=disc.getContext('2d'),rad=Math.PI/4;
   g.translate(335,335);const gold=g.createLinearGradient(0,-330,80,295);
   ['#ad6422','#fff0b8','#d58833','#ffdf8a','#b46021'].forEach((c,i)=>gold.addColorStop(i/4,c));
   const circle=(n,c)=>{g.beginPath();g.arc(0,0,n,0,Math.PI*2);g.fillStyle=c;g.fill()};
   circle(329,gold);circle(317,'#8f240e');circle(288,gold);
   for(let i=0;i<8;i++){
     g.beginPath();g.moveTo(0,0);g.arc(0,0,278,-Math.PI*.5-rad/2,-Math.PI*.5+rad/2);g.closePath();
     g.fillStyle=i%2?'#fee4b3':'#bd241e';g.fill();g.strokeStyle='#ffc567';g.lineWidth=3;g.stroke();
     g.font='bold 40px SimSun,serif';g.textAlign='center';g.fillStyle=i%2?'#8e2811':'#fff3ce';g.fillText(facts[i][0],0,-189);
     g.fillText('✧',0,-112);g.rotate(rad)
   }
   for(let i=0;i<44;i++){g.save();g.rotate(i*Math.PI/22);g.translate(0,-301);circle(7,'#ffe8ad');g.restore()}
   circle(63,gold);circle(49,'#971d17');g.fillStyle='#ffdd94';g.font='50px serif';g.fillText('✦',0,17);
   const result=p('转一转，接住新年的好运。'),spin=btn('转动转盘',()=>{
      spin.disabled=true;result.textContent='好运转动中…';
      const i=pick(8);turns+=5;
      disc.style.transform='rotate('+(turns*360-i*45)+'deg)';
      later(sky.reduced?.1:3.45,()=>{
        result.textContent='「'+facts[i][0]+'」'+facts[i][1];spin.textContent='再转一次';spin.disabled=false;
        const f=getLuck(currentName||who());known={...f,index:i};cheer();save.hidden=false
      })
   });
   let turns=0;const save=saveButton();save.hidden=true;
   stage.append(frame,result,actions(spin,save))
 }
 const key='midnight.2027.postbox';
 function mailbox(){
  const future=new Date(2027,11,31),available=Date.now()>=future.getTime();let old;
  try{old=localStorage.getItem(key)}catch{}
  stage.replaceChildren();
  if(old){
    const paper=create('div','mailNote',old);stage.append(charm(6),strong(available?'未来的你，展信安':'信已封存'),p(available?'这封信来自过去的你。':'2027 年 12 月 31 日，记得再来看我。'));
    paper.hidden=!available;stage.append(paper);
    const unseal=btn('提前拆信',()=>{paper.hidden=false;unseal.hidden=true;stage.querySelector('strong').textContent='写给未来的我'},'glass');unseal.hidden=available;
    stage.append(actions(unseal,btn('另存为文本',()=>saveText(old),'glass'),btn('管理信件',()=>{
      stage.replaceChildren(p('移除这台设备上保存的信件？'),actions(btn('保留',mailbox,'glass'),btn('确认移除',()=>{try{localStorage.removeItem(key);mailbox()}catch{notify('此浏览器不允许移除本地数据')}})))
    },'glass')))
  }else{
    const box=create('textarea');box.autocomplete='off';box.rows=6;box.maxLength=1500;box.placeholder='致 2027 年末的我，\n这一年过得怎么样？还记得今天许下的愿望吗？';box.setAttribute('aria-label','写给未来的信');
    stage.append(p('写给 2027 年 12 月 31 日的自己'),box,actions(btn('保存副本',()=>saveText(box.value),'glass'),btn('封存信件',()=>{
      if(!box.value.trim())return notify('先写几句话吧');
      try{localStorage.setItem(key,box.value);mailbox()}catch{notify('浏览器未允许本地保存，请选择“保存副本”')}
    })))
  }
  stage.append(small('只保存在此设备的当前浏览器。清除站点数据会丢失信件，建议留一份副本。'))
 }
 function saveText(val){
  if(!val.trim())return notify('先写几句话吧');
  const link=create('a');link.href=URL.createObjectURL(new Blob(['\uFEFF'+val],{type:'text/plain;charset=utf-8'}));link.download='给2027年末的自己.txt';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),35000)
 }
 function goodbye(){
  const sheet=create('div'),box=create('textarea'),fire=create('canvas');sheet.id='burn';box.autocomplete='off';fire.id='embers';box.rows=5;box.maxLength=120;box.setAttribute('aria-label','想要告别的事');box.placeholder='比如，反复怀疑自己的那些晚上…';
  sheet.append(box,fire);let active=false;
  const act=btn('化作烟花',run);
  stage.append(p('把想放下的事，留在 2026。'),sheet,act,small('写好后上滑纸张或轻触按钮。这里的内容不会保存。'));
  let y;sheet.addEventListener('touchstart',e=>y=e.touches[0].clientY,{passive:true});sheet.addEventListener('touchend',e=>{if(y-e.changedTouches[0].clientY>42)run()});
  function run(){
   if(active)return;
   if(!box.value.trim())return notify('写下想告别的事吧');
   active=true;act.disabled=true;box.blur();box.readOnly=true;
   const c=fire.getContext('2d');let w=fire.width=fire.clientWidth*2,h=fire.height=fire.clientHeight*2,start=performance.now(),specks=[];
   function burn(ms){
    if(!fire.isConnected||document.body.dataset.scene!=='activity')return;
    const q=sky.reduced?1:Math.min(1,(ms-start)/2080),py=h-40-(h-160)*q;
    c.clearRect(0,0,w,h);box.style.clipPath='inset(0 0 '+100*q+'% 0)';
    for(let i=0;i<25;i++)specks.push({x:28+Math.random()*(w-56),y:py+Math.random()*10,t:Math.random()*35+3});
    let grad=c.createLinearGradient(0,py-60,0,py+16);grad.addColorStop(0,'#eb350000');grad.addColorStop(.67,'#ec6c09a6');grad.addColorStop(.8,'#fffac4');grad.addColorStop(1,'#ff7c0300');c.fillStyle=grad;c.fillRect(28,py-60,w-56,76);
    for(let a of specks){a.y-=Math.random()*6;a.x+=Math.random()*5-2.5;a.t--;c.fillStyle=a.t>19?'#fff5b6':'#ffb141';c.fillRect(a.x,a.y,a.t/7,a.t/5)}
    specks=specks.filter(a=>a.t>0);
    if(q<1)requestAnimationFrame(burn);
    else{box.value='';cheer('willow');stage.replaceChildren(charm(5),strong('过去的，就留在过去吧。'),p('从今天开始，你又拥有了全新的四季。'),p('2027，愿你大胆地快乐。'),btn('放飞新愿望',launchWish))}
   }requestAnimationFrame(burn)
  }
 }
 let shape='lamb',color='#ffd07a';
 function studio(){
  page('studio');$('fireName').value='';if(shape==='lamb')sky.launch(innerWidth*.5,innerHeight*.32,shape,color,1.18);else sky.salute()
 }
 function options(id,values,def,cb,dye){
  const holder=$(id);
  values.forEach(([name,val])=>{
    const b=btn(dye?'':name,()=>{
      [...holder.children].forEach(e=>{e.classList.toggle('active',b===e);e.setAttribute('aria-pressed',b===e)});cb(val);
      sky.launch(innerWidth*(shape==='lamb'?.5:.28+Math.random()*.44),innerHeight*(shape==='lamb'?.32:.27),shape,color,1.2)
    },val===def?'active':'');
    b.setAttribute('aria-pressed',val===def);b.setAttribute('aria-label',name);
    if(dye){const dot=create('span');dot.style.background=val;b.append(dot)}
    holder.append(b)
  })
 }
 options('shells',[['小羊','lamb'],['金柳','willow'],['圆菊','globe'],['爱心','heart'],['星环','ring'],['牡丹','peony'],['瀑布','fall']],shape,v=>shape=v);
 options('dyes',[['金色','#ffd07a'],['粉色','#ff8ba9'],['紫色','#b5a2ff'],['蓝色','#89cdfc'],['青色','#78ffe2'],['橙色','#ff8352']],color,v=>color=v,true);
 $('studio').onpointerdown=e=>{if(e.target.closest('#studioPad'))return;const r=Math.min(innerWidth,innerHeight)*.28;sky.launch(shape==='lamb'?Math.max(r,Math.min(innerWidth-r,e.clientX)):e.clientX,e.clientY,shape,color,1.25)};
 $('fireText').onclick=()=>{sky.write($('fireName').value.trim()||'新年快乐',4,true,color);for(let x of [.13,.87])sky.launch(innerWidth*x,innerHeight*.2,shape,color,shape==='lamb'?.55:1)};
 $('fireName').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)$('fireText').click()};
 function booth(i){
   if(i===4)return launchWish();if(i===5)return studio();if(i===8)return startFilm();
   page('activity');stage.replaceChildren();$('actTitle').textContent=titles[i];$('activity').scrollTop=0;
   [()=>reveal(0),wheel,()=>reveal(2),sign,null,null,mailbox,goodbye][i]()
 }
 const town=riverPlaza($,titles,booth);
 titles.forEach((t,i)=>{
   const b=btn('',()=>{$('guidebook').close();booth(i)},'stall');b.append(charm(i),create('span','',t));$('stalls').append(b)
 });
 $('plaza').onclick=plaza;$('leave').onclick=plaza;$('backHome').onclick=()=>$('brand').click();$('poster').onclick=posterNow;
 return {plaza,change,studio}
}

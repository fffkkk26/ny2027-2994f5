"use strict";
(()=>{
const $=s=>document.getElementById(s), all=s=>Array.from(document.querySelectorAll(s));
const appConfig=window.NY2027_CONFIG||{};
const liveURL=appConfig.siteUrl||(location.origin+location.pathname);
const defaultBody='这一年，辛苦啦。\n\n有些愿望还在路上，有些故事还没写完。\n没关系，我们又拥有了新的四季。\n\n愿你有奔赴山海的勇气，\n也有享受平凡的从容。\n愿所有悬而未决的事，都有温柔的答案。\n\n新年快乐，万事胜意。';
let theme='red';
const festiveBody='新年快乐！\n\n愿你这一年，常有说走就走的兴致，\n也有说聚就能聚的朋友。\n\n春天去看花，夏天去看海，\n秋天攒下好消息，冬天围坐吃热饭。\n\n愿烟花照亮的每一张笑脸，\n在往后的日子里，也常常这样开心。';
let letter={},pic='',timers=[],scene='',muted=false,noticeTimer,taps=0,editingPhoto=false;
const limit=(s,n)=>Array.from(typeof s==='string'?s.trim():'').slice(0,n).join('');
function clean(o){return {to:limit(o?.to,15),from:limit(o?.from,15),body:limit(o?.body,1000).replace(/\r/g,'').replace(/\n{3,}/g,'\n\n')}}
function text(id,str){$(id).textContent=str}
function notify(str){
 clearTimeout(noticeTimer);$('notice').hidden=false;
 (document.querySelector('dialog[open]')||document.body).appendChild($('notice'));
 text('notice',str);noticeTimer=setTimeout(()=>$('notice').hidden=true,3000)
}
const vault=NewYearSeal(appConfig.apiOrigin||'',appConfig);
const office=PostOffice(appConfig.apiOrigin||'',appConfig);
const parsePacket=value=>typeof value==='string'&&/^cn3-[\w-]{32}$/.test(value.split('.',3)[2])?office.parse(value):vault.parse(value);
let photos=[],checked=false,removed=false;
const target=vault.release,seconds=()=>Math.ceil((target-vault.now())/1000);
let packet=null,oldToken='',preset={},unlocked=false,badLink=false,revision=0,refreshing=null,checkAgain=0,issue=false;
let prev=null,waiting=false,seen=false;
function initial(filePreset){
 revision++;unlocked=false;photos=[];checked=removed=false;$('moreMemory').replaceChildren();$('memory').hidden=true;issue=badLink=false;refreshing=null;checkAgain=0;prev=null;
 packet=null;oldToken='';preset={};letter={};pic='';seen=false;
 $('salute').textContent=$('signature').textContent='';$('prose').replaceChildren();$('memory').removeAttribute('src');
 const hash=filePreset?'':location.hash;
 try{
   if(hash.startsWith('#gift='))packet=parsePacket(hash.slice(6));
   else if(hash.startsWith('#letter='))throw Error('unsupported');
   else{
     const rawPreset=JSON.parse($('preset').textContent);
     preset=filePreset||(Object.keys(rawPreset).length?rawPreset:(appConfig.mode!=='api'&&appConfig.demoLetter?appConfig.demoLetter:{}));
     if(preset.token)packet=parsePacket(preset.token)
   }
   letter=clean({to:packet?.to||preset.to||''})
 }catch{badLink=true}
 changeTheme(hash==='#blue'||(packet?.theme||preset.theme)==='blue'?'blue':'red');
 updateGate()
}
function updateGate(){
 const label=removed?'信件已失效':!unlocked&&packet?.password&&vault.ready()&&!issue?'输入拆信密码':unlocked?'开启新年信':badLink?'链接不完整':issue?(vault.ready()?'重新连接开信服务':'重新联网校时'):vault.synced()&&seconds()<=0?'正在启封…':'元旦零点启封';
 $('open').querySelector('span').textContent=label;
 $('open').querySelector('use').setAttribute('href',unlocked?'#letter':'#sealed');
 $('seal').setAttribute('aria-label',label);
 $('read').hidden=!unlocked;
 all('[data-save]').forEach(b=>b.hidden=!unlocked);
 text('timerLabel',removed?'请联系写信人':!unlocked&&packet?.password&&vault.ready()&&!issue?'已到元旦 · 凭密码启封':unlocked?'元旦快乐':badLink?'请索取完整的专属链接':issue?(vault.ready()?(packet?.id.length===32?'旧信仍需原站服务':'开信服务暂不可用'):'请联网确认启封时间'):'距离启封还有 · 北京时间')
}
function displayData(data){
 letter=clean(data);
 photos=Array.isArray(data.photos)?data.photos.slice(0,4):typeof data.photo==='string'&&/^data:image\/jpeg;base64,/.test(data.photo)?[data.photo]:[];
 pic=photos[0]||'';
 if(oldToken&&data.theme!=='red')changeTheme('blue');
 unlocked=true;issue=false;fair.change();intro()
}
async function checkTime(){
 if(unlocked||badLink||removed)return;
 if(refreshing)return refreshing;
 const tag=revision;
 refreshing=(async()=>{
   try{
     if(!vault.ready())await vault.clock();
     if(revision!==tag)return;
     issue=false;
     if(vault.ready()&&!packet?.password){
       const data=packet?.modern?await office.read(packet):packet?await vault.unseal(packet):oldToken?vault.legacy(oldToken):preset;
       if(revision!==tag)return;
       displayData(data)
     }else if(packet?.modern&&!checked){
       await office.check(packet.id);if(revision===tag)checked=true
     }
   }catch(err){
     if(revision!==tag)return;
     if(err.message==='gone')removed=true;
     else if(err.name==='OperationError'||err.name==='SyntaxError'||err.name==='InvalidCharacterError'||err.message==='format')badLink=true;
     else issue=true
   }finally{
     if(revision===tag){
       refreshing=null;
       if(vault.ready()&&packet?.password&&!issue){checkAgain=Infinity;if(waiting){waiting=false;page('home')}}
       else checkAgain=performance.now()+(issue?15000:Math.max(350,Math.min(120000,target-vault.now()+100)));
       updateGate();tick()
     }
   }
 })();
 return refreshing
}
const passDialog=$('passwordBox');
passDialog.onclose=()=>{$('openPass').value='';text('passMessage','')};
$('unlockForm').onsubmit=async e=>{
 e.preventDefault();const tag=revision;
 if(!packet?.password||!vault.ready()||unlocked||removed)return;
 $('unlockGo').disabled=true;text('passMessage','正在打开信封…');
 try{
   const data=await office.read(packet,$('openPass').value);
   if(tag!==revision||!passDialog.open)return;
   displayData(data);passDialog.close();updateGate();tick();open()
 }catch(e){
   if(tag!==revision)return;
   if(e.message==='gone'){removed=true;passDialog.close();updateGate()}
   else text('passMessage',e.name==='OperationError'?'密码不正确或链接不完整，请核对。':e.message==='wait'?'还没到启封时间。':'暂时无法联网拆信，请稍后重试。')
 }finally{$('unlockGo').disabled=false}
};
function explainLock(){
 if(removed)return notify("该信件已删除或失效。");
 if(badLink)return notify('链接不完整，请让写信人重新发送整条链接。');
 if(issue)return notify(vault.ready()?'暂时无法取回开信密钥，请保留原链接或文件，稍后重试。':'需要联网校时才能开信，连接后请再试一次。');
 notify('信已封好，北京时间 2027 年 1 月 1 日零点起可拆。先去逛逛广场吧！')
}
const displayName=()=>letter.to||'亲爱的你',signature=()=>letter.from||'一位惦记你的人',content=()=>letter.body||(theme==='red'?festiveBody:defaultBody);
function later(t,fn){timers.push(setTimeout(fn,t*1000))}
function clear(){timers.forEach(clearTimeout);timers=[]}
function page(id){
 clear();waiting=false;scene=id;document.body.dataset.scene=id;sky.scene(id);
 all("main>section").forEach(s=>s.hidden=s.id!==id);
 $('home').classList.remove('opening');$('wishPage').classList.remove('flying');
 if(id!=='fair'&&$('guidebook').open)$('guidebook').close();
 if(id==='home'){
   if(location.hash==='#plaza')try{history.replaceState(null,'',location.href.split('#')[0])}catch{}
   intro()
 }
 if(id==='wishPage')wishLamp.show();
 if(id==='show')text('skyline','');
 if(id!=='activity')$('stage').replaceChildren();
 if(id!=='wishPage')$('wishText').value='';
 if(id!=='ending')text('echo','');

}
function intro(){
 $('intro').classList.toggle('personal',!!letter.to);
 text('intro',removed?'这封信已被收回':letter.to?('致 '+letter.to+(Array.from(letter.to).length<8?' 的新年信':'')):(theme==='red'?'新岁吉祥，喜气洋洋':'在时间的交界处，有一封写给你的信'))
}
let song=$('fest');
function changeTheme(val){
 const was=!song.paused;const time=song.currentTime;song.pause();
 theme=val;document.body.dataset.theme=theme;
 const red=theme==='red';song=$(red?'fest':'song');song.volume=red?.44:.55;
 song.onplaying=song.onpause=audioState;
 if(was){song.currentTime=time;play()}
 const title=red?'星河来信':'鎏金盛典';
 $('theme').title='切换到'+title;$('theme').setAttribute('aria-label',$('theme').title);
 $('theme').querySelector('span').textContent=title;
 $('theme').querySelector('use').setAttribute('href',red?'#moon':'#starwheel');
 document.querySelector('[name="theme-color"]').content=red?'#33040c':'#020c23';
 if(scene==='home')intro();
 if(scene==='message'&&!letter.body)readLetter(true);
 audioState()
}
$('theme').onclick=()=>changeTheme(theme==='red'?'blue':'red');
song.volume=.55;
function audioState(){
 let title=song.paused?'播放音乐':'暂停音乐';$('music').setAttribute('aria-label',title);$('music').title=title;
 $('music').classList.toggle('on',!song.paused);$('music').querySelector('use').setAttribute('href',muted?'#silent':'#sound')
}
function play(){if(!muted)song.play().catch(()=>{audioState();notify('轻触右上角播放音乐')})}
song.onplaying=song.onpause=audioState;
$('music').onclick=()=>{muted=!song.paused;if(muted)song.pause();else play();audioState()};
if(!document.fullscreenEnabled)$('full').hidden=true;
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{notify('当前浏览器不支持全屏')}};
document.onfullscreenchange=()=>{$('full').title=document.fullscreenElement?'退出全屏':'全屏';$('full').setAttribute('aria-label',$('full').title)};
function tick(){
 const s=seconds();
 if(removed){
   $('timer').textContent='原链接已失效'
 }else if(!vault.synced()){
   $('timer').textContent=issue?'请稍后点上方按钮重试':'正在联网校时…'
 }else if(s>0&&!unlocked){
  const parts=[Math.floor(s/86400),Math.floor(s/3600)%24,Math.floor(s/60)%60,s%60];
  $('timer').innerHTML=parts.map((n,i)=>'<b>'+String(n).padStart(2,'0')+'</b>'+'天时分秒'[i]).join('<em>·</em>');
 }else $('timer').innerHTML=unlocked?'<b>2027 · 01 · 01</b>':'<b>00 · 00 · 00</b>';
 const canCelebrate=['home','show','album','fair','studio','ending'].includes(scene);
 if(!document.querySelector('dialog[open]')&&vault.synced()){
   if(!removed&&!issue&&!unlocked&&s>0&&s<=10&&canCelebrate&&!waiting){page('show');waiting=true;text('hint','');text('skyline','一起倒数，迎接 2027')}
   if(waiting&&s>0&&prev!==s)sky.write(String(s),.96,false);
   if(issue&&waiting){waiting=false;page('home');explainLock()}
   if(unlocked&&(waiting||prev>0)&&!seen&&canCelebrate){
     seen=true;waiting=false;celebrationStart()
   }
 }
 prev=vault.synced()?s:null
}
function pulse(){
 if(!unlocked&&!removed&&!badLink&&!refreshing&&performance.now()>=checkAgain)checkTime();
 if(vault.synced()&&seconds()!==prev)tick()
}
function celebrationStart(){
 page('show');$('read').hidden=!unlocked;text('hint','轻触夜空，绽放烟花');
 play();sky.write('2027',4,!sky.reduced);sky.salute();sky.start();text('skyline','新年快乐');
 if(!sky.reduced){
  later(3.8,sky.salute);later(5.1,()=>text('skyline',''));
  later(6.5,()=>{sky.write(letter.to||'新年快乐',4.6);text('skyline',letter.to?'新年快乐':'愿你岁岁欢喜，事事如意');sky.salute()});
  later(10.8,sky.salute);later(12.4,()=>text('skyline',''));later(14,sky.salute)
 }
 later(sky.reduced?6:18,()=>{if(!document.querySelector('dialog[open]')&&!waiting){if(unlocked)readLetter();else fair.plaza()}})
}
function countFilm(){
 page('show');text('skyline','一起倒数，迎接 2027');
 text('hint','');$('read').hidden=!unlocked;
 for(let n=10;n>=1;n--)later(10-n,()=>{
   sky.write(String(n),.95,false);sky.motes(innerWidth*.5,innerHeight*.33,28,180)
 });
 later(10,celebrationStart)
}
function album(relaxed=false){
 if(sky.reduced){celebrationStart();return}
 page('album');
 const seasons=[['春','还记得今年见到的第一朵花吗？','#a44251'],['夏','想起那晚的风，还有一起散步的人。','#197973'],['秋','那些悄悄努力的日子，都算数。','#b7621d'],['冬','谢谢你，认真走过了这一年。','#355778']];
 const host=$('seasons');
 host.innerHTML='<div class="eyebrow lines">2026</div><div class="cal"></div><div><h2></h2><p></p></div>';
 const cal=host.querySelector('.cal');
 for(let i=0;i<12;i++)later((relaxed?.83:.35)*i,()=>{
  const [name,desc,bg]=seasons[Math.floor(i/3)];
  const last=cal.querySelector('.leaf:not(.flip)');
  if(last){last.classList.add('flip');later(.5,()=>last.remove())}
  const el=document.createElement('div');el.className='leaf';el.style.setProperty('--season',bg);
  el.innerHTML='<header>2026 · '+name+'</header><b>'+String(i+1).padStart(2,'0')+'<span> 月</span></b>';
  cal.appendChild(el);
  host.querySelector('h2').textContent='那年'+name+'天';host.querySelector('p').textContent=desc;
  sky.season(Math.floor(i/3))
 });
 if(relaxed)later(10.5,()=>fair.plaza());else later(4.3,countFilm)
}
$('skip').onclick=celebrationStart;
async function open(){
 if(!unlocked){
   if(!badLink&&(issue||!vault.synced()||seconds()<=0))await checkTime();
   if(!unlocked&&packet?.password&&vault.ready()&&!removed&&!issue&&!badLink){passDialog.showModal();$('openPass').focus();return}
   if(!unlocked)return explainLock()
 }
 if(scene!=='home'||$('home').classList.contains('opening'))return;
 song.currentTime=0;play();$('home').classList.add('opening');
 const r=$('seal').getBoundingClientRect();sky.motes(r.left+r.width*.5,r.top+r.height*.6,120,210);
 later(sky.reduced?.1:1.75,()=>{
  if(theme==='red')return album();
  if(sky.reduced)return celebrationStart();
  page('show');text('skyline','谢谢你，走过这一年');text('hint','轻触夜空，绽放烟花');
  sky.write('2026',1.9);later(2.65,celebrationStart)
 })
}
$('seal').onclick=$('open').onclick=open;
$('replay').onclick=()=>{page('home');song.currentTime=0;open()};
$('brand').onclick=()=>{waiting=false;page('home');song.pause();song.currentTime=0};
for(let id of ['show','ending'])$(id).addEventListener('pointerdown',e=>{
 if(e.target.closest('button,.dock'))return;
 sky.launch(e.clientX,e.clientY)
});
$('secret').onclick=e=>{
 e.stopPropagation();sky.motes(e.clientX,e.clientY,35,95);if(++taps>=3){taps=0;sky.launch(innerWidth*.76,innerHeight*.31,'heart','#ffc58e');notify('你找到了许愿星！愿你的小小期待，件件都有着落。')}
};
let moveTime=0;
window.addEventListener('pointermove',e=>{
 if(sky.reduced||scene!=='home'||e.pointerType==='touch'||document.querySelector('dialog[open]'))return;
 if(performance.now()-moveTime<28)return;moveTime=performance.now();
 $('seal').style.setProperty('--rx',(e.clientX/innerWidth-.5)*12+'deg');
 $('seal').style.setProperty('--ry',(.5-e.clientY/innerHeight)*10+'deg');
 sky.motes(e.clientX,e.clientY,2,18)
});
function readLetter(quick=false){
 if(!unlocked)return explainLock();
 waiting=false;page('message');text('salute',displayName()+'，');text('signature','—— '+signature());$('prose').replaceChildren();
 let delay=0;content().split('\n').forEach(line=>{
  const p=document.createElement('p');p.textContent=line;
  p.style.animationDelay=delay+'s';$('prose').appendChild(p);if(!quick)delay=Math.min(7,delay+(line ? .68:.08))
 });$('signature').style.animationDelay=delay+'s';
 $('memory').hidden=!pic;if(pic)$('memory').src=pic;else $('memory').removeAttribute('src');
 images('moreMemory',photos);
 $('paper').scrollTop=0
}
$('read').onclick=()=>readLetter();
$('wish').onclick=()=>page('wishPage');
function release(){
 if(scene!=='wishPage'||$('wishPage').classList.contains('flying'))return;
 wishLamp.fly();$('wishText').blur();$('wishPage').classList.add('flying');text('echo',$('wishText').value.trim()||'新年快乐，万事胜意');
 later(sky.reduced?.1:.85,()=>sky.scene('lanterns'));
 later(sky.reduced?.35:4.35,()=>{page('ending');sky.scene('lanterns');sky.salute()})
}
$('release').onclick=release;wishLamp.bind(release);
$('lantern').onkeydown=e=>{if(['Enter',' '].includes(e.key))release()};
$('wishText').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)release()};
function images(host,photos){
 $(host).replaceChildren();
 photos.slice(1).forEach((src,i)=>{const im=new Image();im.alt='随信照片 '+(i+2);im.src=src;$(host).append(im)})
}
all('dialog').forEach(d=>{
 const close=()=>{d.close()};
 d.querySelector('.close').onclick=close;
 d.onclick=e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()}}
});
async function makeCard(lucky=null,fact=null){
 if(!lucky&&!unlocked)return explainLock();
 const c=document.createElement('canvas'),g=c.getContext('2d'),bg=$(theme==='red'?'bund':'vista');
 try{
 await bg.decode();
 const font='"Songti SC",SimSun,"STSong",serif',lines=[];
 g.font='42px '+font;
 const copy=lucky?['我的年度关键词','「 '+fact[0]+' 」','',fact[1],'','幸运色  '+fact[2]+'    ·    幸运数字  '+lucky.number,'','新岁吉祥，喜气洋洋。'].join('\n'):content();
 copy.split('\n').forEach(str=>{
   let line='';for(let ch of str){if(g.measureText(line+ch).width>890){lines.push(line);line=''}line+=ch}lines.push(line)
 });
 const total=lines.reduce((s,l)=>s+(l?72:32),0);
 let im=null,iw=0,ih=0;
 if(pic&&!lucky){im=new Image();im.src=pic;await im.decode();const scale=Math.min(800/im.width,480/im.height);iw=im.width*scale;ih=im.height*scale}
 c.width=1080;c.height=Math.max(1620,Math.ceil(920+total+(im?ih+84:0)));
 const H=c.height;
 const red=theme==='red';
 g.fillStyle=red?'#38070c':'#020b23';g.fillRect(0,0,1080,H);
 g.drawImage(bg,0,H-1500,1080,1500);
 const grad=g.createLinearGradient(0,H-1500,0,H-245);
 grad.addColorStop(0,red?'#38070c':'#020b23');grad.addColorStop(.7,red?'#340613bb':'#061531b8');grad.addColorStop(1,'#02112811');
 g.fillStyle=grad;g.fillRect(0,H-1500,1080,1300);
 g.strokeStyle='#dab77e';g.lineWidth=2;g.strokeRect(36,36,1008,H-72);
 for(let i=0;i<370;i++){
   const x=48+Math.random()*984,y=52+Math.random()*(H-170),r=1+Math.random()*3;
   g.globalAlpha=x>90&&x<990&&y>320?.2:.74;g.fillStyle='#ffe1ad';g.fillRect(x,y,r,r)
 }
 g.globalAlpha=1;g.textAlign='center';g.fillStyle='#ffdda0';g.font='32px Georgia,serif';g.fillText('✦     H A P P Y   N E W   Y E A R     ✦',540,139);
 if(red){await $('goldType').decode();g.drawImage($('goldType'),305,181,470,157)}
 else{g.font='188px "Times New Roman",serif';g.fillText('2027',540,321)}
 g.font='50px '+font;g.fillText(lucky?(lucky.name==='亲爱的你'?'致新年的你':lucky.name):displayName()+'，',540,447,875);g.font='42px '+font;g.fillStyle='#fff3d9';
 let y=475;
 for(const [i,line] of lines.entries()){
   if(lucky&&i===1){
    g.save();g.font='bold 86px '+font;g.fillStyle='#ffdd92';g.shadowColor='#ffc753';g.shadowBlur=14;g.fillText(line,540,y+=112,880);g.restore()
   }else{y+=line?72:32;g.fillText(line,540,y,900)}
 }
 if(im){g.fillStyle='#ffefcb';g.fillRect((1080-iw)/2-8,y+51,iw+16,ih+16);g.drawImage(im,(1080-iw)/2,y+59,iw,ih);y+=ih+84}
 g.font='43px KaiTi, '+font;g.fillStyle='#ffdda0';g.fillText(lucky?'✦  岁序更新  ✦':'—— '+signature(),540,y+98,880);
 if(lucky)festivalLamb(g,540,y+273,1.29,{wave:3});
 g.font='32px Georgia,serif';g.fillText('01   /   01   /   2027',540,H-83);
 $('result').querySelector('h2').textContent=lucky?'我的年度海报':'新年贺卡';$('saveImage').download=lucky?'2027年度海报.png':'2027新年贺卡.png';
 const url=c.toDataURL('image/png');$('postcard').src=url;$('saveImage').href=url;$('result').showModal()
 }catch{notify('贺卡暂时未能生成，请稍后再试')}
}
all('[data-save]').forEach(b=>b.onclick=()=>makeCard());
const fair=celebration({$,page,later,notify,poster:makeCard,launchWish:()=>$('wish').click(),who:displayName,startFilm:()=>{song.currentTime=0;play();album(true)}});
$('new').onclick=fair.plaza;
addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.key!=='Escape'||document.querySelector('dialog[open]'))return;
 if(['activity','studio','wishPage'].includes(scene))fair.plaza();
 else if(scene!=='home')$('brand').click()
});

const pickup=$('pickup'),filePick=$('letterFile');
function showPickup(){
 $('incoming').value='';
 $('fileStatus').textContent='链接和文件仅在本机解析。正文与照片不会上传。';
 filePick.value='';if(!pickup.open)pickup.showModal()
}
pickup.addEventListener('close',()=>{$('incoming').value=''});
function incomingToken(){
 const value=$('incoming').value.trim();
 if(!value||value.length>8192||/\s/.test(value))throw Error();
 const u=new URL(value);
 const allowed=[liveURL,...(appConfig.allowedOrigins||[])];
 if(!allowed.includes(u.href.split('#')[0])||!u.hash.startsWith('#gift='))throw Error();
 const token=u.hash.slice(6);
 parsePacket(token);
 return token
}
$('useLink').onclick=()=>{
 try{
   const token=incomingToken();
   pickup.close();restart({token});
   notify('信封已载入。刷新后请重新粘贴链接。')
 }catch{text('fileStatus','链接不完整或来源不符。请检查完整的 #gift= 链接。')}
};
$('chooseLetter').onclick=()=>filePick.click();
filePick.onchange=async()=>{
 const selected=filePick.files?.[0];if(!selected)return;
 const rev=revision;
 try{
   if(selected.size>24*1024*1024)throw Error();
   text('fileStatus','正在读取信封…');
   // Load only our JSON field. Never render, evaluate or insert the selected HTML.
   const data=await selected.text(),marker='<script id="preset" type="application/json">';
   const at=data.indexOf(marker),end=data.indexOf('</script>',at+marker.length);
   if(at===-1||end<0)throw Error();
   const info=JSON.parse(data.slice(at+marker.length,end));
   const plain=info&&Object.keys(info).length===1&&['blue','red'].includes(info.theme);
   if(!plain)parsePacket(info.token);
   if(rev!==revision||!pickup.open)return;
   pickup.close();restart(plain?{theme:info.theme}:{token:info.token});
   notify('新年信已载入，重新打开页面时请再选一次文件。')
 }catch{text('fileStatus','请选择写信人发来的专属 HTML 信件。请确认文件已完整保存。')}
 finally{filePick.value=''}
};
function restart(filePreset){
 clear();scene='';initial(filePreset);fair.change();if(location.hash==='#plaza')fair.plaza();else page('home');
 tick();checkTime();
 if(location.hash==='#file'&&!filePreset)showPickup()
}
restart();setInterval(pulse,200);
addEventListener('hashchange',()=>{all('dialog[open]').forEach(d=>d.close());restart()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!unlocked)checkTime()});
addEventListener('online',()=>checkTime());
})();

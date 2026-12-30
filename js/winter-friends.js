'use strict';
// Local coordinates are in pixels from the feet. Walk phase is driven by distance.
function winterFriends(c){
 const tau=Math.PI*2,ink='#221832',gold='#ffdc77',dark='#15162d',white='#fffbeb';
 function paint(fill,stroke,w=1.5){if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke()}}
 function oval(x,y,w,h,col,line,a=0){c.beginPath();c.ellipse(x,y,w,h,a,0,tau);paint(col,line)}
 function path(s,col,line,w){let p=new Path2D(s);if(col){c.fillStyle=col;c.fill(p)}if(line){c.strokeStyle=line;c.lineWidth=w||1.5;c.stroke(p)}}
 function ball(x,y,r,a,b,z){
   let g=c.createRadialGradient(x-.22*r,y-.49*r,.12*r,x,y,r*1.14);
   g.addColorStop(0,a);g.addColorStop(.68,b);g.addColorStop(1,z);return g
 }
 function light(r,from,to){const g=c.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,from);g.addColorStop(1,to);oval(0,0,r,r,g)}
 const outfits=[
   ['#ff6247','#d5122c','#830d24','#fff7df','#e3a784','#ffbb4e'],
   ['#96eee6','#3097ac','#163668','#fff8df','#c59eb2','#ff5371'],
   ['#ffdc8a','#ed7228','#9e2733','#ffb446','#ac4628','#008a90'],
   ['#ceacff','#8052bd','#431e68','#504666','#222139','#f86549']
 ];
 // The wool, ears, horns, forelegs, scarf and bell have independent pivots.
 function lamb(a,t,motion){
   const {dx,dy,back,swing,up,bob,sign,blink,moving}=motion;
   const wave=a.wave>t,peek=a.cheer>t,hop=peek?Math.abs(Math.sin((a.cheer-t)*6))*9:0;
   const edge='#53262b',wool='#fff7df',soft='#e3a784',leg='#492734';
   const [silk,ribbon,ruby]=a.silk||outfits[0];
   const fleece=ball(-2,-6,39,'#fffffa',wool,'#dda583');
   function woolPuff(x,y,r){
     oval(x,y,r,r*.92,ball(x,y,r,'#fffef5',wool,'#eba988'),'#b16447')
   }
   function hoof(x,y,w,h){
     oval(x,y,w,h,ball(x,y,w*1.22,'#915352',leg,'#261629'),edge);
     path('M'+x+' '+(y+h-1)+'q-1 -2 .5 -4',null,'#2b1420',1.4)
   }
   c.save();c.translate(0,-hop);
   for(const side of [-1,1]){
     const k=side*swing;
     c.save();c.translate(11*side+k*dx*8,-7-Math.max(k,0)*8+dy*k*5);c.rotate(k*dx*.32);
     oval(0,-5,7,9,wool,edge);hoof(dx,0,8.3,6.9);
     c.restore()
   }
   c.translate(0,-31+bob);c.rotate(.04*swing+.05*dx*moving);
   // The scarf streams behind the lamb when it trots.
   c.save();c.scale(sign,1);c.translate(-16,-12);c.rotate(.07*Math.cos(t*4.6)+moving*.53);
   path('M2 0 Q-11 3 -19 18 Q-25 25 -33 25 L-26 30 L-26 35 Q-12 32 -6 19 Q-1 11 5 9Z',ruby,edge);
   path('M4 -2 Q-13 -3 -25 11 Q-30 16 -39 13 L-35 23 Q-22 28 -12 17 Q-7 11 4 9Z',ball(-15,3,25,silk,ribbon,ruby),edge);
   path('M-31 16 L-28 23 M-24 26 L-20 30',null,gold,2);c.restore();
   for(const side of [-1,1]){
     c.save();c.translate(side*16,-4);
     const hello=wave&&side===-1;
     if(hello)c.translate(-4,2);
     c.rotate(hello?1.38+Math.sin(t*15)*.32:side*(-.66-up*.26+swing*dx*.59));
     hoof(0,16,6.7,7.6);oval(0,6,8,11,ball(0,4,12,silk,ribbon,ruby),edge);
     oval(0,12,8,3.7,wool,edge);c.restore()
   }
   path('M-14 -10 Q0 -22 14 -10 Q23 0 22 16 Q0 26 -22 16 Q-22 0 -14 -10',ball(-1,1,24,silk,ribbon,ruby),edge,1.9);
   path('M-20 13 Q0 20 20 13',null,'#ffce64',2.1);
   if(back){
     c.save();c.translate(dx*3,14-up*2);
     woolPuff(0,0,8.4);path('M-4 -2 C0 -7 7 1 1 2',null,soft,1.3);c.restore()
   }else{
     path('M0 -2 V15 M-4 11 H4',null,gold,1.35);
     for(let side of [-1,1])oval(side*14,9,1.55,1.55,'#fdd885')
   }
   oval(0,-9,25,10,ball(0,-11,24,silk,ribbon,ruby),edge);
   path('M-20 -7 Q-8 0 19 -7',null,silk,1.3);
   if(!back){
     c.save();c.translate(dx*6,-6);c.rotate(.35*swing+.11*Math.sin(t*3));
     oval(0,0,2.4,3.3,gold,edge);
     oval(0,8,7,7,ball(0,7,8,'#ffffd0','#ffbb27','#b24a14'),edge);
     path('M-6 8 Q0 10 6 8',null,'#c46621',1.4);oval(0,11,1.5,1.55,edge);oval(-2,4,1.7,1.1,white);
     c.restore()
   }
   c.translate(0,-37-up*1.5);
   c.rotate(.036*swing+.032*Math.sin(t*2.5)+(wave?-.095:0));
   const horns=side=>{
     c.save();c.translate(side*31,-19);c.scale(side,1);c.rotate(.12);
     const spiral='M-12 -1 C-16 -9 -6 -19 6 -16 C21 -13 23 7 11 13 C0 18 -11 7 -5 -2 C-2 -7 7 -7 8 0';
     path(spiral,ball(1,-4,19,'#fff2ac','#eda354','#a44527'),edge,2);
     path('M-13 -1 C-15 -12 -3 -20 8 -14 Q15 -11 16 -5',null,'#ffe693',2.2);
     path('M-6 -2 C-1 -11 11 -8 9 1 C8 6 1 6 1 2',null,'#924522',2.1);
     path('M-5 -15 L-4 -10 M5 -15 L3 -10 M14 -9 L10 -6 M17 0 L13 0 M13 9 L9 7 M4 13 L4 9',null,'#ac512b',1.4);
     c.restore()
   };
   for(const s of [-1,1]){
     c.save();c.translate(s*31,0);c.scale(s,1);
     c.rotate(.05+.28*up+.09*Math.sin(3*t+s)+(wave?-.33:0));
     path('M0 -4 Q8 -12 22 -3 Q23 7 14 11 Q5 14 0 3Z',wool,edge,1.8);
     path('M5 0 Q14 -4 19 -1 Q17 8 9 7Z','#fc9385');c.restore()
   }
   horns(-1);horns(1);
   const head='M-33 -11 Q-37 -24 -25 -27 Q-21 -37 -10 -34 C-5 -45 9 -42 13 -34 Q25 -35 28 -24 Q37 -20 33 -9 C42 -4 39 9 32 12 Q31 23 20 23 Q12 31 1 26 Q-10 31 -18 24 Q-30 25 -32 15 Q-43 7 -33 -11Z';
   path(head,fleece,edge,1.95);
   path('M-30 -15 Q-33 -24 -23 -24 Q-18 -35 -9 -31 Q0 -44 11 -31',null,'#fffef3',2.7);
   if(back){
     path('M-21 1 Q-26 -11 -14 -13 C-16 -28 12 -31 12 -16 C12 -5 -4 -7 0 -15 Q2 -18 5 -15 M24 3 Q26 13 15 14 M-15 11 Q-7 6 -2 14',null,'#ebbd91',1.6);
   }else{
     c.save();c.translate(dx*5,dy*1.15);
     const face=ball(-1,5,29,'#fff3db','#ffdab0','#f59179');
     path('M-27 4 Q-26 -15 0 -16 Q26 -15 27 4 C30 28 -30 28 -27 4Z',face,'#bc6148',1.45);
     for(const side of [-1,1]){
       c.save();c.translate(side*(12-Math.abs(dx)*1.3),4);
       oval(side*6,6,5.2,3.5,'#ff827d');
       oval(side*7,5,1.3,.94,'#ffc3aa');
       if(blink||wave){
         path('M-4 1 Q0 -5 4 1',null,'#48202a',2.2)
       }else{
         oval(0,0,4.45,5.55,'#3b1723');
         oval(.35,2.2,3.1,2.1,'#985236');
         oval(-1.15,-1.7,1.95,2.05,'#fffefc');oval(1.9,1.5,.94,.94,'#fffbd8')
       }
       c.restore()
     }
     oval(0,10,8.1,6,'#fff3ce');
     if(wave)path('M-4 10 Q0 22 4 10Z','#f76966','#732d2a',1.3);
     path('M-4 10 Q-2 13 0 10 Q2 13 4 10 M0 8 V10',null,edge,1.4);
     path('M-2.6 7 Q0 5 2.6 7 L0 9 Z','#6d2930',edge,1);
     c.restore();
     c.save();c.translate(dx*2,0);
     path('M-28 -6 C-26 -13 -20 -12 -19 -18 C-11 -24 12 -26 24 -16 L27 -4 Q20 0 14 -7 Q8 -3 4 -6 C-2 1 -13 -1 -14 -8 Q-20 -1 -28 -6Z',wool);
     path('M-27 -5 Q-20 -1 -14 -8 C-13 1 -1 1 4 -6 Q9 -2 14 -7 Q21 0 27 -4 M-14 -8 C-15 -17 0 -22 2 -14 Q3 -8 -4 -9 Q-7 -10 -5 -13',null,'#e6aa7d',1.45);
     c.restore()
   }
   // Five-petal plum blossom tucked beside the horn.
   c.save();c.translate(back?-23:23,-19);c.rotate(.12*Math.sin(3*t));
   for(let i=0;i<5;i++){c.rotate(tau/5);oval(0,-5.1,3.95,4.3,i%2?'#ff4647':'#f52b3a','#a91a30')}
   oval(0,0,3.8,3.8,'#ffce47','#fff2a4');c.restore();
   c.restore()
 }
 function actor(a,t){
   const type=a.kind,[coat,base,shade,fur,low,trim]=outfits[type],rabbit=type===1,cat=type===2,penguin=type===3,
    moving=a.walk,swing=Math.sin(a.phase)*moving,up=Math.abs(swing),back=a.faceY<-.55,dx=a.faceX,dy=a.faceY,
    bob=-up*4+Math.cos(t*3+a.kind)*.85, blink=(t+a.kind*.93)%3.61<.115, sign=dx<0?-1:1;
   c.save();c.translate(a.x,a.y);c.scale(a.size,a.size);c.lineCap='round';c.lineJoin='round';
   if(!a.portrait){c.save();c.scale(1,.34);light(50,'#08051ad9','#130b2a00');c.restore()}
   if(type===0){
     if(!a.portrait){
     c.save();c.scale(1,.39);light(61,'#ffbb5b9c','#ffad4700');
     oval(0,0,38+1.3*Math.sin(t*3),38+1.3*Math.sin(t*3),null,'#ffe081');
     oval(0,0,34,34,null,'#ffdf9c6e');c.restore()
     }
     lamb(a,t,{dx,dy,back,swing,up,bob,sign,blink,moving});c.restore();return
   }
   for(let side of [-1,1]){
     const k=side*swing;
     c.save();c.translate(side*11+k*dx*9,-7-Math.max(0,k)*10+dy*k*4);
     c.rotate(k*dx*.24);oval(dx*1.8,0,10,9,ball(0,0,11,'#574465','#272038',dark),ink);c.restore()
   }
   c.translate(0,-33+bob);
   c.rotate(.048*swing+.06*dx*moving);
   c.save();c.scale(sign,1);c.translate(-12,-13);c.rotate(.1*Math.cos(t*7)-moving*.42);
   path('M0 0 Q-24 1 -35 24 L-26 23 L-26 29 Q-12 10 2 12Z',trim,shade);
   path('M-26 15 L-21 20',null,gold,2);c.restore();
   const wave=a.wave>t;
   for(let side of [-1,1]){
     c.save();c.translate(side*18,-6);c.rotate((side===-1&&wave?-2.3+Math.sin(t*16)*.38:side*(-.42-up*.25)+side*swing*.62*dx));
     oval(0,12,8.5,12,ball(-1,8,15,fur,low,ink),ink);
     oval(0,4,9,12,ball(-2,-1,15,coat,base,shade),shade);
     oval(0,12,8.3,3,trim,shade);c.restore()
   }
   path('M-17 -11 Q0 -19 17 -11 Q24 -4 24 16 Q0 27 -24 16 Q-23 -5 -17 -11',ball(0,0,25,coat,base,shade),ink,2);
   path('M-22 13 Q0 22 22 13',null,'#ffda8e',2.3);
   if(!back){
     c.save();c.translate(8*dx,0);
     path('M0 -7 V16',null,shade,1.5);
     for(let y of [5,12]){oval(0,y,4.5,1.3,gold);oval(0,y,1.5,2,'#fff6c9')}
     c.restore()
   }else oval(0,15,7,6,white,shade);
   oval(0,-9,25,10,ball(0,-8,23,trim,trim,shade),shade);
   oval(14*sign,-4,5,5,ball(14*sign,-4,5,'#ffffcd','#ffb213','#8d3c1a'),shade);
   c.translate(0,-33);c.rotate(.04*swing+(wave?.1:0)+.025*Math.cos(t*2));
   for(let side of [-1,1]){
     c.save();c.translate(side*23,-19);
     if(rabbit){
       c.rotate(side*(.17+.13*up));oval(0,-9,10,24,ball(0,-9,25,white,'#fff1d8','#bb98aa'),ink);oval(0,-11,5,17,'#f39d9b')
     }else if(cat){
       c.scale(side,1);path('M-15 -4 Q0 -20 7 -17 Q12 2 6 13Z','#ffb356',ink,2);
       path('M-6 -4 L4 -11 L6 5Z','#ec7263')
     }
     c.restore()
   }
   const pale=ball(0,1,35,'#fffef3','#ffedcf','#c08586'),head=cat||penguin?ball(0,0,34,fur,low,cat?'#984336':dark):pale;
   path('M-34 5 C-34 -16 -22 -28 0 -28 C22 -28 34 -15 34 5 C34 32 -34 32 -34 5Z',head,'#28142a',2);
   path('M-31 -5 C-25 -27 -7 -28 6 -27',null,'#ffdf98',1.8);
   if(!back){
     c.save();c.translate(dx*9,dy*1.8);
     if(cat||penguin){oval(-9,5,15,14,pale);oval(9,5,15,14,pale);oval(0,11,14,8,white)}
     for(let side of [-1,1]){
       c.save();c.translate(side*(13-Math.abs(dx)*1.5),3);

       oval(side*5,9,5.7,2.7,'#ff827dcc');
       if(blink||wave)path('M-3 0 Q0 -4 3 0',null,ink,1.9);
       else{oval(0,0,3.5,4.9,'#180e26');oval(-1.2,-1.8,1.7,1.85,'white');oval(1.2,1.7,.8,.8,'#ffdc96')}
       c.restore()
     }
     if(penguin)oval(0,8,5.8,3.7,'#ffad31','#a7461c');
     else{oval(0,6,3,2.1,rabbit?'#dc6674':ink);path('M-4 9 Q-2 12 0 9 Q2 12 4 9',null,ink,1.45)}
     c.restore()
   }
   if(penguin){
     c.save();c.translate(-3*dx,-18);c.rotate(.08*sign);
     path('M-25 0 Q-22 -21 0 -21 Q23 -20 25 0Z',ball(0,-7,26,coat,base,shade),shade);
     oval(0,-22,6,5,ball(0,-22,6,'#fff9cf','#ffc959','#a84826'),shade);
     path('M-25 2 Q-3 -6 25 2',null,shade,9);
     path('M-24 1 Q-3 -7 24 1',null,trim,6);
     path('M-23 3 Q-2 -4 23 3',null,'#ffce63',1.7);
     if(!back)oval(dx*12,-2,4.7,5.8,ball(dx*12,-2,5,'#fffbd4','#ffb423','#a03e1e'),shade);
     c.restore()
   }
   c.restore()
 }
 return actor
}
function festivalLamb(ctx,x,y,size,options={}){
 winterFriends(ctx)({x,y,size,kind:0,faceX:0,faceY:1,walk:0,phase:0,wave:0,portrait:true,...options},options.t||1.2)
}

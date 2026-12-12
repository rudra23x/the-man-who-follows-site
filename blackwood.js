'use strict';
const $=s=>document.querySelector(s), canvas=$('canvas'), c=canvas.getContext('2d'), panel=$('dialog');
const W=1740,H=1120, world=document.createElement('canvas');
world.width=W*2; world.height=H*2;
const b=world.getContext('2d'); b.scale(2,2);
let seed=1997;
const rand=()=> (seed=seed*16807%2147483647)/2147483647;
function rect(x,y,w,h,color){b.fillStyle=color;b.fillRect(x,y,w,h)}
function line(points,color,width,dash=[]){
 b.beginPath();for(const [x,y] of points)b.lineTo(x,y);
 b.lineJoin='round';b.setLineDash(dash);b.lineWidth=width;b.strokeStyle=color;b.stroke();b.setLineDash([]);
}
function glow(ctx,x,y,r,color){
 const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');
 ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
}
const blocks=[],car={x:1500,y:612},sites=[
 {x:1290,y:415,name:'Parish Fuel',photo:'parishfuel',note:'A voice cuts through the static. “I saw him cross the forecourt. He never looked up.”'},
 {x:800,y:555,name:'Mercer Supply',photo:'town',note:'The bell above the door rings twice. Someone whispers, “The shop has been locked for weeks.”'},
 {x:325,y:420,name:'Bell Repair',photo:'bellrepair',note:'An engine turns over. Beneath it, you can hear someone trying every door handle.'}
];
function roof(x,y,w,h,tin=false){
 blocks.push([x,y,w,h]);rect(x+6,y+9,w+7,h+9,'#05090999');rect(x-2,y-2,w+4,h+4,'#101818');
 rect(x,y,w,h,tin?'#694339':'#404f50');
 for(let i=0;i<w;i+=5)rect(x+i,y,2,h,'rgba(0,0,0,'+rand()*.4+')');
 rect(x,y+h/2,w,h/2,'#000a');rect(x,y+h/2,w,3,'#858072');
 rect(x+12,y+14,18,20,'#20292a');rect(x+12,y+14,14,14,'#7b7665');
 for(let i=12;i<w-10;i+=30)rect(x+i,y+h-2,12,3,rand()<.38?'#ffca70':'#728886');
}
function pine(x,y,r){
 b.save();b.translate(x,y);glow(b,5,7,r*1.5,'#000');
 for(let j=0;j<3;j++){
 b.beginPath();
 for(let i=0;i<40;i++){const a=i*Math.PI/20,l=r*(i%2?.37:.58+rand()*.48);b.lineTo(Math.cos(a)*l,Math.sin(a)*l)}
 b.fillStyle=['#0d1d1a','#1c342c','#324738'][j];b.fill();r*=.69;b.translate(-2,-2);b.rotate(.24)
 }b.restore()
}
rect(0,0,W,H,'#334434');
for(let i=0;i<48000;i++){
 const x=rand()*W,y=rand()*H;
 if(i<700)glow(b,x,y,rand()*95,rand()<.5?'#9d894955':'#000b');
 rect(x,y,1,rand()*5,rand()<.5?'#cfcb822c':'#09161365')
}
const loop=[[0,315],[126,315],[135,220],[214,160],[1260,160],[1460,200],[1550,300],[1580,625],[1480,820],[1300,942],[440,942],[248,870],[130,754],[126,315]];
for(const road of [loop,[[130,624],[1580,624]],[[1350,910],[1540,1120]]]){
 line(road,'#80735c',93);line(road,'#202827',79);line(road,'#484e4d',74);line(road,'#cbaa6a99',2,[17,14]);
}
for(let i=0;i<65000;i++)rect(rand()*W,rand()*H,rand()*3,1,'#0003');
for(let i=0;i<4;i++){
 const x=315+i*295;
 for(const y of [29,734]){rect(x+28,y===29?99:665,28,72,'#776857');roof(x,y,94,76,i%2)}
}
rect(300,495,960,87,'#69695c');line([[301,574],[1260,574]],'#d0caae88',3);
for(let x=306;x<1260;x+=32)rect(x,497,1,75,'#0004');
for(const s of sites){
 roof(s.x-78,s.y-187,156,150,s===sites[1]);
 rect(s.x-70,s.y-38,140,13,'#191f1e');rect(s.x-70,s.y-38,140,4,'#988572');
 b.fillStyle='#fff1cc';b.textAlign='center';b.font='bold 13px Georgia';b.fillText(s.name.toUpperCase(),s.x,s.y-49);
 glow(b,s.x,s.y-26,85,'#ffa844aa')
}
roof(1030,368,140,150,true);roof(464,393,124,125);
for(const [x,y] of [[1290,415],[325,420]]){
 rect(x-45,y-25,90,42,'#585952');
 line([[x,y+18],[x,490]],'#625e50',48);
}
for(const x of [530,890,1150]){
 for(let i=0;i<8;i++){
 const a=x+i*10;
 rect(a,712,9,4,'#594837');rect(a,710,3,7,'#937659')
 }
}
for(const x of [417,670,1015,1240]){
 for(let i=0;i<8;i++)pine(x+rand()*50,688+rand()*30,12+rand()*8)
}
for(let i=0;i<2350;i++){
 const x=rand()*W,y=rand()*H;
 if(x<70&&Math.abs(y-315)>70||x>1650||y>1015&&Math.abs(x-1470)>180||y>245&&y<324&&x>453&&x<1170||y>822&&y<880&&x>400&&x<1250)pine(x,y,14+rand()*32)
}
for(const x of [242,582,946,1278,1510]){
 glow(b,x,667,136,'#f6bc6388');rect(x,662,5,9,'#171a19');rect(x,661,5,4,'#fff2b2')
}
rect(1470,596,60,32,'#181b1c');rect(1474,597,51,28,'#866958');rect(1484,599,31,24,'#1c3036');rect(1491,597,17,28,'#73594c');
for(const y of [601,620]){rect(1526,y,4,4,'#ff7258');glow(b,1529,y,24,'#f73724cc')}
let width,height,scale;
function resize(){
 width=innerWidth;height=innerHeight;const d=Math.min(devicePixelRatio,2);
 canvas.width=width*d;canvas.height=height*d;c.setTransform(d,0,0,d,0,0);
 scale=Math.max(.85,Math.min(1.6,width/800,height/430));
}
onresize=resize;resize();
let raf,player,hunter,lastSeen,state='intro',clock=0,drag=null,last=0,angle=Math.PI;
const keys=new Set(),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),remaining=()=>sites.filter(s=>!s.found);
function reset(){
 player={x:1440,y:612};hunter={x:1510,y:800};lastSeen=null;clock=0;angle=Math.PI;
 for(const s of sites)s.found=false;
}
function stop(mode,title,story,action,photo='town'){
 cancelAnimationFrame(raf);state=mode;keys.clear();drag=null;panel.open=true;
 panel.style.backgroundImage='linear-gradient(90deg,#061010fa,#081512bb 50%,#08151233),url(images/'+photo+'.webp)';
 $('#title').textContent=title;$('#story').textContent=story;$('#start').textContent=action;
 $('#help').hidden=mode!=='paused';$('#start').focus();
}
function pause(){if(state==='running')stop('paused','Paused','The town will wait.','Resume →','forest')}
$('#pause').onclick=pause;
$('#start').onclick=()=>{
 if(['intro','lost','won'].includes(state))reset();
 panel.open=false;state='running';last=performance.now();raf=requestAnimationFrame(frame)
};
onkeydown=e=>{
 if(e.key==='Escape'&&!e.repeat){if(state==='paused')$('#start').click();else pause();return}
 if(state==='running'){keys.add(e.key.toLowerCase());if(e.key.startsWith('Arrow'))e.preventDefault()}
};
onkeyup=e=>keys.delete(e.key.toLowerCase());onblur=pause;
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,dx:0,dy:0}};
canvas.onpointermove=e=>{if(drag){drag.dx=e.clientX-drag.x;drag.dy=e.clientY-drag.y}};
canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=()=>drag=null;
function solid(x,y,r=10){
 return x<80||x>1620||y<90||y>990||blocks.some(([a,b,w,h])=>x>a-r&&x<a+w+r&&y>b-r&&y<b+h+r)
}
function move(p,dx,dy,speed){
 const m=Math.hypot(dx,dy)||1,x=p.x+dx*speed/m,y=p.y+dy*speed/m;
 if(!solid(x,p.y))p.x=x;
 if(!solid(p.x,y))p.y=y;
}
function sight(){
 const n=dist(player,hunter)/5;
 for(let i=1;i<n;i++)if(solid(hunter.x+(player.x-hunter.x)*i/n,hunter.y+(player.y-hunter.y)*i/n,0))return false;
 return true
}
function step(dt){
 clock+=dt;
 const held=(a,b)=>Number(keys.has(a)||keys.has(b));
 let dx=held('d','arrowright')-held('a','arrowleft'),dy=held('s','arrowdown')-held('w','arrowup');
 if(drag&&Math.hypot(drag.dx,drag.dy)>6){dx=drag.dx;dy=drag.dy}
 if(dx||dy){angle=Math.atan2(dy,dx);move(player,dx,dy,158*dt)}
 const left=remaining();
 if(left.length<3){
 const d=dist(hunter,player);
 if(d<490&&sight())lastSeen={...player};
 const target=lastSeen||{x:800+580*Math.sin(clock*.16),y:626};
 move(hunter,target.x-hunter.x,target.y-hunter.y,dt*(lastSeen?96:63));
 if(dist(hunter,target)<7)lastSeen=null;
 if(d<21)return stop('lost','He found you','You recovered '+(3-left.length)+' of 3 tapes. Circle around a shop to lose him.','Try again →','forest')
 }
 for(const s of left)if(dist(player,s)<34){
 s.found=true;lastSeen={x:s.x,y:s.y};
 return stop('found',s.name,s.note,'Tape '+(4-left.length)+' / 3 · '+(left.length===1?'Return to the car':'Keep moving')+' →',s.photo)
 }
 if(!left.length&&dist(player,car)<44)stop('won','You escaped','All three tapes are on the passenger seat. Halfway out of Blackwood, a fourth voice starts playing.','Play again →','birch')
}

function dot(x,y,r,color){
 c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill()
}
function draw(){
 const x=player.x,y=player.y,left=remaining(),goals=left.length?left:[car];
 const next=goals.slice().sort((a,b)=>dist(player,a)-dist(player,b))[0];
 $('#goal').textContent='TAPES   '+(3-left.length)+' / 3     ·     '+(next.name||'Return to car');
 const danger=left.length<3&&dist(player,hunter)<330;
 $('#alert').textContent=danger?'He’s close. Keep moving.':'';
 c.fillStyle='#0b1718';c.fillRect(0,0,width,height);
 c.save();c.translate(width/2,height/2);c.scale(scale,scale);c.translate(-x,-y);
 c.drawImage(world,0,0,W,H);
 const shade=c.createRadialGradient(x,y,30,x,y,510);
 shade.addColorStop(0,'#03182038');shade.addColorStop(.65,'#02132196');shade.addColorStop(1,'#030b10f4');
 c.fillStyle=shade;c.fillRect(0,0,W,H);
 c.save();c.translate(x,y);c.rotate(angle);c.beginPath();c.moveTo(0,0);c.arc(0,0,300,-.43,.43);c.clip();
 c.globalCompositeOperation='screen';glow(c,0,0,305,'#fff6c79c');c.restore();
 for(const s of goals){
 const a=s.x,h=s.y,pulse=19+Math.sin(clock*4)*3;
 glow(c,a,h,53,'#ffba3188');c.strokeStyle='#ffda94';c.lineWidth=1.4;c.beginPath();c.arc(a,h,pulse,0,7);c.stroke();
 if(s!==car){c.fillStyle='#ffda94';c.fillRect(a-10,h-6,20,12);for(const z of [-5,5])dot(a+z,h,2.5,'#201d11')}
 }
 if(left.length<3){
 const a=hunter.x,h=hunter.y;
 glow(c,a,h,56,'#dd26169f');dot(a,h,14,'#1b0b0a');dot(a,h-3,9,'black');
 for(const z of [-3,3])dot(a+z,h,1.7,'#ff5946')
 }
 c.save();c.translate(x,y);c.rotate(angle);dot(0,0,12,'#111919');c.fillStyle='#c0a17d';c.fillRect(-6,-11,12,22);dot(1,0,8,'#303a38');dot(10,5,4,'#ffedb6');c.restore();
 c.restore();
 const a=(next.x-x)*scale,h=(next.y-y)*scale;
 const k=Math.min((width/2-35)/Math.abs(a),(height/2-76)/Math.abs(h));
 if(k<1&&k>0&&(Math.abs(a)>width/2-22||Math.abs(h)>height/2-35)){
 c.save();c.translate(width/2+a*k,height/2+h*k);c.rotate(Math.atan2(h,a));dot(0,0,17,'#0b161a');
 c.fillStyle='#ffc77c';c.beginPath();c.moveTo(10,0);c.lineTo(-6,-8);c.lineTo(-6,8);c.fill();c.restore()
 }
 // A small road atlas keeps the outer loop navigable on narrow screens.
 if(height>490){
 const w=Math.min(180,width*.32),z=w/W;
 c.save();c.translate(width-w-16,78);c.scale(z,z);
 c.drawImage(world,0,0,W,H);c.fillStyle='#07121a66';c.fillRect(0,0,W,H);
 for(const s of goals)dot(s.x,s.y,3.8/z,'#ffbf52');
 dot(x,y,5/z,'#061313');dot(x,y,3.6/z,'#fff');c.restore()
 }
 if(drag){
 const t=Math.max(1,Math.hypot(drag.dx,drag.dy)/40);
 dot(drag.x,drag.y,42,'#ffffff22');dot(drag.x+drag.dx/t,drag.y+drag.dy/t,16,'#fff9')
 }
}
function frame(now){
 if(state!=='running')return;
 step(Math.max(0,Math.min(.05,(now-last)/1000)));last=now;draw();
 if(state==='running')raf=requestAnimationFrame(frame)
}


// Ekran: kamera, çizim, girdi, menüler, kupa
const $=i=>document.getElementById(i),cv=$('cv'),cx=cv.getContext('2d');
let buf,bg,VW=400,VH=240,cam={x:W/2,y:MID},mode='menu',paused=false,replay=null,banT=0,sayT=0,portrait=false,conf={team:0,team2:1,lvl:1},cup=null,car=null,pen=null,wins=0,seenHow=false;
const store=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage['ll_'+k]??'null');localStorage['ll_'+k]=JSON.stringify(v)}catch(e){return null}};
seenHow=!!store('how');
const touchDev=matchMedia('(pointer:coarse)').matches;let touch=touchDev;
function resize(){const w=innerWidth,h=innerHeight,d=Math.min(devicePixelRatio||1,3);portrait=h>w*1.15;const ch=portrait&&touch&&mode==='play'?h-190:h;cv.style.width=w+'px';cv.style.height=ch+'px';cv.width=w*d;cv.height=ch*d;const s=Math.max(1,Math.round(Math.min(cv.height/290,cv.width/(portrait?250:370))));VW=Math.ceil(cv.width/s);VH=Math.ceil(cv.height/s);[buf,bg]=mk(VW,VH);cv._s=s}
addEventListener('resize',()=>{resize();if(M)ui()});

const goalSpr=buildGoal();
function flip(g,img,x,y,f,s=1){const w=img.width*s,h=img.height*s;if(f<0){g.save();g.translate(Math.round(x),0);g.scale(-1,1);g.drawImage(img,-Math.round(w/2),Math.round(y),w,h);g.restore()}else g.drawImage(img,Math.round(x-w/2),Math.round(y),w,h)}
function render(m,dt){const S=replay?replay.f[Math.min(replay.f.length-1,replay.i|0)]:snap(m),b=S.b;
 const tx=b.x+(replay?0:clamp(m.ball.vx*.18,-46,46)),ty=b.y-14,k=1-Math.exp(-(replay?7:5)*dt);if(pen){cam.x+=(W-92-cam.x)*k;cam.y+=(MID-8-cam.y)*k}else{cam.x+=(tx-cam.x)*k;cam.y+=(ty-cam.y)*k}
 const lim=(c,v,a,z)=>v>=z-a?(a+z)/2:clamp(c,a+v/2,z-v/2);cam.x=lim(cam.x,VW,-SIDE,W+SIDE);cam.y=lim(cam.y,VH,-TOP,H+BOT);
 const sh=calm?0:m.shake,ox=Math.round(VW/2-cam.x+rnd(-sh,sh)*.6),oy=Math.round(VH/2-cam.y+rnd(-sh,sh)*.6),g=bg;
 g.setTransform(1,0,0,1,0,0);g.fillStyle=INK;g.fillRect(0,0,VW,VH);g.translate(ox,oy);
 g.drawImage(m.field,-SIDE,-TOP);g.drawImage(m.crowd[m.exc>.45||m.st==='goal'?(m.time*(4+m.exc*4)|0)%3:(m.time*1.2|0)%3],-SIDE,-TOP);
 const sdw=(x,y,w,a='#2a103355')=>{g.fillStyle=a;g.fillRect(Math.round(x-w/2),Math.round(y)-1,w,3);g.fillRect(Math.round(x-w/2)+1,Math.round(y)-2,w-2,5)};
 for(const p of S.ps){sdw(p.x,p.y,(p.dz?18:12)*p.s);if(m.we.night){g.fillStyle='#2a103328';for(const q of[-1,1])for(let i=0;i<14;i++)g.fillRect(Math.round(p.x+q*i-2),Math.round(p.y+i*.35),4,1)}}
 // kontrol halkaları
 if(!replay&&m.st!=='over')for(let t=0;t<2;t++){const p=m.ctrl[t];if(!p||!m.o.ctrl[t])continue;const c=t?'#8fe3ff':'#ffd23f',X=Math.round(p.x),Y=Math.round(p.y);g.fillStyle=c;for(const[a,q,w,h]of[[-9,-3,2,5],[8,-3,2,5],[-7,-5,4,2],[4,-5,4,2],[-7,3,4,2],[4,3,4,2]])g.fillRect(X+a,Y+q,w,h)}
 const D=[];for(const p of S.ps)D.push([p.y,()=>{const im=p.img,h=im.height*p.s;if(p.tb&&!p.ice){g.globalAlpha=.3;flip(g,im,p.x-p.fl*6,p.y-h+3-p.z,p.fl,p.s);g.globalAlpha=1}flip(g,im,p.x,p.y-h+3*p.s-p.z+(p.dz?5:0),p.fl,p.s);if(p.ice){g.fillStyle='#8fe3ffa0';g.fillRect(Math.round(p.x)-9,Math.round(p.y)-25,18,28);g.fillStyle='#fff';g.fillRect(Math.round(p.x)-7,Math.round(p.y)-23,2,9);g.fillRect(Math.round(p.x)-9,Math.round(p.y)-25,18,1)}if(p.dz)for(let i=0;i<3;i++){const a=m.time*6+i*2.1;g.fillStyle='#ffd23f';g.fillRect(Math.round(p.x+Math.cos(a)*9),Math.round(p.y-16+Math.sin(a)*3),2,2)}}]);
 const bz=b.y-b.z,bl=(x,y,img)=>g.drawImage(img,Math.round(x-img.width/2),Math.round(y-img.height+2));
 D.push([b.y+.5,()=>{const big=b.s==='big',im=(big?BALL.b:BALL.s)[(b.an|0)&3];sdw(b.x,b.y,big?16:clamp(7-b.z*.06,3,7)|0);
  if(b.s==='ghost'&&b.u>.12&&b.u<.8){return}
  if(b.fast||b.s){const cs={fire:['#e0302e','#f08a24','#ffd23f'],ice:['#4fb7ee','#8fe3ff','#fff'],zig:['#f08a24','#ffd23f','#fff'],curve:['#5f9e2a','#b8e04a','#fff']}[b.s]||['#ffffff40','#ffffff70','#ffffffb0'];b.tr.forEach((q,i)=>{const r=Math.max(1,(i+1)*(big?1.6:.7)|0);g.fillStyle=cs[i*3/b.tr.length|0];g.fillRect(Math.round(q[0]-r/2),Math.round(q[1]-q[2]-3-r/2),r,r)})}
  if(b.s==='fake'){const f=Math.sin(Math.PI*Math.min(1,b.u));for(const o of[-46,-23,25])bl(b.x+o*.2*f,bz+o*f,im)}bl(b.x,bz,im)}]);
 for(const s of[0,1]){const n=Math.round(Math.sin(m.time*40)*m.net[s]*2),X=s?W-4+n:-30-n;D.push([MID-GH-1,()=>{g.save();if(s){g.translate(X+34,0);g.scale(-1,1);g.drawImage(goalSpr.far,0,MID-GH-GZ)}else g.drawImage(goalSpr.far,X,MID-GH-GZ);g.restore()}]);D.push([MID+GH+1,()=>{g.save();if(s){g.translate(X+34,0);g.scale(-1,1);g.drawImage(goalSpr.near,0,MID-GH-GZ-2)}else g.drawImage(goalSpr.near,X,MID-GH-GZ-2);g.restore()}])}
 if(!replay)for(const it of m.items)D.push([it.y,()=>{if(it.l<3&&(m.time*8|0)&1)return;sdw(it.x,it.y,12);const y=it.y-16-it.z-Math.abs(Math.sin(m.time*3))*3;g.drawImage(BOX[it.k],Math.round(it.x-9),Math.round(y));if(it.z>0){g.fillStyle='#fff1d0';g.fillRect(Math.round(it.x-12),Math.round(y-14),24,6);g.fillStyle='#e0302e';g.fillRect(Math.round(it.x-4),Math.round(y-16),8,8)}}]);
 if(S.cat)D.push([S.cat.y,()=>{sdw(S.cat.x,S.cat.y,14);flip(g,CAT[(S.cat.an|0)&1],S.cat.x,S.cat.y-14,S.cat.f||1)}]);
 D.sort((a,c)=>a[0]-c[0]).forEach(d=>d[1]());
 if(!replay)for(const f of m.fx){g.fillStyle=f.c;g.fillRect(Math.round(f.x),Math.round(f.y-f.z),f.s,f.s)}
 if(!replay){for(let t=0;t<2;t++){const p=m.ctrl[t];if(!p||!m.o.ctrl[t]||m.st==='over')continue;const X=Math.round(p.x),Y=Math.round(p.y-(p.dev>0?52:32)-p.z);
   if(p.chg){const c=Math.min(p.ch,1.18)/1.18,f=m.meter[t]>=1;g.fillStyle=INK;g.fillRect(X-14,Y-4,28,7);g.fillStyle='#7be0b0';g.fillRect(X-13+26*.7/1.18|0,Y-3,26*.23/1.18|0,5);g.fillStyle=f?((m.time*16|0)&1?'#fff':'#e0302e'):p.ch>1.05?'#e0302e':'#ffd23f';g.fillRect(X-13,Y-2,26*c|0,3)}
   else{g.fillStyle=INK;g.fillRect(X-4,Y-2,9,3);g.fillRect(X-3,Y+1,7,1);g.fillRect(X-2,Y+2,5,1);g.fillRect(X-1,Y+3,3,1);g.fillStyle=t?'#8fe3ff':'#ffd23f';g.fillRect(X-3,Y-1,7,1);g.fillRect(X-2,Y,5,1);g.fillRect(X-1,Y+1,3,1);g.fillRect(X,Y+2,1,1);if(p.sta<.98){g.fillStyle=INK;g.fillRect(X-9,Y+5,18,3);g.fillStyle=p.sta<=0?'#e0302e':'#7be0b0';g.fillRect(X-8,Y+6,Math.max(0,16*p.sta)|0,1)}}}
  for(const t of m.txt){const im=ptext(t.t,t.c,t.sz);g.drawImage(im,Math.round(clamp(t.x-im.width/2,cam.x-VW/2+4,cam.x+VW/2-im.width-4)),Math.round(t.y-im.height))}}
 if(pen)penDraw(g,m);
 g.setTransform(1,0,0,1,0,0);
 if(m.we.rain){g.fillStyle='#d8efff66';for(let i=0;i<VW*VH/1100;i++){const x=(i*97+m.time*-60)%VW,y=(i*53+m.time*330)%VH;g.fillRect((x+VW)%VW|0,y|0,1,5)}}
 if(m.we.snow){g.fillStyle='#fff';for(let i=0;i<VW*VH/1300;i++){const y=(i*61+m.time*(24+i%5*7))%VH,x=(i*89+Math.sin(m.time+i)*9+VW)%VW;g.fillRect(x|0,y|0,1+(i%3===0),1+(i%3===0))}}
 if(mode==='play'&&!pen&&!replay&&!m.cut&&VW>300){const rw=64,rh=36,rx=(VW-rw)/2|0,ry=VH-rh-(VH>200?26:22);g.fillStyle='#2a103399';g.fillRect(rx-2,ry-2,rw+4,rh+4);g.fillStyle='#ffffff40';g.fillRect(rx+rw/2,ry,1,rh);for(const p of m.ps){g.fillStyle=m.kits[p.t].a;g.fillRect(rx+p.x/W*rw-1|0,ry+p.y/H*rh-1|0,2,2)}g.fillStyle='#fff';g.fillRect(rx+b.x/W*rw-1|0,ry+b.y/H*rh-1|0,2,2)}
 if(m.cut){const c=m.cut,q=1-c.t/.95,k=m.kits[c.p.t];g.fillStyle='#2a1033b0';g.fillRect(0,0,VW,VH);const h=Math.min(96,q*700),y=VH/2-h/2|0;g.fillStyle=k.a;g.fillRect(0,y,VW,h);g.fillStyle='#ffffff50';for(let i=0;i<22;i++){const x=VW-((i*71+m.time*900)%(VW+90));g.fillRect(x,y+(i*37%Math.max(1,h)),60,2)}g.fillStyle=INK;g.fillRect(0,y-3,VW,3);g.fillRect(0,y+h,VW,3);
  if(q>.12){const im=c.p.spr.s3,x=-90+Math.min(1,(q-.12)*5)*140+q*16;g.save();g.beginPath();g.rect(0,y-14,VW,h+14);g.clip();g.drawImage(im,x-50|0,y-10,24*5,28*5);g.restore();const sz=VW>330?16:8,t=ptext(c.n.toLocaleUpperCase('tr'),'#fff',sz);g.drawImage(t,Math.max(94,VW*.62-t.width/2)|0,VH/2-t.height/2|0)}}
 if(replay){g.fillStyle=INK;g.fillRect(0,0,VW,14);g.fillRect(0,VH-14,VW,14)}
 cx.imageSmoothingEnabled=false;cx.drawImage(buf,0,0,VW*cv._s,VH*cv._s)}

// Girdi
const keys={},latch={};const MAP={solo:{l:['ArrowLeft','KeyA'],r:['ArrowRight','KeyD'],u:['ArrowUp','KeyW'],d:['ArrowDown','KeyS'],pass:['KeyJ','KeyX'],shoot:['KeyK','Space','KeyC'],sprint:['KeyL','ShiftLeft','ShiftRight']},
 p1:{l:['KeyA'],r:['KeyD'],u:['KeyW'],d:['KeyS'],pass:['KeyF'],shoot:['KeyG'],sprint:['KeyH','ShiftLeft']},p2:{l:['ArrowLeft'],r:['ArrowRight'],u:['ArrowUp'],d:['ArrowDown'],pass:['KeyK','Numpad1'],shoot:['KeyL','Numpad2'],sprint:['KeyJ','ShiftRight','Numpad3']}};
const tv={x:0,y:0,pass:0,shoot:0,sprint:0},tl={},prev=[{},{}];
function readInput(){const two=M&&M.o.ctrl[0]&&M.o.ctrl[1],pads=navigator.getGamepads?[...navigator.getGamepads()].filter(Boolean):[];
 const r=[0,1].map(i=>{const mp=two?(i?MAP.p2:MAP.p1):MAP.solo,on=a=>mp[a].some(c=>keys[c]||latch[c]);const I={x:on('r')-on('l'),y:on('d')-on('u')};for(const a of['pass','shoot','sprint'])I[a]=on(a);
  const gp=pads[two&&pads.length===1?(i?0:9):i];if(gp){const B=n=>gp.buttons[n]&&gp.buttons[n].pressed,ax=gp.axes[0]||0,ay=gp.axes[1]||0;if(hyp(ax,ay)>.3){I.x=ax;I.y=ay}if(B(14))I.x=-1;if(B(15))I.x=1;if(B(12))I.y=-1;if(B(13))I.y=1;I.pass=I.pass||B(0);I.shoot=I.shoot||B(2)||B(1);I.sprint=I.sprint||B(5)||B(7)}
  if(i===0){if(tv.x||tv.y){I.x=tv.x;I.y=tv.y}for(const a of['pass','shoot','sprint'])I[a]=I[a]||!!tv[a]||!!tl[a]}
  I.passP=I.pass&&!prev[i].pass;I.shootP=I.shoot&&!prev[i].shoot;prev[i]={pass:I.pass,shoot:I.shoot};return I});
 for(const k in latch)delete latch[k];for(const k in tl)delete tl[k];return r}
addEventListener('keydown',e=>{audioOn();if(e.metaKey||e.ctrlKey||e.target.tagName==='INPUT')return;
 if(mode==='play'&&!paused&&$('scr').hidden){if(e.code==='Escape'||e.code==='KeyP'){setPause(true);return}if(!e.repeat){keys[e.code]=latch[e.code]=1;if(replay)replay.i=1e9}if(/^Arrow|Space/.test(e.code))e.preventDefault();return}
 if(e.code==='Escape'&&paused){setPause(false);return}
 const v={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.code];if(v){e.preventDefault();const c=document.activeElement,L=[...$('in').querySelectorAll('button')];if(!L.includes(c)){L[0]&&L[0].focus();return}const a=c.getBoundingClientRect();let b=null,bs=1e9;for(const q of L){if(q===c)continue;const r=q.getBoundingClientRect(),dx=r.x+r.width/2-a.x-a.width/2,dy=r.y+r.height/2-a.y-a.height/2,f=dx*v[0]+dy*v[1],s=Math.abs(dx*v[1]+dy*v[0]);if(f>8&&f+s*2.5<bs){bs=f+s*2.5;b=q}}if(b)b.focus()}});
addEventListener('keyup',e=>{delete keys[e.code]});addEventListener('blur',()=>{for(const k in keys)delete keys[k];if(mode==='play'&&M&&M.st!=='over')setPause(true)});
// Uygulama değişince ya da ekran kilitlenince mola ver, sesi sustur
document.addEventListener('visibilitychange',()=>{if(document.hidden){joyOff();if(mode==='play'&&M&&M.st!=='over'&&!paused)setPause(true);if(AC)AC.suspend().catch(()=>{})}else if(AC)AC.resume().catch(()=>{})});
addEventListener('pointerup',()=>audioOn());
addEventListener('pointerdown',e=>{audioOn();if(e.pointerType==='touch'&&!touch){touch=true;ui();resize()}if(replay)replay.i=1e9});
let joyOff=()=>{};
// Joystick parmağın indiği yerde belirir
{let hx=0,hy=0;const j=$('joy'),kn=j.querySelector('b'),ba=j.querySelector('i');let id=null,ox,oy;joyOff=()=>{id=null;for(const a in tv)tv[a]=0;kn.style.transform=ba.style.transform=''};const mv=e=>{let dx=e.clientX-ox,dy=e.clientY-oy;const d=hyp(dx,dy),q=Math.min(1,44/(d||1));dx*=q;dy*=q;kn.style.transform=`translate(${ox-hx+dx}px,${oy-hy+dy}px)`;tv.x=d>10?dx/44:0;tv.y=d>10?dy/44:0};
 j.onpointerdown=e=>{e.preventDefault();if(id!==null)return;id=e.pointerId;try{j.setPointerCapture(id)}catch(_){}ba.style.transform='';const r=ba.getBoundingClientRect(),q=j.getBoundingClientRect();hx=r.x+55;hy=r.y+55;ox=clamp(e.clientX,q.x+59,q.right-30);oy=clamp(e.clientY,q.y+40,q.bottom-59);ba.style.transform=`translate(${ox-hx}px,${oy-hy}px)`;mv(e)};j.onpointermove=e=>{if(e.pointerId===id)mv(e)};j.onpointerup=j.onpointercancel=j.onlostpointercapture=e=>{if(e.pointerId===id){id=null;tv.x=tv.y=0;kn.style.transform=ba.style.transform=''}};
 document.querySelectorAll('.tk').forEach(b=>{const a=b.dataset.a;b.onpointerdown=e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(_){}tv[a]=1;tl[a]=1};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>tv[a]=0;b.oncontextmenu=e=>e.preventDefault()})}

// Arayüz
function ui(){const p=mode==='play'&&!(M&&M.st==='over'&&!$('scr').hidden);$('hud').hidden=$('pw').hidden=$('pause').hidden=!p;document.body.classList.toggle('pen',!!pen&&p);$('penb').hidden=$('dots').hidden=!(p&&pen&&$('scr').hidden);if($('touch').hidden=!(p&&touch&&!pen&&$('scr').hidden))joyOff();$('pw').style.bottom=p&&touch?(portrait?'190px':'auto'):'0';if(p&&pen)$('pw').style.bottom=(portrait&&touch?120:88)+'px';$('pw').style.top=p&&touch&&!portrait&&!pen?'56px':'auto';quiet=!p}
function screen(html,dim=true){$('in').innerHTML=html;$('scr').hidden=false;$('scr').className=dim?'dim':'';$('scr').scrollTop=0;ui();const f=$('in').querySelector('[data-f]')||$('in').querySelector('button');f&&f.focus({preventScroll:true})}
function hide(){$('scr').hidden=true;ui();if(document.activeElement)document.activeElement.blur()}
const acts={},esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');$('scr').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!b.dataset.do)return;audioOn();quiet=false;sfx('ui');const[a,...r]=b.dataset.do.split(':');acts[a](...r)});
function banner(t,s){$('ban').className='';$('ban').innerHTML='';$('ban').append(t);if(s){const q=document.createElement('small');q.textContent=s;$('ban').append(q)}void $('ban').offsetWidth;$('ban').className='go';banT=2.1}
function demo(){pen=null;mode='menu';paused=false;replay=null;const a=Math.random()*8|0;newMatch({a,b:(a+1+Math.random()*7|0)%8,ctrl:[0,0],lvl:2,we:pick(WEATHER.slice(0,2)),len:9e3,demo:true});$('ban').textContent='';resize()}
const conts=()=>cup&&!cup.done;
acts.home=()=>{if(!M||!M.o.demo)demo();screen(`<h1>MAHALLE KUPASI</h1><p class="lead">Beşe beş, faulsüz, bol gollü sokak futbolu.</p><div class="menu">${conts()?'<button class="hot" data-do="bracket" data-f>Kupaya devam</button>':''}<button class="${conts()?'':'hot'}" data-do="career">${car?'Kariyere devam':'Kariyer'}</button><button data-do="pick:cup">${conts()?'Yeni kupa':'Kupa'}</button><button data-do="pick:quick">Hızlı maç</button><button data-do="pick:pen">Penaltılar</button>${touch?'':'<button data-do="pick:duo">2 kişilik</button>'}<button data-do="daily">Günlük görevler ${dDone(day())}/3</button><button data-do="how:home">Nasıl oynanır</button></div>${wins?`<p class="lead">Dolaptaki kupalar: ${wins}</p>`:''}`,false)};
const face=(t,i)=>{const c=spriteSet(TEAMS[t],lookFor(t,4));return c.d[0]};
function putFaces(){document.querySelectorAll('[data-face]').forEach(c=>{const g=c.getContext('2d');g.imageSmoothingEnabled=false;c.width=20;c.height=24;g.drawImage(face(+c.dataset.face),-2,-3)})}
const tag=k=>`<b class="tg" style="background:${TRAITS[k].c}">${TRAITS[k].n}</b>`;
let pk={m:'cup',who:0};
acts.pick=m=>{pk={m,who:0};drawPick()};
function drawPick(f){const s=pk.who?conf.team2:conf.team,t=TEAMS[s],bar=(n,v)=>`<div class="st">${n}<div><span style="width:${v*20}%"></span></div></div>`;
 screen(`<h2>${pk.m==='duo'?(pk.who?'2. oyuncu':'1. oyuncu')+', takımını seç':'Takımını seç'}</h2><div class="teams">${TEAMS.map((q,i)=>`<button data-do="team:${i}" class="${i===s?'on':''}" ${i===s?'data-f':''} aria-pressed="${i===s}"><canvas data-face="${i}"></canvas>${q.n}</button>`).join('')}</div>
 <div class="info"><div><strong>${t.sn}</strong><br>${t.sd}</div><div>${bar('Hız',t.spd)}${bar('Şut',t.sht)}${bar('Savunma',t.def)}</div><div class="tags">${t.pl.map((n,i)=>`<span>${n} ${tag(t.tr[i])}</span>`).join('')}</div></div>
 ${pk.m==='duo'?'':`<div class="seg">${LEVELS.map((l,i)=>`<button data-do="lvl:${i}" class="${i===conf.lvl?'on':''}" aria-pressed="${i===conf.lvl}">${l.n}</button>`).join('')}</div>`}
 <div class="menu"><button data-do="home">Geri</button><button class="hot" data-do="ok">${pk.m==='duo'&&!pk.who?'Sıradaki oyuncu':'Sahaya çık'}</button></div>`);putFaces();if(f){const q=$('in').querySelector(`[data-do="${f}"]`);q&&q.focus({preventScroll:true})}}
acts.team=i=>{pk.who?conf.team2=+i:conf.team=+i;store('conf',conf);const y=$('scr').scrollTop;drawPick('team:'+i);$('scr').scrollTop=y};
acts.lvl=i=>{conf.lvl=+i;store('conf',conf);const y=$('scr').scrollTop;drawPick('lvl:'+i);$('scr').scrollTop=y};
acts.ok=()=>{if(pk.m==='duo'){if(!pk.who){pk.who=1;if(conf.team2===conf.team)conf.team2=(conf.team+1)%8;return drawPick()}return play({a:conf.team,b:conf.team2,ctrl:[1,1],lvl:1,kind:'duo'})}
 if(pk.m==='pen')return acts.penGo();
 if(pk.m==='quick'){let b;do b=Math.random()*8|0;while(b===conf.team);return play({a:conf.team,b,ctrl:[1,0],lvl:conf.lvl,kind:'quick'})}
 const o=[...Array(8).keys()].filter(i=>i!==conf.team).sort(()=>Math.random()-.5);cup={me:conf.team,lvl:conf.lvl,r:0,rs:[[[conf.team,o[0]],[o[1],o[2]],[o[3],o[4]],[o[5],o[6]]]]};store('cup',cup);acts.bracket()};
acts.bracket=()=>{const R=['Çeyrek final','Yarı final','Final'];if(!M||!M.o.demo)demo();
 screen(`<h2>${R[cup.r]}</h2><p>Rakip: ${TEAMS[foe()].n}. Süper şutu: ${TEAMS[foe()].sn}.</p><div class="br">${R.map((n,r)=>`<div><h3>${n}</h3>${(cup.rs[r]||Array([4,2,1][r]).fill(null)).map(x=>x?`<div class="mt ${x.includes(cup.me)&&x.indexOf(cup.me)<2?'me':''}">${[0,1].map(k=>`<div class="${x[2]&&x[2][k]<x[2][1-k]?'l':''}"><span>${TEAMS[x[k]].n}</span><span>${x[2]?x[2][k]:''}</span></div>`).join('')}</div>`:'<div class="mt"><div>?</div><div>?</div></div>').join('')}</div>`).join('')}</div><div class="menu"><button data-do="home">Ana menü</button><button class="hot" data-f data-do="cupgo">Maça çık</button></div>`)};
const foe=()=>{const x=cup.rs[cup.r][0];return x[0]===cup.me?x[1]:x[0]};
acts.cupgo=()=>play({a:cup.me,b:foe(),ctrl:[1,0],lvl:clamp(cup.lvl+(cup.r===2?1:0)-(cup.r===0&&cup.lvl>0?1:0),0,2),kind:'cup',we:cup.r===2?WEATHER[1]:undefined});
let nextUp=null;const who=[null,null];
function play(o){if(!seenHow&&o.kind!=='pen'){nextUp=o;return acts.how('go')}o.we=o.we||pick(WEATHER);o.last={...o};mode='play';paused=false;replay=null;$('ban').textContent='';newMatch(o);pen=o.kind==='pen'?penNew():null;resize();hide();resize();cam.x=W/2;cam.y=MID;
 for(const t of[0,1]){$('n'+t).textContent=innerWidth<620?M.T[t].k:M.T[t].n;$('c'+t).style.background=M.kits[t].a;$('p'+t).querySelector('em').textContent=SUPS[M.T[t].sup].n;who[t]=null;$('p'+t).querySelector('small').textContent=''}
 banner(M.T[0].k+' - '+M.T[1].k,o.we.n);if(pen){M.st='pen';M.ev=[];M.ctrl=[null,null];cam.x=W-92;$('clk').textContent='Pen.';penPlace(M)}quiet=false;sfx('whistle')}
acts.how=b=>{const k=(...a)=>a.map(x=>`<kbd>${x}</kbd>`).join('');screen(`<h2>Nasıl oynanır</h2><div class="how">${touch?`<div><h3>Dokunmatik</h3><p>Sol tarafa parmağını koy ve kaydır: koş</p><p>${k('Şut')} basılı tut ve bırak. Top rakipteyken kayarak müdahale</p><p>${k('Pas')} pas, top rakipteyken oyuncu değiştir</p><p>${k('Depar')} basılı tut: hızlan</p><p>Telefonu yan çevirirsen sahayı daha geniş görürsün.</p></div>`:`<div><h3>Klavye</h3><p>${k('W','A','S','D')} ya da ok tuşları: koş</p><p>${k('K','Boşluk')} şut (basılı tut), top rakipteyken kayarak müdahale</p><p>${k('J')} pas, top rakipteyken oyuncu değiştir</p><p>${k('L','Shift')} depar &nbsp; ${k('P')} duraklat</p></div>
 <div><h3>İki kişi, tek klavye</h3><p>1. oyuncu: ${k('W','A','S','D')} koş, ${k('F')} pas, ${k('G')} şut, ${k('H')} depar</p><p>2. oyuncu: ok tuşları koş, ${k('K')} pas, ${k('L')} şut, ${k('J')} depar</p><p>Oyun kolu takılıysa o da çalışır.</p></div>`}
 <div><h3>Gol atmanın yolları</h3><p>Çubuğu yeşil bölgede bırak: mükemmel şut.</p><p>Şut çekerken ${touch?'yukarı ya da aşağı kaydır':'yukarı ya da aşağı bas'}: köşeyi seç. Top havadayken de ${touch?'kaydırırsan':'basarsan'} falso alır.</p><p>Pas gelirken şuta bas: vole, kafa, röveşata.</p></div>
 <div><h3>Sahadaki sürprizler</h3><p>Güç çubuğun dolunca uzun basılan şut süper şut olur.</p><p>Gökten kutular iner: turbo, buz, dev, süper.</p><p>Faul yok. Bazen kedi var.</p><p>${touch?'Penaltıda düğmelere dokun: vur ya da köşeni seçip atla.':'Penaltıda şut tuşuyla vur, yukarı ve aşağıyla kurtar.'}</p><p>Her oyuncunun bir özelliği var: hızlıyla koş, topçuyla vur.</p></div></div><div class="menu"><button class="hot" data-do="howok:${b}">${b==='go'?'Anladım, başla':'Tamam'}</button></div>`)};
acts.howok=b=>{seenHow=true;store('how',1);b==='go'?play(nextUp):b==='pause'?setPause(true):acts.home()};
function setPause(v){if(mode!=='play'||!M||M.st==='over')return;paused=v;if(v)screen('<h2>Mola</h2><div class="menu"><button class="hot" data-do="resume">Devam et</button><button data-do="how:pause">Nasıl oynanır</button><button data-do="home">Maçı bırak</button></div>');else hide()}
acts.resume=()=>setPause(false);$('pause').onclick=()=>setPause(!paused);
const muteL=()=>$('mute').textContent=muted?'Ses kapalı':'Ses açık';muteL();$('mute').onclick=e=>{muted=!muted;audioOn();if(mg)mg.gain.value=muted?0:.5;try{localStorage.ll_mute=muted?'1':'0'}catch(x){}muteL();e.currentTarget.blur()};
function finish(){$('ban').textContent='';const m=M,o=m.o,s=m.score,w=s[0]>s[1]?0:1,tp=m.stat.pos[0]+m.stat.pos[1],ps=Math.round(m.stat.pos[0]/tp*100),gl=Object.entries(m.stat.gl).sort((a,b)=>b[1]-a[1])[0];let ti=o.kind==='duo'?m.T[w].n+' kazandı!':w?'Bu sefer olmadı':'Kazandın!',btn='<button class="hot" data-f data-do="again">Rövanş</button><button data-do="home">Ana menü</button>',ex='';
 if(o.kind==='cup'){cup.rs[cup.r][0][2]=cup.rs[cup.r][0][0]===cup.me?[...s]:[s[1],s[0]];if(w){cup.done=1;ti='Kupaya veda';btn='<button class="hot" data-f data-do="again">Bir şans daha</button><button data-do="home">Ana menü</button>'}
  else{const W2=cup.rs[cup.r].map((x,i)=>{if(i){const a=Math.random()*4|0;let b=Math.random()*4|0;if(a===b)b++;x[2]=[a,b]}return x[2][0]>x[2][1]?x[0]:x[1]});
   if(cup.r===2){cup.done=1;wins++;store('wins',wins);ti='KUPA SENİN!';ex='<canvas id="cupc" width="32" height="36" style="width:128px;height:144px;margin:0 auto 10px"></canvas>';btn='<button class="hot" data-f data-do="home">Kupayı dolaba koy</button>'}
   else{cup.r++;cup.rs[cup.r]=[];for(let i=0;i<W2.length;i+=2)cup.rs[cup.r].push([W2[i],W2[i+1]]);ti='Tur atladın!';btn='<button class="hot" data-f data-do="bracket">Sıradaki tur</button>'}}store('cup',cup)}
 const dg=o.kind==='duo'?'':matchDay(m,!w);if(o.kind==='car'){const q=carEnd(m,!w);ti=q.ti;ex=q.ex;btn=q.btn}
 const row=(a,n,b)=>`<div>${a}</div><div>${n}</div><div>${b}</div>`;
 screen(`<h2>${ti}</h2>${ex}${dg}<p>${esc(m.T[0].n)} - ${esc(m.T[1].n)}</p><div class="res">${s[0]}-${s[1]}</div>${gl?`<p>Maçın yıldızı: ${esc(gl[0])}, ${gl[1]} gol</p>`:''}<div class="tb">${row(m.stat.sh[0],'Şut',m.stat.sh[1])}${row('%'+ps,'Topa sahip olma',(100-ps)+'%'.replace('%','')&&'%'+(100-ps))}${row(m.stat.tk[0],'Top kapma',m.stat.tk[1])}${row(m.stat.sv[0],'Kurtarış',m.stat.sv[1])}</div><div class="menu">${btn}</div>`);
 const c=$('cupc');if(c){const g=c.getContext('2d'),r=(q,x,y,a,b)=>{g.fillStyle=q;g.fillRect(x,y,a,b)};const y='#ffd23f',d='#e09a20';r(y,8,3,16,12);r(y,10,15,12,3);r(y,4,5,4,2);r(y,4,5,2,8);r(y,4,11,5,2);r(y,24,5,4,2);r(y,26,5,2,8);r(y,23,11,5,2);r(d,19,3,5,12);r('#fff',10,5,2,7);r(d,14,18,4,6);r('#7a3a12',9,24,14,7);r('#a65a22',9,24,14,2);const q=outline(c);g.drawImage(q,0,0)}}
acts.again=()=>{const o=M.o;if(o.kind==='car')return acts.carGo();if(o.kind==='cup'){delete cup.done;cup.rs[cup.r][0].length=2;store('cup',cup)}play({a:o.a,b:o.b,ctrl:o.ctrl,lvl:o.lvl,kind:o.kind})};
function events(m){for(const e of m.ev.splice(0)){if(m.o.demo)continue;if(e.say){$('say').textContent=e.say;sayT=3.6}if(e.ban)banner(e.ban,e.sub);if(e.goalEnd&&m.hist.length>200){const h=m.hist,q=h.length-(m.lastG||0);replay={f:h.slice(Math.max(0,q-125),q+38),i:0};m.hist=[];cam.x=replay.f[0].b.x;$('ban').textContent='';banT=0;$('say').textContent=touch?'Tekrar (geçmek için dokun)':'Tekrar (geçmek için bir tuşa bas)';sayT=9}if(e.over){m.fin=1.6;banner('MAÇ BİTTİ')}}}
let lt=0,ac=0,hudK='';
function frame(ts){requestAnimationFrame(frame);const dt=Math.min(.05,(ts-lt)/1000||0);lt=ts;if(!M)return;tick(dt)}
function tick(dt){const m=M;
 if(!paused){if(replay){replay.i+=dt*36;m.time+=dt;if(replay.i>=replay.f.length){replay=null;$('say').textContent='';cam.x=W/2}for(const k in latch)delete latch[k]}
  else{ac+=dt;let n=0;while(ac>=1/60&&n++<4){ac-=1/60;if(pen){penTick(m,1/60);if(m.ev.length)events(m);if(m.st==='over')return;continue}const I=readInput();m.inp=I;step(m,I,1/60);if(m.ev.length)events(m);if(replay)break}if(n>4)ac=0}
  if(m.fin>0&&!replay){m.fin-=dt;if(m.fin<=0){render(m,dt);finish();return}}
  if(banT>0){banT-=dt;if(banT<=0)$('ban').textContent=''}if(sayT>0){sayT-=dt;if(sayT<=0)$('say').textContent=''}}
 render(m,dt);
 if(mode==='play'){const mn=pen?'Pen.':m.gold?'Altın':Math.min(90,m.t/m.len*90|0)+"'",k=m.score+mn+m.meter.map(v=>v*60|0);for(const t of[0,1]){const p=m.o.ctrl[t]&&m.ctrl[t];if(p&&p!==who[t]){who[t]=p;$('p'+t).querySelector('small').innerHTML=esc(p.n)+' '+tag(p.tr)}}if(k!==hudK){hudK=k;$('sc').textContent=m.score.join('-');$('clk').textContent=mn;for(const t of[0,1]){const e=$('p'+t);e.className='pb'+(m.meter[t]>=1?' full':'');e.querySelector('span').style.width=m.meter[t]*100+'%'}}setCrowd(paused?0:.05+m.exc*.13)}else setCrowd(0);
 if(!paused&&musOn&&m.st!=='over')music(mode!=='play')}
// Bütün betikler yüklenmeden başlama: fontlar önbellekten anında gelebilir
addEventListener('DOMContentLoaded',async()=>{loadAll();resize();try{await Promise.race([Promise.all([document.fonts.load("8px 'Press Start 2P'",'AŞĞİ'),document.fonts.load("16px 'Jersey 15'",'AŞĞİ')]),new Promise(r=>setTimeout(r,1800))])}catch(e){}acts.home();requestAnimationFrame(frame)});

// Maç motoru: fizik, yapay zekâ, kurallar. Ekrandan bağımsız çalışır.
const G=300; // yerçekimi
let M=null; // aktif maç
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const colDist=(a,b)=>{const p=h=>{const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255]};const x=p(a),y=p(b);return hyp(x[0]-y[0],x[1]-y[1],x[2]-y[2])};

function newMatch(o){ // {a,b,ctrl:[0|1|2..],lvl,we,len,demo}
 const TT=[o.A||TEAMS[o.a],o.B||TEAMS[o.b]],kits=TT.map(t=>({...t,gk:'#33d1c6'}));if(colDist(kits[0].a,kits[1].a)<120)Object.assign(kits[1],ALT);kits[1].gk='#ff8fc0';
 const m={o,kits,T:TT,we:o.we||WEATHER[0],len:o.len||100,t:0,score:[0,0],meter:[.25,.25],st:'kick',tm:1.1,ps:[],ball:null,items:[],peel:[],fx:[],txt:[],cat:null,catAt:rnd(.3,.65),itemT:rnd(7,11),slow:1,stop:0,shake:0,net:[0,0],exc:.2,kickTeam:0,gold:false,stat:{sh:[0,0],pos:[1,1],tk:[0,0],sv:[0,0],sg:[0,0],vg:[0,0],pg:[0,0],it:[0,0],gl:{}},hist:[],ctrl:[null,null],passTo:null,ev:[],cut:null,scorer:null,time:0};
 for(let t=0;t<2;t++)FORM.forEach((f,i)=>{const T=m.T[t],lk=T.looks?{...T.looks[i],gk:i===0}:lookFor(TEAMS.indexOf(T),i);m.ps.push({t,i,tr:T.tr[i],at:T.at?T.at[i]:{spd:T.spd,sht:T.sht,def:T.def},gk:i===0,n:m.T[t].pl[i],f,spr:spriteSet(kits[t],lk),x:0,y:0,z:0,vx:0,vy:0,fx:t?-1:1,fy:0,s:'run',st:0,an:0,ch:0,chg:false,sta:1,cool:0,think:rnd(.3),turbo:0,dev:0,vol:0,wob:rnd(6),ai:null,hold:0})});
 m.field=buildField(m.we,kits[0],kits[1]);m.crowd=buildCrowd(kits[0],kits[1],m.we);
 m.lv=t=>o.ctrl[t]?LEVELS[1]:o.lv||LEVELS[o.lvl??1];
 M=m;place(m,0);say(m,'start');if(!o.demo)sfx('whistle');return m}
const dirOf=t=>t?-1:1,goalX=t=>t?0:W; // t takımının hücum ettiği kale
function say(m,k,p){m.ev.push({say:pick(SAY[k]||[k]).replace('{p}',p||'')})}
function place(m,kt){m.kickTeam=kt;m.st='kick';m.tm=1;m.ball={x:W/2,y:MID,z:0,vx:0,vy:0,vz:0,own:null,last:null,lock:null,lockT:0,sup:null,an:0,trail:[],cu:0,err:0,shotT:9,shotBy:null};m.passTo=null;m.peel=[];
 for(const p of m.ps){let u=p.f[0]*.78,v=p.f[1];if(p.i===4){u=p.t===kt?.485:.4}if(p.i===3&&p.t===kt){u=.47;v=.64}p.x=p.t?W-u*W:u*W;p.y=v*H;p.z=0;p.vx=p.vy=0;p.s='run';p.st=0;p.fx=dirOf(p.t);p.fy=0;p.chg=false;p.ch=0;p.cool=0;p.hold=0;p.vol=0;p.ai=null}
 m.ctrl=[4,9].map((i,t)=>m.o.ctrl[t]?m.ps[i]:null)}
const mates=(m,t)=>m.ps.filter(p=>p.t===t),foes=(m,t)=>m.ps.filter(p=>p.t!==t);
function part(m,n,x,y,z,cols,v=60,l=.6){for(let i=0;i<n&&m.fx.length<420;i++){const a=rnd(6.283),s=rnd(v);m.fx.push({x,y,z,vx:Math.cos(a)*s,vy:Math.sin(a)*s*.6,vz:rnd(20,v),l:rnd(l*.5,l),c:pick(cols),s:pick([1,2,2])})}}
function pop(m,t,x,y,c='#fff',sz=8){m.txt.push({t,x,y,l:.9,c,sz})}
const volR=p=>p.tr==='havaci'?26:17;
const addM=(m,t,v)=>{v*=1+.18*((m.T[t].supLv||1)-1);const b=m.meter[t];m.meter[t]=clamp(b+v*(v<.9?.6:1),0,1);if(b<1&&m.meter[t]>=1&&m.o.ctrl[t]){sfx('item');m.ev.push({say:'SÜPER GÜÇ HAZIR! Şutu basılı tut!'})}};
const down=(m,p,t=.8)=>{if(p.dev>0)return;p.s='down';p.st=t;p.chg=false;p.ch=0;if(m.ball.own===p)loose(m,p)};
function loose(m,p,vx=0,vy=0){const b=m.ball;b.own=null;b.vx=vx;b.vy=vy;b.lock=p;b.lockT=.35;b.last=p}
function speedOf(m,p){const s=p.at.spd;return(82+s*4.5)*(p.tr==='ruzgar'?1.12:1)*(m.o.ctrl[p.t]?1.03:m.lv(p.t).spd)*(p.turbo>0?1.35:1)*(p.dev>0?.95:1)}

function passBest(m,p,ax,ay,hum){let best=null,bs=-1e9;const D=dirOf(p.t);
 for(const q of mates(m,p.t)){if(q===p||q.s!=='run'||q.gk)continue;const dx=q.x-p.x,dy=q.y-p.y,d=hyp(dx,dy);if(d<28)continue;let open=60;for(const f of foes(m,p.t)){const u=clamp(((f.x-p.x)*dx+(f.y-p.y)*dy)/(d*d),0,1);open=Math.min(open,hyp(p.x+dx*u-f.x,p.y+dy*u-f.y))}
  const dot=(dx*ax+dy*ay)/d;const s=hum?dot*170-d*.22+open*.5:dx*D*.55+open*2.2-Math.abs(d-120)*.35;if(s>bs){bs=s;best=q;best._o=open}}
 return best&&{q:best,s:bs,open:best._o}}
function doPass(m,p,q,open){const b=m.ball;let d=dist(p,q);const tt=clamp(d/210,.2,1),tx=clamp(q.x+q.vx*tt*.7,8,W-8),ty=clamp(q.y+q.vy*tt*.7,6,H-6);d=hyp(tx-p.x,ty-p.y)||1;const er=m.o.ctrl[p.t]?0:rnd(-1,1)*m.lv(p.t).err*.004,ca=Math.cos(er),sa=Math.sin(er),ux=(tx-p.x)/d,uy=(ty-p.y)/d,v=clamp(d*.95+115,150,370)*(p.tr==='maestro'?1.15:1);
 b.own=null;b.last=p;b.lock=p;b.lockT=.3;b.vx=(ux*ca-uy*sa)*v;b.vy=(ux*sa+uy*ca)*v;b.vz=open<13?115:12;b.z=Math.max(b.z,2);b.shotT=9;b.shotBy=null;b.cu=0;m.passTo=q;if(b.vz>50){const T=2*b.vz/G,w=d/T;b.vx*=clamp(w/v,.55,1.1);b.vy*=clamp(w/v,.55,1.1)}
 p.fx=ux;p.fy=uy;p.chg=false;p.ch=0;sfx('pass');addM(m,p.t,p.tr==='maestro'?.1:.035)}
function shoot(m,p,c,aim,vol){const b=m.ball;b.x=clamp(b.x,5,W-5);const gx=goalX(p.t),D=dirOf(p.t),hum=m.o.ctrl[p.t],lv=m.lv(p.t),st=p.at.sht,tc=p.tr==='topcu';b.vg=!!vol;b.sg=false;
 p.chg=false;p.ch=0;p.cool=.15;m.stat.sh[p.t]++;m.passTo=null;p.fx=D;p.fy=0;
 if(m.meter[p.t]>=1&&c>.5&&!vol)return superShot(m,p,aim);
 const perf=c>.7&&c<.93,over=c>=1.05,d=Math.max(30,hyp(gx-p.x,MID-p.y));
 let ty=MID+aim*(GH-9)+rnd(-1,1)*((hum?9:lv.err)*(perf?.3:1)+Math.max(0,d-170)*.09)*(1.25-st*.08)*(tc?.55:1);if(aim===0&&hum)ty+=clamp((p.y-MID)*-.1,-14,14);
 const v=235+165*Math.min(c,1)+st*9+(perf?45:0)+(vol?(p.tr==='havaci'?65:35):0)+(tc?32:0),T=hyp(gx-b.x,ty-b.y)/v,zt=over?GZ+rnd(3,26):4+rnd(6,17)*Math.min(1,c+.2);
 b.own=null;b.last=p;b.lock=p;b.lockT=.3;b.vx=(gx-b.x)/T;b.vy=(ty-b.y)/T;b.vz=clamp((zt-b.z+.5*G*T*T)/T,-60,185);b.z=Math.max(1,b.z);b.shotT=0;b.shotBy=p;b.err=rnd(-1,1);b.cu=hum?.55:0;b.perf=perf;
 addM(m,p.t,.09);sfx('kick',c);m.exc=1;part(m,6,b.x,b.y,2,[m.we.g1,m.we.g2,'#fff'],50);
 if(vol){pop(m,vol,p.x,p.y-34,'#ffd23f');m.stop=.07;m.shake=3}else if(perf){pop(m,'MÜKEMMEL!',p.x,p.y-34,'#7be0b0');sfx('perf');m.stop=.05;m.shake=2.5}}
function superShot(m,p,aim){const b=m.ball,t=p.t;m.meter[t]=0;b.sg=true;b.vg=b.perf=false;b.own=null;b.last=p;b.shotBy=p;b.lock=p;b.lockT=9;const gx=goalX(t),ty=MID+(aim||pick([-1,1])*.6)*(GH-14),d=hyp(gx-b.x,ty-b.y),k=m.T[t].sup;
 b.sup={k,p,x0:b.x,y0:b.y,x1:gx,y1:ty,u:0,T:clamp(d/(k==='fire'?470:380),.35,1.5),sg:b.y>MID?-1:1,sv:null};m.cut={p,t:.95,n:SUPS[k].n};sfx('sup');b.vx=b.vy=b.vz=0}
const supOff=(s,u)=>{const f=Math.sin(Math.PI*u);return s.k==='spin'?Math.sin(u*26)*26*f:s.k==='curve'?f*95*s.sg:s.k==='zig'?(Math.abs(((u*5)%2)-1)*2-1)*40*f:0};

function goal(m,side){const b=m.ball,t=side===0?1:0;m.score[t]++;if(m.score[1]>m.score[0])m.behind=true;m.st='goal';m.tm=2.7;m.net[side]=1;m.exc=1.6;m.shake=8;m.stop=.12;m.slow=.45;m.kickTeam=1-t;
 let p=b.last||b.shotBy;const own=p&&p.t!==t&&!(b.shotBy&&b.shotBy.t===t);if(p&&p.t!==t&&b.shotBy&&b.shotBy.t===t)p=b.shotBy;m.scorer=p;
 if(b.shotBy&&b.shotBy.t===t&&!own){if(b.sg)m.stat.sg[t]++;if(b.perf&&!b.sg)m.stat.pg[t]++;if(b.vg)m.stat.vg[t]++}
 if(p&&!own)m.stat.gl[p.n]=(m.stat.gl[p.n]||0)+1;addM(m,1-t,.3);
 const dk=clamp(Math.ceil(m.t/m.len*90),1,90);m.ev.push({ban:own?'EYVAH!':m.gold?'ALTIN GOL!':'GOOOL!',sub:(p?p.n:'')+(own?' (kendi kalesine) ':' ')+dk+"'"});own?m.ev.push({say:p.n+' yanlış kapıyı çaldı!'}):say(m,'goal',p?p.n:'');sfx('goal');
 part(m,60,b.x,b.y,20,[m.kits[t].a,m.kits[t].b,'#fff','#ffd23f'],170,1.6);
 for(const q of m.ps)if(q.t===t&&!own&&!q.gk){q.s='cele';q.st=2.6}b.sup=null}

function keeper(m,p,dt){const b=m.ball,gx=p.t?W:0,D=dirOf(p.t),lv=m.lv(p.t),K=lv.keep*(.9+p.at.def*.045)*(p.tr==='refleks'?1.09:1)*(m.gold?Math.max(.5,1-(m.t-m.len)*.008):1);
 if(b.own===p){p.hold+=dt;p.vx=p.vy=0;p.fx=D;if(p.hold>.75){const r=passBest(m,p,D,0,false);p.hold=0;if(r){p.s='run';p.z=0;doPass(m,p,r.q,Math.min(r.open,20));b.lockT=.8}}return}
 let tx=gx+D*11,ty=MID+clamp((b.y-MID)*.42,-32,32),sp=72*K;const tow=(b.vx*D)<-60&&!b.own;
 if(b.sup){const s=b.sup;if(s.p.t!==p.t){ty=clamp(b.y,MID-GH,MID+GH);sp=85*K}}
 else if(tow&&b.shotT<3){const T=(p.x-b.x)/b.vx;if(T>0&&T<1.1&&b.shotT>.15/K){ty=clamp(b.y+b.vy*T+b.err*13/K,MID-GH-4,MID+GH+4);sp=122*K;if(T<.38&&Math.abs(ty-p.y)>9&&p.s==='run'){p.s='dive';p.st=.55;p.vy=Math.sign(ty-p.y)*145*K;p.vx=0;return}}}
 else if(!b.own&&Math.abs(b.x-gx)<80&&Math.abs(b.y-MID)<92){const me=dist(p,b);if(foes(m,p.t).every(f=>dist(f,b)>me*.8)){tx=b.x;ty=b.y;sp=92*K}}
 else if(b.own&&b.own.t!==p.t&&dist(b.own,{x:gx,y:MID})<95){tx=gx+D*24;ty=MID+(b.y-MID)*.6}
 go(p,tx,ty,sp,dt);p.fx=D;p.fy=0;p.x=p.t?clamp(p.x,W-88,W-4):clamp(p.x,4,88)}
function go(p,tx,ty,sp,dt){const dx=tx-p.x,dy=ty-p.y,d=hyp(dx,dy);if(d<2){p.vx*=.6;p.vy*=.6;return}const v=Math.min(sp,d*7),k=1-Math.exp(-11*dt);p.vx+=(dx/d*v-p.vx)*k;p.vy+=(dy/d*v-p.vy)*k;if(d>5){p.fx=dx/d;p.fy=dy/d}}
function slide(m,p,dx,dy){p.s='slide';p.st=.42;p.vx=dx*205;p.vy=dy*205;p.fx=dx;p.fy=dy;p.hit=null;sfx('slide');part(m,5,p.x,p.y,1,[m.we.g1,'#fff'],40)}

function brain(m,p,dt){const b=m.ball,D=dirOf(p.t),gx=goalX(p.t),lv=m.lv(p.t),sp=speedOf(m,p);p.think-=dt;
 const mine=b.own&&b.own.t===p.t;
 if(b.own===p){const near=foes(m,p.t).filter(f=>f.s==='run'||f.s==='slide'),pr=Math.min(...near.map(f=>dist(f,p)),99),dg=hyp(gx-p.x,MID-p.y);
  if(p.ai&&p.ai.shoot!==undefined){p.ai.shoot-=dt;p.ch=Math.min(1,p.ch+dt/.7);go(p,gx,p.y,sp*.5,dt);if(p.ai.shoot<=0){const k=m.ps.find(q=>q.gk&&q.t!==p.t),a=Math.random()<.75?(k.y>MID?-1:1)*rnd(.5,1):rnd(-1,1);p.ai=null;shoot(m,p,m.meter[p.t]>=1?.8:rnd(.45,.95),a)}return}
  if(p.think<=0){p.think=rnd(.12,.3)+lv.react*.4;
   if(dg<125||(dg<190&&Math.random()<.3)||(m.meter[p.t]>=1&&dg<280)){p.ai={shoot:rnd(.12,.3)+lv.react*.4};p.ch=.1;return}
   const r=passBest(m,p,D,0,false);if(r&&((pr<30&&Math.random()<.62&&r.open>9)||(r.open>26&&(r.q.x-p.x)*D>45&&Math.random()<.22))){doPass(m,p,r.q,r.open);return}}
  let dx=D,dy=(MID+(p.wob>3?46:-46)*clamp(dg/240,0,1)-p.y)/90;for(const f of near){const d=dist(f,p),ah=(f.x-p.x)*D;if(d<58&&ah>-12){const w=(58-d)/58*1.7;dy+=(p.y>=f.y?1:-1)*w;dx-=D*w*.3}}
  if(p.y<24)dy=Math.max(dy,.3);if(p.y>H-24)dy=Math.min(dy,-.3);const l=hyp(dx,dy)||1;go(p,p.x+dx/l*40,p.y+dy/l*40,sp*.93,dt);return}
 p.ai=null;
 const free=q=>!q.gk&&q.s==='run'&&m.ctrl[q.t]!==q,rank=mates(m,p.t).filter(free).sort((u,v)=>dist(u,b)-dist(v,b)),hum=m.ctrl[p.t];
 let ch=rank[0];if(hum&&hum.s==='run'&&(!ch||dist(hum,b)<dist(ch,b)+(b.own?70:12)))ch=null;
 if(m.passTo===p&&!b.own){const T=.22;go(p,b.x+b.vx*T,b.y+b.vy*T,sp*1.12,dt);return}
 if(ch===p&&!mine&&!(m.passTo&&m.passTo.t===p.t)){const o=b.own;
  if(o&&o.gk){go(p,o.x+dirOf(o.t)*75,o.y+(p.y-o.y)*.5,sp*.8,dt);return}
  const T=clamp(dist(p,b)/170,0,.6);go(p,b.x+b.vx*T+(o?o.vx*T*.8:0)-(o?D*4:0),b.y+b.vy*T+(o?o.vy*T*.8:0),sp*(o?.98:1.08),dt);
  if(o&&o.t!==p.t&&dist(p,o)<30&&p.cool<=0&&Math.random()<lv.slide*dt*(hum?.5:1)){const d=dist(p,o)||1;slide(m,p,(o.x+o.vx*.12-p.x)/d,(o.y+o.vy*.12-p.y)/d)}return}
 // yerleşim
 const bu=p.t?1-b.x/W:b.x/W,bv=b.y/H;let u=p.f[0]*.55+bu*.52+(mine?.13:-.07),v=p.f[1]*.68+bv*.32;if(p.i===1)u=Math.min(u,mine?.55:bu-.1);if(p.i===4)u=Math.max(u,.42);u=clamp(u,.1,.86);v+=Math.sin(m.time*.7+p.wob)*.05;
 let tx=p.t?W-u*W:u*W,ty=v*H;if(!mine&&b.own&&!b.own.gk){let bf=null,bd=95;for(const f of foes(m,p.t))if(!f.gk&&f!==b.own){const d=hyp(f.x-tx,f.y-ty);if(d<bd){bd=d;bf=f}}if(bf&&p.i!==4){tx=tx*.45+(bf.x-D*14)*.55;ty=ty*.45+bf.y*.55}}
 if(mine)for(const f of foes(m,p.t)){const d=hyp(f.x-tx,f.y-ty);if(d<34)ty+=(ty>=f.y?1:-1)*(34-d)}
 go(p,tx,clamp(ty,14,H-14),sp*.9,dt)}

function human(m,p,I,dt){const b=m.ball,sp=speedOf(m,p);let mx=I.x,my=I.y;const l=hyp(mx,my);if(l>1){mx/=l;my/=l}
 const run=I.sprint&&p.sta>0&&l>.2;p.sta=clamp(p.sta+(run?-dt*(p.tr==='ciger'?.17:.42):dt*.3),0,1);if(run&&p.sta<=0)p.sta=-.25;
 const own=b.own===p,V=sp*(run?1.33:1.06)*(own?.95:1)*(p.chg?.62:1),k=1-Math.exp(-(13*m.we.fr)*dt);p.vx+=(mx*V-p.vx)*k;p.vy+=(my*V-p.vy)*k;if(l>.2){p.fx=mx/(hyp(mx,my));p.fy=my/(hyp(mx,my))}
 if(run&&Math.random()<dt*14)part(m,1,p.x,p.y,1,['#ffffffaa'],18,.4);
 if(own){if(I.passP){let ax=p.fx,ay=p.fy;const r=passBest(m,p,ax,ay,true);if(r)doPass(m,p,r.q,r.open);return}
  if(I.shootP||(p.vol>0&&I.shoot)){p.chg=true;p.ch=0;p.vol=0}if(p.chg){p.ch+=dt/.72;if(!I.shoot||p.ch>1.18)shoot(m,p,Math.max(p.ch,.12),clamp(I.y*1.05,-1,1))}
 }else{p.chg=false;p.ch=0;const foe=b.own&&b.own.t!==p.t;
  if(I.shootP&&p.cool<=0){if(!foe&&(m.passTo===p||dist(p,b)<46)&&!b.own&&!b.sup)p.vol=.5;else if(!b.own||foe){const d=dist(p,b);let dx=p.fx,dy=p.fy;if(d<48&&d>1){dx=dx*.4+(b.x-p.x)/d;dy=dy*.4+(b.y-p.y)/d;const q=hyp(dx,dy)||1;dx/=q;dy/=q}slide(m,p,dx,dy);return}}
  if(p.vol>0&&!b.own&&!b.sup&&b.lock!==p&&dist(p,b)<volR(p)&&b.z<(p.tr==='havaci'?42:34)){const back=p.fx*dirOf(p.t)<-.3;p.vol=0;shoot(m,p,.85,clamp(I.y*1.05,-1,1)||rnd(-.8,.8),b.z>12?(back?'RÖVEŞATA!':'KAFA!'):'VOLE!');p.z=8;p.hop=.25}}}

function steer(m,inp){for(let t=0;t<2;t++){const I=m.o.ctrl[t]?inp[t]:null;if(!I)continue;const b=m.ball,c=m.ctrl[t];
 if(b.own&&b.own.t===t){if(!b.own.gk)m.ctrl[t]=b.own;continue}
 if(m.passTo&&m.passTo.t===t&&!b.own){m.ctrl[t]=m.passTo;continue}
 const L=mates(m,t).filter(p=>!p.gk&&p.s==='run').sort((u,v)=>dist(u,b)-dist(v,b));if(!L.length)continue;
 if(I.passP){m.ctrl[t]=L[0]===c?L[1]||c:L[0];m.swT=.8;continue}
 if((!c||c.s==='down')||(!(m.swT>0)&&c.s==='run'&&dist(L[0],b)+34<dist(c,b)))m.ctrl[t]=L[0]}}

function fxStep(m,dt){
 for(const f of m.fx){f.l-=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.z+=f.vz*dt;f.vz-=200*dt;if(f.z<0){f.z=0;f.vx*=.8;f.vy*=.8}}m.fx=m.fx.filter(f=>f.l>0);
 for(const t of m.txt){t.l-=dt;t.y-=18*dt}m.txt=m.txt.filter(t=>t.l>0);}
function step(m,inp,dt){
 m.time+=dt;m.shake=Math.max(0,m.shake-dt*18);m.net[0]*=.95;m.net[1]*=.95;m.exc+=((m.st==='play'?.2+clamp((Math.abs(m.ball.x-W/2)-120)/300,0,.6):.3)-m.exc)*dt*.9;
 fxStep(m,dt);
 if(m.cut){m.cut.t-=dt;if(m.cut.t<=0){m.cut=null;m.shake=7;sfx('boom');part(m,20,m.ball.x,m.ball.y,4,['#ffd23f','#fff','#e0302e'],120)}return}
 if(m.stop>0){m.stop-=dt;return}
 m.slow+=(1-m.slow)*dt*1.5;dt*=m.slow;m.tm-=dt;
 if(m.st==='kick'){if(m.tm<=0){m.st='play';const p=m.ps[m.kickTeam*5+4];m.ball.own=p;if(m.o.ctrl[p.t])m.ctrl[p.t]=p;sfx('whistle')}rec(m);return}
 if(m.st==='over')return;
 if(m.st==='goal'){for(const p of m.ps){p.st-=dt;if(p.s==='cele'){p.an+=dt*9;p.z=Math.abs(Math.sin(p.an))*7;if(p===m.scorer){p.x+=dirOf(p.t)*-26*dt;p.y+=46*dt*(p.y<H-20)}else if(m.scorer&&m.scorer.s==='cele'){p.x+=(m.scorer.x-p.x)*dt*1.4;p.y+=(m.scorer.y-p.y)*dt*1.4}}else{p.vx*=.9;p.vy*=.9;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z=0;if(p.s!=='run'&&p.st<=0)p.s='run'}}
  if(Math.random()<dt*30)part(m,2,rnd(0,W),rnd(0,H),110,[m.kits[1-m.kickTeam].a,m.kits[1-m.kickTeam].b,'#fff'],30,2);
  ballMove(m,dt);sep(m);rec(m);if(m.tm<=0){m.lastG=m.sinceG;m.ev.push({goalEnd:1});if(m.gold||m.t>=m.len&&m.score[0]!==m.score[1])over(m);else place(m,m.kickTeam)}return}
 // oyun
 m.t+=dt;m.swT=(m.swT||0)-dt;const b=m.ball;if(b.own)m.stat.pos[b.own.t]+=dt;addM(m,0,dt*.012);addM(m,1,dt*.012);
 if(m.t>=m.len&&!m.gold&&!b.sup&&b.shotT>1.2){if(m.score[0]===m.score[1]){m.gold=true;m.ev.push({ban:'ALTIN GOL',sub:'Atan kazanır!'});say(m,'gold');sfx('whistle',2)}else{over(m);return}}
 steer(m,inp);
 for(const p of m.ps){p.cool-=dt;p.vol-=dt;p.turbo-=dt;p.dev-=dt;if(p.hop>0){p.hop-=dt;p.z=Math.sin(p.hop/.25*3.14)*9}else if(p.s!=='dive')p.z=0;
  if(p.s!=='run'){p.st-=dt;if(p.s==='slide'){p.vx*=1-dt*2.6;p.vy*=1-dt*2.6}else if(p.s==='dive'){p.z=Math.sin(clamp(p.st/.55,0,1)*3.14)*9;if(p.st<.15)p.vy*=.85}else{p.vx*=.88;p.vy*=.88}
   if(p.st<=0){if(p.s==='slide'){p.s='get';p.st=.24;p.vx=p.vy=0}else{p.s='run';p.z=0;p.cool=Math.max(p.cool,.2)}}}
  else if(p.gk)keeper(m,p,dt);
  else if(m.ctrl[p.t]===p&&m.o.ctrl[p.t])human(m,p,inp[p.t],dt);
  else brain(m,p,dt);
  p.x+=p.vx*dt;p.y+=p.vy*dt;p.an+=hyp(p.vx,p.vy)*dt*.11;p.x=clamp(p.x,-14,W+14);p.y=clamp(p.y,-6,H+8);if(!p.gk&&Math.abs(p.y-MID)<GH+4)p.x=clamp(p.x,3,W-3)}
 sep(m);tackles(m,dt);ballMove(m,dt);extras(m,dt);rec(m)}
function over(m){m.st='over';sfx('whistle',3);m.ev.push({over:1})}
function sep(m){const L=m.ps;for(let i=0;i<10;i++)for(let j=i+1;j<10;j++){const a=L[i],c=L[j],R=11+(a.dev>0?5:0)+(c.dev>0?5:0),dx=c.x-a.x,dy=c.y-a.y,d=hyp(dx,dy)||.1;
  if(d<R){const k=(R-d)/2/d;a.x-=dx*k;a.y-=dy*k;c.x+=dx*k;c.y+=dy*k;if(a.t!==c.t){if(a.dev>0&&c.s==='run'&&!c.gk){down(m,c);sfx('hit')}if(c.dev>0&&a.s==='run'&&!a.gk){down(m,a);sfx('hit')}}}
  if(a.t!==c.t&&m.ball.own&&m.ball.own.gk&&(m.ball.own===a||m.ball.own===c)&&d<34){const q=m.ball.own===a?c:a,s=m.ball.own===a?1:-1;q.x+=s*dx/d*1.5;q.y+=s*dy/d*1.5}}}
function tackles(m,dt){const b=m.ball,o=b.own;for(const p of m.ps){if(p.gk)continue;
  if(p.s==='slide')for(const f of foes(m,p.t)){if(f.gk||f.s!=='run'||p.hit===f||f.dev>0)continue;const w=p.tr==='duvar'?5:0;if(dist(p,f)<14+w||(o===f&&dist(p,b)<11+w)){p.hit=f;const had=o===f;if(had){loose(m,f,p.vx*.55+dirOf(p.t)*30,p.vy*.55);b.vz=35;b.z=2;b.last=p;m.stat.tk[p.t]++;addM(m,p.t,.12);p.st=Math.min(p.st,.14);if(Math.random()<.5)say(m,'tackle',p.n)}down(m,f,had?.7:.6);f.vx=p.vx*.5;f.vy=p.vy*.5;sfx('hit');m.stop=.05;m.shake=2.5;part(m,8,f.x,f.y,4,[m.we.g1,'#fff'],70)}}
  else if(o&&o.t!==p.t&&!o.gk&&o.dev<=0&&p.s==='run'&&p.cool<=0&&dist(p,b)<9&&Math.random()<dt*(1.5+p.at.def*.22+(o.chg?1.2:0))*(p.tr==='duvar'?1.5:1)*(o.tr==='cambaz'?.35:1)*(m.o.ctrl[p.t]?1.5:m.lv(p.t).spd)){b.own=p;b.last=p;o.cool=.6;p.think=.25;sfx('pass');m.stat.tk[p.t]++;addM(m,p.t,.06);o.chg=false;o.ch=0}}}
function ballMove(m,dt){const b=m.ball,play=m.st==='play';b.lockT-=dt;b.shotT+=dt;b.trail.push([b.x,b.y,b.z]);if(b.trail.length>12)b.trail.shift();
 if(b.own){const p=b.own,R=p.gk?5:p.dev>0?11:8;b.x+=(p.x+p.fx*R-b.x)*.45;b.y+=(p.y+p.fy*R*.8+1-b.y)*.45;b.z=p.gk?9+p.z:0;b.vx=p.vx;b.vy=p.vy;b.vz=0;b.an+=hyp(p.vx,p.vy)*dt*.12;if(p.s==='down')b.own=null;return}
 const px=b.x,pz=b.z;
 if(b.sup&&play){const s=b.sup;s.u+=dt/s.T;if(s.u>1.4)b.sup=null;const u=Math.min(1,s.u);b.x=s.x0+(s.x1-s.x0)*s.u;b.y=s.y0+(s.y1-s.y0)*u+supOff(s,u);b.z=5+Math.sin(Math.PI*u)*7;b.an+=dt*30;b.vx=(s.x1-s.x0)/s.T;b.vy=0;m.shake=Math.max(m.shake,1.5);m.exc=1.3;
  part(m,3,b.x,b.y,b.z,{fire:['#ffd23f','#f08a24','#e0302e'],ice:['#8fe3ff','#fff'],zig:['#ffd23f','#fff'],ghost:['#fff','#e8e4f4'],curve:['#b8e04a','#fff'],big:['#f0b040','#c97a28'],spin:['#f08a24','#fff'],fake:['#ffd23f','#2f9e54']}[s.k],45,.5);
  const R=s.k==='big'?21:14;for(const f of foes(m,s.p.t)){const d=dist(f,b);if(s.k==='ice'&&!f.gk&&d<70&&f.s!=='ice'){f.s='ice';f.st=1.6;sfx('ice')}
   if(d<R&&!f.gk&&f.s!=='down'&&f.s!=='ice'){f.dev=0;down(m,f,1.1);f.vx=b.vx*.3;f.vy=rnd(-60,60);sfx('hit');m.stop=.03}
   if(f.gk&&d<R+4&&!s.sv){s.sv=1;const c=(s.k==='big'?.08:.2)/(1+.6*((m.T[s.p.t].supLv||1)-1))*m.lv(f.t).keep;if(Math.random()<c){b.sup=null;b.vx=-b.vx*.35;b.vy=rnd(-90,90);b.vz=130;b.last=f;b.shotBy=null;b.lockT=0;down(m,f,.7);m.stat.sv[f.t]++;pop(m,'İNANILMAZ!',f.x,f.y-36,'#8fe3ff');say(m,'save',f.n);sfx('save');m.shake=6;return}down(m,f,1.4);f.vx=b.vx*.12;m.stop=.09;m.shake=7;sfx('boom')}}
 }else{
  if(b.cu>0&&b.shotBy){b.cu-=dt;const I=m.inp&&m.inp[b.shotBy.t];if(I)b.vy+=I.y*230*dt}
  b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;b.vz-=G*dt;if(b.z<=0){b.z=0;b.vz=b.vz<-45?-b.vz*.55:0;const k=Math.exp(-(.85*(m.we.rain?.75:m.we.snow?1.5:m.we.gf||1))*dt);if(m.we.bump&&Math.random()<dt*2.2&&hyp(b.vx,b.vy)>90){b.vz=rnd(35,85);b.vx+=rnd(-25,25);b.vy+=rnd(-35,35)}b.vx*=k;b.vy*=k}else{const k=Math.exp(-.12*dt);b.vx*=k;b.vy*=k}b.an+=hyp(b.vx,b.vy)*dt*.1}
 // kale
 if(play)for(const s of[0,1]){const L=s?W:0,sg=s?1:-1;if((px-L)*sg<0&&(b.x-L)*sg>=0){const dy=Math.abs(b.y-MID);
   if(!b.sup&&dy>GH-3&&dy<GH+4&&b.z<GZ+2){b.x=L-sg*2;b.vx*=-.62;b.vy+=rnd(-50,50);post(m);return}
   if(!b.sup&&dy<GH&&b.z>GZ-3&&b.z<GZ+4){b.x=L-sg*2;b.vx*=-.55;b.vz=rnd(-40,60);post(m);return}
   if(dy<GH&&b.z<GZ){b.sup=null;b.vx=sg*Math.min(260,Math.abs(b.vx));b.own=null;goal(m,s);return}
   if(b.shotBy&&b.shotT<3&&dy<GH*2){if(b.z>GZ||dy>GH){sfx('oh');if(b.z>GZ)say(m,'over')}}b.sup=null}
  if((b.x-L)*sg>0&&Math.abs(b.y-MID)<GH+2){if(b.z<GZ&&pz>=GZ){b.z=GZ;b.vz=50;b.vy+=b.y>MID?70:-70}else if(b.z<GZ){b.y=MID+Math.sign(b.y-MID||1)*(GH+4);b.vy=Math.sign(b.y-MID)*Math.max(40,Math.abs(b.vy))}}}
 if(m.st==='goal'){const s=b.x>W/2,L=s?W+20:-20;if(s?b.x>L:b.x<L){b.x=L;b.vx*=-.15}if(s?b.x>W:b.x<0){b.y=clamp(b.y,MID-GH+4,MID+GH-4);b.vx*=.93;b.vy*=.9}}
 if(b.x<-22||b.x>W+22){b.x=clamp(b.x,-22,W+22);b.vx*=-(m.we.wall||.7);b.sup=null}if(b.y<-10||b.y>H+11){b.y=clamp(b.y,-10,H+11);b.vy*=-(m.we.wall||.72);if(hyp(b.vx,b.vy)>90)sfx('pass')}
 if(!play||b.sup)return;
 // temas
 const sp=hyp(b.vx,b.vy);let bp=null,bd=99;for(const p of m.ps){if(b.lock===p&&b.lockT>0)continue;if(p.s==='down'||p.s==='ice'||p.s==='get'||(p.cool>0&&!p.gk))continue;const d=dist(p,b)-(p.dev>0?6:0);if(p.vol>0&&d<volR(p))continue;const r=p.gk?(p.s==='dive'?14:11)+(p.tr==='kol'?4:0):p.s==='slide'?11:m.passTo===p?12:9,h=p.gk?GZ-4:16;if(d<r&&b.z<h&&d<bd){bd=d;bp=p}}
 if(!bp)return;const p=bp,shot=b.shotBy&&b.shotBy.t!==p.t&&b.shotT<3;
 if(p.gk){if(shot&&sp>150){m.stat.sv[p.t]++;addM(m,p.t,.1);sfx('save');say(m,'save',p.n);m.shake=3;if(sp>330||b.perf){if(Math.random()<(b.perf?.36:.12)){b.vx*=.75;b.vy+=rnd(-30,30);b.lock=p;b.lockT=.5;return}b.vx*=-.35;b.vy=rnd(-130,130);b.vz=80;b.lock=p;b.lockT=.4;b.shotBy=null;b.last=p;part(m,8,b.x,b.y,b.z,['#fff'],80);return}}
  b.own=p;b.last=p;p.hold=0;b.shotBy=null;m.passTo=null;return}
 if(shot&&sp>250){b.vx*=-.3;b.vy=b.vy*.4+rnd(-70,70);b.vz=60;b.lock=p;b.lockT=.25;b.last=p;b.shotBy=null;sfx('hit');return}
 if(sp>300&&b.last&&b.last.t!==p.t){b.vx*=.4;b.vy*=.4;b.last=p;b.lock=p;b.lockT=.12;return}
 if(m.passTo===p)addM(m,p.t,.05);b.own=p;b.last=p;b.z=0;b.shotBy=null;m.passTo=null;p.think=rnd(.1,.25)+m.lv(p.t).react*.5}
function post(m){sfx('post');m.shake=5;m.stop=.08;say(m,'post');pop(m,'DİREK!',m.ball.x+(m.ball.x<50?26:-26),m.ball.y-34,'#ffd23f');m.exc=1.2;m.ball.shotBy=null}
function extras(m,dt){const b=m.ball;m.itemT-=dt;
 if(m.itemT<=0&&m.items.length<2){m.itemT=rnd(11,17);m.items.push({k:pick(Object.keys(ITEMS)),x:rnd(110,W-110),y:rnd(40,H-40),z:150,l:14})}
 for(const it of m.items){it.z=Math.max(0,it.z-130*dt);it.l-=dt;if(it.z<6)for(const p of m.ps)if(!p.gk&&p.s!=='down'&&dist(p,it)<14&&it.l>0){it.l=0;take(m,p,it.k)}}m.items=m.items.filter(i=>i.l>0);
 if(!m.cat&&!m.catDone&&m.t/m.len>m.catAt){m.catDone=1;const s=pick([1,-1]);m.cat={x:s>0?-40:W+40,y:rnd(60,H-60),d:s,an:0,hit:0,l:9};say(m,'cat');sfx('cat')}
 const c=m.cat;if(c){c.l-=dt;c.hit-=dt;c.an+=dt*10;let vx=c.d*95,vy=Math.sin(c.an*.3)*30;if(c.l>3&&!b.sup&&!(b.own&&b.own.gk)&&c.hit<=0){const d=dist(c,b)||1;if(d<190){vx=(b.x-c.x)/d*118;vy=(b.y-c.y)/d*118}if(d<11&&b.z<14){c.hit=1.6;if(b.own){const p=b.own;loose(m,p)}const a=rnd(6.28);b.vx=Math.cos(a)*230;b.vy=Math.sin(a)*170;b.vz=90;b.shotBy=null;m.passTo=null;pop(m,'MİYAV!',c.x,c.y-20,'#ffd23f');sfx('cat');m.shake=2}}
  c.x+=vx*dt;c.y+=vy*dt;c.f=vx>0?1:-1;if(c.x<-60||c.x>W+60)m.cat=null}}
function take(m,p,k){m.stat.it[p.t]++;sfx('item');m.ev.push({say:p.n+': '+ITEMS[k][2]});pop(m,ITEMS[k][1].toLocaleUpperCase('tr')+'!',p.x,p.y-34,'#ffd23f');part(m,16,p.x,p.y,8,[ITEMS[k][0],'#fff'],90);
 if(k==='turbo')mates(m,p.t).forEach(q=>q.turbo=6);if(k==='dev')p.dev=8;if(k==='acil')addM(m,p.t,1);if(k==='buz'){foes(m,p.t).forEach(q=>{if(!q.gk){if(m.ball.own===q)loose(m,q);q.s='ice';q.st=2;q.chg=false}});sfx('ice')}}

// Görüntü karesi (canlı çizim ve tekrar aynı veriyi kullanır)
function snap(m){const b=m.ball;return{b:{x:b.x,y:b.y,z:b.z,an:b.an,s:b.sup&&b.sup.k,u:b.sup?b.sup.u:0,tr:b.trail.slice(-9),fast:b.perf&&b.shotT<1&&!b.own},cat:m.cat&&{...m.cat},ps:m.ps.map(p=>{let img,fl=1,mv=hyp(p.vx,p.vy)>9,fr=mv&&p.s==='run'?(p.an|0)%4:0;const side=Math.abs(p.fx)>=Math.abs(p.fy)*.9;const k=side?'s':p.fy>0?'d':'u';if(side)fl=p.fx<0?-1:1;
 if(p.s==='slide'||p.s==='get'){img=p.spr.slide;fl=p.fx<0?-1:1}else if(p.s==='down')img=p.spr.down;else if(p.s==='cele')img=p.spr.d3;else if(p.s==='dive'){img=p.spr.s3}else img=p.spr[k][fr];
 return{x:p.x,y:p.y,z:p.z,img,fl,s:p.dev>0?1.7:1,ice:p.s==='ice',tb:p.turbo>0,dz:p.s==='down'}})}}
function rec(m){if(m.o.demo)return;m.hist.push(snap(m));m.sinceG=m.st==='goal'?(m.sinceG||0)+1:0;if(m.hist.length>480)m.hist.shift()}

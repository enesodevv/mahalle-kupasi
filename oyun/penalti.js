// Penaltı modu: beş atış, eşitlikte seri. Tek tuşla vurulur, yön seçerek kurtarılır.
const SPX=W-70,PLV=[{read:.08,tell:.6,sp:88},{read:.2,tell:.5,sp:98},{read:.36,tell:.42,sp:110}];
function penNew(){return{turn:0,sc:[[],[]],ph:'set',t:0,aim:0,pw:0,of:rnd(6),sv:0,btn:null}}
function penPlace(m){const P=pen,b=m.ball,k=P.turn,no=P.sc[k].length,sh=m.ps[k*5+4-(no%4)],kp=m.ps[(1-k)*5];P.sh=sh;P.kp=kp;P.ph='set';P.t=0;P.dv=null;P.early=null;P.wait=rnd(1.1,2);P.res='';P.saw=0;P.aim=P.pw=0;let i=0;
 for(const p of m.ps){p.s='run';p.st=0;p.vx=p.vy=p.z=0;p.fx=1;p.fy=0;p.an=0;if(p!==sh&&p!==kp){p.x=W-205+(p.gk?-14:0);p.y=MID-84+i*24;i++}}
 sh.x=SPX-30;sh.y=MID+6;kp.x=W-7;kp.y=MID;kp.fx=-1;Object.assign(b,{x:SPX,y:MID,z:0,vx:0,vy:0,vz:0,own:null,sup:null,trail:[],perf:false,shotT:9,an:0});penUi()}
const penHud=()=>{$('dots').innerHTML=[0,1].map(t=>`<div>${Array.from({length:Math.max(5,pen.sc[0].length,pen.sc[1].length)},(_,i)=>`<i class="${pen.sc[t][i]===undefined?'':pen.sc[t][i]?'g':'x'}"></i>`).join('')}</div>`).join('')};
function penUi(){const P=pen,me=P.turn===0;$('penb').innerHTML=me?'<button class="hot" data-p="hit">Vur</button>':'<button data-p="up">Yukarı atla</button><button data-p="mid">Ortada kal</button><button data-p="down">Aşağı atla</button>';$('say').textContent=me?'Önce köşeyi seç, sonra gücü. İkisi de tek dokunuş.':'Vurucunun baktığı köşeyi kolla. Erken atlarsan seni görür!';sayT=5;penHud()}
$('penb').addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(b&&pen){e.preventDefault();audioOn();pen.btn=b.dataset.p}});
$('penb').addEventListener('click',e=>{const b=e.target.closest('button');if(b&&pen&&e.detail===0)pen.btn=b.dataset.p});
const DY={up:-31,mid:0,down:31};
function penDive(p,to,sp){if(pen.dv)return;pen.dv={to:clamp(to,MID-GH+4,MID+GH-4),sp,t:0};if(Math.abs(to-MID)>10){p.s='dive';p.st=9}sfx('slide')}
function penTick(m,dt){const P=pen,I=readInput()[0],b=m.ball,L=PLV[m.o.lvl??1],kp=P.kp,sh=P.sh,me=P.turn===0;m.time+=dt;m.shake=Math.max(0,m.shake-dt*18);m.net[1]*=.95;m.exc+=((P.ph==='res'?1:.5)-m.exc)*dt*2;fxStep(m,dt);if(m.stop>0){m.stop-=dt;P.btn=null;return}P.t+=dt;b.shotT+=dt;
 let hit=I.shootP||I.passP||P.btn==='hit',dir=P.btn&&DY[P.btn]!==undefined?P.btn:I.y<-.5?'up':I.y>.5?'down':hit?'mid':null;P.btn=null;
 if(P.dv){const d=P.dv,q=d.to-kp.y;d.t+=dt;kp.y+=Math.sign(q)*Math.min(Math.abs(q),d.sp*dt);if(kp.s==='dive')kp.z=Math.sin(clamp(d.t/.6,0,1)*3.14)*9;if(d.t>.65&&kp.s==='dive'){kp.s='down';kp.z=0}}
 else if(P.ph!=='res'){kp.y=MID+Math.sin(m.time*4)*3;kp.an+=dt*5}
 if(P.ph==='set'){if(P.t>.6){P.ph=me?'aim':'wait';P.t=0;sfx('whistle')}}
 else if(P.ph==='aim'){P.aim=Math.sin(P.t*2.5+P.of)*(GH+5);if(hit){P.ph='pow';P.t=0;sfx('ui')}}
 else if(P.ph==='pow'){P.pw=.5-.5*Math.cos(P.t*4.4);if(hit){P.ph='go';P.t=0;sfx('ui')}}
 else if(P.ph==='wait'){if(!P.ty){const r=Math.random();P.ty=r<.4?'up':r<.8?'down':'mid';P.look=Math.random()<L.tell?P.ty:pick(['up','down','mid'])}P.saw=P.t>.45&&P.t<.85?1:0;if(dir){P.early=dir;penDive(kp,MID+DY[dir],150);if(Math.random()<.85)P.ty=dir==='up'?'down':dir==='down'?'up':pick(['up','down'])}if(P.t>P.wait||P.early&&P.t>.5){P.ph='go';P.t=0;P.saw=0}}
 if(P.ph==='go'){if(!me&&dir)penDive(kp,MID+DY[dir],150);const u=clamp(P.t/.38,0,1);sh.x=SPX-30+u*22;sh.y=MID+6-u*5;sh.vx=60;sh.an+=dt*13;if(u>=1)penKick(m,L)}
 else if(P.ph==='fly'){if(!me&&dir)penDive(kp,MID+DY[dir],150);sh.vx*=.9;P.u+=dt/P.T;b.trail.push([b.x,b.y,b.z]);if(b.trail.length>12)b.trail.shift();b.an+=dt*20;b.x=SPX+(W-SPX)*P.u;b.y=MID+(P.y1-MID)*P.u;b.z=P.z1*P.u+Math.sin(Math.PI*Math.min(1,P.u))*5;
  if(me&&!P.dv&&P.u>.12){const rd=P.pw<.38||Math.random()<L.read*(P.gr?.75:1);penDive(kp,rd?P.y1+rnd(-7,7):MID+DY[pick(['up','mid','down'])],L.sp*(P.pw<.38?1.3:1))}
  if(P.u>=1)penJudge(m)}
 else if(P.ph==='res'){b.x+=b.vx*dt;b.y+=b.vy*dt;b.z=Math.max(0,b.z+b.vz*dt);b.vz-=G*dt;if(b.z<=0){b.vz*=-.5;b.vx*=.96;b.vy*=.96}if(P.res==='gol'){b.x=Math.min(b.x,W+19);b.y=clamp(b.y,MID-GH+4,MID+GH-4);sh.s='cele';sh.an+=dt*9;sh.z=Math.abs(Math.sin(sh.an))*7}
  if(P.t>1.6){if(P.done){m.st='over';pen.fin=1;penEnd(m);return}P.turn=1-P.turn;P.ty=null;penPlace(m)}}}
function penKick(m,L){const P=pen,me=P.turn===0,b=m.ball,sh=P.sh;P.ph='fly';P.u=0;b.shotT=0;const er=(6-sh.at.sht)*(sh.tr==='topcu'?.5:1.3);
 if(me){P.gr=P.pw>.62&&P.pw<.86;P.y1=MID+P.aim+rnd(-1,1)*(P.gr?1:er);P.z1=P.pw>.94?GZ+14:5+P.pw*15;P.T=.72-.36*P.pw}
 else{P.gr=Math.random()<.3;P.y1=MID+DY[P.ty]*rnd(.85,1.32)+(P.ty==='mid'?rnd(-7,7):0);P.z1=rnd(3,20);P.T=rnd(.46,.56)-(m.o.lvl??1)*.04;if(Math.random()<.07){if(Math.random()<.5)P.z1=GZ+16;else P.y1=MID+(P.y1<MID?-1:1)*(GH+rnd(-1,12))}}
 b.perf=P.gr;sfx('kick',1);part(m,6,b.x,b.y,2,[m.we.g1,'#fff'],50);if(me&&P.gr){pop(m,'MÜKEMMEL!',sh.x,sh.y-34,'#7be0b0');sfx('perf')}}
function penJudge(m){const P=pen,b=m.ball,kp=P.kp,k=P.turn,o=Math.abs(P.y1-MID);P.ph='res';P.t=0;let ok=0;
 const reach=12+(kp.tr==='kol'?4:0)+(kp.tr==='refleks'?2:0)-(P.gr?4:0);
 if(P.z1>GZ){P.res='aut';b.vx=170;b.vy=(P.y1-MID)*2;b.vz=40;say(m,'over');banner('AUT!');sfx('oh')}
 else if(o>GH-3&&o<GH+4){P.res='direk';b.vx=-130;b.vy=rnd(-80,80);b.vz=50;sfx('post');m.shake=5;say(m,'post');banner('DİREK!')}
 else if(o>=GH+4){P.res='aut';b.vx=150;b.vy=(P.y1-MID)*2;sfx('oh');say(m,'over');banner('AUT!')}
 else if(Math.abs(kp.y-P.y1)<reach){P.res='kurtardi';b.vx=-120;b.vy=rnd(-90,90);b.vz=80;m.shake=4;m.stop=.07;sfx('save');say(m,'save',kp.n);banner('KURTARDI!',kp.n);part(m,10,b.x,b.y,b.z,['#fff'],90);if(k===1)P.sv++}
 else{ok=1;P.res='gol';b.vx=130;b.vy=0;b.vz=0;m.net[1]=1;m.shake=6;m.stop=.08;m.exc=1.6;sfx('goal');say(m,'goal',P.sh.n);banner('GOOOL!',P.sh.n);part(m,50,b.x,b.y,18,[m.kits[k].a,m.kits[k].b,'#fff','#ffd23f'],160,1.5)}
 P.sc[k].push(ok);m.score=P.sc.map(s=>s.reduce((a,c)=>a+c,0));penHud();
 const[a,c]=m.score,na=P.sc[0].length,nc=P.sc[1].length;P.done=na<=5&&nc<=5?a>c+Math.max(0,5-nc)||c>a+Math.max(0,5-na)||(na===5&&nc===5&&a!==c):na===nc&&a!==c}
function penDraw(g,m){const P=pen,X=W+1;if(P.ph==='aim'||P.ph==='pow'||(P.ph==='go'&&P.turn===0)){const y=Math.round(MID+P.aim-9),bad=Math.abs(P.aim)>GH-4;g.fillStyle=INK;g.fillRect(X-9,y-9,19,19);g.fillStyle=bad?'#e0302e':'#ffd23f';g.fillRect(X-7,y-7,15,15);g.fillStyle=INK;g.fillRect(X-4,y-4,9,9);g.fillStyle='#fff';g.fillRect(X-1,y-1,3,3)}
 if(P.ph==='pow'||(P.ph==='go'&&P.turn===0)){const x=SPX-52,y=MID-26;g.fillStyle=INK;g.fillRect(x-2,y-2,12,56);g.fillStyle='#54305f';g.fillRect(x,y,8,52);g.fillStyle='#7be0b0';g.fillRect(x,y+52*.14|0,8,52*.24|0);g.fillStyle='#e0302e';g.fillRect(x,y,8,3);g.fillStyle='#fff';g.fillRect(x-3,Math.round(y+50-P.pw*50),14,3)}
 if(P.saw){const d=DY[P.look],x=Math.round(P.sh.x),y=Math.round(P.sh.y-44);g.fillStyle=INK;g.fillRect(x-12,y-11,25,20);g.fillStyle='#fff';g.fillRect(x-10,y-9,10,16);g.fillRect(x+1,y-9,10,16);g.fillStyle=INK;g.fillRect(x+4,y-3+Math.sign(d)*5,5,5);g.fillRect(x-7,y-3+Math.sign(d)*5,5,5)}}
acts.penGo=()=>{let b;do b=Math.random()*8|0;while(b===conf.team);play({a:conf.team,b,ctrl:[1,0],lvl:conf.lvl,kind:'pen'})};
function penEnd(m){const w=m.score[0]>m.score[1],best=store('pen')||0,sr=w?(store('penS')||0)+1:0;store('penS',sr);if(sr>best)store('pen',sr);const dg=dayAdd({psv:pen.sv,pwin:w?1:0});$('ban').textContent='';
 screen(`<h2>${w?'Seri senin!':'Bu sefer olmadı'}</h2><p>${esc(m.T[0].n)} - ${esc(m.T[1].n)}</p><div class="res">${m.score.join('-')}</div><p>${pen.sv} penaltı kurtardın.${sr>1?` Üst üste ${sr}. galibiyet!`:''}${Math.max(best,sr)>1?` Rekorun: ${Math.max(best,sr)}.`:''}</p>${dg}<div class="menu"><button class="hot" data-f data-do="penGo">Yeni seri</button><button data-do="home">Ana menü</button></div>`)}

// Kariyer modu: kadro, para, transfer, semtler
const KITS=[['#e0302e','#fff1d0','#4a1420','duz'],['#1f7fb8','#ffd23f','#1c3a6a','cizgi'],['#2f9e54','#fff1d0','#1c5a33','bant'],['#7b3fb5','#ffd23f','#2a1033','yarim'],['#f08a24','#2a1033','#2a1033','cizgi'],['#f7f4ea','#e0302e','#2a3550','bant']];
const BUY={curve:300,spin:300,ice:300,fake:600};
let cTab='mac',cNew={kit:0,sup:'curve',n:'Arsa Gücü'},cBuy=null,cReset=false,cMsg='';
const saveC=()=>store('car',car);
const newLook=()=>{const l=pick(LOOKS),s=pick(STY);return{skin:l[0],hair:l[1],style:s,must:Math.random()<.25,beard:Math.random()<.18,band:Math.random()<.12}};
function newPl(gk,lo,hi,tr){const s=()=>clamp(Math.round(rnd(lo,hi)),1,5);return{n:pick(NICK)+' '+pick(NAMES),gk,tr:tr||pick(gk?GTR:FTR),at:{spd:s(),sht:gk?1:s(),def:s()},lk:newLook()}}
const worth=p=>p.gk?60+(p.at.spd+p.at.def)*32:70+(p.at.spd+p.at.sht+p.at.def)*28;
const upCost=v=>v*45,supCost=()=>250*car.supLv;
function market(){const d=car.d+car.season*2;car.mk=[0,1,2].map(i=>newPl(i===2&&Math.random()<.6,1+d*.8,2.6+d*.85))}
const GOALS=[['3 gol at',m=>m.score[0]>=3],['En fazla 1 gol ye',m=>m.score[1]<=1],['Süper şutla gol at',m=>m.stat.sg[0]>0],['Vole ya da kafa golü at',m=>m.stat.vg[0]>0],['6 top kap',m=>m.stat.tk[0]>=6],['En az 2 farkla kazan',m=>m.score[0]-m.score[1]>=2]];
const prize=()=>Math.round((110+car.d*55+car.k*15+(car.k===3?120:0))*(1+car.season*.4)),bonus=()=>50+car.d*20;
// Rakip: güç, kariyer ilerledikçe artar
function rival(){const A=AREAS[car.d],x=A.t[car.k],q=(car.d*4+car.k)/15+car.season*.25,b=1+q*3.6,sd=car.d*4+car.k,at=[0,1,2,3,4].map(i=>{const f=k=>clamp(Math.round(b+((sd*7+i*5+k*3)%5-2)*.35+(car.k===3?.4:0)),1,5);return{spd:f(0),sht:f(1),def:f(2)}}),av=k=>at.reduce((s,a)=>s+a[k],0)/5;
 return{n:x[0],k:x[0].slice(0,3).toLocaleUpperCase('tr'),a:x[1],b:x[2],s:x[3],pat:x[4],sup:x[5],supLv:1,spd:av('spd'),sht:av('sht'),def:av('def'),at,pl:at.map((_,i)=>NICK[(sd*3+i*7)%20]+' '+NAMES[(sd*5+i*3)%20]),tr:at.map((_,i)=>i?FTR[(sd+i*3)%7]:GTR[sd%2]),looks:at.map((_,i)=>lookFor(sd,i)),
  lv:{spd:.8+q*.26,react:Math.max(.12,.5-q*.36),err:Math.max(8,31-q*22),slide:.25+q*1.15,keep:.8+q*.34}}}
const mine=()=>({n:car.n,k:car.n.replace(/\s/g,'').slice(0,3).toLocaleUpperCase('tr'),...car.kit,sup:car.sup,supLv:car.supLv,at:car.pl.map(p=>p.at),pl:car.pl.map(p=>p.n),tr:car.pl.map(p=>p.tr),looks:car.pl.map(p=>p.lk)});
const drawF=(kit,p)=>{document.querySelectorAll('[data-pl]').forEach(c=>{const[a,i]=c.dataset.pl.split(':'),q=a==='p'?car.pl[i]:a==='m'?car.mk[i]:null,k=a==='k'?kitOf(i):car.kit,s=spriteSet(k,q?{...q.lk,gk:q.gk}:lookFor(+i,4)).d[0],g=c.getContext('2d');c.width=20;c.height=24;g.drawImage(s,-2,-3)})};
const kitOf=i=>({a:KITS[i][0],b:KITS[i][1],s:KITS[i][2],pat:KITS[i][3]});

acts.career=()=>{if(!M||!M.o.demo)demo();cReset=false;cBuy=null;cMsg='';if(car){cTab='mac';hub()}else create()};
function keepName(){const i=$('tname');if(i)cNew.n=i.value}
function create(f){screen(`<h2>Takımını kur</h2><p>Sıfırdan başlıyorsun: beş çaylak, biraz para, dört semt.</p><p><label for="tname">Takımın adı</label><br><input id="tname" maxlength="16" autocomplete="off" value="${esc(cNew.n)}"></p>
 <p>Forma</p><div class="seg">${KITS.map((k,i)=>`<button class="kit ${i===cNew.kit?'on':''}" data-do="cKit:${i}" aria-label="Forma ${i+1}" aria-pressed="${i===cNew.kit}"><canvas data-pl="k:${i}"></canvas></button>`).join('')}</div>
 <p>Süper şut</p><div class="seg">${['curve','spin','ice'].map(k=>`<button class="${k===cNew.sup?'on':''}" data-do="cSup:${k}" aria-pressed="${k===cNew.sup}">${SUPS[k].n}</button>`).join('')}</div><p>${SUPS[cNew.sup].d}</p>
 <div class="menu"><button data-do="home">Geri</button><button class="hot" data-f data-do="cStart">Kariyere başla</button></div>`);drawF();if(f){const b=$('in').querySelector(`[data-do="${f}"]`);b&&b.focus({preventScroll:true})}}
acts.cKit=i=>{keepName();cNew.kit=+i;create('cKit:'+i)};acts.cSup=k=>{keepName();cNew.sup=k;create('cSup:'+k)};
acts.cStart=()=>{keepName();const t=[...FTR].sort(()=>Math.random()-.5);car={n:cNew.n.trim().slice(0,16)||'Arsa Gücü',kit:kitOf(cNew.kit),sup:cNew.sup,own:[cNew.sup],supLv:1,money:150+(day().purse||0),d:0,k:0,season:0,w:0,l:0,obj:0,pl:[newPl(true,1,2),...[0,1,2,3].map(i=>newPl(false,1,2,t[i]))]};{const g=day();g.purse=0;store('gun',g)}market();saveC();cTab='mac';hub()};

const bars=(p,i)=>[['spd','Hız'],p.gk?null:['sht','Şut'],['def',p.gk?'Refleks':'Savunma']].filter(Boolean).map(([k,n])=>`<div class="up"${i===undefined?' style="grid-template-columns:76px minmax(0,1fr)"':''}>${n}<div class="v" role="img" aria-label="${p.at[k]} / 5"><span style="width:${p.at[k]*20}%"></span></div>${i===undefined?'':p.at[k]>=5?'<span>En üst</span>':`<button data-do="cUp:${i}:${k}" ${car.money<upCost(p.at[k])?'disabled':''} aria-label="${n} geliştir, ${upCost(p.at[k])} lira">+ ${upCost(p.at[k])}</button>`}</div>`).join('');
const card=(p,src,i,ex)=>`<div class="pc"><canvas data-pl="${src}:${i}"></canvas><div><p>${esc(p.n)}${p.gk?' (kaleci)':''}</p><p>${tag(p.tr)}</p><p>${TRAITS[p.tr].d}</p></div><div>${src==='p'&&!cBuy?bars(p,i):bars(p)}${ex||''}</div></div>`;
function hub(f){const A=AREAS[car.d],R=rival(),st=(n,v)=>`<div class="st">${n}<div><span style="width:${v*20}%"></span></div></div>`;
 let h=`<div class="top"><strong>${esc(car.n)}</strong><span>${car.season?car.season+1+'. sezon, ':''}${car.w} galibiyet, ${car.l} yenilgi</span><b>${car.money} lira</b></div><div class="seg">${[['mac','Maç'],['kadro','Kadro'],['pazar','Transfer'],['sup','Süper şut']].map(([k,n])=>`<button data-do="cTab:${k}" class="${k===cTab?'on':''}" aria-pressed="${k===cTab}">${n}</button>`).join('')}</div>${cMsg?`<p class="pay" aria-live="polite">${esc(cMsg)}</p>`:''}`;
 if(cTab==='mac')h+=`<h2 style="margin-top:18px">${A.n}</h2><p>${A.d}</p><div class="road">${A.t.map((t,i)=>`<div class="${i<car.k?'ok':i===car.k?'now':''}">${t[0]}<span>${i<car.k?'Yenildi':i===3?'Patron':i===car.k?'Sıradaki':(i+1)+'. maç'}</span></div>`).join('')}</div>
  <div class="info"><div><strong>${R.n}</strong><br>Süper şutu: ${SUPS[R.sup].n}<br>Galibiyet: ${prize()} lira<br>Ek görev: ${GOALS[car.obj][0]} (+${bonus()} lira)${car.k===3&&!car.own.includes(A.win)?`<br>Yenersen açılır: ${SUPS[A.win].n}`:''}</div><div>${st('Hız',R.spd)}${st('Şut',R.sht)}${st('Savunma',R.def)}</div></div>`;
 if(cTab==='kadro')h+=`<div class="sq">${car.pl.map((p,i)=>card(p,'p',i)).join('')}</div>`;
 if(cTab==='pazar'){if(cBuy!==null){const n=car.mk[cBuy];h+=`<p>${esc(n.n)} geliyor. Kim gitsin? Gidenin yarı değeri sana kalır.</p><div class="sq">${car.pl.map((p,i)=>p.gk===n.gk?`<div class="pc"><canvas data-pl="p:${i}"></canvas><div><p>${esc(p.n)}</p><p>${tag(p.tr)}</p></div><div>${bars(p)}<button data-do="cSwap:${i}" ${car.money+(worth(p)>>1)<worth(n)?'disabled':''}>Gönder (+${worth(p)>>1})</button></div></div>`:'').join('')}</div><button data-do="cTab:pazar">Vazgeç</button>`}
  else h+=`<p>Liste her maçtan sonra yenilenir.</p><div class="sq">${car.mk.map((p,i)=>p?card(p,'m',i,`<button data-do="cBuy:${i}">Al, ${worth(p)} lira</button>`):'').join('')||'<p>Bugünlük bu kadar. Maçtan sonra yine gel.</p>'}</div>`}
 if(cTab==='sup')h+=`<div class="info" style="margin-top:16px"><div><strong>${SUPS[car.sup].n}, seviye ${car.supLv}</strong><br>Seviye arttıkça güç daha çabuk dolar, kaleci daha zor kurtarır.</div><div>${car.supLv>=4?'En üst seviyede':`<button data-do="cSl" ${car.money<supCost()?'disabled':''}>Geliştir, ${supCost()} lira</button>`}</div></div><div class="sq">${Object.keys(SUPS).map(k=>{const o=car.own.includes(k),A=AREAS.find(a=>a.win===k);return`<div class="pc" style="grid-template-columns:minmax(0,1fr)"><div><p style="color:var(--sun)">${SUPS[k].n}</p><p>${SUPS[k].d}</p></div><div>${k===car.sup?'Kullanılıyor':o?`<button data-do="cUse:${k}">Bunu kullan</button>`:BUY[k]?`<button data-do="cUse:${k}" ${car.money<BUY[k]?'disabled':''}>Satın al, ${BUY[k]} lira</button>`:`${A.t[3][0]} yenilince açılır`}</div></div>`}).join('')}</div>`;
 h+=`<div class="menu"><button data-do="home">Ana menü</button>${cTab==='mac'?`<button data-do="cDel">${cReset?'Emin misin? Hepsi silinir':'Baştan başla'}</button>`:''}<button class="hot" data-f data-do="carGo">Maça çık</button></div>`;
 const y=f?$('scr').scrollTop:0;screen(h);drawF();if(f){$('scr').scrollTop=y;const b=$('in').querySelector(`[data-do="${f}"]`);b&&!b.disabled&&b.focus({preventScroll:true})}}
acts.cTab=t=>{cTab=t;cBuy=null;cReset=false;cMsg='';hub('cTab:'+t)};
acts.cUp=(i,k)=>{const p=car.pl[i],c=upCost(p.at[k]);if(car.money<c||p.at[k]>=5)return;car.money-=c;p.at[k]++;cMsg=p.n+' gelişti!';saveC();sfx('item');hub('cUp:'+i+':'+k)};
acts.cBuy=i=>{cBuy=+i;cMsg='';hub()};
acts.cSwap=i=>{const o=car.pl[i],n=car.mk[cBuy],c=worth(n)-(worth(o)>>1);if(!n||car.money<c)return;car.money-=c;car.pl[i]=n;car.mk[cBuy]=null;cBuy=null;cMsg=n.n+' takımda!';saveC();sfx('item');hub()};
acts.cSl=()=>{const c=supCost();if(car.money<c||car.supLv>=4)return;car.money-=c;car.supLv++;cMsg='Süper şut güçlendi!';saveC();sfx('item');hub('cSl')};
acts.cUse=k=>{if(!car.own.includes(k)){if(!BUY[k]||car.money<BUY[k])return;car.money-=BUY[k];car.own.push(k)}car.sup=k;cMsg=SUPS[k].n+' hazır!';saveC();hub()};
acts.cDel=()=>{if(!cReset){cReset=true;return hub('cDel')}car=null;try{localStorage.removeItem('ll_car')}catch(e){}create()};
acts.carGo=()=>{const B=rival();play({A:mine(),B,ctrl:[1,0],lv:B.lv,kind:'car',we:WEATHER[AREAS[car.d].we]})};
acts.carHub=()=>{demo();cTab='mac';cMsg='';cReset=false;hub()};
acts.carShop=()=>{demo();cTab='kadro';cMsg='';cReset=false;hub()};
// Maç sonu: ödül, ilerleme, yeni pazar
function carEnd(m,win){const A=AREAS[car.d],L=[],gl=m.score[0]*10,ok=GOALS[car.obj][1](m);let sum=win?prize():35+car.d*15,ti=win?'Kazandın!':'Bu sefer olmadı';L.push((win?'Galibiyet ':'Katılım ')+sum);if(gl){L.push('Goller '+gl);sum+=gl}if(ok){L.push('Görev: '+GOALS[car.obj][0]+' '+bonus());sum+=bonus()}
 let nw='';if(win){car.w++;if(car.k===3){if(!car.own.includes(A.win)){car.own.push(A.win);nw=`<p class="lead">Yeni süper şut açıldı: ${SUPS[A.win].n}</p>`}
   car.k=0;if(car.d===3){car.d=0;car.season++;ti='Mahallenin kralı sensin!';nw+='<p>Yeni sezonda aynı semtler, çok daha sert rakipler.</p>'}else{car.d++;ti=A.n+' senin!';nw+=`<p>Sıradaki semt: ${AREAS[car.d].n}</p>`}}else car.k++}else car.l++;
 car.money+=sum;car.obj=Math.random()*GOALS.length|0;market();saveC();
 return{ti,ex:`${nw}<p class="pay">+${sum} lira (${L.join(', ')})</p>`,btn:`<button data-do="carShop">Kadroyu geliştir</button><button class="hot" data-f data-do="carHub">Devam</button>`}}

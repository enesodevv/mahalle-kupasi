// Günlük görevler: herkese aynı üç görev, gece yarısı yenilenir. Ödül kariyer kasasına gider.
const DAYS=[[['gol',4,'4 gol at'],['win',1,'1 maç kazan'],['tk',10,'10 top kap'],['it',3,'Gökten inen 3 kutuyu kap']],
[['pg',2,'Mükemmel şutla 2 gol at'],['sg',2,'Süper şutla 2 gol at'],['win',3,'3 maç kazan'],['psv',3,'Penaltıda 3 kurtarış yap'],['pwin',1,'Bir penaltı serisi kazan']],
[['vg',1,'Vole, kafa ya da röveşatayla gol at'],['cs',1,'Gol yemeden maç kazan'],['cb',1,'Geri düştüğün maçı kazan'],['w3',1,'Bir maçı 3 farkla kazan']]];
const DPAY=[60,100,150],dkey=(o=0)=>{const d=new Date();d.setDate(d.getDate()+o);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
function day(){const k=dkey();let g=fixDay(store('gun'));if(g.k!==k){let h=7;for(const c of k)h=(h*31+c.charCodeAt(0))%100003;const s=g.last===dkey(-1)?g.s||0:0;g={k,p:[0,0,0],ix:DAYS.map((a,i)=>(h>>(i*3))%a.length),s,last:g.last,purse:g.purse||0};store('gun',g)}return g}
const dTask=(g,i)=>DAYS[i][g.ix[i]],dDone=g=>[0,1,2].filter(i=>g.p[i]>=dTask(g,i)[1]).length;
function dPay(g,n){if(car){car.money+=n;store('car',car)}else g.purse+=n}
// c: bu maçtaki sayılar. Değişen görevleri HTML olarak döndürür.
function dayAdd(c){const g=day(),b=dDone(g),L=[];for(let i=0;i<3;i++){const[t,n,tx]=dTask(g,i),v=c[t]||0;if(!v||g.p[i]>=n)continue;g.p[i]=Math.min(n,g.p[i]+v);if(g.p[i]>=n){dPay(g,DPAY[i]);L.push(`Günlük görev tamam: ${tx} (+${DPAY[i]} lira)`)}else L.push(`Günlük görev: ${tx}, ${g.p[i]}/${n}`)}
 if(b<3&&dDone(g)===3){g.s=g.last===dkey(-1)?g.s+1:1;g.last=g.k;const n=100+Math.min(g.s-1,5)*20;dPay(g,n);L.push(`Üç görev de bitti! ${g.s} günlük seri (+${n} lira)`)}
 store('gun',g);return L.map(x=>`<p class="pay">${x}</p>`).join('')}
const matchDay=(m,w)=>{const s=m.stat;return dayAdd({gol:m.score[0],win:w?1:0,tk:s.tk[0],it:s.it[0],pg:s.pg[0],sg:s.sg[0],vg:s.vg[0],cs:w&&!m.score[1]?1:0,cb:w&&m.behind?1:0,w3:m.score[0]-m.score[1]>=3?1:0})};
acts.daily=()=>{const g=day();if(!M||!M.o.demo)demo();screen(`<h2>Günlük görevler</h2><div class="sq day">${[0,1,2].map(i=>{const[,n,tx]=dTask(g,i),p=g.p[i];return`<div class="info"><strong>${tx}</strong><div class="st" style="grid-template-columns:52px minmax(0,1fr)">${p}/${n}<div><span style="width:${p/n*100}%"></span></div></div><div>${p>=n?'Tamamlandı':DPAY[i]+' lira'}</div></div>`}).join('')}</div><p>Üçünü de bitirirsen bonus alırsın, her gün bitirdikçe seri büyür.${g.s&&(g.last===g.k||g.last===dkey(-1))?` Serin: ${g.s} gün.`:''}</p><p>${car?'Ödüller kariyer kasana gider.':`Ödüller birikir, kariyere başlayınca senin olur.${g.purse?` Biriken: ${g.purse} lira.`:''}`} 2 kişilik maçlar sayılmaz. Görevler gece yarısı yenilenir.</p><div class="menu"><button data-f data-do="home">Ana menü</button></div>`)};

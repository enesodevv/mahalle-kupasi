// Tarayıcıdaki kayıtları açılışta denetler: bozuk ya da kurcalanmış veri oyunu çökertemez.
const isN=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b,num=(v,a,b,d)=>Number.isFinite(v)?clamp(Math.round(v),a,b):d,has=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k),HEX=/^#[0-9a-f]{6}$/i,txt=(v,n,d)=>typeof v==='string'&&v.trim()?v.trim().slice(0,n):d;
const PATS=['duz','cizgi','bant','yarim'];
function fixPl(p,gk){if(!p||typeof p!=='object'||!p.at||!p.lk||!HEX.test(p.lk.skin)||!HEX.test(p.lk.hair))return null;const l=p.lk,g=gk===undefined?!!p.gk:gk;
 return{n:txt(p.n,30,'İsimsiz'),gk:g,tr:(g?GTR:FTR).includes(p.tr)?p.tr:(g?GTR:FTR)[0],at:{spd:num(p.at.spd,1,5,1),sht:num(p.at.sht,1,5,1),def:num(p.at.def,1,5,1)},lk:{skin:l.skin,hair:l.hair,style:STY.includes(l.style)?l.style:'kisa',must:!!l.must,beard:!!l.beard,band:!!l.band}}}
function fixCar(c){if(!c||typeof c!=='object'||!Array.isArray(c.pl)||c.pl.length!==5||!c.kit)return null;const pl=c.pl.map((p,i)=>fixPl(p,i===0)),k=c.kit;if(pl.includes(null)||![k.a,k.b,k.s].every(x=>HEX.test(x)))return null;
 const own=[...new Set(Array.isArray(c.own)?c.own.filter(x=>has(SUPS,x)):[])];if(!own.length)own.push('curve');
 return{n:txt(c.n,16,'Arsa Gücü'),kit:{a:k.a,b:k.b,s:k.s,pat:PATS.includes(k.pat)?k.pat:'duz'},sup:own.includes(c.sup)?c.sup:own[0],own,supLv:num(c.supLv,1,4,1),money:num(c.money,0,999999,0),d:num(c.d,0,3,0),k:num(c.k,0,3,0),season:num(c.season,0,99,0),w:num(c.w,0,99999,0),l:num(c.l,0,99999,0),obj:num(c.obj,0,GOALS.length-1,0),pl,mk:(Array.isArray(c.mk)?c.mk.slice(0,3):[]).map(p=>fixPl(p))}}
function fixCup(c){if(!c||!isN(c.me,0,7)||!isN(c.r,0,2)||!Array.isArray(c.rs)||c.rs.length<=c.r)return null;
 const ok=c.rs.slice(0,3).every((r,i)=>Array.isArray(r)&&r.length===[4,2,1][i]&&r.every(x=>Array.isArray(x)&&isN(x[0],0,7)&&isN(x[1],0,7)&&(!x[2]||Array.isArray(x[2])&&isN(x[2][0],0,99)&&isN(x[2][1],0,99))));
 if(!ok||!c.rs[c.r][0].slice(0,2).includes(c.me))return null;return{me:c.me,lvl:num(c.lvl,0,2,1),r:c.r,done:c.done?1:0,rs:c.rs.slice(0,3).map(r=>r.map(x=>x[2]?[x[0],x[1],[x[2][0],x[2][1]]]:[x[0],x[1]]))}}
function fixDay(g){if(!g||typeof g!=='object')return{};const D=/^\d{4}-\d{1,2}-\d{1,2}$/,o={s:num(g.s,0,9999,0),purse:num(g.purse,0,99999,0)};if(D.test(g.last))o.last=g.last;
 if(D.test(g.k)&&Array.isArray(g.ix)&&Array.isArray(g.p)&&[0,1,2].every(i=>isN(g.ix[i],0,DAYS[i].length-1))){o.k=g.k;o.ix=g.ix.slice(0,3);o.p=[0,1,2].map(i=>num(g.p[i],0,DAYS[i][g.ix[i]][1],0))}return o}
function loadAll(){const f=(k,fn)=>{const v=store(k);if(v===null||v===undefined)return null;let r=null;try{r=fn(v)}catch(e){}if(r===null){store(k+'_bozuk',v);try{localStorage.removeItem('ll_'+k)}catch(e){}}return r};
 const c=store('conf')||{};conf={team:num(c.team,0,7,0),team2:num(c.team2,0,7,1),lvl:num(c.lvl,0,2,1)};car=f('car',fixCar);cup=f('cup',fixCup);wins=num(store('wins'),0,9999,0);for(const k of['pen','penS'])store(k,num(store(k),0,9999,0))}

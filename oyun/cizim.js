// Pixel çizim: sprite üretimi, saha, tribün
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.imageSmoothingEnabled=false;return[c,g]};
const INK='#2a1033';
const shade=(hex,f)=>{const n=parseInt(hex.slice(1),16);return'#'+[n>>16,n>>8&255,n&255].map(v=>clamp(Math.round(v*f),0,255).toString(16).padStart(2,'0')).join('')};
function outline(c,col=INK){const[o,g]=mk(c.width,c.height);const s=c.getContext('2d').getImageData(0,0,c.width,c.height).data,w=c.width,h=c.height;g.fillStyle=col;
 const on=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&s[(y*w+x)*4+3]>0;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(!on(x,y)&&(on(x-1,y)||on(x+1,y)||on(x,y-1)||on(x,y+1)))g.fillRect(x,y,1,1);
 g.drawImage(c,0,0);return o}
// Tek kare oyuncu. dir: s(yan) d(ön) u(arka); pose: 0 durma,1-2 koşu,3 sevinç,4 kayma
function figure(kit,look,dir,pose){
 const[c,g]=mk(24,28),r=(col,x,y,w=1,h=1)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
 const sk=look.skin,sd=shade(sk,.8),hr=look.hair,A=kit.a,B=kit.b,S=kit.s;
 const shirt=(x,y,w,h)=>{r(A,x,y,w,h);
  if(kit.pat==='cizgi')for(let i=1;i<w;i+=3)r(B,x+i,y,1,h);
  if(kit.pat==='bant')r(B,x,y+2,w,2);
  if(kit.pat==='yarim')r(B,x+(w>>1),y,w-(w>>1),h);
  r('#2a103333',x,y+h-1,w,1)};
 const leg=(x,y,h)=>{r(sk,x,y,2,h-2);r(B,x,y+h-3,2,1);r('#241a2e',x,y+h-2,dir==='s'?3:2,2)};
 if(pose===4){ // kayarak müdahale (sağa)
  r(sk,14,20,5,2);r('#241a2e',19,19,3,3);r(S,11,19,4,4);r(sk,12,23,4,2);r('#241a2e',16,23,3,2);
  shirt(5,16,7,6);r(sk,3,20,2,4);head(1,8);return outline(c)}
 const y0=pose===1||pose===2?1:0;
 if(dir==='s'){
  if(pose===1){leg(13,20,5);r(sk,6,20,3,2);r('#241a2e',4,20,2,3)}
  else if(pose===2){leg(8,20,6);leg(12,19,5)}
  else{leg(9,20,6);leg(12,20,6)}
 }else{ if(pose===1){leg(9,20,6);leg(13,20,4)}else if(pose===2){leg(9,20,4);leg(13,20,6)}else{leg(9,20,6);leg(13,20,6)} }
 r(S,9,18-y0,6,3);
 shirt(8,12-y0,8,6);
 const gl=look.gk?'#ffffff':sk;
 if(pose===3){r(A,6,10,2,4);r(A,16,10,2,4);r(gl,5,6,2,4);r(gl,17,6,2,4)}
 else if(dir==='s'){const s=pose===1?2:pose===2?-2:0;r(A,11,13-y0,2,3);r(gl,11+s,16-y0,2,2)}
 else{const s=pose===1?1:pose===2?-1:0;r(A,6,12-y0,2,3);r(A,16,12-y0,2,3);r(gl,6,15-y0+s,2,2);r(gl,16,15-y0-s,2,2)}
 head(7,3-y0);
 function head(x,y){
  r(sk,x,y+1,10,8);r(sk,x+1,y,8,10);r(sd,x+1,y+9,8,1);
  const D=pose===4?'s':dir,h=look.style;
  if(D==='u'){if(h!=='kel'){r(hr,x,y,10,7);r(hr,x+1,y-1,8,1)}if(h==='uzun')r(hr,x,y,10,10)}
  else if(D==='s'){
   r(INK,x+7,y+4,1,2);r(sd,x+3,y+5,1,2);
   if(h!=='kel'){r(hr,x,y,9,3);r(hr,x+1,y-1,7,1);r(hr,x,y+3,3,3)}
   if(h==='uzun')r(hr,x-1,y+2,3,8);
   if(look.must)r(hr,x+6,y+7,4,1);if(look.beard)r(hr,x+4,y+7,6,3)
  }else{
   r(INK,x+2,y+4,1,2);r(INK,x+7,y+4,1,2);
   if(h!=='kel'){r(hr,x,y,10,3);r(hr,x+1,y-1,8,1);r(hr,x,y+3,1,2);r(hr,x+9,y+3,1,2)}
   if(h==='uzun'){r(hr,x-1,y+2,2,8);r(hr,x+9,y+2,2,8)}
   if(look.must)r(hr,x+2,y+7,6,1);if(look.beard){r(hr,x,y+7,10,3);r('#c2505a',x+4,y+7,2,1)}
  }
  if(h==='afro'){r(hr,x-1,y-2,12,4);r(hr,x,y-3,10,1);r(hr,x-2,y,3,5);if(D!=='s')r(hr,x+9,y,3,5)}
  if(h==='ibik'){r(sk,x,y,10,2);r(hr,x+3,y-3,4,5)}
  if(h==='topuz')r(hr,x+3,y-3,4,3);
  if(look.band)r('#fff',x,y+2,10,1);
 }
 return outline(c)}
const STY=['kisa','afro','uzun','ibik','topuz','kel'];
const LOOKS=[['#f2c08e','#4a2a1a'],['#d99a66','#241a2e'],['#8a5434','#241a2e'],['#f6cfa6','#d9822b'],['#c68552','#5a2e18'],['#f2c08e','#e8c04a']];
function lookFor(ti,i){const l=LOOKS[(ti*2+i*5+1)%6],s=STY[(ti*3+i*5)%6];return{skin:l[0],hair:l[1],style:i?s:'kisa',must:(ti+i)%3===0||s==='kel',beard:(ti*2+i)%5===1,band:(ti+i*2)%7===0,gk:i===0}}
function spriteSet(kit,look){
 if(look.gk)kit={a:kit.gk||'#33d1c6',b:'#1d6f86',s:'#1d3a56',pat:'duz'};
 const o={};for(const d of'sdu'){o[d]=[0,1,0,2].map(p=>figure(kit,look,d,p));o[d+3]=figure(kit,look,d,3)}
 o.slide=figure(kit,look,'s',4);const[c,g]=mk(28,28);g.translate(14,20);g.rotate(-Math.PI/2);g.drawImage(o.s3,-12,-14);o.down=c;return o}
// Eşikli pixel yazı
const TX={};
function ptext(s,col,sz=8,ol=INK){const k=s+col+sz+ol;if(TX[k])return TX[k];
 const f=sz+"px 'Press Start 2P',monospace";let[c,g]=mk(4,4);g.font=f;const w=Math.ceil(g.measureText(s).width)+6;[c,g]=mk(w,sz*2);
 g.font=f;g.textBaseline='alphabetic';g.fillStyle=col;g.fillText(s,3,sz+5);const d=g.getImageData(0,0,w,sz*2);for(let i=3;i<d.data.length;i+=4)d.data[i]=d.data[i]>110?255:0;g.putImageData(d,0,0);
 return TX[k]=ol?outline(c,ol):c}
function pline(g,x0,y0,x1,y1,t=1){const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0))||1;for(let i=0;i<=n;i++)g.fillRect(Math.round(x0+(x1-x0)*i/n),Math.round(y0+(y1-y0)*i/n),t,t)}
const FW=W+SIDE*2,FH=H+TOP+BOT;
function zemin(g,we){const B=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x|0,y|0,w,h)};
 if(we.kind==='okul'){for(let i=0;i<15;i++){let x=rnd(W),y=rnd(H);for(let k=0;k<16;k++){B('#74758c',x,y,2,1);x+=rnd(-1,3);y+=rnd(-2,2)}}
  const C=['#ff8fc0','#ffd23f','#8fe3ff','#7be0b0'];for(const[X,Y]of[[150,300],[470,34]])[[0,0],[1,0],[2,-.5],[2,.5],[3,0],[4,-.5],[4,.5]].forEach(([a,b],i)=>{const x=X+a*15,y=Y+b*15;B(C[i%4],x,y,14,14);B(we.g1,x+2,y+2,10,10);B(C[i%4],x+6,y+4,2,6)});
  for(const X of[W/2-104,W/2+100])B('#ffd23f88',X,0,3,H)}
 if(we.kind==='arsa'){for(let i=0;i<26;i++){const x=rnd(-20,W),y=rnd(-10,H),w=rnd(18,56)|0,c=pick(['#9c6f42','#a77848','#c79a68']);B(c,x,y,w,9);B(c,x+4,y-3,w-9,15)}
  for(let i=0;i<9;i++){const x=rnd(20,W-60),y=rnd(14,H-20),w=rnd(18,42)|0;B('#6e4a2c',x,y,w,7);B('#6e4a2c',x+3,y-2,w-7,11);B('#8fb6bd',x+4,y,w-10,4);B('#d5edf0',x+6,y,5,1)}
  for(let i=0;i<130;i++){const x=rnd(-24,W+22),y=rnd(-12,H+10);if(i%3){const c=pick(['#5f8f3a','#76a848']);B(c,x,y,1,4);B(c,x+2,y-2,1,6);B(c,x+4,y+1,1,3)}else{B('#7d6a5a',x,y,4,3);B('#a8978a',x,y,3,1)}}}
 if(we.kind==='hali'){for(let i=0;i<4200;i++)B(pick(['#1b1230','#249049','#3cc270']),rnd(-26,W+26),rnd(-14,H+14),1,1);B('#ffffff30',W/2-1,0,2,H)}}
function buildField(we,ta,tb){
 const[c,g]=mk(FW,FH);g.fillStyle=we.out;g.fillRect(0,0,FW,FH);g.translate(SIDE,TOP);
 g.fillStyle=we.g2;g.fillRect(-26,-14,W+52,H+28);
 for(let i=0;i<10;i++){g.fillStyle=i&1?we.g1:we.g2;g.fillRect(i*64,-14,64,H+28)}
 for(let i=0;i<2600;i++){g.fillStyle=pick([shade(we.g1,.9),shade(we.g1,1.07)]);const x=rnd(-26,W+26)|0,y=rnd(-14,H+14)|0;g.fillRect(x,y,1,2)}
 if(we.rain)for(let i=0;i<16;i++){const x=rnd(20,W-60)|0,y=rnd(20,H-20)|0,w=rnd(14,34)|0;g.fillStyle='#79b9c455';g.fillRect(x,y,w,4);g.fillRect(x+3,y-2,w-8,8)}
 zemin(g,we);
 g.fillStyle=we.ln;const box=(x,y,w,h)=>{g.fillRect(x,y,w,2);g.fillRect(x,y+h-2,w,2);g.fillRect(x,y,2,h);g.fillRect(x+w-2,y,2,h)};
 box(0,0,W,H);g.fillRect(W/2-1,0,2,H);
 const circ=(cx,cy,R,f=()=>1)=>{for(let a=0;a<720;a++){const x=cx+Math.cos(a*Math.PI/360)*R,y=cy+Math.sin(a*Math.PI/360)*R;if(f(x,y))g.fillRect(Math.round(x),Math.round(y),2,2)}};
 circ(W/2-1,MID,46);g.fillRect(W/2-3,MID-3,6,6);
 for(const s of[0,1]){const X=x=>s?W-x:x;box(s?W-92:0,MID-96,92,192);box(s?W-36:0,MID-62,36,124);g.fillRect(X(66)-2,MID-2,4,4);circ(X(66),MID,40,x=>s?x<W-92:x>90);circ(X(0),0,10,(x,y)=>x>0&&x<W-2&&y>0);circ(X(0),H,10,(x,y)=>x>0&&x<W-2&&y<H-2)}
 // reklam panoları
 const ads=['SAATLİ TAMİR','KİRALIK DAİRE','ANAHTARCI','USTA GELDİ','BERBER SALİH','OTO YIKAMA','VERESİYE YOK','HALI YIKAMA'];
 const cols=['#e0302e','#1f7fb8','#ffd23f','#7b3fb5','#fff1d0','#2f9e54'];
 for(const[y,h]of[[-30,16],[H+14,15]]){g.fillStyle=INK;g.fillRect(-SIDE,y-1,FW,h+2);let x=-SIDE,i=y<0?0:3;while(x<W+SIDE){const co=cols[i%6];g.fillStyle=co;g.fillRect(x,y,118,h);g.fillStyle='#ffffff44';g.fillRect(x,y,118,2);const t=ptext(ads[i%8],co==='#ffd23f'||co==='#fff1d0'?INK:'#fff',8,'');g.drawImage(t,x+59-(t.width>>1),y);x+=120;i++}}
 for(const x of[-SIDE,W+26]){g.fillStyle=INK;g.fillRect(x+(x<0?46:0),-14,2,H+28);g.fillStyle=x<0?ta.a:tb.a;g.fillRect(x+(x<0?0:2),-14,46,H+28);g.fillStyle='#0002';for(let y=-14;y<H+14;y+=12)g.fillRect(x+(x<0?0:2),y,46,2);
  for(let y=-6;y<H+8;y+=12)for(let k=0;k<4;k++){const px=x+(x<0?6:8)+k*10,l=pick(LOOKS);g.fillStyle=x<0?ta.b:tb.b;g.fillRect(px-1,y+4,6,5);g.fillStyle=l[0];g.fillRect(px,y,4,4);g.fillStyle=l[1];g.fillRect(px,y-1,4,2)}}
 return c}
function buildCrowd(ta,tb,we){ // 3 kare
 const ppl=[];for(let r=0;r<5;r++)for(let x=2+(r&1)*4;x<FW;x+=9){const l=pick(LOOKS),h=x<FW/2?ta:tb;ppl.push([x+rnd(2)|0,10+r*12,l[0],l[1],Math.random()<.62?pick([h.a,h.b]):pick(['#fff1d0','#4fb7ee','#f08a24','#7be0b0']),Math.random()*3|0,Math.random()<.12])}
 return[0,1,2].map(f=>{const[c,g]=mk(FW,TOP-30);g.fillStyle=we.night?'#1b1238':'#4b2a63';g.fillRect(0,0,FW,TOP);for(let r=0;r<6;r++){g.fillStyle=we.night?'#281a4c':'#5d3878';g.fillRect(0,18+r*12,FW,3)}
  for(const[x,y,s,h,t,p,fl]of ppl){const o=p===f?-2:0;g.fillStyle=t;g.fillRect(x-1,y+5+o,7,6);g.fillStyle=s;g.fillRect(x,y+o,5,5);g.fillStyle=h;g.fillRect(x,y-1+o,5,2);if(o){g.fillStyle=s;g.fillRect(x-2,y+2+o,1,4);g.fillRect(x+6,y+2+o,1,4)}if(fl){g.fillStyle='#fff1d0';g.fillRect(x+6,y-7,1,12);g.fillStyle=t;g.fillRect(x+7,y-7+(o?1:0),7,5)}}
  return c})}
function buildGoal(){const[c,g]=mk(34,GH*2+GZ+8);const y0=GZ+2,y1=GZ+2+GH*2,bx=6,fx=30; // sol kale; çizgi x=fx
 g.fillStyle='#ffffff30';for(let y=y0-GZ;y<=y1-GZ;y++)pline(g,bx,y+10,fx,y);
 g.fillStyle='#ffffff90';for(let y=y0-GZ;y<=y1-GZ;y+=5)pline(g,bx,y+10,fx,y);for(let x=bx;x<=fx;x+=5){const o=10*(fx-x)/(fx-bx);pline(g,x,y0-GZ+o,x,y1-GZ+o);pline(g,x,y1-GZ+o,x,y1)}
 for(let k=0;k<20;k+=5)pline(g,bx,y1-k,fx,y1-k*1.5);
 g.fillStyle='#c9c4d6';pline(g,bx,y1-20,bx,y1);
 g.fillStyle=INK;g.fillRect(fx-1,y0-GZ-1,5,GH*2+3);g.fillRect(fx-1,y1-GZ,5,GZ+3);g.fillStyle='#fff';g.fillRect(fx,y0-GZ,3,GH*2+1);g.fillRect(fx,y1-GZ,3,GZ+1);
 const[f,h]=mk(34,GZ+6);h.fillStyle=INK;h.fillRect(fx-1,0,5,GZ+3);h.fillStyle='#fff';h.fillRect(fx,1,3,GZ+1);return{near:c,far:f}}
const BALL=(()=>{const mkb=(r,f)=>{const s=r*2+3,[c,g]=mk(s,s),m=r+1;for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++)if(x*x+y*y<=r*r+1){g.fillStyle=(x+y>r*.7)?'#c8c4d8':'#fff';const u=(x+f*2+20)%5,v=(y+f+20)%4;if(u<2&&v<1.5)g.fillStyle='#3a2a4a';g.fillRect(m+x,m+y,1,1)}return outline(c)};return{s:[0,1,2,3].map(f=>mkb(3,f)),b:[0,1,2,3].map(f=>mkb(10,f))}})();
const CAT=[0,1].map(f=>{const[c,g]=mk(20,16),r=(q,x,y,w,h)=>{g.fillStyle=q;g.fillRect(x,y,w,h)};const o='#f08a24',d='#b85a12';r(o,4,6,10,5);r(d,6,6,1,3);r(d,9,6,1,3);r(o,12,3,6,6);r(o,12,1,2,2);r(o,16,1,2,2);r(INK,16,5,1,2);r('#fff',15,8,3,1);r(o,2,2+f,2,6);if(f){r(o,4,11,2,3);r(o,12,11,2,3)}else{r(o,6,11,2,3);r(o,10,11,2,3)}return outline(c)});
const ITEMS={turbo:['#ffd23f','Turbo','Takım turbo yedi!'],buz:['#8fe3ff','Buz','Rakip dondu kaldı!'],dev:['#e0302e','Dev','Bir anda dev gibi oldu!'],acil:['#7b3fb5','Süper','Süper güç doldu!']};
const BOX={};for(const k in ITEMS){const[c,g]=mk(18,18);g.fillStyle=ITEMS[k][0];g.fillRect(2,2,14,14);g.fillStyle='#ffffff66';g.fillRect(2,2,14,2);g.fillStyle=k==='turbo'||k==='buz'?INK:'#fff';
 const m={turbo:['..##','.##.','####','.##.','##..'],buz:['#.#.#','.###.','##.##','.###.','#.#.#'],dev:['..#..','.###.','#.#.#','..#..','..#..'],acil:['..#..','#####','.###.','##.##','.....']}[k];m.forEach((l,y)=>[...l].forEach((q,x)=>q==='#'&&g.fillRect(4+x*2,4+y*2,2,2)));BOX[k]=outline(c)}

// Takımlar, sabitler, yardımcılar
const W=640,H=360,MID=H/2,GH=46,GZ=30,TOP=104,BOT=46,SIDE=74;
const rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
const pick=a=>a[Math.random()*a.length|0];
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const hyp=Math.hypot;
const dist=(a,b)=>hyp(a.x-b.x,a.y-b.y);
// pat: düz, çizgi, bant, yarım. spd/sht/def: 1-5
const TEAMS=[
{n:'Apartman United',k:'APT',a:'#e0302e',b:'#ffd23f',s:'#4a1420',pat:'cizgi',spd:3,sht:5,def:2,sup:'fire',sn:'Kazan Dairesi',sd:'Alev topu. Önüne çıkanı da yakar.',pl:['Kapıcı Kazım','Yönetici Yavuz','Üst Kat Ümit','Aidat Adnan','Asansör Asım']},
{n:'Dinamo Tesisat',k:'TES',a:'#f08a24',b:'#7a3a12',s:'#fff1d0',pat:'bant',spd:4,sht:3,def:3,sup:'spin',sn:'Matkap',sd:'Top kendi etrafında döne döne gider.',pl:['Vana Vedat','Conta Cemal','Musluk Musa','Boru Bora','Tornavida Tolga']},
{n:'Real Berber',k:'BER',a:'#f7f4ea',b:'#e0302e',s:'#f7f4ea',pat:'bant',spd:3,sht:3,def:4,sup:'ghost',sn:'Kolonya Bulutu',sd:'Top yolun yarısında görünmez olur.',pl:['Makas Mahmut','Fön Fikret','Ustura Uğur','Sakal Sami','Jöle Jale']},
{n:'Dolmuş City',k:'DOL',a:'#a3172f',b:'#a3172f',s:'#f7f4ea',pat:'duz',spd:5,sht:3,def:2,sup:'zig',sn:'Makas Attı',sd:'Şeritten şeride zikzak çizer.',pl:['Kaptan Kadir','Muavin Murat','Korna Koray','Durak Duran','Son Durak Soner']},
{n:'Atletiko Klima',k:'KLİ',a:'#4fb7ee',b:'#ffffff',s:'#1f4fa8',pat:'cizgi',spd:2,sht:3,def:5,sup:'ice',sn:'On Altı Derece',sd:'Yanından geçtiği rakipleri dondurur.',pl:['Filtre Ferit','Kumanda Kuzey','Vantilatör Veli','Poyraz','Ayaz Ayhan']},
{n:'Bakkal Juniors',k:'BAK',a:'#2f9e54',b:'#ffd23f',s:'#1c5a33',pat:'yarim',spd:3,sht:4,def:3,sup:'fake',sn:'Dört Taksit',sd:'Top dörde bölünür. Hangisi gerçek?',pl:['Kepenk Kenan','Terazi Tekin','Defter Deniz','Kasa Kaan','Bozuk Para Barış']},
{n:'Nalburspor',k:'NAL',a:'#ffd23f',b:'#2b3a8c',s:'#2b3a8c',pat:'yarim',spd:4,sht:2,def:4,sup:'big',sn:'Pompa Bastı',sd:'Top şişer de şişer, kocaman olur.',pl:['Çimento Cihan','Çekiç Çetin','Vida Vural','Dübel Dündar','Balyoz Baran']},
{n:'Terzi FK',k:'TER',a:'#7b3fb5',b:'#b8e04a',s:'#2a1033',pat:'duz',spd:4,sht:4,def:2,sup:'curve',sn:'Ters Dikiş',sd:'Akıl almaz bir falso alır.',pl:['İğne İlhan','İplik İpek','Fermuar Ferhat','Düğme Duygu','Makara Mert']}];
const ALT={a:'#2a3550',b:'#e8edf5',s:'#e8edf5',pat:'bant'};
const FORM=[[.03,.5],[.22,.5],[.42,.2],[.42,.8],[.6,.5]];
const LEVELS=[{n:'Çırak',spd:.86,react:.42,err:26,slide:.35,keep:.88,mate:1},{n:'Kalfa',spd:.96,react:.27,err:17,slide:.8,keep:1,mate:1},{n:'Usta',spd:1.05,react:.16,err:10,slide:1.4,keep:1.13,mate:1}];
const WEATHER=[
{n:'Güneşli gün',g1:'#5cb544',g2:'#4ea63b',ln:'#f4fbe8',out:'#3f8f35',fr:1},
{n:'Gece maçı',g1:'#2f8f5b',g2:'#277f52',ln:'#e6fff2',out:'#1c6345',fr:1,night:1},
{n:'Sağanak yağmur',g1:'#4a9a55',g2:'#418d4e',ln:'#dff2ea',out:'#347544',fr:.6,rain:1},
{n:'Kar yağışı',g1:'#dfeaf2',g2:'#cfdeea',ln:'#e0302e',out:'#b9cbdb',fr:.75,snow:1},
{n:'Okul bahçesi',g1:'#8f90a6',g2:'#898aa0',ln:'#fff1d0',out:'#6d6e86',fr:1,kind:'okul',gf:.6,wall:.95},
{n:'Çamurlu arsa',g1:'#b98a58',g2:'#b08150',ln:'#f3e3c0',out:'#8d6238',fr:.85,kind:'arsa',gf:1.35,bump:1},
{n:'Halı saha',g1:'#2fae5e',g2:'#2aa256',ln:'#ffffff',out:'#1f7c43',fr:1.1,kind:'hali',gf:.85,wall:.85,night:1}];
// Oyuncu özellikleri
const TRAITS={
ruzgar:{n:'Rüzgâr',d:'Herkesten hızlı koşar',c:'#8fe3ff'},
topcu:{n:'Topçu',d:'Sert ve isabetli vurur',c:'#ff9a8a'},
duvar:{n:'Duvar',d:'Topu daha kolay kapar',c:'#d9b98a'},
maestro:{n:'Maestro',d:'Hızlı pas, dolan süper güç',c:'#d7b0ff'},
cambaz:{n:'Cambaz',d:'Ayağından top zor alınır',c:'#ffd23f'},
havaci:{n:'Havacı',d:'Uzaktan vole ve kafa vurur',c:'#7be0b0'},
ciger:{n:'Ciğer',d:'Depar atarken zor yorulur',c:'#ffb3d1'},
refleks:{n:'Refleks',d:'Kalede çabuk tepki verir',c:'#8fe3ff'},
kol:{n:'Uzun Kol',d:'Uzak köşelere yetişir',c:'#7be0b0'}};
const FTR=['ruzgar','topcu','duvar','maestro','cambaz','havaci','ciger'],GTR=['refleks','kol'];
TEAMS.forEach((t,ti)=>t.tr=t.pl.map((_,i)=>i?FTR[(ti*2+i*3)%7]:GTR[ti%2]));
const SUPS={};TEAMS.forEach(t=>SUPS[t.sup]={n:t.sn,d:t.sd});
// Kariyer: dört semt, her birinde üç maç ve bir patron. win: patronu yenince açılan süper şut
const AREAS=[
{n:'Okul Bahçesi',we:4,win:'zig',d:'Zemin kaygan, duvarlar topu geri yollar.',t:[['Arka Sıra FK','#4fb7ee','#fff1d0','#2b3a8c','duz','spin'],['Kantin Gençlik','#ffd23f','#e0302e','#4a1420','bant','curve'],['Kopya Çekenler','#7be0b0','#1c5a33','#fff1d0','yarim','fake'],['Nöbetçi Öğretmenler','#2a3550','#e8edf5','#5a5f78','cizgi','zig']]},
{n:'Çamurlu Arsa',we:5,win:'ghost',d:'Top ağır gider, taşa çarpıp seker.',t:[['Hurdacılar','#8a8fa3','#f08a24','#3a2a4a','bant','big'],['Tozkoparan','#f08a24','#fff1d0','#7a3a12','yarim','spin'],['Kestirme Yol SK','#2f9e54','#fff1d0','#1c3a2a','cizgi','ice'],['Arsa Kaplanları','#f0a020','#2a1033','#2a1033','cizgi','ghost']]},
{n:'Halı Saha',we:6,win:'big',d:'Gece maçı, hızlı zemin, yan teller içeride.',t:[['Bir Eksik Var','#ff8fc0','#fff1d0','#7b3fb5','duz','ice'],['Yelek Giyenler','#b8e04a','#2f9e54','#2a3550','duz','curve'],['Son On Dakika','#1f7fb8','#ffd23f','#1f7fb8','yarim','zig'],['Halı Saha Abileri','#a3172f','#f7f4ea','#2a1033','bant','big']]},
{n:'Büyük Stat',we:1,win:'fire',d:'Bütün mahalle tribünde.',t:[['Yan Mahalle','#7b3fb5','#fff1d0','#2a1033','cizgi','fake'],['Sanayi Demir','#5a5f78','#ffd23f','#2a3550','bant','spin'],['Sahil Yolu','#33b8c6','#fff1d0','#1d6f86','yarim','ghost'],['Eski Efsaneler','#f7f4ea','#d9a520','#f7f4ea','bant','fire']]}];
const NICK=['Şimşek','Gazoz','Terlik','Fren','Roket','Bilye','Misket','Topaç','Uçurtma','Sapan','Tornet','Zımba','Çengel','Pergel','Kova','Tekerlek','Turbo','Yamuk','Antika','Tıkır'],NAMES=['Emre','Can','Deniz','Yağmur','Ozan','Selim','Kerem','Umut','Derya','Hakan','Onur','Ege','Toprak','Bora','Arda','Rüzgar','İlker','Sinan','Tuna','Evren'];
const SAY={
start:['Hakem düdüğü çaldı, mahalle sokağa döküldü!','Balkonlar dolu, maç başladı!','Top bizim, saha bizim, başlıyoruz!'],
goal:['{p} fişi kesti!','{p} attı, balkonlardan alkış yağıyor!','{p} camı değil, ağları kırdı!','{p} yazdı! Muhtar bile ayakta!','{p} attı, mahalle ayakta!'],
save:['{p} topa el koydu, geri de vermiyor!','{p} "bugün kapalıyız" dedi!','{p} duvar gibi!'],
tackle:['{p} topu alıp evine götürüyor!','{p} kaydı, sokağı süpürdü!','Hakem telefonuna bakıyordu, görmedi!'],
post:['Direk! Direğin de canı var!','Direkten döndü, mahalle ah çekti!'],
over:['Top komşunun bahçesine kaçtı!','O top şimdi yan mahallede!'],
cat:['Sahada kedi var! Kimse dokunmasın!','Kedi sahaya indi, maçın yıldızı belli!'],
gold:['Altın gol! Atan kazanır!']};

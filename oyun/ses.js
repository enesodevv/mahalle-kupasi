// WebAudio ile üretilen sesler
let AC=null,mg=null,crowdG=null,muted=false,quiet=true,musT=0,musI=0,musOn=true;
try{muted=localStorage.ll_mute==='1'}catch(e){}
let NB=null;
function audioOn(){if(AC){if(AC.state==='suspended')AC.resume().catch(()=>{});return}
 const C=window.AudioContext||window.webkitAudioContext;if(!C)return;AC=new C();mg=AC.createGain();mg.gain.value=muted?0:.5;mg.connect(AC.destination);
 NB=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 const n=AC.createBufferSource();n.buffer=NB;n.loop=true;const f=AC.createBiquadFilter();f.type='bandpass';f.frequency.value=700;f.Q.value=.5;crowdG=AC.createGain();crowdG.gain.value=0;n.connect(f).connect(crowdG).connect(mg);n.start()}
function tone(f0,f1,t,v=.2,ty='square',at=0){if(!AC)return;const T=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=ty;o.frequency.setValueAtTime(f0,T);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),T+t);g.gain.setValueAtTime(v,T);g.gain.exponentialRampToValueAtTime(.001,T+t);o.connect(g).connect(mg);o.start(T);o.stop(T+t+.02)}
function noise(t,v=.2,f=1500,at=0,ty='bandpass'){if(!AC)return;const T=AC.currentTime+at,s=AC.createBufferSource(),g=AC.createGain(),q=AC.createBiquadFilter();s.buffer=NB;q.type=ty;q.frequency.value=f;g.gain.setValueAtTime(v,T);g.gain.exponentialRampToValueAtTime(.001,T+t);s.connect(q).connect(g).connect(mg);s.start(T,rnd(1));s.stop(T+t+.02)}
const SFX={kick:p=>{tone(170+80*p,50,.12,.5,'triangle');noise(.05,.25,2200)},pass:()=>{tone(210,90,.08,.35,'triangle');noise(.03,.12,2600)},slide:()=>noise(.25,.2,900),hit:()=>{tone(120,40,.2,.5,'sawtooth');noise(.12,.35,600)},
 post:()=>{tone(1400,1300,.5,.2,'triangle');tone(2130,2100,.35,.1,'sine')},save:()=>{tone(90,60,.15,.6,'triangle');noise(.4,.18,900)},whistle:(n=1)=>{for(let i=0;i<n;i++){const L=i===n-1?.5:.16;for(let k=0;k<L*30;k++)tone(k&1?2350:2200,k&1?2200:2350,.04,.12,'square',i*.24+k/30)}},
 goal:()=>{[523,659,784,1047,784,1047].forEach((f,i)=>tone(f,f,.16,.2,'square',i*.11));noise(2.6,.6,800);noise(2,.3,1500,.2)},sup:()=>{tone(80,900,.6,.25,'sawtooth');noise(.6,.2,3000)},boom:()=>{tone(200,30,.5,.7,'sawtooth');noise(.5,.6,400,0,'lowpass')},item:()=>[660,880,1320].forEach((f,i)=>tone(f,f,.09,.18,'square',i*.06)),
 ice:()=>[2000,2600,3100].forEach((f,i)=>tone(f,f*.8,.2,.1,'triangle',i*.05)),cat:()=>{tone(700,1000,.15,.2,'sawtooth');tone(1000,480,.35,.2,'sawtooth',.15)},ui:()=>tone(520,780,.07,.12),perf:()=>{tone(1200,1800,.12,.15,'square')},oh:()=>noise(1,.4,600)};
function sfx(k,a){if(AC&&!muted&&!quiet)SFX[k](a)}
function setCrowd(v){if(crowdG)crowdG.gain.setTargetAtTime(v,AC.currentTime,.35)}
// Menü müziği: hicaz dizisinde küçük bir döngü + darbuka
const N=n=>146.83*2**(n/12),MEL=[12,-1,11,12,8,-1,7,-1,8,7,4,-1,1,-1,4,-1,7,-1,8,10,8,7,4,-1,7,4,1,-1,0,-1,-1,-1,12,-1,13,12,10,-1,8,-1,10,8,7,-1,4,-1,7,-1,8,7,4,7,4,1,4,-1,1,-1,0,-1,0,-1,-1,-1],BAS=[0,0,-2,-2,0,0,-5,0],DRB='D.TTD.T.D.TTD.TT';
function music(menu){if(!AC||muted)return;const now=AC.currentTime;if(musT<now-.3)musT=now+.05;while(musT<now+.2){const i=musI++%64,at=musT-now;
 if(menu){if(MEL[i]>=0){tone(N(MEL[i]+12),N(MEL[i]+12),.2,.07,'square',at)}if(i%4===0)tone(N(BAS[i>>3]-12),N(BAS[i>>3]-12),.3,.16,'triangle',at)}
 const d=DRB[i%16],v=menu?1:.45;if(d==='D')tone(130,55,.16,.35*v,'sine',at);if(d==='T')noise(.05,.12*v,3200,at);musT+=menu?.14:.17}}

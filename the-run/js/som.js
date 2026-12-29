// Todos os sons são feitos na hora, sem arquivos
import {D} from './guarda.js';
import {lim} from './util.js';
let A,mestre,motor,mg,sir,sg,mus,ruido,prox=0,passoM=0;
export function liga(){if(A){A.state!='running'&&A.resume();return}
 try{A=new (window.AudioContext||window.webkitAudioContext)();mestre=A.createDynamicsCompressor();mestre.connect(A.destination);
 const b=A.createBuffer(1,A.sampleRate,A.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;ruido=b;
 motor=A.createOscillator();motor.type='sawtooth';const f=A.createBiquadFilter();f.type='lowpass';f.frequency.value=420;mg=A.createGain();mg.gain.value=0;motor.connect(f).connect(mg).connect(mestre);motor.start();
 sir=A.createOscillator();sir.type='triangle';const lfo=A.createOscillator(),lg=A.createGain();lfo.frequency.value=.9;lg.gain.value=220;lfo.connect(lg).connect(sir.frequency);sir.frequency.value=820;sg=A.createGain();sg.gain.value=0;sir.connect(sg).connect(mestre);sir.start();lfo.start();
 mus=A.createGain();mus.gain.value=.5;mus.connect(mestre)}catch(e){A=null}}
const nota=(f,t,d,v,tp='square',dest=mestre,f2)=>{const o=A.createOscillator(),g=A.createGain();o.type=tp;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(dest);o.start(t);o.stop(t+d+.02)};
const chia=(t,d,v,f,q=1,dest=mestre,tp='bandpass')=>{const s=A.createBufferSource(),g=A.createGain(),b=A.createBiquadFilter();s.buffer=ruido;b.type=tp;b.frequency.value=f;b.Q.value=q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(b).connect(g).connect(dest);s.start(t,Math.random()*.5,d+.02)};
let escala=0,tm=0;
export function toca(k,f=1){if(!A||!D.som)return;const t=A.currentTime;
 if(k=='moeda'){escala=t-tm<.6?Math.min(escala+1,14):0;tm=t;const h=[0,2,4,7,9][escala%5]+12*Math.floor(escala/5);nota(660*2**(h/12),t,.13,.07,'triangle')}
 if(k=='bate'){chia(t,.18,.35*f,500,.7);nota(110,t,.12,.25*f,'square',mestre,50)}
 if(k=='quebra')chia(t,.12,.22,1800,.8);
 if(k=='boom'){chia(t,.7,.7*f,240,.5,mestre,'lowpass');nota(90,t,.5,.5*f,'sine',mestre,28)}
 if(k=='poder'){[0,4,7,12].forEach((n,i)=>nota(520*2**(n/12),t+i*.05,.16,.1,'square'))}
 if(k=='turbo')chia(t,.6,.3,900,.6);
 if(k=='estrela')[0,5,0,5].forEach((n,i)=>nota(440*2**(n/12),t+i*.11,.1,.12,'square'));
 if(k=='clique')nota(420,t,.05,.08,'square');
 if(k=='roleta')nota(900,t,.03,.06,'square');
 if(k=='premio'){[0,4,7,12,16,19].forEach((n,i)=>nota(392*2**(n/12),t+i*.08,.4,.12,'triangle'))}
 if(k=='perdeu')[7,5,3,0].forEach((n,i)=>nota(262*2**(n/12),t+i*.16,.25,.14,'sawtooth'));
 if(k=='triz')nota(1200,t,.12,.06,'sine',mestre,1900);
 if(k=='tiro')nota(200,t,.25,.2,'sawtooth',mestre,60);
}
export function atualiza(correndo,vel,perto,turbo,estrelas){if(!A)return;const t=A.currentTime,s=D.som&&correndo;
 motor.frequency.setTargetAtTime(48+vel*3.6+(turbo?35:0),t,.06);mg.gain.setTargetAtTime(s?.05+lim(vel/300,0,.07):0,t,.08);sg.gain.setTargetAtTime(s?lim(1-perto/55,0,1)**2*.07:0,t,.15);
 if(!D.musica){prox=0;return}if(prox<t)prox=t+.05;
 const b=correndo?.125-.004*estrelas:.16;while(prox<t+.12){const p=passoM%32,R=[45,45,41,43][Math.floor(passoM/32)%4],h=n=>440*2**((n-69)/12);
  if(correndo){if([0,3,6,8,11,14].includes(p%16))nota(h(R),prox,.13,.13,'sawtooth',mus);if(p%8==0)nota(120,prox,.12,.35,'sine',mus,45);if(p%8==4)chia(prox,.09,.16,2200,.7,mus);if(p%2==1)chia(prox,.03,.05,8000,1,mus);if(estrelas>2&&p%4==2)nota(h(R+24+[0,3,7,10][(p>>2)%4]),prox,.1,.05,'square',mus)}
  else{if(p%8==0)nota(h(R),prox,.7,.12,'triangle',mus);if([2,5,10,13,18,21,24,28].includes(p))nota(h(R+24+[0,3,7,10,12][p%5]),prox,.35,.045,'triangle',mus);if(p%8==4)chia(prox,.05,.05,6000,1,mus)}
  passoM++;prox+=b}}
export const cala=()=>{A&&A.suspend()};

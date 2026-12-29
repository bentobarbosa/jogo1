// Monta cada mapa: ruas, quarteirões cheios de casas e árvores, rio com pontes, praia, ilhas e rampas
import {T,Peca,FOSCO,PREDIO} from './geo.js';
import {semente,lim,mist} from './util.js';
export const N=74,TL=6,LADO=N*TL,M0=-LADO/2;
export const RUA=1,GRAMA=0,MAR=2,AREIA=3,CALC=4,PATIO=5;
export const TEMAS={
 neve:{nev:'#8fa0c8',sol:'#ffd2a6',si:2.7,hc:'#c3d0f5',hs:'#8f86a8',hi:1.75,grama:'#d5e0f1',grama2:'#b9c8e4',rua:'#76839b',rua2:'#67748d',faixa:'#dfe8f5',calc:'#aeb9cf',areia:'#c6d3e8',mar:'#2f5f8f',mar2:'#7fb0d8',patio:'#8f9cb6',
  pred:['#a8322c','#2f4a80','#8a5a3c','#3f6f6a','#b5763a'],telha:'#eef4fc',telha2:'#c7d5ea',jan:'#ffcf6b',janLuz:1.1,arv:'#23594c',arv2:'#1b4a45',tronco:'#5d4030',muro:'#a34a36',blocos:'ccccccqqparmgxs',ad:.72,g:26,pedra:'#7488a8',neve:1,luz:'#ffb45c'},
 cidade:{nev:'#f0c9a0',sol:'#ffdba0',si:3,hc:'#bfe0ff',hs:'#8a7a5a',hi:1.25,grama:'#7fb84e',grama2:'#5f9a42',rua:'#5d606b',rua2:'#50535f',faixa:'#f6efd8',calc:'#cfc0a4',areia:'#efd290',mar:'#1b8fb0',mar2:'#8fe0ea',patio:'#8d8a86',
  pred:['#e8835a','#f0c27a','#efe6d2','#6db3ad','#d86f85','#7f9ad0'],telha:'#b8482f',telha2:'#8f3524',jan:'#37566e',janLuz:0,arv:'#3f8f45',arv2:'#5aa845',tronco:'#7a4f30',muro:'#c98a5a',blocos:'cccppppqqamgxsr',ad:1,g:26,pedra:'#9a9488',luz:0},
 deserto:{nev:'#f0b98a',sol:'#ffd9a0',si:3,hc:'#ffdcb8',hs:'#a0583a',hi:1.15,grama:'#dc9352',grama2:'#c57a40',rua:'#6e5a52',rua2:'#604e48',faixa:'#ffe3ae',calc:'#dfae72',areia:'#efc27c',mar:'#2c86a0',mar2:'#a6e0e6',patio:'#b87a48',
  pred:['#c0653c','#e0a56c','#efd6ab','#a04c30'],telha:'#8f5a3a',telha2:'#74452c',jan:'#4a3328',janLuz:0,arv:'#4c8a48',arv2:'#3f7a40',tronco:'#4f8f4a',muro:'#cf9058',blocos:'rrrrccpprmgxsq',ad:.86,g:26,pedra:'#b25a38',luz:0},
 noite:{nev:'#4a3f94',sol:'#d6c8ff',si:2.3,hc:'#a9a4f5',hs:'#8a5a9e',hi:2.3,grama:'#5b8f8a',grama2:'#4b7a80',rua:'#5c5e80',rua2:'#50527a',faixa:'#ffe27a',calc:'#6a659c',areia:'#7d72ac',mar:'#2a4a92',mar2:'#4f7ae0',patio:'#50527e',
  pred:['#4a4690','#6a3f8c','#345a86','#7a3a6c'],telha:'#322f5c',telha2:'#282550',jan:'#ffd866',janLuz:1.1,arv:'#2f7a6b',arv2:'#27665e',tronco:'#4a3a4a',muro:'#5a4f86',blocos:'pppppttttxmsgqa',ad:.95,g:26,pedra:'#5d5a88',neon:1,luz:'#ff9f5a'},
 lua:{nev:'#23263c',sol:'#ffffff',si:3,hc:'#8e9ac8',hs:'#50506a',hi:1,grama:'#b4b8c6',grama2:'#9296a8',rua:'#727790',rua2:'#666b84',faixa:'#7df9ff',calc:'#9599ad',areia:'#c2c6d2',mar:'#4a2788',mar2:'#a56ae8',patio:'#858a9f',
  pred:['#e9ecf4','#c7cede','#ff8c42','#8aa0d6'],telha:'#d3d9e8',telha2:'#a9b1c6',jan:'#7df9ff',janLuz:1,arv:'#b06bff',arv2:'#8f52e0',tronco:'#dcdff0',muro:'#8a90a8',blocos:'rrrddddddxxgts',ad:.85,g:12,pedra:'#7f8398',luaa:1,luz:'#7df9ff'},
};
const QUEBRAS={ // o que quebra: raio, quanto freia, pontos
 poste:{r:.4,f:.95,pt:10},arvore:{r:.75,f:.87,pt:10},cerca:{r:.9,f:.98,pt:5},sebe:{r:1,f:.95,pt:5},cone:{r:.4,f:1,pt:3},caixote:{r:.8,f:.94,pt:8},banca:{r:1.3,f:.88,pt:25},banco:{r:.9,f:.94,pt:10},portao:{r:1.6,f:.92,pt:20},hidrante:{r:.4,f:.95,pt:15},boneco:{r:.7,f:.95,pt:25},bomba:{r:.8,f:.9,pt:40}};
// uma árvore do mapa, desenhada na peça p em (0,0)
function arvore(p,te,e=1,v=0){const c=v?te.arv2:te.arv;
 if(te==TEMAS.deserto){p.cil(c,.38*e,3.2*e,0,1.6*e,0,{n:7}).cil(c,.24*e,1.1*e,.75*e,2*e,0,{n:6}).cil(c,.2*e,.8*e,.38*e,1.5*e,0,{n:6,rz:1.57}).cil(c,.24*e,.9*e,-.7*e,2.4*e,0,{n:6}).cil(c,.2*e,.7*e,-.34*e,2*e,0,{n:6,rz:1.57}).bola('#ff6f91',.2*e,0,3.25*e,0,{d:0});return}
 if(te.luaa){p.cil(te.tronco,.18*e,2.4*e,0,1.2*e,0,{n:6}).bola(c,1.2*e,0,2.9*e,0,{sy:.55,luz:.5}).bola('#e6c8ff',.3*e,.6*e,3.4*e,.3,{luz:.8});return}
 if(te.neve){p.cil(te.tronco,.24*e,1*e,0,.5*e,0,{n:6});for(let i=0;i<4;i++){const r=(1.75-i*.4)*e,y=(1.5+i*1.15)*e;p.cone(c,r,1.75*e,0,y,0,{n:8,ry:i*.5}).cone('#eaf2fc',r*.72,1.18*e,0,y+.34*e,0,{n:8,ry:i*.5+.2})}return}
 if(v){p.cil(te.tronco,.2*e,1*e,0,.5*e,0,{n:6});for(let i=0;i<3;i++)p.cone(c,(1.5-i*.4)*e,1.9*e,0,(1.6+i*1.1)*e,0,{n:8,ry:i})}
 else p.cil(te.tronco,.24*e,1.8*e,0,.9*e,0,{n:6}).bola(c,1.45*e,0,2.8*e,0).bola(te.arv2,1*e,.8*e,3.5*e,.3*e).bola(c,.95*e,-.75*e,3.3*e,-.4*e).bola(te.arv2,.8*e,0,4*e,0)}
function modeloQuebra(t,te){const p=new Peca(()=>.5);p.ao=.35;const mad=te.neon?'#6a5f9c':te.luaa?'#c7cede':'#8a5f3c',nv='#eef4fc';
 if(t=='poste'){const f=te.neon||te.luaa?'#33345a':'#2c3440';p.cil(f,.26,.5,0,.25,0,{n:6}).cil(f,.11,3.8,0,2.1,0,{n:6}).cx(f,.7,.1,.7,0,3.95,0).cx(te.luaa?'#7df9ff':'#ffd27a',.46,.6,.46,0,4.3,0,0,0,0,te.luz?1.3:.35).cone(f,.55,.45,0,4.82,0,{n:4,ry:.785});if(te.neve)p.cone(nv,.45,.3,0,4.98,0,{n:4,ry:.785})}
 if(t=='arvore')arvore(p,te,1);
 if(t=='cerca'){for(const x of[-.85,-.28,.28,.85])p.cx(mad,.16,1.1,.12,x,.55,0);p.cx(mad,2.2,.14,.08,0,.85,0).cx(mad,2.2,.14,.08,0,.4,0);if(te.neve)p.cx(nv,2.2,.1,.2,0,1.12,0)}
 if(t=='sebe'){p.cx(te.arv,2.1,.95,.8,0,.48,0).cx(te.arv2,1.6,.3,.86,.2,.8,0);if(te.neve)p.cx(nv,2.14,.16,.86,0,1,0)}
 if(t=='cone')p.cone('#ff6b1a',.32,.85,0,.45,0,{n:8}).cx('#ff6b1a',.7,.06,.7,0,.04,0).cil('#fff',.2,.14,0,.45,0,{n:8,t:.75});
 if(t=='caixote')p.cx('#b57b42',1.2,1.2,1.2,0,.6,0).cx('#8a5730',1.28,.18,1.28,0,.12,0).cx('#8a5730',1.28,.18,1.28,0,1.1,0).cx('#8a5730',.16,1.2,1.28,0,.6,0);
 if(t=='banca'){p.cx('#a8322c',2.2,1,1.4,0,.5,0).cx('#ffe9c4',2.3,.1,1.5,0,1.05,0);for(let i=0;i<5;i++)p.cx(i%2?'#fff':'#d63a3a',.5,.1,2.1,-1+i*.5,2.35,0,.12);for(const x of[-1,1])p.cx('#6a4630',.1,1.3,.1,x,1.65,.7);for(let i=0;i<4;i++)p.bola(['#ff9f1c','#6bbf59','#e63946','#ffd23f'][i],.24,-.7+i*.45,1.24,0,{d:0,luz:.15});if(te.luz)p.bola('#ffcf6b',.2,0,2.1,.9,{luz:1.3})}
 if(t=='banco'){p.cx(mad,1.9,.12,.6,0,.55,0).cx(mad,1.9,.5,.1,0,.95,-.28);for(const x of[-.75,.75])p.cx('#33363f',.12,.55,.55,x,.28,0)}
 if(t=='portao'){for(const x of[-1.6,1.6])p.cx(te.muro,.6,2.3,.6,x,1.15,0).cx(te.neve?nv:te.calc,.75,.2,.75,x,2.35,0);for(let i=0;i<7;i++)p.cx('#2c3038',.09,1.7,.09,-1.2+i*.4,.9,0);p.cx('#2c3038',2.7,.1,.1,0,1.6,0).cx('#2c3038',2.7,.1,.1,0,.35,0)}
 if(t=='hidrante')p.cil('#d63a3a',.24,.8,0,.4,0,{n:8}).bola('#d63a3a',.25,0,.82,0).cil('#ffd23f',.12,.7,0,.55,0,{n:6,rz:1.57});
 if(t=='boneco')te.neve?p.bola('#f4f8ff',.75,0,.65,0).bola('#f4f8ff',.52,0,1.65,0).bola('#f4f8ff',.36,0,2.35,0).cone('#ff7b00',.09,.45,0,2.35,.45,{rx:1.57,n:5}).cil('#22252c',.4,.08,0,2.65,0,{n:8}).cil('#22252c',.27,.45,0,2.9,0,{n:8}).cx('#d63a3a',.8,.16,.8,0,2.03,0):p.cx('#d9b26a',.5,1.1,.35,0,1.2,0).bola('#f0d9a8',.32,0,2,0).cx('#8a5730',1.7,.14,.14,0,1.5,0).cil('#8a5730',.09,1,0,.4,0,{n:5}).cone('#7a4a2b',.5,.4,0,2.35,0);
 if(t=='bomba')p.cx('#d63a3a',1,1.8,.7,0,.9,0).cx('#fff',.7,.5,.74,0,1.3,0).cx('#9be8ff',.5,.2,.76,0,1.35,0,0,0,0,.6);
 return p.geo()}
export function criaMapa(id,brilho){
 const te=TEMAS[id],rnd=semente({cidade:11,deserto:23,neve:37,noite:41,lua:59}[id]),R=(a,b)=>a+rnd()*(b-a),ESC=l=>l[Math.floor(rnd()*l.length)];
 const t=new Uint8Array(N*N),sol=Array.from({length:N*N},()=>null),rampas=[],qb={},aceleras=[],ruaTiles=[],estac=[],marMoedas=[],bancos=[];
 const I=(i,j)=>j*N+i,dentro=(i,j)=>i>=0&&j>=0&&i<N&&j<N,mx=i=>M0+i*TL,tile=(x,z)=>{const i=Math.floor((x-M0)/TL),j=Math.floor((z-M0)/TL);return dentro(i,j)?I(i,j):-1};
 const B=8;for(let j=0;j<N;j++)for(let i=0;i<N;i++){const d=Math.min(i,j,N-1-i,N-1-j)+Math.round(Math.sin(i*.5)*.7+Math.cos(j*.45)*.7);t[I(i,j)]=d<B-3?MAR:d<B?AREIA:GRAMA}
 const corta=()=>{const a=B+1,b=N-B-3,k=6,l=[];for(let i=0;i<=k;i++)l.push(Math.round(a+(b-a)*i/k+(i&&i<k?R(-.9,.9):0)));return l},xs=corta(),zs=corta(),x1=xs[xs.length-1]+1,z1=zs[zs.length-1]+1;
 const rio=1+Math.floor(rnd()*(xs.length-3)),ra=xs[rio]+4,rb=xs[rio+1]-2;
 for(let j=0;j<N;j++)for(let i=ra;i<=Math.min(rb-1,ra+3);i++)t[I(i,j)]=MAR;const rf=Math.min(rb-1,ra+3);
 for(const x of xs)for(let j=zs[0];j<=z1;j++)t[I(x,j)]=t[I(x+1,j)]=RUA;
 for(const z of zs)for(let i=xs[0];i<=x1;i++)t[I(i,z)]=t[I(i,z+1)]=RUA;
 for(const [ci,cj] of[[2,Math.floor(N*.3)],[N-4,Math.floor(N*.6)],[Math.floor(N*.55),2],[Math.floor(N*.35),N-4]]){for(const[a,b]of[[0,0],[1,0],[0,1],[1,1]])t[I(ci+a,cj+b)]=AREIA;marMoedas.push([mx(ci+1),mx(cj+1)])}
 const ehRua=(x,z)=>{const i=tile(x,z);return i>=0&&t[i]==RUA};
 function solido(x0,z0,x1,z1,h){const b={x0,x1,z0,z1,h};for(let j=Math.floor((z0-M0)/TL);j<=Math.floor((z1-M0-.01)/TL);j++)for(let i=Math.floor((x0-M0)/TL);i<=Math.floor((x1-M0-.01)/TL);i++)if(dentro(i,j))(sol[I(i,j)]||(sol[I(i,j)]=[])).push(b);return b}
 const quebra=(k,x,z,g)=>{const i=tile(x,z);if(i<0||t[i]==MAR||(t[i]==RUA&&k!='cone'))return;(qb[k]||(qb[k]=[])).push({k,x,z,g:g??(k=='arvore'||k=='boneco'?R(0,6):0),v:1})};
 const rampa=(x,z,g,l=4.5,c=7,h=2.1)=>rampas.push({x,z,g,l,c,h,s:Math.sin(g),k:Math.cos(g)});
 const CH=8,NC=Math.ceil(N/CH),chao=[],pred=[];for(let i=0;i<NC*NC;i++){chao.push(new Peca(rnd));const p=new Peca(rnd);p.ao=.42;pred.push(p)}
 const ped=(x,z)=>lim(Math.floor((z-M0)/TL/CH),0,NC-1)*NC+lim(Math.floor((x-M0)/TL/CH),0,NC-1),C=(x,z)=>chao[ped(x,z)].em(x,0,z),P=(x,z,g=0,e=1)=>pred[ped(x,z)].em(x,0,z,g,e);
 const neveEm=te.neve,cap=te.neve?te.telha:te.calc;
 // casa com telhado de duas águas, chaminé, varanda e janelas acesas
 function casa(x,z,w,d,g=0){const c=ESC(te.pred),h=R(3.4,4.4),p=P(x,z,g),W=te.luaa?'#fff':'#f4efe6',L=te.janLuz,rh=R(2.4,3.4);
  p.cx(te.pedra,w+.3,.6,d+.3,0,.3,0).cx(c,w,h,d,0,h/2,0);for(let y=1;y<h;y+=.55)p.cx(c,w+.08,.07,d+.08,0,y,0);
  for(const sx of[-1,1])for(const sz of[-1,1])p.cx(W,.25,h,.25,sx*w/2,h/2,sz*d/2);
  p.casco(c,[[-d/2,h],[d/2,h],[0,h+rh]],w,w);
  for(const s of[-1,1]){const a=Math.atan2(rh,d/2),l=Math.hypot(rh,d/2)+.8;p.cx(te.telha2,w+1.1,.22,l,0,h+rh/2-.05,s*d/4+s*.12,s*a);p.cx(te.telha,w+1.2,neveEm?.34:.16,l*(neveEm?.94:.98),0,h+rh/2+.2,s*d/4+s*.05,s*a)}
  p.cx(te.muro,.8,2,.8,w*.28,h+rh*.75,-d*.18).cx(cap,1,.25,1,w*.28,h+rh*.75+1.05,-d*.18);
  const jan=(px,py,pz,gx)=>{p.cx(W,gx?.12:1.5,1.6,gx?1.5:.12,px,py,pz).cx(te.jan,gx?.2:1.15,1.25,gx?1.15:.2,px,py,pz,0,0,0,L*(rnd()<.8?1:0)).cx(W,gx?.24:.1,1.3,gx?.1:.24,px,py,pz)};
  for(const s of[-1,1]){jan(-w*.27,2,s*d/2);if(s<0)jan(w*.27,2,s*d/2);jan(s*w/2,2,-d*.22,1);jan(s*w/2,2,d*.22,1);jan(s*w/2,h+.7,0,1)}
  p.cx('#4a3020',1.2,2.3,.2,w*.2,1.2,d/2+.03).cx(W,1.5,.15,1.4,w*.2,.25,d/2+.7).cx(te.telha2,2.2,.15,1.7,w*.2,2.9,d/2+.7,.2);if(neveEm)p.cx(te.telha,2.25,.18,1.7,w*.2,3.05,d/2+.7,.2);
  for(const s of[-1,1])p.cx(W,.13,2.6,.13,w*.2+s*.95,1.4,d/2+1.35);
  if(te.luz)for(let i=0;i<Math.floor(w);i++)p.bola(['#ff4d4d','#ffd23f','#5ad1ff','#6bff8a'][i%4],.13,-w/2+.5+i,h-.25+Math.sin(i*1.6)*.12,d/2+.45,{d:0,luz:1.5});
  const q=Math.abs(Math.sin(g))>.5,W2=(q?d:w)/2,D2=(q?w:d)/2;solido(x-W2,z-D2,x+W2,z+D2,h+rh*.5)}
 // loja com vitrine, toldo e letreiro
 function loja(x,z,w,d,alta){const c=ESC(te.pred),h=alta?R(8,13):R(4.5,7),p=P(x,z);p.cx(c,w,h,d,0,h/2,0).cx(te.pedra,w+.2,.7,d+.2,0,.35,0);
  for(const y of[h,3.3])p.cx(te.calc,w+.4,.3,d+.4,0,y,0);p.cx(c,w+.3,.7,.35,0,h+.4,d/2).cx(c,w+.3,.7,.35,0,h+.4,-d/2).cx(c,.35,.7,d,w/2,h+.4,0).cx(c,.35,.7,d,-w/2,h+.4,0).cx(neveEm?'#f0f5fc':te.telha2,w-.3,.2,d-.3,0,h+.15,0);
  for(let y=4.6;y<h-1;y+=2.4){for(let a=-w/2+1.2;a<w/2-.6;a+=2)for(const s of[-1,1])p.cx('#f4efe6',1.3,1.6,.1,a,y,s*(d/2+.02)).cx(te.jan,1,1.3,.18,a,y,s*(d/2+.03),0,0,0,te.janLuz*(rnd()<.6?1:0));for(let a=-d/2+1.2;a<d/2-.6;a+=2)for(const s of[-1,1])p.cx('#f4efe6',.1,1.6,1.3,s*(w/2+.02),y,a).cx(te.jan,.18,1.3,1,s*(w/2+.03),y,a,0,0,0,te.janLuz*(rnd()<.6?1:0))}
  const cor=ESC(['#d63a3a','#1f8f82','#e89a1c','#3a66c8','#8a3fb0']);for(const s of[-1,1]){p.cx('#f4efe6',w*.84,2.2,.1,0,1.7,s*(d/2+.03)).cx(te.janLuz?te.jan:'#4a7a96',w*.78,1.8,.2,0,1.7,s*(d/2+.04),0,0,0,te.janLuz*.9);const n=Math.floor(w/.7);for(let i=0;i<n;i++)p.cx(i%2?'#fff4dc':cor,w*.92/n,.12,1.4,-w*.46+(i+.5)*w*.92/n,3,s*(d/2+.7),s*.35)}
  p.cx(te.neon?ESC(['#ff3cac','#39f3ff','#fff04d','#8dff57']):cor,w*.62,1.1,.25,0,h>6?4.05:3.9,d/2+.18,0,0,0,te.neon?1.3:.12);if(te.neon)p.cx(ESC(['#ff3cac','#39f3ff','#8dff57']),.3,h*.6,.9,w/2+.3,h*.6,d/2-1,0,0,0,1.3);
  if(rnd()<.6)p.cx('#a9adb8',1.6,1,1.4,-w/4,h+.8,-d/6).cil('#7d828f',.5,.2,-w/4,h+1.35,-d/6,{n:8});if(rnd()<.3&&alta)p.cil('#8a5a38',.9,1.8,w/5,h+1.6,-d/6,{n:8}).cone(cap,1.1,.8,w/5,h+2.8,-d/6);solido(x-w/2,z-d/2,x+w/2,z+d/2,h)}
 function rocha(x,z,r){const h=r*R(.9,1.6),p=P(x,z,R(0,6));p.bola(te.pedra,r,0,h*.3,0,{sy:h/r,d:1}).bola(te.pedra,r*.7,r*.6,h*.2,r*.4,{d:1,sy:1.3}).bola(te.pedra,r*.55,-r*.6,h*.15,r*.5,{d:1});if(neveEm)p.bola('#e4edfa',r*.7,0,h*.82,0,{sy:.7}).bola('#e4edfa',r*.45,r*.6,h*.45+r*.35,r*.4,{sy:.6});solido(x-r*.85,z-r*.85,x+r*.85,z+r*.85,h)}
 function domo(x,z,r){const p=P(x,z);p.bola('#dfe6f5',r,0,.4,0,{d:2,sy:.85}).cil('#ff8c42',r*1.04,.8,0,.4,0,{n:16}).cil('#7df9ff',r*.3,.3,0,r*.88,0,{n:10,luz:.8});for(let i=0;i<6;i++){const a=i*1.047;p.cx('#7df9ff',.9,.9,.2,Math.sin(a)*r*.88,r*.42,Math.cos(a)*r*.88,-.45,a,0,.8)}solido(x-r*.85,z-r*.85,x+r*.85,z+r*.85,r*.8)}
 function cont(x,z,dx,pilha){const w=dx?6:2.6,d=dx?2.6:6,p=P(x,z);for(let n=0;n<pilha;n++){const c=ESC(['#c93a40','#e0a020','#1f8f82','#2f62c0']);p.cx(c,w,2.5,d,0,1.3+n*2.55,0);for(let a=-2.4;a<=2.4;a+=.8)dx?p.cx('#1b1724',.1,2.1,d+.08,a,1.3+n*2.55,0):p.cx('#1b1724',w+.08,2.1,.1,0,1.3+n*2.55,a);if(neveEm&&n==pilha-1)p.cx(te.telha,w,.25,d,0,2.65+n*2.55,0)}solido(x-w/2,z-d/2,x+w/2,z+d/2,2.5*pilha)}
 // mata fechada: não dá para atravessar
 function mata(x,z,w,d){const n=Math.floor(w*d/9);for(let i=0;i<n;i++){const X=x+R(-w/2+1,w/2-1),Z=z+R(-d/2+1,d/2-1);arvore(P(X,Z,R(0,6)),te,R(1,1.65),rnd()<.45)}solido(x-w/2+.8,z-d/2+.8,x+w/2-.8,z+d/2-.8,6)}
 function muro(xa,za,xb,zb){const dx=xb-xa,dz=zb-za,l=Math.abs(dx)+Math.abs(dz);if(l<1)return;const v=Math.abs(dz)>Math.abs(dx),n=Math.max(1,Math.round(l/5));for(let i=0;i<n;i++){const X=xa+dx*(i+.5)/n,Z=za+dz*(i+.5)/n,s=l/n,p=P(X,Z);p.cx(te.muro,v?.6:s,1.7,v?s:.6,0,.85,0).cx(cap,v?.85:s,.22,v?s:.85,0,1.8,0).cx(te.muro,.85,2,.85,v?0:-s/2,1,v?-s/2:0).cx(cap,1.05,.25,1.05,v?0:-s/2,2.1,v?-s/2:0)}solido(Math.min(xa,xb)-.35,Math.min(za,zb)-.35,Math.max(xa,xb)+.35,Math.max(za,zb)+.35,1.9)}
 const monte=(x,z,r)=>{C(x,z).bola(neveEm?'#e6eefa':te.grama2,r,0,0,0,{sy:.32,d:1})};
 for(let a=0;a<xs.length-1;a++)for(let b=0;b<zs.length-1;b++){
  const i0=xs[a]+2,i1=xs[a+1]-1,j0=zs[b]+2,j1=zs[b+1]-1,x0=mx(i0),X=mx(i1+1),z0=mx(j0),Z=mx(j1+1);
  if(a==rio){const bx=mx(ra)-.4,fx=mx(rf+1)+.4;for(let z=z0+3;z<Z-2;z+=2.3){if(Math.abs(z-(z0+Z)/2)<5&&b%2==0)continue;quebra('cerca',bx-.6,z,Math.PI/2);if(fx+1<X)quebra('cerca',fx+.6,z,Math.PI/2)}for(let q=0;q<4;q++)quebra(q%2?'banco':'arvore',x0+R(2.5,5),R(z0+3,Z-3));if(b%2==0)rampa(bx-4.2,(z0+Z)/2,Math.PI/2,6,7,2.6);for(let z=z0+5;z<Z;z+=15)quebra('poste',x0+1.2,z);continue}
  const k=(a*5+b*3)%12==(rio>1?6:9)?'s':ESC(te.blocos),cx=(x0+X)/2,cz=(z0+Z)/2,w=X-x0,d=Z-z0,pav={x:PATIO,g:PATIO,s:PATIO,p:CALC,a:CALC,t:PATIO}[k]??GRAMA;
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)t[I(i,j)]=pav;
  // calçada em volta
  for(let x=x0;x<X-.1;x+=TL)for(const z of[z0+.9,Z-.9])C(x+TL/2,z).cx(te.calc,TL-.08,.16,1.8,0,.12,0);for(let z=z0;z<Z-.1;z+=TL)for(const x of[x0+.9,X-.9])C(x,z+TL/2).cx(te.calc,1.8,.16,TL-.08,0,.12,0);
  if(neveEm)for(let q=0;q<16;q++){const s=Math.floor(R(0,4)),u=rnd();monte(s<2?x0+u*w:(s==2?x0:X),s<2?(s?z0:Z):z0+u*d,R(.5,1.3))}
  const nx=w>44?3:2,nz=d>44?3:2,cel=f=>{for(let u=0;u<nx;u++)for(let v=0;v<nz;v++)f(x0+w*(u+.5)/nx,z0+d*(v+.5)/nz,w/nx,d/nz,u,v)};
  if(k=='c')cel((x,z,cw,cd,u,v)=>{const cima=v==0;if(rnd()<.14){mata(x,z,cw-7,cd-7);return}const W=R(8,Math.min(11,cw-5.5)),Dd=R(6.5,Math.min(8.5,cd-7));casa(x+R(-1,1),z,W,Dd,rnd()<.5?0:Math.PI);const f=z+(cima?-1:1)*(cd/2-2.6);for(let q=-2;q<=2;q++)if(q!=1)quebra(u%2?'sebe':'cerca',x+q*2.25,f);for(const s of[-1,1])quebra('arvore',x+s*(cw/2-2.2),z+(cima?1:-1)*(cd/2-2.5));if(rnd()<.5)quebra('boneco',x+cw/2-3,f+(cima?2:-2));if(rnd()<.4)quebra('banco',x-cw/2+3,z)});
  if(k=='p')cel((x,z,cw,cd)=>{if(rnd()<.9)loja(x,z,cw-R(5.5,7),cd-R(5.5,7),te.neon||rnd()<.35);else{quebra('banca',x,z);quebra('caixote',x+2.6,z+1);quebra('caixote',x-2.6,z)}for(const s of[-1,1])if(rnd()<.4)quebra(ESC(['caixote','banco','sebe']),x+s*(cw/2-1.6),z+R(-3,3))});
  if(k=='q'){mata(cx-w*.2,cz,w*.38,d*.6);mata(cx+w*.24,cz+d*.2,w*.3,d*.32);for(let q=0;q<14;q++)quebra('arvore',R(x0+3,X-3),R(z0+3,Z-3));rampa(cx+w*.24,cz-d*.22,0);for(let q=0;q<4;q++)monte(R(x0+3,X-3),R(z0+3,Z-3),R(1,2))}
  if(k=='m'){ // parquinho murado, com portões
   const m=3.2,g=3.4;for(const s of[-1,1]){const zz=s<0?z0+m:Z-m,xx=s<0?x0+m:X-m;muro(x0+m,zz,cx-g/2-.6,zz);muro(cx+g/2+.6,zz,X-m,zz);quebra('portao',cx,zz);muro(xx,z0+m,xx,cz-g/2-.6);muro(xx,cz+g/2+.6,xx,Z-m);quebra('portao',xx,cz,Math.PI/2)}
   for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])mata(cx+a*w*.27,cz+b*d*.27,w*.17,d*.17);const p=P(cx+w*.16,cz-3);p.cx('#e0a020',.2,2.6,.2,-1.4,1.3,0,0,0,.2).cx('#e0a020',.2,2.6,.2,1.4,1.3,0,0,0,-.2).cx('#d63a3a',3,.2,.2,0,2.6,0);quebra('banco',cx-5,cz-5);quebra('banco',cx+5,cz+5);quebra('boneco',cx-6,cz+5);rampa(cx,cz,ESC([0,Math.PI/2]))}
  if(k=='x'){for(let x=x0+6;x<X-5;x+=4.6){if(rnd()<.75)estac.push([x,z0+6,0]);if(rnd()<.75)estac.push([x,Z-6,Math.PI]);C(x+2.3,z0+6).cx(te.faixa,.15,.03,5,0,.08,0);C(x+2.3,Z-6).cx(te.faixa,.15,.03,5,0,.08,0)}rampa(cx,cz,Math.PI/2,6,8,2.8);for(let q=0;q<5;q++)quebra('cone',R(x0+4,X-4),cz+R(-5,5));for(const s of[-1,1])quebra('sebe',cx+s*12,cz)}
  if(k=='g'){const p=P(cx,cz+3);p.cx('#f4efe6',13,.6,8,0,5.2,0).cx('#d63a3a',13.2,.4,8.2,0,5.05,0,0,0,0,.2).cx(neveEm?te.telha:'#f4efe6',12.6,.25,7.6,0,5.6,0).cx('#ffe9b8',8,.1,4,0,4.82,0,0,0,0,te.luz?1.2:.3);for(const s of[-1,1]){p.cx('#c9ccd6',.5,5,.5,s*5.2,2.5,0);solido(cx+s*5.2-.3,cz+2.7,cx+s*5.2+.3,cz+3.3,5);quebra('bomba',cx+s*2.4,cz+4.4);quebra('bomba',cx+s*2.4,cz+1.6)}loja(cx,z0+7,Math.min(14,w-8),7);for(let q=0;q<3;q++)quebra('caixote',cx+9,cz+q*1.6);mata(X-6.5,Z-6.5,7,7)}
  if(k=='s'){ // o banco da cidade
   const p=P(cx,cz);p.cx('#e9e2d2',15,.8,12,0,.4,0).cx('#e9e2d2',13,6.5,9,0,3.8,-.6).cx('#d8cfba',14.4,.8,11.4,0,7.3,0).casco('#e9e2d2',[[4,7.7],[5.7,7.7],[5.7,7.9]],14,14);p.casco('#d8cfba',[[-5.6,7.7],[5.6,7.7],[0,10.3]],14.2,14.2);for(let i=0;i<6;i++)p.cil('#f7f2e6',.45,5.8,-5.6+i*2.24,3.7,4.6,{n:10});p.cx('#5a3a24',2.4,3.6,.2,0,2.5,3.95).cil('#ffc21a',1.1,.3,0,8.9,5.4,{n:16,rx:1.57,luz:.6}).cx('#ffc21a',4.6,.8,.2,0,6.6,5.75,0,0,0,.35);if(neveEm)p.cx(te.telha,14.6,.3,11.6,0,7.8,0);solido(cx-7.2,cz-5.8,cx+7.2,cz+5.4,8);bancos.push([cx,cz+9]);for(const s of[-1,1]){quebra('sebe',cx+s*6,cz+8);quebra('poste',cx+s*4,cz+8);mata(cx+s*(w/2-6),cz-d*.22,7,d*.4);quebra('banco',cx+s*10,cz+9,Math.PI/2)}}
  if(k=='a'){const p=P(cx,cz);if(neveEm){for(let i=0;i<6;i++){p.cone(te.arv,4.2-i*.65,3,0,2.6+i*1.7,0,{n:10,ry:i});for(let q=0;q<9;q++){const A=q*.7+i,r=(4.2-i*.65)*.82;p.bola(['#ff4d4d','#ffd23f','#5ad1ff'][q%3],.2,Math.sin(A)*r,1.6+i*1.7,Math.cos(A)*r,{d:0,luz:1.5})}}p.cone('#ffe14d',.7,1.3,0,13.2,0,{n:5,luz:1.4}).cil(te.pedra,3.4,.9,0,.45,0,{n:8});solido(cx-3,cz-3,cx+3,cz+3,8)}else{p.cil(te.pedra,4.6,1,0,.5,0,{n:12}).cil(te.mar2,4,.1,0,1.02,0,{n:12}).cil(te.pedra,.9,3,0,1.6,0,{n:8}).cil(te.pedra,2,.3,0,2.6,0,{n:10}).bola(te.neon?'#39f3ff':te.pred[0],.9,0,3.8,0,{luz:te.neon?1:0});solido(cx-3.9,cz-3.9,cx+3.9,cz+3.9,3)}for(let q=0;q<8;q++){const A=q*.785+.39,r=Math.min(w,d)*.3;quebra(['banco','sebe','banca','poste'][q%4],cx+Math.sin(A)*r,cz+Math.cos(A)*r,A)}for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])quebra('arvore',cx+a*(w/2-4),cz+b*(d/2-4))}
  if(k=='r'){for(let q=0;q<5;q++)rocha(R(x0+6,X-6),R(z0+6,Z-6),R(1.8,3.8));for(let q=0;q<9;q++)quebra('arvore',R(x0+3,X-3),R(z0+3,Z-3));rampa(cx,cz,ESC([0,1.57,3.14]))}
  if(k=='d')cel((x,z,cw)=>{if(rnd()<.75){domo(x,z,Math.min(5.6,cw/2-3.4));quebra('caixote',x+cw/2-2,z)}else for(let q=0;q<4;q++)quebra('arvore',x+R(-4,4),z+R(-4,4))});
  if(k=='t'){for(let u=0;u<4;u++)for(let v=0;v<3;v++)if(rnd()<.72)cont(x0+w*(u+.5)/4,z0+d*(v+.5)/3,rnd()<.5,rnd()<.4?2:1);for(let q=0;q<5;q++)quebra('caixote',R(x0+3,X-3),R(z0+3,Z-3))}
  for(let x=x0+4;x<X-2;x+=13){quebra('poste',x,z0+1.1);quebra('poste',x+6,Z-1.1)}for(let z=z0+11;z<Z-5;z+=14)quebra('poste',x0+1.1,z);quebra('hidrante',X-1.1,z0+1.1);
 }
 // cinturão de mata ou de pedras na beira do mar, com aberturas
 for(let s=0;s<4;s++)for(let u=M0+48;u<-M0-46;u+=9){if(rnd()<.3)continue;for(let v=-M0-24;v>-M0-54;v-=TL/2){const[a,b]=[[u,v],[u,-v],[v,u],[-v,u]][s],ok=[[0,0],[4,0],[-4,0],[0,4],[0,-4]].every(([p,q])=>{const k=tile(a+p,b+q);return k>=0&&t[k]!=MAR&&t[k]!=RUA&&!ehRua(a+p*1.8,b+q*1.8)});if(ok){if(te==TEMAS.deserto||te.luaa||rnd()<.15)rocha(a,b,R(2,3.4));else mata(a,b,8,6);break}}}
 for(let q=0;q<230;q++){const s=Math.floor(R(0,4)),u=R(M0+60,-M0-60),v=-M0-R(37,50);const[a,b]=[[u,v],[u,-v],[v,u],[-v,u]][s];if(q%4==0&&tile(a,b)>=0&&t[tile(a,b)]!=MAR&&t[tile(a,b)]!=RUA&&!ehRua(a+6,b)&&!ehRua(a-6,b)&&!ehRua(a,b+6)&&!ehRua(a,b-6))te.neve||te==TEMAS.deserto||te.luaa?rocha(a,b,R(1.4,2.8)):mata(a,b,7,7);else quebra('arvore',a,b)}
 // chão com manchas suaves, sem quadriculado
 const pc=new T.Color(),pd=new T.Color(),rui=(x,z)=>.5+.25*Math.sin(x*.11+Math.sin(z*.07)*2)+.25*Math.sin(z*.13+Math.cos(x*.09)*2),PAR={[GRAMA]:[te.grama,te.grama2],[RUA]:[te.rua,te.rua2],[AREIA]:[te.areia,te.grama],[CALC]:[te.calc,te.patio],[PATIO]:[te.patio,te.rua2]};
 const quad=(p,x,z,s,y,[a,b])=>{const v=[[x,z],[x,z+s],[x+s,z+s],[x+s,z]],c=v.map(([x,z])=>{pc.set(a).lerp(pd.set(b),rui(x,z));return[pc.r,pc.g,pc.b]});for(const i of[0,1,2,0,2,3]){p.p.push(v[i][0],y,v[i][1]);p.c.push(...c[i]);p.l.push(0)}};
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=t[I(i,j)];if(k==MAR)continue;const x=mx(i)+TL/2,z=mx(j)+TL/2,p=C(x,z),y=k==RUA?0:.05;for(const a of[0,1])for(const b of[0,1])quad(p,mx(i)+a*TL/2,mx(j)+b*TL/2,TL/2,y,PAR[k]);
  for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])if(dentro(i+a,j+b)&&t[I(i+a,j+b)]==MAR)p.cx(k==RUA?te.calc:te.pedra,a?.5:TL,1.2,a?TL:.5,a*(TL/2-.2),-.58,b*(TL/2-.2));
  if(k==GRAMA||k==AREIA){for(let n=0;n<(k==AREIA?1:3);n++){const a=R(-2.6,2.6),b=R(-2.6,2.6),u=rnd();if(u<.45)for(let q=0;q<3;q++)p.cone(neveEm?'#7f98b0':te.luaa?'#8a8ea2':te==TEMAS.deserto?'#a9793f':te.arv2,.1,R(.4,.8),a+q*.18,.3,b+q*.1,{n:3,rz:(q-1)*.3});else if(u<.6&&!te.luaa&&!neveEm)p.cone(ESC(['#ff6f91','#ffd23f','#ffffff','#b06bff']),.18,.3,a,.25,b,{n:5});else if(u<.72)p.bola(te.pedra,R(.2,.45),a,.12,b,{d:0});else if(neveEm&&u<.85)p.bola('#e8f0fb',R(.5,1.1),a,0,b,{d:1,sy:.25});else if(te.luaa)p.cil('#8f93a6',R(.5,1.3),.04,a,.07,b,{n:9})}}
  if(k==RUA){ruaTiles.push([i,j]);const h=xs.includes(i),v=xs.includes(i-1),hz=zs.includes(j),vz=zs.includes(j-1),vert=h||v,hori=hz||vz,F=te.faixa;
   if(rnd()<.06)p.cil(te.rua2,.6,.03,R(-1.5,1.5),.015,R(-1.5,1.5),{n:10});if(neveEm&&rnd()<.3)p.bola('#c3d0e6',R(.6,1.4),R(-2.5,2.5),0,R(-2.5,2.5),{d:1,sy:.03});
   if(vert&&!hori){if(h)p.cx(F,.22,.02,2.6,TL/2,.025,0);if(zs.includes(j+1)||zs.includes(j-2))for(let q=0;q<4;q++)p.cx(F,.75,.02,2.2,-2.2+q*1.5,.03,0)}
   if(hori&&!vert){if(hz)p.cx(F,2.6,.02,.22,0,.025,TL/2);if(xs.includes(i+1)||xs.includes(i-2))for(let q=0;q<4;q++)p.cx(F,2.2,.02,.75,0,.03,-2.2+q*1.5)}
   if(hori&&!vert)for(const s of[-1,1])if(dentro(i,j+s)&&t[I(i,j+s)]==MAR){p.cx(te.muro,TL,1,.45,0,.5,s*(TL/2-.1)).cx(cap,TL,.18,.65,0,1.05,s*(TL/2-.1))}
   if(!(vert&&hori)&&rnd()<.028)aceleras.push({x,z,g:vert?(h?0:Math.PI):(hz?-Math.PI/2:Math.PI/2)})}
 }
 for(const r of rampas){const p=P(r.x,r.z,r.g);p.casco('#b5743a',[[-r.c/2,0],[r.c/2,0],[r.c/2,r.h]],r.l,r.l);const a=Math.atan2(r.h,r.c);for(let q=0;q<7;q++)p.cx(q%2?'#d99a52':'#c98645',r.l,.12,r.c/7-.08,0,r.h*(q+.5)/7+.05,-r.c/2+r.c*(q+.5)/7,-a);p.cx('#ffd23f',r.l,.14,.4,0,r.h,r.c/2-.25,-a);for(const k in qb)qb[k]=qb[k].filter(q=>Math.hypot(q.x-r.x,q.z-r.z)>r.c*.8)}
 for(const k in qb)qb[k]=qb[k].filter(q=>k=='portao'||!(sol[tile(q.x,q.z)]||[]).some(b=>q.x>b.x0-.6&&q.x<b.x1+.6&&q.z>b.z0-.6&&q.z<b.z1+.6));
 const g=new T.Group(),mat=(l,m,s)=>{for(const p of l)if(p.p.length){const me=new T.Mesh(p.geo(),m);me.geometry.computeBoundingSphere();me.castShadow=s;me.receiveShadow=true;me.matrixAutoUpdate=false;g.add(me)}};mat(chao,FOSCO,false);mat(pred,PREDIO,true);
 const mar=new T.Mesh(new T.PlaneGeometry(1400,1400),new T.MeshLambertMaterial({color:te.mar}));mar.rotation.x=-Math.PI/2;mar.position.y=-.75;mar.receiveShadow=true;g.add(mar);
 const m4=new T.Matrix4(),esp=new T.InstancedMesh(new T.BoxGeometry(2.4,.04,.22),new T.MeshBasicMaterial({color:te.mar2}),420);let ne=0;for(let q=0;q<6000&&ne<420;q++){const x=R(M0-30,-M0+30),z=R(M0-30,-M0+30),i=tile(x,z);if(i<0||t[i]==MAR)esp.setMatrixAt(ne++,m4.makeScale(R(.4,1.3),1,1).setPosition(x,-.7,z))}esp.count=ne;esp.computeBoundingSphere();g.add(esp);
 // coisas que quebram, em lotes por pedaço do mapa para o celular desenhar só o que aparece
 const lote=[],E3=new T.Vector3(),q4=new T.Quaternion(),up=new T.Vector3(0,1,0),qt=Array.from({length:N*N},()=>null),Q=3;
 for(const k in qb){const ge=modeloQuebra(k,te),gr={};for(const o of qb[k]){const c=lim(Math.floor((o.x-M0)/LADO*Q),0,Q-1)+Q*lim(Math.floor((o.z-M0)/LADO*Q),0,Q-1);(gr[c]||(gr[c]=[])).push(o)}
  for(const c in gr){const l=gr[c],im=new T.InstancedMesh(ge,FOSCO,l.length);l.forEach((o,i)=>{o.i=i;o.im=im;const e=k=='arvore'?R(.85,1.35):1;o.m=new T.Matrix4().compose(new T.Vector3(o.x,.05,o.z),q4.setFromAxisAngle(up,o.g),E3.set(e,e,e));im.setMatrixAt(i,o.m);const ti=tile(o.x,o.z);(qt[ti]||(qt[ti]=[])).push(o)});im.castShadow=true;im.receiveShadow=true;im.computeBoundingSphere();lote.push(im);g.add(im)}}
 // poças de luz dos postes
 let poca=null;if(te.luz&&qb.poste&&brilho){const l=qb.poste,pl=new T.PlaneGeometry(1,1);pl.rotateX(-Math.PI/2);poca=new T.InstancedMesh(pl,new T.MeshBasicMaterial({map:brilho,color:te.luz,transparent:true,opacity:.55,blending:T.AdditiveBlending,depthWrite:false}),l.length);l.forEach((o,i)=>{o.pi=i;o.pm=new T.Matrix4().makeScale(10,1,10).setPosition(o.x,.24,o.z);poca.setMatrixAt(i,o.pm)});poca.computeBoundingSphere();g.add(poca)}
 const ac=new Peca(()=>.5);for(let q=0;q<3;q++){const c=['#ffe14d','#ff9f1c','#ff5a1f'][q];for(const s of[-1,1])ac.cx(c,1.9,.05,.6,s*.75,.06,-1.3+q*1.3,0,s*.6,0,.9)}
 const im=new T.InstancedMesh(ac.geo(),FOSCO,Math.max(1,aceleras.length));aceleras.forEach((o,i)=>im.setMatrixAt(i,m4.makeRotationY(o.g).setPosition(o.x,0,o.z)));im.count=aceleras.length;im.frustumCulled=false;g.add(im);
 const zero=new T.Matrix4().makeScale(0,0,0),livre=new Uint8Array(N*N);for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=I(i,j),x=mx(i)+TL/2,z=mx(j)+TL/2;livre[k]=t[k]!=MAR&&!(sol[k]||[]).some(b=>x>b.x0-1.4&&x<b.x1+1.4&&z>b.z0-1.4&&z<b.z1+1.4)?1:0}
 const poe=(o,v)=>{o.v=v;o.im.setMatrixAt(o.i,v?o.m:zero);o.im.instanceMatrix.needsUpdate=true;if(poca&&o.pm){poca.setMatrixAt(o.pi,v?o.pm:zero);poca.instanceMatrix.needsUpdate=true}};
 return{id,te,t,g,sol,qt,rampas,aceleras,ruaTiles,estac,marMoedas,bancos,livre,tile,xs,zs,QUEBRAS,mar,
  centro:(i)=>[mx(i%N)+TL/2,mx(Math.floor(i/N))+TL/2],tipo:(x,z)=>{const i=tile(x,z);return i<0?MAR:t[i]},
  altura(x,z){for(const r of rampas){const dx=x-r.x,dz=z-r.z;if(dx*dx+dz*dz>60)continue;const f=dx*r.s+dz*r.k,l=dx*r.k-dz*r.s;if(Math.abs(l)<r.l/2&&Math.abs(f)<r.c/2)return r.h*(f/r.c+.5)}return 0},
  quebra(o){poe(o,0)},refaz(){for(const k in qb)for(const o of qb[k])if(!o.v)poe(o,1)},
  solta(){g.traverse(o=>{o.geometry&&o.geometry.dispose();o.dispose&&o.dispose()})}};
}

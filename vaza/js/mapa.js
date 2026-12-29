// Monta cada mapa: ruas, quarteirões, rio com pontes, praia, ilhas, rampas e coisas que quebram
import {T,Peca,FOSCO,PREDIO} from './geo.js';
import {semente,lim} from './util.js';
export const N=62,TL=8,LADO=N*TL,M0=-LADO/2;
export const RUA=1,GRAMA=0,MAR=2,AREIA=3,CALC=4,PATIO=5;
export const TEMAS={
 cidade:{ceu:'#8fd3f0',nev:'#bfe6f2',sol:'#fff0d0',si:2.5,hc:'#cfefff',hs:'#8f8a6a',hi:1.5,grama:'#7cc05a',grama2:'#6db34e',rua:'#565b66',faixa:'#f6efd8',calc:'#d9cfbd',areia:'#f6dd9c',mar:'#1fa3c4',mar2:'#3cc0d6',patio:'#8b8f99',
  pred:['#ff9f6b','#ffd58a','#f7f0e0','#7ec8c0','#f2849e','#9db4e8'],jan:'#35536b',arv:'#3f9b4f',tronco:'#8a5a33',blocos:'ppppccccqxgoa',ad:1,g:26,pedra:'#a7a196'},
 deserto:{ceu:'#ffd9a0',nev:'#ffd3a1',sol:'#ffe2b0',si:2.7,hc:'#ffe9c9',hs:'#b5673a',hi:1.3,grama:'#e39a56',grama2:'#d98c49',rua:'#6e5f58',faixa:'#ffe9b8',calc:'#e8b679',areia:'#f3c783',mar:'#2a9d8f',mar2:'#4fc4b0',patio:'#c98650',
  pred:['#c96f43','#e8b07a','#f3dcb5','#a85436'],jan:'#4a3328',arv:'#4f8f4a',tronco:'#4f8f4a',blocos:'rrrraaccggxoq',ad:.82,g:26,pedra:'#b85c38'},
 neve:{ceu:'#cfe3f5',nev:'#dcebf7',sol:'#fff4e6',si:2.1,hc:'#ffffff',hs:'#8fa6c4',hi:1.7,grama:'#f2f7fc',grama2:'#e4edf7',rua:'#7e8a9c',faixa:'#ffffff',calc:'#cbd8e6',areia:'#dbe7f2',mar:'#3d7ea6',mar2:'#5b9fc4',patio:'#a9b7c8',
  pred:['#a4452f','#7a4a2b','#c98a4b','#5d7a8c'],jan:'#ffdf8a',janLuz:.7,arv:'#2f6d5a',tronco:'#6b4a32',blocos:'ccccqqqrrgxoa',ad:.6,g:26,pedra:'#8d9bb0',neve:1},
 noite:{ceu:'#241b5e',nev:'#33287a',sol:'#c3b8ff',si:1.9,hc:'#8d86ff',hs:'#5a3a86',hi:2.3,grama:'#3c6b74',grama2:'#366169',rua:'#45466b',faixa:'#ffe27a',calc:'#6f6aa3',areia:'#8277b0',mar:'#1d3f94',mar2:'#2f5fc9',patio:'#575889',
  pred:['#3d3a78','#5a3478','#28446e','#6a2f5e'],jan:'#ffd866',janLuz:1,arv:'#2f7a6b',tronco:'#4a3a4a',blocos:'pppppttttxxogq',ad:.95,g:26,pedra:'#54527c',neon:1},
 lua:{ceu:'#0a0c18',nev:'#171a2c',sol:'#ffffff',si:3,hc:'#8e9ac8',hs:'#4a4a5c',hi:.95,grama:'#b9bcc8',grama2:'#adb0be',rua:'#767b8f',faixa:'#7df9ff',calc:'#9599ab',areia:'#c9ccd6',mar:'#5a2f9e',mar2:'#9a5fe0',patio:'#8a8ea2',
  pred:['#e9ecf4','#c7cede','#ff8c42','#8aa0d6'],jan:'#7df9ff',janLuz:.9,arv:'#b06bff',tronco:'#dcdff0',blocos:'rrrrddddxxagt',ad:.85,g:11,pedra:'#8b8ea0',luaa:1},
};
const QUEBRAS={ // o que quebra: raio, peso (quanto freia), pontos
 poste:{r:.5,f:.95,pt:10,h:5},arvore:{r:.75,f:.86,pt:10,h:3},cerca:{r:1.1,f:.98,pt:5,h:1},cone:{r:.4,f:1,pt:3,h:.7},caixote:{r:.8,f:.94,pt:8,h:1.2},banca:{r:1.3,f:.88,pt:25,h:2},hidrante:{r:.4,f:.95,pt:15,h:1},bomba:{r:.8,f:.9,pt:40,h:2}};
function modeloQuebra(t,te){const p=new Peca(()=>.5);
 if(t=='poste')te.luaa||te.neon?p.cil('#3b3b5a',.12,4.6,0,2.3,0,{n:6}).cx('#7df9ff',.35,.6,.35,0,4.7,0,0,0,0,1.2):p.cil('#4c5560',.12,4.6,0,2.3,0,{n:6}).cx('#4c5560',1.3,.12,.16,.5,4.6,0).cx('#fff2c4',.6,.14,.3,1,4.52,0,0,0,0,.8);
 if(t=='arvore'){if(te==TEMAS.deserto)p.cil(te.arv,.38,2.8,0,1.4,0,{n:7}).cil(te.arv,.22,1,.7,1.7,0,{n:6}).cil(te.arv,.2,.8,.35,1.3,0,{n:6,rz:1.57}).cil(te.arv,.22,.8,-.65,2.1,0,{n:6}).cil(te.arv,.2,.7,-.3,1.8,0,{n:6,rz:1.57});
  else if(te.neve)p.cil(te.tronco,.2,.8,0,.4,0,{n:6}).cone(te.arv,1.4,1.7,0,1.5,0).cone('#f4faff',1.1,1.3,0,2.5,0).cone(te.arv,.8,1.2,0,3.3,0).cone('#fff',.4,.6,0,3.9,0);
  else if(te.luaa)p.cil(te.tronco,.18,1.8,0,.9,0,{n:6}).bola(te.arv,1,0,2.2,0,{sy:.6,luz:.5}).bola('#e6c8ff',.25,.5,2.6,.3,{luz:.8});
  else p.cil(te.tronco,.2,1.4,0,.7,0,{n:6}).bola(te.arv,1.25,0,2.2,0).bola(te.arv,.85,.65,2.9,.2).bola(te.arv,.8,-.6,2.7,-.3)}
 if(t=='cerca'){const c=te==TEMAS.cidade?'#fff':te.neon?'#8f7bff':'#a9764a';for(const x of[-.8,0,.8])p.cx(c,.16,1,.1,x,.5,0);p.cx(c,2.1,.13,.08,0,.75,0).cx(c,2.1,.13,.08,0,.4,0)}
 if(t=='cone')p.cone('#ff6b1a',.32,.85,0,.45,0,{n:8}).cx('#ff6b1a',.7,.06,.7,0,.04,0).cil('#fff',.2,.14,0,.45,0,{n:8,t:.75});
 if(t=='caixote')p.cx('#c98d4e',1.2,1.2,1.2,0,.6,0).cx('#96612f',1.26,.16,1.26,0,.12,0).cx('#96612f',1.26,.16,1.26,0,1.1,0);
 if(t=='banca'){p.cx('#c1121f',2,1,1.4,0,.5,0).cx('#fff4dc',2.1,.1,1.5,0,1.05,0);for(let i=0;i<5;i++)p.cx(i%2?'#fff':'#e63946',.5,.1,2,-1+i*.5,2.1,0,.12);for(const x of[-1,1])p.cx('#fff',.08,1.1,.08,x,1.55,.7);for(let i=0;i<4;i++)p.bola(['#ff9f1c','#6bbf59','#e63946','#ffd23f'][i],.22,-.7+i*.45,1.22,0,{d:0})}
 if(t=='hidrante')p.cil('#e63946',.24,.8,0,.4,0,{n:8}).bola('#e63946',.25,0,.82,0).cil('#ffd23f',.12,.7,0,.55,0,{n:6,rz:1.57});
 if(t=='bomba')p.cx('#e63946',1,1.7,.7,0,.85,0).cx('#fff',.7,.5,.74,0,1.25,0).cx('#17181c',.5,.2,.76,0,1.3,0);
 return p.geo()}
export function criaMapa(id){
 const te=TEMAS[id],rnd=semente({cidade:11,deserto:23,neve:37,noite:41,lua:59}[id]),R=(a,b)=>a+rnd()*(b-a),ESC=l=>l[Math.floor(rnd()*l.length)];
 const t=new Uint8Array(N*N),sol=Array.from({length:N*N},()=>null),rampas=[],qb={},aceleras=[],ruaTiles=[],estac=[],marMoedas=[],pinta=[];
 const I=(i,j)=>j*N+i,dentro=(i,j)=>i>=0&&j>=0&&i<N&&j<N,mx=i=>M0+i*TL,tile=(x,z)=>{const i=Math.floor((x-M0)/TL),j=Math.floor((z-M0)/TL);return dentro(i,j)?I(i,j):-1};
 // contorno: mar por fora, praia, depois a cidade
 const B=7;
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const d=Math.min(i,j,N-1-i,N-1-j)+Math.round(Math.sin(i*.5)*.6+Math.cos(j*.45)*.6);t[I(i,j)]=d<B-2?MAR:d<B?AREIA:GRAMA}
 const corta=()=>{const l=[];let p=B+1;while(p<N-B-2){l.push(p);p+=7+Math.floor(rnd()*3)}return l};
 const xs=corta(),zs=corta(),x1=xs[xs.length-1]+1,z1=zs[zs.length-1]+1;
 // rio: ocupa a faixa entre duas ruas, com pontes nas ruas que cruzam
 const rio=1+Math.floor(rnd()*(xs.length-3)),ra=xs[rio]+3,rb=xs[rio+1]-2;
 for(let j=0;j<N;j++)for(let i=ra;i<=rb;i++)if(rb-ra>=1&&i<=ra+3)t[I(i,j)]=MAR;
 for(const x of xs)for(let j=zs[0];j<=z1;j++)t[I(x,j)]=t[I(x+1,j)]=RUA;
 for(const z of zs)for(let i=xs[0];i<=x1;i++)t[I(i,z)]=t[I(i,z+1)]=RUA;
 // ilhas com tesouro, só para quem anda na água ou voa
 for(const [ci,cj] of[[2,Math.floor(N*.3)],[N-4,Math.floor(N*.6)],[Math.floor(N*.55),2],[Math.floor(N*.35),N-4]]){for(const[a,b]of[[0,0],[1,0],[0,1],[1,1]])t[I(ci+a,cj+b)]=AREIA;marMoedas.push([mx(ci+1),mx(cj+1)])}
 const caixas=[];
 function solido(x0,z0,x1,z1,h,o={}){const b={x0,x1,z0,z1,h,...o};caixas.push(b);for(let j=Math.floor((z0-M0)/TL);j<=Math.floor((z1-M0-.01)/TL);j++)for(let i=Math.floor((x0-M0)/TL);i<=Math.floor((x1-M0-.01)/TL);i++)if(dentro(i,j))(sol[I(i,j)]||(sol[I(i,j)]=[])).push(b);return b}
 const quebra=(k,x,z,g=0)=>{const i=tile(x,z);if(i<0||t[i]==MAR||(t[i]==RUA&&k!='cone'))return;(qb[k]||(qb[k]=[])).push({k,x,z,g,v:1})};
 const rampa=(x,z,g,l=5,c=8,h=2.4)=>rampas.push({x,z,g,l,c,h,s:Math.sin(g),k:Math.cos(g)});
 // peças por pedaço do mapa
 const CH=8,NC=Math.ceil(N/CH),chao=[],pred=[];for(let i=0;i<NC*NC;i++){chao.push(new Peca(rnd));pred.push(new Peca(rnd))}
 const ped=(x,z)=>lim(Math.floor((z-M0)/TL/CH),0,NC-1)*NC+lim(Math.floor((x-M0)/TL/CH),0,NC-1);
 const C=(x,z)=>chao[ped(x,z)].em(x,0,z),P=(x,z,g=0)=>pred[ped(x,z)].em(x,0,z,g);
 function predio(x,z,w,d){const h=rnd()<.25?R(11,15):R(4.5,10),c=ESC(te.pred),p=P(x,z);
  p.cx(c,w,h,d,0,h/2,0);p.cx(te.neve?'#fff':te.luaa?'#fff':'#00000022'.slice(0,7),0.01,.01,.01,0,-1,0);
  p.cx(te.neve?'#ffffff':c,w+.5,.4,d+.5,0,h+.1,0).cx(te.neve?'#f1f6fb':te.calc,w-.5,.12,d-.5,0,h+.33,0);
  for(let y=1.9;y<h-1;y+=2.5){const L=te.janLuz?(rnd()<.6?te.janLuz:0):0;for(let a=-w/2+1.3;a<w/2-.6;a+=2.2)p.cx(te.jan,1.2,1.2,.1,a,y,d/2+.03,0,0,0,L);for(let a=-d/2+1.3;a<d/2-.6;a+=2.2)p.cx(te.jan,.1,1.2,1.2,w/2+.03,y,a,0,0,0,L).cx(te.jan,.1,1.2,1.2,-w/2-.03,y,a,0,0,0,L)}
  const q=rnd();if(q<.35)p.cx('#b9bcc4',1.6,1,1.6,-w/4,h+.9,d/5).cil('#8d9099',.5,.2,-w/4,h+1.45,d/5,{n:8});else if(q<.6)p.cil('#a66a3f',.9,1.6,w/5,h+1.5,-d/6,{n:8}).cone('#7d4a2a',1.1,.8,w/5,h+2.6,-d/6);else if(q<.8&&!te.neve)p.cx('#6db34e',w*.6,.3,d*.5,0,h+.5,0);
  if(te.neon&&rnd()<.6)p.cx(ESC(['#ff3cac','#39f3ff','#fff04d','#8dff57']),w*.7,.9,.2,0,h*.62,d/2+.15,0,0,0,1.3);
  else if(!te.luaa&&rnd()<.5){const s=ESC(['#e63946','#18a999','#ffb703','#2f6fde']);p.cx(s,w*.8,.2,1.5,0,2.9,d/2+.7,.25)}
  solido(x-w/2,z-d/2,x+w/2,z+d/2,h)}
 function casa(x,z,w,d){const c=ESC(te.pred),p=P(x,z),h=3.2;p.cx(c,w,h,d,0,h/2,0).cx(te.jan,1.1,1.1,.1,-w/4,1.7,d/2+.03,0,0,0,te.janLuz||0).cx('#7a4a2b',1,2,.1,w/4,1,d/2+.03);
  p.casco(te.neve?'#ffffff':'#b8432f',[[-d/2-.5,h],[d/2+.5,h],[0,h+2.6]],w+.8,w+.8);p.cx('#8a8580',.7,1.6,.7,w/4,h+1.9,-d/5);solido(x-w/2,z-d/2,x+w/2,z+d/2,h+1.5)}
 function rocha(x,z,r){const p=P(x,z,R(0,6)),h=r*R(.8,1.7);p.bola(te.pedra,r,0,h*.3,0,{sy:h/r,d:1}).bola(te.pedra,r*.6,r*.5,h*.15,r*.4,{d:1});if(te.neve)p.bola('#fff',r*.72,0,h*.75,0,{sy:.8});solido(x-r*.8,z-r*.8,x+r*.8,z+r*.8,h)}
 function domo(x,z,r){const p=P(x,z);p.bola('#dfe6f5',r,0,.4,0,{d:2,sy:.85}).cil('#ff8c42',r*1.04,.8,0,.4,0,{n:16}).cil('#7df9ff',r*.3,.3,0,r*.88,0,{n:10,luz:.8});for(let i=0;i<6;i++){const a=i*1.047;p.cx('#7df9ff',.9,.9,.2,Math.sin(a)*r*.88,r*.42,Math.cos(a)*r*.88,-.45,a,0,.8)}solido(x-r*.85,z-r*.85,x+r*.85,z+r*.85,r*.8)}
 function cont(x,z,dx,cor,pilha){const w=dx?6:2.6,d=dx?2.6:6,p=P(x,z);for(let n=0;n<pilha;n++){const c=n?ESC(['#e63946','#ffb703','#18a999','#2f6fde']):cor;p.cx(c,w,2.5,d,0,1.3+n*2.55,0);for(let a=-2.4;a<=2.4;a+=.8)dx?p.cx('#00000000'.slice(0,7),.1,2.1,d+.08,a,1.3+n*2.55,0):p.cx('#000000',w+.08,2.1,.1,0,1.3+n*2.55,a)}solido(x-w/2,z-d/2,x+w/2,z+d/2,2.5*pilha)}
 // quarteirões
 const PONTOS=[];
 for(let a=0;a<xs.length-1;a++)for(let b=0;b<zs.length-1;b++){
  const i0=xs[a]+2,i1=xs[a+1]-1,j0=zs[b]+2,j1=zs[b+1]-1,x0=mx(i0),X=mx(i1+1),z0=mx(j0),Z=mx(j1+1);
  if(a==rio){ // margem do rio: parque, com rampas que pulam a água
   for(let q=0;q<5;q++)quebra('arvore',mx(ra)-R(1.5,4),R(z0+2,Z-2));if(b%2==0){const z=(z0+Z)/2;rampa(mx(ra)-5,z,Math.PI/2,7,8,2.6);rampa(mx(ra+4)+(mx(rb+3)-mx(ra+4))/2,z,-Math.PI/2,7,7,2.4)}continue}
  const k=ESC(te.blocos),cx=(x0+X)/2,cz=(z0+Z)/2,w=X-x0,d=Z-z0,pav={p:CALC,c:GRAMA,q:GRAMA,x:PATIO,g:PATIO,o:AREIA,a:CALC,r:GRAMA,d:CALC,t:PATIO}[k];
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)t[I(i,j)]=pav;
  const nx=w>48?3:2,nz=d>48?3:2,cel=(f)=>{for(let u=0;u<nx;u++)for(let v=0;v<nz;v++)f(x0+w*(u+.5)/nx,z0+d*(v+.5)/nz,w/nx,d/nz,u,v)};
  if(k=='p')cel((x,z,cw,cd)=>{if(rnd()<.86)predio(x,z,cw-R(7,9),cd-R(7,9));else{quebra('banca',x,z);quebra('caixote',x+2.5,z+1)}});
  if(k=='c')cel((x,z,cw,cd)=>{casa(x,z,R(7,9),R(6,8));for(let f=-1;f<=1;f++)quebra('cerca',x+f*2.4,z+cd/2-2);quebra('arvore',x+cw/2-2.6,z-cd/2+3)});
  if(k=='q'){for(let q=0;q<12;q++)quebra('arvore',R(x0+3,X-3),R(z0+3,Z-3));rampa(cx,cz-6,0,6,8,2.5);quebra('banca',cx+9,cz+6)}
  if(k=='x'){for(let q=0;q<4;q++){estac.push([x0+8+q*5,z0+8,0]);if(q!=2)estac.push([x0+8+q*5,Z-8,Math.PI])}rampa(cx,cz,Math.PI/2,6,9,3);for(let q=0;q<5;q++)quebra('cone',R(x0+4,X-4),cz+R(-7,7))}
  if(k=='g'){const p=P(cx,cz);p.cx('#fff',14,.6,9,0,5.3,0).cx('#e63946',14.2,.35,9.2,0,5.15,0);for(const s of[-1,1]){p.cx('#d8dbe2',.5,5,.5,s*5.5,2.5,0);solido(cx+s*5.5-.3,cz-.3,cx+s*5.5+.3,cz+.3,5);quebra('bomba',cx+s*2.6,cz+1.4);quebra('bomba',cx+s*2.6,cz-1.4)}predio(cx,z0+7,12,6);PONTOS.push([cx,cz+9])}
  if(k=='o'){rampa(cx-8,cz,0,6,9,3.2);rampa(cx+8,cz,Math.PI,6,9,3.2);cont(cx,cz-9,1,'#ffb703',1);for(let q=0;q<9;q++)quebra(q%3?'caixote':'cone',R(x0+3,X-3),R(z0+3,Z-3))}
  if(k=='a'){const p=P(cx,cz);p.cil(te.pedra,5,1,0,.5,0,{n:12}).cil(te.mar2,4.4,.1,0,1.02,0,{n:12}).cil(te.pedra,1,3,0,1.6,0,{n:8}).bola(te.neon?'#39f3ff':te.pred[0],1,0,3.6,0,{luz:te.neon?1:0});solido(cx-4.2,cz-4.2,cx+4.2,cz+4.2,3);for(let q=0;q<8;q++){const A=q*.785;quebra(q%2?'arvore':'banca',cx+Math.sin(A)*13,cz+Math.cos(A)*13)}}
  if(k=='r'){for(let q=0;q<4;q++)rocha(R(x0+6,X-6),R(z0+6,Z-6),R(1.8,4));for(let q=0;q<6;q++)quebra('arvore',R(x0+3,X-3),R(z0+3,Z-3));rampa(cx,cz,ESC([0,1.57,3.14]),6,8,2.8)}
  if(k=='d')cel((x,z,cw)=>{rnd()<.75?domo(x,z,Math.min(6.5,cw/2-4)):quebra('arvore',x,z)});
  if(k=='t'){for(let u=0;u<3;u++)for(let v=0;v<3;v++)if(rnd()<.8)cont(x0+w*(u+.5)/3,z0+d*(v+.5)/3,rnd()<.5,ESC(['#e63946','#ffb703','#18a999','#2f6fde']),rnd()<.35?2:1)}
  for(let x=x0+5;x<X-3;x+=17){quebra('poste',x,z0+1.2);quebra('poste',x+8,Z-1.2)}quebra('hidrante',x0+1.5,z0+1.5);
 }
 for(let q=0;q<46;q++){const s=Math.floor(R(0,4)),u=R(M0+80,-M0-80),v=-M0-R(38,50);quebra('arvore',...[[u,v],[u,-v],[v,u],[-v,u]][s])}
 // rampas da praia para o mar
 // chão
 const COR={[GRAMA]:te.grama,[RUA]:te.rua,[AREIA]:te.areia,[CALC]:te.calc,[PATIO]:te.patio};
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=t[I(i,j)];if(k==MAR)continue;const x=mx(i)+TL/2,z=mx(j)+TL/2,p=C(x,z);
  let c=COR[k];if(k==GRAMA&&(i+j)%2)c=te.grama2;const alto=k==RUA?-.5:-.44;
  p.cx(c,TL,1,TL,0,alto,0);
  // detalhes pequenos no chão
  if(k==GRAMA||k==AREIA){const q=k==AREIA?1:3;for(let n=0;n<q;n++){const a=R(-3.5,3.5),b=R(-3.5,3.5),u=rnd();if(k==AREIA)p.cx(u<.5?'#ffffff':te.pedra,.35,.08,.35,a,.08,b,0,u*6);else if(u<.62)p.cone(te.neve?'#cfe0ee':te.luaa?'#9a9dad':te==TEMAS.deserto?'#a9793f':te.neon?'#4f8f8a':'#5aa33f',.22,.6,a,.3,b,{n:4,ry:u*9});else if(u<.8&&!te.luaa)p.cone(['#ff6f91','#ffd23f','#ffffff','#b06bff'][Math.floor(rnd()*4)],.2,.3,a,.22,b,{n:5});else if(te.luaa)p.cil('#8f93a6',R(.5,1.3),.04,a,.07,b,{n:9});else if(u<.9)p.bola(te.pedra,.32,a,.15,b,{d:0})}}
  if(k==RUA&&rnd()<.09)p.cil(te.neon?'#5b5c8a':'#454a54',.6,.03,R(-2,2),.015,R(-2,2),{n:10});
  if(k==CALC&&rnd()<.5){p.cx(te.areia,TL-.3,.02,.12,0,.07,0).cx(te.areia,.12,.02,TL-.3,0,.07,0)}
  if(k==RUA){ruaTiles.push([i,j]);const h=xs.includes(i),v=xs.includes(i-1),hz=zs.includes(j),vz=zs.includes(j-1),vert=h||v,hori=hz||vz;
   if(vert&&!hori){if(h){p.cx(te.faixa,.28,.02,3.6,TL/2,.03,0)}if(j%3==0&&zs.includes(j+1))0;
     if(zs.includes(j+1)||zs.includes(j-2))for(let q=0;q<5;q++)p.cx(te.faixa,.8,.02,2.6,-3.2+q*1.6,.03,0)}
   if(hori&&!vert){if(hz)p.cx(te.faixa,3.6,.02,.28,0,.03,TL/2);if(xs.includes(i+1)||xs.includes(i-2))for(let q=0;q<5;q++)p.cx(te.faixa,2.6,.02,.8,0,.03,-3.2+q*1.6)}
   // ponte
   const ag=(a,b)=>dentro(a,b)&&t[I(a,b)]==MAR;if(hori&&!vert){for(const s of[-1,1])if(ag(i,j+s)){p.cx('#e8e2d4',TL,.9,.4,0,.45,s*(TL/2+.1))}}
   if(!(vert&&hori)&&rnd()<.028)aceleras.push({x,z,g:vert?(h?0:Math.PI):(hz?-Math.PI/2:Math.PI/2)})}
 }
 for(const r of rampas){const p=P(r.x,r.z,r.g);p.casco('#ff8c1a',[[-r.c/2,0],[r.c/2,0],[r.c/2,r.h]],r.l,r.l);const a=Math.atan2(r.h,r.c);for(let q=0;q<3;q++)p.cx('#fff',r.l*.7,.05,.7,0,r.h*(q+1)/4+.06,-r.c/2+r.c*(q+1)/4,-a);
  // tira as coisas que ficariam dentro da rampa
  for(const k in qb)qb[k]=qb[k].filter(q=>Math.hypot(q.x-r.x,q.z-r.z)>r.c*.75)}
 for(const k in qb)qb[k]=qb[k].filter(q=>!(sol[tile(q.x,q.z)]||[]).some(b=>q.x>b.x0-.6&&q.x<b.x1+.6&&q.z>b.z0-.6&&q.z<b.z1+.6));
 const g=new T.Group(),mat=(l,m,s)=>{for(const p of l)if(p.p.length){const me=new T.Mesh(p.geo(),m);me.geometry.computeBoundingSphere();me.castShadow=s;me.receiveShadow=true;me.matrixAutoUpdate=false;g.add(me)}};
 mat(chao,FOSCO,false);mat(pred,PREDIO,true);
 // mar
 const mar=new T.Mesh(new T.PlaneGeometry(1200,1200),new T.MeshLambertMaterial({color:te.mar}));mar.rotation.x=-Math.PI/2;mar.position.y=-.75;mar.receiveShadow=true;g.add(mar);
 const on=[];const esp=new T.InstancedMesh(new T.BoxGeometry(3,.05,.35),new T.MeshBasicMaterial({color:te.mar2}),260),m4=new T.Matrix4();let ne=0;for(let q=0;q<4000&&ne<260;q++){const x=R(M0-30,-M0+30),z=R(M0-30,-M0+30),i=tile(x,z);if(i<0||t[i]==MAR)esp.setMatrixAt(ne++,m4.makeTranslation(x,-.7,z))}esp.count=ne;esp.computeBoundingSphere();g.add(esp);
 // coisas que quebram, em lote
 const lote={},E3=new T.Vector3(1,1,1),q4=new T.Quaternion(),up=new T.Vector3(0,1,0),qt=Array.from({length:N*N},()=>null);
 for(const k in qb){const l=qb[k],im=new T.InstancedMesh(modeloQuebra(k,te),FOSCO,l.length);l.forEach((o,i)=>{o.i=i;o.m=new T.Matrix4().compose(new T.Vector3(o.x,.05,o.z),q4.setFromAxisAngle(up,o.g||(k=='arvore'?i:0)),E3);im.setMatrixAt(i,o.m);const ti=tile(o.x,o.z);(qt[ti]||(qt[ti]=[])).push(o)});im.castShadow=true;im.frustumCulled=false;lote[k]=im;g.add(im)}
 const ac=new Peca(()=>.5);for(let q=0;q<3;q++){const c=['#ffe14d','#ff9f1c','#ff5a1f'][q];for(const s of[-1,1])ac.cx(c,2.1,.05,.7,s*.85,.06,-1.5+q*1.5,0,s*.6,0,.9)}
 const im=new T.InstancedMesh(ac.geo(),FOSCO,Math.max(1,aceleras.length));aceleras.forEach((o,i)=>im.setMatrixAt(i,m4.makeRotationY(o.g).setPosition(o.x,0,o.z)));im.count=aceleras.length;im.frustumCulled=false;g.add(im);
 const zero=new T.Matrix4().makeScale(0,0,0);
 const livre=new Uint8Array(N*N);for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=I(i,j),x=mx(i)+TL/2,z=mx(j)+TL/2;livre[k]=t[k]!=MAR&&!(sol[k]||[]).some(b=>x>b.x0-1.4&&x<b.x1+1.4&&z>b.z0-1.4&&z<b.z1+1.4)?1:0}
 // desenho do mapinha
 const mini=document.createElement('canvas');mini.width=mini.height=N*2;const c2=mini.getContext('2d');for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=t[I(i,j)];c2.fillStyle=k==MAR?te.mar:k==RUA?(te.neon||te.luaa?'#c9cbe8':'#ffffff'):k==AREIA?te.areia:te.grama;c2.fillRect(i*2,j*2,2,2)}
 c2.fillStyle=te.neon?'#5a4f9c':'#8a7f74';for(const b of caixas)c2.fillRect((b.x0-M0)/TL*2,(b.z0-M0)/TL*2,(b.x1-b.x0)/TL*2,(b.z1-b.z0)/TL*2);
 return{id,te,t,g,sol,qt,rampas,aceleras,ruaTiles,estac,marMoedas,livre,mini,tile,xs,zs,QUEBRAS,mar,
  centro:(i)=>[mx(i%N)+TL/2,mx(Math.floor(i/N))+TL/2],tipo:(x,z)=>{const i=tile(x,z);return i<0?MAR:t[i]},
  altura(x,z){for(const r of rampas){const dx=x-r.x,dz=z-r.z;if(dx*dx+dz*dz>60)continue;const f=dx*r.s+dz*r.k,l=dx*r.k-dz*r.s;if(Math.abs(l)<r.l/2&&Math.abs(f)<r.c/2)return r.h*(f/r.c+.5)}return 0},
  quebra(o){o.v=0;lote[o.k].setMatrixAt(o.i,zero);lote[o.k].instanceMatrix.needsUpdate=true},
  refaz(){for(const k in qb)for(const o of qb[k])if(!o.v){o.v=1;lote[k].setMatrixAt(o.i,o.m);lote[k].instanceMatrix.needsUpdate=true}},
  solta(){g.traverse(o=>{o.geometry&&o.geometry.dispose();o.dispose&&o.dispose()})}};
}

// A fuga: polícia, moedas, poderes, oficina, pontos e câmera
import {T,FURO,LISO,QUEIMADO,Peca,FOSCO} from './geo.js';
import {CARROS,CLASSES,CARTAS,MAPAS,PODERES} from './dados.js';
import {D,salva,teste} from './guarda.js';
import {criaMapa,MAR,RUA,N,TL,M0,LADO} from './mapa.js';
import {novoCarro,passo,bate} from './fisica.js';
import {malhaCarro,geoCarro} from './modelos.js';
import {Efeitos} from './efeitos.js';
import {IC} from './icones.js';
import * as Som from './som.js';
import {lim,mist,sorte,escolhe} from './util.js';
// Tela sempre deitada: se o celular estiver em pé, o jogo inteiro gira sozinho
export const TELA={W:innerWidth,H:innerHeight,g:0};
export const tela=document.getElementById('tela');
export const R=new T.WebGLRenderer({canvas:tela,antialias:true,alpha:true,powerPreference:'high-performance'});
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.2;
export const cena=new T.Scene(),cam=new T.PerspectiveCamera(46,1,1,420);
const sol=new T.DirectionalLight('#fff',2.5),hemi=new T.HemisphereLight('#fff','#888',1.4);sol.castShadow=true;sol.shadow.mapSize.set(1536,1536);Object.assign(sol.shadow.camera,{left:-54,right:54,top:54,bottom:-54,near:10,far:220});sol.shadow.bias=-.0012;sol.shadow.normalBias=.05;cena.add(sol,sol.target,hemi);
const luzP=new T.PointLight('#ff2020',0,34,1.5),luzF=new T.PointLight('#ffd9a0',0,22,1.6);cena.add(luzP,luzF);
const NV=420,nvP=new Float32Array(NV*3);for(let i=0;i<NV*3;i++)nvP[i]=Math.random()*60;const neveG=new T.BufferGeometry();neveG.setAttribute('position',new T.BufferAttribute(nvP,3));const neve=new T.Points(neveG,new T.PointsMaterial({color:'#fff',size:.2,transparent:true,opacity:.85,depthWrite:false}));neve.frustumCulled=false;neve.visible=false;cena.add(neve);
{const amb=new T.Scene();amb.add(new T.Mesh(new T.SphereGeometry(10,16,8),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying float y;void main(){y=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float y;void main(){gl_FragColor=vec4(mix(vec3(.35,.3,.28),mix(vec3(1.,.95,.88),vec3(.5,.72,1.),smoothstep(.05,.7,y)),smoothstep(-.1,.05,y))*1.1,1.);}'})));const pm=new T.PMREMGenerator(R);LISO.envMap=pm.fromScene(amb).texture;LISO.envMapIntensity=.55;pm.dispose()}
export const ef=new Efeitos(cena);
export const J={modo:'menu',ev:{}};
const avisa=(k,...a)=>J.ev[k]&&J.ev[k](...a);
export let mp=null;
export function poeMapa(id){if(mp&&mp.id==id){mp.refaz();return}if(mp){cena.remove(mp.g);mp.solta()}mp=criaMapa(id,ef.brilho);cena.add(mp.g);const t=mp.te;neve.visible=!!t.neve;cena.background=new T.Color(t.nev);cena.fog=new T.Fog(t.nev,60,200);sol.color.set(t.sol);sol.intensity=t.si;hemi.color.set(t.hc);hemi.groundColor.set(t.hs);hemi.intensity=t.hi}
export const acha=id=>CARROS.find(c=>c.id==id);
const LONGOS={escolar:1.8,limusine:2.1,titan:2,lixeiro:1.6,bombeiro:1.6,guincho:1.6,kart:.8,mini:.7,golfe:.7,quadri:.6,burger:.6,disco:.5,tufao:1,tubarao:1.5};
export const VEL=.78;
export function specDe(id){const b=acha(id),m=D.mel[id]||{},e=1+.03*(D.estr[id]||0),mo=b.k=='moto';
 return{...b,vm:b.vm*VEL*e*(1+.03*(m.motor||0)),ac:b.ac*.88*e,cv:b.cv*e*(1+.04*(m.direcao||0)),ad:b.ad*e,vi:Math.round(b.vi*e*(1+.08*(m.lata||0))),turboM:(b.turbo||1)*(1+.1*(m.turbo||0)),r:mo?.62:1.05,off:mo?.75:LONGOS[id]||1.2}}
// tipos de polícia
const POL={
 viatura:{vm:25.5,ac:15,cv:2.35,ad:3.5,ma:1,vi:36,pt:60},motopol:{vm:29,ac:20,cv:3.3,ad:4.4,ma:.5,vi:18,pt:45,r:.62,off:.75},rapida:{vm:29.5,ac:19,cv:2.4,ad:3.4,ma:1.1,vi:50,pt:90},
 tropa:{vm:26.5,ac:13,cv:2,ad:3.2,ma:2.6,vi:120,pt:160,off:1.55,r:1.15},jipe:{vm:29.5,ac:18,cv:2.6,ad:3.8,ma:1.5,vi:85,pt:140},tanque:{vm:15,ac:9,cv:1.5,ad:5,ma:8,vi:300,pt:500,off:1.8,r:1.5},lancha:{vm:27,ac:14,cv:2.2,ad:2.2,ma:1.4,vi:70,pt:150,off:1.6}};
const FASES=[null,[2,['viatura']],[4,['viatura','viatura','motopol']],[5,['viatura','motopol','rapida','tropa']],[7,['rapida','motopol','tropa','rapida']],[8,['rapida','tropa','jipe','jipe','tanque']],[10,['jipe','tropa','rapida','tanque','motopol']]];
export const TEMPOS=[0,22,55,100,155,220];
const luzG=new T.BoxGeometry(.55,.22,.3),luzA=new T.MeshBasicMaterial({color:'#ff2a2a'}),luzB=new T.MeshBasicMaterial({color:'#2a62ff'}),luzO=new T.MeshBasicMaterial({color:'#2a2d38'});
const brA=ef.luz('#ff2020',13),brB=ef.luz('#2050ff',13);
function vesteLuz(m,t){const y={viatura:1.75,rapida:1.58,tropa:2.68,jipe:2.42,motopol:1.2,lancha:1.98}[t];if(!y)return null;const o={};o.a=new T.Mesh(luzG,luzA);o.b=new T.Mesh(luzG,luzB);const z=t=='motopol'?-1.1:0,x=t=='motopol'?.2:.4;o.a.position.set(-x,y,z);o.b.position.set(x,y,z);if(t=='motopol'){o.a.scale.x=o.b.scale.x=.6}
 o.g=brA.clone();o.h=brB.clone();o.g.position.y=o.h.position.y=.25;m.add(o.a,o.b,o.g,o.h);return o}
// mercadorias no chão
const moG=new Peca(()=>.5).cil('#ffc21a',.62,.16,0,0,0,{n:14,rx:Math.PI/2}).cil('#fff0a0',.4,.2,0,0,0,{n:14,rx:Math.PI/2}).geo();{const l=moG.attributes.luz;for(let i=0;i<l.count;i++)l.setX(i,.45)}
const NM=150,moI=new T.InstancedMesh(moG,LISO,NM);moI.frustumCulled=false;moI.castShadow=false;cena.add(moI);
const CORP={pneu:'#1f9fd0',soco:'#8b3fd0',mola:'#12a150',turbo:'#ff7b00',conserto:'#2fbf5a',escudo:'#2f8fff',ima:'#e8367a',pulso:'#8b5cff',gigante:'#e63946',foguetes:'#3b4252',chuva:'#e0a100'};
const texP={};function texPoder(k){if(!texP[k]){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle='#fff';x.beginPath();x.arc(64,64,62,0,7);x.fill();x.fillStyle=CORP[k];x.beginPath();x.arc(64,64,53,0,7);x.fill();x.translate(28,28);x.scale(3,3);x.fillStyle='#fff';x.fill(new Path2D(IC[PODERES[k].i]),'evenodd');texP[k]=new T.CanvasTexture(c);texP[k].colorSpace=T.SRGBColorSpace}return texP[k]}
// setas, círculos e o portal da oficina
const seta=new T.Mesh(new T.ConeGeometry(.6,1.7,4),new T.MeshBasicMaterial({color:'#21e07a'}));seta.visible=false;cena.add(seta);
function fazPortal(cor,esc){const portal=new T.Group(),m=new T.MeshBasicMaterial({color:cor,transparent:true,opacity:.3,side:T.DoubleSide,depthWrite:false});portal.add(new T.Mesh(new T.CylinderGeometry(4.6,4.6,14,24,1,true),m));const a=new T.Mesh(new T.RingGeometry(3.7,4.7,28),new T.MeshBasicMaterial({color:cor}));a.rotation.x=-Math.PI/2;a.position.y=.12;portal.add(a);const g=new Peca(()=>.5).cx(esc,.5,5,.5,-4.6,2.5,0).cx(esc,.5,5,.5,4.6,2.5,0).cx(cor,9.8,1.3,.6,0,5.5,0,0,0,0,.6).cx('#fff',3.6,.3,.7,0,5.5,0,0,0,0,.8).fim();portal.add(g);portal.visible=false;cena.add(portal);return portal}
const portal=fazPortal('#21e07a','#17804a'),cofre=fazPortal('#ffc21a','#8a5a10'),seta2=new T.Mesh(seta.geometry,new T.MeshBasicMaterial({color:'#ffc21a'}));seta2.visible=false;cena.add(seta2);
const bolha=new T.Mesh(new T.IcosahedronGeometry(3,2),new T.MeshLambertMaterial({color:'#5ab8ff',transparent:true,opacity:.3,emissive:'#2f8fff',depthWrite:false}));bolha.visible=false;cena.add(bolha);
const alvoG=new T.RingGeometry(.82,1,28),discoG=new T.CircleGeometry(1,24);
const oleoM=new T.MeshBasicMaterial({color:'#17131c',transparent:true,opacity:.72,depthWrite:false}),fogoM=new T.MeshBasicMaterial({color:'#ff7b00',transparent:true,opacity:.75,depthWrite:false});
const raioM=new T.LineBasicMaterial({color:'#bff4ff'});
export function tiraCarro(c){cena.remove(c.m)}
const inst=new T.Matrix4(),qq=new T.Quaternion(),ee=new T.Euler();
// começa uma fuga
export function comeca(id=D.carro){
 limpaTudo();poeMapa(D.mapa);ef.limpa();const s=specDe(id);J.s=s;J.map=MAPAS.find(m=>m.id==D.mapa);
 const cen=mp.ruaTiles.filter(([i,j])=>Math.abs(i-N/2)<14&&Math.abs(j-N/2)<14&&mp.livre[j*N+i]&&mp.xs.includes(i)&&!mp.zs.includes(j)&&!mp.zs.includes(j-1)),[ci,cj]=escolhe(cen);
 const c=novoCarro({...s,turbo:0,vida:s.vi,vmax:s.vi,g:mp.te.g,x:M0+ci*TL+TL/2,z:M0+cj*TL+TL/2,a:0,vz:9});giroC=Math.PI;c.m=malhaCarro(id);cena.add(c.m);
 Object.assign(J,{modo:'corre',c,pol:[],civ:[],dest:[],moe:[],pod:[],hel:[],marcas:[],oleos:[],espinhos:[],foguetes:[],t:0,calor:0,estr:1,pontos:0,moedas:0,mult:1,nof:0,combo:1,ct:0,cart:{},preso:0,inv:1.5,escudo:0,ima:0,gig:0,lento:0,tremor:0,of:null,tOf:28,tPol:1,tCiv:0,tMoe:0,tPod:3,tBlq:14,tPassa:0,vidas:s.vidas||0,itens:{pneu:1,ima:1,soco:1,mola:1},tAss:32,ass:null,hack:0,cont:0,voaC:s.voa?1:0,naAgua:0,nitro:0,tAuto:{},est:{},campo:null,tCampo:0,morte:0,dim:1,esq:0,dirr:0});
 if(teste&&D.ini)J.calor=TEMPOS[D.ini]+.1;
 for(let i=0;i<8;i++)civil(20,70);for(let i=0;i<4;i++)linhaMoeda(12,60);for(const[x,z]of mp.marMoedas){for(let i=0;i<14;i++){const a=i*.45;J.moe.push({x:x+Math.sin(a)*(i%2?5:3),z:z+Math.cos(a)*(i%2?5:3),fixo:1,v:5})}}
 for(const[x,z,a]of mp.estac)if(Math.random()<.7)civil(0,0,x,z,a);
 camera(1);avisa('hud')}
export function limpaTudo(){for(const l of['pol','civ','dest','hel','marcas','oleos','espinhos','foguetes','pod'])for(const o of J[l]||[]){o.m&&cena.remove(o.m)}if(J.c)cena.remove(J.c.m);for(const l of['pol','civ','dest','hel','marcas','oleos','espinhos','foguetes','pod','moe'])J[l]=[];J.c=null;moI.count=0;portal.visible=cofre.visible=seta.visible=seta2.visible=bolha.visible=false;luzP.intensity=luzF.intensity=0}
const conta=(k,n=1)=>{J.est[k]=(J.est[k]||0)+n;for(const m of D.miss)if(m.k==k&&m.f<m.q){if(m.uma){m.f=Math.max(m.f,Math.min(m.q,k=='estr'||k=='pontos'||k=='tempo'?n:J.est[k]))}else m.f=Math.min(m.q,m.f+n);if(m.f>=m.q&&!m.ok){m.ok=1;avisa('missao',m)}}};
J.conta=conta;
const nivel=k=>J.cart[k]||0;
export function ponto(n,txt){const g=n*J.combo/10;J.pontos+=g;if(txt)avisa('texto',txt,Math.max(1,Math.round(g)))}
const sobe=()=>{J.combo=Math.min(8,J.combo+1);J.ct=5};
function longe(min,max,filtro){for(let k=0;k<40;k++){const[i,j]=escolhe(mp.ruaTiles),x=M0+i*TL+TL/2,z=M0+j*TL+TL/2,d=Math.hypot(x-J.c.x,z-J.c.z);if(d>min&&d<max&&(!filtro||filtro(x,z,i,j)))return[x,z,i,j]}return null}
const vaga=(x,z,r=5)=>![...J.pol,...J.civ,...J.dest].some(o=>Math.abs(o.x-x)<r&&Math.abs(o.z-z)<r);
function civil(a,b,x,z,ang){let parado=x!==undefined;let i,j;if(!parado){const p=longe(a,b,(x,z)=>vaga(x,z,7));if(!p)return;[x,z,i,j]=p}
 const f=Math.random()<.2,c=novoCarro({x,z,a:ang||0,vm:9,ac:8,cv:2.4,ma:f?1.4:.9,vida:26,g:mp.te.g,civ:1,parado,off:f?1.45:1.15});c.m=malhaCarro(f?'furgao':'civil',escolhe(f?['#f2efe6','#8fb8de','#d9b26a']:['#4aa3df','#e8b04a','#7fb069','#d9596a','#eceff4','#8d7bd1','#3b4252']));cena.add(c.m);
 if(!parado){const v=mp.xs.includes(i)||mp.xs.includes(i-1);c.a=v?(mp.xs.includes(i)?0:Math.PI):(mp.zs.includes(j)?-Math.PI/2:Math.PI/2);c.rumo=c.a;c.linha=v?x:z}J.civ.push(c)}
function polic(t,x,z,a,extra){const s=POL[t],f=VEL*mist(1,J.s.vm/VEL/25.2,.8),c=novoCarro({...s,vm:s.vm*f*(1+Math.min(.12,J.t/2500)),cv:s.cv*mist(1,J.s.cv/2.83,.5),vida:s.vi*(1+J.s.r*.13),x,z,a,g:mp.te.g,tp:t,agua:t=='lancha'?1:0,preso:0,re:0,tiro:sorte(4,2),erro:sorte(6,-6),...extra});c.m=malhaCarro(t);c.l=vesteLuz(c.m,t);c.vx=Math.sin(a)*12;c.vz=Math.cos(a)*12;if(extra)c.vx=c.vz=0;cena.add(c.m);J.pol.push(c);return c}
function chama(){const c=J.c,[q,tipos]=FASES[J.estr];let ag=J.naAgua>2;
 if(ag){if(J.pol.filter(p=>p.tp=='lancha').length<1+J.estr*.7)for(let k=0;k<30;k++){const a=sorte(6.3),d=sorte(75,50),x=c.x+Math.sin(a)*d,z=c.z+Math.cos(a)*d;if(mp.tipo(x,z)==MAR&&Math.abs(x)<LADO/2+12&&Math.abs(z)<LADO/2+12){polic('lancha',x,z,Math.atan2(c.x-x,c.z-z));break}}return}
 const vivos=J.pol.filter(p=>!p.bloq).length,extra=Math.min(4,Math.floor(Math.max(0,J.t-240)/45));if(vivos>=q+extra+(J.hack>0?2:0))return;
 const vx=c.vx,vz=c.vz,v=Math.hypot(vx,vz)||1,p=longe(50,85,(x,z)=>vaga(x,z,6)&&(((x-c.x)*vx+(z-c.z)*vz)/v>-25||Math.random()<.4));if(!p)return;
 let t=escolhe(tipos);if(t=='tanque'&&J.pol.filter(p=>p.tp=='tanque').length>=(J.estr>5?2:1))t='jipe';polic(t,p[0],p[1],Math.atan2(c.x-p[0],c.z-p[1]))}
function bloqueio(){const c=J.c,v=Math.hypot(c.vx,c.vz);if(v<8)return;const p=longe(62,92,(x,z,i,j)=>((x-c.x)*c.vx+(z-c.z)*c.vz)/v>52&&(mp.xs.includes(i)||mp.zs.includes(j))&&!(mp.xs.includes(i)&&(mp.zs.includes(j)||mp.zs.includes(j-1)))&&!(mp.zs.includes(j)&&(mp.xs.includes(i)||mp.xs.includes(i-1)))&&vaga(x,z,16));if(!p)return;
 const vert=mp.xs.includes(p[2])&&!mp.zs.includes(p[3]),x=p[0]+(vert?TL/2:0),z=p[1]+(vert?0:TL/2),t=J.estr>=5?'jipe':J.estr>=4?'tropa':'viatura';for(const s of[-1,1])polic(t,x+(vert?s*3.9:0),z+(vert?0:s*3.9),vert?Math.PI/2:0,{bloq:1});
 if(J.estr>=4){const m=new Peca(()=>.5);m.cx('#23262d',5.4,.08,1,0,.05,0);for(let i=0;i<9;i++)m.cone('#dfe3ea',.16,.5,-2.4+i*.6,.3,i%2?.22:-.22,{n:4});const o={x:x+(vert?0:7),z:z+(vert?7:0),vert,m:m.fim(FOSCO),t:40};o.m.position.set(o.x,0,o.z);o.m.rotation.y=vert?0:Math.PI/2;cena.add(o.m);J.espinhos.push(o)}}
function linhaMoeda(a,b){const p=longe(a,b);if(!p)return;const vert=mp.xs.includes(p[2])||mp.xs.includes(p[2]-1),s=Math.random()<.5?1:-1,on=Math.random()<.35;for(let i=0;i<8;i++){const x=p[0]+(vert?(on?Math.sin(i*.8)*2.4:0):i*2.6*s),z=p[1]+(vert?i*2.6*s:(on?Math.sin(i*.8)*2.4:0));if(mp.tipo(x,z)!=MAR&&mp.livre[mp.tile(x,z)])J.moe.push({x,z,v:1})}}
export function chuva(x,z,n,f=9,v=1){for(let i=0;i<n;i++){const a=sorte(6.3);J.moe.push({x,z,v,vx:Math.sin(a)*sorte(f,2),vz:Math.cos(a)*sorte(f,2),t:.5,solto:1})}}
function poeChao(){const k=escolhe(['turbo','turbo','pneu','pneu','escudo','ima','soco','mola','pulso','foguetes','chuva']),p=longe(30,80,(x,z)=>!J.pod.some(o=>Math.hypot(o.x-x,o.z-z)<25));if(!p)return;const g=new T.Group(),s=new T.Sprite(new T.SpriteMaterial({map:texPoder(k),transparent:true}));s.scale.set(3,3,1);s.position.y=2;const l=ef.luz(CORP[k],9);l.position.y=.12;g.add(s,l);g.position.set(p[0],0,p[1]);cena.add(g);J.pod.push({x:p[0],z:p[1],k,m:g,s})}
// itens guardados: os botões da tela
export function usa(k){const c=J.c;if(J.modo!='corre'||!(J.itens[k]>0))return;J.itens[k]--;const P=PODERES[k];Som.toca('poder');avisa('faixa',P.n,CORP[k]);
 if(k=='pneu'){cura(c.vmax*.35);c.lento=0;J.pneu=10}if(k=='ima')J.ima=12;if(k=='soco')J.gig=8;if(k=='mola'){c.y+=.3;c.vy=Math.sqrt(2*c.g*7.5);c.ar=.01;c.voo=0;Som.toca('turbo');for(let i=0;i<8;i++)ef.fumaca(c.x+sorte(2,-2),.2,c.z+sorte(2,-2))}}
export function poder(k){if(J.itens[k]!==undefined){J.itens[k]++;conta('caixa');Som.toca('poder');avisa('faixa','Pegou: '+PODERES[k].nome,CORP[k]);return}const c=J.c,P=PODERES[k];Som.toca('poder');avisa('faixa',P.n,CORP[k]);conta('caixa');
 if(k=='turbo'){c.turbo=2.4*J.s.turboM;Som.toca('turbo')}if(k=='escudo')J.escudo=8;
 if(k=='pulso'){ef.faisca(c.x,2,c.z,20,'#bff4ff');for(const p of[...J.pol])if(Math.hypot(p.x-c.x,p.z-c.z)<32){p.roda=2.2;fere(p,30,1);ef.faisca(p.x,1.500,p.z,6,'#bff4ff')}J.tremor=.5}
 if(k=='foguetes')for(let i=0;i<4;i++)J.tAuto['f'+i]=.01+i*.25;if(k=='chuva')chuva(c.x+c.vx*.7,c.z+c.vz*.7,16,13)}
export const cura=n=>{J.c.vida=Math.min(J.c.vmax,J.c.vida+n)};
function foguete(){const c=J.c;let al=null,d=60;for(const p of J.pol){const q=Math.hypot(p.x-c.x,p.z-c.z);if(q<d&&!p.mira){d=q;al=p}}if(!al)al=J.pol[0];if(!al)return;al.mira=1;const m=new Peca(()=>.5).tubo('#fff',.2,1.3,0,0,0).cone('#e63946',.24,.5,0,0,.85,{rx:Math.PI/2}).fim();cena.add(m);J.foguetes.push({x:c.x,y:2.5,z:c.z,a:c.a,al,t:3,m});Som.toca('tiro')}
export function explode(x,z,r,dano,dePol){ef.boom(x,.5,z,r/5);Som.toca('boom',lim(1.2-Math.hypot(x-J.c.x,z-J.c.z)/80,.1,1));J.tremor=Math.max(J.tremor,lim(1-Math.hypot(x-J.c.x,z-J.c.z)/40,0,.8));
 for(const o of[...J.pol,...J.civ,J.c]){const dx=o.x-x,dz=o.z-z,d=Math.hypot(dx,dz);if(d>r||o.y>4)continue;const f=1-d/r*.6;o.vx+=dx/(d||1)*13*f/o.ma;o.vz+=dz/(d||1)*13*f/o.ma;o.w+=sorte(4,-4);if(o==J.c){if(dePol)machuca(dano*f)}else fere(o,dano*f*(dePol?.6:1),!dePol)}}
function fere(o,n,meu){if(o.morto)return;o.vida-=n;if(meu)o.meu=3;if(o.vida<=0)destroi(o,meu||o.meu>0)}
function destroi(o,meu){if(o.morto)return;o.morto=1;const l=o.civ?J.civ:J.pol;l.splice(l.indexOf(o),1);if(o.l)o.m.remove(o.l.a,o.l.b,o.l.g,o.l.h);o.m.material=QUEIMADO;o.td=2.6;o.vy=sorte(11,7);o.y+=.2;o.gx=sorte(7,-7);o.gz=sorte(7,-7);J.dest.push(o);ef.boom(o.x,.8,o.z,o.tp=='tanque'?1.8:1);Som.toca('boom',lim(1.1-Math.hypot(o.x-J.c.x,o.z-J.c.z)/80,.1,.9));
 if(!o.civ){const q=Math.hypot(o.x-J.c.x,o.z-J.c.z);if(meu||q<45){sobe();ponto(POL[o.tp].pt*(meu?1:.6),meu?'Polícia destruída':'Se bateram!');conta('destr');J.calor+=1.2;chuva(o.x,o.z,2+(nivel('butim')*6)+(o.tp=='tanque'?12:0));if(meu)J.lento=.16}if(nivel('bomba')){const n=nivel('bomba');setTimeout(()=>J.modo=='corre'&&explode(o.x,o.z,7+n*2,24*n),120)}}else if(meu)ponto(10)}
export function machuca(n,direto){const c=J.c;if(J.modo!='corre'||c.voo>0||J.inv>0||J.escudo>0||J.gig>0||n<=0)return;c.vida-=n;J.tremor=Math.max(J.tremor,lim(n/22,.15,1));avisa('dano',n);if(c.vida<=0){if(J.vidas>0||nivel('vida')){if(J.vidas>0)J.vidas--;else J.cart.vida--;c.vida=c.vmax*.5;J.inv=3;J.escudo=3;explode(c.x,c.z,16,80);c.vida=c.vmax*.5;avisa('faixa','De volta!','#21e07a')}else fim('explodiu')}}
export const CONTINUA=200;
export function continua(){const c=J.c;J.cont=1;D.moedas-=CONTINUA;salva();for(const p of J.pol)cena.remove(p.m);J.pol=[];for(const o of J.marcas)cena.remove(o.m);J.marcas=[];c.m.material=LISO;volta(c);Object.assign(c,{vida:c.vmax*.6,inc:0,roda:0,lento:0});J.preso=0;J.modo='corre';J.inv=3.5;J.tPol=2;avisa('hud');avisa('faixa','De volta à fuga!','#12a150')}
function volta(c){let d=1e9,q;for(const[i,j]of mp.ruaTiles){const x=M0+i*TL+TL/2,z=M0+j*TL+TL/2,w=(x-c.x)**2+(z-c.z)**2;if(w<d){d=w;q=[x,z,i,j]}}const v=mp.xs.includes(q[2])||mp.xs.includes(q[2]-1);c.a=v?(c.z>0?Math.PI:0):(c.x>0?-Math.PI/2:Math.PI/2);Object.assign(c,{x:q[0],z:q[1],y:.6,vy:0,vx:Math.sin(c.a)*9,vz:Math.cos(c.a)*9,w:0,ra:null,rb:null})}
export function fim(causa){if(J.modo!='corre')return;const c=J.c;J.modo='morrendo';J.causa=causa;J.morte=causa=='preso'?1.1:1.9;Som.toca(causa=='preso'?'perdeu':'boom');if(causa=='explodiu'){ef.boom(c.x,.8,c.z,1.8);c.m.material=QUEIMADO;c.vy=9;c.y+=.2;J.tremor=1}J.lento=.6}
const evs={solido(c,i){if(c==J.c){if(i>4){Som.toca('bate',lim(i/22,.2,1));ef.faisca(c.x+Math.sin(c.a)*1.8,.8,c.z+Math.cos(c.a)*1.8,5)}if(i>8&&!(nivel('fantasma')))machuca((i-8)*.95);if(i>8)J.tremor=Math.max(J.tremor,i/50)}else if(i>9&&!c.civ){fere(c,(i-8)*1.5);if(i>14)ef.faisca(c.x,.8,c.z,4)}},
 agua(c){ef.estilhaco(c.x,0,c.z,mp.te.mar2,14,9,.35);if(c==J.c){ // perde parte da vida e volta para a rua mais perto
  const n=c.vmax*.4;if(c.vida<=n){c.vida=0;fim('agua');return}c.vida-=n;Som.toca('quebra');avisa('dano',n);avisa('faixa','Caiu na água!','#1f7fd6');volta(c);J.inv=2.5;J.preso=0}else{const l=c.civ?J.civ:J.pol,i=l.indexOf(c);if(i>=0){l.splice(i,1);cena.remove(c.m);if(!c.civ&&Math.hypot(c.x-J.c.x,c.z-J.c.z)<45){sobe();ponto(POL[c.tp].pt,'Foi nadar!');conta('destr')}}}},
 pousa(c,t,q){if(c!=J.c)return;if(t>.45){const n=Math.round(t*60*(J.s.pulo?1.5:1));ponto(n,'Pulo de '+t.toFixed(1).replace('.',',')+' s');conta('ar');sobe();for(let i=0;i<6;i++)ef.fumaca(c.x+sorte(1.5,-1.5),.2,c.z+sorte(1.5,-1.5))}for(const p of[...J.pol])if(t>.3&&Math.hypot(p.x-c.x,p.z-c.z)<4.4)fere(p,60*(J.s.forca||1),1)}};
function choque(a,b,imp,nx,nz){if(a!=J.c&&b!=J.c){if(imp>7){const d=(imp-6)*2;if(!a.civ)fere(a,d*(b.ma/(a.ma+b.ma))*1.3);if(!b.civ)fere(b,d*(a.ma/(a.ma+b.ma))*1.3)}return}
 const c=J.c,o=a==c?b:a,s=a==c?1:-1,me=Math.max(0,(c.pv?.[0]??c.vx)*nx*s+(c.pv?.[1]??c.vz)*nz*s),el=Math.max(0,-((o.pv?.[0]??o.vx)*nx*s+(o.pv?.[1]??o.vz)*nz*s)),tot=me+el||1;
 if(imp>3){Som.toca('bate',lim(imp/20,.2,1));ef.faisca((c.x+o.x)/2,.9,(c.z+o.z)/2,4)}
 if(imp>4){const F=(J.s.forca||1)*(1+.5*nivel('aco'))*(J.gig>0?6:1)*(c.turbo>0?1.5:1);fere(o,(imp-3)*(.5+1.7*me/tot)*Math.sqrt(c.ma/o.ma)*1.9*F,1);
  if(!o.civ&&!(nivel('fantasma')&&me>el))machuca((imp-4)*(.25+1.05*el/tot)*lim(Math.sqrt(o.ma/c.ma),.4,2)*.62*(1+J.t/420));else if(o.civ&&imp>12)machuca((imp-12)*.3)}}
function anguloPara(c,x,z){let d=Math.atan2(x-c.x,z-c.z)-c.a;return Math.atan2(Math.sin(d),Math.cos(d))}
function reta(ax,az,bx,bz){const d=Math.hypot(bx-ax,bz-az),n=Math.ceil(d/4);for(let i=1;i<n;i++){const k=mp.tile(mist(ax,bx,i/n),mist(az,bz,i/n));if(k<0||!mp.livre[k])return false}return true}
const fila=new Int32Array(N*N);let campo=new Int16Array(N*N);
function fazCampo(){let k=mp.tile(J.c.x,J.c.z);if(k<0||!mp.livre[k]){let d=1e9;const[x0,z0]=[J.c.x,J.c.z];for(let i=0;i<N*N;i++)if(mp.livre[i]){const[x,z]=mp.centro(i),q=(x-x0)**2+(z-z0)**2;if(q<d){d=q;k=i}}}campo.fill(-1);let a=0,b=0;fila[b++]=k;campo[k]=0;while(a<b){const i=fila[a++],x=i%N;if(campo[i]>26)break;for(const q of[x>0?i-1:-1,x<N-1?i+1:-1,i-N,i+N])if(q>=0&&q<N*N&&campo[q]<0&&mp.livre[q]){campo[q]=campo[i]+1;fila[b++]=q}}J.campo=campo}
function segue(c){let k=mp.tile(c.x,c.z);for(let n=0;n<2;n++){const x=k%N;let m=k;for(const q of[k-1,k+1,k-N,k+N,k-N-1,k-N+1,k+N-1,k+N+1])if(q>=0&&q<N*N&&Math.abs(q%N-x)<2&&campo[q]>=0&&(campo[m]<0||campo[q]<campo[m])){if(q!=k-1&&q!=k+1&&q!=k-N&&q!=k+N){const a=Math.floor(k/N)*N+q%N,b=Math.floor(q/N)*N+x;if(!mp.livre[a]||!mp.livre[b])continue}m=q}k=m}return mp.centro(k)}
function pensa(p,dt){const c=J.c,dx=c.x-p.x,dz=c.z-p.z,d=Math.hypot(dx,dz);p.freio=0;p.dir=0;
 if(p.bloq){p.vx*=1-3*dt;p.vz*=1-3*dt;p.vm=.01;if(d<15)p.tb=(p.tb||0)+dt;if(p.tb>.5){p.bloq=0;p.vm=POL[p.tp].vm*VEL*mist(1,J.s.vm/VEL/25.2,.8)}return}
 let tx,tz;const pr=lim(d/38,0,.8),cx=c.x+c.vx*pr,cz=c.z+c.vz*pr;
 if(p.tp=='lancha'||(d<48&&reta(p.x,p.z,c.x,c.z))){tx=cx+(d>16?p.erro:0);tz=cz+(d>16?-p.erro:0)}else[tx,tz]=segue(p);
 for(const o of J.pol)if(o!=p){const ex=p.x-o.x,ez=p.z-o.z,q=ex*ex+ez*ez;if(q<30){tx+=ex*1.2;tz+=ez*1.2}}
 const a=anguloPara(p,tx,tz);p.dir=lim(a*2.6,-1,1);const v=Math.hypot(p.vx,p.vz);
 if(p.re>0){p.re-=dt;p.freio=1;p.dir*=-1}else if(v<2.2&&d>5){p.preso+=dt;if(p.preso>.7){p.re=sorte(1.1,.6);p.preso=0}}else p.preso=0;
 if(p.tp=='lancha'&&mp.tipo(p.x+Math.sin(p.a)*5,p.z+Math.cos(p.a)*5)!=MAR&&p.re<=0){if(mp.tipo(p.x,p.z)!=MAR){p.vx*=.9;p.vz*=.9}p.re=.9}
 if(p.tp=='tanque'||p.tp=='lancha'){p.tiro-=dt;if(p.tiro<0&&d<60){p.tiro=p.tp=='tanque'?sorte(4,2.8):sorte(5,3.6);marca(c.x+c.vx*1.05+sorte(4,-4),c.z+c.vz*1.05+sorte(4,-4),1.05,p.tp=='tanque'?6:4.5,p.tp=='tanque'?26:16);Som.toca('tiro');ef.boom(p.x+Math.sin(p.a)*3.5,1.8,p.z+Math.cos(p.a)*3.5,.35)}}}
function marca(x,z,t,r,dano){const m=new T.Group(),M=new T.MeshBasicMaterial({color:'#ff2a2a',transparent:true,opacity:.9,depthWrite:false}),a=new T.Mesh(alvoG,M),b=new T.Mesh(discoG,M.clone());b.material.opacity=.3;for(const o of[a,b])o.rotation.x=-Math.PI/2;m.add(a,b);m.position.set(x,.14,z);m.scale.setScalar(r);cena.add(m);J.marcas.push({x,z,t,t0:t,r,dano,m,b})}
function pensaCivil(c,dt){if(c.parado||c.bat){c.ac=0;c.dir=0;c.vm=0;return}const v=Math.abs(Math.cos(c.rumo))>.5,i=Math.floor((c.x-M0)/TL),j=Math.floor((c.z-M0)/TL),cx=mp.xs.includes(i)||mp.xs.includes(i-1),cz=mp.zs.includes(j)||mp.zs.includes(j-1);
 if(cx&&cz){if(!c.cruz){c.cruz=1;const rumos=[0,Math.PI,Math.PI/2,-Math.PI/2].filter(a=>{if(Math.cos(a-c.rumo)<-.5)return false;const x=c.x+Math.sin(a)*22,z=c.z+Math.cos(a)*22;return mp.tipo(x,z)==RUA});if(rumos.length)c.rumo=escolhe(rumos);const xi=mp.xs.includes(i)?i:i-1,zi=mp.zs.includes(j)?j:j-1,vv=Math.abs(Math.cos(c.rumo))>.5;c.linha=vv?M0+(xi+(Math.cos(c.rumo)>0?0:1)+.5)*TL:M0+(zi+(Math.sin(c.rumo)>0?1:0)+.5)*TL}}else c.cruz=0;
 const vv=Math.abs(Math.cos(c.rumo))>.5,e=vv?c.linha-c.x:c.linha-c.z,al=c.rumo+(vv?Math.sign(Math.cos(c.rumo)):-Math.sign(Math.sin(c.rumo)))*lim(e*.16,-.9,.9);let d=al-c.a;d=Math.atan2(Math.sin(d),Math.cos(d));c.dir=lim(d*2.5,-1,1)}
export function voa(){const c=J.c;if(J.modo!='corre'||!J.s.voa||J.voaC<1||c.voo>0)return;c.voo=J.s.voa;J.voaC=0;Som.toca('turbo');avisa('faixa','Voando!','#00b8c4');for(let i=0;i<8;i++)ef.fumaca(c.x,.3,c.z)}
export function anda(dt0){
 if(J.modo=='morrendo'){J.morte-=dt0;const dt=dt0*.45,c=J.c;if(J.causa=='explodiu'){c.vy-=20*dt;c.y=Math.max(0,c.y+c.vy*dt);c.a+=dt*3;c.inc+=dt*2}else if(J.causa=='agua')c.y-=dt*4;else{c.vx*=.9;c.vz*=.9}for(const p of J.pol){pensa(p,dt);p.vx*=.97;p.vz*=.97;passo(p,dt,mp,evs)}mexe(dt);if(J.morte<=0){if(!J.cont&&D.moedas>=CONTINUA&&J.t>15){J.modo='continua';avisa('continua')}else{J.modo='fim';avisa('fim',J.causa)}}return}
 if(J.modo!='corre')return;
 let dt=dt0;if(J.lento>0){J.lento-=dt0;dt*=.35}
 const c=J.c,s=J.s;J.t+=dt;J.calor+=mp.id=='neve'?dt*.8:dt;const e0=J.estr;J.estr=TEMPOS.filter(t=>J.calor>=t).length;if(J.estr>e0){Som.toca('estrela');avisa('estrela',J.estr);conta('estr',J.estr)}
 J.tPassa+=dt;if(J.tPassa>1){J.tPassa-=1;ponto(6+J.estr*4);conta('tempo',Math.floor(J.t));conta('pontos',Math.floor(J.pontos))}
 for(const k of['inv','escudo','ima','gig','pneu'])if(J[k]>0)J[k]-=dt;J.tremor*=1-4*dt0;if(J.ct>0){J.ct-=dt;if(J.ct<=0)J.combo=1}
 J.dim+=((J.gig>0?1.3:1)-J.dim)*lim(dt*6,0,1);c.r=(s.r)*(J.dim*.6+.4);c.off=s.off*J.dim;const M0a=s.ma*(J.gig>0?6:1);c.ma=M0a;
 c.vm=s.vm*(1+.1*nivel('motor'));c.cv=s.cv*(J.pneu>0?1.15:1)*(1+.14*nivel('pneu'))*[.8,1,1.22][D.giro];
 let e=J.esq,d=J.dirr;c.freio=e&&d?1:0;c.dir=e&&d?0:(e?1:0)-(d?1:0);
 if(s.voa){if(c.voo<=0&&J.voaC<1){J.voaC=Math.min(1,J.voaC+dt/12)}if(c.voo>0)ef.pt({x:c.x-Math.sin(c.a)*2.4,y:c.y+.8,z:c.z-Math.cos(c.a)*2.4,c:'#ffb703',r:.4,d:.3,vy:-2},1)}
 // cartas e poderes automáticos
 const auto=(k,cada,f)=>{if(!cada)return;J.tAuto[k]=(J.tAuto[k]??cada*.6)-dt;if(J.tAuto[k]<=0){J.tAuto[k]=cada;f()}};
 const ol=nivel('oleo');auto('oleo',ol||s.oleo?(s.oleo||9)/(1+ol*.5):0,()=>{if(c.voo>0||mp.tipo(c.x,c.z)==MAR)return;const m=new T.Mesh(discoG,oleoM);m.rotation.x=-Math.PI/2;m.position.set(c.x-Math.sin(c.a)*3,.08,c.z-Math.cos(c.a)*3);m.scale.setScalar(3);cena.add(m);J.oleos.push({x:m.position.x,z:m.position.z,r:3.4,t:9,m})});
 const ch=nivel('choque');auto('choque',ch||s.choque?(s.choque||7)/(1+ch*.4):0,()=>{let al,q=24;for(const p of J.pol){const w=Math.hypot(p.x-c.x,p.z-c.z);if(w<q){q=w;al=p}}if(!al){J.tAuto.choque=.5;return}const pts=[];for(let i=0;i<=7;i++)pts.push(new T.Vector3(mist(c.x,al.x,i/7)+(i%7?sorte(1,-1):0),1.8+(i%7?sorte(1,-1):0),mist(c.z,al.z,i/7)+(i%7?sorte(1,-1):0)));const l=new T.Line(new T.BufferGeometry().setFromPoints(pts),raioM);cena.add(l);J.marcas.push({raio:1,t:.18,m:l});ef.faisca(al.x,1.200,al.z,9,'#bff4ff');al.roda=1.2;fere(al,26+ch*14+s.r*5,1);Som.toca('triz')});
 const mi=nivel('missil');auto('missil',mi||s.missil?(s.missil||9)/(1+mi*.35):0,foguete);for(let i=0;i<4;i++)if(J.tAuto['f'+i]>0){J.tAuto['f'+i]-=dt;if(J.tAuto['f'+i]<=0)foguete()}
 const re=(s.regen||0)+nivel('regen')*1.2;if(re)cura(re*dt);
 if((s.fogo&&c.turbo>0)&&(J.tf=(J.tf||0)-dt)<=0){J.tf=.09;const m=new T.Mesh(discoG,fogoM);m.rotation.x=-Math.PI/2;m.position.set(c.x-Math.sin(c.a)*2.6,.09,c.z-Math.cos(c.a)*2.6);m.scale.setScalar(1.3);cena.add(m);J.oleos.push({x:m.position.x,z:m.position.z,r:2,t:2.4,m,fogo:1})}
 // chegada de coisas novas
 if((J.tCampo-=dt)<=0){J.tCampo=.3;fazCampo()}if((J.tPol-=dt)<=0){J.tPol=mist(1.7,.55,(J.estr-1)/5);chama()}
 if((J.tCiv-=dt)<=0){J.tCiv=1;if(J.civ.filter(o=>!o.parado).length<9)civil(52,85)}
 if((J.tMoe-=dt)<=0){J.tMoe=1.1;if(J.moe.length<85)linhaMoeda(34,75)}if((J.tPod-=dt)<=0){J.tPod=5.5/(1+.35*nivel('caixas'));if(J.pod.length<6)poeChao()}
 if(J.estr>=3&&(J.tBlq-=dt)<=0){J.tBlq=mist(17,9,(J.estr-3)/3);bloqueio()}
 const nh=J.estr>=6?2:J.estr>=4||J.naAgua>7||(J.voou=(c.voo>0?(J.voou||0)+dt:0))>9?1:0;if(J.hel.length<nh){const m=new T.Group(),h=malhaCarro('helice');h.position.y=1.4;h.castShadow=true;m.add(malhaCarro('helic'),h);const a=sorte(6.3);const o={x:c.x+Math.sin(a)*80,z:c.z+Math.cos(a)*80,vx:0,vz:0,a:0,t:3,m,h,f:ef.luz('#6e6a50',15)};cena.add(m,o.f);J.hel.push(o);avisa('faixa','Helicóptero!','#1b2a5e')}
 // carros
 const antes=c.x,az=c.z;c.pv=[c.vx,c.vz];passo(c,dt,mp,evs);if(J.modo!='corre')return;
 for(const l of[J.pol,J.civ])for(const o of[...l]){const q=Math.hypot(o.x-c.x,o.z-c.z);if(q>(o.parado?1e9:o.civ?115:o.bloq?125:120)){l.splice(l.indexOf(o),1);cena.remove(o.m);continue}if(o.meu>0)o.meu-=dt;if(o.parado&&!o.vx&&!o.vz&&q>12){o.m.visible=q<130;if(!o.pos){o.pos=1;posa(o)}continue}o.civ?pensaCivil(o,dt):pensa(o,dt);if(o.tp=='lancha'&&J.naAgua<=0){o.so=(o.so||0)+dt;if(o.so>6){l.splice(l.indexOf(o),1);cena.remove(o.m);continue}}o.pv=[o.vx,o.vz];passo(o,dt,mp,evs);if(o.civ&&o.roda<=0&&(o.parado||o.bat)&&Math.hypot(o.vx,o.vz)<.3)o.vx=o.vz=0}
 const tds=[...J.pol,...J.civ];if(c.voo<=0)for(const o of tds)if(!o.morto){const vx=o.vx,vz=o.vz;bate(c,o,choque);if(o.civ&&Math.hypot(o.vx-vx,o.vz-vz)>5)o.bat=1}
 for(let i=0;i<tds.length;i++)for(let j=i+1;j<tds.length;j++){const a=tds[i],b=tds[j];if(!a.morto&&!b.morto&&Math.abs(a.x-b.x)<5&&Math.abs(a.z-b.z)<5&&!(a.parado&&b.parado))bate(a,b,choque)}
 if(J.modo!='corre')return;
 // passou raspando
 const v=Math.hypot(c.vx,c.vz);for(const o of tds){const q=Math.hypot(o.x-c.x,o.z-c.z);if(v>14&&q<4.6&&q>2.2&&!o.triz&&!o.parado){o.triz=1;o.tq=q;o.tt=.35}else if(o.triz==1&&(o.tt-=dt)<=0){o.triz=2;if(!o.tocou){sobe();ponto(15,'Por um triz!');Som.toca('triz');conta('triz')}}}
 // derrapagem
 const noChao=c.y<.2&&c.voo<=0;if(noChao&&Math.abs(c.lat)>5.5&&mp.tipo(c.x,c.z)!=MAR){J.der=(J.der||0)+dt;conta('derr',dt);J.pd=(J.pd||0)+dt;if(J.pd>.25){J.pd=0;ponto(4*(s.derrapa||1))}if(nivel('nitro')){J.nitro+=dt*.55*nivel('nitro');if(J.nitro>1){J.nitro=0;c.turbo=1.6*s.turboM;Som.toca('turbo')}}
  if(Math.random()<.6)ef.fumaca(c.x-Math.sin(c.a)*1.6,.2,c.z-Math.cos(c.a)*1.6,mp.te.neve?'#fff':mp.tipo(c.x,c.z)==RUA?'#e8e4dc':mp.te.grama2);for(const w of[-.8,.8]){const f=s.k=='moto'?0:w,x=c.x+Math.cos(c.a)*f-Math.sin(c.a)*1.3,z=c.z-Math.sin(c.a)*f-Math.cos(c.a)*1.3;const k=w<0?'ra':'rb';if(c[k])ef.risco(c[k][0],c[k][1],x,z);c[k]=[x,z]}}else{c.ra=c.rb=null;J.der=0}
 J.naAgua=mp.tipo(c.x,c.z)==MAR&&c.y<1?J.naAgua+dt:Math.max(0,Math.min(J.naAgua,2)-dt);if(J.naAgua>0&&v>5&&Math.random()<.7)ef.pt({x:c.x-Math.sin(c.a)*2,y:.1,z:c.z-Math.cos(c.a)*2,c:'#e8fbff',r:.4,cr:1,d:.5,vy:3,g:9});
 if(c.turbo>0)ef.pt({x:c.x-Math.sin(c.a)*2.3,y:c.y+.6,z:c.z-Math.cos(c.a)*2.3,c:Math.random()<.5?'#ffb703':'#ff5a1f',r:.42,d:.25},1);
 if(c.vida<c.vmax*.35&&Math.random()<.3)ef.fumaca(c.x+Math.sin(c.a)*1.2,c.y+1.3,c.z+Math.cos(c.a)*1.2,'#3a3532',.4);
 // coisas que quebram
 if(c.y<1.5&&c.voo<=0)for(const o of[c,...J.pol]){if(o.bloq)continue;const ti=mp.tile(o.x,o.z);if(ti<0)continue;const i0=ti%N;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const k=ti+a*N+b;if(k<0||k>=N*N||Math.abs(k%N-i0)>1)continue;const l=mp.qt[k];if(!l)continue;for(const q of l)if(q.v){const Q=mp.QUEBRAS[q.k],dx=q.x-o.x,dz=q.z-o.z;if(dx*dx+dz*dz<(Q.r+o.r+.7)**2){mp.quebra(q);const f=J.gig>0&&o==c?1:Q.f;o.vx*=f;o.vz*=f;ef.estilhaco(q.x,.6,q.z,{poste:'#9aa4b2',arvore:mp.te.arv,cerca:'#fff',cone:'#ff6b1a',caixote:'#c98d4e',banca:'#e63946',hidrante:'#7fd8ff',bomba:'#e63946'}[q.k],q.k=='arvore'?8:5,8,.28);if(o==c){ponto(Q.pt);conta('quebra');Som.toca('quebra')}if(q.k=='bomba')explode(q.x,q.z,11,45,o!=c)}}}}
 for(const a of mp.aceleras)if(c.voo<=0&&c.y<.5&&Math.abs(a.x-c.x)<2.8&&Math.abs(a.z-c.z)<2.8){if(!(c.turbo>1)){Som.toca('turbo');ponto(5,'Turbo!')}c.turbo=Math.max(c.turbo,1.3*s.turboM)}
 // moedas
 const im=3.1+(J.ima>0?17:0)+nivel('ima')*4.5+(s.ima||0);for(let i=J.moe.length-1;i>=0;i--){const o=J.moe[i];if(o.t>0){o.t-=dt;o.x+=o.vx*dt;o.z+=o.vz*dt;continue}const dx=c.x-o.x,dz=c.z-o.z,q=dx*dx+dz*dz;if(q<im*im&&(c.voo<=0||q<60)){const r=Math.sqrt(q)||1;o.x+=dx/r*Math.min(r,42*dt);o.z+=dz/r*Math.min(r,42*dt);if(r<2.4){J.moe.splice(i,1);const g=o.v*valorMoeda();J.moedas+=g;conta('moedas',o.v);Som.toca('moeda');continue}}if(q>(o.fixo?1e9:105*105))J.moe.splice(i,1)}
 for(let i=J.pod.length-1;i>=0;i--){const o=J.pod[i],q=Math.hypot(o.x-c.x,o.z-c.z);if(q<3.6&&c.y<4){J.pod.splice(i,1);cena.remove(o.m);poder(o.k)}else if(q>110){J.pod.splice(i,1);cena.remove(o.m)}}
 for(let i=J.oleos.length-1;i>=0;i--){const o=J.oleos[i];o.t-=dt;for(const p of[...J.pol])if(Math.hypot(p.x-o.x,p.z-o.z)<o.r){if(o.fogo)fere(p,45*dt,1);else if(p.roda<=0){p.roda=1.3;p.w=sorte(1,-1)}}if(o.t<=0){cena.remove(o.m);J.oleos.splice(i,1)}}
 for(let i=J.espinhos.length-1;i>=0;i--){const o=J.espinhos[i],dx=Math.abs(c.x-o.x),dz=Math.abs(c.z-o.z);o.t-=dt;if(c.y<.4&&c.voo<=0&&J.escudo<=0&&J.gig<=0&&!(J.pneu>0)&&(o.vert?dx<2.6&&dz<1.4:dz<2.6&&dx<1.4)){c.lento=3;c.turbo=0;o.t=0;avisa('faixa','Pneu furado!','#e63946');Som.toca('quebra');machuca(6)}if(o.t<=0||Math.hypot(dx,dz)>130){cena.remove(o.m);J.espinhos.splice(i,1)}}
 // helicópteros
 for(const h of J.hel){const k=lim(dt*1.3,0,1);h.x+=(c.x+c.vx*.5+Math.sin(J.t*.7+(h==J.hel[0]?0:3))*13-h.x)*k;h.z+=(c.z+c.vz*.5+7+Math.cos(J.t*.6)*9-h.z)*k;h.a+=lim(anguloPara(h,c.x+c.vx,c.z+c.vz),-1,1)*dt*2;h.t-=dt;if(h.t<=0){h.t=mist(3.4,2.1,(J.estr-4)/2);const n=J.estr>=6?2:1;for(let i=0;i<n;i++)marca(c.x+c.vx*(1.15+i*.35)+sorte(3,-3),c.z+c.vz*(1.15+i*.35)+sorte(3,-3),1.2+i*.2,5,20);Som.toca('tiro')}}
 if(J.estr<4&&J.naAgua<=0&&J.hel.length&&!(J.voou>0)){for(const h of J.hel)cena.remove(h.m,h.f);J.hel=[]}
 // oficina
 if(!J.of){if((J.tOf-=dt)<=0){const p=longe(110,230,(x,z,i,j)=>mp.livre[j*N+i]&&!mp.rampas.some(r=>Math.hypot(r.x-x,r.z-z)<12))||longe(70,260);if(p){J.of={x:p[0],z:p[1]};portal.position.set(p[0],0,p[1]);const v=mp.xs.includes(p[2])||mp.xs.includes(p[2]-1);portal.rotation.y=v?0:Math.PI/2;portal.visible=true;avisa('faixa','Oficina aberta! Siga a seta','#17a25a')}}}
 else if(Math.hypot(J.of.x-c.x,J.of.z-c.z)<5.8&&c.y<5){entra();return}
 // assalto ao banco: passe pelo portão amarelo e aguente até o cofre abrir
 if(J.hack>0){J.hack-=dt;if((J.tChu=(J.tChu||0)-dt)<=0){J.tChu=.42;chuva(c.x+c.vx*1.1,c.z+c.vz*1.1,2,5)}if(J.hack<=0){J.hack=0;const n=Math.round(40*valorMoeda());J.moedas+=n;ponto(300,'Cofre aberto!');avisa('faixa','Assalto completo: +'+n+' moedas','#12a150');Som.toca('premio');conta('assalto');J.tAss=45}}
 else if(!J.ass){if((J.tAss-=dt)<=0){const l=mp.bancos.filter(b=>Math.hypot(b[0]-c.x,b[1]-c.z)>45),b=l.length?escolhe(l):longe(80,180);if(b){J.ass={x:b[0],z:b[1]};cofre.position.set(b[0],0,b[1]);cofre.visible=true;avisa('faixa','Assalto disponível: siga a seta amarela','#b86e00')}}}
 else if(Math.hypot(J.ass.x-c.x,J.ass.z-c.z)<5.4&&c.y<5){J.ass=null;cofre.visible=false;J.hack=J.hackM=20;J.tPol=.2;J.calor+=6;Som.toca('estrela');avisa('faixa','Assalto começou! Aguente 20 segundos','#b86e00')}
 // cercado
 const perto=J.pol.filter(p=>!p.bloq&&Math.hypot(p.x-c.x,p.z-c.z)<7).length;if(v<3.2&&perto&&c.voo<=0&&J.escudo<=0){J.preso+=dt*(.7+perto*.3)/(s.some?1.8:1)}else J.preso=Math.max(0,J.preso-dt*2);if(J.preso>2.6)fim('preso');
 mexe(dt);
}
export const valorMoeda=()=>(J.s.moeda||1)*(1+.4*nivel('dobro'))*J.map.mult*J.mult*2;
function mexe(dt){
 for(let i=J.marcas.length-1;i>=0;i--){const o=J.marcas[i];o.t-=dt;if(o.raio){if(o.t<=0){cena.remove(o.m);o.m.geometry.dispose();J.marcas.splice(i,1)}continue}o.b.scale.setScalar(1-lim(o.t/o.t0,0,1));if(o.t<=0){cena.remove(o.m);J.marcas.splice(i,1);explode(o.x,o.z,o.r+1,o.dano*(1+J.t/600),1)}}
 for(let i=J.foguetes.length-1;i>=0;i--){const f=J.foguetes[i];f.t-=dt;const al=f.al;if(!al.morto)f.a=Math.atan2(al.x-f.x,al.z-f.z);f.x+=Math.sin(f.a)*48*dt;f.z+=Math.cos(f.a)*48*dt;f.y+=(1-f.y)*dt*3;ef.pt({x:f.x,y:f.y,z:f.z,c:'#ffd9a0',r:.25,d:.3},1);f.m.position.set(f.x,f.y,f.z);f.m.rotation.y=f.a;if(f.t<=0||Math.hypot(al.x-f.x,al.z-f.z)<2){cena.remove(f.m);J.foguetes.splice(i,1);al.mira=0;explode(f.x,f.z,6,55+J.s.r*12)}}
 for(let i=J.dest.length-1;i>=0;i--){const o=J.dest[i];o.td-=dt;o.vy-=24*dt;o.y+=o.vy*dt;o.x+=o.vx*dt;o.z+=o.vz*dt;if(o.y<0){o.y=0;o.vy*=-.3;o.vx*=.5;o.vz*=.5;o.gx*=.3;o.gz*=.3}o.m.position.set(o.x,o.y+.4,o.z);o.m.rotation.x+=o.gx*dt;o.m.rotation.z+=o.gz*dt;o.m.scale.setScalar(lim(o.td*2,0,1));if(o.td<=0){cena.remove(o.m);J.dest.splice(i,1)}}
 for(const h of J.hel){h.m.position.set(h.x,19,h.z);h.m.rotation.set(.12,h.a,0);h.h.rotation.y+=dt*28;h.f.position.set(J.c.x*.4+h.x*.6,.3,J.c.z*.4+h.z*.6)}
}
function posa(o,esc=1){const m=o.m;m.position.set(o.x,o.y,o.z);m.rotation.order='YXZ';m.rotation.set(o.inc||0,o.a,o.k=='moto'||o.tp=='motopol'?lim(o.w*-.2,-.6,.6)*-1:lim((o.lat||0)*.012-(o.w||0)*.02,-.16,.16));if(esc!=1||m.scale.x!=1)m.scale.setScalar(esc)}
function entra(){const c=J.c;J.modo='oficina';J.nof++;conta('ofic');portal.visible=seta.visible=false;J.of=null;for(const p of J.pol)cena.remove(p.m);J.pol=[];for(const l of['marcas','espinhos','foguetes']){for(const o of J[l])cena.remove(o.m);J[l]=[]}for(const h of J.hel)cena.remove(h.m,h.f);J.hel=[];cura(c.vmax*.3);J.preso=0;J.calor=Math.max(0,J.calor-14);D.mala=Math.round(J.moedas);salva();ponto(150*J.nof);Som.toca('premio');avisa('oficina',sorteiaCartas())}
export function sorteiaCartas(){const l=[];for(let k=0;k<60&&l.length<3;k++){const x=Math.random(),r=x<.1+J.nof*.012?3:x<.42?2:1,o=CARTAS.filter(c=>c.r==r&&nivel(c.id)<c.max&&!l.includes(c));if(o.length)l.push(escolhe(o))}return l}
export function pegaCarta(id){const c=J.c;J.cart[id]=nivel(id)+1;if(id=='lata'){c.vmax+=35;c.vida+=35}J.mult=1+J.nof*.25;D.mala=0;J.modo='corre';J.inv=2.5;J.tPol=2.5;J.tOf=26+J.nof*3;J.esq=J.dirr=0;c.vx=Math.sin(c.a)*14;c.vz=Math.cos(c.a)*14;avisa('hud')}
// câmera
const alvo=new T.Vector3(),pos=new T.Vector3(),pj=new T.Vector3();let zoom=1,giroC=Math.PI;
export function camera(ja,dt=.016){const c=J.c;if(!c)return;const k=ja?1:lim(dt*5,0,1),v=Math.hypot(c.vx,c.vz);zoom+=((1+lim(v/130,0,.25)+(c.voo>0?.3:0)+lim(c.y*.03,0,.2)+(J.dim-1)*.2)-zoom)*lim(ja?1:dt*2,0,1);
 const alto=D.cam2==2,D0=(alto?40:27)*zoom,inc=alto?.98:.71;
 if(D.cam2==1)giroC=0;else{let d=c.a+Math.PI-giroC;d=Math.atan2(Math.sin(d),Math.cos(d));giroC+=d*lim(ja?1:dt*(v>4?1.35:.2),0,1)}
 const gx=Math.sin(giroC),gz=Math.cos(giroC);alvo.lerp(pj.set(c.x+c.vx*.2-gx*2.5,c.y*.7,c.z+c.vz*.2-gz*2.5),k);
 pos.set(alvo.x+gx*D0*Math.cos(inc),alvo.y+D0*Math.sin(inc),alvo.z+gz*D0*Math.cos(inc));cam.position.copy(pos);const tr=J.tremor*.9;cam.position.x+=sorte(tr,-tr);cam.position.y+=sorte(tr,-tr);cam.fov=45;cam.lookAt(alvo);cena.fog.near=D0+16;cena.fog.far=D0+105;luzSol(alvo.x-gx*18,alvo.z-gz*18)}
function luzSol(x,z){const p=.2812;x=Math.round(x/p)*p;z=Math.round(z/p)*p;sol.target.position.set(x,0,z);sol.position.set(x-62,58,z+34)}
// tudo que aparece na tela
let relogio=0;
export function desenha(dt){relogio+=dt;const c=J.c;ef.passo(J.modo=='pausa'||J.modo=='oficina'?0:dt*(J.lento>0?.35:1));
 if(c&&J.modo!='menu'){posa(c,J.dim);c.m.visible=!(J.inv>0&&J.modo=='corre'&&Math.floor(relogio*14)%2);
  const pisca=Math.floor(relogio*5)%2;for(const p of J.pol){posa(p);const l=p.l;if(l){const on=!p.bloq||1;l.a.material=pisca?luzA:luzO;l.b.material=pisca?luzO:luzB;l.g.visible=!!pisca;l.h.visible=!pisca}}for(const o of J.civ)if(!o.parado||o.vx||o.vz)posa(o);
  bolha.visible=J.escudo>0;if(bolha.visible){bolha.position.set(c.x,c.y+1,c.z);bolha.scale.setScalar(J.dim*(1+Math.sin(relogio*8)*.03))}
  let n=0;for(const o of J.moe){if(n>=NM)break;if(Math.abs(o.x-c.x)>70||Math.abs(o.z-c.z)>70)continue;inst.compose(pj.set(o.x,1+Math.sin(relogio*4+o.x)*.15+(o.t>0?Math.sin(o.t*6)*2:0),o.z),qq.setFromEuler(ee.set(0,relogio*3+o.x*.3,0)),pos.setScalar(o.v>1?1.5:1));moI.setMatrixAt(n++,inst)}moI.count=n;moI.instanceMatrix.needsUpdate=true;
  for(const o of J.pod)o.s.position.y=2.4+Math.sin(relogio*3+o.x)*.3;
  if(J.of){const a=Math.atan2(J.of.x-c.x,J.of.z-c.z),d=Math.hypot(J.of.x-c.x,J.of.z-c.z);seta.visible=d>16&&J.modo=='corre';seta.position.set(c.x+Math.sin(a)*4.6,c.y+2,c.z+Math.cos(a)*4.6);seta.rotation.set(Math.PI/2,0,0);seta.rotation.order='YXZ';seta.rotation.y=a;portal.children[0].material.opacity=.22+Math.sin(relogio*5)*.1}else seta.visible=false;
  if(J.ass){const a=Math.atan2(J.ass.x-c.x,J.ass.z-c.z),d=Math.hypot(J.ass.x-c.x,J.ass.z-c.z);seta2.visible=d>14&&J.modo=='corre';seta2.position.set(c.x+Math.sin(a)*5.4,c.y+2,c.z+Math.cos(a)*5.4);seta2.rotation.order='YXZ';seta2.rotation.set(Math.PI/2,a,0)}else seta2.visible=false;
  {let al,q=38;for(const p of J.pol)if(p.l&&!p.bloq){const w=Math.hypot(p.x-c.x,p.z-c.z);if(w<q){q=w;al=p}}if(al){luzP.position.set(al.x,2.6,al.z);luzP.color.set(pisca?'#ff1830':'#2448ff');luzP.intensity=mp.te.luz?170:90}else luzP.intensity=0;luzF.intensity=mp.te.luz?26:0;luzF.position.set(c.x+Math.sin(c.a)*6,2.2+c.y,c.z+Math.cos(c.a)*6)}
  if(J.modo!='pausa')camera(0,dt);
  const w=R.domElement.width,h=R.domElement.height;pj.set(c.x,c.y+.8,c.z);cam.updateMatrixWorld();const dist=cam.position.distanceTo(pj);pj.project(cam);FURO.value.set((pj.x*.5+.5)*w,(pj.y*.5+.5)*h,Math.min(w,h)*.2,dist*.985-1.6)}
 else FURO.value.w=0;
 if(neve.visible){const cx=c&&J.modo!='menu'?alvo.x:V.x,cz=c&&J.modo!='menu'?alvo.z:V.z;for(let i=0;i<NV;i++){const k=i*3;nvP[k+1]-=dt*(5+i%4);nvP[k]+=dt*(1.500+Math.sin(relogio+i)*1.500);if(nvP[k+1]<0)nvP[k+1]+=26;nvP[k]=((nvP[k]-cx)%60+60)%60+cx;nvP[k+2]=((nvP[k+2]-cz)%60+60)%60+cz}neve.position.set(-30,0,-30);neveG.attributes.position.needsUpdate=true}
 R.render(cena,cam)}
// vitrine do menu
export const V={m:null,g:null,x:0,z:0};
export function vitrine(id){poeMapa(D.mapa);if(!V.g){V.g=new T.Group();cena.add(V.g)}
 const a=Math.floor(mp.xs.length/2),j=mp.zs[Math.floor(mp.zs.length/2)];V.x=M0+(mp.xs[a]+1)*TL;V.z=M0+(j+4)*TL;V.g.position.set(V.x,0,V.z);if(V.m)V.g.remove(V.m);V.m=malhaCarro(id);V.g.add(V.m);V.g.rotation.y=2.6;V.g.visible=true;V.pulo=1}
export function camVitrine(t,dt){if(V.pulo>0){V.pulo=Math.max(0,V.pulo-dt*2.6);V.m.position.y=Math.sin(V.pulo*Math.PI)*1.3}
 const an=3.4+Math.sin(t*.22)*.45,d=13.5;cam.fov=42;cam.position.set(V.x+Math.sin(an)*d*.86,6.6,V.z+Math.cos(an)*d*.86);cam.lookAt(V.x,.6,V.z);cena.fog.near=26;cena.fog.far=125;luzSol(V.x,V.z);if(mp.te.luz){luzF.intensity=40;luzF.position.set(V.x+3,4,V.z-3)}}
// miniaturas dos carros
const ms=new T.Scene(),mc=new T.PerspectiveCamera(26,1.4,.1,60);{const l=new T.DirectionalLight('#fff',3);l.position.set(4,9,6);ms.add(l,new T.HemisphereLight('#fff','#99a',1.5))}
const mini={};export function miniatura(id){if(mini[id])return mini[id];const m=new T.Mesh(geoCarro(id),LISO);ms.add(m);const b=m.geometry.boundingSphere,r=b.radius;mc.position.set(r*2.5,b.center.y+r*1.75,r*3.6);mc.lookAt(b.center.x,b.center.y-.05,b.center.z);
 const w=224,h=160,pr=R.getPixelRatio(),W=w/pr,H=h/pr,ty=R.toneMapping;R.setViewport(0,0,W,H);R.setScissor(0,0,W,H);R.setScissorTest(true);R.setClearColor(0,0);R.clear();R.render(ms,mc);const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(tela,0,tela.height-h,w,h,0,0,w,h);R.setScissorTest(false);R.setViewport(0,0,TELA.W,TELA.H);ms.remove(m);return mini[id]=c}
export function tamanho(q){const g=innerHeight>innerWidth*1.05;TELA.g=g?1:0;TELA.W=g?innerHeight:innerWidth;TELA.H=g?innerWidth:innerHeight;const a=document.getElementById('app');a.style.width=TELA.W+'px';a.style.height=TELA.H+'px';a.classList.toggle('gira',g);a.style.setProperty('--vh',TELA.H/100+'px');a.style.setProperty('--vw',TELA.W/100+'px');
 R.setPixelRatio(Math.min(devicePixelRatio||1,q||2));R.setSize(TELA.W,TELA.H,false);cam.aspect=TELA.W/TELA.H;cam.updateProjectionMatrix()}
// posição do carro na tela, para a barra de vida
export function naTela(){const c=J.c;pj.set(c.x,c.y+(J.s.k=='moto'?3.2:3.4),c.z).project(cam);return[(pj.x*.5+.5)*TELA.W,(-pj.y*.5+.5)*TELA.H]}

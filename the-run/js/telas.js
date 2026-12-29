// Menus, garagem, sorteio, missões, mapas e o painel durante a fuga
import {D,salva,codigo,carrega,teste,modoTeste} from './guarda.js';
import {PODERES as _P,CARROS,RARIDADES,CLASSES,CARTAS,MAPAS,MELHORIAS,NIVEL_MAX,ESTRELAS_MAX,custoMel,PRECO,CHANCES,GARANTE,novaMissao,textoMissao} from './dados.js';
import {ic} from './icones.js';
import * as G from './jogo.js';
import * as Som from './som.js';
import {num,lim,escolhe} from './util.js';
const $=s=>document.querySelector(s),J=G.J,esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';'),int=n=>Math.floor(n).toLocaleString('pt-BR');
const mostra=(id,v)=>{$(id).hidden=!v};
export let folha='';let filtro=-1,sorteando=0,verCarro='';
const estrelas=(n,m=6)=>Array.from({length:m},(_,i)=>ic('estrela',i<n?'on':'')).join('');
// ---------- menu ----------
export function menu(){G.limpaTudo();J.modo='menu';folha='';for(const i of['#hud','#fim','#oficina','#pausa','#folha','#premio','#cont'])mostra(i,0);mostra('#menu',1);if(!D.carros.includes(verCarro))verCarro=D.carro;D.carro=verCarro;G.vitrine(D.carro);pintaMenu()}
const barra=(n,v,m)=>`<div class="st"><span>${n}</span><i><b style="width:${lim(v/m*100,6,100)}%"></b></i></div>`;
function ficha(id){const s=G.specDe(id);return barra('Vida',s.vi,460)+barra('Velocidade',s.vm,54)+barra('Curva',s.cv,6)}
function pintaMenu(){const c=G.acha(D.carro),r=RARIDADES[c.r];$('#mo').innerHTML=ic('moeda')+int(D.moedas);$('#fnome').textContent=c.n;
 $('#fsel').innerHTML=`<span class="rar" style="--r:${r.c}">${r.n}</span><span>${CLASSES[c.k].n}</span>${D.estr[c.id]?`<span class="es">${estrelas(D.estr[c.id],D.estr[c.id])}</span>`:''}${c.agua?ic('onda','po'):''}${c.voa?ic('asa','po'):''}`;
 $('#fst').innerHTML=ficha(c.id);$('#fp').textContent=c.p;const m=MAPAS.find(m=>m.id==D.mapa);$('#onde').textContent=m.n;
 const rec=D.rec2[D.mapa];$('#recorde').innerHTML=teste?'Modo teste: tudo liberado <button id="normal">Jogar normal</button>':rec?'Recorde: '+int(rec)+' pontos':'';
 $('#menu').classList.toggle('um',D.carros.length<2);
 const b=[['sorteio','dado','Ganhe um carro',D.moedas>=PRECO],['missoes','alvo','Missões',D.miss.some(m=>m.ok)],['mapas','mapa','Mapas',MAPAS.some(m=>m.coroas&&D.coroas>=m.coroas&&!D.visto[m.id])],['garagem','carro','Garagem',podeMelhorar()]];
 $('#abas').innerHTML=b.map(([k,i,n,p])=>`<button data-f="${k}">${ic(i)}<span>${n}</span>${p?'<em></em>':''}</button>`).join('')}
const podeMelhorar=()=>MELHORIAS.some(m=>{const n=(D.mel[D.carro]||{})[m.id]||0;return n<NIVEL_MAX&&D.moedas>=custoMel(n,G.acha(D.carro).r)});
function troca(d){const l=CARROS.filter(c=>D.carros.includes(c.id)),i=l.findIndex(c=>c.id==D.carro);verCarro=D.carro=l[(i+d+l.length)%l.length].id;salva();Som.toca('clique');G.vitrine(D.carro);pintaMenu()}
// ---------- folhas ----------
export function abre(k){folha=k;mostra('#folha',1);pintaFolha();$('#fcorpo').scrollTop=0}
const TIT={garagem:'Garagem',sorteio:'Sorteio',missoes:'Missões',mapas:'Mapas',ajustes:'Ajustes'};
function pintaFolha(){const k=folha;if(!k)return;$('#ftit').textContent=TIT[k];$('#fmo').innerHTML=k=='mapas'||k=='missoes'?ic('trofeu')+D.coroas:ic('moeda')+int(D.moedas);let h='';
 if(k=='garagem'){const c=G.acha(D.carro),r=RARIDADES[c.r],mel=D.mel[c.id]||{};
  h=`<div class="duas"><div><section class="carta-carro" style="--r:${r.c}"><div class="foto" data-mini="${c.id}"></div><div><h3>${c.n}</h3><p><span class="rar" style="--r:${r.c}">${r.n}</span> ${CLASSES[c.k].n}</p>${ficha(c.id)}</div></section>
  <h4>Deixar mais forte</h4>${MELHORIAS.map(m=>{const n=mel[m.id]||0,p=custoMel(n,c.r),mx=n>=NIVEL_MAX;return`<div class="linha">${ic(m.i,'g')}<div><b>${m.n}</b><small>${m.d}</small><i class="nv">${Array.from({length:NIVEL_MAX},(_,i)=>`<s class="${i<n?'on':''}"></s>`).join('')}</i></div><button class="cp" data-mel="${m.id}" ${mx||D.moedas<p?'disabled':''}>${mx?'Máximo':ic('moeda')+int(p)}</button></div>`}).join('')}
  </div><div><h4>Sua coleção: ${D.carros.length} de ${CARROS.length}</h4><div class="filtros">${[-1,...RARIDADES.keys()].map(i=>`<button data-fi="${i}" class="${filtro==i?'on':''}" style="--r:${i<0?'#1b1724':RARIDADES[i].c}">${i<0?'Todos':RARIDADES[i].n}</button>`).join('')}</div>
  <div class="grade">${CARROS.filter(c=>filtro<0||c.r==filtro).map(c=>{const t=D.carros.includes(c.id);return`<button class="cc ${t?'':'no'} ${D.carro==c.id?'at':''}" style="--r:${RARIDADES[c.r].c}" data-usa="${c.id}" ${t?'':'disabled'}><span class="foto" data-mini="${c.id}"></span><b>${t?c.n:'???'}</b>${t&&D.estr[c.id]?`<span class="es">${estrelas(D.estr[c.id],D.estr[c.id])}</span>`:`<small>${RARIDADES[c.r].n}</small>`}</button>`}).join('')}</div></div></div>`}
 if(k=='sorteio'){const f=GARANTE-D.azar;h=`<div class="duas"><div class="sorte"><div class="rolo"><div id="fita">${fitaParada()}</div><u></u></div><button id="girar" class="gr" ${D.moedas<PRECO?'disabled':''}>Sortear um carro ${ic('moeda')}${int(PRECO)}</button><p>${D.moedas<PRECO?`Faltam <b>${int(PRECO-D.moedas)}</b> moedas. É só fugir mais um pouco!`:`Em até <b>${f}</b> ${f==1?'sorteio vem':'sorteios vem'} um Épico ou melhor.`}</p></div>
  <div><h4>Chance de cada raridade</h4><div class="chances">${RARIDADES.map((r,i)=>`<div style="--r:${r.c}"><span class="rar">${r.n}</span><i><b style="width:${CHANCES[i]/CHANCES[0]*100}%"></b></i><em>${String(CHANCES[i]).replace('.',',')}%</em></div>`).join('')}</div><p class="nota">Veículo repetido vira uma estrela: ele fica 3% melhor em tudo, até 5 estrelas. As moedas são só do jogo, ganhas nas fugas.</p></div></div>`}
 if(k=='missoes')h=`<p class="nota">Cada missão cumprida dá moedas e um troféu. Os troféus abrem mapas novos.</p>`+D.miss.map((m,i)=>missao(m,i)).join('')+`<h4>Sua história</h4><div class="nums"><div><b>${int(D.fugas)}</b>fugas</div><div><b>${int(D.destr)}</b>viaturas destruídas</div><div><b>${D.carros.length}</b>veículos</div></div>`;
 if(k=='mapas')h=MAPAS.map(m=>{const a=D.coroas>=m.coroas;if(a&&m.coroas)D.visto[m.id]=1;return`<button class="mapa m-${m.id} ${D.mapa==m.id?'at':''}" data-mapa="${m.id}" ${a?'':'disabled'}><b>${m.n}</b><span>${m.d}</span><em>${a?`Moedas ×${String(m.mult).replace('.',',')}${D.rec2[m.id]?' · Recorde '+int(D.rec2[m.id]):''}`:`${ic('trofeu')} Abre com ${m.coroas} troféus (você tem ${D.coroas})`}</em></button>`}).join('');
 if(k=='ajustes'){const op=(id,n,l)=>`<div class="linha"><div><b>${n}</b></div><div class="seg">${l.map((t,i)=>`<button data-op="${id}" data-v="${i}" class="${D[id]==i?'on':''}">${t}</button>`).join('')}</div></div>`;
  h=op('giro','Jeito de virar',['Lento','Normal','Rápido'])+op('cam2','Câmera',['Suave','Fixa','Do alto'])+op('som','Sons',['Não','Sim'])+op('musica','Música',['Não','Sim'])+(teste?op('ini','Começar com estrelas',['1','2','3','4','5','6']):'')+`<h4>Modo teste</h4><p class="nota">Libera os ${CARROS.length} veículos, todos os mapas e 1 milhão de moedas. Seu progresso normal fica guardado à parte.</p><button class="cl" id="modo">${teste?'Voltar ao jogo normal':'Ligar o modo teste'}</button><h4>Levar seu progresso para outro lugar</h4><p class="nota">O jogo salva neste aparelho. Para continuar em outro lugar, copie o código daqui e cole lá.</p><div class="linha dois"><button class="cp" id="copia">Copiar meu código</button><button class="cp" id="cola">Usar o código</button></div><textarea id="cod" rows="3" placeholder="Cole um código aqui" aria-label="Código do progresso"></textarea><p id="cmsg" class="nota" role="status"></p>${window.instala?window.instala():''}`}
 $('#fcorpo').innerHTML=h;fotos($('#fcorpo'))}
export const repinta=k=>{if(folha==k&&!$('#cod').value)pintaFolha()};
function missao(m,i){return`<div class="linha mi ${m.ok?'ok':''}">${ic(m.ok?'trofeu':'alvo','g')}<div><b>${textoMissao(m)}</b><i class="pb"><s style="width:${lim(m.f/m.q*100,0,100)}%"></s></i><small>${int(Math.min(m.f,m.q))} de ${int(m.q)}</small></div>${i===undefined?'':`<button class="cp" data-miss="${i}" ${m.ok?'':'disabled'}>${ic('moeda')}${int(m.premio)}</button>`}</div>`}
let filaF=[];function fotos(r){for(const e of r.querySelectorAll('[data-mini]')){filaF.push(e)}}
export function umaFoto(){for(let n=0;n<3&&filaF.length;n++){const e=filaF.shift();if(!e.isConnected){n--;continue}const s=G.miniatura(e.dataset.mini),c=document.createElement('canvas');c.width=s.width;c.height=s.height;c.getContext('2d').drawImage(s,0,0);e.replaceChildren(c)}}
const cel=id=>`<div class="ce" style="--r:${RARIDADES[G.acha(id).r].c}"><span class="foto" data-mini="${id}"></span></div>`;
const fitaParada=()=>['blindado','besouro','ninja','falcao','taxi','formula','monstro'].map(cel).join('');
export function sorteia(){let r;if(D.azar>=GARANTE-1){const x=Math.random()*18;r=x<10?3:x<15?4:x<17.2?5:6}else{let x=Math.random()*100;r=0;while(r<6&&x>=CHANCES[r]){x-=CHANCES[r];r++}}
 D.azar=r>=3?0:D.azar+1;D.giros++;let l=CARROS.filter(c=>c.r==r);if(D.giros<=3){const n=l.filter(c=>!D.carros.includes(c.id));if(n.length)l=n}
 const c=escolhe(l),tem=D.carros.includes(c.id);let q='novo';if(!tem)D.carros.push(c.id);else if((D.estr[c.id]||0)<ESTRELAS_MAX){D.estr[c.id]=(D.estr[c.id]||0)+1;q='estrela'}else{D.moedas+=700;q='moedas'}return{c,q}}
function gira(){if(sorteando||D.moedas<PRECO)return;sorteando=1;D.moedas-=PRECO;const p=sorteia();salva();$('#girar').disabled=true;$('#fmo').innerHTML=ic('moeda')+int(D.moedas);
 const f=$('#fita'),ids=[];for(let i=0;i<34;i++){const x=Math.random()*100;let r=0,y=x;while(r<6&&y>=CHANCES[r]*.8+3){y-=CHANCES[r]*.8+3;r++}ids.push(escolhe(CARROS.filter(c=>c.r==r)).id)}ids[29]=p.c.id;f.innerHTML=ids.map(cel).join('');fotos(f);
 const w=f.firstElementChild.offsetWidth+8,L=f.parentElement.clientWidth,fim=29*w+w/2-4-L/2+(Math.random()-.5)*w*.55,rm=matchMedia('(prefers-reduced-motion:reduce)').matches,T0=performance.now(),dur=rm?300:4200;let ult=-1;
 const q=t=>{if(!f.isConnected){sorteando=0;revela(p);return}const u=lim((t-T0)/dur,0,1),x=fim*(1-(1-u)**4);f.style.transform=`translateX(${-x}px)`;const i=Math.floor((x+L/2)/w);if(i!=ult){ult=i;Som.toca('roleta')}if(u<1)requestAnimationFrame(q);else setTimeout(()=>{sorteando=0;revela(p)},420)};requestAnimationFrame(q)}
function revela({c,q}){const r=RARIDADES[c.r];Som.toca('premio');if(c.r>=4)setTimeout(()=>Som.toca('premio'),500);const e=$('#premio');e.style.setProperty('--r',r.c);e.className='r'+c.r;
 e.innerHTML=`<div class="raios"></div><div class="pc"><div><span class="rar">${r.n}</span><div class="foto" data-mini="${c.id}"></div></div><div><h2>${c.n}</h2><p>${CLASSES[c.k].n}. ${c.p}.</p><p class="q">${q=='novo'?'Novo na sua garagem!':q=='estrela'?'Repetido: ganhou uma estrela e ficou 3% melhor.':'Repetido com 5 estrelas: 700 moedas de volta.'}</p>${ficha(c.id)}<div class="bt"><button class="gr" data-prem="usa" data-id="${c.id}">Usar este</button><button class="cl" data-prem="ok">Guardar</button></div></div></div>`;fotos(e);mostra('#premio',1);if(folha)pintaFolha();pintaMenu()}
// ---------- durante a fuga ----------
const ult={};const poe=(id,v)=>{if(ult[id]!==v){ult[id]=v;$(id).textContent=v}};
const ITENS=['pneu','ima','soco','mola'];
for(const[l,k]of[['#il',['pneu','ima']],['#ir',['soco','mola']]])$(l).innerHTML=k.map(x=>`<button class="it" data-it="${x}" aria-label="${_P[x].nome}">${ic(_P[x].i)}<em></em></button>`).join('');
export function hud(){mostra('#hud',1);for(const i of ['#menu','#fim','#oficina','#pausa','#folha','#cont'])mostra(i,0);$('#voar').hidden=!J.s.voa;for(const k in ult)delete ult[k]}
export function pintaHud(dt){if(J.modo!='corre')return;poe('#pts',int(J.pontos));poe('#hm',int(J.moedas));
 // barra até a próxima estrela
 const e=J.estr,a=G.TEMPOS[e-1],b=G.TEMPOS[e]??a+60,q=e>=6?1:lim((J.calor-a)/(b-a),0,1);$('#pro s').style.transform=`scaleX(${q})`;$('#pro .ic').style.left=q*100+'%';poe('#en',e+'');poe('#mu','×'+J.mult.toFixed(2).replace(/0$/,'').replace('.',','));
 const v=lim(J.c.vida/J.c.vmax,0,1),vd=$('#vida'),[x,y]=G.naTela();vd.style.transform=`translate(${x-42}px,${y}px)`;$('#vida b').style.transform=`scaleX(${v})`;const cl=v<.3?'mal':v<.6?'meio':'';if(vd.className!=cl)vd.className=cl;
 $('#combo').hidden=J.combo<2;poe('#combo','×'+J.combo);const p=$('#preso');p.hidden=J.preso<.25;if(!p.hidden)p.firstElementChild.style.transform=`scaleX(${lim(J.preso/2.6,0,1)})`;
 const d=o=>Math.round(Math.hypot(o.x-J.c.x,o.z-J.c.z));$('#ofd').hidden=!J.of;if(J.of)poe('#ofd','Oficina '+d(J.of)+' m');$('#asd').hidden=!J.ass;if(J.ass)poe('#asd','Assalto '+d(J.ass)+' m');
 $('#hack').hidden=!(J.hack>0);if(J.hack>0){poe('#ht',J.hack.toFixed(1).replace('.',','));$('#hack b').style.transform=`scaleX(${1-J.hack/J.hackM})`}
 for(const k of ITENS){const n=J.itens[k],id='i'+k;if(ult[id]!==n){ult[id]=n;const b=$(`[data-it=${k}]`);b.classList.toggle('tem',n>0);b.lastElementChild.textContent=n}const t=k=='soco'?J.gig:J[k]||0;const u=t>0;if(ult['u'+k]!==u){ult['u'+k]=u;$(`[data-it=${k}]`).classList.toggle('uso',u)}}
 const m=D.miss.find(m=>!m.ok);if(m){poe('#mt',textoMissao(m).replace(' numa fuga só',''));$('#mb s').style.transform=`scaleX(${lim(m.f/m.q,0,1)})`}
 if(J.s.voa){const b=$('#voar');b.style.setProperty('--c',J.c.voo>0?J.c.voo/J.s.voa:J.voaC);b.classList.toggle('ok',J.voaC>=1&&J.c.voo<=0)}}
function texto(t,n){const l=$('#textos');if(l.childElementCount>1)l.firstElementChild.remove();const e=document.createElement('p');e.textContent=t+' +'+int(n);l.append(e);setTimeout(()=>e.remove(),1300)}
let tf;function faixa(t,c){const e=$('#faixa');e.textContent=t;e.style.background=c;e.hidden=false;e.style.animation='none';e.offsetWidth;e.style.animation='';clearTimeout(tf);tf=setTimeout(()=>e.hidden=true,1700)}
const NE=['','Só uma viatura','Chamaram reforço','Carro-forte e bloqueios','Helicóptero no céu','Tanque na rua','Procurado número 1'];
Object.assign(J.ev,{hud,texto,faixa,estrela:n=>faixa(n+' estrelas: '+NE[n],'#e5202b'),missao:m=>{faixa('Missão cumprida: '+textoMissao(m),'#12a150');Som.toca('premio')},dano(){const e=$('#dor');e.style.animation='none';e.offsetWidth;e.style.animation=''},
 oficina(l){mostra('#oficina',1);$('#dica').hidden=true;const c=l;$('#oficina').innerHTML=`<div class="of"><h2>Escapou!</h2><p>Carro consertado. Escolha uma peça e volte valendo <b>×${String(1+J.nof*.25).replace('.',',')}</b> moedas, ou saia com tudo.</p><div class="cartas">${c.map(k=>`<button class="ct r${k.r}" data-carta="${k.id}">${ic(k.i)}<b>${k.n}</b><span>${k.d}</span><small>${['','Comum','Rara','Épica'][k.r]}${J.cart[k.id]?' · nível '+(J.cart[k.id]+1):''}</small></button>`).join('')}</div><button class="cl" id="sair">Sair e guardar ${ic('moeda')}${int(J.moedas)}</button></div>`},
 continua(){contaRegressiva()},
 fim(causa){acaba(causa)}});
let tc;function contaRegressiva(){mostra('#hud',0);mostra('#cont',1);$('#cont').innerHTML=`<div class="fi"><h2>Continuar?</h2><p>Volte para a rua com ${int(J.pontos)} pontos. Você tem ${int(D.moedas)} moedas.</p><i class="pb tempo"><s></s></i><div class="bt dois"><button class="cl" id="naoc">Encerrar</button><button class="gr vd" id="simc">Continuar ${ic('moeda')}${G.CONTINUA}</button></div></div>`;clearTimeout(tc);tc=setTimeout(naoContinua,7000)}
function naoContinua(){clearTimeout(tc);if(J.modo!='continua')return;mostra('#cont',0);J.modo='fim';acaba(J.causa)}
function acaba(causa){const salvo=causa=='saiu',f=salvo?1:J.cart.seguro?.9:.6,g=Math.round(J.moedas*f),b=Math.round(J.pontos/4*J.map.mult),P=Math.floor(J.pontos),ant=D.rec2[D.mapa]||0,rec=P>ant;D.moedas+=g+b;D.mala=0;D.fugas++;D.destr+=J.est.destr||0;if(rec)D.rec2[D.mapa]=P;for(const m of D.miss)if(m.uma&&!m.ok)m.f=0;salva();
 mostra('#hud',0);mostra('#oficina',0);mostra('#fim',1);const falta=PRECO-D.moedas,seg=Math.floor(J.t);
 $('#fim').innerHTML=`<div class="fi larg"><div class="ff"><div><h2>${{saiu:'Fuga perfeita!',preso:'Te cercaram!',explodiu:'Bum!',agua:'Caiu na água!'}[causa]}</h2><div class="pp">${int(P)}<small>${rec?'Novo recorde!':'pontos. Recorde: '+int(ant)}</small></div>
 <div class="nums"><div><b>${Math.floor(seg/60)}:${String(seg%60).padStart(2,'0')}</b>de fuga</div><div><b>${J.est.destr||0}</b>viaturas</div><div><b>${J.estr}</b>${J.estr==1?'estrela':'estrelas'}</div></div>
 <div class="ganho">${ic('moeda')}<b>+${int(g+b)}</b><span>${salvo?'Saiu com tudo':`${Math.round(f*100)}% das moedas pegas`}, mais ${int(b)} pelos pontos</span></div>
 ${falta>0?`<div class="prox"><span>Faltam ${int(falta)} para o próximo sorteio</span><i class="pb"><s style="width:${D.moedas/PRECO*100}%"></s></i></div>`:`<button class="gr vd" data-fim="sorteio">Sortear um carro novo</button>`}
 </div><div class="ms">${D.miss.map(m=>missao(m))  .join('')}</div></div><div class="bt dois"><button class="cl" data-fim="menu">Menu</button><button class="gr" data-fim="denovo">Fugir de novo</button></div></div>`}
export function pausa(){if(J.modo!='corre')return;J.modo='pausa';J.esq=J.dirr=0;mostra('#pausa',1)}
function volta(){mostra('#pausa',0);J.modo='corre';J.inv=Math.max(J.inv,1)}
// ---------- toques ----------
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;Som.liga();const d=b.dataset;
 if(b.id!='voar'&&!d.it)Som.toca('clique');
 if(d.it)G.usa(d.it);else if(b.id=='simc'){clearTimeout(tc);mostra('#cont',0);G.continua()}else if(b.id=='naoc')naoContinua();else if(d.f)abre(d.f);else if(b.id=='fugir'){D.visto.jogou=1;G.V.g.visible=false;G.comeca()}else if(b.id=='ant')troca(-1);else if(b.id=='prox')troca(1);else if(b.id=='engre')abre('ajustes');
 else if(b.id=='modo'||b.id=='normal'){modoTeste(!teste);verCarro=D.carro;menu()}
 else if(b.id=='fecha'){if(sorteando)return;folha='';mostra('#folha',0);G.vitrine(D.carro);pintaMenu()}
 else if(b.id=='girar')gira();else if(d.fi!==undefined){filtro=+d.fi;pintaFolha()}
 else if(d.usa){verCarro=D.carro=d.usa;salva();G.vitrine(D.carro);pintaFolha();pintaMenu();$('#fcorpo').scrollTo({top:0,behavior:'smooth'})}
 else if(d.mel){const c=G.acha(D.carro),m=D.mel[c.id]||(D.mel[c.id]={}),n=m[d.mel]||0,p=custoMel(n,c.r);if(n<NIVEL_MAX&&D.moedas>=p){D.moedas-=p;m[d.mel]=n+1;salva();Som.toca('poder');pintaFolha();pintaMenu()}}
 else if(d.miss!==undefined){const m=D.miss[+d.miss];if(m.ok){D.moedas+=m.premio;D.coroas++;D.nm++;D.miss[+d.miss]=novaMissao(D.nm,D.miss.map(x=>x.k));salva();Som.toca('premio');pintaFolha();pintaMenu()}}
 else if(d.mapa){D.mapa=d.mapa;salva();folha='';mostra('#folha',0);G.vitrine(D.carro);pintaMenu()}
 else if(d.op){D[d.op]=+d.v;salva();pintaFolha()}
 else if(b.id=='copia'){const c=codigo();$('#cod').value=c;const ok=()=>{if($('#cmsg'))$('#cmsg').textContent='Código copiado.'},no=()=>{if(!$('#cod'))return;$('#cod').select();$('#cmsg').textContent='Selecione o texto acima e copie.'};navigator.clipboard?navigator.clipboard.writeText(c).then(ok,no):no()}
 else if(b.id=='cola'){if(carrega($('#cod').value)){verCarro=D.carro;pintaFolha();$('#cmsg').textContent='Pronto, progresso carregado.'}else $('#cmsg').textContent='Esse código não funcionou. Confira se copiou tudo.'}
 else if(d.prem){mostra('#premio',0);if(d.prem=='usa'){verCarro=D.carro=d.id;salva();folha='';menu()}}
 else if(d.carta){mostra('#oficina',0);G.pegaCarta(d.carta)}else if(b.id=='sair'){acaba('saiu');J.modo='fim'}
 else if(d.fim=='denovo')G.comeca();else if(d.fim=='menu')menu();else if(d.fim=='sorteio'){menu();abre('sorteio')}
 else if(b.id=='pausar')pausa();else if(b.id=='voltar')volta();else if(b.id=='desiste'){mostra('#pausa',0);J.modo='corre';acaba('preso');J.modo='fim'}else if(b.id=='voar')G.voa()});
// dedos: metade esquerda e metade direita da tela
const px=e=>G.TELA.g?e.clientY:e.clientX,dedos=new Map(),lados=()=>{let e=0,d=0;for(const x of dedos.values())x<G.TELA.W/2?e=1:d=1;J.esq=e||tec.e;J.dirr=d||tec.d;$('#le').classList.toggle('on',!!J.esq);$('#ld').classList.toggle('on',!!J.dirr)},tec={e:0,d:0};
const zona=$('#zona');zona.addEventListener('pointerdown',e=>{Som.liga();dedos.set(e.pointerId,px(e));lados();if(!D.visto.dica2){D.visto.dica2=1;salva()}$('#dica').hidden=true;try{zona.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault()});
zona.addEventListener('pointermove',e=>{if(dedos.has(e.pointerId)){dedos.set(e.pointerId,px(e));lados()}});for(const k of['pointerup','pointercancel','lostpointercapture'])zona.addEventListener(k,e=>{dedos.delete(e.pointerId);lados()});
export const soltaDedos=()=>{dedos.clear();tec.e=tec.d=0;lados()};
addEventListener('keydown',e=>{if(e.target.matches('textarea'))return;const k=e.key.toLowerCase();if(k=='arrowleft'||k=='a')tec.e=1;else if(k=='arrowright'||k=='d')tec.d=1;else if(k==' '&&J.modo=='corre'){e.preventDefault();G.voa()}else if(k=='escape'||k=='p')J.modo=='pausa'?volta():pausa();else if('1234'.includes(k)&&k)G.usa(ITENS[k-1]);else return;lados()});
addEventListener('keyup',e=>{const k=e.key.toLowerCase();if(k=='arrowleft'||k=='a')tec.e=0;else if(k=='arrowright'||k=='d')tec.d=0;else return;lados()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){soltaDedos();pausa();Som.cala()}});
for(const k of['contextmenu','gesturestart'])document.addEventListener(k,e=>e.target.matches('textarea')||e.preventDefault());
export function dica(){$('#dica').hidden=!!D.visto.dica2}

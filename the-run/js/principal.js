// Liga tudo: tamanho da tela, relógio e o modo sem internet
import {D,salva} from './guarda.js';
import * as G from './jogo.js';
import * as U from './telas.js';
import * as Som from './som.js';
const J=G.J;let q=Math.min(devicePixelRatio||1,2),lentos=0,rapidos=0;
G.tamanho(q);for(const e of['resize','orientationchange'])addEventListener(e,()=>{G.tamanho(q);setTimeout(()=>G.tamanho(q),350)});try{screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(()=>{})}catch(e){}
if(D.mala>0){D.moedas+=D.mala;D.mala=0;salva()}
const hudAntigo=J.ev.hud;J.ev.hud=()=>{hudAntigo();U.dica()};
U.menu();
let ant=performance.now(),t=0,parado=false;
function quadro(agora){requestAnimationFrame(quadro);if(parado)return;const real=(agora-ant)/1000,dt=Math.min(.05,real);ant=agora;t+=dt;roda(dt);
 // se o celular estiver sofrendo, diminui a nitidez sozinho
 if(real<.25&&J.modo=='corre'){if(real>.0235){if(++lentos>50&&q>.9){q=Math.max(.9,q*.85);G.tamanho(q);lentos=0}}else lentos=Math.max(0,lentos-.5)}}
export function roda(dt){U.umaFoto();if(J.modo=='menu')G.camVitrine(t,dt);
 // passos curtos para a física não falhar
 let r=dt;while(r>0){const p=Math.min(r,1/60);G.anda(p);r-=p}
 G.desenha(dt);U.pintaHud(dt);const c=J.c;Som.atualiza(J.modo=='corre',c?Math.hypot(c.vx,c.vz):0,c?Math.min(999,...J.pol.map(p=>Math.hypot(p.x-c.x,p.z-c.z))):999,c&&c.turbo>0,J.estr||0)}
requestAnimationFrame(n=>{ant=n;document.body.classList.add('pronto');quadro(n)});
window.jogo={J,D,G,U,roda,para:v=>parado=v};
const claudeLink=/claude/i.test(location.hostname)||!!window.claude;
let semNet=false;const emApp=matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches||navigator.standalone;
window.instala=()=>claudeLink?'':`<h4>Jogar sem internet</h4><p class="nota">${emApp?'':'No iPhone: abra no Safari, toque em Compartilhar e em Adicionar à Tela de Início. Depois abra uma vez pelo ícone novo, ainda com internet. '}<b>${semNet?'Tudo guardado: já pode jogar sem internet.':'Guardando o jogo no aparelho, espere um pouco com internet.'}</b></p>`;
if(!claudeLink&&'serviceWorker'in navigator&&location.protocol!='file:'){const sw=navigator.serviceWorker;sw.addEventListener('message',e=>{if(e.data&&e.data.pronto){semNet=true;U.repinta('ajustes')}});sw.register('sw.js').then(()=>sw.ready).then(r=>r.active&&r.active.postMessage('confere')).catch(()=>{})}

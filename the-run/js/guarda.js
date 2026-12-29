// Progresso salvo no aparelho
import {novaMissao,CARROS} from './dados.js';
// O modo teste guarda em outro lugar, para não mexer no progresso normal
const K='vaza1',KM='vaza1-modo',claude=/claude/i.test(location.hostname)||!!window.claude;
export let teste=claude;try{const m=localStorage.getItem(KM);if(m)teste=m=='1'}catch(e){}
const chave=()=>teste?K+'-teste':K;
const novo=()=>({moedas:1000,rec:{},carros:['besouro'],carro:'besouro',mel:{},estr:{},azar:0,giros:0,coroas:0,nm:3,miss:[],mapa:'neve',cam2:0,rec2:{},som:1,musica:1,camera:0,giro:1,fugas:0,destr:0,mala:0,visto:{}});
export let D=novo();
function arruma(){const n=novo();for(const k in n)if(D[k]===undefined)D[k]=n[k];while(D.miss.length<3)D.miss.push(novaMissao(D.miss.length,D.miss.map(m=>m.k)))}
function le(){let o=null;try{o=JSON.parse(localStorage.getItem(chave()))}catch(e){}for(const k in D)delete D[k];Object.assign(D,novo(),o||{});arruma();if(teste){D.carros=CARROS.map(c=>c.id);D.moedas=Math.max(D.moedas,1e6);D.coroas=Math.max(D.coroas,99);D.ini=D.ini||0}}
le();
export function modoTeste(v){salva();teste=v;try{localStorage.setItem(KM,v?'1':'0')}catch(e){}le();salva()}
export function salva(){try{localStorage.setItem(chave(),JSON.stringify(D))}catch(e){}}
export const codigo=()=>btoa(unescape(encodeURIComponent(JSON.stringify(D))));
export function carrega(c){try{const o=JSON.parse(decodeURIComponent(escape(atob(c.trim()))));if(!o||typeof o.moedas!='number'||!Array.isArray(o.carros)||!Array.isArray(o.miss))return false;for(const k in D)delete D[k];Object.assign(D,o);arruma();salva();return true}catch(e){return false}}

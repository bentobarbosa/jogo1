// Progresso salvo no aparelho
import {novaMissao} from './dados.js';
const K='vaza1';
const novo=()=>({moedas:1000,rec:{},carros:['besouro'],carro:'besouro',mel:{},estr:{},azar:0,giros:0,coroas:0,nm:3,miss:[],mapa:'cidade',som:1,musica:1,camera:0,giro:1,fugas:0,destr:0,mala:0,visto:{}});
export let D=novo();
function arruma(){const n=novo();for(const k in n)if(D[k]===undefined)D[k]=n[k];while(D.miss.length<3)D.miss.push(novaMissao(D.miss.length,D.miss.map(m=>m.k)))}
try{const t=localStorage.getItem(K);if(t)D={...D,...JSON.parse(t)}}catch(e){}
arruma();
export function salva(){try{localStorage.setItem(K,JSON.stringify(D))}catch(e){}}
export const codigo=()=>btoa(unescape(encodeURIComponent(JSON.stringify(D))));
export function carrega(c){try{const o=JSON.parse(decodeURIComponent(escape(atob(c.trim()))));if(!o||typeof o.moedas!='number'||!Array.isArray(o.carros)||!Array.isArray(o.miss))return false;for(const k in D)delete D[k];Object.assign(D,o);arruma();salva();return true}catch(e){return false}}

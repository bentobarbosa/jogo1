// Contas pequenas usadas no jogo todo
export const lim=(v,a,b)=>Math.max(a,Math.min(b,v));
export const mist=(a,b,t)=>a+(b-a)*t;
export const sorte=(a=1,b=0)=>b+Math.random()*(a-b);
export const escolhe=l=>l[Math.floor(Math.random()*l.length)];
export function semente(n){return()=>{n|=0;n=n+0x6D2B79F5|0;let t=Math.imul(n^n>>>15,1|n);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const NOMES=['','mil','mi','bi','tri','qua','qui','sex','sep','oct','non','dec'];
export function num(v){
  if(!isFinite(v))return'∞';
  if(v<1000)return (v<10&&v%1>.04?v.toFixed(1):Math.floor(v+1e-6)+'').replace('.',',');
  let i=Math.min(NOMES.length-1,Math.floor(Math.log10(v)/3+1e-9)),n=v/10**(i*3);
  if(n>=1e4)return v.toExponential(1).replace('.',',').replace('e+','e');
  return (n<10?n.toFixed(2):n<100?n.toFixed(1):Math.floor(n)+'').replace('.',',')+' '+NOMES[i];
}
export function tempo(s){const h=Math.floor(s/3600),m=Math.floor(s%3600/60);return h?`${h} h ${m} min`:m?`${m} min`:`${Math.floor(s)} s`}

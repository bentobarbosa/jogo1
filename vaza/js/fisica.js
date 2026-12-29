// Direção, batidas e pulos
import {MAR,RUA,TL,M0,LADO} from './mapa.js';
import {lim} from './util.js';
export function novoCarro(o){return Object.assign({x:0,y:0,z:0,vx:0,vy:0,vz:0,a:0,w:0,vida:100,dir:0,freio:0,ac:18,vm:25,cv:2.9,ad:4.4,ma:1,r:1.05,off:1.2,ar:0,lat:0,vf:0,turbo:0,roda:0,agua:0,voo:0,inc:0,g:26,chao:0},o)}
// ev: {solido(c,imp), agua(c), pousa(c,t)}
export function passo(c,dt,mp,ev){
 const sn=Math.sin(c.a),cs=Math.cos(c.a);let vf=c.vx*sn+c.vz*cs,vl=c.vx*cs-c.vz*sn;
 const h=c.voo>0?0:mp.altura(c.x,c.z),tp=mp.tipo(c.x,c.z),noar=c.y>h+.12||c.voo>0;
 const naAgua=tp==MAR&&!noar;
 if(c.roda>0){c.roda-=dt;c.w+=(9*Math.sign(c.w||1)-c.w)*dt*6;vf*=1-1.6*dt}
 if(c.voo>0||!noar){
  let vm=c.vm*(c.turbo>0?1.45:1)*(c.lento>0?.6:1),ac=c.ac*(c.turbo>0?2.2:1);
  if(naAgua&&c.agua)vm*=1.15;else if(tp!=RUA&&!c.terra&&c.voo<=0)vm*=.92;
  if(c.morto||c.roda>0){ac=0}
  if(c.freio)vf+=(-9-vf)*lim(dt*2.6,0,1);else if(ac)vf+=vf<vm?ac*(1-Math.max(0,vf)/vm*.75)*dt:(vm-vf)*dt*2.2;else vf*=1-1.2*dt;
  const ad=c.ad*(c.voo>0?1.2:mp.te.ad)*(c.freio?.55:1)*(c.lento>0?.6:1);
  if(!c.roda||c.roda<=0){const alvo=c.dir*c.cv*lim(Math.abs(vf)/9,0,1)*(vf<-1?-1:1);c.w+=(alvo-c.w)*lim(dt*11,0,1)}
  const antes=vl;vl*=Math.exp(-ad*dt);vf+=Math.abs(antes-vl)*.32*Math.sign(vf);
 }else c.w*=1-.6*dt;
 c.a+=c.w*dt;const s2=Math.sin(c.a),k2=Math.cos(c.a);
 if(!noar||c.voo>0){c.vx=s2*vf+cs*vl;c.vz=k2*vf-sn*vl}
 c.lat=vl;c.vf=vf;if(c.turbo>0)c.turbo-=dt;if(c.lento>0)c.lento-=dt;
 c.x+=c.vx*dt;c.z+=c.vz*dt;
 // altura
 if(c.voo>0){c.voo-=dt;
  // não deixa o voo acabar em cima da água ou de um prédio
  if(c.voo<.4){const k=mp.tile(c.x,c.z);if(k<0||(mp.tipo(c.x,c.z)==MAR?!c.agua:!mp.livre[k]))c.voo=.4}
  c.y+=((c.voo>.35?17.5:Math.max(0,h))-c.y)*lim(dt*4,0,1);c.vy=0;c.ar=0;c.inc*=1-5*dt}
 else{const h2=mp.altura(c.x,c.z);
  if(c.y<=h2+.12&&c.vy<=.01){const sub=(h2-c.y)/dt;if(h2>=c.y-.12){c.y=h2;c.sobe=lim(sub,0,14);c.inc+=((h2>0?-Math.sign(vf)*.28:0)-c.inc)*lim(dt*12,0,1)}else{c.vy=(c.sobe||0)*(c.pulo||1);c.sobe=0;c.y+=c.vy*dt;c.ar=.001}}
  else{c.vy-=c.g*dt;c.y+=c.vy*dt;c.ar+=dt;c.inc=lim(-c.vy*.035,-.45,.45);if(c.y<=h2){const t=c.ar,q=-c.vy;c.y=h2;c.vy=0;c.ar=0;c.sobe=0;ev.pousa&&ev.pousa(c,t,q)}}
 }
 if(mp.tipo(c.x,c.z)==MAR&&c.y<.1&&c.voo<=0&&!c.agua){c.y-=dt*3;ev.agua&&ev.agua(c)}
 // borda do mundo
 const B=LADO/2+18;for(const e of['x','z'])if(Math.abs(c[e])>B){c[e]=Math.sign(c[e])*B;c['v'+e]*=-.4;c.a+=dt*3}
 // prédios
 let pior=0;
 for(const f of[c.off,-c.off]){const ox=s2*f,oz=k2*f,px=c.x+ox,pz=c.z+oz,r=c.r;
  const i0=Math.floor((px-r-M0)/TL),i1=Math.floor((px+r-M0)/TL),j0=Math.floor((pz-r-M0)/TL),j1=Math.floor((pz+r-M0)/TL);let ult;
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const l=mp.sol[mp.tile(M0+(i+.5)*TL,M0+(j+.5)*TL)];if(!l)continue;for(const b of l){if(b===ult||c.y>b.h-.2)continue;
   const qx=lim(px,b.x0,b.x1),qz=lim(pz,b.z0,b.z1);let dx=px-qx,dz=pz-qz,d=Math.hypot(dx,dz);if(d>=r)continue;ult=b;let nx,nz,p;
   if(d<1e-4){const e=[px-b.x0,b.x1-px,pz-b.z0,b.z1-pz],m=e.indexOf(Math.min(...e));nx=m==0?-1:m==1?1:0;nz=m==2?-1:m==3?1:0;p=e[m]+r}else{nx=dx/d;nz=dz/d;p=r-d}
   c.x+=nx*p;c.z+=nz*p;const vn=c.vx*nx+c.vz*nz;if(vn<0){c.vx-=1.3*vn*nx;c.vz-=1.3*vn*nz;c.w+=lim((ox*nz-oz*nx)*-vn*-.22,-3,3);pior=Math.max(pior,-vn);c.nx=nx;c.nz=nz}}}}
 if(pior>0&&ev.solido)ev.solido(c,pior);
}
export function bate(a,b,ev){
 const dx=b.x-a.x,dz=b.z-a.z;if(dx*dx+dz*dz>(a.off+b.off+a.r+b.r)**2||Math.abs(a.y-b.y)>1.7)return;
 const sa=Math.sin(a.a),ka=Math.cos(a.a),sb=Math.sin(b.a),kb=Math.cos(b.a);let m=0,M;
 for(const f of[1,-1])for(const g of[1,-1]){const ax=sa*f*a.off,az=ka*f*a.off,bx=sb*g*b.off,bz=kb*g*b.off,ex=b.x+bx-a.x-ax,ez=b.z+bz-a.z-az,d=Math.hypot(ex,ez)||.01,p=a.r+b.r-d;if(p>m){m=p;M=[ex/d,ez/d,ax,az,bx,bz]}}
 if(!M)return;const[nx,nz,ax,az,bx,bz]=M,ia=1/a.ma,ib=1/b.ma,s=ia+ib;
 a.x-=nx*m*ia/s;a.z-=nz*m*ia/s;b.x+=nx*m*ib/s;b.z+=nz*m*ib/s;
 const vn=(b.vx-a.vx)*nx+(b.vz-a.vz)*nz;if(vn>=0)return;const j=-1.45*vn/s;
 a.vx-=j*ia*nx;a.vz-=j*ia*nz;b.vx+=j*ib*nx;b.vz+=j*ib*nz;
 a.w+=lim((ax*nz-az*nx)*j*ia*.3,-4,4);b.w-=lim((bx*nz-bz*nx)*j*ib*.3,-4,4);
 ev(a,b,-vn,nx,nz);
}

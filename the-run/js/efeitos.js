// Fumaça, faíscas, marcas de pneu, luzes e textos
import {T,FOSCO} from './geo.js';
import {sorte} from './util.js';
const NP=240,m4=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),v=new T.Vector3(),s=new T.Vector3(),cor=new T.Color();
export class Efeitos{
 constructor(cena){this.cena=cena;this.p=[];this.k=0;
  this.im=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshLambertMaterial({color:'#fff'}),NP);this.im.frustumCulled=false;this.im.setColorAt(0,cor.set('#fff'));for(let i=0;i<NP;i++){this.p.push({t:0});this.im.setMatrixAt(i,m4.makeScale(0,0,0))}cena.add(this.im);
  this.ib=new T.InstancedMesh(this.im.geometry,new T.MeshBasicMaterial({color:'#fff'}),90);this.ib.frustumCulled=false;this.ib.setColorAt(0,cor);this.pb=[];for(let i=0;i<90;i++){this.pb.push({t:0});this.ib.setMatrixAt(i,m4)}this.kb=0;cena.add(this.ib);
  // marcas de pneu
  this.N=500;const g=new T.BufferGeometry();this.mp=new Float32Array(this.N*18);g.setAttribute('position',new T.BufferAttribute(this.mp,3).setUsage(T.DynamicDrawUsage));this.mk=0;this.marca=new T.Mesh(g,new T.MeshBasicMaterial({color:'#1a1612',transparent:true,opacity:.35,depthWrite:false}));this.marca.frustumCulled=false;cena.add(this.marca);
  const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),r=x.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.35,'rgba(255,255,255,.4)');r.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=r;x.fillRect(0,0,64,64);
  this.brilho=new T.CanvasTexture(c)}
 luz(c,t){const m=new T.Mesh(new T.PlaneGeometry(t,t),new T.MeshBasicMaterial({map:this.brilho,color:c,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));m.rotation.x=-Math.PI/2;return m}
 pt(o,vivo){const l=vivo?this.pb:this.p,i=vivo?this.kb=(this.kb+1)%90:this.k=(this.k+1)%NP;Object.assign(l[i],{t:o.d,d:o.d,vx:0,vy:0,vz:0,g:0,r:.4,cr:0,rx:sorte(6),...o});(vivo?this.ib:this.im).setColorAt(i,cor.set(o.c));(vivo?this.ib:this.im).instanceColor.needsUpdate=true}
 fumaca(x,y,z,c='#e8e4dc',r=.45,vx=0,vz=0){this.pt({x,y,z,c,r,cr:1.1,d:sorte(.7,.45),vy:sorte(2,1),vx:vx+sorte(1,-1),vz:vz+sorte(1,-1)})}
 estilhaco(x,y,z,c,n=6,f=8,r=.22){for(let i=0;i<n;i++)this.pt({x,y:y+sorte(.8),z,c,r:sorte(r*1.4,r*.6),d:sorte(.9,.5),vx:sorte(f,-f),vz:sorte(f,-f),vy:sorte(f,f*.3),g:24})}
 faisca(x,y,z,n=5,c='#ffe14d'){for(let i=0;i<n;i++)this.pt({x,y,z,c,r:.12,d:sorte(.35,.15),vx:sorte(12,-12),vz:sorte(12,-12),vy:sorte(8,2),g:20},1)}
 boom(x,y,z,t=1){for(let i=0;i<12;i++)this.pt({x:x+sorte(1,-1)*t,y:y+sorte(1.500),z:z+sorte(1,-1)*t,c:['#fff3b0','#ffb703','#ff7b00','#ff3b1f'][i%4],r:sorte(1.4,.7)*t,cr:1.6,d:sorte(.5,.25),vx:sorte(7,-7)*t,vz:sorte(7,-7)*t,vy:sorte(6,1)},1);
  for(let i=0;i<7;i++)this.pt({x,y:y+1,z,c:i%2?'#3a3532':'#6b625b',r:sorte(1.1,.6)*t,cr:1.6,d:sorte(1.3,.8),vx:sorte(5,-5),vz:sorte(5,-5),vy:sorte(7,3)});this.estilhaco(x,y,z,'#2a2622',7,13,.28)}
 risco(ax,az,bx,bz,w=.17){const dx=bx-ax,dz=bz-az,l=Math.hypot(dx,dz)||1;if(l>4)return;const nx=-dz/l*w,nz=dx/l*w,y=.05,k=this.mk++%this.N*18;this.mp.set([ax-nx,y,az-nz,ax+nx,y,az+nz,bx+nx,y,bz+nz,ax-nx,y,az-nz,bx+nx,y,bz+nz,bx-nx,y,bz-nz],k);this.marca.geometry.attributes.position.needsUpdate=true}
 limpa(){this.mp.fill(0);this.marca.geometry.attributes.position.needsUpdate=true;for(const l of[this.p,this.pb])for(const p of l)p.t=0}
 passo(dt){for(const [l,im] of[[this.p,this.im],[this.pb,this.ib]]){for(let i=0;i<l.length;i++){const p=l[i];if(p.t<=0){if(p.on){p.on=0;im.setMatrixAt(i,m4.makeScale(0,0,0))}continue}p.on=1;p.t-=dt;p.vy-=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.g&&p.y<.1){p.y=.1;p.vy*=-.4;p.vx*=.7;p.vz*=.7}if(!p.g){p.vx*=1-2*dt;p.vz*=1-2*dt}
   const f=Math.max(0,p.t/p.d),r=p.r*(1+p.cr*(1-f))*Math.min(1,f*2.5);m4.compose(v.set(p.x,p.y,p.z),q.setFromEuler(e.set(p.rx+p.t*3,p.t*4,0)),s.set(r,r,r));im.setMatrixAt(i,m4)}im.instanceMatrix.needsUpdate=true}}
}

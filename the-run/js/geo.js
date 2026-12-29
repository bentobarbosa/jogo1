// Montador de modelos: junta caixas, cilindros e cones em uma peça só, bem leve para o celular
import * as T from '../lib/three.module.min.js';
export {T};
// Buraco pontilhado: o prédio que tampa o carro fica transparente em volta dele
export const FURO={value:new T.Vector4(0,0,0,0)};
function prepara(m,furo){
  m.onBeforeCompile=s=>{
    s.uniforms.uF=FURO;
    s.vertexShader='attribute float luz;varying float vLuz;varying float vFz;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvLuz=luz;vFz=-mvPosition.z;');
    s.fragmentShader='uniform vec4 uF;varying float vLuz;varying float vFz;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vColor.rgb*vLuz;')
     .replace('void main() {',furo?`void main() {
      if(vFz<uF.w){float d=length(gl_FragCoord.xy-uF.xy)/max(uF.z,1.);if(d<1.){vec2 g=mod(floor(gl_FragCoord.xy/2.),2.);float q=(g.x*2.+g.y*3.-g.x*g.y*4.)/4.+.12;if(d<q+.18)discard;}}`:'void main() {');
  };m.customProgramCacheKey=()=>furo?'f':'n';return m}
export const FOSCO=prepara(new T.MeshLambertMaterial({vertexColors:true}));
export const PREDIO=prepara(new T.MeshLambertMaterial({vertexColors:true}),true);
export const LISO=prepara(new T.MeshStandardMaterial({vertexColors:true,roughness:.34,metalness:.2}));
export const QUEIMADO=prepara(new T.MeshLambertMaterial({vertexColors:true,color:0x2a2420}));
const G={cx:new T.BoxGeometry(1,1,1).toNonIndexed()},cor=new T.Color(),m4=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),v=new T.Vector3(),p3=new T.Vector3(),s3=new T.Vector3();
const guarda=(k,f)=>{if(!G[k]){const g=f();G[k]=g.index?g.toNonIndexed():g}return G[k]};
export class Peca{
  constructor(rnd=Math.random){this.p=[];this.c=[];this.l=[];this.r=rnd;this.o=[0,0,0,0,1];this.ao=0}
  // base mais escura e topo mais claro dá volume sem pesar
  som(y){return this.ao?1-this.ao+this.ao*1.25*Math.min(1,Math.max(0,y)/6):1}
  em(x=0,y=0,z=0,giro=0,esc=1){this.o=[x,y,z,giro,esc];return this}
  add(g,c,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0,luz=0){
    const [ox,oy,oz,og,oe]=this.o;
    m4.compose(p3.set(x,y,z),q.setFromEuler(e.set(rx,ry,rz)),s3.set(sx,sy,sz));
    const cs=Math.cos(og),sn=Math.sin(og),a=g.attributes.position;
    cor.set(c);const j=luz?1:1+(this.r()-.5)*.09,R=cor.r*j,B=cor.b*j,V=cor.g*j;
    for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(m4).multiplyScalar(oe);
      this.p.push(v.x*cs+v.z*sn+ox,v.y+oy,-v.x*sn+v.z*cs+oz);{const k=luz?1:this.som(v.y+oy);this.c.push(R*k,V*k,B*k)}this.l.push(luz)}
    return this}
  cx(c,w,h,d,x=0,y=0,z=0,rx,ry,rz,luz){return this.add(G.cx,c,x,y,z,w,h,d,rx,ry,rz,luz)}
  cil(c,r,h,x=0,y=0,z=0,o={}){const n=o.n||10,t=o.t??1;return this.add(guarda('c'+n+'_'+t,()=>new T.CylinderGeometry(t,1,1,n)),c,x,y,z,r,h,o.rz2||r,o.rx,o.ry,o.rz,o.luz)}
  // cilindro deitado no sentido do trilho
  tubo(c,r,h,x,y,z,o={}){return this.cil(c,r,h,x,y,z,{...o,rx:Math.PI/2})}
  roda(c,r,h,x,y,z,o={}){return this.cil(c,r,h,x,y,z,{n:12,...o,rz:Math.PI/2})}
  cone(c,r,h,x,y,z,o={}){return this.add(guarda('k'+(o.n||7),()=>new T.ConeGeometry(1,1,o.n||7)),c,x,y,z,r,h,o.r2||r,o.rx,o.ry,o.rz,o.luz)}
  bola(c,r,x,y,z,o={}){return this.add(guarda('b'+(o.d??1),()=>new T.IcosahedronGeometry(1,o.d??1)),c,x,y,z,r,r*(o.sy??1),r*(o.sz??1),o.rx,o.ry,o.rz,o.luz)}
  tri(c,a,b,d,luz=0){cor.set(c);for(const q of[a,b,d]){const k=luz?1:this.som(q[1]);this.p.push(...q);this.c.push(cor.r*k,cor.g*k,cor.b*k);this.l.push(luz)}return this}
  // Casco: um desenho de lado (pontos z,y) que vira carroceria, mais estreita em cima
  casco(c,pts,lb,lt,luz=0){
    let ar=0;for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length];ar+=a[0]*b[1]-b[0]*a[1]}
    if(ar<0)pts=[...pts].reverse();
    const ys=pts.map(p=>p[1]),y0=Math.min(...ys),y1=Math.max(...ys),w=p=>(lb+(lt-lb)*(p[1]-y0)/(y1-y0||1))/2;
    const [ox,oy,oz,og,oe]=this.o,cs=Math.cos(og),sn=Math.sin(og),f=(x,p)=>{const X=x*oe,Z=p[0]*oe;return[X*cs+Z*sn+ox,p[1]*oe+oy,-X*sn+Z*cs+oz]};
    for(const [a,b,d] of T.ShapeUtils.triangulateShape(pts.map(p=>new T.Vector2(p[0],p[1])),[])){
      this.tri(c,f(-w(pts[a]),pts[a]),f(-w(pts[b]),pts[b]),f(-w(pts[d]),pts[d]),luz);
      this.tri(c,f(w(pts[a]),pts[a]),f(w(pts[d]),pts[d]),f(w(pts[b]),pts[b]),luz)}
    for(let i=0;i<pts.length;i++){const p=pts[i],q=pts[(i+1)%pts.length],A=f(-w(p),p),B=f(w(p),p),C=f(w(q),q),D=f(-w(q),q);this.tri(c,A,B,C,luz);this.tri(c,A,C,D,luz)}
    return this}
  geo(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.setAttribute('luz',new T.Float32BufferAttribute(this.l,1));g.computeVertexNormals();return g}
  fim(mat=FOSCO,sombra=true){const m=new T.Mesh(this.geo(),mat);m.castShadow=sombra;m.receiveShadow=true;return m}
}

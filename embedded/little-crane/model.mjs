const T = THREE;
export const pi = Math.PI;
export const v = (x,y,z) => new T.Vector3(x,y,z);
export const steel = 0x3b4b55, black = 0x202b32, cream = 0xfff6df, yellow = 0xffb30a, red = 0xec4932;
let seed=355;
export function rand(){ seed=(Math.imul(seed,1664525)+1013904223)>>>0; return seed/4294967296; }
const palette = new Map();
export function mat(color) {
  if (color.isMaterial) return color;
  if (!palette.has(color)) palette.set(color,new T.MeshStandardMaterial({color,roughness:.77,metalness:.08}));
  return palette.get(color);
}
export function paint(w,h,draw,options={}) {
  const c=document.createElement('canvas');
  c.width=w;c.height=h;
  const ctx=c.getContext('2d');
  window.AMMLocale?.bindCanvas(c,()=>{});
  draw(ctx,w,h);
  const map=new T.CanvasTexture(c);
  map.colorSpace=T.SRGBColorSpace;
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.anisotropy=4;
  return new T.MeshStandardMaterial({map,roughness:.82,...options});
}
export function grit(ctx,w,h,amount) {
  const data=ctx.getImageData(0,0,w,h);
  for(let i=0;i<data.data.length;i+=4){
    const delta=(rand()-.5)*amount;
    for(let j=0;j<3;j++)data.data[i+j]+=delta;
  }
  ctx.putImageData(data,0,0);
}
export function rough(base,spread,grain=0) {
  return paint(256,256,(c,w,h)=>{
    c.fillStyle=base;c.fillRect(0,0,w,h);
    for(let i=0;i<grain;i++){
      c.fillStyle=rand()>.5?'#30160324':'#fff6d420';
      c.fillRect(rand()*w,rand()*h,5+rand()*110,.4+rand()*2);
    }
    grit(c,w,h,spread);
  });
}
export function sign(text,bg,fg,w=512,h=128) {
  return paint(w,h,c=>{
    c.fillStyle=bg;c.fillRect(0,0,w,h);c.fillStyle=fg;
    c.font='900 '+Math.round(h*.78)+'px Arial';c.textAlign='center';c.textBaseline='middle';
    c.fillText(text,w/2,h*.55,w*.92);
  });
}
export const stripes=paint(256,64,(c,w,h)=>{
  c.fillStyle='#ffba12';c.fillRect(0,0,w,h);c.fillStyle='#252b2d';c.transform(1,0,-.55,1,0,0);
  for(let i=0;i<=w+64;i+=64)c.fillRect(i,0,30,h);
  grit(c,w,h,24);
});
export const cement=rough('#bbb9b2',42), wood=rough('#d69551',24,340), iron=rough('#647681',25,38),
  amber=rough('#ffb811',18,28), rubber=rough('#2f353a',24), glass=paint(256,256,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h);
    g.addColorStop(0,'#6194b5');g.addColorStop(.44,'#27556a');g.addColorStop(.51,'#17394e');g.addColorStop(1,'#102f40');
    c.fillStyle=g;c.fillRect(0,0,w,h);
    c.transform(1,0,-.52,1,0,0);c.fillStyle='#f4ffff24';c.fillRect(143,0,37,h);c.fillRect(187,0,9,h);
  },{roughness:.19,metalness:.24});
const footprint=paint(128,128,(ctx,w,h)=>{
  const gradient=ctx.createRadialGradient(64,64,0,64,64,64);
  gradient.addColorStop(0,'#3920139c');gradient.addColorStop(.62,'#3528226b');gradient.addColorStop(1,'#3f2f2000');
  ctx.fillStyle=gradient;ctx.fillRect(0,0,w,h);
},{transparent:true,depthWrite:false});
export function shade(p,x,z,w,d){
  return panel(p,footprint,x,.031,z,w,d,0,-pi/2);
}
const cube=new T.BoxGeometry(), plane=new T.PlaneGeometry(1,1), sphere=new T.SphereGeometry(1,12,9);
const tubes=new Map();
export function group(p,x=0,y=0,z=0) {
  const g=new T.Group();g.position.set(x,y,z);p.add(g);return g;
}
export function shape(p,geo,m,x=0,y=0,z=0) {
  const a=new T.Mesh(geo,mat(m));a.position.set(x,y,z);a.castShadow=true;a.receiveShadow=true;p.add(a);return a;
}
export function box(p,m,x,y,z,w,h,d,rz=0) {
  const a=shape(p,cube,m,x,y,z);a.scale.set(w,h,d);a.rotation.z=rz;return a;
}
export function panel(p,m,x,y,z,w,h,ry=0,rx=0) {
  const a=shape(p,plane,m,x,y,z);a.scale.set(w,h,1);a.rotation.set(rx,ry,0,'YXZ');a.castShadow=false;return a;
}
export function oval(p,m,x,y,z,w,h,d) {
  const a=shape(p,sphere,m,x,y,z);a.scale.set(w,h,d);return a;
}
export function cyl(p,m,x,y,z,r,h,axis='y',n=16,ratio=1) {
  const k=n+':'+ratio;
  if(!tubes.has(k))tubes.set(k,new T.CylinderGeometry(ratio,1,1,n));
  const a=shape(p,tubes.get(k),m,x,y,z);a.scale.set(r,h,r);
  if(axis==='x')a.rotation.z=-pi/2;
  if(axis==='z')a.rotation.x=pi/2;
  return a;
}
export function beam(p,m,a,b,r,n=8) {
  const delta=v(...b).sub(v(...a)),center=v(...a).lerp(v(...b),.5);
  const part=cyl(p,m,center.x,center.y,center.z,r,delta.length(),'y',n);
  part.quaternion.setFromUnitVectors(v(0,1,0),delta.normalize());
  return part;
}
export function ring(p,m,x,y,z,r,t,flat=false) {
  const a=shape(p,new T.TorusGeometry(r,t,8,36),m,x,y,z);
  if(flat)a.rotation.x=pi/2;return a;
}

// Collect only the rigid parts of one assembly. Moving subassemblies are added afterwards.
export function batch(root,shadows=true) {
  root.updateWorldMatrix(true,true);
  const inv=root.matrixWorld.clone().invert(), sets=new Map();
  root.traverse(a=>{
    if(!a.isMesh||a.isInstancedMesh)return;
    const key=a.geometry.uuid+a.material.uuid;
    if(!sets.has(key))sets.set(key,[]);
    sets.get(key).push(a);
  });
  for(const parts of sets.values()){
    const first=parts[0];
    if(parts.length<3){for(const a of parts)a.castShadow=shadows&&a.castShadow;continue;}
    const all=new T.InstancedMesh(first.geometry,first.material,parts.length);
    all.castShadow=shadows&&first.castShadow;all.receiveShadow=true;
    parts.forEach((a,i)=>{all.setMatrixAt(i,a.matrixWorld.premultiply(inv));a.removeFromParent();});
    root.add(all);
  }
  return root;
}

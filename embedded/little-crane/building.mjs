import {group,box,oval,cyl,ring,panel,beam,shape,paint,grit,batch,shade,amber,iron,wood,cement,steel,cream,black,pi,rand} from './model.mjs';
import {position,loads,house,target} from './core.mjs';
import {litWindow,lamp} from './dusk.mjs';

const wall=paint(512,320,(c,w,h)=>{
  for(let j=0;j<12;j++)for(let i=-1;i<8;i++){
    const x=i*64+(j%2)*32,y=j*h/12;
    c.fillStyle='#efe1cf';c.fillRect(x,y,65,28);
    c.fillStyle=['#c4623c','#cc724b','#d77b50','#d78156','#c46943'][Math.floor(rand()*5)];
    c.fillRect(x+1,y+1,62,h/12-2);
    c.fillStyle='#84391c55';c.fillRect(x+1,y+23,62,2);
  }
  grit(c,w,h,22);
});
function bundle(scene,load) {
  const {x,z}=position(load);
  const p=group(scene,x,0,z);
  for(const i of [-1,0,1])box(p,wood,i*.99,.105,0,.19,.21,1.61);
  for(let j=-3;j<=3;j++)box(p,wood,0,.243,j*.23,2.67,.095,.203);
  if(load.kind==='brick'){
    for(let i=0;i<5;i++)for(let j=0;j<4;j++)for(let k=0;k<5;k++)
      box(p,[0xdd673a,0xc95332,0xff874a][(i+j*2+k)%3],(i-2)*.48,.39+k*.2,(j-1.5)*.356,.463,.187,.34);
  }else if(load.kind==='wood'){
    for(let i=0;i<4;i++)for(let j=0;j<4;j++)
      box(p,wood,0,.42+.25*i,(j-1.5)*.35,3.1-rand()*.14,.234,.33);
  }else{
    for(let j=0;j<3;j++)for(let i=0;i<4-j;i++){
      const y=.49+j*.337,z=(i-(3-j)/2)*.39;
      cyl(p,iron,0,y,z,.192,2.89,'x');
      for(const s of [-1,1]){
        cyl(p,black,s*1.448,y,z,.151,.024,'x');
        cyl(p,0x81b7c7,s*1.32,y,z,.194,.075,'x');
      }
    }
  }
  // 两根兜底吊带越过护角后才向内收拢，吊耳位于吊钩两片钩板之间。
  const eye=load.height-.166;
  for(const a of [-1,1]){
    const x=a*1.09;
    box(p,steel,x,.139,0,.122,.052,1.75);
    box(p,iron,x,1.395,0,.123,.083,1.75);
    for(const b of [-1,1]){
      box(p,steel,x,.77,b*.853,.114,1.283,.049);
      cyl(p,amber,x,1.414,b*.847,.079,.171,'x');
      beam(p,black,[x,1.445,b*.847],[a*.078,eye-.115,b*.016],.027);
    }
  }
  ring(p,steel,0,eye,0,.139,.032);
  return batch(p);
}

function cottage(scene) {
  const {x,z}=position(house);
  const p=group(scene,x,0,z);
  box(p,cement,0,.16,0,5.7,.32,4.72);
  box(p,cement,0,.1,2.55,2.1,.2,.55);
  const walls=group(p),frame=group(p),roof=group(p);
  box(walls,wall,0,1.64,0,5.2,2.64,4.12);
  box(walls,cream,0,.48,0,5.3,.25,4.24);
  box(walls,wood,0,1.39,2.1,1.1,2.17,.12);
  box(walls,0x165466,0,1.39,2.2,.94,2.03,.08);
  oval(walls,0xffb844,.32,1.4,2.28,.071,.071,.067);
  for(const s of [-1,1]){
    for(const d of [1,-1]){
      const w=group(walls,1.58*s,1.79,2.12*d);
      w.rotation.y=d>0?0:pi;
      windowPane(w);
      const side=group(walls,2.65*s,1.79,1.02*d);
      side.rotation.y=s*pi/2;windowPane(side);
      box(frame,steel,2.53*s,1.9,d*2.04,.22,3.16,.22);
    }
    box(frame,cream,0,3.04,2.08*s,5.52,.27,.27);
    box(frame,cream,2.59*s,3.04,0,.29,.27,4.1);
    for(const zz of [-2,-.7,.7,2])beam(frame,iron,[0,4.5,zz],[s*2.65,3.17,zz],.095);
    const slope=group(roof,s*1.46,3.84,0);
    slope.rotation.z=-s*.47;
    box(slope,wood,0,0,0,3.31,.18,4.94);
    box(slope,0x176372,0,.105,0,3.34,.17,5);
    for(let j=0;j<23;j++)cyl(slope,0x29818b,0,.2,j*.218-2.4,.067,3.35,'x');
    box(slope,cream,0,.015,2.52,3.39,.26,.12);
    box(slope,cream,0,.015,-2.52,3.39,.26,.12);
    for(const d of [-1,1])for(let i=0;i<13;i++)
      box(roof,wood,s*(.1+i*.2),3.21+(12-i)*.05,d*2.03,.21,.16+(12-i)*.1,.08);
  }
  box(roof,wall,1.59,4.29,-.9,.65,1.56,.64);
  box(roof,cream,1.59,5.08,-.9,.84,.19,.82);
  cyl(roof,0x0c4f5c,0,4.68,0,.13,5.1,'z');
  return [walls,frame,roof].map(part=>batch(part));
}
function windowPane(w){
  box(w,cream,0,0,0,1.21,1.24,.09);
  box(w,litWindow,0,0,.056,1.01,1.04,.055);
  lamp(w,0,.14,.13,1.74);
  box(w,cream,0,0,.097,.062,1.08,.04);
  box(w,cream,0,.1,.1,1.06,.05,.04);
  box(w,cream,0,-.62,.08,1.31,.1,.3);
}

export function buildWork(scene) {
  const cargos=loads.map(l=>bundle(scene,l)),levels=cottage(scene);
  const shadows=loads.map(()=>shade(scene,0,0,4.3,2.9));
  const zone=group(scene), marker=group(scene);
  const lit=new THREE.MeshBasicMaterial({color:0x45ffe1,side:THREE.DoubleSide});
  const guideRing=shape(zone,new THREE.RingGeometry(1.88,2.05,64),lit);
  guideRing.rotation.x=-pi/2;guideRing.castShadow=false;
  const inner=ring(zone,cream,0,0,0,1.78,.032,true);
  const dot=new THREE.MeshBasicMaterial({color:0xfff9bb});
  for(let i=0;i<4;i++){
    const g=group(zone);g.rotation.y=i*pi/2;
    box(g,lit,0,0,2.13,.46,.1,.18);
  }
  const pointer=new THREE.MeshBasicMaterial({color:0xffc625});
  for(const s of [-1,1])box(marker,pointer,.235*s,0,0,.68,.21,.18,s*.65);
  const projected=ring(scene,dot,0,0,0,.59,.064,true);
  const starGeo=new THREE.OctahedronGeometry(.14),sparks=[];
  for(let i=0;i<30;i++)sparks.push(shape(scene,starGeo,[0xffd629,0xff6a36,0xfbf4c7,0x2cd5ba][i%4]));
  let last=0,age=0;
  return function update(s,dt,time,camera){
    const t=target(s),here=position(s),site=position(house);
    if(s.count!==last) {age=0;last=s.count;}
    age+=dt;
    levels.forEach((part,i)=>{part.visible=i<s.count;});
    cargos.forEach((p,i)=>{
      p.visible=i>=s.count;
      const carried=i===s.count&&s.loaded,pt=carried?here:position(loads[i]);
      p.position.set(pt.x,carried?s.height-loads[i].height:0,pt.z);
      shadows[i].visible=p.visible&&!carried;
      shadows[i].position.set(pt.x,.025,pt.z);
    });
    sparks.forEach((part,i)=>{
      part.visible=last>0&&age<1.6;
      if(!part.visible)return;
      const a=i*2.4,r=(1.3+(i%7)*.36)*Math.min(1,age*2);
      part.position.set(site.x+Math.cos(a)*r,2.5+last*.73+age*(3+i%5)-5*age*age,site.z+Math.sin(a)*r);
      part.scale.setScalar(Math.min(1,(1.6-age)*2));
    });
    zone.visible=marker.visible=!!t&&!s.retracting;
    projected.visible=zone.visible&&!(s.angle===t?.angle&&s.radius===t?.radius);
    if(!zone.visible)return;
    const dest=position(t),base=t.height-2.48;
    zone.position.set(dest.x,base+.034,dest.z);
    zone.scale.setScalar((s.loaded?1.66:1)*(1+.035*Math.sin(time*4)));
    marker.quaternion.copy(camera.quaternion);
    marker.position.set(dest.x,base+(s.loaded?1.55:3.21)+Math.sin(time*4)*.14,dest.z);
    if(!projected.visible)marker.position.x+=s.loaded?1.1:1.46;
    projected.position.set(here.x,.05,here.z);
  };
}

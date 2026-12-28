import {rotation} from './core.mjs';
import {group,box,oval,beam,cyl,ring,panel,shape,sign,mat,batch,amber,iron,glass,cement,steel,red,black,cream,stripes,pi,v} from './model.mjs';

function gear(p,r,n,y,color) {
  const g=group(p,0,y,0);
  cyl(g,color,0,0,0,r,.23,'y',56);
  for(let k=0;k<n;k++) {
    const a=k*pi*2/n;
    box(g,color,r*Math.sin(a),0,r*Math.cos(a),r*pi/n,.23,.14).rotation.y=a;
  }
  for(let k=0;k<8;k++)cyl(g,cream,.81*r*Math.cos(k*pi/4),.14,.81*r*Math.sin(k*pi/4),.032,.05,'y',6);
  return batch(g);
}
function railing(p,a,b,y,z) {
  for(const h of [.28,.58])beam(p,amber,[a,y+h,z],[b,y+h,z],.022);
  const count=Math.ceil((b-a)/.78);
  for(let i=0;i<=count;i++)cyl(p,amber,a+(b-a)*i/count,y+.29,z,.024,.58);
}
function pulley(parent,x,y,z,r) {
  const wheel=group(parent,x,y,z);
  cyl(wheel,black,0,0,0,r,.16,'z',24);
  cyl(wheel,red,0,0,0,r*.85,.18,'z',24);
  cyl(wheel,iron,0,0,0,r*.3,.22,'z',12);
  box(wheel,cream,0,0,.095,r*1.5,.036,.02);
  return wheel;
}
export function buildCrane(scene) {
  const tower=group(scene);
  box(tower,cement,0,.21,0,3.75,.42,3.75);
  box(tower,steel,0,.45,0,3.15,.13,3.15);
  for(const s of [-1,1])for(const t of [-1,1]){
    box(tower,amber,s*.79,6.54,t*.79,.165,12.38,.165);
    box(tower,amber,s*.79,.81,t*.79,.31,.66,.31);
    beam(tower,amber,[1.35*s,.5,1.35*t],[.79*s,2.22,.79*t],.106);
    cyl(tower,steel,1.34*s,.54,1.34*t,.1,.23,'y',6);
  }
  for(let i=0;i<8;i++){
    const y=.55+1.5*i;
    for(const s of [-1,1]){
      box(tower,amber,0,y,.79*s,1.66,.1,.11);
      box(tower,amber,.79*s,y,0,.11,.1,1.66);
      for(const t of [-1,1]){
        beam(tower,amber,[-.76*t,y,s*.78],[.76*t,y+1.5,s*.78],.052);
        beam(tower,amber,[s*.78,y,-.76*t],[s*.78,y+1.5,.76*t],.052);
      }
    }
    if(i%2===0)box(tower,iron,0,y+.06,0,1.5,.055,1.5);
  }
  for(const s of [-1,1])cyl(tower,iron,s*.22,6.6,-.48,.028,12);
  for(let i=0;i<43;i++)box(tower,iron,0,.72+i*.28,-.48,.48,.032,.04);
  box(tower,steel,0,12.56,0,2.45,.28,2.45);
  cyl(tower,amber,0,12.81,0,1.18,.25,'y',44);
  const badge=sign('A  01','#123953','#ffffff',256,94);
  panel(tower,badge,0,9.06,.9,1.77,.65);
  for(const side of [-1,1])panel(tower,badge,side*.9,9.06,0,1.77,.65,side*pi/2);
  batch(tower);
  const top=group(scene),rig=group(top);
  const slew=gear(top,1.08,48,13.08,red);
  cyl(rig,steel,0,13.29,0,.88,.25,'y',48);
  const drive=group(scene,0,0,1.42);
  const pinion=gear(drive,.27,12,13.08,amber);
  const base=group(scene);
  cyl(base,steel,0,12.84,0,1.25,.085,'y',48);
  cyl(slew,iron,0,.14,0,.68,.085,'y',48);
  cyl(slew,amber,0,.19,0,.48,.08,'y',48);
  box(slew,cream,0,.134,.94,.062,.046,.29);
  cyl(pinion,steel,0,.147,0,.093,.055,'y',12);
  for(let k=0;k<6;k++)cyl(slew,black,.57*Math.sin(k*pi/3),.19,.57*Math.cos(k*pi/3),.045,.048,'y',6);
  cyl(drive,steel,0,12.68,0,.23,.53);
  for(let k=0;k<10;k++)cyl(drive,iron,.23*Math.cos(k*.628),12.67,.23*Math.sin(k*.628),.021,.39);
  box(rig,amber,0,13.52,0,3.8,.25,2.58);
  for(const side of [-1,1]){
    railing(rig,-6.32,-.54,14.2,side*.94);
    box(rig,amber,-3.26,14,side*.84,6.32,.32,.18);
    beam(rig,amber,[-2.72,14,side*.77],[-.78,13.53,side*.77],.12);
    for(const p of [-1,1])beam(rig,amber,[p*.88,13.6,side*.72],[p*.2,17.65,side*.17],.09);
    beam(rig,steel,[-.08,17.55,side*.15],[-5.76,14.18,side*.68],.043);
    for(const x of [6.85,12.95])beam(rig,steel,[0,17.62,side*.14],[x,14.38,side*.52],.034);
    for(let i=0;i<4;i++){
      const y=13.75+i*.96,w=.85-i*.17;
      beam(rig,amber,[-w,y,side*w*.8],[w-.17,y+.96,side*(w-.17)*.8],.048);
      beam(rig,amber,[-w,y,side*w*.8],[w,y,side*w*.8],.05);
    }
  }
  box(rig,iron,-3.27,14.15,0,6.28,.1,1.86);
  for(let i=0;i<5;i++){
    box(rig,cement,-6.16+i*.36,13.8,0,.33,1.98,1.59);
    box(rig,steel,-6.16+i*.36,14.85,0,.16,.11,.24);
  }
  box(rig,amber,-5.45,13.26,0,1.96,.27,1.78);
  for(const s of [-1,1]){
    panel(rig,sign('AMM','#183e55','#fff6df',256,110),-5.47,13.89,s*.81,1.72,.76,s<0?pi:0);
    panel(rig,stripes,-5.45,13.26,s*.902,1.97,.25,s<0?pi:0);
  }
  // Triangular lattice jib. Two separate running rails carry the trolley.
  for(const s of [-1,1]){
    box(rig,amber,7.18,14.13,s*.54,14.45,.16,.14);
    box(rig,steel,7.18,14.01,s*.54,14.45,.065,.15);
    for(let i=0;i<12;i++){
      const a=i*1.2,b=a+1.2,h=15.34-.019*a;
      beam(rig,amber,[a,14.15,s*.54],[a+.6,h,0],.062);
      beam(rig,amber,[b,14.15,s*.54],[a+.6,h,0],.062);
      if(s===1)beam(rig,amber,[a,14.15,-.54],[b,14.15,.54],.036);
      if(s===1)box(rig,amber,a,14.14,0,.08,.09,1.17);
    }
  }
  beam(rig,amber,[0,15.35,0],[14.4,15.075,0],.093);
  for(const x of [0,14.4])for(const s of [-1,1])beam(rig,amber,[x,14.16,s*.54],[x,15.35-x*.019,0],.074);
  box(rig,red,14.31,14.14,0,.22,.4,1.33);
  cyl(rig,red,0,17.89,0,.105,.27);
  const cab=group(rig,1.17,13.8,1.03);
  box(cab,cream,0,.12,0,1.32,1.51,1.06);
  box(cab,glass,.074,.29,0,1.28,.97,1.105);
  box(cab,cream,0,.857,0,1.55,.14,1.29);
  box(cab,steel,0,-.49,0,1.43,.13,1.14);
  for(const x of [-.55,.04,.68])box(cab,cream,x,.26,0,.052,1.04,1.145);
  for(const s of [-1,1]){
    box(cab,steel,.38,.27,.566*s,.56,.042,.033);
    box(cab,cream,.69,.3,.54*s,.082,.98,.078);
  }
  box(cab,red,0,-.32,0,1.334,.084,1.077);
  for(const s of [-1,1]){
    box(cab,steel,-.27,.75,.59*s,.62,.039,.048);
    beam(cab,steel,[-.37,.1,.59*s],[-.06,.73,.59*s],.019);
    box(cab,black,-.77,.32,s*.47,.16,.48,.085);
    cyl(cab,red,-.61,.967,s*.46,.054,.086);
  }
  box(cab,steel,0,.934,0,.61,.043,.58);
  for(let i=0;i<5;i++)box(cab,iron,-.24+i*.12,.969,0,.045,.035,.5);
  for(let i=0;i<5;i++){
    const x=3.6+i*2.4;
    const tag=sign(String(i+1).padStart(2,'0'),'#ffe393','#34261e',96,60);
    for(const s of [-1,1])panel(rig,tag,x,14.2,.622*s,.44,.276,s<0?pi:0);
  }
  // Winch, motor, drum and two-part hoist rope.
  box(rig,steel,-3.14,14.27,0,2.16,.17,1.32);
  for(const a of [-1,1])box(rig,amber,-3.16,14.58,.53*a,.27,.6,.12);
  cyl(rig,steel,-3.16,14.85,0,.13,1.55,'z');
  cyl(rig,iron,-3.95,14.66,0,.29,1.02,'z',24);
  for(let i=0;i<8;i++)cyl(rig,steel,-3.95,14.66,i*.1-.43,.315,.044,'z');
  const spool=group(top,-3.16,14.85,0);
  for(let j=0;j<18;j++)cyl(spool,j%2?iron:steel,0,0,-.41+j*.048,.345,.047,'z',32);
  for(const s of [-1,1]){
    cyl(spool,red,0,0,.46*s,.447,.07,'z',32);
    for(let i=0;i<8;i++){
      const a=i*pi/4;
      cyl(spool,steel,.27*Math.cos(a),.27*Math.sin(a),.499*s,.044,.031,'z',8);
    }
    box(spool,cream,0,.21,.52*s,.086,.34,.02);
  }
  cyl(spool,steel,0,0,0,.09,1.38,'z',8);
  batch(spool);
  beam(rig,black,[-3.14,15.2,0],[0,15.34,0],.027);
  beam(rig,black,[0,15.34,0],[1.95,13.82,0],.026);
  const inLine=cyl(top,black,0,13.82,0,.027,1,'x',8);
  const outLine=cyl(top,black,0,13.82,0,.027,1,'x',8);
  for(const z of [-.31,.31])beam(rig,black,[1.96,14.28,z],[14.18,14.28,z],.019);
  const tipWheel=pulley(top,14.07,14.25,0,.224);
  const tug=pulley(top,2.08,14.3,0,.23);
  batch(rig);
  const trolley=group(top);
  box(trolley,red,0,13.74,0,1.46,.32,1.36);
  for(const s of [-1,1]){
    panel(trolley,stripes,0,13.72,s*.69,1.42,.23,s<0?pi:0);
    box(trolley,red,0,13.47,s*.4,1.23,.36,.08);
  }
  const runningWheels=[];
  for(const s of [-1,1])for(const x of [-.47,.47])runningWheels.push(pulley(trolley,x,14.18,s*.63,.19));
  const lead=pulley(trolley,-.427,13.613,0,.207);
  const fixed=pulley(trolley,.427,13.613,0,.207);
  const ropes=[-.22,.22].map(x=>cyl(trolley,black,x,0,0,.033,1));
  const hook=group(trolley);
  cyl(hook,black,0,.82,0,.36,.4,'z',24);
  box(hook,amber,0,.75,0,.74,.62,.52);
  for(const s of [-1,1])panel(hook,stripes,0,.75,s*.27,.72,.55,s<0?pi:0);
  cyl(hook,iron,0,.38,0,.105,.29);
  const curve=new THREE.CatmullRomCurve3([[0,.35,0],[-.02,.24,0],[-.15,.13,0],[-.16,-.02,0],[0,-.13,0],[.15,-.023,0],[.16,.099,0]].map(p=>v(...p)));
  shape(hook,new THREE.TubeGeometry(curve,24,.064,9,false),steel);
  // The second camera sees the very same gears with the cab and platform removed.
  for(const assembly of [slew,base,drive])assembly.traverse(a=>a.layers.enable(1));
  const lens=new THREE.OrthographicCamera(-2,2,1,-1,.1,18);
  return {
    update(s){
      top.rotation.y=s.angle-pi/2;
      pinion.rotation.y=-4*top.rotation.y+.12;
      trolley.position.x=s.radius;
      inLine.scale.y=s.radius-.427-1.95;inLine.position.x=1.95+inLine.scale.y/2;
      outLine.scale.y=14.2-s.radius-.427;outLine.position.x=14.2-outLine.scale.y/2;
      hook.position.y=s.height;
      const spin=rotation(s);
      spool.rotation.z=spin.drum;
      lead.rotation.z=spin.lead;
      fixed.rotation.z=spin.fixed;
      for(const wheel of runningWheels)wheel.rotation.z=spin.running;
      tug.rotation.z=tipWheel.rotation.z=-s.radius/.23;
      const span=13.613-s.height-.84;
      for(const line of ropes){line.position.y=13.613-span/2;line.scale.y=span;}
    },
    closeUp(type,ratio){
      const turn=type==='turn',travel=type==='travel';
      lens.layers.set(turn?1:0);
      const center=turn?v(0,13.15,.38):travel?v(trolley.position.x,13.95,0):v(-3.17,14.8,0);
      const offset=turn?v(4.2,5.4,1.04):travel?v(.95,-.65,4):v(2.25,2.21,4);
      if(!turn){center.applyQuaternion(top.quaternion);offset.applyQuaternion(top.quaternion);}
      const h=turn?1.18:travel?1.04:1.09;
      lens.left=-h*ratio;lens.right=h*ratio;lens.top=h;lens.bottom=-h;
      lens.position.copy(center).add(offset);lens.lookAt(center);lens.updateProjectionMatrix();
      return lens;
    },
  };
}

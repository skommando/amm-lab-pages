import {rotation,hookRadius} from './core.mjs';
import {buildTurntable,buildWinch,mountTransmission} from './transmission.mjs';
import {lamp} from './dusk.mjs';
import {group,box,beam,cyl,panel,shape,sign,batch,amber,iron,glass,cement,steel,red,black,cream,stripes,pi,v} from './model.mjs';

function railing(p,a,b,y,z) {
  for(const h of [.28,.58])beam(p,amber,[a,y+h,z],[b,y+h,z],.022);
  const count=Math.ceil((b-a)/.78);
  for(let i=0;i<=count;i++)cyl(p,amber,a+(b-a)*i/count,y+.29,z,.024,.58);
}
// 轮的半径按钢绳中心线计算，槽底留出绳半径，轮缘夹在钢绳两侧。
function pulley(parent,x,y,z,r,ropeRadius=.027) {
  const wheel=group(parent,x,y,z);
  cyl(wheel,black,0,0,0,r-ropeRadius,.104,'z',32);
  for(const side of [-1,1]){
    cyl(wheel,red,0,0,.065*side,r,.024,'z',32);
    cyl(wheel,steel,0,0,.09*side,r*.33,.035,'z',12);
    box(wheel,cream,r*.49,0,.081*side,r*.77,.039,.012);
  }
  return wheel;
}
function wrap(parent,x,y,z,radius,start,angle,thickness=.027){
  const arc=shape(parent,new THREE.TorusGeometry(radius,thickness,8,24,angle),black,x,y,z);
  arc.rotation.z=start;
  return arc;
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
  const turntable=buildTurntable(scene,top);
  cyl(rig,steel,0,13.29,0,.76,.25,'y',48);
  cyl(tower,steel,0,12.841,0,1.32,.105,'y',48);
  box(rig,amber,0,13.52,0,3.8,.25,2.58);
  for(const side of [-1,1]){
    railing(rig,-6.32,-.54,14.2,side*.94);
    box(rig,amber,-3.26,14,side*.84,6.32,.32,.18);
    beam(rig,amber,[-2.72,14,side*.77],[-.78,13.53,side*.77],.12);
    for(const p of [-1,1])beam(rig,amber,[p*.88,13.6,side*.72],[p*.2,17.65,side*.17],.09);
    beam(rig,steel,[-.08,17.55,side*.15],[-5.76,14.18,side*.68],.043);
    for(const x of [7.2,13.2]){
      box(rig,amber,x,14.265,side*.54,.245,.24,.136);
      cyl(rig,steel,x,14.323,side*.54,.057,.19,'z',12);
      beam(rig,steel,[0,17.62,side*.14],[x,14.323,side*.54],.034);
    }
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
    box(rig,steel,7.18,14,s*.65,14.45,.066,.36);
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
  box(rig,amber,0,17.64,0,.63,.19,.55);
  cyl(rig,red,0,17.87,0,.105,.27);
  lamp(top,0,18.04,0,1.14);
  lamp(top,14.38,14.23,.69,.88);
  // 司机室托架在齿圈上方，外移到小车轨道的外侧。
  box(rig,steel,1.09,13.662,1.345,1.59,.152,1.52);
  for(const x of [.45,1.76])beam(rig,steel,[x,13.46,.82],[x,13.628,1.925],.067);
  const cab=group(rig,1.17,14.373,1.584);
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
  for(const a of [-1,1]){
    box(rig,amber,-3.16,14.58,.551*a,.27,.6,.052);
    box(rig,steel,-3.985,14.452,.38*a,.28,.25,.18);
  }
  const winch=buildWinch(top);
  // 卷筒上切点 → 上导轮 → 下导轮 → 小车 → 动滑轮 → 小车 → 臂端锚座。
  const upper=pulley(top,.58,14.988,0,.207);
  const lower=pulley(top,.994,14.027,0,.207);
  const guides=[
    beam(top,black,[-3.16,15.195,0],[.58,15.195,0],.027),
    wrap(top,.58,14.988,0,.207,0,pi/2),
    beam(top,black,[.787,14.988,0],[.787,14.027,0],.027),
    wrap(top,.994,14.027,0,.207,pi,pi/2),
  ];
  for(const side of [-1,1]){
    box(rig,steel,.58,15.12,.143*side,.128,.44,.06);
    box(rig,steel,.994,14.057,.143*side,.124,.21,.06);
    beam(rig,steel,[.994,14.08,.143*side],[1.2,14.14,.42*side],.045);
  }
  box(rig,steel,14.17,13.94,0,.18,.4,.19);
  const inLine=cyl(top,black,0,13.82,0,.027,1,'x',8);
  const outLine=cyl(top,black,0,13.82,0,.027,1,'x',8);
  // 牵引绳单独走后侧槽，避开起升绳和横撑。下段夹在小车底座。
  const tracks=[
    beam(top,black,[2.08,13.99,-.29],[14.07,13.978,-.29],.019),
    beam(top,black,[2.08,13.53,-.29],[14.07,13.53,-.29],.019),
    wrap(top,2.08,13.76,-.29,.23,pi/2,pi,.019),
    wrap(top,14.07,13.754,-.29,.224,-pi/2,pi,.019),
  ];
  const tug=pulley(top,2.08,13.76,-.29,.23,.019);
  const tipWheel=pulley(top,14.07,13.754,-.29,.224,.019);
  for(const x of [2.08,14.07]){
    box(rig,steel,x,13.895,-.445,.135,.43,.075);
    cyl(rig,steel,x,13.76,-.43,.066,.19,'z',12);
  }
  cyl(rig,iron,2.08,13.76,-.69,.183,.46,'z',20);
  batch(rig);

  const trolley=group(top);
  const carriage=group(trolley);
  const runningWheels=[];
  for(const side of [-1,1]){
    box(carriage,red,0,13.664,side*.66,1.46,.35,.106);
    panel(carriage,stripes,0,13.679,side*.72,1.42,.239,side<0?pi:0);
    box(carriage,red,0,13.47,side*.487,1.23,.139,.34);
    for(const x of [-.47,.47]){
      const wheel=pulley(trolley,x,14.223,side*.735,.19,0);
      runningWheels.push(wheel);
      box(carriage,red,x,13.937,side*.881,.114,.69,.072);
      cyl(carriage,steel,x,14.223,side*.853,.055,.14,'z',12);
      box(carriage,steel,x,13.626,side*.794,.13,.104,.24);
    }
  }
  box(carriage,steel,0,13.393,0,.154,.09,1.36);
  box(carriage,steel,0,13.474,-.29,.142,.17,.14);
  for(const x of [-.427,.427])cyl(carriage,steel,x,13.613,0,.045,1.36,'z');
  const lead=pulley(trolley,-.427,13.613,0,.207);
  const fixed=pulley(trolley,.427,13.613,0,.207);
  guides.push(wrap(trolley,-.427,13.613,0,.207,0,pi/2),
    wrap(trolley,.427,13.613,0,.207,pi/2,pi/2));
  const ropes=[-hookRadius,hookRadius].map(x=>cyl(trolley,black,x,0,0,.027,1));
  const hook=group(trolley);
  const sheave=pulley(hook,0,.82,0,hookRadius);
  wrap(hook,0,.82,0,hookRadius,pi,pi);
  for(const side of [-1,1]){
    box(hook,amber,0,.551,side*.16,.582,.191,.113);
    panel(hook,stripes,0,.55,side*.224,.54,.178,side<0?pi:0);
    box(hook,steel,0,.732,side*.152,.133,.273,.058);
    cyl(hook,steel,0,.82,side*.125,.057,.08,'z',8);
  }
  cyl(hook,iron,0,.38,0,.105,.29);
  const swivel=group(hook);
  // 自由转动的叉头让托盘保持水平朝向。吊耳入槽后横销穿过吊耳中心孔。
  box(swivel,steel,0,.261,0,.172,.105,.345);
  for(const side of [-1,1]){
    const z=side*.125;
    const curve=new THREE.CatmullRomCurve3([[0,.267],[-.13,.144],[-.167,-.003],[0,-.103],[.14,-.023],[.148,.082]].map(([x,y])=>v(x,y,z)));
    shape(swivel,new THREE.TubeGeometry(curve,24,.052,9,false),steel);
    cyl(swivel,iron,0,-.10,z,.073,.107,'z');
  }
  const pin=cyl(swivel,cream,0,-.1,0,.041,.36,'z',18);
  const illuminate=mountTransmission({
    top,hub:turntable.hub,motorBase:turntable.motorBase,
    spool:winch.spool,hoistMotor:winch.hoistMotor,hook,ropes,tracks,tug,tipWheel,
    carriage,runningWheels,lead,fixed,cables:[...guides,upper,lower,inLine,outLine],
  });
  return {
    positionOf(axis,point){
      if(axis==='lift')point.set(-3.16,15.195,0).applyMatrix4(top.matrixWorld);
      else if(axis==='turn')point.setFromMatrixPosition(turntable.hub.matrixWorld);
      else point.set(0,13.96,0).applyMatrix4(carriage.matrixWorld);
    },
    update(s,motion){
      const spin=rotation(s);
      top.rotation.y=spin.slew;
      turntable.pinion.rotation.y=spin.pinion;
      trolley.position.x=s.radius;
      inLine.scale.y=s.radius-.427-.994;inLine.position.x=.994+inLine.scale.y/2;
      outLine.scale.y=14.17-s.radius-.427;outLine.position.x=14.17-outLine.scale.y/2;
      hook.position.y=s.height;
      swivel.rotation.y=-spin.slew;
      pin.scale.y=s.loaded ? .36 : .105;
      pin.position.z=s.loaded?0:.128;
      upper.rotation.z=2*s.height/.207;
      lower.rotation.z=-upper.rotation.z;
      winch.spool.rotation.z=spin.drum;
      winch.drive.rotation.y=spin.hoistDrive;
      sheave.rotation.z=spin.hook;
      lead.rotation.z=spin.lead;
      fixed.rotation.z=spin.fixed;
      for(const wheel of runningWheels)wheel.rotation.z=spin.running;
      tug.rotation.z=spin.traction;
      tipWheel.rotation.z=spin.returnWheel;
      const span=13.613-s.height-.82;
      illuminate(s,motion);
      for(const line of ropes){line.position.y=13.613-span/2;line.scale.y=span;}
    },
  };
}

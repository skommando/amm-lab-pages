import {group,box,cyl,ring,beam,shape,v,batch,pi,paint,mat,steel,iron,cream,stripes} from './model.mjs';
import {gearing} from './core.mjs';
import {gearOutline} from './rigging.mjs';

const T=THREE;
const lit=(color,intensity)=>new T.MeshStandardMaterial({
  color,emissive:color,emissiveIntensity:intensity,roughness:.36,metalness:.12,
});
const motor=lit(0x02bdce,.25);
const output=lit(0xf18a08,.24);
const metal=lit(0x344763,.22);
const ivory=new T.MeshBasicMaterial({color:0xfff9ce});
const aqua=new T.MeshBasicMaterial({color:0x68fff6});
const amber=new T.MeshBasicMaterial({color:0xffc63d});

// 两轮都从 +Z 的齿槽起算，齿顶和齿根位于节圆两侧。实际齿轮与臂架共用同一坐标系。
function wheel(parent,radius,count,color,depth) {
  const wheel=group(parent);
  const points=gearOutline(radius,count).map(([x,y])=>new T.Vector2(x,y));
  const profile=new T.Shape(points);
  profile.closePath();
  const hole=new T.Path();
  hole.absarc(0,0,.68*radius,0,2*pi,true);
  profile.holes.push(hole);
  const gear=shape(wheel,new T.ExtrudeGeometry(profile,{
    depth,bevelEnabled:false,curveSegments:32,
  }),color,0,-depth/2,0);
  gear.rotation.x=-pi/2;
  const large=count===gearing.ringTeeth;
  const spokes=large?6:4;
  cyl(wheel,color,0,0,0,radius*.33,depth*1.25,'y',36);
  cyl(wheel,steel,0,0,0,radius*.19,depth*1.65,'y',24);
  for(let i=0;i<spokes;i++){
    const a=i*2*pi/spokes;
    box(wheel,color,.49*radius*Math.cos(a),0,.49*radius*Math.sin(a),
      .5*radius,depth*.9,.15*radius).rotation.y=-a;
  }
  for(const side of [-1,1]){
    box(wheel,cream,.61*radius,side*(depth*.55+.013),0,.5*radius,.027,.108*radius);
    if(large){
      ring(wheel,steel,0,side*(depth/2+.006),0,radius*.72,.023,true);
      for(let i=0;i<12;i++){
        const a=pi*i/6;
        cyl(wheel,steel,.815*radius*Math.cos(a),side*depth*.54,.815*radius*Math.sin(a),.04,.048,'y',6);
      }
    }
  }
  return batch(wheel);
}

export function buildTurntable(scene,top){
  const {ringRadius,pinionRadius,ringTeeth,pinionTeeth}=gearing;
  const hub=group(top,0,13.08,0);
  wheel(hub,ringRadius,ringTeeth,0xe66a26,.235);
  const motorBase=group(scene,0,13.08,ringRadius+pinionRadius);
  const pinion=wheel(motorBase,pinionRadius,pinionTeeth,0x239da8,.245);
  cyl(motorBase,steel,0,-.52,0,.27,.57);
  for(let i=0;i<10;i++){
    const a=i*pi/5;
    cyl(motorBase,iron,.269*Math.sin(a),-.5,.269*Math.cos(a),.03,.41,'y',8);
  }
  cyl(pinion,iron,0,-.23,0,.116,.29);
  box(scene,steel,0,12.19,1.38,.72,.18,1.56);
  beam(scene,steel,[0,11.35,.75],[0,12.19,1.95],.087);
  return {hub,motorBase,pinion};
}

export function buildWinch(top) {
  const hoistMotor=group(top,-3.985,14.85,0);
  cyl(hoistMotor,iron,0,0,0,.285,1.02,'z',24);
  for(let i=0;i<7;i++)cyl(hoistMotor,steel,0,0,i*.12-.4,.314,.046,'z');
  cyl(hoistMotor,steel,0,0,.5,.084,.42,'z');
  batch(hoistMotor);
  const spindle=group(hoistMotor,0,0,.65);
  spindle.rotation.x=pi/2;
  const drive=wheel(spindle,.275,8,0x279eac,.12);
  const spool=group(top,-3.16,14.85,0);
  for(let j=0;j<18;j++)cyl(spool,j%2?iron:steel,0,0,-.41+j*.048,.318,.048,'z',32);
  for(const side of [-1,1]){
    cyl(spool,0xe34b29,0,0,.46*side,.435,.065,'z',32);
    box(spool,cream,0,.236,.507*side,.09,.33,.032);
  }
  cyl(spool,steel,0,0,0,.106,1.54,'z',12);
  batch(spool);
  const outputFace=group(spool,0,0,.65);
  outputFace.rotation.x=pi/2;
  wheel(outputFace,.55,16,0xf49122,.12);
  return {hoistMotor,spool,drive};
}

// 控制实际模型部件的可见层与材质。工作中的零件最后用同一台相机绘制，
// 平台、栏杆或驾驶室挡在前面时仍能沿着转轴、绳路看清传动。
export function mountTransmission({
  top,hub,motorBase,spool,hoistMotor,hook,ropes,tracks,tug,tipWheel,
  runningWheels,cables,carriage,lead,fixed,
}){
  const trains={
    turn:{parts:[],guides:group(top),on:false},
    travel:{parts:[],guides:group(top),on:false},
    lift:{parts:[],guides:group(top),on:false},
  };
  const {turn,travel,lift}=trains;
  // 方向弧固定在回转支承外沿，齿轮上的白色刻线随各自的轴转动。
  const swingArrow=group(hub,0,.21,0);
  const arcRadius=1.735,arcAngle=.595;
  const arc=shape(swingArrow,new T.TorusGeometry(arcRadius,.034,8,32,arcAngle*2),ivory);
  arc.rotation.x=-pi/2;
  arc.rotation.z=pi-arcAngle;
  const tip=cyl(swingArrow,ivory,-arcRadius*Math.cos(arcAngle),0,
    arcRadius*Math.sin(arcAngle),.108,.205,'y',16,0);
  tip.quaternion.setFromUnitVectors(v(0,1,0),v(Math.sin(arcAngle),0,Math.cos(arcAngle)));
  function mark(train,object,color,layer=1){
    object.traverse(mesh=>{
      if(!mesh.isMesh)return;
      const base=mesh.material;
      let bright=color;
      if(base===mat(cream)||base===ivory)bright=ivory;
      else if(base===mat(steel)||base===mat(0xe34b29))bright=metal;
      else if(base===stripes)bright=base;
      train.parts.push({mesh,base,bright,layer});
    });
  }
  function glow(parent,x,y,z,diameter,color){
    const sprite=new T.Sprite(new T.SpriteMaterial({
      map:glowTexture,color,transparent:true,opacity:.28,depthWrite:false,
      blending:T.AdditiveBlending,
    }));
    sprite.position.set(x,y,z);
    sprite.scale.setScalar(diameter);
    parent.add(sprite);
  }
  const glowTexture=paint(64,64,(ctx,w,h)=>{
    const light=ctx.createRadialGradient(32,32,0,32,32,32);
    light.addColorStop(0,'#ffffffd0');
    light.addColorStop(.48,'#ffffff71');
    light.addColorStop(1,'#ffffff00');
    ctx.fillStyle=light;
    ctx.fillRect(0,0,w,h);
  }).map;

  mark(turn,hub,output,2);
  mark(turn,motorBase,motor,2);
  const shaft=turn.guides;
  cyl(shaft,amber,0,13.68,0,.105,1.06,'y',28);
  // 轮毂上的白色辐条、出力轴、臂架下弦均固定在转台上，随转台同角度转动。
  for(const side of [-1,1]){
    beam(shaft,amber,[0,13.65,0],[2.05,14.1,side*.53],.063);
    beam(shaft,amber,[2.05,14.1,side*.53],[14.23,14.1,side*.53],.043);
  }
  glow(shaft,0,13.11,0,5.1,0xffd045);

  mark(travel,tug,motor);
  mark(travel,tipWheel,motor);
  mark(travel,carriage,output);
  for(const wheel of runningWheels)mark(travel,wheel,output);
  for(const line of tracks)mark(travel,line,aqua);
  const markers=[];
  for(const side of [-1,1])for(let i=0;i<9;i++){
    const bead=box(travel.guides,ivory,0,0,0,.24,.073,.084);
    markers.push({bead,side,i});
  }
  const carriageSignal=group(travel.guides);
  glow(carriageSignal,0,13.96,0,3.4,0xffd045);
  box(carriageSignal,amber,0,13.46,-.29,.14,.145,.19);
  const carArrow=group(carriageSignal,0,15.74,0);
  beam(carArrow,ivory,[-.65,0,0],[.38,0,0],.056);
  cyl(carArrow,ivory,.53,0,0,.19,.39,'x',16,0);

  mark(lift,hoistMotor,motor,3);
  mark(lift,spool,output,3);
  mark(lift,lead,output);
  mark(lift,fixed,output);
  mark(lift,hook,output);
  for(const line of [...cables,...ropes])mark(lift,line,ivory);
  glow(lift.guides,-3.16,14.85,0,3.3,0xffcc52);
  const signal=group(lift.guides);
  glow(signal,0,.78,0,2.25,0xffcc52);
  const hookArrow=group(signal,.87,.8,0);
  cyl(hookArrow,ivory,0,-.08,0,.044,.65);
  cyl(hookArrow,ivory,0,.39,0,.166,.31,'y',16,0);

  for(const train of Object.values(trains)){
    train.guides.visible=false;
    train.guides.traverse(part=>{
      part.layers.set(1);
      part.castShadow=part.receiveShadow=false;
    });
  }

  function switchTrain(train,on){
    if(train.on===on)return;
    train.on=train.guides.visible=on;
    for(const {mesh,base,bright,layer} of train.parts){
      mesh.material=on?bright:base;
      mesh.layers.set(on?layer:0);
    }
  }
  return (s,motion)=>{
    switchTrain(turn,!!motion.turn);
    switchTrain(travel,!!motion.travel);
    switchTrain(lift,!!motion.lift);
    swingArrow.visible=!!motion.turn;
    swingArrow.rotation.y=-top.rotation.y;
    swingArrow.scale.z=motion.turn<0?-1:1;
    if(motion.travel){
      carriageSignal.position.x=s.radius;
      carArrow.rotation.z=motion.travel<0?pi:0;
      const length=14.07-2.08;
      for(const {bead,i,side} of markers){
        const distance=(i*length/9-side*s.radius+length*2)%length;
        bead.position.set(2.08+distance,13.76+.23*side-(.006+.006*side)*distance/length,-.29);
      }
    }
    if(motion.lift){
      signal.position.set(s.radius,s.height,0);
      hookArrow.rotation.z=motion.lift<0?pi:0;
    }
  };
}

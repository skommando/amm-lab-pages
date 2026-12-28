import {group,box,cyl,beam,oval,panel,shape,shade,batch,paint,grit,sign,rand,pi,cream,iron,steel,red,black,glass,wood,cement,amber,rubber,stripes} from './model.mjs';
const T=THREE;
function facade(base,window,trim,ac) {
  return paint(256,512,(c,w,h)=>{
    c.fillStyle=base;c.fillRect(0,0,w,h);
    for(let j=0;j<16;j++)for(let i=0;i<6;i++){
      const x=i*42+5,y=j*32;
      c.fillStyle=trim;c.fillRect(0,y,256,4);c.fillRect(x-2,y,3,32);
      c.fillStyle=window;c.fillRect(x+3,y+7,32,21);
      c.fillStyle=rand()>.7?'#fffdf860':'#40576645';c.fillRect(x+4,y+8,30,19);
      c.fillStyle=base;c.fillRect(x+18,y+7,2,21);
      if(ac&&rand()<.27){c.fillStyle='#e6e2d9';c.fillRect(x+19,y+23,15,9);}
    }
    grit(c,w,h,9);
  });
}
function skyline(scene) {
  const city=group(scene);
  const faces=[facade('#e7dac6','#6892ae','#cab8a3',true),facade('#c4d0d1','#537999','#9fb4bf',true),
    facade('#91adbd','#4b7e9e','#89979e'),facade('#f9efe0','#537e98','#cececc',true)];
  for(let i=0;i<76;i++){
    const x=-152+rand()*274,z=-87-rand()*64,h=4+rand()**2*20,w=4+rand()*8;
    box(city,faces[i%4],x,h*.5,z,w,h,w*.83);
    box(city,cement,x,h,z,w*1.03,.53,w*.86);
    box(city,iron,x,h+.64,z,w*.54,1.26,w*.33);
    if(i%5===0)cyl(city,steel,x,h+2,z,.11,4.6);
  }
  for(const s of [-1,1])for(let i=0;i<24;i++){
    const x=s*(58+rand()*67),z=rand()*80-37,h=5+rand()*19;
    box(city,faces[i%4],x,h*.5,z,8,h,7);
    box(city,cream,x,h,z,8.16,.4,7.1);
  }
  for(let j=0;j<3;j++){
    const geo=new T.PlaneGeometry(620,150,160,30);geo.rotateX(-pi/2);
    const attr=geo.attributes.position;
    for(let i=0;i<attr.count;i++){
      const x=attr.getX(i),z=attr.getZ(i);
      attr.setY(i,Math.max(0,(1-Math.abs(z)/75)*(13+j*4+3*Math.sin(.07*x+j)+3*Math.sin(.13*x+j)+rand()*3)));
    }
    geo.computeVertexNormals();
    shape(city,geo,[0x77978c,0x7698a2,0x92acb2][j],0,-1,-161-j*44);
  }
  batch(city,false);
}
function river(scene) {
  const water=paint(1024,512,(c,w,h)=>{
    c.fillStyle='#168698';c.fillRect(0,0,w,h);
    for(let i=0;i<12000;i++){
      c.fillStyle=['#effbf94a','#29809272','#c5e6e631','#26667840'][i%4];
      c.fillRect(rand()*w,rand()*h,1+rand()*21,.4+rand()*1.9);
    }
  },{roughness:.28,metalness:.06});
  water.map.repeat.set(5,2);
  box(scene,water,0,-1.36,-49,360,.14,67);
  box(scene,0x729b52,0,-.5,-109,380,.6,60);
  const bridge=group(scene,0,0,-49);
  bridge.rotation.y=-.17;
  box(bridge,cement,0,4.6,0,184,1.06,4);
  for(const s of [-1,1]){
    box(bridge,cream,0,5.21,s*1.92,184,.4,.18);
    for(const x of [-33,15]){
      beam(bridge,cream,[x,-1.6,s*2.36],[x,22,s*.41],.56);
      for(let i=0;i<10;i++)for(const d of [-1,1])
        beam(bridge,cream,[x,21.6-i*.66,s*(.48+.056*i)],[x+d*(23-i*2.04),5,s*1.9],.045);
    }
  }
  for(const x of [-81,-65,-49,-33,15,31,47,63,79])box(bridge,cement,x,1,0,1.47,6.5,3.23);
  batch(bridge,false);
  const boat=group(scene,0,-1.18,-34);
  box(boat,steel,0,.36,0,9.8,.86,2.83);
  box(boat,red,0,.79,0,9.97,.18,2.93);
  for(let i=0;i<3;i++)box(boat,[0xe16c40,0x1d6781,cream][i],-3.54+i*2.39,1.44,0,2.3,1.29,2.49);
  box(boat,cream,3.29,1.81,0,2.12,2.04,2.56);
  box(boat,glass,3.29,2.42,0,2.18,.53,2.64);
  cyl(boat,steel,3.29,3.49,0,.07,1.3);
  return time=>{water.map.offset.x=time*.002;boat.position.x=46-(time*.94+23)%98;};
}
function clouds(scene){
  const sky=new T.Mesh(new T.SphereGeometry(345,32,24),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,
    vertexShader:'varying vec3 d; void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 d;void main(){
      vec3 dir=normalize(d);
      float h=smoothstep(-.06,.26,dir.y);
      vec3 color=mix(vec3(.92,.978,1.),vec3(.225,.635,.914),sqrt(h));
      gl_FragColor=vec4(color,1.);
    }`,
  }));
  scene.add(sky);
  const cloud=paint(512,192,(c,w,h)=>{
    for(let i=0;i<100;i++){
      const x=55+rand()*400,y=88+rand()*56-36*Math.sin(pi*x/512),r=10+rand()*40;
      const fill=c.createRadialGradient(x,y,0,x,y,r);
      fill.addColorStop(0,'#fffdf6d8');fill.addColorStop(.72,'#ffffff8e');fill.addColorStop(1,'#fff0');
      c.fillStyle=fill;c.fillRect(x-r,y-r,2*r,2*r);
    }
  });
  const m=new T.SpriteMaterial({map:cloud.map,transparent:true,depthWrite:false,fog:false,opacity:.8});
  for(let i=0;i<21;i++){
    const a=i*2.4,part=new T.Sprite(m);scene.add(part);
    part.position.set(Math.cos(a)*198,22+rand()*43,Math.sin(a)*198);
    part.scale.set(50+rand()*68,13+rand()*20,1);
  }
}
function foliage(scene) {
  const park=group(scene);
  // Bake sunlit, irregular leaf clusters once per tree variety.
  const leaves=Array.from({length:3},(_,variant)=>{
    const texture=paint(384,384,c=>{
      const clusters=[];
      for(let i=0;i<95;i++){
        const a=rand()*2*pi,rad=Math.sqrt(rand())*136;
        clusters.push([192+Math.cos(a)*rad,190+Math.sin(a)*rad,24+rand()*18]);
      }
      clusters.sort((a,b)=>b[1]-a[1]);
      for(const [x,y,r] of clusters) {
        const g=c.createRadialGradient(x-r*.32,y-r*.4,0,x,y,r);
        g.addColorStop(0,['#a3c858','#7fb94e','#b5ce69'][variant]);
        g.addColorStop(.7,'#528b3f');g.addColorStop(1,'#285d39');
        c.fillStyle=g;
        c.beginPath();c.arc(x,y,r*.85,0,pi*2);c.fill();
        for(let i=0;i<220;i++){
          const a=rand()*pi*2,rr=Math.sqrt(rand())*r;
          const px=Math.cos(a)*rr,py=Math.sin(a)*rr;
          c.fillStyle=py+px*.5+rand()*r<r*.49?['#b8d767','#70a942','#93c055'][i%3]:['#51823b','#2d6a42','#39743a'][i%3];
          c.fillRect(x+px,y+py,2+rand()*6,2+rand()*4);
        }
      }
    });
    return new T.MeshBasicMaterial({map:texture.map,alphaTest:.46,side:T.DoubleSide});
  });
  function tree(x,z,h) {
    const bark=0x65432c;
    cyl(park,bark,x,h*.28,z,h*.038,h*.59,'y',7,.62);
    for(let j=0;j<3;j++){
      const px=x+Math.cos(j*2.09)*h*.16,pz=z+Math.sin(j*2.09)*h*.16;
      beam(park,bark,[x,h*.29,z],[px,h*.61,pz],h*.022,5);
    }
    const leaf=leaves[Math.floor(rand()*3)];
    for(let i=0;i<3;i++){
      const a=panel(park,leaf,x,h*.7,z,h*.89,h*.83,i*pi/3,-.1);
      a.castShadow=true;
    }
  }
  for(let i=0;i<29;i++)tree(-52+i*3.65,-20.6-rand()*2,2.1+rand()*3.3);
  for(const side of [-1,1])for(let i=0;i<14;i++)tree(side*(21+rand()*3),i*3.5-20,3+rand()*3.8);
  batch(park);
}
function ground(scene) {
  const field=group(scene);
  const dirt=paint(1536,1536,(c,w,h)=>{
    c.fillStyle='#c6ac86';c.fillRect(0,0,w,h);
    for(let i=0;i<3500;i++){
      const a=rand()*w,b=rand()*h,r=2+rand()**3*103;
      const g=c.createRadialGradient(a,b,0,a,b,r);
      g.addColorStop(0,i%2?'#8b745525':'#fff2c129');g.addColorStop(1,'#ac967200');
      c.fillStyle=g;c.fillRect(a-r,b-r,r*2,r*2);
    }
    for(let i=0;i<8;i++){
      c.save();c.translate(rand()*w,rand()*h);c.rotate((rand()-.5)*2.4);
      for(let j=-73;j<=73;j++){
        c.translate(Math.sin(j/24)*1.43,10);c.fillStyle='#6950371a';
        for(const s of [-1,1])c.fillRect(s*39,0,18,5);
      }
      c.restore();
    }
    for(let i=0;i<19000;i++){
      c.fillStyle=i%2?'#82644c55':'#efe0b966';c.fillRect(rand()*w,rand()*h,rand()*3,rand()*2.3);
    }
    grit(c,w,h,37);
  });
  box(field,0x749842,0,-.54,18,150,1,82);
  box(field,dirt,0,-.095,0,35,.19,30);
  for(const [x,z,w,d] of [[0,0,6.9,6.9],[-4.1,8.46,9,7.3],[-11.7,-11.6,12,6],
    [13.6,-10,6.4,8],[-12,6,9,8],[16,11.35,8,10]])shade(field,x,z,w,d);
  for(const s of [-1,1]){
    for(let i=0;i<24;i++){
      const x=i*1.46-16.6;
      box(field,i%2?cream:steel,x,.09,15.18*s,1.455,.18,.29);
    }
    for(let i=0;i<10;i++)box(field,cream,19.84*s,.035,-14.81+i*.34,3.95,.016,.16);
  }
  box(field,cement,0,-.69,-23,190,1.55,1.43);
  for(const s of [-1,1]){
    box(field,0x59636a,0,.011,17.72*s,160,.03,4.87);
    for(let i=-32;i<=32;i++)box(field,cream,i*2.8,.036,17.72*s,1.35,.012,.083);
    for(const a of [-1,1])box(field,cream,0,.035,17.72*s+a*2.2,160,.02,.069);
    box(field,0x495158,s*19.86,.007,0,4.43,.03,31);
    for(let i=-5;i<=5;i++)box(field,cream,19.86*s,.037,2.87*i,.075,.017,1.37);
    for(let i=0;i<15;i++){
      const z=i*2-14;
      if(i===7||i===8)continue;
      box(field,0x3c8896,s*17.37,.68,z,.12,1.36,2);
      box(field,cream,s*17.37,.89,z-1,.16,1.78,.12);
    }
    for(let i=0;i<18;i++){
      if(s===1&&i>=9&&i<=11)continue;
      const x=i*1.92-16.32,y=s<0?.74:.38;
      box(field,0x24778a,x,y,14.85*s,1.92,y*2,.111);
      box(field,cream,x,y*1.7,14.85*s,1.94,.13,.14);
      box(field,cream,x-.96,y,14.85*s,.13,y*2+.15,.16);
    }
  }
  for(let i=0;i<50;i++){
    const x=-17+rand()*33,z=rand()*25-12;
    if(Math.hypot(x,z)<12.9)continue;
    oval(field,cement,x,.035,z,rand()*.13,.095,.14);
  }
  batch(field);
}
function equipment(scene) {
  const yard=group(scene);
  const hut=group(yard,-11.7,0,-11.6);
  const label=sign('AMM   /   01','#f4b928','#16374b',384,78);
  panel(hut,label,0,2.49,1.627,3.02,.62);
  box(hut,cream,-2.62,5.18,.22,1.12,.47,.88);
  cyl(hut,steel,-2.62,5.44,.22,.33,.04);
  for(let j=0;j<9;j++)box(hut,steel,-3.101+j*.12,5.19,.676,.057,.35,.022);
  for(let i=0;i<18;i++){
    const x=-16.36+i*1.92;
    for(const s of [-1,1])box(yard,0x4a94a2,x+.56*s,.71,-14.77,.044,1.31,.068);
    if(i%4===2)panel(yard,stripes,x,.51,-14.76,1.51,.27);
  }
  for(let i=0;i<2;i++){
    box(hut,cream,0,1.22+i*2.46,0,7.92,2.44,3.02);
    for(const s of [-1,1])box(hut,0x187283,3.89*s,1.26+i*2.46,0,.13,2.52,3.12);
    box(hut,0x186d87,0,2.41+i*2.46,0,8.13,.17,3.21);
    for(const x of [-2.77,0,2.77]){
      box(hut,steel,x,1.29+i*2.46,1.53,1.51,1.21,.09);
      box(hut,glass,x,1.3+i*2.46,1.6,1.34,1.02,.06);
      box(hut,cream,x,1.3+i*2.46,1.654,.045,1.08,.054);
    }
  }
  for(let i=0;i<7;i++){
    const h=1.68+rand()*.69;
    cyl(yard,0xbf9d70,-13+rand()*4,h*.45,5+rand()*2,2.35,h,'y',11,.15);
  }
  for(let i=0;i<4;i++)for(let j=0;j<5-i;j++){
    const x=12+i*.41+j*.86,y=.46+i*.739;
    cyl(yard,cement,x,y,-10,.424,4.7,'z',24);
    cyl(yard,steel,x,y,-7.64,.32,.04,'z',24);
  }
  for(let i=0;i<6;i++)for(let j=0;j<5;j++)box(yard,wood,-4.83,.11+i*.22,-11+j*.33,3.95,.213,.32);
  for(const i of [-1,1]){
    const c=group(yard,16.01,0,11.35+i*1.51);
    box(c,i===1?0xcb543d:0x1e8296,0,1.19,0,4.73,2.38,2.61);
    for(let j=0;j<30;j++)box(c,i===1?0xdf6647:0x3096ab,j*.159-2.32,1.2,0,.069,2.32,2.74);
    box(c,steel,0,2.41,0,4.82,.09,2.82);
    for(let k=0;k<20;k++)box(c,iron,-2.27+k*.238,2.47,0,.095,.042,2.66);
    for(const s of [-1,1]){
      box(c,iron,-2.38,1.18,s*.53,.082,2.23,.061);
      box(c,steel,-2.385,1.16,s*1.25,.12,2.33,.11);
    }
  }
  for(const [x,z] of [[-2,3],[2,3],[2,-3],[-2,-3],[11,-4],[8.6,-4],[-8.1,6],[-8.1,8],[-8.1,10],[3.5,10],[5,10],[6.5,10]]){
    box(yard,black,x,.052,z,.45,.104,.45);
    cyl(yard,0xff5820,x,.383,z,.203,.61,'y',16,.19);
    cyl(yard,cream,x,.407,z,.138,.14,'y',16,.7);
  }
  batch(yard);
}
function vehicle(scene,x,z,kind,yaw) {
  const p=group(scene,x,.038,z);p.rotation.y=yaw;
  shade(p,0,0,kind==='digger'?5.45:9.45,4.27);
  function tire(x,z,r){
    cyl(p,rubber,x,r,z,r,.39,'z',24);
    cyl(p,iron,x,r,z,r*.62,.41,'z',16);
    cyl(p,steel,x,r,z,r*.26,.445,'z',8);
    if(kind!=='digger')for(let i=0;i<8;i++){
      const a=pi*i/4;
      cyl(p,cream,x+Math.sin(a)*r*.415,r+Math.cos(a)*r*.415,z,r*.048,.439,'z',6);
    }
  }
  if(kind==='digger'){
    for(const s of [-1,1]){
      box(p,black,0,.38,s*.92,3.17,.74,.57);
      for(let i=-3;i<=3;i++)tire(.45*i,s*1.04,.36);
      for(let i=-7;i<=7;i++)box(p,rubber,i*.22,.77,s*.92,.17,.08,.56);
    }
    cyl(p,steel,0,.89,0,.78,.31);
    box(p,amber,-.24,1.38,0,3.23,.78,2.19);
    box(p,steel,-1.45,1.74,0,.68,.6,2.23);
    box(p,glass,.24,2.26,.57,1.35,1.28,1.02);
    for(const a of [-1,1])box(p,black,.24+.66*a,2.32,.58,.072,1.37,1.04);
    box(p,amber,.24,2.99,.58,1.52,.14,1.17);
    box(p,steel,.54,2.37,1.1,.047,1.23,.048);
    box(p,black,.28,2.02,1.113,1.24,.058,.042);
    for(let i=0;i<8;i++)box(p,black,-1.61+i*.124,1.68,1.13,.069,.35,.044);
    panel(p,stripes,-1.05,1.23,1.1,1.34,.22);
    cyl(p,steel,-1.32,2.32,-.58,.091,.98);
    cyl(p,red,-.25,3.136,.55,.093,.19);
    for(let i=0;i<13;i++){
      for(const s of [-1,1])box(p,steel,-1.49+i*.248,.09,1.22*s,.22,.15,.06);
    }
    const arm=group(p,0,0,-.35);
    box(arm,amber,1.58,2.98,0,.48,3.54,.49,-.59);
    box(arm,amber,3.19,4.04,0,1.95,.43,.47,-.32);
    box(arm,amber,3.93,2.36,0,.36,2.95,.45,.13);
    beam(arm,steel,[.35,1.55,.31],[1.64,3.69,.31],.103);
    beam(arm,iron,[1.64,3.69,.31],[2.15,4.48,.31],.075);
    for(const [a,b] of [[2.48,4.26],[4.02,3.76],[3.78,1.05]])cyl(arm,black,a,b,0,.161,.58,'z');
    box(arm,steel,3.68,.56,0,.88,.91,1.08,-.32);
    for(let j=-2;j<=2;j++)box(arm,black,3.13,.18,j*.23,.5,.12,.16);
  }else{
    box(p,steel,0,.83,0,6.4,.35,2.1);
    for(const s of [-1,1])for(const a of [-2.17,-.9,2.11])tire(a,s*1.01,.54);
    box(p,kind==='mixer'?cream:0xf68625,2.14,1.62,0,2.03,1.65,2.13);
    box(p,glass,2.31,2.15,0,1.53,.87,2.17);
    box(p,cream,2.21,2.67,0,2.01,.18,2.22);
    box(p,steel,3.17,1.18,0,.055,.33,1.21);
    for(const s of [-1,1]){
      box(p,cream,3.16,1.13,.86*s,.087,.21,.38);
      box(p,steel,2.92,2.12,1.15*s,.11,.39,.18);
    }
    for(const s of [-1,1]){
      box(p,steel,2.87,2.22,1.097*s,.063,.7,.065);
      box(p,black,1.63,1.59,1.089*s,.225,.058,.057);
      box(p,steel,1.42,2.17,1.088*s,.093,.79,.027);
      box(p,black,1.24,1.48,1.125*s,.07,1.11,.043);
      box(p,iron,.58,.72,1.12*s,.79,.37,.17);
      panel(p,stripes,-1.62,.935,s*1.19,2.37,.16,s<0?pi:0);
    }
    for(let i=0;i<4;i++)box(p,iron,3.207,1.02+.094*i,0,.039,.024,1.11);
    box(p,steel,3.213,.872,0,.12,.15,2.18);
    box(p,0xffb612,3.279,.91,0,.021,.138,.45);
    if(kind==='mixer'){
      for(const z of [-.76,.76])beam(p,steel,[-3,.91,z],[-2.24,1.82,z],.114);
      for(const z of [-.9,-.34])cyl(p,iron,-3.025,1.85,z,.046,1.9);
      for(let i=0;i<7;i++)cyl(p,iron,-3.02,1.08+.258*i,-.62,.036,.56,'z');
      const tank=group(p,-1.18,2.04,0);tank.rotation.z=-.2;
      cyl(tank,cream,0,0,0,1.04,1.65,'x',24);
      for(const s of [-1,1]){
        cyl(tank,cream,1.36*s,0,0,1.04,1.07,'x',24,.49).rotation.z=-s*pi/2;
        cyl(tank,0x258ab6,.51*s,0,0,1.05,.33,'x',24);
      }
    }else{
      box(p,amber,-1.09,1.68,0,4.29,1.31,2.38);
      box(p,0xa77c59,-1.09,2.379,0,4.02,.16,2.12);
      for(let i=0;i<6;i++)box(p,0xe58816,-3.11+i*.8,1.7,0,.102,1.36,2.5,-.12);
      for(const z of [-1.2,1.2])box(p,amber,-1.04,2.39,z,4.54,.12,.144);
      for(let i=0;i<18;i++)oval(p,0xac7b4e,-2.75+rand()*3.22,2.35,rand()*1.28-.64,.43,rand()*.37,.45);
    }
  }
  return batch(p);
}
export function landscape(scene){
  scene.fog=new T.FogExp2(0xbddcf1,.0079);
  clouds(scene);skyline(scene);ground(scene);foliage(scene);equipment(scene);
  const ships=river(scene);
  vehicle(scene,-11.74,-3.9,'digger',-.29);
  vehicle(scene,4.72,-10.66,'mixer',.26);
  vehicle(scene,-12.3,9.5,'dump',.28);
  const truck=vehicle(scene,5,-18.52,'dump',0);
  return time=>{ships(time);truck.position.x=((time*2.3+8)%64)-32;};
}

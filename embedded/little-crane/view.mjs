import {buildCrane} from './crane.mjs';
import {buildWork} from './building.mjs';
import {landscape} from './landscape.mjs';

const T=THREE;

// 只在机构工作时处理背景。吊臂附近保留更多细节，工地和远景轻微虚化。
function backgroundFocus(renderer) {
  const size=new T.Vector2();
  const origin=new T.Vector2();
  const projected=new T.Vector3();
  const uniforms={
    frame:{value:null},
    texel:{value:new T.Vector2()},
    center:{value:new T.Vector2()},
    aspect:{value:1},
    strength:{value:0},
  };
  const material=new T.ShaderMaterial({
    uniforms,depthTest:false,depthWrite:false,
    vertexShader:`
      varying vec2 screen;
      void main(){
        screen=uv;
        gl_Position=vec4(position.xy,0.,1.);
      }`,
    fragmentShader:`
      uniform sampler2D frame;
      uniform vec2 texel,center;
      uniform float aspect,strength;
      varying vec2 screen;
      void main(){
        vec2 d=(screen-center)*vec2(aspect,1.);
        float distanceToDrive=length(d);
        float fade=smoothstep(.13,.58,distanceToDrive);
        vec2 stepSize=texel*(.48+fade*1.1)*strength;
        vec3 rgb=texture2D(frame,screen).rgb*.28;
        rgb+=texture2D(frame,screen+stepSize).rgb*.18;
        rgb+=texture2D(frame,screen-stepSize).rgb*.18;
        rgb+=texture2D(frame,screen+stepSize*vec2(-1.,1.)).rgb*.18;
        rgb+=texture2D(frame,screen+stepSize*vec2(1.,-1.)).rgb*.18;
        float light=dot(rgb,vec3(.2126,.7152,.0722));
        rgb=mix(rgb,vec3(light),.35*strength);
        float mount=1.-smoothstep(.03,.17,distanceToDrive);
        gl_FragColor=vec4(mix(rgb,vec3(.07,.12,.22),(.14+.105*fade+.34*mount)*strength),1.);
      }`,
  });
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),material);
  quad.frustumCulled=false;
  return (camera,point,amount)=>{
    if(amount<.01)return;
    renderer.getDrawingBufferSize(size);
    const frame=uniforms.frame;
    if(frame.value?.image.width!==size.x||frame.value.image.height!==size.y){
      frame.value?.dispose();
      frame.value=new T.FramebufferTexture(size.x,size.y);
      frame.value.minFilter=frame.value.magFilter=T.LinearFilter;
    }
    renderer.copyFramebufferToTexture(origin,frame.value);
    projected.copy(point).project(camera);
    uniforms.center.value.set(projected.x*.5+.5,projected.y*.5+.5);
    uniforms.aspect.value=size.x/size.y;
    uniforms.texel.value.set(1/size.x,1/size.y);
    uniforms.strength.value=amount;
    renderer.render(quad,camera);
  };
}

export function buildView(canvas){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(38,1,.15,450);
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFShadowMap;
  renderer.autoClear=false;
  const sun=new T.DirectionalLight(0xffc184,3.32);
  sun.position.set(-26,19,-31);
  sun.shadow.radius=3.5;
  Object.assign(sun.shadow.camera,{left:-24,right:24,top:24,bottom:-24,near:.5,far:95});
  sun.shadow.mapSize.set(1536,1536);sun.shadow.normalBias=.024;sun.shadow.bias=-.00032;
  sun.castShadow=true;
  const skylight=new T.HemisphereLight(0xffe1ee,0xffcda9,1.62);
  const fill=new T.DirectionalLight(0xb4cffa,.73);
  fill.position.set(6,15,23);
  scene.add(sun,skylight,fill);
  const key=new T.DirectionalLight(0xfff3dc,1.85);
  key.position.set(-3,7,4);
  const bounce=new T.HemisphereLight(0xe6fcff,0xb2bce0,1.46);
  for(const light of [key,bounce]){
    light.layers.disable(0);
    for(const layer of [1,2,3])light.layers.enable(layer);
  }
  scene.add(key,bounce);
  const ambient=landscape(scene),crane=buildCrane(scene),work=buildWork(scene);
  const soften=backgroundFocus(renderer);
  const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
  const center=new T.Vector3(),focus=new T.Vector3();
  const cottage=new T.Vector3(-4.1,2.8,8.45);
  let width,height,azimuth,elevation,zoom;
  let turn=0,active=0,hoist=0;
  function reset(){
    azimuth=.29;elevation=.175;zoom=1;
    turn=active=hoist=0;
  }
  reset();
  function resize(){
    width=canvas.clientWidth;height=canvas.clientHeight;
    if(!width||!height)return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.75,Math.sqrt(2400000/(width*height))));
    renderer.setSize(width,height,false);
    camera.aspect=width/height;
  }
  resize();
  new ResizeObserver(resize).observe(canvas);
  function orbit(dx,dy,scale=1){
    azimuth-=dx*.006;
    elevation=T.MathUtils.clamp(elevation+dy*.005,.055,1.35);
    zoom=T.MathUtils.clamp(zoom*scale,.75,3.3);
  }
  // 原位透视仅调整齿轮组投影大小。回转轴心和卷筒出绳点在屏幕上固定，
  // 不缩放物理节点，也不改变绳长、齿轮中心距或碰撞间隙。
  const projection=new T.Matrix4();
  const inverseProjection=new T.Matrix4();
  const anchor=new T.Vector3();
  function revealDrive(axis,layer,scale){
    crane.positionOf(axis,anchor);
    anchor.project(camera);
    if(anchor.z>1||anchor.z< -1)return;
    projection.copy(camera.projectionMatrix);
    inverseProjection.copy(camera.projectionMatrixInverse);
    const transform=camera.projectionMatrix.elements;
    transform[0]*=scale;
    transform[5]*=scale;
    transform[8]=transform[8]*scale+(scale-1)*anchor.x;
    transform[9]=transform[9]*scale+(scale-1)*anchor.y;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    camera.layers.set(layer);
    renderer.clearDepth();
    renderer.render(scene,camera);
    camera.projectionMatrix.copy(projection);
    camera.projectionMatrixInverse.copy(inverseProjection);
  }
  function render(s,dt,time,motion){
    if(!width||!height)return;
    const portrait=camera.aspect<.8;
    const working=!!(motion.turn||motion.travel||motion.lift);
    active=T.MathUtils.damp(active,working?1:0,working?12:7,dt);
    turn=T.MathUtils.damp(turn,motion.turn?1:0,motion.turn?4.9:3.5,dt);
    hoist=T.MathUtils.damp(hoist,motion.lift?1:0,9,dt);
    const tilt=reduceMotion.matches?0:turn;
    const approach=reduceMotion.matches?0:active;
    const pitch=elevation+Math.max(0,.76-elevation)*tilt;
    const distance=Math.max(39.7,Math.min(48,65/camera.aspect))/zoom;
    camera.fov=2*Math.atan(Math.max(.338,.338*(portrait?35.6:42)/(camera.aspect*48)))*180/Math.PI;
    camera.zoom=1+(portrait ? .015 : .052)*approach;
    center.set(portrait?2.4:3.2,portrait?6.4:7.55,1.4);
    if(s.count===3)center.lerp(cottage,Math.max(0,Math.min(1,zoom-1)));
    center.y+=.18*approach+.42*tilt;
    center.x-=.75*tilt;
    const r=Math.cos(pitch)*distance;
    const bearing=azimuth+(portrait ? .12 : 0);
    camera.position.set(Math.sin(bearing)*r,Math.sin(pitch)*distance,Math.cos(bearing)*r).add(center);
    camera.lookAt(center);
    camera.setViewOffset(width,height,0,portrait?height*.042:0,width,height);
    ambient(time,camera);
    crane.update(s,motion);
    work(s,dt,time,camera);
    renderer.clear();
    renderer.shadowMap.needsUpdate=dt>0||time===0;
    renderer.shadowMap.autoUpdate=false;
    renderer.render(scene,camera);

    crane.positionOf(motion.focus,focus);
    soften(camera,focus,active);
    if(working){
      renderer.clearDepth();
      camera.layers.set(1);
      // 两套传动同时工作时保持共同深度，避免前后穿插。
      const combined=motion.turn&&motion.lift;
      if(combined){
        camera.layers.enable(2);
        camera.layers.enable(3);
      }
      renderer.render(scene,camera);
      const small=width<650||height<480;
      const room=1/Math.max(zoom,1);
      if(motion.lift&&!combined)revealDrive('lift',3,1+room*(small?1.61:1.12)*hoist);
      if(motion.turn&&!combined)revealDrive('turn',2,1+room*(small?1.11:.67)*turn);
      camera.layers.set(0);
    }
  }
  return {reset,orbit,render};
}

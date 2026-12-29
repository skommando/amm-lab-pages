import {buildCrane} from './crane.mjs';
import {buildWork} from './building.mjs';
import {landscape} from './landscape.mjs';

const T=THREE;
const driveLayer=1;

// 先保留含遮挡物的完整画面，再用同一视角、同一尺寸绘制运动部件。
// 只有被挡住的像素在两次绘制中不同。一次混合保留前景轮廓，避免多层栏杆叠加变成实心。
function createCutaway(renderer,scene,camera){
  const size=new T.Vector2();
  const origin=new T.Vector2();
  const frame={value:null};
  const restoreForeground=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms:{frame},
    transparent:true,depthTest:false,depthWrite:false,
    vertexShader:`
      varying vec2 screen;
      void main(){
        screen=uv;
        gl_Position=vec4(position.xy,0.,1.);
      }`,
    fragmentShader:`
      uniform sampler2D frame;
      varying vec2 screen;
      void main(){
        gl_FragColor=vec4(texture2D(frame,screen).rgb,.35);
      }`,
  }));
  restoreForeground.frustumCulled=false;
  return ()=>{
    renderer.getDrawingBufferSize(size);
    if(frame.value?.image.width!==size.x||frame.value.image.height!==size.y){
      frame.value?.dispose();
      frame.value=new T.FramebufferTexture(size.x,size.y);
    }
    renderer.copyFramebufferToTexture(origin,frame.value);
    renderer.clearDepth();
    camera.layers.set(driveLayer);
    renderer.render(scene,camera);
    camera.layers.enable(0);
    renderer.render(restoreForeground,camera);
  };
}

export function buildView(canvas){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(38,1,.15,450);
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFShadowMap;
  renderer.shadowMap.autoUpdate=false;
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
  camera.layers.enable(driveLayer);
  for(const light of [sun,skylight,fill])light.layers.enable(driveLayer);
  scene.add(sun,skylight,fill);
  const ambient=landscape(scene),crane=buildCrane(scene),work=buildWork(scene);
  const reveal=createCutaway(renderer,scene,camera);
  const center=new T.Vector3();
  const cottage=new T.Vector3(-4.1,2.8,8.45);
  let width,height,azimuth,elevation,zoom;
  function reset(){
    azimuth=.29;elevation=.175;zoom=1;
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
  function render(s,dt,time,motion){
    if(!width||!height)return;
    const portrait=camera.aspect<.8;
    const distance=Math.max(39.7,Math.min(48,65/camera.aspect))/zoom;
    camera.fov=2*Math.atan(Math.max(.338,.338*(portrait?35.6:42)/(camera.aspect*48)))*180/Math.PI;
    center.set(portrait?2.4:3.2,portrait?6.4:7.55,1.4);
    if(s.count===3)center.lerp(cottage,Math.max(0,Math.min(1,zoom-1)));
    const r=Math.cos(elevation)*distance;
    const bearing=azimuth+(portrait ? .12 : 0);
    camera.position.set(Math.sin(bearing)*r,Math.sin(elevation)*distance,Math.cos(bearing)*r).add(center);
    camera.lookAt(center);
    camera.setViewOffset(width,height,0,portrait?height*.042:0,width,height);
    ambient(time,camera);
    crane.update(s,motion);
    work(s,dt,time,camera);
    renderer.clear();
    renderer.shadowMap.needsUpdate=dt>0||time===0;
    renderer.render(scene,camera);
    if(motion.turn||motion.travel||motion.lift)reveal();
  }
  return {reset,orbit,render};
}

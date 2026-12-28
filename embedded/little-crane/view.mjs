import {buildCrane} from './crane.mjs';
import {buildWork} from './building.mjs';
import {landscape} from './landscape.mjs';

const T=THREE;
export function buildView(canvas,inset){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(38,1,.15,450);
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.autoClear=false;
  const sun=new T.DirectionalLight(0xffedd0,2.87);
  sun.position.set(-22,32,9);
  Object.assign(sun.shadow.camera,{left:-24,right:24,top:24,bottom:-24,near:.5,far:95});
  sun.shadow.mapSize.set(1536,1536);sun.shadow.normalBias=.024;sun.shadow.bias=-.00032;
  sun.castShadow=true;
  const skylight=new T.HemisphereLight(0xc3deff,0xe3cbae,1.52);
  sun.layers.enable(1);skylight.layers.enable(1);
  const inspectionLight=new T.AmbientLight(0xfff9ed,1.85);
  inspectionLight.layers.set(1);
  scene.add(sun,skylight,inspectionLight);
  const ambient=landscape(scene),crane=buildCrane(scene),work=buildWork(scene);
  let width,height,rect,azimuth,elevation,zoom;
  function reset(){azimuth=.29;elevation=.175;zoom=1;}
  reset();
  function resize(){
    width=canvas.clientWidth;height=canvas.clientHeight;
    if(!width||!height)return;
    const ratio=width/height;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.75,Math.sqrt(2400000/(width*height))));
    renderer.setSize(width,height,false);
    camera.aspect=ratio;
    rect=inset.getBoundingClientRect();
  }
  resize();
  const observer=new ResizeObserver(resize);observer.observe(canvas);observer.observe(inset);
  window.addEventListener('amm-locale-change',()=>{rect=inset.getBoundingClientRect();});
  function orbit(dx,dy,scale=1){
    azimuth-=dx*.006;
    elevation=T.MathUtils.clamp(elevation+dy*.005,.055,1.35);
    zoom=T.MathUtils.clamp(zoom*scale,.75,3.3);
  }
  function render(s,dt,time,mode) {
    if(!width||!height)return;
    const portrait=camera.aspect<.8;
    const finished=s.count===3;
    const distance=Math.max(39.7,Math.min(48,65/camera.aspect))/zoom;
    camera.fov=2*Math.atan(Math.max(.338, .338*(portrait?35.6:42)/(camera.aspect*48)))*180/Math.PI;
    const center=new T.Vector3(portrait?2.4:3.2,portrait?6.4:7.55,1.4);
    if(finished)center.lerp(new T.Vector3(-4.1,2.8,8.45),zoom>1?Math.min(1,zoom-1):0);
    const r=Math.cos(elevation)*distance;
    camera.position.set(Math.sin(azimuth)*r,Math.sin(elevation)*distance,Math.cos(azimuth)*r).add(center);
    camera.lookAt(center);
    camera.setViewOffset(width,height,0,portrait?height*.042:0,width,height);
    ambient(time);crane.update(s);work(s,dt,time,camera);
    renderer.setViewport(0,0,width,height);
    renderer.setScissorTest(false);renderer.clear();
    renderer.shadowMap.needsUpdate=dt>0||time===0;
    renderer.shadowMap.autoUpdate=false;
    renderer.render(scene,camera);
    const {x,y,width:w,height:h}=rect;
    if(w>0){
      renderer.setViewport(x,height-y-h,w,h);
      renderer.setScissor(x,height-y-h,w,h);
      renderer.setScissorTest(true);
      renderer.setClearColor(0xb3ddec);renderer.clear();
      renderer.render(scene,crane.closeUp(mode,w/h));
    }
  }
  return {reset,orbit,render};
}

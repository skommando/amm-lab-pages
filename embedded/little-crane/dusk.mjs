import {v, shape, paint} from './model.mjs';

const T = THREE;
const sunset = v(-.535,.057,-.845).normalize();
const bloom = paint(96,96,(ctx,w,h)=>{
  const gradient=ctx.createRadialGradient(48,48,0,48,48,48);
  gradient.addColorStop(0,'#fffbe9');
  gradient.addColorStop(.13,'#ffc764a6');
  gradient.addColorStop(.35,'#ff914b50');
  gradient.addColorStop(1,'#ff602100');
  ctx.fillStyle=gradient;
  ctx.fillRect(0,0,w,h);
}).map;
const lamplight = new T.SpriteMaterial({
  map:bloom,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false,
});
export function lamp(parent,x,y,z,size) {
  const light=new T.Sprite(lamplight);
  light.position.set(x,y,z);
  light.scale.set(size,size,1);
  parent.add(light);
}

export const litWindow=paint(96,96,(ctx,w,h)=>{
  const gradient=ctx.createLinearGradient(0,0,0,h);
  gradient.addColorStop(0,'#ffffcf');
  gradient.addColorStop(.38,'#ffcb78');
  gradient.addColorStop(1,'#bc6135');
  ctx.fillStyle=gradient;
  ctx.fillRect(0,0,w,h);
  ctx.fillStyle='#6e3a1b5e';
  for(let i=0;i<4;i++)ctx.fillRect(i*3,0,1,h);
},{emissive:0xffbc63,emissiveIntensity:.46});

// 一张可重复采样的噪声纹理同时给远处的云和近处的水面使用。
function noiseMap() {
  const pixels = new Uint8Array(256 * 256);
  let seed = 811;
  for (let i = 0; i < pixels.length; i++) {
    seed = (Math.imul(seed,1664525) + 1013904223) >>> 0;
    pixels[i] = seed >>> 24;
  }
  const texture = new T.DataTexture(pixels,256,256,T.RedFormat);
  texture.wrapS = texture.wrapT = T.RepeatWrapping;
  texture.minFilter = texture.magFilter = T.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

const skyFragment = `
  varying vec3 ray;
  uniform vec3 sun;
  uniform sampler2D noiseMap;
  float noise(vec2 p) {return texture2D(noiseMap,p/256.).r;}
  float cloud(vec2 p) {
    return noise(p)*.49 + noise(p*2.15)*.25 + noise(p*4.6)*.15
      + noise(p*9.5)*.075 + noise(p*18.)*.035;
  }
  void main() {
    vec3 d = normalize(ray);
    float h = max(d.y,0.);
    float r = length(d-sun);
    float warm = exp(-2.9*r);
    vec3 sky = mix(vec3(1.,.82,.63), vec3(.98,.58,.57), smoothstep(.012,.106,h));
    sky = mix(sky,vec3(.50,.46,.72),smoothstep(.058,.188,h));
    sky = mix(sky,vec3(.16,.24,.51),smoothstep(.24,.72,h));
    sky += vec3(.11,.035,.01)*warm;

    // 横向拉开的积云和被逆光照亮的云底。
    vec2 uv = d.xz/(h+.105);
    float cover = cloud(uv*vec2(.98,1.72) + 6.5);
    float haze = smoothstep(.004,.074,h);
    float clouds = haze * smoothstep(.46,.69,cover);
    vec3 edge = mix(vec3(1.,.76,.68),vec3(1.,.94,.75),warm);
    vec3 shade = mix(vec3(.54,.44,.65),vec3(.94,.55,.54),warm);
    sky = mix(sky,mix(edge,shade,smoothstep(.53,.76,cover)),clouds*.82);
    float wisps = cloud(uv*vec2(1.7,5.2)+39.);
    sky = mix(sky,edge,.31*haze*smoothstep(.50,.72,wisps));

    sky = mix(sky,vec3(1.,.76,.42),.45*exp(-5.8*r));
    sky = mix(sky,vec3(1.,.78,.43),.58*exp(-12.*r));
    sky += vec3(.25,.145,.12)*exp(-19.*r);
    sky = mix(sky,vec3(1.,1.,.90),1.-smoothstep(.024,.0253,r));
    gl_FragColor=vec4(sky,1.);
  }`;

const waterFragment = `
  varying vec3 world;
  uniform sampler2D noiseMap;
  uniform float seconds;
  uniform vec3 sun;
  float wave(vec2 p){return texture2D(noiseMap,p/256.).r;}
  void main() {
    vec3 direction = normalize(world - cameraPosition);
    vec2 p=world.xz;
    float n=wave(p*vec2(.32,3.5)+vec2(seconds*.34,seconds*.58));
    float ripples=n*.55+wave(p*vec2(.8,7.)-vec2(seconds*.23,seconds*.94))*.45;
    float gap=length(normalize(direction.xz)-normalize(sun.xz));
    float shaft=exp(-9.*gap);
    float gleam=exp(-1.*pow(gap*14.,2.));
    vec3 color=mix(vec3(.42,.44,.60),vec3(.80,.64,.72),ripples);
    color=mix(color,vec3(1.,.70,.42),shaft*.9);
    color+=vec3(.28,.22,.13)*smoothstep(.51,.77,ripples)*(.15+shaft);
    color+=vec3(.68,.59,.46)*smoothstep(.37,.68,ripples)*gleam;
    gl_FragColor=vec4(color,1.);
  }`;

export function dusk(scene) {
  const uniforms = {
    sun: {value:sunset},
    noiseMap: {value:noiseMap()},
    seconds: {value:0},
  };
  const sky = new T.Mesh(new T.SphereGeometry(360,48,32),new T.ShaderMaterial({
    side:T.BackSide, depthWrite:false, uniforms,
    vertexShader:`
      varying vec3 ray;
      void main(){
        ray=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:skyFragment,
  }));
  sky.renderOrder = -1;
  scene.add(sky);
  const water = shape(scene,new T.PlaneGeometry(360,67),new T.ShaderMaterial({
    uniforms,
    vertexShader:`
      varying vec3 world;
      void main(){
        vec4 pos=modelMatrix*vec4(position,1.);
        world=pos.xyz;
        gl_Position=projectionMatrix*viewMatrix*pos;
      }`,
    fragmentShader:waterFragment,
  }),0,-1.29,-49);
  water.rotation.x = -Math.PI/2;
  water.castShadow = false;

  // 轻微的散射光跨过建筑剪影，太阳转到镜头背后时自然消失。
  const glow = new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms:{sun:uniforms.sun},
    transparent:true,depthTest:false,depthWrite:false,
    vertexShader:`
      varying vec3 look;
      void main(){
        look=vec3(position.x/projectionMatrix[0][0],position.y/projectionMatrix[1][1],-1.)*mat3(viewMatrix);
        gl_Position=vec4(position.xy,0.,1.);
      }`,
    fragmentShader:`
      uniform vec3 sun;
      varying vec3 look;
      void main(){
        float distanceToSun=length(normalize(look)-sun);
        float amount=(.34*exp(-8.*distanceToSun)+.045*exp(-1.5*distanceToSun))*smoothstep(.024,.05,distanceToSun);
        gl_FragColor=vec4(1.,.75,.42,amount);
      }`,
  }));
  glow.frustumCulled=false;
  glow.renderOrder=4;
  scene.add(glow);
  return (time,camera)=>{
    uniforms.seconds.value=time;
    sky.position.copy(camera.position);
  };
}

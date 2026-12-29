import {start,advance,guide,loads,mechanismMotion} from './core.mjs';
import {guideAudio} from './voice.mjs';

const $=id=>document.getElementById(id);
const canvas=$('world'), heading=document.querySelector('h2'),sheet=$('sheet');
const audio=guideAudio(()=>{$('message').textContent='语音暂时不能播放，请跟着亮起的方向操作';});
window.AMMLocale.register({
  '小小塔吊手 · Little Crane Operator':'Little Crane Operator','江边塔吊工地':'Riverside crane site',
  '吊起红砖':'Lift bricks','吊起钢管':'Lift pipes','吊起木料':'Lift timber','送到小屋':'To the house','盖好啦':'All built!',
  '回到全景':'Reset camera','暂停':'Pause','关闭语音':'Mute voice','开启语音':'Enable voice',
  '左右转大臂，前后移小车':'Rotate left or right, move the trolley in or out','向上提，向下放':'Raise or lower the hook',
  '转臂 · 移小车':'Rotate · Trolley','升降吊钩':'Lift · Lower','按住跟着提示操作':'Hold to follow the cue',
  '向下放吊钩':'Lower the hook','向上提吊钩':'Lift the hook','向左转大臂':'Swing left','向右转大臂':'Swing right',
  '小车往外走':'Trolley out','小车往回走':'Trolley in','慢慢放下来':'Lower the load','吊钩收回中':'Hook returning',
  '齿轮带着大臂转':'Gears turn the jib','钢绳拉着小车跑':'Rope pulls the trolley','卷筒收绳，吊钩上升':'Wind in to lift',
  '卷筒放绳，吊钩下降':'Unwind to lower','休息一下':'Take a break','继续玩':'Play on','重新盖一栋':'Build again',
  '小房子盖好啦！':'Your house is ready!','红砖、钢管、木料，三趟都送到了！':'Bricks, pipes and timber. All three loads delivered!',
  '拖动画面转一转，滚轮拉近看。按住亮起的方向，就能开塔吊。':'Drag to look around. Scroll or pinch to zoom. Hold the highlighted direction to drive the crane.',
  '语音暂时不能播放，请跟着亮起的方向操作':'Voice unavailable. Follow the highlighted direction.',
  '正在布置江边工地…':'Setting up the site…','无法显示三维画面，请开启 WebGL 后刷新。':'Enable WebGL and reload to play.',
});
let view;
try{
  const {buildView}=await import('./view.mjs');
  view=buildView(canvas);
}catch(error){
  $('loading').textContent='无法显示三维画面，请开启 WebGL 后刷新。';throw error;
}
const keys=new Set(), touch={turn:0,travel:0,lift:0},fingers=new Map(),pads=new Map();
const dirs={KeyA:['turn',-1],KeyD:['turn',1],KeyW:['travel',1],KeyS:['travel',-1],
  ArrowLeft:['turn',-1],ArrowRight:['turn',1],ArrowUp:['lift',1],ArrowDown:['lift',-1],
  KeyQ:['lift',-1],KeyE:['lift',1]};
const hints={
  turn:[['←','向左转大臂',10],['→','向右转大臂',11]],
  travel:[['↓','小车往回走',13],['↑','小车往外走',12]],
  lift:[['↓','向下放吊钩',5],['↑','向上提吊钩',14]],
};
const steps=[...document.querySelectorAll('.steps i')],labels=[...document.querySelectorAll('.key')];
let s=start(),paused=false,held=null,voiceOff=false,prior='',time=0,last=0,idle=0,winAge=0;
let motion=mechanismMotion(s,s,'lift');
const taught=new Set();
function release(){
  keys.clear();held=null;fingers.clear();pads.clear();
  touch.turn=touch.travel=touch.lift=0;
}
function dialogue(won){
  paused=!won;release();audio.stop();
  $('playfield').classList.toggle('finished',won);
  sheet.hidden=false;
  sheet.querySelector('section').classList.toggle('won',won);
  heading.textContent=won?'小房子盖好啦！':'休息一下';
  $('help').textContent=won?'红砖、钢管、木料，三趟都送到了！':'拖动画面转一转，滚轮拉近看。按住亮起的方向，就能开塔吊。';
  $('resume').hidden=won;
  if(won)audio.play(9,true);
  (won?$('again'):$('resume')).focus({preventScroll:true});
}
function resume(){
  paused=false;sheet.hidden=true;last=performance.now();idle=0;
  $('playfield').classList.remove('finished');
  canvas.focus({preventScroll:true});
}
$('resume').onclick=resume;
$('again').onclick=()=>{
  audio.stop();s=start();winAge=0;prior='';motion=mechanismMotion(s,s,'lift');taught.clear();view.reset();resume();
  hud(input());audio.play(0);
};
$('stop').onclick=()=>dialogue(false);
$('reset').onclick=()=>{view.reset();canvas.focus({preventScroll:true});};
$('sound').onclick=()=>{
  voiceOff=audio.toggle();
  const label=voiceOff?'开启语音':'关闭语音';
  $('sound').querySelector('use').setAttribute('href',voiceOff?'#muted':'#audio');
  $('sound').title=label;$('sound').setAttribute('aria-label',label);
  if(!voiceOff)promptVoice();
};
function promptVoice(){
  const {axis,sign}=guide(s);
  if(axis)audio.play(axis==='lift'&&sign===-1?(s.loaded?6:s.count===0?0:5):hints[axis][+(sign>0)][2]);
}
function capture(el,e){
  e.preventDefault();
  canvas.focus({preventScroll:true});
  el.setPointerCapture(e.pointerId);
}
function listenPad(pad,vertical){
  function move(e){
    if(pads.get(pad)!==e.pointerId)return;
    const r=pad.getBoundingClientRect(),scale=r.height*.32;
    const dx=vertical?0:(e.clientX-r.left-r.width/2)/scale,dy=(r.top+r.height/2-e.clientY)/scale;
    const axis=n=>Math.abs(n)<.18?0:Math.max(-1,Math.min(1,n));
    if(vertical)touch.lift=axis(dy);
    else{
      touch.turn=Math.abs(dx)<Math.abs(dy)*.45?0:axis(dx);
      touch.travel=Math.abs(dy)<Math.abs(dx)*.45?0:axis(dy);
    }
  }
  pad.onpointerdown=e=>{
    if(paused||pads.has(pad))return;
    capture(pad,e);pads.set(pad,e.pointerId);audio.unlock();move(e);
  };
  pad.onpointermove=move;
  pad.onpointercancel=pad.onlostpointercapture=pad.onpointerup=e=>{
    if(pads.get(pad)!==e.pointerId)return;
    pads.delete(pad);
    if(vertical)touch.lift=0;else touch.turn=touch.travel=0;
  };
}
listenPad($('movement'),false);listenPad($('hoist'),true);
$('hint').onpointerdown=e=>{
  if(paused||held)return;
  capture($('hint'),e);audio.unlock();held={...guide(s),pointer:e.pointerId};
};
$('hint').onpointercancel=$('hint').onpointerup=$('hint').onlostpointercapture=e=>{
  if(held?.pointer===e.pointerId)held=null;
};
$('hint').onclick=e=>{if(!e.detail){audio.unlock();promptVoice();}};
canvas.tabIndex=-1;
canvas.focus({preventScroll:true});
canvas.onpointerdown=e=>{
  capture(canvas,e);audio.unlock();fingers.set(e.pointerId,[e.clientX,e.clientY]);
  if(!taught.size)promptVoice();
};
canvas.onpointermove=e=>{
  const lastPoint=fingers.get(e.pointerId);
  if(!lastPoint)return;
  const current=[e.clientX,e.clientY];
  if(fingers.size===1)view.orbit(current[0]-lastPoint[0],current[1]-lastPoint[1]);
  else{
    const other=[...fingers.values()].find(p=>p!==lastPoint);
    const distance=p=>Math.max(1,Math.hypot(p[0]-other[0],p[1]-other[1]));
    view.orbit(0,0,distance(current)/distance(lastPoint));
  }
  fingers.set(e.pointerId,current);
};
canvas.onpointerup=canvas.onlostpointercapture=canvas.onpointercancel=e=>fingers.delete(e.pointerId);
canvas.addEventListener('wheel',e=>{e.preventDefault();view.orbit(0,0,Math.exp(-e.deltaY*.001));},{passive:false});
window.addEventListener('keydown',e=>{
  if(e.altKey||e.metaKey||e.ctrlKey)return;
  if(e.code==='Escape'&&!e.repeat&&s.count<3){if(paused)resume();else dialogue(false);return;}
  if(paused||s.count===3||!dirs[e.code])return;
  e.preventDefault();keys.add(e.code);if(!e.repeat)audio.unlock();
});
window.addEventListener('keyup',e=>keys.delete(e.code));
window.addEventListener('blur',()=>{release();audio.stop();});
document.addEventListener('visibilitychange',()=>{if(document.hidden){release();audio.stop();}last=0;});
window.addEventListener('pagehide',()=>{release();audio.stop();});
function input(){
  const out={...touch};
  if(held?.axis)out[held.axis]=held.sign;
  for(const k of keys){
    const [axis,sign]=dirs[k];out[axis]=Math.max(-1,Math.min(1,out[axis]+sign));
  }
  return out;
}
function hud(cmd) {
  const g=guide(s),done=s.count===3;
  const id=[s.count,s.loaded,g.axis,g.sign,motion.turn,motion.travel,motion.lift,s.retracting].join('/');
  if(prior!==id){
    prior=id;
    $('job').textContent=done?'盖好啦':s.loaded?'送到小屋':['吊起红砖','吊起钢管','吊起木料'][s.count];
    document.querySelector('.cargo use').setAttribute('href','#'+(done||s.loaded?'home':loads[s.count].kind));
    $('count').textContent=Math.min(s.count+1,3)+' / 3';
    steps.forEach((el,i)=>el.className=i<s.count?'done':i===s.count?'current':'');
    for(const el of labels)el.classList.toggle('lit',el.dataset.axis===g.axis&&Number(el.dataset.sign)===g.sign);
    const cue=g.axis?hints[g.axis][+(g.sign>0)]:['↑','吊钩收回中'];
    $('arrow').textContent=cue[0];
    $('prompt').textContent=s.loaded&&g.axis==='lift'&&g.sign<0?'慢慢放下来':cue[1];
    $('hint').hidden=done;
    const arm=$('arm-label'),lift=$('lift-label');
    arm.classList.toggle('active',!!(motion.turn||motion.travel));
    lift.classList.toggle('active',!!motion.lift);
    arm.textContent=motion.turn?'齿轮带着大臂转':motion.travel?'钢绳拉着小车跑':'转臂 · 移小车';
    lift.textContent=motion.lift>0?'卷筒收绳，吊钩上升':motion.lift<0?'卷筒放绳，吊钩下降':'升降吊钩';
  }
  $('movement').querySelector('.stick').style.transform='translate('+cmd.turn*71+'%,'+cmd.travel*-71+'%)';
  $('hoist').querySelector('.stick').style.transform='translateY('+cmd.lift*-69+'%)';
}
function frame(now){
  requestAnimationFrame(frame);
  const dt=last?Math.min(.13,(now-last)*.001):0;last=now;
  if(document.hidden)return;
  const cmd=input();
  if(!paused){
    time+=dt;
    const before={...s};
    advance(s,cmd,dt);
    motion=mechanismMotion(before,s,motion.focus);
    const mode=motion.focus;
    if(motion[mode]){
      idle=0;
      const clip=mode==='turn'?2:mode==='travel'?3:motion.lift>0?4:5;
      if(!taught.has(clip)&&!s.retracting&&audio.play(clip))taught.add(clip);
    }else if((idle+=dt)>6){promptVoice();idle=-7;}
    if(s.count!==before.count||s.loaded!==before.loaded){
      held=null;
      if(s.loaded)audio.play(1,true);
      else if(s.count<3)audio.play(6+s.count,true);
    }else if(!s.retracting&&guide(s).sign===-1&&guide(s).axis==='lift'&&guide(before).axis!=='lift')audio.play(6);
    if(s.count===3&&sheet.hidden&&(winAge+=dt)>1.55)dialogue(true);
  }else motion=mechanismMotion(s,s,motion.focus);
  hud(cmd);view.render(s,paused?0:dt,time,motion);
  $('loading').hidden=true;
}
requestAnimationFrame(frame);

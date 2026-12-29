// 渐开线齿廓。两轮共用圆周齿距，在齿根留出顶隙，并给两侧齿面留出少量侧隙。
export function gearOutline(radius,count){
  const step=2*Math.PI/count;
  const pitch=step*radius;
  const pressure=22*Math.PI/180;
  const base=radius*Math.cos(pressure);
  const root=radius-.225*pitch;
  const tip=radius+.184*pitch;
  const profile=[];
  function point(r,angle){
    profile.push([r*Math.cos(angle),r*Math.sin(angle)]);
  }
  function flank(r){
    const angle=Math.acos(Math.min(1,base/r));
    return .229*step + Math.tan(pressure)-pressure - (Math.tan(angle)-angle);
  }
  const start=Math.max(root,base);
  for(let i=0;i<count;i++){
    const axis=(i+.5)*step;
    point(root,i*step);
    if(root<base)point(root,axis-flank(base));
    for(let j=0;j<=6;j++){
      const r=start+(tip-start)*j/6;
      point(r,axis-flank(r));
    }
    point(tip,axis);
    for(let j=6;j>=0;j--){
      const r=start+(tip-start)*j/6;
      point(r,axis+flank(r));
    }
    if(root<base)point(root,axis+flank(base));
  }
  return profile;
}

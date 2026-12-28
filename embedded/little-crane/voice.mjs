// Start and end times of the individual Mandarin cues in the local recording.
const cues=[[.15,3.28],[3.95,5.98],[6.6,9.23],[9.79,12.16],[12.75,15.47],[15.96,18.6],
  [19.27,21.87],[22.42,24.05],[26.2,29.57],[30.18,34.38],[34.86,36.27],[36.84,38.27],
  [38.8,40.7],[41.31,43.18],[43.77,46.19]];
export function guideAudio(onError){
  let ctx,buffer,source,pending,muted=false,failed=false,queued=null;
  function fail(){failed=true;pending=null;onError();}
  function unlock(){
    if(failed||muted)return;
    try{
      if(!ctx){
        ctx=new AudioContext();
        fetch('./guide.wav').then(res=>{
          if(!res.ok)throw Error();
          return res.arrayBuffer();
        }).then(data=>ctx.decodeAudioData(data)).then(clip=>{
          buffer=clip;if(pending!==null&&pending!==undefined)play(pending);
        }).catch(fail);
      }
      if(ctx.state==='suspended')ctx.resume().catch(fail);
    }catch{fail();}
  }
  function stop(){
    pending=null;queued=null;
    if(source){source.stop();source=null;}
  }
  function play(id,priority=false){
    if(failed||muted||!ctx||document.hidden)return;
    if(!buffer){if(priority||pending==null){pending=id;return true;}return false;}
    // Let the child hear the complete phrase before a pickup or delivery notice.
    if(source){if(priority)queued=id;return false;}
    stop();
    const [a,b]=cues[id],current=ctx.createBufferSource();
    current.buffer=buffer;current.connect(ctx.destination);
    current.onended=()=>{
      current.disconnect();if(source!==current)return;
      source=null;
      if(queued!=null)play(queued);
    };
    source=current;current.start(0,a,b-a);return true;
  }
  return {unlock,play,stop,
    toggle(){muted=!muted;if(muted)stop();else unlock();return muted;},
    get failed(){return failed;},
  };
}

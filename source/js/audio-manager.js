(()=>{
let ctx;
let loop;
SG.music=settings=>{
 if(!settings.music){clearInterval(loop);loop=null;return}
 if(loop||!window.AudioContext)return;
 ctx??=new AudioContext();ctx.resume().catch(()=>{});
 let beat=0;
 function note(){
  if(document.hidden)return;
  const osc=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime;
  osc.frequency.value=[196,294,330,392,440,392,330,294,247,330,294,196][beat++%12];
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.025,t+.09);g.gain.exponentialRampToValueAtTime(.0001,t+2);
  osc.connect(g).connect(ctx.destination);osc.start(t);osc.stop(t+2.1);
 }
 note();loop=setInterval(note,1200);
};
const scores={ride7:[130,80,155,92],fire7:[200,130,340,84],mind7:[440,554,740],fail7:[310,233,180],chief7:[180,720,540,240],aid7:[392,523,784,1047],art:[330,660,784],quest:[294,370,440,587],unit:[196,294,392],war:[196,247,294,392,494,587],surprise:[165,330,659],duel:[165,247,330,494],hit:[160,86],guard:[370,440],counter:[247,587,220],ult:[110,220,554,110],debate:[494,659,880,1175],hire:[392,494,659,784],reject:[233,174,130],betray:[156,117,87],change:[329,392,494,659,784],trait:[698,1046,1396],flip:[330,165],up:[523,784],down:[370,247],promote:[523,659,784,1046],win:[392,523,659,784,988],loss:[294,220,147],hurt:[140,82],join:[294,440,587],rare:[1046,784,1175],death:[220,196,165,110],unlock:[523,784,1046,1319,1568]};
SG.sound=(settings,key,delay=0)=>{
 if(!settings.sound||!settings.volume||!window.AudioContext)return;
 try{
  ctx??=new AudioContext();
  if(ctx.state==='suspended')ctx.resume().catch(()=>{});
  scores[key].forEach((hz,i)=>{
   const wave=ctx.createOscillator(),gain=ctx.createGain(),step=key==='flip'?.035:key==='death'?.22:.088;
   const t=ctx.currentTime+delay+step*i,d=key==='flip'?.08:step*3.2;
   wave.type=['flip','hurt','loss'].includes(key)?'triangle':'sine';
   wave.frequency.value=hz;
   gain.gain.setValueAtTime(.0001,t);
   gain.gain.exponentialRampToValueAtTime(settings.volume*.0017,t+.009);
   gain.gain.exponentialRampToValueAtTime(.0001,t+d);
   wave.connect(gain).connect(ctx.destination);wave.start(t);wave.stop(t+d+.01);
  });
 }catch{}
};
})();

// 声音：背景音乐循环、按键声、检查声、文字声。音效全部现场合成，只有音乐是文件。
// 换曲子：替换 下面这个文件，长度变了就改 bgm 里的循环点（秒）。
const bgm={src:'assets/audio/bgm.mp3',start:.5,end:202.1};
const soundKey='maoyu.sound';
// 三档音量 0 到 100，单独存放，重置游戏时不清除。
const volume={music:30,fx:60,text:40,mute:false};
try{
  const kept=JSON.parse(localStorage.getItem(soundKey))||{};
  for(const k of ['music','fx','text'])if(kept[k]>=0&&kept[k]<=100)volume[k]=Number(kept[k]);
  volume.mute=!!kept.mute;
}catch{}
let audio=null;
const loudness=k=>volume.mute?0:(volume[k]/100)**2;
// 浏览器要等玩家第一次点击或按键后才准出声。
function wakeAudio(){
  if(!audio){
    const Context=window.AudioContext||window.webkitAudioContext;if(!Context)return null;
    let ctx;try{ctx=new Context();}catch{return null;}
    audio={ctx,out:{},waves:{}};
    for(const k of ['music','fx','text']){const g=ctx.createGain();g.gain.value=loudness(k)*(k==='music'?.9:.5);g.connect(ctx.destination);audio.out[k]=g;}
    const n=ctx.sampleRate/2|0,buffer=ctx.createBuffer(1,n,ctx.sampleRate),data=buffer.getChannelData(0);
    // 老游戏机的噪声：每几个采样换一次高低电平。
    for(let i=0,v=1;i<n;i++){if(i%4===0)v=Math.random()<.5?-1:1;data[i]=v;}
    audio.noise=buffer;
  }
  if(audio.ctx.state!=='running'&&!document.hidden)audio.ctx.resume().catch(()=>{});
  playMusic();
  return audio;
}
async function playMusic(){
  if(!audio||audio.music||!loudness('music'))return;
  audio.music='loading';
  try{
    if(location.protocol==='file:')throw 0;
    const file=await(await fetch(bgm.src)).arrayBuffer();
    // 用较低的采样率解码，省一半内存。曲子的高音只到 11 kHz，听不出差别。
    const Offline=window.OfflineAudioContext||window.webkitOfflineAudioContext;
    let decoder;try{decoder=new Offline(2,1,24000);}catch{decoder=audio.ctx;}
    const buffer=await new Promise((ok,no)=>decoder.decodeAudioData(file,ok,no)?.catch?.(no));
    const s=audio.ctx.createBufferSource();s.buffer=buffer;s.loop=true;s.loopStart=bgm.start;s.loopEnd=bgm.end;
    s.connect(audio.out.music);s.start(0,bgm.start);audio.music=s;
  }catch{
    // 直接打开源码页面时读不到文件，改用普通播放器，自己跳回循环起点。
    const el=new Audio(bgm.src);el.currentTime=bgm.start;el.volume=Math.min(1,loudness('music'));
    el.ontimeupdate=()=>{if(el.currentTime>=bgm.end-.12)el.currentTime=bgm.start;};
    audio.music=el;el.play().catch(()=>{audio.music=null;});
  }
}
function setVolume(k,v){
  if(k==='mute')volume.mute=v;else{volume[k]=v;if(v)volume.mute=false;}
  try{localStorage.setItem(soundKey,JSON.stringify(volume));}catch{}
  if(!audio)return;
  for(const n of ['music','fx','text'])audio.out[n].gain.setTargetAtTime(loudness(n)*(n==='music'?.9:.5),audio.ctx.currentTime,.02);
  if(audio.music instanceof Audio)audio.music.volume=Math.min(1,loudness('music'));
  playMusic();
}
document.addEventListener('visibilitychange',()=>{
  if(!audio)return;
  if(document.hidden)audio.ctx.suspend();else audio.ctx.resume().catch(()=>{});
  if(audio.music instanceof Audio)document.hidden?audio.music.pause():audio.music.play().catch(()=>{});
});
for(const type of ['pointerdown','keydown','click'])document.addEventListener(type,wakeAudio,true);

/* 合成 */
// 方波的占空比决定音色：.5 圆，.25 亮，.125 尖。
function duty(d){
  if(audio.waves[d])return audio.waves[d];
  const n=24,real=new Float32Array(n),imag=new Float32Array(n);
  for(let i=1;i<n;i++)real[i]=2*Math.sin(Math.PI*i*d)/(Math.PI*i);
  return audio.waves[d]=audio.ctx.createPeriodicWave(real,imag);
}
// [起始频率, 时长, {开始时间, 结束频率, 音量, 音色, 通道}]
function tone(f,len,{at=0,to=f,vol=.5,wave=.25,out='fx'}={}){
  const {ctx}=audio,t=ctx.currentTime+at,o=ctx.createOscillator(),g=ctx.createGain();
  if(typeof wave==='number')o.setPeriodicWave(duty(wave));else o.type=wave;
  o.frequency.setValueAtTime(f,t);if(to!==f)o.frequency.exponentialRampToValueAtTime(to,t+len);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.003);g.gain.setValueAtTime(vol,t+len*.55);g.gain.linearRampToValueAtTime(0,t+len);
  o.connect(g).connect(audio.out[out]);o.start(t);o.stop(t+len+.01);
}
function hiss(len,{at=0,from=2000,to=from,vol=.3,rise=.005}={}){
  const {ctx}=audio,t=ctx.currentTime+at,s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();
  s.buffer=audio.noise;s.loop=true;f.type='bandpass';f.Q.value=.8;f.frequency.setValueAtTime(from,t);f.frequency.exponentialRampToValueAtTime(to,t+len);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+rise);g.gain.linearRampToValueAtTime(0,t+len);
  s.connect(f).connect(g).connect(audio.out.fx);s.start(t);s.stop(t+len+.01);
}
const run=(notes,step,o={})=>notes.forEach((f,i)=>f&&tone(f,step*1.3,{at:i*step,...o}));
// 猫叫：锯齿波先升后降，共鸣跟着嘴巴张开再合上。
function mew(pitch){
  const {ctx}=audio,t=ctx.currentTime,len=.52+Math.random()*.16,o=ctx.createOscillator(),f=ctx.createBiquadFilter(),g=ctx.createGain(),k=pitch*(.96+Math.random()*.08);
  o.type='sawtooth';f.type='bandpass';f.Q.value=1.6;
  o.frequency.setValueAtTime(520*k,t);o.frequency.linearRampToValueAtTime(790*k,t+len*.3);o.frequency.linearRampToValueAtTime(700*k,t+len*.6);o.frequency.linearRampToValueAtTime(430*k,t+len);
  f.frequency.setValueAtTime(900,t);f.frequency.linearRampToValueAtTime(1900,t+len*.35);f.frequency.linearRampToValueAtTime(800,t+len);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.45,t+.09);g.gain.setValueAtTime(.45,t+len*.55);g.gain.linearRampToValueAtTime(0,t+len);
  o.connect(f).connect(g).connect(audio.out.fx);o.start(t);o.stop(t+len+.02);
}
// 小铃铛：起得轻，慢慢散掉。
function bell(f,at,len,vol){
  const {ctx}=audio,t=ctx.currentTime+at;
  for(const [k,v] of [[1,1],[2,.22],[3,.06]]){
    const o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.value=f*k;
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol*v,t+.012);g.gain.exponentialRampToValueAtTime(.0008,t+len/k);
    o.connect(g).connect(audio.out.fx);o.start(t);o.stop(t+len+.02);
  }
}
const sounds={
  tap:()=>tone(620,.05,{to:820,vol:.35}),
  soft:()=>tone(440,.04,{vol:.25,wave:.5}),
  back:()=>tone(520,.07,{to:340,vol:.3}),
  open:()=>run([392,587],.045,{vol:.3}),
  page:()=>{hiss(.09,{from:3200,to:1400,vol:.35});hiss(.06,{at:.07,from:2200,to:3600,vol:.2});},
  tick:()=>run([784,1047],.05,{vol:.35,wave:.125}),
  lock:()=>run([523,659,784],.055,{vol:.35}),
  stamp:()=>{hiss(.12,{from:420,to:160,vol:1});tone(130,.14,{to:52,vol:.9,wave:'triangle'});},
  right:()=>run([0,0,523,659,784,1047],.085,{vol:.4}),
  // 等盖章声过去再响：两声低沉的提示音，接一段往下滑的长音。
  wrong:()=>{for(const at of [.26,.44]){tone(196,.13,{at,vol:.5,wave:.5});tone(185,.13,{at,vol:.35,wave:.5});}tone(233,.62,{at:.66,to:110,vol:.5,wave:.5});tone(117,.62,{at:.66,to:55,vol:.6,wave:'triangle'});},
  thud:()=>{hiss(.05,{from:1400,to:500,vol:.5});tone(150,.08,{to:80,vol:.7,wave:'triangle'});},
  crash:()=>{hiss(.4,{from:900,to:120,vol:1});tone(95,.4,{to:38,vol:1,wave:'triangle'});hiss(.18,{at:.28,from:600,to:150,vol:.5});tone(80,.16,{at:.28,to:40,vol:.6,wave:'triangle'});},
  lights:()=>{hiss(.03,{from:2600,to:1200,vol:.5});tone(240,.05,{to:120,vol:.4,wave:.5});},
  door:()=>{bell(1175,0,.5,.22);bell(932,.16,.7,.22);},
  level:()=>run([523,523,659,784,659,784,1047],.08,{vol:.4,wave:.125}),
  fanfare:()=>{run([523,523,523,698,0,523,698,880],.11,{vol:.42,wave:.25});run([0,0,0,349,0,349,440,523],.11,{vol:.35,wave:'triangle'});[1047,1319,1568,2093].forEach((f,i)=>tone(f,.09,{at:.95+i*.06,vol:.25,wave:.125}));},
  coin:()=>run([988,1319],.055,{vol:.35,wave:.5}),
  arrive:()=>run([784,622],.13,{vol:.28,wave:'triangle'}),
  report:()=>run([659,0,880],.06,{vol:.35}),
  startle:()=>tone(330,.12,{to:700,vol:.35}),
  hesitate:()=>run([294,0,294,0,262],.07,{vol:.25,wave:.5}),
  siren:()=>{for(let i=0;i<3;i++){tone(784,.2,{at:i*.42,vol:.35,wave:.5});tone(587,.2,{at:i*.42+.21,vol:.35,wave:.5});}},
  dial:()=>{tone(697,.09,{vol:.25,wave:'triangle'});tone(1209,.09,{vol:.25,wave:'triangle'});tone(770,.09,{at:.12,vol:.25,wave:'triangle'});tone(1336,.09,{at:.12,vol:.25,wave:'triangle'});},
  // 检查
  pump:()=>hiss(.16,{from:500,to:1300,vol:.8,rise:.05}),
  release:()=>{hiss(.6,{from:2800,to:500,vol:.4});for(let i=0;i<3;i++)tone(92,.06,{at:.12+i*.17,vol:.8,wave:'triangle'});},
  beep:()=>run([1319,1319],.09,{vol:.28,wave:.5}),
  breath:()=>{hiss(.42,{from:500,to:1100,vol:.55,rise:.28});hiss(.5,{at:.46,from:900,to:350,vol:.4,rise:.08});},
  heart:()=>{for(let i=0;i<2;i++){tone(88,.09,{at:i*.42,vol:.95,wave:'triangle'});tone(66,.1,{at:i*.42+.14,vol:.75,wave:'triangle'});}},
  ecg:()=>{for(let i=0;i<4;i++)tone(988,.05,{at:i*.21,vol:.3,wave:.5});hiss(.8,{from:3400,vol:.09});},
  xray:()=>{tone(110,.32,{vol:.45,wave:.5});hiss(.08,{at:.33,from:1500,to:400,vol:.8});},
  scan:()=>run([440,554,440,554,659],.075,{vol:.22,wave:'triangle'}),
  needle:()=>{tone(1500,.04,{to:700,vol:.3});run([330,392,466],.07,{vol:.22,wave:'triangle'});},
  drop:()=>{tone(900,.07,{to:320,vol:.4,wave:'triangle'});tone(1100,.06,{at:.12,to:420,vol:.3,wave:'triangle'});},
  spin:()=>{tone(160,.5,{to:420,vol:.25,wave:.5});},
  swab:()=>{hiss(.07,{from:2600,vol:.35});hiss(.07,{at:.1,from:3200,vol:.35});},
  ring:()=>{tone(1047,.7,{vol:.3,wave:'triangle'});tone(2093,.3,{vol:.12,wave:'triangle'});},
  blow:()=>hiss(.5,{from:900,to:1900,vol:.55,rise:.05}),
  meow:()=>mew(1),meowHigh:()=>mew(1.22),meowLow:()=>mew(.8),
  love:()=>{bell(784,0,.5,.3);bell(1175,.11,.75,.26);},
  purr:()=>{for(let i=0;i<22;i++)hiss(.045,{at:i*.048,from:i%11<6?200:260,to:140,vol:.5*Math.sin(Math.PI*(i%11+1)/12),rise:.015});}
};
const sinceLast={};
function play(name){
  if(!audio||audio.ctx.state!=='running'||!loudness('fx')||!sounds[name])return;
  const now=performance.now();if(now-(sinceLast[name]||0)<35)return;
  sinceLast[name]=now;
  try{sounds[name]();}catch(e){console.error(e);}
}
// 每一步检查按名称选声音，没列出的用普通按键声。
const stepSounds=[[/充气/,'pump'],[/放气/,'release'],[/体温|血氧|读数|读线|读取|比色|试纸/,'beep'],[/吹/,'blow'],[/采血|止血带/,'needle'],[/弃去|滴|试剂|染色|冲洗|耦合/,'drop'],[/静卧走纸|导联/,'ecg'],[/开始记录/,'ecg'],[/曝光/,'xray'],[/扫查|记录图像|蓝光/,'scan'],[/送检|离心|镜检|涂片/,'spin'],[/擦|拭|消毒|刮取|取样|取标本/,'swab'],[/音叉|耳/,'ring'],[/心|脉/,'heart'],[/肺|呼吸|胸/,'breath']];
const stepSound=(name,lungs)=>lungs?'breath':stepSounds.find(([t])=>t.test(name))?.[1]||'tick';
// 其余按钮按操作分类。检查、签字、救护车在各自的流程里出声。
const buttonSounds={close:'back',cancel:'back',chart:'back',returnBook:'back',result:'back',archive:'back',home:'back',career:'back',editDx:'back',
  book:'page',examBook:'page',examPage:'page',examBack:'back',ranges:'page',labGuide:'page',guideTab:'page',guidePick:'page',range:'page',read:'page',reread:'page',folk:'page',ledgerTab:'page',shelf:'page',drug:'page',compareDrug:'page',filter:'page',dsm:'page',dsmItem:'page',ills:'page',illTab:'page',illPick:'page',words:'page',findGo:'page',side:'page',sideList:'back',sidePick:'page',sideFacts:'soft',chapter:'page',handbook:'page',journal:'page',log:'page',past:'page',nextLesson:'page',prevLesson:'page',lesson:'page',refs:'page',sources:'page',turnPage:'soft',story:'page',
  menu:'open',diagnose:'open',settings:'open',labs:'soft',office:'open',queue:'open',perk:'open',begin:'lock',chatSend:'tick',verdictDone:'page',closingDone:'page',shift:'lock',welcome:'lock',lockDx:'lock',choose:'lock',scaleDone:'tick',judge:'tick',treat:'tick',probe:'tick',aid:'tick',dsmTick:'tick',buyClear:'coin',buy:'coin',finishLesson:'soft',dial:'dial',ambulance:'startle',sendCar:'siren',
  sensor:'',sign:'',pet:'',getCat:'coin',getNest:'coin',nameCat:'lock',cheered:'lock'};
document.addEventListener('click',e=>{
  const b=e.target.closest?.('[data-do],[data-dx],[data-group]');if(!b||b.disabled)return;
  const op=(b.dataset.do||'').split(':')[0];play(buttonSounds[op]??'tap');
},true);

/* 文字声：每人一个音高，跳过标点。 */
let voicePitch=300,letters=0;
const knownPitch={医生:262,周岚:392,周小川:277,刘师傅:220,李春花:349,龚一:294,刘薇薇:440,赵德胜:185,赵建平:233,奶奶:349,儿媳:415,孙子:294,女朋友:440,丈夫:220,周桂兰:370,唐小禾:466,陈宇航:294,郑远山:208,吴婶:392,郭建国:196,田晓禾:455,梁静怡:480,曹老师:370,何晓梅:410,陈映秋:385,赵立:250,罗春燕:360,老宋:190,大勇:215,方明:240,小宋:265,小满:510};
// 只认全名，「乐乐妈妈」不跟着变。
const onlyPitch={妈妈:345,赵立妈妈:355,家长:300};
function speakAs(name,person){
  if(person){const [,sex,age]=person,child=age<14;voicePitch=(child?520:sex==='女'?400:230)-(age>=60?35:0)+[...person[0]].reduce((s,c)=>s+c.charCodeAt(0),0)%7*8;}
  else voicePitch=onlyPitch[name]||knownPitch[Object.keys(knownPitch).find(k=>name?.includes(k))]||300;
  letters=0;
}
function letterSound(ch){
  if(!ch||!audio||audio.ctx.state!=='running'||!loudness('text')||/[\s，。、！？…：；“”‘’（）,.!?—·]/.test(ch)||letters++%2)return;
  tone(voicePitch*(1+(ch.charCodeAt(0)%5-2)*.035),.032,{vol:.42,wave:.5,out:'text'});
}

/* 设置里的音量 */
const volumeRows=[['music','音乐'],['fx','音效'],['text','文字声']];
const volumeMenu=()=>`<section class="volumes" aria-label="音量"><h3>声音</h3>${volumeRows.map(([k,name])=>`<label><span>${name}</span><input type="range" min="0" max="100" step="5" value="${volume[k]}" data-volume="${k}"><output>${volume[k]}</output></label>`).join('')}
  <label class="mute"><input type="checkbox" data-volume="mute" ${volume.mute?'checked':''}><span>全部静音</span></label></section>`;
document.addEventListener('input',e=>{
  const k=e.target.dataset?.volume;if(!k)return;
  if(k==='mute')return setVolume(k,e.target.checked);
  setVolume(k,Number(e.target.value));
  e.target.parentElement.querySelector('output').textContent=e.target.value;
  const mute=dialog.querySelector('[data-volume=mute]');if(mute)mute.checked=volume.mute;
});
// 松手时试听一下。
document.addEventListener('change',e=>{
  const k=e.target.dataset?.volume;if(k==='fx')play('tick');
  if(k==='text'){voicePitch=300;letters=0;if(audio)[...'好的好的好的'].forEach((c,i)=>setTimeout(()=>letterSound(c),i*40));}
});

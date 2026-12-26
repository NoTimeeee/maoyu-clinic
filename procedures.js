// 动手检查：体征、查体和化验都要一步步做完。买齐设备后自动完成。
const listenIds=[0,2,8,11,18];
// 病历、日记和量表不需要采样步骤。
const paperwork=/记录|日记|日志|核验|随身|既往|报告|量表|评估$|胃镜/;
const labKits=[
 [/呼气试验/,['核对空腹和用药','吹第一袋气','服下试剂，等 30 分钟','吹第二袋气']],
 [/肺功能（/,['示范用力吹气','吹第一次','吸入舒张剂','用药后再吹']],
 [/位置诱发/,['说明会短暂头晕','头转向一侧','快速躺下观察眼睛','坐起，换另一侧']],
 [/潜血/,['核对饮食和用药','取标本','滴入试剂','读取显色']],
 [/心电图/,['擦净皮肤','涂导电膏','夹四肢导联','吸胸前导联','静卧走纸','逐个切换导联']],
 [/快速抗原|流感|拭子/,['核对姓名','采集拭子','滴入试剂','等待读线']],
 [/卧立位/,['平卧五分钟','卧位测量','扶患者起立','站立复测']],
 [/视力/,['站好距离','遮住一只眼','逐行辨认','换另一只眼']],
 [/荧光素/,['核对过敏史','滴入染色剂','蓝光下观察','冲洗干净']],
 [/音叉/,['敲响音叉','放在耳旁','贴住耳后','放在额头中央']],
 [/峰流速/,['示范吹气','吹第一次','吸入舒张剂','用药后再吹']],
 [/指尖|随机血糖/,['消毒指腹','采血','弃去首滴','试纸读数']],
 [/X 线/,['核对姓名和孕情','取下金属物品','摆好体位','装片曝光','暗室显影','晾干上观片灯']],
 [/超声/,['说明并征得同意','涂耦合剂','逐区扫查','记录图像']],
 [/皮屑镜检/,['找到隧道末端','滴矿物油','刮取皮屑','镜检']],
 [/皮屑/,['酒精擦拭','刮取边缘皮屑','滴氢氧化钾','镜检']],
 [/分泌物/,['说明并请人陪同','取样','涂片','镜检']],
 [/便常规/,['核对姓名','取标本','涂片','镜检']],
 [/尿(?!酸)/,['核对姓名','交代留尿方法','试纸比色','离心镜检']],
 [/./,['核对姓名','扎止血带','静脉采血','离心分离','滴加试剂','比色读数']]
];
// 汞柱血压计：打气和放气都要按好几下。{第几步: 按几下}
const pumpGoals={3:8,4:4};
// 每一项在游戏里花多少分钟。抽血要等结果，同一管血加做别的项目只多几分钟。
const labTime=[[/动态/,6],[/裂隙灯|眼压/,5],[/呼气试验/,35],[/肺功能（/,20],[/位置诱发/,5],[/潜血/,10],[/视力|荧光素|音叉/,5],[/心电图/,8],[/快速抗原|流感|拭子/,15],[/卧立位/,12],[/峰流速/,20],[/指尖|随机血糖/,3],[/X 线/,25],[/超声/,20],[/皮屑|分泌物|便常规/,15],[/尿(?!酸)/,10],[/./,20]];
const isBlood=k=>(k===6||k===7||k>=100&&k<200)&&!paperwork.test(testName(k))&&labTime.find(([t])=>t.test(testName(k)))[1]===20&&!/峰流速|超声/.test(testName(k));
function minutesOf(k){
  if(isAsk(k))return 3;
  if(k===3)return 5;
  if(k===4)return owns(gearNo.cuff)?5:12;
  if(k===5)return owns(7)?3:8;
  if(k>=200)return psyScales[scaleIds[k-200]].items.length>=9?10:5;
  if(k===6&&hasScale(caseId()))return psyScales[fixedSheets[caseId()][0]].items.length>=9?10:5;
  const name=testName(k);if(paperwork.test(name))return 3;
  const n=isBlood(k)&&state.visit.seen.some(isBlood)?5:labTime.find(([t])=>t.test(name))[1];
  if(gearTest.test(name))return /超声/.test(name)?10:n;
  const tool=toolOf(name);
  return owns(tool)?Math.ceil(n/2):Math.round(n*1.3);
}
// 诊所 12:00 开诊，17:00 关门。关门时正在看的那位看完，后面没轮到的改约。
const closing=1020;
// 急症从坐下到叫救护车的时限，有抢救车和氧气时宽一些。
const urgentLimit=()=>owns(gearNo.crash)?60:45;
// 写病历的时间，病案电子化以后减半。
const recordTime=()=>owns(0)?8:20;
// 送走一位、请进下一位。
const turnover=8;
// 首班和练习不赶时间。
const closingDue=()=>!!state.day&&!practiceSave&&!state.legacy&&state.now+turnover>=closing&&index()<state.line.length-1;
function closingTime(){
  renderHud();
  const rest=state.line.slice(index()+1).map((id,i)=>castOf(index()+1+i)?.person?.[0]||baseOf(id)[0]);
  panel(icon('people')+'关门时间',`<p>现在 ${clock(state.now)}，诊所 17:00 关门。</p><p>${rest.join('、')}今天没轮到，周岚会帮着改约。</p>`,'fund',btn('rebook','知道了 ›','primary'),'');
}
function rebook(){
  if(state.phase!=='result'||!closingDue())return;
  const seen=index()+1;
  state.missed=state.line.length-seen;state.line=state.line.slice(0,seen);state.cast=state.cast.slice(0,seen);
  save();storyAfterClinic();
}
// 旧存档按 8:30 到 17:30 记的时间，换算到新的营业时间里。
function migrateHours(s){
  if(!s||s.hoursV)return;
  s.hoursV=1;
  if(!s.started||s.phase==='summary')return;
  const now=Math.round(720+Math.max(0,Math.min(540,(s.now||510)-510))*300/540),move=now-(s.now||510),v=s.visit;
  s.now=now;delete s.drops;
  if(v){if(v.began!=null)v.began+=move;for(const k in v.stamps||{})v.stamps[k]+=move;}
}
const elapsed=()=>state.now-(state.visit.began??state.now);
const canWalkIn=()=>!!state.day&&!practiceSave&&!state.legacy&&!state.goHome&&(state.walkins||0)<2+owns(4)+owns(gearNo.radio)&&state.now<=closing-30;
// 没预约的人一天里随时可能来：[从, 到, 机会]，具体时间开诊时抽好。
const dropHours=[[725,790,.3],[790,860,.35],[860,930,.25],[930,closing-35,.25]];
// 宣传栏和村广播各多五成机会。
const rollDrops=()=>dropHours.flatMap(([a,b,p])=>Math.random()<Math.min(.85,p*fameCrowd()*deedCrowd()*(1+.5*owns(4)+.5*owns(gearNo.radio)))?[a+Math.floor(Math.random()*(b-a))]:[]);
// 时钟走过谁的到达时间，谁就到门口。约好的都看完了就守在诊室，等下一位来，没人来就下班。
function walkInDue(last){
  if(!canWalkIn())return false;
  state.drops??=rollDrops().filter(t=>t>state.now);
  const t=state.drops[0];if(t==null||t>state.now&&!last)return false;
  state.now=Math.max(state.now,t);return true;
}
// 没预约的人一律排在最后，不用再问。返回这次来了几位。
function admitWalkIns(){
  let come=0;
  while(walkInDue(index()===state.line.length-1)){
    state.drops.shift();
    const more=dropIn();if(more==null)continue;
    state.line.push(more);state.cast.push(castFor(more));state.walkins=(state.walkins||0)+1;come++;
  }
  if(come)save();
  return come;
}
function doorNote(n){
  document.querySelectorAll('.door-note').forEach(el=>el.remove());
  const wait=state.line.length-1-index(),el=document.createElement('div');
  el.className='door-note';el.setAttribute('role','status');
  el.innerHTML=icon('people')+`<span>${wait?`来了 ${n} 位没预约的，已经排在后面`:'来了一位没预约的，直接请进来了'}</span>`;
  document.body.append(el);play('door');setTimeout(()=>el.remove(),3200);
}
/* 检查时的画面。六格图横三竖二，写法是「图名+第几格」。一格对应一步，步数更多时停在最后一格。没有合适的图就显示这位患者。 */
const examSheets={v:'assets/exam/do-vitals.webp',s:'assets/exam/do-sample.webp',l:'assets/exam/do-lab.webp',m:'assets/exam/do-machine.webp',p:'assets/exam/do-special.webp',b:'assets/exam/do-body.webp',x:'assets/exam/do-extra.webp',
 c:'assets/exam/film-chest.webp',o:'assets/exam/film-bone.webp',u:'assets/exam/film-sono.webp',k:'assets/exam/look-skin.webp',t:'assets/exam/look-mouth.webp',e:'assets/exam/look-eye-ear.webp',g:'assets/exam/look-scope.webp'};
const lungMap='assets/exam/exam-lungs.webp';
const labScenes=[
 [/呼气试验/,'l5'],[/肺功能（/,'l6'],[/位置诱发/,'p6'],[/卧立位/,'v1'],[/潜血/,'s4'],[/心电图/,'m3 m3 m3 m3 m1'],[/链球菌/,'b1 b1 s4'],[/快速抗原|流感|拭子/,'s3 s3 s4'],[/视力/,'p4'],[/荧光素/,'x4'],[/峰流速/,'x6'],
 [/音叉/,'p5 p5 - -'],[/指尖|随机血糖/,'s2'],[/X 线/,'m4'],[/超声/,'m6'],[/皮屑|分泌物|便常规/,'l2'],[/尿(?!酸)/,'s5 s5 s5 l2'],[/./,'s6 s1 s1 l1 l3']
];
// 查体先看这一步查哪里，再看整项查体的名称。
const bodyScenes=[[/扁桃体|咽|口唇|舌|口腔|溃疡|黏膜/,'b1'],[/甲状腺|淋巴结/,'b4'],[/腹|剑突|耻骨上|反跳痛|包块|脾/,'b2'],[/反射/,'b3'],[/膝|关节间隙/,'b5'],[/视力/,'p4'],
 [/耳|鼓膜/,'x3'],[/眼(?!站)|睑|结膜|角膜|瞳孔/,'x4'],[/心脏|心律|心肺|双肺/,'x5'],[/皮肤|皮损/,'x2']];
const gearScenes={1:'v6',2:'l4',8:'p1',9:'p2',10:'p3',11:'m6',12:'v2',13:'m2',14:'m5'};
// 这几格画的是看得出性别和年纪的人：[性别, 最小, 最大]。和来的患者对不上就显示患者自己的画像。
const drawnAs={l5:['男',14,45],l6:['女',14,50],m3:['男',55,120],p1:['女',14,50],p4:['男',55,120],p5:['女',14,50],p6:['男',14,45],b1:['男',5,50],b4:['女',14,60],x1:['男',55,120],x3:['男',50,120],x6:['男',6,45]};
const drawnLike=id=>{const w=drawnAs[id],[,sex,age]=patient();return !w||w[0]===sex&&age>=w[1]&&age<=w[2];};
function sceneOf(k,step=0){
  const at=list=>{const a=list.split(' '),id=a[Math.min(step,a.length-1)].replace('-','');return drawnLike(id)?id:'';};
  if(k===4)return owns(1)?'v6':owns(gearNo.cuff)?'v2':at('v3 v1 v1 v1 v1 v5 v4');
  if(k===5){
    const title=current().exam[0],rows=checksOf().map(r=>r.split('|')[0]),find=t=>bodyScenes.find(([test])=>test.test(t))?.[1];
    const pic=/外阴|直肠/.test(title)?'':title==='皮肤检查'&&!/口腔/.test(rows[step])?'x2':find(rows[Math.min(step,rows.length-1)]||'')||!/[与及和、]/.test(title)&&find(title);
    // 问诊、耳朵和胸前这几格画的是大人，孩子用自己的画像；问诊那格只配年长的男患者。
    if(!pic&&/精神状态/.test(title)&&patient()[1]==='男'&&patient()[2]>=55)return 'x1';
    return pic&&!(current().child&&/x[35]/.test(pic))&&drawnLike(pic)?pic:'';
  }
  const name=testName(k);if(/卧立位/.test(name)&&owns(gearNo.cuff))return 'v2';
  return paperwork.test(name)?'':/裂隙灯|眼压/.test(name)?at('p1'):/动态血压/.test(name)?'p2':/动态心电/.test(name)?'p3':at(labScenes.find(([test])=>test.test(name))[1]);
}
const scenePic=(id,cls='')=>{const n=id[1]-1;return `<i class="exam-pic ${cls}" style="background-image:url('${examSheets[id[0]]}');background-position:${n%3*50}% ${n>2?100:0}%"></i>`;};
function patientPic(){
  const cast=castOf(),kid=kidFace(current(),caseId());
  return `<i class="exam-pic who" style="${kid?faceStyle(...kid):faceStyle(cast?.face??current().p,cast?.outfit||0)}"></i>`;
}
let bench=null;
const testName=k=>labFor(k)?.[1]||current().tests[k-6][0];
function manualCheck(k){
  if(has(k))return false;
  if(k===4)return true;
  if(k===5)return !owns(7);
  return (k===6||k===7||k>=100&&k<200)&&!owns(toolOf(testName(k)))&&!paperwork.test(testName(k))&&!gearTest.test(testName(k));
}
const checksOf=()=>current().examRows||examRows[caseId()];
function benchKit(k){
  if(k===4&&owns(1))return {title:'多参数监护仪 · 生命体征',icon:'heart',face:'monitor',steps:['电源','血压测量'],help:['袖带、血氧夹和体温探头都接好了，先打开电源。','按「血压测量」，等袖带充气再放气。']};
  if(k===4&&owns(gearNo.cuff))return {title:'电子血压计 · 生命体征',icon:'heart',face:'cuff',steps:['电源','开始'],help:['袖带绑在上臂，和心脏同高。先按电源。','请患者别说话、别动，按「开始」。']};
  if(k===4)return {title:'汞柱血压计 · 生命体征',icon:'heart',pump:3,steps:['夹腋下体温计','绑紧袖带','放好听诊器','充气','缓慢放气','数一分钟脉搏','夹上血氧夹'],
    help:['患者静坐五分钟后，把体温计夹在腋下。','袖带绑在裸露的上臂，和心脏同高。','听诊器放在肘窝内侧，贴住肱动脉。','连按气囊，打到听不见脉搏音以后再高一点。','一点一点放气，记下脉搏音出现和消失的读数。','手指搭在手腕上，看着表数满一分钟。','夹住食指，等数值稳定后记录。']};
  const lung=k===5&&(listenIds.includes(caseId())||/肺部|双肺/.test(current().exam[0]));
  if(lung)return {title:'听诊器 · 双肺对照',icon:'exam',lungs:true,steps:['左上','右上','左中','右中','左下','右下'],
    help:Array.from({length:6},(_,i)=>i%2?'同一高度换到对侧，听完一次完整的呼吸，左右对照。':['从上往下听，先听左上。请他张口深呼吸。','往下移一格。','再往下，听肺底。'][i/2])};
  if(k===5)return {title:'专项查体 · '+current().exam[0],icon:'exam',steps:checksOf().map(r=>r.split('|')[0]),found:checksOf().map(r=>r.split('|')[1]),help:['按顺序检查每一项，结果会记在下方。']};
  const name=testName(k),steps=labKits.find(([test])=>test.test(name))[1];
  return {title:'检验台 · '+name,icon:'lab',steps,help:['先核对信息，再按顺序完成采样。']};
}
// 结果逐项显示：还没做到的先留空位，窗口大小不变。
function benchFindings(k,kit,step){
  const all=step>=kit.steps.length;
  if(kit.found)return kit.found.map((f,i)=>[kit.steps[i],i<step?f:'']);
  if(kit.face)return [];
  if(k===4){const c=current();return [['血压',step>4||all?c.v[2]+' mmHg':''],['体温',all?c.v[0]+' ℃':''],['心率',step>5||all?c.v[1]+' 次/分':''],['血氧饱和度',all?c.v[3]+' %':'']];}
  return kit.lungs?checksOf().map(r=>{const [name,text]=r.split('|');return [name,all?text:''];}):[];
}
// 按键的样子跟着动作走：橡皮球、放气阀、曝光手闸、旋钮、圆形启动键，其余是方键。
const keyShapes=[[/^充气/,'bulb'],[/放气/,'valve'],[/曝光|^开始|血压测量|走纸/,'go'],[/^电源/,'power'],[/切换导联|镜检|扫查|离心/,'knob']];
const keyShape=t=>keyShapes.find(([test])=>test.test(t))?.[1]||'flat';
// 电子血压计和监护仪的屏幕。没开电源是黑的，量完才有数。
function faceScreen(kit,step){
  const c=current(),[high,low]=c.v[2].split('/'),on=step>0,done=step>=kit.steps.length,num=x=>done?x:on?'--':'';
  const rows=kit.face==='monitor'?[['心率',num(c.v[1]),'次/分','hr'],['血压',num(c.v[2]),'mmHg','bp'],['血氧',num(c.v[3]),'%','ox'],['体温',num(c.v[0]),'℃','tp']]:[['收缩压',num(high),'mmHg','bp'],['舒张压',num(low),'mmHg','bp'],['脉搏',num(c.v[1]),'次/分','hr']];
  return `<div class="lcd big ${on?'':'off'}">${rows.map(([n,x,u,cls])=>`<p class="${cls}"><span>${n}</span><b>${x}</b><small>${u}</small></p>`).join('')}</div>${kit.face==='cuff'?`<div class="lcd side">${[['体温',num(c.v[0]),'℃'],['血氧',num(c.v[3]),'%']].map(([n,x,u])=>`<p><span>${n}</span><b>${x||'--'}</b><small>${u}</small></p>`).join('')}</div>`:''}`;
}
// 袖带先充气再放气，屏幕上的数跟着走，停稳了才出结果。
function runCuff(k){
  const at=bench,top=+current().v[2].split('/')[0]+30,low=+current().v[2].split('/')[1]-8,box=dialog.querySelector('.lcd.big .bp b'),key=dialog.querySelector('.pad:enabled');
  if(document.body.classList.contains('still')||!box)return runStep(k);
  at.busy=true;key.disabled=true;key.classList.add('running');play('pump');
  const t0=performance.now();let puffed=false;
  const timer=setInterval(()=>{
    if(bench!==at||!dialog.open||!box.isConnected){clearInterval(timer);at.busy=false;return;}
    const t=(performance.now()-t0)/1000;
    if(t>=2.4){clearInterval(timer);at.busy=false;runStep(k);return;}
    if(t>.9&&!puffed){puffed=true;play('release');}
    box.textContent=Math.round(t<.9?top*t/.9:top-(top-low)*(t-.9)/1.5);
  },80);
}
function workstation(k,fresh){
  if(fresh){bench={k,step:0,pump:0};}
  const kit=benchKit(k),{step,pump}=bench,at=kit.pump??-1,cuff=k===4&&at>0&&step>=at&&step<=at+2,done=step>=kit.steps.length,goal=pumpGoals[step],rows=benchFindings(k,kit,step),scene=kit.lungs?'':sceneOf(k,step);
  const panelled=!kit.lungs&&!kit.found&&!kit.face;
  const pads=kit.steps.map((t,i)=>`<button class="pad ${panelled||kit.face?'key '+keyShape(t):''} ${i<step?'done':''} ${i===step-1?'just':''}" data-do="sensor:${k*10+i}" ${i===step?'':'disabled'}>${panelled||kit.face?`<i class="led" aria-hidden="true"></i><i class="cap" aria-hidden="true"></i><span>${t}</span>`:(i<step?'✓ ':'')+t}${at>0&&i===step&&goal?`<small>${pump} / ${goal}</small>`:''}</button>`).join('');
  // 打气打到收缩压以上 30，再一点点放到舒张压以下。
  const [high,low]=current().v[2].split('/').map(Number),mark=at<0||step<at?0:step===at?Math.round((high+30)*pump/pumpGoals[at]):step===at+1?Math.round(high+30-(high+40-low)*pump/pumpGoals[at+1]):0,level=mark/220;
  panel(icon(kit.icon)+kit.title,`<div class="town-strip">${patient()[0]}　用时约 ${minutesOf(k)} 分钟 <b>${Math.min(step+1,kit.steps.length)} / ${kit.steps.length}</b></div>
  <div class="device ${kit.lungs?'lungs':'bench'}"${kit.lungs?` style="background-image:url('${lungMap}')"`:''}>${kit.lungs?'':scene?scenePic(scene):patientPic()}<div class="pads ${panelled?'console':kit.face?'console face '+kit.face:''}">${kit.face?faceScreen(kit,step):panelled&&k!==4?`<div class="lcd"><b>${done?'完成':step?'进行中':'待机'}</b><span>${done?'结果已送出':'下一步　'+kit.steps[step]}</span><em>${Math.min(step,kit.steps.length)}/${kit.steps.length}</em></div>`:''}${pads}
  ${k===4&&at>0?`<div class="gauge ${cuff?'':'idle'}" aria-hidden="true"><i style="height:${Math.round(level*100)}%"></i><b>${mark}</b><small>mmHg</small></div>`:''}</div></div>
  ${rows.length?`<ul class="findings ${k===4?'pair':''}">${rows.map(([name,text])=>`<li class="${text?'':'wait'}"><b>${name}</b><span>${text||'—'}</span></li>`).join('')}</ul>`:''}
  <p>${done?(rows.length?'检查做完了，结果也会记进病历。':'检查做完了，报告已经出来。'):kit.help[Math.min(step,kit.help.length-1)]}</p>`,'procedure',
  btn('benchDone',rows.length?'看完了 ›':'查看报告 ›','primary').replace('<button','<button'+(done?'':' disabled')),done?'benchDone':'close');
}
// 点一下马上打勾。全部做完后停在结果上，按「看完了」才记录、拨时钟并关闭。
function runStep(k){
  const kit=benchKit(k);play(stepSound(k===5&&!kit.lungs?kit.title+kit.steps[bench.step]:kit.steps[bench.step],kit.lungs));
  bench.step++;
  workstation(k);refreshGuide();
}
const benchReady=()=>!!bench&&bench.step>=benchKit(bench.k).steps.length;
function finishBench(){
  if(!benchReady()||state.phase!=='visit')return;
  const k=bench.k;bench=null;if(dialog.open)closePanel();
  act(k);refreshGuide();
}
// 呼叫 120 不需要先写诊断，在接诊的任何时候都能用。
const callSteps=['报清地址','说明病情','安排陪护'];
function ambulance(step=0){
  const c=current(),v=state.visit;
  const lines=['“这里是猫鱼镇老街，猫鱼诊所，门口有绿十字招牌。”',`“${patient()[2]} 岁${patient()[1]}${c.child?'孩':'性'}，${c.main}。${has(4)?`血压 ${c.v[2]}，血氧 ${c.v[3]}%。`:'生命体征还没测。'}”`,'家属带好药盒和病历，周岚在门口接车。'];
  panel(icon('siren')+'呼叫 120',`${step?'':'<p>遇到胸痛、意识改变、呼吸困难、一侧无力等情况，直接呼叫。</p>'}
  <div class="device bench call">${callSteps.map((t,i)=>`<button class="pad ${i<step?'done':''}" data-do="dial:${i}" ${i===step?'':'disabled'}>${i<step?'✓ ':''}${t}</button>`).join('')}</div>
  ${step?`<div class="call-log">${lines.slice(0,step).map(l=>`<p>${l}</p>`).join('')}</div>`:''}
  ${v.locked?`<p>会一并交接你的诊断：<b>${v.label}</b></p>`:''}`,'procedure ambulance-panel',btn('close','先不叫','text-btn')+(step===3?btn('sendCar','救护车已出发 · 完成转诊','primary'):''));
}
const hasScale=id=>!!fixedSheets[id];
// 没预约的人有三成是来体检或量血压的，其余是普通患者。
const checkupIds=[78,79];
function dropIn(){
  const last=id=>state.history.findLast(h=>h.id===id)?.day??-99;
  const ready=checkupIds.filter(id=>known(trackOf(id))&&state.day-last(id)>5&&!state.line.some(x=>cases[x].p===cases[id].p)).sort((a,b)=>last(a)-last(b));
  return ready.length&&Math.random()<.3?ready[0]:drawCase(state.line);
}
function procedureRoute(op,id){
  if(examRoute(op,id))return true;
  const n=Number(id);
  switch(op){
    case 'sensor':{
      const k=Math.floor(n/10),i=n%10;
      if(!bench||bench.k!==k||i!==bench.step||bench.busy)break;
      if(benchKit(k).face&&i===1){runCuff(k);break;}
      const goal=k===4&&benchKit(4).pump?pumpGoals[i]:0;
      if(goal&&++bench.pump<goal){play(i===3?'pump':'release');workstation(k);break;}
      bench.pump=0;
      runStep(k);break;
    }
    case 'benchDone':if(performance.now()-panelAt>350)finishBench();break;
    case 'dial':if(state.phase==='visit')ambulance(n+1);break;
    case 'sendCar':{
      if(state.phase!=='visit')break;
      const v=state.visit;
      if(!v.locked){v.label='';v.draft='';}
      state.now+=3;v.tx='urgent';v.med=null;sign();break;
    }
    case 'rebook':rebook();break;
    case 'labs':if(state.phase==='visit'){menu='';showLabs(id===undefined?labTab:n);}break;
    case 'scale':if(state.phase==='visit')showScale(id);break;
    case 'scaleStart':sheetFor(id).ok=true;save();showScale(id);break;
    case 'scaleDone':submitScale(id);break;
    case 'spec':state.visit.spec=state.visit.spec===n?undefined:n;save();dxForm();break;
    case 'timeSpan':if(state.phase==='visit'){state.visit.span=state.visit.span===n?undefined:n;save();dxForm();}break;
    case 'dsm':if(id!==undefined){dsmTab=n;dsmPick=0;}else if(!dialog.classList.contains('book-modal'))bookFrom='';showDsm();break;
    case 'side':if(canSide()){if(sideLast!==number()){sideLast=number();sideRow=null;}sideFor=id==='dsm'?number():0;reportKey=null;renderChart();}break;
    case 'sideList':if(sideOpen()){sideRow=null;renderChart();}break;
    case 'sidePick':if(sideOpen()){sideRow=id.split('-').map(Number);renderChart();sideTop();}break;
    case 'sideFacts':if(sideOpen()){sideFactsOn=!sideFactsOn;renderChart();}break;
    case 'dsmTick':tickDsm(n);break;
    case 'dsmItem':dsmPick=n;showDsm();break;
    case 'dsmOf':{const [a,b]=dsmFind(id);dsmTab=a;dsmPick=b;bookFrom='diagnose';showDsm();break;}
    default:return false;
  }return true;
}

const therapy=[
 ['补液休息，必要时评估退热镇痛，不常规使用抗菌药。','补液、镇痛，评估是否需要链球菌检测。','核实细菌感染与过敏史后按指南抗菌治疗。','评估血氧和严重度，疑细菌感染选抗菌治疗，重症急转。','减少过敏原暴露，可评估鼻用激素或第二代抗组胺药。','盐水冲洗、缓解鼻塞，按病程和严重度评估抗菌治疗。'],
 ['维持有效方案，监测血压，定期复诊。','立即转急诊，在监护下控制血压并处理器官损害。','立即呼叫 120，监护转运，急诊评估再灌注治疗。','评估容量和心功能，专科调整药物，急性气促立即转诊。','排除心肺急症后相对休息、适当镇痛并逐步恢复。'],
 ['避免晚餐过晚和餐后平卧，评估抑酸治疗。','口服补液，重度脱水或血便尽快就医。','补液和观察，警惕药物中毒及神经异常。','清醒能吞咽时补充快速糖并复测，意识异常禁喂食，立即急救。','查明病因，由内分泌科评估抗甲状腺药等治疗。'],
 ['评估安全和躁狂史，讨论心理治疗、抗抑郁治疗及复诊。','复查依从性和安全性，联系专科调整治疗。','保障安全，急转精神专科评估心境稳定或抗精神病治疗。','评估冲动与危险性，尽快精神科干预，有危险立即急救。','认知行为治疗，必要时评估抗抑郁药及随访。','心理支持、减压与睡眠干预，观察功能变化。','排除急症后安抚，训练呼吸调节，反复发作评估心理治疗。','排除躯体急症，解释发作与安排随访。','支持性会谈、恢复规律作息，症状持续时转介。'],
 ['调整作息，减少咖啡因，处理诱因。','维持规律作息，记录睡眠，避免自行续用助眠药。','首选失眠认知行为治疗，排查共病。','评估安全及共病，转睡眠门诊开展认知行为治疗。','处理诱因，固定起床时间，减少刺激物。','睡眠行为干预，复评是否需要短期药物。','增加睡眠机会，减少熬夜，跟踪日间功能。','睡眠监测后评估气道正压通气等治疗。','减少咖啡因、改善休息，持续加重需复评。'],
 ['立即急诊转运，交接用药、脱水史，监测血锂与肾功能。','联系开方医生评估恢复或渐减方案，避免自行调整。','核对症状及风险，轻症支持处理并按期复诊。','监测体重、心率和睡眠，联系专科调整方案。','复查体重、血糖及血脂，由专科评估调整。','暂停驾驶，联系医生评估低镇静替代药物。','防跌倒，复测血压并复核药物，晕厥及时急救。','核对停用药物，专科监督下处理，抽搐或意识异常立即急救。'],[],[],[],[],[],[],[],[]
];
for(const [g,,,,,text] of extraDx)therapy[g].push(text);

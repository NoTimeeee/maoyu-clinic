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
 [/妊娠|药物筛查/,['核对姓名','交代留尿方法','滴入试剂','等待读线']],
 [/便常规/,['核对姓名','取标本','涂片','镜检']],
 [/尿(?!酸)/,['核对姓名','交代留尿方法','试纸比色','离心镜检']],
 [/./,['核对姓名','扎止血带','静脉采血','离心分离','滴加试剂','比色读数']]
];
// 每一项在游戏里花多少分钟。抽血要等结果，同一管血加做别的项目只多几分钟。
const labTime=[[/动态/,6],[/裂隙灯|眼压/,5],[/呼气试验/,35],[/肺功能（/,20],[/位置诱发/,5],[/潜血/,10],[/视力|荧光素|音叉/,5],[/心电图/,8],[/快速抗原|流感|拭子/,15],[/卧立位/,12],[/峰流速/,20],[/指尖|随机血糖/,3],[/X 线/,25],[/超声/,20],[/皮屑|分泌物|便常规/,15],[/尿(?!酸)/,10],[/./,20]];
const isBlood=k=>(k===6||k===7||k>=100&&k<200)&&!paperwork.test(testName(k))&&labTime.find(([t])=>t.test(testName(k)))[1]===20&&!/峰流速|超声/.test(testName(k));
function minutesOf(k){
  if(isAsk(k))return 3;
  if(k===3)return 5;
  if(k===4)return owns(1)?1:owns(gearNo.cuff)?5:12;
  if(k===5)return owns(7)?3:8;
  if(k>=200)return psyScales[scaleIds[k-200]].items.length>=9?10:5;
  if(k===6&&hasScale(caseId()))return psyScales[fixedSheets[caseId()][0]].items.length>=9?10:5;
  const name=testName(k);if(paperwork.test(name))return 3;
  const n=isBlood(k)&&state.visit.seen.some(isBlood)?5:labTime.find(([t])=>t.test(name))[1];
  if(gearTest.test(name))return /超声/.test(name)?10:n;
  const tool=toolOf(name);
  return owns(tool)?Math.ceil(n/2):Math.round(n*1.3);
}
// 诊所 12:00 开诊，17:00 关门。关门时正在看的那位看完，后面没轮到的改天再来。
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
  panel(icon('people')+'关门时间',`<p>现在 ${clock(state.now)}，诊所 17:00 关门。</p><p>${rest.join('、')}今天没轮到，周岚请他们改天再来。</p>`,'fund',btn('rebook','知道了 ›','primary'),'');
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
/* 患者按时间陆续到诊，没有预约。开诊时抽好当天每位的到达时间存在 state.drops，第一位开门就在。 */
const firstDrop=728,lastDrop=closing-35;
// 平常分散在整个下午，高发的日子有一多半人挤在同一段时间里来。
function rollDrops(){
  if(!state.day)return [];
  const {n,busy}=crowdToday(),rest=n-1,span=lastDrop-firstDrop,rush=firstDrop+Math.random()*(span-75);
  return Array.from({length:rest},(_,i)=>Math.floor(busy&&i%5<3?rush+Math.random()*75:firstDrop+span*(i+Math.random())/rest)).sort((a,b)=>a-b);
}
const moreToday=()=>!!state.drops?.length&&!!state.day&&!practiceSave&&!state.legacy;
// 排好的人都看完了，离关门还早，就隔一阵再来一位。名气越大隔得越短。
function lateDrop(){
  if(state.drops?.length||!state.day||practiceSave||state.legacy)return;
  const at=Math.floor(state.now+300/Math.max(3,crowdMean())*(.3+Math.random()*.9));
  if(at<=lastDrop)state.drops=[at];
}
// 时钟走过谁的到达时间，谁就排进队伍。wait 为真时没人在等，直接等到下一位来。返回这次来了几位。
function letIn(wait=false){
  let come=0;
  if(wait&&index()===state.line.length-1)lateDrop();
  while(moreToday()&&(state.drops[0]<=state.now||wait&&index()===state.line.length-1)){
    state.now=Math.max(state.now,state.drops.shift());
    const more=dropIn();if(more==null)continue;
    // 很早的存档没有 cast，按排队的位置补进去。
    state.cast??=[];state.cast[state.line.push(more)-1]=castFor(more);come++;
  }
  if(come)save();
  return come;
}
function doorNote(text){
  document.querySelectorAll('.door-note').forEach(el=>el.remove());
  const el=document.createElement('div');
  el.className='door-note';el.setAttribute('role','status');
  el.innerHTML=icon('people')+`<span>${text}</span>`;
  document.body.append(el);play('door');setTimeout(()=>el.remove(),3200);
}
/* 六格图横三竖二，写法是「图名+第几格」。do 开头的是设备介绍里的仪器，其余是报告配图。 */
const examSheets={v:'assets/exam/do-vitals.webp',l:'assets/exam/do-lab.webp',m:'assets/exam/do-machine.webp',p:'assets/exam/do-special.webp',
 c:'assets/exam/film-chest.webp',o:'assets/exam/film-bone.webp',u:'assets/exam/film-sono.webp',k:'assets/exam/look-skin.webp',t:'assets/exam/look-mouth.webp',e:'assets/exam/look-eye-ear.webp',g:'assets/exam/look-scope.webp',
 x:'assets/exam/look-skin2.webp',w:'assets/exam/film-sono2.webp'};
const gearScenes={1:'v6',2:'l4',8:'p1',9:'p2',10:'p3',11:'m6',12:'v2',13:'m2',14:'m5'};
const scenePic=(id,cls='')=>{const n=id[1]-1;return `<i class="exam-pic ${cls}" style="background-image:url('${examSheets[id[0]]}');background-position:${n%3*50}% ${n>2?100:0}%"></i>`;};
function patientPic(){
  const cast=castOf(),kid=cast?.kid||kidFace(current(),caseId());
  return `<i class="exam-pic who" style="${kid?faceStyle(...kid):faceStyle(cast?.face??current().p,cast?.outfit||0)}"></i>`;
}
let bench=null;
const testName=k=>labFor(k)?.[1]||current().tests[k-6][0];
function manualCheck(k){
  if(has(k))return false;
  return k===4||k===5||(k===6||k===7||k>=100&&k<200)&&!paperwork.test(testName(k));
}
const checksOf=()=>current().examRows||examRows[caseId()];
function benchKit(k){
  if(k===4&&owns(1))return {title:'多参数监护仪 · 生命体征',icon:'heart',face:'monitor',steps:['血压测量'],help:['袖带、血氧夹和体温探头都接好了，按「血压测量」。']};
  if(k===4&&owns(gearNo.cuff))return {title:'电子血压计 · 生命体征',icon:'heart',face:'cuff',steps:['电源','开始'],help:['袖带绑在上臂，和心脏同高。先按电源。','请患者别说话、别动，按「开始」。']};
  if(k===4)return {title:'汞柱血压计 · 生命体征',icon:'heart',steps:['夹腋下体温计','绑紧袖带','放好听诊器','充气','缓慢放气','数一分钟脉搏','夹上血氧夹'],
    help:['患者静坐五分钟后，把体温计夹在腋下。','袖带绑在裸露的上臂，和心脏同高。','听诊器放在肘窝内侧，贴住肱动脉。','连按气囊，打到听不见脉搏音以后再高一点。','一点一点放气，记下脉搏音出现和消失的读数。','手指搭在手腕上，看着表数满一分钟。','夹住食指，等数值稳定后记录。']};
  // 电子听诊器：按一下，各处依次查完。
  const auto=k===5&&owns(7)?'开始':'',once=['按「开始」，结果会自动记录。'];
  const lung=k===5&&(listenIds.includes(caseId())||/肺部|双肺/.test(current().exam[0]));
  if(lung)return {title:(auto?'电子听诊器':'听诊器')+' · 双肺对照',icon:'exam',lungs:true,auto,steps:['左上','右上','左中','右中','左下','右下'],
    help:auto?once:Array.from({length:6},(_,i)=>i%2?'同一高度换到对侧，听完一次完整的呼吸，左右对照。':['从上往下听，先听左上。请他张口深呼吸。','往下移一格。','再往下，听肺底。'][i/2])};
  if(k===5)return {title:'专项查体 · '+current().exam[0],icon:'exam',auto,steps:checksOf().map(r=>r.split('|')[0]),found:checksOf().map(r=>r.split('|')[1]),help:auto?once:['点患者身上标出的位置，一处一处查，结果会自动记下来。']};
  const name=testName(k);
  if(gearTest.test(name)||owns(toolOf(name)))return labView.device(name,isBlood(k)&&state.visit.seen.some(isBlood));
  const steps=labKits.find(([test])=>test.test(name))[1];
  return {title:'检验台 · '+name,icon:'lab',steps,help:['点画面上标出的位置，按顺序做完。']};
}
// 结果逐项显示：还没做到的先留空位，窗口大小不变。
function benchFindings(k,kit,step){
  const all=step>=kit.steps.length;
  if(kit.found)return kit.found.map((f,i)=>[kit.steps[i],i<step?f:'']);
  if(k===4){const c=current();return [['血压',step>4||all?c.v[2]+' mmHg':''],['体温',all?c.v[0]+' ℃':''],['心率',step>5||all?c.v[1]+' 次/分':''],['血氧饱和度',all?c.v[3]+' %':'']];}
  return kit.lungs?checksOf().map(r=>{const [name,text]=r.split('|');return [name,all?text:''];}):[];
}
function workstation(k,fresh){
  if(fresh){clearTimeout(bench?.hit?.timer);bench={k,step:0,pump:0};}
  const kit=benchKit(k),{step}=bench,done=step>=kit.steps.length,rows=benchFindings(k,kit,step),view=scope.viewOf(k,kit,step);
  const pads=()=>kit.steps.map((t,i)=>`<button class="pad ${i<step?'done':''} ${i===step-1?'just':''}" data-do="sensor:${k*10+i}" ${i===step?'':'disabled'}>${(i<step?'✓ ':'')+t}</button>`).join('');
  const list=k>5?`<ol class="findings steps">${kit.steps.map((t,i)=>`<li class="${i<step?'':i===step?'now':'wait'}"><i aria-hidden="true">${i<step?'✓':i+1}</i><b>${t}</b></li>`).join('')}</ol>`:'';
  panel(icon(kit.icon)+kit.title,`<div class="town-strip">${patient()[0]}　用时约 ${minutesOf(k)} 分钟 <b>${Math.min(step+1,kit.steps.length)} / ${kit.steps.length}</b></div>
  <div class="check-row">${view?scope.html(k,kit,view,done):`<div class="device bench">${patientPic()}<div class="pads">${pads()}</div></div>`}${list}
  ${rows.length?`<ul class="findings ${k===4?'pair':''}">${rows.map(([name,text],i)=>`<li class="${text?'':'wait'} ${kit.found&&i===step?'now':''}"><b>${name}</b><span>${text||'—'}</span></li>`).join('')}</ul>`:''}</div>
  <p>${done?(rows.length?'检查做完了，结果也会记进病历。':'检查做完了，报告已经出来。'):kit.help[Math.min(step,kit.help.length-1)]}</p>`,'procedure',
  btn('benchDone',rows.length?'看完了 ›':'查看报告 ›','primary').replace('<button','<button'+(done?'':' disabled')),done?'benchDone':'close');
  if(view)scope.run(view);
}
const benchSound=(k,kit)=>play(stepSound(k===5&&!kit.lungs?kit.title+kit.steps[bench.step]:kit.steps[bench.step],kit.lungs));
// 点一下马上打勾。全部做完后停在结果上，按「看完了」才记录、拨时钟并关闭。
function runStep(k){
  benchSound(k,benchKit(k));
  bench.step++;
  workstation(k);refreshGuide();
}
// 按一下当前这一步，动作做完再到下一步。
function pressStep(k){
  const kit=benchKit(k),view=scope.viewOf(k,kit,bench.step);
  if(!view)return runStep(k);
  if(bench.hit)return;
  benchSound(k,kit);
  const after=()=>{
    if(++bench.pump>=view.pts.length){bench.pump=0;bench.step++;}
    workstation(k);if(!bench.pump)refreshGuide();
    if(kit.auto&&!benchReady())pressStep(k);
  };
  scope.press(view,after);
}
const benchReady=()=>!!bench&&bench.step>=benchKit(bench.k).steps.length;
function finishBench(){
  if(!benchReady()||state.phase!=='visit')return;
  const k=bench.k;bench=null;if(dialog.open)closePanel();
  act(k,true);refreshGuide();
  if(k===4&&coaching()&&!index())vitalsNote();
}
// 带教时，第一位患者量完体征，逐项说一句数字是什么意思。
function vitalsNote(){
  const [temp,pulse,bp,oxygen]=current().v,[high,low]=String(bp).split('/').map(Number),t=+temp;
  const rows=[
    ['体温',temp+' ℃','36 到 37.2 ℃',t<=37.2,t>=38?'发烧了。':'高了一点，是低热。','没有发烧。'],
    ['心率',pulse+' 次/分','60 到 100 次/分',pulse>=60&&pulse<=100,'要找找原因。','跳得不快也不慢。'],
    ['血压',bp+' mmHg','低于 140/90，不低于 90/60',high<140&&low<90&&high>=90&&low>=60,'要再量一次。','血压平稳。'],
    ['血氧',oxygen+'%','95% 以上',oxygen>=95,'偏低，要小心。','氧气够用，呼吸没有受影响。']
  ],odd=rows.filter(r=>!r[3]).map(r=>r[0]);
  panel(icon('heart')+'看看这几个数字',`<div class="vitals-list">${rows.map(([name,value,range,ok,off,fine])=>`<section class="${ok?'':'off'}"><b>${name}</b><strong>${value}</strong><p>${ok?fine:off}<small>正常：${range}</small></p></section>`).join('')}</div>
    <p>${odd.length?`只有${odd.join('、')}不在正常范围，其他都正常。`:'四项都正常。'}患者情况平稳，今天不用再加检查，可以写诊断了。</p>`,'vitals-note',btn('close','知道了 ›','primary'));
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
// 陆续来的人有三成是来体检或量血压的，其余是普通患者。
const checkupIds=[78,79];
function dropIn(){
  const last=id=>state.history.findLast(h=>h.id===id)?.day??-99;
  const ready=checkupIds.filter(id=>levelOpen(trackOf(id),levelAt(id))&&takes(trackOf(id))&&state.day-last(id)>5&&!state.line.some(x=>cases[x].p===cases[id].p)).sort((a,b)=>last(a)-last(b));
  return ready.length&&Math.random()<.3?ready[0]:drawCase(state.line);
}
function procedureRoute(op,id){
  if(examRoute(op,id))return true;
  const n=Number(id);
  switch(op){
    case 'sensor':{
      const k=Math.floor(n/10),i=n%10;
      if(!bench||bench.k!==k||i!==bench.step)break;
      pressStep(k);break;
    }
    case 'benchDone':if(performance.now()-panelAt>350)finishBench();break;
    case 'dial':if(state.phase==='visit')ambulance(n+1);break;
    case 'sendCar':{
      if(state.phase!=='visit')break;
      const v=state.visit;
      if(!v.locked){v.label='';v.draft='';}
      ambulanceRide(()=>{
        if(state.phase!=='visit'||state.visit!==v)return;
        state.now+=3;v.tx='urgent';v.med=null;sign();
      });break;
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
    case 'sideList':if(sideOpen()){sideMark=markRead($('clipboard').querySelector('.side-dsm'));sideMarkFor=number();sideRow=null;renderChart();}break;
    case 'sidePick':if(sideOpen()){sideRow=id.split('-').map(Number);renderChart();sideTop();returnRead($('clipboard').querySelector('.side-dsm'),sideMarkFor===number()?sideMark:null);}break;
    case 'sideFacts':if(sideOpen()){sideFactsOn=!sideFactsOn;renderChart();}break;
    case 'dsmTick':tickDsm(n);break;
    case 'ills':showIlls();break;
    case 'illTab':illTab=n;illPick=0;showIlls();break;
    case 'illPick':illPick=n;showIlls();break;
    case 'words':if(id!==undefined)wordTab=n;showWords();break;
    case 'findGo':openFound(id);break;
    case 'dsmItem':dsmPick=n;showDsm();break;
    case 'dsmOf':{const [a,b]=dsmFind(id);dsmTab=a;dsmPick=b;bookFrom='diagnose';showDsm();break;}
    default:return false;
  }return true;
}

const therapy=[
 ['补液休息，必要时评估退热镇痛，不常规使用抗菌药。','补液、镇痛，评估是否需要链球菌检测。','核实细菌感染与过敏史后按指南抗菌治疗。','评估血氧和严重度，疑细菌感染选抗菌治疗，重症急转。','减少过敏原暴露，可评估鼻用激素或第二代抗组胺药。','盐水冲洗、缓解鼻塞，按病程和严重度评估抗菌治疗。'],
 ['立即转急诊，在监护下控制血压并处理器官损害。','立即呼叫 120，监护转运，急诊评估再灌注治疗。','评估容量和心功能，专科调整药物，急性气促立即转诊。','排除心肺急症后相对休息、适当镇痛并逐步恢复。'],
 ['避免晚餐过晚和餐后平卧，评估抑酸治疗。','口服补液，重度脱水或血便尽快就医。','清醒能吞咽时补充快速糖并复测，意识异常禁喂食，立即急救。','查明病因，由内分泌科评估抗甲状腺药等治疗。'],
 ['评估安全和躁狂史，讨论心理治疗、抗抑郁治疗及复诊。','保障安全，急转精神专科评估心境稳定或抗精神病治疗。','认知行为治疗，必要时评估抗抑郁药及随访。','排除急症后安抚，训练呼吸调节，反复发作评估心理治疗。','支持性会谈、恢复规律作息，症状持续时转介。'],
 ['调整作息，减少咖啡因，处理诱因。好转后维持规律作息，不需要继续用助眠药。','首选失眠认知行为治疗，排查共病。','增加睡眠机会，减少熬夜，跟踪日间功能。','睡眠监测后评估气道正压通气等治疗。','减少咖啡因、改善休息，持续加重需复评。'],
 ['立即急诊转运，交接用药、脱水史，监测血锂与肾功能。','联系开方医生评估恢复或渐减方案，避免自行调整。','核对症状及风险，轻症支持处理并按期复诊。','监测体重、心率和睡眠，联系专科调整方案。','复查体重、血糖及血脂，由专科评估调整。','暂停驾驶，联系医生评估低镇静替代药物。','防跌倒，复测血压并复核药物，晕厥及时急救。','核对停用药物，专科监督下处理，抽搐或意识异常立即急救。'],[],[],[],[],[],[],[],[]
];
for(const [g,,,,,text] of extraDx)therapy[g].push(text);

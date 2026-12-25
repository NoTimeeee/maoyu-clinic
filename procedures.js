// 动手检查：体征、查体和化验都要一步步做完。买齐设备后自动完成。
const listenIds=[0,2,8,11,18];
// 病历、日记和量表不需要采样步骤。
const paperwork=/记录|日记|日志|核验|随身|既往|报告|量表|评估$|胃镜/;
const labKits=[
 [/呼气试验/,['核对空腹和用药','吹第一袋气','服下试剂，等 30 分钟','吹第二袋气']],
 [/肺功能（/,['示范用力吹气','吹第一次','吸入舒张剂','用药后再吹']],
 [/位置诱发/,['说明会短暂头晕','头转向一侧','快速躺下观察眼睛','坐起，换另一侧']],
 [/潜血/,['核对饮食和用药','取标本','滴入试剂','读取显色']],
 [/心电图/,['擦净皮肤','贴胸前导联','接肢体导联','静卧走纸']],
 [/抗原|拭子/,['核对姓名','采集拭子','滴入试剂','等待读线']],
 [/卧立位/,['平卧五分钟','卧位测量','扶患者起立','站立复测']],
 [/视力/,['站好距离','遮住一只眼','逐行辨认','换另一只眼']],
 [/荧光素/,['核对过敏史','滴入染色剂','蓝光下观察','冲洗干净']],
 [/音叉/,['敲响音叉','放在耳旁','贴住耳后','放在额头中央']],
 [/峰流速/,['示范吹气','吹第一次','吸入舒张剂','用药后再吹']],
 [/指尖|随机血糖/,['消毒指腹','采血','弃去首滴','试纸读数']],
 [/X 线/,['核对姓名和孕情','取下金属物品','摆好体位','曝光出片']],
 [/超声/,['说明并征得同意','涂耦合剂','逐区扫查','记录图像']],
 [/皮屑/,['酒精擦拭','刮取边缘皮屑','滴氢氧化钾','镜检']],
 [/分泌物/,['说明并请人陪同','取样','涂片','镜检']],
 [/便常规/,['核对姓名','取标本','涂片','镜检']],
 [/尿/,['核对姓名','交代留尿方法','试纸比色','离心镜检']],
 [/./,['核对姓名','扎止血带','静脉采血','混匀送检']]
];
const pumpGoal=4;
// 每一项在游戏里花多少分钟。抽血要等结果，同一管血加做别的项目只多几分钟。
const labTime=[[/呼气试验/,35],[/肺功能（/,20],[/位置诱发/,5],[/潜血/,10],[/视力|荧光素|音叉/,5],[/心电图/,8],[/抗原|拭子/,15],[/卧立位/,12],[/峰流速/,20],[/指尖|随机血糖/,3],[/X 线/,25],[/超声/,20],[/皮屑|分泌物|便常规/,15],[/尿/,10],[/./,20]];
const isBlood=k=>(k===6||k===7||k>=100&&k<200)&&!paperwork.test(testName(k))&&labTime.find(([t])=>t.test(testName(k)))[1]===20&&!/峰流速|超声/.test(testName(k));
function minutesOf(k){
  if(isAsk(k))return 2;
  if(k===3)return 2;
  if(k===4)return 6;
  if(k===5)return owns(7)?3:8;
  if(k>=200)return psyScales[scaleIds[k-200]].items.length>=9?10:5;
  if(k===6&&hasScale(caseId()))return psyScales[fixedSheets[caseId()][0]].items.length>=9?10:5;
  const name=testName(k);if(paperwork.test(name))return 3;
  const n=isBlood(k)&&state.visit.seen.some(isBlood)?5:labTime.find(([t])=>t.test(name))[1];
  return owns(2)?Math.ceil(n/2):n;
}
// 诊所 17:30 关门。来得及就能再看几位没预约的，过了点还有人就要付加班费。
const closing=1050,overtimePay=30,urgentLimit=30;
const elapsed=()=>state.now-(state.visit.began??state.now);
const canWalkIn=()=>!!state.day&&!practiceSave&&!state.legacy&&!state.goHome&&(state.walkins||0)<2&&state.now<=closing-45;
function walkIn(){
  panel(icon('people')+'门口还有人',`<p>现在 ${clock(state.now)}，离 17:30 关门还有 ${closing-state.now} 分钟。周岚探头进来：“外面有位没预约的，还看吗？”</p>`,'fund',btn('goHome','今天就到这儿','text-btn')+btn('walkIn','请进来 ›','primary'),'result');
}
let bench=null;
const testName=k=>labFor(k)?.[1]||current().tests[k-6][0];
function manualCheck(k){
  if(has(k))return false;
  if(k===4)return true;
  if(k===5)return !owns(7);
  return (k===6||k===7||k>=100&&k<200)&&!owns(2)&&!paperwork.test(testName(k));
}
const checksOf=()=>current().examRows||examRows[caseId()];
function benchKit(k){
  if(k===4)return {title:'测量台 · 生命体征',icon:'heart',pump:2,steps:['夹好体温计','绑紧袖带','充气','缓慢放气','夹上血氧夹'],
    help:['患者静坐休息后，把体温计夹在腋下。','袖带绑在裸露的上臂，和心脏同高。','连按气囊，把压力打到听不见脉搏音以上。','缓慢放气，听脉搏音出现和消失的读数。','夹住食指，等数值稳定后记录。']};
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
  if(k===4){const c=current();return [['血压',step>3?c.v[2]+' mmHg':''],['体温',all?c.v[0]+' ℃':''],['心率',all?c.v[1]+' 次/分':''],['血氧饱和度',all?c.v[3]+' %':'']];}
  return kit.lungs?checksOf().map(r=>{const [name,text]=r.split('|');return [name,all?text:''];}):[];
}
function workstation(k,fresh){
  if(fresh){bench={k,step:0,pump:0};}
  const kit=benchKit(k),{step,pump}=bench,at=kit.pump??-1,cuff=k===4&&step>=at&&step<=at+2,done=step>=kit.steps.length,rows=benchFindings(k,kit,step);
  const pads=kit.steps.map((t,i)=>`<button class="pad ${i<step?'done':''} ${i===step-1?'just':''}" data-do="sensor:${k*10+i}" ${i===step?'':'disabled'}>${i<step?'✓ ':''}${t}${i===at&&step===at?`<small>${pump} / ${pumpGoal}</small>`:''}</button>`).join('');
  const level=step===at?pump/pumpGoal:step>at?.35:0;
  panel(icon(kit.icon)+kit.title,`<div class="town-strip">${patient()[0]}　用时约 ${minutesOf(k)} 分钟 <b>${Math.min(step+1,kit.steps.length)} / ${kit.steps.length}</b></div>
  <div class="device ${kit.lungs?'lungs':'bench'}">${kit.lungs?'<svg viewBox="0 0 300 180"><path fill="#49687a" d="M119 5H181V22L244 40 275 89 230 111V178H70V111L25 89 56 40 119 22Z"/><path stroke="#f9ddae" stroke-width="7" fill="none" d="M150 27V68L110 112M150 68L190 112"/><path fill="#92c9bd" d="M140 55Q78 54 81 153L140 137ZM160 55Q222 54 219 153L160 137Z"/></svg>':''}${pads}
  ${k===4?`<div class="gauge ${cuff?'':'idle'}" aria-hidden="true"><i style="height:${Math.round(level*100)}%"></i><b>${step===at?pump*45:step>at?current().v[2].split('/')[0]:'0'}</b><small>mmHg</small></div>`:''}</div>
  ${rows.length?`<ul class="findings">${rows.map(([name,text])=>`<li class="${text?'':'wait'}"><b>${name}</b><span>${text||'—'}</span></li>`).join('')}</ul>`:''}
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
// Extra walk-ins have their own record and never count towards course completion.
const screenings=[
 ['叶芳','单位让带一张血压记录，我没有哪里不舒服。','118/76','无不适。记录结果，说明定期监测。',0],
 ['冯斌','最近家里量了好几回都偏高，今天想再测一下。','162/98','反复明显升高，当前无急症表现。尽快就医评估，带上家庭记录。',1],
 ['孙林','我想量个血压……现在胸口突然压得难受，还直冒冷汗。','196/120　·　突发胸痛、冷汗','胸痛伴冷汗是急症警报。立即呼叫 120，安排陪护和交接，不等待复测。',2],
 ['何琴','刚换了工作，想做个基础体检。最近睡得还不错。','122/78','本次基础检查未见明显异常，说明检查范围并归档。',0]
];
function checkIn(){
  const s=state.screen,[name,msg,bp,note,right]=screenings[s.id],urgent=right===2;
  const fee=s.choice===right?50:0;
  const methods=owns(1)||state.resupply===state.day-1;
  const measured=s.measured;
  const detail=`<div class="town-strip">${name}　·　${s.id===3?'基础体检':'血压测量'}<b>${partOfDay()}</b></div><p>“${msg}”</p>`+
  (measured?`<section class="meter"><small>血压　mmHg</small><h2>${bp}</h2>${s.id===3?'心率 74 次/分　·　血氧 98%　·　体温 36.5 ℃':''}</section>`:'')+
  (s.choice!=null?tipLine(fee?'处置妥当 · +¥50':'处置需要调整',note):urgent?'<p class="caution">出现急症信号可直接呼救，不要为了获得读数延误转运。</p>':'<p>本次无需处方。结合症状和读数，选择记录或转介。</p>');
  const buttons=s.choice!=null?btn('screenEnd','继续下午门诊','primary'):(!measured?btn('screenRead',methods?'自动测量':s.ready?'测量并记录':'安放袖带','option'):btn('screenPick:0','记录并随访','option')+btn('screenPick:1','转医院评估','option'))+btn('screenPick:2','呼叫 120','primary');
  panel(icon('heart')+'临时加号 · 健康检查',detail,'procedure',buttons,'');
  save();
}
function procedureRoute(op,id){
  if(examRoute(op,id))return true;
  const n=Number(id),s=state.screen;
  switch(op){
    case 'sensor':{
      const k=Math.floor(n/10),i=n%10;
      if(!bench||bench.k!==k||i!==bench.step)break;
      if(k===4&&i===benchKit(4).pump&&++bench.pump<pumpGoal){play('pump');workstation(k);break;}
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
    case 'walkIn':case 'goHome':{
      if(state.phase!=='result'||index()!==state.line.length-1||!canWalkIn())break;
      if(op==='goHome'){state.goHome=true;save();route('next');break;}
      const more=drawCase(state.line);state.line.push(more);state.cast.push(castFor(more));state.walkins=(state.walkins||0)+1;
      state.phase='visit';state.now+=5;state.visit=newVisit();resume();break;
    }
    case 'labs':if(state.phase==='visit'){menu='';showLabs(id===undefined?labTab:n);}break;
    case 'scale':if(state.phase==='visit')showScale(id);break;
    case 'scaleStart':sheetFor(id).ok=true;save();showScale(id);break;
    case 'scaleDone':submitScale(id);break;
    case 'spec':state.visit.spec=state.visit.spec===n?undefined:n;save();dxForm();break;
    case 'timeSpan':if(state.phase==='visit'){state.visit.span=state.visit.span===n?undefined:n;save();dxForm();}break;
    case 'dsm':if(id!==undefined){dsmTab=n;dsmPick=0;}else if(!dialog.classList.contains('book-modal'))bookFrom='';showDsm();break;
    case 'dsmLab':bookFrom='labs';dsmTab=1;dsmPick=0;showDsm();break;
    case 'dsmTick':tickDsm(n);break;
    case 'dsmItem':dsmPick=n;showDsm();break;
    case 'dsmOf':{const [a,b]=dsmFind(id);dsmTab=a;dsmPick=b;bookFrom='diagnose';showDsm();break;}
    case 'screenRead':
      if(!s||s.measured||s.choice!=null)return true;
      if(!s.ready&&!owns(1)&&state.resupply!==state.day-1)s.ready=true;
      else s.measured=true;
      checkIn();break;
    case 'screenPick':
      if(!s||s.choice!=null)return true;
      s.choice=n;checkIn();break;
    case 'screenEnd':
      if(!s||s.choice==null)return true;
      state.screenRecord=s;state.screen=null;resume();break;
    default:return false;
  }return true;
}

const therapy=[
 ['补液休息，必要时评估退热镇痛，不常规使用抗菌药。','补液、镇痛，评估是否需要链球菌检测。','核实细菌感染与过敏史后按指南抗菌治疗。','评估血氧和严重度，疑细菌感染选抗菌治疗，重症急转。','减少过敏原暴露，可评估鼻用激素或第二代抗组胺药。','盐水冲洗、缓解鼻塞，按病程和严重度评估抗菌治疗。'],
 ['维持有效方案，监测血压，定期复诊。','立即转急诊，在监护下控制血压并处理器官损害。','立即呼叫 120，监护转运，急诊评估再灌注治疗。','评估容量和心功能，专科调整药物，急性气促立即转诊。','排除心肺急症后相对休息、适当镇痛并逐步恢复。'],
 ['避免晚餐过晚和餐后平卧，评估抑酸治疗。','口服补液，重度脱水或血便尽快就医。','补液和观察，警惕药物中毒及神经异常。','清醒能吞咽时补充快速糖并复测，意识异常禁喂食，立即急救。','查明病因，由内分泌科评估抗甲状腺药等治疗。'],
 ['评估安全和躁狂史，讨论心理治疗、抗抑郁治疗及复诊。','复查依从性和安全性，联系专科调整治疗。','保障安全，急转精神专科评估心境稳定或抗精神病治疗。','评估冲动与危险性，尽快精神科干预，有危险立即急救。','认知行为治疗，必要时评估抗抑郁药及随访。','心理支持、减压与睡眠干预，观察功能变化。','排除急症后安抚，训练呼吸调节，反复发作评估心理治疗。','排除躯体急症，解释发作与安排随访。','支持性会谈、恢复规律作息，症状持续时转介。'],
 ['调整作息，减少咖啡因，处理诱因。','维持规律作息，记录睡眠，避免自行续用助眠药。','首选失眠认知行为治疗，排查共病。','评估安全及共病，转睡眠门诊开展认知行为治疗。','处理诱因，固定起床时间，减少刺激物。','睡眠行为干预，复评是否需要短期药物。','增加睡眠机会，减少熬夜，跟踪日间功能。','睡眠监测后评估气道正压通气等治疗。','减少咖啡因、改善休息，持续加重需复评。'],
 ['立即急诊转运，交接用药、脱水史，监测血锂与肾功能。','联系开方医生评估恢复或渐减方案，避免自行调整。','核对症状及风险，轻症支持处理并按期复诊。','监测体重、心率和睡眠，联系专科调整方案。','复查体重、血糖及血脂，由专科评估调整。','暂停驾驶，联系医生评估低镇静替代药物。','防跌倒，复测血压并复核药物，晕厥及时急救。','核对停用药物，专科监督下处理，抽搐或意识异常立即急救。'],[],[],[],[],[],[],[]
];
for(const [g,,,,,text] of extraDx)therapy[g].push(text);

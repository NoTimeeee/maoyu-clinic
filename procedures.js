// 动手检查：体征、查体和化验都要一步步做完。买齐设备后自动完成。
const listenIds=[0,2,8,11,18];
// 病历、日记和量表不需要采样步骤。
const paperwork=/记录|日记|日志|核验|随身|既往|报告|量表|评估|胃镜/;
const labKits=[
 [/心电图/,['擦净皮肤','贴胸前导联','接肢体导联','静卧走纸']],
 [/抗原|拭子/,['核对姓名','采集拭子','滴入试剂','等待读线']],
 [/指尖|血糖$/,['消毒指腹','采血','弃去首滴','试纸读数']],
 [/卧立位/,['平卧五分钟','卧位测量','扶患者起立','站立复测']],
 [/便常规/,['核对姓名','取标本','涂片','镜检']],
 [/./,['核对姓名','扎止血带','静脉采血','混匀送检']]
];
const pumpGoal=4;
let bench=null;
function manualCheck(k){
  if(has(k))return false;
  if(k===4)return true;
  if(k===5)return !owns(7);
  return k>=6&&!owns(2)&&!paperwork.test(current().tests[k-6][0]);
}
function benchKit(k){
  if(k===4)return {title:'测量台 · 生命体征',icon:'heart',steps:['夹好体温计','绑紧袖带','充气','缓慢放气','夹上血氧夹'],
    help:['患者静坐休息后，把体温计夹在腋下。','袖带绑在裸露的上臂，和心脏同高。','连按气囊，把压力打到听不见脉搏音以上。','缓慢放气，听脉搏音出现和消失的读数。','夹住食指，等数值稳定后记录。']};
  if(k===5&&listenIds.includes(caseId()))return {title:'听诊器 · 双肺对照',icon:'exam',lungs:true,steps:['左上','右上','左中','右中','左下','右下'],
    help:Array.from({length:6},(_,i)=>i%2?'同一高度换到对侧，左右对照着听。':['从上往下听，先听左上。','往下移一格。','再往下，听肺底。'][i/2])};
  if(k===5)return {title:'专项查体 · '+current().exam[0],icon:'exam',steps:examRows[caseId()].map(r=>r.split('|')[0]),found:examRows[caseId()].map(r=>r.split('|')[1]),help:['按顺序检查每一项，结果会记在右侧。']};
  const name=current().tests[k-6][0],steps=labKits.find(([test])=>test.test(name))[1];
  return {title:'检验台 · '+name,icon:'lab',steps,help:['先核对信息，再按顺序完成采样。']};
}
function workstation(k,fresh){
  if(fresh)bench={k,step:0,pump:0};
  const kit=benchKit(k),{step,pump}=bench,cuff=k===4&&step>=2&&step<=3;
  const pads=kit.steps.map((t,i)=>`<button class="pad ${i<step?'done':''}" data-do="sensor:${k*10+i}" ${i===step?'':'disabled'}>${i<step?'✓ ':''}${t}${k===4&&i===2&&step===2?`<small>${pump} / ${pumpGoal}</small>`:''}</button>`).join('');
  const level=step===2?pump/pumpGoal:step>2?.35:0;
  panel(icon(kit.icon)+kit.title,`<div class="town-strip">${patient()[0]} <b>${Math.min(step+1,kit.steps.length)} / ${kit.steps.length}</b></div>
  <div class="device ${kit.lungs?'lungs':'bench'}">${kit.lungs?'<svg viewBox="0 0 300 180"><path fill="#49687a" d="M119 5H181V22L244 40 275 89 230 111V178H70V111L25 89 56 40 119 22Z"/><path stroke="#f9ddae" stroke-width="7" fill="none" d="M150 27V68L110 112M150 68L190 112"/><path fill="#92c9bd" d="M140 55Q78 54 81 153L140 137ZM160 55Q222 54 219 153L160 137Z"/></svg>':''}${pads}
  ${k===4?`<div class="gauge ${cuff?'':'idle'}" aria-hidden="true"><i style="height:${Math.round(level*100)}%"></i><b>${step===2?[0,60,110,150,180][pump]:step>2?current().v[2].split('/')[0]:'0'}</b><small>mmHg</small></div>`:''}</div>
  ${kit.found&&step?`<ul class="findings">${kit.found.slice(0,step).map((f,i)=>`<li><b>${kit.steps[i]}</b>${f}</li>`).join('')}</ul>`:''}
  <p>${kit.help[Math.min(step,kit.help.length-1)]}</p>`,'procedure');
}
// 呼叫 120 不需要先写诊断，在接诊的任何时候都能用。
const callSteps=['报清地址','说明病情','安排陪护'];
function ambulance(step=0){
  const c=current(),v=state.visit;
  const lines=['“这里是猫鱼镇老街，猫鱼诊所，门口有绿十字招牌。”',`“${patient()[2]} 岁${patient()[1]}性，${c.main}。${has(4)?`血压 ${c.v[2]}，血氧 ${c.v[3]}%。`:'生命体征还没测。'}”`,'家属带好药盒和病历，周岚在门口接车。'];
  panel(icon('siren')+'呼叫 120',`${step?'':'<p>遇到胸痛、意识改变、呼吸困难、一侧无力等情况，不用等检查和诊断，直接呼叫。病情不急时呼叫会占用急救车。</p>'}
  <div class="device bench call">${callSteps.map((t,i)=>`<button class="pad ${i<step?'done':''}" data-do="dial:${i}" ${i===step?'':'disabled'}>${i<step?'✓ ':''}${t}</button>`).join('')}</div>
  ${step?`<div class="call-log">${lines.slice(0,step).map(l=>`<p>${l}</p>`).join('')}</div>`:''}
  ${v.locked?`<p>会一并交接你的诊断：<b>${v.label}</b></p>`:''}`,'procedure ambulance-panel',btn('close','先不叫','text-btn')+(step===3?btn('sendCar','救护车已出发 · 完成转诊','primary'):''));
}
const scales={
  3:['PHQ-9','兴趣下降 低落无望 睡眠改变 疲乏 食欲改变 自我否定 注意困难 迟缓或躁动 死亡或自伤念头',[3,3,3,2,2,2,1,1,0],'中重度','工作频繁出错，家人陪同就诊。'],
  5:['GAD-7','紧张不安 难以控制担忧 担忧过多 难以放松 坐立难安 易怒 害怕发生坏事',[3,3,3,2,1,2,1],'重度','担忧持续八个月，已经影响工作和睡眠。']
};
const scaleFor=()=>{const s=cases[caseId()].scale;return scales[caseId()]||[s[0],scales[s[0]==='PHQ-9'?3:5][1],...s.slice(1)];};
const hasScale=id=>!!(scales[id]||cases[id].scale);
function psych(step=0){
  const [name,labels,scores,band,impact]=scaleFor(),freq=['没有','有几天','超过一半天数','几乎每天'];
  const total=scores.reduce((a,b)=>a+b,0),phq=name==='PHQ-9';
  const heading=icon('folder')+name+' · '+(phq?'抑郁':'焦虑')+'症状筛查';
  const ranges=phq?'0–4 极少　5–9 轻度　10–14 中度　15–19 中重度　20–27 重度':'0–4 极少　5–9 轻度　10–14 中度　15–21 重度';
  const intro=`<h3>先征得 ${patient()[0]} 的同意</h3><p>在安静、私密的环境说明目的和保密边界。患者可以拒答或暂停。遇紧迫危险，优先保障安全并联系急救。</p>
  <div class="caution">“我们想了解过去两周您受这些问题困扰的频率，方便一起安排下一步。请按自己的感受选择，您愿意吗？”</div>
  <p>患者自评，你负责核对。不要诱导或代答，漏项先澄清。按频率逐项记 0–3 分，相加后结合功能受损、病史与安全访谈判断。</p>
  <small>中文条目摘要与虚构答卷，仅供带教。计分参考国内公开量表附录，所引地方标准各有适用范围，仅借用计分方法。详见设置。可退出，不影响继续问诊。</small>`;
  const sheet=`<div class="town-strip">近两周 · 患者自评 <b>${scores.length} 项已填</b></div><div class="scale-grid">${labels.split(' ').map((l,i)=>`<div>${i+1}. ${l}<strong>${freq[scores[i]]}　${scores[i]} 分</strong></div>`).join('')}</div><p>${impact}</p><small>${ranges}</small>`;
  const result=`<h3>${scores.join(' + ')} = ${total} / ${scores.length*3}</h3><p>症状处于${band}范围。${impact} 需要进一步评估，不能仅凭得分确诊或开药。</p>
  <div class="caution">${phq?'第 9 项为 0 也不能排除风险。非零须立即追问死亡或自伤想法、计划、意图及手段。':'了解担忧是否难以控制，排查躯体疾病和物质影响，主动询问自伤风险。'} 如有紧迫危险，安排陪护并启动急救。</div>
  <p>${has(caseId()===3?1:2)?'已询问安全情况，结合回答安排专科评估和随访。':'归档后，请在问诊中直接询问安全情况。'} 随访时用相同量表比较症状与功能变化。</p>`;
  panel(heading,step===0?intro:step===3?result:sheet+(step===2?'<p class="caution">再核对一次。逐项相加，分数只提示症状负担。</p>':'')+'<h3>哪份记录准确？</h3>','procedure psych',step===0?btn('psych:1','患者同意 · 查看答卷','primary'):step===3?btn('archiveScale',has(6)?'返回报告':'确认归档','primary'):btn('psych:2','依据总分直接确诊','option')+btn('psych:3',total+' 分 · '+band+'症状，继续评估','primary'));
}
// Extra walk-ins have their own record and never count towards course completion.
const screenings=[
 ['叶芳','单位让带一张血压记录，我没有哪里不舒服。','118/76　·　复测 116/74','无不适。记录两次结果，说明定期监测。',0],
 ['冯斌','最近家里量了好几回都偏高，今天想再测一下。','162/98　·　复测 160/96','反复明显升高，当前无急症表现。尽快就医评估，带上家庭记录。',1],
 ['孙林','我想量个血压……现在胸口突然压得难受，还直冒冷汗。','196/120　·　突发胸痛、冷汗','胸痛伴冷汗是急症警报。立即呼叫 120，安排陪护和交接，不等待复测。',2],
 ['何琴','刚换了工作，想做个基础体检。最近睡得还不错。','122/78　·　复测 120/76','本次基础检查未见明显异常，说明检查范围并归档。',0]
];
function checkIn(){
  const s=state.screen,[name,msg,bp,note,right]=screenings[s.id],urgent=right===2;
  const fee=s.choice===right?50:0;
  const methods=owns(1)||state.resupply===state.day-1;
  const measured=s.measured;
  const detail=`<div class="town-strip">${name}　·　${s.id===3?'基础体检':'血压测量'}<b>${partOfDay()}</b></div><p>“${msg}”</p>`+
  (measured?`<section class="meter"><small>血压　mmHg</small><h2>${bp}</h2>${s.id===3?'心率 74 次/分　·　血氧 98%　·　体温 36.5 ℃':''}</section>`:'')+
  (s.choice!=null?tipLine(fee?'处置妥当 · +¥50':'处置需要调整',note):urgent?'<p class="caution">出现急症信号可直接呼救，不要为了获得读数延误转运。</p>':'<p>本次无需处方。结合症状和读数，选择记录或转介。</p>');
  const buttons=s.choice!=null?btn('screenEnd','继续下午门诊','primary'):(!measured?btn('screenRead',methods?'自动测量':s.ready?'复测并记录':'静坐后安放袖带','option'):btn('screenPick:0','记录并随访','option')+btn('screenPick:1','转医院评估','option'))+btn('screenPick:2','呼叫 120','primary');
  panel(icon('heart')+'临时加号 · 健康检查',detail,'procedure',buttons,'');
  save();
}
function procedureRoute(op,id){
  const n=Number(id),s=state.screen;
  switch(op){
    case 'sensor':{
      const k=Math.floor(n/10),i=n%10;
      if(!bench||bench.k!==k||i!==bench.step)break;
      if(k===4&&i===2&&++bench.pump<pumpGoal){workstation(k);break;}
      bench.step++;
      if(bench.step<benchKit(k).steps.length)workstation(k);
      else{bench=null;closePanel();act(k);}
      break;
    }
    case 'dial':if(state.phase==='visit')ambulance(n+1);break;
    case 'sendCar':{
      if(state.phase!=='visit')break;
      const v=state.visit;
      if(!v.locked){v.label='';v.draft='';}
      v.tx='urgent';v.med=null;sign();break;
    }
    case 'psych':psych(n);break;
    case 'archiveScale':closePanel();act(6);break;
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
 ['立即急诊转运，交接用药、脱水史，监测血锂与肾功能。','联系开方医生评估恢复或渐减方案，避免自行调整。','核对症状及风险，轻症支持处理并按期复诊。','监测体重、心率和睡眠，联系专科调整方案。','复查体重、血糖及血脂，由专科评估调整。','暂停驾驶，联系医生评估低镇静替代药物。','防跌倒，复测血压并复核药物，晕厥及时急救。','核对停用药物，专科监督下处理，抽搐或意识异常立即急救。']
];
for(const [g,,,,,text] of extraDx)therapy[g].push(text);

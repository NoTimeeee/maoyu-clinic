// Practice management, course catalogue and diagnosis reference.
const fees=[0,180,420,760,880,360,380,440,460];
const equipment=[
 ['病案电子化','folder',480,'患者坐下前，既往病历已经调好。'],
 ['多参数监护仪','heart',640,'患者坐下就夹好，按一下「血压测量」，血压、心率、血氧和体温一起出来。',12],
 ['血球与生化分析仪','lab',960,'样本放进去，按「开始」，自动化验并打印报告。拭子、镜检也能少做几步。'],
 ['重点标记笔','pen',360,'在病历上把有效信息列成简短的要点，标出关键线索和异常体征。'],
 ['健康宣传栏','people',420,'门口立一块，诊室里挂一块，每月换一期。路过的人更容易进来看看。'],
 ['日间观察室','cross',3600,'每天多来 1 人，诊断正确时每例增加 ¥15 护理补贴。'],
 ['社区签约站','bag',1400,'接入镇卫生中心的随访服务，诊断正确时每例增加 ¥20 签约补贴。'],
 ['电子听诊器','exam',780,'滤掉杂音。听诊和专项查体按一下就依次查完，自动记录。'],
 ['裂隙灯与眼压计','exam',1100,'看清角膜和前房，量眼压。'],
 ['动态血压监测仪','heart',1200,'戴一天一夜，白天和夜里都自动量。',,1],
 ['动态心电监测仪','heart',1500,'戴一天一夜，抓住来去匆匆的心慌。',13,1],
 ['彩色超声诊断仪','lab',3400,'换下黑白 B 超，血管和肌腱也看得清，扫查自动出图。',,1],
 ['电子血压计','heart',320,'上臂式，绑好袖带按一下，血压和脉搏一起出来。'],
 ['十二导联心电图机','heart',680,'十二个导联同步记录，自动走纸。'],
 ['数字化 X 线机（DR）','lab',2400,'拍完直接在屏幕上看，不用暗室洗片。'],
 ['村广播和义诊通知','people',680,'大喇叭每周播一次，赶集日贴义诊通知，来的人更多。',4],
 ['抢救车与供氧设备','cross',1500,'氧气、急救药和简易呼吸器放在一辆车上，推过来就能用。急症处理的时限从 45 分钟放宽到 60 分钟。'],
 ['除颤仪（AED）','heart',2400,'心跳骤停时按语音提示除颤。等救护车的时候心里有底。',16],
 ['备用电源','gear',1800,'停电时自动接上，监护仪、心电图机和冷藏柜不断电。'],
 ['远程会诊系统','book',2800,'疑难的病例可以连线县医院的专科医生，一起看片子和心电图。',14],
 ['医用冷藏柜','pill',1200,'疫苗、胰岛素和试剂恒温保存，温度自动记录。']
];
const owns=i=>state.perks.includes(i);
const known=i=>state.unlocked.includes(i);
const money=n=>'¥'+n;
// 科目等级越高，这一科诊断正确的诊费越高。下标是等级，每例按接诊时的等级算。
const levelPay=[0,0,5,10,20,30],levelBonus=h=>levelPay[h.lv??levelOf(trackOf(h.id))];
const subsidy=()=>15*owns(5)+20*owns(6);
// 收入只看诊断是否正确，疑难病例另加。
const income=h=>h.income??(isRight(h)?tierFee[tierOf(h.id)-1]+subsidy()+levelBonus(h)+deepBonus(h.id):missFee)+feeSum(h,1)+feeSum(h,2);
const newDrugs={lithium:[2,3],lamotrigine:[2,3],quetiapine:[2,3],risperidone:[2,3],olanzapine:[2,3,4],aripiprazole:[2,3],aciclovir:[5],'hydrocortisone-for-skin':[5],clotrimazole:[5,7],colchicine:[6],nitrofurantoin:[7],'salbutamol-inhaler':[8],'paracetamol-for-children':[8],
 losartan:[1],enalapril:[1],indapamide:[1],atorvastatin:[1],levothyroxine:[1],tiotropium:[1],hydroxocobalamin:[1,4],'ferrous-fumarate':[1],
 cefalexin:[0],azithromycin:[0],oseltamivir:[0],loratadine:[0,4,5],'budesonide-nasal':[0],famotidine:[0],antacids:[0],'hp-quadruple':[0],macrogol:[0],lactulose:[0],ors:[0],
 'triamcinolone-oral':[0],chlorhexidine:[0],'levofloxacin-eye':[0],'tobramycin-eye':[0],'olopatadine-eye':[0],'bicarbonate-ear':[0],naproxen:[0,6,7],
 valaciclovir:[5],'mometasone-for-skin':[5],terbinafine:[5],calamine:[5],'sulfur-ointment':[5],'prednisolone-tablets-and-liquid':[6],fosfomycin:[7],fluconazole:[7],tamsulosin:[7],'budesonide-inhalers':[8],'ibuprofen-for-children':[8]};
const drugTracks=d=>newDrugs[d.id]||[drugTrack(d)];
const drugTrack=d=>newDrugs[d.id]?newDrugs[d.id][0]:d.group>=5?(['amlodipine','metformin','ferrous-sulfate','furosemide'].includes(d.id)?1:0):
  ['lorazepam'].includes(d.id)?4:d.group<=1?2:3;
const availableDrug=d=>!!d&&drugTracks(d).some(known);
const dxCourse=[
 [0,0,0,0,0,0],[1,1,1,1],[0,0,1,1],
 [2,2,2,2,2],[2,2,2,2,3],[3,3,4,3,4,4,1,3],[],[],[],[],[],[],[],[]
];
for(const [g,,course] of extraDx)dxCourse[g].push(course);
const dxTrack=new Map(dxGroups.flatMap((g,i)=>g[2].map((n,j)=>[n,dxCourse[i][j]])));
// 病名要等对应科目学过、经验够到那一档才出现。已经排进今天候诊的病例除外，免得旧存档写不出诊断。
// 病的难度，1 基础、2 复杂、3 疑难，决定诊费、声望和经验。没列出的都是 1。
const tierPlan=[
 [57,59,61,8,17,64,85, 5,22,46,48,82,83,23, 65,97,98,99,100,68,69,87,89,96, 7,53,54, 14,27, 32,70, 34,35,73,90, 74, 43,76],
 [18,62,63,91, 47,49,24,50,51, 6,21,66,67,92,95,103, 9,26,52, 28,77, 71, 36,94, 40, 44,75]
];
cases.forEach((c,i)=>{c.tier=tierPlan[1].includes(i)?3:tierPlan[0].includes(i)?2:1;});
// 病例在科目几级出现，下标是等级，1 到 5。没列出的都是 1 级：症状直接，最多做一项简单检查。
// 要做几项检查筛选、容易混淆或要紧的往后放。5 级时这一科的病全部开放。
const levelPlan=[,,
 [8,57,59,61, 19,20,69,88, 5,46,83, 7, 27, 70,102, 72,73, 74, 43, 24, 118, 104, 113,114, 125,128],
 [17,64,78,84,101, 86,87,89,96,98, 22,23, 9,54, 14, 32, 34,90, 76, 105,106, 115, 120,121,122,130],
 [18,62,85, 6,66,92,95,97,99,100, 49,131, 26,53, 77, 94, 75, 107,108,109, 110, 116, 124,126],
 [63,91, 21,67,103, 47,50,51, 52, 28, 71, 36, 40, 44, 117, 119, 123,127,129]
];
const planLv=(plan,x)=>Math.max(1,plan.findIndex(list=>list?.includes(x)));
const caseLevel=cases.map((_,i)=>planLv(levelPlan,i)),levelAt=id=>caseLevel[id]||1;
// 诊费和声望跟得上等级：1 级都按基础算，3 级至少算复杂，4 级起算疑难。
cases.forEach((c,i)=>{const lv=levelAt(i);c.tier=lv===1?1:lv===2?Math.min(2,c.tier):lv===3?Math.max(2,c.tier):3;});
// 有对应病例的病名跟着病例开放，其余写在这里。
const dxPlan=[,,'支气管哮喘、过敏性结膜炎、霰粒肿、口腔念珠菌病、细菌性鼻窦炎、尿路感染、场所恐怖症、睡眠呼吸暂停、戒断综合征、短暂性抽动障碍、脓疱疮、细菌性阴道病',
 '突发性耳聋、眼眶蜂窝织炎、肠梗阻、高血压急症、心力衰竭、惊恐发作、疾病焦虑障碍、轻度认知障碍、蜂窝织炎、跟腱断裂、化脓性关节炎',
 '颈椎病、急性应激障碍、短暂精神病性障碍、特定学习障碍、语言发育迟缓、腰椎间盘突出、急性阑尾炎','产后情绪低落、妄想障碍、糖尿病周围神经病变'].map(s=>s.split('、'));
const dxLevel=new Map(diagnoses.map(n=>{const own=cases.flatMap((c,i)=>(lookup(c.dx[0])||c.dx[0])===n?[levelAt(i)]:[]);return [n,own.length?Math.min(...own):planLv(dxPlan,n)];}));
// 两种诊断只差病程，要放在一起看，按较早的一级同时开放。对应的病例不提前。
for(const pair of [['精神分裂症','精神分裂症样障碍']]){const lv=Math.min(...pair.map(n=>dxLevel.get(n)));pair.forEach(n=>dxLevel.set(n,lv));}
const levelOpen=(i,lv)=>known(i)&&lv<=levelOf(i);
const availableDx=n=>(gearDx[n]==null||owns(gearDx[n]))&&levelOpen(dxTrack.get(n),dxLevel.get(n))||(state.line||[]).some(id=>(lookup(cases[id].dx[0])||cases[id].dx[0])===n);
const visibleDrug=d=>availableDrug(d)||(['result','archive'].includes(bookFrom)&&selected===d.id);
const details=[
 ['流涕、咽痛、轻咳常一起出现。','以咽痛为主，询问发热与吞咽情况。','关注发热、扁桃体渗出和颈部压痛。仅凭外观难确定病原。','发热、咳嗽伴气促时需要考虑肺部感染。','鼻眼痒、阵发喷嚏、清涕常与接触诱因有关。','鼻塞、面部压痛，需要了解病程是否迁延或先好转又加重。'],
 ['血压明显升高伴急性器官损害时需紧急评估。','持续胸部压迫感、放射痛、冷汗都是警报。','活动后气促、平卧困难及下肢水肿值得关注。','疼痛可随局部活动或按压变化，仍须先排查急症。'],
 ['餐后和平卧时反酸、烧心较典型。','突发呕吐、腹泻，询问饮食接触史和脱水情况。','出汗、心悸、手抖或意识变化时需及时核实血糖。','心悸、多汗、体重下降可能与甲状腺功能异常有关。'],
 ['持续低落或兴趣减退，伴睡眠、精力及日常功能改变。','睡眠需求减少，精力异常旺盛，伴夸大、冲动或危险行为。','长期对多个方面过度担心，难以控制，影响日常功能。','突发强烈恐惧伴心悸、胸闷等，先排查躯体急症。只发作过一次不能判定为惊恐障碍，要了解是否反复。','症状与近期压力事件紧密相关，需要了解持续时间和功能。'],
 ['近期难以入睡、容易醒，白天疲倦，常有明确诱因。复诊时对比睡眠日记和白天功能，看有没有好转。','睡眠困难反复持续，影响白天功能，核实睡眠机会。','作息压缩了可睡时间，需区分有机会却睡不着。','响亮打鼾、睡眠中呼吸暂停及白天困倦是重要线索。','细微手抖可能受紧张或咖啡因影响，需排除药物影响。'],
 ['用锂期间出现粗大震颤、步态不稳或言语含糊需紧急评估。','减量或漏药后短时间内出现眩晕、恶心或触电感。','开始服药后出现恶心等不适，询问耐受性与情绪变化。','对照用药时间与食欲下降、失眠、心率和体重变化。','跟踪体重、腰围、血糖和血脂的变化。','服药后困倦，特别关注骑车、驾驶与操作机器。','用药后头晕、站起不适，核对药物和血压变化。','突然减量或停药后出现新症状，须核对用药时间线。'],[],[],[],[],[],[],[],[]
];
for(const [g,,,,text] of extraDx)details[g].push(text);
const checks=['对照病程、接触史和咽肺检查。呼吸或吞咽困难需紧急评估。','核实胸痛、气促和神经系统表现。疑似急症时立即转诊，不等待常规检查。','询问进食、活动与症状的关系。胸痛、黑便或意识异常需及时评估。','询问既往情绪高涨、自伤想法、物质使用和日常功能。有迫切危险应紧急评估。','核对睡眠日记、夜间呼吸、日间精力以及用药和饮酒情况。','核对新药、漏药、合用药及症状先后。出现意识或协调异常时紧急评估。',
 '问清皮疹出现时间、单个持续多久、分布和接触物。高热、紫色瘀点或口唇肿胀要紧急评估。','问清受伤经过和能否负重。发热、无力、会阴麻木或排尿困难要紧急评估。','确认末次月经和妊娠可能，询问发热、腰痛和出血。剧烈腹痛伴头晕按急症处理。','看精神、进食和尿量。嗜睡、颈部发硬、呼吸费力或压不褪色的皮疹立即呼叫 120。',
 '问闯入的念头或创伤经历、回避、每天占用的时间和持续时间。直接询问安全。','问清总病程、心境发作、物质使用和躯体疾病。命令性幻听、戒断抽搐或迫切危险要紧急评估。','核对起病年龄、出现的场合和持续时间。进食障碍同时查电解质和心电图。','先把该问的问全、该查的查到。没有不适、检查正常，或反应和处境相称、生活照常，才下正常的结论。'];
function dxDescription(name){
  const i=dxGroups.findIndex(g=>g[2].includes(name)),j=dxGroups[i][2].indexOf(name);
  return '<small>'+dxGroups[i][0]+'</small><h3>'+name+'</h3><p>'+details[i][j]+'</p><b>问诊与鉴别</b><p>'+(dxChecks[name]||checks[i])+'</p>'+(dxTime[name]?'<b>时长标准</b><p>'+dxTime[name][0]+'</p>':'')+(testFor(name)?'<b>靠什么确认</b><p>'+testFor(name)+'</p>':'')+'<b>治疗与处置</b>'+wayChips(name)+remedyChips(name)+'<p>'+therapy[i][j]+'</p>'+(known(2)&&dsmFind(name)?btn('dsmOf:'+name,'查看精神诊断条件 ›','text-btn'):'');
}
// 午休已经取消。旧存档停在午休时，直接接着看下一位。
function lunch(){
  // 旧午间存档有时只记录了已看完的患者，按正常交班逻辑等到下一位入队。
  if(today().length>=state.line.length){
    state.phase='result';
    if(!letIn(true))return storyAfterClinic();
  }
  state.phase='visit';state.visit=newVisit();resume();
}
const marked=k=>owns(3)&&current().key.includes(k);
function endDay(){
  const rows=today(),right=rows.filter(isRight).length,perfect=right===rows.length&&!rows.some(h=>h.danger),play=state.phase!=='summary';
  const talk=state.lastTale?.day===calendarDay()?state.lastTale:null;
  if(play){
    state.reward=rows.reduce((sum,h)=>sum+income(h),0)+rollStreak(perfect)+(talk?.fee||0)+(state.extra?.day===state.day?state.extra.sum:0)-(state.spent?.day===state.day?state.spent.sum:0);
    delete state.food; // 旧版按天扣款的账单只保留到下一次结算。
    const rank=fameRank();
    state.streak=practiceSave?0:addFame(fameStreak());
    state.cash=Math.max(0,state.cash+state.reward);if(!practiceSave)keepLedger();
    state.rankUp=fameRank()>(state.rank??rank)?fameRank():0;state.rank=fameRank();sendAway();state.phase='summary';save();renderHud();
  }
  const line=(name,note,sum)=>`<div class="bill-line"><span><strong>${name}</strong><small>${note}</small></span><b>${sum}</b></div>`;
  const gains=tracks.map((t,i)=>[i,rows.filter(h=>trackOf(h.id)===i).reduce((sum,h)=>sum+(h.xp||0),0)+(talk?.track===i?talk.xp||0:0)]).filter(([,n])=>n);
  settlement({play,total:state.reward,balance:state.cash,rows:[
    ...rows.map(h=>btn('past:'+state.history.indexOf(h),`<span><strong>${recordPatient(h)[0]}</strong>　${caseView(h.id,h.mods).dx[0]}<small>${patientWord(h)}</small></span><b>${isRight(h)?'✓':'✗'}　${h.income!=null?money(h.income):''}</b>`,'past')),
    ...(talk?.fee?[line('傍晚来访 · '+(isMain(talk.key)?stories[talk.key][1]:neighbours[stories[talk.key][0]][0]),talk.right?'诊断正确':'诊断有出入','+¥'+talk.fee)]:[]),
    ...(state.extra?.day===state.day?[line(state.extra.name,state.extra.note,'+¥'+state.extra.sum)]:[]),
    ...(state.spent?.day===state.day?[line(state.spent.name,'诊所出的钱'+(state.spent.fame?`，声望 +${state.spent.fame}`:''),'−¥'+state.spent.sum)]:[]),
    ...(state.away!=null?[line('转去县医院',gearAway[state.away][0]+'，诊所没有'+gearAway[state.away][1],'未接诊')]:[]),
    ...(state.missed?[line('没轮到',`17:00 关门，${state.missed} 人改天再来`,'未接诊')]:[]),
    ...(state.food&&state.cat?[line('猫粮',state.cat.name+'今天的口粮','−¥'+state.food)]:[]),
    ...(perfect?[line('全部诊断正确',state.hot>1?`连续 ${state.hot} 天`:'今日 '+rows.length+' 例','+¥'+(state.bonus||40))]:[])],
    notes:`<p>接诊 ${rows.length} 人　诊断正确 ${right} 人　声望 ${state.points}${state.streak?'（+1）':''}${rows.some(h=>h.gear?.length)?`　检测费 ¥${rows.reduce((s,h)=>s+feeSum(h,1),0)}　诊断奖励 ¥${rows.reduce((s,h)=>s+feeSum(h,2),0)}`:''}</p>${gains.length?'<div class="xp-list">'+gains.map(([i,n])=>xpBar(i,'　+'+n)).join('')+'</div>':''}${state.rankUp?tipLine('声望 · '+fameRanks[state.rankUp][1],fameRanks[state.rankUp][2]):''}${practiceSave?'':annual()}
    ${state.converted?'<p>旧版学分已按每分 ¥130 转入余额。</p>':''}`,
    foot:practiceSave?btn('exitPractice','结束练习，回到首页','primary'):btn('career','经营诊所','primary')});
}
const closed=()=>state.phase==='summary';
const canStudy=i=>closed()&&!known(i)&&!needsOf(i).length&&state.cash>=fees[i];
function career(tab=null){
  if(!closed())return;
  if(tab==null)return officeScene(null);
  const total=tracks.filter((_,i)=>mastered(i)).length;
  let body='';
  if(tab===0){
    const t=dateOf(),next=dateOf(calendarDay()+1);
    body=`<div class="week">${[1,2,3,4,5].map(d=>{const f=festivalOn(next.month,d);return `<div class="${d===next.d?'tomorrow':d<next.d?'gone':''}"><b>第${cn(d)}天</b><small>${reviewOn(next.month,d)||(d===next.d?'明天':f?f.name:'')}</small></div>`;}).join('')}<span>${cn(next.month)}月</span></div>
    ${reviewLine()}${fameBar()}${focusRows()}
    ${btn('shift','开诊 · 迎接第'+cn(next.d)+'天 ›','primary open-day')}`;
    if(!known(1)&&!known(2))body+=tipLine('镇上的来信',needsOf(1).length?'全科经验到 60，就可以去「进修书架」学新课。':'可以去「进修书架」学新课了。');
  }else if(tab===1){
    body='<div class="shop-list books">'+tracks.map((t,i)=>{
      const needs=needsOf(i);
      const unlock=known(i)?'已学习':needs.length?'需要'+needs.map(([p,n])=>tracks[p].name+'经验 '+xpOf(p)+'/'+n).join('、'):state.cash<fees[i]?'还差 ¥'+(fees[i]-state.cash):'学费 ¥'+fees[i]+'　考核分 +'+courseScore;
      return `<article class="${known(i)?'read':needs.length?'shut':''}">${icon(t.icon)}<div><b>${t.name}</b>　<small>${unlock}</small><p>${t.topic}</p>${known(i)?xpBar(i):''}<small>${t.ids.length} 种病例 · ${diagnoses.filter(n=>dxTrack.get(n)===i).length} 项诊断 · ${drugs.filter(d=>drugTracks(d).includes(i)).length} 种药</small></div>
        ${known(i)?riseBtn(i)+deepBtn(i)+btn('lesson:'+i,'复习','option'):canStudy(i)?btn('learn:'+i,'上课并考试','option'):''}</article>`;
    }).join('')+'</div>';
  }else if(tab===2){
    body=shelfPage();
  }else{
    body=ledgerPages();
  }
  officeScene(tab,body);
}
function shop(i,buy){
  const item=equipment[i];if(!closed()||!item||owns(i)||state.cash<item[2]||item[4]!=null&&!owns(item[4])||item[5]!=null&&!known(item[5]))return;
  const [name,img,cost,desc]=item;
  if(!buy)return panel(icon(img)+name,`${gearScenes[i]?`<div class="gear-shot">${scenePic(gearScenes[i])}</div>`:''}<p>${desc}</p><p>花费 ¥${cost}。${i===4&&state.chair!==false?'门口那把旧椅子有些挡着宣传栏，可以留着，也可以一起拆掉。':''}</p>${payNote(cost)}`,'fund',i===4&&state.chair!==false?btn('buy:'+i,'购置，旧椅子留着','option')+btn('buyClear:'+i,'购置，拆掉旧椅子','option'):btn('buy:'+i,'确认购置','primary'),'office:2');
  state.cash-=cost;state.perks.push(i);if(gearAway[i])(state.gearDue??=[]).push(i);save();if(delivery())return;career(2);if(gearAway[i])showGear(i);
}

function coursePages(i){
  const t=tracks[i],meds=drugs.filter(d=>drugTracks(d).includes(i));
  const pages=t.lessons.map(([title,copy])=>[title,'课堂笔记','<p>'+copy+'</p>']);
  t.ids.filter(id=>tierOf(id)<3).slice(0,4).forEach(id=>{
    const c=cases[id];
    pages.push([c.dx[0],'病例研读',`<blockquote>${c.say}</blockquote>${c.key.length?'<h3>重点线索</h3>':''}${c.key.map(k=>'<p><b>'+actions(c)[k][0]+'</b>　'+actions(c)[k][1]+'</p>').join('')}<div class="mentor"><span>${c.why}</span></div>`]);
  });
  for(let j=0;j<meds.length;j+=2)pages.push(['药物与随访','药物研读',meds.slice(j,j+2).map(d=>`<article><b>${d.cn} · ${d.en}</b><p>${d.type}　${d.use}</p><p>${d.guide}</p><small>${d.risk}</small></article>`).join('')]);
  return pages;
}
function training(i,from,step){
  const t=tracks[i],pages=coursePages(i),last=step===pages.length-1,[title,subtitle,html]=pages[step];
  const exit=from==='help'?'settings':'office:1';
  panel(icon(t.icon)+t.name+' · '+subtitle,`<div class="lesson-index">${t.topic}<b>${step+1} / ${pages.length}</b></div>
  <div class="progress">${pages.map((_,j)=>'<i class="'+(j<=step?'filled':'')+'"></i>').join('')}</div>
  <h3>${title}</h3>${html}${from==='learn'?'<small>考过以后付 ¥'+fees[i]+'</small>':''}`,'lesson seminar',
    (step?btn('prevLesson','上一步','text-btn'):'')+btn(last?'finishLesson':'nextLesson',last?(from==='learn'?'参加考试 ›':'完成复习'):'下一步','primary'),exit);
  dialog.querySelector('.inner').scrollTop=0;
}
function review(h,archived){
  const c=caseView(h.id,h.mods),v=h.v,applied=v.tx==='rx'?v.med:v.tx;
  const legacy=h.points.length===4,labels=legacy?['诊断','处置','指导','线索']:['诊断','处置',h.fast&&!c.probes?'时效':'线索'];
  const free=h.points.length===2,max=legacy?[25,35,15,25]:free?[45,55]:[35,40,25],right=isRight(h),track=trackOf(h.id);
  const gaps=h.fast&&!c.probes?[]:c.key.filter(k=>!learned(c,k,v.seen));
  const bars=h.points.map((p,i)=>i===0?`<div class="${right?'hit':'miss'}"><small>诊断</small><b>${right?'✓ 正确':'✗ 有出入'}</b></div>`:`<div><small>${labels[i]}</small><b>${p} / ${max[i]}</b><progress max="${max[i]}" value="${p}"></progress></div>`).join('')+(free&&(h.fast&&!c.probes||c.key.length)?`<div class="${h.full?'hit':''}"><small>${labels[2]}</small><b>${h.fast&&!c.probes?(h.delay?'延误':'及时'):c.key.length-gaps.length+' / '+c.key.length}${h.extra?`　经验 +${h.extra}`:''}</b></div>`:'');
  const notes=[h.danger?(c.probes?'有需要立即转急诊的情况，没有处理，经验大幅减少。':'这是急症，需要立即呼叫 120。处置延误，经验大幅减少。'):'',h.delay?`从坐下到叫救护车用了 ${h.took??'较长'} 分钟。急症超过 ${urgentLimit()} 分钟，或者先做了不必要的检查，都算延误。`:'',h.unsafe?'处方核对遗漏了'+[...[3,...needAsk(c)].filter(k=>!v.seen.includes(k)).map(k=>actions(c)[k][0]),h.needLabs].filter(Boolean).join('、'):'',!h.points[0]?'对照下方依据，重新判断病名。':'',!h.points[1]?'处置不符合本例，复习可选方案。':''].filter(Boolean);
  panel(icon('folder')+(archived?'病历回顾':'接诊复盘'),`<div class="receipt"><div><b>${recordPatient(h)[0]}　·　${c.dx[0]}</b><p>声望 ${addSign(h.delta)}　${h.income!=null?'本例收入 ¥'+h.income:''}</p></div>${h.xp!=null?`<strong>+${h.xp} <small>经验</small></strong>`:`<strong>${h.score} <small>/ 100</small></strong>`}</div>
  ${h.xp!=null&&!archived?`<div class="xp-list">${xpBar(track)}</div>${h.up?`<div class="level-up">${icon('star')}<b>${tracks[track].name}升到 ${h.up} 级${state.ups?.at(-1)?.fame?`　声望 +${state.ups.at(-1).fame}`:''}</b></div>`:''}${riseDue(track)?`<div class="level-up">${icon('star')}<b>${tracks[track].name}经验满了，今晚可以去专科研修</b></div>`:''}`:''}
  <div class="scores">${bars}</div>
  <div class="compare-record"><section><small>你的记录</small><h3>${renameDx(v.label)||c.dx[v.dx]||'诊断待查'}</h3>${applied==='urgent'?'呼叫 120':planName(applied)||'待查'}</section><section><small>参考判断 · 可选方案</small><h3>${c.dx[0]}</h3>${c.tx.map(planName).join(' / ')}</section></div>
  ${h.gear?.length?`<p class="fee-note"><b>检测收入　</b>${(h.gear||[]).map(([g,a,b])=>equipment[g][0]+[a&&' ¥'+a,b&&' 奖励 ¥'+b].filter(Boolean).join(' +')).join('，')}</p>`:''}
  ${notes.length?'<div class="caution"><b>下次注意</b><p>'+notes.join('</p><p>')+'</p></div>':tipLine('本例完成',h.fast&&!c.probes?'及时呼叫了 120。':gaps.length?'诊断和处置都正确。':'诊断和处置都正确，关键线索也问全了。')}
  ${gaps.length?`<p><b>还可以了解　</b>${gaps.map(k=>actions(c)[k][0].replace(/？$/,'')).join('、')}</p>`:''}
  ${hiddenReview(h,c)}<h3>解析</h3><p>${c.why}</p>
  <p><b>随访与交代　</b>${c.advice}</p>${strayReview(h,c)}${timeReview(h,c)}${specReview(h,c)}${scaleReview(h)}
  ${v.tx==='rx'&&!h.points[1]&&medicine(applied)?'<div class="caution">'+medicine(applied).cn+'　'+medicine(applied).risk+'</div>':''}
  <div class="related">${[...new Set([(h.mods?.variant==null||!variants[h.id]?.[h.mods.variant]?.tx||c.tx.includes(c.drug))&&c.drug,v.tx==='rx'&&v.med].filter(Boolean))].map(id=>btn('read:'+id,icon('pill')+medicine(id).cn+' 用药指导','text-btn')).join('')}</div>`,'result review',archived?'':btn('next',index()===state.line.length-1?moreToday()?'等下一位':(!practiceSave&&storyDue()?([65,73,76,79].includes(storyDue())?'查看来信与电话':'傍晚来访'):'晚间结算'):closingDue()?'关门':'接诊下一位','primary'),archived?'queue':'');
}


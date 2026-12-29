// 各科经验、混合排班，以及诊断对应的用药提示。
// 诊断决定声望和收入（声望的算法在 fame.js）；处置影响经验；线索不齐不扣，问全了略有加成。
// 首班三位：普通感冒、过敏性鼻炎、急性胃肠炎。
const firstLine=()=>[0,4,16];
// 每科升到 1 至 5 级要的经验。全科、慢病、精神心理的病例多，要的经验也多，其余科目少一些。
const xpSteps=i=>i?i<3?[0,55,140,250,390]:[0,40,95,175,270]:[0,70,170,310,480];
const xpBase=[20,30,40];
// 进修新科目要先在这些科目里攒够经验：[科目, 经验]
const courseNeeds=[[],[[0,60]],[[0,60]],[[2,80]],[[1,80],[3,80]],[[0,60]],[[0,60]],[[0,60]],[[0,80]]];
const xpOf=i=>state.xp?.[i]||0;
// 升到 3 级是自动的。3 级和 4 级经验攒满以后会停住，付费专科研修才能升 4 级、5 级。state.caps 记每科最高能到几级。
const freeLevel=3,topLevel=5;
const rawLevel=i=>xpSteps(i).filter(n=>xpOf(i)>=n).length;
function capOf(i){
  // 旧存档按现有经验算，已经攒够的不用补交研修费。
  if(!state.caps||state.capV!==5){state.caps=tracks.map((_,k)=>Math.max(freeLevel,rawLevel(k)));state.capV=5;}
  return state.caps[i]||freeLevel;
}
const levelOf=i=>Math.min(rawLevel(i),capOf(i));
const riseDue=i=>known(i)&&!practiceSave&&levelOf(i)>=freeLevel&&levelOf(i)<topLevel&&xpOf(i)>=xpSteps(i)[levelOf(i)];
// 看诊的变化和主线的进度分三段：1、2 级是入门，3、4 级是熟练，5 级是精通。
const stageOf=i=>[1,1,1,2,2,3][levelOf(i)];
// 同一种病的各种来法几级出现：换个说法的 1 级就有，用药要避开或病名不同的 2 级，禁忌更隐蔽的 3 级，藏着隐情的 4 级，最难的 5 级。
const variantLevel=v=>v?.scenario?1:v?.lv===3?5:v?.lv===2?(v.probe?4:3):!v||v.look&&!v.dx?1:2;
const tierOf=id=>cases[id].tier;
const needAsk=c=>c.need||(mustAsk(c.source??cases.indexOf(c))?[1,2]:[]);
const isRight=h=>h.right??!!(h.points[0]||h.fast);
function gainXp(i,n){
  const open=openNow(),before=levelOf(i),top=xpSteps(i)[capOf(i)]??Infinity;
  state.xp??=[];state.xp[i]=Math.max(xpOf(i),Math.min(top,xpOf(i)+n));
  const now=levelOf(i);
  for(let lv=before+1;lv<=now;lv++)noteUp(i,lv,open);
  return now>before?now:0;
}
function noteUp(i,lv,open){
  const fame=addFame(fameUp[lv]||0);
  (state.ups??=[]).push({track:i,lv,fame,...levelNews(i,lv,open)});
}
function riseUp(i){
  const open=openNow(),lv=levelOf(i)+1;
  capOf(i);state.caps[i]=lv;noteUp(i,lv,open);
}
// 旧存档没有经验，按以往接诊折算一次。
function backfillXp(){
  if(state.xp)return;
  // 旧存档停在剧情中间时，从这一段的开头重新开始，因为看诊环节是新加的。
  if(state.tale)state.tale={key:state.tale.key,day:state.tale.day,pos:0,lines:[],script:3};
  state.xp=tracks.map((t,i)=>state.history.filter(h=>t.ids.includes(h.id)).reduce((sum,h)=>sum+Math.round(xpBase[(cases[h.id].tier||1)-1]*h.score/100),0));
  delete state.caps;
}
// 旧存档按老的 80、220 点升级。换成新的经验条时，等级和这一级里的进度都不变。
function migrateXp(s){
  if(!s||s.xpV===2)return;
  s.xpV=2;const old=[0,80,220],steps=i=>i?i<3?[0,140,390]:[0,95,270]:[0,170,480];
  s.xp=(s.xp||[]).map((n,i)=>{
    n=n||0;const to=steps(i),lv=old.filter(x=>n>=x).length;
    return lv===3?to[2]+n-old[2]:Math.min(to[lv]-1,Math.round(to[lv-1]+(n-old[lv-1])/(old[lv]-old[lv-1])*(to[lv]-to[lv-1])));
  });
}
function xpBar(i,extra=''){
  const n=xpOf(i),lv=levelOf(i),to=xpSteps(i)[lv];
  return `<div class="xp" title="${tracks[i].name}经验 ${n}"><span>${icon(tracks[i].icon)}${tracks[i].name}</span><em class="lv${lv}">${lv} 级</em><i><b style="width:${to?Math.min(100,Math.round(100*n/to)):100}%"></b></i><small>${riseDue(i)?'已满，待研修':to?n+' / '+to:n+' · 已精通'}${extra}</small></div>`;
}
const needsOf=i=>courseNeeds[i].filter(([t,n])=>xpOf(t)<n);

// 查体或检查已经看得清楚的事，不用再问一遍也算了解了：病例编号 → { 问题编号: [能看出来的检查] }。
const shownBy={29:{1:[5]},30:{1:[5]},32:{1:[5]},33:{1:[5],2:[5]},35:{1:[5],2:[5]},37:{1:[5]},39:{0:[5]},41:{0:[5],1:[5]},43:{1:[5]},56:{0:[5]},57:{0:[5],1:[5,6]},58:{0:[5],1:[5]},62:{1:[5]},64:{1:[5]},69:{1:[5]},70:{0:[5]},71:{0:[5],1:[5]},73:{0:[5],2:[5]},75:{0:[5],1:[5]},84:{1:[5],2:[5]},85:{1:[5],2:[5]},87:{0:[6],1:[6]},89:{0:[5]},90:{1:[5]},92:{1:[5]},93:{1:[5]},94:{1:[5]},102:{1:[5]},31:{0:[5]},115:{0:[5]},118:{0:[5]}};
const learned=(c,k,seen)=>seen.includes(k)||(shownBy[c.source??cases.indexOf(c)]?.[k]||[]).some(x=>seen.includes(x));

// 抽一位患者：已学科目的病例都可能来。没见过、很久没见的更容易抽到。
// 基础病症来得多一些。精神心理和精神科用药算作一类，同一天不扎堆。
// 本来就够不上诊断的几个病例少来一些，见 variety.js 的 calmOdds。
const calmPull=()=>[.08,.23,.32,.65,.85][levelOf(2)-1]??.4;
const mindCase=id=>[2,3].includes(trackOf(id))||[12,13,14].includes(id);
// 明天接哪些科：state.picks 为空时都接。只接几科时，这几科的患者变多，但总人数会少，
// 总人数按选中科目所占比例的 0.4 次方减少（fame.js 的 crowdMean）。这两天刚看过的病不来，免得天天遇到同一种。
// 等级越高的科目，上门的患者越多。
const levelPull=i=>1+.15*(levelOf(i)-1);
// 全科基础一直接诊，旧存档停掉的也算接。
const picksOf=()=>state.picks?.length?[...new Set([0,...state.picks])].filter(known):[];
const takes=i=>!picksOf().length||picksOf().includes(i);
function takeShare(){
  if(!picksOf().length)return 1;
  const pull=i=>tracks[i].ids.filter(id=>levelOpen(i,levelAt(id))&&gearReady(id)).length*(i===0?1.4:[2,3].includes(i)?.75:1)*levelPull(i),open=tracks.map((_,i)=>i).filter(known),sum=list=>list.reduce((s,i)=>s+pull(i),0);
  return Math.max(.05,Math.min(1,sum(open.filter(takes))/Math.max(1,sum(open))));
}
function drawCase(line){
  const last=new Map(),faces=new Set(line.map(id=>cases[id].p));state.history.forEach(h=>last.set(h.id,h.day));
  const all=tracks.flatMap((t,i)=>known(i)?t.ids.map(id=>{
    const gap=last.has(id)?state.day-last.get(id):99,fresh=gap>=99?6:Math.min(4,.02+gap*gap/12);
    // 不让同一天挤满同一科。全科基础刚开始只来容易分辨的病。
    const same=line.filter(x=>trackOf(x)===i||mindCase(x)&&mindCase(id)).length;
    return [id,(levelOpen(i,levelAt(id))&&gearReady(id)?fresh:0)*levelPull(i)*(i===0?1.4:mindCase(id)?.75:1)*(cases[id].dx[0]===noDisorder?calmPull():1)*gearPull(id)*seasonPull(id)*famePull(tierOf(id))/(1+(i===0?1.4:2)*same)];
  }):[]).filter(([id,w])=>w>0&&!line.includes(id));
  const own=all.filter(([id])=>takes(trackOf(id))),rested=picksOf().length?own.filter(([id])=>!(state.day-last.get(id)<2)):own;
  // 选中的科目今天没有新的病可来时，不再来人。开门的第一位总要有。
  const pool=rested.length||line.length?rested:own.length?own:all;
  // 优先避免同日、相邻两次接诊重复同一诊断，科目太小时逐层放宽。
  const seenDx=new Set([...line.map(id=>cases[id].dx[0]),...state.history.slice(-2).map(h=>caseView(h.id,h.mods).dx[0])]);
  const varied=pool.filter(([id])=>!seenDx.has(cases[id].dx[0]));
  const candidates=varied.length?varied:pool,apart=candidates.filter(([id])=>!faces.has(cases[id].p)),list=apart.length?apart:candidates;
  let roll=Math.random()*list.reduce((s,[,w])=>s+w,0);
  return (list.find(([,w])=>(roll-=w)<=0)||list[0])?.[0];
}
function dayPlan(){
  if(!state.day)return firstLine().slice(0,3);
  const line=[],first=gearFirst();if(first!=null&&takes(trackOf(first)))line.push(first);
  // 开门时只有第一位在等，其余的人按 state.drops 的时间陆续来。
  if(!line.length){const id=drawCase(line);if(id!=null)line.push(id);}
  return line;
}
// 12:00 开诊，17:00 关门。问诊、检查和写病历都会让时钟往前走。
const partOfDay=()=>state.now<720?'上午':state.now<1080?'下午':'晚间';
// 病案电子化会在患者坐下前把既往病历调好。
function newVisit(){
  const v=emptyVisit();
  if(owns(0))v.seen.push(3);
  if(state.resupply!=null&&state.resupply===state.day-1)v.seen.push(4);
  v.began=state.now;
  v.seen.forEach(k=>v.stamps[k]=state.now);v.ready=v.seen.slice();
  return v;
}

// 同一病例可以有几种都对的处置。这里在各病例原有 tx 之后补上同样合适的药；tx 第一项仍是入科考试的参考答案，不改顺序。
// 自带 tx 的变体（过敏、出血、合用药冲突等）不受影响。
const moreTx={3:['venlafaxine'],4:['loratadine','budesonide-nasal'],5:['venlafaxine'],8:['famotidine','antacids'],15:['loratadine'],16:['ors'],17:['cefalexin'],20:['ferrous-fumarate'],28:['hydroxocobalamin'],
 29:['loratadine'],30:['mometasone-for-skin'],31:['terbinafine'],32:['valaciclovir'],33:['naproxen'],34:['prednisolone-tablets-and-liquid'],37:['fosfomycin'],38:['naproxen'],39:['fluconazole'],
 41:['ibuprofen-for-children'],42:['ibuprofen-for-children'],43:['budesonide-inhalers'],46:['escitalopram'],47:['venlafaxine'],48:['venlafaxine'],55:['naproxen'],56:['triamcinolone-oral','chlorhexidine'],57:['levofloxacin-eye','tobramycin-eye'],
 59:['macrogol','lactulose'],60:['oseltamivir'],61:['bicarbonate-ear'],62:['ibuprofen-for-adults'],63:['hp-quadruple'],65:['losartan'],68:['levothyroxine'],69:['tiotropium'],70:['sulfur-ointment'],71:['calamine'],74:['tamsulosin'],
 79:['losartan','enalapril','indapamide'],101:['ors']};
for(const id in moreTx)cases[id].tx.push(...moreTx[id].filter(x=>!cases[id].tx.includes(x)));
// 诊断详情里的「处置方式」，和开处置时的选项同名：V 联系专科，C 非药物，R 开药，U 呼叫 120。后面是例外情况。新增诊断都要登记，并和病例的 tx 一致。
const ways={V:'review',C:'care',R:'rx',U:'urgent'};
const disposal={
 '2 型糖尿病':['R'],
 '白大衣高血压':['C'],
 '产后情绪低落':['CV','满 2 周仍不好转，或有自伤、伤害孩子的想法时，按急症处理'],
 '肠梗阻':['U'],
 '场所恐怖症':['VCR'],
 '持续性抑郁障碍':['VCR'],
 '川崎病':['VU','当天住院'],
 '传染性单核细胞增多症':['CR','左上腹剧痛时呼叫 120'],
 '创伤后应激障碍':['VCR'],
 '带状疱疹':['R','累及眼部时联系专科'],
 '单纯疱疹':['CR'],
 '睡眠不足':['C'],
 经前期烦躁障碍:['VCR'],躯体症状障碍:['VC'],疾病焦虑障碍:['VC'],边缘型人格障碍:['V'],孤独症谱系障碍:['V'],抽动秽语综合征:['V'],短暂性抽动障碍:['CV'],特定学习障碍:['V'],语言发育迟缓:['V'],阿尔茨海默病:['V'],轻度认知障碍:['V'],
 '单纯性热性惊厥':['V','首次发作当天到医院，抽搐超过 5 分钟或醒不过来时呼叫 120'],
 '低钾血症':['VU','当天到医院补钾'],
 '低血糖':['C','意识不清时呼叫 120'],
 '耵聍栓塞':['CR'],
 '冻疮':['C'],
 '短期失眠':['C'],
 '短暂精神病性障碍':['V'],
 '儿童哮喘':['RV','说话费力、口唇发紫时呼叫 120'],
 '肺结核':['V','转当地结核病定点医疗机构'],
 '肺炎':['U','血氧低、呼吸快、意识混乱或高龄体弱时'],
 '蜂窝织炎':['R','迅速扩散或寒战时呼叫 120'],
 '高血压':['RV','初次确诊的评估后开始用药，已经达标的续用原来的药'],
 '高血压急症':['U'],
 '跟腱断裂':['V'],
 '功能性便秘':['CR'],
 '广泛性焦虑障碍':['CVR'],
 '过敏性鼻炎':['RC'],
 '过敏性结膜炎':['RC'],
 '化脓性关节炎':['U'],
 '踝部骨折':['V'],
 '踝关节扭伤':['CR'],
 '急性膀胱炎':['R','肾功能明显减退时不用呋喃妥因，可用单剂磷霉素或联系专科。妊娠或发热腰痛时联系专科'],
 '急性闭角型青光眼':['U'],
 '急性阑尾炎':['U'],
 '急性肾盂肾炎':['VU','当天转诊'],
 '急性胃肠炎':['CR','重度脱水或血便时到医院'],
 '急性细菌性扁桃体炎':['R','青霉素过敏时改开大环内酯类'],
 '急性荨麻疹':['R','口唇肿胀或呼吸困难时呼叫 120'],
 '急性咽炎':['CR'],
 '急性腰肌扭伤':['CR'],
 '急性应激障碍':['VC'],
 '急性支气管炎':['C'],
 '急性中耳炎':['RC'],
 '甲状腺功能减退':['VR','老人和冠心病患者先联系内分泌科'],
 '甲状腺功能亢进':['V','内分泌科查明病因并用药'],
 '肩袖损伤':['V','骨科或康复科'],
 '肩周炎':['CVR'],
 '健康检查未见异常':['C'],
 '降压药过量':['V','由开方医生减量'],
 '角膜异物':['V','眼科取出'],
 '接触性皮炎':['CR'],
 '疥疮':['VR','同住的人一起治疗'],
 '紧张性头痛':['RC'],
 '惊恐发作':['CV'],
 '惊恐障碍':['VCR'],
 '精神分裂症':['V'],
 '精神分裂症样障碍':['V'],
 '颈椎病':['CR','手脚无力或走路不稳时联系专科'],
 '酒精使用障碍':['V','停酒后大汗、发抖、看见不存在的东西或抽搐时呼叫 120'],
 '抗组胺药相关嗜睡':['CVR'],
 '口腔溃疡':['CR','超过 3 周不愈时联系专科'],
 '口腔念珠菌病':['V'],
 '生理性震颤':['C'],
 '良性阵发性位置性眩晕':['C','在诊所做手法复位'],
 '流行性感冒':['RC'],
 '麦粒肿':['CR'],
 '慢性失眠':['CV'],
 '慢性阻塞性肺疾病':['VR','突然加重或口唇发紫时呼叫 120'],
 '玫瑰糠疹':['CR'],
 '尿路感染':['R','发热腰痛时联系专科'],
 '脓疱疮':['C'],
 '偏头痛':['RC'],
 '普通感冒':['CR'],
 '前列腺增生':['VCR','完全尿不出时呼叫 120'],
 '强迫症':['VR'],
 '缺铁性贫血':['R','查到失血原因要处理时（长期服布洛芬、月经过多、便潜血阳性），改为联系专科'],
 '桡骨远端骨折':['V','先用夹板固定，再转骨科'],
 '支气管哮喘':['RV','说话不成句、血氧低于 92% 时呼叫 120'],
 '脑梗死恢复期':['RV','出现新的无力或言语不清时呼叫 120'],
 '脑卒中后吞咽障碍':['V'],
 '桡骨茎突狭窄性腱鞘炎':['CV','外用双氯芬酸也可以'],
 '桡骨远端骨骺损伤':['V','先用夹板固定，5 天内到骨科复查'],
 '功能性腹痛':['C','出现危险信号时转诊'],
 '三度房室传导阻滞':['U'],
 '社交焦虑障碍':['CVR'],
 '神经性贪食':['VU','低钾或心电图异常时当天到急诊'],
 '神经性厌食':['V','心率过慢、晕厥或电解质严重异常时呼叫 120'],
 '肾结石':['V','发热或无尿时呼叫 120'],
 '湿疹':['RC'],
 '室性早搏':['C','数量多、晕厥或有心脏病时联系专科'],
 '适应障碍':['CV','有自杀想法或打算时呼叫 120'],
 '手足口病':['CR','嗜睡、易惊、持续高热时呼叫 120'],
 '双相Ⅰ型障碍（躁狂发作）':['U'],
 '双相Ⅱ型障碍（抑郁发作）':['V'],
 '水痘':['CR'],
 '睡眠呼吸暂停':['V'],
 '糖尿病周围神经病变':['V'],
 '体癣':['R'],
 '痛风性关节炎':['R','有合用药冲突或肝肾功能差时，改为联系专科'],
 '突发性耳聋':['V','当天转耳鼻喉科'],
 '外耳道炎':['C'],
 '外阴阴道念珠菌病':['R'],
 '腕管综合征':['CV'],
 '妄想障碍':['V'],
 '未见精神障碍':['C'],
 '胃食管反流':['RC'],
 '稳定型心绞痛':['V','休息时发作或超过 15 分钟时呼叫 120'],
 '膝骨关节炎':['CR'],
 '细菌性鼻窦炎':['RC'],
 '细菌性结膜炎':['CR','眼痛或视力下降时联系专科'],
 '细菌性阴道病':['V'],
 '下肢深静脉血栓':['VU','当天到医院'],
 '霰粒肿':['C','长期不消时联系专科'],
 '消化性溃疡':['VR','黑便、呕血或头晕心慌时呼叫 120'],
 '心房颤动':['V','心内科评估抗凝，胸痛、晕厥或气促时呼叫 120'],
 '心力衰竭':['V','突然喘不上气、躺不平时呼叫 120'],
 '猩红热':['V'],
 '胸壁肌肉拉伤':['CR'],
 '眼眶蜂窝织炎':['U'],
 '腰椎间盘突出':['CR','腿无力或大小便异常时呼叫 120'],
 '腰椎压缩性骨折':['V','骨科评估，腿无力或排尿困难时呼叫 120'],
 '戒断综合征':['V','抽搐或意识异常时呼叫 120'],
 '药物相关低血压':['V','由原处方医生调整'],
 '药物相关咳嗽':['VR','换成沙坦类等其他降压药，或交给原处方医生换药'],
 '药物相关血压升高':['CV','停用可疑药物后复测'],
 '夜间高血压':['V','先查睡眠呼吸暂停等原因'],
 '疑似 5-羟色胺综合征':['U'],
 '疑似肠套叠':['U'],
 '疑似短暂性脑缺血发作':['U','症状消失了也一样'],
 '疑似肺栓塞':['U'],
 '疑似急性冠脉综合征':['U'],
 '疑似抗精神病药代谢不良反应':['V','由原处方医生调整，不在诊所换药'],
 '疑似抗抑郁药停药反应':['V','由原处方医生决定恢复或渐减，不在诊所补开'],
 '疑似锂中毒':['U'],
 '疑似马尾综合征':['U'],
 '疑似脑膜炎':['U'],
 '疑似舍曲林初期不良反应':['VCR','烦躁不安或出现自杀想法时呼叫 120'],
 '疑似他汀相关肌肉不良反应':['VU','当天查肌酸激酶和肾功能'],
 '疑似维生素 B12 缺乏':['VR','同时查明病因'],
 '疑似兴奋剂相关不良反应':['V','由专科调整剂量或剂型'],
 '疑似一氧化碳中毒':['U'],
 '盆腔炎':['VU','当天转妇科'],
 '疑似卵巢囊肿蒂扭转':['U'],
 '疑似睾丸扭转':['U'],
 '急性喉炎':['V','安静时也有喉鸣、吸气凹陷或口唇发紫时呼叫 120'],
 '过敏性紫癜':['V','剧烈腹痛、便血时呼叫 120'],
 '疑似抗精神病药所致静坐不能':['V','当天联系原处方医生，有自伤想法时按急症处理'],
 '疑似抗精神病药恶性综合征':['U'],
 '疑似异位妊娠':['U'],
 '银屑病':['V'],
 '隐匿性高血压':['C'],
 '幼儿急疹':['C','还在发热、不舒服时可用儿童退热药'],
 '原发性痛经':['RC'],
 '阵发性室上性心动过速':['V','正在发作且胸痛、晕厥或久不停止时呼叫 120'],
 '中暑（热衰竭）':['CR','意识不清或 40 ℃ 以上时呼叫 120'],
 '重性抑郁障碍':['VRC','产后发作时联系专科，哺乳期用药选舍曲林。有自杀想法或打算时呼叫 120'],
 '注意缺陷多动障碍':['V'],
 '子宫内膜异位症':['V'],
 '自发性气胸':['VU','当天到医院']
};
function wayChips(name){
  const [way,note]=disposal[name]||[];if(!way)return '';
  return `<div class="remedy"><b>处置方式</b><div>${[...way].map(k=>k==='U'?`<span class="chip call">${icon('siren')}呼叫 120</span>`:`<span class="chip outside">${plans[ways[k]]}</span>`).join('')}</div>${way.length>1?'<small>以上任选一项。</small>':''}${note?`<small>${note}。</small>`:''}</div>`;
}
// 诊断详情里的「用药与护理」。写药品编号的必须是病例认可的药，其余写成文字。写药品编号会显示成药名并能直接翻到手册；* 开头是需转诊或手册外的治疗。
const remedies={
 '紧张性头痛':['paracetamol-for-adults','ibuprofen-for-adults','naproxen','-溃疡史、哮喘史者不用布洛芬和萘普生','-止痛药每周不超过两三天'],'偏头痛':['ibuprofen-for-adults','paracetamol-for-adults','naproxen'],'口腔溃疡':['triamcinolone-oral','chlorhexidine','-不需要抗生素'],'单纯疱疹':['aciclovir','valaciclovir'],口腔念珠菌病:['*局部抗真菌药'],'细菌性结膜炎':['levofloxacin-eye','tobramycin-eye','-多数可自愈'],'过敏性结膜炎':['cetirizine','loratadine','olopatadine-eye'],急性闭角型青光眼:['120','*眼科急诊降眼压'],麦粒肿:['*热敷','paracetamol-for-adults','ibuprofen-for-adults','-不挤不挑'],霰粒肿:['*热敷'],眼眶蜂窝织炎:['120','*静脉抗菌药'],'耵聍栓塞':['bicarbonate-ear','*橄榄油滴耳','-不用棉签掏'],突发性耳聋:['*尽快耳鼻喉科治疗'],'功能性便秘':['macrogol','lactulose','-先调整饮食'],肠梗阻:['120','-禁食'],
 '中暑（热衰竭）':['ors','*降温','-退烧药没有用','-意识不清或 40 ℃ 以上呼叫 120'],冻疮:['*保暖、保持干燥','-不需要抗生素'],疑似一氧化碳中毒:['120','*吸氧'],
 普通感冒:['paracetamol-for-adults','ibuprofen-for-adults','-已吃复方感冒药的，不再加对乙酰氨基酚','-不需要抗生素'],急性咽炎:['paracetamol-for-adults','ibuprofen-for-adults'],
 '急性细菌性扁桃体炎':['amoxicillin','cefalexin','-青霉素过敏者改用克拉霉素或阿奇霉素','-发热疼痛可配对乙酰氨基酚'],肺炎:['120','*住院抗感染治疗','-轻症才考虑门诊口服阿莫西林'],
 '过敏性鼻炎':['cetirizine','loratadine','budesonide-nasal'],细菌性鼻窦炎:['amoxicillin','*盐水冲洗'],'流行性感冒':['paracetamol-for-adults','ibuprofen-for-adults','oseltamivir'],
 肺结核:['*定点医疗机构规范抗结核治疗','-不在诊所先试用抗生素'],自发性气胸:['*当天到医院吸氧或抽气','-治好前不坐飞机'],桡骨远端骨折:['*夹板固定后转骨科','-疼痛可配对乙酰氨基酚'],腰椎压缩性骨折:['*骨科评估，治疗骨质疏松','-疼痛可配对乙酰氨基酚','-不推拿'],三度房室传导阻滞:['120','*起搏治疗','-停用减慢心率的药'],稳定型心绞痛:['*心内科评估冠脉','-控制血压和血脂，戒烟'],低钾血症:['*心电监护下补钾','-停用不需要的利尿剂'],隐匿性高血压:['-先戒烟、减盐、规律作息','*按风险评估降压药'],夜间高血压:['*睡眠监测，先治病因','-睡前不饮酒'],降压药过量:['*联系开方医生减量','-停掉重复的药'],
 角膜异物:['*眼科取出异物','-不自己用棉签擦'],白大衣高血压:['-先不用降压药','*每年复查动态血压'],阵发性室上性心动过速:['*心内科评估用药或消融'],室性早搏:['-少量单个早搏不需要用药'],下肢深静脉血栓:['*当天抗凝治疗','-不按摩患肢'],
 健康检查未见异常:['-不需要用药'],未见精神障碍:['-不需要用药','*解释和随访'],
 高血压:['amlodipine','losartan','enalapril','indapamide','*减盐、限酒、控制体重','-已经达标的维持原方案，不自行停药'],高血压急症:['120','*静脉降压药'],疑似急性冠脉综合征:['120','*急诊抗栓与再灌注'],
 心力衰竭:['furosemide','*专科调整用药'],胸壁肌肉拉伤:['diclofenac','paracetamol-for-adults'],药物相关血压升高:['-停用布洛芬等止痛药','-原降压药不变'],
 '胃食管反流':['omeprazole','famotidine','antacids'],'急性胃肠炎':['ors','-多数不用抗生素'],低血糖:['*葡萄糖或含糖饮料','-意识不清时呼叫 120'],
 甲状腺功能亢进:['*抗甲状腺药（内分泌科）','-不按焦虑用药'],'2 型糖尿病':['metformin'],'缺铁性贫血':['ferrous-sulfate','ferrous-fumarate','-两种铁剂选一种'],'疑似维生素 B12 缺乏':['hydroxocobalamin','-二甲双胍不自行停'],
 尿路感染:['*按尿检选择抗菌药'],
 '重性抑郁障碍':['sertraline','fluoxetine','escitalopram','mirtazapine','venlafaxine','*心理治疗'],'双相Ⅰ型障碍（躁狂发作）':['120','*心境稳定剂（专科）'],
 '广泛性焦虑障碍':['escitalopram','sertraline','venlafaxine','*认知行为治疗'],惊恐发作:['-先不用药','*呼吸训练'],'适应障碍':['-先不用药','*支持性会谈'],
 惊恐障碍:['sertraline','escitalopram','*认知行为治疗'],'双相Ⅱ型障碍（抑郁发作）':['*由精神专科选药','-避免单用抗抑郁药'],
 短期失眠:['-先不用药','*调整作息'],慢性失眠:['*失眠认知行为治疗'],
 睡眠不足:['-不需要用药'],睡眠呼吸暂停:['*气道正压通气','-避免镇静催眠药'],生理性震颤:['-不需要用药'],
 疑似短暂性脑缺血发作:['120','*医院评估抗栓与控压'],颈椎病:['diclofenac','*颈部锻炼'],糖尿病周围神经病变:['metformin','*足部护理'],
 疑似锂中毒:['120','-立即停用碳酸锂与布洛芬'],疑似抗抑郁药停药反应:['-由原处方医生决定恢复或渐减'],疑似舍曲林初期不良反应:['sertraline','-轻症继续服用并随访'],
 疑似兴奋剂相关不良反应:['-由专科调整剂型'],疑似抗精神病药代谢不良反应:['-由专科评估，不自行停药'],'抗组胺药相关嗜睡':['loratadine','-暂停西替利嗪'],
 '急性荨麻疹':['cetirizine','loratadine','-口唇肿胀或呼吸困难呼叫 120'],'湿疹':['hydrocortisone-for-skin','mometasone-for-skin','*保湿剂'],'体癣':['clotrimazole','terbinafine','-停用激素药膏'],'带状疱疹':['aciclovir','valaciclovir','-止痛可配对乙酰氨基酚'],接触性皮炎:['hydrocortisone-for-skin','-去除接触物'],脓疱疮:['*外用抗菌药'],银屑病:['*外用药与光疗（皮肤科）'],蜂窝织炎:['*口服抗菌药'],
 '踝关节扭伤':['ibuprofen-for-adults','diclofenac','paracetamol-for-adults','naproxen','-溃疡史、哮喘史者只用对乙酰氨基酚'],踝部骨折:['*制动并转骨科'],跟腱断裂:['*制动并转骨科'],'痛风性关节炎':['colchicine','prednisolone-tablets-and-liquid','-先核对肝肾功能和合用药，克拉霉素不能同用'],化脓性关节炎:['120','*静脉抗菌药'],腕管综合征:['*夜间腕部支具'],急性腰肌扭伤:['diclofenac','ibuprofen-for-adults'],腰椎间盘突出:['paracetamol-for-adults','*康复锻炼'],疑似马尾综合征:['120'],
 '急性膀胱炎':['nitrofurantoin','fosfomycin','-肾功能明显减退者不用呋喃妥因'],急性肾盂肾炎:['*口服或静脉抗菌药'],肾结石:['*镇痛','*影像检查'],'前列腺增生':['tamsulosin'],'原发性痛经':['ibuprofen-for-adults','paracetamol-for-adults','naproxen','-溃疡史、哮喘史者不用布洛芬和萘普生','*热敷'],子宫内膜异位症:['-疼痛时可短期用布洛芬','*妇科激素治疗'],'外阴阴道念珠菌病':['clotrimazole','fluconazole','-克霉唑用阴道制剂，怀孕时不用氟康唑'],细菌性阴道病:['*抗厌氧菌药'],疑似异位妊娠:['120'],急性阑尾炎:['120','-禁食'],功能性腹痛:['*腹痛日记','*规律作息，照常上学','-不常规用抗菌药'],桡骨远端骨骺损伤:['*夹板固定并转骨科'],支气管哮喘:['budesonide-inhalers','salbutamol-inhaler','-布地奈德每天用，沙丁胺醇只在喘的时候用'],脑梗死恢复期:['*抗血小板药','*他汀','amlodipine','*康复训练'],脑卒中后吞咽障碍:['*吞咽评估与训练','-不喝稀汤'],桡骨茎突狭窄性腱鞘炎:['diclofenac','*拇指支具'],
 '手足口病':['paracetamol-for-children','ibuprofen-for-children','*补液'],水痘:['paracetamol-for-children','-不用布洛芬和阿司匹林'],'幼儿急疹':['*补液、观察','-热退疹出后不需要用药','-发热不适时可用儿童退热药'],'急性中耳炎':['paracetamol-for-children','ibuprofen-for-children','-多数先观察，不急用抗生素'],外耳道炎:['*滴耳液'],'儿童哮喘':['budesonide-inhalers','-另备沙丁胺醇应急'],急性支气管炎:['-多数不用抗生素'],单纯性热性惊厥:['-侧卧，计时，不往嘴里塞东西'],疑似脑膜炎:['120'],
 '强迫症':['sertraline','fluoxetine','escitalopram','*暴露与反应预防'],'创伤后应激障碍':['venlafaxine','*创伤聚焦的心理治疗','sertraline','-尽量不用镇静药'],急性应激障碍:['*创伤聚焦的短程治疗'],'社交焦虑障碍':['venlafaxine','*认知行为治疗','sertraline','escitalopram'],场所恐怖症:['*逐级暴露','sertraline'],持续性抑郁障碍:['*心理治疗','sertraline','escitalopram','fluoxetine'],产后情绪低落:['-先不用药','*休息与家人支持'],
 精神分裂症样障碍:['*抗精神病药（专科启动）'],精神分裂症:['*抗精神病药（专科启动）'],短暂精神病性障碍:['*专科评估'],妄想障碍:['*专科评估'],酒精使用障碍:['*医疗监督下戒酒','-不自行突然停酒','-避免酒精与镇静药同用'],注意缺陷多动障碍:['*专科评估后启动药物','-行为策略先行'],神经性贪食:['*认知行为治疗','-先纠正低钾'],神经性厌食:['*营养与心理治疗（专科）'],
 经前期烦躁障碍:['sertraline','fluoxetine','escitalopram','*认知行为治疗','-每天记录症状'],躯体症状障碍:['*认知行为治疗','-固定时间复诊，不重复检查'],疾病焦虑障碍:['*认知行为治疗','-固定时间复诊，不重复检查'],边缘型人格障碍:['*辩证行为治疗','-药物不作为主要治疗','-一起写好安全计划'],
 孤独症谱系障碍:['*发育行为干预','-没有针对核心症状的药物'],抽动秽语综合征:['*行为治疗','-不提醒、不责备','-影响生活时由专科用药'],短暂性抽动障碍:['-先不用药','-不提醒、不责备'],特定学习障碍:['*针对性的读写训练','-不罚抄'],语言发育迟缓:['*语言训练','-多面对面说话，少看屏幕'],
 阿尔茨海默病:['*胆碱酯酶抑制剂（专科启动）','-做好防走失、用火和用药安全'],轻度认知障碍:['-先不用药','*每半年到一年复查','-控制血压、血糖，保持活动和来往'],
 药物相关低血压:['-由医生调整可疑药物'],戒断综合征:['-专科监督下渐减'],'疑似 5-羟色胺综合征':['120','-停用可疑药物'],
 '消化性溃疡':['omeprazole','hp-quadruple','-停用布洛芬等止痛药'],心房颤动:['*心内科评估抗凝与控制心率'],'甲状腺功能减退':['levothyroxine'],'慢性阻塞性肺疾病':['tiotropium','-戒烟、接种疫苗'],
 '疥疮':['sulfur-ointment','-衣物床单高温洗'],'玫瑰糠疹':['calamine','*保湿止痒','-多可自愈'],膝骨关节炎:['paracetamol-for-adults','*股四头肌锻炼','-减轻体重'],肩周炎:['paracetamol-for-adults','*循序渐进的拉伸'],肩袖损伤:['*康复锻炼','*肩部超声或磁共振'],
 '药物相关咳嗽':['losartan','-不自行停药'],疑似他汀相关肌肉不良反应:['-停用他汀','*查肌酸激酶和肾功能'],疑似肠套叠:['120','-禁食'],疑似肺栓塞:['120','*医院影像检查与抗凝'],川崎病:['*静脉丙种球蛋白（儿科）','*心脏超声'],
 '传染性单核细胞增多症':['paracetamol-for-adults','ibuprofen-for-adults','-不用抗生素','-脾大期间不剧烈运动'],良性阵发性位置性眩晕:['*手法复位'],猩红热:['*青霉素类抗生素，满 10 天'],盆腔炎:['*联合抗菌药，满 14 天','-性伴侣一起检查'],疑似卵巢囊肿蒂扭转:['120','*急诊手术复位','-途中禁食'],疑似睾丸扭转:['120','*急诊手术复位','-途中禁食'],
 急性喉炎:['*单次激素治疗（儿科）','-止咳糖浆没有帮助'],过敏性紫癜:['*休息、补液','*定期查尿半年','-不自行用布洛芬'],疑似抗精神病药所致静坐不能:['-由原处方医生减量或换药','-不自行停药'],疑似抗精神病药恶性综合征:['120','-立即停用抗精神病药','*降温、补液、重症监护']
};
// 手册里的药可以点开；同一种药轮流用通用名、英文名或类别作副题，慢慢认熟。
function remedyChips(name){
  const list=(remedies[name]||[]).filter(x=>x!=='120');if(!list.length)return '';
  return `<div class="remedy"><b>用药与护理</b><div>${list.map(x=>{
    if(x==='120')return `<span class="chip call">${icon('siren')}呼叫 120</span>`;
    if(x[0]==='*')return `<span class="chip outside">${x.slice(1)}</span>`;
    if(x[0]==='-')return `<span class="chip advice">${x.slice(1)}</span>`;
    const d=medicine(x),inner=`${icon('pill')}<span>${d.cn}${saleTag(d)}<small>${d.en.split(' / ')[0]} · ${d.type}</small></span>`;
    return availableDrug(d)?btn('useDrug:'+x,inner,'chip drug','查看'+d.cn+'并选用'):`<span class="chip drug">${inner}</span>`;
  }).join('')}</div></div>`;
}

// 指标手册。数值出处见每组末尾，与病例报告里的参考范围一致。
const indicatorGroups=[
 ['生命体征','heart',[
  ['体温','36.5–37.3 ℃','成人静息范围，平均约 37 ℃。高于 37.3 ℃留意发热。'],
  ['心率','60–100 次/分','静息状态。运动、发热、焦虑、甲亢都会使它变快。'],
  ['呼吸频率','12–18 次/分','老年人感染时，呼吸变快往往比发热更早出现。'],
  ['血压 · 诊室','＜ 120/80 mmHg','120–139/80–89 为正常高值。≥ 140/90 为高血压：1 级 140–159/90–99，2 级 160–179/100–109，3 级 ≥ 180/110。'],
  ['血压 · 家庭','＜ 135/85 mmHg','家庭自测 ≥ 135/85 即达到高血压诊断界值。'],
  ['卧立位血压差','收缩压下降 ＜ 20 mmHg','站立后收缩压下降超过 20 或舒张压超过 10，提示体位性低血压。'],
  ['血氧饱和度','≥ 95 %','93–94% 需要尽快评估，≤ 92% 按急症处理。慢性肺病患者的目标由医生另定。']],
  '来源：MedlinePlus 生命体征；《中国高血压防治指南（2024 年修订版）》；NHS England 血氧监测指引；NHS Highland 体位性低血压指引。'],
 ['血常规','drop',[
  ['白细胞','3.5–9.5 ×10⁹/L','升高多见于感染、炎症，单看它不能区分所有感染。'],
  ['中性粒细胞','40–75 %','细菌感染时常升高。'],['淋巴细胞','20–50 %','病毒感染时比例可升高。'],
  ['血红蛋白','男 130–175，女 115–150 g/L','国内常用贫血界值：男性低于 120，女性低于 110。'],
  ['平均红细胞体积','82–100 fL','偏小想到缺铁，偏大想到维生素 B12 或叶酸缺乏。'],
  ['血小板','125–350 ×10⁹/L','明显减少伴淤青、牙龈出血，要尽快查明原因。']],'来源：WS/T 405—2012《血细胞分析参考区间》，成人静脉血。'],
 ['血糖与血脂','lab',[
  ['空腹血糖','3.9–6.1 mmol/L','6.1–6.9 为空腹血糖受损，≥ 7.0 达到糖尿病诊断界值，无症状者需复测。'],
  ['餐后 2 小时血糖','＜ 7.8 mmol/L','7.8–11.0 为糖耐量减低，≥ 11.1 达到糖尿病诊断界值。'],
  ['糖化血红蛋白','4.0–6.0 %','反映近两三个月的血糖，≥ 6.5% 支持糖尿病诊断。'],
  ['总胆固醇','＜ 5.2 mmol/L','适用于心血管低风险人群。'],['低密度脂蛋白','＜ 3.4 mmol/L','已有心血管病或糖尿病者，目标更低。'],
  ['甘油三酯','＜ 1.7 mmol/L','受进食影响大，需空腹。'],['高密度脂蛋白','≥ 1.0 mmol/L','低于 1.0 为降低。']],
  '来源：国内糖尿病诊断标准；北医三院检验参考区间；《中国血脂管理指南（2023 年）》。'],
 ['肝肾与电解质','lab',[
  ['丙氨酸转氨酶 ALT','男 9–50，女 7–40 U/L','升高提示肝细胞受损，留意饮酒和用药。'],
  ['肌酐','男 57–97，女 41–73 μmol/L','60–79 岁：男 57–111，女 41–81。开二甲双胍、止痛药前先看它。'],
  ['尿素','男 3.1–8.0，女 2.6–7.5 mmol/L','60 岁以上上限略高。脱水时可升高。'],
  ['钾','3.5–5.3 mmol/L','过高过低都可能引起心律失常。'],['钠','137–147 mmol/L','过低时可有乏力、恶心、意识改变。']],
  '来源：WS/T 404.5—2015；北医三院检验参考区间。'],
 ['甲状腺','lab',[
  ['促甲状腺激素 TSH','0.75–5.60 mIU/L','明显降低伴 FT4 升高，提示甲亢。'],['游离甲状腺素 FT4','12–22 pmol/L','和 TSH 一起看。']],
  '来源：WS/T 404.10—2022。不同检测仪器的范围略有差别，这里取其中一种，不适用于孕妇。'],
 ['心脏','heart',[
  ['NT-proBNP','＜ 125 ng/L','低于 125 时慢性心衰可能性小。急性气促时低于 300 通常可排除急性心衰；75 岁以上超过 1800 支持急性心衰。'],
  ['BNP','＜ 35 ng/L','急性气促时低于 100 通常可排除急性心衰。'],
  ['心电图节律','窦性心律','ST 段抬高伴胸痛按急症处理。新发现房颤需评估卒中风险。']],'来源：《中国心力衰竭诊断和治疗指南（2024）》解读。'],
 ['其他','pill',[
  ['超敏 C 反应蛋白','0–3 mg/L','炎症、感染时升高。'],['铁蛋白','≥ 30 μg/L','没有炎症时，低于 30 提示缺铁。'],
  ['维生素 B12','180–914 ng/L','低于 180 为缺乏，180–350 需结合症状。'],
  ['血锂','0.6–0.8 mmol/L','服药 12 小时后抽血。超过 1.5 时可出现中毒表现，有症状不等结果先送急诊。'],
  ['PHQ-9 抑郁量表','0–4 分','5–9 轻度，10–14 中度，15–19 中重度，20–27 重度。'],['GAD-7 焦虑量表','0–4 分','5–9 轻度，10–14 中度，15–21 重度。']],
  '来源：北医三院检验参考区间；铁缺乏综述（PMC8744124）；BMJ 2024 维生素 B12 指南摘要；利兹教学医院血锂说明；量表附录见设置中的资料来源。']
];
let rangeTab=0;
// 指标跟着科目开放：[组, 需要的科目]，单项写在 rangeNeeds。
const groupNeeds=[[0],[0],[1,4],[0],[1,2],[1]],rangeNeeds={'铁蛋白':[1],'维生素 B12':[1,4],血锂:[3],'PHQ-9 抑郁量表':[2],'GAD-7 焦虑量表':[2]};
const rangeRows=i=>indicatorGroups[i][2].filter(r=>!rangeNeeds[r[0]]||rangeNeeds[r[0]].some(known));
const rangeOpen=i=>(groupNeeds[i]||[0]).some(known);
function showRanges(){
  if(!rangeOpen(rangeTab))rangeTab=0;
  const [name,,,from]=indicatorGroups[rangeTab],rows=rangeRows(rangeTab),c=state.phase==='visit'&&!stageOpen()&&has(4)?current():null;
  const mine=c&&rangeTab===0?{体温:c.v[0]+' ℃',心率:c.v[1]+' 次/分',呼吸频率:resp[caseId()]+' 次/分','血压 · 诊室':c.v[2],血氧饱和度:c.v[3]+' %'}:{};
  panel(icon('book')+'手册',`${bookTabs(1)}<nav class="range-tabs" aria-label="指标分类">${indicatorGroups.map(([n,img],i)=>!rangeOpen(i)?'':`<button type="button" data-do="range:${i}" aria-pressed="${i===rangeTab}">${icon(img)}${n}</button>`).join('')}</nav>
    <div class="ranges"><h3>${name}</h3>${rows.map(([label,value,tip])=>`<div class="range"><b>${label}</b><strong>${value}</strong>${mine[label]?`<em>${patient()[0]} ${mine[label]}</em>`:''}<p>${tip}</p></div>`).join('')}<small>${from}</small></div>`,'book-modal range-book','<small>成人一般参考，以实际检验单上的范围为准。仅供游戏学习。</small>',bookFrom||'close');
}
const bookTabs=i=>`<nav class="book-tabs" aria-label="手册">${[['book','pill','药品',0],['ills','cross','病症',4],['dsm','ask','精神诊断',2],['words','folder','名词解释',5],['labGuide','lab','检查介绍',3],['ranges','heart','指标范围',1]].map(([op,img,name,k])=>op==='dsm'&&!known(2)?'':btn(op,icon(img)+name,i===k?'current':'')).join('')}</nav>`+(i===0&&bookFrom==='diagnose'?'':findBar());

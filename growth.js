// 各科经验、混合排班，以及诊断对应的用药提示。
// 诊断决定声望和收入（声望的算法在 fame.js）；处置影响经验；线索不齐不扣，问全了略有加成。
// 首班三位：普通感冒、过敏性鼻炎、急性胃肠炎。
const firstLine=()=>[0,4,16];
// 每科升到 1、2、3 级要的经验。全科、慢病、精神心理的病例多，要的经验也多，其余科目少一些。
const xpSteps=i=>i?i<3?[0,180,520]:[0,120,340]:[0,220,640];
const xpBase=[20,30,40];
// 进修新科目要先在这些科目里攒够经验：[科目, 经验]
const courseNeeds=[[],[[0,60]],[[0,60]],[[2,80]],[[1,80],[3,80]],[[0,60]],[[0,60]],[[0,60]],[[0,80]]];
const xpOf=i=>state.xp?.[i]||0;
const levelOf=i=>xpSteps(i).filter(n=>xpOf(i)>=n).length;
const tierOf=id=>cases[id].tier;
const needAsk=c=>c.need||(mustAsk(c.source??cases.indexOf(c))?[1,2]:[]);
const isRight=h=>h.right??!!(h.points[0]||h.fast);
function gainXp(i,n){
  const before=levelOf(i),open=openNow();
  state.xp??=[];state.xp[i]=xpOf(i)+n;
  const lv=levelOf(i);if(lv<=before)return 0;
  const fame=addFame(fameUp[lv]||0);
  (state.ups??=[]).push({track:i,lv,fame,...levelNews(i,lv,open)});
  return lv;
}
// 旧存档没有经验，按以往接诊折算一次。
function backfillXp(){
  if(state.xp)return;
  // 旧存档停在剧情中间时，从这一段的开头重新开始，因为看诊环节是新加的。
  if(state.tale)state.tale={key:state.tale.key,day:state.tale.day,pos:0,lines:[],script:3};
  state.xp=tracks.map((t,i)=>state.history.filter(h=>t.ids.includes(h.id)).reduce((sum,h)=>sum+Math.round(xpBase[(cases[h.id].tier||1)-1]*h.score/100),0));
}
// 旧存档按老的 80、220 点升级。换成新的经验条时，等级和这一级里的进度都不变。
function migrateXp(s){
  if(!s||s.xpV===2)return;
  s.xpV=2;const old=[0,80,220];
  s.xp=(s.xp||[]).map((n,i)=>{
    n=n||0;const to=xpSteps(i),lv=old.filter(x=>n>=x).length;
    return lv===3?to[2]+n-old[2]:Math.min(to[lv]-1,Math.round(to[lv-1]+(n-old[lv-1])/(old[lv]-old[lv-1])*(to[lv]-to[lv-1])));
  });
}
function xpBar(i,extra=''){
  const n=xpOf(i),lv=levelOf(i),to=xpSteps(i)[lv];
  return `<div class="xp" title="${tracks[i].name}经验 ${n}"><span>${icon(tracks[i].icon)}${tracks[i].name}</span><em class="lv${lv}">${lv} 级</em><i><b style="width:${to?Math.min(100,Math.round(100*n/to)):100}%"></b></i><small>${to?n+' / '+to:n+' · 已满级'}${extra}</small></div>`;
}
const needsOf=i=>courseNeeds[i].filter(([t,n])=>xpOf(t)<n);

// 查体或检查已经看得清楚的事，不用再问一遍也算了解了：病例编号 → { 问题编号: [能看出来的检查] }。
const shownBy={29:{1:[5]},30:{1:[5]},32:{1:[5]},33:{1:[5],2:[5]},35:{1:[5],2:[5]},37:{1:[5]},39:{0:[5]},41:{0:[5],1:[5]},43:{1:[5]},56:{0:[5]},57:{0:[5],1:[5,6]},58:{0:[5],1:[5]},62:{1:[5]},64:{1:[5]},69:{1:[5]},70:{0:[5]},71:{0:[5],1:[5]},73:{0:[5],2:[5]},75:{0:[5],1:[5]},84:{1:[5],2:[5]},85:{1:[5],2:[5]},87:{0:[6],1:[6]},89:{0:[5]},90:{1:[5]},92:{1:[5]},93:{1:[5]},94:{1:[5]},102:{1:[5]},31:{0:[5]}};
const learned=(c,k,seen)=>seen.includes(k)||(shownBy[c.source??cases.indexOf(c)]?.[k]||[]).some(x=>seen.includes(x));

// 抽一位患者：已学科目的病例都可能来。没见过、很久没见的更容易抽到，偶尔会来一个超出当前水平的。
// 基础病症来得多一些。精神心理和精神科用药算作一类，同一天不扎堆。
const mindCase=id=>[2,3].includes(trackOf(id))||[12,13,14].includes(id);
function drawCase(line){
  const last=new Map(),faces=new Set(line.map(id=>cases[id].p));state.history.forEach(h=>last.set(h.id,h.day));
  const all=tracks.flatMap((t,i)=>known(i)?t.ids.map(id=>{
    const over=tierOf(id)-levelOf(i),gap=last.has(id)?state.day-last.get(id):99,fresh=gap>=99?6:Math.min(4,.02+gap*gap/12);
    // 不让同一天挤满同一科。全科基础刚开始只来容易分辨的病。
    const same=line.filter(x=>trackOf(x)===i||mindCase(x)&&mindCase(id)).length;
    return [id,(!tierOpen(i,tierOf(id))||!gearReady(id)?0:over===1?fresh*.3:fresh)*(i===0?1.4:mindCase(id)?.75:1)*gearPull(id)*seasonPull(id)*famePull(tierOf(id))/(1+(i===0?1.4:2)*same)];
  }):[]).filter(([id,w])=>w>0&&!line.includes(id));
  const apart=all.filter(([id])=>!faces.has(cases[id].p)),list=apart.length?apart:all;
  let roll=Math.random()*list.reduce((s,[,w])=>s+w,0);
  return (list.find(([,w])=>(roll-=w)<=0)||list[0])?.[0];
}
function dayPlan(){
  if(!state.day)return firstLine().slice(0,capacity());
  const line=[],first=gearFirst();if(first!=null)line.push(first);
  while(line.length<capacity()){const id=drawCase(line);if(id==null)break;line.push(id);}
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

// 诊断详情里的「推荐用药」。写药品编号会显示成药名并能直接翻到手册；* 开头是需转诊或手册外的治疗。
const remedies={
 紧张性头痛:['paracetamol-for-adults','ibuprofen-for-adults','-止痛药每周不超过两三天'],偏头痛:['ibuprofen-for-adults','paracetamol-for-adults'],口腔溃疡:['*局部激素或止痛制剂','-不需要抗生素'],单纯疱疹:['aciclovir'],口腔念珠菌病:['*局部抗真菌药'],细菌性结膜炎:['*抗菌滴眼液（较重时）','-多数可自愈'],过敏性结膜炎:['cetirizine','*抗过敏滴眼液'],急性闭角型青光眼:['120','*眼科急诊降眼压'],麦粒肿:['*热敷','paracetamol-for-adults','-不挤不挑'],霰粒肿:['*热敷'],眼眶蜂窝织炎:['120','*静脉抗菌药'],耵聍栓塞:['*橄榄油滴耳','-不用棉签掏'],突发性耳聋:['*尽快耳鼻喉科治疗'],功能性便秘:['*聚乙二醇等缓泻药','-先调整饮食'],肠梗阻:['120','-禁食'],
 '中暑（热衰竭）':['*降温、口服含盐饮料','-退烧药没有用','-意识不清或 40 ℃ 以上呼叫 120'],冻疮:['*保暖、保持干燥','-不需要抗生素'],疑似一氧化碳中毒:['120','*吸氧'],
 普通感冒:['paracetamol-for-adults','ibuprofen-for-adults','-不需要抗生素'],急性咽炎:['paracetamol-for-adults','ibuprofen-for-adults'],
 急性细菌性扁桃体炎:['amoxicillin','paracetamol-for-adults','-青霉素过敏者禁用阿莫西林'],肺炎:['120','*住院抗感染治疗','-轻症才考虑门诊口服阿莫西林'],
 过敏性鼻炎:['cetirizine','*鼻用激素'],细菌性鼻窦炎:['amoxicillin','*盐水冲洗'],流行性感冒:['paracetamol-for-adults','*奥司他韦'],
 肺结核:['*定点医疗机构规范抗结核治疗','-不在诊所先试用抗生素'],自发性气胸:['*当天到医院吸氧或抽气','-治好前不坐飞机'],桡骨远端骨折:['*夹板固定后转骨科','paracetamol-for-adults'],腰椎压缩性骨折:['*骨科评估，治疗骨质疏松','paracetamol-for-adults','-不推拿'],三度房室传导阻滞:['120','*起搏治疗','-停用减慢心率的药'],稳定型心绞痛:['*心内科评估冠脉','-控制血压和血脂，戒烟'],低钾血症:['*心电监护下补钾','-停用不需要的利尿剂'],隐匿性高血压:['-先戒烟、减盐、规律作息','*按风险评估降压药'],夜间高血压:['*睡眠监测，先治病因','-睡前不饮酒'],降压药过量:['*联系开方医生减量','-停掉重复的药'],
 角膜异物:['*眼科取出异物','-不自己用棉签擦'],白大衣高血压:['-先不用降压药','*每年复查动态血压'],阵发性室上性心动过速:['*心内科评估用药或消融'],室性早搏:['-少量单个早搏不需要用药'],下肢深静脉血栓:['*当天抗凝治疗','-不按摩患肢'],
 健康检查未见异常:['-不需要用药'],未见精神障碍:['-不需要用药','*解释和随访'],'高血压（初次发现）':['amlodipine','*减盐、限酒、控制体重'],
 高血压控制稳定:['amlodipine','-维持原方案'],高血压急症:['120','*静脉降压药'],疑似急性冠脉综合征:['120','*急诊抗栓与再灌注'],
 心力衰竭:['furosemide','*专科调整用药'],胸壁肌肉拉伤:['diclofenac','paracetamol-for-adults'],药物相关血压升高:['-停用布洛芬等止痛药','amlodipine','-原降压药不变'],
 胃食管反流:['omeprazole'],急性胃肠炎:['*口服补液盐','-多数不用抗生素'],单纯胃肠炎:['*口服补液盐'],低血糖:['*葡萄糖或含糖饮料','-意识不清时呼叫 120'],
 甲状腺功能亢进:['*抗甲状腺药（内分泌科）','-不按焦虑用药'],'2 型糖尿病':['metformin'],缺铁性贫血:['ferrous-sulfate'],'疑似维生素 B12 缺乏':['*维生素 B12 注射或口服','-二甲双胍不自行停'],
 尿路感染:['*按尿检选择抗菌药'],
 '重性抑郁障碍':['sertraline','fluoxetine','escitalopram','*心理治疗'],抑郁症复发:['*由原处方医生调整'],'双相Ⅰ型障碍（躁狂发作）':['120','*心境稳定剂（专科）'],躁狂复发:['120','*心境稳定剂（专科）'],
 '广泛性焦虑障碍':['escitalopram','sertraline','*认知行为治疗'],单纯焦虑:['-先不用药','*减压与睡眠干预'],惊恐发作:['-先不用药','*呼吸训练'],单次惊恐发作:['-先不用药'],'适应障碍':['-先不用药','*支持性会谈'],
 惊恐障碍:['sertraline','escitalopram','*认知行为治疗'],'双相Ⅱ型障碍（抑郁发作）':['*由精神专科选药','-避免单用抗抑郁药'],
 短期失眠:['-先不用药','*调整作息'],短期失眠明显改善:['-不需要用药'],慢性失眠:['*失眠认知行为治疗'],严重慢性失眠:['*失眠认知行为治疗'],单纯短期失眠:['-先不用药'],单纯失眠:['*睡眠行为干预'],
 单纯睡眠不足:['-不需要用药'],睡眠呼吸暂停:['*气道正压通气','-避免镇静催眠药'],良性生理性震颤:['-不需要用药'],
 疑似短暂性脑缺血发作:['120','*医院评估抗栓与控压'],颈椎病:['diclofenac','*颈部锻炼'],糖尿病周围神经病变:['metformin','*足部护理'],
 疑似锂中毒:['120','-立即停用碳酸锂与布洛芬'],疑似抗抑郁药停药反应:['venlafaxine','-由原处方医生决定恢复或渐减'],疑似舍曲林初期不良反应:['sertraline','-轻症继续服用并随访'],
 疑似兴奋剂相关不良反应:['methylphenidate','-由专科调整剂型'],疑似抗精神病药代谢不良反应:['olanzapine','-由专科评估，不自行停药'],抗组胺药相关嗜睡:['-暂停西替利嗪','*换用低镇静方案'],
 急性荨麻疹:['cetirizine','-口唇肿胀或呼吸困难呼叫 120'],湿疹:['hydrocortisone-for-skin','*保湿剂'],体癣:['clotrimazole','-停用激素药膏'],带状疱疹:['aciclovir','paracetamol-for-adults'],接触性皮炎:['hydrocortisone-for-skin','-去除接触物'],脓疱疮:['*外用抗菌药'],银屑病:['*外用药与光疗（皮肤科）'],蜂窝织炎:['*口服抗菌药'],
 踝关节扭伤:['ibuprofen-for-adults','diclofenac','paracetamol-for-adults','-溃疡史、哮喘史者慎用止痛药'],踝部骨折:['*制动并转骨科'],跟腱断裂:['*制动并转骨科'],痛风性关节炎:['colchicine','-先核对肝肾功能和合用药'],化脓性关节炎:['120','*静脉抗菌药'],腕管综合征:['*夜间腕部支具'],急性腰肌扭伤:['diclofenac','ibuprofen-for-adults'],腰椎间盘突出:['paracetamol-for-adults','*康复锻炼'],疑似马尾综合征:['120'],
 急性膀胱炎:['nitrofurantoin','-肾功能明显减退者不用'],急性肾盂肾炎:['*口服或静脉抗菌药'],肾结石:['diclofenac','*影像检查'],前列腺增生:['*α 受体阻滞剂'],原发性痛经:['ibuprofen-for-adults','paracetamol-for-adults','*热敷'],子宫内膜异位症:['ibuprofen-for-adults','*妇科激素治疗'],外阴阴道念珠菌病:['clotrimazole'],细菌性阴道病:['*抗厌氧菌药'],疑似异位妊娠:['120'],急性阑尾炎:['120','-禁食'],
 手足口病:['paracetamol-for-children','*补液'],水痘:['paracetamol-for-children','-不用布洛芬和阿司匹林'],幼儿急疹:['paracetamol-for-children'],急性中耳炎:['paracetamol-for-children','-多数先观察，不急用抗生素'],外耳道炎:['*滴耳液'],儿童哮喘:['salbutamol-inhaler','*吸入激素（儿科）'],急性支气管炎:['-多数不用抗生素'],单纯性热性惊厥:['-侧卧，计时，不往嘴里塞东西'],疑似脑膜炎:['120'],
 强迫症:['sertraline','fluoxetine','*暴露与反应预防'],创伤后应激障碍:['*创伤聚焦的心理治疗','sertraline','-尽量不用镇静药'],急性应激障碍:['*创伤聚焦的短程治疗'],社交焦虑障碍:['*认知行为治疗','sertraline','escitalopram'],场所恐怖症:['*逐级暴露','sertraline'],持续性抑郁障碍:['*心理治疗','sertraline','escitalopram','fluoxetine'],产后情绪低落:['-先不用药','*休息与家人支持'],
 精神分裂症样障碍:['*抗精神病药（专科启动）'],精神分裂症:['*抗精神病药（专科启动）'],短暂精神病性障碍:['*专科评估'],妄想障碍:['*专科评估'],酒精使用障碍:['*医疗监督下戒酒','-不自行突然停酒','-避免酒精与镇静药同用'],注意缺陷多动障碍:['*专科评估后启动药物','-行为策略先行'],神经性贪食:['*认知行为治疗','-先纠正低钾'],神经性厌食:['*营养与心理治疗（专科）'],
 药物相关低血压:['-由医生调整可疑药物'],药物戒断:['-专科监督下渐减'],'疑似 5-羟色胺综合征':['120','-停用可疑药物']
};
// 手册里的药可以点开；同一种药轮流用通用名、英文名或类别作副题，慢慢认熟。
function remedyChips(name){
  const list=remedies[name]||[];if(!list.length)return '';
  return `<div class="remedy"><b>推荐用药</b><div>${list.map(x=>{
    if(x==='120')return `<span class="chip call">${icon('siren')}呼叫 120</span>`;
    if(x[0]==='*')return `<span class="chip outside">${x.slice(1)}</span>`;
    if(x[0]==='-')return `<span class="chip advice">${x.slice(1)}</span>`;
    const d=medicine(x),inner=`${icon('pill')}<span>${d.cn}<small>${d.en.split(' / ')[0]} · ${d.type}</small></span>`;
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
const rangeOpen=i=>(groupNeeds[i]||[0]).some(known);
function showRanges(){
  if(!rangeOpen(rangeTab))rangeTab=0;
  const [name,,every,from]=indicatorGroups[rangeTab],rows=every.filter(r=>!rangeNeeds[r[0]]||rangeNeeds[r[0]].some(known)),c=state.phase==='visit'&&has(4)?current():null;
  const mine=c&&rangeTab===0?{体温:c.v[0]+' ℃',心率:c.v[1]+' 次/分',呼吸频率:resp[caseId()]+' 次/分','血压 · 诊室':c.v[2],血氧饱和度:c.v[3]+' %'}:{};
  panel(icon('book')+'手册',`${bookTabs(1)}<nav class="range-tabs" aria-label="指标分类">${indicatorGroups.map(([n,img],i)=>!rangeOpen(i)?'':`<button type="button" data-do="range:${i}" aria-pressed="${i===rangeTab}">${icon(img)}${n}</button>`).join('')}</nav>
    <div class="ranges"><h3>${name}</h3>${rows.map(([label,value,tip])=>`<div class="range"><b>${label}</b><strong>${value}</strong>${mine[label]?`<em>${patient()[0]} ${mine[label]}</em>`:''}<p>${tip}</p></div>`).join('')}<small>${from}</small></div>`,'book-modal range-book','<small>成人一般参考，以实际检验单上的范围为准。仅供游戏学习。</small>',bookFrom||'close');
}
const bookTabs=i=>`<nav class="book-tabs" aria-label="手册">${btn('book',icon('pill')+'药品',i?'':'current')}${btn('ranges',icon('heart')+'指标范围',i===1?'current':'')}${btn('labGuide',icon('lab')+'检查介绍',i===3?'current':'')}${known(2)?btn('dsm',icon('ask')+'精神诊断',i===2?'current':''):''}</nav>`;

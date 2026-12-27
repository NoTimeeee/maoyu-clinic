// 科目升到 3 级以后的看诊：报告只写结果，体检常带出无关的小异常，开药前要看肝肾功能。
// 新情况第一次出现时，周岚提醒一句，以后不再重复。状态：state.tips。每项检查做一次就有结果，没有需要重做的步骤。
const hardCase=c=>!!c.hard;
function tipOnce(key,title,text){
  const tips=state.tips??={},at=state.history.length;
  tips[key]??=at;
  return tips[key]===at?tipLine(title,text):'';
}

// 目录里新增的检查。只能往后追加：编号是 100 加下标，已经写进存档。
labCatalog.push(
 ['strep','A 组链球菌快速抗原',0,'咽拭子',()=>['A 组链球菌|阴性|阴性'],/链球菌/],
 ['hp','碳 13 呼气试验',0,'空腹',()=>[`超基准值 DOB|${bio('dob',.2,2.6,1)} ‰|＜ 4.0`],/呼气试验/,'adult'],
 ['fob','便潜血',0,'粪便',()=>['潜血|阴性|阴性'],/潜血/,'adult'],
 ['troponin','高敏肌钙蛋白 T',0,'血清 · 急件',()=>[`高敏肌钙蛋白 T|${years()<60?bio('tnt',3,8):bio('tnt',5,11)} ng/L|＜ 14`],/肌钙蛋白/,'adult'],
 ['bnp','NT-proBNP',0,'血清',()=>[`NT-proBNP|${years()<60?bio('bnp',15,75):bio('bnp',45,115)} ng/L|＜ 125`],/proBNP/,'adult'],
 ['ddimer','D-二聚体',0,'血浆',()=>[`D-二聚体|${bio('dd',.12,.42,2)} mg/L FEU|`+(years()>50?'＜ '+(years()/100).toFixed(2):'＜ 0.50')],/二聚体/,'adult'],
 ['ck','肌酸激酶',0,'血清',()=>[`肌酸激酶|${bioSex('ck',[75,240],[48,150])} U/L|${bySex('50–310','40–200')}`],/肌酸激酶/,'adult'],
 ['psa','前列腺特异性抗原',0,'血清',()=>[`总 PSA|${bio('psa',.5,2.8,1)} ng/mL|＜ 4.0`],/前列腺特异/,'prostate'],
 ['koh','皮屑真菌镜检',0,'氢氧化钾涂片',()=>['真菌菌丝|未见|未见'],/皮屑/,'skin'],
 ['vision','视力检查',1,'标准视力表',()=>sightRows(current().eyes||plainEyes),/视力/,'eye'],
 ['spiro','肺功能（用药前后）',1,'吸入支气管舒张剂后',()=>[`FEV1/FVC|${years()<60?bio('fvc',.77,.87,2):bio('fvc',.73,.8,2)}|≥ 0.70`,`FEV1 占预计值|${bio('fev',86,108)} %|≥ 80`],/肺功能（|峰流速/,'adult'],
 ['turn','位置诱发试验',1,'双侧对比',()=>['右侧悬头位|未诱发眼震','左侧悬头位|未诱发眼震'],/位置诱发/,'dizzy'],
 ['slit','裂隙灯检查',1,'裂隙灯显微镜',()=>['角膜|透明，未见着色','前房|清，深度正常'],/裂隙灯/,'eye'],
 ['iop','眼压测量',1,'非接触眼压计',()=>[`右眼|${bio('iop',12,18)} mmHg|10–21`,`左眼|${+bio('iop',12,18)+Math.round(bioOf('iop2')*2-1)} mmHg|10–21`],/眼压/,'eye'],
 ['ebv','EB 病毒抗体',0,'血清',()=>['VCA-IgM|阴性|阴性','VCA-IgG|阳性','EBNA-IgG|阳性'],/EB 病毒/,'gland']
);
// 检查跟着科目开放，数字是需要学过的科目，任意一科即可。全科 2 级才出现的写在 labLate。
Object.assign(labNeeds,{glucose:[1,4],lipid:[1,4],thyroid:[1,2],ferritin:[1],b12:[1,4],uric:[6],hcg:[7],stand:[1,3],sono:[1,7],bone:[6],troponin:[1],bnp:[1],ddimer:[1],ck:[1,4],spiro:[1],psa:[7],koh:[5]});
const labLate=new Set(['strep','hp','fob','turn','vision']);
// 有设备才能做的检查。
const labGear={slit:8,iop:8};
const labOpen=id=>(labGear[id]==null||owns(labGear[id]))&&(labNeeds[id]||[0]).some(known)&&(!labLate.has(id)||levelOf(0)>=2||(labNeeds[id]||[]).some(known));
Object.assign(labWhen,{prostate:c=>male()&&years()>=50,skin:c=>trackOf(c.source)===5||/疹|痒|斑|皮/.test(c.main),eye:c=>/眼/.test(c.main),dizzy:c=>/晕|旋/.test(c.main),gland:c=>/咽|嗓|淋巴|发热|高热/.test(c.main)});
const moreFacts={
 75:{vision:{refuse:'孩子哭闹，没法配合看视力表。'}},
 85:{vision:{rows:c=>['右眼|眼前数指 ↓','左眼|'+(c.eyes||plainEyes).l,'去年体检|双眼 '+(c.eyes||plainEyes).l],note:'右眼视力明显下降。'}},
 6:{troponin:{'高敏肌钙蛋白 T':'62 ng/L ↑',note:'升高，支持心肌损伤。已耽误转运。'},ddimer:{'D-二聚体':'0.46 mg/L FEU',note:''}},
 18:{ddimer:{'D-二聚体':'1.34 mg/L FEU ↑',note:'感染和高龄都会升高，没有特异性。'},bnp:{'NT-proBNP':'420 ng/L ↑',note:'轻度升高，感染和高龄可见。'}},
 26:{ck:{肌酸激酶:'620 U/L ↑',note:'肌肉持续阵挛所致。'}},40:{ddimer:{'D-二聚体':'0.92 mg/L FEU ↑',note:'没有特异性。'}},
 62:{ebv:{'VCA-IgM':'阳性 ↑','VCA-IgG':'阳性','EBNA-IgG':'阴性',note:'近期感染 EB 病毒，支持传染性单核细胞增多症。'},crp:{'超敏 C 反应蛋白':'18 mg/L ↑',note:'轻中度升高，病毒感染也可见。'},liver:{谷丙转氨酶:'86 U/L ↑',note:'EB 病毒感染常伴一过性转氨酶升高，几周后复查。'},sono:{肝胆胰脾:'脾长 13.4 cm，轻度增大 ↑',note:'脾大。'}},
 66:{bnp:{'NT-proBNP':'680 ng/L ↑',note:'房颤时可升高。'},ddimer:{'D-二聚体':'0.41 mg/L FEU',note:''},stand:{refuse:'心律不齐，读数波动大，未采用。'}},
 67:{troponin:{'高敏肌钙蛋白 T':'24 ng/L ↑',note:'轻度升高，右心负荷增加也可见。'},ddimer:{'D-二聚体':'4.20 mg/L FEU ↑',note:'明显升高。'},bnp:{'NT-proBNP':'410 ng/L ↑',note:'右心负荷增加也可升高。'},crp:{'超敏 C 反应蛋白':'22 mg/L ↑',note:'轻度升高。'},stand:{refuse:'起身即眼前发黑，未完成。'},spiro:{refuse:'吸气疼痛，无法配合。'}},
 68:{lipid:{总胆固醇:'6.8 mmol/L ↑',低密度脂蛋白:'4.6 mmol/L ↑',note:'甲状腺功能减退常伴胆固醇升高，先治原发病。'},ck:{肌酸激酶:'312 U/L ↑',note:'甲状腺功能减退可伴轻度升高。'},ferritin:{铁蛋白:'41 μg/L',note:'不缺铁。'}},
 69:{bnp:{'NT-proBNP':'96 ng/L',note:'不支持心力衰竭。'},ferritin:{}},
 72:{urine:{蛋白:'1+ ↑',note:'与慢性肾病相符。'},uric:{尿酸:'396 μmol/L ↑',note:'肾功能减退时可升高，关节没有急性红肿。'}},
 73:{finger:{随机血糖:'11.2 mmol/L ↑',note:'偏高。'}},
 76:{cbc:{白细胞:'14.6 ×10⁹/L ↑',note:'升高，没有特异性。'}},
 77:{urine:{隐血:'3+ ↑',note:'镜下红细胞不多，提示肌红蛋白。'},liver:{谷丙转氨酶:'96 U/L ↑',note:'肌肉损伤时也会升高。'},thyroid:{}}
};
for(const [id,x] of Object.entries(moreFacts))labFacts[id]={...labFacts[id],...x};

// 与主诉无关的小异常。只加在本例没有特别结果的项目上。
const strays=[
 ['lipid',c=>({低密度脂蛋白:'3.7 mmol/L ↑'}),'低密度脂蛋白略高，约空腹复查，评估心血管风险'],
 ['uric',c=>male()?{尿酸:'446 μmol/L ↑'}:null,'尿酸略高，没有关节症状时先调整饮食，不急着用药'],
 ['sono',c=>({肝胆胰脾:'肝脏回声稍增强，余未见异常'}),'轻度脂肪肝，减重、少喝酒，定期复查'],
 ['urine',c=>({隐血:'1+ ↑'}),'尿隐血 1+，过两周复查一次尿常规'],
 ['liver',c=>({谷丙转氨酶:male()?'58 U/L ↑':'47 U/L ↑'}),'谷丙转氨酶略高，问清饮酒和用药后复查'],
 ['bone',c=>years()>=45?{关节间隙:'轻度退行性改变'}:null,'影像上的退变很常见，不一定是疼痛的原因'],
 ['crp',c=>({'超敏 C 反应蛋白':'4.2 mg/L ↑'}),'C 反应蛋白略高，没有特异性'],
 ['thyroid',c=>({TSH:'6.3 mIU/L ↑'}),'TSH 略高、FT4 正常，两三个月后复查，不急着用药']
];
// 同一种病里新增的变体，出现的等级见 growth.js 的 variantLevel。
(variants[60]??=[]).push({lv:2,say:'我今天上午还好好的，中午一下就烧起来了，骨头缝里都疼。我还以为搬东西累着了。',ask:{0:'今天中午才开始的，突然发冷，一量三十九度。浑身酸，头疼，走路都飘。'},brief:{0:'突发高热、全身酸痛，起病约 5 小时',6:'甲流、乙流、新冠抗原均阴性'},
 reports:{0:['抗原检测 · 鼻拭子','甲型流感|阴性|阴性','乙型流感|阴性|阴性','新冠病毒|阴性|阴性']},tests:{0:'均为阴性。起病时间短，阴性不能排除。'},
 why:'突发高热、全身酸痛，同事两天前确诊流感，临床上仍首先考虑流感。起病才几个小时，病毒量低，抗原可能是假阴性，不能单凭一次阴性就排除，症状持续可以次日复测。退热补液为主，抗生素无效。'});
(variants[55]??=[]).push({lv:2,history:'高血压 2 年，服氨氯地平。慢性胃溃疡，去年出过血。无药物过敏。',brief:{3:'高血压；胃溃疡出血史'},tx:['paracetamol-for-adults','care'],
 why:'双侧紧箍样、活动不加重、没有恶心怕光，神经系统检查正常，仍是紧张性头痛。他有溃疡出血史和高血压，不宜用布洛芬，需要时短期用对乙酰氨基酚。'});
(variants[20]??=[]).push({lv:2,history:'长期膝痛，近三个月每天自服布洛芬。无药物过敏。',brief:{3:'近三个月每天服布洛芬'},labs:{fob:{潜血:'阳性 ↑',note:'提示消化道失血。'}},tx:['review'],advice:'今天起停用布洛芬，尽快到上级医院查胃镜。月经量大也要请妇科看，补铁后 2–4 周复查血红蛋白',
 why:'小细胞贫血、铁蛋白低，是缺铁性贫血。补铁之前要先找失血的原因：她每天服布洛芬三个月，要警惕胃肠道慢性出血，应停用布洛芬，转诊查胃镜，便潜血阳性更支持。'});

/* 抽取：在 dealMods 之后加上去，存进 cast.mods */
function hardenMods(id,m){
  const c=cases[id],track=trackOf(id);
  if(!state.day||stageOf(track)<2)return m;
  m.hard=true;
  const x=variants[id]?.[m.variant],urgent=(x?.tx||c.tx)[0]==='urgent';
  if(c.child)return m;
  if(!urgent&&Math.random()<.6)m.stray=shuffle(strays.map((_,i)=>i)).slice(0,2);
  return m;
}
const strayOf=(c,id)=>{
  if(!c.stray||labFacts[c.source]?.[id]||c.labPatch?.[id])return null;
  const i=c.stray.find(i=>strays[i][0]===id),fact=i==null?null:strays[i][1](c);
  return fact?{...fact,note:strays[i][2]+'。',stray:true}:null;
};
// 某项检查的结果写成一行。
function rowsOf(k){
  const c=current(),lab=labFor(k);
  if(lab)return labResult(lab).rows;
  if(k===5)return c.examRows||examRows[c.source];
  if(k===6&&hasScale(c.source)){const rows=sheetRows(fixedSheets[c.source][0]);if(rows)return rows;}
  return (c.reportPatch?.[k-6]||reports[c.source][k-6]).slice(1);
}
const rowLine=k=>rowsOf(k).map(r=>r.split('|').slice(0,2).join(' ')).join('，');
function reportNotes(k){
  const c=current();
  if(!hardCase(c)||k<4)return '';
  const lab=labFor(k);
  return (lab&&strayOf(c,lab[0])?tipOnce('stray','顺带查出的异常','不是每个箭头都和这次的不适有关。先想它能不能解释主诉，不能就记下来，约时间复查。'):'')||
    tipOnce('plain','读报告','从现在起，这一科的报告只写结果。数值对照参考范围，再和病史、查体放在一起想。');
}

/* 开药前要看的化验：[检查, 病历里写明也算] */
const rxLabs={metformin:['renal'],nitrofurantoin:['renal'],colchicine:['renal'],aciclovir:['renal'],furosemide:['renal'],'ibuprofen-for-adults':['renal'],diclofenac:['renal'],olanzapine:['glucose'],naproxen:['renal'],losartan:['renal'],enalapril:['renal'],indapamide:['renal'],valaciclovir:['renal'],'prednisolone-tablets-and-liquid':['glucose']};
const rxWritten={renal:/肾功能|肌酐|eGFR|肾病/,glucose:/血糖|糖尿病/};
// 几年前的结果、只写了没有这个病，都不能代替近期化验。
const writtenLately=(x,history)=>history.split(/[。；]/).some(s=>rxWritten[x].test(s)&&!/[\d一二两三四五六七八九十]+ ?年前/.test(s)&&!/^(无|否认)/.test(s));
function rxMissing(c,id,v=state.visit,age=patient()[2]){
  if(!hardCase(c)||c.child)return [];
  if(['ibuprofen-for-adults','diclofenac','naproxen'].includes(id)&&age<60)return [];
  return (rxLabs[id]||[]).filter(x=>{
    const l=labCatalog.find(l=>l[0]===x),own=c.tests.findIndex(([n])=>l[5].test(n));
    return !(v.seen.includes(own>=0?6+own:labKey(x)))&&!(v.seen.includes(3)&&writtenLately(x,c.history));
  });
}
// 为了安全用药还差哪些检查，编号形式，供测试和处方核对使用。
const rxSteps=(c,id)=>rxMissing(c,id).map(x=>{const l=labCatalog.find(l=>l[0]===x),own=c.tests.findIndex(([n])=>l[5].test(n));return own>=0?6+own:labKey(x);});
const rxNames=list=>list.map(x=>labCatalog.find(l=>l[0]===x)[1]).join('、');

// 升级时新开放的内容。
const openNow=()=>[diagnoses.filter(availableDx),labCatalog.filter(l=>labOpen(l[0])).map(l=>l[1]),Object.keys(psyScales).filter(id=>known(2)&&availableDx(scaleFor[id])).map(id=>psyScales[id].name)];
function openedText(before,limit=8){
  const now=openNow(),fresh=now.map((list,i)=>list.filter(x=>!before[i].includes(x)));
  const part=(name,list)=>list.length?`<p><b>${name}</b>　${list.slice(0,limit).join('、')}${list.length>limit?` 等 ${list.length} 项`:''}</p>`:'';
  return part('新诊断',fresh[0])+part('新检查',fresh[1])+part('新量表',fresh[2]);
}
function strayReview(h,c){
  if(!c.stray)return '';
  const list=c.stray.filter(i=>{const id=strays[i][0];return h.v.seen.includes(labKey(id))&&!labFacts[c.source]?.[id]&&!c.labPatch?.[id];}).map(i=>strays[i][2]);
  return list.length?`<p><b>顺带查出的异常　</b>${list.join('；')}。和这次的不适没有直接关系。</p>`:'';
}

// 辅助检查单：分类子页面和常规化验目录。病例自带的两项检查排在各分类最前面，
// 目录里的项目默认给出正常结果，个别病例的异常值写在 labFacts。
const labTabs=[['化验','lab'],['心电与床旁','heart'],['影像','exam'],['心理测量','ask'],['记录与旧报告','folder']];
let labTab=0;
const male=()=>patient()[1]==='男',years=()=>current().child?current().childAge??patient()[2]:patient()[2];
const bySex=(m,f)=>male()?m:f;
// 正常值因人而异：由姓名、性别和年龄算出，同一位患者每次打开都一样。
const bioOf=key=>{let h=2166136261;for(const ch of patient().slice(0,3).join()+key)h=Math.imul(h^ch.codePointAt(0),16777619);h=Math.imul(h^h>>>15,2246822507);h=Math.imul(h^h>>>13,3266489909);return ((h^h>>>16)>>>0)/4294967296;};
// 靠近中间的数更常见。
const bio=(key,lo,hi,dp=0)=>(lo+(hi-lo)*(bioOf(key)+bioOf(key+'*'))/2).toFixed(dp);
const bioSex=(key,m,f,dp)=>bio(key,...bySex(m,f),dp);
// 总胆固醇由各项血脂推出来，病例写明的那几项不动。
function lipidRows(fact){
  const given=k=>fact[k]&&parseFloat(fact[k]),tg=given('甘油三酯')||+bio('tg',.7,1.5,1),hdl=+bio('hdl',1.1,1.5,2);
  const ldl=given('低密度脂蛋白')||Math.min(+bio('ldl',1.8,3.2,1),Math.floor((5.1-hdl-tg/2.2)*10)/10),tc=(ldl+hdl+tg/2.2).toFixed(1);
  return [`总胆固醇|${tc} mmol/L${tc>=5.2?' ↑':''}|＜ 5.2`,`低密度脂蛋白|${ldl.toFixed(1)} mmol/L|＜ 3.4`,`甘油三酯|${tg.toFixed(1)} mmol/L|＜ 1.7`];
}
// 糖化血红蛋白和随机血糖跟着空腹血糖走。
const fasting=()=>+bio('glu',4.4,5.6,1);
// [编号, 名称, 分类, 报告类别, 行, 遇到这些自带检查时不再重复列出, 适用条件]
const labCatalog=[
 ['cbc','血常规',0,'静脉全血',()=>current().child?[`白细胞|${years()<6?bio('wbc',5.4,10.6,1):bio('wbc',5.2,9.8,1)} ×10⁹/L|`+(years()<6?'4.4–11.9':'4.3–11.3'),`血红蛋白|${years()<6?bio('hb',116,138):bio('hb',121,146)} g/L|`+(years()<6?'112–149':'118–156'),`血小板|${bio('plt',210,390)} ×10⁹/L|`+(years()<6?'188–472':'167–453')]:
  [`白细胞|${bio('wbc',4.4,8.6,1)} ×10⁹/L|3.5–9.5`,`中性粒细胞|${bio('neu',48,68)} %|40–75`,`血红蛋白|${bioSex('hb',[136,166],[118,144])} g/L|${bySex('130–175','115–150')}`,`平均红细胞体积|${bio('mcv',85,96)} fL|82–100`,`血小板|${bio('plt',155,310)} ×10⁹/L|125–350`],/血常规/],
 ['crp','C 反应蛋白',0,'血清',()=>[`超敏 C 反应蛋白|${bio('crp',.3,2.6,1)} mg/L|0–3`],/C 反应/],
 ['renal','肾功能与电解质',0,'血清',()=>[`肌酐|${bioSex('cr',years()<60?[64,92]:[68,98],years()<60?[46,69]:[49,74])} μmol/L|`+bySex(years()<60?'57–97':'57–111',years()<60?'41–73':'41–81'),`钾|${bio('k',3.7,4.8,1)} mmol/L|3.5–5.3`,`钠|${bio('na',138,145)} mmol/L|137–147`],/肾功能|电解质/,'adult'],
 ['liver','肝功能',0,'血清',()=>[`谷丙转氨酶|${bioSex('alt',[12,40],[9,30])} U/L|${bySex('9–50','7–40')}`,`总胆红素|${bio('bil',6,18)} μmol/L|≤ 23`],/肝功能/,'adult'],
 ['glucose','空腹血糖与糖化血红蛋白',0,'静脉血',()=>[`空腹血糖|${fasting().toFixed(1)} mmol/L|3.9–6.1`,`糖化血红蛋白|${(5+(fasting()-4.4)*.5+ +bio('a1c',-.1,.2,2)).toFixed(1)} %|4.0–6.0`],/空腹血糖|糖化|糖脂/,'adult'],
 ['lipid','血脂',0,'血清 · 空腹',fact=>lipidRows(fact),/血脂|糖脂/,'adult'],
 ['thyroid','甲状腺功能',0,'血清',()=>[`TSH|${bio('tsh',1,4,1)} mIU/L|0.75–5.60`,`FT4|${bio('ft4',13.5,19.5)} pmol/L|12–22`],/甲状腺/,'adult'],
 ['ferritin','血清铁蛋白',0,'血清',()=>[`铁蛋白|${bioSex('fer',[70,240],years()<50?[36,95]:[50,160])} μg/L|≥ 30`],/铁蛋白/,'adult'],
 ['b12','维生素 B12',0,'血清',()=>[`维生素 B12|${bio('b12',280,700)} ng/L|180–914`],/B12/,'adult'],
 ['uric','血尿酸',0,'血清',()=>[`尿酸|${bioSex('ua',[265,405],[195,330])} μmol/L|${bySex('208–428','155–357')}`],/尿酸/,'adult'],
 ['urine','尿常规',0,'中段尿',()=>['白细胞|阴性|阴性','隐血|阴性|阴性','蛋白|阴性|阴性','葡萄糖|阴性|阴性'],/尿常规/],
 ['hcg','尿妊娠试验',0,'晨尿或随机尿',()=>['人绒毛膜促性腺激素|阴性|阴性'],/妊娠试验/,'fertile'],
 ['flu','流感与新冠抗原',0,'鼻拭子',()=>['甲 / 乙流|阴性|阴性','新冠病毒|阴性|阴性'],/流感/],
 ['ecg','静息心电图',1,'静息十二导联',()=>{const r=+current().v[1];return ['心率|'+r+' 次/分',`节律|${r>100?'窦性心动过速':r<60?'窦性心动过缓':'窦性'}`,'ST-T|无缺血改变'];},/心电图/,'adult'],
 ['finger','指尖血糖',1,'毛细血管血',()=>[`随机血糖|${(fasting()+ +bio('meal',.3,1.9,1)).toFixed(1)} mmol/L|3.9–7.8`],/血糖|糖脂/],
 ['stand','卧立位血压',1,'平卧 5 分钟，站立 3 分钟',()=>{const [s,d]=current().v[2].split('/').map(Number);const drop=+bio('drop',2,12);return [`卧位|${s+2}/${d} mmHg`,`立位 3 分钟|${s+2-drop}/${d+2} mmHg`,`收缩压下降|${drop} mmHg|＜ 20`];},/卧立位/,'adult'],
 ['chest','胸部 X 线',2,'后前位',()=>['双肺|未见实变影','心影|大小正常','胸腔|未见积液'],/胸部/],
 ['sono','腹部与盆腔超声',2,'床旁超声',()=>['肝胆胰脾|未见明显异常','双肾|无积水','腹盆腔|未见游离液体'],/超声/],
 ['bone','疼痛部位 X 线',2,'正侧位',()=>['骨皮质|连续，未见骨折','关节间隙|未见明显狭窄'],/[骨腕椎肩膝踝] X/,'bone']
];
// 编号对应 cases 的下标：{检查: {行名: 值, note: 提示}}
const labFacts={
 0:{crp:{'超敏 C 反应蛋白':'6 mg/L ↑',note:'轻度升高，病毒感染也常见。'}},
 6:{glucose:{空腹血糖:'8.2 mmol/L ↑',糖化血红蛋白:'7.4 % ↑',note:'血糖控制欠佳。眼下先处理胸痛。'},lipid:{低密度脂蛋白:'3.9 mmol/L ↑',note:'低密度脂蛋白偏高。'},finger:{随机血糖:'9.8 mmol/L ↑',note:'偏高，不能解释胸痛。'},stand:{refuse:'患者胸痛，不宜起身测量。'}},
 9:{renal:{肌酐:'148 μmol/L ↑',note:'肌酐升高，肾脏排锂能力下降。'},stand:{refuse:'站不稳，未完成。'}},
 16:{crp:{'超敏 C 反应蛋白':'8 mg/L ↑',note:'轻度升高。'}},17:{crp:{'超敏 C 反应蛋白':'62 mg/L ↑',note:'明显升高，支持急性炎症。'}},
 18:{crp:{'超敏 C 反应蛋白':'96 mg/L ↑',note:'明显升高。'},chest:{双肺:'右下肺斑片影',note:'右下肺实变，支持肺炎。'},stand:{refuse:'气促明显，未完成。'}},
 19:{lipid:{甘油三酯:'2.4 mmol/L ↑',note:'甘油三酯偏高。'},urine:{葡萄糖:'3+ ↑',note:'尿糖强阳性，酮体见肾功能与血酮报告。'}},
 21:{lipid:{低密度脂蛋白:'4.1 mmol/L ↑',note:'低密度脂蛋白偏高，属卒中风险因素。'}},
 26:{cbc:{白细胞:'11.2 ×10⁹/L ↑',note:'白细胞轻度升高，没有特异性。'},stand:{refuse:'震颤明显，无法配合。'}},
 28:{glucose:{空腹血糖:'6.4 mmol/L ↑',糖化血红蛋白:'6.4 % ↑',note:'糖尿病控制良好，难以解释进行性麻木。'},finger:{随机血糖:'7.2 mmol/L',note:'控制尚可。'}},
 34:{crp:{'超敏 C 反应蛋白':'24 mg/L ↑',note:'升高，急性炎症所致。'},bone:{关节间隙:'第一跖趾关节周围软组织肿胀',note:'未见骨质破坏。'}},
 36:{sono:{双肾:'无积水，膀胱残余尿约 520 mL ↑',note:'尿潴留。'},stand:{refuse:'双腿无力，未完成。'},bone:{关节间隙:'腰 4–5 间隙变窄',note:'X 线看不到神经受压，不能用来排除急症。'}},
 40:{cbc:{血红蛋白:'96 g/L ↓',note:'血红蛋白偏低，警惕内出血。'},sono:{腹盆腔:'宫内未见孕囊，盆腔见游离液体',note:'高度警惕异位妊娠破裂。'},stand:{refuse:'起身即头晕，未完成。'}},
 42:{crp:{'超敏 C 反应蛋白':'14 mg/L ↑',note:'轻度升高。'}},41:{crp:{'超敏 C 反应蛋白':'6 mg/L ↑',note:'轻度升高。'}},
 44:{crp:{'超敏 C 反应蛋白':'88 mg/L ↑',note:'明显升高。'}},
 53:{cbc:{平均红细胞体积:'102 fL ↑',note:'平均红细胞体积偏大，长期饮酒者常见。'},sono:{肝胆胰脾:'肝脏回声增强，符合脂肪肝',note:'脂肪肝。'},lipid:{甘油三酯:'2.6 mmol/L ↑',note:'甘油三酯偏高。'}},
 104:{crp:{'超敏 C 反应蛋白':'2.4 mg/L',note:'没有感染的迹象。'},sono:{双肾:'右肾轻度积水，输尿管上段见强回声 ↑',note:'结石引起的梗阻。'}},
 105:{crp:{'超敏 C 反应蛋白':'92 mg/L ↑',note:'明显升高，支持细菌感染。'},sono:{双肾:'右肾略增大，无积水',note:'没有梗阻。'}},
 107:{sono:{腹盆腔:'盆腔少量积液，双侧附件区增厚 ↑',note:'符合盆腔炎症，阑尾区未见异常。'}},
 108:{cbc:{白细胞:'11.4 ×10⁹/L ↑',note:'疼痛和应激也会升高。'},crp:{'超敏 C 反应蛋白':'6 mg/L ↑',note:'轻度升高，没有特异性。'},stand:{refuse:'疼得站不直，未完成。'}},
 109:{sono:{腹盆腔:'未见游离液体',note:'腹部没有异常。阴囊不在检查范围内。'},stand:{refuse:'疼得站不直，未完成。'}},
 113:{crp:{'超敏 C 反应蛋白':'5 mg/L ↑',note:'轻度升高，病毒感染也可见。'}},115:{crp:{'超敏 C 反应蛋白':'46 mg/L ↑',note:'明显升高，支持细菌感染。'}},
 116:{crp:{'超敏 C 反应蛋白':'8 mg/L ↑',note:'轻度升高。'},sono:{腹盆腔:'小肠壁稍增厚，未见套叠',note:'过敏性紫癜可累及肠道。'}},117:{crp:{'超敏 C 反应蛋白':'6 mg/L ↑',note:'轻度升高。'}},
 119:{renal:{肌酐:'138 μmol/L ↑',钾:'5.4 mmol/L ↑',note:'肌肉损伤已经影响肾脏。'},crp:{'超敏 C 反应蛋白':'28 mg/L ↑',note:'升高，没有特异性。'},urine:{隐血:'3+ ↑',note:'镜下红细胞不多，提示肌红蛋白。'},liver:{谷丙转氨酶:'118 U/L ↑',note:'肌肉损伤时也会升高。'},stand:{refuse:'全身僵硬，未完成。'},chest:{note:'没有肺炎的表现。'}},
 54:{stand:{'收缩压下降':'22 mmHg ↑',立位:'',note:'起立后下降超过 20，提示容量不足。'}}
};
// 需要学过哪些科目、适用哪些患者，由 hard.js 补全。
const labNeeds={},labWhen={};
const labKey=id=>100+labCatalog.findIndex(l=>l[0]===id);
const labFor=k=>k>=100&&k<200?labCatalog[k-100]:null;
function labOffered(l){
  const c=current(),need=l[6];
  if(!labOpen(l[0])||c.tests.some(([name])=>l[5].test(name)))return false;
  if(c.child&&['adult','fertile','bone'].includes(need))return false;
  if(need==='fertile')return !male()&&years()>=15&&years()<=50;
  if(need==='bone')return /腰|踝|脚|趾|膝|肩|手麻/.test(c.main);
  return labWhen[need]?labWhen[need](c):true;
}
function labResult(l){
  const [id,name,,kind,make]=l,c=current(),fact=c.labPatch?.[id]||labFacts[caseId()]?.[id]||strayOf(c,id)||{};
  if(fact.refuse)return {name,kind,rows:['结果|未完成'],note:fact.refuse};
  let rows=make(fact);
  if(fact.rows)rows=fact.rows(c);
  else if(id==='stand'&&fact['收缩压下降']){const [s,d]=current().v[2].split('/').map(Number);rows=[`卧位|${s+2}/${d} mmHg`,`立位 3 分钟|${s-20}/${d-6} mmHg`,'收缩压下降|22 mmHg ↑|＜ 20'];}
  else rows=rows.map(r=>{const [label,,range]=r.split('|');return fact[label]?[label,fact[label],...(range?[range]:[])].join('|'):r;});
  return {name,kind:name+' · '+kind,rows,note:fact.note||(id==='vision'?sightNote(current().eyes||plainEyes):id==='ebv'?'以前感染过，不是近期感染。':'未见明显异常。')};
}
// 病例自带的检查归到哪一类。
const tabOf=name=>/量表/.test(name)?3:/糖脂/.test(name)?0:/记录|日记|日志|核验|随身|既往|评估/.test(name)?4:/动态|裂隙灯|眼压/.test(name)?1:/X 线|超声/.test(name)?2:/视力|荧光素|音叉|心电|指尖|卧立位|峰流速|肺功能（|位置诱发/.test(name)?1:0;
const labTabOpen=i=>i!==3||known(2)||hasScale(caseId());
function showLabs(tab=labTab){
  if(!labTabOpen(tab))tab=0;
  labTab=tab;
  const c=current();
  const row=(k,name)=>`<button type="button" class="lab-row ${has(k)?'done':''}" data-do="act:${k}"><span>${name}</span><small>${has(k)?'✓ 查看报告':'约 '+minutesOf(k)+' 分钟 ›'}</small></button>`;
  const rows=tab===3?
    (c.child?['<p>没有适合孩子的量表。</p>']:[...scaleIds.filter(scaleFits).map(id=>{const s=psyScales[id],r=state.visit.sheets?.[id];
      return `<button type="button" class="lab-row ${r?.total!=null?'done':''}" data-do="scale:${id}"><span><b>${s.name}</b>${s.tag}</span><small>${r?.total!=null?`✓ ${r.total} 分`:s.items.length+' 项 · '+minutesOf(scaleKey(id))+' 分钟 ›'}</small></button>`;})]):
    // 3 级以后按名称排，不把本例要做的检查摆在最前面。
    [...c.tests.flatMap(([name],i)=>tabOf(name)===tab?[[6+i,name]]:[]),...labCatalog.flatMap((l,i)=>l[2]===tab&&labOffered(l)?[[100+i,l[1]]]:[])]
      .sort((a,b)=>hardCase(c)?a[1].localeCompare(b[1],'zh-CN'):0).map(x=>row(...x));
  panel(icon('lab')+'辅助检查',`<div class="town-strip">现在 ${clock(state.now)}　17:00 关门<b>候诊 ${state.line.length-1-index()} 人</b></div><nav class="range-tabs" aria-label="检查分类">${labTabs.map(([n,img],i)=>!labTabOpen(i)?'':`<button type="button" data-do="labs:${i}" aria-pressed="${i===tab}">${icon(img)}${n}</button>`).join('')}</nav>
    <div class="lab-list">${rows.join('')||'<p>这位患者没有带来这类资料。</p>'}</div>`,'labs');
}

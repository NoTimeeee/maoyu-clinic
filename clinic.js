// Each rotation has its own entry requirements, lesson and case pool.
const tracks=[
 {name:'全科基础',icon:'bag',ids:[0,4,8,16,17,18],pre:[],topic:'从主诉找到线索',lessons:[
 ['认识诊室','bag','开班','诊所 12:00 开诊，17:00 关门，患者会陆续上门。','点顶部的日期看候诊名单。问诊和检查都要花时间，关门前没轮到的患者只能改天再来。','后来的人排在后面。候诊人数写在顶部，看完一位就接着看下一位。','进度自动存在这个浏览器里。'],
 ['从患者的话里找线索','ask','问诊','先读患者的话，再对照病历里的「主诉」。','点「问诊」选一个问题。回答会出现在对话框，再点「问诊」可以接着问。','先了解起病经过，再排查危险信号。点「既往病历」核对过敏、用药和既往情况。','点「跳过」可以关掉首班提示。'],
 ['做检查，读报告','exam','检查','根据要解决的问题选择检查。','体征和查体在「体格检查」。化验、心电、影像和心理量表在「辅助检查」。','数值范围在「手册」的「指标范围」里。点诊疗记录可以重看报告。','刚开始设备老，要一步步手动做。晚上去设备柜换新的，按一下就出结果。'],
 ['从线索到初步诊断','pen','诊断','先看一遍病历里的问诊和检查记录，再点「诊断与处置」。','从目录点病名，或输入关键词，看过说明再点「确认诊断」。','点「修改」可重选。想补充线索就点「继续接诊」。','简称也能搜到，例如“感冒”。'],
 ['选择处置，核对处方','pill','处置','症状轻时选「非药物干预与随访」，休息和补水也是治疗。','点「开具或续用药物」，再点「查手册并选药」。翻看药名，对比用途和注意事项。','看完用途和注意事项，点「选用此药」。回到处置单核对病史、过敏和已用药物，再签字。','急症点病历下方红色的「呼叫 120」，45 分钟内叫车。'],
 ['签字后怎么看得分','folder','复盘','「签字盖章」后不能再改。','诊断决定声望和收入，病越难，加得越多。误诊扣声望，漏掉急症扣得最多。急症及时呼叫 120 算正确。','声望越高，来的人越多，病也越难，诊费更高。科目升级和近期诊断准确也会加声望。','处置影响这一科的经验，关键线索问全了还能多得一点。','看复盘中的参考线索、可选方案和随访建议，再接诊下一位。'],
 ['下班后，经营诊所','star','进修','最后一例看完是晚间结算，再点「经营诊所」。','每科单独累积经验。等级越高，这一科的患者越多，诊费也越高，最高 5 级。3 级以后，要去「进修书架」花一点钱专科研修才能再升。经验够了还可以进修新科目。','课后考一道题，可以翻书，答对就能入科，没过可以重考。','收入用来交学费和添置设备，两样都能加考核分。']]},
 {name:'慢病与急症',icon:'heart',ids:[2,6,19,20,21],pre:[0],topic:'分清常规复诊和紧急转运',lessons:[
 ['稳定期复诊','比对家庭记录和诊室血压，了解依从性、用药和水肿等不良反应。控制良好可能正是治疗有效。'],
 ['识别胸痛警报','持续压榨样胸痛、冷汗、放射痛要高度警惕。怀疑急性冠脉综合征时立即联系急救，不为等待检查延误转运。'],
 ['先转运再完善记录','危急患者先点「呼叫 120」，边等车边稳住患者。']]},
 {name:'精神心理',icon:'ask',ids:[1,3,5,7,22,23,24],pre:[0],topic:'从睡眠、情绪到安全评估',lessons:[
 ['分辨睡不着和不需要睡','问清持续时间、白天功能、精力和冲动行为。了解咖啡因、酒精和其他物质的影响。'],
 ['直接询问安全风险','平静地追问有没有轻生或自伤的想法、打算和准备，也要问以前有没有过兴奋期。有迫切危险时立即安排紧急评估。'],
 ['每次都问兴奋期','抑郁的人要问有没有哪几天睡得很少也不累、话多、花钱冲动。轻躁狂常被当成状态好。躁狂伴危险行为，要立即安排专科急诊。'],
 ['病程决定诊断','同样的症状，持续三天、三个月还是两年，是不同的病。问清第一次出现的时间、发作了几次、中间有没有完全好过。各病的病程要求在手册的「精神诊断」里。'],
 ['共同决定下一步','了解患者对心理治疗与药物的偏好。药物选择前核查病史、合用药和随访条件，必要时联系专科。']]},
 {name:'精神科用药安全',icon:'pill',ids:[9,10,11,25,26],pre:[2],topic:'分清是病还是药',lessons:[
 ['画出用药时间线','核对新药、漏服、剂型和自行购买的药物。症状何时出现，和治疗变化有无联系？'],
 ['别漏掉躯体急症','锂盐治疗中若出现粗大震颤、走路不稳或言语含糊，应紧急评估中毒及神经系统急症。不能用旧报告排除当前风险。'],
 ['新症状先想到药','加药或加量后坐不住、来回走，可能是静坐不能，和焦虑不一样。高热加上全身僵硬、意识变差，要警惕恶性综合征，立即呼叫 120。'],
 ['联系原处方医生','一般不良反应要跟踪体重、睡眠和生命体征，由原处方医生调整。不让患者自己停药。']]},
 {name:'连续照护',icon:'folder',ids:[12,13,14,15,27,28],pre:[1,3],topic:'一个月后，熟悉的面孔',lessons:[
 ['复诊先核对实际治疗','先核对实际用药，再看症状变化。'],
 ['疗效和代价一起问','对比基线和现在的体重、食欲、情绪及日间功能。改善和不良反应可以同时发生。'],
 ['工作安全也是结局','问清患者是否需要骑行、驾驶或操作机器。困倦可能影响安全，需讨论替代安排。']]},
 {name:'皮肤',icon:'sun',ids:[],pre:[0],topic:'看清形状、分布和时间',lessons:[
 ['先问时间，再看形状','一块皮疹存在多久、怎么变化，常常比它的颜色更有用。风团几个小时就消，湿疹会反复几年。'],
 ['看分布','对称还是一侧，屈侧还是伸侧，过不过身体中线。带状疱疹沿一侧神经分布。'],
 ['别急着涂激素','真菌感染涂了激素会暂时不痒，却越长越大。拿不准时先刮一点皮屑做镜检。']]},
 {name:'骨科与运动损伤',icon:'exam',ids:[],pre:[0],topic:'受伤经过，压痛点和警报信号',lessons:[
 ['受伤的动作','问清哪只脚、往哪边扭、当时能不能走四步。踝部骨折的可能性可以用骨性压痛点和负重来判断。'],
 ['不是所有关节痛都是扭伤','没有外伤的单关节红肿剧痛，要分清痛风和感染。发热、寒战时先想到化脓性关节炎。'],
 ['腰痛的红旗','双腿无力、会阴麻木、排尿困难，是马尾受压的信号，几个小时都不能等。']]},
 {name:'妇产与泌尿',icon:'drop',ids:[],pre:[0],topic:'尊重隐私，先排除急症',lessons:[
 ['先说明为什么要问','末次月经、性生活和避孕都和诊断有关。说清用途，单独询问，给对方不回答的余地。'],
 ['育龄女性腹痛','先确认是否可能怀孕。停经、一侧下腹痛、少量出血、头晕，要按异位妊娠破裂处理。'],
 ['尿路感染分上下','只有尿频尿急尿痛多在下尿路。加上发热、寒战、腰痛，提示累及肾脏，处理不同。']]},
 {name:'儿科',icon:'heart',ids:[],pre:[0],topic:'听家长说，也看孩子的样子',lessons:[
 ['看精神状态','孩子玩不玩、吃不吃、尿多不多，常常比体温数字更重要。叫不醒、压不褪色的皮疹是急症。'],
 ['数值要按年龄看','孩子的心率和呼吸本来就比大人快，血压比大人低。不要拿成人范围去套。'],
 ['教会家长','把药量、观察要点和什么时候必须回来写在纸上，让家长复述一遍。']]}
];
// 新病例自带科目编号，在这里归入各科。
cases.forEach((c,i)=>{if(c.track!=null&&!tracks[c.track].ids.includes(i))tracks[c.track].ids.push(i);});;
const trackOf=id=>tracks.findIndex(t=>t.ids.includes(id));
const mastered=i=>levelOf(i)>=topLevel;
function titleScreen(){
  closeStage();clearGuide();document.querySelectorAll('.passing').forEach(el=>el.remove());
  dialog.close();$('game').hidden=true;$('title').hidden=false;
  const again=state.started;
  // 门口的样子跟着存档走：到哪个季节，下班了就是夜里。
  const late=again&&closed();$('title').style.backgroundImage=again?`url('${frontPic(late)}')`:'';
  $('title').innerHTML=`<div class="main-menu">
    <h1>猫鱼诊所</h1>
    <div class="title-line"><i></i><strong lang="en">Maoyu Clinic</strong><i></i></div>
    ${btn('begin',`<span>▶</span> ${again?'继续执业':'开始执业'}`,'start-btn')}
    <p>${again?`${dateOf().full}　·　已接诊 ${state.history.length} 人`:'首班从全科基础开始'}</p>
  </div><div class="title-corner">${btn('handbook',icon('help'),'title-gear','玩法说明')}${btn('settings',icon('gear'),'title-gear','设置')}</div><footer>虚构医疗模拟游戏　·　仅供学习与娱乐</footer>`;
}
function basics(from,step){
  const chapters=tracks[0].lessons;
  const [title,img,,lead,first,second,note]=chapters[step];
  const last=step===chapters.length-1;
  const action=from==='help'?'看完了':'放回书架';
  const replay=state.started&&!practiceSave&&from!=='read';
  const nav=chapters.map(([,ic,label],i)=>`<button type="button" data-do="chapter:${i}" aria-pressed="${i===step}">${icon(ic)}${label}</button>`).join('');
  panel(icon('help')+'玩法说明',`<nav class="chapters" aria-label="带教章节">${nav}</nav>
    <div class="chapter"><small>周岚医生的带教笔记　${step+1} / ${chapters.length}</small>
    <h3>${title}</h3><p>${lead}</p>
    <ol><li>${first}</li><li>${second}</li></ol>
    <aside>${icon(img)}<span>${note}</span></aside></div>
    ${replay?'<div class="rehearse">'+btn('practice','重练首班','text-btn')+'<small>独立练习，不影响正式存档</small></div>':''}`,'lesson handbook',
    (step?btn('prevLesson','上一步','text-btn'):'')+
    btn(last?'finishLesson':'nextLesson',last?action:'下一步 ›','primary'),from==='help'?'close':'office:1');
  dialog.querySelector('.inner').scrollTop=0;
}
let practiceSave=null;
function practice(){
  if(practiceSave||!state.started)return;
  practiceSave=state;
  state={...newGame(),motion:state.motion};
  startShift();
}
function exitPractice(){
  if(!practiceSave)return;
  state=practiceSave;practiceSave=null;
  titleScreen();
}
const firstShift=()=>!state.legacy&&state.day===0;
const coaching=()=>firstShift()&&state.coach;
let lessonFrom='',tutorialPage=0,course=0;
function lesson(i,from,step=0){
  lessonFrom=from;tutorialPage=step;course=i;
  if(i===0)return basics(from,step);
  return training(i,from,step);
}
function startShift(){
  if(state.started&&state.phase!=='summary')return;
  if(state.started)state.day++;
  state.started=true;state.legacy=false;state.now=start;state.track=0;
  closeStage();state.missed=0;state.drops=rollDrops();state.line=dayPlan();prepareCast();state.afternoon='';state.converted=false;state.lastTale=null;
  state.phase='visit';state.visit=newVisit();greetFestival();startMorning();resume();morning();
}
function handleSchool(op,id){
  const n=Number(id);
  switch(op){
    case 'practice':practice();break;
    case 'exitPractice':exitPractice();break;
    case 'chapter':lesson(0,lessonFrom,n);break;
    case 'handbook':lesson(0,'help');break;
    case 'toggleCoach':state.coach=!state.coach;render();settings();break;
    case 'home':if(practiceSave)exitPractice();else titleScreen();break;
    case 'begin':if(!state.started)townIntro();else resume();break;
    case 'story':townIntro(n);break;
    case 'verdictDone':if(state.tale?.card)tellNext(state.tale);break;
    case 'closingDone':if(state.tale?.key==='main-dream'){state.tale.cut=true;save();showTale();}break;
    case 'chatSend':chatSend();break;
    case 'welcome':finishTyping();if(id==='skip')state.skipPre=true;startShift();break;
    case 'office':career(n);break;
    case 'skip':state.coach=false;render();if(dialog.open)dialog.classList.contains('book-modal')?showBook():dialog.classList.contains('diagnosis')&&dxForm();break;
    case 'restoreCoach':state.coach=true;render();break;
    case 'lesson':lesson(n,'read');break;
    case 'career':career();break;
    case 'shift':startShift();break;
    case 'learn':if(canStudy(n))lesson(n,'learn');break;
    case 'prevLesson':case 'nextLesson':lesson(course,lessonFrom,tutorialPage+(op==='prevLesson'?-1:1));break;
    case 'finishLesson':
      if(lessonFrom==='help')closePanel();
      else{
        if(lessonFrom==='learn'){if(canStudy(course))openExam(course);return true;}
        career(1);
      }break;
    case 'perk':case 'buy':shop(n,op==='buy');break;
    default:return false;
  }return true;
}
const rounds=[
  [[1,'问一句要紧的','点「问诊」，问她有没有胸痛、气短和吞咽困难。'],
   [4,'测量生命体征','点「体格检查」，再选「测量生命体征」。'],
   [99,'写诊断','都问清楚了。点「诊断与处置」。']],
  [[0,'寻找诱因','先问什么时候症状最明显。'],
   [1,'追问伴随症状','问清有无发热、喘息或咽部肿胀。'],
   [5,'做查体','做鼻腔及眼部检查，对照症状和接触史。'],
   [3,'用药前核对','从病历查看过敏和用药情况，稍后试用选药手册。'],
   [99,'练习查手册','先判断病名，再在处置计划里选择是否用药。']],
  [[0,'独立接诊','先问是怎么开始的。'],
   [1,'排查警报症状','有没有需要马上转诊的表现？'],
   [2,'问完剩下的情况','看看还有什么没问到。'],
   [99,'独立完成处置','按需检查，再诊断、处置和签字。']]
];
// 处置写到一半，还差哪一项要回诊室补：开药要问近期用药，没查到的关键线索也要补。
function coldOwed(){
  const v=state.visit;
  if(!coldLesson()||!v.tx)return;
  if(v.tx==='rx')return current().tx.includes(v.med)&&has(3)&&!has(2)?2:undefined;
  return v.tx==='care'?current().key.find(k=>!learned(current(),k,v.seen)):undefined;
}
function guideStep(){
  const owed=coldOwed(),name=owed!==undefined&&actions(current())[owed][0];
  const steps=name?[...rounds[0].slice(0,-1),[owed,owed===2?'核对近期用药':'补充线索',`点「${owed<3?'问诊':owed<6?'体格检查':'辅助检查'}」，选「${name}」，再回来签字。`],rounds[0].at(-1)]:rounds[index()];
  const i=steps.findIndex(([k])=>!has(k)),[k,label,detail]=steps[i];
  const tool=k<3?'ask':k<6?'exam':'lab';
  const target=k===99?'diagnose':k===3||menu===tool?'act:'+k:'menu:'+tool;
  return {i,k,label,detail,target,total:steps.length};
}
function guidance(){
  if(!firstShift()||state.phase!=='visit')return '';
  if(!state.coach)return btn('restoreCoach',icon('book')+' 展开带教','restore-coach');
  const {i,k,label,detail,target,total}=guideStep();
  // The first two patients get the full spotlight from stage.js. The third is a light reminder.
  const control=document.querySelector('#game [data-do="'+target+'"]');
  if(control&&index()>1)control.classList.add('hinted');
  const tip=menu&&target==='act:'+k&&k!==3?'选择「'+actions(current())[k][0]+'」':detail;
  return `<div class="coaching">${btn(target,`<b>${practiceSave?'练习':'带教'} ${i+1}/${total}　${label} ›</b><span>${tip}</span>`,'explain')}${btn('skip',index()>1?'收起':'跳过','skip')}</div>`;
}
function tipLine(title,msg){
  return `<div class="mentor">${icon('bag')}<div><b>${title}</b> ${msg}</div></div>`;
}
const coldLesson=()=>coaching()&&state.phase==='visit'&&caseId()===0;
const coldExample='paracetamol-for-adults';
function coldFeedback(id){
  switch(id){
    case coldExample:return '对乙酰氨基酚可缓解咽痛。核对复方感冒药成分，避免重复用药。';
    case 'ibuprofen-for-adults':return '布洛芬也能缓解咽痛。需先核对消化道溃疡史、肾病和合用药。';
    case 'amoxicillin':return '阿莫西林是抗生素，对普通感冒无效。本例没有明确细菌感染证据。';
    default:return '这项药物不适合本例的咽痛。请对照「常见用途」，再看对乙酰氨基酚。';
  }
}
function coldBookGuide(d){
  const ok=d&&current().tx.includes(d.id);
  const hint=!d?'没有找到药品，点下方药名重新查看。':coldFeedback(d.id)+(bookFrom!=='diagnose'?' 此处仅供查阅，开药请从处置单进入。':ok?' 核对后点「选用此药」。':'');
  return `<div class="cold-lesson${d&&!ok?' reconsider':''}">
    <div role="status"><b>${d&&!ok?'重新考虑':'林小满 · 咽痛'}</b>　${hint}</div>
    <div class="compare-drugs" aria-label="比较本例用药">${[coldExample,'ibuprofen-for-adults','amoxicillin'].map(id=>
      `<button type="button" data-do="compareDrug:${id}" aria-pressed="${id===d?.id}">${medicine(id).cn}</button>`).join('')}</div>
  </div>`;
}
function coldPlan(v){
  if(!v.tx)return ['选择处置','她症状轻，休息、补水就能好。选「非药物干预与随访」。','tx:care'];
  if(v.tx==='rx'){
    if(!v.med)return ['查药','点「查手册并选药」，先看对乙酰氨基酚，再比较布洛芬和阿莫西林。','pick'];
    if(!current().tx.includes(v.med))return ['重新选药',coldFeedback(v.med)+' 点药名改选，或改用非药物方案。','pick'];
    if(!has(3))return ['处方核对','点「查阅既往病历」核实过敏和用药记录。','verify'];
    if(!has(2))return ['核对近期用药','点「继续接诊」，在问诊中确认“这两天吃过什么药？”再签字。','close'];
  }else if(v.tx!=='care')return ['重新考虑','回顾症状和查体，比较「非药物干预与随访」与缓解咽痛的对症药。','tx:care'];
  const missed=v.tx==='rx'?current().key.find(k=>!learned(current(),k,v.seen)):coldOwed();
  if(missed!==undefined)return ['补充线索','签字前点「继续接诊」，补查「'+actions(current())[missed][0]+'」。','close'];
  return ['签字前核对',v.tx==='care'?'休息、补水，不好再来。':coldFeedback(v.med)+' 确认后签字，提交后不能再改。','sign'];
}
function guidePlan(){
  if(!coaching())return;
  const v=state.visit,n=index(),{k,label}=guideStep();
  const box=$('planCoach');
  let title='填写诊断',tip='',highlight='';
  if(v.label&&!v.locked){title='核对诊断';tip=(mobile()?'看过下面的说明，':'看过右边的说明，')+'点「确认诊断」，再选择处置。';highlight='lockDx';}else if(coldLesson()&&v.label===current().dx[0]){
    [title,tip,highlight]=coldPlan(v);
  }else if(k!==99){
    title='还可以补问或检查';tip='点「继续接诊」回到诊室，下一步建议'+label+'。已填的内容会保留。';highlight='close';
  }else if(!v.label){
    tip=v.draft.trim()?'从搜索结果点选病名，或换个短关键词。确认病名后就可以选处置。':
      ['在「呼吸与五官」的「感冒与咽喉」里找“普通感冒”，或直接输入“感冒”。','试试搜索“鼻炎”，结合诱因和眼部检查选择病名。','回想问诊和检查，选出最能解释主诉的诊断。'][n];
  }else if(coldLesson()){
    title='再想想线索';tip='对照流涕、咽痛和体温，试着在目录里找「普通感冒」。';
  }else if(!v.tx){
    title='选择处置';
    tip=n===1?'要练习查药，请选「开具或续用药物」。也可以选择非药物方案。':'判断是否需要用药或转诊，再选择一项处置。';
    highlight=n===1?'tx:rx':'';
  }else if(v.tx==='rx'&&!v.med){
    const usual=usualDrugs(v.label)[0];
    title='选药';tip=usual?'点一种药，看过下面的说明再签字。没列出来的药可以翻手册。':'点「查手册并选药」，阅读药品卡后点「选用此药」。';highlight=usual?'med:'+usual.id:'pick';
  }else if(v.tx==='rx'&&!has(3)){
    title='核对病历';tip='点用药下方的「查阅既往病历」，确认已查看用药和过敏记录。';highlight='verify';
  }else{
    title='签字前再看一遍';tip=(v.tx==='rx'?'核对所选药物和注意事项。':'确认诊断和处置计划。')+'提交后进入复盘，不能再改。';highlight='sign';
  }
  planGuide={title,tip,highlight};
  box.innerHTML=index()>1?tipLine(title,tip):'';
  dialog.querySelectorAll('.guide-focus').forEach(el=>el.classList.remove('guide-focus'));
  if(highlight)dialog.querySelector((highlight==='close'?'.foot ':'')+'[data-do="'+highlight+'"]')?.classList.add('guide-focus');
  else if(!v.label||coldLesson())$('dxentry')?.parentElement.classList.add('guide-focus');
  else dialog.querySelector('.grid').classList.add('guide-focus');
}
// Fictional report entries. No laboratory result is calculated from the patient.
const reports=[
 [['血常规 · 静脉全血','白细胞|6.4 ×10⁹/L|3.5–9.5','中性粒细胞|56 %|40–75','淋巴细胞|33 %|20–50'],['抗原检测 · 鼻拭子','甲 / 乙流|阴性|阴性','新冠病毒|阴性|阴性']],
 [['患者自记 · 近 7 天','午睡时间|约 2 小时','晚间咖啡因|有'],['甲状腺功能 · 血清','TSH|2.1 mIU/L|0.75–5.60','FT4|16 pmol/L|12–22']],
 [['家庭自测 · 近 14 天','平均收缩压|126 mmHg','平均舒张压|75 mmHg'],['生化 · 既往报告','肌酐|67 μmol/L|41–81','钾|4.2 mmol/L|3.5–5.3','钠|140 mmol/L|137–147']],
 [['PHQ-9 · 近两周','症状总分|17 / 27','第 9 项|0 / 3'],['血常规及甲功','血红蛋白|131 g/L|115–150','TSH|2.4 mIU/L|0.75–5.60']],
 [['特异性 IgE · 血清','花粉组合|阳性|阴性'],['血常规 · 静脉全血','白细胞|6.2 ×10⁹/L|3.5–9.5']],
 [['GAD-7 · 近两周','症状总分|15 / 21'],['甲状腺功能 · 血清','TSH|1.9 mIU/L|0.75–5.60','FT4|15 pmol/L|12–22']],
 [['床旁十二导联 · 急件','心室率|108 次/分','下壁导联|ST 段抬高','aVL 导联|ST 段压低'],['既往胃镜 · 半年前','胃黏膜|慢性炎症','时效|仅供回顾']],
 [['甲状腺功能 · 血清','TSH|2.0 mIU/L|0.75–5.60'],['家属提供 · 近 9 天','夜间睡眠|约 2 小时','日间疲倦|无']],
 [['静息十二导联','心率|76 次/分','节律|窦性','ST-T|无明显异常'],['血常规 · 静脉全血','血红蛋白|127 g/L|115–150']],
 [['既往报告 · 数月前','当时血锂|目标范围内','当前血锂|未知'],['床旁检测 · 毛细血管血','随机血糖|5.8 mmol/L']],
 [['床旁检测 · 毛细血管血','随机血糖|5.4 mmol/L'],['体位性血压 · mmHg','卧位|124/80','立位 3 分钟|122/78']],
 [['患者自记 · 较用药前','入睡时间|推迟约 1 小时'],['甲状腺功能 · 血清','TSH|2.3 mIU/L|0.75–5.60']],
 [['患者自记 · 用药日志','药品|舍曲林','恶心起始|用药第 2 天'],['电解质 · 血清','钠|139 mmol/L|137–147','钾|4.0 mmol/L|3.5–5.3']],
 [['睡眠日记 · 近 14 天','入睡延迟|2 晚','诱因|熬夜游戏'],['日间功能访谈','学习效率|基本恢复','明显嗜睡|无']],
 [['空腹生化 · 与出院时对比','血糖|5.1 → 6.2 mmol/L|3.9–6.1','甘油三酯|1.2 → 2.1 mmol/L|＜ 1.7'],['血常规 · 静脉全血','白细胞|6.8 ×10⁹/L|3.5–9.5','血红蛋白|145 g/L|130–175','血小板|230 ×10⁹/L|125–350']],
 [['床旁检测 · 毛细血管血','随机血糖|5.3 mmol/L'],['患者自记 · 近 14 天','平均睡眠|8 小时/晚']]
];
const consultNotes=['咽部检查需结合病程、咳嗽和全身状态。','结合睡眠习惯及物质使用史。','对照家庭血压及用药记录。','需直接询问自伤风险及既往躁狂表现。','核实症状和接触史的时间关系。','结合持续时间及生活功能判断。','警惕胸痛急症，立即安排转运。','核实风险行为，保障本人和他人安全。','如有压榨样胸痛或冷汗，按急症处理。','急性共济失调需紧急评估。','核对漏服时间和神经系统症状。','与基线体重及用药时间对比。','了解合用药及情绪安全。','结合日间功能和睡眠日记。','结合用药时间和糖脂代谢变化。','确认是否需要驾驶或操作机器。'];
const resp=[16,16,16,15,16,18,24,20,16,21,16,16,15,15,17,16];
function report(k){
  const c=current(),id=caseId(),name=patient()[0];
  let [title,summary]=actions(c)[k]||[],note='',rows=[],kind='';
  const lab=labFor(k);if(lab){const x=labResult(lab);kind=x.kind;rows=x.rows;title=x.name;summary=x.note;}else
  if(k===4){
    kind='护理记录 · 静息测量';title='生命体征';
    rows=['体温|'+c.v[0]+' ℃','心率|'+c.v[1]+' 次/分','呼吸频率|'+resp[id]+' 次/分','血压|'+c.v[2]+' mmHg','血氧饱和度|'+c.v[3]+' %'];
    summary=c.child?'孩子的心率和呼吸比大人快，按年龄对照。':'单次测量仅反映当前状态，请结合主诉与查体。';
  }else if(k===5){
    kind='门诊记录 · 专项查体';note=consultNotes[id];
    rows=c.examRows||examRows[id];summary=note;
  }else if(k===3){kind='档案室 · 既往记录';rows=['职业|'+patient()[3],'病历来源|社区健康档案'];}
  else{[kind]=c.reportPatch?.[k-6]||reports[id][k-6];rows=rowsOf(k);}
  const ref=rows.some(r=>r.split('|').length===3),art=chartArt(k,rows);
  return `<div class="report" role="region" aria-label="检查报告">
    <div class="report-name">${icon(k===3?'folder':k<6?'exam':'lab')}<b>${title}</b>${btn('chart','返回病历','text-btn')}</div>
    <div class="report-id">${name}　${patient()[1]}　${patient()[2]} 岁<span>No. ${serial(number())} · ${clock(state.visit.stamps?.[k]??state.now)}</span></div>
    <div class="type-line">${kind}${k===6&&hasScale(id)?btn('scale:'+fixedSheets[id][0],'复核答卷','text-btn'):''}</div>
    <table><thead><tr><th>项目</th><th>结果</th>${ref?'<th>本院参考</th>':''}</tr></thead>
    <tbody>${rows.map(row=>{const [label,value,range]=row.split('|');return `<tr><td>${label}</td><td class="${value==='阳性'||/[↑↓]/.test(value)||stUp(value)||value.includes('→')?'flag':''}">${value}</td>${ref?`<td>${range||'—'}</td>`:''}</tr>`;}).join('')}</tbody></table>
    ${art}${k>3&&c.hard?'':`<div class="impression"><b>${k===3?'既往摘要':k===5?'查体提示':'报告提示'}</b>${summary}</div>`}
    ${reportNotes(k)}
    ${coaching()&&mobile()?btn(guideStep().target,'带教下一步 · '+guideStep().label+' ›','text-btn report-guide'):''}
  </div>`;
}
const aliases=[
 '感冒|上呼吸道感染|上感|病毒性上呼吸道感染|急性上呼吸道感染|普通感冒|急性鼻咽炎|URI|common cold',
 '失眠|失眠症|短暂性失眠|应激性失眠|急性失眠',
 '高血压|原发性高血压|高血压病|高血压控制良好',
 '抑郁|抑郁症|抑郁障碍|抑郁发作|重性抑郁障碍|MDD',
 '变应性鼻炎|花粉症|过敏性鼻炎|花粉过敏',
 '焦虑症|广泛性焦虑|广泛性焦虑障碍|GAD',
 '心梗|急性心肌梗死|心肌梗死|急性冠脉综合征|急性冠状动脉综合征|ACS|STEMI|急性心梗',
 '躁狂|躁狂发作|双相情感障碍躁狂发作|双相障碍躁狂发作|躁狂症',
 '反流|胃食管反流病|胃酸反流|GERD',
 '锂中毒|锂盐中毒|碳酸锂中毒|锂蓄积中毒',
 '停药反应|文拉法辛停药反应|抗抑郁药停药综合征|撤药反应|文拉法辛撤药反应|抗抑郁药撤药综合征',
 '哌甲酯不良反应|哌甲酯副作用|兴奋剂副作用',
 '舍曲林副作用|舍曲林不良反应|舍曲林相关恶心|SSRI不良反应',
 '失眠改善|失眠缓解|短期失眠缓解|失眠好转',
 '奥氮平代谢不良反应|奥氮平副作用|奥氮平不良反应|奥氮平相关体重增加|抗精神病药相关代谢异常',
 '西替利嗪不良反应|西替利嗪副作用|西替利嗪嗜睡|抗组胺药嗜睡|西替利嗪相关嗜睡|药物性嗜睡'
];
const normalize=s=>s.toLowerCase().replace(/疑似|考虑|可能|[？?。\s]/g,'');
// Prefer case headings to their shorter, equivalent entries in the directory.
reports.push(...extraCases.map(c=>c.reports));consultNotes.push(...extraCases.map(c=>c.note));
resp.push(...extraCases.map(c=>c.resp));aliases.push(...extraCases.map(c=>c.alias));
const diagnoses=[...new Map([...cases.flatMap(c=>c.dx),...extraDx.map(x=>x[1]),...cases.map(c=>c.dx[0])].map(name=>[normalize(name),name])).values()].sort((a,b)=>a.localeCompare(b,'zh-CN'));
function terms(name){
  return [name,...cases.flatMap((c,i)=>c.dx[0]===name?aliases[i].split('|'):[])].map(normalize);
}
function lookup(s){s=renameDx(s.trim());return diagnoses.find(n=>terms(n).includes(normalize(s)));}
function resultsFor(s){
  const q=normalize(s);
  return diagnoses.filter(n=>terms(n).some(t=>t.includes(q))).sort((a,b)=>Number(terms(b).includes(q))-Number(terms(a).includes(q)));
}
// Group by name so adding a diagnosis never shifts another entry's category.
const dxGroups=[
  ['呼吸与五官','exam',['普通感冒','急性咽炎','急性细菌性扁桃体炎','肺炎','过敏性鼻炎','细菌性鼻窦炎']],
  ['心血管与胸痛','heart',['高血压急症','疑似急性冠脉综合征','心力衰竭','胸壁肌肉拉伤']],
  ['消化与代谢','lab',['胃食管反流','急性胃肠炎','低血糖','甲状腺功能亢进']],
  ['精神心理','ask',['重性抑郁障碍','双相Ⅰ型障碍（躁狂发作）','广泛性焦虑障碍','惊恐发作','适应障碍']],
  ['睡眠与神经','clock',['短期失眠','慢性失眠','睡眠不足','睡眠呼吸暂停','生理性震颤']],
  ['药物相关','pill',['疑似锂中毒','疑似抗抑郁药停药反应','疑似舍曲林初期不良反应','疑似兴奋剂相关不良反应','疑似抗精神病药代谢不良反应','抗组胺药相关嗜睡','药物相关低血压','戒断综合征']],
  ['皮肤','sun',[]],['骨骼肌肉','exam',[]],['妇产与泌尿','drop',[]],['儿童','heart',[]],
  ['强迫与创伤','folder',[]],['精神病性与物质','exam',[]],['发育与进食','clock',[]],['未见异常','star',[]]
];
for(const [g,name] of extraDx)dxGroups[g][2].push(name);
const ungrouped=diagnoses.filter(n=>!dxGroups.some(([, ,names])=>names.includes(n)));
if(ungrouped.length)dxGroups.push(['其他','folder',ungrouped]);
// 诊断菜单：左侧大类，右侧上方小类。只管怎么摆，说明和治疗仍按 dxGroups 的位置取。新增病名要在这里放一个位置，漏放的归到「其他」。
const dxMenu=[
  ['呼吸与五官',[['感冒与咽喉','普通感冒|流行性感冒|急性咽炎|急性细菌性扁桃体炎|传染性单核细胞增多症'],['肺部','肺炎|支气管哮喘|慢性阻塞性肺疾病|肺结核|自发性气胸'],['鼻与口腔','过敏性鼻炎|细菌性鼻窦炎|口腔溃疡|单纯疱疹|口腔念珠菌病'],['眼','细菌性结膜炎|过敏性结膜炎|麦粒肿|霰粒肿|角膜异物|急性闭角型青光眼|眼眶蜂窝织炎'],['耳','耵聍栓塞|突发性耳聋|急性中耳炎|外耳道炎']]],
  ['心血管',[['血压','高血压|高血压急症|白大衣高血压|隐匿性高血压|夜间高血压|药物相关血压升高|药物相关低血压|降压药过量'],['胸痛与心衰','疑似急性冠脉综合征|稳定型心绞痛|胸壁肌肉拉伤|心力衰竭'],['心律','心房颤动|阵发性室上性心动过速|室性早搏|三度房室传导阻滞'],['血栓','疑似肺栓塞|下肢深静脉血栓']]],
  ['消化与代谢',[['胃肠','急性胃肠炎|胃食管反流|消化性溃疡|功能性便秘|肠梗阻|急性阑尾炎|功能性腹痛'],['内分泌','2 型糖尿病|低血糖|甲状腺功能亢进|甲状腺功能减退'],['贫血与电解质','缺铁性贫血|疑似维生素 B12 缺乏|低钾血症']]],
  ['神经与睡眠',[['头痛与头晕','紧张性头痛|偏头痛|良性阵发性位置性眩晕'],['脑与神经','疑似短暂性脑缺血发作|脑梗死恢复期|脑卒中后吞咽障碍|颈椎病|糖尿病周围神经病变|生理性震颤'],['睡眠','短期失眠|慢性失眠|睡眠不足|睡眠呼吸暂停']]],
  ['精神心理',[['抑郁','重性抑郁障碍|持续性抑郁障碍|产后情绪低落|经前期烦躁障碍'],['双相','双相Ⅰ型障碍（躁狂发作）|双相Ⅱ型障碍（抑郁发作）'],['焦虑','广泛性焦虑障碍|惊恐障碍|惊恐发作|社交焦虑障碍|场所恐怖症'],['强迫与应激','强迫症|适应障碍|急性应激障碍|创伤后应激障碍'],['精神病性','短暂精神病性障碍|精神分裂症样障碍|精神分裂症|妄想障碍'],['发育','注意缺陷多动障碍|孤独症谱系障碍|抽动秽语综合征|短暂性抽动障碍|特定学习障碍|语言发育迟缓'],['进食与物质','神经性贪食|神经性厌食|酒精使用障碍'],['躯体与人格','躯体症状障碍|疾病焦虑障碍|边缘型人格障碍'],['记忆','阿尔茨海默病|轻度认知障碍']]],
  ['皮肤',[['过敏与炎症','急性荨麻疹|湿疹|接触性皮炎|银屑病|玫瑰糠疹|冻疮'],['感染','体癣|带状疱疹|脓疱疮|蜂窝织炎|疥疮']]],
  ['骨骼肌肉',[['肩与手','肩周炎|肩袖损伤|腕管综合征|桡骨茎突狭窄性腱鞘炎|桡骨远端骨折|桡骨远端骨骺损伤'],['腰背','急性腰肌扭伤|腰椎间盘突出|腰椎压缩性骨折|疑似马尾综合征'],['膝与踝','踝关节扭伤|踝部骨折|跟腱断裂|膝骨关节炎'],['关节炎','痛风性关节炎|化脓性关节炎']]],
  ['妇产与泌尿',[['泌尿','尿路感染|急性膀胱炎|急性肾盂肾炎|肾结石|前列腺增生|疑似睾丸扭转'],['妇产','原发性痛经|子宫内膜异位症|外阴阴道念珠菌病|细菌性阴道病|盆腔炎|疑似异位妊娠|疑似卵巢囊肿蒂扭转']]],
  ['儿童',[['发热与皮疹','手足口病|水痘|幼儿急疹|猩红热|川崎病|过敏性紫癜'],['呼吸','急性喉炎|急性支气管炎|儿童哮喘'],['急症','单纯性热性惊厥|疑似脑膜炎|疑似肠套叠']]],
  ['药物与中毒',[['精神科用药','疑似锂中毒|疑似抗抑郁药停药反应|疑似舍曲林初期不良反应|疑似 5-羟色胺综合征|疑似兴奋剂相关不良反应|疑似抗精神病药代谢不良反应|疑似抗精神病药所致静坐不能|疑似抗精神病药恶性综合征'],['其他用药','抗组胺药相关嗜睡|药物相关咳嗽|疑似他汀相关肌肉不良反应|戒断综合征'],['环境与中毒','中暑（热衰竭）|疑似一氧化碳中毒']]],
  ['未见异常',[['检查与评估','健康检查未见异常|未见精神障碍']]]
].map(([name,subs])=>[name,subs.map(([sub,list])=>[sub,list.split('|')])]);
{const placed=new Set(dxMenu.flatMap(m=>m[1].flatMap(x=>x[1]))),rest=dxGroups.flatMap(g=>g[2]).filter(n=>!placed.has(n));if(rest.length)dxMenu.push(['其他',[['其他',rest]]]);}
// 同一位患者反复打开诊断时，停在上次看的地方。
const dxViews=new WeakMap();
function setupDiagnoses(v){
  const field=$('dxentry'),list=$('dxlist'),sections=$('dxsections'),tabs=$('dxtabs');
  if(v.locked){guidePlan();return;}
  const open=names=>names.some(availableDx),subsOf=g=>dxMenu[g][1].map((x,i)=>[i,...x]).filter(x=>open(x[2]));
  const groups=dxMenu.map((m,i)=>i).filter(i=>subsOf(i).length);
  const place=name=>{for(const g of groups)for(const [i,,names] of subsOf(g))if(names.includes(name))return {group:g,sub:i};return {group:groups[0],sub:subsOf(groups[0])[0][0]};};
  const view=dxViews.get(v)||{...place(v.label),query:v.label?'':v.draft||'',top:0};
  dxViews.set(v,view);
  field.value=view.query;
  sections.innerHTML=groups.map(i=>`<button type="button" data-group="${i}" aria-controls="dxlist">${dxMenu[i][0]}</button>`).join('');
  function update(){
    const detail=$('dxdetail'),{group,sub,query}=view,mark=markRead(detail);
    detail.innerHTML=v.label?dxDescription(v.label):'<p class="dx-blank">选一个病名，这里会显示典型表现、鉴别要点和治疗。</p>';
    guidePlan();
    const items=(query?resultsFor(query):dxMenu[group][1][sub][1]).filter(availableDx);
    for(const button of sections.children)button.setAttribute('aria-pressed',String(!query&&+button.dataset.group===group));
    tabs.innerHTML=query?`<span role="status">搜索结果 ${items.length} 项</span>`:subsOf(group).map(([i,name])=>`<button type="button" data-sub="${i}" aria-controls="dxlist" aria-pressed="${i===sub}">${name}</button>`).join('');
    detail.scrollTop=0;returnRead(detail,mark);dialog.querySelector('[data-do="lockDx"]').disabled=!v.label;
    list.innerHTML=items.map(name=>{
      const chosen=v.label===name;
      return `<button type="button" data-dx="${diagnoses.indexOf(name)}" aria-pressed="${chosen}">${name}${chosen?'<b>✓</b>':''}</button>`;
    }).join('')||'<div class="dx-empty">没有匹配的病名，试试更短的关键词。<button type="button" class="text-btn" id="dxreset">清空搜索</button></div>';
    list.scrollTop=view.top;
  }
  const go=next=>{field.value='';if(!v.label)v.draft='';Object.assign(view,next,{query:'',top:0});update();};
  list.onscroll=()=>{view.top=list.scrollTop;};
  sections.onclick=e=>{
    const target=e.target.closest('[data-group]');
    if(target)go({group:+target.dataset.group,sub:subsOf(+target.dataset.group)[0][0]});
  };
  tabs.onclick=e=>{
    const target=e.target.closest('[data-sub]');
    if(target)go({sub:+target.dataset.sub});
  };
  field.oninput=()=>{
    const text=field.value.trim();
    if(text){const found=lookup(text);v.draft=text;v.label=availableDx(found)?found:'';}else if(!v.label)v.draft='';
    Object.assign(view,{query:text,top:0});
    $('missing').textContent='';
    save();update();
  };
  list.onclick=e=>{
    if(e.target.id==='dxreset'){go({});return;}
    const button=e.target.closest('[data-dx]');
    if(!button)return;
    v.label=v.draft=diagnoses[+button.dataset.dx];
    view.top=list.scrollTop;
    $('missing').textContent='';
    save();update();
    if(mobile())$('dxdetail').scrollIntoView({block:'nearest'});
    else dialog.querySelector('[data-do="lockDx"]')?.focus({preventScroll:true});
  };
  field.onkeydown=e=>{
    if(e.key!=='Enter'||e.isComposing)return;
    e.preventDefault();
    const options=list.querySelectorAll('[data-dx]');
    if(options.length===1)options[0].click();
    else (list.querySelector('[aria-pressed=true]')||options[0])?.focus();
  };
  update();
}
const replies=[
 '那明天还能去工作室吗？我也怕把感冒传给同事。','我今晚就要赶论文了，有什么办法能调整过来吗？','如果下个月血压还这么稳，我还得继续量吗？','我有点担心吃药会影响上班。能和我讲讲有哪些选择吗？','店里还有这么多花，我要怎么防护才好？','要是又开始担心，我该怎么做？','医生，还是很疼……请帮我叫救护车。','我哪有病啊？我还有好多事要做！','要是又加班，晚饭能怎么安排呢？','我还是站不稳，您跟我老伴说吧。','忘了吃的那几天，我需要补回来吗？','睡不好还瘦了，这些情况我该怎么记？','这种恶心需要马上回去找开药的医生吗？','看来周末的作息也得改一改。','体重涨了这么多，我有点担心。','那今天我还是请同事帮我送花吧。'
];
replies.push(...extraCases.map(c=>c.reply));
function wallArt(){
  // Framed mountain print in the coordinate system of the clinic wall.
  return `<g transform="translate(855 127)">
    <path fill="#364331" opacity=".45" d="M8 8h214v344H8z"/><path fill="#432e31" d="M0 0h214v344H0z"/>
    <path fill="#ae673d" d="M4 4h206v336H4z"/><path fill="#f0b477" d="M4 4h206v5H9v328H4z"/>
    <path fill="#674431" d="M14 14h186v316H14z"/><path fill="#ffeece" d="M17 17h180v310H17z"/>
    <g transform="translate(30 30) scale(4)">
      <path fill="#71b7ca" d="M0 0h38v71H0z"/><path fill="#aed9d6" d="M0 13h38v30H0z"/>
      <path fill="#f8dea8" d="M0 21h38v21H0z"/><circle fill="#ff985c" cx="12" cy="20" r="6"/>
      <path fill="#fff3cb" d="M0 9h6V7h6v2h3v1h3v1H0zm19 6h4v-2h4v-1h4v2h7v2H19z"/>
      <path fill="#6f97af" d="M0 33l9-9 6 5 10-13 13 14v20H0z"/>
      <path fill="#fff2da" d="M17 26l8-10 8 9-6-3-2 3-2-3z"/>
      <path fill="#34747b" d="M0 25l12 11 6-6 6 4 14-7v19H0z"/>
      <path fill="#255965" d="M0 33l16 10 22-6v9H0z"/>
      <path fill="#9bddce" d="M0 45h38v26H0z"/><path fill="#56a9b2" d="M0 49h19v1H0zm13 5h15v1H13zM0 59h38v12H0z"/>
      <path fill="#ffedaf" d="M8 46h7v1H8zm3 2h9v1h-9zm-4 4h9v1H7zm4 4h10v1H11z"/>
      <path fill="#204c51" d="M0 38l6 11H3l6 9H4l11 6 23-3v10H0z"/>
      <path fill="#40786a" d="M0 61l17 7 21-4v7H0z"/>
    </g></g>`;
}
// Group the findings by clinical domain instead of splitting by punctuation.
const examRows=[
 ['咽部|轻度充血，无脓性分泌物','肺部|双侧呼吸音清晰'],
 ['一般表现|略显疲惫','思维|清晰，现实检验完整','行为|无明显激越'],
 ['心脏|心律齐','肺部|未闻及湿啰音','双踝|无水肿'],
 ['言语|语速稍慢','情绪|低落，反复自责','注意力|下降','感知与思维|未见幻觉或妄想'],
 ['鼻黏膜|苍白、水肿','鼻腔分泌物|清水样','结膜|轻度充血'],
 ['言语|连贯','行为|反复搓手','注意力|受担忧影响','思维与感知|未见精神病性症状'],
 ['面色|苍白','皮肤|湿冷','脉搏|偏快'],
 ['言语|急促','思维|跳跃，自我评价膨胀','病识感|缺乏'],
 ['心肺|未见明显异常','腹部|腹软，无明显压痛'],
 ['震颤|粗大','构音|言语含糊','协调性|共济失调'],
 ['意识状态|清楚','言语|流畅','局灶缺损|未发现'],
 ['体重|65 kg','心律|齐','心脏杂音|未闻及明显杂音'],
 ['接触|良好','精神状态|无激越或意识改变','肌张力|无明显强直','脱水征|不明显'],
 ['精神状态|良好','思维|连贯','情绪|无显著异常'],
 ['体重|77 kg','腰围|较出院增加 4 cm'],
 ['意识|清楚','警觉性|稍困倦','局灶缺损|未发现']
];
examRows.push(...extraCases.map(c=>c.rows));
function chartMessage(k,c){
  if(k===3)return ['病历已调取',c.history];
  if(k===4)return ['体征已记录',`体温 ${c.v[0]} ℃，血压 ${c.v[2]} mmHg，心率 ${c.v[1]} 次/分。`];
  if(k===5)return [c.child?'家长':patient()[0],castOf()?.mods?.reply||castOf()?.reply||replies[caseId()]];
  if(k>=6&&k<200&&c.hard&&!(k===6&&hasScale(caseId())))return ['报告已归档',testName(k)+'　报告出来了。'];
  const lab=labFor(k);if(lab){const x=labResult(lab);return ['报告已归档',x.name+'　'+x.note];}
  if(k>=6&&k<8)return ['报告已归档',c.tests[k-6][0]+'　'+c.tests[k-6][1]];
}

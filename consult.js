// 剧情里的看诊：先检查，再诊断，再处置。
// 每个条目：track 科目，checks [检查, 结果, 是否关键]，dx 第一项为正确诊断，tx 第一项为合适处置，why 周岚的点评，done 之后的旁白。
// first：处置前要先做的几件事 [问题, [做法, 是否合适], 旁白]。旁白不写时按等救护车算。
const consults={
 backPill:{track:0,checks:[['问外伤、发热和大小便','没摔过，没有发热、下肢无力，大小便正常。',1],['腰背与直腿抬高检查','两侧腰肌都说疼，按压时位置前后不一。直腿抬高阴性，双腿肌力正常。',1],['查以往用药记录','近三个月在两家诊所开过曲马多，间隔越来越短。',1]],
  dx:['腰痛，需评估止痛药依赖','腰椎骨折','肾结石'],tx:['非药物止痛，另约用药评估','照要求再开一次强效止痛药','卧床休息一个月'],why:'没有骨折和神经受压的信号，但止痛药越用越密。疼痛要认真对待，依赖风险也要当面谈。'},
 fall:{track:0,checks:[['头颈和意识','没有撞到头，没有头痛呕吐，脖子活动正常。',1],['膝部伤口','右膝擦破一片，有沙粒，没有活动性出血。',1],['膝关节活动','能负重走路，没有骨头按压痛。']],
  dx:['膝部皮肤擦伤','膝关节骨折','脑震荡'],tx:['冲洗清创、包扎，约好换药','直接涂药膏盖住沙粒','打石膏固定'],why:'先排除头颈伤，再处理伤口。沙粒要冲干净，再包扎。'},
 scald:{track:0,checks:[['烫伤经过和冲水时间','热油溅的，只在水龙头下冲了两分钟。',1],['创面范围和深度','左手背约半个手掌大，发红，有两个完整的小水疱，按压会疼。',1],['手指活动','五个手指都能弯曲，感觉正常。']],
  dx:['左手背浅二度烫伤','接触性皮炎','深度烧伤'],tx:['继续流动清水冲 20 分钟，盖敷料并约换药','挑破水疱再涂牙膏','冰块直接敷'],why:'受伤三小时内用流动的凉水冲 20 分钟仍然有用。不挑水疱，不抹牙膏和油。'},
 coldGirl:{track:0,checks:[['咽部检查','咽部轻度充血，扁桃体没有渗出。',1],['体温和呼吸','37.4 ℃，双肺呼吸音清晰。',1],['过敏和用药','没有药物过敏，也没吃过药。']],
  dx:['普通感冒','急性细菌性扁桃体炎','肺炎'],tx:['休息补水，咽痛时用对乙酰氨基酚','开一周抗生素','输液三天'],why:'流涕、轻咳、低热，没有细菌感染的证据，对症处理就好。'},
 blood:{track:0,checks:[['看皮肤和牙龈','四肢散在淤青和针尖样出血点，牙龈渗血。',1],['测体温和心率','体温 38.4 ℃，心率 116 次/分，面色苍白。'],['急查血常规','血红蛋白 62 g/L，血小板 18 ×10⁹/L，均明显降低。白细胞分类异常，可见疑似幼稚细胞。',1]],
  dx:['疑似严重血液系统疾病','厨房太热引起的中暑','牙龈炎'],tx:['120','补铁，一个月后复查','先开退烧药，等订婚后再查'],why:'反复发热、出血和血象异常要按急症转诊，小镇诊所不能确诊，也不能等。'},
 sprain:{track:0,checks:[['受伤经过','弯腰搬瓷砖时突然一紧，没有摔倒。',1],['腿麻、无力和大小便','都没有，走路时腰僵。',1],['腰部检查','右侧腰肌紧张、压痛，直腿抬高阴性。']],
  dx:['急性腰肌扭伤','腰椎间盘突出伴神经受压','泌尿系感染'],tx:['尽量保持轻活动，短期止痛药','绝对卧床两周','马上做手术'],why:'没有神经受压的表现。躺着不动反而好得慢，疼得能忍时就轻轻活动。'},
 dust:{track:0,checks:[['粉尘接触和防护','拆房子两个月，常常不戴口罩。',1],['肺部听诊','双肺呼吸音稍粗，没有湿啰音，血氧 97%。',1],['咳嗽时间','断断续续五周，没有发热、咯血和消瘦。',1]],
  dx:['粉尘相关的咳嗽，待查','普通感冒','肺炎'],tx:['戴防尘口罩，转胸片和肺功能检查','只开止咳糖浆，照常上工','自己加一种抗生素'],why:'咳了五周又有粉尘接触，要查胸片和肺功能，还要先离开灰尘。'},
 cut:{track:0,checks:[['伤口深度','掌心 2 厘米裂口，边缘整齐，没有看到肌腱。',1],['手指感觉和活动','五指屈伸有力，指尖感觉正常。',1],['破伤风免疫','上一次打针至少十年前，小时候有没有打全也说不清。',1]],
  dx:['手掌浅表裂伤','肌腱断裂','伤口感染'],tx:['清创缝合，补打破伤风疫苗，再评估免疫球蛋白','创可贴贴一下就行','先开抗生素，不处理伤口'],why:'先确认肌腱和神经没伤到，再清创缝合。伤口沾了灰土，以前的针又说不清有没有打全，除了补疫苗，还要评估破伤风免疫球蛋白。'},
 hungry:{track:1,checks:[['指尖血糖','3.4 mmol/L，偏低。早饭没吃，午饭也没顾上。',1],['血压和心率','108/70 mmHg，92 次/分，手心出汗。',1],['静息心电图','窦性心律，没有缺血改变。']],
  dx:['没按时吃饭引起的低血糖','高血压急症','疑似急性冠脉综合征'],tx:['马上喝含糖饮料，15 分钟后复测','开降压药','让他先回去干活'],why:'人清醒能吞咽，先补快速吸收的糖再复测。反复发作还要查别的原因。'},
 shoulder:{track:0,checks:[['肩部活动','抬手到肩膀高度最疼，再往上反而轻些。',1],['手臂力量和感觉','力气正常，手指不麻。',1],['胸闷和出汗','没有，走路上楼都不影响。',1]],
  dx:['肩袖劳损','心脏引起的放射痛','颈椎骨折'],tx:['双氯芬酸凝胶外用，配合肩部锻炼','肩膀完全不动一个月','长期吃强效止痛药'],why:'先排除心脏问题。外用药加上循序渐进的活动，比完全不动恢复得好。'},
 widow:{track:2,checks:[['睡眠和作息','夜里醒三四次，白天在藤椅上打盹。',1],['记性和定向','日期、地址都答得清楚。记三个词，过五分钟说出两个，刚说过的话偶尔重复。',1],['情绪筛查','吃饭、买菜都有兴致，没有持续的低落。'],['独居安全','院门常常没锁，厨房的火记得关。']],
  dx:['短期失眠，记忆力需要随访','抑郁发作','甲状腺功能亢进'],tx:['规律作息，两周后请家人陪同复诊','开长期安眠药','告诉她年纪大了都这样'],why:'老人用安眠药容易跌倒，先调整作息。记忆筛查差一点，还不能下结论，她说的有些话也要请家人来核对。'},
 night:{track:2,checks:[['变化从什么时候开始','两个月前慢慢出现，这三周几乎每晚都有。',1],['体温、尿检和血检','体温 36.6 ℃，尿检、血糖、电解质和甲状腺功能都正常。',1],['核对正在吃的药','没有新加的药，也没有自己买药吃。',1],['记忆和画钟测试','能跟着对话，注意力没有时好时坏。日期说错两天，五分钟后只记得一个词，钟面的数字挤在一边。',1],['静息心电图','窦性心律，72 次/分，没有传导阻滞。']],
  dx:['疑似阿尔茨海默病，伴幻觉','谵妄','精神分裂症'],first:['转诊单上写哪些用药建议？选两项。',[['多奈哌齐，确诊后从每晚 5 mg 开始',1],['抗精神病药先不用，由专科权衡',1],['地西泮每晚一片，让她睡着',0],['氟哌啶醇长期吃，先压住幻觉',0]],'把诊所的用药建议写进转诊单。'],tx:['转县精神病院确诊，安排夜间陪护，回诊所复查','只开安眠药让她睡着','晚上把院门反锁，不让她出来'],why:'起病慢，注意力还跟得上，没有发热和新用药，不太像谵妄，要想到阿尔茨海默病。能治的原因先查掉，药从小剂量开始。抗精神病药对老人风险大，她很痛苦或有危险时才由专科来用。'},
 quiet:{track:2,checks:[['睡眠和白天状态','夜里醒一两次，白天能买菜做饭。',1],['看见、听见不存在的人','近一个月没有了。',1],['按时服药和不适','多奈哌齐由儿媳分装，没有漏。没有恶心、头晕，也没有跌倒。',1],['心率','68 次/分，律齐。']],
  dx:['阿尔茨海默病，幻觉已缓解','谵妄','药物中毒'],tx:['多奈哌齐继续吃，按约复诊，安排人陪伴','好了就停药','自己加量巩固'],why:'症状少了，她的孤单还在。药不能自己停，每次来都要问心跳慢不慢、有没有头晕跌倒。陪伴也是处置的一部分。'},
 examSleep:{track:2,checks:[['算一算能睡的时间','夜里两点睡，七点起，满打满算五小时。',1],['咖啡和手机','下午两杯咖啡，睡前还在手机上背单词。',1],['情绪和安全','着急，但没有伤害自己的想法。',1]],
  dx:['睡眠不足，作息压缩','慢性失眠','躁狂发作'],tx:['记睡眠日记，每天多留一小时睡觉','开吃了不困的安眠药','靠咖啡顶到考完'],why:'他是没留够时间睡，不是睡不着。先把时间还给睡眠。'},
 mock:{track:2,checks:[['担心的程度','每天都在担心考不上，停不下来，快三个月。',1],['GAD-7 量表','12 分，中度焦虑。',1],['咖啡因','一天三杯咖啡，心跳快时还在喝。'],['情绪和安全','没有持续低落，没有想伤害自己，愿意告诉父母。',1]],
  dx:['适应障碍，伴焦虑','广泛性焦虑障碍','注意缺陷多动障碍'],tx:['减咖啡，规律睡眠，约心理治疗，两周后再评','再早起一小时补进度','开提高注意力的药'],why:'焦虑由备考引起，已经影响睡眠和学习，可以诊断适应障碍。广泛性焦虑障碍要持续六个月以上，担心的事也不止一件。先做心理治疗，两周后再评一次。'},
 countdown:{track:2,checks:[['静息心电图','窦性心律，104 次/分，没有缺血改变。',1],['GAD-7 量表','16 分，重度焦虑，比上次高 4 分。',1],['咖啡因和进食','今天喝了四杯咖啡，只吃了一个包子。'],['直接询问安全风险','没有伤害自己的想法，愿意让家里人知道。',1]],
  dx:['适应障碍，伴焦虑，考前加重','疑似急性冠脉综合征','惊恐障碍'],first:['用药怎么安排？选两项。',[['舍曲林小剂量开始，先开一周的量',1],['说清楚头两周可能更心慌，难受随时打电话',1],['阿普唑仑每天吃，开到考试结束',0],['普萘洛尔和咖啡一起用，撑到考完',0]],'先把用药定下来，再约复诊。'],tx:['停咖啡，一周内复诊，必要时转县精神病院','药开到考试结束，不用复诊','劝他再忍两周'],why:'心悸先排除躯体问题，再直接问安全。分数升到重度，可以用药，年轻人头几周要勤复诊。舍曲林要两到四周才起效，下周还这样就转县精神病院一起看。'},
 headache:{track:0,checks:[['头痛的样子','两边太阳穴像箍着，下午重，没有呕吐和怕光。',1],['危险信号','没有突然剧痛、视物重影、发热或手脚无力。',1],['血压','108/68 mmHg。']],
  dx:['紧张性头痛','偏头痛','高血压急症'],tx:['规律睡眠，疼时短期用对乙酰氨基酚','每天固定吃止痛药预防','马上做开颅手术'],why:'双侧紧箍感，没有危险信号，多半是紧张性头痛。止痛药偶尔用，不天天吃。'},
 headache2:{track:0,checks:[['一个月疼几天，吃几次药','疼十五天，几乎疼一次吃一次。',1],['危险信号','没有突然剧痛、发热、视物重影。',1],['睡眠','投简历到半夜，每天睡五个多小时。']],
  dx:['频发紧张性头痛，警惕止痛药过量使用','普通感冒','颅内出血'],tx:['记头痛日记，限制止痛药天数，约复诊','止痛药加倍','换一种更强的止痛药天天吃'],why:'止痛药吃得太勤，头痛反而会更频繁。先记日记，把吃药天数降下来。'},
 chest:{track:1,checks:[['静息心电图','窦性心律，96 次/分，没有缺血改变。',1],['胸闷和活动的关系','搬货爬楼不加重，闲下来想事情时更明显。',1],['甲状腺功能','在参考范围内。',1]],
  dx:['压力与睡眠不足引起的心悸','疑似急性冠脉综合征','甲状腺功能亢进'],tx:['调整睡眠，约一周后复查，胸痛立即就医','开提神的药','不用管它'],why:'胸闷先查心脏，查完再谈压力。没有哪种药能代替睡觉。'},
 pregnancy:{track:3,checks:[['孕周','孕 9 周，胎心已经看到。',1],['逐个核对药盒','叶酸在吃，还有一盒布洛芬，头痛时吃过一片。',1],['过敏和产检','没有过敏，已在县医院建档。']],
  dx:['孕早期用药咨询','紧张性头痛','普通感冒'],tx:['停用布洛芬，带药盒请产科复核','所有药连叶酸一起停','以前能吃的现在都能吃'],why:'叶酸要继续。布洛芬在孕期不要自己吃，头痛先问产科。'},
 knee:{track:0,checks:[['疼的时间和晨僵','上下楼、走远路时疼，歇下来就好。早上僵十来分钟。',1],['膝关节检查','双膝活动时有摩擦感，骨性膨大，不红不热。',1],['血压和用药','152/88 mmHg。家里有降压药，想起来才吃。',1],['问外伤和发热','都没有。']],
  dx:['膝骨关节炎','急性化脓性关节炎','膝关节骨折'],tx:['外用双氯芬酸凝胶，练大腿前侧肌肉','长期口服布洛芬','卧床，尽量不走路'],why:'年纪、活动后疼和短暂晨僵，可以临床诊断膝骨关节炎。先用外用药，配合锻炼。他有高血压，不宜长期口服布洛芬。'},
 failing:{track:1,checks:[['测生命体征','血压 158/92 mmHg，心率 96 次/分，血氧 95%。'],['听心肺，按脚踝','双肺底少量湿啰音，两侧小腿一按一个坑。',1],['问夜里怎么睡','要垫两个枕头，平躺就憋。鞋带也系不上了。',1],['NT-proBNP、肾功能和电解质','NT-proBNP 1860 ng/L，高于 125 的参考上限。肌酐和血钾正常。',1]],
  dx:['疑似慢性心力衰竭','年纪大了，体力下降','膝骨关节炎加重'],tx:['呋塞米缓解水肿，一周内复查肾功能和电解质，本周转上级医院做心脏超声','多喝水，把腿抬高就好','加一盒布洛芬止痛'],why:'气喘、夜里不能平躺、双腿水肿，加上升高的 NT-proBNP，都指向心衰。利尿剂先减轻症状，病因要到上级医院查清楚。'},
 recheck:{track:1,checks:[['称体重，看下肢','比上次轻了 3 公斤，小腿不肿了。',1],['血压和心率','132/78 mmHg，74 次/分。',1],['核对药盒','四种药都在吃，格子一格没落。',1],['听心肺','双肺清，心律齐。']],
  dx:['慢性心力衰竭，目前稳定','急性心力衰竭','药物中毒'],tx:['维持方案，每天称体重，按约复诊','好了就把药停掉','自己把利尿剂加倍'],why:'症状稳定正是吃药的结果。体重几天内突然增加，要早点来。'},
 acute:{track:1,checks:[['测生命体征','血氧 86%，呼吸 32 次/分，心率 118 次/分，血压 168/96 mmHg。',1],['听双肺','两肺满布湿啰音，喘息声很重。',1],['看下肢和皮肤','双腿水肿，手脚发凉出汗。'],['问用药','邻居说，这一周药盒没动过，感冒了也没说。']],
  dx:['急性心力衰竭','支气管炎','惊恐发作'],first:['等车时先做什么？选两项。',[['扶他坐直，双腿下垂',1],['血氧低于 90%，给氧',1],['让他平躺休息',0],['多喝热水',0]]],tx:['120','开药带回家，明天复诊','先输液补液观察'],why:'血氧 86%，不能平卧，是急性心衰。坐直、双腿下垂、给氧，同时叫救护车。平躺和大量补液都会加重。'}
};
const probesNeeded=2;
let consultOrder={};
const orderFor=(id,kind)=>consultOrder[id+kind]??=shuffle(consults[id][kind].map((_,i)=>i));
function showConsult(id){
  const r=state.tale,c=consults[id],k=r.consult,{key}=r,who=c.name||(isMain(key)?stories[key][1]:neighbours[stories[key][0]][0]);
  const urgent=c.tx[0]==='120',right=k.dx===0,step=k.dx==null?(k.ready?1:0):c.first&&!k.firstDone?2:k.tx==null?3:4;
  const log=k.seen.map(i=>`<li class="${c.checks[i][2]&&owns(3)?'key':''}"><b>${c.checks[i][0]}</b>${c.checks[i][1]}</li>`).join('');
  const crumbs=['检查','诊断','处置'].map((t,i)=>`<span class="${i===Math.min(2,Math.max(0,step>=2?2:step))?'on':''}">${t}</span>`).join('<i>›</i>');
  let body='',foot='';
  if(step===0){
    body=`<div class="probes">${c.checks.map(([label],i)=>`<button type="button" class="option" data-do="probe:${i}" ${k.seen.includes(i)?'disabled':''}>${k.seen.includes(i)?'✓ ':''}${label}</button>`).join('')}</div>`;
    foot=`<button type="button" class="primary" data-do="toJudge" ${k.seen.length<Math.min(probesNeeded,c.checks.length)?'disabled':''}>写诊断 ›</button>`;
  }else if(step===1)body=`<h4>你的判断是？</h4><div class="probes one">${orderFor(id,'dx').map(i=>btn('judge:'+i,c.dx[i],'option')).join('')}</div>`;
  else if(step===2){
    body=`<h4>${c.first[0]}</h4><div class="probes">${c.first[1].map(([label],i)=>btn('aid:'+i,(k.aid.includes(i)?'✓ ':'')+label,'option '+(k.aid.includes(i)?'picked':''))).join('')}</div>`;
    foot=`<button type="button" class="primary" data-do="aidDone" ${k.aid.length<2?'disabled':''}>就这样做 ›</button>`;
  }else if(step===3)body=`${urgent?`<div class="call-row">${btn('treat:0',icon('siren')+'呼叫 120','ambulance')}</div>`:''}<h4>${urgent?'也可以这样处理':'怎么处置？'}</h4><div class="probes one">${orderFor(id,'tx').filter(i=>c.tx[i]!=='120').map(i=>btn('treat:'+i,c.tx[i],'option')).join('')}</div>`;
  else{
    const good=k.tx===0;
    body=`<div class="verdict ${right?'hit':'miss'}"><b>${right?'✓ 诊断正确':'✗ 诊断有出入'}</b>　${c.dx[0]}</div><div class="verdict ${good?'hit':'miss'}"><b>${good?'✓ 处置合适':'✗ 应当'}</b>　${c.tx[0]==='120'?c.call||'立即呼叫 120':c.tx[0]}</div><p class="zhou"><b>周岚</b>　${c.why}</p>`;
    foot=`<span class="gain">${tracks[c.track].name}经验 +${k.xp}　收入 ¥${k.fee}　声望 ${addSign(k.rep)}</span>${btn('consultEnd','继续 ›','primary')}`;
  }
  const el=stage.querySelector('.insert');
  stage.classList.add('consulting');
  el.innerHTML=`<section class="consult"><header>${icon('exam')}<b>${who}</b><nav>${crumbs}</nav></header>${log&&step<4?`<ul class="findings">${log}</ul>`:''}${body}${foot?`<footer>${foot}</footer>`:''}</section>`;
  const box=stage.querySelector('.dialogue');box.className='dialogue narration';
  box.innerHTML=`<p>${step===0?`先检查，至少做 ${Math.min(probesNeeded,c.checks.length)} 项。`:step===1?'把检查结果放在一起，想一想。':step===4?'看诊完成，听听周岚怎么说。':step===2?c.first[2]||'救护车还在路上，先把眼前的事做好。':'商量接下来怎么做。'}</p>`;
}
function consultRoute(op,id){
  const r=state.tale,block=r&&stories[r.key]?.[2][r.pos];
  if(!block?.consult||r.at<r.lines.length-1)return ['consult','probe','toJudge','judge','aid','aidDone','treat','consultEnd'].includes(op);
  const c=consults[block.consult],k=r.consult,n=+id;
  switch(op){
    case 'consult':finishTyping();r.consult??={seen:[],ready:false,dx:null,aid:[],firstDone:false,tx:null};break;
    case 'probe':if(!k||k.ready||k.seen.includes(n)||!c.checks[n])return true;k.seen.push(n);break;
    case 'toJudge':if(!k||k.seen.length<Math.min(probesNeeded,c.checks.length))return true;k.ready=true;break;
    case 'judge':if(!k?.ready||k.dx!=null)return true;k.dx=n;break;
    case 'aid':if(!k||k.firstDone)return true;k.aid=k.aid.includes(n)?k.aid.filter(x=>x!==n):[...k.aid,n].slice(-2);break;
    case 'aidDone':if(!k||k.aid.length<2)return true;k.firstDone=true;break;
    case 'treat':{
      if(!k||k.dx==null||k.tx!=null||c.first&&!k.firstDone)return true;
      k.tx=n;
      const keys=c.checks.flatMap((x,i)=>x[2]?[i]:[]),clue=k.seen.filter(i=>keys.includes(i)).length/keys.length;
      const aid=c.first?k.aid.filter(i=>c.first[1][i][1]).length/2:1,right=k.dx===0;
      k.xp=Math.round((right?8:0)+(n===0?6*(.5+aid/2):0)+6*clue);k.fee=right?80:40;k.rep=right?1:-1;
      k.rep=addFame(k.rep);
      if(known(c.track))gainXp(c.track,k.xp);else{state.xp??=[];state.xp[c.track]=xpOf(c.track)+k.xp;}
      break;
    }
    case 'consultEnd':{
      if(!k||k.tx==null)return true;
      const list=k.seen.map(i=>c.checks[i][0]).join('、'),plan=c.tx[0]==='120'?'呼叫 120':c.tx[0];
      const summary=`!检查：${list}。诊断：${c.dx[0]}。处置：${plan}。`;
      state.lastTale={day:calendarDay(),key:r.key,fee:k.fee,xp:k.xp,track:c.track,right:k.dx===0};
      r.result={dx:k.dx,tx:k.tx,xp:k.xp};r.consult=null;consultOrder={};stage.classList.remove('consulting');
      r.at=r.lines.length;r.lines.push(summary);r.pos++;r.shown=true;break;
    }
    default:return false;
  }
  save();showTale();return true;
}

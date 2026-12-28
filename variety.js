// 病例的变化：同一种病，每次来的人说法不同。变化在排班时抽好，存进 state.cast，复诊回看时照样还原。
// 有人只说一半，有人带着自己查来的结论，有人问到要紧处会岔开。变化随科目经验增多，界面上不提示。
const vagueTalk={
 0:['嗓子不舒服','也没什么大事，就是嗓子不太对劲。'],1:['白天没精神','白天老是没精神，干什么都慢半拍。'],3:['胃口不好、乏力','最近吃不下东西，浑身没劲。是不是胃的毛病？'],
 4:['鼻子和眼睛不舒服','一到干活的地方就难受，回家又好些。'],5:['肩颈发紧','肩膀脖子一直是紧的，按摩了好几回也没用。'],8:['胸口不舒服 3 周','胸口老是不舒服，我有点怕是心脏的问题。'],
 10:['头晕 2 天','这两天头老是晕，是不是没睡好？'],11:['瘦了、睡不好','最近瘦了点，晚上也睡不着。'],12:['胃不舒服 5 天','这几天胃里不太舒服，吃东西不香。'],
 14:['长胖了','裤子都穿不上了，您给我开点减肥的吧。'],15:['白天犯困','白天老打瞌睡，是不是身体虚了？'],16:['肚子不舒服 1 天','肚子不太舒服，可能是着凉了。'],
 17:['嗓子疼、没劲','嗓子疼，人也没劲，给我开点消炎的吧。'],19:['人瘦了、没劲','最近瘦了，也没劲。干活太累了吧。'],20:['乏力 3 个月','就是累，歇几天也缓不过来。'],
 22:['担心心脏','我觉得我心脏有毛病，可是别人都说没事。'],23:['睡不好、怕热','最近晚上睡不踏实，老觉得热。'],24:['乏力 1 个月','就是没劲，给我开点提神的吧。'],
 25:['头晕 4 天','头晕，老毛病了吧。'],27:['血压又高了','本子给您，您看看吧，又高上去了。'],28:['手脚发麻','手麻脚麻，上了年纪都这样吧。']
};
// 患者口里的病名，对应目录里的干扰项。
const layName={紧张性头痛:'神经性头痛',偏头痛:'偏头痛',过敏性结膜炎:'眼睛过敏',麦粒肿:'针眼',急性中耳炎:'中耳炎',口腔念珠菌病:'真菌感染',流行性感冒:'流感',过敏性鼻炎:'鼻炎',急性细菌性扁桃体炎:'扁桃体发炎',肺炎:'肺炎',广泛性焦虑障碍:'焦虑症',睡眠呼吸暂停:'睡眠呼吸暂停',心力衰竭:'心脏不好',惊恐发作:'心脏病',急性咽炎:'咽炎',普通感冒:'感冒',胃食管反流:'胃病',急性胃肠炎:'吃坏了肚子',低血糖:'低血糖',高血压急症:'血压太高了',甲状腺功能亢进:'甲亢',慢性失眠:'失眠症',尿路感染:'尿路感染',颈椎病:'颈椎病',重性抑郁障碍:'抑郁症',缺铁性贫血:'贫血',湿疹:'湿疹',体癣:'癣',急性荨麻疹:'过敏',接触性皮炎:'皮肤过敏',踝部骨折:'骨折',踝关节扭伤:'扭着了',糖尿病周围神经病变:'糖尿病引起的',肾结石:'肾结石',急性膀胱炎:'尿路感染',子宫内膜异位症:'子宫内膜异位',水痘:'水痘',外耳道炎:'外耳道发炎',创伤后应激障碍:'创伤后应激障碍',惊恐障碍:'惊恐障碍',适应障碍:'心情不好而已',注意缺陷多动障碍:'多动症',孤独症谱系障碍:'自闭症',抽动秽语综合征:'抽动症',社交焦虑障碍:'社恐',强迫症:'强迫症',神经性厌食:'厌食症',神经性贪食:'暴食症',睡眠不足:'没睡够',蜂窝织炎:'皮肤感染'};
const trapLines=[n=>`会不会是${n}啊？`,n=>`我自己觉得像${n}，也说不准。`,n=>`我妹妹得过${n}，她说听着差不多。`,n=>`上回在别处看，那边说像${n}。`,n=>`来之前我还跟家里人说，八成是${n}。`,n=>`前几年我有过一回${n}，这次感觉有点像。`,n=>`同事都说是${n}，我就过来看看。`,n=>`我最怕的就是${n}。`];
// 最近几位说过的句式先不用，免得听着重复。
const trapHeard=[];
function trapSay(name,child){
  const all=trapLines.map((_,i)=>i).filter(i=>!(child&&trapGrown.has(i))),fresh=all.filter(i=>!trapHeard.includes(i)),i=pickOne(fresh.length?fresh:all);
  trapHeard.push(i);if(trapHeard.length>8)trapHeard.shift();
  return trapLines[i](name);
}
// 只能是患者说自己的句子，家长带孩子来时不用。
const trapGrown=new Set([1,5]);
const chatter=['对了，窗台外头那盆花是谁养的？长得真好。','我车停在路边，不要紧吧？','等会儿还得去趟菜市场，今天鱼便宜。','排我前面那位咳得可厉害了。','您这儿跟我小时候来的时候不太一样了。','外头风真大，头发都吹乱了。'];
const dodges=['嗯……怎么说呢。','这个跟我的病有关系吗？……行，我说。','您等等，我想想啊。','您不问，我都没往那上头想。'];
const parentDodges=['这个我得想想……','平时不是我一个人带，我把知道的都告诉您。'];

// 同一种病里会改变处置的情况。字段会盖在原病例上，ask / brief / more 按下标替换。
const variants={
 0:[{lv:1,ask:{2:'今天早上喝了一包复方感冒药，成分没看，药袋子还在兜里。以前没有过敏。'},brief:{2:'早上服过复方感冒药，含对乙酰氨基酚'},tx:['care','ibuprofen-for-adults'],why:'病程短，有接触史，只有低热，支持普通感冒。复方感冒药里常含对乙酰氨基酚，再单独开一份会重复用药。'}],
 3:[{lv:2,ask:{1:'……想过。也想过要怎么做。这两天晚上最难熬。姐姐在外面等我，她还不知道。'},brief:{1:'有自杀想法和具体打算，近两晚加重',6:'PHQ-9 17 分，第 9 项 2 分'},more:{7:['有时候觉得，我不在了大家都轻松。……您能帮我跟姐姐说吗？','有自杀想法和打算，同意告诉姐姐']},
  sheet:[3,3,2,2,2,2,1,0,2],reports:{0:['PHQ-9 · 近两周','症状总分|17 / 27','第 9 项|2 / 3 ↑']},tests:{0:'总分 17 分，第 9 项不为 0，要立即当面追问安全。'},tx:['urgent'],quick:[6],advice:'不让患者独处，联系姐姐陪同，立即转急诊精神科评估',
  why:'症状符合重性抑郁障碍，更要紧的是已经有自杀想法和具体打算。此时先保证安全：有人陪着，告诉能帮忙的家人，立即转急诊，不是开了药约下周再来。'}],
 17:[{lv:2,ask:{2:'小时候打过青霉素，起了一身疹子，后来就再没敢用。'},brief:{2:'青霉素过敏，曾出现全身皮疹',3:'病历登记青霉素过敏'},history:'平素健康。登记有青霉素过敏，幼年用药后全身皮疹。',tx:['clarithromycin','azithromycin'],advice:'按疗程服完，两三天后还发热就回来换药，张口困难、呼吸费力或吞不下口水立即就医',drug:'clarithromycin',
  why:'高热、扁桃体渗出、颈前淋巴结压痛且没有咳嗽，链球菌抗原阳性，支持细菌性扁桃体炎。他对青霉素过敏，不能用阿莫西林，改用大环内酯类，并核对合用药。国内的链球菌对这类药耐药较多，两三天不见好就要换药。他当年只是出皮疹，也可以转诊评估能不能用头孢。'}],
 33:[{lv:1,history:'两年前胃溃疡出血住过院，医生嘱咐避免口服止痛药。无其他长期用药。',brief:{3:'胃溃疡出血史，避免口服非甾体抗炎药'},tx:['care','paracetamol-for-adults'],why:'能负重，关键骨点没有压痛，按渥太华踝关节规则不需要拍片，是踝关节扭伤。他有胃溃疡出血史，不宜口服布洛芬，先保护、抬高、冷敷，需要时用对乙酰氨基酚。'}],
 34:[{lv:2,history:'高血压，服氨氯地平。三天前因咽部感染在外院开了克拉霉素，还在吃。',brief:{3:'高血压；正在服克拉霉素'},tx:['review'],why:'第一跖趾关节夜间突发剧痛，尿酸升高，符合痛风急性发作。他正在吃克拉霉素，与秋水仙碱同用可能中毒，要先和上级医生商量替代方案。'}],
 37:[{lv:2,labs:{renal:{肌酐:'187 μmol/L ↑',note:'折算 eGFR 约 32 mL/min/1.73m²，与上月相近。'}},history:'慢性肾病，上月复查 eGFR 32 mL/min/1.73m²。无药物过敏。',brief:{3:'慢性肾病，eGFR 32'},tx:['review','fosfomycin'],why:'尿频、尿急、尿痛，尿检支持感染，没有发热和腰痛，是急性膀胱炎。肾功能明显减退时呋喃妥因效果差、风险高，可以用单剂磷霉素并留尿培养，或转诊按培养结果选药。'}],
 38:[{lv:1,history:'哮喘，曾在服用阿司匹林后急性发作。无其他长期用药。',brief:{3:'哮喘，阿司匹林诱发过发作'},tx:['paracetamol-for-adults','care'],why:'初潮后不久开始的经期头一两天绞痛，非经期不痛，符合原发性痛经。她用阿司匹林诱发过哮喘，布洛芬同样可能诱发，改用热敷和对乙酰氨基酚。'}],
 53:[{lv:3,main:'停酒两天，手抖、出汗、睡不着',say:'我停酒两天了，手抖、出汗，还睡不着。我想一口气把酒戒了，结果昨晚一宿没睡，您给我开点安神的吧。',ask:{0:'从昨天早上就抖，出汗，吐了两回。以前喝两口就好了，这回我硬扛着没喝。',2:'前天就一口没沾了。昨晚我看见墙上有虫子爬，喊我弟弟来看，他说什么也没有。'},brief:{0:'停酒后手抖、出汗、呕吐',2:'停酒 2 天，出现幻视',4:'心率 122，血压 164/100，体温 37.8 ℃',5:'大汗、粗大震颤，时间定向有误'},
  v:['37.8',122,'164/100',97],exam:['躯体与精神状态检查','全身大汗，双手粗大震颤，说错了日期，不时盯着墙角看。'],rows:['双手|粗大震颤','皮肤|大汗','定向力|说错日期','感知|疑有幻视'],tx:['urgent'],quick:[7],advice:'立即急救转运，交接饮酒量和停酒时间，不让他独处',
  why:'长期大量饮酒，停酒两天后出现大汗、震颤、心率和血压升高、幻视和定向错误，要警惕震颤谵妄，随时可能抽搐，属于急症。背后的诊断是重度酒精使用障碍。'}]
};
const patchList=(list,patch)=>patch?list.map((x,i)=>patch[i]??x):list;
// 把存下来的变化盖到原病例上。current() 和复盘都用它。
function caseView(id,mods){
  const c={...cases[id],source:id};
  if(!mods)return c;
  if(mods.ask&&!variants[id]?.[mods.variant]?.scenario)c.ask=mods.ask;
  const x=variants[id]?.[mods.variant];
  if(x){
    for(const k of ['tx','why','history','drug','advice','exam','quick','sheet','dx','time','psy'])if(x[k])c[k]=x[k];
    if('spec' in x)c.spec=x.spec;
    if(x.rows)c.examRows=x.rows;
    c.brief=patchList(c.brief,x.brief);
    // q 换掉对不上这种来法的问法：数字是三个主要问题，m 加数字是追问。
    c.ask=c.ask.map(([q,a],i)=>[x.q?.[i]??q,x.ask?.[i]??a]);
    if(x.more||x.q)c.more=c.more?.map((m,i)=>x.more?.[i]||x.q?.['m'+i]?[m[0],x.q?.['m'+i]??m[1],...(x.more?.[i]||[m[2],m[3]]),m[4]]:m);
    if(x.also&&c.also)c.also=c.also.map((m,i)=>x.also[i]?[m[0],m[1],...x.also[i]]:m);
    if(x.reports)c.reportPatch=x.reports;
    if(x.labs)c.labPatch=x.labs;
    if(x.tests)c.tests=c.tests.map(([n,t],i)=>[n,x.tests[i]??t]);
    if(x.follow){
      // 分组病例走 40–59，普通问诊走 20–29，不移动原编号。
      const field=c.groups?'also':'more',list=c[field]||[],k=(c.groups?40:20)+list.length;
      c[field]=[...list,x.follow];
      if(c.tx[0]!=='urgent')c.key=[...c.key,k];
    }
    if(x.probe)addProbes(c,x);
  }
  for(const k of ['main','say','v'])if(mods[k])c[k]=mods[k];
  c.dodge=mods.dodge;
  for(const k of ['hard','stray'])if(mods[k])c[k]=mods[k];
  return mods.eyes?wearEyes(c,mods.eyes):c;
}
const noDisorder='未见精神障碍',calmOdds=()=>[.09,.1,.1,.11,.13][levelOf(2)-1]??.1;
const pickOne=a=>a[Math.floor(Math.random()*a.length)];
// 病程、隐情、处方风险各自抽取；所有同义对白只占一个普通情境的权重。
function pickEncounter(id,lv){
  const list=variants[id]||[],lastSeen=new Map();
  let last;
  state.history.forEach((h,j)=>{
    if(h.id===id){last=h.mods?.variant??-1;lastSeen.set(last,j);}
  });
  const ordinary=i=>i===-1||list[i]?.look;
  const choices={season:[],probe:[],calm:[],dx:[],clinical:[],scene:[],voice:[]};
  list.forEach((v,i)=>{
    if(variantLevel(v)>lv||!inSeason(v)||v.dx&&!availableDx(v.dx[0]))return;
    const kind=v.scenario?'scene':v.probe?'probe':v.dx?(v.dx[0]===noDisorder?'calm':'dx'):v.when?'season':v.look?'voice':'clinical';
    if(i!==last&&!(ordinary(last)&&ordinary(i)))choices[kind].push(i);
  });
  const pick=pool=>{
    const fresh=pool.filter(i=>!lastSeen.has(i));
    return fresh.length?pickOne(fresh):pool.reduce((a,b)=>lastSeen.get(a)<lastSeen.get(b)?a:b);
  };
  const chance=(pool,first,again)=>pool.length&&Math.random()<(pool.some(i=>!lastSeen.has(i))?first:again);
  const {season,probe,calm,dx,clinical,scene,voice}=choices;
  if(chance(season,.65,.25))return pick(season);
  if(chance(probe,.5,.2))return pick(probe);
  if(calm.length&&Math.random()<calmOdds())return pick(calm);
  if(chance(dx,.5,.3))return pick(dx);
  if(chance(clinical,.4,.2))return pick(clinical);
  if(scene.length&&(ordinary(last)||chance(scene,.45,.2)))return pick(scene);
  return voice.length&&Math.random()<.85?pick(voice):-1;
}
// 按科目等级抽几样变化。急症只会说得含糊，不会乱指病名，也不会岔开话题。
function dealMods(id,say,age=baseOf(id)[2]){
  const c=cases[id],lv=levelOf(trackOf(id)),m={say},urgent=c.tx[0]==='urgent';
  const psychotic=/精神病|精神分裂|躁狂/.test(c.dx[0]);
  // 会改变处置的变体偶尔出现，换个来法的更常见，先挑还没见过的。
  const index=devPick?.id===id?devPick.v:pickEncounter(id,lv);
  if(index>=0){
    const v=variants[id][index];
    m.variant=index;
    if(v.main)m.main=v.main;
    if(v.say)m.say=v.say;
    if(v.v)m.v=v.v;
  }
  const scene=variants[id]?.[m.variant];
  if(scene?.scenario){
    // 没有自己的回话时用原病例的，晚上的留言也跟着原病例走。
    if(scene.reply)m.reply=scene.reply;
    return hardenMods(id,m);
  }
  const grave=urgent||variants[id]?.[m.variant]?.tx?.[0]==='urgent',vague=c.vague||vagueTalk[id],
    // 自带语气的来法不再插别的闲话。
    toned=!!variants[id]?.[m.variant]?.reply;
  const names=(variants[id]?.[m.variant]?.dx||c.dx).slice(1).flatMap(n=>layName[n]?[layName[n]]:[]);
  const bag=shuffle([vague&&!m.main&&'vague',!grave&&!psychotic&&names.length&&!/网上|上网|手机上|测试|会不会|是不是/.test(m.say)&&Math.random()<.4&&'trap',!grave&&!toned&&'dodge',!grave&&!toned&&!psychotic&&c.mood!=='low'&&!c.child&&'chat'].filter(Boolean));
  if(variants[id]?.[m.variant]?.dx||variants[id]?.[m.variant]?.probe)m.reply=variants[id][m.variant].reply;
  else if(variants[id]?.[m.variant]?.look)m.reply=variants[id][m.variant].reply||(c.child?null:pickOne(plainThanks));
  const count=[[0],[0,1,1],[1,1,2],[1,2,2],[2,2,3]][lv-1];
  const take=bag.slice(0,pickOne(count));
  if(take.includes('vague'))[m.main,m.say]=vague;
  if(take.includes('trap'))m.say+=trapSay(pickOne(names),c.child);
  if(take.includes('chat'))m.say+=pickOne([...chatter,...(state.cat?catChat():[]),...(age>=60?elderChat:age>=32&&age<=48?grownChat:[]),...seasonChat[dateOf().season],...seasonChat[dateOf().season]]);
  if(take.includes('dodge'))m.dodge=[Math.floor(Math.random()*3),pickOne(c.child?parentDodges:dodges)];
  if(!m.v&&(c.brief[4]||'')==='体征平稳'){
    const near=(n,d)=>n+Math.floor(Math.random()*(2*d+1))-d,[s,d]=c.v[2].split('/').map(Number);
    m.v=[(+c.v[0]+pickOne([-.1,0,.1])).toFixed(1),Math.max(60,Math.min(98,near(+c.v[1],4))),near(s,4)+'/'+near(d,3),c.v[3]];
  }
  return hardenMods(id,m);
}

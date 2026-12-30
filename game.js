'use strict';
const $ = id => document.getElementById(id);
const pad = n => String(n).padStart(2,'0');
const clock = min => pad(Math.floor(min/60))+':'+pad(min%60);
const serial = n => String(n).padStart(3,'0');
const addSign = x => x>0 ? '+'+x : x;
const link = (url,title) => `<a target="_blank" rel="noreferrer" href="${url}">${title} ↗</a>`;
const btn = (cmd,html,cls='',title='') => `<button type="button" class="${cls}" data-do="${cmd}" ${title?`title="${title}" aria-label="${title}"`:''}>${html}</button>`;
const shuffle = list => {
  const a = [...list];
  for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
  return a;
};
const mainKey='qingchuan.save.2';
// 开发者模式用单独的存档。
let storageKey=devOn()?devKeys.save:mainKey;
const start=720;
const emptyVisit=()=>({seen:[],stamps:{},label:'',draft:'',tx:null,med:null});
const newGame=()=>({epoch:0,dsmSet:2,xpV:2,gearV:1,hoursV:1,day:0,now:start,points:0,phase:'visit',visit:emptyVisit(),line:firstLine(),history:[],quick:false,motion:true,unlocked:[0],cleared:[],cash:0,afternoon:'',perks:[],track:0,xp:tracks.map(()=>0),started:false,coach:true,scaleSet:2});
let state,reportKey=null;
try {
  state=JSON.parse(localStorage.getItem(storageKey));
  if(!state?.visit){
    const old=JSON.parse(localStorage.getItem('qingchuan.save.1'));
    state=newGame();
    if(old?.history&&old.visit&&old.line?.length===4&&(old.history.length||old.visit.seen?.length||old.visit.tx||old.visit.dx!=null)){
      const done=new Set(tracks.flatMap((t,i)=>t.ids.every(id=>old.history.some(h=>h.id===id))?[i]:[]));
      delete state.xp;
      state={...state,...old,started:true,coach:false,legacy:true,track:5,
        unlocked:[...new Set([0,...done,...old.line.map(trackOf)])],cleared:[...done],
        credits:2*Math.floor(old.history.length/4)};
      if(old.phase==='visit')state.visit={...emptyVisit(),...old.visit};
    }
  }
}catch{
  // 存档读不出来时留一份原样，免得被新存档盖掉。
  try{localStorage.setItem(storageKey+'.broken',localStorage.getItem(storageKey));}catch{}
  state=newGame();
}
for(const k of ['history','perks','cleared','line'])if(!Array.isArray(state[k]))state[k]=k==='line'?firstLine():[];
if(!Array.isArray(state.unlocked))state.unlocked=[0];
if(state.credits!=null){
  delete state.xp;state.cash=(state.credits||0)*130;state.converted=true;state.reward=0;delete state.credits;
  if(state.phase==='visit'&&!availableDx(state.visit.label))state.visit.label='';
  if(state.phase==='visit'&&!availableDrug(medicine(state.visit.med)))state.visit.med=null;
  if(state.phase!=='summary'&&state.started&&!state.legacy&&state.history.filter(h=>h.day===state.day).length>=(state.phase==='visit'?2:3))state.afternoon='previous';
}
state.epoch??=state.day;
backfillXp();
migrateXp(state);
if(state.visit?.label&&dxRename[state.visit.label]){state.visit.label=renameDx(state.visit.label);state.visit.draft=state.visit.label;}
if(dxRename[state.visit?.draft])state.visit.draft=renameDx(state.visit.draft);
// 旧存档里还留着一句已经删掉的开场白，读档时去掉。
for(const c of Object.values(state.cast||{}))if(c?.mods?.say)c.mods.say=c.mods.say.replace(/[^。？！]*您就写[^。]*吧，我单位那边好请假。/g,'')||undefined;
// 房租已取消：旧存档的欠款清零。
migrateScales(state);
migrateTicks(state);
migrateGear(state);
migrateHours(state);
syncCats();
mainState(state);
renameLines(state);
addVerse(state.tale);
restartTale(state);
renamePatient(state);freshLiu(state);
// 旧存档里没看完的加号弹窗已经取消。
if(state){delete state.screen;delete state.screenRecord;}
if(state.cash<0)state.cash=0;
delete state.lastRent;
// 分期已取消：没付完的余款免掉，设备留着。
delete state.loan;delete state.loanPaid;
// 手机上病历平时收在底部，chartUp 为真时整张升起来。
let chartUp=false;
// 刚做完检查时弹窗就在原位，病历直接换上来，不再从下面滑一次。
function liftChart(up,swap=false){chartUp=up;$('game').classList.toggle('chart-up',up);$('game').classList.toggle('chart-swap',up&&swap);}
const mobile=()=>matchMedia('(max-width:760px),(max-aspect-ratio:9/10)').matches;
let askTab='病程',menu='', filter=-1, query='', selected='sertraline', bookFrom='', displaying='', actorId=-1, animated=false;
const dialog=$('modal');
const today=()=>state.history.filter(h=>h.day===state.day);
const index=()=>today().length-(state.phase==='visit'?0:1);
const caseId=()=>state.line[index()];
const modsOf=cast=>cast&&{...cast.mods,say:cast.mods?.say??cast.say,ask:cast.ask};
const current=()=>caseView(caseId(),modsOf(castOf()));
const patient=()=>castOf()?.person||baseOf(caseId());
const number=()=>state.history.length+(state.phase==='visit'?1:0);
const dayNum=()=>state.day+1;
const has=k=>state.visit.seen.includes(k);
function save(){
  if(practiceSave)return;
  try{localStorage.setItem(storageKey,JSON.stringify(state));}
  catch{$('warning').textContent='本次无法保存进度，请在当前窗口继续。';}
}
function actions(c){
  // 0–2 主要问诊，3 病历，4 体征，5 查体，6–7 自带检查，20 起补充问诊（最多 10 条），30 起没答清楚的那一问，40 起是后来加的问诊（also），100 起通用化验，200 起量表。
  const a=[...c.ask,['既往病历',c.history],['测量生命体征',`体温 ${c.v[0]} ℃，心率 ${c.v[1]} 次/分，血压 ${c.v[2]} mmHg，血氧饱和度 ${c.v[3]}%。`],c.exam,...c.tests];
  (c.more||[]).forEach((m,i)=>a[20+i]=[m[1],m[2]]);(c.also||[]).forEach((m,i)=>a[40+i]=[m[1],m[2]]);
  if(c.dodge){const [i,lead]=c.dodge;a[30+i]=[c.ask[i][0],lead];a[i]=[a[i][0],lead+a[i][1]];}
  // 名称总要给全。签字后病历仍会列出做过的化验和量表。
  labCatalog.forEach((l,i)=>a[100+i]=[l[1],'']);scaleIds.forEach((id,i)=>a[200+i]=[psyScales[id].name+' '+psyScales[id].tag,'']);
  if(c.source===caseId()&&state.visit){
    state.visit.seen.forEach(k=>{const lab=labFor(k);if(lab){const x=labResult(lab);a[k]=[x.name,x.rows.map(r=>r.split('|').slice(0,2).join(' ')).join('，')+'。'+x.note];}});
    scaleIds.forEach((id,i)=>{const text=sheetText(id);if(!text)return;if(fixedSheets[caseId()]?.[0]===id)a[6]=[a[6][0],text];else a[200+i]=[psyScales[id].name+' '+psyScales[id].tag,text];});
    // 3 级以后只写结果，不附解释。
    state.visit.seen.forEach(k=>{if(k>=5&&k<200&&a[k]&&!isAsk(k)&&c.hard&&!(k===6&&hasScale(caseId())))a[k]=[a[k][0],rowLine(k)+'。'];});
  }
  return a;
}
const isAsk=k=>k<3||k>=20&&k<60;
const kindOf=k=>isAsk(k)?'问诊':k===3?'病史':k===4||k===5?'查体':k>=200?'量表':'辅助';
// 重点标记笔列出的一句话要点。
function briefOf(c,k){
  if((k===6||k===7||k>=100&&k<200)&&c.hard&&!(k===6&&hasScale(caseId())))return testName(k)+'　'+rowLine(k);
  if(k<8)return k===6&&hasScale(caseId())?sheetText(fixedSheets[caseId()][0])||c.brief[6]:c.brief[k];
  if(k<30)return c.more[k-20][3];
  if(k<40)return '没有正面回答';
  if(k<60)return c.also[k-40][3];
  const lab=labFor(k);if(lab){const x=labResult(lab);return x.name+'　'+x.note;}
  const id=scaleIds[k-200];return psyScales[id].name+'　'+sheetText(id);
}
function renderHud(){
  $('game').classList.toggle('late-day',!!state.afternoon);
  // The hands and the light share the game's action clock, including overtime.
  drawRoom(document.querySelector('#game .room'),state.now);
  const d=dateOf();
  $('hud').innerHTML=`<div class="brand">${icon('bag')}<strong title="Maoyu Clinic">${practiceSave?'带教练习':'猫鱼诊所'}</strong><span>${'¥'+state.cash}</span></div>
    <div class="status">
    ${btn('queue',`${icon('sun')}<span>${d.short}</span>${d.festival?`<em>${d.festival}</em>`:''}<span class="part">${clock(state.now)}</span><span>候诊</span><b>${state.line.length-1-index()}</b>`,'day','查看今日候诊')}
    <i></i><div class="repute">${icon('star')}<span>声望</span><b>${state.points}</b></div>
    </div>
    <div class="access">${bookButton()+btn('handbook',icon('help'),'help-btn','玩法说明')+btn('settings',icon('gear'),'settings-btn','设置')}</div>`;
}
function renderChart(){
  const c=current(),[name,sex,age,job]=patient(),a=actions(c);
  const seen=state.visit.seen.slice().reverse(),pen=owns(3);
  const kept=$('clipboard').querySelector('.side-dsm')?.scrollTop||0;
  $('clipboard').innerHTML=`<div class="paper"><div class="clip"><i></i></div>${btn('sheet','×','sheet-close','收起病历')}
    ${reportKey!==null?report(reportKey):sideOpen()?`<div class="chart-title">${sideTabs()}</div>${sideDsm()}`:normalChart()}
    <div class="chart-foot">${btn('sheet',icon('folder')+`<span class="up">病历</span><span class="down">收起</span>${seen.length?`<i class="up">${seen.length}</i>`:''}`,'sheet-btn','门诊病历')}${btn('diagnose',icon('pen')+'诊断与处置 <span class="arrow">❯</span>','primary diagnose')}${btn('ambulance',icon('siren')+'<span>呼叫 120</span>','ambulance','情况危急时立即呼叫救护车')}</div>
    </div>`;
  const side=$('clipboard').querySelector('.side-dsm');if(side)side.scrollTop=kept;
  function normalChart(){
    return `<div class="chart-title">${canSide()?sideTabs():icon('cross')+'门诊病历'} <span>No. ${serial(number())}</span></div>
    <div class="patient-line"><b>${name}</b><span>${sex}　${age} 岁　${job}</span></div>
    <div class="complaint"><strong>主诉</strong>${c.main}</div>
    ${btn('ranges',['体温','心率','血压','血氧'].map((label,i)=>`<span class="vital ${pen&&has(4)?vitalFlag(c,i):''}"><small>${label}</small><b>${has(4)?c.v[i]:'--'}</b></span>`).join(''),'vitals','对照指标范围')}
    <div class="rule">${pen?'要点':'诊疗记录'}${seen.length?btn('log',pen?'原始记录 ›':'查看全部 ›','all'):''}</div>
    <div class="notes ${pen?'points':''}" id="notes">${seen.length?(pen?seen.sort((x,y)=>Number(marked(y))-Number(marked(x))||x-y):seen).map(k=>btn(k>=200?'scale:'+scaleIds[k-200]:'act:'+k,`<span>${kindOf(k)}</span><span>${pen?briefOf(c,k):isAsk(k)?a[k][1]:a[k][0]+"　·　查看记录 ›"}</span>`,'entry '+(marked(k)?'important':''))).join(''):'<div class="empty">尚无记录，请先问诊或检查</div>'}</div>`;
  }
}
// 超出成人静息范围的体征，重点标记笔会用箭头标出来。
function vitalFlag(c,i){
  if(c.child)return '';
  const [sys,dia]=c.v[2].split('/').map(Number),n=Number(c.v[i]);
  const high=[n>37.3,n>100,sys>=140||dia>=90,false][i],low=[n<36,n<60,sys<90||dia<60,n<95][i];
  return high?'high':low?'low':'';
}
const menus={ask:['询问病情',[0,1,2]],exam:['体格检查',[4,5]],lab:['辅助检查',[6,7]]};
function renderSpeech(){
  // 儿科由陪着来的家长说话，名牌写「某某妈妈」，声音也用家长的。
  const c=current(),[child,,age,job]=patient(),elder=c.child?job.replace('陪同',''):'',name=child+elder,teller=elder?[name,/妈|奶|姥|姑|姨/.test(elder)?'女':'男',patients[c.p][2]]:patient(),a=actions(c),last=state.visit.seen.at(-1);
  const k=typeof displaying==='number'&&isAsk(displaying)?displaying:state.visit.seen.filter(isAsk).at(-1);
  const [label,msg]=reportKey===null?[name,k===undefined?c.say:a[k][1]]:chartMessage(reportKey,c);
  const voice=label===name;
  const box=$('conversation');
  if(menu){
    const [title,defaults]=menus[menu];let options=menu==='ask'&&castOf()?castOf().order:defaults,tabs='';
    if(menu==='ask'&&c.more&&!c.groups)options=[...options,...c.more.map((_,i)=>20+i).filter(k=>askShown(c,k))];
    else if(menu==='ask'&&c.more){
      const all=[...options.map(i=>[c.groups[i],i]),...c.more.map((m,i)=>[m[0],20+i]).filter(x=>askShown(c,x[1])),...(c.also||[]).map((m,i)=>[m[0],40+i])],names=talkGroups.filter(g=>all.some(x=>x[0]===g));
      if(!names.includes(askTab))askTab=names[0];
      options=all.filter(x=>x[0]===askTab).map(x=>x[1]);
      tabs=`<nav class="ask-tabs" aria-label="问诊分类">${names.map(g=>`<button type="button" data-do="askTab:${g}" aria-pressed="${g===askTab}">${g}${all.filter(x=>x[0]===g).every(x=>has(x[1]))?' ✓':''}</button>`).join('')}</nav>`;
    }
    box.innerHTML=`<div class="choices frame"><div class="tag">${title}</div>${btn('cancel','×','close','收起')}${tabs}
     <div class="ask-list">${options.map(i=>btn('act:'+i,`<span>${a[i][0]}</span><small>${has(i)?'✓ 已完成':i>=3&&!isAsk(i)?'约 '+minutesOf(i)+' 分钟':''}</small>`,has(i)?'done':'')).join('')}</div></div>`;
  }else{
    box.innerHTML=`<div class="speech frame"><div class="tag ${voice?'':'result-tag'}">${label}</div>
      <div aria-live="polite" id="words"></div></div>`;
    if(animated){speakAs(name,voice?teller:null);typeInto($('words'),msg);}else{finishTyping();$('words').textContent=msg;}
  }
  animated=false;
  $('tools').innerHTML=[...Object.keys(menus),'folder'].map((key,i)=>{
    const items=i===3?[3]:menus[key][1];
    const done=items.every(has);
    return btn(i===3?'act:3':'menu:'+key,icon(key)+`<span>${['问诊','体格检查','辅助检查','既往病历'][i]}</span>${done?'<em>✓</em>':''}`,menu===key?'active':'',i===3?'查阅既往病历':'');
  }).join('');
  document.querySelectorAll('.hinted').forEach(el=>el.classList.remove('hinted'));
  $('coach').innerHTML=guidance();drawPeek();
}
const faceArt=(p,outfit=0)=>peopleArt[Math.floor(p/4)][outfit]||peopleArt[Math.floor(p/4)][0];
const faceStyle=(p,outfit)=>`background-image:url('${faceArt(p,outfit)}');background-position:${['0% 0%','100% 0%','0% 100%','100% 100%'][p%4]}`;
// Movement hints at the condition. The diagnosis is still the player's to make.
const patientMood={...Object.fromEntries(extraCases.map((c,i)=>[firstExtra+i,c.mood])),1:'tired',3:'low',5:'uneasy',6:'pain',7:'restless',9:'tremble',12:'low',15:'tired'};
function render(){
  document.body.classList.toggle('still',!state.motion);
  const p=castOf()?.face??current().p;
  const outfit=castOf()?.outfit||0,kid=castOf()?.kid||kidFace(current(),caseId()),look=p+'-'+outfit+(kid?'-'+caseId()+kid[0]:'');
  if(actorId!==look){
    actorId=look;
    const before=$('actor').querySelector('.person:not(.leaving)');
    $('actor').innerHTML=`<div class="person${kid?' with-kid':''}"><div class="sprite" style="${faceStyle(p,outfit)}"></div>${kid?`<div class="kid"><div class="sprite" style="${faceStyle(...kid)}"></div></div>`:''}<img class="sweat" src="${pixels.drop[0]}" alt=""><img class="emote" id="emote" alt="" hidden></div>`;
    bringAlive($('actor'));
    if(state.phase==='visit'&&$('title').hidden)play('arrive');
    // 画像没下载完就先等着，到了再走进来，不会走到一半才显出人。
    whenReady(faceArt(...(kid||[p,outfit])),$('actor').querySelector('.person'));
    // 一天的第一位患者自己走进来，不带出昨天最后一位。
    if(before&&!still()&&today().length){before.classList.add('leaving');$('actor').append(before);before.onanimationend=e=>e.target===before&&before.remove();}
  }
  $('actor').dataset.mood=patientMood[caseId()]||'';
  // 某一块画不出来时，不能连累后面的结算和存档。
  for(const draw of [renderHud,renderChart,renderSpeech])try{draw();}catch(e){console.error(e);}
  save();
}
// 说不清时冒省略号，碰到痛处时冒感叹号。
function emote(k){
  const box=$('actor').querySelector('.person:not(.leaving) .emote');if(!box||still())return;
  const name=k<3&&current().dodge?.[0]===k?'hesitate':k===5&&patientMood[caseId()]==='pain'?'startle':'';
  box.hidden=!name;if(!name)return;
  play(name);
  box.src=pixels[name][0];box.style.animation='none';void box.offsetWidth;box.style.animation='';
}
function act(k,fromBench=false){
  if(!has(k)){
    state.now+=minutesOf(k);state.visit.seen.push(k);
    (state.visit.stamps??={})[k]=state.now;
    const come=letIn();if(come&&!dialog.open)doorNote(`又来了 ${come} 位，在外面候诊`);
  }
  const ask=isAsk(k);liftChart(mobile()&&!ask,fromBench);reportKey=ask?null:k;menu='';displaying=k;animated=true;render();emote(k);
  if(k>3&&!ask)play('report');else if(k===3)play('page');
}
let panelAt=0;
function panel(title,html,cls='',foot='',exit='close'){
  panelAt=performance.now();
  const open=dialog.open;
  const scroll=dialog.querySelector('.inner')?.scrollTop || 0;
  const same=dialog.className===cls&&open;
  dialog.className=cls;
  dialog.innerHTML=`<div class="panel-top"><h2 id="heading">${title}</h2>${devOn()&&!practiceSave&&!/^dev/.test(cls)?btn('dev','开发者','dev-open'):''}${exit?btn(exit,exit==='close'?'×':'‹ 返回','exit',exit==='close'?'关闭':'返回') : ''}</div>
    <div class="inner">${html}</div>${foot?`<div class="foot">${foot}</div>`:''}`;
  if(!open) dialog.showModal();
  dialog.querySelector('.inner').scrollTop=same?scroll:0;
}
const bookButton=()=>btn('book',icon('book')+'<span>手册</span>','book-btn','诊疗手册');
function closePanel(){dialog.close();bookFrom='';}
function log(){
  const a=actions(current());
  panel(icon('folder')+'接诊记录',`<div class="journal"><h3>${patient()[0]} · ${patient()[3]} · ${patient()[2]} 岁</h3><p>${current().say}</p>${state.visit.seen.map(k=>`<h3>${a[k][0]}</h3><p>${a[k][1]}</p>`).join('')}</div>`,'log-modal','','close');
}
function rxCheck(d){
  if(!d)return '';
  const c=current();
  const issues=[];
  if(coldLesson()&&!c.tx.includes(d.id))issues.push(coldFeedback(d.id)+' 点上方药名重新选择。');
  if(!has(3))issues.push('还没核对既往病历。');
  if((c.source??cases.indexOf(c))===9&&(has(3)||has(0))&&d.id==='ibuprofen-for-adults')issues.push('正在服用锂盐，布洛芬可能升高血锂。');
  if([1,3,13].includes(c.source??cases.indexOf(c))&&c.p===3&&has((c.source??cases.indexOf(c))===1?1:2)&&d.group===1)issues.push('患者有饮酒史。酒精与镇静催眠药合用可能影响呼吸。');
  if(([7,14].includes(caseId())||caseId()===24&&has(1))&&d.group===0)issues.push('有过情绪高涨的时期，单用抗抑郁药可能诱发躁狂。');
  if(['amoxicillin','cefalexin','hp-quadruple'].includes(d.id)&&has(3)&&!/青霉素|药物过敏|无过敏/.test(c.history))issues.push('先确认有没有青霉素过敏。');
  if(['ibuprofen-for-adults','diclofenac','naproxen'].includes(d.id)&&/高血压/.test(has(3)?c.history:''))issues.push('有高血压，非甾体抗炎药可能使血压升高。');
  const labs=rxMissing(c,d.id),tip=labs.length?tipOnce('rxlab','开药之前',`这种药要看${rxNames(labs)}。没有近期结果就先查，病历里写明了也算。`):'';
  const ask=needAsk(c).filter(k=>!has(k));if(ask.length)issues.push('签字前请回到问诊，核实'+ask.map(k=>'「'+actions(c)[k][0]+'」').join('、'));
  if(has(2)&&(c.source??cases.indexOf(c))===15&&d.id==='cetirizine')issues.push('患者需要骑车送货，请关注用药后的困倦及交通安全。');
  return `<dl class="rxcheck">
    <div><dt>病历</dt><dd>${has(3)?c.history:btn('verify','查阅既往病历 ›','text-btn')}</dd></div>
    <div><dt>说明</dt><dd>${d.risk}</dd></div>
    ${issues.length?`<div class="rx-issue"><dt>注意</dt><dd>${issues.join('<br>')}</dd></div>`:''}</dl>${tip}`;
}
// 先选诊断，确认后再选处置和签字，两步不同时出现。
const planHints={rx:'选一种药，或续用原来的药',care:'生活指导、诊所内处理，约好复诊',review:'转诊专科，或交给原来开药的医生'};
function dxForm(){
  const v=state.visit;
  if(v.tx==='urgent')v.tx=null;
  const steps=['诊断','处置与签字'].map((name,i)=>`<li ${i===Number(!!v.locked)?'aria-current="step"':''}><b>${i<Number(!!v.locked)?'✓':i+1}</b>${name}</li>`).join('');
  panel(icon('pen')+'诊断与处置',`<div class="dx-top"><p><b>${patient()[0]}</b>${current().main}</p><ol>${steps}</ol></div>
    ${coaching()?'<div id="planCoach" role="status"></div>':''}
    ${v.locked?planStep(v):dxStep}
    <p id="missing" role="alert"></p>`,'diagnosis'+(v.locked?' plan-step':''),
    btn('close','继续接诊','text-btn')+btn('ambulance',icon('siren')+'呼叫 120','text-btn call-link')+(v.locked?btn('sign','签字盖章','primary'):btn('lockDx','确认诊断','primary')));
  setupDiagnoses(v);
}
const dxStep=`<div class="dx-pick">
    <div class="field"><input type="search" autocomplete="off" maxlength="60" id="dxentry" aria-label="搜索诊断" placeholder="搜索病名、简称或关键词"></div>
    <nav id="dxsections" aria-label="诊断大类"></nav>
    <div class="dx-sub"><nav id="dxtabs" aria-label="诊断小类"></nav></div>
    <div id="dxlist" role="group" aria-label="可选诊断"></div>
    <section id="dxdetail" aria-live="polite"></section></div>`;
// 处置单上的常用药跟着玩家确认的诊断走，不看本例答案。手册入口留给没列出来的药。
const usualDrugs=label=>(remedies[label]||[]).map(medicine).filter(availableDrug);
function rxPicks(v,d){
  const list=coldLesson()?[]:usualDrugs(v.label),listed=list.includes(d),shown=listed?null:d;
  return (list.length?`<div class="grid rx-picks">${list.map(x=>btn('med:'+x.id,`<b>${x.cn}</b><small>${x.type}</small>`,'option '+(x===d?'picked':''))).join('')}</div>`:'')+
    btn('pick',`<span>${icon('pill')}${shown?`<b>${shown.cn}</b>${saleTag(shown)}<small>${shown.en}</small>`:`<b>${list.length?'翻手册':'查手册并选药'}</b>`}</span><i>${shown?'换药':'打开'} ›</i>`,'drug-pick'+(list.length&&!shown?' plain':''));
}
function planStep(v){
  const c=current(),d=medicine(v.med);
  return `<div class="order">
    <section class="order-row"><h3>诊断</h3><div><div class="locked-label"><b>${v.label}</b>${btn('editDx','修改','text-btn')}</div>${specPicker(v)}</div></section>
    ${timePicker(v)}
    <section class="order-row"><h3>处置</h3><div><div class="grid">${Object.keys(planHints).map(key=>btn('tx:'+key,`<b>${plans[key]}</b><small>${planHints[key]}</small>`,'option '+(v.tx===key?'picked':''))).join('')}</div>
    ${coldLesson()?`<div class="plan-tip cold-tip">${v.tx==='rx'&&d?(c.tx.includes(d.id)?coldFeedback(d.id):'点药名可返回手册比较。'):v.tx==='rx'?'点下方按钮查看对乙酰氨基酚，比较三种药后再决定。':'咽痛轻，先休息、补水就好。'}</div>`:''}</div></section>
    ${v.tx==='rx'?`<section class="order-row"><h3>用药</h3><div>${rxPicks(v,d)}${rxCheck(d)}</div></section>`:''}
  </div>`;
}
function grade(c,v){
  const plan=v.tx==='rx'?v.med:v.tx,correct=c.tx.includes(plan);
  const fast=correct&&plan==='urgent';
  // 藏着的急症要细问才问得出来，不算耽误。
  const delay=!c.probes&&(fast&&(elapsed()>urgentLimit())||fast&&v.seen.some(k=>(k===6||k===7||k>=100)&&!(c.quick||{6:[6],9:[7]}[c.source??cases.indexOf(c)]||[]).includes(k)));
  const found=c.key.filter(i=>learned(c,i,v.seen)).length;
  // 线索不齐不扣分。问全了，或急症及时呼叫 120，另有少量经验。
  const full=fast&&!c.probes?!delay:c.key.length>0&&found===c.key.length;
  // 隐情没问出来时，只按诊断和处置的对错算，不算漏掉急症。
  const danger=c.tx[0]==='urgent'&&!correct&&!probesMissed(c,v.seen).length;
  const dx=v.label===c.dx[0]||(!v.label&&fast);
  const unsafe=v.tx==='rx'&&(!v.seen.includes(3)||needAsk(c).some(k=>!v.seen.includes(k))||rxMissing(c,v.med,v).length>0);
  // 处置选对、开药前漏了核对：既往病历、用药禁忌的问题、需要的化验，漏一类扣四分之一。
  const skipped=unsafe?[!v.seen.includes(3),needAsk(c).some(k=>!v.seen.includes(k)),rxMissing(c,v.med,{...v,seen:[...v.seen,3]}).length>0].filter(Boolean).length||1:0;
  const points=[dx?45:0,correct?(unsafe?[41,28,15][skipped-1]:delay?40:55):0];
  const score=Math.min(danger?25:100,points.reduce((a,b)=>a+b,0));
  return {score,danger,points,found,full,fast,delay,unsafe};
}
function sign(){
  const c=current(),v=state.visit;
  const missing=v.label&&(!v.locked||!availableDx(v.label))?'请先在详情中确认诊断。':!v.tx?'请先选择处置计划。':!v.label&&(v.tx!=='urgent'||v.draft.trim())?'请填写可识别的病名，或从目录检索相近名称。情况危急可直接呼叫 120。':v.tx==='rx'&&!availableDrug(medicine(v.med))?'请选择一种药物。':'';
  if(missing){if(!$('missing'))dxForm();$('missing').textContent=missing;$('missing').scrollIntoView({block:'nearest'});return;}
  const result=grade(c,v);
  const right=!!(result.points[0]||result.fast),tier=tierOf(caseId()),track=trackOf(caseId());
  const delta=addFame(right&&result.danger?0:fameOf(right,tier,result.delay,result.danger));
  const h={id:caseId(),person:patient(),face:castOf()?.face,reply:castOf()?.mods?.reply||castOf()?.reply,intro:castOf()?.intro,mods:modsOf(castOf()),manner:castOf()?.manner,v,day:state.day,...result,right,delta,took:elapsed(),over:(v.began||0)>=closing};
  if(v.tx==='rx')h.needLabs=rxNames(rxMissing(c,v.med,v));
  const fees=gearFees(c,v,right);h.gear=fees.list;h.idle=fees.idle;
  h.income=income(h);h.extra=result.full?Math.max(2,Math.round(xpBase[tier-1]*.1)):0;h.xp=Math.round(xpBase[tier-1]*result.score/100)+h.extra+bonusOf(v,c);const had=xpOf(track);h.lv=levelOf(track);h.up=gainXp(track,h.xp);h.xp=xpOf(track)-had;
  state.history.push(h);state.phase='result';state.now+=recordTime();letIn();
  render();resultPanel(h);
  play('stamp');play(right?'right':'wrong');
  if(state.motion&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
    const mark=document.createElement('div');mark.className='seal';mark.textContent='猫鱼诊所 · 已签发';
    dialog.append(mark);mark.onanimationend=()=>mark.remove();
  }
}
const planName=id=>plans[id]||medicine(id)?.cn;
const resultPanel=review;
let selectedHistory;
function showBook(){
  const hint=coaching()&&state.phase==='visit'?(bookFrom==='diagnose'?
    (index()===1?'试搜“西替利嗪”，读用途和注意事项，再点「选用此药」回到处置单。':'输入中英文药名或用途，点药名查看注意事项，确认后点「选用此药」。'):
    '开药请从「诊断与处置」选择「开具或续用药物」。'):'';
  panel(icon('book')+'手册',`${bookTabs(0)}${coldLesson()?'<div id="drugCoach"></div>':hint?tipLine('手册用法',hint):''}${bookFrom==='diagnose'?'<div class="search"><input id="search" type="search" maxlength="50" placeholder="搜索中文名、英文名、用途…" aria-label="搜索药品"><span id="count"></span></div>':''}
    <div id="filters"></div><div class="library"><div id="shelf"></div><div id="card"></div></div>`,'book-modal',`<small>仅供游戏学习，真实用药请咨询医生或药师</small>${bookFrom==='diagnose'?btn('choose','选用此药','primary'):btn('refs','资料来源 ›','text-btn')}`,bookFrom||'close');
  if($('search')){$('search').value=query;$('search').oninput=e=>{query=e.target.value;updateBook();};}else query='';
  updateBook();
}
function updateBook(){
  $('filters').innerHTML=['全部',...categories].map((s,i)=>i&&!drugs.some(d=>visibleDrug(d)&&d.group===i-1)?'':btn('filter:'+(i-1),s,filter===i-1?'on':'')).join('');
  const items=drugs.filter(visibleDrug).filter(d=>(filter===-1||d.group===filter)&&[d.cn,d.en,d.type,d.use,categories[d.group],d.sale,d.sale==='非处方药'?'OTC':'',controlled[d.id]||'',d.id==='lithium'?'锂盐 lithium':''].join(' ').toLowerCase().includes(query.trim().toLowerCase())).sort((a,b)=>shelfRank(a)-shelfRank(b));
  if(!items.some(d=>d.id===selected))selected=items[0]?.id;
  if($('count'))$('count').textContent=items.length+' 种';
  $('shelf').innerHTML=items.map(d=>btn('drug:'+d.id,'<span class="shelf-name">'+d.cn+saleTag(d,true)+'</span><small>'+d.en+'</small>',selected===d.id?'picked':'')).join('')||'<p>没有匹配的药品</p>';
  const d=medicine(selected);
  if($('drugCoach'))$('drugCoach').innerHTML=coldBookGuide(d);
  $('card').innerHTML=d?`<div class="drug-title">${icon('pill')}<div><b>${d.cn}</b><div>${d.en}</div></div></div><p class="type">${saleTag(d)}${controlled[d.id]?`<span class="sale rx">${controlled[d.id]}</span>`:''}${categories[d.group]}　/　${d.type}</p>
    <h3>常见用途</h3><p>${d.use}</p><h3>用前核对与随访</h3><p>${d.guide}</p>
    <div class="caution"><h3>${d.id==='ibuprofen-for-adults'?'禁用与警告':'风险与处理'}</h3>${d.risk}</div>
    ${d.url?link(d.url,/nhs\.uk\/medicines/.test(d.url)?'NHS 药品原文':'相关资料'):''}`:'<p>换个关键词，或切换到「全部」分类。</p>';
  const b=dialog.querySelector('[data-do="choose"]');
  if(b){
    b.disabled=!availableDrug(d);
    b.classList.toggle('guide-focus',coldLesson()&&!!d&&current().tx.includes(d.id));
  }
  $('card').scrollTop=0;
  const picked=$('shelf').querySelector('.picked');
  if(picked)picked.scrollIntoView({block:'nearest',inline:'nearest'});
}
function queue(){
  panel(icon('people')+'今日候诊',`<h3>${dateOf().short} · 第 ${dayNum()} 班</h3>
    <p>今天来了 ${state.line.length} 人，现在 ${clock(state.now)}，17:00 关门。</p>
    ${state.line.map((id,i)=>{const c=cases[id],h=today()[i],who=castOf(i)?.person||baseOf(id);return `<div class="queue-row"><b>${pad(i+1)}　${who[0]}</b><span>${castOf(i)?.mods?.main||c.main}</span>${h?btn('past:'+state.history.indexOf(h),(isRight(h)?'✓':'✗')+' 复盘 ›','text-btn'):i===index()?'<b>接诊中</b>':'候诊中'}</div>`;}).join('')}
    ${state.history.length>today().length?'<h3>以往接诊</h3>'+state.history.map((h,j)=>[h,j]).filter(([h])=>h.day!==state.day).reverse().map(([h,j])=>btn('past:'+j,`${recordPatient(h)[0]}　${h.mods?.main||cases[h.id].main}<b>${isRight(h)?'✓':'✗'} ›</b>`,'past')).join(''):''}`,'queue');
}
function settings(){
  const office=stageOpen()&&stage.classList.contains('after-hours')||closed();
  panel(icon('gear')+'设置',`<h3>${dateOf().full}</h3>
    ${practiceSave||!state.started?'':btn('journal','翻阅镇民手记','text-btn')}
    ${volumeMenu()}
    <p class="keys-line">快捷键　1–4 接诊工具　D 诊断　B 手册　Esc 返回</p>
    <div class="caution">虚构病例，仅供游戏学习。选项和检查步骤经简化。请勿据此诊断、调药或停药。急症请联系当地急救服务。</div>
    <p>${practiceSave?'练习不会保存。离开后保留原来的执业进度。':'进度自动保存在本浏览器。'}</p>
    <div class="settings-row">${btn('story:0','回看序章','option')+(firstShift()&&!office&&!stageOpen()&&$('title').hidden?btn('toggleCoach','随诊提示　'+(state.coach?'开':'关'),'option'):'')+btn('motion','动态效果　'+(state.motion?'开':'关'),'option')+btn('sources','资料来源','option')+(practiceSave?btn('exitPractice','退出练习','option'):btn('home','回到首页','option')+btn(devOn()?'dev':'devLogin','开发者模式','option')+btn('reset','重置游戏 · 从头开始','option danger'))}</div>`,'settings');
}
function sources(from){
  panel(icon('book')+'资料来源',`<p>各地的适应证和监管要求可能不同。</p><div class="references">${references.map(([name,url])=>link(url,name)).join('')}</div>`,'source','',''+from);
}
function route(cmd){
  let [op,id]=cmd.split(':');
  if(op==='cheered'){
    if(state.ups?.length)state.ups.shift();save();
    if(state.ups?.length)return showLevelUp(id);
    closePanel();op=id;id=undefined;cmd=op;
  }else if(cheerDue(op,id))return showLevelUp(op);
  if(devRoute(op,id))return;
  if(procedureRoute(op,id)||localRoute(op,id)||handleSchool(op,id)||handleEconomy(op,id))return;
  if(op==='close')return closePanel();
  if(op==='settings')return settings();
  if(op==='motion'){state.motion=!state.motion;document.body.classList.toggle('still',!state.motion);save();return settings();}
  if(op==='ranges'){if(!dialog.open||!dialog.classList.contains('book-modal'))bookFrom='';return showRanges();}
  if(op==='range'){rangeTab=+id;return showRanges();}
  if(op==='labGuide')return showLabGuide();
  if(op==='guideTab'){guideTab=+id;return showLabGuide();}
  if(op==='guidePick'){guidePick=id;return showLabGuide();}
  if(op==='sources'||op==='refs')return sources(op==='refs'?'returnBook':'settings');
  if(op==='returnBook')return showBook();
  if(op==='reset')return panel('重置游戏',`<p>将清除本浏览器中全部门诊记录、镇民故事、资金、课程和设施，回到第一年一月。此操作无法撤销。</p>`,'reset',btn('settings','保留进度','option')+btn('confirm','清除并重新开始','option danger'),'settings');
  if(op==='confirm'&&!practiceSave){state=newGame();actorId=-1;menu='';reportKey=null;save();return titleScreen();}
  if(op==='past'){selectedHistory=state.history[+id];return resultPanel(selectedHistory,true);}
  if(op==='queue')return state.phase==='summary'?(dialog.open&&dialog.classList.contains('review')&&stageOpen()?closePanel():endDay()):queue();
  if(op==='result')return resultPanel(state.history.at(-1));
  if(op==='archive')return resultPanel(selectedHistory,true);
  if(op==='next'&&state.phase==='result'){
    if(townNews())return;
    const idle=index()===state.line.length-1,come=letIn(true);
    if(index()===state.line.length-1)return storyAfterClinic();
    if(closingDue())return closingTime();
    state.phase='visit';state.now+=turnover;state.visit=newVisit();resume();
    if(idle&&come)doorNote('下一位患者到了');return;
  }
  if(['read','book','pick'].includes(op)){
    const inBook=op==='book'&&dialog.open&&dialog.classList.contains('book-modal');
    if(!inBook)bookFrom=op==='read'?(state.phase==='result'?'result':'archive'):op==='pick'?'diagnose':'';
    selected=id||(op==='pick'?state.visit.med:null)||(coldLesson()?coldExample:drugs.find(availableDrug).id);filter=-1;query='';return showBook();
  }
  if(op==='compareDrug'){filter=-1;query='';if($('search'))$('search').value='';selected=id;updateBook();dialog.querySelector('[data-do="compareDrug:'+id+'"]')?.focus({preventScroll:true});return;}
  if(op==='filter'){filter=+id;return updateBook();}
  if(op==='drug'){selected=id;return updateBook();}
  if(state.phase!=='visit')return;
  const v=state.visit;
  if(op==='ambulance')return ambulance();
  if(op==='useDrug'){v.tx='rx';save();bookFrom='diagnose';selected=id;filter=-1;query='';return showBook();}
  if(op==='choose'&&availableDrug(medicine(selected))){v.med=selected;save();dxForm();dialog.querySelector('.drug-pick')?.scrollIntoView({block:'center'});return;}
  if(op==='verify'){act(3);return dxForm();}
  if(op==='menu'&&id==='lab'){menu='';renderSpeech();return showLabs();}
  if(op==='askTab'){askTab=id;return renderSpeech();}
  if(op==='sheet'){liftChart(!chartUp);if(!chartUp&&reportKey!==null){reportKey=null;displaying='';render();}return;}
  if(op==='menu'||op==='cancel'){liftChart(false);menu=op==='cancel'||menu===id?'':id;return renderSpeech();}
  if(op==='chart'){reportKey=null;displaying='';render();return;}
  if(op==='act'){
    const k=+id;if(!has(k)&&k>=100&&!labFor(k))return;
    if(dialog.open&&dialog.classList.contains('labs'))closePanel();
    if(!has(k)&&k===6&&hasScale(caseId()))return showScale(fixedSheets[caseId()][0]);
    if(manualCheck(k))return workstation(k,true);
    return act(k);
  }
  if(op==='log')return log();
  if(op==='diagnose'){bookFrom='';return dxForm();}
  if(op==='lockDx'&&availableDx(v.label)){v.locked=true;v.draft=v.label;save();dxForm();dialog.querySelector('.inner').scrollTop=0;return;}
  if(op==='editDx'){v.locked=false;dxViews.delete(v);save();dxForm();dialog.querySelector('.inner').scrollTop=0;return;}
  if(op==='tx'){
    v.tx=id;save();dxForm();
    // 手机上选完「开药」，把下面的选药按钮带进画面。
    if(mobile())dialog.querySelector('.drug-pick')?.scrollIntoView({block:'end'});
    return;
  }
  if(op==='med'&&availableDrug(medicine(id))){v.tx='rx';v.med=id;save();return dxForm();}
  if(op==='sign'&&state.phase==='visit')return sign();
}
function resume(){
  closeStage();$('title').hidden=true;$('game').hidden=false;reportKey=null;liftChart(false);closePanel();menu='';displaying='';animated=true;render();
  window.scrollTo(0,0);
  if(state.greet&&!state.tale?.first)return showGreeting();
  if(state.tale)return showTale();
  if(doorDue())return openDoor();
  if(state.phase==='result')route('result');
  if(state.phase==='summary')endDay();
  if(state.phase==='lunch')lunch();
}
// 目录滚到哪里就记到哪里：点进一项再退出来，还停在原来的位置。
const spots=new Map();
function scrollers(){
  const list=[],add=(root,sel,key)=>root.querySelectorAll(sel).forEach(el=>list.push([key+sel,el,sel]));
  const tab=root=>root.querySelector('.range-tabs [aria-pressed=true]')?.textContent||'';
  if(dialog.open){const key='d'+dialog.querySelector('#heading')?.textContent+tab(dialog);add(dialog,'.inner',key);add(dialog,'.dsm>nav',key);add(dialog,'.lab-list',key);}
  if(stageOpen()&&stage.dataset.tab){const key='s'+[stage.dataset.tab,shelfTab,journalTab].join('-');add(stage,'.page-body',key);add(stage,'.shelf-list',key);}
  else if(!stageOpen())add($('clipboard'),'.side-dsm','c'+number()+'-'+(sideRow||''));
  return list;
}
// 手机上换一个病名时，正文停在同一小节，方便比对。那一小节没有时，停到后面最近的一节。
const headsOf=el=>[...el.querySelectorAll('h4,:scope>b')].map(h=>({name:h.firstChild.textContent.replace(/（.*/,''),at:h.getBoundingClientRect().top-el.getBoundingClientRect().top+el.scrollTop}));
// 诊断条件上面那块结论贴着顶不动，要让出它的高度。
const stuckTop=el=>el.querySelector('.dsm-verdict')?.offsetHeight||0;
const boxOf=el=>el.id||el.className||el.tagName;
let readAt=null;
function markRead(el){
  if(!mobile()||!el?.clientHeight)return null;
  const top=el.scrollTop,line=top+stuckTop(el),heads=headsOf(el);
  // 上次对齐后没再滚过，就沿用原来那一节，不会因为到底了越换越偏。
  if(readAt?.box===boxOf(el)&&Math.abs(readAt.top-top)<2)return readAt.mark;
  if(top<4||!heads.length)return null;
  let i=heads.filter(h=>h.at<=line+14).length-1;
  if(top+el.clientHeight>=el.scrollHeight-3)i=heads.length-1;
  return {rest:heads.slice(Math.max(0,i)).map(h=>h.name),off:i<0?0:Math.max(0,line-heads[i].at)};
}
function returnRead(el,mark){
  readAt=null;if(!mobile()||!el)return;
  const heads=mark?headsOf(el):[],name=mark?.rest.find(n=>heads.some(h=>h.name===n)),i=heads.findIndex(h=>h.name===name);
  if(i>=0){const end=(heads[i+1]?.at??el.scrollHeight)-heads[i].at;el.scrollTop=heads[i].at-6-stuckTop(el)+(name===mark.rest[0]&&mark.off<end-30?mark.off:0);}
  else el.scrollTop=0;
  if(mark)readAt={box:boxOf(el),top:el.scrollTop,mark};
}
const keepSpots=()=>scrollers().forEach(([key,el])=>spots.set(key,el.scrollTop));
const backOps=/^(queue|office|settings|archive|returnBook|book|journal)\b/;
function returnSpots(cmd,wasOpen){
  for(const [key,el,sel] of scrollers()){
    if(sel==='.inner'&&!(wasOpen&&backOps.test(cmd))||sel==='.side-dsm'&&sideRow)continue;
    if(spots.get(key))el.scrollTop=spots.get(key);
  }
}
// 每次操作前留一份进度。中途出错就退回去重新画，按钮不会卡住。
function attempt(cmd){
  const before=JSON.stringify(state);
  const wasOpen=dialog.open;keepSpots();leaveWindow(cmd.split(':')[0]);
  try{route(cmd);returnSpots(cmd,wasOpen);}catch(e){
    console.error(e);
    state=JSON.parse(before);actorId=-1;bench=null;
    try{if($('title').hidden)resume();else titleScreen();}catch(again){console.error(again);titleScreen();}
    save();
    $('warning').textContent='刚才这一步没有成功，已回到操作之前。';setTimeout(()=>$('warning').textContent='',5000);
  }
}
// 手机键盘盖住下半屏时，记下它的高度，弹窗据此缩短。双指放大时不算。
function fitKeyboard(){
  const v=visualViewport,box=document.activeElement,on=mobile()&&v.scale<1.05&&box?.matches?.('input:not([type=range],[type=checkbox])')&&dialog.contains(box);
  const kb=on?Math.round(innerHeight-v.height-v.offsetTop):0;
  document.documentElement.style.setProperty('--kb',(kb>120?kb:0)+'px');document.body.classList.toggle('typing',kb>120);
}
if(window.visualViewport){
  for(const e of ['resize','scroll'])visualViewport.addEventListener(e,fitKeyboard);
  // 点了一条结果就收起键盘，好看正文。
  document.addEventListener('click',e=>{if(document.body.classList.contains('typing')&&e.target.closest('dialog button'))document.activeElement.blur();},true);
  for(const e of ['focusin','focusout'])document.addEventListener(e,()=>setTimeout(fitKeyboard));
}
// 触屏上拖动时画面固定不动，只有本身能滚的内容（病历、手册、弹窗）跟着手指走，滚到头也不带动整页。
// 键盘弹出或双指放大后要能挪动画面，不拦。
let dragFrom=null;
function canDrag(el,dx,dy){
  const down=Math.abs(dy)>=Math.abs(dx),move=down?dy:dx;
  for(;el&&el!==document.body&&el!==document.documentElement;el=el.parentElement){
    const room=down?el.scrollHeight-el.clientHeight:el.scrollWidth-el.clientWidth;if(room<2)continue;
    const css=getComputedStyle(el);if(!/auto|scroll/.test(down?css.overflowY:css.overflowX))continue;
    const at=down?el.scrollTop:el.scrollLeft;
    if(move>0?at>0:at<room-1)return true;
  }
  const root=document.documentElement;
  return down&&!dialog.open&&root.scrollHeight>innerHeight+1&&getComputedStyle(root).overflowY!=='hidden';
}
document.addEventListener('touchstart',e=>{const t=e.touches[0];dragFrom=e.touches.length===1?[t.clientX,t.clientY]:null;},{passive:true});
document.addEventListener('touchmove',e=>{
  const v=window.visualViewport;
  if(!dragFrom||e.touches.length>1||!e.cancelable||e.target.closest?.('input[type=range]')||v&&(v.scale>1.01||innerHeight-v.height>120))return;
  const t=e.touches[0];if(!canDrag(e.target,t.clientX-dragFrom[0],t.clientY-dragFrom[1]))e.preventDefault();
},{passive:false});
// 病历升起来时，点上面露出的诊室就收回去。
$('encounter').addEventListener('click',e=>{if(chartUp&&mobile()&&!e.target.closest('[data-do]'))attempt('sheet');});
// 手机上分类排成一条，重画后把选中的那个滑到看得见的位置。
// 右边还有内容时，总让下一个露出一部分：停在开头就微调间距，停在中间就多滑一点。
const rails='.range-tabs,.dsm>nav,#filters,#dxtabs,.ask-tabs,.folk-list';
const railMore=row=>row.classList.toggle('has-next',row.scrollWidth-row.clientWidth-row.scrollLeft>3);
function fitRail(row){
  row.style.columnGap='';
  if(row.scrollWidth>row.clientWidth+1&&row.children.length>1){
    const items=[...row.children],w=items.map(el=>el.getBoundingClientRect().width),base=parseFloat(getComputedStyle(row).columnGap)||0;
    const lead=parseFloat(getComputedStyle(row).paddingLeft)||0,view=row.clientWidth-lead;
    let sum=w[0],best=Infinity;
    for(let i=1;i<w.length;i++){
      const gap=Math.max(base,(view-sum-.8*w[i])/i);
      if(gap<=(view-sum-Math.max(.25*w[i],22))/i)best=Math.min(best,gap);
      sum+=w[i];
    }
    if(best<Infinity)row.style.columnGap=best+'px';
    const on=row.querySelector('[aria-pressed=true],.on,.current');
    if(on){
      const at=el=>el.getBoundingClientRect().left-row.getBoundingClientRect().left+row.scrollLeft;
      const max=row.scrollWidth-row.clientWidth,want=at(on)-(row.clientWidth-on.offsetWidth)/2;
      let left=at(on)+on.offsetWidth<row.clientWidth-8?0:Math.min(max,Math.max(0,want));
      const next=left>0&&left<max&&items.find(el=>at(el)+el.offsetWidth>left+row.clientWidth+1);
      if(next){const seen=(left+row.clientWidth-at(next))/next.offsetWidth;if(seen<.25||seen>.8)left=Math.min(max,at(next)+next.offsetWidth*.55-row.clientWidth);}
      row.scrollLeft=left;
    }
  }
  railMore(row);
}
const fitRails=()=>{if(mobile())document.querySelectorAll(rails).forEach(row=>row.clientWidth&&fitRail(row));};
new MutationObserver(list=>{if(list.some(m=>m.addedNodes[0]?.nodeType===1))fitRails();}).observe(document.body,{childList:true,subtree:true});
document.addEventListener('scroll',e=>{if(mobile()&&e.target.matches?.(rails))railMore(e.target);},{capture:true,passive:true});
addEventListener('resize',fitRails);
$('cornerGear').innerHTML=icon('gear');$('cornerBook').innerHTML=icon('book');
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-do]');
  if(b&&!b.disabled)attempt(b.dataset.do);
});
// 点外面只能关掉随手查看的弹窗，回到诊室。要退回上一级，或正在做检查、写诊断、做选择的，都得按按钮。
const easyClose=()=>dialog.querySelector('.exit')?.dataset.do==='close'&&!['procedure','diagnosis'].some(c=>dialog.classList.contains(c));
// 量表和考试做到一半时，按 Esc 也不关，只有返回才退出。
const keepOpen=()=>['psych','exam'].some(c=>dialog.classList.contains(c));
const leaveDialog=()=>{if(!keepOpen())dialog.querySelector('.exit')?.click();};
dialog.addEventListener('cancel',e=>{e.preventDefault();leaveDialog();});
// 浏览器在连按两次 Esc 时会强行关掉弹窗，cancel 拦不住，所以在按键时就接管。
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||!dialog.open)return;
  e.preventDefault();e.stopPropagation();if(!e.repeat)leaveDialog();
},true);
// 手机返回手势也可能强行关掉。复盘、加号这类必须看完的弹窗关掉就补回来。
dialog.addEventListener('close',()=>{
  if(!$('title').hidden||dialog.open||stageOpen()||document.querySelector('.speech.news'))return;
  if(benchReady())return finishBench();
  if(state.phase==='result'||state.phase==='lunch')resume();
});
// 弹窗换内容后会变大变小，连点的第二下可能落到外面，不能当成要关掉。
dialog.addEventListener('click',e=>{
  if(e.detail>1||performance.now()-panelAt<500)return;
  const r=dialog.getBoundingClientRect();
  if(e.target===dialog&&easyClose()&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.querySelector('.exit')?.click();
});
document.addEventListener('keydown',e=>{
  if(!dialog.open&&!e.repeat&&[' ','Enter'].includes(e.key)&&document.activeElement?.tagName!=='BUTTON'){
    const next=stage.querySelector('.dialogue .primary');
    if(next){e.preventDefault();if(!finishTyping())next.click();return;}
  }
  if(e.key.toLowerCase()==='b'&&$('title').hidden&&!dialog.open&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&stageOpen()&&['story','settle'].some(c=>stage.classList.contains(c)))return attempt('book');
  if(!$('title').hidden||stageOpen()||e.repeat||e.ctrlKey||e.metaKey||e.altKey||dialog.open)return;
  const cmd=({'1':'menu:ask','2':'menu:exam','3':'menu:lab','4':'act:3',d:'diagnose',b:'book',h:'handbook',escape:'cancel'})[e.key.toLowerCase()];
  
  if(cmd){e.preventDefault();attempt(cmd);setTimeout(refreshGuide);}
});
devChip();
titleScreen();
prepareArt();

// 开发者模式：设置里输入密码进入，用来测试。进入后用单独的存档，正式存档不会被改动。
// 密码只是防止误入，源码公开，不能当作真正的保密手段。
const devKeys={flag:'qingchuan.dev',save:'qingchuan.dev.save',slot:'qingchuan.dev.slot'};
const devHash=s=>{let h=2166136261;for(const ch of 'maoyu-dev-'+s)h=Math.imul(h^ch.charCodeAt(0),16777619)>>>0;return h;};
const devPass=1082725160;
const devRead=key=>{try{return localStorage.getItem(key);}catch{return null;}};
const devOn=()=>devRead(devKeys.flag)==='1';
const devTabs=[['数值','star'],['时间','sun'],['患者','people'],['当前病例','folder'],['剧情','heart'],['存档','bag']];
let devTab=0,devCase=0,devFind='',devNote='';
// 指定的来法，交给 variety.js 的 dealMods。v 为 -1 是病例原本的说法。
let devPick=null;

function devLogin(tip=''){
  panel(icon('gear')+'开发者模式',`<div class="dev-login"><label for="devPass">密码</label><input id="devPass" type="password" inputmode="numeric" autocomplete="off" maxlength="4"><p id="missing" role="alert">${tip}</p></div>`,'dev-pass',btn('devEnter','进入','primary'),'settings');
  const box=$('devPass');box.focus();
  box.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();attempt('devEnter');}};
}
function devEnter(){
  if(devHash($('devPass')?.value.trim())!==devPass)return devLogin('密码不对。');
  save();
  try{localStorage.setItem(devKeys.save,JSON.stringify(state));localStorage.setItem(devKeys.flag,'1');}catch{return devLogin('本浏览器无法另存进度，没有进入。');}
  storageKey=devKeys.save;devChip();devNote='正式存档已单独留好。';devPanel();
}
// 角落的按钮，任何画面都能打开面板。
function devChip(){
  let b=$('devChip');
  if(!devOn())return b?.remove();
  if(!b){b=document.createElement('button');b.id='devChip';b.type='button';b.dataset.do='dev';b.innerHTML='开<br>发<br>者';b.title='开发者模式';document.body.append(b);}
}
function devPanel(tab=devTab){
  const old=dialog.classList.contains('dev-modal')&&devTab===tab?[...dialog.querySelectorAll('[data-keep]')].map(el=>el.scrollTop):[];
  devTab=tab;
  panel(icon('gear')+'开发者模式',`<nav class="ledger-tabs dev-tabs">${devTabs.map(([t,img],i)=>btn('devTab:'+i,icon(img)+`<span>${t}</span>`,i===tab?'current':'')).join('')}</nav>
    <div class="dev-body" data-keep>${[devValues,devTimes,devPatients,devCurrent,devStories,devSaves][tab]()}</div>`,'dev-modal',`<small role="status">${devNote||`${dateOf().full}　${clock(state.now)}　¥${state.cash}　声望 ${state.points}`}</small>`+btn('devClose','回到游戏','primary'),'devClose');
  devNote='';
  dialog.querySelectorAll('[data-keep]').forEach((el,i)=>el.scrollTop=old[i]||0);
  const find=$('devFind');
  if(find)find.oninput=()=>{devFind=find.value;$('devList').innerHTML=devCaseList();};
}
const devRow=(name,html)=>`<div class="dev-row"><b>${name}</b><div>${html}</div></div>`;
const devBtn=(cmd,text,on)=>btn(cmd,text,'option'+(on?' picked':''));

/* 数值 */
function devValues(){
  const num=(id,name,value)=>`<label>${name}<input id="${id}" type="number" inputmode="numeric" min="0" value="${value}"></label>`;
  return devRow('资金与声望',num('devCash','资金',state.cash)+num('devPoints','声望',state.points)+devBtn('devSet','改成这个数')+devBtn('devRich','资金加 10000'))
   +devRow(`声望档位<small>${fameRanks[fameRank()][1]}</small>`,fameRanks.map(([n,name])=>devBtn('devFame:'+n,`${n} ${name}`,fameRanks[fameRank()][0]===n)).join('')+devBtn('devFame:100','100'))
   +devRow('全部科目',devBtn('devAll:0','都没学')+[1,2,3,4,5].map(n=>devBtn('devAll:'+n,'全部 '+n+' 级')).join(''))
   +tracks.map((t,i)=>devRow(`${t.name}<small>经验 ${xpOf(i)}</small>`,(i?devBtn(`devLv:${i}-0`,'没学',!known(i)):'')+[1,2,3,4,5].map(n=>devBtn(`devLv:${i}-${n}`,n+' 级',known(i)&&levelOf(i)===n)).join('')+(known(i)&&levelOf(i)<topLevel?devBtn('devNear:'+i,'差 1 点满'):''))).join('')
   +devRow(`器材<small>考核分 ${gearScore()} / ${gearFull}</small>`,devBtn('devGear:all','全部置办')+devBtn('devGear:none','全部清空'))
   +shelfTabs.slice(0,5).map(([name,,ids])=>devRow(name,ids.map(i=>devBtn('devGear:'+i,equipment[i][0],owns(i))).join(''))).join('')
   +devRow('小猫',devBtn('devCat',state.nest?'收走猫窝和小猫':'放好猫窝',!!state.nest));
}
const devCap=(i,lv)=>{capOf(i);state.caps[i]=Math.max(freeLevel,lv);};
function devLevel(i,lv){
  if(!lv){if(i)state.unlocked=state.unlocked.filter(x=>x!==i);state.xp[i]=0;return;}
  if(!known(i))state.unlocked.push(i);
  state.xp[i]=xpSteps(i)[lv-1];devCap(i,lv);
}
function devGear(i,on){
  const need=equipment[i][4];
  if(on){if(need!=null)devGear(need,true);if(!owns(i))state.perks.push(i);}
  else{state.perks=state.perks.filter(x=>x!==i);equipment.forEach((e,j)=>{if(e[4]===i&&owns(j))devGear(j,false);});}
}

/* 时间 */
function devTimes(){
  const d=dateOf(),pick=(id,name,n,at)=>`<label>${name}<select id="${id}">${Array.from({length:n},(_,i)=>`<option value="${i+1}" ${i+1===at?'selected':''}>${i+1}</option>`).join('')}</select></label>`;
  return devRow('跳到',pick('devYear','年',5,Math.min(5,d.year))+pick('devMonth','月',12,d.month)+pick('devDay','第几天',5,d.d)+devBtn('devGo:am','开诊')+devBtn('devGo:pm','当晚'))
   +'<p class="dev-tip">往回跳时，那天以后的接诊和来访记录会一起去掉。选「当晚」会自动看完当天的患者，有来访的话先放来访。</p>'
   +devRow('现在几点',[[720,'12:00'],[840,'14:00'],[930,'15:30'],[990,'16:30'],[1010,'16:50'],[1025,'17:05']].map(([n,t])=>devBtn('devClock:'+n,t,state.now===n)).join(''))
   +devRow('今天',devBtn('devDone:1','剩下的都看对，去结算')+devBtn('devDone:0','剩下的都看错，去结算')+devBtn('devKnock','看完这位，门口来人')+devBtn('devNext','结束今天，到明天开诊'));
}
// 重新开始某一天。
function devStart(day){
  const at=(state.epoch||0)+day-1;
  state.history=state.history.filter(h=>h.day<at);state.diary=(state.diary||[]).filter(r=>r.day<day);
  if(state.news>day)delete state.news;
  if(state.lastTale?.day>=day)state.lastTale=null;
  for(const y of Object.keys(state.ledger||{}))if(+y>dateOf(day).year)delete state.ledger[y];
  state.tale=null;state.greet=null;state.ups=[];state.coach=false;state.started=true;
  delete state.extra;delete state.spent;if(state.main){if(state.main.found&&day<=state.main.base+59)delete state.main.found;state.main.feasts=(state.main.feasts||[]).filter(d=>d<day);delete state.main.few;}
  state.day=at-1;state.phase='summary';actorId=-1;bench=null;
  if(at)startShift();
  else{state.day=0;state.phase='visit';state.now=start;state.line=firstLine().slice(0,3);prepareCast();state.visit=newVisit();resume();}
}
// 按病例答案自动写好这一位。right 为假时诊断和处置都选错。
function devSign(right){
  const c=current(),v=state.visit;
  const lab=k=>k===6||k===7||k>=100&&k<200,quick=c.quick||{6:[6],9:[7]}[c.source]||[],plan=c.tx.find(x=>!medicine(x)||availableDrug(medicine(x)))||c.tx[0];
  const seen=[3,...needAsk(c),...c.key,...(c.probes||[]).map(p=>p[0])].filter(k=>plan!=='urgent'||!lab(k)||quick.includes(k));
  devSee(seen);
  if(right&&medicine(plan)&&!availableDrug(medicine(plan)))state.unlocked.push(drugTracks(medicine(plan))[0]);
  if(right){devOpen(caseId(),c);v.label=c.dx[0];v.tx=medicine(plan)?'rx':plan;v.med=medicine(plan)?plan:null;if(v.med)devSee(rxSteps(c,v.med));}
  else{v.label=diagnoses.find(n=>n!==c.dx[0]&&availableDx(n)&&c.dx.includes(n))||diagnoses.find(n=>n!==c.dx[0]&&availableDx(n));v.tx=['care','review','urgent'].find(x=>!c.tx.includes(x));v.med=null;}
  v.draft=v.label;v.locked=true;menu='';bench=null;
  sign();
}
// 当作已经问过、查过，不花时间。量表按病例答案填好。
function devSee(list){
  const v=state.visit;v.stamps??={};
  for(const k of list){
    const id=k===6&&hasScale(caseId())?fixedSheets[caseId()][0]:k>=200?scaleIds[k-200]:null;
    if(id){const r=sheetFor(id);r.total=sheetTotal(r);r.typed=String(r.total);r.pick=r.band=bandOf(id,r.total);}
    if(!v.seen.includes(k)){v.seen.push(k);v.stamps[k]=state.now;}
  }
}
function devFinish(right){
  state.greet=null;
  for(;;){
    if(state.phase==='visit')devSign(right);
    if(state.phase!=='result')throw new Error('病例 '+(caseId()+1)+' 没能签字：'+($('missing')?.textContent||''));
    if(index()>=state.line.length-1&&!letIn(true))break;
    state.phase='visit';state.now+=turnover;state.visit=newVisit();
  }
}

/* 患者 */
const devAllCases=()=>cases.map((c,id)=>({id,c,at:trackOf(id)})).filter(x=>x.at>=0);
function devCaseList(){
  const q=devFind.trim();
  return devAllCases().filter(({id,c})=>!q||[id+1,c.dx[0],c.main,baseOf(id)[0],...(variants[id]||[]).map(v=>[v.main,v.dx?.[0],v.probe?'隐情':''].join())].join().includes(q))
    .map(({id,c,at})=>btn('devCase:'+id,`<b>${id+1}　${c.dx[0]}</b><small>${tracks[at].name}　${c.main}</small>`,id===devCase?'picked':'')).join('')||'<p>没有找到</p>';
}
function devPatients(){
  const c=cases[devCase],list=variants[devCase]||[];
  const ways=list.map((v,i)=>({v,i})),dialogues=ways.filter(x=>x.v.look);
  const renderWay=({v,i})=>{
    const dx=v.dx?.[0]||c.dx[0],lv=Math.max(levelAt(devCase),variantLevel(v),dxLevel.get(dx)||1);
    const tags=[v.probe?'隐情':'',v.tx?.[0]==='urgent'?'急症':v.tx&&v.tx.join()!==c.tx.join()?'处置不同':'',dx!==c.dx[0]?dx:''].filter(Boolean);
    const title=v.look?'对白':v.scenario?'临床情境':v.time?'病程鉴别':'临床变化';
    const note=v.main||v.history||v.why||c.main;
    return row(i,title,tags,note+'<small>平时 '+lv+' 级起出现</small>');
  };
  const row=(v,name,tags,text)=>`<article class="dev-way"><div><b>${name}</b>${tags.map(t=>`<em>${t}</em>`).join('')}<p>${text}</p></div>${devBtn(`devSee:${devCase}-${v}`,'马上看')}${devBtn(`devAdd:${devCase}-${v}`,'排到最后')}</article>`;
  return `<div class="dev-cases"><section><input id="devFind" type="search" maxlength="20" placeholder="搜索编号、病名、主诉、隐情" value="${devFind.replace(/[&"<]/g,'')}" aria-label="搜索病例"><div id="devList" data-keep>${devCaseList()}</div></section>
   <section data-keep><h3>${devCase+1}　${c.dx[0]}</h3><p class="dev-tip">${tracks[trackOf(devCase)].name}，${levelAt(devCase)} 级开放。选中后会自动开放需要的科目和器材。</p>
   ${row('x','随机',[],'和平时一样抽')}${row(-1,'基础情境',c.tx[0]==='urgent'?['急症']:[],c.main)}
   ${ways.filter(x=>!x.v.look).map(renderWay).join('')}
   ${dialogues.length?'<details><summary>同一情境的不同对白（'+dialogues.length+'）</summary>'+dialogues.map(renderWay).join('')+'</details>':''}</section></div>`;
}
// 开放这位患者用得上的科目、等级和器材。
function devOpen(id,c=cases[id],lv=1){
  const i=trackOf(id),g=gearCases[id];
  if(!known(i))state.unlocked.push(i);
  if(g!=null&&!owns(g))devGear(g,true);
  if(levelOf(i)<lv){state.xp[i]=Math.max(xpOf(i),xpSteps(i)[lv-1]);devCap(i,lv);}
  const name=lookup(c.dx[0])||c.dx[0],t=dxTrack.get(name);
  if(t==null||availableDx(name))return;
  if(!known(t))state.unlocked.push(t);
  while(!availableDx(name)&&levelOf(t)<topLevel){const lv=levelOf(t)+1;state.xp[t]=Math.max(xpOf(t),xpSteps(t)[lv-1]);devCap(t,lv);}
}
function devCast(id,v){
  devOpen(id,variants[id]?.[v]?.dx?variants[id][v]:cases[id],Math.max(levelAt(id),variantLevel(variants[id]?.[v])));
  devPick=v==='x'?null:{id,v:+v};
  try{
    const c=cases[id],m=state.day?null:dealMods(id,c.say);
    return castFor(id)||{person:variants[id]?.[m.variant]?.job?[...baseOf(id).slice(0,3),jobFrom(variants[id][m.variant].job,baseOf(id)[2])]:baseOf(id),face:c.p,ask:c.ask,order:shuffle([0,1,2]),mods:m};
  }finally{devPick=null;}
}
function devSend(id,v,now){
  state.tale=null;state.greet=null;state.coach=false;state.started=true;state.cast??=[];
  if(state.phase==='summary'){devStart(calendarDay()+1);state.greet=null;state.line=state.line.slice(0,1);state.cast=state.cast.slice(0,1);}
  else if(!now){state.line.push(id);state.cast.push(devCast(id,v));save();devNote=`${castOf(state.line.length-1).person[0]}排在今天最后。`;return devPanel();}
  else if(state.phase==='result'){state.line.splice(index()+1,0,id);state.cast.splice(index()+1,0,null);state.phase='visit';}
  const i=index();state.line[i]=id;state.cast[i]=null;state.cast[i]=devCast(id,v);
  state.visit=newVisit();actorId=-1;bench=null;resume();
}

/* 当前病例 */
function devCurrent(){
  if(!state.started||!['visit','result'].includes(state.phase))return '<p class="dev-tip">现在没有在看的患者。到「患者」里选一位。</p>';
  const c=current(),a=actions(c),mods=castOf()?.mods,way=mods?.variant,seen=state.visit.seen;
  const key=k=>`<li class="${seen.includes(k)?'ok':''}">${seen.includes(k)?'✓ ':''}${a[k]?.[0]||testName(k)}</li>`;
  return devRow('患者',`${patient().slice(0,2).join('　')}　${patient()[2]} 岁　病例 ${caseId()+1}，${way==null?'原本的来法':'来法 '+(way+1)}${mods?.hard?'，报告不带解读':''}`)
   +devRow('正确诊断',`<strong>${c.dx[0]}</strong>`)
   +devRow('可选诊断',c.dx.slice(1).join('、'))
   +devRow('正确处置',`<strong>${c.tx.map(planText).join(' 或 ')}</strong>`)
   +devRow('关键线索',`<ul class="dev-keys">${c.key.map(key).join('')}</ul>`)
   +(c.probes?.length?devRow('隐情追问',`<ul class="dev-keys">${c.probes.map(p=>key(p[0])).join('')}</ul>`):'')
   +devRow('开药前核对',[...needAsk(c).map(k=>a[k][0]),'既往病历',...(medicine(c.tx[0])?rxSteps(c,c.tx[0]).map(k=>a[k]?.[0]||testName(k)):[])].join('、'))
   +devRow('解析',c.why||'')
   +(state.phase==='visit'?devRow('直接做',devBtn('devAsk','问完查完')+devBtn('devSign:1','全对并签字')+devBtn('devSign:0','全错并签字')+devBtn('devAgain','这位重新来过')):'');
}

/* 主线：跳到第一年的某一章当晚，前面的段落按已经看过算。 */
const devMainOrder=[['he1',5],['wall',8],['c1',11],['c2',14],['c3',19],['exam1',24],['c4',27],['c5',30],['c6',34],['c7',38],['exam2',40],['c8',42],['c9',45],['c10',50],['autumn',53],['exam3',54],['snow',60]];
function devMain(id,pass){
  const at=devMainOrder.findIndex(([x])=>x===id),day=devMainOrder[at][1];
  state.main={base:1};state.diary=(state.diary||[]).filter(r=>!isMain(r.key));state.epoch??=0;
  state.flags??={};
  const pick=(names,use)=>{if(!flagged(...names))state.flags['m_'+use]=1;};
  devStart(day);state.greet=null;state.tale=null;
  // 前面没选过的，先按这几项算。
  if(at>4)pick(['open','quiet'],'open');if(at>8)pick(['reportNow','waitBlood','private'],'reportNow');
  if(at>9)pick(['tellNow','tellLater'],'tellLater');if(at>12)pick(['askZhao','skipZhao'],'askZhao');
  if(at>14)pick(['face','post','half'],'face');
  if(id==='exam3'||id==='snow'){const dz='dongzhi'+ending();if(id==='snow')devSeen(dz,58);if(ending()<3)devSeen(ending()===1?'face':'post',53);}
  for(const [x,d] of devMainOrder.slice(0,at))devSeen(x,d);
  if(at>5)devSeen('mayday',21);
  if(pass!=null){if(pass==='1')equipment.forEach((_,i)=>devGear(i,true));else state.perks=[];}
  devFinish(true);startTale('main-'+(id==='snow'&&!reviewPass(3)?'exam4':id));
}
const devSeen=(id,day)=>state.diary.push({key:'main-'+id,day,pos:0,lines:[stories['main-'+id][2].find(b=>typeof b==='string'&&/^[^#$]/.test(b))||'周岚：……'],script:3});

/* 剧情 */
function devStories(){
  const by=neighbours.map((n,i)=>[n,i===mainWho?[]:Object.keys(stories).filter(k=>stories[k][0]===i)]).filter(([,l])=>l.length),name=id=>stories['main-'+id][1],shown=Object.keys(stories).filter(k=>isMain(k)&&!/exam\d$/.test(k)).map(k=>k.slice(5));
  return devRow('主线<small>跳到第一年那天傍晚，接着往下玩</small>',devMainOrder.filter(([id])=>!/^exam/.test(id)).map(([id])=>devBtn('devMain:'+id,`${dateOf(devMainOrder.find(x=>x[0]===id)[1]).short}　${name(id)}`)).join(''))
   +devRow('四季考核<small>会改动器材</small>',reviews.map(([t],n)=>devBtn(`devMain:${n===3?'snow':'exam'+(n+1)}-1`,t+' 通过')+devBtn(`devMain:${n===3?'snow':'exam'+(n+1)}-0`,t+' 没通过')).join(''))
   +devRow('结局<small>接下来按哪个算</small>',['当面说','贴在门口','不提那笔钱'].map((t,i)=>devBtn('devEnding:'+i,t,ending()===i+1)).join(''))
   +devRow('主线单看<small>看完回到现在</small>',shown.map(id=>devBtn('devTale:main-'+id,name(id),mainDone(id))).join(''))
   +'<p class="dev-tip">下面各段看完会回到现在的画面。选过的话和来访记录会留在开发存档里。</p>'
   +by.map(([n,list])=>devRow(`${n[0]}<small>${n[1]}</small>`,list.map(k=>devBtn('devTale:'+k,stories[k][1]+(storyNeed(k)?`<small>　${tracks[storyNeed(k)].name}</small>`:''),!!taleOf(k)||!!taleOf(+k))).join(''))).join('')
   +devRow('节日<small>跳到当天早上</small>',festivals.map((f,i)=>devBtn('devFest:'+i,f.name)).join(''))
   +devRow('升级画面<small>会真的升到这一级</small>',tracks.map((t,i)=>[2,3,4,5].map(n=>devBtn(`devUp:${i}-${n}`,`${t.name} ${n} 级`)).join('')).join(''))
   +devRow('新设备画面<small>会先看完今天的患者</small>',Object.keys(gearAway).map(i=>devBtn('devShow:'+i,equipment[i][0])).join(''))
   +devRow('入科考试<small>会先看完今天的患者</small>',tracks.map((t,i)=>i?devBtn('devExam:'+i,t.name):'').join(''));
}
// 来访看完后回到原来的画面，只留下选择、来访记录和诊疗所得。
function devTale(key){
  const back=JSON.stringify({...state,tale:null});
  state.diary=(state.diary||[]).filter(r=>String(r.key)!==key);state.greet=null;state.devBack=back;
  closePanel();startTale(/^\d+$/.test(key)?+key:key);
}
function devTaleDone(r){
  if(!state.devBack)return false;
  const back=JSON.parse(state.devBack),{flags,photo,cash,points,xp}=state;
  state={...back,flags,cash,points,xp,diary:[...(back.diary||[]).filter(d=>String(d.key)!==String(r.key)),r]};
  if(photo)state.photo=true;
  actorId=-1;save();devNote='这段看完了。';devReturn();devPanel(4);return true;
}

/* 存档 */
const devLabel=key=>{try{const s=JSON.parse(devRead(key));return s?`${dateOf(1+s.day-(s.epoch||0)).full}，¥${s.cash}，接诊 ${s.history.length} 人`:'空';}catch{return '空';}};
function devSaves(){
  return devRow('正式存档',`<p>${devLabel(mainKey)}</p>${devBtn('devCopy','用它重新开始测试')}`)
   +[1,2,3].map(n=>devRow('保存点 '+n,`<p>${devLabel(devKeys.slot+n)}</p>${devBtn('devKeep:'+n,'存到这里')}${devRead(devKeys.slot+n)?devBtn('devLoad:'+n,'读取'):''}`)).join('')
   +devRow('全新进度',devBtn('devNew','从序章开始'))
   +devRow('退出',devBtn('devExit','退出开发者模式'))
   +'<p class="dev-tip">退出后回到正式存档。保存点会留在本浏览器，下次进入还能读取。</p>';
}

// 按当前进度重画，不管之前停在哪个画面。
function devReturn(){
  bench=null;
  if(!state.started)return titleScreen();
  resume();
}
function devRoute(op,id){
  if(!/^dev/.test(op))return false;
  if(op==='devLogin')return devLogin(),true;
  if(op==='devEnter')return devEnter(),true;
  if(!devOn()||storageKey!==devKeys.save)return true;
  // 练习用的是临时进度，先退出来。
  if(practiceSave)exitPractice();
  // 剧情看到一半去做别的，就先回到看剧情之前。
  if(state.devBack&&!['dev','devTab','devCase','devClose'].includes(op))state=JSON.parse(state.devBack);
  const [a,b]=String(id??'').split('-'),visiting=state.started&&state.phase==='visit',done=()=>{save();devPanel();};
  state.xp??=[];
  switch(op){
    case 'dev':devPanel();break;
    case 'devTab':devPanel(+id);break;
    // 改过数值后要重画。复盘和结算会重新打开。
    case 'devClose':
      closePanel();
      if(!$('title').hidden)titleScreen();
      else if(!state.started||state.tale||state.greet)break;
      else if(closed()&&stageOpen()){const t=stage.dataset.tab;career(t===''||t==null?null:+t);}
      else devReturn();
      break;
    case 'devSet':{
      const n=x=>Math.max(0,Math.round(Number($(x).value)||0));
      state.cash=n('devCash');state.points=Math.min(100,n('devPoints'));done();break;
    }
    case 'devFame':state.points=+id;delete state.rank;done();break;
    case 'devRich':state.cash+=10000;done();break;
    case 'devAll':tracks.forEach((_,i)=>devLevel(i,+id||(i?0:1)));state.ups=[];done();break;
    case 'devLv':devLevel(+a,+b);state.ups=[];done();break;
    case 'devNear':{const lv=levelOf(+id);devCap(+id,lv);state.xp[+id]=xpSteps(+id)[lv]-1;}done();break;
    case 'devGear':
      if(id==='all')equipment.forEach((_,i)=>devGear(i,true));
      else if(id==='none'){state.perks=[];state.gearDue=[];}
      else devGear(+id,!owns(+id));
      done();break;
    case 'devCat':if(state.nest){state.nest=false;state.cat=null;delete state.catMate;delete state.catStock;delete state.catAware;}else state.nest=true;done();break;
    case 'devGo':{
      const day=(+$('devYear').value-1)*60+(+$('devMonth').value-1)*5+ +$('devDay').value;
      devStart(day);if(id==='pm'){devFinish(true);storyAfterClinic();}break;
    }
    case 'devClock':{
      const move=+id-state.now;state.now=+id;
      if(state.visit?.began!=null)state.visit.began+=move;
      state.drops=(state.drops||[]).filter(t=>t>state.now);done();break;
    }
    case 'devDone':if(state.started&&!closed()&&!state.tale){devFinish(!!+id);storyAfterClinic();}else{devNote='今天已经看完了。';devPanel();}break;
    case 'devKnock':
      if(!state.started||closed()||!state.day||state.now+(visiting?recordTime():0)>closing-30){devNote='第一天和快关门时不会来人，换个时刻再试。';devPanel();break;}
      if(visiting)devSign(true);
      state.drops=[state.now,...(state.drops||[])];save();route('next');break;
    case 'devNext':
      if(state.started&&!closed()&&!state.tale){devFinish(true);endDay();}
      state.ups=[];devStart(calendarDay()+1);break;
    case 'devCase':devCase=+id;devPanel();break;
    case 'devSee':case 'devAdd':{const at=id.indexOf('-');devSend(+id.slice(0,at),id.slice(at+1),op==='devSee');break;}
    case 'devAsk':if(visiting){
      const c=current(),a=actions(c);
      devSee([0,1,2,3,4,5,...c.tests.map((_,i)=>6+i),...Object.keys(a).map(Number).filter(k=>k>=20&&k<30||k>=40&&k<60),...(c.probes||[]).map(p=>p[0]),...(known(2)?Object.keys(c.psy||{}).filter(x=>scaleIds.includes(x)).map(x=>200+scaleIds.indexOf(x)):[])]);
      actorId=-1;save();devReturn();}break;
    case 'devSign':if(visiting){closePanel();devSign(!!+id);}break;
    case 'devAgain':if(visiting){state.visit=newVisit();actorId=-1;save();devReturn();}break;
    case 'devTale':devTale(id);break;
    case 'devMain':devMain(a,b);break;
    case 'devEnding':state.flags??={};for(const k of ['face','post','half'])delete state.flags['m_'+k];state.flags['m_'+['face','post','half'][+id]]=1;done();break;
    case 'devFest':{
      const [m,d]=festivals[+id].on,year=dateOf().year+Number(m===1&&d===1&&dateOf().year===1);
      devStart((year-1)*60+(m-1)*5+d);break;
    }
    case 'devUp':{
      devLevel(+a,+b-1);const before=openNow();devLevel(+a,+b);
      state.ups=[{track:+a,lv:+b,...levelNews(+a,+b,before)}];save();showLevelUp('dev');break;
    }
    case 'devShow':case 'devExam':
      if(!closed()){devFinish(true);endDay();}
      state.ups=[];state.tale=null;
      if(op==='devShow'){devGear(+id,true);save();career(2);showGear(+id);}
      else{career(1);startExam(+id);}
      break;
    case 'devCopy':localStorage.setItem(devKeys.save,devRead(mainKey));location.reload();break;
    case 'devKeep':localStorage.setItem(devKeys.slot+id,JSON.stringify(state));devNote=`已存到保存点 ${id}。`;devPanel();break;
    case 'devLoad':state=JSON.parse(devRead(devKeys.slot+id));actorId=-1;save();devReturn();break;
    case 'devNew':state=newGame();actorId=-1;save();titleScreen();break;
    case 'devExit':localStorage.removeItem(devKeys.flag);location.reload();break;
  }
  return true;
}

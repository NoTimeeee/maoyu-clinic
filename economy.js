// 经营上的钱：连续全对的奖金、考核达标补助、专科研修、专科诊牌和镇上的活动。
// 学费、器材价格和诊费在 town.js 与 fame.js。模拟脚本在项目共享目录的 剧情/经济模拟.cjs。

/* 当天全部诊断正确有奖金，连着几天都全对，奖金逐日增加。 */
const perfectPay=[0,40,60,80,100];
function rollStreak(perfect){
  state.hot=perfect?(state.hot||0)+1:0;
  return state.bonus=perfectPay[Math.min(state.hot,perfectPay.length-1)];
}

/* 考核达标，镇卫生院给一笔补助。 */
const grants=[400,500,600,700];
const grantOf=n=>grants[n];
const payGrant=n=>{state.extra={day:state.day,name:reviews[n][0]+'达标补助',note:'镇卫生院',sum:grantOf(n)};};

/* 专科研修：3 级、4 级经验满了以后，花一点钱研修才能升级。下标是要升到的等级。 */
const riseFees=[0,0,0,0,120,260];
function riseBtn(i){return riseDue(i)?btn('rise:'+i,`专科研修 ¥${riseFees[levelOf(i)+1]}`,'primary'):'';}
/* 专科诊牌：科目满级以后可以挂，以后这一科诊断正确，每例多收专科诊费。 */
const deepFees=[800,1000,1000,1000,900,900,1000,1000,1000],deepPay=30;
const deepDone=i=>!!state.deep?.includes(i);
const deepBonus=id=>deepDone(trackOf(id))?deepPay:0;
function deepBtn(i){
  if(!known(i)||!mastered(i)||practiceSave)return '';
  return deepDone(i)?'<small class="deep">✓ 专科诊牌</small>':btn('deep:'+i,'专科诊牌 ¥'+deepFees[i],'option');
}

/* 镇上的活动：每年每项办一次，每晚最多定一项，第二天办。[名称, 图标, 花费, 科目, 说明] */
const deeds=[
 ['急救培训','siren',500,0,'教赶集的摊主按压胸口、拨打 120。'],
 ['老年人体检日','heart',900,1,'借卫生院的车，把走不动的老人接来量血压、查血糖。'],
 ['睡眠和心情讲座','clock',700,2,'在文化站讲怎么睡得好，什么时候该来看看。'],
 ['家庭药箱清理','pill',600,4,'挨家翻一遍药箱，过期的收走，剩下的贴上用法。'],
 ['工地防护课','bag',700,6,'给工地和修理铺配护膝、手套，讲怎么搬重物不伤腰。'],
 ['孕产妇课堂','people',700,7,'请备孕和产后的人来坐一坐，有问题慢慢问。'],
 ['学校卫生课','book',600,8,'去镇小学讲洗手、喝水和流鼻血怎么办。']
];
const deedXp=40,deedFame=2;
const deedsNow=()=>state.deeds?.[dateOf().year]||[];
const deedToday=()=>state.deedDay===state.day;
const deedCrowd=()=>state.day&&state.deedDay===state.day-1?1.6:1;
function deedList(){
  if(practiceSave)return '';
  return `<h3>镇上的活动</h3><div class="shop-list shelf-grid">${deeds.map(([name,img,cost,track,text],i)=>{
    const done=deedsNow().includes(i),lock=done?'✓ 今年办过了':!known(track)?'先学'+tracks[track].name:deedToday()?'今晚已经定了一项':state.cash<cost?'¥'+cost:'';
    return `<article class="${done?'read':lock?'shut':''}">${icon(img)}<div><b>${name}</b><p>${text}</p><p class="gear-worth"><span>${tracks[track].name}经验 +${deedXp}</span><span>声望 +${deedFame}</span></p></div>${lock?`<small>${lock}</small>`:btn('deed:'+i,'举办 ¥'+cost,'option')}</article>`;}).join('')}</div>`;
}
/* 明天接哪些科：学了两科以后，每科可以单独停诊，至少留一科。抽取规则在 growth.js 的 drawCase。 */
function focusRows(){
  const open=tracks.map((_,i)=>i).filter(known),on=open.filter(takes);
  if(practiceSave||open.length<2)return `<div class="xp-list">${open.map(i=>xpBar(i)).join('')}</div>`;
  return `<div class="focus-head"><h3>明天接诊</h3></div><div class="focus-list">${open.map(i=>`<div class="${takes(i)?'':'off'}">${xpBar(i)}${takes(i)&&on.length===1?'<span></span>':btn('take:'+i,takes(i)?'不接这科':'恢复接诊','pin')}</div>`).join('')}</div>`;
}
function handleEconomy(op,id){
  const i=+id;if(!closed()||practiceSave)return false;
  switch(op){
    case 'take':{
      const on=tracks.map((_,x)=>x).filter(x=>known(x)&&takes(x)),next=on.includes(i)?on.filter(x=>x!==i):known(i)?[...on,i]:on;
      if(!next.length)return true;
      // 每一科都选上，就等于全部接诊。
      state.picks=next.length===tracks.filter((_,x)=>known(x)).length?[]:next;
      const top=stage.querySelector('.page-body')?.scrollTop||0;save();career(0);stage.querySelector('.page-body').scrollTop=top;return true;
    }
    case 'riseEnd':career(1);return true;
    case 'rise':case 'riseGo':{
      if(!riseDue(i))return true;
      const lv=levelOf(i)+1,fee=riseFees[lv],name=icon(tracks[i].icon)+tracks[i].name+' · 专科研修';
      if(state.cash<fee){panel(name,`<p>研修要 ¥${fee}，还差 ¥${fee-state.cash}。</p>`,'fund','','office:1');return true;}
      if(op==='rise'){panel(name,`<p>去县医院跟诊几个晚上，回来升到 ${lv} 级，可以接诊更难的病，每例诊费再高 ¥${levelPay[lv]-levelPay[lv-1]}。</p>${payNote(fee)}`,'fund',btn('riseGo:'+i,'报名','primary'),'office:1');return true;}
      state.cash-=fee;riseUp(i);save();closePanel();career(1);showLevelUp('riseEnd');return true;
    }
    case 'deep':case 'deepGo':{
      if(!mastered(i)||deepDone(i)||state.cash<deepFees[i])return op==='deep'&&mastered(i)&&!deepDone(i)?(panel(icon(tracks[i].icon)+'专科诊牌',`<p>${tracks[i].name}的诊牌要 ¥${deepFees[i]}，还差 ¥${deepFees[i]-state.cash}。</p>`,'fund','','office:1'),true):true;
      if(op==='deep'){panel(icon(tracks[i].icon)+tracks[i].name+' · 专科诊牌',`<p>请卫生院核过接诊记录，在门口挂一块专科诊牌。以后这一科诊断正确，每例多收 ¥${deepPay} 专科诊费。</p>${payNote(deepFees[i])}`,'fund',btn('deepGo:'+i,'挂牌','primary'),'office:1');return true;}
      state.cash-=deepFees[i];(state.deep??=[]).push(i);save();play('fanfare');career(1);return true;
    }
    case 'deed':case 'deedGo':{
      const d=deeds[i];if(!d||deedsNow().includes(i)||deedToday()||!known(d[3])||state.cash<d[2])return true;
      if(op==='deed'){panel(icon(d[1])+d[0],`<p>${d[4]}</p>${payNote(d[2])}`,'fund',btn('deedGo:'+i,'定下来','primary'),'office:2');return true;}
      state.cash-=d[2];((state.deeds??={})[dateOf().year]??=[]).push(i);state.deedDay=state.day;addFame(deedFame);gainXp(d[3],deedXp);save();play('right');career(2);return true;
    }
  }
  return false;
}

// 经营上的钱：分期购置、连续全对的奖金、考核达标补助、专科研修和镇上的活动。
// 学费、器材价格和诊费在 town.js 与 fame.js。模拟脚本在项目共享目录的 剧情/经济模拟.cjs。

/* 分期：先付四成，余款加半成手续费，之后每晚结算时扣，一次只能分期一件。钱不够时有多少扣多少，不罚。 */
const loanRule={from:600,first:.4,fee:.05,days:10};
function loanPlan(cost){
  const first=Math.ceil(cost*loanRule.first/10)*10,rest=Math.ceil((cost-first+cost*loanRule.fee)/10)*10;
  return {first,rest,per:Math.ceil(rest/loanRule.days/5)*5};
}
const loanOpen=cost=>cost>=loanRule.from&&!state.loan&&!practiceSave&&state.cash>=loanPlan(cost).first;
function payLoan(have){
  const l=state.loan;state.loanPaid=null;if(!l||practiceSave)return 0;
  const sum=Math.max(0,Math.min(l.per,l.left,have));l.left-=sum;state.loanPaid={i:l.i,sum,left:l.left};
  if(l.left<=0)delete state.loan;
  return sum;
}

/* 当天全部诊断正确有奖金，连着几天都全对，奖金逐日增加。 */
const perfectPay=[0,40,60,80,100];
function rollStreak(perfect){
  state.hot=perfect?(state.hot||0)+1:0;
  return state.bonus=perfectPay[Math.min(state.hot,perfectPay.length-1)];
}

/* 考核达标，镇卫生院给一笔补助。超过分数线 15 分以上，再给同样一笔。 */
const grants=[300,400,500,600],grantOver=15;
const grantOf=n=>grants[n]*(gearScore()>=Math.min(100,reviews[n][2]+grantOver)?2:1);
const payGrant=n=>{state.extra={day:state.day,name:reviews[n][0]+'达标补助',note:'镇卫生院',sum:grantOf(n)};};

/* 专科研修：科目满级以后可以再读一次，以后这一科诊断正确，每例多收专科诊费。 */
const deepFees=[800,1000,1000,1000,900,900,1000,1000,1000],deepPay=30;
const deepDone=i=>!!state.deep?.includes(i);
const deepBonus=id=>deepDone(trackOf(id))?deepPay:0;
function deepBtn(i){
  if(!known(i)||!mastered(i)||practiceSave)return '';
  return deepDone(i)?'<small class="deep">✓ 专科研修</small>':btn('deep:'+i,'专科研修 ¥'+deepFees[i],'option');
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
  return `<h3>镇上的活动</h3><p class="deed-note">每晚可以定一项，每项一年办一次。办完的第二天，没预约的人更常来。</p><div class="shop-list shelf-grid">${deeds.map(([name,img,cost,track,text],i)=>{
    const done=deedsNow().includes(i),lock=done?'✓ 今年办过了':!known(track)?'先学'+tracks[track].name:deedToday()?'今晚已经定了一项':state.cash<cost?'¥'+cost:'';
    return `<article class="${done?'read':lock?'shut':''}">${icon(img)}<div><b>${name}</b><p>${text}</p><p class="gear-worth"><span>${tracks[track].name}经验 +${deedXp}</span><span>声望 +${deedFame}</span></p></div>${lock?`<small>${lock}</small>`:btn('deed:'+i,'举办 ¥'+cost,'option')}</article>`;}).join('')}</div>`;
}
function handleEconomy(op,id){
  const i=+id;if(!closed()||practiceSave)return false;
  switch(op){
    case 'loan':case 'loanGo':{
      const item=equipment[i];if(!item||owns(i)||item[4]!=null&&!owns(item[4])||item[5]!=null&&!known(item[5])||!loanOpen(item[2]))return true;
      const p=loanPlan(item[2]);
      if(op==='loan'){panel(icon(item[1])+item[0],`<p>${item[3]}</p><div class="loan"><p><span>今天先付</span><b>¥${p.first}</b></p><p><span>之后每晚</span><b>¥${p.per}</b></p><p><span>余款共</span><b>¥${p.rest}</b></p></div><p>余款从每晚的结算里扣，含 ¥${p.first+p.rest-item[2]} 手续费。付清以前不能再分期买别的。</p>${payNote(p.first)}`,'fund',btn('loanGo:'+i,'分期购置','primary'),'office:2');return true;}
      state.loan={i,left:p.rest,per:p.per};state.cash+=item[2]-p.first;shop(i,true);return true;
    }
    case 'deep':case 'deepGo':{
      if(!mastered(i)||deepDone(i)||state.cash<deepFees[i])return op==='deep'&&mastered(i)&&!deepDone(i)?(panel(icon(tracks[i].icon)+'专科研修',`<p>${tracks[i].name}的研修要 ¥${deepFees[i]}，还差 ¥${deepFees[i]-state.cash}。</p>`,'fund','','office:1'),true):true;
      if(op==='deep'){panel(icon(tracks[i].icon)+tracks[i].name+' · 专科研修',`<p>去县医院跟诊几个晚上，结业后挂专科诊牌。以后这一科诊断正确，每例多收 ¥${deepPay} 专科诊费。</p>${payNote(deepFees[i])}`,'fund',btn('deepGo:'+i,'报名','primary'),'office:1');return true;}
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

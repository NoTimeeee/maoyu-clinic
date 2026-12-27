// 声望：0 到 100，从 0 开始，相当于整体难度。只由诊断、科目升级、节日和傍晚来访决定，影响来多少人、病有多难。
// 能来哪些病例仍由科目等级和器材决定，声望只调比例。
const fameRanks=[
 [0,'刚接手','来的人不多，多是小毛病。'],
 [20,'街坊认得','来的人多了一些，偶尔有复杂的病。'],
 [45,'街坊信得过','来的人不断，复杂的病多起来。'],
 [70,'镇上有名','外村的人也来，疑难的病不少，诊费更高。'],
 [90,'远近闻名','候诊的椅子常常坐满，疑难的病最多，诊费最高。']
];
const fameRank=(n=state.points)=>fameRanks.findLastIndex(r=>n>=r[0]);
const addFame=n=>{const before=state.points;state.points=Math.max(0,Math.min(100,before+n));return state.points-before;};
// 诊断对，按病的难度加；误诊按严重程度减，漏掉急症最重。刚开始名气小，看错了减得少。
const fameLoss=(tier,danger)=>{const n=danger?6:tier;return state.points<20?Math.ceil(n/2):n;};
// 名气大了以后，治好常见病涨得慢一些。
const fameOf=(right,tier,delay,danger)=>right?Math.max(1,tier-Number(!!delay)-Number(state.points>=60)):-fameLoss(tier,danger);
const fameUp=[0,0,1,1,1,2];
// 晚间结算：最近十例里诊断对了八例以上，再加 1 点。
const fameStreak=()=>{const last=state.history.slice(-10);return last.length===10&&last.filter(isRight).length>=8?1:0;};
// 每天来的人数：平均数随声望、进修科目、宣传和活动增加，当天再随机清闲、平常或高发。
// 平均数按一位患者连看带写 35 到 50 分钟、每天五小时来定。开业到第一次春检（第 24 天）之前每天 3 到 5 人。
const startDays=24,dayMost=12;
const courseCount=()=>Math.max(0,state.unlocked.length-1);
const levelSteps=()=>tracks.reduce((s,_,i)=>s+(known(i)?levelOf(i)-1:0),0);
const crowdMean=()=>(2.8+state.points*.032+courseCount()*.07+levelSteps()*.02+.4*owns(4)+.4*owns(gearNo.radio)+Number(owns(5))-fewer(state.day))*takeShare()**.4;
function crowdToday(){
  const early=state.day<startDays,r=Math.random(),busy=state.day>4&&r>.86,mood=busy?1.5:r<.2?.75:1;
  const n=Math.floor(crowdMean()*mood*deedCrowd()+Math.random()),least=picksOf().length?1:early?3:2;
  return {n:Math.max(least,Math.min(early?5:dayMost,n)),busy};
}
// 病例难度的比例：基础的随声望减少，复杂和疑难的随声望增加。
const famePull=(tier,n=state.points)=>{const r=n/100;return [1.5-.95*r,.35+1.15*r,.08+1.9*r][tier-1]??1;};
// 诊费：按病的难度算，误诊只收基本的。
const tierFee=[85,110,150],missFee=40;
function fameBar(){
  const at=fameRank(),[from,name,text]=fameRanks[at],next=fameRanks[at+1];
  return `<div class="fame" title="${text}${next?`到 ${next[0]} 是「${next[1]}」。`:''}"><div class="xp"><span>${icon('star')}声望</span><em class="lv${[1,1,2,4,5][at]}">${name}</em><i class="ticks"><b style="width:${state.points}%"></b>${fameRanks.slice(1).map(r=>`<s style="left:${r[0]}%"></s>`).join('')}</i><small>${state.points} / 100</small></div></div>`;
}

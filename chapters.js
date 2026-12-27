// 主线与四季考核：什么时候演哪一段、考核、没通过时的梦和私房钱。台词在 mainline.js，由 import-story.cjs 生成。
// 日子按主线那一年的第几天算，1 到 60。旧存档错过了开头，就从下一个一月开始。

/* 画像和场景。图放在 assets 的 people 和 story 两个目录，用 webp。画像是正方形，场景是横图。没有画像的人只显示名字。 */
const mainFaces={周岚:'assets/people/zhoulan.webp',何敏:'assets/people/hemin.webp',孟秀芝:'assets/people/mengxiuzhi.webp',钱广发:'assets/people/qianguangfa.webp',赵建平:'assets/people/zhaojianping.webp',宋老板:'assets/people/laosong.webp',沈奶奶:'assets/people/shennainai.webp',唐师傅:'assets/people/tangshifu.webp',乐乐妈妈:'assets/people/leleandmom.webp',老人:'assets/people/chenhuaimin.webp'};
// 每一段从哪句话起换到哪个地方：[这句话, 场景图, 是否只看景不看人]。空的是回到诊室。
const mainViews={
 c4:[[/挖出来好多黑土/,'assets/story/oldwell-summer.webp',true]],
 c9:[[/^赵德胜：/,'assets/story/zhao-yard.webp'],[/^患者家属：/,'']],
 c10:[[/./,'assets/story/oldwell-autumn.webp']],
 face:[[/./,'assets/story/meng-kitchen.webp']],
 snow:[[/^急救医生：/,'assets/story/bridge-snow.webp']],
 end:[[/./,'assets/story/clinic-snow-morning.webp']],
 dream:[[/./,'assets/story/clinic-closed-dream.webp'],[/^周岚：小新，醒醒/,'']]
};
// 讲到这一句时在哪儿。from 是换到这里的那一句，之前的人不跟过来。
function mainView(id,lines){
  let now={art:'',from:0,bare:false};
  for(const [test,art,bare=false] of mainViews[id]||[]){const from=lines.findIndex(l=>test.test(l));if(from>=now.from)now={art,from,bare};}
  return now;
}
const mainPictures=()=>[...Object.values(mainFaces),...Object.values(mainViews).flatMap(v=>v.map(x=>x[1]))].filter(Boolean);
// 已经有画像的人。
const knownFaces={刘师傅:()=>portrait('4'),赵德胜:()=>portrait('zhao1'),郑远山:()=>`<div class="town-face" style="${faceStyle(6)}"></div>`};
const soloFace=src=>`<div class="town-face solo" style="background-image:url('${src}')"></div>`;
const mainFace=name=>mainFaces[name]?soloFace(mainFaces[name]):knownFaces[name]?.()||'';

/* 考核：[名称, 主线第几天, 分数线]。 */
const reviews=[['春检',24,30],['夏检',40,60],['秋检',54,95],['年底考核',60,130]];
// 没通过退回几天，每差 1 分木板下有多少钱。
const rewind=5,stashPer=60;
// 十章最早哪天出现。升过几次级就开放到第几章，到了 late 那天还没开放也会出现。
const chapterDays=[[11,17],[14,20],[19,23],[27,30],[30,33],[34,35],[38,38],[42,46],[45,48],[50,51]];

const mainWho=neighbours.length;
neighbours.push(['猫鱼诊所','一九九一年的门诊簿','老街上的旧事']);
const isMain=key=>String(key).startsWith('main-');
const mainDone=id=>!!taleOf('main-'+id);
const flagged=(...names)=>names.some(n=>state.flags?.['m_'+n]);
const ending=()=>flagged('face')?1:flagged('post')?2:3;
const mainWhen={
 选了当天上报:()=>flagged('reportNow'),'选了先送血样，或者只跟郑远山说':()=>!flagged('reportNow'),
 第三章告诉了街坊正在查:()=>flagged('open'),第三章没有声张:()=>!flagged('open'),
 '第七章答应过郑远山，弄明白了头一个找他':()=>flagged('tellLater'),
 赵德胜还在:()=>!taleOf('zhao4'),赵德胜已经去世:()=>!!taleOf('zhao4'),
 去了:()=>flagged('askZhao'),没去:()=>!flagged('askZhao'),
 结局一:()=>ending()===1,结局二:()=>ending()===2,结局三:()=>ending()===3
};
['春检','夏检','秋检','年底'].forEach((name,n)=>{mainWhen[name+'，通过']=()=>state.main.exam?.n===n&&state.main.exam.pass;mainWhen[name+'，没通过']=()=>state.main.exam?.n===n&&!state.main.exam.pass;});
// 需要找齐几处的选择：[段落, 前几项是对的]。
const findAll={c8:3};

// 把台词排成剧情用的格式，并进 stories。
function mainScript(id,beats){
  let n=0;
  const flat=list=>list.flatMap(b=>{
    if(typeof b==='string')return b.split('|');
    if(b.doc)return ['$'+b.doc.join('\n')];
    if(b.when){const mark='w'+id+(++n);return [{when:b.when,skip:mark},...flat(b.beats),'#'+mark];}
    if(b.exam){
      const key='main-'+id+(++n),x=b.exam,call=/^呼叫 ?120/.test(x.tx[0]);
      consults[key]={track:1,...x,tx:call?['120',...x.tx.slice(1)]:x.tx,call:call?x.tx[0]:''};
      return [{consult:key}];
    }
    return [{answers:b.pick.map(([label,answer,flag,cost])=>[label,answer||'',flag&&'m_'+flag,,cost]),ask:b.ask,act:b.act,need:b.ask&&findAll[id]||0}];
  });
  return flat(beats);
}
const addMain=(id,title,beats)=>{stories['main-'+id]=[mainWho,title,mainScript(id,beats)];};
// 原稿里有几段的标题是写作时的说明，给玩家看的换一个。
const mainTitles={late:'夜里疼了一宿',letterLate:'沾了泥的信',after:'清明过后',noMoney:'还有五天'};
for(const [id,s] of Object.entries(mainScenes))if(!['pre','exam','mayday','dream'].includes(id))addMain(id,mainTitles[id]||s.title,s.beats);
// 梦的头几句是拆牌子，放进 closingScene 里演。
const closingTalk=mainScenes.dream.beats[0].split('|');
addMain('dream',mainScenes.dream.title,mainScenes.dream.beats.slice(1));
// 梦醒以后还是没到分数线：补助没有了，日子照常往下过。
addMain('grace','整改通知',[
 '周岚：何院长，您先别走。这几个月看了多少病人，我都记在本子上了，您看看。|何敏：……看了这么多啊。',
 '何敏：这样吧，我去跟县里说，先给你们一张整改通知，名单上暂时不写。',
 {doc:['限期整改通知','猫鱼诊所：','设备配置没有达到这次的分数线，补助取消。','暂不列入撤并名单，请尽快补齐设备。','猫鱼镇卫生院']},
 '何敏：缺的设备你们得抓紧买，下次我不一定说得动了。|医生：好，谢谢何院长。',
 '周岚：你掐自己干什么？|医生：我看看这回是不是做梦。|周岚：不是，通知还在你手上呢。'
]);
addMain('pre','回诊所的头一天',mainScenes.pre.beats.filter(b=>!b.doc));
reviews.forEach(([name],n)=>addMain('exam'+(n+1),name,mainScenes.exam.beats.filter(b=>b.when.startsWith(name.slice(0,2)))));

/* 主线里要花钱的选择：钱从当晚的账上出，声望 +2。钱不够时那一项点不了，总有一项不花钱。 */
const giveFame=2;
const mainCosts={payWater:'东头的桶装水',payBlood:'验血的化验费',payWell:'老井换水管',payRoof:'修屋顶'};
function payMain(flag,sum){
  if(!sum)return;
  const n=addFame(giveFame);state.spent={day:state.day,name:mainCosts[flag.slice(2)]||'帮忙出的钱',sum,fame:n};
}

/* 进度 */
function mainState(s=state){
  if(s.main)return s.main;
  const day=1+(s.day||0)-(s.epoch||0),first=Math.floor((day-1)/60)*60+1;
  return s.main={base:day-first<=8?first:first+60};
}
const mainDay=(day=calendarDay())=>day-mainState().base+1;
const mainDate=d=>mainState().base+d-1;
const levelUps=()=>tracks.reduce((s,_,i)=>s+stageOf(i)-1,0);
const reviewPass=n=>gearScore()>=reviews[n][2];
const chapterId=n=>n===9&&taleOf('zhao4')&&stories['main-c9b']?'c9b':'c'+n;
const chapterDone=n=>mainDone('c'+n)||n===9&&mainDone('c9b');
// 今晚主线该演哪一段。
function mainDue(){
  if(practiceSave||mainDone('snow'))return null;
  const d=mainDay();if(d<5)return null;
  if(!mainDone('he1')&&!mainDone('he1b'))return mainState().base>1&&stories['main-he1b']?'he1b':'he1';
  if(!mainDone('wall'))return d>=8?'wall':null;
  // 考核。夏检提到验血，秋检要交答复，前面的段落没演完就先等一等。
  if(mainDone('exam4'))return 'snow';
  const ready=[true,chapterDone(7),mainDone('autumn'),mainDone('autumn')],n=reviews.findIndex((_,i)=>!mainDone('exam'+(i+1)));
  if(n>=0&&n<3&&d>=reviews[n][1]&&ready[n])return 'exam'+(n+1);
  if(n===3&&d>=60&&ready[3])return reviewPass(3)?'snow':'exam4';
  const next=chapterDays.findIndex((_,i)=>!chapterDone(i+1));
  if(next<0)return d>=53&&!mainDone('autumn')?'autumn':null;
  if(next===6&&!flagged('reportNow')&&!mainDone('late'))return d>=mainDay(taleOf('main-c6').day)+1?'late':null;
  const [early,late]=chapterDays[next];
  return d>=early&&(levelUps()>next||d>=late)?chapterId(next+1):null;
}
// 考核、交答复和雪夜当天一定要演，别的来访让一让。
const mainFirst=id=>/^(exam\d|autumn|snow)$/.test(id||'');
// 学过一门，就能看懂门诊簿里的一页。第五章揭开了受潮的半页，第一页不用再看。
function pageDue(){
  if(practiceSave||!chapterDone(1))return null;
  const i=[1,2,3,4,5,6,7,8].find(i=>known(i)&&!mainDone('p'+i)&&!(i===1&&chapterDone(5)));
  return i?'p'+i:null;
}
// 开诊前的几段：序章接着的几句、贴出答复那天、冬至、雪夜第二天、第二年四月。
function mainMorning(){
  if(practiceSave)return null;
  const d=mainDay();
  if(!state.day)return state.skipPre||mainDone('pre')?null:'pre';
  if(mainDone('snow')&&!mainDone('end'))return 'end';
  if(mainDone('autumn')&&flagged('post')&&!mainDone('post'))return 'post';
  if(d>=58&&d<60&&mainDone('autumn')&&![1,2,3].some(n=>mainDone('dongzhi'+n)))return 'dongzhi'+ending();
  if(d>=77&&mainDone('end')&&!mainDone('after'))return 'after';
  return null;
}
function startMorning(){
  const id=mainMorning();if(!id)return;
  state.flags??={};
  // 冬至接在送饺子后面，其余的在节日来客之前。
  state.tale={key:'main-'+id,day:calendarDay(),pos:0,lines:[],script:3,morning:true,first:!id.startsWith('dongzhi')};
}
// 劳动节那天，郑远山的开场换成主线的说法。
const mainGreeting=f=>f.on[0]===5&&f.on[1]===1&&mainDay()===21&&chapterDone(3)?mainScenes.mayday.beats.filter(b=>typeof b==='string').flatMap(b=>b.split('|')).map(l=>l.replace(/^郑远山：/,'')):f.lines;

/* 一段演完 */
function mainStart(key){
  const n=/^main-exam(\d)$/.exec(key);
  if(n)mainState().exam={n:n[1]-1,pass:reviewPass(n[1]-1)};
}
const examFailed=key=>/^main-exam\d$/.test(key)&&!state.main.exam.pass;
// 返回接着要演的一段，没有就去结算。
function mainAfter(key){
  if(key==='zhao5'&&flagged('skipZhao')&&!mainDone('letterLate'))return 'letterLate';
  if(!isMain(key))return null;
  const id=key.slice(5),m=mainState();
  if(examFailed(key)){
    // 一年只做一次梦。第二次没通过，这场考核就算过去了，不再退回五天。
    if(m.found!==m.base)return 'dream';
    if(state.tale&&!taleOf(key))(state.diary??=[]).push(state.tale);
    return 'grace';
  }
  if(id==='dream'){rewindDays();return 'money';}
  if(id==='money'){
    const n=m.exam.n,gap=Math.max(0,reviews[n][2]-gearScore());
    m.found=m.base;state.extra={day:state.day,name:'爷爷的私房钱',note:'木板下的信封',sum:gap*stashPer};
  }
  if(id==='c6'&&flagged('reportNow'))m.few=[calendarDay()+1,calendarDay()+5];
  if(id==='c9'&&flagged('skipZhao'))state.extra={day:state.day,name:'出诊费',note:'南边村里，晚上去的',sum:180};
  if(id==='grace'){
    if(m.exam.n===3)return 'snow';
    return m.exam.n===2&&flagged('half')&&!mainDone('half')?'half':null;
  }
  const passed=/^exam(\d)$/.exec(id);
  if(passed)payGrant(passed[1]-1);
  if(id==='snow')payGrant(3);
  if(id==='autumn'&&flagged('face'))return 'face';
  if(id==='exam3'&&flagged('half')&&!mainDone('half'))return 'half';
  return null;
}
// 醒来是五天前。钱、器材、经验和看过的剧情都留着，刚看完的这一天算作那一天。
function rewindDays(){
  delete state.extra;delete state.spent;
  const from=state.day,to=from-rewind,cal=calendarDay()-rewind;
  for(const h of state.history)if(h.day>=to)h.day=h.day===from?to:to-1;
  for(const r of state.diary||[])if(r.day>cal)r.day=cal;
  for(const k of ['news'])if(state[k]>cal)state[k]=cal;
  if(state.lastTale?.day>cal)state.lastTale.day=cal;
  if(state.resupply>to)delete state.resupply;
  if(state.tale)state.tale.day=cal;
  state.day=to;
}
// 梦醒后的几天，节日来客不再重来一遍。
const greeted=day=>(state.main?.feasts||[]).includes(day);
const noteFeast=day=>{(mainState().feasts??=[]).push(day);};

/* 经营界面 */
// 下一次考核：名称、日期、还差多少分。何敏来过以后才显示。
function nextReview(){
  if(!mainDone('he1')&&!mainDone('he1b')||mainDone('snow'))return null;
  const n=reviews.findIndex((_,i)=>!mainDone('exam'+(i+1)));if(n<0)return null;
  const [name,d,need]=reviews[n],date=dateOf(mainDate(d));
  return {name,need,n,date,left:mainDate(d)-calendarDay(),gap:Math.max(0,need-gearScore())};
}
function reviewLine(){
  const r=nextReview();if(!r)return '';
  // 一条进度条：旗子一是达标线，旗子二是补助翻倍线。达标线固定画在七成处，两面旗子才不会挤在一起。
  const score=gearScore(),top=Math.min(gearFull,r.need+grantOver),at=score<r.need?score/r.need*70:top>r.need?70+Math.min(1,(score-r.need)/(top-r.need))*30:100;
  const flag=(x,need,sum)=>`<span class="flag ${score>=need?'got':''}" style="left:${x}%"><b>${need}</b><small>¥${sum}</small></span>`;
  const note=`${r.name}，${r.left>0?'还有 '+r.left+' 天':'今天傍晚'}。配置分 ${score}，${r.need} 分达标，补助 ¥${grants[r.n]}，${top} 分补助 ¥${grants[r.n]*2}。`;
  return `<div class="review-bar ${r.gap?'short':''}" role="img" aria-label="${note}" title="${note}"><div class="due"><small>${r.name}</small><b>${r.left>0?r.left:'今天'}</b>${r.left>0?'<small>天后</small>':''}</div>
   <div class="goal">${icon('bag')}<strong>${score}</strong><div class="rail"><i><b style="width:${at}%"></b></i>${flag(70,r.need,grants[r.n])}${top>r.need?flag(100,top,grants[r.n]*2):''}</div></div></div>`;
}
const reviewOn=(month,d)=>{const r=nextReview();return r&&r.date.month===month&&r.date.d===d&&r.left>0&&r.left<=9?r.name:'';};
// 上报以后的五天，来看病的人少一些。
const fewer=day=>{const few=state.main?.few,cal=1+day-(state.epoch||0);return few&&cal>=few[0]&&cal<=few[1]?1:0;};

// 接着上一段演的，不再打出标题。
const joinsOn=key=>/^main-(dream|grace|money|noMoney|letterLate|dongzhi\d)$/.test(key);

/* 纸：$ 开头，第一行是标题。 */
const paperNote=line=>{const [title,...rows]=line.slice(1).split('\n');return `<section class="paper-note"><b>${title}</b>${rows.map(r=>`<p>${r}</p>`).join('')}</section>`;};

/* 考核结果：分数写在表上，盖一个章。 */
function reviewCard(){
  const {n,pass}=mainState().exam,[name,,need]=reviews[n],score=gearScore(),again=!pass&&mainState().found===mainState().base;
  openStage('verdict-stage '+(pass?'passed':'failed'),`${setHtml}<div class="verdict-dim"></div><section class="verdict-card" role="alert"><small>猫鱼镇卫生院　诊点设备考核</small><h2>${name}结果</h2>
    <div class="verdict-score"><strong>${score}</strong><span>分<br><small>分数线 ${need} 分</small></span></div>
    <div class="rail"><i style="width:${Math.min(100,score/need*100)}%"></i></div>
    <p>${pass?`补助 ¥${grantOf(n)}，今晚入账。`:`还差 ${need-score} 分。${again?'这次没有补助。':'猫鱼诊所将列入撤并名单。'}`}</p>
    <b class="verdict-stamp">${pass?'通过':'未通过'}</b>${btn('verdictDone','继续 ›','primary')}</section>`);
  drawRoom(stage.querySelector('.room'),1060);
  const run=stageRun;setTimeout(()=>run===stageRun&&play('stamp'),still()?0:900);
  setTimeout(()=>run===stageRun&&play(pass?'fanfare':'wrong'),still()?200:1300);
}

/* 没通过的梦：贴名单、拆牌子、关灯。演完接梦里的对话。 */
const closingNames=['东头诊点','桥口诊点','猫鱼诊所','后山诊点'];
function closingScene(){
  const part=(name,cls)=>`<image class="${cls}" href="${pixels[name][0]}" x="876" y="310" width="580" height="142"/>`;
  const windows=[[916,490,408,226],[1392,466,176,160],[912,206,140,116],[1112,176,170,130],[1350,146,216,142]].map(([x,y,w,h])=>`<rect x="${x}" y="${y}" width="${w}" height="${h}"/>`).join('');
  openStage('closing',`<div class="set front snowy"><svg viewBox="0 0 1672 941" aria-hidden="true">${part('signWall','')}<g class="lights-off">${windows}</g>${part('signBoard','board')}<g class="shut"><rect x="1090" y="556" width="66" height="84" transform="rotate(-3 1123 598)"/><text x="1123" y="592">停</text><text x="1123" y="626">诊</text></g></svg></div><div class="closing-dark"></div>
    <section class="closing-list"><b>镇诊点撤并名单</b>${closingNames.map(x=>`<p class="${x==='猫鱼诊所'?'ours':''}">${x}</p>`).join('')}<small>猫鱼镇卫生院</small></section>
    <p class="closing-line" aria-live="polite"></p><h2 class="closing-end">猫鱼诊所关门了</h2>
    ${btn('closingDone','跳过','text-btn closing-skip')}`);
  const run=stageRun,line=stage.querySelector('.closing-line'),skip=stage.querySelector('.closing-skip');
  const step=(at,name,sound,text)=>setTimeout(()=>{
    if(run!==stageRun)return;
    stage.classList.add(name);if(sound)play(sound);if(text!=null)line.textContent=text;
    if(name==='ended'){skip.textContent='继续 ›';skip.className='primary closing-skip';}
  },still()?0:at);
  step(300,'listed','page','年底，撤并名单贴出来了。');
  step(1700,'circled','stamp');
  step(3600,'moved','',closingTalk[0]);
  for(const at of [4300,4750,5200])step(at,'knock'+at,'thud');
  step(5500,'loose','thud',closingTalk[1]);
  step(7900,'fallen','crash','');
  step(9100,'dark1','lights');step(9700,'dark2','lights');
  step(10500,'ended','wrong');
}

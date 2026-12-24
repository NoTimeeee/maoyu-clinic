// Full-screen scenes: the clinic by time of day, evening settlement, the office, story scenes,
// and the first-shift spotlight. Small dialogs still use panel() in game.js.
const still=()=>!state.motion||matchMedia('(prefers-reduced-motion:reduce)').matches;
const stage=document.getElementById('stage');
const stageOpen=()=>!stage.hidden;
const ramp=(v,a,b)=>Math.min(1,Math.max(0,(v-a)/(b-a)));

/* The clinic room */
const gearArt=[
 ()=>sprite('computer',330,606),()=>sprite('monitor',783,474),()=>sprite('microscope',1122,618),()=>sprite('markers',318,798),
 ()=>sprite('waiting',438,396),()=>sprite('observe',609,396),()=>sprite('certificate',639,255),()=>sprite('stethoscope',1074,249)
];
function wallCalendar(){
  const t=dateOf(),label=(x,y,size,fill,text)=>`<text class="pixel" x="${x}" y="${y}" font-size="${size}" fill="${fill}">${text}</text>`;
  const cells=[1,2,3,4,5].map(d=>{
    const x=15+(d-1)*39,today=d===t.d;
    return (today||festivalOn(t.month,d)?box(x,222,36,60,today?'#c4322a':'#f3c04c'):'')+label(x+18,264,36,today?'#fff4cf':'#4a3a3c',cn(d))+(d<t.d?box(x+3,249,30,3,'#93201f'):'');
  }).join('');
  return `<g transform="translate(852 126)">${sprite('calendar',0,0)+label(111,141,72,'#2c3247',cn(t.month)+'月')+label(111,195,36,t.festival?'#c4322a':'#8a5a3c',t.festival||'第'+cn(t.year)+'年')+cells}</g>`;
}
let roomCount=0;
function roomArt(min,{calendar=false,rain=rainy()}={}){
  const marks=Array.from({length:12},(_,i)=>`<path d="M0 -61v${i%3?7:10}" transform="rotate(${i*30})" stroke-width="${i%3?2:4}"/>`).join('');
  const lights=[[214,250],[232,262],[252,238],[268,254],[286,268],[300,244],[312,262],[222,300],[262,312],[300,318],[118,330],[136,342]].map(([x,y],i)=>`<rect class="lit" x="${x-x%3}" y="${y-y%3}" width="6" height="9" style="animation-delay:-${i*.8}s"/>`).join('');
  const stars=[[112,178],[150,196],[190,170],[226,186],[318,176],[128,232],[14,118],[38,152],[24,250]].map(([x,y],i)=>`<rect class="star" x="${x-x%3}" y="${y-y%3}" width="${i%3?3:6}" height="${i%3?3:6}" style="animation-delay:-${i*.6}s"/>`).join('');
  const big=festival()?.moon,uid=++roomCount;
  return `<svg class="room-art" viewBox="0 0 1672 941" preserveAspectRatio="none" shape-rendering="crispEdges">${windowArt()}
    <g clip-path="url(#outdoors)"><path class="sky-dusk" d="M0 0h340v520H0z"/><path class="sky-night" d="M0 0h340v520H0z"/>
      <g class="night-only">${stars}${lights}${big?sprite('moonFull',246,165):sprite('moonThin',264,177)}</g>
      ${rain?`<path fill="#5c7391" opacity=".36" d="M0 0h340v520H0z"/>${Array.from({length:26},(_,i)=>`<rect class="rain" x="${(i*61)%340-(i*61)%340%3}" y="${(i*12)%90}" width="3" height="24" style="animation-delay:-${(i*.13).toFixed(2)}s"/>`).join('')}`:''}</g>
    ${calendar?wallCalendar():wallArt()}${gearArt.map((draw,i)=>owns(i)?draw():'').join('')}${state.photo&&!/mugwort|balloons/.test(festival()?.decor)?sprite('photoFrame',750,258):''}${decor()}
    <g transform="translate(697 151)" stroke="#2e211b"><circle r="66" fill="#f6e6cc" stroke="none"/>${marks}<path class="hour" d="M0 6V-36" stroke-width="7" transform="rotate(${min/2})"/><path class="minute" d="M0 5V-52" stroke-width="4" transform="rotate(${min*6})"/><circle r="5" fill="#cf482d" stroke-width="2"/></g>
    </svg><i class="tint dusk"></i><i class="tint dark"></i><img class="tint lamp" src="${pixels.lamp[0]}" alt="">`
    // The room behind a hidden screen keeps its own window outline, so ids must differ.
    .replace(/outdoors|sprig/g,id=>id+uid);
}
// Paint any hour of the day onto a room: sky, lamp and clock hands follow the same minute.
function setLight(room,min){
  const night=ramp(min,1075,1185);
  room.style.setProperty('--dusk',Math.max(ramp(min,830,850)*.14,ramp(min,950,1080)*(1-ramp(min,1105,1190))));
  room.style.setProperty('--night',night);
  room.style.setProperty('--lamp',ramp(min,1085,1100));
  room.querySelector('.hour')?.setAttribute('transform',`rotate(${min/2})`);
  room.querySelector('.minute')?.setAttribute('transform',`rotate(${min*6})`);
}
function drawRoom(room,min,options){room.innerHTML=roomArt(min,options);setLight(room,min);}

/* Scene switching */
let stageRun=0;
function openStage(mode,html){
  stageRun++;clearGuide();
  if(dialog.open)dialog.close();
  $('title').hidden=true;$('game').hidden=true;
  stage.hidden=false;stage.className=mode;stage.innerHTML=html;delete stage.dataset.tab;
}
function closeStage(){stageRun++;stage.hidden=true;stage.innerHTML='';stage.className='';}
// 门口的场景。旧椅子没拆就在台阶旁边，偶尔有人坐在上面。
const frontSet=(sitting=false,tints='')=>`<div class="set front${sitting?' near':''}"><svg viewBox="0 0 1672 941" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${sitting?sprite('sitter',650,574):state.chair===false?'':sprite('chair',662,622)}</svg>${tints}</div>`;
const setHtml='<div class="set"><div class="room"></div></div>';

/* A short overlay between two parts of the day. It never blocks input. */
function passing(html,cls,life){
  document.querySelectorAll('.passing').forEach(el=>el.remove());
  if(still())return;
  const el=document.createElement('div');el.className='passing '+cls;el.innerHTML=html;
  document.body.append(el);setTimeout(()=>el.remove(),life);return el;
}
const sheet=(day,extra='')=>{const d=dateOf(day);return `<small>第${cn(d.year)}年 · ${cn(d.month)}月</small><b>第${cn(d.d)}天</b><span>${extra||d.festival||d.season}</span>`;};
function morning(){
  const day=calendarDay(),d=dateOf(day),f=festival();
  const line=f?f.lead:day%60===1&&day>1?'换上新日历，诊所照常开门。':day===1||dateOf(day-1).season!==d.season?{春:'门前的花开了。',夏:'蝉鸣从窗外传进来。',秋:'院子里落了第一片黄叶。',冬:'窗台上攒起薄薄的雪。'}[d.season]:rainy()?'外面下着雨。':'';
  passing(`<div class="pad-calendar"><div class="leaf next">${sheet(day)}</div>${day>1?`<div class="leaf old">${sheet(day-1)}</div>`:''}</div>${line?`<p>${line}</p>`:''}`,'morning',2700);
}
function afternoon(from){
  const el=passing(`<div class="dial"><svg viewBox="-80 -80 160 160" shape-rendering="crispEdges">${`<image href="${pixels.clockface[0]}" x="-80" y="-80" width="160" height="160"/>`}<path class="hour" d="M0 6V-34" stroke="#2e211b" stroke-width="8"/><path class="minute" d="M0 6V-50" stroke="#2e211b" stroke-width="5"/><path fill="#cf482d" d="M-5-5H5V5H-5z"/></svg></div><p>午休过后 · 下午门诊</p>`,'noon',2000);
  if(el)tween(1400,t=>setLight(el,from+(state.now-from)*t));
}
function tween(ms,step,done){
  const run=stageRun,t0=performance.now();
  requestAnimationFrame(function frame(now){
    if(run!==stageRun)return;
    const t=Math.min(1,Math.max(0,(now-t0)/ms));step(t<.5?2*t*t:1-(2-2*t)**2/2,t);
    if(t<1)requestAnimationFrame(frame);else done?.();
  });
}

/* Settlement: the light goes, the lamp comes on and the takings are counted. */
function settlement({rows,total,balance,notes,foot,play}){
  openStage('settle',`${setHtml}<div class="evening"><time></time><h2>${dateOf().short}</h2><p>今日营业结束</p></div>
    <section class="bill" aria-label="今日账单"><h3>今日账单</h3><div class="bill-rows">${rows.join('')}</div>
    <div class="bill-total"><span>今日入账<b class="takings">+¥${total}</b></span><span>余额<b>¥${balance}</b></span></div>
    <div class="bill-notes">${notes}</div><div class="bill-foot">${foot}</div></section>`);
  const room=stage.querySelector('.room'),time=stage.querySelector('time'),end=1260;
  drawRoom(room,end,{calendar:true});time.textContent=clock(end);
  if(!play||still())return;
  const from=Math.max(state.now,870),items=[...stage.querySelectorAll('.bill-rows>*')],takings=stage.querySelector('.takings');
  stage.classList.add('running');
  const finish=()=>{stage.classList.remove('running');stage.onclick=null;setLight(room,end);time.textContent=clock(end);takings.textContent='+¥'+total;items.forEach(el=>el.classList.add('in'));};
  let seen=0;
  tween(5600,(t,raw)=>{
    if(!stage.classList.contains('running'))return;
    const min=from+(end-from)*t;setLight(room,min);time.textContent=clock(Math.floor(min));
    const count=Math.min(items.length,Math.floor(ramp(raw,.24,.8)*(items.length+.99)));
    for(;seen<count;seen++)items[seen].classList.add('in');
    takings.textContent='+¥'+Math.round(total*ramp(raw,.28,.86));
  },()=>stage.classList.contains('running')&&finish());
  stage.onclick=e=>{e.stopPropagation();finish();};
}

/* The office is the clinic after closing time. Each object opens its own page. */
const desks=[['出诊日历','sun'],['进修书架','book'],['设备柜','bag'],['账本与手记','folder']];
function officeScene(tab,body=''){
  if(!stage.classList.contains('after-hours'))openStage('after-hours',setHtml+'<div class="desk-ui"></div>');
  else if(dialog.open)dialog.close();
  drawRoom(stage.querySelector('.room'),1260,{calendar:true});
  if(tab==null)delete stage.dataset.tab;else stage.dataset.tab=tab;
  const old=stage.querySelector('.page')?.dataset.page,ui=stage.querySelector('.desk-ui');
  const spots=tab==null?`<div class="spots"><div class="spot-frame">${desks.map(([name,img],i)=>btn('office:'+i,`${i===3?`<img src="${pixels.ledger[0]}" alt="">`:''}<span>${icon(img)}${name}</span>`,'spot spot'+i)).join('')}</div></div><p class="desk-hint">灯还亮着。点屋里的东西，看看明天。</p>`:'';
  ui.innerHTML=`<header class="desk-bar"><b>${dateOf().short}</b><span>资金 <b>¥${state.cash}</b></span><span>声望 <b>${state.points}</b></span><span>每日接诊 <b>${capacity()}</b> 人</span>${btn('settings',icon('gear'),'desk-gear','设置')}</header>${spots}
    ${tab==null?'':`<section class="page page${tab} ${String(tab)===old?'same':''}" data-page="${tab}"><nav aria-label="诊所事务">${desks.map(([name,img],i)=>btn('office:'+i,icon(img)+`<span>${name}</span>`,i===tab?'current':'')).join('')}</nav>
      <div class="page-head"><h2>${desks[tab][0]}</h2>${btn('career','‹ 放回原处','text-btn')}</div><div class="page-body">${body}</div></section>`}`;
}

/* Story scenes */
const speakers={邻居:4,奶奶:2,儿媳:8,孙子:1,女朋友:7,丈夫:11};
const sceneLooks={63:{hour:1215,rain:true},65:{bg:'phone',hour:1230},73:{bg:'phone',hour:1230},76:{bg:'phone',hour:1230},79:{bg:'phone',hour:1230},10:{hour:1200},29:{hour:1130,rain:true},55:{hour:1110},18:{hour:1020},89:{hour:900},49:{hour:1010},firstBox:{bg:'front',hour:1060},nextBox:{bg:'front',hour:1060},zhao1:{hour:1000},zhao2:{hour:1030},zhao3:{hour:1000},zhao4:{hour:1190},zhao5:{hour:960},rest1:{bg:'front',hour:760,sitting:true},rest2:{bg:'front',hour:960,sitting:true},rest3:{bg:'front',hour:700,sitting:true}};
const propFor=line=>{
  for(const [test,name] of [[/橘子/,'oranges'],[/旧椅子/,'chair'],[/药盒/,'pills'],[/转诊单|诊断单|单子/,'slip'],[/纸箱|箱子/,'box'],[/咖啡/,'cup'],[/单词书|背一遍/,'words'],[/塑料袋/,'bag'],[/药盒|止痛药|那种药/,'pills'],[/设计图/,'design']])if(test.test(line))return name;
  return '';
};
const drawProp=name=>name?`<div class="prop"><img src="${pixels[name][0]}" alt=""></div>`:'';
function feeling(line){
  if(/血红蛋白|白血病|上个月走了|联系不上|打给谁|不治了|都不是真的|没考上/.test(line))return 'heavy';
  if(/疼|淤青|发烧|烧了|烫|出血/.test(line))return 'pain';
  if(/心慌|手也抖|不敢|赶不上|怕|胸闷|变笨/.test(line))return 'worry';
  if(/……|睡不着|醒了|记不清/.test(line))return 'pause';
  if(/！|挺好|请客|笑|订婚|涨工资/.test(line))return 'bright';
  return '';
}
const emotes={heavy:'…',pain:'×',worry:'!',pause:'…',bright:'♪'};
let typing=null;
// Reveal text a few characters at a time. finishTyping() shows the rest at once.
function typeInto(el,text){
  finishTyping();
  if(!el)return;
  if(still()){el.textContent=text;return;}
  let n=0;el.textContent='';el.classList.add('typing');
  const timer=setInterval(()=>{n+=1;el.textContent=text.slice(0,n);if(n>=text.length||!el.isConnected)finishTyping();},26);
  typing={el,text,timer};
}
function finishTyping(){
  if(!typing)return false;
  clearInterval(typing.timer);typing.el.textContent=typing.text;typing.el.classList.remove('typing');typing=null;return true;
}
function storyScene({key,bg='room',sitting=false,hour=1040,rain,title='',sub='',actor='',other=null,speaking='',line,name,controls,opening}){
  const id=key+'/'+bg;
  if(stage.dataset.scene!==id||!stage.classList.contains('story')){
    openStage('story',(bg==='front'?frontSet(sitting,'<i class="tint dusk"></i><i class="tint dark"></i>'):setHtml)+'<div class="cast"></div><div class="insert"></div><section class="dialogue" aria-live="polite"></section>');
    stage.dataset.scene=id;
    const set=stage.querySelector('.room')||stage.querySelector('.set');
    if(bg==='front')setLight(set,hour);else drawRoom(set,hour,{rain});
    if(opening)passing(`<b>${title}</b><p>${sub}</p>`,'chapter-card',2000);
  }
  stage.classList.remove('consulting');
  const kind=line[0]==='@'?'narration':line[0]==='!'?'result':/[%&]/.test(line[0])?'photo':'speech';
  const mood=kind==='speech'&&speaking!=='医生'||kind==='narration'?feeling(line):'';
  const cast=stage.querySelector('.cast'),phone=bg==='phone';
  if(phone)cast.innerHTML='<div class="phone"><i></i><div class="phone-log"></div></div>';
  else{
    const id=actor+(other??'');
    if(cast.dataset.id!==id){
      cast.dataset.id=id;
      cast.innerHTML=(actor?`<div class="figure main">${actor}<em></em></div>`:'')+(other!=null?`<div class="figure guest"><div class="town-face" style="${faceStyle(other)}"></div><em></em></div>`:'');
    }
    const guest=other!=null&&speaking&&speaking!=='医生'&&speaking!==name;
    cast.querySelectorAll('.figure').forEach(el=>{
      const on=kind==='speech'&&speaking!=='医生'&&el.classList.contains('guest')===!!guest;
      el.classList.toggle('dim',kind==='speech'&&!on);
      el.dataset.mood=on||kind==='narration'&&el.classList.contains('main')?mood:'';
      el.querySelector('em').textContent=on?emotes[mood]||'':'';
    });
  }
  const text=kind==='speech'?line.replace(/^[^：]{1,6}：/,m=>speaking&&m.slice(0,-1)===speaking?'':m):line.slice(1);
  stage.querySelector('.insert').innerHTML=line[0]==='&'?bubble('&',key):kind==='photo'?'<div class="dish-pic" role="img" aria-label="周小川在餐馆做的一盘糖醋排骨"></div>':kind==='result'?`<section class="case-slip"><b>${icon('folder')} 检查记录</b><p>${text}</p></section>`:phone||sitting?'':drawProp(propFor(line));
  const box=stage.querySelector('.dialogue');box.className='dialogue '+(kind==='speech'?'said':kind);
  box.innerHTML=`${kind==='speech'&&speaking?`<div class="tag ${speaking==='医生'?'result-tag':''}">${speaking}</div>`:''}<p>${kind==='result'?'你把结果和安排写进病历。':line[0]==='&'?'照片的边角已经发黄，背面没有写字。':kind==='photo'?'照片加载了几秒钟。':''}</p><div class="tale-actions">${controls}</div>`;
  if(kind==='speech'||kind==='narration')typeInto(box.querySelector('p'),text);
}
function showTale(archive=-1){
  if(archive>=0)return readTale(archive);
  const r=state.tale;if(!r)return;
  const {key,lines}=r,[who,title,script]=stories[key],[name,arc]=neighbours[who];
  let block=script[r.pos];
  if(!r.shown&&block&&!block.answers&&!block.consult){
    r.at=lines.length;
    lines.push(...(typeof block==='function'?block(state.flags):block).split('|'));r.shown=true;r.pos++;block=script[r.pos];save();
  }
  r.at=Math.min(r.at??lines.length-1,lines.length-1);
  const line=lines[Math.max(0,r.at)]||'@'+title,more=r.at<lines.length-1;
  const said=/^[@!%&]/.test(line)?'':(line.match(/^([^：]{1,6})：/)?.[1]||name);
  const look=sceneLooks[key]||{},delivery=isDelivery(key),phone=look.bg==='phone';
  // Someone who came along stays in view once they have spoken.
  const guest=phone?null:lines.slice(0,r.at+1).map(l=>speakers[l.match(/^([^：]{1,6})：/)?.[1]]).filter(x=>x!=null).at(-1)??null;
  const controls=!more&&block?.consult?btn('consult','开始看诊 ›','primary'):!more&&block?.answers?block.answers.map(([label],j)=>btn('respond:'+j,label,'answer')).join(''):
    btn('turnPage',more||block?'继续 ›':delivery?'签收货物':phone?'收起手机':look.sitting?'回到诊室':'结束会面','primary');
  storyScene({key,...look,title,sub:arc+' · '+dateOf(r.day).short,actor:phone||look.sitting?'':portrait(key),other:guest,speaking:said,name,line,controls,opening:r.pos<=1&&lines.length===1});
  if(r.consult&&!more&&block?.consult)return showConsult(block.consult);
  if(phone){
    const log=stage.querySelector('.phone-log');
    log.innerHTML=lines.slice(0,r.at+1).filter(l=>!l.startsWith('@')).map(l=>bubble(l,key)).join('')||'<small>新消息</small>';
    log.scrollTop=log.scrollHeight;
  }
}
function showGreeting(){
  const r=state.greet,f=r&&festival();if(!f){state.greet=null;return resume();}
  const script=[...(dateOf().year>1&&f.on[0]===1?['@又翻过一年。墙上去年的挂历还没摘。']:[]),...f.lines,...(r.reply||[])],line=script[Math.min(r.at,script.length-1)];
  const last=r.at>=script.length-1,ask=last&&!r.reply;
  const controls=ask?f.choices.map(([label],i)=>btn('greet:'+i,label,'answer')).join(''):btn('greet',last?'开始接诊':'继续 ›','primary');
  storyScene({key:'festival'+r.day,hour:500,rain:rainy(),title:f.name,sub:dateOf().full,actor:`<div class="town-face" style="${faceStyle(f.face)}"></div>`,speaking:line[0]==='@'?'':line.startsWith('医生：')?'医生':f.who,name:f.who,line,controls,opening:r.at===0});
}
function greet(id){
  const r=state.greet,f=r&&festival();if(!f)return;
  if(id!==undefined&&!r.reply){
    const [label,answer,gain]=f.choices[+id]||[];if(!label)return;
    r.reply=['医生：'+label,answer];r.at++;state.points=Math.min(100,state.points+(gain.points||0));
  }else r.at++;
  const count=f.lines.length+(dateOf().year>1&&f.on[0]===1?1:0)+(r.reply?.length||0);
  if(r.at>=count){state.greet=null;save();return resume();}
  save();showGreeting();
}

/* Prologue */
function introArt(step){
  const layer=(name,y,speed)=>{const [src,w,h]=pixels[name];return `<g ${speed?`class="${speed}"`:''}><image href="${src}" y="${y}" width="${w}" height="${h}"/>${speed?`<image href="${src}" x="${w}" y="${y}" width="${w}" height="${h}"/>`:''}</g>`;};
  const art=step===0?layer('office',0)+'<path class="code" fill="#f4d27c" d="M264 214h9v2h-9z"/>':
    layer('sky',0)+layer('hillsFar',88,'far')+layer('hillsNear',102,'mid')+layer('fields',134,'near')+layer('poles',0,'fast')+layer('carriage',0);
  return `<svg class="intro-art" viewBox="0 ${step?22:36} 557 314" preserveAspectRatio="xMidYMax slice" shape-rendering="crispEdges" aria-hidden="true"><path fill="${step?'#3a1c14':'#140f22'}" d="M0 300h557v60H0z"/>${art}</svg>`;
}
let introFrom='title';
function townIntro(step=0){
  const pages=[
    ['22:47　写字楼','又一个星期六',['我原本是医学生。毕业后做过全科医生，后来阴差阳错进了互联网公司，成了程序员。每天维护数据库，早九晚九，一周六天。','明天又要维护数据库。手机亮了，周岚医生发来一张照片。爷爷诊所门口的猫，还是喜欢趴在那只旧药箱上。'],'读周医生的消息'],
    ['次日　返乡列车','一把黄铜钥匙',['“老爷子留给你的那间诊所，屋顶修好了。镇上的人还常来问，什么时候能再开门？”','辞职、完成返岗培训和执业手续后，你把白大褂装进行李。窗外的高架慢慢变成稻田，口袋里是爷爷留给你的钥匙。'],'推开诊所的门'],
    ['08:15　猫鱼镇','爷爷的门诊簿',['扉页上是爷爷熟悉的字迹。“先问问人家，今天最难受的是什么。”柜台里有一支旧钢笔，还有三张挂号单。','周岚把诊所的钥匙交给你。她会带你看完头两位患者。傍晚偶尔有人来访。'],'叫第一位患者']
  ];
  const [time,title,paragraphs,action]=pages[step],again=state.started;
  if(!stage.classList.contains('intro'))introFrom=!$('game').hidden?'game':stageOpen()?'office':'title';
  openStage('intro',`${step===2?frontSet():introArt(step)}<div class="intro-title"><small>${time}</small><h2>${title}</h2></div>
    <section class="dialogue narration"><p></p><p></p><div class="tale-actions">${btn(again?'leaveIntro':'welcome',again?'结束回顾':'跳过剧情','text-btn')}${step===2&&again?'':btn(step===2?'welcome':'story:'+(step+1),action,'primary')}</div></section>`);
  const [first,second]=stage.querySelectorAll('.dialogue>p');
  second.textContent=paragraphs[1];second.classList.add('later');typeInto(first,paragraphs[0]);
}
function leaveIntro(){
  if(introFrom==='office')career();
  else if(introFrom==='game'){closeStage();$('game').hidden=false;}
  else titleScreen();
  if(state.started)settings();
}

/* First-shift guide. A ring, an arrow and a note point at the current step; nothing is dimmed or blocked. */
let guideStop='',allowed=[];
const guiding=()=>coaching()&&state.phase==='visit'&&index()<2&&!stageOpen()&&!$('game').hidden;
function clearGuide(){
  document.querySelectorAll('#guideBubble,#guideRing,#guideArrow').forEach(el=>el.remove());
  $('coach').classList.remove('floating');$('coach').style.cssText='';allowed=[];
}
let planGuide=null;
function guideTarget(){
  const q=s=>dialog.querySelector(s);
  if(!dialog.open){
    const {target}=guideStep(),el=document.querySelector('#game :is(#tools,#conversation,#clipboard) [data-do="'+target+'"]');
    return el&&{el,open:[el,menu?null:$('conversation').querySelector('.speech'),document.querySelector('#clipboard .report')]};
  }
  if(dialog.classList.contains('procedure')){
    const el=q('.pad:enabled');return el&&!dialog.classList.contains('ambulance-panel')&&{el,open:[q('.device')],title:'动手检查',tip:'按顺序点按钮，做完每一步。'};
  }
  if(dialog.classList.contains('book-modal')){
    if(bookFrom!=='diagnose')return null;
    const pick=q('[data-do="choose"]'),good=current().tx.includes(selected);
    const el=good?pick:q('.compare-drugs')||q('.search');
    return {el,open:[q('.library'),q('.search'),q('#filters'),q('#drugCoach'),good?pick:null],title:good?'读完再选':'换一种药',tip:good?'看过用途和注意事项，点「选用此药」。':q('.compare-drugs')?'这种药不适合本例，点别的药名比较。':'按用途搜索，例如“鼻炎”。'};
  }
  if(dialog.classList.contains('diagnosis')&&planGuide){
    const {title,tip,highlight:h}=planGuide,left=q('.work>section'),detail=q('#dxdetail'),grid=q('.grid'),evidence=q('.evidence');
    const button=h&&q((h==='close'?'.foot ':'')+'[data-do="'+h+'"]');
    const el=button||(state.visit.locked?grid:left);
    const open=h==='lockDx'?[left,detail]:h==='close'?[button,evidence]:h==='sign'?[button,q('.treatment'),q('.locked-label')]:state.visit.locked?[grid,q('.drug-pick'),q('.rxcheck'),evidence]:[left,evidence];
    return {el,open:[...open,button],title,tip};
  }
  return null;
}
function drawGuide(){
  document.body.classList.toggle('guided',!!guiding());
  clearGuide();
  if(!guiding())return;
  const g=guideTarget();if(!g?.el)return;
  const host=dialog.open?dialog:$('game'),key=(dialog.open?dialog.className:'room')+index()+(g.title||'')+(g.el.dataset?.do||g.el.className);
  if(key!==guideStop){
    guideStop=key;
    const r=g.el.getBoundingClientRect();
    if(dialog.open)g.el.scrollIntoView({block:'nearest'});
    else if(r.top<0||r.bottom>innerHeight)g.el.scrollIntoView({block:r.height<innerHeight*.6?'center':'start'});
  }
  allowed=[...new Set([g.el,...g.open].filter(Boolean))];
  const W=innerWidth,H=innerHeight,inner=(dialog.open&&dialog.querySelector('.inner')?.getBoundingClientRect())||null;
  const rect=(el,p=6)=>{
    const r=el.getBoundingClientRect();let t=r.top,b=r.bottom;
    if(inner&&el.closest('.inner')){t=Math.max(t,inner.top);b=Math.min(b,inner.bottom);}
    if(el.classList.contains('speech'))t-=24;
    return {x:r.left-p,y:t-p,w:r.width+2*p,h:Math.max(0,b-t+2*p)};
  };
  const holes=allowed.map(el=>rect(el)).filter(r=>r.h>14&&r.w>14),ring=rect(g.el,8);
  const add=html=>{const box=document.createElement('div');box.innerHTML=html;const el=box.firstElementChild;host.append(el);return el;};
  add(`<i id="guideRing" style="left:${ring.x}px;top:${ring.y}px;width:${ring.w}px;height:${ring.h}px"></i>`);
  let bubble=$('coach');
  if(dialog.open)bubble=add(`<div id="guideBubble" role="status"><div class="coaching"><div class="explain"><b>${g.title}</b><span>${g.tip}</span></div>${btn('skip','跳过','skip')}</div></div>`);
  else bubble.classList.add('floating');
  const small=H<720,bw=bubble.offsetWidth,bh=bubble.offsetHeight,gap=small?26:44,cx=ring.x+ring.w/2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const spots=[['up',clamp(cx-bw/2,10,W-bw-10),ring.y-bh-gap],['down',clamp(cx-bw/2,10,W-bw-10),ring.y+ring.h+gap],['left',ring.x-bw-gap,clamp(ring.y+ring.h/2-bh/2,10,H-bh-10)],['right',ring.x+ring.w+gap,clamp(ring.y+ring.h/2-bh/2,10,H-bh-10)]];
  // The four tool buttons stay clear, so the note goes above the speech box and the arrow stays at the button.
  if(!dialog.open&&g.el.closest('#tools')&&W>760){
    spots[0][2]=Math.min(spots[0][2],(document.querySelector('.speech')||$('tools')).getBoundingClientRect().top-34-bh);
    holes.push(...[...document.querySelectorAll('#tools button')].map(el=>rect(el)));
  }
  const cover=([,x,y])=>{
    if(x<4||y<4||x+bw>W-4||y+bh>H-4)return 1e9;
    return holes.reduce((s,r)=>s+Math.max(0,Math.min(x+bw,r.x+r.w)-Math.max(x,r.x))*Math.max(0,Math.min(y+bh,r.y+r.h)-Math.max(y,r.y)),0);
  };
  const [side,x,y]=spots.sort((a,b)=>cover(a)-cover(b))[0];
  const fits=cover([side,x,y])<1e9;
  bubble.style.left=(fits?x:clamp(cx-bw/2,10,W-bw-10))+'px';bubble.style.top=(fits?y:10)+'px';
  if(fits){
    const at={up:[cx,ring.y-gap/2],down:[cx,ring.y+ring.h+gap/2],left:[ring.x-22,ring.y+ring.h/2],right:[ring.x+ring.w+22,ring.y+ring.h/2]}[side];
    add(`<img id="guideArrow" class="${side}" src="${pixels.arrow[0]}" alt="" style="left:${at[0]}px;top:${at[1]}px">`);
  }
}
let guideTimer;
function refreshGuide(){drawGuide();clearTimeout(guideTimer);guideTimer=setTimeout(drawGuide,220);}
document.addEventListener('click',()=>setTimeout(refreshGuide));
document.addEventListener('input',refreshGuide);
document.addEventListener('scroll',()=>{if($('guideRing'))drawGuide();},true);
window.addEventListener('resize',()=>refreshGuide());
stage.addEventListener('click',e=>{if(!e.target.closest('button')&&e.target.closest('.dialogue'))finishTyping();});

// Full-screen scenes: the clinic by time of day, evening settlement, the office, story scenes,
// and the first-shift spotlight. Small dialogs still use panel() in game.js.
const still=()=>!state.motion||matchMedia('(prefers-reduced-motion:reduce)').matches;
const stage=document.getElementById('stage');
const stageOpen=()=>!stage.hidden;
const ramp=(v,a,b)=>Math.min(1,Math.max(0,(v-a)/(b-a)));

/* 图片先下载好再用。没下载完的角色先不出场，免得动画放完了人才出现。 */
const readyArt=new Map();
function fetchArt(src){
  if(!readyArt.has(src)){
    const img=new Image(),entry={img,done:false};readyArt.set(src,entry);
    entry.wait=new Promise(ok=>{img.onload=img.onerror=ok;}).then(()=>img.decode?.().catch(()=>{})).then(()=>{entry.done=true;});
    img.src=src;
  }
  return readyArt.get(src);
}
function whenReady(src,el){
  const art=fetchArt(src);if(!el||art.done)return;
  el.classList.add('waiting');
  Promise.race([art.wait,new Promise(ok=>setTimeout(ok,4000))]).then(()=>el.classList.remove('waiting'));
}
// 样式表里的图片从样式里读地址，不在脚本里再写一份。
function styleArt(cls,pseudo){
  const el=document.createElement('div');el.className=cls;el.style.display='none';document.body.append(el);
  const src=getComputedStyle(el,pseudo).backgroundImage.match(/url\("?(.+?)"?\)/)?.[1];el.remove();return src;
}
async function prepareArt(){
  const now=seasonClass[dateOf().season],room=s=>[styleArt('room '+s),styleArt('room '+s,'::before')];
  const queue=[...room(now),...peopleArt.map(a=>a[0]),...Object.entries(pixels).filter(([k])=>!k.startsWith('cat-')||k.slice(4,-1)===state.cat?.kind).map(([,p])=>p[0]),styleArt('town-face sheet0'),styleArt('town-face sheet1'),...peopleArt.flatMap(a=>a.slice(1)),...Object.values(seasonClass).flatMap(room),frontPic(),frontPic(true),styleArt('dish-pic'),styleArt('morning'),...Object.values(examSheets),...mainPictures()].filter(Boolean);
  // 四张四张地下载，先要用的排前面。
  for(let i=0;i<queue.length;i+=4)await Promise.all(queue.slice(i,i+4).map(src=>fetchArt(src).wait));
}

/* The clinic room */
const gearArt=[
 ()=>sprite('computer',330,606),()=>sprite('monitor',783,474),()=>sprite('microscope',1122,618),()=>sprite('markers',318,798),
 ()=>sprite('board',450,372),()=>sprite('observe',600,396),()=>sprite('certificate',639,255),()=>sprite('stethoscope',1074,249),
 // 后买的设备。先画靠墙和地上的，地上的大件下半截被桌子挡住。
 ()=>sprite('gear-slit',952,629),()=>sprite('gear-recorders',806,806),()=>'',()=>behindDesk('gear-echo',1240,512),()=>sprite('gear-cuff',624,782),
 ()=>behindDesk('gear-ecg',1408,572),()=>sprite('gear-dr',532,640),()=>sprite('gear-radio',783,33),()=>behindDesk('gear-cart',812,574),
 ()=>sprite('gear-aed',762,352),()=>sprite('gear-power',1236,742),()=>sprite('gear-remote',428,204),()=>behindDesk('gear-fridge',1540,566)
];
// 动态血压和动态心电的两个小盒子画在一张图里，买了哪个都放出来。
const gearOrder=[0,1,2,3,4,5,6,7,19,15,17,16,11,13,20,14,8,12,9,18];
const deskEdge=753,behindDesk=(name,x,y)=>{const [src,w,h]=pixels[name];return `<svg x="${x}" y="${y}" width="${w*3}" height="${deskEdge-y}" viewBox="0 0 ${w*3} ${deskEdge-y}"><image href="${src}" width="${w*3}" height="${h*3}"/></svg>`;};
function wallCalendar(){
  const t=dateOf(),label=(x,y,size,fill,text)=>`<text class="pixel" x="${x}" y="${y}" font-size="${size}" fill="${fill}">${text}</text>`;
  const cells=[1,2,3,4,5].map(d=>{
    const x=15+(d-1)*39,today=d===t.d;
    return (today||festivalOn(t.month,d)?box(x,222,36,60,today?'#c4322a':'#f3c04c'):'')+label(x+18,264,36,today?'#fff4cf':'#4a3a3c',cn(d))+(d<t.d?Array.from({length:10},(_,i)=>box(x+3+i*3,264-i*3,3,6,'#93201f')).join(''):'');
  }).join('');
  return `<g transform="translate(852 126)">${sprite('calendar',0,0)+label(111,141,72,'#2c3247',cn(t.month)+'月')+label(111,195,36,t.festival?'#c4322a':'#8a5a3c',t.festival||'第'+cn(t.year)+'年')+cells}</g>`;
}
let roomCount=0;
// 白天阳光里的浮尘，天黑后随光线淡掉。
const sunDust=()=>`<svg class="room-art dust" viewBox="0 0 1672 941" preserveAspectRatio="none" shape-rendering="crispEdges">${Array.from({length:22},(_,i)=>`<rect width="${i%4?3:6}" height="${i%4?3:6}" x="${380+(i*173)%780}" y="${170+(i*97)%420}" style="animation-delay:-${(i*1.7%11).toFixed(1)}s;animation-duration:${9+i%6}s"/>`).join('')}</svg>`;
function roomArt(min,{calendar=false,rain=rainy()}={}){
  const marks=Array.from({length:12},(_,i)=>`<path d="M0 -61v${i%3?7:10}" transform="rotate(${i*30})" stroke-width="${i%3?2:4}"/>`).join('');
  const big=festival()?.moon,uid=++roomCount;
  const frame='viewBox="0 0 1672 941" preserveAspectRatio="none" shape-rendering="crispEdges"';
  return `<svg class="room-art" ${frame}>${windowClip}<g clip-path="url(#outdoors)"><path class="sky-dusk" d="M0 0h340v520H0z"/>
      ${big?`<g class="night-only">${sprite('moonFull',240,150)}</g>`:''}${windowArt()}
      ${rain?`<path class="haze" d="M0 0h340v520H0z"/>${Array.from({length:48},(_,i)=>`<rect class="rain" x="${(i*61)%340-(i*61)%340%3}" y="${(i*12)%90}" width="3" height="24" style="animation-delay:-${((i*.382%1)*.75).toFixed(2)}s"/>`).join('')}`:''}</g></svg>
    ${sunDust()}<svg class="room-art things" ${frame}>${calendar?wallCalendar():wallArt()}${gearOrder.map(i=>owns(i)||i===9&&owns(10)?gearArt[i]():'').join('')}${state.photo&&!/mugwort|balloons/.test(festival()?.decor)?sprite('photoFrame',750,258):''}${decor()}${windowCat()}
    <g transform="translate(697 151)" stroke="#2e211b"><circle r="66" fill="#f6e6cc" stroke="none"/>${marks}<path class="hour" d="M0 6V-36" stroke-width="7" transform="rotate(${min/2})"/><path class="minute" d="M0 5V-52" stroke-width="4" transform="rotate(${min*6})"/><circle r="5" fill="#cf482d" stroke-width="2"/></g>
    </svg><i class="tint dusk"></i>`
    // The room behind a hidden screen keeps its own window outline, so ids must differ.
    .replace(/outdoors/g,id=>id+uid);
}
// Paint any hour of the day onto a room: the night picture fades in over the day one and the clock follows.
function setLight(room,min){
  const night=ramp(min,1075,1185);
  room.style.setProperty('--dusk',Math.max(ramp(min,830,850)*.14,ramp(min,950,1080)*(1-ramp(min,1105,1190))));
  room.style.setProperty('--night',night);
  // 全黑以后底图也换成夜景，重画时不会先闪一下白天。
  room.classList.toggle('deep',night===1);
  room.querySelector('.hour')?.setAttribute('transform',`rotate(${min/2})`);
  room.querySelector('.minute')?.setAttribute('transform',`rotate(${min*6})`);
}
function drawRoom(room,min,options){
  // 屋里的陈设没变就只调光线，不重建画面，避免大图重新解码时闪烁。
  const look=[calendarDay(),state.perks.join(),!!state.photo,!!state.nest,state.cat?.kind,state.catMate?.kind,!!options?.calendar,options?.rain??rainy()].join('|');
  if(room.dataset.look!==look){
    room.dataset.look=look;
    room.classList.remove(...Object.values(seasonClass));room.classList.add(seasonClass[dateOf().season]);
    room.innerHTML=roomArt(min,options);
  }
  setLight(room,min);placeCat(room);
}

/* Scene switching */
let stageRun=0;
function openStage(mode,html){
  stageRun++;clearGuide();
  if(dialog.open)dialog.close();
  $('title').hidden=true;$('game').hidden=true;
  stage.hidden=false;stage.className=mode;stage.innerHTML=html;delete stage.dataset.tab;
}
function closeStage(){stageRun++;stage.hidden=true;stage.innerHTML='';stage.className='';}
// 门口的场景。旧椅子没拆就在门边的平台上，偶尔有人坐在上面。冬天换雪后的门口。
const small=(name,x,y)=>{const [src,w,h]=pixels[name];return `<image href="${src}" x="${x}" y="${y}" width="${w*2}" height="${h*2}"/>`;};
// 门口的四季。夏天白天用最早的那张。
const frontArt={春:['assets/seasons/front-spring.webp','assets/seasons/front-spring-night.webp'],夏:['assets/front.webp','assets/seasons/front-summer-night.webp'],秋:['assets/seasons/front-autumn.webp','assets/seasons/front-autumn-night.webp'],冬:['assets/seasons/front-winter.webp','assets/seasons/front-winter-night.webp']};
// 标题画面也用夏天这张，离线版里只存一份。
document.documentElement.style.setProperty('--front',`url('${frontArt.夏[0]}')`);
const frontPic=(night=false)=>frontArt[dateOf().season][+night];
const frontSet=(sitting=false,tints='')=>`<div class="set front${sitting?' near':''}" style="background-image:url('${frontPic()}')"><svg viewBox="0 0 1672 941" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${sitting?small('sitter',842,594):state.chair===false?'':small('doorChair',838,610)}</svg>${tints}</div>`;
const setHtml='<div class="set"><div class="room"></div></div>';

// 对话框有高有矮，人物的下沿始终藏在对话框后面，不会悬在半空。
const floorWatch=new ResizeObserver(()=>{
  const box=stage.querySelector('.dialogue');if(!box?.offsetHeight)return;
  stage.style.setProperty('--floor',Math.round(stage.clientHeight-box.offsetTop-box.offsetHeight*.2-6)+'px');
});
function watchFloor(){floorWatch.disconnect();stage.style.removeProperty('--floor');const box=stage.querySelector('.dialogue');if(box){floorWatch.observe(box);floorWatch.observe(stage);}}

/* A short overlay between two parts of the day. It never blocks input. */
function passing(html,cls,life){
  document.querySelectorAll('.passing').forEach(el=>el.remove());
  if(still())return;
  const el=document.createElement('div');el.className='passing '+cls;el.innerHTML=html;
  document.body.append(el);setTimeout(()=>el.remove(),life);return el;
}
const sheet=(day,extra='')=>{const d=dateOf(day);return `<small>第${cn(d.year)}年 · ${cn(d.month)}月</small><b>第${cn(d.d)}天</b><span>${extra||d.festival||d.season}</span>`;};
function morning(){
  if($('game').classList.contains('entering'))return; // 跳过剧情时直接开门，日历会从门缝里露出来
  const day=calendarDay(),d=dateOf(day),f=festival();
  const line=f?f.lead:day%60===1&&day>1?'换上新日历，诊所照常开门。':day===1||dateOf(day-1).season!==d.season?{春:'门前的花开了。',夏:'蝉鸣从窗外传进来。',秋:'院子里落了第一片黄叶。',冬:'窗台上攒起薄薄的雪。'}[d.season]:rainy()?'外面下着雨。':'';
  passing(`<div class="pad-calendar"><div class="leaf next">${sheet(day)}</div>${day>1?`<div class="leaf old">${sheet(day-1)}</div>`:''}</div>${line?`<p>${line}</p>`:''}`,'morning',2700);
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
const signed=n=>(n<0?'−¥':'+¥')+Math.abs(n);
function settlement({rows,total,balance,notes,foot,play:animate}){
  openStage('settle',`${setHtml}<div class="evening"><time></time><h2>${dateOf().short}</h2><p>今日营业结束</p></div>
    <section class="bill" aria-label="今日账单"><h3>今日账单</h3><div class="bill-rows">${rows.join('')}</div>
    <div class="bill-total"><span>今日入账<b class="takings">${signed(total)}</b></span><span>余额<b>¥${balance}</b></span></div>
    <div class="bill-notes">${notes}</div><div class="bill-foot">${foot}</div></section>`);
  const room=stage.querySelector('.room'),time=stage.querySelector('time'),end=1260;
  drawRoom(room,end,{calendar:true});time.textContent=clock(end);
  if(!animate||still())return;
  const from=Math.min(1200,Math.max(state.now,870)),items=[...stage.querySelectorAll('.bill-rows>*')],takings=stage.querySelector('.takings');
  stage.classList.add('running');
  const finish=()=>{stage.classList.remove('running');stage.onclick=null;setLight(room,end);time.textContent=clock(end);takings.textContent=signed(total);items.forEach(el=>el.classList.add('in'));};
  let seen=0;
  tween(5600,(t,raw)=>{
    if(!stage.classList.contains('running'))return;
    const min=from+(end-from)*t;setLight(room,min);time.textContent=clock(Math.floor(min));
    const count=Math.min(items.length,1+Math.floor(ramp(raw,0,.7)*(items.length-.01)));
    for(;seen<count;seen++){items[seen].classList.add('in');play('coin');}
    takings.textContent=signed(Math.round(total*ramp(raw,.03,.76)));
  },()=>stage.classList.contains('running')&&finish());
  stage.onclick=e=>{e.stopPropagation();finish();};
}

/* The office is the clinic after closing time. Each object opens its own page. */
// 有科目经验满了、等着研修时，书架上亮一颗小点。
const deskDue=i=>i===1&&tracks.some((_,k)=>riseDue(k))?' due-dot':'';
const desks=[['出诊日历','sun'],['进修书架','book'],['设备柜','bag'],['账本与手记','folder']];
function officeScene(tab,body=''){
  if(!stage.classList.contains('after-hours')){
    // 从晚间结算过来时留着同一间屋子，只换上面的东西。
    const set=stage.classList.contains('settle')&&stage.querySelector('.set');
    if(set){stageRun++;if(dialog.open)dialog.close();stage.onclick=null;[...stage.children].forEach(el=>el!==set&&el.remove());set.insertAdjacentHTML('afterend','<div class="desk-ui"></div>');stage.className='after-hours';}
    else openStage('after-hours',setHtml+'<div class="desk-ui"></div>');
    // 手机上靠这一层左右拖动，一开始停在书桌和柜子之间。
    const room=stage.querySelector('.set'),pan=document.createElement('div');pan.className='room-pan';room.before(pan);pan.append(room);
    pan.scrollLeft=pan.scrollWidth*.63-pan.clientWidth/2;
  }else if(dialog.open)dialog.close();
  drawRoom(stage.querySelector('.room'),1260,{calendar:true});
  if(tab==null)delete stage.dataset.tab;else stage.dataset.tab=tab;
  const ui=stage.querySelector('.desk-ui');
  const spots=tab==null?`<div class="spots"><div class="spot-frame">${desks.map(([name,img],i)=>btn('office:'+i,`${i===3?`<img src="${pixels.ledger[0]}" alt="" decoding="sync">`:''}<span>${icon(img)}${name}</span>`,'spot spot'+i+deskDue(i))).join('')}</div></div>`:'';
  ui.innerHTML=`<header class="desk-bar"><b>${dateOf().short}</b><span>资金 <b>¥${state.cash}</b></span><span>声望 <b>${state.points}</b></span><div class="access">${bookButton()+btn('settings',icon('gear'),'settings-btn','设置')}</div></header>${spots}${tab==null?`<button type="button" class="peek" data-do="peek" aria-label="看窗外">${peekFace()}</button>`:''}
    ${tab==null?'':`<section class="page page${tab}" data-page="${tab}"><nav aria-label="诊所事务">${desks.map(([name,img],i)=>btn('office:'+i,icon(img)+`<span>${name}</span>`,(i===tab?'current':'')+deskDue(i))).join('')}</nav>
      <div class="page-head"><h2>${desks[tab][0]}</h2>${btn('career','‹ 放回原处','text-btn')}</div><div class="page-body">${body}</div></section>`}`;
}

/* Story scenes */
// 陪着来的人。写编号的借用患者画像，写名字的有自己的画像。
const speakers={邻居:4,朋友:10,奶奶:2,儿媳:'儿媳',孙子:'孙子',女朋友:'女朋友',丈夫:'丈夫',妈妈:'妈妈',梁静怡:'梁静怡',老宋:'老宋',大勇:36,方明:49,赵立妈妈:28,小宋:48,小满:77};
const guestFace=who=>typeof who==='string'?mainFace(who):`<div class="town-face" style="${faceStyle(who)}"></div>`;
const sceneLooks={63:{hour:1215,rain:true},65:{bg:'phone',hour:1230},73:{bg:'phone',hour:1230},76:{bg:'phone',hour:1230},79:{bg:'phone',hour:1230},10:{hour:1200},29:{hour:1130,rain:true},55:{hour:1110},18:{hour:1020},89:{hour:900},49:{hour:1010},101:{hour:600},102:{hour:1000},103:{hour:1050},104:{hour:1050},105:{hour:1050},106:{hour:1000},107:{hour:1000},111:{hour:1040,rain:true},112:{mien:'assets/face/hexiaomei-dry.webp'},113:{hour:990,mien:'assets/face/hexiaomei-dry.webp'},114:{hour:1000,mien:'assets/face/hexiaomei-dry.webp'},115:{hour:920},122:{hour:1080},124:{hour:1050},131:{hour:1010},133:{hour:1070},134:{hour:530},141:{hour:1000},143:{hour:1100,alone:true},145:{hour:640},firstBox:{bg:'front',hour:1060},nextBox:{bg:'front',hour:1060},zhao1:{hour:1000},zhao2:{hour:1030},zhao3:{hour:1000},zhao4:{hour:1190},zhao5:{hour:960},rest1:{bg:'front',hour:760,sitting:true},rest2:{bg:'front',hour:960,sitting:true},rest3:{bg:'front',hour:700,sitting:true}};
// 主线各段的画面：地点和时刻。
const mainLooks={c9:{hour:1130},c9b:{hour:1090},face:{hour:1190},post:{bg:'front',hour:560},snow:{hour:1100},dream:{hour:1290},money:{hour:1290},noMoney:{hour:1290},half:{hour:1080}};
const propFor=line=>{
  for(const [test,name] of [[/苹果/,'apples'],[/旧椅子/,'chair'],[/药盒/,'pills'],[/转诊单|诊断单|单子/,'slip'],[/纸箱|箱子/,'box'],[/咖啡/,'cup'],[/单词书|背一遍/,'words'],[/塑料袋/,'bag'],[/药盒|止痛药|那种药/,'pills'],[/设计图/,'design']])if(test.test(line))return name;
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
function typeInto(el,text,then){
  finishTyping();
  if(!el)return;
  // 放信、放通知的时候没有台词。
  if(still()||!text){el.textContent=text;return then?.();}
  let n=0;el.textContent='';el.classList.add('typing');
  // 第一个字立刻出现，后面每 26 毫秒一个。
  const step=()=>{n+=1;el.textContent=text.slice(0,n);letterSound(text[n-1]);moveLips(text[n-1],n);if(n>=text.length||!el.isConnected)endLine();},timer=setInterval(step,26);
  typing={el,text,timer,then};step();
}
function endLine(){
  if(!typing)return;
  const {el,text,timer,then}=typing;
  clearInterval(timer);el.textContent=text;el.classList.remove('typing');typing=null;moveLips('');
  if(el.isConnected)then?.();
}
// 点一下直接显示全部，后面还有一段的也一起显示。
function finishTyping(){
  if(!typing)return false;
  while(typing){const t=typing;endLine();if(typing===t)break;}
  return true;
}
function storyScene({key,bg='room',art='',sitting=false,hour=1040,rain,title='',sub='',actor='',own='',other=null,guestOwn='',mien,pic='',calm,speaking='',line,name,controls,opening}){
  const id=key+'/'+bg+art;
  if(stage.dataset.scene!==id||!stage.classList.contains('story')){
    openStage('story',(art?`<div class="scene-art" style="background-image:url('${art}')"></div>`:bg==='front'?frontSet(sitting,'<i class="tint dusk"></i><i class="tint dark"></i>'):setHtml)+'<div class="cast"></div><div class="insert"></div><section class="dialogue" aria-live="polite"></section>');
    stage.dataset.scene=id;watchFloor();
    const set=stage.querySelector('.room')||stage.querySelector('.set');
    if(art);else if(bg==='front')setLight(set,hour);else drawRoom(set,hour,{rain});
    if(opening)passing(`<b>${title}</b><p>${sub}</p>`,'chapter-card',2000);
  }
  stage.classList.remove('consulting');
  const kind=line[0]==='@'?'narration':line[0]==='!'?'result':/[%&]/.test(line[0])?'photo':line[0]==='$'?'sealed-note':'speech';
  let mood=kind==='speech'&&speaking!=='医生'||kind==='narration'?feeling(line):'';
  // 难过的话里带一个「笑」字，不能当成高兴。
  if(mood==='bright'&&calm&&!/smile/.test(mienOf(speaking,line)))mood='';
  if(mood==='bright'&&/worry|sorry|tears|panic|low|tired/.test(mienOf(name,line)))mood='';
  const cast=stage.querySelector('.cast'),phone=bg==='phone';
  if(phone)cast.innerHTML='<div class="phone"><i></i><div class="phone-log"></div></div>';
  else{
    const id=actor+(other??'');
    if(cast.dataset.id!==id){
      cast.dataset.id=id;
      cast.innerHTML=(actor?`<div class="figure main">${actor}<em></em></div>`:'')+(other!=null?`<div class="figure guest${other===77?' small':''}">${guestFace(other)}<em></em></div>`:'');
      bringAlive(cast);
    }
    wearMien(cast.querySelector('.figure.main'),name,own||line,mien);
    if(guestOwn)wearMien(cast.querySelector('.figure.guest'),other,guestOwn);
    const guest=other!=null&&speakers[speaking]===other&&speaking!==name;
    cast.querySelectorAll('.figure').forEach(el=>{
      const on=kind==='speech'&&(el.classList.contains('guest')?!!guest:speaking===name);
      el.classList.toggle('dim',kind==='speech'&&!on);el.classList.toggle('talks',on);
      el.dataset.mood=on||kind==='narration'&&el.classList.contains('main')?mood:'';
      el.querySelector('em').textContent=on?emotes[mood]||'':'';
    });
  }
  const text=kind==='sealed-note'?'':kind==='speech'?line.replace(/^[^：]{1,6}：/,m=>speaking&&m.slice(0,-1)===speaking?'':m):line.slice(1);
  stage.querySelector('.insert').innerHTML=line[0]==='&'?bubble('&',key):kind==='sealed-note'?paperNote(line):kind==='photo'?'<div class="dish-pic" role="img" aria-label="周小川在餐馆做的一盘糖醋排骨"></div>':kind==='result'?`<section class="case-slip"><b>${icon('folder')} 检查记录</b><p>${text}</p></section>`:pic?`<div class="kept-pic"><img src="${tianPics[pic]}" alt=""></div>`:phone||sitting?'':drawProp(propFor(line));
  // 检查结果和照片由在场的人说一句。
  const caption=kind==='result'?'检查结果和接下来的安排，我都写在病历上了。':line[0]==='&'?'您看，就是这张。边都黄了，背面也没写字。':kind==='photo'?'就是这盘。':'',teller=kind==='result'?'医生':caption?name:speaking;
  const box=stage.querySelector('.dialogue');box.className='dialogue '+(caption||kind==='speech'?'said':kind)+(text[0]==='（'?' thought':'');
  box.innerHTML=`${(caption||kind==='speech')&&teller?`<div class="tag ${teller==='医生'?'result-tag':''}">${teller}</div>`:''}<p></p><div class="tale-actions">${controls}</div>`;
  speakAs(teller||name);typeInto(box.querySelector('p'),caption||text);
}
// 跳过标签和条件不符的分支。
function settlePos(r){
  const script=stories[r.key][2];
  for(let b;(b=script[r.pos])!==undefined;){
    if(typeof b==='string'&&b[0]==='#')r.pos++;
    else if(b.when)r.pos=mainWhen[b.when]()?r.pos+1:script.indexOf('#'+b.skip)+1;
    else break;
  }
}
// 主线里人来人往：画面上留着最近一位有画像的，说话的是谁看名牌。
function mainLook(r,view){
  const people=r.lines.slice(view.from,r.at+1).map(l=>l.match(/^([^：]{1,6})：/)?.[1]).filter(n=>n&&n!=='医生');
  const shown=view.bare?null:people.findLast(n=>mainFace(n));
  return {actor:shown?mainFace(shown):'',name:shown||people.at(-1)||'周岚',own:r.lines.slice(view.from,r.at+1).findLast(l=>l.startsWith(shown+'：'))||''};
}
function showTale(archive=-1){
  if(archive>=0)return readTale(archive);
  let r=state.tale;if(!r)return;
  // 剧情文本改过，旧存档停在半路的从这一段开头重来。
  if(r.script!==3)r=state.tale={key:r.key,day:r.day,pos:0,lines:[],script:3};
  const {key,lines}=r,[who,title,script]=stories[key],[name,arc]=neighbours[who];
  if(r.card)return reviewCard();
  if(key==='main-dream'&&!r.cut&&!lines.length)return closingScene();
  settlePos(r);
  let block=script[r.pos];
  if(!r.shown&&block&&!block.answers&&!block.consult){
    r.at=lines.length;
    lines.push(...(typeof block==='function'?block(state.flags):block).split('|'));r.shown=true;r.pos++;settlePos(r);block=script[r.pos];save();
  }
  r.at=Math.min(r.at??lines.length-1,lines.length-1);
  const line=lines[Math.max(0,r.at)]||'@'+title,more=r.at<lines.length-1;
  const said=/^[@!%&$]/.test(line)?'':(line.match(/^([^：]{1,6})：/)?.[1]||name);
  const main=isMain(key),view=main?mainView(key.slice(5),lines.slice(0,r.at+1)):null,look=main?{hour:r.morning?500:1060,...mainLooks[key.slice(5)],art:view.art}:sceneLooks[key]||{},delivery=isDelivery(key),phone=look.bg==='phone';
  // Someone who came along stays in view once they have spoken.
  const girl=who===tianWho?tianScene(r):null;
  const guest=girl?girl.guest??null:phone||main||look.alone?null:lines.slice(0,r.at+1).map(l=>speakers[l.match(/^([^：]{1,6})：/)?.[1]]).filter(x=>x!=null).at(-1)??null;
  const controls=!more&&block?.consult?btn('consult','开始看诊 ›','primary'):!more&&block?.answers?(block.ask?`<b class="tale-ask">${block.ask}${block.need?`<small>${(r.found||[]).filter(i=>i<block.need).length} / ${block.need}</small>`:''}</b>`:'')+block.answers.map(([label,,,,cost],j)=>cost&&state.cash<cost?`<button type="button" class="answer" disabled>${label}<small>　¥${cost}，钱不够</small></button>`:r.found?.includes(j)?`<button type="button" class="answer found" disabled>${label}</button>`:btn('respond:'+j,label+(cost?`<small>　¥${cost}</small>`:''),'answer')).join(''):
    btn('turnPage',more||block?'继续 ›':delivery?'签收货物':phone?'收起手机':r.morning?'开始接诊':look.sitting?'回到诊室':main?'继续 ›':'结束会面','primary');
  // 别人说话时，这位还留着刚才的神情。
  const own=lines.slice(0,r.at+1).findLast(l=>!/^[@!%&$]/.test(l)&&(l.match(/^([^：]{1,6})：/)?.[1]||name)===name)||'';
  // 坐在门口歇脚的人，医生说话时还是刚才那位。
  const sitter=lines.slice(0,r.at+1).map(l=>l.match(/^([^：]{1,6})：/)?.[1]).findLast(n=>n&&n!=='医生')||'';
  storyScene({key,...look,title,own,sub:arc+' · '+dateOf(r.day).short,actor:phone?'':look.sitting?mainFace(sitter):portrait(key),other:guest,speaking:said,name:look.sitting?sitter:name,line,controls,opening:r.at===0&&!r.consult&&lines.length<=1&&!joinsOn(key),...(main?mainLook(r,view):{}),...(girl?{...girl,calm:true}:who>=arcWho?{calm:true}:{})});
  stage.classList.toggle('dreaming',look.art===mainViews.dream[0][1]);
  // 从梦里醒过来。
  if(key==='main-dream'&&!r.woke&&/^周岚：小新，醒醒/.test(line)){r.woke=true;play('door');passing('<b>原来是一场梦</b><p>离考核还有五天</p>','chapter-card waking',2600);}
  if(r.consult&&!more&&block?.consult)return showConsult(block.consult);
  if(phone){
    const log=stage.querySelector('.phone-log');
    log.innerHTML=lines.slice(0,r.at+1).filter(l=>!l.startsWith('@')).map(l=>bubble(l,key)).join('')||'<small>新消息</small>';
    log.scrollTop=log.scrollHeight;
  }
}
function showGreeting(){
  const r=state.greet,f=r&&festivalGuest();if(!f){state.greet=null;return resume();}
  const script=[...(dateOf().year>1&&f.on[0]===1?['又翻过一年了。你瞧瞧，墙上还挂着去年那本呢。']:[]),...f.lines,...(r.reply||[])],line=script[Math.min(r.at,script.length-1)];
  const last=r.at>=script.length-1,ask=last&&!r.reply;
  const controls=ask?f.choices.map(([label],i)=>btn('greet:'+i,label,'answer')).join(''):btn('greet',last?'开始接诊':'继续 ›','primary');
  storyScene({key:'festival'+r.day,hour:500,rain:rainy(),title:f.name,sub:dateOf().full,actor:mainFace(f.who)||guestFace(f.face),speaking:line[0]==='@'?'':line.startsWith('医生：')?'医生':f.who,name:f.who,line,controls,opening:r.at===0});
}
function greet(id){
  const r=state.greet,f=r&&festivalGuest();if(!f)return;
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
// 竖屏放不下整幅画，镜头从一边移到要紧的东西上（样子在 phone.css）。中途翻页就从移到的地方接着走完。
const introCam=()=>{const el=mobile()&&stage.classList.contains('in0')&&stage.querySelector('.intro-art');return el?getComputedStyle(el).transform:'';};
function keepCam(from){
  const el=from&&!still()&&stage.querySelector('.intro-art');
  if(el)el.animate([{transform:from},{transform:getComputedStyle(el).transform}],{duration:1600,easing:'ease-out'});
}
function townIntro(step=0){
  if(!stage.classList.contains('intro'))introFrom=!$('game').hidden?'game':stageOpen()?'office':'title';
  if(step===2)return introChat();
  const pages=[
    ['22:47　写字楼','又一个星期六',['我叫李立新，原本是医学生。毕业后做过全科医生，后来却阴差阳错进了互联网公司，成了程序员。','刚开始还算有挑战性，但是后来公司没什么新项目了，现在每天做着维护数据库这种枯燥的工作，偶尔还得奉承领导。'],'继续 ›'],
    ['22:47　写字楼','又一个星期六',['明天又要维护数据库，我感觉这样的生活不能再继续下去了。','这时候手机亮了，周岚医生发来一张照片。我看到了门口的那张老木椅，小时候在镇子里生活，看爷爷出诊的回忆又再次袭来。'],'读周医生的消息'],
    null,
    ['次日　返乡列车','一把黄铜钥匙',['我辞了职，补完返岗培训和执业手续，把白大褂装进了行李。窗外的高架慢慢变成稻田，爷爷留的那把钥匙就在我口袋里。'],'推开诊所的门'],
    ['08:15　猫鱼镇','爷爷的门诊簿',['“你可算到了。”周岚把门诊簿递给我，扉页上还写着爷爷的名字，李怀民。“这支钢笔也是他的，你接着用吧。”','“今天挂了三个号，头两位我陪着你看，后面就靠你自己了。”'],'叫第一位患者']
  ];
  const [time,title,paragraphs,action]=pages[step],again=state.started,last=step===4,cam=step===1?introCam():'';
  openStage('intro in'+step,`${last?frontSet():introArt(step>1?1:0)}<div class="intro-title"><small>${time}</small><h2>${title}</h2></div>
    <section class="dialogue narration"><p></p><p></p><div class="tale-actions">${introSkip()}${last&&again?'':btn(last?'welcome':'story:'+(step+1),action,'primary')}</div></section>`);
  keepCam(cam);
  const [first,second]=stage.querySelectorAll('.dialogue>p');
  // 手机上先按整段字留好高度，打字时对话框不会一直往上长。
  if(mobile())[first,second].forEach((p,i)=>{p.textContent=paragraphs[i]||'';p.style.minHeight=p.offsetHeight+'px';p.textContent='';});
  speakAs('医生');typeInto(first,paragraphs[0],()=>paragraphs[1]&&typeInto(second,paragraphs[1]));
}
const introSkip=()=>btn(state.started?'leaveIntro':'welcome:skip',state.started?'结束回顾':'跳过剧情','text-btn');
// 周岚的消息，一条一条跳出来。回复发出去以后再上火车。
const chatReply='那还说啥了，马上收拾行李！';
const chatRow=(mine,html)=>`<div class="chat-row ${mine?'mine':''}"><span class="chat-face ${mine?'':'lotus'}"><img src="${pixels[mine?'meAvatar':'zhouAvatar'][0]}" alt="">${mine?'':'<b aria-hidden="true"><i>上</i><i>善</i><i>若</i><i>水</i></b>'}</span>${html}</div>`;
function introChat(){
  const messages=[`<img class="chat-photo" src="${pixels.chatChair[0]}" alt="诊所门口的老木椅">`,
    ...['小新，老爷子留给你的那间诊所，屋顶修好了。镇上的人还常来问，什么时候能再开门？',...mainScenes.pre.beats.find(b=>b.doc).doc.slice(1)].map(t=>`<p>${t}</p>`)];
  openStage('intro in2',`${introArt(0)}<div class="chat"><header><span>‹</span><b>周岚</b><span>···</span></header><div class="chat-log" role="log" aria-label="和周岚的聊天记录"><time>22:47</time></div>
    <footer>${introSkip()}<button type="button" class="primary" data-do="chatSend" disabled>${chatReply}</button></footer></div>`);
  const run=stageRun,log=stage.querySelector('.chat-log'),send=stage.querySelector('[data-do=chatSend]');
  const next=i=>{
    if(run!==stageRun)return;
    if(i===messages.length){send.disabled=false;return;}
    log.insertAdjacentHTML('beforeend',chatRow(false,messages[i]));log.scrollTop=log.scrollHeight;if(i)play('soft');
    if(still())return next(i+1);
    setTimeout(()=>next(i+1),i===messages.length-1?500:1300);
  };
  next(0);
}
function chatSend(){
  const log=stage.querySelector('.chat-log'),button=stage.querySelector('[data-do=chatSend]');if(!log||button.disabled)return;
  button.disabled=true;log.insertAdjacentHTML('beforeend',chatRow(true,`<p>${chatReply}</p>`));log.scrollTop=log.scrollHeight;
  const run=stageRun;setTimeout(()=>run===stageRun&&townIntro(3),2000);
}
function leaveIntro(){
  if(introFrom==='office')career();
  else if(introFrom==='game'){closeStage();$('game').hidden=false;}
  else titleScreen();
  if(state.started)settings();
}

/* 第一天开诊：诊所的门向里打开，镜头推进门里，门后就是真正的诊室，推到头正好接上看诊画面，患者和对话这时才显出来。
   门的位置按门口那张图 1672×941 的坐标写。点一下可以跳过。 */
const doorway={l:1031,r:1215,t:497,b:716,mid:1125.5};
const doorDue=()=>!practiceSave&&!state.legacy&&!state.called&&state.day===0&&index()===0&&state.phase==='visit'&&!state.visit.seen.length;
async function openDoor(){
  state.called=true;save();
  if(still())return refreshGuide();
  const game=$('game'),main=game.querySelector('main'),box=document.createElement('div'),pic=frontPic();
  game.classList.add('entering');clearGuide();
  document.querySelectorAll('.passing').forEach(el=>el.remove());
  box.className='door-open';
  box.innerHTML=`<div class="door-zoom">${frontSet()}<i class="door-leaf left" style="background-image:url('${pic}')"></i><i class="door-leaf right" style="background-image:url('${pic}')"></i></div>`;
  document.body.append(box);
  // 图没下载好就先等着，最多等一秒半。
  const img=new Image();img.src=pic;
  await Promise.race([img.decode().catch(()=>{}),new Promise(r=>setTimeout(r,1500))]);
  const W=innerWidth,H=innerHeight,f=Math.max(W/1672,H/941),wide=W>H,m=main.getBoundingClientRect();
  const zoom=box.firstElementChild,door={x:(doorway.l+doorway.r)/2*f,y:(doorway.t+doorway.b)/2*f,w:(doorway.r-doorway.l)*f,h:(doorway.b-doorway.t)*f};
  zoom.style.cssText=`width:${1672*f}px;height:${941*f}px;--f:${f}`;
  // 起点把门放在画面中间，图的边缘不露出来；终点让门洞盖过整个屏幕，中心对准诊室。
  const s0=wide?1.25:1,end={x:m.left+m.width/2,y:m.top+m.height/2};
  const s1=1.06*2*Math.max(Math.max(end.x,W-end.x)/door.w,Math.max(end.y,H-end.y)/door.h);
  const hold=(want,at,size,view)=>Math.min(at*s0,Math.max(view-(size-at)*s0,want));
  const from={x:hold(W/2,door.x,1672*f,W),y:hold(H*.6,door.y,941*f,H)};
  const far=1.03*Math.max(door.w*s0/m.width,door.h*s0/m.height),ease=t=>t<.5?4*t*t*t:1-(2-2*t)**3/2;
  const front=[],room=[],N=36;
  for(let i=0;i<=N;i++){
    const t=ease(i/N),z=s0*(s1/s0)**t,k=(z-s0)/(s1-s0),x=from.x+(end.x-from.x)*k,y=from.y+(end.y-from.y)*k;
    const r=Math.min(1,Math.max(far**(1-t),1.03*door.h*z/m.height,1.03*door.w*z/m.width));
    front.push({transform:`translate(${x-door.x*z}px,${y-door.y*z}px) scale(${z})`});
    room.push({transform:`translate(${x-end.x}px,${y-end.y}px) scale(${r})`});
  }
  let over=false;
  const push={duration:1700,delay:650,fill:'both'},moves=[zoom.animate(front,push),main.animate(room,push)];
  const swing=(el,deg)=>moves.push(el.animate([{transform:'perspective(40rem) rotateY(0)'},{transform:`perspective(40rem) rotateY(${deg}deg)`}],{duration:900,delay:350,easing:'cubic-bezier(.4,0,.3,1)',fill:'both'}),
    el.animate([{opacity:1},{opacity:0}],{duration:350,delay:1500,fill:'both'}));
  swing(box.querySelector('.left'),84);swing(box.querySelector('.right'),-84);
  box.classList.add('ready');
  const chime=setTimeout(()=>play('door'),300);
  const finish=()=>{
    if(over)return;over=true;clearTimeout(chime);
    moves.forEach(a=>a.cancel());box.remove();game.classList.remove('entering');
    if(game.hidden||menu||dialog.open)return;
    displaying='';animated=true;renderSpeech();refreshGuide();
  };
  box.addEventListener('pointerdown',finish);
  moves[0].finished.then(finish,()=>{});
}

/* First-shift guide. A ring, an arrow and a note point at the current step; nothing is dimmed or blocked. */
let guideStop='',allowed=[];
const guiding=()=>!$('game').classList.contains('entering')&&coaching()&&state.phase==='visit'&&index()<2&&!stageOpen()&&!$('game').hidden;
function clearGuide(){
  document.querySelectorAll('#guideBubble,#guideRing,#guideArrow').forEach(el=>el.remove());
  $('coach').classList.remove('floating');$('coach').style.cssText='';allowed=[];
}
let planGuide=null;
function guideTarget(){
  const q=s=>dialog.querySelector(s);
  if(!dialog.open){
    const {target}=guideStep(),el=document.querySelector('#game :is(#tools,#conversation,#clipboard) [data-do="'+target+'"]');
    // 病历盖着工具栏时，先指收起按钮。
    if(el&&chartUp&&!el.closest('#clipboard')){const down=$('clipboard').querySelector('.sheet-btn');return {el:down,open:[down]};}
    return el&&{el,open:[el,menu?null:$('conversation').querySelector('.speech'),document.querySelector('#clipboard .report')]};
  }
  if(dialog.classList.contains('procedure')){
    const el=q('.spot')||q('.pad:enabled'),done=q('[data-do="benchDone"].primary:enabled');
    if(done)return {el:done,open:[done],title:'看结果',tip:'看清楚结果，再点这个按钮离开。'};
    return el&&!dialog.classList.contains('ambulance-panel')&&{el,open:[q('.device')],title:'动手检查',tip:'点标出来的位置，做完每一步。'};
  }
  if(dialog.classList.contains('book-modal')){
    if(bookFrom!=='diagnose')return null;
    const pick=q('[data-do="choose"]'),good=current().tx.includes(selected);
    const el=good?pick:q('.compare-drugs')||q('.search');
    return {el,open:[q('.library'),q('.search'),q('#filters'),q('#drugCoach'),good?pick:null],title:good?'读完再选':'换一种药',tip:good?'看过用途和注意事项，点「选用此药」。':q('.compare-drugs')?'这种药不适合本例，点别的药名比较。':'按用途搜索，例如“鼻炎”。'};
  }
  if(dialog.classList.contains('diagnosis')&&planGuide){
    const {title,tip,highlight:h}=planGuide,left=q('.dx-pick'),detail=q('#dxdetail'),grid=q('.grid');
    const button=h&&q((h==='close'?'.foot ':'')+'[data-do="'+h+'"]');
    const el=button||(state.visit.locked?grid:left);
    const open=h==='lockDx'?[left,detail]:h==='close'?[button]:h==='sign'?[button,q('.order')]:state.visit.locked?[grid,q('.drug-pick'),q('.rxcheck')]:[left];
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
  // 手机上位置小：诊室里提示贴着顶栏，做检查时贴着下面的按钮，不盖住对话、选项和检查图。
  const foot=mobile()&&dialog.classList.contains('procedure')&&dialog.querySelector('.foot'),room=mobile()&&(!dialog.open||g.el.dataset.do==='lockDx');
  const fits=!foot&&(room||cover([side,x,y])<1e9);
  bubble.style.left=(fits&&!room?x:clamp(cx-bw/2,10,W-bw-10))+'px';
  bubble.style.top=(foot?foot.getBoundingClientRect().top-bh-14:room?$('hud').getBoundingClientRect().bottom+8:fits?y:10)+'px';
  if(foot&&g.el.classList.contains('spot'))$('guideRing').style.visibility='hidden';
  if(fits){
    const at={up:[cx,ring.y-gap/2],down:[cx,ring.y+ring.h+gap/2],left:[ring.x-22,ring.y+ring.h/2],right:[ring.x+ring.w+22,ring.y+ring.h/2]}[side];
    if(room)at.splice(0,2,cx,ring.y-gap/2);
    add(`<img id="guideArrow" class="${room?'up':side}" src="${pixels.arrow[0]}" alt="" style="left:${at[0]}px;top:${at[1]}px">`);
  }
}
let guideTimer;
// 页面还没加载完时窗口也可能变化，等存档读好再画指引。
function refreshGuide(){if(typeof state==='undefined')return;drawGuide();clearTimeout(guideTimer);guideTimer=setTimeout(settleGuide,170);}
// 弹窗滑入后位置有零头，只有真的挪了才重画，不然黄框会闪一下。
function settleGuide(){
  const ring=$('guideRing'),el=ring&&guideTarget()?.el;
  if(el){const a=ring.getBoundingClientRect(),b=el.getBoundingClientRect();if(Math.abs(a.left+8-b.left)<3&&Math.abs(a.top+8-b.top)<3&&Math.abs(a.width-16-b.width)<3)return;}
  drawGuide();
}
document.addEventListener('click',()=>setTimeout(refreshGuide));
document.addEventListener('input',refreshGuide);
document.addEventListener('scroll',()=>{if($('guideRing'))drawGuide();},true);
window.addEventListener('resize',()=>refreshGuide());
stage.addEventListener('click',e=>{if(!e.target.closest('button')&&e.target.closest('.dialogue'))finishTyping();});

// 救护车从门口开走，再出结果。点一下就跳过。
function ambulanceRide(done){
  if(still())return done();
  closePanel();
  const night=state.now>=1110,el=document.createElement('div');
  el.className='ride';el.innerHTML=`<div class="set front" style="background-image:url('${frontPic(night)}')"><i class="van"></i></div>`;
  document.body.append(el);
  let over=false;const end=()=>{if(over)return;over=true;el.remove();done();};
  el.onclick=end;setTimeout(end,2900);
}

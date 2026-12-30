// 窗边的小猫：先置办猫窝，再买或领养小猫。花色定了就不能换，名字可以改。
const nestCost=300,adoptCost=80;
const catKinds={
 tabby:['狸花猫',220,'机灵，爱盯着门口看。','meowLow'],orange:['橘猫',260,'胃口好，见谁都亲。','meow'],
 cow:['奶牛猫',260,'精力旺，半夜爱跑酷。','meow'],black:['黑猫',260,'安静，喜欢待在高处。','meowLow'],
 calico:['三花猫',320,'有主意，心情好才让抱。','meowHigh'],white:['白猫',320,'爱干净，一天舔八遍毛。','meowHigh'],
 blue:['英短蓝猫',680,'圆脸，慢性子，能睡一下午。','meowLow'],ragdoll:['布偶猫',980,'黏人，抱起来就软成一团。','meowHigh']
};
const catNames=['年糕','豆包','芝麻','花卷','汤圆','土豆','可乐','小满','栗子','布丁'];
const catChat=()=>[`窗台上那只猫是你们养的吧？真会挑地方。`,`刚才${state.cat.name}一直盯着我看，看得我都不紧张了。`,'这猫真乖，我在外头等的时候它动都没动。'];
const catPic=(kind,i=0)=>`<img class="cat-pic" src="${pixels['cat-'+kind+i][0]}" alt="">`;

// 第一只仍由剧情、来访和升阶画面直接读取。两只的口粮放在同一处。
const homeCats=()=>state.cat?[state.cat,state.catMate].filter(Boolean):[];
const catMeals=[
  {name:'普通粮',price:10,fill:60},
  {name:'好粮',price:16,fill:80},
  {name:'鱼罐头',price:24,fill:100}
];
const catNotice='这个世界里没有猫毛过敏，现实里有。过敏原主要来自猫的唾液和皮屑，不只是毛，所以短毛猫、无毛猫也可能让人过敏。养猫前，自己和同住的人最好先和猫接触试试，或去医院查过敏原；有哮喘或过敏性鼻炎的要先问医生。养了就别轻易丢下它。';
const catClock=()=>state.day*1440+(closed()?1260:state.now);
const petGap=240,playGap=1200;
const catWishes={hungry:'饿了',pet:'想让你摸摸',play:'有点无聊'};
function catNeeds(c,now=catClock()){
  return [c.full<=30&&'hungry',now-c.lastPet>=petGap&&'pet',now-c.lastPlay>=playGap&&'play'].filter(Boolean);
}
// 用游戏分钟结算，保留不足一格的时间。读旧档时从此刻开始计时。
function syncCats(){
  if(!state.cat||practiceSave)return;
  state.nest=true;
  state.catAware??=state.cat.from==='buy'; // 旧存档若只领养过，第一次买猫仍提示。
  state.catStock??=[0,0,0];
  const now=catClock();
  for(const c of homeCats()){
    c.full??=80;c.bond??=0;c.fedThrough??=now;
    c.lastPet??=now-petGap;c.lastPlay??=now;c.notified??=[];
    // 开发者回拨日期也保留上次互动到现在的间隔。
    if(now<c.fedThrough){
      const delta=now-c.fedThrough;
      c.lastPet+=delta;c.lastPlay+=delta;c.fedThrough=now;
    }
    const loss=Math.floor((now-c.fedThrough)/24);
    c.full=Math.max(0,c.full-loss);c.fedThrough+=loss*24;
    const needs=catNeeds(c,now);
    c.notified=c.notified.filter(k=>needs.includes(k));
  }
}

// 隔一阵子打个哈欠、伸个懒腰、舔舔爪子或看看窗外。每帧 64×44，左下角和平时那张对齐，首尾两帧就是平时的样子。
const catActs={
 tabby:[['assets/pixel/cat-tabby-yawn.png',6],['assets/pixel/cat-tabby-stretch.png',8],['assets/pixel/cat-tabby-groom.png',8],['assets/pixel/cat-tabby-look.png',6]],
 orange:[['assets/pixel/cat-orange-yawn.png',6],['assets/pixel/cat-orange-stretch.png',8],['assets/pixel/cat-orange-groom.png',8],['assets/pixel/cat-orange-look.png',6]],
 cow:[['assets/pixel/cat-cow-yawn.png',6],['assets/pixel/cat-cow-stretch.png',8],['assets/pixel/cat-cow-groom.png',8],['assets/pixel/cat-cow-look.png',6]],
 black:[['assets/pixel/cat-black-yawn.png',6],['assets/pixel/cat-black-stretch.png',8],['assets/pixel/cat-black-groom.png',8],['assets/pixel/cat-black-look.png',6]],
 calico:[['assets/pixel/cat-calico-yawn.png',6],['assets/pixel/cat-calico-stretch.png',8],['assets/pixel/cat-calico-groom.png',8],['assets/pixel/cat-calico-look.png',6]],
 white:[['assets/pixel/cat-white-yawn.png',6],['assets/pixel/cat-white-stretch.png',8],['assets/pixel/cat-white-groom.png',8],['assets/pixel/cat-white-look.png',6]],
 blue:[['assets/pixel/cat-blue-yawn.png',6],['assets/pixel/cat-blue-stretch.png',8],['assets/pixel/cat-blue-groom.png',8],['assets/pixel/cat-blue-look.png',6]],
 ragdoll:[['assets/pixel/cat-ragdoll-yawn.png',6],['assets/pixel/cat-ragdoll-stretch.png',8],['assets/pixel/cat-ragdoll-groom.png',8],['assets/pixel/cat-ragdoll-look.png',6]]
};

// 新姿势以原图的像素为单位。描边、毛色、背纹和高光取自各花色的趴姿。
const catCoats={
  tabby:['#2f2824','#94806a','#5c4b3e','#b9a68c'],orange:['#4a261e','#e28a3a','#c06228','#f7b260'],
  cow:['#26232c','#f1eee8','#3c3947','#fff'],black:['#17151f','#3c3947','#292733','#5d5a6c'],
  calico:['#4a332e','#f6ead8','#4b3f45','#e28a3a'],white:['#5b5260','#f4f0ea','#cfc7c8','#fff'],
  blue:['#2b3240','#7c899c','#5d687c','#a0adbf'],ragdoll:['#4a3a38','#f3e6d4','#9b7663','#b08b76']
};
let catArtId=0;
function catPoses(kind){
  const uid=++catArtId;
  const [ink,fur,shade,light]=catCoats[kind],sock=kind==='black'?light:'#fff3df';
  const pic=n=>`<image href="${pixels['cat-'+kind+n][0]}" width="46" height="32"/>`;
  const paw=`<path fill="${ink}" d="M1 0h5v1h1v7H0V1h1z"/><path fill="${sock}" d="M1 2h1V1h3v1h1v5H1z"/><path fill="#ed9591" d="M2 3h1v1H2zM4 3h1v1H4zM2 5h3v1H2z"/>`;
  const tail=`<path fill="${ink}" d="M0 0h6v2h11v-2h4v-4h2v-2h4v1h1v6h-2v3h-3v2h-4v1H4V6H1V5H0z"/><path fill="${shade}" d="M1 1h4v2h13V1h4v-4h2v-2h2v1h1v4h-2v3h-3v2h-4v1H5V5H2V4H1z"/><path fill="${fur}" d="M6 3h3v3H6zM13 3h3v3h-3zM22 0h3v2h-3z"/>`;
  const back=`<path fill="${ink}" d="M9 0h3v2h2v2h2v1h9V4h2V2h2V0h3v3h1v10h1v6h-2v2h-3v3h2v3h2v8h-3v2H10v-2H7v-8h2v-3h2v-4H9v-2H7v-7h1V3h1z"/>
    <path fill="${fur}" d="M10 2h2v2h2v2h13V4h2V2h2v10h1v6h-2v2h-3v5h2v3h2v6h-3v1H11v-1H9v-6h2v-3h2v-6h-2v-2H9v-6h1z"/>
    <path fill="${shade}" d="M10 3h2v2h2v2h-4zM27 6h2V4h2v6h-4zM14 6h3v5h-2V9h-1zM20 6h3v4h-3zM9 13h4v2H9zM28 14h4v2h-4zM13 19h14v2H13zM12 25h6v2h-6zM10 30h6v2h-6z"/>
    <path fill="${light}" d="M12 7h2v2h-2zM23 7h4v2h-4zM22 22h5v4h2v4h-4v-3h-3z"/><g transform="translate(16 32)">${tail}</g>`;
  return `<defs>
    <clipPath id="catHead${uid}"><path d="M0 0h28v19h-1v2h-1v2h-2v1h-2v1h-2v1h-3v1h-7v-1H0z"/></clipPath>
    <clipPath id="catFrame${uid}"><path d="M0 -12h64v44H0z"/></clipPath>
    </defs>
    <g class="strip-frame" clip-path="url(#catFrame${uid})"></g>
    <g class="resting"><g class="cat-day cat0">${pic(0)}</g><g class="cat-day cat1">${pic(1)}</g><g class="cat-day cat2">${pic(2)}</g></g>
    <g class="curled"><g transform="translate(1 4) scale(.94 .86)">${pic(3)}</g><g transform="translate(43 25) scale(-.84 .9)">${tail}</g>
      <g class="cat-night"><text x="9" y="0">z</text><text class="late" x="15" y="-5">z</text></g></g>
    <g class="sitting" transform="translate(1 -8)">${back}
      <g class="bat"><g class="reach"><path fill="${ink}" d="M27 26v-5h3v-3h3v-5h6v8h-2v3h-3v2z"/><path fill="${fur}" d="M28 25v-3h3v-3h3v-4h4v5h-2v3h-3v2z"/><g transform="translate(33 9)">${paw}</g></g>
      <g class="moth"><path fill="#633c22" d="M35 4h3v2h2V4h3v5h-8z"/><path fill="#ffd56f" d="M35 4h3v3h-3zM40 4h3v3h-3z"/><path fill="#fff2bf" d="M36 5h1v1h-1zM41 5h1v1h-1z"/></g></g>
    </g>
    <g class="belly">
      <g transform="translate(37 8)">${paw}</g><g transform="translate(24 8)">${paw}</g>
      <path fill="${ink}" d="M15 16h5v-2h19v2h4v3h2v8h-3v2h-4v2H14z"/>
      <path fill="${fur}" d="M16 17h5v-2h17v2h4v3h2v6h-3v2h-4v2H16z"/>
      <path fill="${sock}" d="M17 17h16v1h4v2h2v4h-2v2H17z"/><path fill="${shade}" d="M24 27h3v3h-3zM31 27h3v3h-3z"/>
      <g transform="translate(24 5) rotate(90) scale(.84)" clip-path="url(#catHead${uid})">${pic(1)}</g>
      <g class="wiggle"><g transform="translate(20 15)">${paw}</g><g transform="translate(33 15)">${paw}</g></g>
    </g>
    <g class="nuzzle">${pic(1)}
      <g class="stroke">
        <path fill="#4a3030" d="M5 0h4v-2h6v-1h9v-1h7v8h-8v2h-9V5H9V4H5z"/>
        <path fill="#ffd1a2" d="M6 1h4v-2h6v-1h8v4h-3v2H13V3H6z"/>
        <path fill="#e69b7c" d="M15 2h8v2h-8zM9 2h4v1H9z"/>
        <path fill="#53858d" d="M24 -3h6v6h-6z"/><path fill="#a1d3d0" d="M24 -3h2v6h-2z"/>
      </g>
    </g>
    <g class="meal">${pic(1)}</g>`;
}
const catBowl=`<g transform="translate(2 29)">
  <path class="kibble" fill="#ad5632" d="M3 2v-3h2v-2h3v1h2v-2h3v2h2v-1h3v2h2v3z"/><path class="kibble" fill="#f6b951" d="M5 -2h2v2H5zM11 -3h2v2h-2zM16 -1h2v2h-2z"/>
  <path fill="#392b36" d="M1 0h22v1h1v4h-1v4h-2v1H3V9H1V5H0V1h1z"/>
  <path fill="#ae4b3c" d="M2 4h20v4H2z"/><path fill="#eb8160" d="M2 4h17v4H2z"/><path fill="#ffdb9e" d="M1 1h22v2H1zM9 5h4v2H9zM14 5h1v2h-1z"/>
</g>`;
const wishMarks={
  hungry:'<path fill="#4798ac" d="M1 6h2V5h5v1h2v1h1V5h2v6h-2V9h-1v1H8v1H3v-1H1z"/><path fill="#23344a" d="M3 7h2v2H3z"/>',
  pet:'<path fill="#d45352" d="M2 5h1V4h3v1h2V4h3v1h1v3h-1v1h-1v1H9v1H8v1H6v-1H5v-1H4V9H3V8H2z"/>',
  play:'<path fill="#d6922f" d="M4 4h5v1h2v5H9v1H4v-1H2V5h2zM10 10h3v1h-3z"/><path fill="#fff0bc" d="M4 5h2v2H4zM6 7h2v2H6zM8 5h2v2H8zM4 9h2v1H4z"/>'
};
function catFigure(c,i){
  return `<g class="cat" data-cat="${i}" data-pose="rest" transform="translate(${i*153+6} ${474-i*12}) scale(3)">
    <image href="${pixels.nest[0]}" x="-2" y="25" width="50" height="11"/>
    ${catPoses(c.kind)}${catBowl}<g class="wishes"></g></g>`;
}
function windowCat(){
  if(!state.nest)return '';
  return state.cat?homeCats().map(catFigure).join(''):sprite('nest',0,549);
}

// 房间只换姿势，不重新加载底图。动作加载完再切换，抚摸或喂食可打断旧动作。
function catMood(c,night){
  if(c.full<=15)return 'sleep';
  if(c.full<=30)return 'rest';
  if(night)return 'sleep';
  if(catNeeds(c).includes('play'))return 'sit';
  return state.now<840?'sit':state.now<930?'rest':'sit';
}
function showWishes(el,c){
  const wishes=el.querySelector('.wishes'),keys=catNeeds(c);
  if(wishes.dataset.keys===keys.join())return;
  wishes.dataset.keys=keys.join();
  wishes.innerHTML=keys.map((key,i)=>`<g transform="translate(${i*16} -27)">
    <path fill="#352c37" d="M1 0h12v1h1v13H9v2H6v-2H0V1h1z"/>
    <path fill="#fff4d6" d="M1 1h12v12H8v2H7v-2H1z"/>${wishMarks[key]}</g>`).join('');
}
function settleCat(el,c){
  el.querySelector('.cat-act')?.remove();
  el.dataset.pose=catMood(c,!!el.closest('.deep'));
  el.busy=false;
}
function catMove(el,c,pose,ms=2000){
  if(!el)return;
  clearTimeout(el.restTimer);
  el.querySelector('.cat-act')?.remove();
  el.busy=true;
  el.dataset.pose=pose;
  el.restTimer=setTimeout(()=>settleCat(el,c),ms);
}
let activeCat=0;
function catAct(){
  if(!state.cat||still()||document.hidden||dialog.open||practiceSave)return;
  const room=document.querySelector(stageOpen()?'#stage.after-hours:not([data-tab]) .room':'#game:not([hidden]) .room');
  if(!room||!room.offsetWidth)return;
  const cats=homeCats(),active=activeCat++%cats.length;
  room.querySelectorAll('.cat').forEach(async el=>{
    const c=cats[el.dataset.cat];
    if(!c||el.busy||c.full<=15||cats.length>1&&+el.dataset.cat!==active)return;
    const night=room.classList.contains('deep'),bored=catNeeds(c).includes('play');
    const choices=c.full<=30?[0,'sleep']:night?[0,'rest','sleep']:[0,1,2,3,'sit','rest','bat',bored?'bat':'sleep'];
    if(c.full>30&&c.bond>=30)choices.push('belly');
    const step=pickOne(choices.filter(x=>x!==el.dataset.pose));
    if(typeof step==='string')return catMove(el,c,step,step==='bat'?2800:4600);
    const [src,frames]=catActs[c.kind][step],art=fetchArt(src);
    await art.wait;
    if(!el.isConnected||!art.img.naturalWidth||el.busy||still()||document.hidden||dialog.open)return;
    const strip=document.createElementNS('http://www.w3.org/2000/svg','image');
    strip.setAttribute('href',src);strip.setAttribute('width',frames*64);strip.setAttribute('height',44);
    strip.setAttribute('y',-12);strip.classList.add('cat-act');
    // 单独裁出一帧，避免房间的 svg 定位样式影响动作。
    const frame=n=>strip.setAttribute('x',-64*n);
    frame(0);catMove(el,c,'strip',frames*240);el.querySelector('.strip-frame').append(strip);
    let n=0;
    const timer=setInterval(()=>{
      if(!strip.isConnected||++n>=frames){clearInterval(timer);return;}
      frame(n);
    },240);
  });
}
setInterval(catAct,11000);

// 透明按钮跟随原来的诊室镜头和夜间横向滚动层。猫碗与猫的触区上下相接。
function placeCat(room=[...document.querySelectorAll('.room')].find(r=>r.offsetWidth)){
  if(!room)return;
  const office=room.closest('#stage'),home=(mobile()&&room.closest('.room-pan>.set'))||office||room.parentElement;
  const cats=homeCats(),figures=room.querySelectorAll('.cat');
  room.parentElement.closest('#stage,main')?.querySelectorAll('.cat-touch').forEach(b=>{
    if(b.parentElement!==home||!cats[b.dataset.index])b.remove();
  });
  if(!figures.length||practiceSave||office&&!office.classList.contains('after-hours'))return;
  syncCats();
  const art=room.querySelector('.things').getBoundingClientRect(),box=home.getBoundingClientRect(),u=art.width/1672,h=art.height/941;
  figures.forEach((el,i)=>{
    const c=cats[i];if(!c)return;
    if(!el.busy)settleCat(el,c);
    showWishes(el,c);
    for(const bowl of [false,true]){
      const cmd=(bowl?'catDish:':'pet:')+i;
      let spot=home.querySelector(`.cat-touch[data-do="${cmd}"]`);
      if(!spot){
        spot=document.createElement('button');spot.type='button';spot.className='cat-touch';
        spot.dataset.do=cmd;spot.dataset.index=i;spot.innerHTML='<span></span>';home.append(spot);
      }
      const label=bowl?c.name+'的猫碗':'摸摸'+c.name;
      spot.setAttribute('aria-label',label);spot.firstChild.textContent=bowl?'猫碗':c.name;
      const line=art.top-box.top+(555-i*12)*h,height=Math.max(44,(bowl?42:105)*h);
      Object.assign(spot.style,{left:art.left-box.left+i*153*u+'px',top:(bowl?line:line-height)+'px',
        width:Math.min(150*u,Math.max(44,(bowl?102:144)*u))+'px',height:height+'px'});
    }
  });
  if(office)queueMicrotask(catHint);
}
addEventListener('resize',()=>placeCat());
// 手机竖屏看不到窗台，左上角放一个按钮，点一下镜头移到窗边，再点回到诊室。晚上的办公室也有。
let atWindow=false;
const peekFace=()=>`<svg viewBox="0 0 30 26" shape-rendering="crispEdges" aria-hidden="true"><path fill="#5b3220" d="M0 0h30v26H0z"/><path fill="#a55f35" d="M1 1h28v24H1z"/><path fill="#8fd0ee" d="M4 4h10v16H4zM16 4h10v16H16z"/><path fill="#f3fbff" d="M6 8h6v2H6zM18 6h5v2h-5z"/><path fill="#6fae5c" d="M4 16h10v4H4zM16 15h10v5H16z"/><path fill="#d99a5b" d="M1 22h28v3H1z"/></svg>${state.cat?catPic(state.cat.kind):''}`;
function drawPeek(){
  const el=$('peek');if(!el)return;
  document.body.classList.toggle('at-window',atWindow);
  const face=atWindow?'‹ 回到诊室':peekFace();if(el.dataset.face!==face){el.dataset.face=face;el.innerHTML=face;}
  el.setAttribute('aria-label',atWindow?'回到诊室':state.cat?'看窗外和'+state.cat.name:'看窗外');
}
function peek(){
  const pan=stageOpen()&&stage.querySelector('.room-pan');
  if(pan){
    if(mobile())pan.scrollTo({left:pan.scrollLeft>40?0:pan.scrollWidth*.63-pan.clientWidth/2,behavior:still()?'auto':'smooth'});
    else{
      const on=stage.classList.toggle('peek-cats');
      stage.querySelector('.peek').setAttribute('aria-label',on?'回到诊室':'看窗外');
      placeCat();
    }
    return play('soft');
  }
  atWindow=!atWindow;drawPeek();play('soft');setTimeout(()=>placeCat(),still()?0:620);
}
const leaveWindow=op=>{
  if(['pet','peek','catDish','catBuy','catFeed','catPlay','catVisit','close'].includes(op))return;
  if(stage.classList.contains('peek-cats')){
    stage.classList.remove('peek-cats');
    stage.querySelector('.peek')?.setAttribute('aria-label','看窗外');
    placeCat();
  }
  if(atWindow){atWindow=false;drawPeek();setTimeout(()=>placeCat(),620);}
};

// 提示只挂在晚间办公室的空闲画面。关闭对话框、放回设备柜时再检查。
let hintTimer;
function catHint(){
  if(document.hidden||practiceSave||!closed()||!stageOpen()||!stage.matches('.after-hours:not([data-tab])')||dialog.open||$('catHint'))return;
  const ui=stage.querySelector('.desk-ui');if(!ui)return;
  syncCats();
  for(const [i,c] of homeCats().entries()){
    const due=catNeeds(c).filter(key=>!c.notified.includes(key));
    if(!due.length)continue;
    const msg=document.createElement('button');
    msg.id='catHint';msg.type='button';msg.dataset.do='catVisit:'+i;
    msg.textContent=c.name+due.map(key=>catWishes[key]).join('，');
    ui.append(msg);c.notified.push(...due);save();
    clearTimeout(hintTimer);
    hintTimer=setTimeout(()=>{msg.remove();catHint();},7000);
    break;
  }
}
document.addEventListener('visibilitychange',catHint);
document.addEventListener('close',catHint,true);
function catVisit(i){
  if(mobile())stage.querySelector('.room-pan')?.scrollTo({left:0,behavior:still()?'auto':'smooth'});
  else if(stage.querySelector('.room')?.getBoundingClientRect().left< -5){
    stage.classList.add('peek-cats');
    stage.querySelector('.peek')?.setAttribute('aria-label','回到诊室');
  }
  placeCat();catDish(i);
}

const catStats=c=>`<span>饱腹 ${c.full}　亲密 ${c.bond}</span>`;
function catDish(i){
  const c=homeCats()[i];if(!c||practiceSave)return;
  syncCats();
  $('catHint')?.remove();
  const foods=catMeals.map(({name,price},n)=>`<div class="portion">
    <b>${name}<small> × ${state.catStock[n]}</small></b>
    <button type="button" class="option" data-do="catBuy:${i}-${n}" ${state.cash<price?'disabled':''}>买 ¥${price}</button>
    <button type="button" class="primary" data-do="catFeed:${i}-${n}" ${!state.catStock[n]||c.full>=100?'disabled':''}>喂食</button>
  </div>`).join('');
  panel(icon('heart')+c.name,`<div class="cat-visit">
    <button class="cat-pet" type="button" data-do="pet:${i}" aria-label="摸摸${c.name}">
      <svg viewBox="${i*153-9} ${376-i*12} 183 222" shape-rendering="crispEdges" aria-hidden="true">${catFigure(c,i)}</svg>
    </button>
    <div><b>${catKinds[c.kind][0]}</b><div class="cat-stats">${catStats(c)}</div>
    <div class="cat-actions">${btn('pet:'+i,'摸摸','option')}${btn('catPlay:'+i,'逗猫','option')}</div></div>
  </div><div class="cat-funds">猫粮 <b>余额 ¥${state.cash}</b></div>${foods}`,'cat-dish');
  const el=dialog.querySelector('.cat');
  showWishes(el,c);
  if(c.full<=15)settleCat(el,c);
}
function careCat(i,pose){
  const c=homeCats()[i];
  syncCats();save();
  for(const el of document.querySelectorAll(`.cat[data-cat="${i}"]`)){
    if(!el.getBoundingClientRect().width)continue;
    showWishes(el,c);
    if(el.dataset.pose!=='eat'||pose==='eat')catMove(el,c,pose,pose==='eat'?2800:2200);
  }
  const hint=$('catHint');
  if(hint?.dataset.do==='catVisit:'+i)hint.remove();
  if(dialog.open&&dialog.matches('.cat-dish'))dialog.querySelector('.cat-stats').innerHTML=catStats(c);
  const stats=document.querySelector(`[data-cat-stats="${i}"]`);
  if(stats)stats.innerHTML=catStats(c);
}
let pets=0;
function pet(i=0){
  const c=homeCats()[i];if(!c||practiceSave)return;
  syncCats();
  const from=[...(dialog.open?dialog:document).querySelectorAll(`[data-do="pet:${i}"]`)].find(el=>el.offsetWidth);
  if(!from)return;
  if(catClock()-c.lastPet>=petGap){
    c.lastPet=catClock();c.bond=Math.min(100,c.bond+10);
  }
  const purr=c.bond>=20||closed()||pets%4;
  pets++;
  play('love');setTimeout(()=>play(purr?'purr':catKinds[c.kind][3]),260);
  careCat(i,c.bond>=30&&(c.bond===30||pets%2)?'belly':c.bond>=10?'rub':'happy');
  if(!document.querySelector('.heart')){
    const r=from.getBoundingClientRect(),img=document.createElement('img');
    img.className='heart';img.src=pixels.heart[0];img.alt='';
    img.style.cssText=`left:${r.left+r.width*.32}px;top:${r.top+r.height*.1}px`;
    (dialog.open?dialog:document.body).append(img);setTimeout(()=>img.remove(),1500);
  }
  const pic=from.querySelector('.cat-pic');
  if(pic){
    pic.src=pixels['cat-'+c.kind+1][0];
    clearTimeout(from.resetPic);from.resetPic=setTimeout(()=>pic.src=pixels['cat-'+c.kind+0][0],1600);
  }
}
function catMeal(op,id){
  const [i,n]=id.split('-').map(Number),c=homeCats()[i],meal=catMeals[n];
  if(!c||!meal||practiceSave||!dialog.open||!dialog.matches('.cat-dish')||!dialog.querySelector(`.cat[data-cat="${i}"]`))return;
  syncCats();
  if(op==='catBuy'){
    if(state.cash<meal.price)return;
    state.cash-=meal.price;state.catStock[n]++;
    // 保持当前的诊室、问诊进度和办公室滚动位置。
    const balance=stageOpen()?stage.querySelector('.desk-bar span b'):document.querySelector('#hud .brand span');
    if(balance)balance.textContent='¥'+state.cash;
    save();catDish(i);play('soft');
  }else{
    if(c.full>=100||!state.catStock[n]||dialog.querySelector('[data-pose="eat"]'))return;
    state.catStock[n]--;c.full=Math.min(100,c.full+meal.fill);c.fedThrough=catClock();
    catDish(i);careCat(i,'eat');play('purr');
  }
}

function catShelf(){
  if(practiceSave)return '';
  syncCats();
  const cats=homeCats(),short=state.cash<nestCost;
  const residents=cats.map((c,i)=>`<article class="cat-resident">${btn('pet:'+i,catPic(c.kind),'option cat-pet','摸摸'+c.name)}
    <div><b>${c.name}</b><p>${catKinds[c.kind][0]} · ${c.from==='adopt'?'领养':'买'}来的</p><small data-cat-stats="${i}">${catStats(c)}</small></div>
    <div class="cat-actions">${btn('catDish:'+i,'猫碗','option')}${btn('renameCat:'+i,'改名字','option')}</div></article>`).join('');
  const body=!state.nest?`<article class="${short?'shut':''}">${icon('heart')}<div><b>窗边猫窝</b><p>在窗台上铺一个软垫。</p></div>${short?'<small>¥'+nestCost+'</small>':btn('nest','购置 ¥'+nestCost,'option')}</article>`
    :residents+(cats.length<2?`<article>${icon('heart')}<div><b>${cats.length?'再养一只':'猫窝还空着'}</b></div>${btn('cats','去看小猫','option')}</article>`:'');
  return `<h3>窗边</h3><div class="shop-list">${body}</div>`;
}
const canGetCat=()=>closed()&&!practiceSave&&state.nest&&homeCats().length<2;
function catShop(){
  const poor=state.cash<adoptCost;
  panel(icon('heart')+'挑一只小猫',`<p>余额 ¥${state.cash}。</p>
  <button type="button" class="option cat-adopt" data-do="pickCat:adopt" ${poor?'disabled':''}><span><b>领养一只</b><small>救助站的小猫，见了面才知道是什么花色。</small></span><b>疫苗驱虫 ¥${adoptCost}</b></button>
  <div class="cat-grid">${Object.entries(catKinds).map(([k,[name,cost,text]])=>`<button type="button" class="option" data-do="pickCat:${k}" ${state.cash<cost?'disabled':''}>${catPic(k)}<b>${name}</b><small>${text}</small><b>¥${cost}</b></button>`).join('')}</div>`,'cat-shop','','office:2');
}
function nameCat(fresh,i){
  const {kind,name,from}=homeCats()[i];
  panel(icon('heart')+(fresh?'小猫到家了':'改名字'),`<div class="cat-meet">${catPic(kind)}<p>${fresh?(from==='adopt'?'救助站送来的是一只':'')+catKinds[kind][0]+'。'+catKinds[kind][2]:catKinds[kind][0]}</p><label for="catName">给它起个名字</label><input id="catName" maxlength="8" autocomplete="off" value="${name}"></div>`,'cat-name',btn('nameCat:'+i,'就叫这个','primary'),'office:2');
  const input=$('catName');input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();attempt('nameCat:'+i);}};
  if(!mobile()){input.focus();input.select();}
}
function catRoute(op,id){
  const i=Number(id||0);
  switch(op){
    case 'pet':pet(i);break;
    case 'peek':peek();break;
    case 'catDish':catDish(i);break;
    case 'catVisit':catVisit(i);break;
    case 'catBuy':case 'catFeed':catMeal(op,id);break;
    case 'catPlay':{
      const c=homeCats()[i];if(!c||practiceSave)break;
      c.lastPlay=catClock();careCat(i,'bat');play(catKinds[c.kind][3]);break;
    }
    case 'nest':
      if(closed()&&!practiceSave&&!state.nest&&state.cash>=nestCost)panel(icon('heart')+'窗边猫窝',`<p>在窗台上铺一个软垫，就可以买或领养小猫了。</p>${payNote(nestCost)}`,'fund',btn('getNest','确认支付 ¥'+nestCost,'primary'),'office:2');break;
    case 'getNest':
      if(closed()&&!practiceSave&&!state.nest&&state.cash>=nestCost){state.cash-=nestCost;state.nest=true;save();career(2);catShop();}break;
    case 'cats':if(canGetCat())catShop();break;
    case 'catAware':
      if(!canGetCat()||!dialog.open||!dialog.matches('.cat-notice'))break;
      state.catAware=true;save();return catRoute('pickCat',id);
    case 'pickCat':{
      const adopt=id==='adopt',kind=catKinds[id],cost=adopt?adoptCost:kind?.[1];
      if(!canGetCat()||!cost||state.cash<cost)break;
      if(!state.catAware){
        panel(icon('heart')+'养猫之前',`<p>${catNotice}</p>`,'cat-notice',btn('catAware:'+id,'知道了','primary'),'cats');break;
      }
      panel(icon('heart')+(adopt?'领养一只小猫':kind[0]),`<div class="cat-meet">${adopt?'':catPic(id)}<p>${adopt?'花色随缘，见了面才知道。':kind[2]}</p></div><p><b>带回家以后就不能换了。</b></p>${payNote(cost)}`,'fund',btn('cats','再看看','text-btn')+btn('getCat:'+id,(adopt?'领养':'带回家')+' ¥'+cost,'primary'),'cats');break;
    }
    case 'getCat':{
      const adopt=id==='adopt',cost=adopt?adoptCost:catKinds[id]?.[1];
      if(!canGetCat()||!cost||state.cash<cost||!dialog.open||!dialog.querySelector(`[data-do="getCat:${id}"]`))break;
      const slot=state.cat?1:0;
      state.cash-=cost;
      const c={kind:adopt?pickOne(Object.keys(catKinds)):id,name:pickOne(catNames.filter(n=>n!==state.cat?.name)),from:adopt?'adopt':'buy',day:state.day};
      state[slot?'catMate':'cat']=c;
      syncCats();save();career(2);nameCat(true,slot);play(catKinds[c.kind][3]);break;
    }
    case 'renameCat':if(homeCats()[i])nameCat(false,i);break;
    case 'nameCat':{
      const c=homeCats()[i],name=$('catName')?.value.replace(/[<>&"'`]/g,'').trim().slice(0,8);
      if(c&&name)c.name=name;
      save();career(2);break;
    }
    default:return false;
  }return true;
}

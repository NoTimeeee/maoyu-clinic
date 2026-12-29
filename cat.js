// 窗边的小猫：先置办猫窝，再买或领养一只。花色定了就不能换，名字可以改。
const nestCost=300,adoptCost=80,catFood=10;
const catKinds={
 tabby:['狸花猫',220,'机灵，爱盯着门口看。','meowLow'],orange:['橘猫',260,'胃口好，见谁都亲。','meow'],
 cow:['奶牛猫',260,'精力旺，半夜爱跑酷。','meow'],black:['黑猫',260,'安静，喜欢待在高处。','meowLow'],
 calico:['三花猫',320,'有主意，心情好才让抱。','meowHigh'],white:['白猫',320,'爱干净，一天舔八遍毛。','meowHigh'],
 blue:['英短蓝猫',680,'圆脸，慢性子，能睡一下午。','meowLow'],ragdoll:['布偶猫',980,'黏人，抱起来就软成一团。','meowHigh']
};
const catNames=['年糕','豆包','芝麻','花卷','汤圆','土豆','可乐','小满','栗子','布丁'];
const catChat=()=>[`窗台上那只猫是你们养的吧？真会挑地方。`,`刚才${state.cat.name}一直盯着我看，看得我都不紧张了。`,'这猫真乖，我在外头等的时候它动都没动。'];
const catPic=(kind,i=0)=>`<img class="cat-pic" src="${pixels['cat-'+kind+i][0]}" alt="">`;

// 三张图轮流显示，夜里睡着。没有猫的时候只有空猫窝，猫窝也没有就什么都不画。
function windowCat(){
  if(!state.nest)return '';
  const bed=sprite('nest',0,549);
  if(!state.cat)return bed;
  const pic=i=>sprite('cat-'+state.cat.kind+i,6,474);
  return bed+`<g class="cat">${[0,1,2].map(i=>`<g class="cat-day cat${i}">${pic(i)}</g>`).join('')}<g class="cat-night">${pic(3)}<text class="pixel" x="50" y="466">z</text><text class="pixel late" x="66" y="450">z</text></g></g>`;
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
function catAct(){
  const cat=[...document.querySelectorAll('.room .cat')].find(el=>el.getBoundingClientRect().width);
  if(!cat||!state.cat||still()||document.hidden||cat.classList.contains('happy')||cat.closest('.room.deep'))return;
  const [src,frames]=pickOne(catActs[state.cat.kind]);
  fetchArt(src).wait.then(()=>{
    if(!cat.isConnected||cat.querySelector('.cat-act')||cat.closest('.room.deep'))return;
    cat.insertAdjacentHTML('beforeend',`<svg class="cat-act" x="6" y="438" width="192" height="132" viewBox="0 0 64 44"><image href="${src}" width="${frames*64}" height="44"/></svg>`);
    const act=cat.lastElementChild,strip=act.firstElementChild;cat.classList.add('acting');
    let n=0;const timer=setInterval(()=>{
      // 摸它的时候马上停下来。
      if(++n>=frames||!cat.isConnected||cat.classList.contains('happy')){clearInterval(timer);act.remove();cat.classList.remove('acting');return;}
      strip.setAttribute('x',-64*n);
    },240);
  });
}
setInterval(catAct,11000);

// 画面铺在最底下，点不到，所以在猫的位置上盖一个透明按钮。
function placeCat(room=[...document.querySelectorAll('.room')].find(r=>r.offsetWidth)){
  // 晚上手机上的办公室能左右拖，按钮放进那一层里跟着走。
  const home=(mobile()&&room?.closest('.room-pan>.set'))||room?.closest('#stage')||room?.parentElement,cat=room?.querySelector('.cat');
  if(!home)return;
  let spot=home.querySelector('#catSpot');
  if(!cat)return spot?.remove();
  document.querySelectorAll('#catSpot').forEach(el=>el!==spot&&el.remove());
  if(!spot){spot=document.createElement('button');spot.type='button';spot.id='catSpot';spot.dataset.do='pet';spot.innerHTML='<span></span>';home.append(spot);}
  spot.setAttribute('aria-label','摸摸'+state.cat.name);spot.firstChild.textContent=state.cat.name;
  // 按底图的 1672×941 换算位置，手机上底图会裁掉一部分。
  const art=room.querySelector('.things').getBoundingClientRect(),box=home.getBoundingClientRect(),u=art.width/1672,h=art.height/941;
  Object.assign(spot.style,{left:art.left-box.left+6*u+'px',top:art.top-box.top+477*h+'px',width:138*u+'px',height:96*h+'px'});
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
  if(pan){pan.scrollTo({left:pan.scrollLeft>40?0:pan.scrollWidth*.63-pan.clientWidth/2,behavior:still()?'auto':'smooth'});return play('soft');}
  atWindow=!atWindow;drawPeek();play('soft');setTimeout(()=>placeCat(),still()?0:620);
}
// 在窗边点了别的事，先回到诊室。
const leaveWindow=op=>{if(atWindow&&op!=='pet'&&op!=='peek'){atWindow=false;drawPeek();setTimeout(()=>placeCat(),620);}};

let petted=0,pets=0;
function pet(){
  if(!state.cat)return;
  const from=document.activeElement?.closest?.('.cat-pet,#catSpot')||[...document.querySelectorAll('.cat-pet,#catSpot')].find(el=>el.offsetWidth);
  if(!from)return;
  const r=from.getBoundingClientRect(),asleep=from.id==='catSpot'&&document.querySelector(stageOpen()?'#stage .room.deep':'#game .room.deep');
  // 平时轻轻一声铃和呼噜，隔几下才叫一声，睡着了不叫。
  play('love');setTimeout(()=>play(asleep||pets++%4?'purr':catKinds[state.cat.kind][3]),260);
  // 一次只飘一颗爱心，连着点也不会叠一堆。
  if(!document.querySelector('.heart')){
    const img=document.createElement('img');img.className='heart';img.src=pixels.heart[0];img.alt='';
    img.style.cssText=`left:${r.left+r.width*.32}px;top:${r.top+r.height*.1}px`;
    // 弹窗在最顶层，爱心要放进弹窗里才看得见。
    (dialog.open?dialog:document.body).append(img);setTimeout(()=>img.remove(),1500);
  }
  // 眯起眼睛享受一会儿。
  clearTimeout(petted);from.classList.add('petted');
  const art=[...document.querySelectorAll('.room .cat')].find(el=>el.getBoundingClientRect().width),pic=from.querySelector('.cat-pic');
  art?.classList.add('happy');if(pic)pic.src=pixels['cat-'+state.cat.kind+1][0];
  petted=setTimeout(()=>{from.classList.remove('petted');art?.classList.remove('happy');if(pic)pic.src=pixels['cat-'+state.cat.kind+0][0];},1600);
}

function catShelf(){
  if(practiceSave)return '';
  const cat=state.cat,short=state.cash<nestCost;
  const body=cat?`<article>${btn('pet',catPic(cat.kind),'option cat-pet','摸摸'+cat.name)}<div><b>${cat.name}</b><p>${catKinds[cat.kind][0]}，${cat.from==='adopt'?'领养':'买'}来的。每天猫粮 ¥${catFood}。</p></div>${btn('renameCat','改名字','option')}</article>`
    :state.nest?`<article>${icon('heart')}<div><b>小猫</b><p>猫窝还空着。可以买一只喜欢的，也可以领养。</p></div>${btn('cats','去看小猫','option')}</article>`
    :`<article class="${short?'shut':''}">${icon('heart')}<div><b>窗边猫窝</b><p>在窗台上铺一个软垫，就可以养一只小猫了。</p></div>${short?'<small>¥'+nestCost+'</small>':btn('nest','购置 ¥'+nestCost,'option')}</article>`;
  return `<h3>窗边</h3><div class="shop-list">${body}</div>`;
}
const canGetCat=()=>closed()&&!practiceSave&&state.nest&&!state.cat;
function catShop(){
  const poor=state.cash<adoptCost;
  panel(icon('heart')+'挑一只小猫',`<p>余额 ¥${state.cash}。小猫到家后每天吃 ¥${catFood} 的猫粮，一直陪着诊所，不能再换。</p>
  <button type="button" class="option cat-adopt" data-do="pickCat:adopt" ${poor?'disabled':''}><span><b>领养一只</b><small>救助站的小猫，见了面才知道是什么花色。</small></span><b>疫苗驱虫 ¥${adoptCost}</b></button>
  <div class="cat-grid">${Object.entries(catKinds).map(([k,[name,cost,text]])=>`<button type="button" class="option" data-do="pickCat:${k}" ${state.cash<cost?'disabled':''}>${catPic(k)}<b>${name}</b><small>${text}</small><b>¥${cost}</b></button>`).join('')}</div>`,'cat-shop','','office:2');
}
function nameCat(fresh){
  const {kind,name,from}=state.cat;
  panel(icon('heart')+(fresh?'小猫到家了':'改名字'),`<div class="cat-meet">${catPic(kind)}<p>${fresh?(from==='adopt'?'救助站送来的是一只':'')+catKinds[kind][0]+'。'+catKinds[kind][2]:catKinds[kind][0]}</p><label for="catName">给它起个名字</label><input id="catName" maxlength="8" autocomplete="off" value="${name}"></div>`,'cat-name',btn('nameCat','就叫这个','primary'),'office:2');
  const input=$('catName');input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();attempt('nameCat');}};
  if(!mobile()){input.focus();input.select();}
}
function catRoute(op,id){
  switch(op){
    case 'pet':pet();break;
    case 'peek':peek();break;
    case 'nest':
      if(closed()&&!practiceSave&&!state.nest&&state.cash>=nestCost)panel(icon('heart')+'窗边猫窝',`<p>在窗台上铺一个软垫，就可以买或领养一只小猫。以后每天的猫粮 ¥${catFood}，在晚上结算时扣。</p>${payNote(nestCost)}`,'fund',btn('getNest','确认支付 ¥'+nestCost,'primary'),'office:2');break;
    case 'getNest':
      if(closed()&&!practiceSave&&!state.nest&&state.cash>=nestCost){state.cash-=nestCost;state.nest=true;save();career(2);catShop();}break;
    case 'cats':if(canGetCat())catShop();break;
    case 'pickCat':{
      const adopt=id==='adopt',kind=catKinds[id],cost=adopt?adoptCost:kind?.[1];
      if(!canGetCat()||!cost||state.cash<cost)break;
      panel(icon('heart')+(adopt?'领养一只小猫':kind[0]),`<div class="cat-meet">${adopt?'':catPic(id)}<p>${adopt?'花色随缘，见了面才知道。':kind[2]}</p></div><p><b>带回家以后就不能换了。</b></p>${payNote(cost)}`,'fund',btn('cats','再看看','text-btn')+btn('getCat:'+id,(adopt?'领养':'带回家')+' ¥'+cost,'primary'),'cats');break;
    }
    case 'getCat':{
      const adopt=id==='adopt',cost=adopt?adoptCost:catKinds[id]?.[1];
      if(!canGetCat()||!cost||state.cash<cost)break;
      state.cash-=cost;
      state.cat={kind:adopt?pickOne(Object.keys(catKinds)):id,name:pickOne(catNames),from:adopt?'adopt':'buy',day:state.day};
      save();career(2);nameCat(true);play(catKinds[state.cat.kind][3]);break;
    }
    case 'renameCat':if(state.cat)nameCat();break;
    case 'nameCat':{
      const name=$('catName')?.value.replace(/[<>&"'`]/g,'').trim().slice(0,8);
      if(state.cat&&name)state.cat.name=name;
      save();career(2);break;
    }
    default:return false;
  }return true;
}

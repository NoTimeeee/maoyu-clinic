// 手册的「病症」「名词解释」和搜索。正文在 illness.js。
let illTab=0,illPick=0,wordTab=0;
const illName=n=>n.replace(/^疑似/,'');
// 按诊断目录分组。精神障碍另有「精神诊断」，不在这里重复。
const illGroups=dxGroups.map(g=>[g[0],g[2].filter(n=>illness[n])]).filter(g=>g[1].length);
const illOpen=(i,j)=>availableDx(illGroups[i][1][j]),illTabOpen=i=>illGroups[i][1].some((_,j)=>illOpen(i,j));
const illLabels=['概述','临床表现','诊断要点','鉴别诊断','治疗原则','转诊指征'];
function showIlls(){
  if(!illGroups[illTab]||!illTabOpen(illTab))illTab=Math.max(0,illGroups.findIndex((_,i)=>illTabOpen(i)));
  const list=illGroups[illTab][1];
  if(!list[illPick]||!illOpen(illTab,illPick))illPick=Math.max(0,list.findIndex((_,j)=>illOpen(illTab,j)));
  const name=list[illPick],mark=markRead(dialog.querySelector('.lab-guide[data-tab^=ill] .guide-card'));
  const top=dialog.querySelector('.guide-list')?.scrollTop||0,left=dialog.querySelector('.guide-list')?.scrollLeft||0,same=dialog.querySelector('.lab-guide')?.dataset.tab==='ill'+illTab;
  panel(icon('book')+'手册',`${bookTabs(4)}<nav class="range-tabs" aria-label="病症分类">${illGroups.map(([n],i)=>!illTabOpen(i)?'':`<button type="button" data-do="illTab:${i}" aria-pressed="${i===illTab}">${n}</button>`).join('')}</nav>
    <div class="lab-guide" data-tab="ill${illTab}"><div class="guide-list">${list.map((n,i)=>!illOpen(illTab,i)?'':`<button type="button" data-do="illPick:${i}" aria-pressed="${i===illPick}">${illName(n)}</button>`).join('')}</div>
    <article class="guide-card"><h3>${illName(name)}</h3>${illness[name].map((t,i)=>`<h4>${illLabels[i]}</h4><p>${t}</p>`).join('')}</article></div>`,
    'book-modal range-book','<small>仅供游戏学习，真实情况请咨询医生。</small>',bookFrom||'close');
  const menu=dialog.querySelector('.guide-list');
  if(same){menu.scrollTop=top;menu.scrollLeft=left;}
  menu.querySelector('[aria-pressed=true]').scrollIntoView({block:'nearest',inline:'nearest'});
  returnRead(dialog.querySelector('.guide-card'),mark);
}
function showWords(){
  const [,list]=wordGuide[wordTab]||wordGuide[wordTab=0];
  panel(icon('book')+'手册',`${bookTabs(5)}<nav class="range-tabs" aria-label="名词分类">${wordGuide.map(([n],i)=>`<button type="button" data-do="words:${i}" aria-pressed="${i===wordTab}">${n}</button>`).join('')}</nav>
    <div class="word-book">${list.map(([w,t])=>`<section class="word"><b>${w}</b><p>${t}</p></section>`).join('')}</div>`,
    'book-modal range-book','<small>仅供游戏学习，真实情况请咨询医生。</small>',bookFrom||'close');
}

/* 搜索：框一直在手册上方，只列已经开放的内容，名词解释全部可查。结果就在当前页显示，清空后回到原来的内容。每条：[类别, 名称, 内容, 打开的位置] */
let findText='',keepFind=false;
const findBar=()=>{
  if(!keepFind)findText='';keepFind=false;
  return `<div class="search book-find"><input id="findBox" type="search" maxlength="30" value="${findText.replace(/[&"<]/g,c=>`&#${c.charCodeAt()};`)}" placeholder="搜索病症、症状、名词、药品、检查…" aria-label="搜索手册"><span id="findCount"></span></div><div class="find-list" id="findList" hidden></div>`;
};
const plain=t=>String(t||'').replace(/\|/g,' ').replace(/<[^>]*>/g,'');
function findRows(){
  const rows=[];
  illGroups.forEach(([,list],i)=>list.forEach((n,j)=>illOpen(i,j)&&rows.push(['病症',illName(n),illness[n].join(' '),`ill-${i}-${j}`])));
  if(known(2))dsmGuide.forEach(([,,list],i)=>list.forEach((r,j)=>{
    if(!dsmOpen(i,j))return;
    rows.push([i?'精神诊断':'面谈方法',r[0],[...(dsmIntro[r[0]]||[]),...r.slice(2),...(dsmPoints[r[0]]||[]).slice(1),r[1]].filter(x=>typeof x==='string').join(' '),`dsm-${i}-${j}`]);
    (dsmWords[r[0]]||[]).forEach(([w,t],k)=>i&&rows.push([r[0],w,t,`dsm-${i}-${j}-${k}`]));
  }));
  wordGuide.forEach(([,list],i)=>list.forEach(([w,t],j)=>rows.push(['名词',w,t,`word-${i}-${j}`])));
  drugs.filter(availableDrug).forEach(d=>rows.push(['药品',d.cn,[d.use,d.type,d.guide,d.risk,d.en].join(' '),'drug-'+d.id]));
  labTabs.forEach((_,i)=>guideRows(i).forEach(([id,name,text],k)=>rows.push(['检查',name,text.join(' '),`lab-${i}-${k}`])));
  indicatorGroups.forEach((_,i)=>rangeOpen(i)&&rangeRows(i).forEach(r=>rows.push(['指标',r[0],r[1]+'　'+r[2],'range-'+i])));
  return rows.map(r=>[...r,r[1].toLowerCase(),plain(r[2]).toLowerCase()]);
}
// 平时的说法对应的术语，正文用的是术语。
const sameWords={拉肚子:'腹泻',发烧:'发热',没兴趣:'兴趣减退',心慌:'心悸',喘不上气:'气促',喘:'气促',流鼻涕:'鼻涕',睡不着:'入睡困难',打呼噜:'打鼾',打呼:'打鼾',肚子疼:'腹痛',肚子痛:'腹痛',胃疼:'上腹痛',胃痛:'上腹痛',嗓子疼:'咽痛',喉咙痛:'咽痛',喉咙疼:'咽痛',头疼:'头痛',腰疼:'腰痛',胸口疼:'胸痛',胸口痛:'胸痛',关节疼:'关节疼痛',拉血:'便血',耳屎:'耵聍',针眼:'麦粒肿',中风:'卒中',宫外孕:'异位妊娠',没力气:'乏力',没劲:'乏力',出汗多:'多汗',反胃:'恶心',吐:'呕吐',痒:'瘙痒',抽筋:'抽搐',骨裂:'骨折',耳石症:'位置性眩晕',高血糖:'血糖升高',鼻炎:'鼻炎'};
// 名称对上的排前面，其次是内容里提到的。几个词用空格隔开时要都有。
function findIn(text){
  const words=text.trim().toLowerCase().split(/\s+/).filter(Boolean).map(w=>[...new Set([w,sameWords[w]||w])]);if(!words.length)return [];
  return findRows().map(r=>{
    const [,,,,name,body]=r;
    if(!words.every(ws=>ws.some(w=>name.includes(w)||body.includes(w))))return null;
    return [words.length===1&&words[0].includes(name)?0:words.every(ws=>ws.some(w=>name.includes(w)))?1:words.some(ws=>ws.some(w=>name.includes(w)))?2:3,r,words.flat()];
  }).filter(Boolean).sort((a,b)=>a[0]-b[0]);
}
function snippet(text,words){
  const t=plain(text),at=words.map(w=>t.toLowerCase().indexOf(w)).filter(i=>i>=0)[0]??0,from=at<34?0:at-16;
  return (from?'…':'')+t.slice(from,from+76)+(t.length>from+76?'…':'');
}
function updateFind(){
  const on=!!findText.trim(),found=on?findIn(findText):[],list=$('findList');
  dialog.querySelector('.inner').classList.toggle('finding',on);list.hidden=!on;
  $('findCount').textContent=on?found.length+' 条':'';
  list.innerHTML=found.slice(0,80).map(([,r,words])=>`<button type="button" data-do="findGo:${r[3]}"><em>${r[0]}</em><b>${r[1]}</b><span>${snippet(r[2],words)}</span></button>`).join('')||(on?'<p>未检索到相关条目。</p>':'');
  list.scrollTop=0;
}
document.addEventListener('input',e=>{if(e.target.id==='findBox'){findText=e.target.value;updateFind();}});
document.addEventListener('focusin',e=>{if(e.target.id==='findBox'&&findText.trim()&&$('findList').hidden)updateFind();});
// 打开一条结果。搜索词留在框里，点一下框就回到刚才的结果。
function openFound(id){
  const [kind,a,b,c]=id.split('-');keepFind=true;
  const mark=(box,k)=>{const el=dialog.querySelectorAll(box+' .word')[k];el?.scrollIntoView({block:'center'});el?.classList.add('found');};
  if(kind==='ill'){illTab=+a;illPick=+b;showIlls();}
  else if(kind==='word'){wordTab=+a;showWords();mark('.word-book',+b);}
  else if(kind==='dsm'){dsmTab=+a;dsmPick=+b;showDsm();if(c!=null)mark('.dsm',+c);}
  else if(kind==='range'){rangeTab=+a;showRanges();}
  else if(kind==='lab'){guideTab=+a;guidePick=guideRows(+a)[+b]?.[0]||'';showLabGuide();}
  else{selected=id.slice(5);filter=-1;query='';showBook();}
  keepFind=false;
}

// 升级画面：科目升级时记进 state.ups，看完复盘点「下一位」或结算后点「经营诊所」时放出来。考试通过也用同一个彩头。
// 每科这一级新开放的内容，按病例和诊断开放的等级算，不受当天候诊名单影响。
function levelNews(i,lv,before){
  const now=openNow(),fresh=k=>now[k].filter(x=>!before[k].includes(x));
  return {dx:diagnoses.filter(n=>dxTrack.get(n)===i&&dxLevel.get(n)===lv&&(gearDx[n]==null||owns(gearDx[n]))),lab:fresh(1),scale:fresh(2)};
}
const news=(img,name,list)=>list.length?`<section class="news-row">${icon(img)}<div><b>${name}</b><p>${list.map(x=>`<span>${x}</span>`).join('')}</p></div></section>`:'';
// 光芒、彩纸和徽章。彩纸的位置按编号排，不用随机数，重画时不会跳。
function cheerTop(img,title,sub){
  const paper=['#f3c04c','#e4556a','#5ab09a','#7ba3c9','#fff4cf'];
  return `<div class="cheer-top"><div class="rays" aria-hidden="true"></div><div class="bits" aria-hidden="true">${Array.from({length:26},(_,i)=>`<i style="left:${(i*37)%100}%;background:${paper[i%5]};animation-delay:${((i*29)%90)/100}s;animation-duration:${1.7+(i%5)*.22}s"></i>`).join('')}</div>
    <div class="badge">${icon(img)}</div><h3>${title}</h3><p>${sub}</p></div>`;
}
function showLevelUp(next){
  const {track:i,lv,dx,lab,scale,fame}=state.ups[0],t=tracks[i],to=xpSteps(i)[lv];
  const hides=lv===4&&Object.keys(hidden).some(id=>trackOf(+id)===i);
  const changes=[`这一科每例诊费 +¥${levelPay[lv]-levelPay[lv-1]}`,'这一科的患者更多',...(lv===3?['检查报告只写结果，要自己判断']:[]),...(hides?['有的患者不会一次说全，要顺着话追问']:[])];
  panel(icon('star')+'科目升级',`${cheerTop(t.icon,t.name,`<span class="lv-old">${lv-1} 级</span><i>›</i><span class="lv-new">${lv} 级</span>`)}
    <div class="xp cheer-xp"><i><b style="width:${to?Math.round(100*xpOf(i)/to):100}%"></b></i><small>${to?`经验 ${xpOf(i)} / ${to}`:`经验 ${xpOf(i)}，已精通`}${fame?`　声望 +${fame}`:''}</small></div>
    <div class="news">${news('folder','新诊断',dx)}${news('lab','新检查',lab)}${news('ask','新量表',scale)}${news('people','看诊的变化',changes)}${lv===topLevel?news('heart','已经精通',['这一科的病症全部开放']):''}</div>
    ${state.cat&&!practiceSave?`<div class="cheer-cat">${catPic(state.cat.kind,1)}<span>${state.cat.name}也替你高兴。</span></div>`:''}`,'cheer','<span></span>'+btn('cheered:'+next,'继续 ›','primary'));
  dialog.querySelector('.exit')?.remove();
  play('fanfare');
  // 新内容一条一条弹出来，每条响一声。
  if(!still())dialog.querySelectorAll('.news-row').forEach((el,k)=>{el.style.animationDelay=.7+k*.22+'s';setTimeout(()=>el.isConnected&&play('tick'),700+k*220);});
}
const cheerDue=(op,id)=>!!state.ups?.length&&(op==='next'&&state.phase==='result'||op==='career'&&id===undefined&&closed());

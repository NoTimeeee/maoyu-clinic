// 科目考试：课程上完后抽三道例题，诊断和处置都答对才能付费入门。没考过可以换题再考。
let paper=null;
const planText=x=>x==='urgent'?'呼叫 120':planName(x);
function startExam(i){
  // 上一张卷子的题尽量不重复。
  const old=paper?.track===i?paper.qs.map(q=>q.id):[];
  const ids=shuffle(tracks[i].ids).sort((a,b)=>old.includes(a)-old.includes(b)).slice(0,3);
  paper={track:i,at:0,qs:shuffle(ids).map(id=>{
    const c=cases[id],right=c.tx[0],known=new Set([...c.tx,...(remedies[c.dx[0]]||[]).map(x=>x==='120'?'urgent':x)]);
    const drugsHere=shuffle(drugs.filter(d=>drugTracks(d).includes(i)||['paracetamol-for-adults','ibuprofen-for-adults','amoxicillin'].includes(d.id)).map(d=>d.id)).filter(x=>!known.has(x));
    const soft=['care','review'],plans=[...(right==='urgent'?[pickOne(soft)]:known.has('urgent')?[]:['urgent']),...(soft.some(x=>known.has(x))||right==='urgent'?[]:['care'])];
    return {id,dx:shuffle(c.dx),tx:shuffle([right,...plans,...drugsHere].slice(0,4)),pickDx:null,pickTx:null};
  })};
  showExam();
}
const answered=q=>[q.pickDx===cases[q.id].dx[0],cases[q.id].tx.includes(q.pickTx)];
function showExam(){
  const {track:i,at,qs}=paper,q=qs[at],c=cases[q.id],a=actions(c),[name,sex,age]=baseOf(q.id);
  const facts=[...c.ask.map(([x,y])=>[x,y]),...(c.more||[]).filter(m=>m[4]).map(m=>[m[1],m[2]]),['既往病历',c.history],a[4],a[5],a[6],a[7]];
  panel(icon('pen')+tracks[i].name+' · 入科考试',`<div class="lesson-index">选出诊断和处置<b>${at+1} / ${qs.length}</b></div>
   <div class="exam-case"><h3>${name}　${sex}　${age} 岁</h3><blockquote>${c.say}</blockquote><dl>${facts.map(([x,y])=>`<dt>${x}</dt><dd>${y}</dd>`).join('')}</dl></div>
   <h3>诊断</h3><div class="exam-pick">${q.dx.map((n,j)=>btn('examDx:'+j,n,'option '+(q.pickDx===n?'picked':''))).join('')}</div>
   <h3>处置</h3><div class="exam-pick">${q.tx.map((x,j)=>btn('examTx:'+j,planText(x),'option '+(q.pickTx===x?'picked':''))).join('')}</div>`,'lesson exam',
   `<small>虚构病例，仅供游戏学习</small><button type="button" class="primary" data-do="examNext" ${q.pickDx&&q.pickTx?'':'disabled'}>${at===qs.length-1?'交卷':'下一题 ›'}</button>`,'office:1');
}
function examResult(){
  const {track:i,qs}=paper,score=qs.filter(q=>answered(q).every(Boolean)).length,pass=score===qs.length;
  if(pass&&!paper.paid&&canStudy(i)){paper.paid=true;const before=openNow();state.cash-=fees[i];state.unlocked.push(i);paper.opened=openedText(before);save();}
  const list=qs.map(q=>{const c=cases[q.id],[d,t]=answered(q);return `<article class="exam-mark ${d&&t?'ok':''}"><b>${d&&t?'✓':'✗'}　${baseOf(q.id)[0]}　${c.dx[0]}</b>
    ${d?'':`<p>你选的诊断：${q.pickDx}</p>`}${t?'':`<p>你选的处置：${planText(q.pickTx)}　可选：${c.tx.map(planText).join('、')}</p>`}<p>${c.why}</p></article>`;}).join('');
  panel(icon(pass?'star':'pen')+(pass?'考试通过':'这次没过'),`<h3>${tracks[i].name}　${score} / ${qs.length}</h3>${pass?`<p>已付学费 ¥${fees[i]}，余额 ¥${state.cash}。这一科的患者会开始来诊。</p>${paper.opened||''}<p>新药品　${drugs.filter(d=>drugTracks(d).includes(i)).map(d=>d.cn).join('、')||'沿用已有药品'}</p>`:''}${list}`,'lesson exam',
    pass?btn('office:0','看看明天的门诊','primary'):btn('lesson:'+i,'回去看课','text-btn')+btn('examAgain','再考一次','primary'),pass?'office:0':'office:1');
  dialog.querySelector('.inner').scrollTop=0;
}
function examRoute(op,id){
  if(!/^exam/.test(op))return false;
  if(!paper||paper.paid||!canStudy(paper.track))return true;
  const q=paper.qs[paper.at];
  if(op==='examDx'){q.pickDx=q.dx[+id];showExam();}
  if(op==='examTx'){q.pickTx=q.tx[+id];showExam();}
  if(op==='examNext'&&q.pickDx&&q.pickTx){if(++paper.at<paper.qs.length){showExam();dialog.querySelector('.inner').scrollTop=0;}else{paper.at--;examResult();}}
  if(op==='examAgain')startExam(paper.track);
  return true;
}

/* 精神科的附加分：量表一次算对、类型标注正确，多得一点经验。 */
function specRight(v,c){return c.spec!=null&&v.spec===c.spec&&v.label===c.dx[0];}
const cleanSheets=v=>Object.values(v.sheets||{}).filter(r=>r.total!=null&&r.tries===1).length;
const bonusOf=(v,c)=>(specRight(v,c)?4:0)+Math.min(4,2*cleanSheets(v));
function specReview(h,c){
  const list=dxSpecs[c.dx[0]];if(c.spec==null||!list)return '';
  const mine=h.v.spec!=null&&renameDx(h.v.label)===c.dx[0]?list[h.v.spec]:'未填写';
  return `<p><b>类型与标注　</b>${list[c.spec]}（你的记录：${mine}${specRight({...h.v,label:renameDx(h.v.label)},c)?'，经验 +4':''}）</p>`;
}
function scaleReview(h){
  const done=Object.entries(h.v.sheets||{}).filter(([,r])=>r.total!=null);
  return done.length?`<p><b>量表　</b>${done.map(([id,r])=>`${psyScales[id].name} ${r.total} 分，${psyScales[id].bands[r.band][2]}`).join('　')}</p>`:'';
}
function specPicker(v){
  const list=dxSpecs[v.label];
  return list&&v.locked?`<div class="spec-pick"><b>类型与标注</b><small>可选，填对多得经验</small><div>${list.map((t,i)=>btn('spec:'+i,t,'option '+(v.spec===i?'picked':''))).join('')}</div></div>`:'';
}

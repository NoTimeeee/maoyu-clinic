// 视力：每位患者按年龄和职业各不相同，抽好后存在 mods.eyes，病历、报告、台词和复盘都从这里取。
// r、l 是平时最好的视力。g 为真时有近视和眼镜，br、bl 是裸眼。old 是晶状体混浊。
// 与眼病无关的差别不超过一行（0.1），差两行以上才算视力下降。
const deskJob=/学生|研究生|老师|教师|园长|程序|客服|备考|会计|出纳|文员|设计|主播|实习|化验|代练|网管|打字|文印|公务|职员|编辑|护士|医生|药/;
const hasEyeTest=c=>/眼/.test(c.main)||c.tests.some(([n])=>/视力/.test(n));
function dealEyes(id,person,main){
  const c=cases[id];
  if(!/眼/.test(main||'')&&!hasEyeTest(c))return null;
  const age=c.child?c.childAge??baseOf(id)[2]:person[2],desk=deskJob.test(person[3]||'');
  const roll=(...t)=>{let n=Math.random();for(const [v,p] of t)if((n-=p)<0)return v;return t[0][0];};
  // 两眼相同或差一行。
  const pair=(best,low)=>{const other=Math.random()<.5?best:Math.max(low,best-1);return Math.random()<.5?[best,other]:[other,best];};
  const text=n=>(n/10).toFixed(1);
  // 上学的孩子，学校筛查都在 5.0 以上。
  if(c.child){const [r,l]=pair(roll([50,.45],[51,.4],[52,.15]),50);return {r:text(r),l:text(l)};}
  const near=id!==85&&Math.random()<(age<40?(desk?.72:.42):age<60?(desk?.5:.28):.1);
  const best=age<40?roll([50,.55],[51,.3],[49,.15]):age<60?roll([50,.5],[49,.35],[51,.15]):age<70?roll([49,.4],[48,.35],[50,.15],[47,.1]):roll([47,.35],[48,.35],[46,.2],[49,.1]);
  const [r,l]=pair(near?best:age<40&&Math.random()<.2?52:best,near||age>=60?45:49),eyes={r:text(r),l:text(l)};
  if(near){const [a,b]=pair(41+Math.floor(Math.random()*7),40);Object.assign(eyes,{g:true,br:text(a),bl:text(b)});}
  if(age>=60&&Math.min(r,l)<=48)eyes.old=true;
  return eyes;
}
const sightRows=e=>e.g?[`右眼|裸眼 ${e.br}，戴镜 ${e.r}`,`左眼|裸眼 ${e.bl}，戴镜 ${e.l}`,'去年体检|戴镜视力相同']:[`右眼|${e.r}`,`左眼|${e.l}`,'去年体检|相同'];
const sightNote=e=>(e.g?'戴镜视力':'双眼视力')+'和去年体检时一样。'+(e.old?'视力稍低与晶状体混浊有关。':'');
// 旧存档里没抽过视力的人用这一组。
const plainEyes={r:'5.0',l:'4.9'};
function wearEyes(c,e){
  c.eyes=e;
  const id=c.source;
  if(c.child){
    c.tests.forEach(([n],i)=>{if(/视力/.test(n)&&!c.reportPatch?.[i])c.reportPatch={...c.reportPatch,[i]:reports[id][i].map(r=>r.replace(/^(右眼|左眼)(视力)?\|.*/,(_,a,b='')=>`${a}${b}|${a==='右眼'?e.r:e.l}`))};});
    return c;
  }
  const i=c.tests.findIndex(([n])=>n==='视力检查');
  if(i>=0){
    c.reportPatch={...c.reportPatch,[i]:[e.g?'视力表 · 裸眼与戴镜':'视力表',...sightRows(e)]};
    c.tests=c.tests.map((t,j)=>j===i?[t[0],sightNote(e)]:t);
  }
  if(id===84)c.examRows=(c.examRows||examRows[id]).map(r=>r.startsWith('视力|')?`视力|${e.g?'戴镜，':''}右 ${e.r}，左 ${e.l}`:r);
  if(id===57&&e.g)c.ask=c.ask.map(([q,a])=>[q,a.replace(/(不戴隐形[^。，]*)[。，]/,'$1。我近视，有一副框架眼镜。')]);
  if(e.g&&!/近视/.test(c.history))c.history+='近视，有框架眼镜。';
  if(e.old&&!/白内障/.test(c.history))c.history+='双眼晶状体轻度混浊，眼科随访。';
  return c;
}

// 报告里的图：心电图按像素画出来，其他的用六格图。
// 图只画看得到的东西，不写结论。
const pixelArt={};
function pixelPicture(key,w,h,paint){
  if(pixelArt[key])return pixelArt[key];
  const cv=document.createElement('canvas');cv.width=w;cv.height=h;
  const g=cv.getContext('2d');
  // 固定的随机数，同一张图每次打开都一样。
  let seed=[...key].reduce((a,ch)=>(a*31+ch.charCodeAt(0))>>>0,7);
  paint(g,()=>(seed=(seed*1664525+1013904223)>>>0)/4294967296,w,h);
  return pixelArt[key]=cv.toDataURL();
}
const artFigure=(src,name,cls='')=>`<figure class="chart-art ${cls}"><img src="${src}" alt="${name}"><figcaption>${name}</figcaption></figure>`;

/* 心电图：走纸 25 mm/s，一小格 0.04 秒。x 每像素 0.02 秒，y 每像素 0.05 mV。 */
function ecgPicture(kind,rate){
  const w=300,h=74;
  return pixelPicture(['ecg',kind,rate].join('-'),w,h,(g,rnd)=>{
    g.fillStyle='#fff3ea';g.fillRect(0,0,w,h);
    // 细线一小格（1 mm），粗线一大格（5 mm）。
    for(const main of [false,true]){
      g.fillStyle=main?'#f2b9a6':'#fce8de';
      for(let x=0;x<w;x+=2)if(!(x%10)===main)g.fillRect(x,0,1,h);
      for(let y=0;y<h;y+=2)if((y%10===8)===main)g.fillRect(0,y,w,1);
    }
    const base=48,low=kind.startsWith('lowk'),flat=kind==='flat',bump=(t,at,width,size)=>size*Math.exp(-(((t-at)/width)**2)),beats=[];
    for(let t=.18;t<w*.02+1;){beats.push(t);t+=kind==='af'?60/rate*(.62+rnd()*.85):60/rate;}
    // 室性早搏：第五个波提前出现，前面没有 P 波，QRS 宽大，后面有一段停顿。
    const early=kind==='lowkpvc'?beats[4]-=60/rate*.32:null;
    // 房室传导阻滞：P 波按自己的节奏走，和 QRS 波无关。
    const waves=[];if(kind==='block')for(let t=.05;t<w*.02+1;t+=60/84)waves.push(t);
    let last=null;g.fillStyle='#2b2433';
    for(let x=16;x<w;x++){
      const t=x*.02;let mv=0;
      for(const r of beats){
        const d=t-r;if(d<-.4||d>.7)continue;
        if(r===early){mv+=bump(d,.02,.045,1.25)-bump(d,.12,.04,.35)-bump(d,.3,.07,.3);continue;}
        const st=kind==='st',long=Math.min(1,Math.sqrt(60/rate));
        if(!['af','block'].includes(kind))mv+=bump(d,-.16,.026,.14);
        mv+=bump(d,-.03,.012,st?-.2:-.09)+bump(d,0,.013,st?.75:1.05)+bump(d,.035,.013,st?-.05:-.24);
        mv+=bump(d,.27*long,.05,st?.42:low||flat?.05:.27);if(low)mv+=bump(d,.4*long,.05,.17)-.05*bump(d,.16,.06,1);
        if(st&&d>.03&&d<.3)mv+=.34*Math.min(1,(d-.03)/.03)*Math.min(1,(.3-d)/.08);
      }
      for(const q of waves)if(Math.abs(t-q)<.2)mv+=bump(t-q,0,.026,.14);
      if(kind==='af')mv+=.045*Math.sin(t*38+Math.sin(t*9)*2)+.03*Math.sin(t*61);
      if(kind==='noise')mv+=(rnd()-.5)*.75+.3*Math.sin(t*2.4);
      const y=Math.max(2,Math.min(h-3,Math.round(base-mv*20)));
      const from=last==null?y:last;g.fillRect(x,Math.min(from,y),1,Math.abs(from-y)+2);last=y;
    }
    // 定标方波：1 mV，高 10 小格
    g.fillStyle='#2b2433';g.fillRect(0,base,3,1);g.fillRect(2,base-20,1,21);g.fillRect(2,base-20,11,1);g.fillRect(12,base-20,1,21);g.fillRect(12,base,4,1);
  });
}
// 片子、超声、皮疹、口腔、眼耳和镜下视野，用 procedures.js 里登记的六格图。
const cellFigure=(id,name,cls='')=>`<figure class="chart-art cell ${cls}">${scenePic(id)}<figcaption>${name}</figcaption></figure>`;
// 查体结果写得和画面一致才配图。
const lookCells=[
 [/银白色厚鳞屑/,'x1','肘部皮肤'],[/丘疹、水疱、结痂/,'x2','躯干皮肤'],[/玫瑰红色斑丘疹/,'x3','躯干皮肤'],[/弥漫细小红疹/,'x4','躯干皮肤'],[/双下肢\|对称紫红色丘疹/,'x5','双侧小腿与脚踝'],[/手背与手指\|暗红色肿胀斑/,'x6','手背与手指'],
 [/风团/,'k1','躯干皮肤'],[/双手背、肘窝/,'k2','手背皮肤'],[/环形，边缘隆起/,'k3','皮损特写'],[/右侧带状/,'k4','右侧躯干皮肤'],[/细线状隧道/,'k5','指缝皮肤'],[/领圈状鳞屑/,'k6','躯干皮肤'],
 [/灰白色膜/,'t3','咽部'],[/脓性渗出/,'t2','咽部'],[/咽部\|充血/,'t1','咽部'],[/溃疡\|2 处/,'t4','下唇内侧那一处'],[/草莓舌/,'t5','口唇与舌'],[/手足臀\|/,'t6','手掌'],
 [/分泌物\|黄色、黏稠/,'e1','右眼'],[/上睑缘\|红肿/,'e2','左眼上睑'],[/右侧鼓膜\|充血/,'e5','耳镜　右耳'],[/右外耳道\|.*耵聍/,'e6','耳镜　右耳']
];
const testCells=[
 [/超声/,/输尿管上段\|强回声/,'w1','右肾与上段输尿管'],[/超声/,/细密光点/,'w2','左侧卵巢'],[/超声/,/蒂部增粗/,'w3','左侧附件区'],
 [/裂隙灯/,/右眼角膜\|.*颗粒/,'e3','裂隙灯　右眼'],[/裂隙灯/,/右眼角膜\|雾状/,'e4','裂隙灯　右眼'],
 [/皮屑/,/菌丝\|阳性/,'g1','镜下视野'],[/皮屑/,/虫卵\|阳性/,'g2','镜下视野'],[/分泌物/,/假菌丝\|阳性/,'g3','镜下视野'],[/尿常规/,/白细胞\|3\+/,'g4','尿沉渣　镜下视野'],[/血涂片/,/异型淋巴细胞\|.*↑/,'g6','血涂片　镜下视野'],
 [/超声/,/前列腺体积/,'u2','经腹部　膀胱与前列腺'],[/超声/,/同心圆/,'u3','右上腹'],[/超声/,/腘静脉\|.*压不瘪/,'u4','左腘窝　横切面'],[/超声/,/右冈上肌腱\|连续性中断/,'u5','右肩　冈上肌腱'],
 [/腹部与盆腔超声/,/^肝胆胰脾\|未见明显异常,双肾\|无积水,腹盆腔\|未见游离液体$/,'u1','右上腹　肝与右肾'],
 [/膝 X/,/间隙\|变窄/,'o1','双膝正位'],[/腕部 X/,/背侧移位/,'o2','右腕侧位'],[/腰椎 X/,/楔形变/,'o3','腰椎侧位'],[/肩 X/,/连续/,'o4','右肩正位']
];
// 疼痛部位的片子没有异常时，按主诉的部位配。
const boneCells=[[/踝/,'o5','踝关节正位'],[/肩/,'o4','肩关节正位'],[/手麻|手腕/,'o6','手腕正位']];
// 按报告文字决定心电图画哪一种、多快。
const stUp=text=>/抬高/.test(text)&&!/(无|未见|没有)[^,，。；|]*抬高/.test(text);
const ecgOf=text=>[stUp(text)?'st':/绝对不齐|心房颤动|房颤/.test(text)?'af':/无固定关系/.test(text)?'block':/U 波\|明显/.test(text)?(/室性早搏/.test(text)?'lowkpvc':'lowk'):/T 波\|?低平/.test(text)?'flat':'sinus',+(text.match(/(?:^|,)心室?率\|(\d+)/)?.[1]||current().v[1])];
// 片子和镜下用哪一格：[格子, 说明, 是不是胸片]
function filmOf(name,text){
  const c=current();
  if(/胸部 X/.test(name))return ['c'+(/气胸线/.test(text)?4:/右上肺\|斑片/.test(text)?3:/斑片/.test(text)?2:/透亮|过度充气/.test(text)?5:c.child?6:1),'后前位　R 为患者右侧',true];
  // 妇产与泌尿的患者做常规超声，画面给到盆腔或肾脏。
  if(/腹部与盆腔超声/.test(name)&&c.track===7&&!c.tests.some(t=>/超声/.test(t[0]))&&!/(妊娠|怀孕|孕) ?\d+ ?周/.test(JSON.stringify(c))&&/双肾\|无积水,腹盆腔\|未见游离液体/.test(text))return patient()[1]==='女'?['w4','盆腔　膀胱、子宫与卵巢']:['w5','右肾　长轴'];
  const shot=testCells.find(([test,want])=>test.test(name)&&want.test(text));
  if(shot)return [shot[2],shot[3]];
  const bone=/疼痛部位/.test(name)&&/骨皮质\|连续/.test(text)&&!/肿胀|变窄/.test(text)&&boneCells.find(([test])=>test.test(c.main));
  return bone?[bone[1],bone[2]]:null;
}
// 哪份报告配哪张图。
function chartArt(k,rows){
  const c=current(),text=rows.join(),name=k>=6&&k<200?testName(k):'';
  if(k===5){
    const look=lookCells.find(([test])=>test.test(text));
    return look?cellFigure(look[1],look[2]):'';
  }
  if(/心电图/.test(name)&&!/既往|动态/.test(name)){
    const [kind,rate]=ecgOf(text);
    return artFigure(ecgPicture(kind,rate),'Ⅱ 导联示意图　25 mm/s　10 mm/mV','ecg')+tipOnce('ecg','看心电图','先看快慢，再看间距齐不齐，每个波前面有没有小小的 P 波，最后看 ST 段有没有抬高。');
  }
  const film=filmOf(name,text);
  return film?cellFigure(film[0],film[1],'film')+(film[2]?tipOnce('film','看胸片','先看两侧肺野一样不一样黑，再看心影大小和膈肌的位置。片子的左边是患者的右边。'):''):'';
}

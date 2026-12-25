// 报告里的图：心电图、胸片、膝关节片和皮疹特写。全部按像素画出来，不用外部图片。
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
    for(let x=0;x<w;x+=2){g.fillStyle=x%10?'#fbdfd2':'#f2b9a6';if(x%10===0||x%2===0&&x%4===0)g.fillRect(x,0,1,h);}
    for(let y=4;y<h;y+=2)if(y%10===4||y%4===0){g.fillStyle=y%10===4?'#f2b9a6':'#fbdfd2';g.fillRect(0,y,w,1);}
    const base=48,bump=(t,at,width,size)=>size*Math.exp(-(((t-at)/width)**2)),beats=[];
    for(let t=.18;t<w*.02+1;){beats.push(t);t+=kind==='af'?60/rate*(.62+rnd()*.85):60/rate;}
    // 房室传导阻滞：P 波按自己的节奏走，和 QRS 波无关。
    const waves=[];if(kind==='block')for(let t=.05;t<w*.02+1;t+=60/84)waves.push(t);
    let last=null;g.fillStyle='#2b2433';
    for(let x=0;x<w;x++){
      const t=x*.02;let mv=0;
      for(const r of beats){
        const d=t-r;if(d<-.4||d>.7)continue;
        const st=kind==='st',long=Math.min(1,Math.sqrt(60/rate));
        if(!['af','block'].includes(kind))mv+=bump(d,-.16,.026,.14);
        mv+=bump(d,-.03,.012,st?-.2:-.09)+bump(d,0,.013,st?.75:1.05)+bump(d,.035,.013,st?-.05:-.24);
        mv+=bump(d,.27*long,.05,st?.42:kind==='lowk'?.05:.27);if(kind==='lowk')mv+=bump(d,.4*long,.05,.17)-.05*bump(d,.16,.06,1);
        if(st&&d>.03&&d<.3)mv+=.34*Math.min(1,(d-.03)/.03)*Math.min(1,(.3-d)/.08);
      }
      for(const q of waves)if(Math.abs(t-q)<.2)mv+=bump(t-q,0,.026,.14);
      if(kind==='af')mv+=.045*Math.sin(t*38+Math.sin(t*9)*2)+.03*Math.sin(t*61);
      if(kind==='noise')mv+=(rnd()-.5)*.75+.3*Math.sin(t*2.4);
      const y=Math.max(2,Math.min(h-3,Math.round(base-mv*32)));
      const from=last==null?y:last;g.fillRect(x,Math.min(from,y),1,Math.abs(from-y)+2);last=y;
    }
    // 定标方波：1 mV，高 10 小格
    g.fillStyle='#2b2433';g.fillRect(2,base-20,1,21);g.fillRect(2,base-20,5,1);g.fillRect(6,base-20,1,21);
  });
}
/* 胸片 */
function chestPicture(kind){
  return pixelPicture('chest-'+kind,96,92,(g,rnd,w,h)=>{
    const flat=kind==='copd',shade=(v,c=0)=>{const n=Math.max(8,Math.min(236,Math.round(v)));return `rgb(${n-c},${n},${Math.min(255,n+8)})`;};
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const cx=(x-47.5),side=Math.sign(cx)||1,ax=Math.abs(cx);
      let v=26;
      const shoulder=y<16?20+y*1.9:47;
      if(ax<shoulder)v=126-ax*.55;
      const topY=flat?9:13,low=flat?80-(ax-18)*.1:(side<0?67:71)+Math.pow((ax-20)/16,2)*7-4,wide=flat?39:35,mid=(topY+low)/2;
      const inner=6.5+(y>mid?3:0),e=((ax-(inner+wide)/2)/((wide-inner)/2)),q=(y-mid)/((low-topY)/2);
      if(Math.abs(q)<1&&Math.pow(Math.abs(e),2.6)+Math.pow(Math.abs(q),3.2)<1){
        v=flat?34:54;
        const rib=Math.sin((y+ax*(ax>20?-.36:.24))*.82);if(rib>.45)v+=flat?18:22;
        const hilum=Math.max(0,1-Math.hypot(ax-11,(y-42)*.8)/13);v+=hilum*46;
        if(kind==='apex'&&side<0){const p=Math.hypot((ax-21)*.9,y-27)+rnd()*4;if(p<11)v+=p<4?8:66*(1-p/16);}
        if(kind==='ptx'&&side>0){const edge=ax-(25-Math.abs(y-46)*.16);if(edge>1.2)v=30+(rib>.45?16:0);else if(edge>-.6)v=132;else v+=16;}
        if(kind==='patch'&&side<0){const p=Math.hypot((ax-22)*.85,y-60)+rnd()*4;if(p<14)v+=74*(1-p/19);}
      }
      if(ax<5)v=158-(Math.floor(y/5)%2)*11;
      const heartW=flat?9:side>0?22:10,hr=Math.hypot((side>0?ax:ax)/heartW,(y-(flat?60:58))/(flat?17:15));
      if(hr<1)v=Math.max(v,168);
      if(y>(flat?79:74)&&ax<44)v=Math.max(v,150-(y-74));
      const clav=Math.abs(y-(12+ax*-.08))<1.4&&ax>7&&ax<34;if(clav)v=Math.max(v,150);
      g.fillStyle=shade(Math.round((v+(rnd()-.5)*7)/9)*9,6);g.fillRect(x,y,1,1);
    }
    // 右侧标记 R
    g.fillStyle='#e8f1ee';for(const [x,y] of [[4,4],[4,5],[4,6],[4,7],[4,8],[5,4],[6,4],[7,5],[5,6],[6,6],[6,7],[7,8]])g.fillRect(x,y,1,1);
  });
}
/* 膝关节正位片 */
function kneePicture(){
  return pixelPicture('knee-oa',120,80,(g,rnd,w,h)=>{
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const left=x<60,cx=left?30:90,d=(x-cx)*(left?1:-1);// d>0 为内侧
      let v=16;const ax=Math.abs(d);
      if(ax<25-Math.abs(y-40)*.05)v=52;
      const shaft=y<22?10:y<38?10+(y-22)*.62:0,plate=y>45?(y<56?19.5-(y-45)*.75:11.2):0;
      const gap=39+(d>0?1.6:0),under=d>2?42:45.4;
      if(y<gap&&ax<shaft+(y>32?1.4:0))v=ax>shaft-3?190:146+Math.sin(x*1.7+y)*9;
      if(y>under&&ax<(plate||19.8))v=ax>(plate||19.8)-3||y<under+2?196:150+Math.sin(x*1.3-y)*9;
      if(d>17&&d<23&&(Math.abs(y-38)<2.2||Math.abs(y-45)<2.2))v=172;// 骨赘
      if(d<-15&&d>-22&&y>50)v=Math.max(v,134);// 腓骨
      g.fillStyle=(n=>`rgb(${n-5},${n},${Math.min(255,n+8)})`)(Math.max(8,Math.min(232,Math.round((v+(rnd()-.5)*8)/9)*9)));g.fillRect(x,y,1,1);
    }
  });
}
/* 皮疹特写 */
const skinPictures={29:'wheal',30:'eczema',31:'ring',32:'band',41:'hands',70:'burrow',71:'herald'};
function skinPicture(kind){
  return pixelPicture('skin-'+kind,112,64,(g,rnd,w,h)=>{
    const base=[236,184,145],mix=(a,b,t)=>a.map((n,i)=>n+(b[i]-n)*t),px=Array.from({length:w*h},()=>base.slice());
    const red=[205,88,78],pale=[250,214,184],scale=[250,240,222],dark=[158,72,62];
    const each=fn=>{for(let y=0;y<h;y++)for(let x=0;x<w;x++)px[y*w+x]=fn(px[y*w+x],x,y)||px[y*w+x];};
    each((c,x,y)=>mix(c,[214,152,116],Math.max(0,(x/w+y/h)/2-.35)*.7+(rnd()<.05?.18:0)));
    const oval=(cx,cy,rx,ry,turn,fn)=>each((c,x,y)=>{const a=x-cx,b=y-cy,u=(a*Math.cos(turn)+b*Math.sin(turn))/rx,v=(b*Math.cos(turn)-a*Math.sin(turn))/ry,r=Math.hypot(u,v);return fn(c,r+(rnd()-.5)*.05,x,y);});
    const blister=(x,y,r=2)=>oval(x,y,r+1.6,r+1.6,0,(c,q)=>q<.62?mix([244,226,190],[255,250,236],q<.3?.8:0):q<1?mix(c,red,.75):null);
    if(kind==='wheal')for(const [x,y,a,b,t] of [[26,22,17,11,.3],[62,40,22,12,-.2],[92,17,13,8,.6],[38,52,10,6,0],[72,14,8,5,0]])oval(x,y,a,b,t,(c,q)=>q<.66?mix(c,pale,.62):q<.9?mix(c,[232,128,108],.85):q<1.2?mix(c,red,.32):null);
    if(kind==='eczema'){oval(54,33,46,25,-.08,(c,q)=>q<1.15&&rnd()<1.1-q*.55?mix(c,red,.42+rnd()*.2):null);
      each((c,x,y)=>Math.hypot((x-54)/44,(y-33)/24)<1&&rnd()<.17?mix(c,scale,.75):null);
      for(let i=0;i<7;i++){const y0=14+i*6,x0=26+(i*17)%30;for(let j=0;j<16;j++){const x=x0+j,y=Math.round(y0+j*.35);if(y<h)px[y*w+x]=dark.slice();}}}
    if(kind==='ring')oval(56,32,32,24,.15,(c,q)=>q<.68?mix(c,red,.16):q<.86?mix(c,red,.52):q<1.02?(rnd()<.38?scale:mix(c,dark,.6)):null);
    if(kind==='band'){for(let i=0;i<9;i++){const x=10+i*12,y=16+i*4+(i%3)*5;oval(x,y,10,7,.3,(c,q)=>q<1?mix(c,red,.6):null);for(const [a,b] of [[-4,-2],[1,1],[4,-3],[-1,4]])blister(x+a+(i%2),y+b,1.5);}}
    if(kind==='hands'){for(const [x,y] of [[16,14],[30,40],[44,20],[58,48],[66,16],[80,34],[96,20],[100,50],[14,54]])blister(x,y,2.2);for(const [x,y] of [[36,8],[52,34],[74,52],[90,40]])oval(x,y,3,3,0,(c,q)=>q<1?mix(c,red,.7):null);}
    if(kind==='burrow'){for(const [x,y] of [[20,18],[34,48],[58,24],[76,46],[94,20],[88,54],[14,40]])oval(x,y,3.4,3.4,0,(c,q)=>q<.5?mix(c,dark,.6):q<1?mix(c,red,.7):null);
      for(const [x0,y0,n] of [[40,18,15],[66,38,13],[20,30,11]]){for(let j=0;j<n;j++){const x=x0+j,y=y0+Math.round(Math.sin(j*.8)*1.6);px[y*w+x]=[150,128,120];px[(y+1)*w+x]=[222,206,190];}blister(x0+n+1,y0,1);}}
    if(kind==='herald'){const spot=(x,y,a,b,t)=>oval(x,y,a,b,t,(c,q)=>q<.62?mix(c,[226,140,112],.55):q<.82?mix(c,scale,.72):q<1?mix(c,red,.6):null);spot(24,40,15,11,.4);for(const [x,y] of [[52,14],[62,34],[56,54],[80,18],[86,40],[100,28],[78,56],[102,52],[36,12]])spot(x,y,6,3.6,.55);}
    px.forEach((c,i)=>{g.fillStyle=`rgb(${c.map(n=>Math.round(n/8)*8).join()})`;g.fillRect(i%w,Math.floor(i/w),1,1);});
  });
}
// 哪份报告配哪张图。
function chartArt(k,rows){
  const c=current(),id=c.source,text=rows.join(),name=k>=6&&k<200?testName(k):'';
  if(k===5){
    const kind=skinPictures[id];
    return kind?artFigure(skinPicture(kind),'皮肤特写','skin'):'';
  }
  if(/心电图/.test(name)&&!/既往|动态/.test(name)){
    const rate=+(text.match(/(?:^|,)心室?率\|(\d+)/)?.[1]||c.v[1]),kind=/抬高/.test(text)&&!/无 ?ST|未见 ?ST/.test(text)?'st':/绝对不齐/.test(text)?'af':/无固定关系/.test(text)?'block':/U 波\|明显/.test(text)?'lowk':'sinus';
    return artFigure(ecgPicture(kind,rate),'Ⅱ 导联　25 mm/s　10 mm/mV','ecg')+tipOnce('ecg','看心电图','先看快慢，再看间距齐不齐，每个波前面有没有小小的 P 波，最后看 ST 段有没有抬高。');
  }
  if(/胸部 X/.test(name))return artFigure(chestPicture(/气胸线/.test(text)?'ptx':/右上肺\|斑片/.test(text)?'apex':/斑片|实变(?!影)/.test(text)&&!/未见实变/.test(text)?'patch':/透亮|过度充气/.test(text)?'copd':'clear'),'后前位　R 为患者右侧','film')+tipOnce('film','看胸片','先看两侧肺野一样不一样黑，再看心影大小和膈肌的位置。片子的左边是患者的右边。');
  if(id===72&&k===6)return artFigure(kneePicture(),'双膝负重正位','film knee');
  return '';
}

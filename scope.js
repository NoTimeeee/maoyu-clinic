// 检查画面：用代码画的淡色部位图和仪器，患者身上点哪里，手或仪器就到哪里。
// 化验和仪器的画面接在 bench.js。画布 240×144，按像素放大。部位在 maps，每一步去哪里、用什么在 rowView 和 vitalView，工具在 tools。
const scope=(()=>{
const W=240,H=144,TAU=Math.PI*2;
const C={bg:'#21364b',body:'#dbe8ea',shade:'#b4cbd3',edge:'#101f33',mark:'#8facb8',tint:'#b5dfd6',deep:'#8cc5bc',skin:'#f3c79c',skin2:'#d79a6e',coat:'#f6eeea',coat2:'#cdbfc8',metal:'#c9d2d8',metal2:'#7d8b98',dark:'#2c3442',red:'#d8604e',gold:'#ffcf62',sore:'#e79a86',screen:'#0d1a20',green:'#7be08a',cyan:'#6fd3e8',wood:'#a8693f'};
let g=null;
/* 像素画笔 */
const px=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h);};
function poly(p,c,cut=0){
  let a=1e9,b=-1e9;for(const [,y] of p){a=Math.min(a,y);b=Math.max(b,y);}
  g.fillStyle=c;
  for(let y=Math.max(-40,Math.floor(a));y<=Math.min(H+40,b);y++){
    const xs=[],s=y+.5;
    for(let i=0;i<p.length;i++){const [x0,y0]=p[i],[x1,y1]=p[(i+1)%p.length];if(y0<=s!==y1<=s)xs.push(x0+(s-y0)/(y1-y0)*(x1-x0));}
    xs.sort((m,n)=>m-n);
    for(let i=0;i+1<xs.length;i+=2){const l=Math.round(xs[i]),r=Math.round(xs[i+1])-cut;if(r>l)g.fillRect(l,y,r-l,1);}
  }
}
function curve(p,closed=true,n=7){
  const o=[],m=p.length,at=i=>closed?p[(i+m)%m]:p[Math.max(0,Math.min(m-1,i))];
  for(let i=0;i<(closed?m:m-1);i++){const [a,b,c,d]=[at(i-1),at(i),at(i+1),at(i+2)];
    for(let k=0;k<n;k++){const t=k/n,q=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t);o.push([q(0),q(1)]);}}
  if(!closed)o.push(p[m-1]);
  return o;
}
function line(p,c,w=1,closed=false){
  g.fillStyle=c;const h=w>>1;
  for(let i=0;i<p.length-(closed?0:1);i++){const [x0,y0]=p[i],[x1,y1]=p[(i+1)%p.length],n=Math.max(1,Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))));
    for(let k=0;k<=n;k++)g.fillRect(Math.round(x0+(x1-x0)*k/n)-h,Math.round(y0+(y1-y0)*k/n)-h,w,w);}
}
const oval=(x,y,a,b=a,n=28)=>Array.from({length:n},(_,i)=>[x+a*Math.cos(i/n*TAU),y+b*Math.sin(i/n*TAU)]);
const dot=(x,y,a,b,c)=>poly(oval(x,y,a,b),c);
const ring=(x,y,a,b,c,w=1)=>line(oval(x,y,a,b),c,w,true);
// 一块身体：外轮廓、主色，右侧留一条阴影。
const flesh=(p,{fill=C.body,shade=C.shade,cut=5,round=true}={})=>{const q=round?curve(p):p;poly(q,shade);poly(q,fill,cut);line(q,C.edge,2,true);};
const box=(x,y,w,h,c,edge=C.edge)=>{px(x-1,y-1,w+2,h+2,edge);px(x,y,w,h,c);};
const turn=(p,cx,cy,a)=>{const s=Math.sin(a),c=Math.cos(a);return p.map(([x,y])=>[cx+x*c-y*s,cy+x*s+y*c]);};
const font={0:'757',1:'262',2:'727',3:'737',4:'571',5:'747',6:'477',7:'711',8:'777',9:'771'};
const glyphs={0:'111101101101111',1:'010110010010111',2:'111001111100111',3:'111001111001111',4:'101101111001001',5:'111100111001111',6:'111100111101111',7:'111001001010010',8:'111101111101111',9:'111101111001111','/':'001001010100100','-':'000000111000000','.':'000000000000010',':':'000010000010000',' ':'000000000000000'};
function digits(s,x,y,c,k=2){for(const ch of String(s)){const m=glyphs[ch];if(m)for(let i=0;i<15;i++)if(m[i]==='1')px(x+i%3*k,y+(i/3|0)*k,k,k,c);x+=(ch==='.'?3:4)*k;}}
const wide=(s,k=2)=>[...String(s)].reduce((n,ch)=>n+(ch==='.'?3:4)*k,-k);
const ease=p=>p<=0?0:p>=1?1:p*p*(3-2*p),hump=p=>Math.sin(Math.PI*Math.max(0,Math.min(1,p)));

/* 部位。每个部位收到 o（这一步的参数）和 p（动作进行到哪里，0 到 1，没动作是 -1）、t（秒）。 */
const maps={
 abdomen(o,p){
  flesh([[56,-12],[60,14],[70,56],[66,92],[56,124],[58,160],[182,160],[184,124],[174,92],[170,56],[180,14],[184,-12]]);
  // 肋弓、腹股沟、肚脐，里面淡淡的肝、胃和肠
  poly(curve([[78,40],[92,28],[112,24],[128,30],[118,42],[96,54],[80,56]]),C.tint);poly(curve([[134,34],[152,34],[158,46],[148,58],[134,52],[128,42]]),C.tint);
  line(curve([[84,112],[82,86],[88,72],[120,68],[152,72],[158,86],[156,112],[146,124]],false),C.tint,6);
  line(curve([[70,56],[84,38],[104,20],[120,12],[136,20],[156,38],[170,56]],false),C.mark,1);line([[120,0],[120,10]],C.mark);
  line(curve([[60,112],[80,124],[104,143]],false),C.mark);line(curve([[180,112],[160,124],[136,143]],false),C.mark);
  dot(120,80,2.5,3.5,C.mark);
  if(o.tape!=null&&p>=0){const e=ease(p*1.3);for(let x=68;x<68+104*e;x++){const y=84+Math.round(5*Math.sin((x-68)/104*Math.PI));px(x,y-3,1,7,C.gold);if(x%4===0)px(x,y-3,1,x%12?2:4,C.dark);}}
 },
 chest(o,p,t){
  const b=o.breath?(p>=0?Math.sin(t*(o.fast?7:3.2)):Math.sin(t*1.8))*(o.breath):0;
  flesh([[100,-10],[101,10],[84,20],[54,26],[38,44],[34,80],[36,160],[204,160],[206,80],[202,44],[186,26],[156,20],[139,10],[140,-10]].map(([x,y])=>[120+(x-120)*(1+b*.012),y-b*.8]));
  const lung=s=>curve([[120+s*10,34],[120+s*22,30],[120+s*38,46],[120+s*46,78],[120+s*46,108],[120+s*28,104],[120+s*12,108],[120+s*9,70]].map(([x,y])=>[120+(x-120)*(1+b*.03),y+b*.8]));
  poly(lung(-1),C.tint);poly(lung(1),C.tint);
  if(o.heart)poly(curve([[114,62],[126,58],[142,70],[148,90],[138,98],[120,92],[112,78]].map(([x,y])=>[130+(x-130)*(1+(o.beat?.06*hump((t*o.beat)%1*2.5):0)),78+(y-78)*(1+(o.beat?.06*hump((t*o.beat)%1*2.5):0))])),C.deep);
  line(curve([[112,24],[92,25],[64,30]],false),C.mark);line(curve([[128,24],[148,25],[176,30]],false),C.mark);
  for(let i=0;i<4;i++){line(curve([[112,46+i*17],[90,42+i*17],[70,52+i*18]],false),C.mark);line(curve([[128,46+i*17],[150,42+i*17],[170,52+i*18]],false),C.mark);}
  line([[120,28],[120,104]],C.mark);line(curve([[62,143],[58,104],[60,72]],false),C.mark);line(curve([[178,143],[182,104],[180,72]],false),C.mark);
 },
 back(o,p,t){
  flesh([[100,-10],[101,8],[84,18],[54,24],[40,40],[38,80],[62,104],[64,124],[58,160],[182,160],[176,124],[178,104],[202,80],[200,40],[186,24],[156,18],[139,8],[140,-10]]);
  if(o.lungs)for(const s of [-1,1])poly(curve([[120+s*10,30],[120+s*24,28],[120+s*42,48],[120+s*50,80],[120+s*50,110],[120+s*30,116],[120+s*12,108],[120+s*10,66]]),C.tint);
  if(o.kidney)for(const s of [-1,1])poly(curve([[120+s*14,76],[120+s*24,72],[120+s*30,84],[120+s*26,98],[120+s*15,98],[120+s*19,87]]),C.tint);
  for(let i=0;i<13;i++){const x=120+(o.bend?0:0);px(x-2,14+i*9,5,5,C.mark);px(x-1,15+i*9,3,3,C.body);}
  for(const s of [-1,1])line(curve([[120+s*22,34],[120+s*46,38],[120+s*40,70],[120+s*24,44]]),C.mark,1,true);
  line(curve([[70,122],[96,128],[118,140]],false),C.mark);line(curve([[170,122],[144,128],[122,140]],false),C.mark);
 },
 head(o,p,t){
  const a=o.turn&&p>=0?Math.sin(p*TAU)*10:0;
  flesh([[98,96],[96,118],[70,126],[44,136],[40,160],[200,160],[196,136],[170,126],[144,118],[142,96]]);
  flesh([[80+a*.3,50],[72+a*.2,46],[71+a*.2,60],[78+a*.3,72],[84,70]],{cut:2});flesh([[160+a*.3,50],[168+a*.2,46],[169+a*.2,60],[162+a*.3,72],[156,70]],{cut:2});
  flesh([[120+a*.4,4],[148+a*.4,12],[160+a*.4,40],[158+a*.5,68],[146+a*.7,92],[132+a*.8,104],[120+a*.8,107],[108+a*.8,104],[94+a*.7,92],[82+a*.5,68],[80+a*.4,40],[92+a*.4,12]]);
  const x=120+a;
  poly(curve([[120+a*.4,5],[147+a*.4,13],[158+a*.4,38],[150+a*.6,30],[136+a*.7,20],[120+a*.7,18],[104+a*.7,20],[90+a*.6,30],[82+a*.4,38],[93+a*.4,13]]),C.tint);
  // 不画五官，只有查到鼻子和眼睛时才画那一处。
  if(o.show==='eyes')for(const s of [-1,1]){poly(oval(x+s*15,53,7,3.6),'#f7fbfb');dot(x+s*15,53,2.6,2.8,C.dark);line(curve([[x+s*22,53],[x+s*15,49],[x+s*8,53]],false),C.edge);}
  if(o.show==='nose')line(curve([[x,52],[x-3,66],[x-6,71],[x,74],[x+6,71]],false),C.mark);
  if(o.neck){poly(curve([[106,112],[114,108],[118,116],[122,116],[126,108],[134,112],[132,126],[122,122],[118,122],[108,126]]),C.deep);}
  line(curve([[104,140],[88,136],[64,140]],false),C.mark);line(curve([[136,140],[152,136],[176,140]],false),C.mark);
  if(o.tape&&p>=0){const e=ease(p*1.3);for(let i=0;i<48*e;i++){px(96+i,114+Math.round(3*Math.sin(i/48*Math.PI)),1,6,C.gold);if(i%4===0)px(96+i,114+Math.round(3*Math.sin(i/48*Math.PI)),1,3,C.dark);}}
 },
 mouth(o,p){
  flesh([[120,-30],[200,0],[214,72],[196,150],[120,176],[44,150],[26,72],[40,0]]);
  flesh([[120,16],[160,22],[184,48],[186,86],[164,118],[120,130],[76,118],[54,86],[56,48],[80,22]],{fill:'#e3a99c',shade:'#c98577',cut:4});
  const q=curve([[120,24],[156,30],[176,52],[176,84],[156,110],[120,120],[84,110],[64,84],[64,52],[84,30]]);poly(q,'#7c3640');line(q,C.edge,1,true);
  poly(curve([[120,30],[150,36],[164,58],[156,78],[120,84],[84,78],[76,58],[90,36]]),'#9c4a50');
  for(let i=-4;i<=4;i++)box(116+i*10-(i<0?1:0),25+Math.abs(i)*1.6,8,8,'#f6f2e6','#b9a99a');
  // 悬雍垂、腭弓、扁桃体、舌
  line(curve([[84,78],[90,52],[112,44],[120,50],[128,44],[150,52],[156,78]],false),'#c97a78',3);poly(curve([[116,44],[124,44],[124,58],[120,63],[116,58]]),'#e08f8a');
  const big=o.big?9:6;dot(92,68,big*.8,big,'#d9837f');dot(148,68,big*.8,big,'#d9837f');if(o.pus){for(const [x,y] of [[90,64],[94,70],[146,65],[150,71]])px(x,y,3,2,'#f3e7b0');}
  poly(curve([[120,76],[150,84],[158,102],[140,116],[120,119],[100,116],[82,102],[90,84]]),'#dd8480');line([[120,82],[120,112]],'#c26a69');
 },
 eye(o,p,t){
  const lit=o.light&&p>=0?ease(p*2.4):0,mx=o.move&&p>=0?Math.sin(p*TAU)*22:0;
  flesh([[120,-40],[250,-20],[260,72],[240,170],[120,180],[0,170],[-20,72],[-10,-20]]);
  line(curve([[40,22],[80,6],[130,2],[196,20]],false),C.shade,5);
  const q=curve([[36,78],[64,52],[104,40],[146,44],[184,62],[204,76],[174,100],[126,110],[78,104]]);
  poly(q,'#fbfdfc');
  g.save();g.beginPath();q.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.clip();
  line(curve([[78,104],[126,110],[174,100]],false),'#eeb7ab',7);
  if(o.redness)for(const [x,y,s] of [[56,70,1],[62,82,1],[180,72,-1],[170,86,-1],[84,96,1],[150,98,-1]])line(curve([[x,y],[x+s*9,y+3],[x+s*16,y+1]],false),'#dc7468');
  dot(120+mx,74,27,27,'#6d8f98');ring(120+mx,74,27,27,C.dark,2);ring(120+mx,74,19,19,'#8fb0b8');
  const r=o.wide?17:13;dot(120+mx,74,r-(o.slow?1:5)*lit,r-(o.slow?1:5)*lit,C.dark);px(109+mx,62,6,5,'#fff');
  g.restore();
  line(q,C.edge,3,true);poly(curve([[36,78],[46,72],[52,80],[44,85]]),'#e6a79b');
  for(let i=0;i<9;i++){const x=70+i*14,y=50-Math.sin(i/8*Math.PI)*9;line([[x,y],[x-5+i*1.6,y-11]],C.edge);}
 },
 ear(o,p){
  px(0,0,W,H,C.body);poly(curve([[40,-30],[260,-30],[270,100],[214,126],[184,96],[178,50],[150,2],[96,0],[70,24]]),C.tint);line(curve([[40,150],[84,140],[150,136],[196,150]],false),C.mark);
  const pull=o.pull&&p>=0?hump(p)*7:0,m=([x,y])=>[x+pull*Math.max(0,(90-y)/90),y-pull*Math.max(0,(90-y)/90)];
  flesh([[86,28],[116,10],[150,18],[166,48],[158,82],[142,104],[130,128],[108,132],[98,112],[92,88],[82,60]].map(m));
  line(curve([[98,40],[120,24],[142,32],[152,54],[144,80],[130,96]].map(m),false),C.shade,4);line(curve([[108,52],[122,42],[134,52],[132,74],[118,90],[106,92]].map(m),false),C.mark,2);
  dot(110,76,8,10,C.dark);dot(111,77,5,7,'#0a121c');poly(curve([[96,66],[104,68],[106,80],[100,88],[94,82]]),C.shade);
  if(o.inset){ // 耳镜里看到的鼓膜
    const e=p>=0?ease(p*2):1;if(e>.3){dot(206,40,28*e,28*e,C.dark);dot(206,40,25*e,25*e,o.wax?'#6b4326':o.inflamed?'#cf6d60':'#cfd6cf');if(!o.wax&&e>.9){line([[201,22],[207,42]],'#9aa39b',2);poly([[206,44],[194,55],[202,59]],'#fff');}}
  }
 },
 leg(o,p,t){
  // 侧面坐着，脚朝右。kick 是小腿抬起的角度，foot 是脚的角度。
  const q=p<0?0:p,kick=o.reflex?hump((q-.35)/.5)*o.reflex:o.flex?Math.sin(q*TAU)*.55:o.push?ease(q*2)*.42:0,foot=o.clonus&&p>=0?Math.sin(p*46)*.2:0,K=[112,42];
  const loc=l=>turn(l,...K,-kick);
  const shin=loc([[-13,-2],[2,-10],[12,0],[11,18],[8,42],[8,64],[-8,64],[-10,48],[-18,28],[-16,10]]);
  const [ax,ay]=turn([[0,66]],...K,-kick)[0],ft=turn([[-10,-8],[8,-10],[20,2],[38,9],[44,16],[40,20],[-6,20],[-14,14],[-13,2]],ax,ay,-kick+foot);
  box(-6,64,104,10,'#5f8fb8');px(-6,74,104,4,'#3d6488');px(66,78,8,70,C.metal2);
  flesh(ft);flesh([[-20,22],[40,20],[92,24],[118,30],[124,44],[112,60],[60,62],[-20,64]]);flesh(shin);
  flesh([[-20,22],[40,20],[90,24],[110,30],[104,58],[60,62],[-20,64]],{fill:C.tint,shade:C.deep});
  dot(...turn([[0,-1]],...K,-kick*.5)[0],8,9,C.body);ring(...turn([[0,-1]],...K,-kick*.5)[0],8,9,C.mark);
  ring(ax-1,ay-1,4,4,C.mark);const toe=turn([[30,10],[34,14]],ax,ay,-kick+foot);line(toe,C.mark);line(turn([[38,13],[44,14]],ax,ay,-kick+foot),C.mark);
  if(o.swell)poly(curve(turn([[2,-4],[12,-2],[14,6],[4,8]],ax,ay,0)),C.sore);if(o.toe)dot(...turn([[31,12]],ax,ay,0)[0],6,5,C.sore);
  if(o.tape&&p>=0){const e=ease(p*1.3),y=70;for(let i=0;i<30*e;i++){px(94+i,y+Math.round(3*Math.sin(i/30*Math.PI)),1,6,C.gold);if(i%4===0)px(94+i,y+Math.round(3*Math.sin(i/30*Math.PI)),1,3,C.dark);}}
 },
 hand(o,p,t){
  // 手心朝上，拇指在上。curl 是握拳，bend 是屈腕，shake 是抖动幅度。
  const q=p<0?0:p,c=o.curl?hump(q)*.55:0,b=o.bend?hump(q)*.7:0,j=(o.shake||0)*Math.sin(t*(o.shake>2?24:38)),R=[116,74],hold=l=>turn(l.map(([x,y])=>[x-116,y-74+j]),...R,b);
  flesh([[-20,50],[60,54],[112,60],[124,62],[124,88],[112,88],[60,94],[-20,100]]);
  const tip=(x0,y0,x1,y1,w)=>{const L=1-c,dx=(x1-x0)*L,dy=(y1-y0)*L,n=Math.hypot(dx,dy)||1,ux=dx/n,uy=dy/n;flesh(hold([[x0-uy*w,y0+ux*w],[x0+dx-uy*w,y0+dy+ux*w],[x0+dx+ux*w,y0+dy+uy*w],[x0+dx+uy*w,y0+dy-ux*w],[x0+uy*w,y0-ux*w]]),{cut:2});};
  tip(162,96,204,108,5);tip(168,84,220,90,5.5);tip(168,70,224,70,5.5);tip(164,57,212,48,5.5);
  flesh(hold([[112,60],[132,52],[158,49],[172,58],[176,76],[172,96],[156,103],[132,97],[112,88]]));
  const th=o.thumb?hump(q)*12:0;flesh(hold([[128,56],[136,38-th*.4],[152,24-th],[162,24-th],[161,33-th],[150,46-th*.5],[142,60]]),{cut:3});
  line(curve(hold([[140,60],[146,76],[138,94]]),false),C.mark);line(curve(hold([[148,64],[160,72],[172,72]]),false),C.mark);line(curve(hold([[146,78],[158,84],[172,86]]),false),C.mark);
  line(hold([[116,64],[117,86]]),C.mark);line([[30,66],[100,69]],C.mark);line([[20,84],[96,82]],C.mark);
  if(o.lump)poly(curve([[86,58],[98,50],[112,52],[120,60],[110,66],[96,64]]),C.shade);
  if(o.vein){line(curve([[0,60],[60,63],[104,65],[124,63]],false),C.sore,2);}
  if(o.blanch){const e=p<0?0:p<.4?1:1-(p-.4)*1.8;dot(...hold([[216,70]])[0],6,5,e>0?'#fdfefe':'#efb3a4');}
 },
 shoulder(o,p,t){
  // 正面，抬画面右边的手臂。角度取自结果，看得到抬到哪里。
  const e=p<0?0:o.drop?(p<.45?ease(p/.45):Math.max(.12,1-(p-.45)*3)):ease(p*1.5),a=(o.deg||0)*Math.PI/180*e,S=[166,46];
  flesh([[104,-20],[104,14],[86,24],[58,30],[46,46],[50,90],[56,160],[160,160],[166,90],[172,50],[168,32],[154,24],[136,14],[136,-20]]);
  line(curve([[112,30],[92,29],[66,36]],false),C.mark);line(curve([[128,30],[148,29],[166,36]],false),C.mark);
  if(o.outward){const r=ease(p<0?0:p*1.5)*o.outward*Math.PI/180;flesh([[158,34],[172,36],[180,54],[178,92],[160,94],[156,60]]);const x=168-6+Math.sin(r)*54,y=88+Math.cos(r)*12;flesh([[160,82],[176,80],[x+8,y-6],[x+14,y+2],[x+8,y+10],[166,96]],{cut:3});return;}
  const arm=l=>turn(l,...S,-a);
  flesh(arm([[-12,-8],[2,-12],[13,-4],[13,26],[10,52],[9,84],[12,98],[4,106],[-6,98],[-6,82],[-9,52],[-12,26]]),{cut:4});
  dot(S[0]-2,S[1]-2,9,9,C.body);ring(S[0]-2,S[1]-2,10,10,C.mark);
  if(o.deg){const n=Math.round(o.deg*e);if(p>=0){for(let i=0;i<n;i+=6){const r=i*Math.PI/180;px(S[0]+Math.sin(r)*40,S[1]+Math.cos(r)*40,2,2,C.gold);}}}
 },
 lie(o,p,t){
  const e=p<0?0:hump(p),la=(o.leg||0)*e,ha=(o.neck||0)*e;
  box(8,104,224,10,'#5f8fb8');px(8,114,224,4,'#3d6488');px(24,118,8,30,C.metal2);px(206,118,8,30,C.metal2);
  flesh([[122,84],[176,90],[222,94],[230,86],[234,98],[222,104],[170,104],[122,104]]);
  if(o.leg)flesh(turn([[-6,-10],[50,-6],[94,-4],[100,-16],[106,-2],[100,8],[50,8],[-6,10]],130,94,-la));
  flesh([[56,80],[84,74],[120,80],[134,92],[128,104],[56,104]],{fill:C.tint,shade:C.deep});
  flesh(turn([[0,-6],[-8,-8],[-16,-20],[-30,-22],[-42,-12],[-42,2],[-30,12],[-14,10],[2,10]],62,92,ha));
  flesh([[72,90],[110,92],[136,96],[136,103],[108,102],[72,100]],{cut:2});
 },
 stand(o,p,t){
  const s=o.sway?Math.sin(t*2.2)*(p>=0?5:1.5):0,m=l=>l.map(([x,y])=>[x+s*(140-y)/130,y]);
  if(o.scale){box(84,132,72,8,C.metal2);px(84,132,72,2,C.metal);box(176,30,40,40,C.metal);const r=p>=0?ease(p*1.4)*2.2+Math.sin(p*20)*.12*(1-p):0;ring(196,50,15,15,C.dark);line([[196,50],[196-Math.cos(r)*12,50-Math.sin(r)*12]],C.red,2);px(194,70,5,64,C.metal2);}
  else px(60,138,120,3,'#3b5a74');
  const pw=o.lift&&p>=0?hump(p)*8:0;
  flesh(m([[108,82],[118,82],[119,110],[118,130],[120,137],[104,137],[107,112]]),{cut:3});flesh(m([[122,82],[132,82],[133,112],[136,137],[120,137],[122,130],[121,110]]),{cut:3});
  flesh(m([[104,36],[98,58-pw],[90,80-pw*2],[96,83-pw*2],[105,62-pw],[111,46]]),{cut:2});flesh(m([[136,36],[142,58-pw],[150,80-pw*2],[144,83-pw*2],[135,62-pw],[129,46]]),{cut:2});
  flesh(m([[112,32],[104,36],[106,58],[106,86],[134,86],[134,58],[136,36],[128,32]]));
  flesh(m([[116,26],[124,26],[125,34],[115,34]]),{cut:1});flesh(m(oval(120,17,10,12,12)),{cut:3});
 },
 walk(o,p,t){
  px(16,128,208,3,'#3b5a74');for(let i=0;i<11;i++)px(24+i*19,133,9,2,'#4d6f8b');
  const e=p<0?0:p,x=36+e*166,k=Math.sin(e*18)*(p<0?0:.42),y=66+Math.abs(Math.sin(e*18))*-2;
  const limb=(X,Y,l,a,w)=>{const [q]=turn([[0,l]],X,Y,a);line([[X,Y],q],C.edge,w+3);line([[X,Y],q],C.shade,w);return q;};
  limb(x,y-18,26,k,5);const f1=limb(x,y+16,46,-k,7);px(f1[0]-3,f1[1]-1,13,5,C.shade);
  flesh([[x-7,y-28],[x+6,y-28],[x+8,y-4],[x+7,y+20],[x-7,y+20],[x-8,y-4]],{cut:3});flesh(oval(x+2,y-40,9,11,12),{cut:3});
  const f2=limb(x,y+16,46,k,7);px(f2[0]-3,f2[1]-1,13,5,C.body);limb(x,y-20,26,-k,5);
 },
 talk(o,p,t){
  const bust=(x,s,c,d)=>{flesh([[x-30,160],[x-28,112],[x-12,100],[x-8,88],[x+8,88],[x+12,100],[x+28,112],[x+30,160]],{fill:c,shade:d});flesh(oval(x,66,18,22,14));};
  bust(74,1,C.tint,C.deep);bust(178,-1,C.coat,C.coat2);
  const bub=(x,y,n)=>{poly(curve([[x-30,y],[x-24,y-14],[x+24,y-14],[x+30,y],[x+24,y+13],[x-24,y+13]]),'#fff8e6');line(curve([[x-30,y],[x-24,y-14],[x+24,y-14],[x+30,y],[x+24,y+13],[x-24,y+13]]),C.edge,2,true);for(let i=0;i<3;i++)px(x-13+i*11,y-2-(n===i?3:0),5,5,C.mark);};
  if(p>=0&&p<.45)bub(166,22,Math.floor(t*6)%3);else bub(84,22,p>=0?Math.floor(t*6)%3:-1);
 },
 // 手臂放在桌上：血压、脉搏、血氧和体温都在这里量。
 arm(o,p,t){
  px(0,118,W,26,C.wood);px(0,118,W,2,'#c98a55');
  flesh([[-20,20],[14,18],[40,26],[54,42],[46,64],[44,160],[-20,160]],{fill:C.tint,shade:C.deep});
  flesh([[30,34],[48,32],[66,50],[88,76],[106,88],[132,94],[132,112],[104,112],[80,104],[58,84],[34,62]]);
  flesh([[128,94],[142,90],[158,92],[170,96],[186,97],[188,103],[172,105],[160,112],[140,114],[128,112]],{cut:3});flesh([[140,92],[150,82],[160,80],[162,86],[152,93]],{cut:2});
  line(curve([[92,86],[100,94],[98,104]],false),C.mark);line([[166,100],[184,100]],C.mark);
  if(o.cuff){const n=o.puff||0,q=curve([[46-n*2,58+n*2],[60+n,38-n*3],[84+n*2,66-n*3],[66-n*2,88+n*3]]);poly(q,'#3e4a66');poly(q,'#566688',6);line(q,C.edge,2,true);line([[56,66],[72,82]],'#2c3650',2);line(curve(o.hose,false),C.edge,4);line(curve(o.hose,false),C.metal2,2);}
  if(o.thermo){line([[34,66],[48,56]],C.edge,5);line([[34,66],[48,56]],'#f7fbfb',3);px(46,55,3,3,C.red);}
  if(o.clip){box(170,92,20,8,C.coat);box(172,103,18,5,C.coat2);px(176,94,8,4,p>=0&&(t*3|0)%2?C.red:'#7a2f2a');line(curve([[190,98],[206,108],[226,116]],false),C.metal2,2);}
 }
};

/* 动手的工具。(x,y) 是碰到身体的点，p 是进度，-1 表示还没点。 */
const paw=(x,y,flip=1)=>{const f=l=>l.map(([a,b])=>[x+a*flip,y+b]);
  flesh(f([[30,-24],[44,-40],[74,-58],[88,-38],[58,-16],[42,-8]]),{fill:C.coat,shade:C.coat2,cut:3,round:false});
  flesh(f([[14,-16],[26,-26],[38,-26],[46,-14],[36,-4],[22,-4]]),{fill:C.skin,shade:C.skin2,cut:3});
  for(const [a,b,c,d] of [[0,0,20,-17],[5,4,24,-10],[12,6,28,-5]]){line(f([[a,b-1],[c,d]]),C.edge,7);line(f([[a,b-1],[c,d]]),C.skin,5);}};
const waves=(x,y,t,c=C.deep)=>{for(let i=0;i<3;i++){const r=((t*1.4+i/3)%1)*20+7;ring(x,y,r,r,c);}};
const tools={
 press(x,y,p,t,o){const d=p<0?0:hump(p)*3;if(p>=0){const s=hump(p);ring(x,y+2,5+s*4,3+s*2,o.sore?C.sore:C.deep,2);ring(x,y+2,10+s*9,6+s*5,o.sore?C.sore:C.deep);}paw(x+(p<0?6:0),y+(p<0?-8:d),x>168?-1:1);},
 rebound(x,y,p,t,o){const d=p<0?-8:p<.55?ease(p*3)*4:-ease((p-.55)*8)*14;if(p>=.55)for(let i=0;i<2;i++)ring(x,y+2,8+(p-.55)*50+i*8,5+(p-.55)*30+i*5,o.sore?C.sore:C.deep,2);else if(p>=0)ring(x,y+2,12,7,C.deep,2);paw(x,y+d,x>168?-1:1);},
 listen(x,y,p,t,o){
  if(p>=0)waves(x,y,t);
  const e=p<0?-6:0,s=x>150?-1:1;line(curve([[x,y+e],[x+s*20,y+10+e],[x+s*40,y+34],[x+s*66,H+8]],false),C.edge,4);line(curve([[x,y+e],[x+s*20,y+10+e],[x+s*40,y+34],[x+s*66,H+8]],false),C.dark,2);
  dot(x,y+e,8,8,C.edge);dot(x,y+e,7,7,C.metal2);dot(x-1,y+e-1,5,5,C.metal);
  if(p>=0&&o.sound){ // 听到的声音画成一小条波形
   box(6,H-26,74,20,C.screen);let last=null;
   for(let i=0;i<72;i++){const u=i/72*1.5,on=i/72<=p*1.15;if(!on)break;let v=0;
    if(o.sound==='heart'){const beats=o.uneven?[.12,.5,.72,1.26]:o.slow?[.3,1.35]:[.15,.65,1.15];for(const b of beats){v+=8*Math.exp(-(((u-b)/.022)**2))*Math.cos((u-b)*160);v+=(o.murmur?2.2*(u>b+.03&&u<b+.16)*Math.sin(u*300):0)+5*Math.exp(-(((u-b-.19)/.02)**2))*Math.cos((u-b)*180);}}
    else{const env=Math.max(0,Math.sin(u/1.5*TAU*(o.fast?2:1)-.2))+.45*Math.max(0,-Math.sin(u/1.5*TAU*(o.fast?2:1)));v=(o.weak?2:5)*env*Math.sin(i*2.4+Math.sin(i*1.7)*2);if(o.wheeze&&Math.sin(u/1.5*TAU)<0)v+=4*Math.sin(i*1.1);if(o.crackle&&i%7===3)v+=6;}
    const Y=H-16+Math.max(-8,Math.min(8,Math.round(v)));px(7+i,last==null?Y:Math.min(last,Y),1,last==null?1:Math.abs(last-Y)+1,C.green);last=Y;}
  }},
 hammer(x,y,p){const a=p<0?-.7:p<.3?-.7+ease(p/.3)*.7:-Math.min(.6,(p-.3)*1.4),f=l=>turn(l,x+34,y-30,a);if(p>.26&&p<.6)ring(x,y,4+(p-.26)*40,4+(p-.26)*40,C.gold,2);
  line(f([[-26,22],[24,-22]]),C.edge,6);line(f([[-26,22],[24,-22]]),C.metal,4);flesh(f([[-34,29],[-38,18],[-26,10],[-16,20],[-24,32]]),{fill:'#d8604e',shade:'#a33f35',cut:3,round:false});},
 torch(x,y,p,t){const X=Math.min(x+54,204),Y=Math.min(y+34,126);if(p>=0){g.globalAlpha=.38+.08*Math.sin(t*9);poly([[X-4,Y-7],[X+3,Y+2],[x+13,y+9],[x-10,y-11]],'#fff3b0');dot(x,y,14,12,'#fff7c8');g.globalAlpha=1;}
  line([[X,Y-2],[X+30,Y+18]],C.edge,13);line([[X,Y-2],[X+30,Y+18]],C.dark,10);line([[X-1,Y-3],[X+4,Y]],p>=0?C.gold:C.metal,10);},
 scope(x,y,p){const e=p<0?18:(1-ease(p*3))*18;line([[x+e+18,y-e*.3-6],[x+e+52,y+30]],C.edge,13);line([[x+e+18,y-e*.3-6],[x+e+52,y+30]],C.dark,10);poly([[x+e,y-1],[x+e+22,y-13],[x+e+26,y+5]],C.edge);poly([[x+e+2,y-1],[x+e+21,y-10],[x+e+23,y+3]],C.metal2);if(p>.2)dot(x+2,y,3,3,C.gold);},
 lens(x,y,p,t){const s=p<0?0:Math.sin(p*TAU)*7;line([[x+16+s,y+16],[x+38+s,y+38]],C.edge,8);line([[x+17+s,y+17],[x+38+s,y+38]],C.wood,5);g.globalAlpha=.55;dot(x+s,y,19,19,'#eaf7f5');g.globalAlpha=1;ring(x+s,y,20,20,C.edge,5);ring(x+s,y,20,20,C.metal,3);line([[x-9+s,y-6],[x-4+s,y-11]],'#fff',2);},
 swab(x,y,p){const s=p<0?10:Math.sin(p*18)*4;line([[x+s,y],[x+34+s,y-26]],C.edge,4);line([[x+s,y],[x+34+s,y-26]],'#e9d9b6',2);dot(x+s,y,5,4,C.edge);dot(x+s,y,4,3,'#fff');},
 fork(x,y,p,t){const s=p>=0?Math.sin(t*70)*1.5:0;if(p>=0)waves(x,y,t,C.gold);line([[x,y],[x+14,y-14]],C.edge,6);line([[x,y],[x+14,y-14]],C.metal,4);for(const [a,b] of [[-5,3],[5,-3]]){line([[x+14,y-14],[x+17+a-s*Math.sign(a),y-17-b],[x+40+a+s*Math.sign(a),y-40-b]],C.edge,5);line([[x+14,y-14],[x+17+a-s*Math.sign(a),y-17-b],[x+40+a+s*Math.sign(a),y-40-b]],C.metal,3);}},
 pinch(x,y,p){const s=p<0?0:hump(p);poly(curve([[x-9,y+4],[x-3,y-2-s*9],[x+3,y-2-s*9],[x+9,y+4]]),C.shade);paw(x+2,y-4-s*9);},
 nose(x,y,p){const e=p<0?0:hump(p*1.0),X=x+62*(1-e),Y=y+40*(1-e);line([[X+3,Y+3],[X+40,Y+38]],C.edge,17);line([[X+3,Y+3],[X+40,Y+38]],C.body,13);flesh([[X-1,Y-1],[X+4,Y-3],[X+15,Y+4],[X+20,Y+12],[X+12,Y+18],[X+2,Y+6]],{cut:2});if(p>.35&&p<.65)ring(x,y,7,7,C.gold,2);},
 none(){}
};
const dur={press:.65,rebound:1,listen:1.5,hammer:1,torch:.9,scope:1.3,lens:1,swab:.8,fork:1.2,pinch:.8,nose:1.3,none:1.1};

/* 查体：每一项点哪里、用什么。text 是这位患者的结果，画面跟着变，例如抖不抖、抬到多少度。 */
const at=(map,pts,tool='press',o={})=>({map,pts,tool,o});
const quad=[[92,52],[148,52],[148,106],[92,106]],lungF=[[92,54],[148,54],[88,92],[152,92]],valves=[[106,50],[134,50],[126,82],[144,92]];
// 病例编号 → [哪几项, 部位, 位置, 是否画另一侧]：体癣在大腿内侧，带状疱疹在右腰背，静脉血栓在左小腿，银屑病在肘和膝。
const skinSpots={31:[/形态|中央|分布/,'stand',[[112,100]]],32:[/分布|皮损|触碰/,'back',[[148,96]]],89:[/皮肤/,'leg',[[98,70]],1],110:[/肘膝|刮除/,'stand',[[94,62],[112,112]]]};
function rowView(title,name,text=''){
  const has=re=>re.test(name),sore=/痛/.test(name+text)&&!/^无|不痛|无压痛|均无|无疼痛|阴性/.test(text)&&/痛|阳性/.test(text);
  if(/外阴|直肠|妇科|阴囊/.test(title)&&!/耻骨|腹/.test(name)||has(/肛周/))return null;
  const heart={heart:1,sound:'heart',beat:1.4,uneven:/不齐|不等|提前/.test(text),slow:/3\d 次/.test(text),murmur:/杂音/.test(text)&&!/无杂音|未闻/.test(text)};
  const lung={sound:'breath',wheeze:/哮鸣/.test(text)&&!/无哮/.test(text),crackle:/湿啰/.test(text)&&!/未闻/.test(text),weak:/低|减弱/.test(text)};
  // 皮疹不长在手上的，画到长的地方。
  const rash=skinSpots[current().source];
  if(rash&&has(rash[0]))return {...at(rash[1],rash[2],has(/触碰/)?'swab':'lens'),...(rash[3]?{flip:rash[2].map(()=>1)}:{})};
  // 腹部
  if(has(/剑突/))return at('abdomen',[[120,30]],'press',{sore});
  if(has(/右上腹/))return at('abdomen',[quad[0]],'press',{sore});
  if(has(/左下腹/))return at('abdomen',[quad[2]],'press',{sore});
  if(has(/右下腹/))return at('abdomen',[quad[3]],'press',{sore});
  if(has(/耻骨上/))return at('abdomen',[[120,122]],'press',{sore});
  if(has(/^下腹/))return at('abdomen',[[92,108],[148,108]],/皮肤/.test(title)?'lens':'press',{sore});
  if(has(/包块/))return at('abdomen',/下腹|38/.test(title)?[[92,106],[148,106]]:quad,'press');
  if(has(/反跳痛/))return at('abdomen',[quad[3]],'rebound',{sore});
  if(has(/^脾/))return at('abdomen',[[158,46]],'press',{sore});
  if(has(/肠鸣/))return at('abdomen',[[102,92]],'listen',{sound:'breath',crackle:1,weak:1});
  if(has(/^腹部/)){const mid=/脐周/.test(text);return at('abdomen',mid?[...quad,[120,86]]:quad,'press',{sore:/压痛/.test(text)&&!/无/.test(text),last:mid});}
  if(has(/皮肤弹性/))return at('abdomen',[[90,84]],'pinch');
  if(has(/腰围/))return at('abdomen',[[120,88]],'none',{tape:1});
  if(has(/体重|BMI/))return at('stand',[[120,60]],'none',{scale:1});
  // 量血压、脉搏、体温
  if(has(/双臂血压|家用血压计/))return {arms:1,map:'arm',pts:has(/双臂/)?[[66,62,'左臂'],[66,62,'右臂']]:[[66,62]],flip:has(/双臂/)?[0,1]:null,tool:'none',o:{cuff:1,hose:[[74,74],[96,56],[130,44],[190,52]],gaugeOnly:1},dur:1.6};
  if(has(/脉搏/))return at('hand',[[108,64]],'press',{vein:1,pulse:/快/.test(text)?2.2:1.4,uneven:/少于/.test(text)});
  if(has(/体温/))return {...at('arm',[[42,60]],'none',{}),dur:1,late:{thermo:1}};
  // 心肺
  if(has(/^心肺/))return at('chest',[valves[0],valves[3],lungF[0],lungF[1]],'listen',heart);
  if(has(/^(心脏$|心脏杂音|杂音)/))return at('chest',valves,'listen',heart);
  if(has(/心律|心率|心音/))return at('chest',[valves[3]],'listen',heart);
  if(has(/^(双肺|肺部)$/))return at('chest',lungF,'listen',lung);
  if(has(/右上肺/))return at('chest',[lungF[0]],'listen',lung);
  if(has(/右下肺/))return at('chest',[lungF[2]],'listen',lung);
  if(has(/右侧肺|右肺/))return at('chest',[lungF[0],lungF[2]],'listen',lung);
  if(has(/左侧肺|左肺/))return at('chest',[lungF[1],lungF[3]],'listen',lung);
  if(has(/肺底|啰音|呼气/))return at('chest',[[86,102],[154,102]],'listen',lung);
  if(has(/^呼吸|胸廓|说话/))return at('chest',[[120,70]],'none',{breath:2.2,fast:/快/.test(text)});
  if(has(/胸壁/))return at('chest',[[96,70],[144,70]],'press',{sore});
  if(has(/气管/))return at('chest',[[120,14]],'press');
  if(has(/躯干/))return at('chest',[[96,60],[144,96]],'lens');
  // 口腔和咽喉
  const tonsil={big:/肿大/.test(text),pus:/脓|白色膜/.test(text)};
  if(has(/扁桃体/))return at('mouth',[[92,68],[148,68]],'torch',tonsil);
  if(has(/^(咽部|咽腔)/))return at('mouth',[[120,64]],'torch',{});
  if(has(/张口|牙齿/))return at('mouth',[[120,32]],'torch',{});
  if(has(/舌/))return at('mouth',[[120,100]],'torch',{});
  if(has(/^口腔|溃疡|基底|其余黏膜|口唇/))return at('mouth',has(/口唇/)?[[120,124]]:has(/溃疡|基底/)?[[72,90]]:[[74,66],[166,66],[120,100]],'torch',{});
  // 头颈
  if(has(/颌下淋巴结/))return at('head',[[100,102],[140,102]],'press',{sore});
  if(has(/颈前淋巴结/))return at('head',[[100,110],[140,110]],'press',{sore});
  if(has(/颈后淋巴结/))return at('head',[[98,118],[142,118]],'press',{sore});
  if(has(/颈部淋巴结/))return at('head',[[98,114],[142,114]],'press',{sore});
  if(has(/甲状腺/))return at('head',[[110,117],[130,117]],'press',{neck:1});
  if(has(/颈围/))return at('head',[[120,116]],'none',{tape:1});
  if(has(/颈部活动/))return at('head',[[120,112]],'none',{turn:1});
  if(has(/^颈部|精神与颈部/))return {...at('lie',[[34,88]],'none',{neck:/抵抗/.test(text)?.16:.5}),dur:1.3};
  if(has(/腮腺/))return at('head',[[86,78],[154,78]],'press');
  if(has(/颞肌/))return at('head',[[86,44],[154,44]],'press',{sore});
  if(has(/囟门/))return at('head',[[120,12]],'press');
  if(has(/^鼻/))return at('head',[[120,72]],'torch',{show:'nose'});
  if(has(/面部与头皮/))return at('head',[[104,24],[134,66]],'lens');
  if(has(/面色|^面部/))return at('head',[[120,56]],'torch');
  if(has(/指鼻|共济|协调/))return at('head',[[120,72]],'nose',{show:'nose'});
  // 眼和耳
  const red={redness:/充血/.test(text)};
  if(has(/瞳孔/))return at('eye',[[120,74]],'torch',{light:1,wide:/大(?!小)/.test(text)&&!/等大/.test(text),slow:/迟钝/.test(text),...red});
  if(has(/睑结膜|眼睑内面/))return at('eye',[[126,112]],'torch',{});
  if(has(/结膜|角膜|双眼/)||has(/分泌物/)&&/眼/.test(title))return at('eye',[[has(/角膜/)?120:66,76]],'torch',red);
  if(has(/上睑|顶端/))return at('eye',[[150,42]],'lens',red);
  if(has(/眼球/))return at('eye',[[120,74]],'none',{move:1});
  if(has(/指测眼压/))return at('eye',[[106,40],[140,40]],'press',{wide:1,redness:1});
  if(has(/视力/))return at('eye',[[120,74]],'none',{move:1});
  if(has(/鼓膜|外耳道/)||has(/分泌物/)&&/耳/.test(title))return at('ear',[[110,76]],'scope',{inset:1,wax:/耵聍/.test(text),inflamed:/充血/.test(text)});
  if(has(/耳后/))return at('ear',[[168,72]],'press',{sore});
  if(has(/耳郭/))return at('ear',[[140,20]],'press',{pull:1});
  if(has(/听力/))return at('ear',[[112,76]],'fork',{});
  // 腿和脚
  if(has(/膝反射/))return at('leg',[[124,52]],'hammer',{reflex:/亢进/.test(text)?1:.55});
  if(has(/踝反射/))return at('leg',[[103,104]],'hammer',{reflex:.12});
  if(has(/腱反射/))return at('leg',[[124,52]],'hammer',{reflex:/减弱/.test(text)?.16:.5});
  if(has(/踝阵挛/))return {...at('leg',[[138,122]],'press',{clonus:1}),dur:1.4};
  if(has(/小腿周径/))return {...at('leg',[[108,74,'左'],[108,74,'右']],'none',{tape:1}),flip:[1,0]};
  if(has(/左小腿|腓肠肌|^小腿/))return {...at('leg',[[98,70]],'press',{sore}),flip:[1]};
  if(has(/双下肢肌力|下肢肌力|近端肌力/))return {...at('leg',[[124,80,'左'],[124,80,'右']],'press',{push:1}),flip:[1,0]};
  if(has(/双踝|双下肢/))return {...at('leg',[[118,96,'左'],[118,96,'右']],/瘀点/.test(text)?'lens':'press',{}),flip:[1,0]};
  if(has(/^肿胀/))return at('leg',[[118,112]],'press',{swell:1});
  if(has(/骨压痛/))return at('leg',[[108,110],[128,126]],'press');
  if(has(/足背动脉/))return {...at('leg',[[132,116,'左'],[132,116,'右']],'press',{}),flip:[1,0]};
  if(has(/触觉/)||has(/^感觉/))return at('leg',[[118,90],[136,118]],'swab');
  if(has(/振动觉/))return {...at('leg',[[146,122,'左'],[146,122,'右']],'fork',{}),flip:[1,0]};
  if(has(/跖趾/))return at('leg',[[143,121]],'press',{toe:1,sore:1});
  if(/足部/.test(title))return at('leg',[has(/皮肤/)?[132,116]:[112,108]],has(/皮肤/)?'lens':'press');
  if(/膝/.test(title))return has(/活动/)?{...at('leg',[[118,90]],'none',{flex:1}),dur:1.4}:at('leg',[has(/间隙/)?[112,52]:has(/浮髌/)?[112,38]:[112,42]],has(/外观/)?'lens':'press',{sore});
  if(has(/步态|直线行走|负重|坐姿观察/))return {...at('walk',[[36,72]],'none',{}),dur:2};
  if(has(/闭眼站立/))return {...at('stand',[[120,16]],'none',{sway:1}),dur:1.5};
  if(has(/直腿抬高/))return {...at('lie',[[212,90]],'none',{leg:1.15}),dur:1.5};
  // 肩、背、手
  const deg=+(/(\d+)°/.exec(text)?.[1]||0);
  if(has(/外旋/))return {...at('shoulder',[[170,90]],'none',{outward:deg||60}),dur:1.3};
  if(has(/落臂/))return {...at('shoulder',[[176,110]],'none',{deg:90,drop:/阳性/.test(text)}),dur:1.6};
  if(has(/外展(?!力)|肩部肌力/)&&/肩/.test(title))return {...at('shoulder',[[176,110]],has(/肌力/)?'press':'none',{deg:deg||40}),dur:1.4};
  if(has(/棘突/))return at('back',[[120,60],[120,96]],'press',{sore});
  if(has(/脊柱/))return at('back',[[120,34],[120,106]],'lens');
  if(has(/肾区/))return at('back',[[96,86],[144,86]],'hammer',{kidney:1});
  if(has(/鞍区|会阴/))return at('back',[[120,132]],'swab');
  const shake=/粗大|明显/.test(text)&&/震颤|颤/.test(name)?4:/细颤/.test(text)?1.6:0;
  if(has(/屈腕/))return {...at('hand',[[116,74]],'none',{bend:1}),dur:1.5};
  if(has(/拇指/))return at('hand',[[156,30]],'press',{thumb:1});
  if(has(/桡骨/))return at('hand',[[104,62]],'press',{lump:1,sore:1});
  if(has(/腕外形/))return at('hand',[[104,62]],'lens',{lump:1});
  if(has(/手指活动/))return at('hand',[[196,70]],'none',{curl:1});
  if(has(/手指感觉/))return at('hand',[[212,50],[222,70]],'swab');
  if(has(/血运/))return {...at('hand',[[216,70]],'press',{blanch:1}),dur:1.2};
  if(has(/远端肌力/))return at('hand',[[150,76]],'press',{curl:1});
  if(has(/脱水/))return at('hand',[[70,72]],'pinch');
  if(has(/震颤|双手平举|^双手/))return at('hand',[[150,76]],/干裂|皮肤完好/.test(text)?'lens':'none',{shake});
  if(has(/手足|指缝|手背|掌|指甲/))return at('hand',[[has(/指缝/)?178:150,76]],'lens');
  if(has(/四肢肌力|言语与肌力|肌张力|近端肌肉|局灶|神经系统|^关节/))return at('stand',[[94,64],[146,64],[112,108],[128,108]],'press',{lift:1,sore});
  if(has(/触碰/))return at('hand',[[62,74]],'swab');
  if(has(/皮肤|分布|边界|形态|中央|皮损|渗出|脓疱|腕屈侧/))return at('hand',[[has(/中央|边界|皮损/)?84:58,74]],'lens');
  return {...at('talk',[[84,22]],'none',{}),dur:1.2};
}

/* 体征：汞柱血压计、电子血压计、监护仪。 */
const hose=[[74,76],[92,54],[128,40],[168,96],[186,126]];
function vitalView(kit,step){
  const v=current().v,[high,low]=v[2].split('/').map(Number),done=step>=kit.steps.length;
  if(kit.face){
    const big=kit.face==='monitor',on=step>0||kit.steps.length===1;
    return {map:'arm',dev:kit.face,on,done,v,high,low,pts:[big?[on?160:142,79]:[on?188:150,70]],tool:'none',dur:on?2.6:.4,o:{cuff:1,clip:1,hose:big?[[74,74],[90,50],[120,40],[136,46]]:[[74,74],[92,56],[112,50],[126,54]]}};
  }
  const pump=[0,0,0,8,4][step]||1,spots=[[42,60],[66,62],[96,94],[192,128],[176,116],[140,100],[180,100]];
  const p=spots[Math.min(step,6)];
  return {map:'arm',dev:'mercury',v,high,low,step,done,pts:Array(pump).fill(p),tool:step===2?'listen':step===5?'press':'none',dur:[.8,.8,.8,.22,.55,1.8,1,1][step]||1,
   o:{thermo:step>0,cuff:step>1,clip:step>6||done,hose,steth:step>2&&step<5,vein:step===5},late:{0:{thermo:1},1:{cuff:1},6:{clip:1}}[step]};
}
// 水银柱：打到收缩压以上 30，再放到舒张压以下。
const mercury=(v,sub,p)=>{const top=v.high+30,e=p<0?0:ease(p);if(v.step===3)return top*Math.min(8,sub-(p>=0?1:0)+(p>=0?e:0))/8;if(v.step===4)return top-(top+10-v.low)*(sub-(p>=0?1:0)+(p>=0?e:0))/4;return 0;};
function device(v,sub,p,t){
  if(v.dev==='mercury'){
    const m=mercury(v,sub,p),sq=v.step===3&&p>=0?hump(p)*4:0,beating=v.step===4&&m<v.high&&m>v.low;
    box(206,8,26,122,'#d9b884');px(210,12,18,106,'#f4e8cc');for(let i=0;i<=22;i++)px(i%2?222:219,114-i*4.6,i%2?5:8,1,C.dark);
    box(212,14,4,102,'#fff');const h=Math.round(m/220*101),wob=beating?Math.round(Math.sin(t*14)):0;px(212,116-h-wob,4,h+wob,C.metal2);px(212,116-h-wob,4,2,C.dark);px(202,122,34,10,'#8a6a3e');
    flesh([[178+sq,128],[184,118+sq],[198,118+sq],[206-sq,128],[198,138-sq],[184,138-sq]],{fill:C.dark,shade:'#171c26',cut:4});box(170,113,9,7,C.metal);
    if(v.step>=3&&v.step<=4){box(150,8,46,22,C.screen);const s=String(Math.round(m));digits(s,192-wide(s,3),12,C.green,3);}
    if(v.o.steth){dot(96,94,7,7,C.edge);dot(96,94,5,5,C.metal);line(curve([[98,100],[112,120],[140,132],[150,150]],false),C.dark,2);if(beating)waves(96,94,t,C.gold);}
    if(v.step===5&&p>=0){box(150,8,46,40,C.coat);ring(173,28,14,14,C.dark);line([[173,28],[173+Math.sin(p*TAU)*11,28-Math.cos(p*TAU)*11]],C.red,2);}
    return;
  }
  const run=v.pts.length&&bench.hit&&v.on&&!v.done&&p>=0,sec=p*2.6,top=v.high+30,num=!v.on?null:v.done?v.high:run?Math.round(sec<.9?top*sec/.9:top-(top-v.low+8)*Math.min(1,(sec-.9)/1.5)):'--';
  if(v.dev==='cuff'){
    box(126,6,104,76,C.coat);px(126,76,104,6,C.coat2);box(132,12,92,44,v.on?'#a9bd98':'#7f8b74');
    if(v.on){const hi=String(num),lo=v.done?String(v.low):'--',pr=v.done?String(v.v[1]):'--';digits(hi,184-wide(hi,4),15,'#1f2c22',4);digits(lo,184-wide(lo,3),38,'#1f2c22',3);digits(pr,220-wide(pr,2),43,'#1f2c22',2);if(run&&(t*4|0)%2)dot(208,24,4,4,'#4a5a44');if(v.done)dot(208,24,4,4,C.red);}
    dot(150,68,7,6,C.edge);dot(150,67,5,5,v.on?C.green:C.metal);dot(188,68,14,6,C.edge);dot(188,67,12,5,v.on?C.gold:C.metal);
  }else{
    box(128,4,106,82,C.metal);px(128,80,106,6,C.metal2);box(134,9,94,62,C.screen);
    if(v.on){
     const wav=(y,c,f)=>{let l=null;for(let i=0;i<38;i++){const u=(i/38*2+t*1.2)%1.1,Y=Math.round(y-f(u));if(Math.abs(i-(t*24%38))<2){l=null;continue;}px(136+i,l==null?Y:Math.min(l,Y),1,l==null?1:Math.abs(l-Y)+1,c);l=Y;}};
     wav(24,C.green,u=>10*Math.exp(-(((u-.4)/.03)**2))-3*Math.exp(-(((u-.47)/.03)**2))+3*Math.exp(-(((u-.72)/.07)**2)));wav(46,C.cyan,u=>8*Math.exp(-(((u-.45)/.14)**2))+3*Math.exp(-(((u-.75)/.1)**2)));
     const s=(a,y,c,k=2)=>digits(a,224-wide(a,k),y,c,k);s(String(v.v[1]),12,C.green,3);const bp=v.done?v.v[2]:num==='--'?'--/--':String(num);s(bp,31,'#ff9c86',2);s(String(v.v[3]),44,C.cyan,2);s(String(v.v[0]),58,C.gold,2);}
    dot(142,78,5,4,C.edge);dot(142,77,3,3,v.on?C.green:C.red);box(152,74,16,7,v.on?C.gold:C.coat2);
  }
}

/* 画一帧 */
const cache={};
function viewOf(k,kit,step){
  if(k===4)return vitalView(kit,step);
  if(k>5)return labView(k,kit,step);
  const n=Math.min(step,kit.steps.length-1);
  if(kit.lungs)return {map:'back',pts:[[[92,46],[148,46],[86,74],[154,74],[86,102],[154,102]][n]],tool:'listen',o:lungSound(n)};
  const [name,text]=checksOf()[n].split('|'),view=rowView(current().exam[0],name,text);
  // 眼、耳、手、肩画的是左侧，查右侧时左右翻过来。
  const part={eye:'眼',ear:'耳',hand:'腕',shoulder:'肩'}[view?.map];
  if(part&&!view.flip&&(/^右/.test(name)||!/^左/.test(name)&&new RegExp('右'+part).test(JSON.stringify(current()))))view.flip=view.pts.map(()=>1);
  return view;
}
// 背后听诊：结果里写了哪一侧、哪一段，就在哪里听到。
function lungSound(n){
  const side=n%2?'右':'左',low=n>3,rows=checksOf().filter(r=>/肺|啰音|哮鸣|呼气/.test(r.split('|')[0])),mine=rows.filter(r=>{const a=r.split('|')[0];return a.includes(side)&&(!/[上下]肺/.test(a)||/下肺/.test(a)===low||n>1&&n<4)||!/[左右]/.test(a);}).map(r=>r.split('|')[1]).join('，');
  return {lungs:1,sound:'breath',wheeze:/哮鸣/.test(mine)&&!/无哮/.test(mine),crackle:/湿啰/.test(mine)&&!/未闻|无湿/.test(mine),weak:/低|减弱/.test(mine)};
}
function paint(cv,view,t){
  g=cv.getContext('2d');px(0,0,W,H,C.bg);
  const b=bench,hit=b.hit,sub=b.pump||0,over=b.step>=benchKit(b.k).steps.length,i=Math.min(sub,view.pts.length-1),p=hit?Math.min(1,(performance.now()-hit.at)/1000/hit.dur):over&&view.keep?1:-1;
  const flip=view.flip?.[i],o={...view.o,...(hit&&p>.25?view.late:{})};
  o.n=over?view.pts.length:sub+(p>.5?1:0);o.f=over?1:(sub+Math.max(0,p))/view.pts.length;o.at=!hit&&b.mouse&&!over?[flip?W-b.mouse[0]:b.mouse[0],b.mouse[1]]:view.pts[i];
  if(o.last&&i<view.pts.length-1)o.sore=false;
  if(view.arms)o.puff=p>=0?hump(p)*2:0;
  if(view.dev==='mercury'){const m=mercury(view,hit?sub+1:sub,p)/(view.high+30);if(view.step===3||view.step===4)o.puff=m*2;}
  else if(view.dev&&hit&&view.on)o.puff=p<.35?p/.35*2:2*(1-(p-.35)/.65);
  g.save();if(flip){g.translate(W,0);g.scale(-1,1);}
  maps[view.map](o,p,t);
  if(view.dev)device(view,hit?sub+1:sub,p,t);
  // 已经点过的位置留一个小记号
  if(!view.dev&&!view.flip&&!view.plain)for(let j=0;j<(over?view.pts.length:i);j++){const [x,y]=view.pts[j];dot(x,y,4,4,C.edge);dot(x,y,3,3,C.green);}
  const spot=view.pts[i],hover=!hit&&b.mouse,[x,y]=hit||!hover?spot:hover;
  if(o.pulse&&p>=0){const u=(t*o.pulse*(o.uneven?1+.3*Math.sin(t*5):1))%1;ring(x,y,6+u*16,5+u*12,C.sore,2);}
  if(!over&&(hit||hover))tools[view.tool](flip&&hover&&!hit?W-x:x,y,hit?p:-1,t,o);
  g.restore();
}
let raf=0;
function run(view){
  cancelAnimationFrame(raf);const cv=dialog.querySelector('canvas.scope');if(!cv)return;
  const at=bench,quiet=document.body.classList.contains('still');let last=0;
  cv.parentElement.onpointermove=e=>{if(e.pointerType==='touch')return;const r=cv.getBoundingClientRect();at.mouse=[(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H];};
  cv.parentElement.onpointerleave=()=>{at.mouse=null;};
  const frame=now=>{if(bench!==at||!cv.isConnected)return;if(now-last>(at.hit?14:58)){last=now;paint(cv,view,quiet?.4:now/1000);}if(!quiet||at.hit)raf=requestAnimationFrame(frame);};
  paint(cv,view,quiet?.4:performance.now()/1000);raf=requestAnimationFrame(frame);
}
// 点一下：手或仪器先做完动作，再算完成这一处。没等做完又点一下，就直接跳到下一处；下一处已经标出来的，返回 true，接着做那一处。
function press(view,after,k,kit){
  if(bench.hit){const go=bench.hit.ahead;clearTimeout(bench.hit.timer);bench.hit=null;after();return go;}
  if(document.body.classList.contains('still')){after();return;}
  const at=bench,sec=timeOf(view);
  at.hit={at:performance.now(),dur:sec,timer:setTimeout(()=>{if(bench!==at||!dialog.open)return;at.hit=null;after();},sec*1000)};
  if(!(at.hit.ahead=ahead(k,kit,view)))dialog.querySelector('.scope-box').classList.add('busy');
}
function html(k,kit,view,done){
  return `<div class="device scope-box"><canvas class="scope" width="${W}" height="${H}" role="img" aria-label="${kit.title}"></canvas>${done?'':spotAt(k,kit,view,bench.step,Math.min(bench.pump||0,view.pts.length-1))}</div>`;
}
function spotAt(k,kit,view,step,n){
  const [x0,y,side]=view.pts[n],x=view.flip?.[n]?W-x0:x0,many=view.pts.length>1;
  const name=kit.auto?kit.auto:side?side+(/^[左右]$/.test(side)?'侧':''):kit.steps[Math.min(step,kit.steps.length-1)];
  return `<button class="spot ${x>150?'left':''} ${y>112?'up':''}" data-do="sensor:${k*10+step}" style="left:${x/W*100}%;top:${y/H*100}%"><i aria-hidden="true"></i><span>${name}${many&&!side&&!kit.auto?`<small>${n+1} / ${view.pts.length}</small>`:''}</span></button>`;
}
// 这一下还没做完，就先把下一处标出来，点它会直接接着做。换了部位的要等画面换过去。
function ahead(k,kit,view){
  const n=(bench.pump||0)+1,more=n<view.pts.length,step=bench.step+(more?0:1),next=more?view:step<kit.steps.length?viewOf(k,kit,step):null;
  if(kit.auto||!next||next.map!==view.map||!view.flip?.[n-1]!==!next.flip?.[more?n:0])return false;
  dialog.querySelector('.scope-box .spot').outerHTML=spotAt(k,kit,next,step,more?n:0);
  return true;
}
// 动作做得利落一些，连着点时不用等。
const timeOf=view=>(view.dur||dur[view.tool]||1)*.45;
return {viewOf,html,run,press,paint,art:{W,H,TAU,C,px,poly,curve,line,oval,dot,ring,flesh,box,turn,digits,wide,ease,hump,maps,tools,dur,at,pen:()=>g}};
})();

// 化验、心电图、超声、片子和各种小检查的画面，画法和 scope.js 一样。
// labScenes 按检查名称给出每一步的画面。结果只跟着报告走，例如试纸显几条线、镜下有没有菌丝。
const labView=(()=>{
const {W,H,TAU,C,px,poly,curve,line,dot,ring,flesh,box,turn,digits,wide,ease,hump,maps,tools,dur,at,pen}=scope.art;
const swing=(l,x,y,a)=>turn(l.map(([m,n])=>[m-x,n-y]),x,y,a);
const rough=(x,y)=>{const n=Math.sin(x*12.9898+y*78.233)*43758.5453;return n-Math.floor(n);};
const table=()=>{px(0,0,W,H,C.wood);for(let y=0;y<H;y+=24){px(0,y,W,1,'#8a5431');px(0,y+1,W,1,'#bd7d4e');}};
const alpha=(a,f)=>{const g=pen();g.globalAlpha=a;f();g.globalAlpha=1;};
const paper=(x,y,w,h)=>{px(x+3,y+3,w,h,'#7a4a2b');box(x,y,w,h,'#fff8e6');};
const glass='#dff1f2',blood='#b5302c',serum='#eac268';
const drops=(x,y,to,t,c)=>{for(let i=0;i<2;i++){const u=(t*1.6+i/2)%1;dot(x,y+(to-y)*u*u,2,3,c);}};
const dropper=(x,y,c)=>{line([[x,y],[x+16,y-20]],C.edge,8);line([[x,y],[x+16,y-20]],glass,5);line([[x+3,y-4],[x+9,y-12]],c,3);line([[x+17,y-21],[x+24,y-30]],C.edge,12);line([[x+17,y-21],[x+24,y-30]],C.red,9);};
const tube=(x,y,h,c,fill=.6,cap=C.metal2)=>{box(x-5,y,10,h,glass);px(x-5,y+h*(1-fill),10,h*fill,c);px(x-4,y+2,2,h-4,'#fff');box(x-6,y-6,12,6,cap);};

/* 纸和卡片，俯视桌面 */
maps.form=(o,p)=>{table();paper(74,8,92,126);px(82,16,44,6,C.edge);for(let i=0;i<4;i++){const y=34+i*22;box(84,y,10,10,'#fff',C.mark);px(100,y+1,54-i*7%20,3,C.mark);px(100,y+6,40,2,C.shade);if(p>=0&&p*4>i)line([[85,y+4],[88,y+8],[95,y-2]],'#2f8f5b',3);}
 const q=p<0?0:p*3.9,y=36+Math.floor(q)*22;line([[98,y+4],[122,y-20]],C.edge,6);line([[98,y+4],[122,y-20]],'#3f6fa0',4);};
maps.cassette=(o,p,t)=>{table();px(63,45,118,58,'#7a4a2b');box(60,42,118,58,'#fbfbf7');px(60,94,118,6,'#d5dbdc');dot(82,70,11,11,C.metal2);dot(82,70,9,9,o.read||p>.4?'#c9a8a0':'#e9eef0');box(108,60,54,20,'#eef3f4');
 const wet=o.read?1:Math.max(0,p);if(!o.read){dropper(84,52-(p<0?8:0),o.fluid||'#8fc7e0');if(p>=0)drops(83,54,70,t,o.fluid||'#8fc7e0');}
 px(109,61,52*wet,18,'#e3d6e4');const e=o.read?(p<0?0:p):0;if(e>.35)alpha(Math.min(1,(e-.35)*3),()=>px(148,61,4,18,'#a03a5a'));if(o.pos&&e>.65)alpha(Math.min(1,(e-.65)*3),()=>px(124,61,4,18,'#b85a78'));
 if(o.read){ring(204,36,18,18,C.edge,3);dot(204,36,17,17,'#fff');const a=(p<0?0:p)*TAU*2;line([[204,36],[204+Math.sin(a)*13,36-Math.cos(a)*13]],C.red,2);line([[204,36],[204+Math.sin(a/12)*8,36-Math.cos(a/12)*8]],C.dark,2);}};
maps.card=(o,p,t)=>{table();paper(66,34,108,76);px(74,42,60,5,C.mark);box(84,58,72,38,'#f4efe0',C.mark);dot(104,78,11,9,'#a98056');dot(136,78,11,9,'#a98056');
 const e=o.read?(p<0?0:p):0;if(o.pos&&e>.2)alpha(Math.min(.95,e),()=>{dot(104,78,13,11,'#3e6fb8');dot(136,78,13,11,'#3e6fb8');});if(!o.read){const x=p>.5?136:104;dropper(x+2,60-(p<0?8:0),'#8fc7e0');if(p>=0)drops(x+1,62,76,t,'#8fc7e0');}};
maps.sample=(o,p)=>{table();const y=p<0?0:hump(p)*10;box(66,50,54,60,'#f7fbfb');px(66,62,54,48,glass);px(66,86,54,24,o.c||'#a98056');box(62,42,62,9,o.lid||'#4d8ad0');px(76,66,34,12,'#fff');px(80,70,24,2,C.mark);line([[150,60+y],[192,24+y]],C.edge,5);line([[150,60+y],[192,24+y]],'#e9d9b6',3);dot(148,62+y,6,5,p>.5?o.c||'#a98056':'#fff');paper(150,86,56,38);dot(178,104,p>.5?9:0,7,o.c||'#a98056');};
maps.cup=(o,p)=>{table();const x=p<0?150:150-ease(p)*46;paper(26,22,70,96);for(let i=0;i<4;i++){dot(38,38+i*21,5,5,C.deep);px(50,34+i*21,36,3,C.mark);px(50,40+i*21,24,2,C.shade);}flesh([[x-20,64],[x+22,64],[x+17,116],[x-15,116]],{fill:'#f4fbfb',shade:'#c9dfe2',round:false});px(x-14,84,30,2,C.mark);px(x-13,96,20,2,C.mark);box(x-24,54,50,11,'#4d8ad0');tools.press(x+26,86,-1,0,{});};
maps.strip=(o,p)=>{table();const e=p<0?0:p;box(28,52,46,60,glass);px(28,72,46,40,'#e8cf6b');const pads=['#e7d36a','#e9a86c','#9fcf9a','#e6c3b0','#d9b0c8','#c9d79a'],off=['#e7d36a','#c96a4c','#5fae86','#c88aa0','#8a5a9a','#a8b45a'];
 paper(150,14,70,116);for(let i=0;i<6;i++)for(let j=0;j<4;j++){px(158+j*14,22+i*18,10,12,pads[i]);alpha(j/3,()=>px(158+j*14,22+i*18,10,12,off[i]));}
 const x=e<.35?50+ease(e/.35)*0:50+ease((e-.35)/.4)*82,y=e<.35?10+ease(e/.35)*24:34-ease((e-.35)/.4)*20;box(x,y,10,86,'#fff');for(let i=0;i<6;i++){px(x+1,y+8+i*13,8,9,pads[i]);if(o.bad&&e>.6&&(i===0||i===4||i===3))alpha(Math.min(1,(e-.6)*3),()=>px(x+1,y+8+i*13,8,9,off[i]));}
 px(28,72,46,40,'#e8cf6b');box(28,110,46,3,glass);};
maps.slide=(o,p,t)=>{table();px(47,55,150,44,'#7a4a2b');box(44,52,150,44,glass);px(44,52,28,44,'#f7fbfb');px(50,62,16,3,C.mark);px(50,69,12,2,C.mark);
 const e=p<0?0:ease(p);if(o.mode==='smear'){alpha(.8,()=>poly(curve([[96,66],[100+e*62,64],[104+e*66,74],[100+e*62,84],[96,82],[90,74]]),o.c||'#d9b7a0'));line([[104+e*62,74],[146+e*50,36]],C.edge,6);line([[104+e*62,74],[146+e*50,36]],glass,4);}
 else{alpha(.8,()=>dot(128,74,18+e*8,13+e*3,o.c||'#d9b7a0'));dropper(130,56-(p<0?8:0),o.fluid||'#8fc7e0');if(p>=0)drops(129,58,74,t,o.fluid||'#8fc7e0');if(e>.85)alpha(.5,()=>box(106,54,46,40,'#fff'));}};

/* 皮肤和指尖 */
maps.patch=(o,p)=>{px(0,0,W,H,C.body);for(let i=0;i<60;i++)px(rough(i,1)*W,rough(i,2)*H,2,1,C.shade);const q=curve([[92,40],[130,30],[164,46],[172,78],[152,106],[116,112],[84,96],[76,64]]);if(!o.wipe){poly(q,'#e7b3a4');poly(curve([[104,54],[130,48],[150,58],[154,78],[140,92],[116,96],[98,84],[94,68]]),'#ecd3c9');for(let i=0;i<26;i++){const a=i/26*TAU;px(124+Math.cos(a)*43,71+Math.sin(a)*36,5,3,'#fbf6ee');}}else{poly(q,'#e7b3a4');if(p>=0)alpha(.4,()=>dot(124,72,60*ease(p),46*ease(p),'#eafaff'));}};
tools.blade=(x,y,p,t)=>{const s=p<0?6:Math.sin(p*22)*5;line([[x+s,y],[x+52+s,y-34]],C.edge,7);line([[x+20+s,y-13],[x+52+s,y-34]],C.metal2,5);poly([[x+s,y+2],[x+22+s,y-17],[x+26+s,y-9]],C.metal);if(p>=0)for(let i=0;i<5;i++)px(x-6+s+i*4,y+4+(i%2)*3,3,2,'#fbf6ee');};
tools.cotton=(x,y,p)=>{const s=p<0?0:Math.sin(p*14)*8;line([[x+4+s,y-4],[x+44+s,y-40]],C.edge,4);line([[x+10+s,y-4],[x+50+s,y-34]],C.edge,4);line([[x+4+s,y-4],[x+44+s,y-40]],C.metal,2);line([[x+10+s,y-4],[x+50+s,y-34]],C.metal,2);dot(x+s,y,10,9,C.edge);dot(x+s,y,9,8,'#fff');dot(x-3+s,y-2,3,3,'#eaf3f5');};
tools.dropper=(x,y,p,t,o)=>{dropper(x+2,y-24,o.fluid||'#8fc7e0');if(p>=0)drops(x,y-20,y,t,o.fluid||'#8fc7e0');};
tools.gel=(x,y,p,t)=>{line([[x+6,y-10],[x+30,y-46]],C.edge,18);line([[x+6,y-10],[x+30,y-46]],'#eef6fb',14);line([[x+14,y-22],[x+22,y-34]],'#4d8ad0',12);line([[x,y-2],[x+5,y-9]],C.edge,6);line([[x,y-2],[x+5,y-9]],C.metal,4);if(p>=0)dot(x,y+2,4+p*7,3+p*4,'#a8dcf0');};
maps.finger=(o,p)=>{const e=p<0?0:p;flesh([[-20,38],[70,40],[140,44],[178,52],[196,72],[178,94],[140,102],[70,106],[-20,108]]);line(curve([[70,44],[64,72],[70,102]],false),C.mark);for(let i=1;i<5;i++)line(curve([[196-i*8-8,72-i*6],[196-i*8-18,72],[196-i*8-8,72+i*6]],false),C.shade);
 if(o.drop){const r=o.drop==='new'?(e>.45?(e-.45)*16:0):o.drop==='wipe'?(e>.4?0:8):8;if(r>0){dot(166,72,r+1,r+1,C.edge);dot(166,72,r,r,blood);px(162,68,3,3,'#f0a19a');}}
 if(o.drop==='new'){const x=e<.4?200-ease(e/.4)*22:178+ease((e-.4)*3)*22;box(x,60,46,24,'#4d8ad0');px(x,60,46,6,'#8ab8e8');box(x-6,66,6,12,C.metal);}
 if(o.meter){const x=e<.3?26*(1-ease(e/.3)):0;line([[172+x,72],[192+x,72]],C.edge,10);line([[172+x,72],[192+x,72]],'#fff',7);if(e>.3)line([[172,72],[172+(e-.3)*24,72]],blood,4);box(190+x,40,44,66,'#3d5a80');box(195+x,47,34,26,'#a9bd98');dot(212+x,90,6,6,C.gold);if(e>.7){const s=String(o.meter);digits(s,212-wide(s,2)/2+x,54,'#1f2c22',2);}else if(e>.35)for(let i=0;i<3;i++)px(201+i*9,58,5,4,(e*12|0)%3===i?'#1f2c22':'#8a9c7c');}};

/* 抽血、离心、比色 */
maps.draw=(o,p,t)=>{maps.arm({},p,t);const e=p<0?0:ease(p);const w=o.band?1:e;if(w>0){line([[58-w*0,82],[58+22*w,82-30*w]],C.edge,9);line([[58,82],[58+22*w,82-30*w]],'#d08a4a',6);if(w>.9){line([[80,52],[92,44]],'#d08a4a',5);line([[80,52],[94,54]],'#d08a4a',4);}}
 line(curve([[84,80],[98,96],[118,102]],false),'#7fa6c4',w>.5?3:1);
 if(o.needle){const d=(1-e*3>0?1-e*3:0)*18,x=100+d,y=92-d;line([[x,y],[x+14,y-10]],C.metal,2);line([[x+14,y-10],[x+28,y-20]],C.edge,9);line([[x+14,y-10],[x+28,y-20]],'#6fa8d8',6);line([[x+28,y-20],[x+64,y-46]],C.edge,17);line([[x+28,y-20],[x+64,y-46]],glass,13);if(e>.4)line([[x+30,y-22],[x+30+34*(e-.4)/.6,y-22-24*(e-.4)/.6]],blood,11);line([[x+66,y-47],[x+72,y-52]],o.cap||'#8a5ab0',17);}};
maps.spin=(o,p,t)=>{px(0,0,W,H,'#2b3b50');box(26,8,128,128,C.metal);px(26,130,128,6,C.metal2);dot(90,72,56,56,C.edge);dot(90,72,53,53,C.metal2);const a=p<0?0:ease(p)*TAU*(p<1?5:0);dot(90,72,46,46,'#55637a');
 for(let i=0;i<6;i++){const [m,n]=turn([[0,-14],[0,-40]],90,72,a+i*TAU/6);line([m,n],C.edge,11);line([m,n],glass,8);const k=turn([[0,-28],[0,-40]],90,72,a+i*TAU/6);line(k,o.c||blood,7);}
 dot(90,72,9,9,C.metal);if(p>=0&&p<1)for(let i=0;i<3;i++)ring(90,72,30+i*8,30+i*8,'#8fa3b8');
 box(166,14,60,116,'#d9cdb2');box(172,20,48,20,C.screen);const n=p<0?0:Math.round(hump(p)*30)*100;digits(n,216-wide(n,2),26,C.green,2);dot(196,66,13,13,C.edge);dot(196,66,11,11,'#4b4f57');line([[196,66],[196+Math.sin(p*4)*9,66-Math.cos(p*4)*9]],'#fff',3);
 const s=p<0?0:p;px(190,90,13,34,C.edge);px(192,92,9,30,o.c||blood);if(o.layers&&s>.5)px(192,92,9,16*(s-.5)*2,serum);};
maps.rack=(o,p,t)=>{table();box(48,82,148,40,'#d8b98a');px(48,82,148,6,'#f0d8ae');for(let i=0;i<3;i++){const x=78+i*44;tube(x,48,60,o.n>i?['#7fc4b8','#d98a9a','#e0b04c'][i]:serum,.62,'transparent');px(x-8,96,16,14,'#d8b98a');}const i=Math.min(2,Math.max(0,o.n-(p>.5?1:0)));if(o.n<3||p>=0&&p<1){dropper(80+i*44,38-(p<0?6:0),['#4fa89a','#c0607a','#c99030'][i]);if(p>=0)drops(79+i*44,40,66,t,['#4fa89a','#c0607a','#c99030'][i]);}};
maps.reader=(o,p,t)=>{px(0,96,W,48,C.wood);px(0,96,W,2,'#c98a55');box(24,26,190,84,C.coat);px(24,102,190,8,C.coat2);box(94,34,110,54,C.screen);const e=p<0?0:p;for(let i=0;i<9;i++){const h=8+rough(i,3)*30,v=p<0?2:Math.min(h,h*Math.max(0,e*2.4-i*.14));px(101+i*11,82-v,7,v,i%3?C.cyan:C.green);}box(38,40,38,38,'#4b4f57');const y=e<.3?18-ease(e/.3)*0+ease(e/.3)*24:42;px(50,y,14,30,C.edge);px(52,y,10,28,'#e0b04c');if(e>.3&&e<1){alpha(.7,()=>px(64,54,30,4,C.gold));}px(38,66,38,12,'#4b4f57');for(let i=0;i<3;i++)dot(112+i*16,96,4,3,e*3>i?C.green:C.metal2);};

/* 显微镜：转旋钮，视野从模糊到清楚 */
const cells={
 hypha(d){for(let i=0;i<5;i++){const a=i*1.3,x=170+Math.cos(a)*20,y=70+Math.sin(a)*24,q=curve([[x-34,y-10+i*5],[x-10,y+4-i*3],[x+12,y-8],[x+36,y+12-i*4]],false);line(q.map(([m,n])=>[m+d,n]),'#5f7f5a',3);line(q.map(([m,n])=>[m+d,n]),'#cfe0c4',1);}},
 yeast(d){line(curve([[132,92],[156,78],[176,84],[206,58]],false).map(([m,n])=>[m+d,n]),'#6f5a90',4);line(curve([[140,46],[160,56],[186,44]],false).map(([m,n])=>[m+d,n]),'#6f5a90',4);for(let i=0;i<14;i++){const x=134+rough(i,5)*72,y=36+rough(i,6)*68;dot(x+d,y,4,3,'#7d68a0');dot(x+4+d,y-3,2,2,'#7d68a0');}},
 mite(d){const x=172+d;for(const s of [-1,1])for(let i=0;i<2;i++){line([[x+s*14,58+i*24],[x+s*26,52+i*32]],'#8a6a3e',3);}dot(x,70,20,17,'#8a6a3e');dot(x,70,18,15,'#d9b77c');for(let i=0;i<4;i++)line(curve([[x-12,62+i*6],[x,60+i*6],[x+12,62+i*6]],false),'#b08d55');dot(x,53,6,4,'#a37c46');dot(140+d,96,8,5,'#a37c46');dot(140+d,96,6,3,'#efdcb0');dot(152+d,100,8,5,'#a37c46');dot(152+d,100,6,3,'#efdcb0');},
 white(d){for(let i=0;i<13;i++){const x=130+rough(i,7)*80,y=32+rough(i,8)*76;dot(x+d,y,7,7,'#8c93a8');dot(x+d,y,6,6,'#dfe3ec');for(let j=0;j<4;j++)px(x-3+rough(i,j)*6+d,y-3+rough(j,i)*6,2,2,'#7a7fa0');}},
 few(d){for(let i=0;i<4;i++){const x=136+rough(i,17)*68,y=36+rough(i,18)*68;dot(x+d,y,6,6,'#8c93a8');dot(x+d,y,5,5,'#e4e8ef');px(x-1+d,y-1,3,3,'#7a7fa0');}cells.skin(d);},
 skin(d){for(let i=0;i<6;i++){const x=134+rough(i,27)*74,y=34+rough(i,28)*72,q=[[x-10,y-4],[x+1,y-9],[x+11,y-1],[x+4,y+9],[x-8,y+6]].map(([m,n])=>[m+d,n]);poly(q,'#e6ddd0');line(q,'#c3b6a4',1,true);}}
};
maps.micro=(o,p)=>{table();const f=o.f;
 // 镜身
 flesh([[14,122],[86,122],[92,136],[8,136]],{fill:'#3c4557',shade:'#262d3b',round:false});line([[78,120],[82,70],[62,38]],C.edge,15);line([[78,120],[82,70],[62,38]],'#4a566c',11);line([[34,20],[54,60]],C.edge,17);line([[34,20],[54,60]],C.metal,13);line([[29,12],[35,22]],C.edge,13);line([[29,12],[35,22]],C.dark,10);line([[54,62],[58,74-(1-f)*4]],C.edge,10);line([[54,62],[58,74-(1-f)*4]],C.metal2,7);box(26,86,54,6,C.dark);px(36,82,36,4,glass);box(46,102,18,10,C.gold);
 dot(84,100,11,11,C.edge);dot(84,100,9,9,C.metal);const a=f*9;for(let i=0;i<6;i++){const u=a+i*TAU/6;px(83+Math.cos(u)*7,99+Math.sin(u)*7,2,2,C.metal2);}
 // 视野
 dot(170,70,61,61,'#0a121c');dot(170,70,57,57,'#f4f1df');const g=pen();g.save();g.beginPath();g.arc(170,70,56,0,TAU);g.clip();const d=(1-Math.min(1,f*1.05))*12,show=()=>{cells.skin&&o.see!=='few'&&o.see!=='white'&&cells.skin(0);cells[o.see](0);};
 if(d<.7)show();else for(const m of [-d,0,d]){g.save();g.globalAlpha=.3;g.translate(m,m*.4);show();g.restore();}
 g.restore();ring(170,70,57,57,C.dark,2);};

/* 吹气类：侧脸和仪器 */
const profile=(tilt=0)=>{flesh([[14,160],[18,122],[38,112],[40,96],[76,98],[80,114],[104,124],[110,160]],{fill:C.tint,shade:C.deep});const q=[[34,14],[60,6],[84,14],[92,32],[93,44],[104,60],[95,66],[98,74],[92,78],[94,86],[84,97],[64,98],[42,98],[28,72],[22,40]];flesh(swing(q,60,96,tilt),{cut:3});poly(curve(swing([[34,15],[60,7],[84,15],[90,28],[68,28],[54,40],[48,60],[34,74],[24,46]],60,96,tilt)),C.tint);};
maps.blow=(o,p,t)=>{const e=p<0?0:p,air=p>=0&&p<1;profile();const mouth=[100,76];
 if(o.dev==='bag'){line([mouth,[126,76]],C.edge,7);line([mouth,[126,76]],'#fff',5);const n=o.full?1:ease(e),q=curve([[126,70],[142,60-n*22],[186,54-n*26],[212,76],[186,96+n*26],[142,92+n*22],[126,82]]);poly(q,'#9fc4e8');poly(q,'#c3dcf4',5);line(q,C.edge,2,true);box(158,68,24,16,'#fff');digits(o.no,166,71,C.dark,2);}
 if(o.dev==='cup'){const a=-ease(e*1.6)*1,q=l=>swing(l,104,72,a);poly(q([[102,58],[128,58],[124,92],[106,92]]),C.edge);poly(q([[104,60],[126,60],[122,90],[108,90]]),glass);poly(q([[105,68+e*18],[125,68+e*18],[122,90],[108,90]]),'#f0c25a');dot(196,50,29,29,C.edge);dot(196,50,27,27,'#fff');for(let i=0;i<12;i++)px(195+Math.sin(i/12*TAU)*22,49-Math.cos(i/12*TAU)*22,2,2,C.dark);line([[196,50],[196+Math.sin(e*Math.PI)*19,50-Math.cos(e*Math.PI)*19]],C.red,2);line([[196,50],[202,40]],C.dark,3);}
 if(o.dev==='spray'){const y=p>=0&&p<.4?3:0;box(102,68,20,12,'#5a9bd4');box(114,40+y,16,40-y,'#5a9bd4');box(117,30+y,10,12,C.metal);if(air)for(let i=0;i<14;i++)px(98-rough(i,t*9|0)*10,72+rough(i,(t*9|0)+4)*8,2,2,'#fff');}
 if(o.dev==='spiro'){line(curve([[100,76],[120,78],[134,96],[150,104]],false),C.edge,9);line(curve([[100,76],[120,78],[134,96],[150,104]],false),'#eef3f5',6);box(142,10,88,88,C.coat);box(148,16,76,64,C.screen);line([[154,20],[154,76],[220,76]],C.metal2);const f=(x,k)=>76-k*50*Math.min(1,x/8)*Math.exp(-Math.max(0,x-8)/20);const draw=(k,c,u)=>{const q=[];for(let x=0;x<=62*u;x+=2)q.push([154+x,f(x,k)]);if(q.length>1)line(q,c,2);};if(o.prev)draw(o.prev,'#7a8f98',1);if(o.gain)draw(o.gain,C.green,e);for(let i=0;i<3;i++)dot(162+i*18,89,4,3,i===((t*2|0)%3)&&air?C.gold:C.metal2);}
 if(o.dev==='peak'){box(102,68,118,18,'#fbfbf7');px(102,82,118,4,C.metal);for(let i=0;i<=14;i++)px(116+i*7,68,1,i%2?4:7,C.dark);const reach=o.gain*92,x=118+reach*(e<.25?ease(e*4):1)*(p<0?0:1);if(o.prev)px(118+o.prev*92,76,3,6,C.metal2);box(x,74,5,9,C.red);}
 if(air&&o.dev!=='cup'&&o.dev!=='spray')for(let i=0;i<3;i++){const u=(t*3+i/3)%1;px(104+u*20,74+(i-1)*2,4,1,'#8fc7e0');}
};

/* 躺下、坐起、站立 */
maps.situp=(o,p,t)=>{const e=p<0?0:ease(p),up=o.down?1-e:o.up?e:0,a=up*1.42-(o.hang?.22*(1-up):0);const g=pen();g.save();g.translate(0,18);box(8,104,224,10,'#5f8fb8');px(8,114,224,4,'#3d6488');px(o.hang?66:24,118,8,14,C.metal2);px(206,118,8,14,C.metal2);if(o.hang)px(0,100,54,20,C.bg);
 flesh([[122,84],[176,90],[222,94],[230,86],[234,98],[222,104],[170,104],[122,104]]);const T=l=>swing(l,124,94,a);
 flesh(T([[54,80],[84,74],[118,80],[132,90],[128,104],[56,104]]),{fill:C.tint,shade:C.deep});flesh(T([[62,86],[54,84],[46,72],[32,70],[20,80],[20,94],[32,104],[48,102],[64,102]]));flesh(T([[72,90],[106,94],[132,96],[132,103],[104,102],[72,99]]),{cut:2});
 g.restore();
 if(o.eyes){box(150,8,82,42,C.edge);px(152,10,78,38,C.body);const w=p>.45||p===1;for(const x of [172,210]){const j=w&&p<1?Math.sin(t*16)*3:0;poly(curve([[x-15,29],[x,19],[x+15,29],[x,38]]),'#fff');dot(x+j,29,7,7,'#6d8f98');dot(x+j,29,3,3,C.dark);line(curve([[x-15,29],[x,19],[x+15,29]],false),C.edge,2);if(w&&p<1)line(curve([[x-8,16],[x,13],[x+8,16]],false),C.gold,2);}}
 if(o.bp||o.clock)gauge(o,p);if(o.bp){g.translate(0,18);const q=T([[84,87],[98,89],[97,101],[83,99]]);poly(q,C.edge);poly(q,'#566688',2);g.translate(0,-18);}};
const gauge=(o,p)=>{if(o.clock){dot(200,34,25,25,C.edge);dot(200,34,23,23,'#fff');for(let i=0;i<12;i++)px(199+Math.sin(i/12*TAU)*19,33-Math.cos(i/12*TAU)*19,2,2,C.dark);const a=(p<0?0:p)*TAU*5/12;line([[200,34],[200+Math.sin(a)*17,34-Math.cos(a)*17]],C.red,2);return;}
 box(150,6,80,46,C.coat);box(155,10,70,34,'#a9bd98');const [h,l]=o.bp,e=p<0?0:p,n=e>=.95?h:e<=0?'--':Math.round(e<.35?(+h+30)*e/.35:+h+30-(+h+40-l)*(e-.35)/.6);digits(n,220-wide(n,3),13,'#1f2c22',3);digits(e>=.95?l:'--',220-wide(e>=.95?l:'--',2),32,'#1f2c22',2);};
maps.standbp=(o,p,t)=>{maps.stand({sway:o.sway},p,t);px(133,50,8,11,C.edge);px(134,51,6,9,'#566688');line(curve([[140,56],[158,60],[170,52]],false),C.metal2,2);gauge(o,p);};

/* 视力表 */
const letterE=(x,y,s,d,c)=>{const u=s/5,f=(a,b,w,h)=>{const m=[[a,b,w,h],[5-b-h,a,h,w],[5-a-w,5-b-h,w,h],[b,5-a-w,h,w]][d];px(x+m[0]*u,y+m[1]*u,m[2]*u,m[3]*u,c);};f(0,0,1,5);f(1,0,4,1);f(1,2,4,1);f(1,4,4,1);};
const eChart=(x,y,k=1)=>{box(x,y,92*k,132*k,'#fdfdf6');const rows=[[20,1],[15,2],[10,4],[5,6]];let Y=y+6*k;for(const [s,n] of rows){const gap=(92*k-n*s*k)/(n+1);for(let i=0;i<n;i++)letterE(Math.round(x+gap*(i+1)+i*s*k),Math.round(Y),s*k,(i*3+n)%4,C.dark);Y+=(s+12)*k;}};
maps.chart=(o,p,t)=>{eChart(74,6);const y=[22,54,82,104][Math.min(3,Math.floor(o.n-(p>.5?1:0))+(p<0?0:0))]||104,x=p<0?0:Math.sin(p*TAU)*8;line([[170+x,y],[236,y+34]],C.edge,5);line([[170+x,y],[236,y+34]],'#e9d9b6',3);dot(169+x,y,3,3,C.red);};
maps.away=(o,p,t)=>{const g=pen();maps.walk({},p,t);px(196,126,4,6,C.gold);g.save();g.translate(4,18);box(0,0,28,44,'#fdfdf6');for(let i=0;i<4;i++)for(let j=0;j<=i;j++)px(13-i*4+j*8,5+i*10,4-(i>2),5-i,C.dark);g.restore();};
maps.cover=(o,p,t)=>{maps.head({show:'eyes'},p,t);const x=120+o.side*15,e=p<0?1:1-ease(p*1.6),dx=e*o.side*50,dy=e*30;line([[x+dx+o.side*8,58+dy],[x+dx+o.side*44,104+dy]],C.edge,6);line([[x+dx+o.side*8,58+dy],[x+dx+o.side*44,104+dy]],C.dark,4);dot(x+dx,53+dy,13,11,C.edge);dot(x+dx,53+dy,11,9,'#3c4557');};
maps.blue=(o,p,t)=>{maps.eye({},p<0?-1:p,t);const e=p<0?0:Math.min(1,p*2);alpha(.72*e,()=>px(0,0,W,H,'#1c36a8'));if(e>0){alpha(.5*e,()=>{line(curve([[72,102],[126,109],[176,98]],false),'#c6f04c',4);});if(o.pos)alpha(.9*e,()=>{dot(126,82,7,4,'#c6f04c');dot(114,86,3,2,'#c6f04c');});}};

/* 心电图 */
const limb=[['#d8604e',66,40],['#ffcf62',66,104],['#57b070',196,84],['#2c3442',196,60]];
maps.supine=(o)=>{px(0,0,W,H,'#4d7aa3');box(8,14,224,116,'#dfeaf2');px(8,14,34,116,'#f7fbfb');
 flesh([[40,72],[34,56],[20,52],[8,62],[6,72],[8,82],[20,92],[34,88]],{cut:3});flesh([[44,44],[70,30],[108,34],[112,44],[74,44],[60,54]],{cut:2});flesh([[44,100],[70,114],[108,110],[112,100],[74,100],[60,90]],{cut:2});flesh([[110,54],[196,54],[216,50],[220,66],[196,68],[110,72]],{cut:2});flesh([[110,72],[196,76],[220,78],[216,94],[196,90],[110,92]],{cut:2});flesh([[40,56],[56,46],[96,50],[124,50],[124,94],[96,94],[56,98],[40,88]]);
 const spots=[[98,38],[98,106],[204,85],[204,59]];limb.forEach(([c],i)=>{const [x,y]=spots[i];if(o.n>i){line(curve([[x,y],[x+10,y+(y<72?-14:14)],[W+4,y<72?4:H-4]],false),C.dark,2);box(x-5,y-7,11,14,c);px(x-5,y-7,11,3,'#fff6');}});};
const chestLead=[[112,67],[128,67],[136,77],[146,87],[160,89],[173,88]],leadColor=['#d8604e','#ffcf62','#57b070','#9a6440','#2c3442','#8a5ab0'];
maps.leads=(o,p,t)=>{maps.chest({heart:1,beat:1.2,breath:0},p,t);chestLead.forEach(([x,y],i)=>{if(o.n>i){line(curve([[x,y],[x+14,y+20],[x+10+i*5,H+4]],false),C.dark,1);dot(x,y-1,5,6,C.edge);dot(x,y-1,4,5,leadColor[i]);px(x-2,y-4,2,2,'#fff');}});};
const loaded={};
const strip=src=>{const m=loaded[src]??=Object.assign(new Image(),{src});return m.complete?m:null;};
maps.ecg=(o,p,t)=>{px(0,108,W,36,C.wood);px(0,108,W,2,'#c98a55');box(12,70,216,56,C.coat);px(12,120,216,6,C.coat2);const g=pen(),e=p<0?0:p,m=strip(o.src),w=o.switch?200:200*e;
 px(18,6,206,78,C.edge);px(20,8,202,74,'#fff3ea');if(m){const off=o.switch?(o.n*60)%100:0;if(!o.switch)g.drawImage(m,0,0,Math.max(1,w),74,20,8,Math.max(1,w),74);else{const k=[1,.7,1.12,.9][o.n]||1;g.drawImage(m,off,0,202,74,20,8,202,74);if(k<1&&p>=0&&p<1)px(20+202*p,8,2,74,C.red);}}
 if(!o.switch&&p>=0&&p<1)px(20+w,8,2,74,C.red);
 const a=(o.n||0)*1+e;dot(46,104,12,12,C.edge);dot(46,104,10,10,'#4b4f57');line([[46,104],[46+Math.sin(a)*8,104-Math.cos(a)*8]],'#fff',3);dot(200,104,11,10,C.edge);dot(200,104,9,8,p>=0?C.green:'#3da35d');for(let i=0;i<6;i++)px(76+i*16,102,10,5,o.switch&&i===o.n?C.gold:C.metal2);};

/* 超声：探头在肚子上走，屏幕跟着变 */
maps.sono=(o,p,t)=>{const g=pen();g.save();g.translate(-46,0);maps[o.body||'abdomen']({},-1,t);g.restore();if(o.gel)for(let i=0;i<o.gel;i++)dot(60+rough(i,1)*32,54+rough(i,2)*56,8,5,'#a8dcf0');
 box(150,6,84,88,C.coat);box(155,11,74,70,'#05090c');for(let i=0;i<4;i++)dot(166+i*16,88,4,2,C.metal2);if(!o.scan)return;
 const [mx,my]=o.at,still=o.freeze&&p>=0,s=still?0:t*3|0,X=Math.round(mx/6),Y=Math.round(my/6);
 for(let y=0;y<32;y++)for(let x=-17;x<18;x++){const r=y+3;if(Math.abs(x)>r*.6||x*x+r*r>1150)continue;const d1=((x+4-(X%7)+3)/8)**2+((y-16+(Y%5))/6)**2,d2=((x-7+(X%5))/5)**2+((y-9)/4)**2;let v=.25+.5*rough(x+X*3,y+Y*5)+.12*rough(x,y+s)+.2*Math.sin((y+x*.4+Y)*.55);if(d1<1)v*=.15;else if(d1<1.35)v+=.35;if(d2<1)v*=.25;v*=1-y/60;const n=Math.max(8,Math.min(235,v*230|0));px(191+x*2,14+y*2,2,2,`rgb(${n},${n},${Math.min(255,n+10)})`);}
 if(still&&p<.3)alpha(.7-p*2,()=>px(155,11,74,70,'#fff'));if(o.freeze&&p>.4){line([[178,46],[202,52]],C.gold);px(176,44,5,5,C.gold);px(200,50,5,5,C.gold);box(168,94,46,6+ease((p-.4)*1.8)*34,'#1a2126',C.edge);}};
tools.probe=(x,y,p,t)=>{const s=p<0?0:Math.sin(p*TAU)*8;x+=s;line(curve([[x+20,y-26],[x+40,y-30],[x+60,y+20],[x+70,H+6]],false),C.dark,3);flesh([[x-9,y-3],[x-6,y-12],[x+10,y-30],[x+22,y-22],[x+12,y-4],[x+7,y+4]],{fill:C.coat,shade:C.coat2});line([[x-9,y-2],[x+7,y+5]],C.edge,5);line([[x-8,y-2],[x+6,y+4]],'#4d8ad0',3);};

/* X 线 */
const film=(part,x,y,w,h,a)=>{const g=pen(),c1='#8fa0ac',c2='#cfdbe2';px(x,y,w,h,'#0b1015');if(a<=0)return;g.save();g.globalAlpha=a;g.beginPath();g.rect(x,y,w,h);g.clip();const m=x+w/2;
 const bone=(x0,y0,x1,y1,k)=>{line([[x0,y0],[x1,y1]],c1,k);line([[x0,y0],[x1,y1]],c2,Math.max(1,k-5));dot(x0,y0,k*.75,k*.6,c2);dot(x1,y1,k*.75,k*.6,c2);};
 if(part==='chest'){px(x,y,w,h,'#5d6b76');for(const s of [-1,1])poly(curve([[m+s*7,y+18],[m+s*16,y+10],[m+s*28,y+26],[m+s*31,y+58],[m+s*28,y+72],[m+s*8,y+66]]),'#161d24');poly(curve([[m-5,y+34],[m+4,y+32],[m+16,y+52],[m+20,y+68],[m-7,y+68]]),c1);px(m-3,y,6,h,c2);for(let i=0;i<6;i++)for(const s of [-1,1])line(curve([[m+s*3,y+12+i*10],[m+s*20,y+8+i*10],[m+s*32,y+20+i*10]],false),'#7d8d99');}
 else if(part==='knee'){for(const s of [-1,1]){const k=m+s*w*.24;bone(k,y-6,k,y+36,12);bone(k-2,y+50,k-2,y+h+6,11);dot(k,y+36,10,6,c2);dot(k,y+49,10,4,c2);line([[k+s*9,y+52],[k+s*8,y+h]],c1,3);}}
 else if(part==='shoulder'){poly(curve([[m-30,y+10],[m+6,y+18],[m-4,y+40],[m-18,y+72],[m-28,y+40]]),c1);line(curve([[m-36,y+8],[m-6,y+10],[m+18,y+14]],false),c2,5);dot(m+14,y+32,11,11,c2);bone(m+16,y+38,m+22,y+h+8,11);}
 else if(part==='spine'){for(let i=0;i<6;i++){const v=m+Math.sin(i/5*Math.PI)*8;box(v-11,y+4+i*14,22,10,c2,c1);px(v+13,y+7+i*14,9,4,c1);}}
 else if(part==='ankle'){bone(m-2,y-6,m-2,y+44,12);line([[m+12,y-4],[m+12,y+52]],c2,5);dot(m,y+58,13,8,c2);poly(curve([[m-16,y+66],[m+16,y+66],[m+12,y+80],[m-12,y+80]]),c1);}
 else{bone(m-6,y+h+6,m-6,y+52,11);bone(m+8,y+h+6,m+8,y+54,7);for(let i=0;i<6;i++)dot(m-9+i%3*9,y+44-(i/3|0)*8,4,4,c2);for(let i=0;i<5;i++)bone(m-12+i*6,y+30,m-24+i*12,y+4+Math.abs(i-2)*4,4);}
 g.restore();};
maps.metal=(o,p)=>{table();flesh([[70,44],[170,44],[182,112],[58,112]],{fill:C.metal,shade:C.metal2,round:false});poly([[78,50],[162,50],[172,104],[68,104]],'#a9b6c0');const f=(i,x,y,d)=>{const e=p<0?0:ease(p*3-i);if(p<0&&i<3||e>=0)d(x+(1-Math.max(0,e))*(i-1)*30,y-(1-Math.max(0,e))*60);};f(0,96,74,(x,y)=>{ring(x,y,11,13,C.gold,2);dot(x,y+14,4,4,C.gold);});f(1,126,80,(x,y)=>{line([[x-14,y],[x+14,y]],C.dark,7);dot(x,y,8,8,C.edge);dot(x,y,6,6,'#fff');line([[x,y],[x,y-4]],C.dark);line([[x,y],[x+3,y]],C.dark);});f(2,152,74,(x,y)=>{ring(x,y-6,5,5,C.metal2,3);line([[x,y],[x,y+16]],C.metal2,4);px(x,y+9,6,3,C.metal2);px(x,y+14,6,3,C.metal2);});};
const aimAt={chest:['chest',120,74,58,52],knee:['leg',112,46,30,30],ankle:['leg',114,112,30,24],shoulder:['shoulder',166,48,34,34],spine:['back',120,96,24,40],hand:['hand',130,74,48,40]};
maps.aim=(o,p,t)=>{const [map,x,y,a,b]=aimAt[o.part],e=p<0?0:ease(p);maps[map]({},-1,t);const k=1.8-.8*e,X=x+(1-e)*26,Y=y-(1-e)*16;alpha(.3,()=>px(X-a*k,Y-b*k,a*2*k,b*2*k,'#fff3b0'));line([[X-a*k,Y-b*k],[X+a*k,Y-b*k],[X+a*k,Y+b*k],[X-a*k,Y+b*k]],C.gold,2,true);line([[X-a*k,Y],[X+a*k,Y]],C.dark);line([[X,Y-b*k],[X,Y+b*k]],C.dark);};
maps.expose=(o,p,t)=>{px(0,128,W,16,'#1b2c40');box(196,12,12,116,C.metal2);box(180,28,16,66,C.metal);box(178,30,6,62,C.dark);const g=pen();g.save();g.translate(38,-4);maps.stand({},-1,t);g.restore();box(20,20,8,108,C.metal2);box(14,40,40,30,C.coat);poly([[54,48],[66,42],[66,68],[54,62]],C.metal);const on=p>.25&&p<.7;if(on)alpha(.35+.25*Math.sin(t*40),()=>poly([[66,46],[180,26],[180,96],[66,64]],'#e9f7a8'));dot(34,34,4,4,on?C.red:'#6a2a26');flesh([[82,98],[92,98],[94,128],[80,128]],{cut:3,round:false,fill:'#e9e2cf',shade:'#b9ab8c'});box(83,91-(p>=0&&p<.7?-3:0),7,8,C.red);};
maps.dark=(o,p,t)=>{px(0,0,W,H,'#3a0f12');dot(202,18,30,24,'#6e1a1a');dot(202,18,12,9,'#ff6a4d');box(38,92,164,40,'#5a1d1d');px(44,98,152,30,'#8f3b34');const e=p<0?0:p,y=26+Math.sin(e*TAU*2)*8;film(o.part,84,y,72,84,ease(e)*.8);line([[84,y],[156,y],[156,y+84],[84,y+84]],C.edge,2,true);box(100,y-10,40,8,C.metal2);alpha(.45,()=>px(0,0,W,H,'#a01c1c'));px(44,104,152,24,'#7a2c28');};
maps.light=(o,p)=>{px(0,0,W,H,'#2a3644');box(40,6,160,126,C.metal);const on=p>.35;box(48,14,144,106,on?'#f3fbff':'#8fa0aa');const y=16-(1-(p<0?0:ease(p*2.5)))*110;const m=o.pic&&strip(examSheets[o.pic[0]]);if(m){const n=o.pic[1]-1;px(70,y,100,100,'#0b1015');pen().drawImage(m,n%3*m.width/3,(n/3|0)*m.height/2,m.width/3,m.height/2,71,y+1,98,98);if(!on)alpha(.45,()=>px(70,y,100,100,'#0b1015'));}else film(o.part,84,y,72,98,on?1:.5);box(92,8,14,8,C.dark);box(134,8,14,8,C.dark);dot(186,126,3,3,on?C.green:C.red);};

/* 每种检查按步骤给画面：[点哪里, 用什么工具, 画面, 参数, 秒数] */
const kinds=(k,name)=>{const lab=labFor(k);if(lab){const x=labResult(lab);return x.rows.join()+','+x.note;}const c=current();return c.tests[k-6].slice(1).join()+','+(c.reportPatch?.[k-6]||reports[caseId()]?.[k-6]||[]).slice(1).join();};
const v=(map,pts,tool='none',o={},sec)=>({...at(map,pts,tool,o),...(sec?{dur:sec}:{}),plain:true});
const form=()=>v('form',[[88,40]],'none',{},.9),talk=()=>v('talk',[[84,22]],'none',{},1);
const field=(see,extra={})=>v('micro',[[84,100],[84,100]],'none',{see,...extra},.8);
const wbc=text=>/白细胞(?:酯酶)?\|(?:[1-3]\+|.*↑)|白细胞和亚硝酸盐阳性|少量白细胞/.test(text);
const labScenes=[
 [/呼气试验/,()=>[form(),v('blow',[[168,76]],'none',{dev:'bag',no:1},1.6),v('blow',[[114,74]],'none',{dev:'cup'},1.8),v('blow',[[168,76]],'none',{dev:'bag',no:2},1.6)]],
 [/肺功能（/,()=>[v('blow',[[110,78]],'none',{dev:'spiro'},1),v('blow',[[110,78]],'none',{dev:'spiro',gain:.55},1.7),v('blow',[[122,42]],'none',{dev:'spray'},1),v('blow',[[110,78]],'none',{dev:'spiro',prev:.55,gain:.68},1.7)]],
 [/峰流速/,()=>[v('blow',[[120,77]],'none',{dev:'peak',gain:.3},1),v('blow',[[120,77]],'none',{dev:'peak',gain:.42},1.2),v('blow',[[122,42]],'none',{dev:'spray'},1),v('blow',[[120,77]],'none',{dev:'peak',prev:.42,gain:.72},1.2)]],
 [/位置诱发/,()=>[talk(),v('head',[[84,56]],'none',{turn:1},1.4),v('situp',[[108,60]],'none',{down:1,hang:1,eyes:1},2.4),v('situp',[[60,106]],'none',{up:1,hang:1},1.3)]],
 [/潜血/,t=>[form(),v('sample',[[148,62]]),v('card',[[104,78]],'none',{},1.2),v('card',[[120,78]],'none',{read:1,pos:/阳性/.test(t)},1.4)]],
 [/心电图/,t=>{const src=ecgPicture(...ecgOf(t));return [v('chest',[[96,64],[146,86]],'cotton',{},.7),v('chest',[chestLead[0],chestLead[2],chestLead[4]],'gel',{},.45),v('supine',[[98,38],[98,106],[204,85],[204,59]],'none',{},.4),v('leads',chestLead,'none',{},.35),v('ecg',[[200,104]],'none',{src},3),v('ecg',[[46,104],[46,104],[46,104]],'none',{src,switch:1},.6)];}],
 [/快速抗原|流感|拭子|梅毒/,(t,name)=>name.includes('梅毒')?null:[form(),/链球菌/.test(name)?v('mouth',[[92,68],[148,68]],'swab',{big:1}):v('head',[[116,73],[124,73]],'swab',{show:'nose'}),v('cassette',[[82,70]],'none',{},1.2),v('cassette',[[134,70]],'none',{read:1,pos:/阳性/.test(t)},1.8)]],
 [/卧立位/,t=>{const [a,b]=[...t.matchAll(/(\d+)\/(\d+)/g)].map(m=>[m[1],m[2]]),low=a||current().v[2].split('/'),up=b||low;return [v('situp',[[84,96]],'none',{clock:1},1.3),v('situp',[[92,114]],'none',{bp:low},1.8),v('situp',[[60,106]],'none',{up:1},1.2),v('standbp',[[137,56]],'none',{bp:up,sway:low[0]-up[0]>=20},1.8)];}],
 [/视力/,()=>[{...v('away',[[202,70]],'none',{},1.8),flip:[1]},v('cover',[[105,53]],'none',{side:-1},.8),v('chart',[[120,16],[120,46],[120,74],[120,98]],'none',{},.6),v('cover',[[135,53]],'none',{side:1},.8)]],
 [/荧光素/,t=>[form(),v('eye',[[120,98]],'dropper',{fluid:'#e8a02c'},.9),v('blue',[[120,74]],'none',{pos:/阳性|点状着色|见着色/.test(t)&&!/未见着色/.test(t)},1.6),v('eye',[[150,80]],'dropper',{fluid:'#9fd4ee'},1)]],
 [/音叉/,()=>[v('hand',[[150,76]],'fork',{},.9),v('ear',[[110,76]],'fork'),v('ear',[[178,74]],'fork'),v('head',[[120,34]],'fork')]],
 [/指尖|随机血糖/,t=>[v('finger',[[160,72]],'cotton',{},.8),v('finger',[[178,72]],'none',{drop:'new'},1),v('finger',[[166,72]],'cotton',{drop:'wipe'},.8),v('finger',[[178,72]],'none',{drop:'keep',meter:t.match(/\d+\.\d/)?.[0]||'5.4'},1.7)]],
 [/X 线/,(t,name)=>{const part=partOf(name);return [form(),v('metal',[[120,78]],'none',{},1.2),v('aim',[aimAt[part].slice(1,3)],'none',{part},1),v('expose',[[87,96]],'none',{},1),v('dark',[[120,112]],'none',{part},1.8),v('light',[[120,64]],'none',{part,pic:filmOf(name,t)?.[0]},1)];}],
 [/超声/,(t,name)=>{const zones=/泌尿/.test(name)?[[46,60],[102,60],[74,116]]:/盆腔/.test(name)?[[48,46],[100,46],[74,82],[74,118]]:[[48,46],[100,46],[100,98],[50,98]];return [talk(),v('sono',[[60,60],[90,96]],'gel',{},.6),v('sono',zones,'probe',{gel:6,scan:1},1.3),v('sono',[[192,88]],'none',{gel:6,scan:1,freeze:1},1.3)];}],
 [/皮屑镜检/,t=>[v('hand',[[180,78]],'lens'),v('hand',[[180,78]],'dropper',{fluid:'#e8cf6b'}),v('hand',[[180,78]],'blade',{},.9),field(/见疥螨|虫卵\|阳性|螨/.test(t)&&!/未见/.test(t)?'mite':'skin')]],
 [/皮屑/,t=>[v('patch',[[124,72]],'cotton',{wipe:1}),v('patch',[[160,60],[92,92]],'blade',{},.8),v('slide',[[128,74]],'none',{},1.2),field(/可见真菌|菌丝\|阳性/.test(t)?'hypha':'skin')]],
 [/分泌物/,t=>[talk(),v('sample',[[148,62]],'none',{c:'#efe6d2',lid:'#d98aa0'}),v('slide',[[110,74]],'none',{mode:'smear',c:'#efe0cf'}),field(/见芽生|菌丝\|阳性/.test(t)&&!/未见/.test(t)?'yeast':'few')]],
 [/便常规/,t=>[form(),v('sample',[[148,62]]),v('slide',[[110,74]],'none',{mode:'smear',c:'#b98d5e'}),field(wbc(t)?'white':'few')]],
 [/妊娠|药物筛查/,t=>[form(),v('cup',[[150,84]]),v('cassette',[[82,70]],'none',{fluid:'#e8cf6b'},1.2),v('cassette',[[134,70]],'none',{read:1,pos:/妊娠/.test(current().tests.map(x=>x[0]).join())&&/阳性/.test(t)},1.8)]],
 [/尿(?!酸)/,t=>[form(),v('cup',[[150,84]]),v('strip',[[55,60]],'none',{bad:wbc(t)},1.7),field(wbc(t)?'white':'few')]],
 [/./,()=>[form(),v('draw',[[66,64]],'none',{},.9),v('draw',[[104,94]],'none',{band:1,needle:1},1.6),v('spin',[[196,66]],'none',{layers:1},2.2),v('rack',[[78,60],[122,60],[166,60]],'none',{},.8),v('reader',[[57,60]],'none',{},1.8)]]
];

/* 自动设备：放好样本或摆好位置，按下设备上的按钮，机器自己做完。 */
const start=[196,111];
const button=(on,x=start[0],y=start[1])=>{dot(x,y,13,9,C.edge);dot(x,y-1,11,7,on?C.green:'#3da35d');px(x-5,y-4,7,2,'#ffffff88');};
maps.analyzer=(o,p,t)=>{px(0,118,W,26,C.wood);px(0,118,W,2,'#c98a55');box(18,22,204,102,C.coat);px(18,116,204,8,C.coat2);px(22,26,196,3,'#fff');
 // 样本舱
 box(30,38,86,70,'#33465c');px(34,42,78,62,'#1c2a3a');const go=o.run&&p>=0,a=go?ease(Math.min(1,p*1.25))*TAU*3:0,cx=73,cy=73;dot(cx,cy,30,26,'#4d5f78');dot(cx,cy,26,22,'#5f738e');
 const put=o.run?6:p<0?0:Math.floor(p*6.99);for(let i=0;i<6;i++){const u=a+i*TAU/6,x=cx+Math.cos(u)*18,y=cy+Math.sin(u)*15;dot(x,y,5,5,C.edge);dot(x,y,4,4,i<put?o.c||blood:'#1c2a3a');if(i<put)px(x-2,y-3,2,2,'#fff8');}dot(cx,cy,5,5,C.metal);
 if(o.run){if(go&&p<.85){const y=44+Math.abs(Math.sin(t*9))*16;line([[104,40],[104,y+4],[90,y+4],[90,y+12]],C.metal,3);}}else if(p<0||p<1){const e=p<0?0:p,x=128-e*40,y=30-e*2+hump(e)*18;tube(x,y,34,o.c||blood,.6,o.cup?'#4d8ad0':'#8a5ab0');}
 // 屏幕和进度
 box(126,36,84,50,C.screen);const q=go?Math.min(1,p*1.15):0;for(let i=0;i<5;i++){const w=[34,26,40,22,30][i];px(131,42+i*7,14,2,'#4f7f86');if(q>i/6+.1)px(150,42+i*7,w*Math.min(1,(q-i/6-.1)*7),3,i%2?C.cyan:C.green);}line([[131,79],[204,79],[204,82],[131,82]],'#4f7f86',1,true);px(132,80,72*q,2,C.gold);
 if(q>=1||go&&p>.8){const h=(p-.8)*5*26;px(128,92,46,5,C.dark);box(132,96,38,Math.max(2,h),'#fff8e6');for(let i=0;i<4;i++)if(h>6+i*6)px(136,99+i*6,[28,20,25,16][i],2,C.mark);}else px(128,92,46,5,C.dark);
 button(go&&(t*4|0)%2);};
maps.wired=(o,p,t)=>maps.leads({...o,n:p<0?0:Math.floor(p*6.99)},p,t);
maps.dr=(o,p,t)=>{px(0,126,W,18,'#1b2c40');const g=pen();g.save();g.translate(-62,-6);maps.stand({},-1,t);g.restore();box(82,22,7,84,C.metal);box(84,106,3,22,C.metal2);box(4,40,22,20,C.coat);poly([[26,44],[34,40],[34,62],[26,57]],C.metal);
 const go=p>=0,on=go&&p<.28;if(on)alpha(.35+.2*Math.sin(t*40),()=>poly([[34,43],[82,24],[82,100],[34,60]],'#e9f7a8'));dot(15,34,4,4,on?C.red:'#6a2a26');
 box(104,6,126,92,C.coat);box(110,11,114,82,'#05090c');const e=go?Math.max(0,(p-.3)/.6):0,m=o.pic&&strip(examSheets[o.pic[0]]);
 if(e>0){g.save();g.beginPath();g.rect(126,12,82,80*Math.min(1,e));g.clip();if(m){const n=o.pic[1]-1;g.drawImage(m,n%3*m.width/3,(n/3|0)*m.height/2,m.width/3,m.height/2,127,12,80,80);}else film(o.part,131,12,72,80,1);g.restore();if(e<1)px(126,12+80*e,82,2,C.cyan);}
 else if(!go)line([[150,40],[184,40],[184,64],[150,64]],'#24414a',2,true);
 px(160,98,14,8,C.metal2);box(142,104,88,18,C.metal);for(let i=0;i<3;i++)px(148+i*12,110,8,5,C.metal2);button(on);};
maps.echo=(o,p,t)=>{const g=pen();maps.sono(o,p,t);if(!o.scan)return;const still=o.freeze&&p>=0,q=still?1:Math.floor(t*3)%2;alpha(.8,()=>{line([[178,34],[198,34],[198,48],[178,48]],C.gold,1,true);dot(184,42,5+q,3,'#e0483a');dot(191,40,4,3,'#3a72e0');px(224,16,3,22,'#e0483a');px(224,38,3,22,'#3a72e0');});};
maps.slit=(o,p,t)=>{maps.eye({},-1,t);alpha(.5,()=>px(0,0,W,H,'#081018'));const e=p<0?.5:o.shot?.5:ease(p),x=o.shot?o.haze?122:136:98+e*46;
 if(o.haze)alpha(.45,()=>dot(120,74,24,24,'#dfe9ee'));alpha(.75,()=>poly(curve([[x-3,46],[x+3,46],[x+8,74],[x+3,102],[x-3,102],[x+2,74]]),'#f4ffd8'));if(o.grain){dot(138,76,3,3,C.dark);dot(138,76,2,2,'#cfc9b8');if(Math.abs(x-136)<9)ring(138,76,6,6,'#c6f04c',1);}
 for(const s of [-1,1])for(const u of [-1,1]){px(s<0?44:186,u<0?20:121,10,2,C.gold);px(s<0?44:194,u<0?20:113,2,10,C.gold);}
 box(206,86,26,44,C.metal);line([[219,96],[219+(p<0||o.shot?0:Math.sin(p*TAU)*7),78]],C.edge,6);dot(219+(p<0||o.shot?0:Math.sin(p*TAU)*7),76,6,6,C.dark);button(o.shot&&p>=0,219,114);if(o.shot&&p>=0&&p<.3)alpha(.9-p*3,()=>px(0,0,W,H,'#fff'));};
maps.puff=(o,p,t)=>{const g=pen();g.save();g.translate(-44,0);maps.eye({},-1,t);g.restore();px(140,0,100,H,'#2b3b50');flesh([[136,64],[150,54],[176,52],[176,96],[150,94],[136,84]],{fill:C.metal,shade:C.metal2,round:false});const e=p<0?0:p,k=o.go&&p>=0?(e*4)%1:0;if(o.go&&p>=0&&e<.9)alpha(.8*(1-k),()=>{for(let i=0;i<3;i++)line([[132-k*36,68+i*6],[122-k*36,68+i*6]],'#fff',2);});
 if(!o.go){const d=(1-ease(e))*14;ring(76+d,74-d/2,14,14,C.green,2);ring(76,74,18,18,C.gold,2);}
 box(168,10,64,66,C.screen);['右','左'].forEach((_,i)=>{dot(177,26+i*30,3,3,i?C.cyan:C.green);const s=o.go&&e>(i?.85:.45)?String(o.n2[i]):'--';digits(s,224-wide(s,4),16+i*30,i?C.cyan:C.green,4);});box(164,84,68,44,C.coat);button(o.go&&p>=0,198,108);};
maps.reading=(o,p,t)=>{table();box(18,58,54,62,'#3d5a80');box(24,64,42,24,'#a9bd98');for(let i=0;i<3;i++)px(29+i*12,72,8,3,'#4a5a44');dot(45,104,7,7,C.metal);const link=o.go||p>.5,y=o.go||p<0?0:0;line(curve([[link?72:66,96],[84,118],[92,110],[link?98:88,96]],false),C.dark,3);if(!o.go&&p>=0)box(40+ease(p)*0,46-hump(p)*8+y,10,12,C.metal);
 box(98,8,132,94,C.coat);box(104,14,120,76,C.screen);const e=o.go&&p>=0?Math.min(1,p*1.15):0;
 if(o.kind==='bp'){for(let i=0;i<4;i++)px(106,24+i*18,116,1,'#1d3a42');for(let i=0;i<24;i++)if(e>i/24){const night=i>9&&i<18,[a,b]=night?o.night:o.dayt,w=(rough(i,3)-.5)*9,Y=v=>86-(v+w-40)*.52;px(108+i*4.8,Y(a),3,Y(b)-Y(a),night?C.cyan:C.green);}}
 else{const m=strip(o.src),g=pen();if(m&&e>0)g.drawImage(m,0,0,232*e,74,105,15,118*e,37);for(let i=0;i<24;i++)if(e>i/24)px(108+i*4.8,86-(8+rough(i,9)*8+(o.fast&&i===4?14:0)),3,8+rough(i,9)*8+(o.fast&&i===4?14:0),o.fast&&i===4?C.gold:C.green);}
 box(98,102,132,22,C.metal);button(o.go&&p>=0&&p<1&&(t*4|0)%2,196,113);};

// [检查名, 设备名, 步骤, 提示, 画面]
const eyes=t=>['右眼','左眼'].map(n=>new RegExp(n+'\\|(\\d+)').exec(t)?.[1]||'15');
const pair=(t,n)=>(new RegExp(n+'\\|(\\d+)/(\\d+)').exec(t)||/(\d+)\/(\d+)/.exec(t)||[0,120,76]).slice(1).map(Number);
const devices=[
 [/动态血压/,'动态血压监测仪',['接上记录盒','读取数据'],['昨天戴的记录盒取下来了，接到电脑上。','按「读取数据」，一天一夜的血压会画出来。'],t=>{const o={kind:'bp',dayt:pair(t,'白天平均'),night:pair(t,'夜间平均')};return [v('reading',[[45,54]],'none',o,.8),v('reading',[[196,113]],'none',{...o,go:1},2)];}],
 [/动态心电/,'动态心电监测仪',['接上记录盒','读取数据'],['昨天戴的记录盒取下来了，接到电脑上。','按「读取数据」，等整段心电图分析完。'],t=>{const r=+(/最快心率\|(\d+)/.exec(t)?.[1]||76),o={src:ecgPicture('sinus',r),fast:r>150};return [v('reading',[[45,54]],'none',o,.8),v('reading',[[196,113]],'none',{...o,go:1},2)];}],
 [/裂隙灯/,'裂隙灯显微镜',['移动光带','拍摄'],['下巴放稳，推动手柄，让光带扫过角膜。','按手柄上的按钮拍下来。'],t=>{const o={grain:/角膜\|.*颗粒/.test(t),haze:/角膜\|.*水肿/.test(t)};return [v('slit',[[219,77]],'none',o,1.6),v('slit',[[219,113]],'none',{...o,shot:1},.9)];}],
 [/眼压/,'非接触眼压计',['对准瞳孔','开始测量'],['请患者看着里面的绿点，把光圈对准瞳孔。','按「开始测量」，双眼各喷一下气。'],t=>[v('puff',[[76,74]],'none',{n2:eyes(t)},1),v('puff',[[198,107]],'none',{go:1,n2:eyes(t)},2)]],
 [/心电图/,'十二导联心电图机',['贴好导联','开始记录'],['皮肤擦净，十个电极一次贴好。','请患者躺着别动，按「开始记录」。'],t=>[v('wired',[[160,89]],'none',{},1.4),v('ecg',[[200,104]],'none',{src:ecgPicture(...ecgOf(t))},2)]],
 [/X 线/,'数字化 X 线机',['摆好体位','曝光'],['核对姓名和孕情，取下金属物品，对准要拍的部位。','请患者别动，按「曝光」，片子直接传到屏幕上。'],(t,name)=>{const part=partOf(name);return [v('aim',[aimAt[part].slice(1,3)],'none',{part},1),v('dr',[start],'none',{part,pic:filmOf(name,t)?.[0]},1.9)];}],
 [/超声/,'彩色超声诊断仪',['扫查','冻结图像'],['涂好耦合剂，拿探头慢慢扫过去。','看清楚了，按「冻结图像」存下来。'],(t,name)=>{const body=/肩/.test(name)?'shoulder':/静脉|下肢/.test(name)?'leg':'abdomen',pts={shoulder:[[120,48]],leg:[[66,48]],abdomen:[[48,46],[100,46],[74,96]]}[body],o={gel:body==='abdomen'?4:0,scan:1,body};return [v('echo',pts,'probe',o,1.1),v('echo',[[192,88]],'none',{...o,freeze:1},1.2)];}],
 [/便常规/,'全自动便检仪',['留取样本','放进分析仪','开始'],0,()=>loaded3([v('sample',[[148,62]])],'#a98056')],
 [/尿(?!酸)常规/,'全自动尿检仪',['留取样本','放进分析仪','开始'],0,()=>loaded3([v('cup',[[150,84]])],'#e8cf6b')]
];
const loaded3=(first,c)=>[...first,v('analyzer',[[108,46]],'none',{c,cup:c!==blood},1.1),v('analyzer',[start],'none',{c,run:1},2.6)];
const runHelp=['样本贴好条码，请患者稍等。','把样本放进样本舱。','关上舱盖，按「开始」，机器会自己做完并打印报告。'];
const bloodRun=['全自动分析仪',['抽血','放进分析仪','开始'],['扎好止血带，抽一管静脉血。',...runHelp.slice(1)],()=>loaded3([v('draw',[[104,94]],'none',{band:1,needle:1},1.4)],blood)];
// 分析仪做不了的检查，准备步骤由助手做好，只留要紧的两步：[检查名, 留下的手工步骤]
const shortCut=[[/呼气试验|肺功能（|快速抗原|流感|拭子|卧立位|峰流速|指尖|随机血糖|分泌物/,[1,3]],[/位置诱发|视力|荧光素|音叉/,[1,2]],[/潜血|皮屑镜检|妊娠|药物筛查/,[2,3]],[/皮屑/,[1,3]]];
const partOf=name=>{const m=name+current().main;return /胸部/.test(name)?'chest':/膝/.test(m)?'knee':/肩/.test(m)?'shoulder':/腰|背/.test(m)?'spine':/踝|脚|足|趾/.test(m)?'ankle':'hand';};
// 有设备时的步骤。同一位患者抽过血，就用留下的那管。
function device(name,drawn){
  const at=devices.find(([test])=>test.test(name));
  if(at)return {title:at[1]+' · '+name,icon:'lab',steps:at[2],help:at[3]||runHelp,make:at[4]};
  const cut=labTests.test(name)?null:shortCut.find(([test])=>test.test(name));
  if(cut){const all=labKits.find(([test])=>test.test(name))[1];return {title:'检验台 · '+name,icon:'lab',steps:cut[1].map(i=>all[i]),pick:cut[1],help:['准备已经做好，点画面上标出的位置。']};}
  const [title,steps,help,make]=bloodRun,from=drawn?1:0;
  return {title:title+' · '+name,icon:'lab',steps:steps.slice(from),help:drawn?['用刚才留下的那管血，放进样本舱。',runHelp[2]]:help,make:()=>make().slice(from)};
}
const show=(k,kit,step)=>{
  const name=testName(k),text=kinds(k,name),n=kit.steps.length;let list=kit.make?.(text,name);
  if(!list)for(const [test,make] of labScenes)if(test.test(name)&&(list=make(text,name)))break;
  const i=Math.min(step,n-1),view={...list[kit.pick?.[i]??i]};view.keep=step>=n;return view;
};
return Object.assign(show,{device});
})();

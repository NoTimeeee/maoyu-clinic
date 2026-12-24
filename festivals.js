// Festivals sit on one of the five days of their month. Decorations use the clinic wall's
// coordinate system (1672 × 941). [month, day, name, lead, props, scene]
const festivals=[
 {on:[1,1],name:'元旦',lead:'门上贴了新年的红纸。',decor:['banner:Yuandan','lanterns'],face:2,who:'周桂兰',lines:['@门口有人轻轻敲了两下。周桂兰提着一本卷好的挂历。','新年好，大夫。学校发的挂历，我家里有了，这本给诊所。'],
  choices:[['挂在墙上最显眼的地方','那我以后来看病，就能看见自己送的挂历了。',{points:1}],['请她在扉页写句新年的话','@她想了想，写下“平安”两个字，笔画很端正。',{points:1}]]},
 {on:[2,3],name:'春节',lead:'鞭炮声从镇子那头传过来。',decor:['banner:Spring','lanterns','fu','dumplings'],face:2,who:'周桂兰',lines:['@诊所的门上贴了春联，街上的铺子大多关着。','过年好！我就知道你这儿开着门。饺子刚出锅，趁热吃，吃完再看病。'],
  choices:[['一起吃几个饺子','慢点吃，里头包了一枚硬币……哎，让你吃着了！',{points:2}],['先留着，看完上午的患者再吃','行，我给你扣个碗，凉不了。',{points:1}]]},
 {on:[2,4],name:'元宵节',lead:'街上挂起了一排灯笼。',decor:['riddles','lantern:870','lantern:1083'],face:3,who:'来送灯谜的学生',lines:['@几个学生在门口挂灯谜，拿走了诊所的一卷胶带。','大夫，您猜一个：“千只脚，万只脚，站不住，靠墙角。”打一样东西。'],
  choices:[['扫帚','猜对了！这盏灯归诊所了。',{points:2}],['拐杖？','差一点儿，是扫帚！灯还是送您吧，胶带还您半卷。',{points:1}]]},
 {on:[4,1],name:'清明',lead:'一早就下着细雨。',decor:['willow'],rain:true,face:7,who:'花店的唐小禾',lines:['@雨下得很细。唐小禾抱着一束白菊，在门口收了伞。','这束是给爷爷的。他以前总让我少熬夜，我一次都没听。'],
  choices:[['把花放在爷爷的旧药箱旁边','@花瓣上还有雨水。你们站了一会儿，谁也没说话。',{points:1}],['问她，爷爷以前是什么样的大夫','他啊，看病慢，讲话也慢。可是没人嫌他慢。',{points:1}]]},
 {on:[5,1],name:'劳动节',lead:'镇上的工地放了半天假。',decor:['bunting'],face:6,who:'车间主管郑远山',lines:['@车间放假，郑远山把一箱劳保手套搬进了诊所。','厂里发多了。上回有人划了手，还是在你这儿包的。放这儿，谁用谁拿。'],
  choices:[['在门口摆个免费领取的盒子','@到了傍晚，盒子空了一大半。',{points:2}],['收下，顺便讲讲怎么防划伤','行，回去我让他们都听听。',{points:1}]]},
 {on:[6,1],name:'儿童节',lead:'窗外有孩子在吹泡泡。',decor:['balloons'],face:2,who:'周桂兰',lines:['@周桂兰领着一串小学生站在门口，最小的那个躲在她身后。','今天带他们认认诊所。这个不敢进来，怕打针。'],
  choices:[['让孩子用听诊器听听自己的心跳','@他听了很久，抬起头说：“它一直在跑。”',{points:2}],['打开抽屉第二格，给每人一颗糖','你爷爷以前也把糖藏在这一格。',{points:1}]]},
 {on:[6,3],name:'端午节',lead:'门边挂了一把艾草。',decor:['mugwort','zongzi'],face:7,who:'花店的唐小禾',lines:['艾草多了一把，给您挂门上。粽子是我妈包的，一个甜的，一个咸的。'],
  choices:[['先吃甜的','我就说嘛！我妈非说大夫肯定爱吃咸的。',{points:1}],['先吃咸的','那我妈赢了。我得回去告诉她。',{points:1}],['粽子不好消化，留到中午慢慢吃','……您可真是个大夫。',{points:1}]]},
 {on:[8,2],name:'七夕',lead:'花店从一早就排起了队。',decor:['paperstars'],face:7,who:'花店的唐小禾',lines:['@唐小禾把一枝没卖掉的桔梗插进了诊所的笔筒。','今天订单太多了，手都酸了。这枝折了头，客人不要，我觉得还挺好看的。'],
  choices:[['找个药瓶装上水，养起来','@花在窗台上开了四天。',{points:1}],['教她几个放松手腕的动作','真的管用。我去教教店里的人。',{points:2}]]},
 {on:[9,4],name:'中秋节',lead:'今晚的月亮会很圆。',decor:['lanterns','mooncakes'],moon:true,face:2,who:'周桂兰',lines:['@桌上多了一盒月饼，盒盖上压着一张字条。','五仁的，没人爱吃，我知道。所以我又放了两块豆沙的。'],
  choices:[['说自己其实爱吃五仁','你爷爷也爱吃！真是一家人。',{points:1}],['切成小块，分给候诊的人','@有人说甜，有人说腻，候诊的椅子比平时热闹。',{points:2}]]},
 {on:[10,1],name:'国庆节',lead:'老街两边挂起了红旗。',decor:['flags'],face:3,who:'放假回来的陈宇航',lines:['@返乡的人多了，街上停满了外地牌照的车。','大夫，我帮我妈来问，家里的药能不能跟着一起去旅游？她列了个单子。'],
  choices:[['帮忙核对药名，提醒随身带、按时吃','好，我让她别塞进托运的箱子里。',{points:2}],['提醒带上病历和药品说明书','这个她真没想到。',{points:1}]]},
 {on:[10,3],name:'重阳节',lead:'柜台上摆了一盆黄菊花。',decor:['chrysanthemum'],face:2,who:'周桂兰',lines:['老年大学组织爬山，我们六个人，加起来四百三十岁。','您给看看，要带点什么？'],
  choices:[['水、常用药、合脚的鞋，结伴慢慢走','记下了。走不动了我们就坐下唱歌。',{points:2}],['约好爬完山来量一次血压','行，到时候你可别嫌我们吵。',{points:1}]]},
 {on:[12,3],name:'冬至',lead:'一年里最长的夜晚，灯要亮得早些。',decor:['dumplings','lanterns'],face:6,who:'车间主管郑远山',lines:['@玻璃上起了一层白雾。郑远山端着保温桶进来，帽子上落着雪。','我媳妇包的，说冬至不吃饺子要冻耳朵。这话你们大夫信不信？'],
  choices:[['从医学上说，戴帽子更管用','我就说嘛！不过饺子你还是得吃。',{points:1}],['信。先吃两个再说','@桶盖一掀开，整间屋子都是热气。',{points:2}]]}
];
const festivalOn=(month,day)=>festivals.find(f=>f.on[0]===month&&f.on[1]===day);
const festival=()=>{const {month,d}=dateOf();return festivalOn(month,d);};

const box=(x,y,w,h,fill)=>`<path fill="${fill}" d="M${x} ${y}h${w}v${h}h-${w}z"/>`;
// One sprite pixel covers three wall units, the grain of the clinic painting.
const sprite=(name,x,y,cls='')=>{const [src,w,h]=pixels[name];return `<image href="${src}" x="${x}" y="${y}" width="${w*3}" height="${h*3}" ${cls?`class="${cls}"`:''}/>`;};
const steam=(x,y)=>[0,1,2].map(i=>sprite('steam'+i,x,y,'steam steam'+i)).join('');
const decorations={
 lanterns:()=>sprite('lantern',470,-24,'swing')+sprite('lantern',822,-24,'swing late'),
 lantern:x=>sprite('lantern',+x,-24,'swing'),
 banner:name=>sprite('banner'+name,578,-3),
 fu:()=>sprite('fu',468,186),
 riddles:()=>sprite('slips',438,-9),
 willow:()=>sprite('willow',756,384),
 bunting:()=>sprite('bunting',385,0),
 flags:()=>sprite('nationalFlags',385,0),
 balloons:()=>sprite('balloons',768,192,'float'),
 mugwort:()=>sprite('mugwort',750,246),
 zongzi:()=>sprite('zongzi',792,525),
 dumplings:()=>sprite('dumplings',792,534)+steam(816,486),
 mooncakes:()=>sprite('mooncakes',792,528),
 paperstars:()=>sprite('strandA',786,0,'swing')+sprite('strandB',558,0,'swing late'),
 chrysanthemum:()=>sprite('mums',780,453)
};
const decor=()=>(festival()?.decor||[]).map(item=>{const [kind,arg]=item.split(':');return decorations[kind](arg);}).join('');
// Rain falls on some days outside winter, always at Qingming.
const rainy=()=>{const day=calendarDay();return !!festival()?.rain||dateOf().season!=='冬'&&day%7===3;};
// The very first morning belongs to the tutorial, so its festival is decoration only.
function greetFestival(){
  const day=calendarDay();
  state.greet=!practiceSave&&day>1&&festival()?{day,at:0}:null;
}

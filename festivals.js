// Festivals sit on one of the five days of their month. Decorations use the clinic wall's
// coordinate system (1672 × 941). [month, day, name, lead, props, scene]
const festivals=[
 {on:[1,1],name:'元旦',lead:'门上贴了「元旦快乐」。',decor:['banner:Yuandan','lanterns'],face:2,who:'周桂兰',lines:['大夫，元旦快乐！我是周桂兰，以前在镇小学教书的。','学校发的挂历，我家里有了，这本给诊所。你看挂哪儿合适？'],
  choices:[['挂在墙上最显眼的地方','那我以后来看病，就能看见自己送的挂历了。',{points:1}],['请她在扉页写句话','写什么好呢……就写“平安”吧。教了一辈子字，这两个最难写。',{points:1}]]},
 {on:[2,3],name:'春节',lead:'鞭炮声从镇子那头传过来。',decor:['banner:Spring','lanterns','fu','dumplings'],face:2,who:'周桂兰',lines:['过年好，大夫！街上铺子都关了，我就知道你这儿开着门。','饺子刚出锅，我一路小跑端过来的。趁热吃，吃完再看病。'],
  choices:[['一起吃几个饺子','慢点吃，里头包了一枚硬币……哎，让你吃着了！',{points:2}],['先留着，看完头两位患者再吃','行，我给你扣个碗，凉不了。',{points:1}]]},
 {on:[2,4],name:'元宵节',lead:'街上挂起了一排灯笼。',decor:['riddles','lantern:870','lantern:1083'],face:3,who:'来送灯谜的学生',lines:['大夫您好，我们是镇中学的，来给老街挂灯谜。刚才借了您一卷胶带，忘了说一声。','您猜一个再开门吧：“千只脚，万只脚，站不住，靠墙角。”打一样东西。'],
  choices:[['扫帚','猜对了！这盏灯归诊所了。',{points:2}],['拐杖？','差一点儿，是扫帚！灯还是送您吧，胶带还您半卷。',{points:1}]]},
 {on:[4,1],name:'清明',lead:'一早就下着细雨。',decor:['willow'],rain:true,face:7,who:'花店的唐小禾',lines:['大夫，早。我是花店的唐小禾。伞我放门口了，别把地弄湿。','这束白菊是给您爷爷的。他以前总让我少熬夜，我一次都没听。'],
  choices:[['把花放在爷爷的旧药箱旁边','放这儿好，他一伸手就够得着。……我陪您站一会儿吧。',{points:1}],['问她，爷爷以前是什么样的大夫','他啊，看病慢，讲话也慢。可是没人嫌他慢。',{points:1}]]},
 {on:[5,1],name:'劳动节',lead:'镇上的工地放了半天假。',decor:['bunting'],face:4,who:'餐馆老板郭建国',lines:['大夫，忙着呢？我是街口饭馆的郭建国。今天工地放假，来吃饭的人多，我炒了两份面给你们带过来。','顺便问一下，我天天切菜，手上老划口子，创可贴贴一会儿就掉，有什么好办法吗？'],
  choices:[['先冲干净，压一会儿，再贴防水的','哦，原来得先压一会儿。我以前都是直接就贴了。',{points:2}],['给他拿一盒防水创可贴','那我放后厨，让大家都能用。多少钱？……不要钱啊，那下次你来吃面，我也不收。',{points:1}]],
  later:{face:6,who:'郑远山',lines:['李大夫，今天厂里放半天假，我给你们送点东西来。','这箱是劳保手套，厂里发多了。放你们这儿吧，谁要用就拿。'],
   choices:[['在门口摆个免费领取的盒子','这个好，我回去跟工地上的人说一声，让他们路过来拿。',{points:2}],['收下，顺便讲讲怎么防划伤','行，我记一下，回去跟他们也说说。',{points:1}]]}},
 {on:[6,1],name:'儿童节',lead:'窗外有孩子在吹泡泡。',decor:['balloons'],face:2,who:'周桂兰',lines:['大夫，早啊，我是周桂兰。今天儿童节，我带孩子们来认认诊所。','都叫人呀。……后头这个不敢进来，怕打针。'],
  choices:[['让孩子用听诊器听听自己的心跳','你听见什么啦？……他说，它一直在跑。大夫，他现在不肯把听诊器还你了。',{points:2}],['打开抽屉第二格，给每人一颗糖','你爷爷以前也把糖藏在这一格。',{points:1}]]},
 {on:[6,3],name:'端午节',lead:'门边挂了一把艾草。',decor:['mugwort','zongzi'],face:7,who:'花店的唐小禾',lines:['大夫，端午安康！花店唐小禾，给您送艾草来了，店里多了一把，正好挂门上。','粽子是我妈包的，一个甜的，一个咸的。她让我看着您吃，回去跟她汇报。'],
  choices:[['先吃甜的','我就说嘛！我妈非说大夫肯定爱吃咸的。',{points:1}],['先吃咸的','那我妈赢了。我得回去告诉她。',{points:1}],['粽子不好消化，留到晚上慢慢吃','……您可真是个大夫。',{points:1}]]},
 {on:[8,2],name:'七夕',lead:'花店从一早就排起了队。',decor:['paperstars'],face:7,who:'花店的唐小禾',lines:['大夫，您这儿有没有空瓶子？我是小禾。今天七夕，从五点包花包到现在，手都酸了。','这枝桔梗折了头，客人不要，我觉得还挺好看的，送给诊所。'],
  choices:[['找个药瓶装上水，养起来','药瓶当花瓶，还挺配。放窗台上，能开三四天呢。',{points:1}],['教她几个放松手腕的动作','真的管用。我去教教店里的人。',{points:2}]]},
 {on:[9,4],name:'中秋节',lead:'今晚的月亮会很圆。',decor:['lanterns','mooncakes'],moon:true,face:2,who:'周桂兰',lines:['大夫，中秋好。周桂兰，又是我。今晚月亮肯定圆，早点下班啊。','这盒月饼给你。五仁的，没人爱吃，我知道。所以我又放了两块豆沙的。'],
  choices:[['说自己其实爱吃五仁','你爷爷也爱吃！真是一家人。',{points:1}],['切成小块，分给候诊的人','我去分！……你听听，一个说甜，一个说腻，外头可热闹了。',{points:2}]]},
 {on:[10,1],name:'国庆节',lead:'老街两边挂起了红旗。',decor:['flags'],face:3,who:'放假回来的陈宇航',lines:['大夫好，我叫陈宇航，放假刚回来。街上全是外地车，我在镇口堵了半小时。','我妈过两天要去旅游，让我来问问，她平时吃的药能不能一起带上？她列了个单子。'],
  choices:[['帮忙核对药名，提醒随身带、按时吃','好，我让她别塞进托运的箱子里。',{points:2}],['提醒带上病历和药品说明书','这个她真没想到。',{points:1}]]},
 {on:[10,3],name:'重阳节',lead:'柜台上摆了一盆黄菊花。',decor:['chrysanthemum'],face:2,who:'周桂兰',lines:['大夫，早！周桂兰。今天重阳，我可不是来看病的。','老年大学组织爬山，我们六个人，加起来四百三十岁。您给看看，要带点什么？'],
  choices:[['水、常用药、合脚的鞋，结伴慢慢走','记下了。走不动了我们就坐下唱歌。',{points:2}],['约好爬完山来量一次血压','行，到时候你可别嫌我们吵。',{points:1}]]},
 {on:[12,3],name:'冬至',lead:'一年里最长的夜晚，灯要亮得早些。',decor:['dumplings','lanterns'],face:7,who:'花店的唐小禾',lines:['大夫，今天好冷啊，我手都冻僵了。我妈包了饺子，让我给你们送一盒。','她说冬至不吃饺子会冻耳朵，这是真的吗？'],
  choices:[['从医学上说，戴帽子更管用','我回去就这么跟她说。不过饺子您还是得吃，她要问我的。',{points:1}],['先吃两个再说','小心烫啊。盒子我下班过来拿。',{points:2}]],
  later:{face:6,who:'郑远山',lines:['李大夫，忙着呢？今天冬至，我给你们送点饺子。','家里包的，还热着，你和周大夫趁热吃。'],
   choices:[['您也坐下吃两个吧','我吃过了，你们吃。',{points:2}],['谢谢，外面冷，您先进来暖和一下','好，我帽子上都是雪，先在门口拍一拍。',{points:1}]]}}
];
const festivalOn=(month,day)=>festivals.find(f=>f.on[0]===month&&f.on[1]===day);
// 交完秋天的答复，郑远山才会在节日里来；在那以前来的是别人。
const festivalGuest=()=>{const f=festival();return f?.later&&mainDone('autumn')?{...f,...f.later}:f;};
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
  state.greet=!practiceSave&&day>1&&festival()&&!greeted(day)?{day,at:0}:null;
  if(state.greet)noteFeast(day);
}

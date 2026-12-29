// An appointment is a short script. Only executed dialogue is copied to the journal.
const neighbours=[
 ['周小川','等开春了','23 岁 · 镇上长大'],
 ['刘师傅','等忙完这一阵','46 岁 · 零工'],
 ['李春花','孙子回来了','72 岁 · 老街住户'],
 ['龚一','再考一年','大四学生'],
 ['刘薇薇','镇上的年轻人','大四学生'],
 ['赵德胜','老战友','79 岁 · 退休工人'],
 ['赵建平','一张老照片','48 岁 · 赵德胜的儿子']
];
const talk=(...answers)=>({answers});
// 剧情里的一轮看诊，内容在 consult.js。
const exam=id=>({consult:id});
// 没有旁白，全部由人物自己说：先打招呼、说明来意，再检查，最后交代清楚才走。
// 字符串里用 | 分开的是连着的几句，「某人：」开头换人说话，不写就是来访的人。'#名字' 是跳转的落点。
const cheap=(say,reply,other,answer)=>talk([say,reply,'budget'],[other,answer]);
const stories={
 2:[4,'寒假 · 几张设计图',[
 '您好您好，还没下班吧？我是刘薇薇，住老街后头，刚放寒假。|哎，这个钟还在啊。小时候来这儿，您爷爷总把糖藏在抽屉第二格，我每回都装不知道。',
 '医生：其实糖还藏在第二格。言归正传，哪里不舒服？|就是头疼。两三个礼拜了吧，晚上也睡不好。我妈就一直说是看短剧看的。|其实也不全是短剧，我赶毕设呢，一天到晚对着电脑。倒是她自己天天开着外放看短剧。|反正嘛，疼起来就感觉脑袋两边紧拉着，跟戴了个小一号的帽子似的。|医生：好，我查几样，查完跟你说。',
 exam('headache'),
 '医生：目前看像是紧张性头痛，跟熬夜、久坐有关系。止痛药疼得厉害再吃，别天天吃。|医生：要是哪天突然疼得特别厉害，或者看东西重影，别拖着哦，要马上去医院。|重影没有。我昨天晚上还上网查来着，查到后面都不敢睡了，都准备写遗书了！|对了，我听我妈说，您以前在上海工作？那您怎么还回来了呀？我要是出去了可就再也不回来这个地方了。',
 talk(['有点想家了。你呢，毕业想去哪儿？','我想去大城市做广告策划。我们高中那几个成绩好的，现在都不怎么回来了。'],['那时候天天加班，想换个活法。','广告公司好像也要加班。……可我还是想去试试。']),
 '对了大夫，您帮我看个东西呗，我的设计图。这两种字体，您觉得哪个好？|医生：……这是找不同吗，暂时没有看出区别。|区别大了！您看这个钩。算了，我爸也说一样。|医生：行吧，加油呀。开学前要是还疼，你再来一趟，我给你复查。|好。糖我拿两颗啊。走啦，大夫。']],
 4:[1,'闪了腰 · 瓷砖',[
 '大夫，还看不？我站着说就行，身上全是灰。|我姓刘。搬货、装修、卸水泥，哪儿缺人我上哪儿。',
 '医生：您坐，椅子脏了我擦。腰怎么了？|前两天搬瓷砖，闪了一下。本来想睡一觉就好了，嘿，越睡越疼。|今天弯不下去了，工头让我赶紧找大夫看看。|医生：我按一按，再抬抬腿，疼您就说。',
 exam('sprain'),
 '医生：目前看是肌肉拉伤，没压到神经。能用的药有几种，我给您说说。|这个多少钱？……那个呢？|……还有没有再便宜点的？',
 cheap('我分两栏写，必须用的在左边，能省的在右边','左边这个就行。右边的先不要了。','诊断和哪天复诊，我都写在单子上','行，那个单子给我留一张吧。'),
 '药我就不在您这儿拿了啊。县里有个开药店的我认识，能便宜几块钱。|医生：可以。您照单子上的名字买，别让他换成别的。|明天还能干活吗？|医生：最好歇几天，重的先别搬。|那得看老板同不同意。|医生：要是腿麻、使不上劲，或者小便费劲，当天就得来，别拖。|记住了。走了啊，大夫。']],
 7:[2,'睡不好 · 两个苹果',[
 '老李大夫好呀……哎哟，老李大夫已经不在了，现在是小李大夫，瞧我这记性。|我李春花呀，老街东头的，七十二了。你小时候偷拿你爷爷听诊器当耳机，结果给弄坏了，害得你爷爷只能拿漏斗凑合，还记得不？',
 '医生：哈哈，是呀。|医生：（真的假的，我怎么完全没有印象）|医生：李奶奶，您先坐，哪儿不舒服？|也没哪儿不舒服，就是最近睡不好，夜里老醒。别的我都好着呢，今天买菜，人家少找我五毛钱，我当场就算出来了。|睡不好我也不愁。我孙子在城里上班，忙得很。不过他孝顺，昨天晚上还回来看我了。|给我买了件新衣裳，陪我在院子里坐了半天。担心我一个人住不安全，要接我进城。',
 talk(['您舍不得这个院子？','他小时候就是在这个院子里长大的。现在出息了，还惦记着我。']),
 '医生：我再问您几件睡觉有关的事。您慢慢答，不着急。',
 exam('widow'),
 '医生：白天尽量别在藤椅上睡，晚上兴许能好点。过两个礼拜您再来一趟，请家里人陪着，我也跟他们说说。|好嘞，老……小李大夫。这两个苹果你拿着。孙子买的，我一个人吃不完。|医生：谢谢李奶奶。天快黑了，我送您到路口。院门回去记得锁。|锁，锁。你爷爷以前也老说这个。']],
 10:[2,'夜里 · 两副碗筷',[
 '儿媳：大夫您好，我是她儿媳妇，在县里上班，请假回来的。妈，您坐这儿。|我又没病，她非拉我来。|儿媳：妈这阵子半夜起来做饭，摆两副碗筷，坐在桌前一个人说话。邻居说她深更半夜还开院门。',
 '医生：最近她孙子回来过吗？|儿媳：她孙子过年都没回来，上一次回来是去年清明。',
 talk(['李奶奶，您上次说，他在院子里陪您聊天？','怎么没回来？他就坐在我旁边，还问我冷不冷。你们又不在家，怎么知道？','recall'],['李奶奶，那天晚上您自己害怕吗？','有什么好怕的？他陪着我呢。']),
 '儿媳：您有办法让她晚上安静一点吗？我明天得上班，连着好几个晚上没合眼了。|医生：您也累坏了。不过安眠药我不敢直接开，得先弄清楚是怎么回事。我先查一查。',
 exam('night'),
 '医生：她没有发烧，也没有新吃什么药，就是刚说过的事记不住，日子也说错了。我怀疑是阿尔茨海默病，就是平常说的老年痴呆。看见孙子回来，也可能跟这个病有关系。|儿媳：……我还以为她就是想孩子想的。|医生：想也是真想。这个病有药可以吃，能让它走得慢一点。我建议先用多奈哌齐，从小剂量开始，已经写在转诊单上了。|医生：县精神病院还得抽个血，拍个头部的片子，看看有没有别的毛病。他们确认了再开始吃，后面拿药、复查都可以来我这儿。|儿媳：好，我明天请假带她去。那让她晚上安静的药呢？|医生：那种药老人吃了容易摔跤，用不用让专科大夫来定。今晚谁能陪她？|儿媳：我陪。……单位那边我再说吧。|医生：院门和灶台的煤气，睡前都看一眼。她要是说有人来了，您先别跟她争。万一发烧，或者人迷迷糊糊叫不醒，夜里也得送医院。|你们俩说什么呢，这么小声？|医生：说您晚上睡觉的事，李奶奶。|我睡得好着呢。……他说今天要来的，我得早点回去。|儿媳：……好。妈，咱们回家。']],
 12:[0,'腰痛 · 那种药',[
 '大夫，忙着呢？我周小川。街上那些人跟您说过我吧。|说我爱打牌，干啥都干不长。职校念了两年，也没念完。……倒也没冤枉我。',
 '医生：没人跟我说。你今天哪儿不舒服？|腰疼得厉害。县城有个大夫给我开过，吃了马上就不疼了。您直接给我开那个就行。',
 talk(['先说说，疼在哪儿，疼几天了？','右边。……也可能在左边。一礼拜吧，不，昨天才开始疼得厉害。'],['做什么动作会更疼？受过伤没有？','没摔。坐着疼，走路也疼。昨天？上礼拜？我记不清了。您这儿有那种药吗？']),
 '医生：你先躺上去，我查一下。药的事查完再说。',exam('backPill'),
 '医生：骨头和神经没查出问题。那种药，你最近是不是吃得比以前勤了？',
 talk(['我不是要说你，我得知道你现在怎么吃的','……没数过，药盒都不知道扔哪儿了。|……其实我今天过来，也不全是因为腰疼。没吃那个的时候，心里总是不踏实。']),
 talk(['那种药我现在不能开。咱们另约个时间，专门说这件事','县城那个大夫可比您好说话。','refusal'],['不吃的时候，你担心什么？下回带上药盒，一起看看','您也不开啊？行吧。药盒我回去找找。']),
 '医生：腰疼我照样给你治，先用别的办法。下礼拜这个时间，我给你留个号。|来不来再说吧。|医生：你别自己一下子全停，也别加量。难受得厉害，先给我打电话。|……行。|外头那摩托是我的，打火声音大，您别嫌吵啊。']],
 15:[1,'咳嗽 · 拆老房子',[
 '大夫，我，刘师傅。上回看腰那个。|医生：记得。腰怎么样了？|习惯了，就是早上起床费点劲。上次药没买全，吃几天觉得好些就停了。',
 '今天是咳嗽。最近拆房子，灰大，咳一个多月了，拖着老不好。夜里也咳，我媳妇都没法睡。|医生：一个多月有点久了。您坐近点，我听听肺。',
 exam('dust'),
 '医生：光听还不够，得去县里拍个胸片，再查个肺功能。活儿要是停不下来，防尘口罩一定得戴。|您帮我看看哪个是非做不可的，其他的我过两天再说。',
 cheap('胸片先拍，这个不能省。肺功能可以往后放一放','那就先拍片子。……多少钱？行，有数了。','先做哪个、哪天回来找我，我都给您写上','好，先把这张单子给我。'),
 '我接个电话啊。喂，媳妇，妈今天检查怎么样？……行，知道了。|我妈慢性肾病，最近重了，老往县医院跑。老太太以前身体挺好的，也不知道怎么就这样了。|医生：您下回去陪她，顺道把胸片拍了吧，省得单跑一趟。|……哎，也是。|那我先走了，还得给她送饭去。']],
 18:[2,'半天假 · 他回来了',[
 '小李大夫，你看谁来了！我孙子！|孙子：您好。我妈说这次复查得有人陪。|这件新衣裳，就是他买的那件，平时我都舍不得穿。',
 '我们家这个，在城里做技术的。念书的时候啊，年年拿奖状……|孙子：奶奶，这些你都说多少遍了。|你前几天还在院子里说，工作忙完了就……|孙子：我前几天在外地出差，我怎么回来？你能不能别老说这些了？',
 '……那天不是你啊？|孙子：……|孙子：医生，还得治多久？我只请了半天假，下午得赶车回去。',
 '医生：这个病得一直治下去。县精神病院的结果我看过了，跟我们这儿想的一样，药已经吃上了，得按时吃，身边也得有人。',
 talk(['你坐下听几分钟，这些事家里人得知道','孙子：……行，您说。|孙子：她夜里是这样的？我妈没跟我说。'],['这个不急。你先陪奶奶坐一会儿','孙子：……奶奶，这衣服是我妈买的吧。|是你买的。|孙子：……嗯。挺好看的。']),
 '医生：你要是能定个时间，每个礼拜给她打个电话，对她有好处。|孙子：礼拜天晚上吧，礼拜天一般不加班。|你忙你的，别耽误工作。|孙子：说了礼拜天了。走吧，我先送你回去，还得赶车。|哎。……小李大夫，我们走了啊。']],
 21:[0,'摔伤 · 奶奶的电话',[
 '朋友：大夫！他骑车摔了，还跟我说不用来。|没事，蹭破点皮。……周小川，上回来过的。|医生：我记得。坐这儿，裤腿我帮你卷。头撞着没有？|没有。门口有片沙子，车一滑就趴那儿了。',
 exam('fall'),
 '医生：骨头没事。伤口里的沙子洗干净了，后天来换药，这两天别沾水。|行。……等会儿，我奶奶打电话来了。|奶奶？吃着呢，外头吃饭呢。你先睡，我晚点儿就回去。|……大夫，能不能别告诉我奶奶？',
 talk(['我不说。不过今晚得有人看着你，谁能陪你？','就他吧。家里就爷爷奶奶，我爸妈早就在外地各有各的家了，一年也回不来几次。'],['你不同意，我不会跟她说。你平常跟谁住？','跟爷爷奶奶。我爸妈在外头各有了家，打小就不怎么回来。']),
 '她年纪大了，跟她说了也没用，又得一晚上睡不着。|医生：嗯。那你自己留意着点。头疼、想吐，或者伤口越来越肿，夜里也得去医院。|朋友：我今晚住他那儿，我盯着。|你呼噜那么响，谁盯谁啊。|……药盒找着了，后天给您带来。走了，大夫。']],
 25:[1,'手掌划伤 · 两份饭',[
 '大夫，快下班了吧？手让瓷片划了一下。|血止住了，我拿毛巾按着来的。|医生：手给我，您别使劲，我看看里头。',
 exam('cut'),
 '多久能好？戴个手套还能干活吗？|医生：一个礼拜左右拆线。这几天别沾水，戴手套也不行，捂着容易坏。|我妈现在固定要去透析，来回我得接送，只能找能随时走的活儿。|我们中午都在那边吃，县医院门口的盒饭贵，后来我在医院后头找着一家馒头店。|我妈吃医院的饭，我就买两个馒头在外头吃，省得她看见又要分给我。',
 cheap('换药的钱我先给您算好，能省的都去掉了','两回是吧？行，我把钱留出来。','后天来换药。中间要是红了、肿了，提前来','换药的钱也一块儿算算吧，我好留出来。'),
 '医生：后天您要是在县里陪阿姨，就在那边换，伤口情况我写在单子上。|行。|又打针又缝线的，今天花得不少。|医生：这个针不能省。|知道，没说不打。走了，大夫，您也早点下班。']],
 29:[2,'复诊 · 屋里静得很',[
 '小李大夫，是我。说好今天来的，我记着呢。|儿媳妇在停车，让我先进来。药是她分的，一格一格的。',
 '医生：下着雨，您慢点。最近睡得怎么样？|挺好的，就是夜里醒了，屋里静得很。|医生：来，坐这儿，我再给您查一遍。',exam('quiet'),
 '医生：比上回好。药先别停，也别自己减，下个月再来一趟。|大夫，我以前跟你说的那些事，是不是都不是真的？',
 talk(['那时候觉得有人陪着，心里踏实吧。','嗯。那天风挺凉，他怕我冷。'],['我没在那儿，不敢说。您愿意再跟我讲讲那个院子吗？','院里那棵树，是他上学那年种的。'],['夜里醒了难受的话，有没有人能说说话？','我也不想半夜吵人家睡觉。']),
 '他现在礼拜天晚上打电话来。上回说了五分钟，再上回长一点。|这个是真的吧？儿媳妇也听见的。|医生：是真的。|嗯。|苹果你拿着，两个。这回是我自己在路上买的。']],
 31:[3,'暑假 · 背完这一页',[
 '医生您好，稍等，我背完这一页。……好了。|我叫龚一，大四，暑假回来备考研究生。单词书能放您桌角吗？',
 '医生：放吧。哪里不舒服？|主要是睡觉。我早上七点起，学到夜里一两点，上床还要再背一会儿单词。可真要睡了又睡不着，白天脑子也转不动。|有那种吃下去就能睡、第二天一点也不困的药吗？主要是现在时间不够用，等考完就好了。|医生：这种药我没有。你先别急，我多问几句。',exam('examSleep'),
 talk(['咱们算算，一天留给睡觉的有几个小时','两点到七点……五个小时。|只有这么点儿啊。我一直觉得是我睡得太慢。'],['备考这件事，家里怎么说？','家里挺支持的，我爸已经跟好几个亲戚说我要考研了。']),
 '我要是考上了，就是我们家第一个研究生。|医生：嗯。那也不能一直这么熬。这张睡眠日记你带回去，几点躺下、几点睡着，记两个礼拜，拿来我看看。|要写多细？精确到分钟吗？|医生：大概就行。先试试十二点前躺下。|十二点……那英语得挪到早上。我回去重新排一下表。谢谢医生。']],
 33:[4,'毕业 · 家具店',[
 '大夫，刘薇薇！寒假头疼来看那个，还记得吧？|医生：记得，搞设计的。毕业了？|毕业了。我在外地找了一个月工作，房租倒是交了，工作没找着。我妈托人让我先在家具店做账。|暂时的啊，攒够钱就出去。',
 '结果最近头又疼了，感觉比上次还严重。止痛药我抽屉里放了一板，疼了就吃一两片。|医生：这一板吃了多久？|……没数过。是不是吃多了？',exam('headache2'),
 '医生：是有点多。止痛药吃得太勤，头反而更容易疼。这个头痛日记表你带回去，哪天疼，吃没吃药，尽量记下来，过段时间再给我看吧。|哦哦毕业了还有作业啊。……等下，有个短信。',
 talk(['短信？','最近在投简历，看看是不是有大结果。结果发现是送快递的。']),
 '您以前刚毕业的时候，找工作也这么难吗？|医生：也不顺。第一次去面试，紧张，在地铁里坐过了三站。|啊？那还有被录取的风险吗？|医生：到的时候人家已经下班了。|哈哈，那您比我惨。|行，我今晚再投两家。过段时间再见啊，大夫。']],
 36:[0,'手部烫伤 · 后厨',[
 '大夫，手，手！油溅的！|医生：先过来冲水，手别缩。怎么弄的？|颠勺没接住。我在县城一家馆子里当学徒，今天跟师傅回镇上给人做席。',exam('scald'),
 '医生：水疱别挑，纱布先盖着，明天来换。|这手会不会耽误上灶？钱不多，可吃住都包，我才去没几天，不想请假。',
 talk(['这回的工作，干得还顺吗？','我们师傅脾气不好，不过是真教东西。以前那些活干了半年，什么都没学会。']),
 '旁边服装店有个姑娘，老来吃我做的炒饭。她说米饭粒粒分开，挺好。|……您笑什么。|医生：没笑。这几天热锅别碰，让师傅给你换点别的活。不好开口的话，我给你写张单子。|单子就算了，他得念叨我半个月。|医生：疼得睡不着就跟我说，有你能用的药。|不用，忍得住。那种药我也没再吃了。|对了，您再查查，我以前在这儿还欠过钱没？今天一块儿给了。']],
 39:[1,'头晕乏力 · 早饭',[
 '大夫……我先靠会儿。|刚才在巷口搬柜子，眼前一黑，工友把我扶过来的。|医生：您先坐下。手这么凉，今天吃饭了吗？|没顾上。早饭经常顾不上，中午也没个准点。',exam('hungry'),
 '医生：血糖低了。这杯糖水您喝了，十五分钟后我再测一次。|……齁甜。|医生：腰呢，还疼吗？|腰一直就那样，哪有空歇啊。',
 talk(['阿姨最近怎么样？','现在还行，就是每个礼拜都得去。她老说不治了，我说你别管钱的事。']),
 '医生：早饭您得吃上，馒头也行。兜里再放几块糖，心慌手抖就先吃一块。要是再犯，得来抽血查查。',
 f=>f.budget>=2?'行。|您这儿的药其实也不贵。我以前不知道，还以为新装修了，什么都得涨价。|今天该拿的，您就给我拿上吧，跟单子放一个袋子里。|医生：好。糖我也放了几块，在袋子边上。':'行。|药我就先不拿了，单子给我开一张就行。|医生：好。这几块糖您拿着，不收钱。|……那我拿着了。谢谢啊，大夫。']],
 43:[3,'秋天 · 第三遍',[
 '医生您好，又来麻烦您，我是龚一。|日记我记了三周，后面断了，不好意思。上回好了一阵，后来进度落下了，我把闹钟又调早了。',
 '以前背一遍就记住的东西，现在背三遍还是忘。|模考分数不行，还是不够用功吧。|医生：先不说分数。你手里这杯咖啡，今天第几杯了？|第三杯。|医生：你坐，我问细一点。',exam('mock'),
 talk(['白天最难受的是什么时候？','一看见没背完的就心慌。坐下来，脑子里又全是分数。'],['能不能再多留一点时间睡觉？','我再少学一小时，这进度更赶不上了。']),
 '医生：刚才那张表的分数偏高，你这几个月一直绷着，这叫适应障碍，伴有焦虑，是备考压力太大引起的，不是脑子变笨了。|医生：你又睡得太少，记不住跟这个也有关系。咖啡先减到早上一杯。我再帮你约个心理咨询，礼拜三下午。|咨询一次要多久？|医生：差不多五十分钟。中间要是特别难受，别等礼拜三，马上给我打电话。|没到那个程度。|我爸每天六点就起来干活了，我坐在屋里读书，有什么好累的。|医生：你这个样子，就是累着了。先去一次，去完跟我说说怎么样。|……好。那我把礼拜三的数学挪到晚上。|医生：晚上也别排太满。']],
 49:[0,'两个人 · 一件新外套',[
 '大夫，今天不是我，是她。嗓子疼，叫她来她还不来。|女朋友：您好。就是个感冒，他非拉我过来。|医生：来都来了，我看看。几天了？|女朋友：两天。流鼻涕，咽东西有点疼。',exam('coldGirl'),
 '医生：目前看是普通感冒，多喝水，歇两天。要是烧起来，或者五六天还不见好，再过来。|女朋友：那您顺便看看他行吗？他老喊累，还老是青一块紫一块的。|厨房里磕的吧。以前天天在外头混也没什么事，现在正经上班了，反倒哪儿都不舒服。',
 '不过我现在能管几道菜了，老板说明年涨工资。我们攒着钱，开春就订婚。|医生：恭喜你们。……袖子卷上去，我看一眼。|医生：这几块淤青，你记得是怎么磕的吗？|……不记得了。',
 talk(['光看我看不准。现在抽个血查一下，行吗？','今天真不行，后厨等着我呢。明天有两桌酒，忙完我就来。','blood'],['这个得查血，别拖。去县医院也行，我帮你约','您把地址写这儿吧，我带着。明天有两桌酒，忙完我就去。','blood']),
 '医生：最迟后天。你要是没去，我给你打电话。|女朋友：我盯着他。周小川，你听见没有？|听见了听见了。大夫，开春您可得来喝喜酒啊。']],
 55:[1,'肩痛 · 不急了',[
 '大夫。有几个月没来了。|医生：刘师傅，快坐。哪儿不舒服？|右肩膀。抬到这儿就上不去了，穿个外套得穿半天。',exam('shoulder'),
 '医生：像是肩袖劳损。药膏先用着，这张图上的动作每天做几下，别一点不动。|好。|……我妈上个月走了。|走的时候倒没怎么受罪。',
 '医生：……您节哀。|嗯。|药您看着开吧，该拿的我都拿。',
 talk(['最近先休息一阵，好吗？','嗯。最近也没什么急着用钱的地方了。']),
 '前两天骑车路过县医院，拐进去了。到门口才想起来，不用去了。|医生：……嗯。|大夫，您说我这个腰，现在治还来得及吗？|医生：拖得久了点，我不敢说能全好。能治，咱们从头查一遍。您下礼拜哪天有空？|哪天都有空。|医生：那就礼拜一，我等您。|行。']],
 56:[3,'考前 · 倒计时',[
 '医生您好，我是龚一。您还没下班，太好了。|还有二十三天考试。心跳得快，手也抖，饭不想吃。朋友叫我出去吃饭，我推了好几次了。|我有时候坐在书桌前，一下午也看不进去几页书，但又不敢走。',
 '您说，有没有可能一个人突然变笨了？|医生：我没觉得你变笨。你先坐，心跳快，我得查一下。',exam('countdown'),
 '医生：心电图没看出问题。咖啡先停了。这个电话你存上，夜里难受就打，有人接。|能不能把药开到考试结束以后？我实在不想再花时间来这儿了。|医生：一次开那么久，我不放心。下礼拜你来一趟，我给你留第一个号，十分钟。要是还这么难受，我给县精神病院写封转诊信，把该用什么药的建议也写上，请他们一起看。|路上来回四十分钟，加起来五十……|行吧，我来。|医生：今天吃饭没有？|还没。|医生：街口那家面馆还开着，吃了再回去。|……好。']],
 59:[4,'年末 · 攒下来的钱',[
 '大夫，我，刘薇薇。这回不是头疼了，头疼好多了，日记我真记了，您看。|是心慌、胸闷，又睡不好。有不犯困的药吗？家具店年底特别忙。|医生：药先等等，胸闷得先看心脏。最近家里有什么事吗？|我爸病了一场，攒的钱拿去看病了。妈要照顾他，家里那些事儿我就接过来了。|没事，他现在能下地了。',
 exam('chest'),
 '医生：心脏和甲状腺这次没查出问题，多半跟累、睡不够有关系。下礼拜来复查。中间要是胸口疼、喘不上气，别等我，直接去医院。|好。那我今天早点睡，账明天再算。|对了，我谈了个男朋友。高中同学，在镇上开汽修店。|以前上学的时候还挺看不上他的，现在觉得他人其实蛮好的。|医生：他今天陪你来的？|在外头车里等着呢，我让他先回去，他不肯。走啦，大夫。']],
 63:[0,'反复发热 · 二十六号',[
 '大夫，是我。她不知道我来。|医生：你坐。脸色怎么这么白，什么时候开始的？|有些日子了。最近烧了好几回，刷牙老出血，腰带也松了两个眼。|我还以为是厨房里太热，觉没睡够。',
 '您打电话那两回，我都说忙完就来。那两桌酒，后来变成四桌了。|胳膊上又有新的了，您看。|医生：嗯，看见了。手给我，我先抽血。',
 exam('blood'),
 '医生：小川，这个结果很不好。血小板太低，随时可能出血，得马上去有血液科的医院。|……什么病？|医生：我这儿确诊不了，不敢跟你乱说。要查的里头，有白血病。救护车我已经叫了。',
 talk(['转诊单我写好了，血象和出血的情况都在上头','那得住院吗？','urgent']),
 '医生：得住。先查清楚，后面怎么治，那边的大夫会跟你说。|我这个月二十六号订婚，饭店都订好了。|能不能……先别告诉奶奶？|医生：奶奶那边我先不说。可路上得有人陪你，给你女朋友打个电话吧。|她今天上晚班。|医生：打吧。|……喂？没事，你先别急。我跟你说个事啊。……你先坐下。']],
 65:[0,'从县城来的电话',[
 '奶奶：喂？是李大夫吧？我是小川他奶奶。号码是他写本子上的，我按错了两回。|医生：奶奶，是我。小川怎么样了？|奶奶：大夫，小川在大医院住下了。医生写的那几个字，我照着念给你听啊。急性……白血病。他们说要住很久。',
 '医生：……您知道了。|奶奶：那姑娘跟我说的，小川还不让她说。|奶奶：她把店里的工作辞了，在医院旁边租了间房。孩子们说，饭店那边已经退了。|医生：您自己呢，饭吃得下吗？有事就打这个号，夜里也行。|奶奶：吃得下，吃得下。……哎，水开了，我得去关火。你忙啊，李大夫。']],
 71:[3,'春天 · 差了几分',[
 '医生您好，我是龚一。今天不看病，路过，把睡眠日记还您。|没考上，差几分。|医生：……这阵子还好吗？|还行。我爸妈没怪我，还说能再供我一年。|前几天夜里我起来喝水，听见他俩在商量找谁借钱。我想先找个班上，等能自己养活自己了再考。',
 '现在睡得挺好的。以前躺下就觉得还有东西没背，现在也没什么非得今天做完的事了。|上次开的药家里还剩一点。以后睡不着，能接着吃吗？',
 talk(['先别吃。药盒拿来我看看，看完再说','好。下次路过我给您带来。','job']),
 '医生：工作有眉目了吗？|县城有家物流公司，下礼拜去试试。送货，五点半上班。|医生：这么早，睡得够吗？|九点睡就行，我算过了。|医生：那行。哪天送货到这边，进来坐坐。|好。医生再见。']],
 73:[0,'消息 · 医院的饭',['大夫，是我，小川。护士今天让玩会儿手机。|第一个疗程打完了。头发掉光了，她说像卤蛋。|医生：这两天发烧没有？吃得下东西吗？|没烧。最近胃口还行。就是这儿的饭实在太难吃了。|医生：外头买的先别吃，想吃什么，问过那边的大夫再说。|知道知道，您跟护士说的一模一样。']],
 76:[0,'消息 · 出院以后',['大夫，在忙吗？|今天血象上来一点了，医生说再观察几天，好的话能先回去歇一阵。|医生：那太好了。回去以后哪天复查，你记准了。要是发烧，马上回医院，别等天亮。|她都记本子上了。|等出院了我得自己做点东西。您吃不吃甜口的？|医生：吃。|行，那我想想做什么。']],
 79:[0,'消息 · 糖醋排骨',['大夫，翻手机翻到一张，以前在餐馆拍的。','%糖醋排骨','我自己上灶做的第一道菜。师傅尝了一口，没骂我。|等我回去了，您来吃饭，我请客。|医生：好，到时候你叫我。']],
 89:[4,'午饭 · 新刷的墙',[
 '大夫，是我，刘薇薇。这是我先生。|丈夫：您好您好，我是小吴，猫鱼汽修店的。|我怀孕了，九周。想问问平时用的那些药，还能不能吃。药盒我都带来了。|医生：恭喜你们。来，一盒一盒看。',
 exam('pregnancy'),
 '医生：叶酸就接着吃吧。布洛芬别吃了，要是已经吃过，产检的时候跟大夫说一声。以后头疼就先去问产科吧。|嗯。最近倒是没怎么疼，觉也睡得好多了。|丈夫：大夫，那吃的呢？她爱吃辣，我现在都不敢给她放，天天煮清汤面。|昨天是面，今天中午他还要煮面。|丈夫：我这不是怕吃坏了嘛。大夫，辣的到底能不能吃？|医生：能吃一点，胃里不舒服就少放。酒别碰，生的别吃。别的有拿不准的，打电话问我，或者问产科。',
 '您这儿现在弄得越来越好了，墙也刷了。看来当初回来也挺好的。|医生：慢慢弄的。你呢，还画设计图吗？|偶尔。前两天给店里画了个招牌，还有人问是谁做的。|丈夫：我说是我老婆画的。|你别逢人就说。走吧，到底吃什么？|丈夫：……面？|大夫，我们走了啊。']],
 firstBox:[3,'送货单 · 县城物流',[
 '您好，李大夫的货，麻烦开下门。……大夫，好久不见！|医生：龚一？快进来，喝口水。|不喝了，每一站都卡着时间呢。我在县城物流公司上班，这趟刚好分到这边。',
 talk(['还打算考研吗？','今年应该来不及了。明年吧，明年看看。'],['最近干活还习惯吗？','路线记熟了，最近也不怎么跑错门了。']),
 '医生：手上这几道口子，回去冲干净，抹点药。|小口子，没事。箱子给您放这儿，麻烦在手机上签个字。|后头还有十一家，我先走了啊。']],
 // 赵德胜的支线不固定日期，按 zhaoDue() 的间隔一段接一段。
 zhao1:[5,'膝盖疼 · 旧椅子',[
 '有人没有？门开着，我就进来了啊。|医生：有，您进来坐。以前来过？|来过。药柜没动，墙是新刷的。',
 '你就是老李家的孙子？都长这么大了。|你小时候我还抱过你呢，抱着抱着就尿了我一身。你爷爷还在旁边笑。',
 '他那个听诊器，以前就搁这头……|哦，换成电脑了。|医生：听诊器在我这儿，还是爷爷那副。您怎么称呼？|赵德胜。跟你爷爷一块儿当过兵，他睡我上铺。|今天来，是这个膝盖。上下楼疼。',
 '医生：赵爷爷，裤腿我帮您卷，您别弯腰。',exam('knee'),
 '医生：目前看是膝骨关节炎。药膏抹着，图上的动作每天做几下，疼就停。药店的止痛片别自己买来吃，您血压也得留意。|知道了。|你在城里做什么工作？怎么突然回来了？',
 talk(['在互联网公司写程序，后来辞了','辞了？……可惜了。'],['先当医生，后来转了行，现在又回来了','折腾这一圈。……可惜了。']),
 '你爷爷以前总跟我们说，他孙子以后是要在大城市做大事的。|医生：……他没跟我说过这个。|那他不能跟你说。|行了，药膏我拿着了。',
 f=>state.chair===false?'门口那把旧椅子还在不在？以前没事的时候，我就坐那儿跟他聊天。|医生：立宣传栏的时候拆了。对不起，赵爷爷，我不知道。|……拆了啊。|没事，一把椅子。走了。':'门口那把旧椅子还在不在？以前没事的时候，我就坐那儿跟他聊天。|医生：在，一直没动。|在就行。|我出去坐会儿。你忙你的，不用管我。']],
 zhao2:[5,'气喘 · 省城的工作',[
 '小李大夫……我，老赵。等会儿，我先喘口气。|医生：您先别说话，坐。我扶着您。|没那么邪乎。……就是上个坡，喘。腿也肿，鞋都快穿不进去了。',
 '医生：以前查出过什么病没有？血压呢？|血压年轻时候就高。药嘛，想起来就吃一片。|医生：好。您坐着别动，我来查。',exam('failing'),
 '医生：赵爷爷，可能是心脏的毛病，水都存到腿上了。我这儿确诊不了，得去县医院做个心脏超声。礼拜三我陪您去。|去县里？我自己能去。|医生：我正好也要去拿点东西。|……行。',
 '你爷爷退伍以后，本来要去省城的，你知道吧？工作都联系好了。|后来家里老人病重，没走成。',
 talk(['他从来没跟我说过','他哪好意思跟你说。'],['他那时候甘心吗？','甘心什么呀。']),
 '他那时候脾气比你还倔。刚回来那几年，喝了酒就骂，说这破地方有什么好待的。|医生：……我一直以为他喜欢这儿。|后来诊所开起来了，倒是有人叫他走，他也不走了。|医生：赵爷爷，先说药，这个利尿的药您早上吃。夜里要是躺不下、喘得厉害，别等礼拜三，马上打 120，再给我打电话。|啰嗦。跟你爷爷一个样。|……鞋带给我系一下，我够不着。']],
 zhao3:[5,'复查 · 一袋花生',[
 '忙着呢？我走着来的，没喘。|医生：赵爷爷，快坐。今天哪儿不舒服？|没有。不是你让我来复查的吗。|这个给你。自己种的花生，今年收得不多。|医生：谢谢赵爷爷。那我先给您查。',exam('recheck'),
 '医生：比上回好多了。药还得接着吃，体重每天早上称一下，要是两三天里突然重了，就来找我。|称着呢，记在日历上了。',
 '最近几个老战友都联系不上了。前些年还有个微信群，现在也没什么人说话。|以前过年还挨个打电话，现在也不知道该打给谁了。',
 talk(['不急着走，再坐会儿，我给您倒杯水','那再坐会儿。'],['赵爷爷，下一位到了，我得先看病','好，好，你忙你的。','','end']),
 '你爷爷年轻时候不会骑车，你不知道吧。有一回借了队里的车，骑到坡底下刹不住，连人带车进了稻田。|回来跟我们说，是去看稻子的。',
 talk(['后来学会了吗？','会了。下坡不敢骑，推着走。镇上人都看见过。'],['赵爷爷，下一位到了，我得先看病','好，好，你忙你的。','','end']),
 '他刚开诊所那会儿，字写得太潦草。药房的人拿着方子回来问他，他自己也不认得。|后来才买的钢笔，一笔一画地写。就你桌上那支。',
 talk(['我还以为他字一直这么工整','哪儿啊。那支笔，笔尖都换过两回了。'],['赵爷爷，下一位到了，我得先看病','好，好，你忙你的。']),
 '#end','布口袋我带走，下回还装东西。|医生：您慢点走。下个月复查，记得来。|知道，下个月。']],
 zhao4:[5,'冬夜 · 等救护车',[
 '邻居：大夫！快看看老赵！他坐在院子里喘不上气，话都说不全！|医生：扶他坐这儿，别躺。赵爷爷，我在呢，您先别说话。|……躺……躺不下。|邻居：我听见动静才过去的，也不知道他这样坐了多久。',exam('acute'),
 '医生：救护车从县里过来，得二十多分钟。氧气别摘，我不走。|邻居：这个数上来了，九十一了。',
 '最近……生意怎么样？',
 talk(['还行，比刚开的时候好点','你爷爷刚开那会儿，一个上午也没几个人。后来慢慢就好了。'],['还行。您歇着，先别说话','没事。|你爷爷刚开那会儿，一个上午也没几个人。后来慢慢就好了。']),
 '院子里还晾着衣服呢。晚上怕是要下雨，你帮我收一下。|邻居：知道了，我回去就收。|还有……被单。|邻居：都收，都收。',
 '邻居：车来了！|医生：药盒和病历我都交给车上的大夫了，情况也跟他们说了。您坐着，让他们来抬。|……衣服，别忘了。|邻居：忘不了。']],
 zhao5:[6,'老照片',[
 '您好，请问是李大夫吧？|我姓赵，赵建平，赵德胜是我爸。我在外地上班，这次回来办他的事。|医生：您坐。……赵爷爷的事，我听说了。|邻居都跟我讲了，那天晚上麻烦您了。',
 '我收拾我爸的东西，翻出来一张照片。',
 '&',
 '左边这个是我爸。右边这个，我猜是您爷爷。|医生：是他。……我没见过他这么年轻的时候。',
 '我爸以前总说起您爷爷。这张照片放您这儿吧，我常年在外地，怕弄丢了。',
 talk(['那我摆在诊所里，行吗？','行，您看着放。药柜那边就挺好。','photo'],['我先收好，以后再摆出来','也好。放您这儿，比放我那儿强。']),
 f=>state.chair===false?'门口原来是不是有把椅子？我爸老说。|医生：有。立宣传栏的时候拆了。|噢，没事，我就是问问。':'门口那把椅子，就是我爸老说的那把吧？|医生：是。他来了常坐那儿。|……那我坐会儿再走，不耽误您吧？|医生：不耽误，您坐。',
 '我还得赶下午的车。他在电话里老提您这儿，说又有人能陪他聊天了。谢谢您，李大夫。|医生：您路上小心。']],
 rest1:[5,'门口的旧椅子',['大爷：大夫，我不看病，走累了，在你这椅子上坐会儿，成不？|医生：成，您坐。想喝水跟我说。|大爷：不喝，喝了路上没处上厕所。|大爷：这扶手都磨亮了，谁老坐这儿啊？|医生：一位姓赵的爷爷。|大爷：哦，老赵啊。|大爷：……行，歇好了，走了。']],
 rest2:[5,'门口的旧椅子',['大爷：八四年那场雪，门都推不开！|大娘：九一年。八四年你还在外头修水库呢。|大爷：大夫你说，是不是八四年？|医生：大爷，我那会儿还没出生。|大娘：你问他干什么。起来，回家做饭。|大爷：我还没说完呢。']],
 rest3:[5,'门口的旧椅子',['大娘：李大夫，我坐这儿择会儿菜啊。家里晒不着太阳。|医生：您坐。起风了就进屋来。|大娘：不冷。你忙你的，我听你们里头叫号，挺热闹的。|大娘：这把豆角给你留着，自己种的，别推。|医生：那我不客气了，谢谢您。']],
 nextBox:[3,'又一趟送货',['大夫，是我。今天有两件，您点一下。还放柜台里面？|医生：对，放那儿就行。最近睡得怎么样？|九点半躺下，没多久就着了。单词书在车上，装货的时候看两页。|医生：别太赶。|不赶。您签个字，外头还有一车货。']]
};
// 每条线按顺序往下走。gap 离上一段至少几天，need 要先学过的科目，from 最早第几天，within 只在一年里的这段日子出现，可以写几段，optional 过了季节就跳过。
// 编号沿用旧存档里的来访记录，和日期已经没有关系。
const storyLines=[
 [{key:7,need:2,from:5},{key:10,need:2,gap:3},{key:18,need:2,gap:8},{key:29,need:2,gap:11}],
 [{key:31,need:2,within:[31,40]},{key:43,need:2,gap:8,within:[41,49]},{key:56,need:2,gap:6,within:[54,57]},{key:71,gap:8,within:[8,20]}],
 [{key:4,from:4},{key:15,gap:11},{key:25,gap:10},{key:39,need:1,gap:14},{key:55,gap:16}],
 [{key:2,from:2,within:[2,8]},{key:33,gap:20,within:[31,40]},{key:59,need:1,gap:10,within:[51,60]},{key:89,need:7,gap:20}],
 [{key:12,from:12},{key:21,gap:9},{key:36,gap:15},{key:49,gap:13},{key:63,gap:14},{key:65,gap:2},{key:73,gap:8},{key:76,gap:3},{key:79,gap:3}]
];
const storyNeed=key=>storyLines.flat().find(s=>s.key===+key)?.need;
const spansOf=s=>!s.within?[]:Array.isArray(s.within[0])?s.within:[s.within];
const yearDay=day=>(day-1)%60+1;
// 这条线接下来该演的一段。可以跳过的，等到今年的那段日子过去，或者上一段演完时已经过季，就看再下一段。
function nextTale(line){
  const last=line.findLastIndex(s=>taleOf(s.key)),next=line[last+1];
  if(!next?.optional||last<0)return next;
  const end=spansOf(next).at(-1)[1],day=taleOf(line[last].key).day;
  return yearDay(day)>end||calendarDay()>day-yearDay(day)+end?line[last+2]:next;
}
const skippedTale=key=>storyLines.some(line=>{const i=line.findIndex(s=>s.key===+key&&s.optional);return i>0&&!taleOf(+key)&&!!taleOf(line[i-1].key)&&nextTale(line)!==line[i];});
// 这个人的下一段来访还缺哪一科，不缺就是空的。
function storyLack(who){
  const line=storyLines.find(l=>stories[l[0].key][0]===who),next=line&&nextTale(line);
  return next?.need&&!known(next.need)?tracks[next.need].name:'';
}
// 学完一科，第二天傍晚起才会有相关的来访。两段来访之间至少隔一天。
function sideDue(){
  const today=calendarDay(),season=yearDay(today),keys=storyLines.flat().map(s=>s.key);
  if(state.diary?.some(r=>keys.includes(r.key)&&today-r.day<2))return null;
  const newLines=storyLines.slice(6).filter(l=>taleOf(l[0].key)&&!taleOf(l.at(-1).key)).length;
  const due=storyLines.flatMap((line,n)=>{
    const last=line.findLastIndex(s=>taleOf(s.key)),next=nextTale(line);
    if(!next||next.need&&(!known(next.need)||(state.learnedOn?.[next.need]??0)>=today))return [];
    const now=spansOf(next).find(([a,b])=>season>=a&&season<=b);
    if(next.within&&!now)return [];
    // arcs.js 的四条后来才加：同时最多演两条，开头让着别人，开了头就照常排。
    if(n>5&&last<0&&newLines>1)return [];
    const day=last<0?next.from||1:taleOf(line[last].key).day+next.gap;
    return today>=day?[{key:next.key,left:now?now[1]-season:99,late:n>5&&last<0,day}]:[];
  });
  // 快过季的先来，其余按等了多久。arcs.js 的四条后来才加，让着原来的几条。
  return due.sort((a,b)=>a.late-b.late||a.left-b.left||a.day-b.day)[0]?.key??null;
}
// 走到哪一段：考核这类当天必演的优先，其次是街坊的来访，再其次是主线、赵德胜的支线、旧椅子上的老人。
const taleOf=key=>state.diary?.find(r=>r.key===key);
const isDelivery=key=>key==='firstBox'||key==='nextBox';
const taleDays=key=>calendarDay()-taleOf(key).day;
function zhaoDue(){
  const today=calendarDay();
  if(!taleOf('zhao1'))return today>=9?'zhao1':null;
  if(!taleOf('zhao2'))return taleDays('zhao1')>=14?'zhao2':null;
  if(!taleOf('zhao3'))return taleDays('zhao2')>=14?'zhao3':null;
  if(!taleOf('zhao4'))return taleDays('zhao3')>=10&&dateOf().season==='冬'?'zhao4':null;
  if(!taleOf('zhao5'))return state.news&&today-state.news>=4?'zhao5':null;
  if(state.chair===false)return null;
  const next=['rest1','rest2','rest3'].find(k=>!taleOf(k)),last=state.diary.filter(r=>/^(zhao5|rest)/.test(r.key)).at(-1);
  return next&&today-last.day>=6?next:null;
}
function storyDue(){
  if(practiceSave)return null;
  const id=mainDue(),main=id&&'main-'+id;
  if(mainFirst(id))return main;
  const side=sideDue();
  if(side||main)return side||main;
  const page=pageDue();
  return zhaoDue()||(page?'main-'+page:null);
}
// 几天以后，来看病的人结账时随口提了一句。没有过场，诊所照常营业。
function townNews(){
  if(state.news||practiceSave||!taleOf('zhao4')||taleDays('zhao4')<5||index()>=state.line.length-1&&!moreToday()||state.history.at(-1).fast)return false;
  state.news=calendarDay();save();
  closePanel();reportKey=null;menu='';
  const name=patient()[0],box=$('conversation');
  $('actor').dataset.mood='';
  box.innerHTML=`<div class="speech frame news"><div class="tag">${name}</div><div aria-live="polite" id="words"></div>${btn('next','接诊下一位 ›','primary')}</div>`;
  speakAs('周岚');typeInto($('words'),'老赵走了，你知道吧？他儿子昨天回来了。');
  $('tools').innerHTML='';$('coach').innerHTML='';
  return true;
}
// 设备柜里的老物件：照片可以摆出来，旧椅子拆了也能再摆一把。
function keepsakes(){
  const rows=[];
  if(taleOf('zhao5'))rows.push(['folder','老照片','赵德胜和爷爷，穿着军装站在一棵树下。',state.photo?btn('photo','收起来','option'):btn('photo','摆出来','option')]);
  if(state.chair===false&&taleOf('zhao5'))rows.push(['people','门口的旧椅子','样子和原来那把差不多，摆回门口，谁走累了都能坐一会儿。',btn('chair','重新摆上一把','option')]);
  return rows.length?`<h3>老物件</h3><div class="shop-list">${rows.map(([img,name,text,b])=>`<article>${icon(img)}<div><b>${name}</b><p>${text}</p></div>${b}</article>`).join('')}</div>`:'';
}

for(const [, , beats] of Object.values(stories)){
  const pages=beats.flatMap(item=>typeof item==='string'?item.split('|'):item);
  beats.splice(0,beats.length,...pages);
}

// January through December. A month is shown as five days, then the next one begins.
// Migrated saves start a new calendar.
const cn=n=>n<=10?'零一二三四五六七八九十'[n]:n<20?'十'+cn(n-10):cn(Math.floor(n/10))+'十'+(n%10?cn(n%10):'');
const calendarDay=()=>1+state.day-(state.epoch||0);
function dateOf(day=calendarDay()){
  const year=Math.floor((day-1)/60)+1,month=Math.floor(((day-1)%60)/5)+1,d=(day-1)%5+1;
  const season=month<3||month===12?'冬':month<6?'春':month<9?'夏':'秋';
  const short=cn(month)+'月 第'+cn(d)+'天';
  return {year,month,d,season,short,full:'第'+cn(year)+'年 · '+short,festival:festivalOn(month,d)?.name||''};
}
// 付款前显示余额。诊所不收房租，旧存档的欠租在读取时清零。
const payNote=cost=>`<div class="lease"><strong>支付后余额 · ¥${state.cash-cost}</strong></div>`;
function keepLedger(){
  const key=dateOf().year;
  state.ledger??={};const ledger=state.ledger[key]??={revenue:0,days:0,patients:0};
  ledger.days++;ledger.patients+=state.line.length;ledger.revenue+=state.reward;
}
function annual(){
  const {year}=dateOf(),r=state.ledger?.[year];
  if(!r||calendarDay()%60)return '';
  return `<section class="yearbook"><b>第${cn(year)}年 · 年终手记</b><p>开诊 ${r.days} 天，接诊 ${r.patients} 人，收入 ¥${r.revenue}。${deedsNow().length?`办了 ${deedsNow().length} 次镇上的活动。`:''}</p>
  <p>爷爷的旧账本又写满了一本。明天要换一本新日历了。</p></section>`;
}
// 四季背景图由 stage.js 的 drawRoom 按季节换。这里只画窗外会动的东西。
// 轮廓沿着窗格、竹帘下沿和盆栽叶子走，雪、花瓣和雨都不会落到屋里。
const seasonClass={春:'spring',夏:'summer',秋:'autumn',冬:'winter'};
const windowClip='<defs><clipPath id="outdoors"><path d="M0 63L50 77V186H0ZM0 219H50V331H0ZM0 361H50V503H0ZM93 88L160 101 230 118 270 129 332 151V392L326 374H296L280 394 272 376 240 372 212 386 205 402 172 412 168 440 137 462 134 490 152 492 172 484 196 511H93Z"/></clipPath></defs>';
// 雪分远中近三层，越近越大越快。节日和每隔几天下得大一些。
function snowArt(){
  const heavy=!!festival()||calendarDay()%4===0,layers=[[3,heavy?42:26,11,'#dfeaf8'],[6,heavy?26:14,7.5,'#f3f8ff'],[9,heavy?9:4,5.2,'#ffffff']];
  return layers.map(([size,count,time,fill],l)=>Array.from({length:count},(_,i)=>{
    const x=Math.round(((i*.618+l*.23)%1)*112)*3,life=time*(.85+((i*7)%10)*.03),wait=((i*.382+l*.17)%1)*life;
    const flake=size===9?`<path fill="${fill}" d="M${x+3} 0h6v3h3v6h-3v3h-6v-3h-3v-6h3z"/>`:`<rect x="${x}" width="${size}" height="${size}" fill="${fill}"/>`;
    return `<g class="snow snow${l}${i%2?' other':''}" style="animation-duration:${life.toFixed(1)}s;animation-delay:-${wait.toFixed(1)}s">${flake}</g>`;
  }).join('')).join('');
}
function windowArt(){
  const s=dateOf().season;
  if(s==='冬')return snowArt();
  const colors={春:['#fc8fa2','#ffd2dc','#fff2f0'],夏:['#4d9c47','#94bd44','#d8eb59'],秋:['#d36427','#ed963b','#fcce51']}[s];
  return Array.from({length:s==='夏'?3:13},(_,i)=>`<rect class="drift" x="${(i*131)%320}" y="${30+(i*27)%300}" width="9" height="6" fill="${colors[i%3]}" style="animation-delay:-${i*.65}s;animation-duration:${5+i%6}s"/>`).join('');
}
// 爷爷和主角改过姓名。旧存档的来访记录存的是当时的原话，读档时换成现在的称呼。
const oldNames=[[/以前这里的陈大夫是我外公.*$/,'以前这里的李大夫是我爷爷。'],[/不是老陈家的人/,'是老李家的人'],[/^周岚：(陈大夫|小陈(?!大夫))/,'周岚：小新'],[/陈怀民/g,'李怀民'],[/老陈/g,'老李'],[/小陈/g,'小李'],[/陈(大夫|医生)/g,'李$1'],[/我姓陈/g,'我姓李'],[/外孙/g,'孙子'],[/外公/g,'爷爷'],[/李家两兄弟/g,'吴家两兄弟']];
function renameLines(s){
  const swap=l=>typeof l==='string'?oldNames.reduce((t,[a,b])=>t.replace(a,b),l):l;
  for(const r of [...(s.diary||[]),s.tale])if(Array.isArray(r?.lines))r.lines=r.lines.map(swap);
}
// 「写答复」后来多了爷爷笔记本上的一页。正停在选择前的存档退回去看这一页，已经选过的直接补进记录。
function addVerse(r){
  if(r?.key!=='main-autumn'||r.script!==3||!Array.isArray(r.lines))return;
  const script=stories[r.key][2],page=script.findIndex(b=>typeof b==='string'&&b[0]==='$')-1,rest=script.findIndex(b=>typeof b==='string'&&b.startsWith('周岚：你爷爷那时候不说'));
  if(r.lines[page]!==script[rest])return;
  if(r.lines.length===page+1){r.lines.length=page;r.pos=page;r.shown=false;return;}
  r.lines.splice(page,0,...script.slice(page,rest));r.pos+=rest-page;if(r.at>=page)r.at+=rest-page;
}
// 第二章前后改过台词和顺序。旧存档正停在这几段里的，从这一段开头重来，刚才选的和花的钱先退回。
function restartTale(s){
  const r=s.tale;if(r?.script!==3||!/^main-c[123678]$/.test(r.key)||!Array.isArray(r.lines))return;
  const picks=stories[r.key][2].flatMap(b=>b.answers||[]),now=new Set([...stories[r.key][2].filter(b=>typeof b==='string'),...picks.flatMap(([label,answer])=>['医生：'+label,...answer.split('|')])]);
  if(r.lines.every(l=>now.has(l)))return;
  for(const [,,flag] of picks)if(flag&&s.flags)delete s.flags[flag];
  if(s.spent?.day===s.day){s.points=Math.max(0,s.points-(s.spent.fame||0));delete s.spent;}
  s.tale={key:r.key,day:r.day,pos:0,lines:[],script:3};
}
// 刘薇薇前两次来访的对白换过，句数也变了，演到一半的旧存档从头再听一遍。
function freshLiu(s){
  const r=s.tale,old={2:'医生：糖还在第二格，一会儿你自己拿。先说说，哪里不舒服？',33:'大夫，刘薇薇！寒假头疼那个，还记得吧？'}[r?.key];
  if(old&&r.lines?.includes(old))s.tale={key:r.key,day:r.day,pos:0,lines:[],script:3};
}
// 普通患者里原来也有一位郑远山，和主线里的不是同一个人，改名蒋国强，画像也换一张。
const jiangFaces=[16,18];
function renamePatient(s){
  for(const x of [...(s.history||[]),...Object.values(s.cast||{})])if(x?.person?.[0]==='郑远山'){x.person=['蒋国强',...x.person.slice(1)];if(x.face==null||x.face===6)x.face=jiangFaces[0];}
}
function startTale(key){
  state.tale={key,day:calendarDay(),pos:0,lines:[],script:3};state.flags??={};
  mainStart(key);save();showTale();
}
function storyAfterClinic(){
  const key=storyDue();
  if(key)return startTale(key);
  endDay();
}
function portrait(key){
  const who=stories[key][0];
  if(who===mainWho)return `<div class="town-face book-face">${icon('book')}</div>`;
  if(who===5)return `<div class="town-face zhao"></div>`;
  if(who===6)return mainFace('赵建平');
  if(who===tianWho)return mainFace(key===106?'田晓禾短袖':'田晓禾');
  if(who>=arcWho)return mainFace(arcFace(+key));
  const tile=isDelivery(key)?7:who===0&&key>=36?5:who===1&&key>=39?6:who;
  return `<div class="town-face sheet${tile>>2}" style="background-position:${tile%2*100}% ${(tile>>1)%2*100}%"></div>`;
}
function bubble(line,key){
  if(line[0]==='$')return paperNote(line);
  if(line.startsWith('%'))return '<div class="dish-pic" role="img" aria-label="周小川在餐馆做的一盘糖醋排骨"></div>';
  if(line.startsWith('&'))return `<div class="old-photo" role="img" aria-label="两个年轻人穿着军装站在树下"><img src="${pixels.oldPhoto[0]}" alt=""></div>`;
  if(line.startsWith('@'))return '<p class="narrate">'+line.slice(1)+'</p>';
  if(line.startsWith('!'))return '<section class="case-slip"><b>'+icon('folder')+' 检查记录</b><p>'+line.slice(1)+'</p></section>';
  const k=line.indexOf('：'),person=k>0?line.slice(0,k):neighbours[stories[key][0]][0];
  const text=line.slice(k+1);
  return `<div class="bubble ${person==='医生'?'mine':''} ${text[0]==='（'?'thought':''}"><small>${person}</small><p>${text}</p></div>`;
}
// Finished conversations are read back as a transcript, one person at a time.
function readTale(i){
  const r=state.diary[i];if(!r)return;
  const {key,lines}=r,[who,title]=stories[key],[name,arc,role]=neighbours[who];
  const mine=talesOf(who),at=mine.indexOf(i),turn=(j,label)=>btn('reread:'+(j??i),label,'text-btn').replace('>',j==null?' disabled>':'>');
  journalWho=who;journalTab=0;
  panel(icon('folder')+arc,`<div class="tale-body"><aside><div class="art-bg">${portrait(key)}</div><b>${name}</b><small>${role}</small><small>${dateOf(r.day).full}</small></aside>
    <section><h3>${title}</h3><div class="thread" tabindex="0" role="log" aria-label="谈话记录">${lines.map(l=>bubble(l,key)).join('')}</div></section></div>`,'tale',
    turn(mine[at-1],'‹ 上一段')+`<small class="tale-at">${at+1} / ${mine.length}</small>`+turn(mine[at+1],'下一段 ›'),'journal');
}
function storyAction(id){
  const r=state.tale;if(!r)return;
  if(finishTyping())return;
  if(r.at<r.lines.length-1){r.at++;save();return showTale();}
  const block=stories[r.key][2][r.pos];
  if(block?.consult)return consultRoute('consult');
  r.shown=false;
  if(block?.answers){
    const option=block.answers[id];if(!option)return;
    const [label,answer,flag,skip,cost]=option;
    if(cost&&state.cash<cost)return;
    if(block.need&&r.found?.includes(+id))return;
    if(flag==='photo')state.photo=true;
    if(flag)state.flags[flag]=(state.flags[flag]||0)+1;
    if(cost)payMain(flag,cost);
    // act 是做法，不是医生说的话。need 要找齐前几项才往下走。
    const said=[...(block.act?[]:['医生：'+label]),...(answer?answer.split('|'):[])];
    if(block.need){(r.found??=[]).push(+id);r.shown=true;}
    else r.shown=!!said.length;
    if(said.length){r.at=r.lines.length;r.lines.push(...said);}
    if(!block.need||r.found.filter(i=>i<block.need).length>=block.need){r.found=null;r.pos=skip?stories[r.key][2].indexOf('#'+skip)+1:r.pos+1;}
    save();return showTale();
  }
  if(block)return showTale();
  // 考核说完话，先看结果。
  if(/^main-exam\d$/.test(r.key)&&!r.card){r.card=true;save();return reviewCard();}
  tellNext(r);
}
function tellNext(r){
  if(devTaleDone(r))return;
  // 没通过的考核是一场梦，不记进手记。
  const next=mainAfter(r.key);
  if(!examFailed(r.key)&&!taleOf(r.key))(state.diary??=[]).push(r);
  state.tale=null;
  if(next)return startTale('main-'+next);
  if(r.morning){save();return resume();}
  if(isDelivery(r.key)){save();return career(2);}
  return endDay();
}
// 镇民手记：左边选人，右边是这个人的来访记录。
let journalWho=null,journalTab=0;
const doctorTitle=()=>['见习医生','住院医生','全科医师','资深医师','带教医师','全科导师'][Math.min(5,tracks.filter((_,i)=>mastered(i)).length)];
const talesOf=who=>(state.diary||[]).flatMap((r,j)=>stories[r.key][0]===who?[j]:[]);
// 主线段落用来画进度，送货和旧椅子上的闲聊不算。
const mainTales=who=>Object.keys(stories).filter(k=>stories[k][0]===who&&(who===mainWho?/^main-(he1|wall|c\d+|autumn|snow|end)$/:/^(\d+|zhao\d)$/).test(k)&&!skippedTale(k));
const opening=lines=>(lines.find(l=>!/^([@!%&$]|医生：)/.test(l))||'').replace(/^[^：]{1,6}：/,'');
function folkPages(){
  const log=state.diary||[];
  if(!log.length)return '<p class="folk-empty">小镇还很安静。留意傍晚诊所门口的脚步声。</p>';
  if(journalWho==null||!talesOf(journalWho).length)journalWho=stories[log.at(-1).key][0];
  // 门诊簿排在最后。
  const list=[...neighbours.keys()].sort((a,b)=>(a===mainWho)-(b===mainWho)).map(i=>{
    const [name]=neighbours[i];
    const mine=talesOf(i);
    if(!mine.length)return i===6||i===mainWho?'':'<div class="folk-tab unmet"><i>？</i><span><b>还不认识</b>'+(storyLack(i)?`<small>需要：${storyLack(i)}</small>`:'')+'</span></div>';
    return btn('folk:'+i,`<i>${portrait(log[mine.at(-1)].key)}</i><span><b>${name}</b><small>${mine.length} 段</small></span>`,'folk-tab'+(i===journalWho?' current':''));
  }).join('');
  const [name,arc,role]=neighbours[journalWho],mine=talesOf(journalWho),main=mainTales(journalWho),read=main.filter(k=>log.some(r=>String(r.key)===k)).length;
  return `<div class="folk"><div class="folk-list" role="group" aria-label="镇民">${list}</div>
    <section class="folk-page"><header><div class="art-bg">${portrait(log[mine.at(-1)].key)}</div><div><h3>${name}</h3><small>${role}</small><b>${arc}</b>
      <div class="folk-steps" role="img" aria-label="故事进度 ${read} / ${main.length}">${main.map((_,j)=>`<i class="${j<read?'on':''}"></i>`).join('')}</div>${storyLack(journalWho)?`<p class="folk-next">下一段需要：${storyLack(journalWho)}</p>`:''}</div></header>
      <div class="folk-log">${mine.map(j=>{const r=log[j];return btn('reread:'+j,`<small>${dateOf(r.day).full}</small><b>${stories[r.key][1]}</b><span>${opening(r.lines)}</span>`,'folk-entry');}).reverse().join('')}</div></section></div>`;
}
function yearPages(){
  const years=Object.entries(state.ledger||{}).reverse();
  return `<div class="years"><div class="town-strip"><b>${doctorTitle()}</b><span>累计接诊 ${state.history.length} 人</span>${closed()?btn('queue','今日账单 ›','text-btn'):''}</div>
    ${years.map(([year,r])=>`<section class="year"><h3>第${cn(+year)}年</h3><p><small>开诊</small><b>${r.days} 天</b></p><p><small>接诊</small><b>${r.patients} 人</b></p><p><small>收入</small><b>¥${r.revenue}</b></p></section>`).join('')||'<p class="folk-empty">还没有记账。</p>'}</div>`;
}
function ledgerPages(){
  return `<div class="ledger-book"><div class="ledger-tabs">${['镇民手记','历年账本'].map((t,i)=>btn('ledgerTab:'+i,t,i===journalTab?'current':'')).join('')}</div>${journalTab?yearPages():folkPages()}</div>`;
}
function turnLedger(){
  const book=(dialog.open?dialog:stage).querySelector('.ledger-book');if(!book)return;
  const op=document.activeElement?.dataset?.do,x=book.querySelector('.folk-list')?.scrollLeft||0,y=book.querySelector('.folk-list')?.scrollTop||0;
  book.outerHTML=ledgerPages();
  const list=document.querySelector('.folk-list');if(list){list.scrollLeft=x;list.scrollTop=y;}
  if(op)document.querySelector(`.ledger-book [data-do="${op}"]`)?.focus({preventScroll:true});
}
function journal(){
  if(closed()&&stage.classList.contains('after-hours'))return career(3);
  panel(icon('folder')+'账本与手记',ledgerPages(),'journal-town','','settings');
}
function delivery(){
  if(!state.flags?.job)return false;
  const past=state.diary.filter(h=>isDelivery(h.key));
  if(past.length&&calendarDay()-past.at(-1).day<5)return false;
  startTale(past.length?'nextBox':'firstBox');return true;
}
function localRoute(op,id){
  if(consultRoute(op,id))return true;
  switch(op){
    case 'photo':if(closed()&&taleOf('zhao5')){state.photo=!state.photo;save();career(2);}break;
    case 'chair':if(closed()&&taleOf('zhao5')){state.chair=true;save();career(2);}break;
    case 'buyClear':if(closed()&&+id===4&&state.chair!==false){state.chair=false;shop(4,true);if(!owns(4))state.chair=true;save();}break;
    case 'greet':if(!finishTyping())greet(id);break;
    case 'leaveIntro':leaveIntro();break;
    case 'journal':journal();break;
    case 'shelf':if(closed()){shelfTab=+id;career(2);}break;
    case 'gearDone':if(closed())closePanel();break;
    case 'folk':journalWho=+id;turnLedger();break;
    case 'ledgerTab':journalTab=+id;turnLedger();break;
    case 'reread':showTale(+id);break;
    case 'respond':storyAction(+id);break;
    case 'turnPage':storyAction();break;
    case 'restock':
      if(closed()&&state.cash>=120&&state.resupply!==state.day)panel(icon('bag')+'租用监护仪','<p>租一天，明天的体征自动测好。</p>'+payNote(120),'fund',btn('order','确认支付 ¥120','primary'),'office:2');break;
    case 'order':
      if(closed()&&state.cash>=120&&state.resupply!==state.day){
        state.cash-=120;state.resupply=state.day;save();if(!delivery())career(2);
      }break;
    default:return catRoute(op,id);
  }return true;
}

// The medical record and scoring keys stay fixed. Each repeat visit gets a saved cast with its own manner of speaking, from voices.js.
// 职业表在 folk.js → localJobs，没列到的用病例自己的 job。
const jobPool=cases.map(c=>c.job||'');
voices.push(...extraCases.map(c=>c.voices));comments.push(...extraCases.map(c=>c.comment));
const castOf=(i=index())=>state.cast?.[i];
const recordPatient=h=>h.person||baseOf(h.id);
function prepareCast(){
  state.cast=[];
  for(const id of state.line)state.cast.push(castFor(id));
}
function castFor(id){
  // 有的来法连身份也不同，例如产后天数。
  const dressed=x=>{
    const person=[...x.person.slice(0,3),jobFor(id,x.mods.variant,x.person[2],x.person[3])],eyes=dealEyes(id,person,x.mods.main);
    // 新情境不用随口吻抽到的回话，那是按原来的说法写的。
    const reply=variants[id]?.[x.mods.variant]?.scenario?undefined:x.reply;
    return {...x,person,reply,mods:eyes?{...x.mods,eyes}:x.mods};
  };
  const portraits=new Set(state.cast.map(c=>c?.face));
  // 最近 60 位、今天在等的，还有各病例第一次来的那位，名字都不重复。
  const names=new Set([...state.history.slice(-60).map(h=>recordPatient(h)[0]),...state.cast.map(c=>c?.person?.[0]),...cases.map((_,i)=>baseOf(i)?.[0])]);
  const pick=a=>a[Math.floor(Math.random()*a.length)],manners=state.cast.map(c=>c?.manner).filter(Boolean);
    // 首班按教程走，之后每个人都抽一些变化。
    if(!state.day)return null;
    const prior=state.history.filter(h=>h.id===id),c=cases[id],base=baseOf(id);
    // 儿科站在后面的是家长，按原来那位的年龄和性别挑。
    if(c.child){
      const [,sex,age]=patients[c.p],face=faceFor(sex,age,c,id,portraits)??c.p,mods=dealMods(id,c.say);portraits.add(face);
      return dressed({person:base,face,kid:kidFace({...c,main:mods.main||c.main},id,true),ask:c.ask,order:shuffle([0,1,2]),mods});
    }
    // 剧情里露过脸的人用自己的画像，其他人按年龄和性别抽。
    if(!prior.length){
      const face=base[0]==='陈宇航'?c.p:base[0]==='蒋国强'?jiangFaces.find(i=>!portraits.has(i))??jiangFaces[0]:faceFor(base[1],base[2],c,id,portraits)??c.p;portraits.add(face);
      // 剧情里会再见到的几位（前 16 例）职业固定，其他人第一次来也抽职业。
      const person=id<16?base:[...base.slice(0,3),jobFrom(jobPool[id],base[2])];
      return dressed({person,face,ask:c.ask,order:shuffle([0,1,2]),mods:dealMods(id,c.say)});
    }
    const previous=prior.at(-1).face??c.p;
    const age=Math.max(Math.min(18,base[2]),base[2]+Math.floor(Math.random()*13)-6);
    const face=faceFor(base[1],age,c,id,new Set([...portraits,previous]))??c.p;
    portraits.add(face);
    let name;
    do{
      name=freshName(base[1],age);
    }while(names.has(name));
    names.add(name);
    const person=[name,base[1],age,jobFrom(jobPool[id],age)];
    const options=Object.keys(voices[id]).length;
    // Avoid the voices last heard for this case, then the ones already in today's queue.
    const recent=prior.map(h=>h.manner).filter(Boolean).slice(1-options);
    const free=Object.keys(voices[id]).filter(k=>!recent.includes(k)&&!manners.includes(k));
    const manner=mannerFor(id,person,free.length?[...recent,...manners]:recent);
    manners.push(manner);
    const [intro,...lines]=voices[id][manner].split('|');
    const ask=c.ask.map(([q],j)=>[q,lines[j]]);
    return dressed({person,face,outfit:Math.floor(Math.random()*3),intro,manner,ask,reply:lines[3],order:shuffle([0,1,2]),mods:dealMods(id,intro,person[2])});
}


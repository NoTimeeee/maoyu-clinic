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
const cheap=(other,reply)=>talk(['把必要的和便宜的方案分开列给他','这一栏便宜的我看懂了。我把贵的折到背面去，先照这边来。','budget'],[other,reply]);
const stories={
 2:[4,'寒假 · 几张设计图',[
 '您好，还没下班吧？我叫刘薇薇，家就在老街后头，念大四，刚放寒假回来。|小时候我常来这儿，您爷爷总把糖藏在抽屉第二格。墙上这个钟，我都还认得。',
 '医生：糖现在还放在第二格。今天是哪里不舒服？|头疼，有两三个礼拜了，夜里也睡不踏实。我妈说我是手机看多了。|我在赶毕业设计，天天对着电脑。疼的时候两边太阳穴像箍了个圈。|医生：我先给你查一查，再说怎么办。',
 exam('headache'),
 '医生：没有危险的信号，多半是累出来的紧张型头痛。先把觉睡够，止痛药偶尔吃，别天天吃。|那我就放心了。我还偷偷查过，越查越害怕。|对了，我听我妈说，您以前在上海工作？那您怎么还回来了呀？',
 talk(['我有点想家了。你毕业想去哪里？','我想去大城市做广告策划。我们高中那几个成绩好的，现在都不怎么回来了。'],['那时每天都加班，后来想换个活法。','广告公司好像也要加班。可我挺想试试的。']),
 '您看，这几张就是我的设计图。这两种字体，您觉得哪个好？|医生：……说实话，我没看出有什么区别。|哈哈，我爸也这么说。行，那我回去早点睡，开学前要是还疼，我再来找您。']],
 4:[1,'闪了腰 · 瓷砖',[
 '大夫，还看吗？我身上都是灰，就站着说吧，别把您椅子坐脏了。|我姓刘，街上都叫我刘师傅。没个固定活儿，搬货、装修、卸水泥，哪儿缺人我去哪儿。',
 '医生：椅子脏了能擦，您先坐。腰怎么了？|前两天搬瓷砖闪了腰。本来想睡一觉就好了，嘿，越睡越疼。|今天上工弯不下去，工头让我先来看看。|医生：那我按一按，再抬抬腿，看有没有伤到神经。',
 exam('sprain'),
 '医生：是肌肉拉伤，没压到神经。药有几种，我说给您听。|您等会儿，这个多少钱？……那个呢？……还有没有再便宜点的？',
 cheap('说明诊断和需要复诊的情况','明白了，那个单子给我留一张吧。'),
 '大夫，药我就不在您这儿拿了。我认识县里一个开药店的，能便宜几块钱。|明天还能干活吗？|医生：先休息几天，别急着搬重物。|那得看老板同不同意。|诊断单我揣好了。要是腿麻了，我就按您说的赶紧回来。走了啊，大夫。']],
 7:[2,'睡不好 · 两个橘子',[
 '陈大夫在吗？……哦，我说的是老陈大夫。瞧我这嘴，他不在了，现在是你。|我是李春花，就住老街东头，今年七十二。你小时候趴在你爷爷桌底下，把听诊器当耳机戴，你还记得不？',
 '医生：您这么一说，我想起来了。您今天哪儿不舒服？|不是大毛病，就是睡不好，夜里老醒。别的我都清楚着呢，买菜算账，一分都不差。|其实我最近高兴。我孙子在城里上班，忙得很。不过他孝顺，昨天晚上还回来看我了。|他给我买了件新衣裳，陪我在院子里坐了半天。嫌我一个人住不安全，要接我进城。',
 talk(['您舍不得这个院子？','他小时候就是在这个院子里长大的。现在出息了，还惦记着我。']),
 '医生：那您坐好，我问几个睡觉的事，再看看您记性怎么样。',
 exam('widow'),
 '医生：白天少在藤椅上打盹，晚上会好睡些。过两周您再来，最好让家里人陪着。|行，我让孙子陪我来。|这两个橘子你拿着，他买的，我一个人吃不完。|医生：谢谢李奶奶。天快黑了，回去记得把院门锁好。']],
 10:[2,'夜里 · 两副碗筷',[
 '儿媳：大夫您好，我是李春花的儿媳妇，住县里，这几天请假回来的。妈，您坐这儿。|我又没病，她非拉我来。|儿媳：妈这阵子半夜起来做饭，摆两副碗筷，坐在桌前一个人说话。邻居说她深更半夜还开院门。',
 '医生：最近她孙子回来过吗？|儿媳：她孙子过年都没回来，上一次回来是去年清明。',
 talk(['您上次说，他在院子里陪您聊天？','怎么没回来？他就坐在我旁边，还问我冷不冷。你们又不在家，怎么知道？','recall'],['那天晚上，您自己觉得害怕吗？','有什么好怕的？他陪着我呢。']),
 '儿媳：您有办法让她晚上安静一点吗？我明天得上班，连着好几个晚上没合眼了。|医生：您辛苦了。光开安眠药不行，得先弄清楚是怎么回事。我给她查一查。',
 exam('night'),
 '医生：老人家新近出现这种情况，要到上级医院查清原因。转诊单我写好了，今晚谁能陪她？|儿媳：我陪。院门我去换把锁，钥匙我拿着，灶台的气也关上。|你们俩说什么呢，这么小声？|医生：在说让您晚上睡个好觉。先别跟她争有没有人来过，陪她坐一会儿就好。|儿媳：……好。妈，咱们回家，我给您热饭。']],
 12:[0,'腰痛 · 那种药',[
 '大夫，是我，周小川。您可能听街坊提过我，没什么好话吧？|从小跟着爷爷奶奶，职校念了两年就不念了，活儿也老换。他们说得也没错。',
 '医生：我只听病人自己说的。今天怎么了？|腰疼得厉害。以前那个大夫给我开过，吃了马上就不疼了。您直接给我开那个就行。',
 talk(['先说说疼在哪儿，疼了几天？','右边。……也可能在左边。一礼拜吧，不，昨天才开始疼得厉害。'],['哪些动作会更疼？有没有受伤？','没摔。坐着疼，走路也疼。昨天？上礼拜？我记不清了。您这儿有那种药吗？']),
 '医生：说得对不上也没关系，疼是要认真看的。你躺到检查床上，我看看。',exam('backPill'),
 '医生：骨头和神经没事。那种药，你最近吃得越来越勤了？',
 talk(['核对用药记录，问他最近怎样用药','药盒丢了。其实……我今天过来，也不全是因为腰疼。没吃那个的时候，心里总是不踏实。']),
 talk(['说明不能照要求开强效药，另约疼痛和用药评估','以前那个大夫可比您好说话。','refusal'],['先听听他担心什么，约好带药盒来复查','您也不开啊？行吧。药盒我回去找找。']),
 '医生：不踏实的感觉是真的，咱们一起想办法。先用不上瘾的止痛办法，下礼拜你带着药盒再来。|……您还是头一个没赶我走，也没给我开药的。|行吧，下礼拜。外头那辆摩托是我的，声音大，您别介意。']],
 15:[1,'咳嗽 · 拆老房子',[
 '大夫，又是我，刘师傅。上回那个腰，您还记得吧？|医生：记得。腰好些了吗？|习惯了，就是早上起床费点劲。上次药没买全，吃几天觉得好些就停了。',
 '今天是咳嗽。最近在城西拆房子，灰大，咳了一个多月，拖着老不好。夜里咳起来，我媳妇都睡不着。|医生：一个多月不能再拖了。先让我听听肺。',
 exam('dust'),
 '医生：先把防尘口罩戴起来，再去县里拍个胸片，查一下肺功能。|您帮我看看哪个是非做不可的，其他的我过两天再说。',
 cheap('把检查顺序和回诊时间写清楚','好，先把这张单子给我。'),
 '不好意思，我接个电话。喂，妈今天检查怎么样？……行，知道了。|我妈慢性肾病，最近重了，老往县医院跑。老太太以前身体挺好的，也不知道怎么就这样了。|医生：您去县医院陪她的时候，正好把自己的胸片拍了，一趟就够。|哎，这倒是。一趟的事儿。那我把单子收好，下回去就拍。']],
 18:[2,'半天假 · 他回来了',[
 '陈大夫，你看谁来了！这是我孙子。新衣裳我也穿上了，平时舍不得穿。|孙子：您好，我是她孙子，在城里做技术的。我妈说这次复查必须有人陪。',
 '我们家这个啊，念书的时候年年拿奖状……|孙子：奶奶，这些你都说多少遍了。|你前几天还在院子里说，工作忙完了就……|孙子：我前几天在外地出差，我怎么回来？你能不能别老说这些了？',
 '那天不是你啊？|孙子：……|孙子：医生，还得治多久？我只请了半天假，下午得赶车回去。',
 '医生：检查做得差不多了，方案也定了。药要按时吃，更要紧的是有人陪。',
 talk(['请他一起听完评估和照护安排','孙子：行，您说，我手机静音了。……原来她夜里是这样过的，我妈没跟我讲这么细。'],['先陪她坐一会儿，再谈复诊','孙子：奶奶，袖子这儿有个褶，我给您抻抻。……这件是我妈买的吧？好看。']),
 '医生：能不能定一个固定的时间，每个礼拜给她打个电话？|孙子：礼拜天晚上吧，礼拜天我一般不加班。|你忙你的，别耽误工作。|孙子：不耽误。奶奶，走吧，我先送您回家，还赶得上车。|哎。陈大夫，那我们回去了啊。']],
 21:[0,'摔伤 · 奶奶的电话',[
 '朋友：大夫，麻烦您！他骑车摔了，膝盖破了，还说不用来。|没多大事，就蹭破点皮。大夫，又是我，周小川。|医生：坐下，裤腿卷起来。头撞到没有？|没撞头盔，就膝盖着的地。门口有片沙子，车一滑就倒了。',
 exam('fall'),
 '医生：没伤到骨头。伤口包好了，后天来换一次药，别沾水。|谢了。……等一下，我奶奶打来的。|奶奶？吃着呢，外头吃饭呢。你先睡，我晚点儿就回去。|……大夫，能不能别告诉我奶奶？',
 talk(['我会尊重你的隐私。今晚谁能陪你？','我朋友。我爸妈早就在外地各有各的家了，一年也回不来几次。'],['我听你的。你平常跟谁住？','跟爷爷奶奶。我爸妈在外头各有了家，打小就不怎么回来。']),
 '她年纪大了，跟她说了也没用，又得一晚上睡不着。|医生：不告诉她可以，你自己得上心。发烧、头疼、伤口越来越肿，夜里也要去医院。|朋友：我记着，今晚我住他那儿，我盯着他。|对了，上回说的药盒，我找着了。后天换药一块儿带来。']],
 25:[1,'手掌划伤 · 两份饭',[
 '大夫，快下班了吧？刘师傅。手让瓷片划了一下，我自己拿毛巾按着，血止住了。|医生：来，摊开我看看。',
 exam('cut'),
 '多久能好？戴个手套还能干活吗？|医生：一个礼拜左右拆线，这几天别沾水，也别使劲。最近还是到处跑？|我妈现在固定要去透析，来回我得接送，只能找能随时走的活儿。|县医院门口的盒饭贵。后来我找着医院后头一家馒头店。|我妈吃医院的，我在外头吃，省得她看见又要分给我。',
 cheap('约好换药时间，说明伤口要保护','换药的钱也一块儿算算吧，我好留出来。'),
 '医生：后天来换药，那天您要是在县里，在那边换也行，我把情况写在单子上。|行，这回我听您的，针也打了，线也缝了。|换药是十五块，对吧？我记下了。大夫您也早点下班。']],
 29:[2,'复诊 · 屋里静得很',[
 '陈大夫，下着雨我也来了，说好了今天复诊，我可没忘。|儿媳妇在门口停车，她让我先进来。药都是她给我一格一格分好的。',
 '医生：您记性真好。最近睡得怎么样？|挺好的，就是夜里醒了，屋里静得很。|医生：来，我再给您查一遍。',exam('quiet'),
 '医生：恢复得不错，药先照原来的吃，不要自己停。|大夫，我以前跟您说的那些事，是不是都不是真的？',
 talk(['那时您觉得有人陪着，一定很安心吧。','嗯。那天风挺凉，他怕我冷。'],['我没在那儿。您愿意再跟我讲讲那个院子吗？','院里那棵树，是他上学那年种的。'],['夜里醒着不好过。咱们聊聊能找谁说说话？','我也不想半夜吵人家睡觉。']),
 '不过他现在礼拜天晚上打电话来，有时候说五分钟，有时候说半个钟头。|这个是真的，儿媳妇也听见了。|医生：是真的。下回打电话，您问问他那棵树的事。|好，我问问。这两个橘子您拿着，路上买的，我自己挑的。']],
 31:[3,'暑假 · 背完这一页',[
 '医生您好，等我把这个单词看完……好了。我叫龚一，在外地念大四，暑假回来备考研究生。|书放您桌角行吗？我排队的时候顺便背了两页。',
 '医生：放吧。你是来看什么的？|睡觉的事。早上七点起，学到夜里一两点。上床再背一会儿单词。可真要睡了，又睡不着。白天脑子不转。|有那种吃下去就能睡、第二天一点也不困的药吗？主要是现在时间不够用，等考完就好了。|医生：先不说药，我问你几个问题。',exam('examSleep'),
 talk(['把一天能留给睡眠的时间算一算','只有这么点儿啊。我一直觉得是我睡得太慢。'],['备考这件事，家里怎么说？','我爸已经跟好几个亲戚说了。']),
 '我要是考上了，就是我们家第一个研究生。|医生：那更得让脑子好好歇着。没有吃了不困的安眠药，但是有一张睡眠日记，你带回去记两周。|几点上床，几点睡着……行，这个跟做题打卡差不多。|那我先回去了，今天的英语还差一篇。……知道，十二点前睡。']],
 33:[4,'毕业 · 家具店',[
 '大夫，还记得我吗？刘薇薇，寒假来看头疼的那个。|医生：记得，做设计图的。毕业了？|毕业了。我在外地找了一个月工作，房租倒是交了，工作没找着。我妈托人让我先在家具店做账。|暂时的，攒够钱就出去。',
 '头疼又来了，比上次还勤。止痛药我抽屉里放了一板，疼了就吃一片。|医生：一板多久吃完？我得仔细问问。',exam('headache2'),
 '医生：止痛药吃得太勤，头会更爱疼。先记头痛日记，把吃药的天数减下来，两周后来找我。|好。……不好意思，我看一眼手机。',
 talk(['在等消息？','投出去的简历，看看有没有人回。刚才是个快递短信。']),
 '您以前刚毕业的时候，找工作也这么难吗？|医生：我第一次去面试，在地铁里紧张得坐过了三站，到的时候人家都下班了。|真的假的？那后来呢？|医生：第二天又去了一次。|……那我也再投几家。谢谢大夫，两周后见。']],
 36:[0,'手部烫伤 · 后厨',[
 '大夫，手，手！让热油溅了。|医生：周小川？快过来，先放到水龙头底下。|我在县城一家馆子里当学徒，刚才颠勺没接住。师傅让我赶紧回镇上找您，说您这儿近。',exam('scald'),
 '医生：水疱别挑，纱布盖着，明天来换。|这手会不会耽误上灶？钱不多，吃住都包，我不想刚去就请假。',
 talk(['这回的工作怎么样？','我们师傅脾气不好，不过是真教东西。以前那些活干了半年，什么都没学会。']),
 '旁边服装店有个姑娘，老来吃我做的炒饭。她说米饭粒粒分开，挺好。|医生：这几天先切配，别碰热锅，一个礼拜差不多能上灶。这次疼得厉害吗？要不要开点止痛的？|不用，忍得住。那种药我也没再吃了。|对了大夫，您再查查，我以前在这儿还欠过钱没？今天一块儿给清了。']],
 39:[1,'头晕乏力 · 早饭',[
 '大夫……我先靠一会儿啊。刘师傅。刚才在巷口搬柜子，眼前一黑，工友让我赶紧过来。|医生：别站着，坐下。手怎么这么凉？今天吃饭了吗？|没顾上。早饭经常顾不上，中午也没个准点。',exam('hungry'),
 '医生：是低血糖。先把这杯糖水喝了，十五分钟后再测一次。|……好多了，刚才手抖得杯子都端不住。|腰一直就那样，哪有空歇啊。',
 talk(['阿姨最近怎么样？','现在还行，就是每个礼拜都得去。她老说不治了，我说你别管钱的事。']),
 '医生：您倒了，她怎么办？兜里放几块糖，早饭一定得吃。',
 f=>f.budget>=2?'您这儿的药其实也不贵。我以前不知道，还以为新装修了，什么都得涨价。|今天该拿的药您就给我拿上吧，跟单子放一个袋子里。我这还是第一次在您这儿拿药呢。|医生：好，袋子里我还放了两块糖，路上吃。':'药我就先不拿了，单子您给我开一张。|医生：单子给您，这两块糖也拿着，不要钱。|……那我拿着了。谢谢啊，大夫。']],
 43:[3,'秋天 · 第三遍',[
 '医生，又来麻烦您。龚一，暑假记睡眠日记的那个。|日记我记了三周，后来就没记了。上回好了一阵，后来进度落下了，我把闹钟又调早了。',
 '以前背一遍就记住的东西，现在背三遍还是忘。|模考分数不行，还是不够用功吧。|医生：你眼睛都是红的，咖啡先放下。我想多问几句。',exam('mock'),
 talk(['你白天最难受的是什么？','一看见没背完的就心慌。坐下来，脑子里又全是分数。'],['能试着给睡眠多留一点时间吗？','我再少学一小时，这进度更赶不上了。']),
 '医生：记不住，是因为累，不是因为笨。咖啡减到上午一杯，我再帮你约一次心理咨询。|咨询……会不会让人觉得我不行？|我爸每天六点就起来干活了，我坐在屋里读书，有什么好累的。|医生：读书也会累，这不丢人。约在礼拜三下午，你先去一次看看。|……好，礼拜三。我把它写到计划表里。']],
 49:[0,'两个人 · 一件新外套',[
 '大夫，今天不是我看病！是她，感冒了，我陪她来的。|女朋友：您好，我在服装店上班，就在他们饭馆隔壁。嗓子疼，流鼻涕，两天了。|医生：来，张嘴我看看。',exam('coldGirl'),
 '医生：就是普通感冒，多休息，多喝水，三五天就好。|女朋友：那我没事了。您能不能也给他看看？他老喊累，还老是青一块紫一块的。|厨房里磕的吧。以前天天在外头混也没什么事，现在正经上班了，反倒哪儿都不舒服。',
 '我现在能管几道菜了，老板说明年涨工资。我们攒着钱，开春就订婚。|医生：恭喜你们。不过袖子卷上去，让我看一眼。……这几块，不像是磕的。',
 talk(['征得同意，建议他尽快查血常规','行，我去查。明天有两桌酒，忙完我就去。','blood'],['说明淤青和乏力值得重视，帮忙联系医院','您把地址写这儿吧，我带着。','blood']),
 '医生：别拖，这两天就去。结果出来先给我打电话。|女朋友：我盯着他。周小川，你听见没有？|听见了听见了。大夫，开春您可得来喝喜酒啊。']],
 55:[1,'肩痛 · 不急了',[
 '大夫，好几个月没来了吧。刘师傅。|医生：是有一阵子了。快坐，胳膊怎么了？|右肩膀，抬到这儿就上不去了。穿个外套，得穿半天。',exam('shoulder'),
 '医生：是肩袖劳损。药膏每天抹，再照这张图慢慢活动，别完全不动。|好。|我妈上个月走了。|走的时候倒没怎么受罪。',
 '医生：……您节哀。这几个月，您辛苦了。|嗯。药您看着开吧，都拿了，不用挑便宜的。',
 talk(['最近先休息一阵，好吗？','嗯。最近也没什么急着用钱的地方了。']),
 '以前接送她，路上老嫌慢。现在骑车经过县医院，还是会往那边拐。|大夫，您说我这个腰，现在治还来得及吗？|医生：来得及。下礼拜您来，咱们从头好好看一次。|行，那就下礼拜。这回我有空。']],
 56:[3,'考前 · 倒计时',[
 '医生，我是龚一。您这儿还开着，太好了。|还有二十来天考试。心跳得快，手也抖，饭不想吃。朋友叫我出去吃饭，我推了好几次了。|我有时候坐在书桌前，一下午也看不进去几页书，但又不敢走。',
 '您说，有没有可能一个人突然变笨了？|医生：不会。你先坐，把手给我，咱们一样一样看。',exam('countdown'),
 '医生：心脏没有问题，是身体一直绷着。咖啡停掉，这个电话你存一下，夜里难受就打。|能不能把药开到考试结束以后？我实在不想再花时间来这儿了。|医生：不能一次开那么久。你下周来十分钟就行，我给你留最早的号。|……十分钟，行。|我爸昨天给我打电话，没问我学得怎么样，就问我吃饭没有。|医生：那你吃了没有？|还没。我现在就去吃。']],
 59:[4,'年末 · 攒下来的钱',[
 '大夫，刘薇薇，家具店那个。这回不是头疼，头疼好多了，日记我真记了。|是心慌、胸闷，又睡不好。有不犯困的药吗？年底店里特别忙。|医生：先不急着吃药。胸闷要先查心脏。最近家里有什么事吗？|我爸病了一场，攒的钱拿去看病了。妈要照顾他，家里那些事儿我就接过来了。',
 exam('chest'),
 '医生：心脏和甲状腺都没事，是太累，觉又不够。下周来复查，胸痛就马上去医院。|好，那我今天早点回去。家里的账我明天再算。|对了，我谈了个男朋友。高中同学，在镇上开汽修店。|以前上学的时候还挺看不上他的，现在觉得他人其实蛮好的。|医生：他知道你最近不舒服吗？|知道，他就在外头等着呢，车都没熄火。那我走啦，大夫。']],
 63:[0,'反复发热 · 二十六号',[
 '大夫，是我，周小川。今天我一个人来的，没跟她说。|医生：你脸色怎么这么白？快坐下。|最近烧了好几回，刷牙老出血，腰带也松了两个眼。我还以为是厨房里太热，觉没睡够。',
 '上回说的检查，一直也没去。那两桌酒后来变成四桌，再后来就忘了。|您看，胳膊上又有新的了。|医生：别说话了，我马上给你抽血。',
 exam('blood'),
 '医生：小川，你听我说完。这个结果不对劲，血小板太低，随时可能出血。要马上去有血液科的医院。|……是什么病？|医生：我这里确诊不了。要查的里面，有白血病。救护车已经在路上了。',
 talk(['把异常血象和出血情况写进转诊单','那得住院吗？','urgent']),
 '医生：得住院。先查清楚，才知道怎么治。|我这个月二十六号订婚，饭店都订好了。|能不能……先别告诉奶奶？|医生：先不说。可是路上得有人陪你，也得有人知道你在哪儿。|那给她打吧。我自己跟她讲。|……喂？你先别急，你听我说。']],
 65:[0,'从县城来的电话',[
 '奶奶：喂，是陈大夫吧？我是小川他奶奶。你的号码是他写在本子上的，我照着按的。|医生：是我，奶奶。小川怎么样了？|奶奶：大夫，小川在大医院住下了。医生写的那几个字，我照着念给你听啊。急性……白血病。他们说要住很久。',
 '医生：您知道了？|奶奶：那姑娘跟我说的，说瞒着我我更急。她把店里的工作辞了，在医院旁边租了间房。孩子们说，饭店那边已经退了。|奶奶：他让我跟你说一声，那天幸亏你没让他回去。|医生：您自己也要按时吃饭，有事随时打给我。|奶奶：哎，哎。水开了，我去关火。你忙吧，陈大夫。']],
 71:[3,'春天 · 差了几分',[
 '医生，好久不见，我是龚一。今天不难受，就是路过，来还您的睡眠日记。|没考上，差几分。|医生：……这几个月，你是怎么过来的？|我爸妈没怪我，还说能再供我一年。|那天夜里我起来喝水，听见他俩在商量找谁借钱。我想先找个班上，等能自己养活自己了再考。',
 '现在睡得挺好的。以前躺下就觉得还有东西没背，现在也没什么非得今天做完的事了。|家里还有几盒药。以后睡不着，能接着吃吗？',
 talk(['先带药盒核对，不要自行重新服用','好。下次路过我给您带来。','job']),
 '医生：工作找到了吗？|县城有家物流公司让我下礼拜去试试。送货，得早起。|早起我在行。|医生：那就祝你一路顺。哪天送货到这边，进来喝口水。|好，一定来。']],
 73:[0,'消息 · 医院的饭',['大夫，我是小川。护士说今天可以玩一会儿手机。|第一个疗程做完了，头发掉光了，她说像个卤蛋。|医生：精神怎么样？吃得下吗？|最近胃口还行。就是这儿的饭实在太难吃了。|医生：能嫌饭难吃，是好事。']],
 76:[0,'消息 · 出院以后',['大夫，在忙吗？今天血象上来一点了，医生说再观察几天。|医生：太好了。出院以后也要按时复查，别去人多的地方。|知道，她都记在本子上了。|等出院了我得自己做点东西。您吃不吃甜口的？|医生：吃。|那我知道做什么了。']],
 79:[0,'消息 · 糖醋排骨',['大夫，翻手机翻出来一张以前在餐馆拍的，给您看看。','%糖醋排骨','这是我自己上灶做的第一道菜。师傅尝了一口，没骂我。|等我回去了，您来吃饭，我请客。|医生：好，我把那天空出来。']],
 89:[4,'午饭 · 新刷的墙',[
 '大夫，是我，刘薇薇！这是我先生，就是开汽修店那个。|丈夫：您好您好，上回她心慌，我就在门口车里等着。|我怀孕了，九周。想来问问，平时用的那些药还能不能吃。家里的药盒我都带来了。|医生：恭喜。药盒拿出来，咱们一个一个看。',
 exam('pregnancy'),
 '医生：叶酸接着吃，布洛芬收起来别碰，头疼了先问产科。|记住了。说来也怪，我现在觉睡得可好了，头也不疼了。|丈夫：那中午吃面？|昨天就吃的面。|丈夫：那你也不能吃辣呀。大夫，她还有什么得忌口的吗？|医生：生的别吃，酒别沾，别的正常吃就行。',
 '您这儿现在弄得越来越好了，墙也刷了。看来当初回来也挺好的。|医生：你呢？还想去大城市吗？|偶尔也想。不过前两天我给店里重新画了个招牌，好多人问是谁设计的。|丈夫：我说是我老婆。走吧，再不去面馆没位子了。|不是说了不吃面吗……大夫再见！']],
 firstBox:[3,'送货单 · 县城物流',[
 '您好，陈大夫的货，麻烦开下门。……大夫，是我，龚一！|医生：你真来了。快进来，喝口水。|谢谢。我在县城物流公司上班了，这趟刚好分到这边。我看见单子上是您的名字，跟同事换的班。',
 talk(['还打算考研吗？','今年应该来不及了。明年吧，明年看看。'],['最近干活还习惯吗？','路线记熟了，最近也不怎么跑错门了。']),
 '我爸问我累不累，我说比背单词轻松。|医生：手上这几道口子记得擦药。|小事。箱子给您放这儿，麻烦在手机上签个字。后头还有半车货，我先走啦。']],
 // 赵德胜的支线不固定日期，按 zhaoDue() 的间隔一段接一段。
 zhao1:[5,'膝盖疼 · 旧椅子',[
 '有人在吗？门开着，我就进来了。|医生：您请进，坐这儿。以前来过？|来过，来得多了。这药柜还是老样子，墙倒是新刷的。',
 '你就是老陈家的孙子？都长这么大了。|你小时候我还抱过你呢，抱着抱着就尿了我一身。你爷爷还在旁边笑。',
 '他的听诊器以前就搁在桌子那头，我一伸手就能摸着……|哦，换地方了。|医生：那儿现在放电脑了。听诊器在我这儿，还是他那一副。|好，好。我姓赵，赵德胜，跟你爷爷一块儿当过兵。今天来，是这膝盖不争气。',
 '医生：赵爷爷，您把裤腿卷上来，我看看。',exam('knee'),
 '医生：是膝骨关节炎。药膏每天抹，腿也要练，这张图您拿回去照着做。|行，听你的。你说话这个慢劲儿，跟你爷爷一样。|你在城里做什么工作？怎么突然回来了？',
 talk(['在互联网公司写程序，后来辞了','辞了？……可惜了。'],['一开始当医生，后来转了行，绕了一圈又回来了','绕一圈回来，也不容易。']),
 '你爷爷以前总跟我们说，他孙子以后是要在大城市做大事的。|医生：他没跟我说过这个。|他哪会当着你的面说。行了，药膏我揣好了，不耽误你下班。',
 f=>state.chair===false?'门口那把旧椅子还在不在？以前没事的时候，我就坐那儿跟他聊天。|医生：扩建的时候拆掉了。|哦，拆了。也是，旧了。|那我慢慢走回去。你忙吧。':'门口那把旧椅子还在不在？以前没事的时候，我就坐那儿跟他聊天。|医生：还在，就在门口。|在就好。|我出去坐一会儿再走，你不用管我。']],
 zhao2:[5,'气喘 · 省城的工作',[
 '小陈大夫……我，老赵。让我先扶着门框，喘口气。|医生：您别动，我来扶您。坐下，靠着。|上个坡就喘，腿也肿了，鞋都穿不进去。你看，鞋带我都没系。',
 '医生：以前查出过什么病吗？血压高不高？|血压？年轻时候就高。药嘛，想起来就吃一片。|医生：我给您好好查一查。',exam('failing'),
 '医生：赵爷爷，您这是心脏没力气了，水都存在腿上。先吃利尿的药，礼拜三我陪您去县医院做个心脏超声。|去县里啊。……行，去就去吧。',
 '说到出门，你爷爷退伍那年，本来要去省城的，你知道吧？工作都联系好了。|家里老人病重，走不开，就留下了。',
 talk(['他从来没跟我说过','他哪好意思跟你说。'],['他那时候甘心吗？','甘心什么呀。']),
 '他那时候脾气比你还倔。刚回来那几年，喝了酒就骂，说这破地方有什么好待的。|医生：我一直以为他从小就喜欢这儿。|哪儿啊。后来诊所开起来了，倒是有人叫他走，他也不走了。|单子我收好了，礼拜三，我记得。你给我把鞋带系上吧，我弯不下腰。|医生：好了。我送您到路口。']],
 zhao3:[5,'复查 · 一袋花生',[
 '小陈大夫，忙着呢？我自己走来的，没喘。|医生：赵爷爷，今天气色好多了。哪儿不舒服？|没什么不舒服，就是来给你看看。|自己种的花生，今年收得不多，你尝尝。|医生：谢谢您。来都来了，我给您复查一下。',exam('recheck'),
 '医生：恢复得真好。每天早上称体重，药一样都别停。|四种药，一格一格的，我数着吃呢。',
 '最近几个老战友都联系不上了。前些年还有个微信群，现在也没什么人说话。|以前过年还挨个打电话，现在也不知道该打给谁了。',
 talk(['再坐会儿，喝口水','那就再坐会儿。'],['下一位患者到了','好，好，你忙你的。','','end']),
 '你爷爷年轻时候不会骑车。有一回借了队里的车，骑到坡底下刹不住，连人带车进了稻田。|回来跟我们说，是去看稻子的。',
 talk(['后来他学会了吗？','学会了，就是不敢下坡。镇上人都知道，陈大夫下坡是推着车走的。'],['下一位患者到了','好，好，你忙你的。','','end']),
 '他刚开诊所那会儿，字写得太潦草，药房的人拿着方子回来问他，他自己也认不出来。|后来他就买了支钢笔，一笔一画地写。就你桌上那支。',
 talk(['我一直不知道这支笔是这么来的','那你现在知道了。'],['下一位患者到了','好，好，你忙你的。']),
 '#end','这个布口袋我带走啊，下回还能装东西。|医生：您慢走。下个月复查，我等您。|哎，下个月。下回我再跟你讲别的。']],
 zhao4:[5,'冬夜 · 等救护车',[
 '邻居：大夫，快看看老赵！他坐在院子里喘不上气，话都说不全。|医生：快扶到椅子上，别让他躺下。赵爷爷，看着我，慢慢吸气。|……躺……躺不下。|邻居：他弓着背坐了半宿了，我听见动静才过去的。',exam('acute'),
 '医生：救护车从县里过来，要二十多分钟。氧气先吸上，我一直在这儿。|邻居：血氧那个数上来了，八十九，九十一了。',
 '最近……生意怎么样？',
 talk(['还行，比刚开的时候好多了','你爷爷刚开那会儿，一个上午也没几个人。后来慢慢就好了。'],['您先别说话，省点力气','没事。|你爷爷刚开那会儿，一个上午也没几个人。后来慢慢就好了。']),
 '院子里还晾着衣服呢。晚上怕是要下雨，你帮我收一下。|邻居：知道了，知道了，你就别操心了。',
 '邻居：车来了，灯都看见了！|医生：赵爷爷，车上有大夫陪着。药盒和病历我都交给他们。|……门口……那椅子……|医生：给您留着，等您回来坐。']],
 zhao5:[6,'老照片',[
 '您好，打扰了。请问您是陈大夫吧？|我是赵德胜的儿子，赵建平，在外地上班，回来办我爸的后事。|医生：您请坐。赵爷爷的事，我很难过。|您别这么说。邻居都跟我讲了，那天晚上多亏您。',
 '我爸的东西收拾得差不多了，翻出来一张照片。用信封装着，压在枕头底下。',
 '&',
 '左边这个是我爸，右边那个，我猜是您爷爷。|医生：是他。我从来没见过他这么年轻的样子。',
 '我爸以前总说起你爷爷。这张照片放您这儿吧，我也不认识上面其他的人。',
 talk(['把照片摆在诊所里','放药柜旁边挺好，一抬头就看得见。我爸要是知道，准得说摆歪了。','photo'],['先收好，以后再摆','也好。夹在您爷爷的门诊簿里，两个人还能做个伴。']),
 f=>state.chair===false?'门口原来是不是有把椅子？我爸老念叨。|医生：有。扩建的时候让我拆了。|没事，旧东西嘛。他就是爱念叨。':'门口那把椅子，我爸老念叨。|医生：还在原来的地方。您走的时候，可以坐一坐。|好，我坐一会儿再走。',
 '我还得赶下午的车。陈大夫，这几个月谢谢您听他说话。他在电话里跟我讲，镇上又有人能陪他聊天了。|医生：路上小心。以后回来，进来坐坐。']],
 rest1:[5,'门口的旧椅子',['大爷：大夫，我不看病，走累了，在你这椅子上坐会儿，成吧？|医生：您坐，想坐多久都行。要不要喝口水？|大爷：不用不用。这椅背让人摸得真滑溜，以前谁老坐这儿啊？|医生：一位姓赵的爷爷，我爷爷的战友。|大爷：哦，老赵。那我可得坐正点儿。……行，歇好了，走了啊。']],
 rest2:[5,'门口的旧椅子',['大爷：我说是八四年那场雪大，门都推不开！|大娘：八四年？明明是九一年，咱家猪圈都压塌了。|大爷：大夫，你给评评理，哪年大？|医生：我那会儿还没出生呢。|大娘：你看看，净问些没用的。走，回家做饭。|大爷：你坐了半天了，该换我坐会儿了。']],
 rest3:[5,'门口的旧椅子',['大娘：陈大夫，我在这儿择会儿菜，不碍事吧？家里没太阳，你这儿晒得着。|医生：不碍事。今天吃豆角？|大娘：焖面。你这儿还热闹，能听见里头叫号，我一个人在家，怪静的。|医生：那您常来坐。|大娘：行。这把豆角给你留着，别推，自己种的。']],
 nextBox:[3,'又一趟送货',['大夫，我又来啦！还是放柜台里头对吧？今天有两件，您点一下。|医生：没错。你最近睡得怎么样？|沾枕头就着。单词书放车上了，等装货的时候看两页，不赶。|医生：不赶就好。|您签个字。外头还有一车货，下回再聊！']]
};

// 走到哪一段：固定日期的来访优先，其次是赵德胜的支线，再其次是旧椅子上的老人。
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
  const key=calendarDay();
  return stories[key]&&!taleOf(key)?key:stories[key]?null:zhaoDue();
}
// 几天以后，来看病的人结账时随口提了一句。没有过场，诊所照常营业。
function townNews(){
  if(state.news||practiceSave||!taleOf('zhao4')||taleDays('zhao4')<5||index()>=state.line.length-1||state.history.at(-1).fast)return false;
  state.news=calendarDay();save();
  closePanel();reportKey=null;menu='';
  const name=patient()[0],box=$('conversation');
  $('actor').dataset.mood='';
  box.innerHTML=`<div class="speech frame news"><div class="tag">${name}</div><div aria-live="polite" id="words"></div>${btn('next','接诊下一位 ›','primary')}</div>`;
  typeInto($('words'),'老赵走了，你知道吧？他儿子昨天回来了。');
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
  ledger.days++;ledger.patients+=state.line.length+Number(!!state.screenRecord);ledger.revenue+=state.reward;
}
function annual(){
  const {year}=dateOf(),r=state.ledger?.[year];
  if(!r||calendarDay()%60)return '';
  return `<section class="yearbook"><b>第${cn(year)}年 · 年终手记</b><p>开诊 ${r.days} 天，接诊 ${r.patients} 人，收入 ¥${r.revenue}。</p>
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
function startTale(key){
  state.tale={key,day:calendarDay(),pos:0,lines:[],script:2};state.flags??={};
  save();showTale();
}
function storyAfterClinic(){
  const key=storyDue();
  if(key)return startTale(key);
  endDay();
}
function portrait(key){
  const who=stories[key][0];
  if(who===5)return `<div class="town-face zhao"></div>`;
  if(who===6)return `<div class="town-face" style="${faceStyle(6)}"></div>`;
  const tile=isDelivery(key)?7:who===0&&key>=36?5:who===1&&key>=39?6:who;
  return `<div class="town-face sheet${tile>>2}" style="background-position:${tile%2*100}% ${(tile>>1)%2*100}%"></div>`;
}
function bubble(line,key){
  if(line.startsWith('%'))return '<div class="dish-pic" role="img" aria-label="周小川在餐馆做的一盘糖醋排骨"></div>';
  if(line.startsWith('&'))return `<div class="old-photo" role="img" aria-label="两个年轻人穿着军装站在树下"><img src="${pixels.oldPhoto[0]}" alt=""></div>`;
  if(line.startsWith('@'))return '<p class="narrate">'+line.slice(1)+'</p>';
  if(line.startsWith('!'))return '<section class="case-slip"><b>'+icon('folder')+' 检查记录</b><p>'+line.slice(1)+'</p></section>';
  const k=line.indexOf('：'),person=k>0?line.slice(0,k):neighbours[stories[key][0]][0];
  return `<div class="bubble ${person==='医生'?'mine':''}"><small>${person}</small><p>${line.slice(k+1)}</p></div>`;
}
// Finished conversations are read back as a transcript.
function readTale(i){
  const r=state.diary[i];if(!r)return;
  const {key,lines}=r,[who,title]=stories[key],[name,arc,role]=neighbours[who];
  panel(icon('folder')+arc,`<div class="tale-body"><aside><div class="art-bg">${portrait(key)}</div><b>${name}</b><small>${role}</small><small>${dateOf(r.day).full}</small></aside>
    <section><h3>${title}</h3><div class="thread" tabindex="0" role="log" aria-label="谈话记录">${lines.map(l=>bubble(l,key)).join('')}</div></section></div>`,'tale','','journal');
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
    const [label,answer,flag,skip]=option;
    if(flag==='photo')state.photo=true;
    if(flag)state.flags[flag]=(state.flags[flag]||0)+1;
    r.at=r.lines.length;r.lines.push('医生：'+label,...answer.split('|'));r.pos=skip?stories[r.key][2].indexOf('#'+skip)+1:r.pos+1;r.shown=true;save();return showTale();
  }
  if(block)return showTale();
  (state.diary??=[]).push(r);state.tale=null;
  if(isDelivery(r.key)){save();return career(2);}
  return endDay();
}
function ledgerPages(){
  const log=state.diary||[];
  return `<h3>镇民手记</h3>${neighbours.map(([name,arc],i)=>{
      const pages=log.map((r,j)=>stories[r.key][0]===i?btn('reread:'+j,`<span>${stories[r.key][1]}</span><small>${dateOf(r.day).full}</small>`,'past'):'').join('');
      return pages?'<h4>'+name+' · '+arc+'</h4>'+pages:'';
    }).join('')||'<p>小镇还很安静。留意傍晚诊所门口的脚步声。</p>'}
    <h3>历年账本</h3>${Object.entries(state.ledger||{}).map(([year,r])=>`<p>第${cn(+year)}年　接诊 ${r.patients} 人 · 收入 ¥${r.revenue}</p>`).join('')||'<p>还没有记账。</p>'}`;
}
function journal(){
  if(closed()&&stage.classList.contains('after-hours'))return career(3);
  panel(icon('folder')+'镇民手记',ledgerPages(),'journal-town','','settings');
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
    case 'reread':showTale(+id);break;
    case 'respond':storyAction(+id);break;
    case 'turnPage':storyAction();break;
    case 'restock':
      if(closed()&&state.cash>=120&&state.resupply!==state.day)panel(icon('bag')+'采购便携监护设备','<p>订一套便携监护仪和配套耗材，明天的体征会自动测好。每晚限一次。</p>'+payNote(120),'fund',btn('order','确认支付 ¥120','primary'),'office:2');break;
    case 'order':
      if(closed()&&state.cash>=120&&state.resupply!==state.day){
        state.cash-=120;state.resupply=state.day;save();if(!delivery())career(2);
      }break;
    default:return false;
  }return true;
}

// The medical record and scoring keys stay fixed. Each repeat visit gets a saved cast with its own manner of speaking, from voices.js.
const jobPool=[
 '书店店员/托班老师/前台接待',
 '备考生/研究生/实习生',
 '退休出纳/社区志愿者/裁缝',
 '会计/小学老师/校对员',
 '园艺师/花艺助理/苗圃工',
 '工程师/店长/采购员',
 '仓管员/饭馆老板/维修工',
 '业务员/包工头/店主',
 '夜班编辑/酒店前台/网店客服',
 '退休司机/退休工人/退休电工',
 '店员/文员/仓库管理员',
 '设计助理/视频剪辑师/录音师',
 '行政助理/文员/教师',
 '研究生/实习生/备考生',
 '管理人员/商户/维修工',
 '花店员工/配送员/生鲜店员'
];
jobPool.push(...extraCases.map(c=>c.job));voices.push(...extraCases.map(c=>c.voices));comments.push(...extraCases.map(c=>c.comment));
const castOf=(i=index())=>state.cast?.[i];
const recordPatient=h=>h.person||baseOf(h.id);
function prepareCast(){
  state.cast=[];
  for(const id of state.line)state.cast.push(castFor(id));
}
function castFor(id){
  const portraits=new Set([...state.line.map(x=>cases[x].p),...state.cast.map(c=>c?.face)]);
  const names=new Set(state.history.slice(-60).map(h=>recordPatient(h)[0]));
  const pick=a=>a[Math.floor(Math.random()*a.length)],manners=state.cast.map(c=>c?.manner).filter(Boolean);
    // 首班按教程走，之后每个人都抽一些变化。
    if(!state.day)return null;
    const prior=state.history.filter(h=>h.id===id),c=cases[id],base=baseOf(id);
    if(!prior.length||c.child)return {person:base,face:c.p,ask:c.ask,order:shuffle([0,1,2]),mods:dealMods(id,c.say)};
    portraits.delete(c.p);
    const previous=prior.at(-1).face??c.p;
    const fits=patients.flatMap((p,i)=>p[1]===base[1]&&Math.abs(p[2]-base[2])<=10&&!portraits.has(i)&&i!==previous?[i]:[]);
    const face=pick(fits)??c.p;
    portraits.add(face);
    let name;
    do{
      const surname=pick([...'王陈刘赵钱孙韩梁朱秦沈宋徐冯何唐钟许周丁郑董']);
      const given=pick((base[1]==='男'?'海涛 伟民 建平 晓东 远航 明哲 志刚 子杰 维新 成浩 江宁 浩然':'小梅 秀兰 佳宁 玲 敏 婷婷 晓雨 静 秋月 怡然 文慧 丽华').split(' '));
      name=surname+given;
    }while(names.has(name));
    names.add(name);
    const person=[name,base[1],Math.round((base[2]+patients[face][2])/2)+Math.floor(Math.random()*7)-3,pick(jobPool[id].split('/'))];
    const options=Object.keys(voices[id]).length;
    // Avoid the voices last heard for this case, then the ones already in today's queue.
    const recent=prior.map(h=>h.manner).filter(Boolean).slice(1-options);
    const free=Object.keys(voices[id]).filter(k=>!recent.includes(k)&&!manners.includes(k));
    const manner=mannerFor(id,person,free.length?[...recent,...manners]:recent);
    manners.push(manner);
    const [intro,...lines]=voices[id][manner].split('|');
    const ask=c.ask.map(([q],j)=>[q,lines[j]]);
    return {person,face,intro,manner,ask,reply:lines[3],order:shuffle([0,1,2]),mods:dealMods(id,intro)};
}


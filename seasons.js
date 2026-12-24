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
const cheap=(other,reply)=>talk(['把必要项目和低价方案分开列给他','@他拿手指逐行点了点，把便宜的那一栏折在外面。','budget'],[other,reply]);
const stories={
 12:[0,'腰痛 · 那种药',[
 '@门外的摩托车响了半条街。周小川从小跟爷爷奶奶过，职校念了两年就退了学。镇上人说他爱打牌、换工快，前些天又跟人起了冲突。',
 '腰疼得厉害。以前那个大夫给我开过，吃了马上就不疼了。您直接给我开那个就行。',
 talk(['先说说疼在哪儿，疼了几天？','右边。……也可能在左边。一礼拜吧，不，昨天才开始疼得厉害。'],['哪些动作会更疼？有没有受伤？','没摔。坐着疼，走路也疼。昨天？上礼拜？我记不清了。您这儿有那种药吗？']),
 '@描述前后有些出入。你把街坊的话放到一边，请他躺到检查床上。疼痛需要认真评估。',exam('backPill'),
 talk(['核对用药记录，问他最近怎样用药','药盒丢了。其实……我今天过来，也不全是因为腰疼。没吃那个的时候，心里总是不踏实。']),
 talk(['说明不能照要求开强效药，另约疼痛和用药评估','以前那个大夫可比您好说话。','refusal'],['先听听他担心什么，约好带药盒来复查','您也不开啊？行吧。药盒我回去找找。']),
 '@你记录下他对药物的担心，和他商量了安全的止痛与复查计划。门外的发动机响了两次才点着。']],
 21:[0,'摔伤 · 奶奶的电话',[
 '@朋友扶着周小川进来，裤子膝盖处磨破了。',exam('fall'),'@伤口刚包好，他的手机响了。',
 '奶奶？吃着呢，外头吃饭呢。你先睡，我晚点儿就回去。|……大夫，能不能别告诉我奶奶？',
 talk(['我会尊重你的隐私。今晚谁能陪你？','我朋友。我爸妈早就在外地各有各的家了，一年也回不来几次。'],['我听你的。你平常跟谁住？','跟爷爷奶奶。我爸妈在外头各有了家，打小就不怎么回来。']),
 '她年纪大了，跟她说了也没用，又得一晚上睡不着。|@朋友把沾了灰的头盔搁在膝盖上。你交代了需要立即复诊的情况，等他们一起离开。']],
 36:[0,'手部烫伤 · 后厨',[
 '@他把手伸到你面前，手背红了一片。',exam('scald'),'这手会不会耽误上灶？我在县城一家馆子里当学徒。钱不多，吃住都包。',
 talk(['这回的工作怎么样？','我们师傅脾气不好，不过是真教东西。以前那些活干了半年，什么都没学会。']),
 '旁边服装店有个姑娘，老来吃我做的炒饭。她说米饭粒粒分开，挺好。|@这次他没提止痛药。他把诊疗费数清了，又从门口探回头。','大夫，您再查查，我以前在这儿还欠过钱没？']],
 49:[0,'两个人 · 一件新外套',[
 '@周小川陪女朋友来看感冒。旧摩托换成了一辆安静的电动车。他的外套洗得很干净。',exam('coldGirl'),'@你收起压舌板，她却指了指他的手臂。',
 '女朋友：他老喊累，还老是青一块紫一块的。|厨房里磕的吧。以前天天在外头混也没什么事，现在正经上班了，反倒哪儿都不舒服。',
 '我现在能管几道菜了，老板说明年涨工资。我们攒着钱，开春就订婚。',
 talk(['征得同意，建议他尽快查血常规','行，我去查。明天有两桌酒，忙完我就去。','blood'],['说明淤青和乏力值得重视，帮忙联系医院','您把地址写这儿吧，我带着。','blood']),
 '@你在复诊栏写下他的名字。第二天，两桌酒变成了四桌。接下来的日子他都没来。']],
 63:[0,'反复发热 · 二十六号',[
 '@周小川一个人进了门。脸色很白。他解开袖口，皮肤上又有了新的淤青。',
 '最近烧了好几回，刷牙老出血，腰带也松了两个眼。我还以为是厨房里太热，觉没睡够。上回说的检查，一直也没去。',
 exam('blood'),
 '@小镇诊所无法确诊。救护车正在来的路上。你告诉他要到有血液科的医院，排查急性白血病等疾病。他第一次等你把每句话讲完。',
 talk(['把异常血象和出血情况写进转诊单','那得住院吗？','urgent']),
 '我这个月二十六号订婚，饭店都订好了。|@他把转诊单的两个角对齐，折好。过了一会儿，抬起头。','能不能……先别告诉奶奶？|@你和他确认了联系谁陪同转院。这一次，他没要止痛药。']],
 65:[0,'从县城来的电话',[
 '奶奶：大夫，小川在大医院住下了。医生写的那几个字，我照着念给你听啊。急性……白血病。他们说要住很久。','奶奶：那姑娘把店里的工作辞了，在医院旁边租了间房。孩子们说，饭店那边已经退了。|@电话那头响起了水壶的哨声。奶奶说，得去关火了。']],
 73:[0,'消息 · 医院的饭',['@手机收到一条新消息。','大夫，最近胃口还行。就是这儿的饭实在太难吃了。']],
 76:[0,'消息 · 出院以后',['等出院了我得自己做点东西。您吃不吃甜口的？']],
 79:[0,'消息 · 糖醋排骨',['@他发来一张以前在餐馆拍的照片。','%糖醋排骨','等我回去了，您来吃饭，我请客。']],
 4:[1,'闪了腰 · 瓷砖',[
 '@刘师傅裤脚上还沾着水泥灰。他没固定工作，搬货、装修、卸水泥，哪儿缺人去哪儿。','前两天搬瓷砖闪了腰。本来想睡一觉就好了，嘿，越睡越疼。',exam('sprain'),'@他把每种药的价格都问了一遍。',
 cheap('说明诊断和需要复诊的情况','明白了，那个单子给我留一张吧。'),
 '大夫，药我就不在您这儿拿了。我认识县里一个开药店的，能便宜几块钱。|明天还能干活吗？|医生：先休息几天，别急着搬重物。|那得看老板同不同意。|@他笑着收起了诊断单。']],
 15:[1,'咳嗽 · 拆老房子',[
 '最近拆房子，灰大。这咳嗽拖着老不好。腰？习惯了，就是早上起床费点劲。上次药没买全，吃几天觉得好些就停了。',
 exam('dust'),'您帮我看看哪个药是非吃不可的，其他的我过两天再买。',
 cheap('把检查顺序和回诊时间写清楚','好，先把这张单子给我。'),
 '喂，妈今天检查怎么样？……行，知道了。|@他挂了电话，依旧只拿诊断单。','我妈慢性肾病，最近重了，老往县医院跑。老太太以前身体挺好的，也不知道怎么就这样了。']],
 25:[1,'手掌划伤 · 两份饭',[
 '@他摊开手，掌心划开了一道口子，血已经止住了。',exam('cut'),'多久能好？戴个手套还能干活吗？我妈现在固定要去透析，来回我得接送，只能找能随时走的活儿。',
 '县医院门口的盒饭贵。后来我找着医院后头一家馒头店。|我妈吃医院的，我在外头吃，省得她看见又要分给我。',
 cheap('约好换药时间，说明伤口要保护','换药的钱也一块儿算算吧，我好留出来。'),
 '@这次他接受了必要的处理。临走前又确认了一遍换药的费用。']],
 39:[1,'头晕乏力 · 早饭',[
 '@他鬓角白了一片，扶着门框站了一会儿才坐下。',exam('hungry'),'早饭经常顾不上，中午也没个准点。腰一直就那样，哪有空歇啊。',
 talk(['阿姨最近怎么样？','现在还行，就是每个礼拜都得去。她老说不治了，我说你别管钱的事。']),
 f=>f.budget>=2?'您这儿的药其实也不贵。我以前不知道，还以为新装修了，什么都得涨价。|@这是他第一次在诊所拿药。他把药和诊断单装进同一个塑料袋。':'@他照例只拿走了诊断单。']],
 55:[1,'肩痛 · 不急了',[
 '@有几个月没见到刘师傅了。他脱掉外套，右胳膊抬到一半就停住了。',exam('shoulder'),'@他慢慢穿回一只袖子，说起母亲。','我妈上个月走了。|走的时候倒没怎么受罪。|@你写好处方。他没问价钱，也没再要一张诊断单。','都拿了吧。',
 talk(['最近先休息一阵，好吗？','嗯。最近也没什么急着用钱的地方了。']),
 '@袖子已经穿好了，他还坐着。','大夫，您说我这个腰，现在治还来得及吗？']],

 7:[2,'睡不好 · 两个橘子',[
 '@李春花七十二岁，衣领熨得很平。她说你小时候趴在爷爷桌底下，把听诊器当成一副耳机。她最近睡得不好，别的事倒是说得清清楚楚。',
 '我孙子在城里上班，忙得很。不过他孝顺，昨天晚上还回来看我了。|他给我买了件新衣裳，陪我在院子里坐了半天。嫌我一个人住不安全，要接我进城。',
 talk(['您舍不得这个院子？','他小时候就是在这个院子里长大的。现在出息了，还惦记着我。']),
 exam('widow'),'@她从口袋里拿出两个橘子搁在桌上。','他买的。我一个人吃不完。']],
 10:[2,'夜里 · 两副碗筷',[
 '儿媳：妈这阵子半夜起来做饭，摆两副碗筷，坐在桌前一个人说话。邻居说她深更半夜还开院门。|医生：最近她孙子回来过吗？|儿媳：她孙子过年都没回来，上一次回来是去年清明。',
 talk(['您上次说，他在院子里陪您聊天？','怎么没回来？他就坐在我旁边，还问我冷不冷。你们又不在家，怎么知道？','recall'],['那天晚上，您自己觉得害怕吗？','有什么好怕的？他陪着我呢。']),
 '儿媳：您有办法让她晚上安静一点吗？我明天得上班，连着好几个晚上没合眼了。',
 exam('night'),
 '@你把转诊单交给儿媳，又和她商量了今晚谁来陪护、院门怎么锁。']],
 18:[2,'半天假 · 他回来了',[
 '@今天陪她来的是孙子。她穿了件平时舍不得穿的新衣裳。','我们家这个，在城里做技术的。念书的时候啊……|孙子：奶奶，这些你都说多少遍了。|@他没抬头，手指在手机上划着。','你前几天还在院子里说，工作忙完了就……|孙子：我前几天在外地出差，我怎么回来？你能不能别老说这些了？',
 '@她把手从孙子的袖口上收回来。','那天不是你啊？|@孙子没有回答。','孙子：医生，还得治多久？我只请了半天假，下午得赶车回去。',
 talk(['请他一起听完评估和照护安排','@他把手机翻了个面，搁在桌上。'],['先陪她坐一会儿，再谈复诊','@她低着头，把衣服上的褶子抹平。'])]],
 29:[2,'复诊 · 屋里静得很',[
 '@经过一段时间的治疗，她很少再说孙子夜里回来。她坐得很端正，话比以前少多了。','医生：最近睡得怎么样？|挺好的，就是夜里醒了，屋里静得很。',exam('quiet'),'@她抬起头。','大夫，我以前跟您说的那些事，是不是都不是真的？',
 talk(['那时您觉得有人陪着，一定很安心吧。','嗯。那天风挺凉，他怕我冷。'],['我没在那儿。您愿意再跟我讲讲那个院子吗？','院里那棵树，是他上学那年种的。'],['夜里醒着不好过。咱们聊聊能找谁说说话？','我也不想半夜吵人家睡觉。']),
 '@临走前，她还是从口袋里拿出了两个橘子。','路上买的，您拿着吧。']],
 31:[3,'暑假 · 背完这一页',[
 '@龚一把一本卷边的单词书放在桌角。他读大四，暑假回镇上备考。','早上七点起，学到夜里一两点。上床再背一会儿单词。可真要睡了，又睡不着。白天脑子不转。',
 '有那种吃下去就能睡、第二天一点也不困的药吗？主要是现在时间不够用，等考完就好了。',exam('examSleep'),
 talk(['把一天能留给睡眠的时间算一算','只有这么点儿啊。我一直觉得是我睡得太慢。'],['备考这件事，家里怎么说？','我爸已经跟好几个亲戚说了。']),
 '我要是考上了，就是我们家第一个研究生。|@你没有许诺一种次日绝不犯困的药。你们约好记一段睡眠日记。']],
 43:[3,'秋天 · 第三遍',[
 '@他瘦了些，眼里有血丝，手里握着半瓶咖啡。','上回好了一阵。后来进度落下了，我把闹钟又调早了。以前背一遍就记住的东西，现在背三遍还是忘。|模考分数不行，还是不够用功吧。',exam('mock'),
 talk(['你白天最难受的是什么？','一看见没背完的就心慌。坐下来，脑子里又全是分数。'],['能试着给睡眠多留一点时间吗？','我再少学一小时，这进度更赶不上了。']),
 '我爸每天六点就起来干活了，我坐在屋里读书，有什么好累的。']],
 56:[3,'考前 · 倒计时',[
 '心跳得快，手也抖，饭不想吃。朋友叫我出去吃饭，我推了好几次了。|我有时候坐在书桌前，一下午也看不进去几页书，但又不敢走。|您说，有没有可能一个人突然变笨了？',
 exam('countdown'),
 '能不能把药开到考试结束以后？我实在不想再花时间来这儿了。|@你和他商量了复诊和求助安排。之后很长一段时间，候诊册上都没有他的名字。']],
 71:[3,'春天 · 差了几分',[
 '没考上，差几分。我爸妈没怪我，还说能再供我一年。|那天夜里我起来喝水，听见他俩在商量找谁借钱。我想先找个班上，等能自己养活自己了再考。','现在睡得挺好的。以前躺下就觉得还有东西没背，现在也没什么非得今天做完的事了。',
 '家里还有几盒药。以后睡不着，能接着吃吗？',
 talk(['先带药盒核对，不要自行重新服用','好。下次路过我给您带来。','job'])]],
 2:[4,'寒假 · 几张设计图',[
 '@刘薇薇是大四学生，放寒假回镇上，反复头痛，夜里也睡不好。她认得诊所墙上的钟。','小时候来这儿，您爷爷总把糖藏在抽屉第二格。|我听我妈说，您以前在上海工作？那您怎么还回来了呀？',
 talk(['我有点想家了。你毕业想去哪里？','我想去大城市做广告策划。我们高中那几个成绩好的，现在都不怎么回来了。'],['那时每天都加班，后来想换个活法。','广告公司好像也要加班。可我挺想试试的。']),
 exam('headache'),'@她把手机转过来，一张张翻给你看自己做的设计图。你没看懂那几种字体有什么区别。']],
 33:[4,'毕业 · 家具店',[
 '我在外地找了一个月工作，房租倒是交了，工作没找着。我妈托人让我先在家具店做账。|暂时的，攒够钱就出去。|@头痛比上次频繁。',exam('headache2'),'@你叮嘱她早点睡，她又低头看了一眼手机。',
 talk(['在等消息？','投出去的简历，看看有没有人回。刚才是个快递短信。']),
 '您以前刚毕业的时候，找工作也这么难吗？|@你讲起第一份工作面试那天，自己在地铁里坐过了三站。']],
 59:[4,'年末 · 攒下来的钱',[
 '我爸病了一场，攒的钱拿去看病了。妈要照顾他，家里那些事儿我就接过来了。|最近心慌、胸闷，又睡不好。有不犯困的药吗？家具店年底特别忙。',
 exam('chest'),
 '对了，我谈了个男朋友。高中同学，在镇上开汽修店。|以前上学的时候还挺看不上他的，现在觉得他人其实蛮好的。']],
 89:[4,'午饭 · 新刷的墙',[
 '@刘薇薇结婚了。这次来咨询孕期用药。她说近来觉睡得好多了。','丈夫：中午吃面？|刘薇薇：昨天就吃的面。|丈夫：那你也不能吃辣呀。大夫，她还有什么得忌口的吗？',
 exam('pregnancy'),
 '@她看着诊所新刷的墙。','您这儿现在弄得越来越好了。看来当初回来也挺好的。|@她没再问起上海。门外，两个人还在商量吃什么。']],
 firstBox:[3,'送货单 · 县城物流',[
 '@纸箱后头探出一张熟悉的脸。龚一的工服大了一号，手背上有几道搬货时划的小口子。','大夫，是您啊！我在县城物流公司上班。这趟刚好分到这边。',
 talk(['还打算考研吗？','今年应该来不及了。明年吧，明年看看。'],['最近干活还习惯吗？','路线记熟了，最近也不怎么跑错门了。']),
 '麻烦您在这儿签个字。|@他把手机递过来，另一只手还扶着箱子。']],
 // 赵德胜的支线不固定日期，按 zhaoDue() 的间隔一段接一段。
 zhao1:[5,'膝盖疼 · 旧椅子',[
 '@一位老人推门进来，没有急着坐下，先把诊所里的陈设打量了一圈。',
 '你就是老陈家的孙子？都长这么大了。|你小时候我还抱过你呢，抱着抱着就尿了我一身。你爷爷还在旁边笑。',
 '@他习惯性地走到桌子那头，伸手去摸爷爷以前放听诊器的地方。那里现在摆着一台电脑。',
 '哦，换地方了。|我姓赵，赵德胜，跟你爷爷一块儿当过兵。今天来，是这膝盖不争气。',exam('knee'),
 '你在城里做什么工作？怎么突然回来了？',
 talk(['在互联网公司写程序，后来辞了','辞了？……可惜了。'],['一开始当医生，后来转了行，绕了一圈又回来了','绕一圈回来，也不容易。']),
 '你爷爷以前总跟我们说，他孙子以后是要在大城市做大事的。|@他把药膏揣进口袋，走到门口又停下。',
 f=>state.chair===false?'门口那把旧椅子还在不在？以前没事的时候，我就坐那儿跟他聊天。|医生：扩建的时候拆掉了。|哦，拆了。也是，旧了。':'门口那把旧椅子还在不在？以前没事的时候，我就坐那儿跟他聊天。|医生：还在，就在门口。|在就好。|@他出门以后没有马上走，在椅子上坐了一会儿。']],
 zhao2:[5,'气喘 · 省城的工作',[
 '@赵德胜扶着门框站了一会儿，才慢慢走进来。他的鞋带松着，没有系。',
 '上个坡就喘，腿也肿了，鞋都穿不进去。|血压？年轻时候就高。药嘛，想起来就吃一片。',exam('failing'),
 '@你写好转诊单，跟他约了去县医院的日子。他把单子折起来，没急着走。',
 '你爷爷退伍那年，本来要去省城的，你知道吧？工作都联系好了。|家里老人病重，走不开，就留下了。',
 talk(['他从来没跟我说过','他哪好意思跟你说。'],['他那时候甘心吗？','甘心什么呀。']),
 '他那时候脾气比你还倔。刚回来那几年，喝了酒就骂，说这破地方有什么好待的。|@赵德胜笑了笑。',
 '后来诊所开起来了，倒是有人叫他走，他也不走了。|@这是你第一次听说，爷爷也曾经不喜欢这个小镇。']],
 zhao3:[5,'复查 · 一袋花生',[
 '@赵德胜拎着一个布口袋进来，走得比上回稳当。','没什么不舒服，就是来给你看看。|自己种的花生，今年收得不多，你尝尝。',exam('recheck'),
 '@他把药盒收好，在椅子上坐住了，没有要走的意思。',
 '最近几个老战友都联系不上了。前些年还有个微信群，现在也没什么人说话。|以前过年还挨个打电话，现在也不知道该打给谁了。',
 talk(['再坐会儿，喝口水','那就再坐会儿。'],['下一位患者到了','好，好，你忙你的。','',6]),
 '你爷爷年轻时候不会骑车。有一回借了队里的车，骑到坡底下刹不住，连人带车进了稻田。|回来跟我们说，是去看稻子的。',
 talk(['后来他学会了吗？','学会了，就是不敢下坡。镇上人都知道，陈大夫下坡是推着车走的。'],['下一位患者到了','好，好，你忙你的。','',3]),
 '他刚开诊所那会儿，字写得太潦草，药房的人拿着方子回来问他，他自己也认不出来。|后来他就买了支钢笔，一笔一画地写。就你桌上那支。',
 talk(['我一直不知道这支笔是这么来的','那你现在知道了。'],['下一位患者到了','好，好，你忙你的。']),
 '@候诊区有人咳嗽了一声，下一位患者推门进来。赵德胜这才慢慢站起来，把空布口袋叠好，揣回兜里。']],
 zhao4:[5,'冬夜 · 等救护车',[
 '邻居：大夫，快看看老赵！他坐在院子里喘不上气，话都说不全。','@赵德胜被扶到椅子上。他弓着背，双手撑着膝盖，每吸一口气，肩膀都跟着抬起来。',exam('acute'),
 '@救护车从县里过来，要二十多分钟。你守着血氧夹上的数字，看它一点一点往上走。',
 '最近……生意怎么样？',
 talk(['还行，比刚开的时候好多了','你爷爷刚开那会儿，一个上午也没几个人。后来慢慢就好了。'],['您先别说话，省点力气','没事。|你爷爷刚开那会儿，一个上午也没几个人。后来慢慢就好了。']),
 '院子里还晾着衣服呢。晚上怕是要下雨，你帮我收一下。|邻居：知道了，知道了，你就别操心了。',
 '@担架推出去的时候，他还朝门口看了一眼。']],
 zhao5:[6,'老照片',[
 '@来的人四十多岁，进门先摘了帽子。他手里拿着一个牛皮纸信封。',
 '您是陈大夫吧？我是赵德胜的儿子。|我爸的东西收拾得差不多了，翻出来一张照片。',
 '@信封里是一张老照片。两个年轻人穿着军装，站在一棵树下。左边那个是赵德胜，右边那个是爷爷。',
 '&',
 '我爸以前总说起你爷爷。这张照片放您这儿吧，我也不认识上面其他的人。',
 talk(['把照片摆在诊所里','@你把照片立在药柜旁边。他看了一会儿，点点头。','photo'],['先收好，以后再摆','@你把照片夹进爷爷的门诊簿里。']),
 f=>state.chair===false?'门口原来是不是有把椅子？我爸老念叨。|@你想起扩建时拆掉的那把旧椅子。':'门口那把椅子，我爸老念叨。|@他出门的时候，用手扶了一下椅背。',
 '@他把帽子戴上，说还要赶下午的车。门外，下一位患者已经在等着了。']],
 rest1:[5,'门口的旧椅子',['@中午，门口的旧椅子上坐着一位大爷，手里拄着拐杖。他不看病，说走累了，坐一会儿就走。','@等你送走下一位患者，椅子已经空了。椅背上搭过手的地方，磨得发亮。']],
 rest2:[5,'门口的旧椅子',['@两位老人在门口说话，一个坐着，一个扶着椅背。他们争了半天，哪一年的雪下得最大。']],
 rest3:[5,'门口的旧椅子',['@有位大娘坐在旧椅子上择菜。她说这儿晒得到太阳，还能听见里头叫号。']],
 nextBox:[3,'又一趟送货',['@龚一熟门熟路地把箱子放进柜台里面。','今天有两件，您点一下。|@他笑着举了一下手机。外面还有一车货。']]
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
function windowArt(){
  const s=dateOf().season;
  let art=`<defs><clipPath id="outdoors"><path d="M0 60H57V187H0ZM0 222H57V333H0ZM0 365H57V504H0ZM94 40H329V383H231L143 439H94Z"/></clipPath></defs><g clip-path="url(#outdoors)">`;
  art+=`<rect width="340" height="520" fill="${{冬:'#cfe5ff',春:'#ffc3ce',夏:'#ffe56b',秋:'#ff9026'}[s]}" opacity="${s==='冬'?.32:.13}"/>`;
  if(s==='冬')art+='<path fill="#effaff" d="M91 357L175 316 215 350H202L174 327 102 364Z M228 333L283 301H334V310H283L233 340Z"/>';
  const colors={春:['#fc8fa2','#ffe0e5','#fff2f0'],夏:['#4d9c47','#94bd44','#d8eb59'],秋:['#d36427','#ed963b','#fcce51'],冬:['#a8c5de','#e3f6ff','#ffffff']}[s];
  // Small, hand-placed clusters follow the boughs already painted outside the window.
  const boughs=[[8,100],[29,112],[3,144],[40,139],[16,167],[94,122],[111,130],[141,137],[178,144],[207,141],[235,145],[106,165],[125,164],[164,166],[190,174],[204,165],[114,208],[148,209],[177,200],[205,204],[137,226],[183,225],[10,269],[40,263],[113,329],[268,300],[290,291],[314,285],[20,393],[36,416]];
  const palettes={春:['#b14d63','#ee8e9c','#ffd2d2','#fff6d7'],夏:['#367340','#69ab3a','#aeda45','#ecfa70'],秋:['#9a4427','#e57229','#ffaa32','#ffe070'],冬:['#789ebe','#b5d6e6','#f4fbff','#ffffff']};
  const motif=s==='春'?['  33  ',' 3223 ','321123',' 2122 ','  21  ']:s==='冬'?['  3333  ',' 3333322','23322221',' 11 1   ']:['    33','  3322',' 32212','22111 ',' 11   '];
  const pixels=motif.map((row,y)=>[...row].map((v,x)=>v===' '?'':`<path fill="${palettes[s][+v-1]}" d="M${x*3} ${y*3}h3v3h-3Z"/>`).join('')).join('');
  art+=`<defs><g id="sprig">${pixels}</g></defs>`;
  for(const [x,y] of boughs){
    art+=`<use href="#sprig" x="${x}" y="${y}"/>`;
    if(s!=='冬')art+=`<use href="#sprig" transform="translate(${x+30} ${y+9}) scale(-.75 .75)"/>`;
  }
  for(let i=0;i<(s==='夏'?5:17);i++)art+=`<rect class="drift" x="${(i*131)%320}" y="${30+(i*27)%300}" width="${s==='冬'?6:10}" height="6" fill="${colors[i%3]}" style="animation-delay:-${i*.65}s;animation-duration:${5+i%6}s"/>`;
  return art+'</g>';
}
function startTale(key){
  state.tale={key,day:calendarDay(),pos:0,lines:[]};state.flags??={};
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
    const [label,answer,flag,skip=0]=option;
    if(flag==='photo')state.photo=true;
    if(flag)state.flags[flag]=(state.flags[flag]||0)+1;
    r.at=r.lines.length;r.lines.push('医生：'+label,...answer.split('|'));r.pos+=1+skip;r.shown=true;save();return showTale();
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
  const portraits=new Set(state.line.map(id=>cases[id].p));
  const names=new Set(state.history.slice(-60).map(h=>recordPatient(h)[0]));
  const pick=a=>a[Math.floor(Math.random()*a.length)],manners=[];
  state.cast=state.line.map(id=>{
    const prior=state.history.filter(h=>h.id===id);
    if(!prior.length)return null;
    const c=cases[id],base=baseOf(id);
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
    return {person,face,intro,manner,say:intro,ask,reply:lines[3],order:shuffle([0,1,2])};
  });
}


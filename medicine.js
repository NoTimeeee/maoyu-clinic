const categories = ['抗抑郁','抗焦虑与助眠','心境稳定','抗精神病','ADHD 用药','全科用药','心血管与代谢','抗感染','呼吸与过敏','消化','外用与五官'];
// 早期的全科药后来分了架，这里改它们在手册里的分类。
const shelfOf={amlodipine:6,metformin:6,'ferrous-sulfate':6,furosemide:6,amoxicillin:7,aciclovir:7,nitrofurantoin:7,clarithromycin:7,cetirizine:8,'salbutamol-inhaler':8,omeprazole:9,diclofenac:10,'hydrocortisone-for-skin':10,clotrimazole:10};
// 国内的管理类别：没列在这里的都是处方药。同一成分的规格、剂型不同时类别也可能不同，药卡上有提示。
const otcDrugs=new Set(`paracetamol-for-adults ibuprofen-for-adults cetirizine omeprazole diclofenac hydrocortisone-for-skin clotrimazole ferrous-sulfate paracetamol-for-children
 ferrous-fumarate loratadine budesonide-nasal famotidine antacids macrogol lactulose ors mometasone-for-skin terbinafine calamine sulfur-ointment triamcinolone-oral chlorhexidine naproxen ibuprofen-for-children`.split(/\s+/));
// 手册里的排法：每一行是一种用途，用途一样的挨着。没写进来的药排在本类最后。
const shelfOrder=`sertraline fluoxetine escitalopram venlafaxine mirtazapine
 paracetamol-for-adults ibuprofen-for-adults naproxen paracetamol-for-children ibuprofen-for-children
 colchicine prednisolone-tablets-and-liquid
 tamsulosin
 amlodipine losartan enalapril indapamide furosemide
 atorvastatin
 metformin
 levothyroxine
 ferrous-sulfate ferrous-fumarate hydroxocobalamin
 amoxicillin cefalexin clarithromycin azithromycin
 nitrofurantoin fosfomycin
 aciclovir valaciclovir
 oseltamivir
 fluconazole
 cetirizine loratadine budesonide-nasal
 salbutamol-inhaler budesonide-inhalers tiotropium
 omeprazole famotidine antacids hp-quadruple
 macrogol lactulose
 ors
 hydrocortisone-for-skin mometasone-for-skin calamine
 clotrimazole terbinafine
 sulfur-ointment
 diclofenac
 triamcinolone-oral chlorhexidine
 levofloxacin-eye tobramycin-eye olopatadine-eye
 bicarbonate-ear`.split(/\s+/);
const shelfRank=d=>d.group*1000+(shelfOrder.indexOf(d.id)+1||999);
const controlled={diazepam:'第二类精神药品',lorazepam:'第二类精神药品',zopiclone:'第二类精神药品',methylphenidate:'第一类精神药品'};
const saleOf=id=>otcDrugs.has(id)?'非处方药':'处方药';
const saleTag=(d,brief)=>`<span class="sale ${d.sale==='处方药'?'rx':'otc'}">${d.sale==='处方药'?'处方药':brief?'OTC':'OTC 非处方药'}</span>`;
const drugs = [
 // Group, NHS page, generic name, international name, class, use, guidance, caution
 [0,'sertraline','舍曲林','Sertraline','SSRI','抑郁症、强迫症、惊恐障碍等。','疗效需要时间。初期可能恶心、腹泻或睡眠改变，记录症状并按约复诊。','主动了解情绪变化和自伤想法。出现自伤风险应立即求助。不可骤停。'],
 [0,'fluoxetine','氟西汀','Fluoxetine','SSRI','抑郁症、强迫症等。','头痛、恶心或睡眠不佳可能在治疗早期出现，持续不适应联系医生。','换药时须向医生说明近期用药，尤其是单胺氧化酶抑制剂。不可自行叠加抗抑郁药。会减弱他莫昔芬的作用。'],
 [0,'escitalopram','艾司西酞普兰','Escitalopram','SSRI','抑郁症、广泛性焦虑障碍等。','通常需要数周才能感到改善。初期可能恶心，按约复诊评估焦虑、睡眠和情绪。','有心律问题或正在使用其他精神科药物时需告知医生。不要突然停药。'],
 [0,'mirtazapine','米氮平','Mirtazapine','四环类抗抑郁药','抑郁症。可能引起嗜睡。','随访睡眠、食欲和体重。困倦时不要驾驶或操作机械。','出现不明原因的高热、咽痛或口腔溃疡，应尽快就医排查血细胞异常。'],
 [0,'venlafaxine','文拉法辛','Venlafaxine','SNRI','抑郁症和部分焦虑障碍。','可有头晕、恶心或出汗。随访时核对血压、疗效和是否漏服。','可使血压升高，血压没控制好时先不用。突然停用或漏服可能出现眩晕、触电感等。联系处方医生，不要自行加倍补服。'],
 [1,'diazepam','地西泮','Diazepam','苯二氮卓类','严重焦虑的短期治疗，也用于某些肌痉挛和惊厥。','可引起嗜睡和反应变慢，需评估依赖风险和计划用药期限。','避免饮酒。与阿片类等同用有严重镇静风险。规律使用后突然停药可引起戒断。'],
 [1,'lorazepam','劳拉西泮','Lorazepam','苯二氮卓类','重度焦虑及相关睡眠困难的短期治疗。','警惕困倦、协调变差和跌倒风险。定期评估是否仍需治疗。','可能产生依赖。避免饮酒，禁止自行叠加镇静药。若呼吸减慢或难以唤醒，立即呼救。'],
 [1,'zopiclone','佐匹克隆','Zopiclone','非苯二氮卓类催眠药','严重失眠的短期治疗，需先评估诱因。','可能口苦、次日警觉性下降。用后至少 12 小时不驾驶，仍困倦时继续避免驾驶。','可产生依赖。不可与酒精同用，有呼吸抑制或难以唤醒的危险。'],
 [2,'lithium','碳酸锂','Lithium carbonate','锂盐','双相障碍等，需由专科制定方案。','监测血锂、肾功能和甲状腺功能。维持稳定的饮水和盐摄入，腹泻、脱水时及时求助。','布洛芬等可能影响血锂。若出现粗大震颤、呕吐、走路不稳或意识混乱，警惕中毒，立即急诊。'],
 [2,'lamotrigine','拉莫三嗪','Lamotrigine','抗癫痫药 / 心境稳定剂','癫痫及双相障碍维持治疗。','可能头晕或出现皮疹。需按专科计划调整，中断后先咨询医生再恢复。','新发皮疹应立即联系医生评估。出现水疱、脱皮、黏膜损伤或伴发热时立即急诊。'],
 [3,'quetiapine','喹硫平','Quetiapine','第二代抗精神病药','精神分裂症、双相障碍等。','可能嗜睡、起身头晕或便秘。复诊时关注体重、血糖和血脂。','不可自行用来助眠。出现严重皮疹或高热伴肌肉僵硬、意识改变时立即急诊。'],
 [3,'risperidone','利培酮','Risperidone','第二代抗精神病药','精神分裂症、躁狂发作等。','关注体重、嗜睡、震颤、肌肉僵硬及月经或泌乳异常。','面部、舌头或肢体出现不可控动作时应尽快就医评估。不可自行调整。'],
 [3,'olanzapine','奥氮平','Olanzapine','第二代抗精神病药','精神分裂症、双相障碍等。','食欲和体重可能增加。定期复查体重、血压、血糖及血脂。','明显口渴、多尿、异常疲劳时需尽快就医检查血糖。不要因体重变化自行停药。'],
 [3,'aripiprazole','阿立哌唑','Aripiprazole','第二代抗精神病药','精神分裂症及双相障碍躁狂发作等。','可能出现坐立不安、睡眠变化或嗜睡。告知医生症状与用药的时间关系。','出现异常强烈的冲动行为应及时联系医生。高热伴僵硬或意识改变时立即急诊。'],
 [4,'methylphenidate','哌甲酯','Methylphenidate','中枢兴奋剂','注意缺陷多动障碍（ADHD），由专科评估启动。','跟踪血压、心率、睡眠、食欲与体重。不同释放剂型的用法有差异。','妥善保管，不与他人分享，不自行改换剂型或加量。新发胸痛应立即急诊。'],
 [5,'paracetamol-for-adults','对乙酰氨基酚','Paracetamol / Acetaminophen','解热镇痛药','发热伴不适、头痛等轻中度疼痛。','核对所有复方感冒药成分，避免重复摄入同一成分。肝病患者先咨询医生。','过量有严重肝损伤风险。怀疑过量时，即使感觉正常也应立即就医。'],
 [5,'ibuprofen-for-adults','布洛芬','Ibuprofen','非甾体抗炎药','短期缓解疼痛、炎症或发热不适，不能治疗病毒感染。','先查溃疡史、肝肾功能、哮喘及妊娠情况。服锂盐或抗凝药者先评估相互作用。避免叠加同类药。','对布洛芬过敏、曾因阿司匹林或同类药诱发喘息、活动性消化性溃疡或出血时禁用。孕期避免自行使用。呕血、黑便立即急诊。具体禁忌以所用制剂说明书为准。'],
 [5,'cetirizine','西替利嗪','Cetirizine','第二代抗组胺药','过敏性鼻炎、荨麻疹等。','观察喷嚏、流涕和眼痒是否缓解。仍可能出现嗜睡、口干。','困倦时避免骑车、驾驶和操作机械。出现呼吸困难或舌咽部肿胀时立即呼救。'],
 [5,'omeprazole','奥美拉唑','Omeprazole','质子泵抑制剂','胃食管反流相关烧心、消化性溃疡等。','可能出现头痛或胃肠不适。定期复核疗程，合用氯吡格雷需告知医生。','吞咽困难、体重异常下降需尽快评估。呕血、黑便或压榨样胸痛需急诊处理。'],
 [5,'amlodipine','氨氯地平','Amlodipine','钙通道阻滞剂','高血压及部分心绞痛的长期管理。','记录家庭血压，关注头晕、头痛、踝部水肿和治疗依从性。','血压控制良好时仍需遵循治疗方案。新发或加重的胸痛应立即急诊。'],
 [5,'metformin','二甲双胍','Metformin','双胍类降糖药','2 型糖尿病等。','常见胃肠不适。按医嘱随餐服用，开始用药前先查肾功能（eGFR），之后定期复查，必要时检查维生素 B12。','严重呕吐、腹泻或脱水时应立即咨询医疗人员，核对患病期间的用药计划。'],
 [5,'amoxicillin','阿莫西林','Amoxicillin','青霉素类抗菌药','特定敏感细菌感染。对普通病毒性感冒无效。','明确青霉素过敏者禁用。严格按处方完成疗程，不分享、囤积或自行使用剩药。','可能腹泻、恶心。突发唇舌肿胀或呼吸困难应立即呼救，严重或血性腹泻需及时就医。'],
 [5,'ferrous-sulfate','硫酸亚铁','Ferrous sulfate','口服铁剂','缺铁性贫血的治疗与预防。','空腹吸收较好，胃不舒服可随餐。茶、咖啡、奶制品间隔约 2 小时。多数人 3–4 周后感觉好转。','可有恶心、便秘、腹泻。补铁的同时要查明失铁原因。'],
 [5,'furosemide','呋塞米','Furosemide','袢利尿剂','心力衰竭等引起的水肿，有时用于高血压。','通常早晨服用。每天称体重，随访血压、肾功能和电解质。','可有头晕、口渴。呕吐、腹泻或发热时容易脱水，尽快联系医生。与布洛芬等止痛药合用需谨慎。'],
 [5,'diclofenac','双氯芬酸凝胶','Diclofenac gel','外用非甾体抗炎药','膝、手等关节和软组织疼痛，涂在疼痛部位。','每天 2–4 次，每次约樱桃大小，涂完洗手。按最小有效量短期使用。','24 小时内不超过 4 次，不涂在破损皮肤上。对阿司匹林或同类药过敏者先咨询医生。'],
 [5,'aciclovir','阿昔洛韦','Aciclovir','抗病毒药','带状疱疹、单纯疱疹和水痘。','带状疱疹在出疹 3 天内开始效果更好。多喝水，按疗程用完。','肾功能不好时要调整方案。出现少尿、腰痛或意识混乱立即就医。'],
 [5,'hydrocortisone-for-skin','氢化可的松乳膏','Hydrocortisone (skin)','弱效外用激素','湿疹、接触性皮炎和蚊虫叮咬后的瘙痒。','薄涂在发炎处，和保湿剂错开时间。短期使用，症状控制后减停。','真菌等感染的皮肤单用会加重。面部和幼儿使用先问医生。'],
 [5,'clotrimazole','克霉唑','Clotrimazole','外用抗真菌药','皮肤乳膏用于体癣、足癣。阴道片、阴道栓等用于外阴阴道念珠菌病。','皮肤乳膏涂在患处，皮损消退后按说明继续涂一段时间。阴道制剂按说明放入阴道，只涂外阴不能代替。妊娠期经医生确认后使用，疗程一般 7 天。','皮肤乳膏不能放入阴道。油性制剂可能使避孕套变脆。反复发作或持续不好时先就诊。'],
 [5,'colchicine','秋水仙碱','Colchicine','痛风急性期用药','痛风急性发作，也可短期预防发作。','越早开始越好，按处方小剂量使用。先核对肝肾功能和合用药。','过量有致命危险。出现呕吐、腹泻时停药并联系医生。与克拉霉素等合用风险升高。'],
 [5,'nitrofurantoin','呋喃妥因','Nitrofurantoin','尿路抗菌药','下尿路感染。','随餐服用，尿色变深黄或棕色属常见现象。48 小时不见好转要复诊。','肾功能明显减退者不宜使用，葡萄糖-6-磷酸脱氢酶缺乏者禁用。发热、腰痛提示感染上行，它不适用。出现气促、咳嗽立即就医。'],
 [5,'clarithromycin','克拉霉素','Clarithromycin','大环内酯类抗菌药','青霉素过敏者的咽部、胸部和皮肤细菌感染。','按疗程用完。可有恶心、口苦，核对正在吃的其他药。','与部分他汀、秋水仙碱等有严重相互作用。有心律问题先告诉医生。'],
 [5,'salbutamol-inhaler','沙丁胺醇吸入剂','Salbutamol inhaler','短效支气管舒张剂','缓解哮喘的喘息和气促。','儿童配合储雾罐使用。教会家长吸入方法，随身携带。','每周用到 3 次以上说明控制不佳，要复诊。用后仍喘、说不出整句话，立即呼叫 120。'],
 [5,'paracetamol-for-children','儿童对乙酰氨基酚','Paracetamol for children','儿童解热镇痛药','儿童发热不适和疼痛。','按年龄和体重选对剂型与剂量，用配套量具。两次之间至少间隔 4 小时。','核对其他感冒药是否含同一成分。怀疑过量时，即使看着没事也立即就医。'],
 [6,'losartan','氯沙坦','Losartan','血管紧张素受体阻滞剂（ARB）','高血压，也用于服普利类后干咳的人。','用药前和开始后 1 到 2 周查肾功能和血钾，记录家庭血压。','孕期禁用。严重呕吐、腹泻或脱水时先联系医生。嘴唇、舌头肿胀立即呼叫 120。'],
 [6,'enalapril','依那普利','Enalapril','血管紧张素转换酶抑制剂（ACEI）','高血压和心力衰竭。','用药前和开始后 1 到 2 周查肾功能和血钾。','可引起持续干咳，出现后联系医生换药。孕期禁用。嘴唇、舌头或脸部肿胀立即呼叫 120。'],
 [6,'indapamide','吲达帕胺','Indapamide','噻嗪样利尿剂','高血压。','通常早晨服用。定期查血钾、血钠、肾功能和尿酸。','可引起低血钾和低血钠，也可能诱发痛风，有痛风者不宜使用。乏力、抽筋、心慌时及时检查。'],
 [6,'atorvastatin','阿托伐他汀','Atorvastatin','他汀类降脂药','高胆固醇血症，预防心梗和卒中。','用药前查血脂和肝功能，用药后按约复查。','不明原因的肌肉酸痛无力或尿色变深，停药并尽快就医。与克拉霉素等合用风险升高。孕期禁用。'],
 [6,'levothyroxine','左甲状腺素','Levothyroxine','甲状腺激素','甲状腺功能减退的替代治疗。','早饭前空腹服，和铁剂、钙片间隔约 4 小时。用药后 6 到 8 周复查 TSH。','老人和冠心病患者从更小剂量开始。心慌、胸痛、手抖可能是剂量偏大，尽快复诊。'],
 [6,'hydroxocobalamin','维生素 B12 注射剂','Vitamin B12 injection','维生素','维生素 B12 缺乏引起的贫血和神经损害。','有手脚麻木、走路不稳时优先注射，之后按计划维持。同时查明缺乏的原因。','治疗初期可能血钾下降。注射后出现皮疹、气促立即处理。'],
 [6,'ferrous-fumarate','富马酸亚铁','Ferrous fumarate','口服铁剂','缺铁性贫血的治疗与预防。','和硫酸亚铁任选一种，不叠加。茶、咖啡、奶制品间隔约 2 小时。','可有恶心、便秘、黑色大便。铁剂过量对儿童很危险，放在孩子够不到的地方。'],
 [7,'cefalexin','头孢氨苄','Cefalexin','头孢菌素类抗菌药','链球菌咽部感染、皮肤感染等。','按疗程用完，核对过敏史和肾功能。','对头孢过敏或曾因青霉素发生严重过敏者禁用。呼吸困难、唇舌肿胀立即呼救。'],
 [7,'azithromycin','阿奇霉素','Azithromycin','大环内酯类抗菌药','青霉素过敏者的部分呼吸道细菌感染。','疗程较短，按处方完成。国内链球菌耐药较多，两三天不见好要复诊。','有心律问题或正在用影响心律的药时先告诉医生。严重腹泻及时就医。'],
 [7,'fosfomycin','磷霉素氨丁三醇散','Fosfomycin trometamol','尿路抗菌药','女性单纯性下尿路感染，单次口服。','空腹或睡前排尿后，用水冲开一次服完。两三天不见好要复诊，留尿培养。','可有腹泻。发热、腰痛提示感染上行，它不适用。','https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4904571/'],
 [7,'fluconazole','氟康唑','Fluconazole','口服抗真菌药','外阴阴道念珠菌病等，可单次口服。','用药前确认没有怀孕，核对合用药。','孕期避免使用。与部分他汀、抗凝药、降糖药有相互作用。皮疹或皮肤发黄及时就医。'],
 [7,'oseltamivir','奥司他韦','Oseltamivir','抗流感病毒药','流行性感冒，起病 48 小时内开始效果较好。','老人、孕妇和慢性病患者更要尽早用。随餐服用可减轻恶心。','对普通感冒无效。肾功能差时要调整方案。出现行为异常或意识混乱立即就医。','https://www.nhs.uk/conditions/flu/treatment/'],
 [7,'valaciclovir','伐昔洛韦','Valaciclovir','抗病毒药','带状疱疹、单纯疱疹。','出疹 3 天内开始效果更好，每天服药次数比阿昔洛韦少。多喝水。','肾功能不好时要调整方案。出现少尿、腰痛或意识混乱立即就医。','https://www.nhs.uk/conditions/shingles/'],
 [8,'loratadine','氯雷他定','Loratadine','第二代抗组胺药','过敏性鼻炎、荨麻疹等。','每天一次，较少引起困倦。和西替利嗪不叠加。','少数人仍会犯困。出现呼吸困难或舌咽部肿胀时立即呼救。'],
 [8,'budesonide-nasal','布地奈德鼻喷雾剂','Budesonide nasal spray','鼻用激素','过敏性鼻炎，鼻塞明显时尤其合适。','喷头朝外侧鼻翼，不对着鼻中隔。每天用，几天到两周效果才明显。','可有鼻干、鼻出血。鼻部感染或刚做过手术先咨询医生。','https://www.nhs.uk/conditions/allergic-rhinitis/'],
 [8,'budesonide-inhalers','布地奈德吸入剂','Budesonide inhaler','吸入激素','哮喘的长期控制。','每天规律吸入，没有症状也不停。用完漱口。儿童配合储雾罐，随访身高。','不能用来缓解急性发作，缓解药要另外随身带。可有声音嘶哑、口腔念珠菌感染。'],
 [8,'tiotropium','噻托溴铵吸入剂','Tiotropium inhaler','长效支气管舒张剂','慢性阻塞性肺疾病的长期维持治疗。','每天一次，教会吸入方法，复诊时检查手法。','不能用来缓解急性发作。前列腺增生排尿困难或闭角型青光眼患者慎用。可有口干。'],
 [9,'famotidine','法莫替丁','Famotidine','H2 受体拮抗剂','烧心、反酸等胃酸过多的不适。','睡前服对夜间反酸有帮助。症状反复要复诊，不长期自行服用。','肾功能不好时要减量。吞咽困难、消瘦、黑便或呕血及时就医。','https://www.nhs.uk/conditions/heartburn-and-acid-reflux/'],
 [9,'antacids','铝碳酸镁','Hydrotalcite','抗酸药','偶尔烧心、反酸，起效快。','饭后 1 到 2 小时或不舒服时嚼服，和其他药间隔 2 小时。','只缓解症状。肾功能不好的人不宜长期使用。'],
 [9,'hp-quadruple','铋剂四联方案','Bismuth quadruple therapy','幽门螺杆菌根除方案','幽门螺杆菌阳性者。由质子泵抑制剂、铋剂和两种抗菌药组成，一般 14 天。','先核对青霉素过敏和抗菌药使用史。四种药都要吃满疗程，停药至少 4 周后复查呼气试验。','常用方案含阿莫西林，青霉素过敏者不能用。大便变黑多由铋剂引起，但柏油样便、头晕或呕血要立即就医。服药期间不饮酒。'],
 [9,'macrogol','聚乙二醇','Macrogol','渗透性缓泻药','功能性便秘。','用水冲开服，一到三天起效。配合多喝水和蔬菜水果。','剧烈腹痛、呕吐或停止排气时不用，立即就医。'],
 [9,'lactulose','乳果糖','Lactulose','渗透性缓泻药','功能性便秘。','两三天起效，多喝水。开始几天可能胀气。','半乳糖血症和肠梗阻者禁用。糖尿病患者先咨询医生。'],
 [9,'ors','口服补液盐','Oral rehydration salts','补液','腹泻、呕吐或大量出汗后的轻中度脱水。','按说明用足量的水冲开，小口多次喝。不加糖，不用饮料冲。','意识不清、一直呕吐或几乎没有尿时不能只靠口服，立即就医。'],
 [10,'mometasone-for-skin','糠酸莫米松乳膏','Mometasone (skin)','中强效外用激素','湿疹、皮炎，手部等皮肤较厚处。','每天一次薄涂，短期使用，和保湿剂错开时间。','真菌等感染的皮肤不用。面部、皮肤皱褶处和幼儿使用先问医生。'],
 [10,'terbinafine','特比萘芬乳膏','Terbinafine cream','外用抗真菌药','体癣、股癣和足癣。','涂到皮损外缘以外，疗程通常一到两周。保持干爽，毛巾分开。','只供外用，避开眼睛。两周不见好复诊。'],
 [10,'calamine','炉甘石洗剂','Calamine lotion','外用止痒药','没有破溃的瘙痒性皮疹。','用前摇匀，涂在痒处，干后可再涂。','有破溃、渗液处不用。皮肤太干时配合保湿剂。'],
 [10,'sulfur-ointment','硫软膏','Sulfur ointment','外用杀疥药','疥疮。','洗澡后从脖子以下涂遍全身，每晚一次，按说明连用数天，最后更换并高温洗涤衣物床单。同住的人一起治。','可有刺激和异味，避开眼睛和黏膜。治好后仍可能痒几周，不要一直加涂。','https://www.nhs.uk/conditions/scabies/'],
 [10,'triamcinolone-oral','曲安奈德口腔软膏','Triamcinolone oral paste','口腔局部激素','口腔溃疡。','饭后或睡前擦干患处，薄薄盖上一层，不揉搓。','口腔有真菌、疱疹感染时不用。溃疡超过 3 周不愈要检查。','https://www.nhs.uk/conditions/mouth-ulcers/'],
 [10,'chlorhexidine','氯己定含漱液','Chlorhexidine mouthwash','口腔消毒剂','口腔溃疡和牙龈炎的辅助护理。','刷牙后隔一段时间再含漱，含后吐掉，不吞咽。','用久了牙齿可能着色、味觉改变。出现皮疹、喘憋立即停用并呼救。'],
 [10,'levofloxacin-eye','左氧氟沙星滴眼液','Levofloxacin eye drops','抗菌滴眼液','较重或迁延的细菌性结膜炎。','瓶口不碰眼睛，每人单独用一瓶。擦净分泌物后再滴。','戴隐形眼镜者先摘下，好了再戴。眼痛、怕光或视力下降立即看眼科。','https://www.nhs.uk/conditions/conjunctivitis/'],
 [10,'tobramycin-eye','妥布霉素滴眼液','Tobramycin eye drops','抗菌滴眼液','较重或迁延的细菌性结膜炎。','瓶口不碰眼睛，两种滴眼液间隔 5 分钟以上。按疗程用，不长期滴。','对氨基糖苷类过敏者禁用。眼痛、怕光或视力下降立即看眼科。','https://www.nhs.uk/conditions/conjunctivitis/'],
 [10,'olopatadine-eye','奥洛他定滴眼液','Olopatadine eye drops','抗过敏滴眼液','过敏性结膜炎的眼痒。','每天两次，配合冷敷，少揉眼。','滴后 10 分钟再戴隐形眼镜。眼痛或视力下降立即看眼科。','https://www.nhs.uk/conditions/conjunctivitis/'],
 [10,'bicarbonate-ear','碳酸氢钠滴耳液','Sodium bicarbonate ear drops','软化耵聍','耵聍栓塞，取出前软化。','侧躺滴入，停几分钟再起身，连用几天后复诊取出。','鼓膜穿孔、耳痛或流脓时不用。滴后更闷是耵聍泡胀，属常见现象。','https://www.nhs.uk/conditions/earwax-build-up/'],
 [5,'naproxen','萘普生','Naproxen','非甾体抗炎药','痛经、扭伤和关节疼痛等。','随餐服用，作用时间比布洛芬长。先查溃疡史、哮喘史和肾功能，不和布洛芬叠加。','活动性溃疡或出血、曾因同类药诱发喘息者禁用。孕期避免自行使用。呕血、黑便立即急诊。'],
 [5,'ibuprofen-for-children','儿童布洛芬','Ibuprofen for children','儿童解热镇痛药','儿童发热不适和疼痛。','按体重选剂量，用配套量具，两次间隔 6 小时以上。不常规和对乙酰氨基酚交替用。','水痘、脱水或因同类药喘息过的孩子不用。3 个月以下发热直接就医。'],
 [5,'prednisolone-tablets-and-liquid','泼尼松龙','Prednisolone','口服激素','痛风急性发作等炎症，不能用消炎止痛药时可短程使用。','早晨随餐服。短程用几天，先核对血糖、血压和感染情况。','可升高血糖和血压，影响睡眠和情绪。长期使用者不能突然停药。'],
 [5,'tamsulosin','坦索罗辛','Tamsulosin','α 受体阻滞剂','前列腺增生引起的排尿困难。','每天一次，固定在同一餐后服。几天到几周见效，复查残余尿。','可引起起身头晕，和降压药合用更明显。会增加白内障手术的风险，准备手术的先不新开。']
].map(([group,id,cn,en,type,use,guide,risk,url]) => ({
  group:shelfOf[id]??group,id,cn,en,type,use,guide,risk,sale:saleOf(id),
  url:url??(['tiotropium','hp-quadruple','ors','calamine'].includes(id)?'':'https://www.nhs.uk/medicines/'+id+'/')
}));
const medicine = id => drugs.find(d => d.id === id);
const references = [
  ['NHS · 传染性单核细胞增多症','https://www.nhs.uk/conditions/glandular-fever/'],
  ['NHS · 川崎病','https://www.nhs.uk/conditions/kawasaki-disease/'],
  ['NHS · 疥疮','https://www.nhs.uk/conditions/scabies/'],
  ['CUH · 儿童肠套叠','https://www.cuh.nhs.uk/patient-information/intussusception-in-children/'],
  ['NICE QS10 · 慢阻肺诊断','https://www.nice.org.uk/guidance/qs10/chapter/quality-statement-1-diagnosis'],
  ['SPS · 大环内酯类与他汀的相互作用','https://sps.nhs.uk/articles/managing-interactions-between-macrolides-and-statins/'],
  ['GOV.UK · 呋喃妥因与肾功能','https://www.gov.uk/drug-safety-update/nitrofurantoin-now-contraindicated-in-most-patients-with-an-estimated-glomerular-filtration-rate-egfr-of-less-than-45-ml-min-1-73m2'],
 ['国家卫健委 · 精神障碍诊疗规范（2020 年版）','https://www.nhc.gov.cn/cms-search/downFiles/9944cdd142574ea59c541d552fe345a9.pdf'],
 ['PHQ-9 条目与计分 · 深圳地方标准附录','https://wjw.sz.gov.cn/attachment/1/1411/1411275/11132170.pdf#page=21'],
 ['GAD-7 计分参考 · 北京养老机构心理咨询服务规范附录 C','https://bzh.scjgj.beijing.gov.cn/bzh/apifile/file/2021/20210325/8e1683a1-abbc-4224-b626-b1be39482ec9.PDF#page=10'],
 ['国家药监局 · 药品说明书（含精氨酸布洛芬片）','https://www.nmpa.gov.cn/directory/web/nmpa/images/1672728602691034318.pdf#page=35'],
 ['血压测量与急症警报 · 云南省疾控局','https://ynsjkj.yn.gov.cn/html/2026/jikongkepu_0829/3145.html'],
 ['急性髓系白血病检查 · NHS','https://www.nhs.uk/conditions/acute-myeloid-leukaemia/diagnosis/'],
 ['幻觉与就医评估 · NHS','https://www.nhs.uk/conditions/hallucinations/'],
 ['谵妄评估 · NICE CG103','https://www.nice.org.uk/guidance/cg103/chapter/recommendations'],
 ['孕期用药 · NHS','https://www.nhs.uk/pregnancy/keeping-well/medicines/'],
 ['扁桃体炎 · NHS','https://www.nhs.uk/conditions/tonsillitis/'],
 ['鼻窦炎 · NHS','https://www.nhs.uk/conditions/sinusitis-sinus-infection/'],
 ['肺炎 · NHS','https://www.nhs.uk/conditions/pneumonia/'],
 ['睡眠呼吸暂停 · NHS','https://www.nhs.uk/conditions/sleep-apnoea/'],
 ['心力衰竭 · NHS','https://www.nhs.uk/conditions/heart-failure/'],
 ['甲状腺功能亢进 · NHS','https://www.nhs.uk/conditions/overactive-thyroid-hyperthyroidism/symptoms/'],
 ['低血糖 · NHS','https://www.nhs.uk/conditions/low-blood-sugar-hypoglycaemia/'],
 ['普通感冒与对症用药 · NHS','https://www.nhs.uk/conditions/common-cold/'],
 ['血常规与参考区间 · MedlinePlus','https://medlineplus.gov/ency/article/003642.htm'],
 ['甲状腺功能检查 · NHS','https://www.gloshospitals.nhs.uk/our-services/services-we-offer/pathology/tests-and-investigations/thyroid-function-tests-tsh-ft4-ft3/'],
 ['生命体征 · MedlinePlus','https://medlineplus.gov/ency/article/002341.htm'],
 ['近期胸痛的评估和诊断 · NICE CG95','https://www.nice.org.uk/guidance/cg95/chapter/recommendations'],
 ['《精神障碍诊疗规范（2020 年版）》 · 国家卫生健康委','https://wjw.hubei.gov.cn/zfxxgk/zc/gkwj/ywh/202112/P020211205750675926680.pdf'],
 ['抗抑郁药与停药反应 · NHS','https://www.nhs.uk/medicines/antidepressants/'],
 ['艾司西酞普兰与心电风险 · MHRA','https://www.gov.uk/drug-safety-update/citalopram-and-escitalopram-qt-interval-prolongation'],
 ['地西泮用药安全警告 · FDA','https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/013263Orig1s095lbl.pdf'],
 ['文拉法辛缓释胶囊说明书 · DailyMed','https://www.dailymed.nlm.nih.gov/dailymed/fda/fdaDrugXsl.cfm?setid=22980b32-cbae-4f37-9fc0-b47221b2c32e&type=display'],
 ['成人抑郁症 · NICE NG222','https://www.nice.org.uk/guidance/ng222/chapter/Recommendations'],
 ['焦虑障碍 · NICE CG113','https://www.nice.org.uk/guidance/cg113'],
 ['双相障碍 · NICE CG185','https://www.nice.org.uk/guidance/cg185/chapter/recommendations'],
 ['锂盐监测 · NHS SPS','https://www.sps.nhs.uk/monitorings/lithium-monitoring/'],
 ['ADHD 的评估与管理 · NICE NG87','https://www.nice.org.uk/guidance/ng87/chapter/recommendations'],
 ['失眠 · NHS','https://www.nhs.uk/conditions/insomnia/'],
 ['普通感冒 · CDC','https://www.cdc.gov/common-cold/treatment/index.html'],
 ['过敏性鼻炎 · NHS','https://www.nhs.uk/conditions/allergic-rhinitis/'],
 ['心脏急症 · NHS','https://www.nhs.uk/conditions/heart-attack/'],
 ['紧张性头痛 · NHS','https://www.nhs.uk/conditions/tension-headaches/'],['口腔溃疡 · NHS','https://www.nhs.uk/conditions/mouth-ulcers/'],['结膜炎 · NHS','https://www.nhs.uk/conditions/conjunctivitis/'],['麦粒肿 · NHS','https://www.nhs.uk/conditions/stye/'],['便秘 · NHS','https://www.nhs.uk/conditions/constipation/'],['流感 · NHS','https://www.nhs.uk/conditions/flu/treatment/'],['耳垢堵塞 · NHS','https://www.nhs.uk/conditions/earwax-build-up/'],
 ['烧心与反流 · NHS','https://www.nhs.uk/conditions/heartburn-and-acid-reflux/'],
 ['成人血细胞分析参考区间 WS/T 405—2012','https://www.chinesestandard.net/PDF/English.aspx/WST405-2012'],
 ['尿素与肌酐参考区间 WS/T 404.5—2015','https://www.caivd-org.cn/webfile/file/20230702/20230702130943154315.pdf'],
 ['甲状腺激素参考区间 WS/T 404.10—2022','https://caivd-org.cn/webfile/file/20230702/20230702131021952195.pdf'],
 ['检验项目参考区间 · 北京大学第三医院','https://puh3.net.cn/__local/E/D0/4E/A9C1CE1112BDB61E946C0686F8A_ECA05209_6A3D5.pdf?e=.pdf'],
 ['中国高血压防治指南（2024 年修订版）要点','https://www.medsci.cn/article/show_article.do?id=e23c83e559a9'],
 ['中国血脂管理指南（2023 年）','https://pmc.ncbi.nlm.nih.gov/articles/PMC10498001'],
 ['家庭血氧监测 · NHS England','https://www.england.nhs.uk/coronavirus/documents/covid-19-standard-operating-procedure-covid-oximetry-home/'],
 ['体位性低血压 · NHS Highland','https://www.rightdecisions.scot.nhs.uk/tam-treatments-and-medicines-nhs-highland/adult-therapeutic-guidelines/geriatric-frailty-multimorbidity/orthostatic-hypotension-guidelines/'],
 ['急性心衰的诊断与评估（2024 年指南）','https://www.medsci.cn/article/show_article.do?id=df4886538120'],
 ['急性心衰的治疗流程（2024 年指南）','https://www.medsci.cn/article/show_article.do?id=e086866560fa'],
 ['骨关节炎管理 · NICE NG226','https://www.nice.org.uk/guidance/ng226/resources/visual-summary-on-the-management-of-osteoarthritis-pdf-11251842157'],
 ['短暂性脑缺血发作 · NHS','https://www.nhs.uk/conditions/transient-ischaemic-attack-tia/'],
 ['急性咽痛评分 · NICE NG84','https://www.nice.org.uk/guidance/NG84/chapter/terms-used-in-the-guideline'],
 ['社区获得性肺炎转诊标准 · GPnotebook','https://gpnotebook.com/pages/respiratory-and-chest-medicine/referral-criteria-from-primary-care-community-acquired-pneumonia?switchLocale=en'],
 ['5-羟色胺综合征 · AAFP','https://www.aafp.org/pubs/afp/issues/2010/0501/p1139.html'],
 ['二甲双胍与维生素 B12 · MHRA','https://www.gov.uk/drug-safety-update/metformin-and-reduced-vitamin-b12-levels-new-advice-for-monitoring-patients-at-risk'],
 ['缺铁性贫血综述','https://pmc.ncbi.nlm.nih.gov/articles/PMC8744124'],
 ['血锂监测 · 利兹教学医院','https://www.leedsth.nhs.uk/services/pathology/tests/lithium/'],
 ['烧烫伤处理 · NHS','https://www.nhs.uk/conditions/burns-and-scalds/treatment/'],
 ['PHQ-9 与 GAD-7 使用说明','https://www.hhs.nd.gov/sites/www/files/documents/BH/BHC/PHQ-9-and-GAD-7.pdf'],
 ['PCL-5 量表 · 美国国家 PTSD 中心','https://www.ptsd.va.gov/professional/assessment/adult-sr/ptsd-checklist.asp'],
 ['酒精使用障碍 · NIAAA','https://www.niaaa.nih.gov/publications/brochures-and-fact-sheets/alcohol-use-disorder-comparison-between-dsm'],
 ['强迫症 · MSD 诊疗手册','https://www.msdmanuals.com/professional/psychiatric-disorders/obsessive-compulsive-and-related-disorders/obsessive-compulsive-disorder-ocd'],
 ['创伤后应激障碍 · MSD 诊疗手册','https://www.msdmanuals.com/professional/psychiatric-disorders/anxiety-and-trauma-and-stressor-related-disorders/posttraumatic-stress-disorder-ptsd'],
 ['广泛性焦虑障碍 · MSD 诊疗手册','https://www.msdmanuals.com/professional/psychiatric-disorders/anxiety-and-trauma-and-stressor-related-disorders/generalized-anxiety-disorder'],
 ['焦虑障碍概述 · MSD 诊疗手册','https://www.msdmanuals.com/professional/psychiatric-disorders/anxiety-and-trauma-and-stressor-related-disorders/overview-of-anxiety-disorders'],
 ['神经性贪食 · MSD 诊疗手册','https://www.msdmanuals.com/professional/psychiatric-disorders/feeding-and-eating-disorders/bulimia-nervosa'],
 ['下尿路感染 · NICE NG109','https://www.nice.org.uk/guidance/ng109'],
 ['急性中耳炎 · NICE NG91','https://www.nice.org.uk/guidance/ng91'],
 ['带状疱疹 · NHS','https://www.nhs.uk/conditions/shingles/'],
 ['痛风 · NHS','https://www.nhs.uk/conditions/gout/'],
 ['手足口病 · NHS','https://www.nhs.uk/conditions/hand-foot-mouth-disease/'],
 ['热性惊厥 · NHS','https://www.nhs.uk/conditions/febrile-seizures/'],
 ['注意缺陷多动障碍的诊断 · CDC','https://www.cdc.gov/adhd/diagnosis/index.html'],
 ['儿童血细胞分析参考区间 WS/T 779—2021','https://caivd-org.cn/webfile/file/20230702/20230702130230503050.pdf']
];

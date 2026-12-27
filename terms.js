// 术语着色：面板和病历里的医学名词统一换成 .term 的颜色。按钮、标题、表格和量表原文不动。
const termWords=[
 ...diagnoses.map(n=>n.replace(/^疑似|（.*/g,'')),...drugs.map(d=>d.cn),...dsmGuide.slice(1).flatMap(g=>g[2].map(r=>r[0])),
 ...labCatalog.map(l=>l[1]).filter(n=>!/部位|心电图/.test(n)),
 ...`主诉 既往史 家族史 病程 自知力 被害妄想 关系妄想 夸大妄想 妄想 幻觉 幻听 幻视 言语紊乱 行为紊乱 紧张症 阴性症状 情感平淡 意志减退 思维奔逸 强迫观念 强迫行为 闯入性记忆 解离 惊跳反应 过度警觉 回避行为 躁狂 轻躁狂 躁狂发作 轻躁狂发作 心境发作 抑郁发作 重性抑郁发作 心境发作（抑郁或躁狂） 活动期症状 活动期 残留期 前驱期 精神病性症状 精神病性特征 易激惹 混合特征 快速循环型 抵消行为 命令性幻听 物质影响 恶劣心境 逐级暴露 心境障碍 心境障碍（抑郁或双相） 轻躁狂症状 抑郁症状 孤独症谱系 暴食障碍 甲状腺功能减退 惊恐发作 戒断 耐受 渴求 震颤谵妄 自杀想法 自伤 暴食 补偿行为 体像 物质使用
 脓性渗出 扁桃体渗出 颈前淋巴结 颌下淋巴结 淋巴结 鼻黏膜 结膜 睑结膜 角膜 眼睑 睑缘 睫毛 瞳孔 对光反应 鼓膜 外耳道 耵聍 音叉 骨导 气导 荧光素染色 牙釉质 腮腺 黏膜 水疱 风团 脓疱 丘疹 红斑 鳞屑 菌丝 孢子 皮屑镜检 真菌镜检
 啰音 哮鸣音 呼吸音 实变 肺底 平卧困难 反跳痛 压痛 叩击痛 肌紧张 肠鸣音 粪块 脱水 黑便 便血 水样便 压榨样胸痛 压榨感 放射痛 冷汗 反酸 烧心 警报症状 警报信号 水肿 心悸 胸闷 气促 发绀 窦性心律 窦性心动过速 窦性心动过缓 T波低平 ST段抬高 ST段
 喉鸣 犬吠样咳嗽 肾绞痛 宫颈举痛 提睾反射 静坐不能 铅管样强直 紫癜 瘀点
 肌力 肌强直 反射亢进 踝阵挛 阵挛 共济失调 震颤 粗大震颤 局灶神经缺损 神经系统症状 颈软 颈部抵抗 直腿抬高试验 屈腕试验 会阴麻木 鞍区麻木 尿潴留 残余尿 骨性压痛点 跖趾关节 渥太华踝关节规则 Centor评分
 白细胞 中性粒细胞 淋巴细胞 嗜酸性粒细胞 红细胞 血红蛋白 平均红细胞体积 血小板 C反应蛋白 肌酐 尿素 eGFR 电解质 血钾 低钾 血钠 血锂 转氨酶 谷丙转氨酶 谷草转氨酶 谷氨酰转肽酶 胆红素 糖化血红蛋白 空腹血糖 随机血糖 低密度脂蛋白 甘油三酯 总胆固醇 铁蛋白 血尿酸 尿酸 TSH FT4 链球菌抗原 抗原检测 药物筛查 亚硝酸盐 血氧饱和度 血氧 收缩压 舒张压 体位性低血压 峰流速 BMI
 抗生素 抗菌药 抗病毒药 抗组胺药 非甾体抗炎药 大环内酯类 青霉素过敏 青霉素 激素 缓泻药 聚乙二醇 口服补液盐 口服补液 奥司他韦 抗菌滴眼液 降压药 抗抑郁药 抗精神病药 心境稳定剂 助眠药 镇静药 兴奋剂 SSRI SNRI 苯二氮卓类 认知行为治疗 暴露与反应预防 创伤聚焦的心理治疗 心理治疗 支持性会谈 停药反应 呼吸抑制 异位妊娠 自限性`.split(/\s+/)
].filter(w=>w.length>1);
// 日常也这么说的词不标。
const plainWords=new Set(['失眠','激素','水肿']);
const termRule=new RegExp([...new Set(termWords)].filter(w=>!plainWords.has(w)).sort((a,b)=>b.length-a.length).map(w=>w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|'),'g');
const termSkip='.word>b,button:not(.entry):not(.dsm-check button),h1,h2,h3,h4,table,nav,a,input,textarea,label,.term,.panel-top,.foot,.town-strip,.sheet-list,.scale-key,.sheet-source,.chip,.vitals,.type-line,small,dt';
function paintTerms(root){
  const walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),found=[];
  while(walk.nextNode()){
    const t=walk.currentNode;termRule.lastIndex=0;
    if(t.data.length>1&&termRule.test(t.data)&&!t.parentElement.closest(termSkip))found.push(t);
  }
  for(const t of found){
    const box=document.createDocumentFragment();let at=0;
    for(const m of t.data.matchAll(termRule)){
      box.append(t.data.slice(at,m.index));
      const s=document.createElement('span');s.className='term';s.textContent=m[0];box.append(s);at=m.index+m[0].length;
    }
    box.append(t.data.slice(at));t.replaceWith(box);
  }
}
for(const id of ['modal','clipboard']){
  const root=document.getElementById(id),see=new MutationObserver(()=>{paintTerms(root);see.takeRecords();});
  see.observe(root,{childList:true,subtree:true});
}

// 画像会眨眼、说话时会张嘴。每张底图配两张透明补丁，叠上去就是闭眼和张嘴，位置和底图对齐。
const faceLayers={
 田晓禾:['assets/face/blink-tianxiaohe.webp','assets/face/talk-tianxiaohe.webp'],田晓禾短袖:['assets/face/blink-tianxiaohe-short.webp','assets/face/talk-tianxiaohe-short.webp'],妈妈:['assets/face/blink-songyulan.webp','assets/face/talk-songyulan.webp'],梁静怡:['assets/face/blink-liangjingyi.webp','assets/face/talk-liangjingyi.webp'],
 何晓梅:['assets/face/blink-hexiaomei.webp','assets/face/talk-hexiaomei.webp'],何晓梅笑:['assets/face/blink-hexiaomei-smile.webp','assets/face/talk-hexiaomei-smile.webp'],陈映秋:['assets/face/blink-chenyingqiu.webp','assets/face/talk-chenyingqiu.webp'],赵立:['assets/face/blink-zhaoli.webp','assets/face/talk-zhaoli.webp'],罗春燕:['assets/face/blink-luochunyan.webp','assets/face/talk-luochunyan.webp'],老宋:['assets/face/blink-songshu.webp','assets/face/talk-songshu.webp'],menXu:['assets/face/blink-patients-men-xu.webp','assets/face/talk-patients-men-xu.webp'],
 kidsA:['assets/face/blink-patients-kids-a.webp','assets/face/talk-patients-kids-a.webp'],
 kidsB:['assets/face/blink-patients-kids-b.webp','assets/face/talk-patients-kids-b.webp'],
 kidsC:['assets/face/blink-patients-kids-c.webp','assets/face/talk-patients-kids-c.webp'],
 kidsD:['assets/face/blink-patients-kids-d.webp','assets/face/talk-patients-kids-d.webp'],
 people0:['assets/face/blink-people0.webp','assets/face/talk-people0.webp'],people1:['assets/face/blink-people1.webp','assets/face/talk-people1.webp'],people2:['assets/face/blink-people2.webp','assets/face/talk-people2.webp'],
 young:['assets/face/blink-faces-young.webp','assets/face/talk-faces-young.webp'],middle:['assets/face/blink-faces-middle.webp','assets/face/talk-faces-middle.webp'],elder:['assets/face/blink-faces-elder.webp','assets/face/talk-faces-elder.webp'],child:['assets/face/blink-faces-child.webp','assets/face/talk-faces-child.webp'],
 sheet0:['assets/face/blink-neighbours0.webp','assets/face/talk-neighbours0.webp'],sheet1:['assets/face/blink-neighbours1.webp','assets/face/talk-neighbours1.webp'],zhao:['assets/face/blink-zhao.webp','assets/face/talk-zhao.webp'],
 周岚:['assets/face/blink-zhoulan.webp','assets/face/talk-zhoulan.webp'],何敏:['assets/face/blink-hemin.webp','assets/face/talk-hemin.webp'],孟秀芝:['assets/face/blink-mengxiuzhi.webp','assets/face/talk-mengxiuzhi.webp'],钱广发:['assets/face/blink-qianguangfa.webp','assets/face/talk-qianguangfa.webp'],赵建平:['assets/face/blink-zhaojianping.webp','assets/face/talk-zhaojianping.webp'],宋老板:['assets/face/blink-laosong.webp','assets/face/talk-laosong.webp'],沈奶奶:['assets/face/blink-shennainai.webp','assets/face/talk-shennainai.webp'],唐师傅:['assets/face/blink-tangshifu.webp','assets/face/talk-tangshifu.webp'],乐乐妈妈:['assets/face/blink-leleandmom.webp','assets/face/talk-leleandmom.webp'],老人:['assets/face/blink-chenhuaimin.webp','assets/face/talk-chenhuaimin.webp'],
 womenMid:['assets/face/blink-patients-women-mid.webp','assets/face/talk-patients-women-mid.webp'],womenElder:['assets/face/blink-patients-women-elder.webp','assets/face/talk-patients-women-elder.webp'],menMid:['assets/face/blink-patients-men-mid.webp','assets/face/talk-patients-men-mid.webp'],menElder:['assets/face/blink-patients-men-elder.webp','assets/face/talk-patients-men-elder.webp'],womenYoung:['assets/face/blink-patients-women-young.webp','assets/face/talk-patients-women-young.webp'],menYoung:['assets/face/blink-patients-men-young.webp','assets/face/talk-patients-men-young.webp'],illWomen:['assets/face/blink-patients-ill-women.webp','assets/face/talk-patients-ill-women.webp'],illMen:['assets/face/blink-patients-ill-men.webp','assets/face/talk-patients-ill-men.webp'],kids:['assets/face/blink-patients-kids.webp','assets/face/talk-patients-kids.webp'],
 急救医生:['assets/face/blink-jijiuyisheng.webp','assets/face/talk-jijiuyisheng.webp'],小邱:['assets/face/blink-xiaoqiu.webp','assets/face/talk-xiaoqiu.webp'],宋老板的媳妇:['assets/face/blink-songxifu.webp','assets/face/talk-songxifu.webp'],患者家属:['assets/face/blink-jiashu.webp','assets/face/talk-jiashu.webp'],吴婶:['assets/face/blink-wushen.webp','assets/face/talk-wushen.webp'],工人:['assets/face/blink-gongren.webp','assets/face/talk-gongren.webp'],郑远山:['assets/face/blink-zhengyuanshan.webp','assets/face/talk-zhengyuanshan.webp'],大爷:['assets/face/blink-daye.webp','assets/face/talk-daye.webp'],大娘:['assets/face/blink-daniang.webp','assets/face/talk-daniang.webp'],孙子:['assets/face/blink-sunzi.webp','assets/face/talk-sunzi.webp'],儿媳:['assets/face/blink-erxi.webp','assets/face/talk-erxi.webp'],女朋友:['assets/face/blink-nvpengyou.webp','assets/face/talk-nvpengyou.webp'],丈夫:['assets/face/blink-zhangfu.webp','assets/face/talk-zhangfu.webp']
};
// 和 peopleArt 的图集顺序对应。
const sheetNames=['people0','people1','people2','young','middle','elder','child','womenMid','womenElder','menMid','menElder','womenYoung','menYoung','illWomen','illMen','kids','kidsA','kidsB','kidsC','kidsD','menXu'];
function layersOf(el){
  const own=['zhao','sheet0','sheet1'].find(k=>el.classList.contains(k));if(own)return faceLayers[own];
  const src=el.style.backgroundImage,sheet=peopleArt.findIndex(a=>a.some(x=>src.includes(x)));
  return faceLayers[sheet<0?Object.keys(mainFaces).find(n=>src.includes(mainFaces[n])):sheetNames[sheet]];
}
function bringAlive(root){
  root.querySelectorAll('.sprite,.town-face').forEach(el=>{
    const pics=el.childElementCount?null:layersOf(el);if(!pics)return;
    el.innerHTML=`<i class="lids" style="background-image:url('${pics[0]}');animation-duration:${(3.6+Math.random()*2.6).toFixed(2)}s;animation-delay:${(-Math.random()*3).toFixed(2)}s"></i><i class="lips" style="background-image:url('${pics[1]}')"></i>`;
  });
}
// 字往外冒的时候嘴一张一合，遇到标点和停下来时合上。
function moveLips(char,n){
  const on=!!char&&!/[，。！？、；：…\s]/.test(char)&&n%8<4;
  document.querySelectorAll('#actor .person:not(.leaving)>.sprite>.lips,.figure.talks .lips').forEach(el=>el.classList.toggle('open',on&&(!el.closest('#actor')||!!$('words')&&!document.querySelector('.speech .result-tag'))));
}

// 几位主要人物的其他表情：只有脸上改过的地方，盖在原画像上。没有写到的台词用原来的神情。
const mienArt={
 周岚:{worry:'assets/face/zhoulan-worry.webp',serious:'assets/face/zhoulan-serious.webp'},何敏:{smile:'assets/face/hemin-smile.webp',sorry:'assets/face/hemin-sorry.webp'},
 孟秀芝:{tears:'assets/face/mengxiuzhi-tears.webp',ease:'assets/face/mengxiuzhi-ease.webp'},钱广发:{fake:'assets/face/qianguangfa-fake.webp',panic:'assets/face/qianguangfa-panic.webp'},
 郑远山:{low:'assets/face/zhengyuanshan-low.webp',thanks:'assets/face/zhengyuanshan-thanks.webp'},赵德胜:{smile:'assets/face/zhaodesheng-smile.webp',tired:'assets/face/zhaodesheng-tired.webp'},
 田晓禾:{sulk:'assets/face/tianxiaohe-sulk.webp',low:'assets/face/tianxiaohe-low.webp',heat:'assets/face/tianxiaohe-heat.webp',smile:'assets/face/tianxiaohe-short-smile.webp'},妈妈:{worry:'assets/face/songyulan-worry.webp',smile:'assets/face/songyulan-smile.webp'}
};
const mienWhen={
 周岚:{serious:/怀疑就可以报|不能私下处理|照实写|有件事你得知道|你想好了吗|得想好怎么说|放一起看看吧|都住东头啊|这句话是什么意思|是什么病|别突然跑过去/,
  worry:/是不是看死过人|后来别人跟我讲|怕你听到这种话|水泡坏了|从来没提过|手没劲|都堆了两个月|还天天在上面玩|都没去他那儿吃过饭|他们家里人怎么都没事|提不动，挺不方便|在犹豫要不要验|问我查得怎么样|身体不太好|路上小心|鞋都湿了|一晚上都没睡着|昨天还担心|屋顶漏水|一点办法都没有|想留着|太重了|今天没有人来|小新，醒醒|小心！|有没有摔到|小心着凉|梦到没通过|太累了|可惜她后来|认错书是怎么回事|孟阿姨怎么样/},
 何敏:{smile:/这个秤还在|小时候生病都是来这儿|够三十分了|六十分够了|九十五分够了|一百三十分够|没事儿，先送人要紧|你们辛苦了|能留到现在，真不容易|答应报销了|报得很及时/,
  sorry:/在待定的名单里|改不了|不想弄得太难看|投诉你们诊所|不能单独给你们延|对不起|还是不够三十分|没有时间管设备|我问过了，不行|还是没到九十五分|不行的。我给你们通融|没有到，明天名单|县里没同意|你们做得挺好的，真的|药柜要搬走|把灯关了|雪太深，开不进来|没有那么快|没那么快/},
 孟秀芝:{tears:/他是给过大川一张条子|歇了钱怎么办|拿水泼过他|骂了他三十多年|就能骂人家三十多年|为什么要赔我钱|那么多年|我是难过|……孟|……大……川|……小李|……李大夫|四千块钱，是谁给的/,
  ease:/对不住|他心好|自己家的鸡蛋|家里还有|好，你量吧|你爷爷以前也这么说|韭菜鸡蛋|不耽误看病|去给你爷爷烧纸|对对，你吃|我来开药|给扶正了|来拿血压药|诊所的名字|谢谢你们|上过坟/},
 钱广发:{fake:/这点水果你拿着吃|我身体还行|没听说有谁生病|我跟你商量一下|没必要弄得那么大|我就是来看看/,
  panic:/听别人说的|你从哪儿找到的|让会计写的|怕|一直过不去|以为他要去告我|会去举报的|别告诉秀芝|怎么受得了|铲掉吧/},
 郑远山:{low:/才八岁|人又回不来|肚子疼，疼了好些天|好几天睡不着|连筷子都拿不住|也是铅中毒|是二十六号走的|一直以为是你爷爷看错|有点乱|恨了他三十多年|谁也不知道会这样|就没说过话|先让她知道的|不愿意出门|劝了她好几天|突然说不出话|抓着你的袖子|瞒她一辈子|这是你爷爷写的/,
  thanks:/谢谢|是你说对了|那太好了|去催一催|好不容易高兴|我不怪你|能说几个字了|是谁送她来的|让他先吃吧|放半天假|给你们送点饺子|还热着/},
 赵德胜:{smile:/都长这么大了|尿了我一身|睡我上铺|自己种的花生|日历上了|我走着来的|不会骑车|去看稻子|会了。下坡|自己也不认得|就你桌上那支|笔尖都换过|快进来坐|早就该有人写了|可以啊，你写吧/,
  tired:/先喘口气|没那么邪乎|鞋都快穿不进|躺不下|联系不上了|不知道该打给谁|难受了很久|生意怎么样|也没几个人|晾着衣服|还有……被单|别忘了|后来人就没了|拆了啊|眼睛不行了|他是不想让你操心/},
 田晓禾:{sulk:/又不是我想肚子痛|我没紧张|我是真的疼|小点声。|又要说我事多|^不要！|就说不能告诉你|不是说谁都不告诉/,
  low:/没人跟我一组|看不见他们也说|不是今天的|她们叫我掉渣|垃圾桶|拿我的画本|她就站在那儿|不想去学校|随便吧|反正您最后|又建了一个群|没人跟我说话|老想是不是我|她会哭的|^吃午饭/,
  // 短袖那张用的浅笑，只在 106 出现。
  smile:/你现在吱声了|^……两根|好难认|就完了|画了一点|窗台上那只猫|蒸笼画歪了|不看病也能来/},
 妈妈:{worry:/起不来了|咋没跟我说过|长袖是我让她穿的|不让你穿长袖了|手咋肿成这样|在班里咋待|咋不早说呢|饭也吃不下|她才十三啊|我跟你睡/,smile:/没敢吱声|三根冰棍|刚蒸的|跟我顶嘴了|是她画的|看着像包子/}
};
const mienOf=(name,line)=>{const kind=Object.keys(mienWhen[name]||{}).find(k=>mienWhen[name][k].test(line));return kind?mienArt[name][kind]:'';};
// 换表情只换这一层，人不重新出场。这几位改过眼睛的大小，原来的眨眼对不上，换了表情就不眨。
function wearMien(el,name,line,fixed){
  const face=el?.querySelector('.town-face');if(!face)return;
  const src=fixed||mienOf(name,line);let layer=face.querySelector('.mien');
  if(!src)return layer?.remove();
  if(!layer){layer=document.createElement('i');layer.className='mien';face.prepend(layer);}
  layer.classList.toggle('stare',['周岚','孟秀芝','钱广发','田晓禾','妈妈'].includes(name));
  layer.style.backgroundImage=`url('${src}')`;
}

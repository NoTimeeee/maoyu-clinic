// 画像会眨眼、说话时会张嘴。每张底图配两张透明补丁，叠上去就是闭眼和张嘴，位置和底图对齐。
const faceLayers={
 people0:['assets/face/blink-people0.webp','assets/face/talk-people0.webp'],people1:['assets/face/blink-people1.webp','assets/face/talk-people1.webp'],people2:['assets/face/blink-people2.webp','assets/face/talk-people2.webp'],
 young:['assets/face/blink-faces-young.webp','assets/face/talk-faces-young.webp'],middle:['assets/face/blink-faces-middle.webp','assets/face/talk-faces-middle.webp'],elder:['assets/face/blink-faces-elder.webp','assets/face/talk-faces-elder.webp'],child:['assets/face/blink-faces-child.webp','assets/face/talk-faces-child.webp'],
 sheet0:['assets/face/blink-neighbours0.webp','assets/face/talk-neighbours0.webp'],sheet1:['assets/face/blink-neighbours1.webp','assets/face/talk-neighbours1.webp'],zhao:['assets/face/blink-zhao.webp','assets/face/talk-zhao.webp'],
 周岚:['assets/face/blink-zhoulan.webp','assets/face/talk-zhoulan.webp'],何敏:['assets/face/blink-hemin.webp','assets/face/talk-hemin.webp'],孟秀芝:['assets/face/blink-mengxiuzhi.webp','assets/face/talk-mengxiuzhi.webp'],钱广发:['assets/face/blink-qianguangfa.webp','assets/face/talk-qianguangfa.webp'],赵建平:['assets/face/blink-zhaojianping.webp','assets/face/talk-zhaojianping.webp'],宋老板:['assets/face/blink-laosong.webp','assets/face/talk-laosong.webp'],沈奶奶:['assets/face/blink-shennainai.webp','assets/face/talk-shennainai.webp'],唐师傅:['assets/face/blink-tangshifu.webp','assets/face/talk-tangshifu.webp'],乐乐妈妈:['assets/face/blink-leleandmom.webp','assets/face/talk-leleandmom.webp'],老人:['assets/face/blink-chenhuaimin.webp','assets/face/talk-chenhuaimin.webp']
};
// 和 peopleArt 的图集顺序对应。
const sheetNames=['people0','people1','people2','young','middle','elder','child'];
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

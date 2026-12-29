// 患者画像的年龄、性别和动作。0 到 11 是最早的十二位，12 起按年龄段分，编号和 peopleArt 的图集顺序对应。
// [性别, 最小年龄, 最大年龄, 动作对得上的病情]。没有第四项的可以看任何病。
const faceBook=[
 ['女',18,33],['男',30,47],['女',54,72],['男',18,30],['男',47,66],['女',24,42],['男',36,54],['女',16,29],['女',38,56],['男',62,82],['女',26,43],['男',18,35],
 ['男',17,29],['女',19,36,/头|晕|睡|失眠|乏力|没精神|低落|心慌|发热|高热|焦|紧张|恶心/],['男',18,35,/咳|咽|嗓|喷嚏|流涕|发热|高热/],['女',17,33],
 ['男',34,52],['女',34,53],['男',37,59],['女',32,51],
 ['女',56,78,/腰|背|腹|便|尿|膝|腿|站|走|摔/],['男',66,90],['女',63,90,/胸|心|气短|闷|咳|胃|反酸|哭|头晕|乏力/],['男',53,74,/肩|颈|背|臂|手|酸痛/],
 // 24 到 27 是孩子，另外挑。
 ,,,,
 ['女',42,60],['女',42,58],['女',42,59],['女',40,58],
 ['女',60,86],['女',62,90],['女',62,90],['女',55,76],
 ['男',42,59],['男',44,64],['男',36,55],['男',46,64],
 ['男',60,82],['男',62,88],['男',66,90],['男',60,84],
 ['女',20,40],['女',18,33],['女',22,40],['女',18,36],
 ['男',18,34],['男',18,36],['男',22,44],['男',22,45],
 ['女',18,34,/腹|肚|胃|恶心|吐|泻|经/],['女',28,48,/发热|高热|寒战|发冷|怕冷/],['女',42,60,/头痛|头疼|头晕|偏头痛/],['女',54,76,/胸|心慌|气短|喘|闷/],
 ['男',18,34,/腹|肚|胃|恶心|吐|泻/],['男',32,50,/手麻|手腕|腕/],['男',44,62,/咳/],['男',58,78,/胸|心慌|气短|喘|闷/]
];
// 孩子的图集之后又加的。戴围巾的只在秋冬来。
faceBook[80]=['男',68,84];faceBook[81]=['男',68,84];
const scarfOn=f=>f!==81||/[秋冬]/.test(dateOf().season);
const poseFits=(f,c)=>!faceBook[f][3]||faceBook[f][3].test(c.main+' '+c.dx[0]);
// 性别一定要对，年龄差三岁以内都行。同一种病要常换人：动作对不上病情的只是少来一些，刚见过的脸也少来。
const drawFrom=list=>{let roll=Math.random()*list.reduce((s,[,w])=>s+w,0);return (list.find(([,w])=>(roll-=w)<=0)||list[0])?.[0];};
function faceFor(sex,age,c,id,taken=new Set()){
  const same=state.history.filter(h=>h.id===id).slice(-3).map(h=>h.face),lately=state.history.slice(-10).map(h=>h.face);
  const all=faceBook.flatMap((x,i)=>x&&x[0]===sex&&scarfOn(i)&&age>=x[1]-3&&age<=x[2]+3?[[i,(poseFits(i,c)?1:.4)*(same.includes(i)?.05:lately.includes(i)?.35:1)]]:[]),free=all.filter(([i])=>!taken.has(i));
  return drawFrom(free.length?free:all);
}
// 儿科：孩子的画像在年龄、性别合适的几张里抽，记在 state.cast 的 kid 里。退烧贴只给发热的孩子，其余用去掉退烧贴的那张。
const kidSheet=6,kidExtra=15;
// 新画的四张按年龄分。厚衣服夏天不穿，短袖冬天不穿。
const kidAges=[2,4,6,9],kidNew=16,warmKids=[68,69,74,75,78,79],coldKids=[73];
const kidsFor=(age,boy)=>{
  const sheet=kidNew+Math.max(0,kidAges.findIndex(a=>age<=a)),season=dateOf().season;
  return [0,2].map(n=>sheet*4+n+Number(boy)).filter(f=>!(season==='夏'&&warmKids.includes(f)||season==='冬'&&coldKids.includes(f))).map(f=>[f,0]);
};
function kidFace(c,id,draw){
  if(!c.child)return null;
  const [,sex,age]=baseOf(id),boy=sex==='男',q=(age>3?2:0)+Number(boy),hot=/热|烧/.test(c.main);
  const main=[kidSheet*4+q,q===3&&!hot?1:0],extra=n=>[kidExtra*4+n,0];
  if(draw){
    const all=[main,...(boy?[extra(age<=3?0:3)]:[...(hot&&age<=6?[extra(1)]:[]),...(age>3?[extra(2)]:[])]),...kidsFor(age,boy)];
    // 今天来过的孩子先不用。
    const free=all.filter(([f])=>!state.cast.some(x=>x?.kid?.[0]===f));
    return pickOne(free.length?free:all);
  }
  // 神情和动作正好对得上的孩子。
  const fit=boy?(age<3&&/哭/.test(c.main)?0:age>3&&/咳/.test(c.main)?3:-1):age<5&&/热|烧/.test(c.main)?1:age>3&&/右耳/.test(c.main)?2:-1;
  if(fit>=0)return [kidExtra*4+fit,0];
  return main;
}

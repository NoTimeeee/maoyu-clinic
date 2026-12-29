const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const c=vm.createContext({console,window:{addEventListener(){}},practiceSave:null,icon:()=>'',btn:(cmd,label)=>`<button data-do="${cmd}">${label}</button>`,dialog:{querySelector:()=>({scrollTop:0,scrollHeight:10})},panel(){},save(){},endDay(){},career(){},state:{day:0,epoch:0,diary:[],flags:{},unlocked:[0]},known:i=>c.state.unlocked.includes(i)});
for(const name of ['seasons.js','side-stories.js'])vm.runInContext(fs.readFileSync('dist/'+name,'utf8'),c,{filename:name});
const e=s=>vm.runInContext(s,c);
assert.equal(e('sideArcs.length'),5);
assert.equal(e('sideArcs.reduce((n,x)=>n+x.keys.length,0)'),25);
assert.deepEqual([...e('sideArcs.map(a=>a.track)')],[0,1,2,3,4]);
assert.equal(e('Object.values(stories).length'),53);
assert.equal(e('isDelivery("side-0-0")'),false);
assert.equal(e('isDelivery("firstBox")'),true);
assert.equal(e('isMessage("side-1-3")'),true);
assert.equal(e('isMessage(65)'),true);
assert.equal(e('nextEvening()'),null);
c.state.day=2;assert.equal(e('nextEvening()'),'side-0-0');
c.state.day=3;assert.equal(e('nextEvening()'),4); // preserve old event priority
c.state.day=4;assert.equal(e('nextEvening()'),'side-0-0');
c.practiceSave={};assert.equal(e('nextEvening()'),null);c.practiceSave=null;
// A fresh game, one unlock at a time. Play every event through the original engine.
for(const choice of [0,1,2]){
 c.state={day:0,epoch:0,diary:[],flags:{},unlocked:[0]};
 for(let day=1;day<=220;day++){
  c.state.day=day-1;
  if([10,20,40,60].includes(day))c.state.unlocked.push(c.state.unlocked.length);
  const k=e('nextEvening()');if(k==null)continue;
  assert(!c.state.diary.some(x=>x.key===k),'repeated event '+k);
  e(`startTale(${JSON.stringify(k)})`);
  let guard=0;
  while(c.state.tale){
   assert(++guard<100,'stuck dialogue '+k);
   // Save/load mid-visit: all engine state must be plain JSON and resumption must work.
   c.state=JSON.parse(JSON.stringify(c.state));e('showTale()');
   const n=e('stories[state.tale.key][2][state.tale.pos]?.answers?.length||0');
   if(n)e(`storyAction(${Math.min(choice,n-1)})`);else e('storyAction()');
  }
  const r=c.state.diary.at(-1);
  assert.equal(r.key,k);assert(r.lines.length>0,'empty event '+k);
  for(const line of r.lines)assert.equal(typeof line,'string');
  e('showTale(state.diary.length-1)'); // journal playback
 }
 const seen=c.state.diary.filter(r=>typeof r.key==='string'&&r.key.startsWith('side-'));
 assert.equal(seen.length,25,'not all new chapters accessible');
 for(const track of [0,1,2,3,4]){
  const arc=seen.filter(r=>r.key.startsWith(`side-${track}-`));
  assert.deepEqual(arc.map(r=>r.key),Array.from({length:5},(_,i)=>`side-${track}-${i}`));
  for(let i=1;i<arc.length;i++)assert(arc[i].day>arc[i-1].day);
 }
 // Existing dates including second-year messages must remain intact.
 for(const k of e('Object.keys(stories).filter(k=>/^\\d+$/.test(k)).map(Number)'))assert(c.state.diary.some(r=>r.key===k),'lost old story '+k);
 console.log(`Choice route ${choice+1}: ${seen.length} new chapters, ${c.state.diary.length-seen.length} original episodes; final date ${seen.at(-1).day}.`);
}
// A mature existing save, all courses already unlocked, no new arc history; no backfilling old dates.
c.state={day:99,epoch:0,diary:[{key:2,day:2,lines:['旧存档']},{key:'firstBox',day:95,lines:['旧送货']}],flags:{},unlocked:[0,1,2,3,4]};
assert.equal(e('nextEvening()'),'side-0-0');
e('startTale(nextEvening())');let n=0;while(c.state.tale){assert(++n<100);e('stories[state.tale.key][2][state.tale.pos]?.answers?storyAction(0):storyAction()');}
assert.equal(c.state.diary[0].lines[0],'旧存档');assert.equal(c.state.diary[1].key,'firstBox');
console.log('Mature save migration, course lock, old date priority, delivery distinction, practice exclusion, JSON resume, journal replay: PASS');

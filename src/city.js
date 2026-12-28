'use strict'
const items={
 home:['House',24,'6 beds. Each garden within two steps adds 2 more, up to 6 extra.'],
 dock:['Fishery',34,'Feeds 7 people per open water edge. Keep at least one edge clear.'],
 park:['Garden',20,'Adds beds to nearby homes and increases the appeal of your city.'],
 shop:['Market',48,'Earns 3 crowns plus 2 per house within two steps each season.'],
 mill:['Mill',65,'Supplies 20 food, plus 5 per garden within two steps.'],
 bridge:['Bridge',12,'Spans a canal. Extend the street from its opposite end.'],
 hall:['Palazzo',100,'A civic landmark worth 16 appeal. Earns 8 crowns each season.'],
 church:['Basilica',240,'A great dome for the lagoon. Adds 40 appeal and 12 crowns per season.'],
 barracks:['Barracks',52,'Trains 2 crews and blocks one landing within 3 tiles. Uses 5 food.'],
 battery:['Battery',68,'Fires out to 5 tiles. A barracks crew doubles its firepower.'],
 wall:['Sea wall',32,'Blocks one landing here. An adjoining wall adds one more block.'],
 beacon:['Beacon',55,'Slows raiders by 40% within four tiles.'],
 arsenal:['Arsenal',85,'Shortens salvo reload by 1 second, down to 2 seconds.'],
 yard:['Shipyard',78,'Build a cutter or frigate from Military. Improve for a second berth.'],
 school:['School',55,'Education within 3 steps. Each educated home earns 2 crowns.'],
 academy:['Academy',125,'Education within 5 steps. Each educated home earns 2 crowns.'],
 clinic:['Clinic',60,'Health care within 3 steps. Speeds arrivals and repairs.'],
 hospital:['Hospital',140,'Health care within 5 steps. Speeds arrivals and repairs.'],
 theatre:['Theatre',75,'Entertainment within 3 steps. Adds appeal and ticket sales.'],
 fair:['Carnival',165,'Entertainment within 5 steps. Doubles city ticket income.'],
 tower:['Campanile',0,'The heart of Bellacqua. Connect every island to this bell tower.']
}
const types=Object.keys(items),dirs=[[1,0],[0,1],[-1,0],[0,-1]],key=(x,y)=>x+','+y
const missions=[
 ['A place to settle','Reach ten houses','home',10,45],
 ['The fishing fleet','Provide food for 120 residents','food',120,55],
 ['Shaded streets','Grow seven public gardens','park',7,65],
 ['Merchant quarter','Earn 90 crowns per season','income',90,75],
 ['A growing port','Welcome 125 residents','pop',125,95],
 ['Civic pride','Raise three palazzi','hall',3,110],
 ['The golden dome','Build a second basilica','church',2,140],
 ['Queen of the lagoon','Welcome 240 residents','pop',240,250],
 ['The first schoolhouse','Build two schools','school',2,90,'Open Services and place schools near homes.'],
 ['A doctor on every isle','Give 6 homes health care','health',6,100,'Clinics reach three steps. Hospitals reach five.'],
 ['Opening night','Open a theatre','theatre',1,110,'A theatre earns ticket revenue from each home it reaches.'],
 ['The scholars’ quay','Found an academy','academy',1,140,'Academies teach across a five-step district.'],
 ['Readers of the republic','Educate 14 households','education',14,160,'Improve schools and academies to extend their reach by one step.'],
 ['The great infirmary','Build a hospital','hospital',1,180,'Place the hospital near the coast to speed up repairs after raids.'],
 ['The masked festival','Host a carnival','fair',1,195,'A working carnival doubles ticket income throughout the city.'],
 ['A balanced district','Give 10 homes all 3 services','served',10,210,'Look for homes with all three dots lit in the Services view.'],
 ['Guardians of the arts','Launch two warships','fleetSize',2,235,'Use Military to commission cutters or frigates. Keep both in service.'],
 ['Public endowments','Improve 4 service buildings','advanced',4,250,'Improve any four schools, health buildings or entertainment venues.'],
 ['A city of islands','Welcome 360 residents','pop',360,300,'Improve homes, secure food supplies and lower taxes to attract settlers.'],
 ['The flourishing republic','Thrive for 4 straight seasons','streak',4,500,'Keep 360 people housed and fed, with all three services at 20 homes.']]
function fresh(){
 let lots={}
 function put(x,y,type,axis=0){lots[key(x,y)]={x,y,type,axis,level:1}}
 put(-1,-1,'tower');put(0,-1,'home');put(1,-1,'hall')
 put(-1,0,'home');put(0,0,'park');put(1,0,'home')
 put(-1,1,'dock');put(0,1,'shop');put(1,1,'home')
 put(-2,0,'bridge');put(-3,0,'home');put(-3,1,'park');put(-4,1,'dock');put(-4,0,'mill');put(-3,-1,'home')
 put(1,-2,'bridge',1);put(1,-3,'park');put(2,-3,'home');put(2,-4,'church');put(3,-3,'dock');put(3,-4,'home')
 put(0,2,'bridge',1);put(0,3,'park');put(1,3,'shop');put(1,4,'dock')
 return {lots,year:1,quarter:0,tax:1,coins:165,pop:48,mission:0,mute:false,elapsed:0}
}
const browserSaveKey='astra-games/bellacqua/save'
const browserPlay=location.protocol==='http:'||location.protocol==='https:'
let city=fresh()
try {
 if(browserPlay)city=JSON.parse(localStorage.getItem(browserSaveKey))||city
 else if(window.savedBellacqua)city=JSON.parse(atob(window.savedBellacqua))
}catch{}
function save(){
 const json=JSON.stringify(city)
 const native=window.webkit?.messageHandlers?.save
 if(native)native.postMessage(btoa(json))
 else if(browserPlay){
  try{localStorage.setItem(browserSaveKey,json)}catch{}
 }
}
const list=()=>Object.values(city.lots),at=(x,y)=>city.lots[key(x,y)]
function around(p){return dirs.map(([a,b])=>at(p.x+a,p.y+b))}
function near(p,type){
 let matches=(x,y)=>{let q=at(p.x+x,p.y+y);return Number(q?.type===type&&!q.damage)}
 return dirs.reduce((n,[x,y])=>n+matches(x,y)+matches(x*2,y*2)+matches(x-y,y+x),0)
}
function output(p){
 if(p.damage)return 0
 let n=p.level
 switch(p.type){
 case 'home':return n*(6+Math.min(3,near(p,'park'))*2)
 case 'shop':return n*(3+near(p,'home')*2)
 case 'dock':return n*7*around(p).filter(v=>!v).length
 case 'mill':return n*(20+5*near(p,'park'))
 case 'hall':return 8
 case 'church':return 12
 default:return 0}
}
function economy(){
 let s=Object.fromEntries(types.map(k=>[k,0]))
 Object.assign(s,{pop:city.pop,beds:0,food:0,income:4+Math.floor(city.pop/[14,6,3][city.tax]),appeal:0})
 for(let p of list()){
  s[p.type]++
  if(p.damage)continue
  if(p.type==='barracks')s.food-=5*p.level
  let v=output(p)
  if(p.type==='home')s.beds+=v
  else if(['dock','mill'].includes(p.type))s.food+=v
  else s.income+=v
  s.appeal+=({park:8,hall:16,church:40}[p.type]||0)
 }
 census(s)
 s.food=Math.max(0,s.food)
 s.capacity=Math.min(s.beds,s.food)
 s.growth=Math.max(-6,Math.min(Math.max(1,3+s.careGrowth+Math.floor(s.appeal/20)+[4,0,-5][city.tax]),s.capacity-city.pop))
 return s
}
function links(p,q){
 if(!q)return false
 let axis=p.y===q.y?0:1
 return (p.type!=='bridge'||p.axis===axis)&&(q.type!=='bridge'||q.axis===axis)
}
function connected(){
 let seen=new Set(),stack=[at(-1,-1)]
 while(stack.length){
  let p=stack.pop();if(!p||seen.has(p))continue
  seen.add(p);stack.push(...around(p).filter(q=>links(p,q)))
 }
 return seen.size===list().length
}
function plan(x,y,type){
 let p={x,y,type,level:1,axis:0},adj=around(p),error=''
 if(Math.max(Math.abs(x),Math.abs(y))>10)error='Outside the lagoon'
 else if(at(x,y))error='Already occupied'
 else if(!adj.some(q=>q&&links({...p,type:'home'},q)))error='Build beside a street or bridge end'
 else if(adj.some(q=>q?.type==='dock'&&around(q).filter(v=>!v).length===1))error='Keep the last fishing edge open'
 else if(type==='dock'&&adj.every(Boolean))error='A fishery needs open water'
 else if(type==='bridge'){
  let axes=[0,1].filter(i=>[adj[i],adj[i+2]].some(q=>q&&q.type!=='bridge')&&!adj[i^1]&&!adj[(i^1)+2])
  if(!axes.length)error='Bridges need open sides and a solid bank'
  else p.axis=axes[0]
 }
 if(!error&&adj.some(q=>q?.type==='bridge'&&!links(p,q)))error='Leave the canal open beside the bridge'
 if(!error&&(type==='yard'||slips.size)){
 let id=key(x,y)
 city.lots[id]=p
 if(type==='yard'&&!boatPath(p))error='A shipyard needs a route to open sea'
 for(let [yard,route] of slips){
 if(route.some(([a,b])=>a===x&&b===y)&&!boatPath(city.lots[yard])){
 error='Keep a route open for your warships';break
 }}
 delete city.lots[id]
 }
 return {p,error}
}
function preview(p){
 let before=economy(),id=key(p.x,p.y),prev=city.lots[id]
 city.lots[id]=p;let after=economy()
 if(prev)city.lots[id]=prev;else delete city.lots[id]
 if(services[p.type]){
 let k=services[p.type][0]
 return serviceInfo(p)+'   ·   +'+(after[k]-before[k])+' homes   ·   +'+(after.income-before.income)+' crowns'
 }
 if(fortInfo(p))return fortInfo(p)
 if(p.type==='battery')return 'Range '+reach(p)+'   ·   '+(before.barracks?'Crew boosts damage':'Build barracks for crew')
 if(p.type==='barracks')return (p.level*2)+' crews   ·   '+p.level+' interception'+(p.level>1?'s':'')+'   ·   uses '+5*p.level+' food'
 return ['beds','food','income','appeal'].map(k=>[after[k]-before[k],k]).filter(([v])=>v).map(([v,k])=>(v>0?'+':'')+v+' '+k).join('   ·   ')||'Connects a new district'
}

// Ships belong to a yard. A raid stores only the patrol positions and reload timers.
const vessels={
 cutter:['Cutter',45,'Build in 12s. Fast single-target fire against ships in one channel.',12,10,2.4],
 frigate:['Frigate',95,'Build in 24s. Heavy broadsides damage clustered raiders.',24,21,3.8]
}
const civil=types.slice(0,8),defense=['barracks','battery','wall','beacon','arsenal','yard','cutter','frigate']
let martial=false
function switchBar(value){
 servicePage=false;martial=value;tool=hoverCell=null;expiry=0;tone(value?330:440,.2)
}
const yards=()=>ordered.filter(p=>p.type==='yard')
function dockyard(kind){
 if(war())return
 let all=yards(),yard=all.find(p=>!p.damage&&(p.hulls?.length||0)<p.level)
 tool=null;hoverCell=null
 if(!all.length){tool='yard';return toast('Place a shipyard on the coast first')}
 if(!yard)return toast('No free berth. Improve a shipyard or build another.')
 let [name,price,,seconds]=vessels[kind]
 if(city.coins<price)return toast('Need '+(price-city.coins)+' more crowns')
 remember()
 city.coins-=price
 ;(yard.hulls??=[]).push({kind,left:seconds})
 toast(name+' ordered   ·   '+seconds+'s until launch')
 tone(294);tone(440,.6,.18);save()
}
function fleetStatus(){
 let count=0,total=0,next=Infinity
 for(let y of yards()){
 if(y.damage)continue
 total+=y.level
 for(let ship of y.hulls||[]){
 if(ship.left)next=Math.min(next,ship.left)
 else count++
 }}
 return count+' / '+total+' ready'+(next<Infinity?'   ·   Launch in '+Math.ceil(next)+'s':'')
}
function buildHulls(dt){
 for(let yard of yards())if(!yard.damage)for(let ship of yard.hulls||[]){
 if(!ship.left)continue
 ship.left=Math.max(0,ship.left-dt)
 if(!ship.left){
 toast(vessels[ship.kind][0]+' launched! Ready for the next raid.')
 tone(392);tone(523,.9,.13);tone(659,.9,.25);charters();save()
 }
 }
}
function patrols(ships){
 let fleet=[],lanes=ships.filter((s,i)=>ships.findIndex(q=>q.tx===s.tx&&q.ty===s.ty&&q.west===s.west)===i)
 for(let y of yards())if(!y.damage)for(let ship of y.hulls||[]){
 if(ship.left)continue
 let lane=lanes[fleet.length%lanes.length]
 let row=Math.floor(fleet.length/lanes.length)
 fleet.push({kind:ship.kind,west:lane.west,tx:lane.tx,ty:lane.ty,d:1.55+row*1.1,reload:0})
 }
 return fleet
}
function patrolPos(p,clock){
 let d=p.d+.38*Math.sin(clock*.83+p.tx+p.ty)
 let [x,y]=pos(p.tx+(p.west?0:d),p.ty+(p.west?d:0))
 return [x+(p.west?-24:24),y-13]
}
function broadside(b,targets,dt){
 for(let p of b.patrol||[]){
 p.reload=Math.max(0,p.reload-dt)
 if(p.reload)continue
 let target=targets.find(s=>s.hp&&s.west===p.west&&s.d<5.4)
 if(!target)continue
 let [x,y]=patrolPos(p,b.clock),[X,Y]=pos(target.x,target.y)
 let [,,,,damage,delay]=vessels[p.kind]
 p.reload=delay
 salvos.push({x,y:y-12,X,Y,start:t});burstAt(x,y-12,'smoke')
 damageShip(target,damage)
 if(p.kind==='frigate')for(let q of targets)
 if(q!==target&&q.hp&&dist(target,q)<2.1)damageShip(q,9)
 }
}
function reloadTime(){
 let bonus=ordered.reduce((n,p)=>n+(p.type==='arsenal'&&!p.damage?p.level:0),0)
 return Math.max(2,5-bonus)
}
function wallPower(p){
 return p.level+Number(around(p).some(q=>q?.type==='wall'&&!q.damage))
}
function fortInfo(p){
 if(p.type==='wall')return 'Sea wall   ·   Blocks '+wallPower(p)+' per raid'
 if(p.type==='beacon')return 'Beacon   ·   Slows ships within '+reach(p)+' tiles'
 if(p.type==='arsenal')return 'Arsenal   ·   −'+p.level+'s reload   ·   2s minimum'
 if(p.type==='yard'){
 let names=(p.hulls||[]).map(s=>vessels[s.kind][0]+(s.left?' '+Math.ceil(s.left)+'s':' ready'))
 return 'Shipyard   ·   '+names.length+'/'+p.level+'   '+names.join(' / ')
 }
}
function shipArt(large,mirror=false){
 c.save();if(mirror)c.scale(-1,1)
 dot(0,4,36,'#073c5e70',7)
 poly('#65392b',[-34,-16],[-20,-12],[25,-12],[38,-20],[28,0],[12,4],[-27,1])
 poly('#0c3657',[-33,-12],[32,-12],[28,-2],[-29,-2])
 line('#ffb241',2,[-34,-15],[-21,-11],[25,-11],[38,-19])
 for(let i=-2;i<=2;i++){dot(i*10,-6,3,brass);dot(i*10,-6,1.8,navy)}
 for(let j of large?[-1,1]:[0]){
 local(j*13,-12,()=>{
 line('#704229',2,[0,0],[0,-56]);line('#78432a',2,[-16,-43],[16,-43])
 poly('#fcca46',[0,-56],[-17,-54],[0,-49])
 for(let i=0;i<5;i++){
 let x=i*6-15
 c.beginPath();c.moveTo(x,-43);c.lineTo(x+6,-43);c.quadraticCurveTo(x+16,-28,x+5,-6)
 c.lineTo(x-1,-6);c.quadraticCurveTo(x+10,-28,x,-43);fill(i%2?'#fff5cd':'#1378ad')
 }
 dot(4,-25,8,'#11466b');stroke(brass,1.2)
 poly(ivory,[4,-32],[6,-27],[10,-25],[6,-23],[4,-18],[2,-23],[-2,-25],[2,-27])
 },j<0?.77:1)}
 if(!large)poly('#fff1cc',[16,-48],[19,-19],[33,-21])
 c.restore()
}
function renderFleet(b){
 if(planning&&!b)return
 if(b){
 for(let p of b.patrol||[])local(...patrolPos(p,b.clock),()=>shipArt(p.kind==='frigate',p.west),p.kind==='frigate'?1:.8)
 return
 }
 for(let y of yards()){
 let route=slips.get(key(y.x,y.y))
 if(!route||y.damage)continue
 for(let [i,s] of (y.hulls||[]).entries()){
 if(s.left){
 let [x,v]=pos(y.x,y.y)
 box(x-26,v-72-i*10,52,7,deep,3)
 box(x-25,v-71-i*10,50*(1-s.left/vessels[s.kind][3]),5,brass,2)
 }else{
 let [x,v]=pos(...route[Math.min(i,route.length-1)])
 local(x,v+2*Math.sin(t*2+i),()=>shipArt(s.kind==='frigate'),s.kind==='frigate'?.93:.76)
 }
 }
 }
}
function engineering(p){
 if(p.type==='yard'){
 for(let i=-3;i<=3;i++)block(0,i*8,27,3.7,0,4,'#a24e2d','#612f28',i%2?'#d5964e':'#f6b967')
 block(-15,0,9,20,4,19,'#efa65e','#944331',ivory)
 local(-15,-8,()=>roof(11,21,24,8,true))
 for(let i of p.level===2?[-1,1]:[1]){
 local(i*22,-4,()=>{
 box(-3,-48,6,48,'#99532b');line('#ffe090',1,[-2,-47],[-2,0])
 line('#743321',4,[-15,-47],[21,-56]);line('#c2832b',3,[0,-24],[19,-55])
 line(navy,1,[19,-55],[19,-31]);dot(19,-30,3,brass);flag(-1,-50,.65)
 })}
 poly('#884126',[-18,2],[5,11],[33,2],[22,14],[7,19],[-9,12])
 line('#ffe09a',2,[-18,2],[5,11],[33,2])
 return
 }
 if(p.type==='wall'){
 let h=19+p.level*7
 for(let axis of [0,1]){
 block(axis?0:20,axis?20:0,axis?31:6,axis?6:31,0,h,'#c29d78','#89786f',ivory)
 for(let i=-3;i<=3;i++)block(axis?i*9:20,axis?20:i*9,3,3,h,5,'#e9c79d','#97745b',ivory)
 }
 for(let [a,b] of [[-21,20],[20,-21],[20,20]]){
 block(a,b,8,8,0,h+8,'#dfba8c','#95796e',ivory)
 let [x,y]=P(a,b,h+8)
 for(let i of [-1,1])for(let j of [-1,1])block(a+i*6,b+j*6,2,2,h+8,5,'#d7ad82','#927060',ivory)
 arch(x-4,y+17,3,8,navy)
 }
 flag(0,10-h,.9);return
 }
 if(p.type==='beacon'){
 slab(19,19,0,8,'#dab685','#9c6753',ivory)
 for(let j=0;j<5;j++)slab(15-j,15-j,8+j*10,10,j%2?'#d14e32':ivory,j%2?'#932d29':'#c3a887',ivory)
 slab(15,15,58,4,navy,'#163344',ivory)
 slab(9,9,62,14,'#fff290',brass,ivory)
 for(let x of [-18,0,18])box(x-1,-77,2,17,navy)
 roof(12,12,77,12,true);flag(0,-89,.6);return
 }
 slab(23,18,0,32,'#d76c40','#963e29',ivory)
 roof(25,20,32,14,true)
 for(let x of [-20,-6,8]){arch(x,12-Math.abs(x)*.5,10,20,navy)}
 block(-12,-7,4,4,43,24,'#ae5537','#783628',navy)
 for(let j=0;j<3;j++)for(let i=0;i<=j;i++)dot(18+i*8-j*4,4+j*5,4,navy)
 flag(25,-25,.8)
}

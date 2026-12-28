function fleet(){return {wave:1,eta:72,wins:0,battle:null}}
city.navy??=fleet()
let effects=[],salvos=[],lastCheckpoint=0
const war=()=>city.navy.battle
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const reach=p=>p.type==='battery'?4+p.level:p.type==='beacon'?3+p.level:2+p.level
function formation(){
 let wave=city.navy.wave
 return {side:wave%3===0?'Both channels':wave%3===1?'West channel':'East channel',count:Math.min(11,3+Math.floor(wave*.8))}
}
function defenders(){
 let troops=ordered.filter(p=>!p.damage&&p.type==='barracks'),guns=ordered.filter(p=>!p.damage&&p.type==='battery')
 let crews=troops.reduce((a,p)=>a+p.level*2,0)
 return {troops,guns,crews}
}
// Each approach follows open water up to the first bank in its lane.
function lanes(){
 let wave=city.navy.wave,{count}=formation(),ships=[]
 for(let i=0;i<count;i++){
 let west=wave%3===1||wave%3===0&&i%2===0
 let banks=new Map()
 for(let p of ordered){
 let a=west?p.x:p.y
 banks.set(a,p)
 }
 let choices=[...banks.values()].filter(p=>p.type!=='bridge')
 if(!choices.length)choices=[...banks.values()]
 choices.sort((a,b)=>Math.abs(west?a.x:a.y)-Math.abs(west?b.x:b.y))
 let j=wave%3===0?Math.floor(i/2):i
 let bank=choices[j%Math.min(5,choices.length)]
 let boss=wave%3===0&&i===count-1
 let hp=(boss?2:1)*(32+Math.min(65,(wave-1)*5))
 ships.push({id:i,west,boss,hp,max:hp,tx:bank.x,ty:bank.y,wait:i*2.35,d:6.4,x:bank.x+(west?0:6.4),y:bank.y+(west?6.4:0)})
 }
 return ships
}
function frameFleet(ships){
 if(!ships.length)return
 let points=ships.flatMap(s=>[pos(s.tx,s.ty),pos(s.x,s.y)])
 let xs=points.map(a=>a[0]),ys=points.map(a=>a[1])
 let l=Math.min(...xs),r=Math.max(...xs),u=Math.min(...ys),b=Math.max(...ys)
 zoom=Math.min(1.09,(W-430)/(r-l+160),(H-380)/(b-u+170))
 pan=[90-(l+r)*zoom/2,36-(u+b)*zoom/2]
}
function launch(){
 if(war())return
 let n=city.navy
 n.battle={ships:lanes(),reload:{},guards:{},hits:0,kills:0,lost:0,cool:0,focus:null,clock:0,view:{zoom,pan}}
 n.battle.patrol=patrols(n.battle.ships)
 planning=false;panel=null;tool=null;hoverCell=null;speed=1;historyStack=[]
 frameFleet(war().ships)
 toast('Raid '+n.wave+'   ·   '+formation().side+'   ·   Click ships to fire')
 tone(146,1.3);tone(220,1.3,.25);tone(146,1,.6);save()
}
function burstAt(x,y,kind){
 effects.push({x,y,kind,start:t})
 if(kind==='hit'){tone(66,.45,0,.49);tone(96,.3,.04,.3)}
}
function damageShip(s,power){
 if(s.hp<=0)return
 s.hp=Math.max(0,s.hp-power)
 let [x,y]=pos(s.x,s.y)
 burstAt(x,y-15,'hit')
 if(!s.hp){war().kills++;burstAt(x,y,'sink')}
}
function fire(s){
 let b=war();if(!b)return
 if(!s||s.hp<=0||s.wait>0)return toast('Waiting for enemy sails')
 b.focus=s.id
 if(b.cool>0){toast('Guns focused   ·   Salvo reloading');save();return}
 b.cool=reloadTime()
 let [x,y]=pos(s.x,s.y)
 for(let i=-1;i<=1;i++)salvos.push({x:x-80+i*26,y:y-190,X:x+i*18,Y:y,start:t})
 for(let q of b.ships)if(!q.wait&&dist(q,s)<1.9)damageShip(q,q===s?24:12)
 save()
}
function priority(b){return b.ships.filter(s=>s.hp&&!s.wait).sort((a,d)=>(d.id===b.focus)-(a.id===b.focus)||a.d-d.d)}
function finishRaid(){
 let n=city.navy,b=war(),reward=b.kills*8+(b.hits?0:40+5*n.wave)
 city.coins+=reward
 if(!b.hits)n.wins++
 let result=b.hits?b.hits+(b.hits===1?' landing':' landings')+'   ·   -'+b.lost+' crowns':'Harbour defended!'
 toast(result+'   ·   +'+reward+' prize money')
 n.result=result+'   ·   +'+reward
 zoom=b.view.zoom;pan=b.view.pan
 n.battle=null;n.wave++;n.eta=Math.max(54,88-3*n.wave)
 speed=1;effects=[];salvos=[];expiry=performance.now()+5300
 tone(330);tone(b.hits?247:494,.75,.2);save()
}
function navyTick(dt){
 let n=city.navy,b=war()
 if(!b){
 buildHulls(dt)
 let prev=n.eta;n.eta-=dt
 if(prev>15&&n.eta<=15){speed=1;tone(175,1.4);toast('Enemy sails!   ·   '+formation().side+' in 15 seconds')}
 if(n.eta<=0)launch()
 return
 }
 b.clock+=dt;b.cool=Math.max(0,b.cool-dt)
 let {troops,guns,crews}=defenders()
 let lights=ordered.filter(p=>p.type==='beacon'&&!p.damage)
 for(let s of b.ships){
 if(s.wait>0){s.wait=Math.max(0,s.wait-dt);continue}
 if(!s.hp)continue
 s.d=Math.max(.86,s.d-dt*(s.boss?.275:.34)*(lights.some(g=>dist(g,s)<=reach(g))?.6:1))
 s.x=s.tx+(s.west?0:s.d);s.y=s.ty+(s.west?s.d:0)
 }
 let targets=priority(b)
 broadside(b,targets,dt)
 guns.forEach((g,i)=>{
 let id=key(g.x,g.y)
 b.reload[id]=Math.max(0,(b.reload[id]||0)-dt)
 if(b.reload[id])return
 let s=targets.find(q=>q.hp&&dist(q,g)<=reach(g))
 if(!s)return
 b.reload[id]=g.level===2?1.18:1.75
 let [x,y]=pos(g.x,g.y),[X,Y]=pos(s.x,s.y)
 salvos.push({x,y:y-48,X,Y:Y-8,start:t});burstAt(x,y-48,'smoke')
 damageShip(s,(i<crews?14:7)*g.level)
 })
 for(let s of targets){
 if(!s.hp||s.d>.86)continue
 let p=at(s.tx,s.ty)
 if(p.type==='wall'&&!p.damage){
 let id=key(p.x,p.y)
 if((b.guards[id]||0)<wallPower(p)){
 b.guards[id]=(b.guards[id]||0)+1
 damageShip(s,s.hp);toast('The sea wall held!');continue
 }}
 let guard=troops.find(g=>!g.damage&&dist(g,p)<=reach(g)&&(b.guards[key(g.x,g.y)]||0)<g.level)
 if(guard){
 let id=key(guard.x,guard.y);b.guards[id]=(b.guards[id]||0)+1
 damageShip(s,s.hp);toast('Marines repelled a landing');continue
 }
 let loss=Math.min(city.coins,25+5*n.wave)
 city.coins-=loss;b.lost+=loss;b.hits++;s.hp=0
 if(p.type!=='tower')p.damage=2
 burstAt(...pos(p.x,p.y),'hit')
 toast(items[p.type][0]+' raided   ·   -'+loss+' crowns')
 }
 if(b.ships.every(s=>!s.hp)){
 b.end??=b.clock
 if(b.clock-b.end>1.1)finishRaid()
 }
 else if(b.clock-lastCheckpoint>2||b.clock<lastCheckpoint){lastCheckpoint=b.clock;save()}
}
function military(p){
 let fort=p.type==='battery',h=fort?36:28
 slab(26,24,0,6,'#a59079','#665355',ivory)
 if(!fort){
 block(-8,-9,16,14,4,30,'#d05a3f','#873e38',ivory)
 local(1,-8.5,()=>{roof(19,17,35,13,true);arch(-10,6,9,15,navy)})
 for(let i=0;i<3+p.level*2;i++){
 let x=i*7-14,y=13-Math.abs(x)*.32
 walker(x,y,0);box(x-2,y-13,4,4,navy);dot(x,y-14,1.8,brass)
 line('#594133',1,[x+3,y],[x+3,y-17])
 }
 flag(29,-3,1.6)
 for(let x of [-36,36])block(x/2,-x/2,5,5,1,16,'#d5af86','#946454',ivory)
 return
 }
 slab(21,21,6,h,'#c7ab87','#77686b','#5b5960')
 for(let j of [0,1])wall(j,21,21,()=>{
 for(let z=8;z<42;z+=7)box(0,-z,42,1,'#45393836')
 for(let u of [8,21,34])arch(u,-14,5,15,navy)
 box(0,-39,42,4,ivory)})
 for(let i=-1;i<=1;i++)for(let j of [-1,1]){
 block(18*j,i*17,4,4,42,7,'#ebd3a8','#a57b62',ivory)
 if(!i)block(0,18*j,4,4,42,7,'#ebd3a8','#a57b62',ivory)
 }
 for(let d of p.level===2?[-1,1]:[1]){
 dot(d*6,-45,10,'#383342',7);line(navy,9,[d*6,-48],[d*28,-46])
 dot(d*28,-46,5,brass);dot(d*28,-46,3,'#211d26')
 }
 flag(-16,-49,1.15)
}
function raider(s){
 let [x,y]=pos(s.x,s.y)
 local(x,y,()=>{
 let dir=s.west?1:-1
 c.save();c.scale(dir,1)
 for(let j=0;j<7;j++){
 let a=(t*12+j*6)%42
 line('#f1fff4ac',2,[-25-a,6+j%3*3],[-13-a,6+j%3*3])}
 dot(0,4,38,'#0c465b99',9)
 poly('#382431',[-37,-17],[1,-10],[40,-18],[25,3],[-22,5])
 line('#e49b40',3,[-36,-16],[0,-9],[38,-17])
 for(let i=-2;i<=2;i++)dot(i*10,-4-Math.abs(i),2.3,brass)
 for(let j of [-1,1]){
 local(j*13,j===1?-15:-19,()=>{
 line('#452732',3,[0,3],[0,-50])
 c.beginPath();c.moveTo(-14,-42);c.lineTo(13,-42);c.quadraticCurveTo(23,-22,13,-8);c.lineTo(-14,-8);c.quadraticCurveTo(-3,-25,-14,-42)
 fill(s.boss?'#281c35':'#a61d35');stroke('#ff9958',1.4)
 line('#fff0bc',2,[-4,-15],[9,-27]);line('#fff0bc',2,[9,-15],[-4,-27])
 dot(2,-29,6,ivory);box(-1,-30,7,9,ivory)
 for(let u of [0,5])dot(u,-29,1.6,navy)
 poly('#251c34',[0,-50],[-18,-48],[-11,-45],[-19,-41],[0,-43])
 },j===1?1:.8)}
 c.restore()
 box(-28,-83,56,7,deep,3);box(-26,-81,52*s.hp/s.max,3,'#ff5537',1)
 if(war().focus===s.id){c.beginPath();c.ellipse(0,0,46,16,0,0,TAU);stroke('#fff28b',2)}
 },s.boss?1.26:1)
}
function navalScene(){
 let b=war()
 c.save();c.translate(...origin());c.scale(zoom,zoom)
 renderFleet(b)
 for(let p of ordered)if(p.damage){
 let [x,y]=pos(p.x,p.y)
 for(let j=0;j<6;j++){let v=(t*18+j*7)%42;dot(x+v*.45,y-34-v,4+v*.22,'#452e3490')}
 dot(x,y-28,11,'#823825');text(p.damage,x,y-27,14,paper)
 }
 if(!b&&(martial||planning||city.navy.eta<=15)){
 let points=lanes()
 for(let s of points){
 let [x,y]=pos(s.tx,s.ty),d=s.west?-1:1
 line('#ac3020',4,[x+d*92,y+46],[x+d*52,y+26])
 poly('#fff1aa',[x+d*42,y+21],[x+d*69,y+21],[x+d*59,y+43]);stroke('#bc4225',2)
 }
 }
 let show=ordered.filter(p=>['battery','barracks','beacon'].includes(p.type)&&!p.damage)
 if(!b&&hoverCell&&['battery','barracks','beacon'].includes(tool)&&!plan(...hoverCell,tool).error)
 show.push(plan(...hoverCell,tool).p)
 for(let p of show)if(planning||tool===p.type||hoverCell&&at(...hoverCell)===p){
 let r=reach(p)*Math.SQRT2
 c.beginPath();c.ellipse(...pos(p.x,p.y),r*64,r*32,0,0,TAU)
 fill('#ffec7110');stroke(p.type==='battery'?'#ffeb89':p.type==='beacon'?'#fca792':'#cdffdf',2)
 }
 if(b){
 for(let s of b.ships)if(!s.wait&&s.hp){
 c.save();c.setLineDash([6,9]);c.lineDashOffset=-t*16
 line('#fce9af9a',1.8,pos(s.x,s.y),pos(s.tx,s.ty));c.restore()
 }
 for(let s of b.ships)if(!s.wait&&s.hp)raider(s)
 for(let a of salvos){
 let f=Math.min(1,(t-a.start)/.24),u=a.x+(a.X-a.x)*f,v=a.y+(a.Y-a.y)*f-Math.sin(f*PI)*43
 line('#ffcf6a',2,[u,v],[u-7,v-4]);dot(u,v,4,'#352937')
 }
 for(let e of effects){
 let f=t-e.start
 if(e.kind==='smoke'){
 for(let j=0;j<6;j++)dot(e.x+j*3,e.y-f*28+Math.sin(j)*6,Math.max(0,1-f)*8,f<.16?'#ffcd55':'#f6dcc595')
 continue
 }
 for(let j=0;j<12;j++){
 let a=TAU*j/12,r=Math.min(.55,f)*(36+j*4)
 dot(e.x+Math.sin(a)*r,e.y+Math.cos(a)*r-f*22,Math.max(0,1-f)*10,e.kind==='sink'?'#fffbd9bd':f<.32?j%2?'#ff7b13':'#fff4ad':'#462e3975')
 }}
 }
 effects=effects.filter(a=>t-a.start<1);salvos=salvos.filter(a=>t-a.start<.24)
 c.restore()
}
function fleetClick(x,y){
 let [a,d]=origin()
 for(let s of priority(war())){
 let [u,v]=pos(s.x,s.y)
 if(Math.abs((x-a)/zoom-u)<47&&Math.abs((y-d)/zoom-v+34)<57){fire(s);return}
 }
}
function navyHUD(){
 let n=city.navy,b=war(),f=formation(),{guns,crews}=defenders(),urgent=n.eta<16||b
 let x=154
 plate(x,288,266,132,urgent?'#7b2c2d':deep,'#dda55f')
 label('SEA RAID   '+n.wave,x-29,245,13,'#ffcf78')
 text(b?b.ships.filter(s=>s.hp).length+' left':Math.ceil(n.eta)+'s',x+91,246,17,paper)
 title(f.side,x,270,24,paper)
 text(guns.length+(guns.length===1?' battery':' batteries')+'    ·    '+crews+' crews',x,294,15,paper)
 button(x,325,236,b?'TRACK FLEET':'DEFENSES    /    RAID NOW',()=>{if(b)frameFleet(b.ships.filter(s=>s.hp));else panel='defense'},rust)
 if(!b&&martial){
 plate(x,395,266,65,deep)
 label('WARSHIPS',x,382,12,'#ffcb71')
 text(fleetStatus(),x,408,16,paper)
 }
 if(!b)return
 let X=W/2,Y=H-78
 plate(X,Y,890,110,deep)
 label('HARBOUR COMMAND',X-258,Y-26,14,'#ffc976')
 title(b.kills+' sunk    ·    '+b.hits+' landed',X-258,Y+11,26,paper)
 button(X+35,Y,200,b.cool?'RELOAD   '+Math.ceil(b.cool)+'s':'FIRE SALVO   F',()=>fire(priority(b)[0]),rust)
 button(X+272,Y,210,speed?'PAUSE   /   SPACE':'RESUME   /   SPACE',()=>speed=speed?0:1)
}
function briefing(){
 let n=city.navy,f=formation(),x=W/2,y=H/2
 title('Raid '+n.wave+'   ·   '+f.side+'   ·   '+f.count+' ships',x,y-170,28,rust)
 let rows=[
 ['Coastal guns','Build batteries by red arrows. Barracks crew guns and block landings.'],
 ['Shipyards','Build near open water. Order a cutter or frigate from the Military tab.'],
 ['Fortifications','Sea walls stop landings. Beacons slow ships. Arsenals speed up reloads.'],
 ['Fire a salvo','Click a sail or press F. Repel raiders to protect buildings and crowns.']]
 rows.forEach(([a,b],i)=>{
 title(a,x-274,y-113+i*65,23,pine,'left');prose(b,x-274,y-86+i*65,18,ink,'left')})
 prose(n.result||'Choose Plan Defenses to build first. Construction stops during combat.',x,y+163,19,rust)
 button(x-145,y+231,260,'PLAN DEFENSES',()=>{panel=null;planning=true;servicePage=false;martial=true;tool='battery';homeView()})
 button(x+145,y+231,260,'START RAID NOW',launch,rust)
}

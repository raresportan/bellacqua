const services={
 school:['education',3],academy:['education',5],
 clinic:['health',3],hospital:['health',5],
 theatre:['culture',3],fair:['culture',5]
}
const serviceNames=Object.keys(services)
const sectors=['education','health','culture'],sectorNames=['Education','Health','Entertainment']
const sectorPaint=['#276891','#207b5c','#b34342']
let servicePage=false,chapter=0
function showServices(){
 if(war())return
 switchBar(false);servicePage=true
}
const radius=p=>services[p.type][1]+p.level-1
const covers=(p,q)=>Math.abs(p.x-q.x)+Math.abs(p.y-q.y)<=radius(p)
function serviceInfo(p){
 let [sector]=services[p.type]
 return sectorNames[sectors.indexOf(sector)]+'   ·   '+radius(p)+' steps'
}
function census(s){
 let buildings=list().filter(p=>!p.damage)
 let sites=buildings.filter(p=>services[p.type])
 let homes=buildings.filter(p=>p.type==='home')
 Object.assign(s,{education:0,health:0,culture:0,served:0,homes:homes.length,
 advanced:sites.filter(p=>p.level===2).length,
 fleetSize:buildings.reduce((n,p)=>n+(p.hulls?.filter(h=>!h.left).length||0),0),
 streak:city.streak||0})
 for(let h of homes){
 let mask=0
 for(let p of sites)if(covers(p,h)){
 mask|=1<<sectors.indexOf(services[p.type][0])
 if(mask===7)break
 }
 for(let i=0;i<3;i++)if(mask&(1<<i))s[sectors[i]]++
 if(mask===7)s.served++
 }
 s.schoolIncome=s.education*2
 s.ticketIncome=s.culture*(buildings.some(p=>p.type==='fair')?2:1)
 s.income+=s.schoolIncome+s.ticketIncome
 s.appeal+=s.culture*3
 s.careGrowth=Math.floor(s.health/2)
}
function healthyYear(s){
 return s.served>=20&&s.pop>=360&&s.food>=s.pop&&s.beds>=s.pop
}
function serviceOverlay(){
 if(war()||!servicePage)return
 let sites=ordered.filter(p=>services[p.type]&&!p.damage)
 let q=hoverCell&&at(...hoverCell),proposed=null
 if(hoverCell&&services[tool]){
 let v=plan(...hoverCell,tool)
 if(!v.error)proposed=v.p
 }
 let active=proposed||(q&&services[q.type]?q:null)
 c.save();c.translate(...origin());c.scale(zoom,zoom)
 if(active){
 let r=radius(active),col=sectorPaint[sectors.indexOf(services[active.type][0])]
 let [x,y]=pos(active.x,active.y)
 box(x-64*r,y-32*r,128*r,64*r,col+'1a',4);stroke('#ffea8d',2)
 }
 for(let h of ordered)if(h.type==='home'&&!h.damage){
 let [x,y]=pos(h.x,h.y)
 let marks=sectors.map(k=>sites.some(p=>services[p.type][0]===k&&covers(p,h)))
 local(x,y+(planning?19:16),()=>{
 box(-19,-7,38,14,deep,6)
 marks.forEach((on,i)=>{
 let gain=!on&&proposed&&services[proposed.type][0]===sectors[i]&&covers(proposed,h)
 dot((i-1)*11,0,4,on?['#6edbff','#87f7a5','#ff8a86'][i]:gain?'#ffd55c':'#566674')
 if(gain)stroke(ivory,1)
 })
 })
 }
 c.restore()
}
function servicesCard(s){
 plate(154,438,266,143,deep)
 label('HOMES SERVED',154,389,12,'#ffcb71')
 sectors.forEach((k,i)=>{
 let y=417+i*26
 dot(42,y-1,4,['#6edbff','#87f7a5','#ff8a86'][i])
 text(sectorNames[i],56,y,15,paper,'Label','left')
 text(s[k]+' / '+s.homes,262,y,15,paper,'Label','right')
 })
 hit(154,438,266,143,()=>panel='report','Open the public services report')
}
function serviceReport(s,x,y){
 let lines=[
 'Each home with access earns two extra crowns per season.',
 'Two served homes bring one extra arrival. Nearby repairs take one season.',
 'Each served home adds three appeal. A carnival doubles ticket income.']
 let stats=['+'+s.schoolIncome+' crowns','+'+s.careGrowth+' arrivals','+'+s.ticketIncome+' crowns']
 sectors.forEach((k,i)=>{
 let v=y-160+i*107
 title(sectorNames[i],x-263,v,28,sectorPaint[i],'left')
 text(s[k]+' / '+s.homes+' homes    ·    '+stats[i],x+264,v,17,ink,'Label','right')
 prose(lines[i],x-263,v+34,17,ink,'left')
 line('#d0a570',1,[x-264,v+66],[x+264,v+66])
 })
 title(s.served+' homes have all three services',x,y+158,27)
 prose('Blue, green and red dots show access. Gold previews new coverage.',x,y+190,18)
 button(x,y+249,270,'BACK TO CITY',()=>panel=null)
}
function showBook(){
 chapter=Math.min(3,Math.floor(city.mission/5));panel='book'
}
function charterBook(s,x,y){
 let base=chapter*5
 for(let i=0;i<4;i++){
 let u=x+(i-1.5)*134
 let hot=hit(u,y-172,125,40,()=>chapter=i)
 box(u-61,y-192,122,40,i===chapter?deep:hot?'#ffcd72':'#ead8b4',8)
 label((i*5+1)+' – '+(i*5+5),u,y-170,15,chapter===i?paper:ink)
 }
 missions.slice(base,base+5).forEach(([name,goal,k,total,prize],i)=>{
 let j=base+i,v=y-106+i*63,done=j<city.mission,now=j===city.mission
 if(now)box(x-292,v-30,584,58,'#f1deb1',8)
 text(j+1,x-265,v,17,rust)
 title(name,x-230,v-11,23,now?rust:ink,'left')
 text(goal,x-230,v+14,15,ink,'Label','left')
 if(done)label('COMPLETE',x+211,v,13,pine)
 else{
 coin(x+181,v-8,.69);text('+'+prize,x+226,v-7,16,rust)
 if(now)text(s[k]+' / '+total,x+212,v+15,14,ink)
 }
 })
 let m=missions[city.mission]
 prose(m?.[5]||'Choose your next project in the construction menu.',x,y+201,18,ink)
 button(x,y+256,270,!war()&&city.mission>=8&&m?'PLAN NEXT CHARTER':'RETURN',()=>{
 panel=null
 if(war()||!m||city.mission<8)return
 if(m[2]==='fleetSize')switchBar(true)
 else if(m[2]==='pop')switchBar(false)
 else showServices()
 })
}
function serviceBuilding(p){
 let k=p.type,big=p.level===2
 if(k==='fair'){
 dot(0,0,41,'#a93d39',19);dot(0,-5,41,'#ffc859',19)
 for(let i=0;i<10;i++){
 let a=i*TAU/10,x=35*Math.cos(a),y=14*Math.sin(a)-5
 line('#bc6a30',2,[x,y],[x,y-33])
 dot(x,y-12,5,i%2?ivory:'#176875',3);dot(x+4,y-15,2.4,ivory)
 }
 for(let i=0;i<16;i++){
 let a=i*TAU/16,b=a+TAU/16
 let point=u=>[43*Math.cos(u),-40+16*Math.sin(u)]
 poly(i%2?ivory:'#d3383b',[0,-69],point(a),point(b))
 dot(...point(a),3,brass)
 }
 flag(0,-69,.78);tent(-28,12,'#ed5a44',.58);if(big)tent(28,12,'#15789a',.6)
 return
 }
 let medical=k==='clinic'||k==='hospital',arts=k==='theatre',grand=k==='academy'||k==='hospital'
 let a=grand?25:22,b=grand?21:17,h=(grand?56:38)+(big?13:0)
 slab(a+2,b+2,0,4,'#e1ba86','#9c7566',ivory)
 slab(a,b,3,h,medical?'#fff5ce':arts?'#aa3b46':'#eab15f',medical?'#98c4ba':arts?'#682c43':'#cb7446',ivory)
 for(let side of [0,1])windows(side,a,b,h,3,grand?3:2,medical?pine:navy,true)
 slabTrim(a,b,h);roof(a+2,b+2,h+4,15,medical||k==='academy')
 if(k==='academy'){
 dome(0,-h-13,.84)
 for(let side of [0,1])wall(side,a,b,w=>{
 for(let i=0;i<=3;i++)box(w*i/3-1.6,-h,3.2,h,ivory)
 })
 }
 if(k==='school'){
 block(-8,-6,6,6,h+9,17,ivory,'#bc7853',ivory)
 arch(-6,-h-10,6,9,navy);dot(-6,-h-14,2,brass)
 local(-2,-7,()=>roof(8,8,h+21,10,true))
 }
 if(medical){
 if(grand)for(let x of [-25,25])local(x,-h+5,()=>{slab(9,9,0,16,ivory,'#91afb2',ivory);roof(10,10,16,9,true)})
 box(-10,-h-17,20,20,pine,5);stroke('#fff3c6',1.4)
 box(-7,-h-9,14,4,ivory);box(-2,-h-14,4,14,ivory)
 }else if(arts){
 for(let side of [0,1])wall(side,a,b,w=>{
 box(1,-h+1,w-2,18,'#8e163f')
 for(let j=2;j<w;j+=5)dot(j,-h+17,1.3,brass)
 for(let x of [3,w-6]){box(x,-h,4,h,ivory);box(x-1,-h,6,5,brass)}
 })
 for(let i of [-1,1])local(i*6,-h-8+i*2,()=>{
 c.rotate(i*.3);dot(0,0,7,i>0?ivory:brass,9)
 for(let j of [-3,3])dot(j,-1,1.6,navy,1)
 line(navy,1.4,[-3,4],[0,4+i*2],[3,4])
 })
 }else{
 for(let i of [-1,1])poly(ivory,[0,-21],[i*10,-24],[i*10,-12],[0,-9])
 line('#784227',1,[0,-21],[0,-9])
 }
 if(big)flag(-24,-h-2)
 tree(-36,4,.72,true);flowers(23,13,1.14)
}

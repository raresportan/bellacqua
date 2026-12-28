const paper='#fff6df',ink='#153e4c',rust='#a44525',gold='#c28840',deep='#143b47'
let zones=[],mouse=[-1,-1],hoverCell=null,tool=null,panel=null,selected=null,notice='',expiry=0
function text(str,x,y,size=18,k=ink,font='Label',align='center',space=0){
 c.save();c.textBaseline='middle';c.textAlign=align;c.font=size+'px '+font;c.fillStyle=k
 if(space&&'letterSpacing' in c)c.letterSpacing=space+'px'
 c.fillText(str,x,y);c.restore()
}
const title=(s,x,y,sz=30,k=ink,align='center')=>text(s,x,y,sz,k,'Title',align)
const label=(s,x,y,sz=13,k=ink,align='center')=>text(s,x,y,sz,k,'Label',align,1.3)
const prose=(s,x,y,sz=20,k=ink,align='center')=>text(s,x,y,sz,k,'Prose',align)
function plate(x,y,w,h,k=paper,edge='#dbac67',r=14){
 c.save();c.shadowColor='#09344755';c.shadowBlur=9*dpi;c.shadowOffsetY=4*dpi
 box(x-w/2,y-h/2,w,h,k,r);c.restore()
 stroke('#724827',1.4);c.beginPath();c.roundRect(x-w/2+4,y-h/2+4,w-8,h-8,r-3);stroke(edge,1.25)
}
function hit(x,y,w,h,fn,tip){
 let inside=(a,b)=>Math.abs(a-x)<=w/2&&Math.abs(b-y)<=h/2
 zones.push({inside,fn,tip})
 return inside(...mouse)
}
function button(x,y,w,s,fn,k=deep){
 let hot=hit(x,y,w,42,fn)
 plate(x,y,w,42,hot?'#267c77':k,'#dfae63',9);label(s,x,y+1,14,paper)
}
function badge(x,y,s,fn,tip,on=false){
 let hot=hit(x,y,42,42,fn,tip)
 box(x-19,y-19,38,38,on?rust:hot?'#f0d7a4':'#f9e9c5',10)
 text(s,x,y+1,21,on?paper:ink,'Arial')
}
function coin(x,y,s=1){
 local(x,y,()=>{
 dot(0,2,12,'#974020');dot(0,0,12,'#ffb32f');dot(0,0,9,'#e88b1b');stroke('#ffe892',1.5)
 poly('#fff1aa',[0,-7],[5,0],[0,7],[-5,0])
 },s)
}
function icon(name,x,y){
 local(x,y,()=>{
 if(name==='coins')coin(0,0,1.22)
 if(name==='pop'){
 for(let i of [-1,1,0]){
 let u=i*10,v=i?1:4
 dot(u,v-8,i?5:6,i?gold:ink);box(u-6,v-2,12,12,i?gold:ink,5)}
 }
 if(name==='food'){
 poly('#c87320',[-14,-9],[-14,9],[-3,0])
 dot(2,0,13,'#db671f',8);dot(4,2,10,'#ffb02b',5);dot(9,-2,2,ink)
 poly('#d27719',[-5,-6],[2,-13],[5,-7])
 }
 if(name==='appeal'){
 for(let i=0;i<8;i++){c.rotate(PI/4);dot(0,9,5,'#dc553c',7)}
 dot(0,0,7,'#ffbe3f');dot(0,0,4,rust)
 }
 })
}
function crest(x,y){
 local(x,y,()=>{
 poly('#bd542e',[-25,-28],[25,-28],[25,8],[19,20],[0,32],[-19,20],[-25,8]);stroke(gold,2)
 line('#ffc865',1.5,[-21,-24],[21,-24],[21,8],[15,17],[0,27],[-15,17],[-21,8],[-21,-24])
 line(paper,2,[0,-17],[0,7]);poly(paper,[-3,-15],[-3,3],[-15,3])
 poly('#ffca62',[3,-11],[13,3],[3,3]);poly(paper,[-15,6],[15,6],[9,12],[-9,12])
 line('#ffcf7e',2,[-9,16],[0,18],[9,16])
 })
}
function header(s){
 plate(170,58,298,78);crest(65,57)
 title('Bellacqua',109,46,39,ink,'left')
 label(city.pop<75?'LAGOON VILLAGE':city.pop<140?'MERCHANT PORT':'MARITIME CAPITAL',111,77,12,rust,'left')
 hit(170,58,298,78,()=>panel='ledger','Open the city ledger to set taxes')
 let X=W/2
 plate(X,58,704,78)
 let values=[['coins','CROWNS',city.coins,'+'+s.income],['pop','PEOPLE',s.pop+' / '+s.beds,''],['food','FOOD',s.food,s.food>=s.pop?'+'+(s.food-s.pop):s.food-s.pop],['appeal','APPEAL',s.appeal,'']]
 values.forEach(([k,name,v,bonus],i)=>{
 let u=X-329+175*i
 if(i)line('#dbbc85',1,[u-15,37],[u-15,79])
 icon(k,u+12,57);label(name,u+40,41,12,rust,'left')
 text(v,u+40,70,String(v).length>7?19:23,ink,'Label','left')
 if(bonus!=='')text(bonus,u+119,69,14,bonus<0?rust:pine)
 })
 hit(X,58,704,78,()=>panel='ledger','Open the city ledger to set taxes')
 let r=W-170
 plate(r,58,298,78)
 title(['Spring','Summer','Autumn','Winter'][city.quarter],r-80,45,25)
 label('YEAR '+city.year,r-80,72,12,rust)
 line('#dab471',3,[r-125,84],[r-35,84]);line(pine,3,[r-125,84],[r-125+90*city.elapsed/24,84])
 ;[0,1,3].forEach((value,i)=>badge(r-4+i*49,58,['Ⅱ','▶','»'][i],()=>speed=value,['Pause','Normal speed','Triple speed'][i],speed===value))
 let m=missions[city.mission]
 plate(170,160,298,105,deep,'#ba9057')
 label(m?'CHARTER   '+(city.mission+1)+' / '+missions.length:'FREE BUILD',42,130,12,'#ffcb71','left')
 if(m){coin(248,130,.65);text('+'+m[4],279,131,14,paper)}
 title(m?m[0]:'The flourishing republic',41,157,24,paper,'left')
 text(m?m[1]:'All 20 charters complete',41,181,14,paper,'Label','left')
 line('#376068',5,[43,196],[297,196])
 line('#f6b44d',5,[43,196],[43+254*(m?Math.min(1,s[m[2]]/m[3]):1),196])
 hit(170,160,298,105,showBook,'Browse the charter book   ·   J')
 plate(W-128,138,214,58)
 badge(W-203,138,city.dusk?'☀':'☾',dusk,'Toggle lantern light')
 badge(W-153,138,'?',()=>panel='guide','How to play')
 badge(W-103,138,city.mute?'×':'♫',mute,'Music and effects')
 badge(W-53,138,'☰',()=>panel='menu','Game menu')
}
function toolbar(){
 let X=W/2,Y=H-82
 plate(X,Y,1200,133,deep,'#cca05b',19)
 for(let [i,name] of ['Civilian','Military'].entries()){
 let x=X-493,y=Y-39+78*i,on=martial===Boolean(i)
 let hot=hit(x,y,184,34,()=>switchBar(Boolean(i)),i?'Military   ·   V':'Civilian   ·   C')
 box(x-92,y-17,184,34,on?(i?rust:'#217b70'):hot?'#396374':'#234956',9)
 if(on)stroke('#ffcd75',2)
 local(x-64,y,()=>{
 if(i){
 poly('#faaf3f',[-11,-12],[11,-12],[10,4],[0,14],[-10,4])
 poly(rust,[-8,-9],[8,-9],[7,3],[0,10],[-7,3])
 line(paper,2,[0,-6],[0,6]);line(paper,2,[-5,0],[5,0])
 }else{
 poly('#ffd281',[-14,-5],[0,-14],[14,-5])
 for(let j of [-9,0,9])box(j-2,-3,4,12,paper)
 box(-14,10,28,3,'#ffd281')
 }
 })
 label(name.toUpperCase(),x+14,y+1,15,paper)
 if(on)poly('#ffda82',[x+74,y-5],[x+80,y],[x+74,y+5])
 }
 for(let [j,name] of ['Town','Services'].entries()){
 let x=X-493+(j?40:-54),w=j?100:75
 let hot=hit(x,Y,w,34,j?showServices:()=>switchBar(false),j?'Civilian services   ·   S':'Town buildings   ·   C')
 let on=!martial&&servicePage===!!j
 box(x-w/2,Y-15,w,30,on?'#ffcd72':hot?'#447476':'#265462',7)
 text(name,x,Y+1,15,on?ink:paper)
 }
 let group=martial?defense:servicePage?serviceNames:civil
 group.forEach((type,i)=>{
 let x=X-339+104*i,ship=vessels[type],spec=ship||items[type]
 let hot=hit(x,Y,102,115,()=>ship?dockyard(type):selectTool(type),spec[2])
 box(x-50,Y-56,100,112,tool===type?'#ffcd72':hot?'#fff5cf':ship?'#c5e9e3':'#f6e5bb',10)
 if(tool===type)stroke('#fff5cc',3)
 if(ship){
 local(x,Y+3,()=>shipArt(type==='frigate'),type==='frigate'?.77:.71)
 text(ship[3]+'s',x+32,Y-43,12,ink)
 }else{
 let p={type,x:0,y:0,level:1,axis:0}
 let scale={school:.56,academy:.43,clinic:.59,hospital:.48,theatre:.56,fair:.52,yard:.54,beacon:.43,wall:.65,arsenal:.57,barracks:.61,battery:.52,home:.49,shop:.76,mill:.55,church:.39,hall:.425,park:.68,bridge:.73,dock:.73}[type]
 local(x,Y-17+(['church','hall','beacon','academy','hospital','fair'].includes(type)?6:0),()=>drawLot(p,.7),scale)
 if(!servicePage&&(!martial||i<2))text((types.indexOf(type)+1)%10,x-38,Y-43,12,rust)
 }
 text(spec[0],x,Y+19,17,ink)
 coin(x-14,Y+40,.6);text(spec[1],x+9,Y+41,14,city.coins<spec[1]?rust:ink)
 })
 if(servicePage){
 for(let i=0;i<2;i++){
 let x=X+337
 button(x,Y-28+i*56,198,i?'CHARTERS    J':'COVERAGE',i?showBook:()=>panel='report',i?rust:pine)
 }
 }
 let r=X+525
 for(let [i,type,s] of [[0,'up','Improve'],[1,'remove','Remove']]){
 let y=Y-29+i*58
 let hot=hit(r,y,127,53,()=>selectTool(type),type==='up'?'Improve a building or strengthen a defense.':'Reclaim half the cost. The city must stay connected.')
 box(r-64,y-25,128,50,tool===type?rust:hot?'#397875':'#275660',9)
 text(type==='up'?'↑':'×',r-44,y,24,'#ffcf74','Arial')
 text(s,r+10,y+1,16,paper)
 }
 plate(W-55,H-134,64,234)
 badge(W-55,H-222,'▦',togglePlan,'Planning view   ·   P',planning)
 badge(W-55,H-178,'+',()=>changeZoom(1.16),'Zoom in')
 badge(W-55,H-134,'−',()=>changeZoom(.86),'Zoom out')
 badge(W-55,H-90,'⌖',homeView,'Center city')
 badge(W-55,H-46,'↶',undo,'Undo a change from this season')
}
function ribbon(s,y,k=deep){
 c.font='19px Prose'
 plate(W/2,y,Math.max(240,c.measureText(s).width+60),44,k,'#d7aa69',12)
 prose(s,W/2,y,19,paper)
}
function hud(){
 zones=[]
 let s=economy()
 header(s);navyHUD();if(!war()){toolbar();if(servicePage)servicesCard(s)}
 let hot=zones.slice().reverse().find(z=>z.inside(...mouse)),msg=hot?.tip
 if(!msg&&tool){
 if(items[tool]){
 let q=hoverCell&&plan(...hoverCell,tool)
 msg=q&&!q.error?items[tool][0]+'    ·    '+preview(q.p):'Choose a glowing plot to build    ·    Esc to cancel'
 }else{
 let p=hoverCell&&at(...hoverCell)
 msg=tool==='up'?(p?upgradeInfo(p):'Choose a building to improve'):(p?'Remove '+items[p.type][0]+'    ·    Refund '+refund(p):'Choose a building to remove')
 }}
 if(!msg&&hoverCell&&at(...hoverCell))msg=description(at(...hoverCell))
 if(!msg&&s.food<s.pop)msg='Food shortage! Add a fishery or a mill to keep residents.'
 if(!msg&&planning)msg='Planning view    ·    Click a plot to inspect it    ·    P returns to the city'
 if(!msg&&martial){
 let ports=yards()
 msg=!ports.length?'Build a shipyard by open water, then order a cutter or frigate.':
 ports.some(y=>!y.damage&&(y.hulls?.length||0)<y.level)?'Berth available   ·   Select a cutter or frigate to start construction.':
 'Warships patrol automatically. Improve a shipyard or build another for more berths.'
 }
 if(!msg&&servicePage)msg='Home dots show education, health and entertainment. Gold marks new coverage.'
 if(!msg&&city.mission===0)msg='Choose House below, then click a glowing plot in the lagoon.'
 if(war())msg='Click an enemy sail to fire a salvo   ·   Click during reload to focus your guns'
 if(msg)ribbon(msg,H-181)
 if(expiry>performance.now())ribbon(notice,135,'#853e29')
 else if(!speed&&!panel)ribbon('Paused    ·    Space to resume',135)
 if(panel)modal(s)
 canvas.style.cursor=zones.some(z=>z.inside(...mouse))?'pointer':tool?'crosshair':'grab'
}
function modal(s){
 zones=[]
 let x=W/2,y=H/2
 box(0,0,W,H,'#0c334b80')
 hit(x,y,W,H,()=>panel=null)
 let h=panel==='report'||panel==='book'||panel==='defense'||panel==='ledger'||panel==='guide'?618:424
 plate(x,y,665,h)
 hit(x,y,665,h,()=>{})
 badge(x+294,y-h/2+39,'×',()=>panel=null)
 title(({book:'Charter book',report:'Public services',defense:'Coastal defenses',ledger:'City ledger',guide:'The harbourmaster’s guide',menu:'Bellacqua',restart:'Found a new city?',win:'The flourishing republic'})[panel]||items[selected?.type]?.[0],x,y-h/2+56,41)
 line('#d0a570',1,[x-230,y-h/2+94],[x+230,y-h/2+94])
 if(panel==='book')charterBook(s,x,y)
 else if(panel==='report')serviceReport(s,x,y)
 else if(panel==='defense')briefing()
 else if(panel==='ledger'){
 let rows=[
 ['Residents',s.pop+' of '+s.beds+' beds'],['Food supply',s.food+' portions'],['Population next season',(s.growth>=0?'+':'')+s.growth],['Seasonal revenue','+'+s.income+' crowns'],['Appeal',s.appeal],['Connected plots',list().length+' / 441']]
 rows.forEach(([a,b],i)=>{
 text(a,x-248,y-187+i*32,19,ink,'Label','left');text(b,x+248,y-187+i*32,19,pine,'Label','right')})
 label('TAX RATE',x-247,y+22,13,rust,'left')
 ;['Low','Normal','High'].forEach((value,i)=>{
 let u=x-74+i*125
 let hot=hit(u,y+21,115,37,()=>{city.tax=i;save();tone(440)})
 box(u-56,y+3,112,36,i===city.tax?pine:hot?'#ffcd73':'#f1deb2',7)
 text(value,u,y+22,16,i===city.tax?paper:ink)
 })
 prose(['Fewer taxes attract four more settlers each season.','Balance tax revenue with new arrivals.','Higher taxes attract five fewer settlers each season.'][city.tax],x,y+58,16,rust)
 let m=missions[city.mission]
 plate(x,y+143,545,131,deep)
 label(m?'CHARTER '+(city.mission+1)+'   /   '+missions.length:'FREE BUILD',x,y+105,13,'#ffca73')
 title(m?m[0]:'The flourishing republic',x,y+141,31,paper)
 prose(m?m[1]+'    ·    '+s[m[2]]+' / '+m[3]:'The lagoon is yours to shape.',x,y+178,20,paper)
 button(x,y+253,239,'HOW TO PLAY',()=>panel='guide')
 }else if(panel==='guide'){
 let rows=[
 ['Build from the shore','Select a building, then click a marked plot. Bridges extend straight.'],
 ['Feed your city','Each resident needs one bed and one food. Keep fisheries on open water.'],
 ['Plan neighbourhoods','Gardens help homes and mills. Homes help markets within two steps.'],
 ['Grow every season','Every 24 seconds, collect taxes and welcome settlers. Appeal speeds growth.'],
 ['Make changes','Click a building to inspect it. Improve once, or remove for a half refund.'],
 ['Find your way','Drag to pan. Scroll to zoom. Space pauses. Esc cancels. Z undoes a build.']]
 rows.forEach(([a,b],i)=>{
 title(a,x-276,y-177+i*69,24,rust,'left');prose(b,x-276,y-149+i*69,18,ink,'left')})
 button(x,y+253,239,'BACK TO THE CITY',()=>panel=null)
 }else if(panel==='menu'){
 button(x,y-62,310,'RESUME',()=>panel=null)
 button(x,y-1,310,'HOW TO PLAY',()=>panel='guide')
 button(x,y+60,310,'NEW CITY',()=>panel='restart',rust)
 prose('Saved automatically on this Mac',x,y+144)
 }else if(panel==='restart'){
 prose('This replaces your saved city and all its progress.',x,y-38,23)
 button(x,y+41,260,'KEEP MY CITY',()=>panel=null)
 button(x,y+108,260,'START OVER',restart,rust)
 }else if(panel==='win'){
 crest(x,y-53);prose('All 20 charters are complete. Your republic can keep growing.',x,y+24)
 button(x,y+108,260,'KEEP BUILDING',()=>panel=null)
 }else if(selected){
 let p=selected
 title(description(p),x,y-71,25,pine)
 prose(items[p.type][2],x,y-26,18)
 prose(upgradeInfo(p),x,y+18,18,rust)
 if(upgradable(p))button(x-136,y+97,250,'IMPROVE   '+cost(p),()=>act(p,'up'))
 if(p.type==='yard'&&p.hulls?.length){
 let ship=p.hulls.at(-1),price=Math.floor(vessels[ship.kind][1]/2)
 button(x+(upgradable(p)?136:0),y+97,250,'RETIRE '+ship.kind.toUpperCase()+'   +'+price,()=>{
 remember();p.hulls.pop();city.coins+=price;panel=null;save()
 },rust)
 }else if(p.type!=='tower')button(x+(upgradable(p)?136:0),y+97,250,'REMOVE   +'+refund(p),()=>act(p,'remove'),rust)
 else button(x,y+97,250,'CITY LEDGER',()=>panel='ledger')
 }
}

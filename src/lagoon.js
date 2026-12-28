let planning=false,W,H,dpi,t=0,zoom=1,pan=[0,0],sea,pat,ordered=[],boats=[],built=null
function fit(){
 let scale=Math.min(innerWidth/1440,innerHeight/900)
 W=innerWidth/scale;H=innerHeight/scale;dpi=Math.min(2,devicePixelRatio)*scale
 canvas.width=Math.round(W*dpi);canvas.height=Math.round(H*dpi)
 ctx.setTransform(dpi,0,0,dpi,0,0)
}
function water(){
 sea=document.createElement('canvas');sea.width=1536;sea.height=1024
 let old=c;c=sea.getContext('2d')
 let r=random(173)
 box(0,0,1536,1024,'#37b9bb')
 for(let j=0;j<3200;j++){
 let a=r()*1536,b=r()*1024,u=20+r()*164,v=u*.39
 let k=['#14799b0d','#b0ffcf10','#056d9c12','#63f3ce19'][j%4]
 for(let x of [a,a<768?a+1536:a-1536])for(let y of [b,b<512?b+1024:b-1024])dot(x,y,u,k,v)}
 for(let j=0;j<24500;j++){
 let x=r()*1536,y=r()*1024,u=2+Math.pow(r(),4)*40
 line(j%3?'#d3ffe623':'#15719e26',.6+r()*2,[x,y],[x+u*.44,y-1],[x+u,y+.4])}
 c=old;pat=c.createPattern(sea,'repeat')
}
function boatPath(p){
 let parent=new Map(),queue=[]
 function add(x,y,last){
  if(at(x,y)||parent.has(key(x,y)))return
  let node={x,y,last};queue.push(node);parent.set(key(x,y),node)
 }
 for(let [a,b] of dirs)add(p.x+a,p.y+b,null)
 for(let cur of queue){
 if(Math.max(Math.abs(cur.x),Math.abs(cur.y))>=12){
 let points=[]
 for(let q=cur;q;q=q.last)points.unshift([q.x,q.y])
 return points
 }
 for(let [a,b] of dirs)add(cur.x+a,cur.y+b,cur)
 }
}
const slips=new Map()
function refresh(){
 ordered=list().sort((a,b)=>a.x+a.y-b.x-b.y||a.x-b.x)
 slips.clear()
 for(let p of ordered)if(p.type==='yard')slips.set(key(p.x,p.y),boatPath(p))
 boats=ordered.filter(p=>p.type==='dock').map(boatPath).filter(Boolean)
}
function ship(x,y,s,dir,color,phase){
 local(x,y+1.4*Math.sin(phase),()=>{
 c.scale(dir,1)
 for(let i=0;i<8;i++){
 let a=(phase*9+i*5)%40
 line('#f4fff5aa',1.4,[-15-a,3+i%3*2],[-7-a,2+i%3*2])}
 dot(0,4,27,'#0e647981',6);dot(1,2,27,'#d7ffff92',5)
 poly('#733c2a',[-23,-5],[27,-7],[17,3],[-15,4]);line('#f8ae43',2,[-21,-4],[24,-6])
 line('#6c4938',1.7,[0,-6],[0,-55])
 poly('#fff9dc',[-3,-51],[-5,-12],[-24,-10])
 c.beginPath();c.moveTo(2,-48);c.quadraticCurveTo(20,-33,23,-12);c.lineTo(3,-11);fill(color)
 poly('#fffcdfc9',[3,-36],[15,-28],[19,-22],[3,-25])
 poly('#e14328',[0,-56],[-13,-54],[0,-50])
 },s)
}
function pos(x,y){return [(x-y)*64,(x+y)*32]}
function origin(){return [W/2+pan[0],H/2-5+pan[1]]}
function cell(x,y){
 let [a,b]=origin(),u=(x-a)/zoom/128,v=(y-b)/zoom/64
 return [Math.round(v+u),Math.round(v-u)]
}
function diamond(x,y,k,edge,size=31){
 local(...pos(x,y),()=>{
 path([P(-size,-size),P(size,-size),P(size,size),P(-size,size)]);c.closePath();fill(k);stroke(edge,1.8)
 })
}
function paintCity(){
 let [ox,oy]=origin()
 c.save();c.translate(ox,oy);c.scale(zoom,zoom)
 let x0=-ox/zoom,y0=-oy/zoom
 box(x0,y0,W/zoom+2,H/zoom+2,pat)
 let r=random(3425)
 for(let i=0;i<1550;i++){
 let x=r()*2800-1400,y=r()*1900-950
 if(x<x0-50||y<y0||x>x0+W/zoom||y>y0+H/zoom)continue
 let a=.5+.5*Math.sin(t*2+i*22)
 line('#ffffff89',1.6,[x,y],[x+3+a*11,y-1])
 if(a>.95&&i%7===0){line(ivory,1.5,[x+6,y-5],[x+6,y+4]);line(ivory,2,[x,y],[x+13,y])}
 }
 for(let p of ordered){
 let [x,y]=pos(p.x,p.y)
 dot(x+10,y+17,98,'#91ffce2c',53);dot(x+7,y+16,70,'#1466815c',36)
 if(!planning)local(x,y+46,()=>{
 c.scale(1,-.64);c.globalAlpha=.21;c.drawImage(sprite(p),-70,-204,140,260)
 })
 for(let j=0;j<9;j++){
 let u=x+Math.sin(j*25+t*.5)*45,v=y+46+j*6
 line('#b6fff680',1.6,[u,v],[u+12,v])}
 for(let i of [0,1])if(!around(p)[i]){
 let a=i?-1:1
 if(city.dusk&&!planning&&p.type!=='bridge'){
 for(let j=0;j<11;j++){
 let drift=3*Math.sin(j+t*2+x)+2*Math.cos(j*2.7+y),r=2+3*Math.sin(j*1.6+x)**2
 line('#ffdf77cd',1.8,[x+a*27+drift-r,y+36+j*3],[x+a*27+drift+r,y+36+j*3])
 }
 }
 for(let j=0;j<3;j++){
 let v=y+45+j*4+Math.sin(t*1.6+j)
 line(j?'#d9fff888':'#f6fff1d9',j?1.5:3,[x,v],[x+32*a,v-15],[x+63*a,v-31])
 }}
 }
 if(!war())for(let i=0;i<boats.length;i++){
 let route=boats[i],len=route.length-1,progress=((t*.31+i*2.35+1)%(len*2))
 let d=Math.min(progress,len*2-progress),j=Math.min(len-1,Math.floor(d)),[x,y]=route[j],[a,b]=route[j+1]
 let [u,v]=pos(x+(a-x)*(d-j),y+(b-y)*(d-j))
 ship(u,v+8,.83,(a-x-b+y)*(progress>len?-1:1),i%2?'#f18b30':'#fff4cf',t+i)
 }
 let ghost=null
 if(tool&&items[tool]&&!panel){
 let seen=new Set()
 for(let p of ordered)for(let [a,b] of dirs){
 let x=p.x+a,y=p.y+b,id=key(x,y)
 if(seen.has(id)||at(x,y))continue
 seen.add(id)
 if(!plan(x,y,tool).error){
 diamond(x,y,'#bfffb744','#f7ffcada',29)
 let [u,v]=pos(x,y)
 line('#ffffed',2,[u-6,v],[u+6,v]);line('#ffffed',2,[u,v-5],[u,v+5])}
 }
 if(hoverCell){
 let [x,y]=hoverCell,q=plan(x,y,tool)
 if(!q.error)ghost=q.p
 else if(!at(x,y))diamond(x,y,'#ff553b45','#ffdfb6')
 }}
 let all=ghost?[...ordered,ghost].sort((a,b)=>a.x+a.y-b.x-b.y):ordered
 for(let p of all){
 let [x,y]=pos(p.x,p.y)
 if(x<x0-80||x>x0+W/zoom+80||y<y0-60||y>y0+H/zoom+210)continue
 let selected=hoverCell&&p===at(...hoverCell)
 local(x,y,()=>{
 if(p===ghost)c.globalAlpha=.79
 let age=built?.p===p?t-built.time:9
 if(age<.4)c.scale(1,1+Math.sin(age*12)*(.4-age)*.55)
 if(planning){
 foundation(p)
 if(p.type!=='bridge'){
 let value=output(p)
 let tag=({home:'beds',mill:'food',dock:'food',shop:'tax',hall:'tax',church:'tax'})[p.type]
 box(-37,-14,74,28,p.type==='home'?deep:p.type==='dock'||p.type==='mill'?pine:rust,10)
 text(value?value+' '+tag:items[p.type][0],0,1,14,paper)
 }
 }else{
 drawLot(p,t*.87)
 if(p.type==='beacon'&&!p.damage){
 let pulse=(1+Math.cos(t*2.7))*.5
 for(let r=1;r<=4;r++)dot(0,-69,(3+pulse*4)*r,'#fff68835')
 dot(0,-69,3+pulse*2,'#ffffcd')
 }
 if(p!==ghost)activity(p)
 }
 if(selected||p===ghost){
 path([[0,-32],[64,0],[0,32],[-64,0]]);c.closePath();stroke(tool==='remove'?'#ff6045':'#fff49c',3)}
 if(age<1)for(let i=0;i<12;i++)dot(40*Math.sin(i*17),-age*85+Math.cos(i*13)*20,3*(1-age),ivory)
 })
 }
 c.restore()
 for(let i=0;i<8;i++){
 let x=(t*28+i*41)%(W+450)-180,y=160+Math.sin(i*5)*45+Math.sin(i+t*.48)*23
 let v=Math.sin(t*4+i)*4
 line('#266578aa',1.9,[x-9,y+v],[x,y+3],[x+9,y+v]);line('#fffbe5',1.8,[x-9,y+v-2],[x,y+1],[x+9,y+v-2])
 }
}
function walker(x,y,i){
 local(x,y,()=>{
 let col=['#c42b26','#faf4cf','#1a5672','#e67f13','#246a50'][i%5]
 dot(1,0,3.8,'#57382665',1.5)
 let a=Math.sin(9*t+i)*1.6
 for(let j of [-1,1])line('#44313a',1.3,[0,-3],[a*j,0])
 box(-2,-8,4,5,col,1)
 if(i%3)poly(col,[-1,-6],[1,-6],[3,-2],[-3,-2])
 dot(0,-9,2.1,'#df935a');dot(0,-10,2.3,i%2?'#623636':ivory,1.5)
 if(i%3===0)dot(0,-10,3.2,brass,.8)
 })
}
function lamp(p,side){
 if(around(p)[side])return
 let x=side?-27:27
 line('#23464a',1.8,[x,16],[x,4]);dot(x,16,2.1,'#36545a',1.2)
 box(x-2.1,1,4.2,5,'#ffecaf')
 poly('#205364',[x-3,1],[x,-2],[x+3,1])
}
function activity(p){
 let i=(p.x+12)*47+(p.y+12)*13
 if(p.type==='bridge'){
 let u=29*Math.sin(t*.38+i),z=14*(1-(u/32)**2)
 walker(...(p.axis?P(0,u,z):P(u,0,z)),i)
 return
 }
 for(let side=0;side<2;side++){
 lamp(p,side)
 if(!around(p)[side]){
 for(let v of [-20,20]){
 let [x,y]=side?P(v,31):P(31,v)
 dot(x+1,y,3,'#75452160',1.7)
 box(x-1.6,y-6,3.2,7,'#723922')
 dot(x,y-6,1.7,'#fff0bb',.9)
 }
 }
 if((i+side)%3===0&&p.type!=='shop')continue
 let u=Math.sin(t*.49+i+side*7)*24
 walker(...(side?P(u,27,1):P(27,u,1)),i+side)
 }
}
function twilight(){
 box(0,0,W,H,'#1c226da6')
 let [ox,oy]=origin()
 c.save();c.translate(ox,oy);c.scale(zoom,zoom)
 for(let p of ordered){
 let [x,y]=pos(p.x,p.y)
 if(p.type==='bridge')continue
 local(x,y,()=>{
 for(let side of [-1,1]){
 if(around(p)[side===1?0:1])continue
 let a=side*27,b=4
 for(let i=5;i>0;i--)dot(a,b,3*i,'#ffb83323')
 dot(a,b,2.3,'#fff3a2')
 }
 if(p.type==='home'||p.type==='hall'||p.type==='church'){
 let h=p.type==='home'?42+Math.abs(p.x*7+p.y*11)%5%2*14+20*(p.level-1):p.type==='hall'?61:54
 for(let side of [0,1]){
 let id=Math.abs(p.x*7+p.y*11)%5
 let home=p.type==='home'
 wall(side,home?20+id%3:25,home?17+id%4:22,w=>{
 let n=home?3:4
 for(let j=1;j<(home?p.level+1:3);j++)for(let i=0;i<n;i++){
 let u=w*(i+.5)/n,v=-j*h/(home?p.level+1:3)-(home?7:4)
 if((p.x+p.y+i+j)%3!==0){
 box(u-2.6,v-11,5.2,10,'#ffc450')
 box(u-2,v-10,1.7,8,'#fff0a5')
 dot(u,v-5,8,'#ffaa242e')}
 }
 })
 }}
 if(p.type==='tower')for(let u of [-13,13]){
 dot(u,-75,7,'#ffd975')
 line('#9e5530',1.6,[u,-80],[u,-75],[u+4,-73])
 }
 })
 }
 c.restore()
}

function world(){
 paintCity()
 if(city.dusk&&!planning)twilight()
 navalScene();serviceOverlay()
}

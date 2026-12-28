const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d')
let c=ctx
const PI=Math.PI,TAU=PI*2
function random(seed){let n=seed|0;return ()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)}
function path(a){c.beginPath();c.moveTo(...a[0]);for(let p of a.slice(1))c.lineTo(...p)}
function stroke(k,w=1){c.strokeStyle=k;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.stroke()}
function fill(k){c.fillStyle=k;c.fill()}
function poly(k,...a){path(a);c.closePath();fill(k)}
function line(k,w,...a){path(a);stroke(k,w)}
function dot(x,y,r,k,h=r){c.beginPath();c.ellipse(x,y,r,h,0,0,TAU);fill(k)}
function box(x,y,w,h,k,r=0){c.beginPath();c.roundRect(x,y,w,h,r);fill(k)}
function local(x,y,f,s=1){c.save();c.translate(x,y);c.scale(s,s);f();c.restore()}
const P=(u,v,z=0)=>[u-v,(u+v)*.5-z]
const ivory='#fff4d5',tile='#d74b2c',navy='#163e50',brass='#ffb331',pine='#236859'
function block(x,y,a,b,z,h,L,R,T){
 let p=(u,v,t)=>P(x+a*u,y+b*v,z+t*h)
 poly(L,p(-1,1,0),p(1,1,0),p(1,1,1),p(-1,1,1))
 poly(R,p(1,1,0),p(1,-1,0),p(1,-1,1),p(1,1,1))
 poly(T,p(-1,-1,1),p(1,-1,1),p(1,1,1),p(-1,1,1))
}
function slab(a,b,z,h,L,R,T){block(0,0,a,b,z,h,L,R,T)}
function wall(side,a,b,f){
 c.save();let [x,y]=P(a,b)
 c.transform(side?-1:1,-.5,0,1,x,y)
 f(2*(side?a:b));c.restore()
}
function flag(x,y,s=1){
 local(x,y,()=>{
 line('#734931',1.5,[0,3],[0,-26]);dot(0,-26,2,brass)
 poly('#c52f30',[0,-25],[9,-21],[21,-22],[15,-16],[21,-13],[9,-12],[0,-15])
 line('#ffcf66',1,[1,-23],[10,-20],[19,-21]);dot(6,-18,2,ivory)
 },s)
}
function tree(x,y,s=1,tall=false){
 local(x,y,()=>{
 dot(5,0,11,'#484b4740',4);line('#754432',3,[0,0],[0,-18])
 for(let [a,b,r,k] of [[1,-13,11,'#194f48'],[-2,-16,10,'#267457'],[-5,-18,7,'#5da444'],[-5,-22,5,'#acca49'],[2,-22,4,'#7eb538']]){
 dot(tall?a*.65:a,tall?b*1.52:b,tall?r*.62:r,k,tall?r*2:r*.94)}
 },s)
}
function flowers(x,y,s=1){
 local(x,y,()=>{
 for(let i=0;i<7;i++){
 dot(i*2-6,-2-Math.sin(i)*2,3.3,i%2?pine:'#619b38')
 dot(i*2-7,-3-Math.cos(i*2)*2,1.9,i%2?'#ff4665':'#ffe9a4')}
 },s)
}
function arch(x,y,w,h,k){
 c.beginPath();c.moveTo(x-w/2,y);c.lineTo(x-w/2,y-h+w/2)
 c.arc(x,y-h+w/2,w/2,PI,TAU);c.lineTo(x+w/2,y);fill(k)
}
function windows(side,a,b,h,n,stories,shutters,arcade=false){
 wall(side,a,b,width=>{
 for(let j=0;j<stories;j++){
 let dy=-j*h/stories-4
 for(let i=0;i<n;i++){
 let x=(i+.5)*width/n,w=arcade?width/n*.7:6.4
 if(!j&&(arcade||i===1)){
 arch(x,0,w+3,19,'#fff2c8');arch(x,0,w,17,navy)
 box(x-w/2+1,-11,1.5,11,'#986342')
 }else{
 box(x-6,dy-12,12,12,shutters);box(x-4,dy-13,8,14,ivory)
 box(x-3,dy-12,6,12,navy);box(x-2,dy-10,1.7,6,'#52838a')
 box(x-4.8,dy,9.6,1.6,'#fff6d8')
 if((j+i+side)%3===1)flowers(x,dy+1,.6)
 }}
 if(j)box(0,dy+2,width,1.5,'#fff3da88')
 }
 box(0,-h,width,4,'#70362b50')
 })
}
function roof(a,b,z,h,blue=false){
 let u=P(-a,-b,z),v=P(-a,b,z),w=P(a,b,z),q=P(a,-b,z)
 let A=P(-a*.55,0,z+h),B=P(a*.55,0,z+h)
 slab(a,b,z-3,3,'#883d29','#633336','#a34228')
 poly(blue?'#338783':'#cb4831',u,q,w,v)
 poly(blue?'#5cb7ab':'#f2773a',v,w,B,A)
 poly(blue?'#226271':'#b43826',w,q,B)
 poly(blue?'#3b9495':'#d65028',q,u,A,B)
 const lerp=(p,q,t)=>p.map((v,i)=>v+(q[i]-v)*t)
 for(let i=0;i<=16;i++)line(i%2?'#ffefae58':'#6923144a',1.2,lerp(v,w,i/16),lerp(A,B,i/16))
 for(let i=0;i<8;i++){
 line('#56262633',.8,lerp(v,A,i/8),lerp(w,B,i/8))
 line('#f8b26366',1,lerp(w,q,i/8),B)}
 line(blue?'#abe7c9':'#ffb057',2.4,v,A,B,w);line('#692f2d',1,w,q)
}
function house(p,merchant=false){
 let i=Math.abs(p.x*7+p.y*11)%5
 let [l,r]=[['#ffe29b','#cf8358'],['#fff2c8','#c69b81'],['#ff9569','#b85745'],['#ffcc6c','#d47040'],['#ffd6b4','#ca7567']][i]
 let a=20+i%3,b=17+i%4,h=42+(i%2)*14+20*(p.level-1)
 slab(a+2,b+2,0,4,'#ffecbd','#b09c80',ivory)
 slab(a,b,3,h,l,r,l)
 local(0,-3,()=>{windows(0,a,b,h,3,p.level+1,pine);windows(1,a,b,h,3,p.level+1,i%2?pine:'#b83d31')})
 slab(a+1,b+1,h+1,3,ivory,'#d7ad82',ivory)
 roof(a+3,b+3,h+6,16)
 block(-10,-5,3,3,h+15,14,ivory,'#ba6956','#ffe5aa')
 block(-10,-5,4,4,h+28,3,tile,'#953a2b','#ff8952')
 if(p.level>1)flag(9,-h-18,.72)
 tree(-36,-1,.76,true);flowers(23,16)
}
function dome(x,y,s){
 local(x,y,()=>{
 dot(0,0,20,'#955549',9);box(-19,-11,38,10,'#f9d99d');dot(0,-2,19,'#f9d99d',7)
 for(let i=-2;i<=2;i++)arch(i*7,4-i*i*1.1,3.8,10,navy)
 dot(0,-10,21,ivory,8)
 c.beginPath();c.arc(0,-12,20,PI,TAU);c.ellipse(0,-12,20,7,0,0,PI);fill('#126075')
 for(let i=4;i>=-3;i--){
 let a=i*4.5
 c.beginPath();c.moveTo(0,-34);c.quadraticCurveTo(a*1.1,-28,a,-6-a*a*.014)
 c.lineTo(-18,-10);c.quadraticCurveTo(-18,-30,0,-34)
 fill(['#69d2b6','#4ab997','#3ca69b','#339697','#248386','#207d83','#1b7279','#196675'][i+3])
 stroke('#f8d4808c',.85)}
 line('#ba7930',2,[0,-33],[0,-46]);dot(0,-39,3,brass);dot(0,-46,1.8,ivory)
 },s)
}
function civic(type){
 let bell=type==='tower',a=bell?13:25,b=bell?13:22,h=bell?95:type==='hall'?61:54
 if(bell){slab(22,22,0,5,'#deb778','#ba8971',ivory);tree(-32,0,1.1,true);tree(29,0,.8,true)}
 slab(a,b,0,h,bell?'#ef8350':'#fff0c1',bell?'#b74b37':'#d29868',ivory)
 if(bell){
 for(let side of [0,1])wall(side,a,b,()=>{
 for(let x of [1,22])box(x,-h,3,h,'#ffcf84')
 arch(13,0,9,20,navy)
 for(let x of [8,17])for(let y of [-34,-53])arch(x,y,3,9,'#803d31')
 box(0,-94,26,25,ivory);dot(13,-81,10,'#a86331');dot(13,-81,8,navy)
 line(ivory,1.5,[13,-88],[13,-81],[18,-79])
 })
 slab(16,16,94,5,ivory,'#c7a779',ivory)
 slab(13,13,99,22,ivory,'#e3b381',ivory)
 for(let i of [0,1])wall(i,13,13,()=>{for(let x of [7,19])arch(x,-100,9,18,navy)})
 roof(16,16,124,39,true);flag(0,-161)
 }else{
 for(let side of [0,1])windows(side,a,b,h,4,3,'#32716a',true)
 for(let z of [19,39,h-1])slabTrim(a,b,z)
 roof(27,24,h+2,14)
 if(type==='church'){
 dome(0,-72,1.48);dome(-29,-54,.68);dome(29,-54,.68)
 }else{flag(-8,-75);flag(10,-68,.7)}
 tree(-41,-2,.77,true);flowers(12,21)
 }
}
function slabTrim(a,b,z){
 for(let i of [0,1])wall(i,a,b,w=>box(-1,-z,w+2,2.4,ivory))
}
function tent(x,y,col,s){
 local(x,y,()=>{
 slab(13,10,0,9,'#cb7550','#7e4833','#ffdf87')
 for(let u of [-12,12])for(let v of [-9,9])line('#753e2c',1.8,P(u,v),P(u,v,24))
 for(let i=0;i<7;i++){
 let a=i*4-14,b=a+4,k=i%2?ivory:col
 poly(k,P(a,-12,21),P(b,-12,21),P(b,0,30),P(a,0,30))
 poly(k,P(a,0,30),P(b,0,30),P(b,12,21),P(a,12,21))
 poly(k,P(a,12,21),P(b,12,21),P(b,12,17),P(a,12,17))
 dot(...P(a+2,12,17),2.1,k)
 dot(...P(a,7,10),2.7,i%2?'#e3421b':'#89ac30')
 }
 },s)
}
function building(p){
 if(services[p.type])return serviceBuilding(p)
 switch(p.type){
 case 'yard':case 'beacon':case 'wall':case 'arsenal':engineering(p);break
 case 'battery':case 'barracks':military(p);break
 case 'home':house(p);break
 case 'church':case 'hall':case 'tower':civic(p.type);break
 case 'shop':
 tent(-9,-7,'#e94332',1.18);tent(23,4,'#16847f',.89);tent(-18,10,'#f68c18',.76)
 if(p.level>1)tent(3,18,'#b5354a',.74)
 break
 case 'park':
 slab(26,26,0,1,'#a6b93c',pine,'#a2bf53')
 for(let x of [-30,-19,23,34])tree(x,-4,1+Math.sin(x)*.2,x===-19||x===34)
 for(let x of [-24,21])flowers(x,12,1.3)
 dot(0,8,19,'#9b7955',10);dot(0,5,20,ivory,10);dot(0,5,16,'#39bbbc',7)
 box(-3,-8,6,14,ivory);dot(0,-7,11,ivory,5);dot(0,-8,9,'#41c3cb',3)
 line('#e1ffff',2,[0,-9],[0,-19]);dot(0,-20,2,ivory)
 break
 case 'dock':
 for(let j=-3;j<=3;j++)block(15,j*7,13,3.2,0,3,'#965136','#86503b',j%2?'#db9959':'#efa964')
 block(-8,-5,15,16,0,25,'#ffb457','#bf6340',ivory)
 local(-3,-6.5,()=>{roof(18,19,26,11,true);arch(-8,6,8,12,navy)})
 for(let i=0;i<p.level+1;i++)block(14,15-i*10,5,5,3,8,'#ce7034','#774036','#ffcf69')
 for(let i of [-22,22]){block(24,i,2,2,0,14,'#984637','#733835',ivory)}
 flag(14,-18,.85);break
 case 'mill':
 tree(27,0,1.15);tree(-28,0,.83)
 slab(15,15,0,44,ivory,'#d7ad87',ivory);roof(18,18,46,22)
 arch(-7,9,10,17,'#803d2b')
 if(p.level>1)tent(18,11,'#e9962f',.66)
 break
 }
}
function rotor(t){
 local(-14,-38,()=>{
 c.rotate(t)
 for(let j=0;j<4;j++){
 c.rotate(PI/2);box(-1,0,2,35,'#744331')
 poly('#fff4ca',[0,10],[8,11],[11,35],[0,35])
 line('#99522a',1,[0,10],[8,11],[11,35],[0,35])
 for(let i=14;i<35;i+=5)line('#bf8b50',.85,[0,i],[8+(i-14)*.13,i])
 }
 dot(0,0,5,'#893e24');dot(0,0,3,brass)
 })
}
function foundation(p){
 if(p.type==='bridge'){
 c.save();if(p.axis)c.scale(-1,1)
 for(let i=-32;i<32;i+=4){
 let z=13*(1-(i/32)**2)
 block(i+2,0,2.4,12,z-7,7,'#e6bf83','#9c6953','#ffe8b1')
 for(let v of [-12,12]){
 line('#a8633b',2,P(i,v,z),P(i,v,z+7))
 line('#fff0c1',2.4,P(i,v,z+7),P(i+4,v,20-13*((i+4)/32)**2))
 }}
 c.restore();return
 }
 slab(32,32,-13,13,'#c8946b','#876358','#ffe5b5')
 for(let i of [0,1])wall(i,32,32,w=>{
 box(0,9,w,4,'#18596999')
 for(let j=0;j<64;j+=12)box(j,1,1,9,'#614a4050')
 box(0,0,64,3,ivory)
 })
 slab(31,31,0,1,'#deaa79','#c29979','#efd19b')
 for(let i=-24;i<=24;i+=8){
 line('#ffeabc',.8,P(i,-30,1),P(i,30,1));line('#bf926644',.75,P(-30,i,1),P(30,i,1))}
 dot(6,0,41,'#70352536',17)
}
const sprites=new Map()
function sprite(p){
 let id=p.type+':'+p.level+':'+(p.type==='home'?Math.abs(p.x*7+p.y*11)%5:p.axis)
 if(!sprites.has(id)){
 let img=document.createElement('canvas'),old=c
 img.width=420;img.height=780;c=img.getContext('2d');c.scale(3,3);c.translate(70,204)
 foundation(p);building(p)
 c=old;sprites.set(id,img)}
 return sprites.get(id)
}
function drawLot(p,t){
 c.drawImage(sprite(p),-70,-204,140,260)
 if(p.type==='mill')rotor(t)
}

let active=true,speed=1,last=0,press=null,historyStack=[],audio,bus,nextNote=0,beat=0
function wake(){
 if(!audio&&window.AudioContext){audio=new AudioContext();bus=audio.createGain();bus.connect(audio.destination)}
 if(audio){audio.resume();bus.gain.value=city.mute?0:.32}
}
function tone(hz,len=.55,delay=0,vol=.16){
 if(!audio||city.mute)return
 let now=audio.currentTime+delay
 for(let k of [1,2.01,3]){
 let o=audio.createOscillator(),v=audio.createGain()
 o.frequency.value=hz*k;v.gain.setValueAtTime(0,now);v.gain.linearRampToValueAtTime(vol/k**2,now+.017)
 v.gain.exponentialRampToValueAtTime(.0001,now+len);o.connect(v).connect(bus);o.start(now);o.stop(now+len)}
}
function music(){
 if(!active||!audio||city.mute||audio.currentTime<nextNote||panel||!speed||document.hidden)return
 nextNote=audio.currentTime+.52
 let root=[146.83,110,130.81,98][(beat>>3)%4]
 if(!(beat%8)){tone(root,4,0,.17);tone(root*1.5,3,.18,.12)}
 let k=[2,3,4,5,0,3,4,0,3,4,5,6,0,5,4,3][beat++%16]
 if(k)tone(root*k,1.8,0,.07)
}
function togglePlan(){planning=!planning;hoverCell=null}
function dusk(){planning=false;city.dusk=!city.dusk;save()}
function mute(){city.mute=!city.mute;wake();save()}
function toast(s){notice=s;expiry=performance.now()+2800}
function homeView(){zoom=1.14;pan=[-45,3]}
function changeZoom(f,x=W/2,y=H/2){
 let [ox,oy]=origin(),z=Math.max(.38,Math.min(2.2,zoom*f))
 pan[0]+=(x-ox)*(1-z/zoom);pan[1]+=(y-oy)*(1-z/zoom);zoom=z;limitPan()
}
function limitPan(){pan=pan.map((u,i)=>Math.max(-1,Math.min(1,u/(zoom*(i?700:1300))))*zoom*(i?700:1300))}
function selectTool(type){if(items[type]){martial=defense.includes(type);servicePage=!!services[type]}hoverCell=null;tool=tool===type?null:type;tone(523,.22);expiry=0}
const upgradable=p=>!p.damage&&p.level===1&&(!!services[p.type]||['home','dock','mill','shop','battery','barracks','wall','beacon','arsenal','yard'].includes(p.type))
const cost=p=>items[p.type][1],refund=p=>Math.floor(cost(p)*p.level/2)
function upgradeInfo(p){return upgradable(p)?'Improve for '+cost(p)+' crowns    ·    '+preview({...p,level:2}):'No further improvements available'}
function description(p){
 if(p.damage)return items[p.type][0]+'   ·   Repairs in '+p.damage+' season'+(p.damage===1?'':'s')
 if(services[p.type])return items[p.type][0]+'   ·   '+serviceInfo(p)
 if(fortInfo(p))return fortInfo(p)
 if(p.type==='battery')return 'Battery   ·   Range '+reach(p)+' tiles'
 if(p.type==='barracks')return 'Barracks   ·   '+p.level*2+' crews   ·   Range '+reach(p)

 let what={home:'beds',mill:'food',dock:'food',shop:'crowns per season',hall:'crowns per season',church:'crowns per season'}[p.type]
 return items[p.type][0]+(p.level===2?' II':'')+'    ·    '+(what?output(p)+' '+what:({park:'+8 appeal',bridge:'Canal crossing',tower:'City centre'})[p.type])
}
function charters(){
 let s=economy(),m
 while((m=missions[city.mission])&&s[m[2]]>=m[3]){
 city.coins+=m[4];city.mission++
 toast(m[0]+' complete!    +'+m[4]+' crowns')
 ;[392,493,587,784].forEach((v,i)=>tone(v,1.6,i*.14))
 if(city.mission===missions.length)panel='win'
 }
}
function remember(){
 historyStack.push(JSON.stringify(city));if(historyStack.length>24)historyStack.shift()
}
function undo(){
 if(war())return
 if(!historyStack.length)return toast('Nothing to undo this season')
 let navy=city.navy,tax=city.tax,mute=city.mute,elapsed=city.elapsed,dusk=city.dusk
 let old=city
 city=JSON.parse(historyStack.pop())
 for(let [id,p] of Object.entries(city.lots))if(p.hulls){
 p.hulls.forEach((s,i)=>{let now=old.lots[id]?.hulls?.[i];if(now?.kind===s.kind)s.left=Math.min(s.left,now.left)})
 }
 city.navy=navy;city.tax=tax;city.mute=mute;city.elapsed=elapsed;city.dusk=dusk
 panel=null;built=null;refresh();save();toast('Last change undone');tone(330)
}
function act(p,action){
 panel=null
 let id=key(p.x,p.y)
 if(action==='remove'){
 if(p.type==='yard'&&p.hulls?.length)return toast('Inspect the shipyard and retire its ships before removal')
 if(p.type==='tower')return toast('The campanile anchors the city')
 delete city.lots[id];let ok=connected();city.lots[id]=p
 if(!ok)return toast('Keep every street connected to the bell tower')
 remember();delete city.lots[id];city.coins+=refund(p);tone(175)
 }else{
 if(action==='up'&&!upgradable(p))return toast('This building cannot be improved')
 if(cost(p)>city.coins)return toast('Need '+(cost(p)-city.coins)+' more crowns. Wait for tax season.')
 remember();city.coins-=cost(p)
 if(action==='up')p.level++
 city.lots[id]=p;built={p,time:speed?t:t-1};tone(392);tone(587,.7,.08)
 }
 refresh();charters();save()
}
function season(){
 let s=economy();city.coins+=s.income;city.pop+=s.growth
 let medics=ordered.filter(p=>!p.damage&&services[p.type]?.[0]==='health')
 for(let p of ordered)if(p.damage)p.damage=Math.max(0,p.damage-(medics.some(q=>covers(q,p))?2:1))
 if(city.mission===missions.length-1)city.streak=healthyYear(economy())?(city.streak||0)+1:0
 if(++city.quarter===4){city.quarter=0;city.year++}
 historyStack=[];tone(294,1.4);tone(440,1.4,.15)
 toast('+'+s.income+' crowns    ·    '+(s.growth>=0?'+':'')+s.growth+' residents')
 charters();save()
}
function restart(){
 let mute=city.mute;city=fresh();city.navy=fleet();effects=[];salvos=[];city.mute=mute;historyStack=[];planning=false;martial=false;servicePage=false;homeView();speed=1;panel=tool=built=null;refresh();save()
}
function pointer(e){return [e.clientX*W/innerWidth,e.clientY*H/innerHeight]}
function pick(x,y){
 let [a,b]=origin()
 for(let p of ordered.slice().reverse()){
 let [u,v]=pos(p.x,p.y),i=Math.floor(((x-a)/zoom-u+70)*3),j=Math.floor(((y-b)/zoom-v+204)*3)
 if(i>=0&&i<420&&j>=0&&j<780&&sprite(p).getContext('2d').getImageData(i,j,1,1).data[3]>80)return p
 }
}
function target(x,y){
 let q=cell(x,y)
 if(planning||tool&&items[tool])return q
 let p=pick(x,y)
 return p?[p.x,p.y]:q
}
function click(x,y){
 let z=zones.slice().reverse().find(v=>v.inside(x,y))
 if(z)return z.fn()
 if(panel)return
 if(war())return fleetClick(x,y)
 let [a,b]=target(x,y),p=at(a,b)
 if(tool&&items[tool]){
 let q=plan(a,b,tool)
 if(q.error)return toast(q.error)
 return act(q.p,'build')}
 if(!p){tool=null;return}
 if(tool)return act(p,tool)
 selected=p;panel='inspect'
}
window.onpointerdown=e=>{
 wake();mouse=pointer(e)
 if(e.button===2){tool=panel=null;return}
 press={mouse,pan:[...pan],drag:false,ui:panel||zones.some(z=>z.inside(...mouse))}
}
window.oncontextmenu=e=>e.preventDefault()
window.onpointermove=e=>{
 mouse=pointer(e)
 if(press&&!press.ui){
 let dx=mouse[0]-press.mouse[0],dy=mouse[1]-press.mouse[1]
 if(Math.hypot(dx,dy)>6)press.drag=true
 if(press.drag){pan=[press.pan[0]+dx,press.pan[1]+dy];limitPan()}}
 hoverCell=!panel&&!zones.some(z=>z.inside(...mouse))?target(...mouse):null
}
window.onpointerup=e=>{
 let p=press;press=null;if(!p||p.drag)return
 mouse=pointer(e);if(Math.hypot(mouse[0]-p.mouse[0],mouse[1]-p.mouse[1])<10)click(...mouse)
}
window.onblur=()=>{active=false;press=null;save()}
window.onfocus=()=>active=true
window.onpointercancel=()=>{press=null}
window.onpointerleave=()=>{hoverCell=null;mouse=[-1,-1]}
window.onwheel=e=>{if(!panel){e.preventDefault();changeZoom(Math.exp(-e.deltaY*.002),...pointer(e));hoverCell=null}}
window.onkeydown=e=>{
 if(e.repeat)return
 wake()
 if(e.code==='Escape'){if(panel)panel=null;else if(tool)tool=null;else panel='menu';return}
 if(panel)return
 if(e.code==='Space'){e.preventDefault();speed=speed?0:1}
 if(e.code==='KeyZ')undo()
 if(e.code==='KeyP')togglePlan()
 if(e.code==='KeyN')dusk()
 if(e.code==='KeyM')mute()
 if(e.code==='KeyH')homeView()
 if(e.code==='KeyL')panel='ledger'
 if(war()){if(e.code==='KeyF')fire(priority(war())[0]);return}
 if(e.code==='KeyS')showServices()
 if(e.code==='KeyJ')showBook()
 if(e.code==='KeyC')switchBar(false)
 if(e.code==='KeyV')switchBar(true)
 if(e.code==='KeyU')selectTool('up')
 if(e.code==='KeyX')selectTool('remove')
 if(/^[0-9]$/.test(e.key))selectTool(types[(+e.key+9)%10])
}
function frame(ms){
 let dt=Math.min(.1,(ms-last)/1000);last=ms
 if(!panel&&speed&&!document.hidden&&active){
 t+=dt*Math.sqrt(speed);if(!war())city.elapsed+=dt*speed
 navyTick(dt*speed)
 if(city.elapsed>=24){city.elapsed-=24;season()}
 }
 music();world();hud()
 window.stats='Ready '+list().length+' plots '+city.pop+' people'
 requestAnimationFrame(frame)
}
window.onresize=fit
fit();homeView();water();refresh()
if(war())frameFleet(war().ships)
else if(!city.navy.intro){
 panel='defense'
 city.navy.intro=true
}
if(city.mission>=8&&!war()&&!panel)showServices()
Promise.allSettled([...document.fonts].map(f=>f.load())).then(()=>requestAnimationFrame(frame))

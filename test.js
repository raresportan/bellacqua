function assert(ok,m){if(!ok)throw Error(m)}
function testRun(){
 assert(panel==='defense','first raid briefing')
 hud();click(W/2-145,H/2+231)
 assert(planning&&tool==='battery'&&!panel,'plan defenses')
 planning=false;tool=null
 const check=()=>assert(city.coins>=0&&connected()&&list().every(p=>p.type!=='dock'||output(p)>0),'city invalid')
 check()
 hud()
 click(W/2-493,H-111);hud()
 assert(!martial,'civilian tab')
 click(W/2-339,H-82)
 assert(tool==='home','choose house')
 click(...origin().map((v,i)=>v+pos(2,1)[i]*zoom))
 assert(at(2,1)?.type==='home'&&city.coins===141,'build via pointer')
 act(at(2,1),'up');assert(at(2,1).level===2,'upgrade')
 undo();assert(at(2,1).level===1,'undo')
 act(at(2,1),'remove');assert(!at(2,1),'remove')
 undo();undo();assert(city.coins===165&&list().length===25,'undo build')
 act(at(-2,0),'remove');assert(at(-2,0),'cannot sever')
 assert(plan(0,8,'park').error&&plan(0,1,'park').error,'placement')
 tool=null
 function wait(){season();check()}
 function buy(p,action){
 while(cost(p)>city.coins)wait()
 act(p,action);check()
 }
 function grow(type){
 let options=[]
 for(let a of list())for(let [u,v] of dirs){
  let q=plan(a.x+u,a.y+v,type)
  if(q.error)continue
  let p=q.p
  let score=output(p)-Math.hypot(p.x,p.y)*.9+near(p,'home')*.2-around(p).filter(v=>v?.type==='dock').length*7
  if(services[type]){
 let k=services[type][0]
 score=list().filter(h=>h.type==='home'&&covers(p,h)&&!list().some(g=>services[g.type]?.[0]===k&&covers(g,h))).length*20-Math.hypot(p.x,p.y)
 }
 options.push({p,score})
 }
 let option=options.sort((a,b)=>b.score-a.score)[0]
 assert(option,'no plot for '+type)
 buy(option.p,'build')
 }
 grow('home');grow('home');assert(city.mission===1,'first charter')
 grow('mill');grow('dock')
 for(let j=0;j<3;j++)grow('park')
 for(let j=0;j<4;j++)grow('shop')
 for(let p of list().filter(p=>p.type==='home'))buy(p,'up')
 for(let j=0;j<6;j++)grow('home')
 grow('hall');grow('hall');grow('church')
 let turns=0
 while(city.mission<8&&turns++<80){
 let s=economy()
 if(s.food<240)grow('mill')
 if(s.beds<240)grow('home')
 wait()
 }
 assert(city.mission===8,'mission '+city.mission+' '+JSON.stringify(economy()))
 let encoded=btoa(JSON.stringify(city));assert(encoded.length<120000,'save size')
 city=JSON.parse(atob(encoded));check()
 city=JSON.parse(atob(encoded));refresh()
 assert(city.mission===8&&!panel,'returning city')
 hud();click(W/2-439,H-82);hud();assert(servicePage,'services tab')
 showBook();assert(chapter===1,'book opens on active charter')
 hud();click(W/2,H/2+256);assert(!panel&&servicePage,'plan charter')
 grow('school');grow('school');assert(city.mission===9,'two schools')
 grow('hospital');grow('clinic');grow('theatre');grow('academy')
 for(let j=0;j<5&&economy().education<14;j++)grow('academy')
 grow('fair')
 for(let p of list().filter(p=>services[p.type]).slice(0,4))buy(p,'up')
 for(let j=0;j<14;j++)grow('home')
 for(let j=0;j<8;j++)grow('mill')
 for(let p of list().filter(p=>p.type==='home'&&p.level===1))buy(p,'up')
 for(let j=0;j<6&&economy().served<20;j++){
 for(let k of ['academy','hospital','fair'])grow(k)
 }
 assert(city.mission===16,'fleet charter '+city.mission+' '+JSON.stringify(economy()))
 grow('yard');buy(yards()[0],'up')
 while(city.coins<140)wait()
 dockyard('cutter');dockyard('frigate');buildHulls(25);charters()
 for(let j=0;j<40&&city.mission<19;j++)wait()
 assert(city.mission===19,'final charter '+JSON.stringify(economy()))
 wait();assert(city.streak===1,'season streak')
 let balanced=JSON.stringify(city)
 city.pop=310;wait();assert(city.streak===0,'reset broken streak')
 city=JSON.parse(balanced);refresh()
 city=JSON.parse(atob(btoa(JSON.stringify(city))));refresh()
 wait();wait();wait()
 assert(city.mission===20&&panel==='win','end of campaign')
 let balance=city.coins;charters();assert(city.coins===balance,'no duplicate prize')
 window.report='Passed 20 charters, '+city.pop+' people, '+list().length+' plots. Connected, upgrades, undo, save roundtrip and click checks passed.'
 panel=null;expiry=0;speed=0;zoom=.88
}
Promise.all([...document.fonts].map(f=>f.load())).then(()=>{
try{testRun()}catch(e){window.report=String(e)+' '+e.stack}
if(window.report?.startsWith('Passed')){
 try{
 let prior=city,orig=economy()
 panel='ledger';hud();click(W/2-74,H/2+21)
 assert(city.tax===0&&economy().income<orig.income,'tax controls')
 city.tax=1;panel=null;togglePlan();world();hud()
 assert(target(...origin()).join()==='0,0','plan selection')
 togglePlan();restart()
 assert(city.pop===48&&city.coins===165,'restart')
 assert(!plan(2,1,'home').error,'valid home')
 assert(plan(-2,1,'home').error,'bridge side protected')
 assert(plan(0,0,'dock').error,'occupied')
 assert(boats.every(b=>b.every(([x,y])=>!at(x,y))),'shipping routes')
 for(let f of document.fonts)assert(f.status==='loaded','font '+f.family)
 window.report+=' Tax controls, planning, reset, shipping and fonts passed.'
 }catch(e){window.report=String(e)+' '+e.stack}
}
})
function navyTests(){
 function step(count,shoot=false){
 for(let i=0;i<count&&war();i++){
 if(shoot&&!war().cool&&priority(war()).length)fire(priority(war())[0])
 t+=.1;navyTick(.1)
 }}
 function reload(){
 let b=btoa(JSON.stringify(city))
 assert(b.length<120000,'save limit')
 city=JSON.parse(atob(b));refresh()
 }
 restart()
 navyTick(72)
 assert(war()?.ships.length===3,'automatic raid')
 step(35);reload()
 assert(war().clock>3,'restore active battle')
 step(400)
 assert(!war()&&city.coins===75&&list().some(p=>p.damage===2),'landings and treasury')
 reload();season();assert(list().some(p=>p.damage===1),'repairs started')
 season();assert(!list().some(p=>p.damage),'repairs complete')
 restart()
 function build(x,y,type){
 let q=plan(x,y,type)
 assert(!q.error,type+' placement '+q.error)
 act(q.p,'build')
 }
 build(0,4,'battery');build(2,1,'barracks')
 assert(defenders().crews===2&&city.coins===45,'recruitment')
 launch();step(2);let s=priority(war())[0]
 let [a,b]=origin(),[x,y]=pos(s.x,s.y)
 fleetClick(a+x*zoom,b+(y-25)*zoom)
 assert(s.hp===8,'manual shot');fire(s);assert(s.hp===8,'cooldown')
 step(400,true);assert(city.navy.wins===1,'defended harbour')
 reload()
 for(let i=2;i<=10;i++){
 launch();assert(war().ships.length===formation().count,'raid count')
 if(i%3===0)assert(war().ships.some(q=>q.boss),'flagship')
 step(800,true);assert(!war()&&city.navy.wave===i+1,'raid resolution')
 reload();season();season()
 }
 restart();build(0,4,'barracks');launch();step(400)
 assert(city.coins===61,'marines intercept one landing '+city.coins)
 restart();expiry=0
}
Promise.all([...document.fonts].map(f=>f.load())).then(()=>{
 if(window.report?.startsWith('Passed')){
 try{navyTests();window.report+=' Raid loss, repair, marines, focus fire, save and ten waves passed.'}
 catch(e){window.report=String(e)+' '+e.stack}
 }
})
function dockTests(){
 function advance(n){for(let i=0;i<n;i++){t+=.1;navyTick(.1)}}
 function place(x,y,type){
 let q=plan(x,y,type)
 assert(!q.error,type+' '+q.error)
 act(q.p,'build');assert(at(x,y)?.type===type,'build '+type)
 }
 function reload(){
 let b=btoa(JSON.stringify(city));city=JSON.parse(atob(b));refresh()
 }
 restart();hud();click(W/2-493,H-53);hud()
 assert(martial,'military tab')
 click(W/2-339+104*6,H-82)
 assert(tool==='yard','ship without yard')
 place(0,4,'yard')
 assert(slips.get('0,4').length>0,'route')
 hud();click(W/2-339+104*6,H-82)
 assert(city.coins===42&&at(0,4).hulls[0].kind==='cutter','commission')
 advance(40);reload()
 assert(at(0,4).hulls[0].left>7.9&&at(0,4).hulls[0].left<8.1,'restore build time')
 city.coins=600
 dockyard('frigate');assert(city.coins===600,'full berth')
 act(at(0,4),'up');dockyard('frigate')
 assert(at(0,4).hulls.length===2,'second berth')
 advance(90);assert(patrols(lanes()).length===1,'cutter launched')
 advance(160);reload();assert(patrols(lanes()).length===2,'frigate launched')
 act(at(0,4),'remove');assert(at(0,4),'occupied shipyard protected')
 launch();advance(39)
 assert(war().ships[0].hp<32,'ship firing')
 reload();assert(war().patrol.length===2,'patrol reload')
 advance(320);assert(city.navy.wins===1,'fleet repelled attack')
 restart();city.coins=750
 place(0,4,'wall');assert(wallPower(at(0,4))===1,'wall')
 place(0,5,'wall');assert(wallPower(at(0,5))===2,'connected wall')
 launch()
 let a=war().ships[0]
 assert(a.tx===0&&a.ty===5,'outer wall target')
 war().ships=[a,{...a,id:1},{...a,id:2}]
 for(let s of war().ships)s.d=.9
 advance(3);assert(war().kills===2&&war().hits===1,'two blocked landings and third breach')
 restart();city.coins=800
 place(0,4,'beacon');place(2,1,'arsenal')
 assert(reloadTime()===4,'arsenal')
 act(at(2,1),'up');assert(reloadTime()===3,'improved arsenal')
 launch();war().ships[0].d=3
 advance(2);let d=war().ships[0].d
 assert(d>2.93&&d<2.97,'beacon slowdown')
 restart();city.coins=800
 place(0,4,'yard');place(-1,4,'home')
 assert(plan(0,5,'home').error,'shipyard exit')
 restart();expiry=0
}
Promise.all([...document.fonts].map(f=>f.load())).then(()=>{
 if(window.report?.includes('ten waves passed')){
 try{dockTests();window.report+=' Fleet commissioning, combat, walls, beacon, arsenal, upgrades and exits passed.'}
 catch(e){window.report=String(e)+' '+e.stack}
 }
})

function serviceTests(){
 restart();city.coins=1200
 function place(x,y,type){
 let q=plan(x,y,type)
 assert(!q.error,type+' '+q.error)
 act(q.p,'build')
 }
 let before=economy()
 place(2,1,'school')
 let a=economy()
 assert(a.education>0&&a.income===before.income+2*a.education,'school tax')
 place(2,0,'academy')
 let b=economy()
 assert(b.education<=8&&b.income===before.income+2*b.education,'overlap')
 place(3,1,'clinic');at(1,1).damage=2;at(-3,0).damage=2
 season()
 assert(!at(1,1).damage&&at(-3,0).damage===1,'local medical repair')
 place(0,4,'theatre');assert(economy().ticketIncome===0,'no nearby patrons');act(at(0,4),'up');let first=economy()
 assert(first.culture&&first.ticketIncome===first.culture,'tickets')
 place(-3,2,'fair')
 assert(economy().ticketIncome===economy().culture*2,'carnival multiplier')
 restart();expiry=0
}
Promise.all([...document.fonts].map(f=>f.load())).then(()=>{
 if(window.report?.includes('exits passed')){
 try{serviceTests();window.report+=' Service overlap, local repairs, streak reset and ticket effects passed.'}
 catch(e){window.report=String(e)+' '+e.stack}
 }
})

frame=()=>{
 c.setTransform(1,0,0,1,0,0)
 c.clearRect(0,0,canvas.width,canvas.height)
 let h=canvas.height,x=canvas.width/2
 c.translate(x-h/2,0);c.scale(h/1024,h/1024)
 box(46,46,932,932,'#05758c',215)
 c.clip()
 box(46,46,932,635,'#67dacf')
 dot(490,400,338,'#fff1c1')
 for(let i=0;i<80;i++)line('#82e5d9',5,[i*101%960,700+i*5],[i*101%960+65,700+i*5])
 local(512,715,()=>{foundation({});civic('church');tree(-44,2,1.3,true);tree(38,3,1.15,true)},4)
 ship(793,874,4,1,'#ffb229',0)
 window.report=canvas.toDataURL()
}

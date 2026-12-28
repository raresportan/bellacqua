#!/bin/sh
set -eu
cd "$(dirname "$0")"
app=Bellacqua.app
flag=-O
if [ "${1:-}" = test ];then app=.work/Trial.app;flag="-D TEST";fi
d="$app/Contents"
mkdir -p "$d/MacOS" "$d/Resources"
cp src/Info.plist "$d/"
cp fonts/*.txt "$d/Resources/"
if [ -f src/Bellacqua.icns ];then cp src/Bellacqua.icns "$d/Resources/";fi
python3 - "$d/Resources/bellacqua.html" "$app" <<'PY'
import sys,pathlib,base64,os
P=pathlib.Path
css=''
for family,file in zip(['Title','Label','Prose'],['cormorant','josefin','alegreya']):
 data=base64.b64encode(next(P('fonts').glob(file+'*.woff2')).read_bytes()).decode()
 css+='@font-face{font-family:'+family+';src:url(data:font/woff2;base64,'+data+') format("woff2")}'
js='\n'.join(P('src/'+f+'.js').read_text() for f in ['city','paint','lagoon','hud','navy','fleet','services','play'])
if 'Trial' in sys.argv[2]:js+='\n'+P(os.getenv('TEST_SOURCE','test.js')).read_text()
P(sys.argv[1]).write_text('<!doctype html><meta charset="utf-8"><style>'+css+'body{margin:0;background:#56c6c1;overflow:hidden;-webkit-user-select:none}canvas{display:block;width:100vw;height:100vh}</style><canvas></canvas><script>window.onerror=(m,u,l)=>window.report=m+" "+l</script><script>'+js+'</script>')
PY
if [ ! -f "$d/MacOS/Bellacqua" ] || [ src/main.swift -nt "$d/MacOS/Bellacqua" ];then
swiftc $flag -module-cache-path "${TMPDIR:-/tmp}/LacunaModules" src/main.swift -o "$d/MacOS/Bellacqua"
fi
codesign --force --sign - "$app"
codesign --verify --strict "$app"
if [ "$app" = .work/Trial.app ];then "$d/MacOS/Bellacqua";fi

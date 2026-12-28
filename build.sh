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
if [ "$app" = .work/Trial.app ]; then
 python3 build-html.py "$d/Resources/bellacqua.html" --test-source "${TEST_SOURCE-test.js}"
else
 python3 build-html.py "$d/Resources/bellacqua.html"
fi
if [ ! -f "$d/MacOS/Bellacqua" ] || [ src/main.swift -nt "$d/MacOS/Bellacqua" ];then
swiftc $flag -module-cache-path "${TMPDIR:-/tmp}/LacunaModules" src/main.swift -o "$d/MacOS/Bellacqua"
fi
codesign --force --sign - "$app"
codesign --verify --strict "$app"
if [ "$app" = .work/Trial.app ];then "$d/MacOS/Bellacqua";fi

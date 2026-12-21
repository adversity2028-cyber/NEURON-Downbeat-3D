const fs=require('node:fs')
process.chdir(__dirname)
const read=n=>fs.readFileSync(n,'utf8').replaceAll('\r','')
const names='brain draw ui model grid sound music stage figures duel effects story hands director menu game'.split(' ')
let src='const pretrained='+read('model.json')+';\n'+names.map(n=>read('src/'+n+'.js')).join('\n')
new Function(src)
fs.writeFileSync('index.html',`<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>NEURON • DOWNBEAT — 공명</title>
<style>*{box-sizing:border-box;margin:0}body{background:#03050d;display:grid;height:100dvh;place-items:center;overflow:hidden}main{position:relative;width:min(100vw,177.77778dvh);aspect-ratio:16/9;overflow:hidden;touch-action:none;user-select:none}canvas{position:absolute;inset:0;width:100%;height:100%;outline:none}</style></head>
<body><main><canvas id="sky" width="1440" height="810"></canvas><canvas id="space" width="1440" height="810"></canvas><canvas id="front" width="1440" height="810" tabindex="0" aria-label="뉴런 공명. 3D 리듬 검술. Enter 게임 시작, H 조작법, B 결투, C 이야기"></canvas></main>
<script>'use strict';(()=>{
${src}
})();</script></body></html>`)


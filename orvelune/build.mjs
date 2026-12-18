// Run from orvelune with esbuild 0.28.2 installed or on PATH.
import { readFileSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
let page=readFileSync('template.html','utf8')
function combine(ext,pattern,tag){
 const files=Array.from(page.matchAll(pattern),m=>m[1])
 const input=files.map(file=>readFileSync(file,'utf8')).join(ext==='js'?'\n;\n':'\n')
 const flags=ext==='js'?['--minify-whitespace','--minify-syntax']:['--minify']
 const body=execFileSync('esbuild',['--loader='+ext,'--charset=utf8',...flags],{input})
 const hash=createHash('sha256').update(body).digest('hex').slice(0,12)
 const dest=ext+'/game.min.'+ext
 writeFileSync(dest,body)
 let first=true
 page=page.replace(pattern,()=>{if(!first)return '';first=false;return tag(dest+'?v='+hash)})
}
combine('css',/<link rel="stylesheet" href="(css\/[^"]+)">/g,u=>`<link rel="stylesheet" href="${u}">`)
combine('js',/<script src="(js\/[^"]+)"><\/script>/g,u=>`<script defer src="${u}"></script>`)
writeFileSync('index.html',page.replace('<script src="https://telegram.org','<script defer src="https://telegram.org').replace(/\n{3,}/g,'\n\n'))

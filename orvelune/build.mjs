// Run from orvelune with esbuild 0.28.2 installed or on PATH.
// Pass --test for the public playtest with local progress controls. Default builds exclude them.
import { readFileSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'

// Development runs template.html directly. Pages also serves unbundled files.
function source(file){
 const raw=readFileSync(file,'utf8')
 if(process.argv.includes('--test'))return raw
 let s=raw
 switch(file){
  case 'js/state.js': s=s.replace(/^    const coastPreview = .*$/m,'    const coastPreview = false').replace(/        if \(!raw && coastPreview\) \{[\s\S]*?return demo\n        }/,'');break
  case 'template.html': s=s.replace(/^.*id="(?:btnTopCheat|cheatModal)".*\n/gm,'');break
  case 'js/settings.js': s=s.replace(/    function openCheatModal\(\)[\s\S]*?(?=const comfortFields=)/,'');break
  case 'js/gearUi.js': s=s.replace(/function kitCheat\(\)[\s\S]*?(?=\/\/ Compare with)/,'');break
  case 'js/icons.js': s=s.replace(/^.*btnTopCheat.*\n/gm,'');break
  case 'js/main.js': s=s.replace(/<button class="tool" aria-label="Тест"[^>]*>[^<]*<\/button>/,'');break
 }
 if(!file.endsWith('.css') && /cheat|testGuildLevel|testWeaponGrant|testProgressControls|aria-label="Тест"/i.test(s))
  throw Error('Development controls detected in '+file)
 if(process.env.RELEASE_DIR && s!==raw){
  const dest=join(process.env.RELEASE_DIR,file)
  mkdirSync(dirname(dest),{recursive:true})
  writeFileSync(dest,s)
 }
 return s
}
let page=source('template.html')
function combine(ext,pattern,tag){
 const files=Array.from(page.matchAll(pattern),m=>m[1])
 const input=files.map(source).join(ext==='js'?'\n;\n':'\n')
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

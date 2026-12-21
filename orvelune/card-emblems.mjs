// Rebuild the card symbols from the approved vector artwork in the lobby.
import {readFileSync,writeFileSync} from 'node:fs'
const roster=readFileSync('js/roster.js','utf8')
const elements=roster.match(/const element='([^']+)'/)[1].split(' ')
const extra=[...roster.matchAll(/art:(\d+),name:.*\n rank:'\w+',element:'(\w+)'/g)]
for(const [,art,element] of extra)elements[Number(art)]=element
const symbols=[], seen=new Set()
for(const [i,el] of elements.entries()){
 if(!el)continue
 const svg=readFileSync('art/nameplates/'+i+'.svg','utf8')
 const name=svg.match(/<g id="lettersPath" ([\s\S]*?)<\/g><\/g><\/g>/)[1]
 symbols.push(`<symbol id="name${i}" viewBox="189 74 376 86"><g ${name}</g></g></symbol>`)
 if(seen.has(el))continue
 seen.add(el)
 const shape=svg.split('<path d="M61 114')[1].split('/>').slice(1).join('/>').split('</svg>')[0].trim().slice(0,-4)
 const fills=svg.match(/<radialGradient id="ruby".*\n<linearGradient id="fire".*/)[0]
 const icon=`<symbol id="gem-${el}" viewBox="59 71 104 104"><defs>${fills}</defs><circle cx="111" cy="123" r="52" fill="url(#ruby)"/>${shape}</symbol>`
 symbols.push(icon.replaceAll('"ruby"', '"ruby-'+el+'"').replaceAll('#ruby)', '#ruby-'+el+')').replaceAll('id="fire"', 'id="lit-'+el+'"').replaceAll('#fire)', '#lit-'+el+')'))
}
const ids=symbols.join('').match(/id="[^"]+"/g)
if(new Set(ids).size!==ids.length || seen.size!==5) throw Error('Invalid card symbol set')
writeFileSync('art/card-emblems.svg','<svg xmlns="http://www.w3.org/2000/svg">\n'+symbols.join('\n')+'\n</svg>\n')

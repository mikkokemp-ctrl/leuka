import {build} from 'esbuild'
import {readFile,writeFile} from 'node:fs/promises'
import {Script} from 'node:vm'
const {outputFiles}=await build({
 entryPoints:['src/main.tsx'],outfile:'vetoloki.js',write:false,
 bundle:true,minify:true,jsx:'automatic',target:['es2020'],format:'iife',
 legalComments:'none',define:{'process.env.NODE_ENV':'"production"'}
})
const icon='data:image/svg+xml;base64,'+(await readFile('src/favicon.svg')).toString('base64')
const js=outputFiles.find(f=>f.path.endsWith('.js')).text.replaceAll('./assets/favicon.svg',icon)
const css=outputFiles.find(f=>f.path.endsWith('.css')).text
const notes=await readFile('THIRD_PARTY_NOTICES.txt','utf8')
if(/<\/script/i.test(js)||/<\/style/i.test(css)||notes.includes('-->'))throw Error('Virhe sisällön upotuksessa')
new Script(js)
const html=(await readFile('src/template.html','utf8'))
 .replace('./assets/favicon.svg',icon)
 .replace('<link rel="stylesheet" href="./assets/vetoloki.css">',()=>'<style>\n'+css+'\n</style>')
 .replace('  <script defer src="./assets/vetoloki.js"></script>','')
 .replace('</body>',()=>'<!--\n'+notes+'\n-->\n<script>\n'+js+'\n</script>\n</body>')
if(html.includes('./assets/')||!html.includes(js)||!html.includes(css))throw Error('Puuttuva resurssi')
await writeFile('index.html',html)

'use strict'
// No dependencies. Assemble classic scripts in source order, preserving script boundaries.
const fs = require('node:fs')
const path = require('node:path')
const here = __dirname
const read = name => fs.readFileSync(path.join(here, name), 'utf8').replace(/^\uFEFF/,'').replace(/\r\n/g,'\n')
function render(){
 const template=read('src/index.html')
 const html=template.replace(/<!-- include ([\w./-]+) -->/g, (_,file)=>{
   if(!/^src\/[\w/-]+\.(js|css)$/.test(file))throw Error('Unexpected build input')
   const source=read(file).trimEnd()
   if(file.endsWith('.css'))return source
   return source.split(/\n\/\/ @next-script\n/).map(code=>{
     new Function(code)
     return '<script>'+code.replace(/<\/script/gi,'<\\/script')+'</script>'
   }).join('\n')
 })
 if(html.includes('<!-- include ')||!html.includes('id="growthDeck"'))throw Error('Incomplete page')
 return html
}
if(require.main===module){
 const dist=path.join(here,'dist')
 fs.mkdirSync(dist,{recursive:true})
 fs.writeFileSync(path.join(dist,'index.html'),render())
 console.log('Built dist/index.html')
}
module.exports={render}

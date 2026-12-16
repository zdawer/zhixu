'use strict'
const clean = s => s.replace(/[\u200b-\u200f\u202a-\u202e\ufeff]/gu,'').replace(/\s+/gu,' ').trim()
const textEntities={amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' ',minus:'−',times:'×',plusmn:'±'}
function decode(s) {
 return s.replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi,(raw,key)=>{
  if(key[0]!=='#')return Object.hasOwn(textEntities,key)?textEntities[key]:raw
  const n=Number(key.slice(1).replace(/^x/i,'0x'))
  return n>0&&n<=0x10ffff?String.fromCodePoint(n):'�'
 })
}
// A bounded, non-validating reader for the subset of JATS returned by PMC.
function parse(xml) {
 const root={tag:'root',children:[]},stack=[root]
 const tags=/<!--[\s\S]*?-->|<!\[CDATA\[([\s\S]*?)\]\]>|<[^>]*>|[^<]+/g
 let count=0
 for(const [part,cdata] of xml.matchAll(tags)){
  if(++count>420000||stack.length>90)throw Error('large XML')
  const parent=stack.at(-1)
  if(cdata!=null){parent.children.push(cdata);continue}
  if(part[0]!=='<'){parent.children.push(decode(part));continue}
  if(/^<[!?]/.test(part))continue
  const tag=part.match(/^<\/?(?:[\w.-]+:)?([\w.-]+)/)?.[1]
  if(!tag)throw Error('XML tag')
  if(part[1]==='/'){
   if(stack.length===1||stack.pop().tag!==tag)throw Error('XML nesting')
   continue
  }
  const node={tag,attrs:part,children:[]}
  parent.children.push(node)
  if(!part.endsWith('/>'))stack.push(node)
 }
 if(stack.length!==1)throw Error('XML incomplete')
 return root
}
const elements=n=>n?.children?.filter(x=>x.tag)||[]
const first=(n,tag)=>n?.children?.find(x=>x.tag===tag)
function all(n,tag) {
 const out=[]
 function visit(x){for(const item of elements(x))if(item.tag===tag)out.push(item);else visit(item)}
 visit(n)
 return out
}
function render(n) {
 if(!n)return ''
 if(typeof n==='string')return n
 const tag=n.tag
 if(['annotation','annotation-xml','graphic','inline-graphic','table-wrap','disp-formula','fig','label','supplementary-material'].includes(tag))return ''
 if(tag==='break'||tag==='mspace')return ' '
 if(tag==='alternatives')return render(first(n,'math')||first(n,'tex-math')||first(n,'table')||elements(n)[0])
 if(['mfrac','msup','msub','msubsup','munder','mover','munderover','mroot','mfenced'].includes(tag)){
  const parts=elements(n).map(render),[a,b,c]=parts
  if(tag==='mfenced')return '('+parts.join(', ')+')'
  if(tag==='mfrac')return '('+a+')/('+b+')'
  if(tag==='mroot')return '('+a+')^(1/('+b+'))'
  if(tag==='msup'||tag==='mover')return a+'^('+b+')'
  return a+'_('+b+')'+(c?'^('+c+')':'')
 }
 const s=n.children.map(render).join('')
 if(tag==='tex-math')return (s.match(/\\begin\{document\}([\s\S]*?)\\end\{document\}/)?.[1]||s).trim().replace(/^\$+|\$+$/g,'')
 if(tag==='msqrt')return 'sqrt('+s+')'
 if(tag==='sup'||tag==='sub')return (tag==='sup'?'^':'_')+'('+s+')'
 if(tag==='p'||tag==='mtd'||tag==='mtr')return s+' '
 return s
}
const plain=n=>clean(render(n))
const value=(n,tag)=>plain(first(n,tag))
function plainLabel(n){return clean(first(n,'label')?.children.map(render).join('')||'').slice(0,35)}

module.exports={parse,first,elements,all,render,plain,plainLabel,value,clean}

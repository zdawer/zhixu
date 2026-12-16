'use strict'
// Read only open-access JATS. All sources are fixed here; never dereference XML links or DTDs.
const { setTimeout: delay } = require('node:timers/promises')
const ncbi = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/'
const epmc = 'https://www.ebi.ac.uk/europepmc/webservices/rest/'
const aliases = [
 '木豆|pigeonpea|Cajanus cajan|pigeon pea',
 '红花|safflower|Carthamus tinctorius','甜菜|sugar beet|Beta vulgaris','绿豆|mung bean|Vigna radiata|mungbean',
 '黑麦|rye|Secale cereale','燕麦|oat|Avena sativa','芝麻|sesame|Sesamum indicum','鹰嘴豆|chickpea|Cicer arietinum',
 '大豆 黄豆 毛豆|soybean|Glycine max','小麦 冬小麦 春小麦|wheat|Triticum aestivum','水稻 稻|rice|Oryza sativa',
 '玉米|maize|Zea mays','棉花|cotton|Gossypium hirsutum','番茄 西红柿|tomato|Solanum lycopersicum',
 '拟南芥|Arabidopsis thaliana','荞麦 甜荞|common buckwheat|Fagopyrum esculentum','苦荞|Tartary buckwheat|Fagopyrum tataricum',
 '藜麦|quinoa|Chenopodium quinoa','向日葵|sunflower|Helianthus annuus','花生|peanut|Arachis hypogaea',
 '高粱|sorghum|Sorghum bicolor','大麦|barley|Hordeum vulgare','油菜|rapeseed|Brassica napus',
 '马铃薯 土豆|potato|Solanum tuberosum','甘薯 红薯|sweet potato|Ipomoea batatas','甘蔗|sugarcane',
 '豌豆|pea|Pisum sativum','蚕豆|faba bean|Vicia faba','谷子 小米|foxtail millet|Setaria italica',
 '菊花 药菊|Chrysanthemum morifolium','福白菊|Fubaiju|Fubai chrysanthemum','茶树|Camellia sinensis|tea plant',
 '黄瓜|cucumber','西瓜|watermelon','生菜 莴苣|lettuce','辣椒|Capsicum annuum','苹果|apple tree',
 '葡萄|grapevine','草莓|strawberry','柑橘|citrus','烟草|tobacco','咖啡|coffee plant',
 '青蒿|Artemisia annua','当归|Angelica sinensis','黄芪|Astragalus membranaceus','黄芩|Scutellaria baicalensis',
 '甘草|Glycyrrhiza uralensis','人参|Panax ginseng','丹参|Salvia miltiorrhiza','金银花|Lonicera japonica',
 '三七|Panax notoginseng','枸杞|Lycium barbarum','铁皮石斛|Dendrobium officinale','苜蓿|alfalfa|Medicago sativa'
].map(s => s.split('|'))
const targets = new Map(Object.entries({蛋白质:'protein',油脂:'oil',淀粉:'starch',蔗糖:'sucrose',糖:'sugar',绿原酸:'chlorogenic acid',花青素:'anthocyanin',黄酮:'flavonoid',叶绿素:'chlorophyll',干物质:'dry matter',生物量:'biomass',叶面积:'leaf area',产量:'yield',株高:'plant height',开花:'flowering'}))
const clean = s => s.replace(/[\u200b-\u200f\u202a-\u202e\ufeff]/gu,'').replace(/\s+/gu,' ').trim()
function term(s,optional=false) {
 if(typeof s!=='string'||s.length>90||/[\x00-\x1f\x7f]/u.test(s))return null
 s=clean(s.normalize('NFKC'))
 if(!s&&optional)return ''
 if(!/^[\p{L}\d][\p{L}\p{M}\d ×.’'-]*$/u.test(s)||!/\p{L}/u.test(s)||/sk-|bearer\b|https?\b|www\.|api[ -]?key|\b(?:and|or|not)\b|[A-Za-z0-9]{26}/i.test(s))return null
 return s
}
let nextRequest=0
async function read(url,signal,limit,timeout=6200) {
 signal.throwIfAborted()
 if(url.startsWith(ncbi)){
  const t=Date.now(), wait=Math.max(nextRequest-t,0)
  nextRequest=t+wait+380
  if(wait)await delay(wait,null,{signal})
 }
 const res=await fetch(url,{redirect:'error',credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.any([signal,AbortSignal.timeout(timeout)])})
 if(!res.ok||Number(res.headers.get('content-length'))>limit){await res.body?.cancel();throw Error('unavailable')}
 const chunks=[]
 let bytes=0
 for await(const chunk of res.body){
  if((bytes+=chunk.length)>limit)throw Error('oversize')
  chunks.push(chunk)
 }
 return Buffer.concat(chunks).toString('utf8')
}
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
const time=/days? (?:after|from|since)|\b(?:DAS|DAT|DAE|DAP|DAF|DPA|GDD|DOY|days?)\b|growth stages?|thermal time/i
const growth=/biomass|plant height|leaf area|dry (?:weight|mass|matter)|growth rate|partitioning|grain filling|accumulation|yield|flowering|maturity|photosynth|phenolog|harvest index/i
const model=/parameters?|coefficients?|model(?:ling|ing)?|equations?|logistic|gompertz|richards|thermal time|degree.days|photoperiod|temperature response|radiation use efficiency/i
function table(w,i,aim) {
 const t=all(w,'table')[0],head=first(t,'thead'),trs=all(t,'tr')
 if(trs.length<2||trs.length>250)return
 const grid=[],nhead=head?all(head,'tr').length:1
 for(const [j,tr]of trs.entries()){
  let k=0
  const row=grid[j]??=[]
  for(const cell of elements(tr).filter(x=>['th','td'].includes(x.tag))){
   while(k in row)k++
   const width=Number(cell.attrs.match(/\bcolspan=["'](\d+)/)?.[1]||1),height=Number(cell.attrs.match(/\browspan=["'](\d+)/)?.[1]||1)
   if(!width||!height||k+width>25||j+height>trs.length)return
   const s=plain(cell)
   if(s.length>220)return
   for(let y=j;y<j+height;y++)for(let x=k;x<k+width;x++){
    const dest=grid[y]??=[]
    if(x in dest)return
    dest[x]=x===k||j<nhead?s:''
   }
   k+=width
  }
 }
 const width=grid[0].length
 if(width<2||grid.some(row=>row.length!==width||row.includes(undefined)))return
 const headers=grid[0].map((_,k)=>[...new Set(grid.slice(0,nhead).map(r=>r[k]).filter(Boolean))].join(' / '))
 const rows=grid.slice(nhead)
 if(!rows.length||!rows.some(r=>r.some(v=>/\d/.test(v))))return
 const caption=value(w,'caption').slice(0,145)
 const loc=(plainLabel(w)||'表 '+(i+1))+(caption?' · '+caption:'')
 const desc=loc+' '+headers.join(' ')+' '+rows.slice(0,6).map(r=>r[0]).join(' ')
 const score=5*time.test(desc)+5*growth.test(desc)+4*model.test(desc)+6*aim(desc)+5*time.test(headers.join(' '))
 if(!score)return
 return {score,loc:loc+(rows.length>50?'（前 50 行）':''),headers,rows:rows.slice(0,50)}
}
function plainLabel(n){return clean(first(n,'label')?.children.map(render).join('')||'').slice(0,35)}
function toRecord(a,ids,aim,corpus) {
 const meta=first(first(a,'front'),'article-meta'),body=first(a,'body')
 const idTag=pattern=>plain(elements(meta).find(n=>n.tag==='article-id'&&pattern.test(n.attrs)))
 const id='PMC'+idTag(/pub-id-type=["'](?:pmcid|pmc|pmcaid)["']/).replace(/^PMC/,'')
 const title=value(first(meta,'title-group'),'article-title')
 if(!body||!title||!ids.includes(id)||/retract|withdrawn/i.test(title))return
 const rawDOI=idTag(/pub-id-type=["']doi["']/),doi=/^10\.\d{4,9}\/[^\s<>"']{1,200}$/.test(rawDOI)?rawDOI:''
 const year=Number(value(first(meta,'pub-date'),'year'))||null
 const lines=[],tables=[]
 let p=0,eq=0
 function visit(n,section) {
  if(n.tag==='sec')section=value(n,'title').slice(0,85)||section
  if(['table-wrap','fig','supplementary-material','ref-list'].includes(n.tag))return
  if(n.tag==='disp-formula'){
   const text=clean(n.children.map(render).join(''))
   const num=++eq
   if(corpus&&text.length<=650)corpus.lines.push({loc:section+" · 式 "+(plainLabel(n)||"#"+num),text})
   if(text&&text.length<=650)lines.push({loc:section+' · 式 '+(plainLabel(n)||'#'+num),text,score:8+4*growth.test(section)+4*model.test(section)-5*/RMSE|R²|MAE|RRMSE|nRMSE/i.test(text)})
   return
  }
  if(n.tag==='p'){
   const loc=section+' · 正文段 '+(++p),text=plain(n)
   const parts=text.split(/(?<=[.!?])\s+(?=[A-Z0-9])/u)
   for(const s of parts){
    if(corpus&&s.length<=800&&corpus.lines.length<5200)corpus.lines.push({loc,text:s})
    if(s.length<15||s.length>580)continue
    const score=4*aim(s)+3*model.test(s)+3*growth.test(s)+3*time.test(s)+3*(/=/u.test(s))+2*(/\d/.test(s))+2*(/where |fitted|estimated|defined as/i.test(s))
    if(score>=5)lines.push({loc,text:s,score})
   }
  }
  for(const c of elements(n))visit(c,section)
 }
 visit(body,'正文')
 const rank=(x,y)=>y.score-x.score
 const selected=lines.sort(rank).slice(0,12).map(({loc,text})=>({loc,text}))
 let remaining=23000
 const grids=all(a,'table-wrap').slice(0,35).map((w,i)=>table(w,i,aim)).filter(Boolean).sort(rank)
 if(corpus)corpus.tables=grids
 for(const {loc,headers,rows} of grids){
  const len=JSON.stringify(rows).length
  if(len>remaining)continue
  remaining-=len
  tables.push({loc,headers,rows})
  if(tables.length===3)break
 }
 if(!tables.length&&!selected.length)return
 const license=all(meta,'license')[0]?.attrs.match(/href=["'](https?:\/\/creativecommons\.org\/[a-z0-9./-]+)["']/i)?.[1]||''
 return {id,title,doi,year,url:'https://pmc.ncbi.nlm.nih.gov/articles/'+id+'/',license,excerpt:selected.find(l=>l.loc.includes('正文段'))?.text||selected[0]?.text||tables[0].loc,lines:selected,tables}
}

function choose(items,aim,focused,names){
 const scored=[]
 for(const {id,title} of items){
  if(/electrochemical|activated carbon|supercapacitor|electrode|adsorption|wastewater|pyrolysis|biofuel|bioethanol|feedstock|combustion|food processing|pharmaceutical|anticancer|patients?|mice\b|rat model|in vitro digestion/i.test(title))continue
  if(!/^PMC\d{1,11}$/.test(id)||!title||/retract|withdrawn|aphids?|pests?|arthropod|insect|fungal|pathogen|bacteri|virus|clinical|infection|microbi|stink bugs?|pesticide|meta.analysis|review|wild soybean|adoption|economic|helicoverpa|pollinators?|neighbouring|transgenic|nanoparticles?|biocontrol|gene editing/i.test(title))continue
  const score=5*focused.has(id)+6*names.some(n=>title.toLowerCase().includes(n.toLowerCase()))+8*aim(title)+5*model.test(title)+4*growth.test(title)+3*time.test(title)
    +7*/partitioning|dry matter accumulation|biomass accumulation|growth (?:curve|rate)|phenological model|growth model|photothermal/i.test(title)
    +4*/growth and development|root traits|crop growth|agronomic traits|sowing date|sowing time|multi.environment testing|grain yield|seed development/i.test(title)
    -5*/mapping|population|genetic|genome|gene |mutant|remote sensing|disease|spectral|imagery/i.test(title)
  scored.push({id,score})
 }
 return [...new Set(scored.sort((a,b)=>b.score-a.score).map(x=>x.id))]
}

function words(species,target){
 species=term(species)
 target=term(target||'',true)
 if(!species||target===null)throw Error('invalid plant or target')
 const match=aliases.find(([cn,...rest])=>cn.split(' ').includes(species)||rest.some(n=>n.toLowerCase()===species.toLowerCase()))
 return {names:match?match.slice(1):[species],target:targets.get(target)||target}
}
module.exports={toRecord,choose,read,ncbi,words}

'use strict'
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const {parse,all,first,plain,value,elements}=require('./xml.cjs')
const {read,toRecord,ncbi,words}=require('./fulltext.cjs')
const lookup=require('./look/lookup.cjs')
const converters=[require('./bean/bean.cjs'),require('./maize/maize.cjs'),require('./light.cjs')]
const hash=v=>crypto.createHash('sha256').update(v).digest('hex')
const hasSpecies=(title,names)=>names.some(n=>new RegExp('(?:^|[^a-z])'+n.replace(/[.*+?^$()|[\]\\]/g,'\\$&')+'(?:es|s)?(?:[^a-z]|$)','i').test(title))
function metaFor(a,names){
 const meta=first(first(a,'front'),'article-meta')
 const code=type=>plain(elements(meta).find(v=>v.tag==='article-id'&&type.test(v.attrs)))
 const id='PMC'+code(/pub-id-type=["'](?:pmcid|pmc|pmcaid)["']/).replace(/^PMC/,'')
 return {id,title:value(first(meta,'title-group'),'article-title'),doi:code(/pub-id-type=["']doi["']/),year:+value(first(meta,'pub-date'),'year')||null,url:'https://pmc.ncbi.nlm.nih.gov/articles/'+id+'/',names}
}
function analyze(xml,names,key='',origin='在线全文'){
 if(typeof xml!=='string'||xml.length>8200000)return
 let a
 try{a=all(parse(xml),'article')[0]}catch{return}
 if(!a||!first(a,'body'))return
 const m=metaFor(a,names)
 if(!/^PMC\d+$/.test(m.id)||!m.title||/retract|withdrawn/i.test(m.title))return
 const corpus={...m,lines:[],tables:[]}
 const record=toRecord(a,[m.id],s=>!!key&&s.toLowerCase().includes(key.toLowerCase()),corpus)||{...m,lines:[],tables:[]}
 const cards=[]
 if(hasSpecies(m.title,names)){
  try{cards.push(...require("./generic.js").extract(corpus,names))}catch{}
  for(const service of converters){
   let list
   try{list=service.extract(xml,m)}catch{continue}
   for(const c of list){
    if(!c.formula||!c.parameters?.length||!c.points?.length||!c.parameters.every(p=>Number.isFinite(p.value))||!c.points.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.y)))continue
    cards.push({...c,source:m.id})
   }
  }
 }
 return {...record,scanned:true,origin,sha256:hash(xml),cards}
}
let examples
function offline(names){
 if(!examples){
  try{
   const page=fs.readFileSync(path.join(__dirname,'..','dist','index.html'),'utf8')
   const match=page.match(/const publicRecords=(\[.*?\]);const hasSpecies=/)
   const value=match?JSON.parse(match[1]):[]
   examples=Array.isArray(value)?value:[]
  }catch{return []}
 }
 const wanted=new Set(names.map(n=>n.toLowerCase()))
 const group=examples.find(x=>x.names?.some(n=>wanted.has(n.toLowerCase())))
 return Array.isArray(group?.records)?structuredClone(group.records):[]
}
function rank(catalog){
 const allNames=catalog.filter(p=>/^PMC\d+$/.test(p.pmcid||'')&&!/retract|withdrawn|review|insect|microb|virus|bacteria|clinical|pest control/i.test(p.title))
 const score=p=>15*Number(p.topics.includes("target"))+3*Math.min(2,p.topics.length-1)+10* /light extinction coefficient|PAR interception|strip intercropping|nitrogen balance|light interception|radiation use efficiency/i.test(p.title)+
  4* /dry matter|growth (curve|rate)|thermal time|photothermal|partitioning|accumulation/i.test(p.title)+
  3* /model|equation|estimat|predict/i.test(p.title)+2* /yield|physiol|agronom/i.test(p.title)-4* /genome|molecular|spectral|genetic/i.test(p.title)
 const q=[...allNames].sort((a,b)=>score(b)-score(a))
 const ranks=new Set(q.filter(p=>score(p)>=10).slice(0,8).map(p=>p.pmcid))
 for(const topic of [...new Set(catalog.flatMap(t=>t.topics))]){
  const one=q.find(p=>p.topics.includes(topic)&&!ranks.has(p.pmcid));if(one)ranks.add(one.pmcid)
 }
 for(const t of q)ranks.add(t.pmcid)
 return [...ranks]
}
async function pull(ids,names,target,signal){
 const group=async chunk=>{
  const url=ncbi+'efetch.fcgi?'+new URLSearchParams({db:'pmc',id:chunk.map(i=>i.slice(3)).join(','),retmode:'xml',tool:'PlantGrowthWorkbench'})
  try{
   const xml=await read(url,signal,8200000,10500)
   return [...xml.matchAll(/<article(?=[\s>])[^>]*>[\s\S]*?<\/article>/g)].map(m=>analyze(m[0],names,target)).filter(r=>r&&chunk.includes(r.id))
  }catch{return []}
 }
 const list=await group(ids)
 const pending=ids.filter(id=>!list.some(r=>r.id===id))
 for(let i=0;i<pending.length&&!signal.aborted;i+=2)await Promise.all(pending.slice(i,i+2).map(async id=>{
  try{
   const raw=await read('https://pmc-oa-opendata.s3.amazonaws.com/'+id+'.1/'+id+'.1.xml',signal,3200000,4700)
   const item=analyze(raw,names,target)
   if(item&&item.id===id)list.push(item)
  }catch{}
 }))
 return list
}
async function search({species,target='',signal,depth=12,prior,offlineOnly=false,snapshot}){
 const wordsFor=words(species,target),names=wordsFor.names
 if(![4,12,24,48].includes(depth))depth=12
 const sig=signal?AbortSignal.any([signal,AbortSignal.timeout(76000)]):AbortSignal.timeout(76000)
 const args={species,names,target:wordsFor.target,signal:sig}
 const reuse=prior?.stats?.multi&&prior.stats.limit<depth
 let found=snapshot||(reuse?prior.discovery:null)
 if(!found&&!offlineOnly){
  try{found=await lookup.search(args)}catch{}
 }
 found??={topics:[],catalog:[],at:new Date().toISOString(),notice:offlineOnly?'本次只使用本机证据。':'数据库暂时不可用。'}
 const catalog=found.catalog.map(p=>({...p,id:p.pmcid||p.id})),order=reuse?prior.stats.rank:rank(catalog)
 const records=reuse?prior.records.filter(r=>r.origin==='在线全文'):[]
 const online=new Map(records.map(t=>[t.id,t])),attempted=new Set(reuse?prior.stats.attempted:[])
 const need=order.slice(0,depth).filter(k=>!attempted.has(k))
 for(let offset=0;offset<need.length&&!sig.aborted&&!offlineOnly;offset+=4){
  const batch=need.slice(offset,offset+4)
  batch.forEach(x=>attempted.add(x))
  const hits=await pull(batch,names,args.target,sig)
  for(const r of hits)online.set(r.id,r)
 }
 signal?.throwIfAborted()
 const bodies=order.filter(k=>online.has(k)),failed=[...attempted].filter(k=>!online.has(k))
 const fresh=bodies.map(k=>online.get(k))
 const local=offline(names,args.target).filter(r=>!online.has(r.id))
 const material=[...fresh,...local]
 const stats={source:'PMC · PubMed · Crossref',multi:true,metadataCache:!!found.cached,at:found.at,topics:found.topics,catalog,rank:order,attempted:[...attempted],bodies,failed,limit:depth,skip:order.length-attempted.size,local:local.map(r=>r.id),notice:found.notice}
 const note=offlineOnly?'本次使用公开版结构化示例。':'在线全文请求 '+attempted.size+' 篇，实际取得 '+bodies.length+' 篇，未取得 '+failed.length+' 篇。'
 return {names,records:material,stats,discovery:found,notice:note+' 单独补入 '+local.length+' 篇内置论文的结构化方程与参数。',query:species}
}
module.exports={search,analyze,rank,offline,pull}

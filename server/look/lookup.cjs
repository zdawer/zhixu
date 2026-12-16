'use strict';

// Independent title searches. Crossref ranks terms rather than applying NCBI Boolean syntax.
const {setTimeout: sleep} = require('node:timers/promises');
const {createHash} = require('node:crypto');

const subjects = [
  ['phenology','物候与开花',['phenology','photothermal','thermal time','time to flowering','flowering time'],'phenology flowering thermal time'],
  ['biomass','干物质与生长曲线',['dry matter','biomass accumulation','growth curve','growth rate','biomass partitioning'],'dry matter accumulation partitioning'],
  ['carbon','光合与碳分配',['carbon partitioning','carbon allocation','photosynthetic rate','photosynthesis and yield','photosynthate distribution','canopy photosynthesis'],'photosynthesis carbon partitioning'],
  ['yield','器官发育与产量',['harvest index','yield components','grain filling','seed filling','organ growth','fruit growth'],'yield components harvest index'],
  ['quality','成分与品质',['seed composition','grain quality','seed quality','protein content','oil content','fruit quality','starch accumulation'],'protein content grain seed quality'],
  ['nitrogen','氮积累与平衡',['nitrogen accumulation','nitrogen balance'],'nitrogen accumulation balance'],
  ['light','冠层与光截获',['light extinction coefficient','radiation use efficiency','PAR interception','light interception'],'light extinction coefficient interception'],
  ['intercrop','间作光利用与产量',['radiation use efficiency','light interception','PAR interception','crop yields'],'intercropping radiation use efficiency light interception crop yields']
];
const crops = [
  ['soybean','Glycine max','大豆','黄豆','soy'],
  ['maize','Zea mays','玉米','corn'],
  ['rice','Oryza sativa','水稻','稻'],
  ['wheat','Triticum aestivum','小麦'],
  ['tomato','Solanum lycopersicum','番茄','西红柿'],
  ['potato','Solanum tuberosum','马铃薯','土豆'],
  ['cotton','Gossypium hirsutum','棉花'],
  ['sunflower','Helianthus annuus','向日葵'],
  ['peanut','Arachis hypogaea','花生'],
  ['rapeseed','Brassica napus','油菜'],
  ['sorghum','Sorghum bicolor','高粱'],
  ['barley','Hordeum vulgare','大麦']
];
function phrase(v) {
  if (typeof v !== 'string') return '';
  return v.slice(0,100).normalize('NFKC').replace(/[^\p{L}\p{N} -]+/gu,' ').replace(/\s+/g,' ').trim().slice(0,65);
}
function norm(v) {
  return v.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
}
function identify(species,names) {
  const chosen = [...new Set((Array.isArray(names)?names.slice(0,5):[]).map(phrase).filter(Boolean))];
  const local = phrase(species);
  const crop = crops.find(row => row.some(n => n.toLowerCase() === (chosen[0] || local).toLowerCase()));
  const terms = chosen.length ? chosen.slice(0,3) : crop ? crop.slice(0,2) : local ? [local] : [];
  if (!terms.length) throw new TypeError('请提供物种名称或学名');
  return terms;
}
function titleText(v) {
  return String(v || '').replace(/<[^>]*>/g,'').replace(/&amp;/gi,'&').replace(/&lt;/gi,'＜')
    .replace(/&gt;/gi,'＞').replace(/&quot;/gi,'"').replace(/&apos;|&#39;/gi,"'").replace(/\s+/g,' ').trim().slice(0,900);
}
function year(v) { return Number(String(v || '').match(/\b(?:18|19|20)\d\d\b/)?.[0]) || null; }
function doi(v) {
  return typeof v === 'string' && /^10\.\d{4,9}\/[^\s"<>]{1,250}$/i.test(v) ? v.toLowerCase() : '';
}
function doiUrl(d) { return 'https://doi.org/' + d.split('/').map(encodeURIComponent).join('/'); }
function failure(err) {
  if (err.name === 'TimeoutError' || err.name === 'AbortError') return '连接超时';
  if (err.status) return err.status === 429 ? '数据库请求限流' : 'HTTP ' + err.status;
  return err instanceof SyntaxError ? '返回格式异常' : '数据库暂时不可用';
}

// One schedule per upstream for the whole process, including concurrent searches and retries.
const eutils = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/';
const crossref = 'https://api.crossref.org/works';
function schedule(interval, serial) {
  let next = 0, tail = Promise.resolve();
  return (fn,signal) => {
    const slot = tail.then(async () => {
      signal.throwIfAborted();
      if (Date.now() < next) await sleep(next - Date.now(),null,{signal});
      signal.throwIfAborted();
      next = Date.now() + interval;
    });
    const task = slot.then(fn);
    tail = (serial ? task : slot).catch(()=>{});
    return task;
  };
}
const ncbiQueue = schedule(560,false);
const crossQueue = schedule(1100,true);
async function json(base,args,signal) {
  const queue = base === crossref ? crossQueue : ncbiQueue;
  if (base !== crossref && ![eutils+'esearch.fcgi',eutils+'esummary.fcgi'].includes(base)) throw new Error('数据库地址无效');
  const url = base+'?'+new URLSearchParams(args);
  for (let n=0; n<2; n++) {
    try {
      return await queue(async () => {
        const res = await fetch(url, {redirect:'error',signal:AbortSignal.any([signal,AbortSignal.timeout(8500)]),
          headers:{'User-Agent':'Zhixu-Literature/1.0','Accept':'application/json'}});
        if (!res.ok) {
          await res.body?.cancel();
          throw Object.assign(new Error('HTTP '+res.status), {
            status:res.status,retryAfter:Number(res.headers.get('retry-after'))*1000
          });
        }
        let length=0;
        const chunks=[];
        for await (const chunk of res.body) {
          length += chunk.length;
          if (length>5*1024*1024) throw new SyntaxError('响应过大');
          chunks.push(chunk);
        }
        return JSON.parse(Buffer.concat(chunks).toString('utf8'));
      },signal);
    } catch(err) {
      if (n || signal.aborted || err instanceof SyntaxError || (err.status && err.status!==429 && err.status<500)) throw err;
      if(err.retryAfter>10000) throw err;
      await sleep(err.retryAfter || (err.status===429 ? 2000 : 600),null,{signal});
    }
  }
}
function field(words) { return '('+words.map(w=>'"'+w+'"[Title]').join(' OR ')+')'; }
function build(names,topic,db) {
  const [id,,terms,key] = topic;
  const query = db === 'Crossref' ? names[0]+' '+key
    : field(names)+' AND '+(id==='intercrop'?'"intercropping"[Title] AND ':'')+field(terms)+(db==='PMC'?' AND open access[filter]':'');
  const host = db==='Crossref'?'https://search.crossref.org/?q=':'https://'+db.toLowerCase()+'.ncbi.nlm.nih.gov/?term=';
  return {db,query,url:host+encodeURIComponent(query),total:null,size:0,issue:''};
}
function relevant(title,names,topic) {
  const s = ' '+norm(title)+' ';
  const has = word => s.includes(' '+norm(word)+' ');
  if (!names.some(w=>has(w)||has(w+'s'))) return false;
  if (/^(correction|erratum|retraction|corrigendum|retracted)\b/i.test(title)) return false;
  if (topic[0]==='intercrop' && !has('intercropping')) return false;
  return topic[2].some(has);
}
async function searchCross(names,spec,q,signal) {
  try {
    const {message} = await json(crossref,{'query.title':q.query,filter:'type:journal-article',rows:32,select:'title,DOI,published'},signal);
    if (!Array.isArray(message?.items) || !Number.isFinite(message['total-results'])) throw new SyntaxError();
    q.total = message['total-results'];
    return message.items.map(row => {
      const d=doi(row.DOI);
      return {title:titleText(row.title?.[0]),doi:d,pmcid:'',url:doiUrl(d),year:year(row.published?.['date-parts']?.[0]?.[0])};
    }).filter(row=>row.doi && relevant(row.title,names,spec)).slice(0,12);
  } catch(err) { q.issue=failure(err); return []; }
}
function fromSummary(row,db) {
  const refs = row.articleids || [];
  const pmcid = db==='pmc' ? 'PMC'+row.uid :
    refs.find(v=>v.idtype==='pmc'||v.idtype==='pmcid')?.value?.match(/\bPMC\d+\b/)?.[0] || '';
  const d=doi(refs.find(v=>v.idtype==='doi')?.value);
  return {title:titleText(row.title),doi:d,pmcid,year:year(row.pubdate || row.epubdate),url:pmcid ?
    'https://pmc.ncbi.nlm.nih.gov/articles/'+pmcid+'/' : 'https://pubmed.ncbi.nlm.nih.gov/'+row.uid+'/'};
}
async function searchNcbi(queries,signal) {
  const db=queries[0].db.toLowerCase();
  const results=await Promise.all(queries.map(async q=>{
    try {
      const {esearchresult:r}=await json(eutils+'esearch.fcgi',{
        db,retmode:'json',sort:'relevance',retmax:16,term:q.query,tool:'zhixu'
      },signal);
      if (!Array.isArray(r?.idlist) || !/^\d+$/.test(r.count)) throw new SyntaxError();
      q.total=Number(r.count);
      return r.idlist.filter(id=>/^\d+$/.test(id));
    } catch(err) { q.issue=failure(err); return []; }
  }));
  const ids=[...new Set(results.flat())], details=new Map(), missing=new Map();
  for(let i=0;i<ids.length;i+=70) {
    const part=ids.slice(i,i+70);
    try {
      const {result}=await json(eutils+'esummary.fcgi',{db,id:part.join(','),retmode:'json',tool:'zhixu'},signal);
      for (const id of part) {
        if (result?.[id]?.title && result[id].uid===id) details.set(id,fromSummary(result[id],db));
        else missing.set(id,'题录缺失');
      }
    } catch(err) { for (const id of part) missing.set(id,failure(err)); }
  }
  return results.map((part,i)=>{
    const lost=part.filter(id=>missing.has(id));
    if (lost.length) queries[i].issue=lost.length+' 条题录读取失败（'+missing.get(lost[0])+'）';
    return part.map(id=>details.get(id)).filter(row=>row && !/^(correction|erratum|retraction|corrigendum|retracted)\b/i.test(row.title));
  });
}
const unrelated = /\b(?:digestibility|rumen|ruminal|ruminants?|soybean meal|diets?|infants?|broilers?|piglets?|pigs?|calves|gilts?|lambs?|sheep|rats|adult humans|dairy cows?|broiler chickens?|silage making|storage environment|dry matter intake)\b/i;
function merge(topics,groups) {
  const index=new Map(), catalog=[];
  for(const [j,group] of groups.entries()) for(const [i,rows] of group.entries()) {
    const t=topics[i],q=t.queries[j],used=new Set();
    for(const row of rows) {
      if (unrelated.test(row.title)) continue;
      const keys=[row.pmcid,row.doi,norm(row.title)].filter(Boolean);
      let item=keys.map(k=>index.get(k)).find(Boolean);
      if(!item) {
        const id='lit-'+createHash('sha256').update(keys[0]).digest('hex').slice(0,20);
        item={id,...row,dbs:[],topics:[]};
        catalog.push(item);
      } else {
        if(!item.pmcid && row.pmcid) item.url=row.url;
        item.pmcid ||= row.pmcid;
        item.doi ||= row.doi;
        item.year ||= row.year;
      }
      if(!item.dbs.includes(q.db)) item.dbs.push(q.db);
      if(!item.topics.includes(t.id)) item.topics.push(t.id);
      keys.forEach(k=>index.set(k,item));
      used.add(item);
    }
    q.size=used.size;
  }
  return catalog;
}
const cache=new Map();
const scope='PMC 限开放获取，PubMed 不限全文，各按相关性取题名前 16 条。Crossref 题名模糊匹配，取前 32 条按物种和主题筛选，保留至多 12 条。各库命中量有重叠，不相加。排除明显涉及饲喂、消化等的题名，按 PMCID、DOI 或规范化标题去重，尚需核对全文。';
async function search({species,names,target='',signal}={}) {
  signal?.throwIfAborted();
  const terms=identify(species,names), extra=phrase(target);
  const key=JSON.stringify([terms,extra]);
  const saved=cache.get(key);
  if(saved && saved.until>Date.now()) return {...structuredClone(saved.value),cached:true};
  const specs=extra?[...subjects,['target','指定指标 · '+extra,[extra],extra]]:subjects;
  const deadline=AbortSignal.timeout(31000);
  const combined=signal?AbortSignal.any([signal,deadline]):deadline;
  const topics=specs.map(s=>({id:s[0],label:s[1],queries:['PMC','PubMed','Crossref'].map(db=>build(terms,s,db))}));
  // PMC and PubMed share the NCBI queue. Crossref runs independently.
  const groups=await Promise.all([
    searchNcbi(topics.map(t=>t.queries[0]),combined),
    searchNcbi(topics.map(t=>t.queries[1]),combined),
    Promise.all(topics.map((t,i)=>searchCross(terms,specs[i],t.queries[2],combined)))
  ]);
  signal?.throwIfAborted();
  const catalog=merge(topics,groups);
  const failed=topics.flatMap(t=>t.queries).filter(q=>q.issue).length;
  const value={topics,catalog,at:new Date().toISOString(),notice:(failed?failed+' 项检索未完整返回。':'')+scope};
  if(cache.size>=30) cache.delete(cache.keys().next().value);
  cache.set(key,{value:structuredClone(value),until:Date.now()+(failed?30000:900000)});
  return value;
}
module.exports={search};

'use strict';
/* Only paths are bundled. Read a matched pair of FileT observations and
 * FileX design records from the same immutable DSSAT data revision.
 * CWAD excludes roots, kg dry matter/ha. See the official data dictionary
 * https://github.com/DSSAT/dssat-csm-os/blob/develop/Data/DATA.CDE
 * and the attribution guide https://dssat.net/how-to-cite-dssat/ .
 */
const revision='99c95b340acb9515c2d0a8ab582f5fbbf076f345';
const raw='https://raw.githubusercontent.com/DSSAT/dssat-csm-data/'+revision+'/';
const browse='https://github.com/DSSAT/dssat-csm-data/blob/'+revision+'/';
const catalog=[
  ['BambaraGroundnut','班巴拉花生|bambara groundnut|vigna subterranea', 'UNSB0601.BGT'],
  ['Canola','油菜|rapeseed|brassica napus', 'USOT0801.CNT'],
  ['Carinata','埃塞俄比亚芥|ethiopian mustard|brassica carinata', 'AUSH1701.BCT UFJA1803.BCT'],
  ['Chia','奇亚|奇亚籽|salvia hispanica', 'UHIH1701.CIT UHIH1601.CIT'],
  ['Chickpea','鹰嘴豆|chick pea|cicer arietinum', 'ITBP8704.CHT ITBP8502.CHT'],
  ['Cotton','棉花|陆地棉|gossypium hirsutum', 'AZMC8901.COT'],
  ['Cowpea','豇豆|vigna unguiculata', 'UFGA8401.CPT GAGR9801.CPT'],
  ['Drybean','菜豆|dry bean|common bean|phaseolus vulgaris', 'CCPA9001.BNT CCPO9002.BNT'],
  ['Fababean','蚕豆|faba bean|fava bean|broad bean|vicia faba', 'CORD8701.FBT CORD8601.FBT'],
  ['GreenBean','四季豆|green bean|snap bean', 'UFGA0701.GBT'],
  ['Guar','瓜尔豆|cluster bean|cyamopsis tetragonoloba', 'CHIL1901.GYT'],
  ['Maize','玉米|玉蜀黍|corn|zea mays', 'UFGA8201.MZT'],
  ['Peanut','花生|groundnut|arachis hypogaea', 'UFGA9002.PNT UFGR8901.PNT'],
  ['Pigeonpea','木豆|pigeon pea|cajanus cajan', 'UFGA8401.PPT ITIN0301.PPT'],
  ['Potato','马铃薯|土豆|solanum tuberosum', 'WAPA9202.PTT WAPA9402.PTT'],
  ['Quinoa','藜麦|chenopodium quinoa', 'UHIH1602.QUT'],
  ['Safflower','红花|carthamus tinctorius', 'UHIH1805.SFT UHIH1703.SFT'],
  ['Soybean','大豆|黄豆|soybeans|soya bean|glycine max', 'IUCA7901.SBT LQPI1602.SBT'],
  ['Strawberry','草莓|garden strawberry|fragaria ananassa', 'UFWM1401.SRT'],
  ['SweetCorn','甜玉米|sweet corn', 'UFCI0401.SWT'],
  ['Tomato','番茄|西红柿|solanum lycopersicum', 'UFBR9401.TMT'],
  ['Wheat','小麦|普通小麦|triticum aestivum', 'KSAS8101.WHT'],
];
const normalized=s=>s.toLowerCase().replace(/[- ]+/g,' ').trim();
const byName=new Map();
for (const entry of catalog) {
  const [dir,names]=entry;
  for (const name of [dir,...names.split('|')]) byName.set(normalized(name),entry);
}
const words=s=>s.trim().split(/\s+/);
const clean=s=>s.replace(/[^\w ,.#%()/+-]/g,' ').replace(/\s+/g,' ').trim().slice(0,60);
const ms=86400000;
function day(code) {
  // This curated snapshot covers 1979–2022. Both YYDDD and YYYYDDD occur.
  if (!/^(?:\d{5}|(?:19|20)\d{5})$/.test(code)) return NaN;
  const yy=+code.slice(0,-3), doy=+code.slice(-3);
  const year=yy>=1900?yy:yy>=70?1900+yy:2000+yy;
  const t=Date.UTC(year,0,doy);
  return new Date(t).getUTCFullYear()===year?t/ms:NaN;
}
function design(text,filename) {
  const treatments=new Map(), planting=new Map(), cultivars=new Map(), fields=new Map();
  const id=filename.replace('.','').slice(0,-1);
  if (!text.trimStart().toUpperCase().startsWith('*EXP.DETAILS: '+id+' ')) return new Map();
  let header='';
  const unique=(map,k,v)=>map.set(k,map.has(k)?null:v);
  for (const line of text.split(/\r?\n/)) {
    if (/^[@*]/.test(line)) { header=line; continue; }
    if (!/^\s*\d+\s/.test(line)) continue;
    const a=words(line);
    if (/^@N\s+R\s+O\s+C\s+TNAME/.test(header)) {
      const at=header.indexOf(' CU');
      if (at<0) continue;
      const keys=words(header.slice(at)), vals=words(line.slice(at));
      if (keys.length!==vals.length || !vals.every(s=>/^\d+$/.test(s))) continue;
      const level=k=>vals[keys.indexOf(k)];
      unique(treatments,a[0],{name:clean(line.slice(9,at)),mp:level('MP'),cu:level('CU'),fl:level('FL')});
    } else if (/^@P\s+PDATE\b/.test(header)) {
      unique(planting,a[0],{day:day(a[1]),code:a[1]});
    } else if (/^@C\s+CR\s+INGENO/.test(header) && a[1]===id.slice(-2)) {
      unique(cultivars,a[0],clean(a.slice(3).join(' ')) || clean(a[2]));
    } else if (/^@L\s+ID_FIELD/.test(header)) {
      unique(fields,a[0],clean(a[1]));
    }
  }
  const result=new Map();
  for (const [tr,tx] of treatments) {
    if (!tx) continue;
    const plant=planting.get(tx.mp), cultivar=cultivars.get(tx.cu), field=fields.get(tx.fl);
    if (!plant || !Number.isFinite(plant.day) || !cultivar || !field || field==='-99') continue;
    result.set(tr,{...tx,plant,cultivar,field,rows:[]});
  }
  return result;
}
function parse(dir,label,filename,tText,xText) {
  const groups=design(xText,filename);
  const path=dir+'/'+filename, xp=path.slice(0,-1)+'X';
  let cols=[];
  for (const line of tText.split(/\r?\n/)) {
    if (line.startsWith('*')) { cols=[]; continue; }
    if (line.startsWith('@')) {
      cols=words(line.slice(1).toUpperCase());
      if (!['TRNO','DATE','CWAD'].every(k=>cols.indexOf(k)>=0 && cols.indexOf(k)===cols.lastIndexOf(k))) cols=[];
      continue;
    }
    if (!cols.length || !/^\s*\d+\s/.test(line)) continue;
    const vals=words(line);
    if (vals.length!==cols.length) continue;
    const get=key=>vals[cols.indexOf(key)], group=groups.get(get('TRNO'));
    if (!group || !/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(get('CWAD'))) continue;
    const x=day(get('DATE'))-group.plant.day, y=Number(get('CWAD'))/10;
    if (Number.isFinite(x) && x>=0 && x<=366 && Number.isFinite(y)) group.rows.push({x,y,...(Number(get('LAID'))>=0?{lai:Number(get('LAID'))}:{})});
  }
  // Return one intact treatment per trial. Prefer the most distinct days,
  // then the smallest treatment number, independently of biomass or fit.
  const selected=Array.from(groups,([tr,g])=>({...g,tr,count:new Set(g.rows.map(r=>r.x)).size}))
    .filter(g=>g.count>=8).sort((a,b)=>b.count-a.count||a.tr-b.tr)[0];
  if (!selected) return null;
  const {rows,tr,name,plant,cultivar,field,mp}=selected;
  const planted=new Date(plant.day*ms).toISOString().slice(0,10);
  return {
    title:label+' · '+cultivar+' · '+planted+' · 处理 '+tr,
    source:'DSSAT · '+path+' · '+revision.slice(0,8),
    loc:'TRNO '+tr+'（'+name+'），地块 '+field+'。'+xp+' 的 MP '+mp+' 对应 PDATE '+plant.code+
      '。DATE 减种植日期，CWAD（不含根的干重，kg/ha）÷ 10。',
    url:browse+path, designUrl:browse+xp, attribution:'https://dssat.net/how-to-cite-dssat/',
    revision,group:tr,unit:'g/m²',rows:rows.sort((a,b)=>a.x-b.x)
  };
}

async function read(path,signal) {
  const response=await fetch(raw+path,{signal,redirect:'error',credentials:'omit'});
  if (!response.ok || !response.body) throw Error('下载失败');
  const chunks=[];
  let bytes=0;
  for await (const chunk of response.body) {
    if ((bytes+=chunk.length)>512*1024) throw Error('文件过大');
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString('latin1');
}
async function search({species,signal,offline=false}={}) {
  const entry=typeof species==='string' && byName.get(normalized(species));
  if (!entry) return {series:[],notice:'当前 DSSAT 索引没有该名称的合格试验。可改用文献表格或导入实测数据。'};
  if (offline || signal?.aborted) return {series:[],notice:'未联网读取 DSSAT 观测。'};
  const [dir,names,files]=entry;
  const timeout=AbortSignal.timeout(12000);
  const sig=signal?AbortSignal.any([signal,timeout]):timeout;
  const results=await Promise.allSettled(files.split(' ').map(async filename=>{
    const path=dir+'/'+filename;
    const [t,x]=await Promise.all([read(path,sig),read(path.slice(0,-1)+'X',sig)]);
    return parse(dir,names.split('|')[0],filename,t,x);
  }));
  if (signal?.aborted) return {series:[],notice:'已取消 DSSAT 检索。'};
  const series=results.map(r=>r.value).filter(Boolean);
  const failed=results.filter(r=>r.status==='rejected').length;
  let notice=series.length?'DSSAT 公开试验每项选取观测天数最多的单个处理。种植日为第 0 天，干重不含根。使用前请核对试验条件并引用来源。':
    '本次没有取得至少 8 个有效观测日且种植日期明确的 DSSAT 处理。';
  if (failed) notice+='有 '+failed+' 项下载或读取失败。';
  return {series,notice};
}
module.exports={search};

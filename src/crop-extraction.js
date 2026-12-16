/* Read fixed-column crop/cultivar tables from a single pdftotext -layout page.
 * No source-specific symbols, species dictionary or parameter values required.
 * Positions refer to the untrimmed page; raw and line can be checked against it.
 */
(function (G) {
  'use strict';

  const NAME_COLUMNS = /\b(?:crops?|species|plant(?:\s+species)?)\s+(?:cultivars?|variety|varieties|genotypes?|accessions?)\b/i;
  const CAPTION = /^(?:table|tab\.)\s*(?:[a-z]?\d+[\da-z.-]*|[ivxlcdm]+)\b/i;
  const END = /^(?:notes?|sources?|legend|remarks?)\s*[:.]/i;
  const NUMBER = /^[+\-−]?(?:\d+(?:\.\d*)?|\.\d+)(?:[Ee][+\-−]?\d+)?$/;
  const SYMBOL = /^[\p{L}][\p{L}\p{N}_+.\-]*$/u;
  const clean = s => s.trim().replace(/\s+/g, ' ');
  const tokens = s => Array.from(s.matchAll(/\S+/g), m => ({value:m[0], col:m.index}));
  const numeric = s => NUMBER.test(s) ? Number(s.replace(/−/g, '-')) : NaN;

  function caption(lines, at) {
    for (let k = at - 1; k >= Math.max(0, at - 5); k--) {
      if (CAPTION.test(lines[k].s.trim())) {
        return clean(lines.slice(k, at).map(r => r.s).join(' '));
      }
    }
    return '';
  }

  function columns(lines, i) {
    const line = lines[i].s;
    const m = NAME_COLUMNS.exec(line);
    if (!m) return null;
    const names = tokens(m[0]);
    const crop = m.index, cultivar = m.index + names[names.length - 1].col;
    const labelEnd = m.index + m[0].length;
    // Group headings occupy the first row in a two-level header.
    // In a one-level header the symbols directly follow the cultivar label.
    const next = lines[i + 1];
    if (!next) return null;
    const stacked = next.s.search(/\S/) >= labelEnd;
    const syms = stacked ? tokens(next.s) : tokens(line).filter(t => t.col >= labelEnd);
    const headers = syms.map(t => t.value);
    if (headers.length < 2 || headers.some(h => !SYMBOL.test(h)) ||
        new Set(headers).size !== headers.length) return null;
    return {crop, cultivar, first:syms[0].col, headers, start:i + (stacked ? 2 : 1)};
  }

  function scan(text) {
    if (typeof text !== 'string' || !text) return [];
    // Some Windows pipelines double the CR in a CRLF pair.
    const lines = text.replace(/^\uFEFF/, '').split(/\r+\n|\r|\n/)
      .map((raw, i) => ({raw, line:i + 1, s:raw.replace(/\t/g, '        ')}))
      .filter(r => r.s.trim() && !/^[\s─━=+_–-]+$/.test(r.s));
    const out = [];
    for (let i = 0; i < lines.length; i++) {
      const cols = columns(lines, i);
      if (!cols) continue;
      const {crop, cultivar, first, headers, start} = cols;
      const rows = [], warnings = [], pending = [];
      let species = '', group = null;
      // A blank species may belong to a missing numbered row. Do not commit
      // inherited names until the next explicit group has been checked.
      function flush(next = null, line = null) {
        if (group !== null && next !== null && next !== group && next !== group + 1) {
          warnings.push('第 '+line+' 行作物编号从 '+group+' 跳到 '+next+'，请核对原表是否漏行。');
          for (const r of pending) {
            warnings.push('第 '+r.line+' 行 '+r.cultivar+' 的物种栏为空且相邻编号不连续，物种待核，已排除该行。');
          }
        } else {
          for (const r of pending) rows.push(r);
        }
        pending.length = 0;
      }
      for (let j = start; j < lines.length; j++) {
        const {raw, line, s} = lines[j], stripped = s.trim();
        if (CAPTION.test(stripped) || END.test(stripped) || NAME_COLUMNS.test(s)) break;
        const prefix = s.slice(0, crop).trim();
        if (prefix && !/^\d+[.)]?$/.test(prefix)) break;
        const name = clean(s.slice(crop, cultivar));
        if (name && !/\p{L}/u.test(name)) break;
        const number = prefix ? parseInt(prefix,10) : null;
        if (name || number !== null) {
          flush(number, line);
          if (name || number !== group) species = name;
          group = number;
        }
        const evidence = clean(s.slice(crop,first)) || stripped.slice(0,60);
        if (!species) {
          warnings.push('第 '+line+' 行 '+evidence+' 缺少可核实的物种名，已排除该行。');
          continue;
        }
        // Take exactly the numeric suffix described by the header. This leaves
        // trailing standalone digits inside a multiword cultivar untouched.
        const cells = tokens(s).slice(-headers.length);
        const values = cells.map(t => numeric(t.value));
        // A lost leading measurement must not pull a number from the cultivar.
        const startCol = cells[0].col;
        if (cells.length !== headers.length || startCol < cultivar ||
            startCol + cells[0].value.length <= first - 1 ||
            startCol > first + Math.max(4, headers[0].length) ||
            values.some(v => !Number.isFinite(v))) {
          warnings.push('第 '+line+' 行 '+evidence+' 应有 '+headers.length+' 个参数，数值缺失、非数值或列错位，待核，已排除该行。');
          continue;
        }
        const variety = clean(s.slice(cultivar, startCol));
        if (!variety && !name) continue;
        (name || prefix ? rows : pending).push({species, cultivar:variety,
          values:Object.fromEntries(headers.map((h,k) => [h,values[k]])), raw, line});
      }
      flush();
      if (rows.length || warnings.length) out.push({caption:caption(lines, i), headers, rows, warnings});
    }
    return out;
  }
  G.TableMine = Object.freeze({scan});
})(globalThis);
// @next-script
// Recover numbered, vertically stacked fractions from pdftotext -layout.
// The original line number refers to the equals sign. No source text is evaluated.
(function (G) {
  'use strict';
  const identifier = /^[A-Za-z_\p{Script=Greek}][A-Za-z_\p{Script=Greek}0-9]*$/u;
  const token = /(?:\d+(?:\.\d+)?|\.\d+)(?:[eE][+-]?\d+)?|[A-Za-z_\p{Script=Greek}][A-Za-z_\p{Script=Greek}0-9]*|[()+*/-]/uy;

  // Accept only complete arithmetic expressions. Explicitly mark products
  // between adjacent operands, while keeping a function call intact.
  function arithmetic(source) {
    const s=source.replace(/[−–]/g,'-').replace(/[·⋅×]/g,'*').replace(/[÷∕⁄]/g,'/');
    let out='',depth=0,operand=true,prev='',adjacent=0;
    for(let pos=0;pos<s.length;) {
      if(/\s/.test(s[pos])){pos++;continue;}
      token.lastIndex=pos;
      const match=token.exec(s);
      if(!match) return '';
      const t=match[0];
      pos=token.lastIndex;
      if(t===')') {
        if(operand||--depth<0)return '';
      } else if(/^[+*/-]$/.test(t)) {
        if(operand&&t!=='+'&&t!=='-')return '';
        operand=true;
        adjacent=0;
      } else {
        const isCall=t==='('&&prev==='exp';
        if(!operand&&!isCall) {
          // Reject unrecognised function names and prose fragments.
          if(t==='('&&identifier.test(prev)&&prev.length>1)return '';
          if(identifier.test(t)&&identifier.test(prev)&&++adjacent>1)return '';
          if(/^[.\d]/.test(t)&&/^[.\d]/.test(prev))return '';
          out+='*';
        }
        if(t==='('){depth++;adjacent=0;}
        operand=t==='(';
      }
      out+=t;
      prev=t;
    }
    return operand||depth?'':out;
  }

  function row(raw,index) {
    const labels=[],anchors=[],cells=[];
    const text=raw.replace(/\t/g,'        ');
    // Equation numbers can share a line with a denominator. Blank the
    // number in a *copy*, without changing the column of any other glyph.
    const body=text.replace(/(^ *| {2,}|\x08)\(([A-Za-z]?\d+(?:\.\d+)?[a-z]?)\)(?=\s|$)/gi,
      (whole,gap,no,at)=>{
        labels.push({index,x:at+gap.length,end:at+whole.length,no});
        return ' '.repeat(whole.length);
      });
    for(const hit of body.matchAll(/(?:^ *| {2,})([A-Za-z_\p{Script=Greek}][A-Za-z_\p{Script=Greek}0-9]*) *=(?: *[─━_—-]{2,})?(?= {2,}| *$)/gu)) {
      const x=hit.index+hit[0].indexOf(hit[1]),end=hit.index+hit[0].length;
      anchors.push({index,x,end,lhs:hit[1],right:hit.index+hit[0].indexOf('=')+1});
    }
    for(const m of body.matchAll(/\S.*?(?= {2,}|$)/gu)) {
      const s=m[0].trimEnd();
      cells.push({index,x:m.index,end:m.index+s.length,s});
    }
    return {text,labels,anchors,cells};
  }

  function findNumber(rows,a) {
    // An aligned label belongs to the closest preceding lhs in its column.
    // If the label is on the equation line itself, allow right alignment.
    for(let i=a.index,n=0;i<rows.length&&n<6;i++) {
      const r=rows[i];
      if(!r.text.trim())continue;
      n++;
      if(i!==a.index&&r.anchors.some(b=>Math.abs(b.x-a.x)<=4))break;
      const close=r.labels.find(l=>Math.abs(l.x-a.x)<=4);
      if(close)return close;
      if(i===a.index) {
        const right=r.labels.find(l=>l.x>=a.end&&!r.anchors.some(b=>b.x>a.x&&b.x<l.x));
        if(right)return right;
      }
    }
    return null;
  }

  function side(rows,a,step,label) {
    for(let i=a.index+step,n=0;i>=0&&i<rows.length&&n<5;i+=step) {
      const r=rows[i];
      if(!r.text.trim())continue;
      n++;
      if(step>0&&label.index>a.index&&i>label.index)break;
      if(r.anchors.some(b=>Math.abs(b.x-a.x)<=4))break;
      // An intervening margin note or an equation in the adjacent column
      // cannot supply an operand whose nearest edge is far from the '='.
      const items=r.cells.filter(c=>c.x>=a.right-1);
      if(!items.length)continue;
      const c=items[0];
      const expression=arithmetic(c.s);
      if(expression)return {...c,expression,mid:(c.x+c.end)/2};
      if(c.x<=a.right+10)return null;
    }
    return null;
  }

  function recover(rows,a) {
    const label=findNumber(rows,a);
    if(!label)return null;
    const num=side(rows,a,-1,label),den=side(rows,a,1,label);
    if(!num||!den)return null;
    const width=Math.max(num.end-num.x,den.end-den.x);
    if(Math.min(num.x,den.x)-a.right>Math.max(6,width*0.2))return null;
    if(Math.abs(num.mid-den.mid)>Math.max(1.5,width*0.08))return null;
    // Keep only the source fragments from this column. Drop control marks
    // added by the PDF extractor and any unrelated page header in between.
    const parts=[num,a,den,label].sort((x,y)=>x.index-y.index||x.x-y.x);
    const left=Math.min(...parts.map(p=>p.x));
    const display=new Map();
    for(const p of parts) {
      const before=display.get(p.index)||'';
      display.set(p.index,before.padEnd(p.x-left,' ')+rows[p.index].text.slice(p.x,p.end));
    }
    return {lhs:a.lhs,rhs:'('+num.expression+')/('+den.expression+')',no:label.no,
      raw:Array.from(display.values()).join('\n'),line:a.index+1};
  }
  function scan(text) {
    if(typeof text!=='string'||!text)return [];
    const rows=text.replace(/^\uFEFF/,'').split(/\r+\n|\r|\n/).map(row);
    const found=[];
    for(const r of rows)for(const anchor of r.anchors) {
      const result=recover(rows,anchor);
      if(result)found.push(result);
    }
    return found;
  }
  G.FractionMine=Object.freeze({scan});
})(globalThis);
// @next-script
(function(G){
'use strict'
// Scalar expression parser. Paper text never enters eval, Function or a shell.
const normal=s=>s.normalize('NFKC').replace(/[−–]/g,'-').replace(/[×·⋅]/g,'*').replace(/÷/g,'/').replace(/\u0008/g,'')
const tidy=s=>normal(s).replace(/f\s*\(\s*([A-Za-z0-9_]+)\s*\)/g,'f$1').replace(/\bf\s+([A-Za-z_]+)/g,'f$1').replace(/\b([A-Z])\s+([a-z]+)\b/g,'$1$2').replace(/\s+/g,'')
const key=s=>s.toLowerCase().replace(/_/g,'')
function parse(s){
 const tokens=tidy(s).match(/(?:\d+(?:\.\d*)?|\.\d+)(?:[Ee][-+]?\d+)?|[a-zA-ZΑ-ω][\wΑ-ω]*|./gu)||[]
 if(!tokens.length||tokens.length>190)throw Error('表达式长度异常')
 let p=0;const vars=new Set()
 function get(x){if(tokens[p]===x){p++;return true}return false}
 function need(x){if(!get(x))throw Error('缺 '+x)}
 function expr(lo=0){
  let a,t=tokens[p++]
  if(t==='+'||t==='-')a=[t==='-'?'neg':'pos',expr(3)]
  else if(t==='('){a=expr();need(')')}
  else if(Number.isFinite(+t))a=['num',+t]
  else if(t&&/^[a-zA-ZΑ-ω]/.test(t)){
   if(['min','max','exp','log','abs','sqrt'].includes(t)&&get('(')){
    a=[t,expr()];while(get(','))a.push(expr());need(')')
    if(!['min','max'].includes(t)&&a.length!==2)throw Error('函数参数数目异常')
   }else{vars.add(t);a=['id',t]}
  }else throw Error('无效记号 '+t)
  while(p<tokens.length){
   const op=tokens[p],rank={'+':1,'-':1,'*':2,'/':2,'^':4}[op]
   if(!Number.isInteger(rank)||rank<lo)break
   p++;a=[op,a,expr(rank+(op==='^'?0:1))]
  }
  return a
 }
 const tree=expr();if(p!==tokens.length)throw Error('存在未解析项')
 return {tree,vars:[...vars]}
}
function val(n,x){
 const [op,a,b]=n
 if(op==='num')return a
 if(op==='id'){if(!Number.isFinite(x[key(a)]))throw Error('缺变量 '+a);return x[key(a)]}
 const l=val(a,x)
 if(op==='neg')return -l
 if(op==='pos')return l
 if(['exp','log','abs','sqrt'].includes(op))return Math[op](l)
 if(op==='min'||op==='max')return Math[op](l,...n.slice(2).map(t=>val(t,x)))
 let r=val(b,x)
 switch(op){case '+':return l+r;case '-':return l-r;case '*':return l*r;case '/':if(!r)throw Error('分母为零');return l/r;case '^':return l**r}
 throw Error('运算不支持')
}
function check(cond,env){
 const parts=cond.split(/(>=|<=|≤|≥|<|>)/)
 if(parts.length<3)return false
 for(let i=1;i<parts.length;i+=2){
  const a=val(parse(parts[i-1]).tree,env),b=val(parse(parts[i+1]).tree,env)
  if(!({'<':a<b,'>':a>b,'≥':a>=b,'≤':a<=b,'>=':a>=b,'<=':a<=b})[parts[i]])return false
 }
 return true
}
function calc(eq,env){
 const a=eq.cases?eq.cases.find(c=>check(c.cond,env)):eq
 if(!a)throw Error('输入超出分段式定义域 '+eq.lhs)
 const y=val(a.tree,env);if(!Number.isFinite(y))throw Error('结果不是有限数');return y
}
function extract(page,pageNo){
 const orig=page.replace(/\r/g,'').split('\n'),lines=orig.map(normal),out=[]
 function put(i,no,lhs,rr,raw,kind,cases){
  lhs=tidy(lhs)
  try{
   if(!/^[a-zA-ZΑ-ω][\wΑ-ω]*(?:\+1)?$/.test(lhs))return
   let entry={page:pageNo,line:i+1,no,lhs,kind,raw:raw.trim()}
   if(cases){
    entry.cases=cases.map(([r,c])=>({rhs:tidy(r),cond:tidy(c),...parse(r)}))
    entry.rhs=entry.cases.map(c=>c.rhs+'  当 '+c.cond).join('；')
    entry.vars=[...new Set(entry.cases.flatMap(c=>[...c.vars,...c.cond.split(/[<>≤≥]+/).flatMap(x=>parse(x).vars)]))]
   }else{
    entry.rhs=tidy(rr)
    Object.assign(entry,parse(rr))
   }
   if(!out.some(x=>x.no===no&&x.lhs===lhs))out.push(entry)
  }catch{}
 }
 // Split aligned columns around each equality, leaving the original text in the evidence.
 for(let i=0;i<lines.length;i++){
  const row=lines[i]
  for(const m of row.matchAll(/(?:^|\s{3,})([A-Za-zΑ-ω]\w*(?:\s*\(\w+\)|\+1)?)\s*=\s*/g)){
   const start=m.index+m[0].indexOf(m[1]),left=start<32
   const seg=(j,src=lines)=>((src[j]||'').slice(left?0:Math.max(0,start-3),left?Math.max(43,Math.round(Math.max(...lines.slice(Math.max(0,i-4),i+5).map(r=>r.length))*.49)):undefined)).trim()
   const snip=(a,b)=>Array.from({length:b-a+1},(_,j)=>seg(i+a+j,orig)).join('\n')
   const lhs=tidy(m[1]), rhs=seg(i).split('=').slice(1).join('=').trim()
   let parts=rhs
   if(/^\*/.test(seg(i+1)))parts+=' '+seg(i+1)
   const inline=parts.match(/^(.+?)\s+\((\d+[a-z]?)\)\s*$/)
   if(inline&&!/⎧|⎪|⎩/.test(inline[1]))put(i,inline[2],lhs,inline[1],snip(0,parts===rhs?0:1),'显式方程')
   // Brace fragments. Recover expression/inequality pairs even when the PDF emitted the last pair on two lines.
   if(/⎧/.test(rhs)){
    const no=seg(i+2).match(/\((\d+)\)/),pair=seg(i-1).split(',')
    let bottom=seg(i+1).replace(/[⎨⎩⎪]/g,'').split(',')
    const cond=(bottom[1]||'').trim()||seg(i+2).replace(/[⎨⎩⎪]/g,'').split('(')[0]
    if(no&&pair.length===2&&bottom.length===2&&/[<>≤≥]/.test(cond))put(i,no[1],lhs,'',snip(-1,2),'分段式',[[pair[0],pair[1]],[bottom[0],cond]])
   }
   if(/⎧/.test(seg(i-2))&&/⎪/.test(seg(i-1))){
    const split=s=>s.replace(/[⎧⎩⎪⎨]/g,'').trim().split(/\s{2,}/)
    let hi=seg(i+3)||'',no=hi.match(/\((\d+)\)/)
    const low=split(seg(i-2)),mid=split(rhs),high=split(hi.split('(')[0])
    if(no&&!/[+*\/]/.test(mid[0])&&!/^\d/.test(mid[0])&&[low,mid,high].every(t=>t.length===2&&/[<>≤≥]/.test(t[1]))){
      put(i,no[1],lhs,'',snip(-2,3),'分段分式',[low,['('+seg(i-1).replace(/[⎧⎪⎨⎩]/g,'')+')/('+mid[0]+')',mid[1]],high])
    }
   }
   // Stacked fractions with exponent text flattened by PDF extraction.
   const no=seg(i+2).match(/\((\d+)\)/)
   if(no&&/leaf growth|growth period/i.test(seg(i-2))&&/senescence/i.test(seg(i+1))){
    function fraction(num,den){
     const d=tidy(den).replace(/[⎧⎩⎪⎨]/g,'').replace(/\(\d+\)$/,'').replace(/([+*/-])e([-+.\d].*)$/, '$1exp($2)')
     if(!d.includes('exp('))throw Error('上标缺失')
     return '('+tidy(num)+')/('+d+')'
    }
    try{
     let up=fraction(seg(i-3),seg(i-1)),down=fraction(rhs,seg(i+2))
     put(i,no[1],lhs,up,snip(-3,2),'生长期分式')
     put(i,no[1],lhs+'_late',down,snip(-3,2),'衰老期分式')
    }catch{}
   }
  }
 }
 if(G.FractionMine)for(const q of G.FractionMine.scan(page))put(q.line-1,q.no,q.lhs,q.rhs,q.raw,'跨行分式')
 return out
}
G.MineMath={parse,calc,val,key,extract,tidy}
})(globalThis)
// @next-script
(function(G){
'use strict'
const {key,extract,calc}=G.MineMath
const names=['大豆 soybean Glycine max|黄豆|soybeans','小麦 wheat Triticum aestivum|冬小麦|春小麦','玉米 maize Zea mays|corn','水稻 rice Oryza sativa|稻','棉花 cotton Gossypium hirsutum','马铃薯 potato Solanum tuberosum|土豆','番茄 tomato Solanum lycopersicum|西红柿','花生 peanut Arachis hypogaea','胡萝卜 carrot Daucus carota','甜玉米 sweetcorn |sweet corn','香蕉 banana Musa','木薯 cassava Manihot esculenta','菜豆 dry_bean Phaseolus vulgaris|干菜豆','四季豆 greenbean |green bean','福白菊 chrysanthemum Chrysanthemum morifolium|菊花','拟南芥 arabidopsis Arabidopsis thaliana','高粱 sorghum Sorghum bicolor','大麦 barley Hordeum vulgare']
const lex=names.map(row=>{const [field,...more]=row.split('|'),[cn,en,...latin]=field.split(' ');return [cn,en.replace('_',' '),latin.join(' '),...more].filter(Boolean)})
const norm=x=>String(x).trim().toLowerCase().replace(/\s+/g,' ')
const cache=new WeakMap()
function index(doc){
 const was=cache.get(doc)
 if(was&&Object.keys(was.snapshot).length===Object.keys(doc.clips).length&&Object.keys(doc.clips).every(n=>was.snapshot[n]===doc.clips[n]))return was
 let tabs=[]
 for(const [page,text] of Object.entries(doc.clips)){
  if(!/(cultivar|variety|genotype|accession)/i.test(text))continue
  for(const t of TableMine.scan(text))tabs.push({...t,page:+page})
 }
 const obj={tabs,eq:null,snapshot:{...doc.clips}}
 cache.set(doc,obj);return obj
}
function equations(doc){
 const tab=index(doc)
 if(!tab.eq)tab.eq=Object.entries(doc.clips).flatMap(([page,t])=>extract(t,+page)).sort((a,b)=>parseInt(a.no)-parseInt(b.no))
 return tab.eq
}
function search(docs,q){
 let labels=lex.find(c=>c.map(norm).includes(norm(q)))||[q,q]
 const species=norm(labels[1]),cn=labels[0],hits=[]
 if(!species)return {hits,cn,species}
 for(let doc of docs){
  const crops=index(doc).tabs.flatMap(t=>t.rows.filter(r=>norm(r.species)===species).map(r=>({row:r,table:t})))
  const title=norm(doc.title+' '+doc.file).replace(/[_–-]/g,' ')
  const words=Object.keys(doc.terms||{}).length?doc.terms:{}
  const count=Number(words[species]||words[species+'s']||doc.hits?.[species]?.length||0)
  const named=title.split(/[^\p{L}\d]+/u).includes(species)||(species.includes(' ')&&title.includes(species))||!!(labels[2]&&labels[2].includes(' ')&&title.includes(norm(labels[2])))
  const unresolved=index(doc).tabs.some(t=>t.warnings?.some(w=>norm(w).includes(species)))
  if(!count&&!named&&!crops.length&&!unresolved)continue
  let theory=/model|simulat|dynamics|mechanis/.test(title)
  const score=(crops.length?80:0)+(named?30:0)+(theory?9:0)+Math.min(16,Math.log1p(count)*3)
  hits.push({doc,crops,named,count,score})
 }
 hits.sort((a,b)=>b.score-a.score)
 return {hits,species,cn}
}
function bind(candidate,doc){
 const params=candidate.row.values,table=candidate.table,eqs=equations(doc)
 const notes=Object.fromEntries(Object.keys(params).map(k=>[k,doc.clips[table.page].split('\n').find(l=>l.trim().startsWith(k+':'))?.trim()||'']))
 function find(role,test){
  const picks=eqs.filter(test)
  if(picks.length!==1)throw Error(role+(picks.length?'有多种解析，需要核对':'未读到可执行表达式'))
  return picks[0]
 }
 // Link recurrence output to its increment using dependencies, not formula numbers.
 const inc=find('积温增量',q=>q.lhs.startsWith('Δ')&&!!q.cases)
 const step=find('发育递推',q=>q.lhs.endsWith('+1')&&q.vars.includes(inc.lhs))
 const rate=find('辐射驱动的生长速率',q=>q.vars.some(v=>/radiation|irradiance/i.test(v)))
 const sum=find('生物量递推',q=>q.lhs.endsWith('+1')&&q.vars.some(v=>key(v)===key(rate.lhs)))
 const finish=find('收获量',q=>/yield/i.test(q.lhs))
 const early=find('生长期截光',q=>q.kind==='生长期分式'), late=find('衰老期截光',q=>q.kind==='衰老期分式')
 const temp=find('生长温度响应',q=>q.cases&&rate.vars.some(v=>key(v)===key(q.lhs)))
 const water=find('水分响应',q=>rate.vars.some(v=>key(v)===key(q.lhs))&&q.vars.some(v=>/arid/i.test(v)))
 const limit=Object.keys(notes).find(k=>/sowing to maturity/i.test(notes[k]))
 const crit=Object.keys(notes).find(k=>/accelerating senescence|heat stress.*threshold/i.test(notes[k])&&/threshold/i.test(notes[k]))
 const lightVar=rate.vars.find(v=>key(v).replace(/^f/,'')===key(early.lhs))
 const maxVar=early.vars.find(v=>/max/i.test(v)&&late.vars.includes(v))
 const dayVar=inc.vars.find(v=>!Object.hasOwn(params,v))
 const stateVar=step.lhs.split('+')[0],massVar=sum.lhs.split('+')[0]
 const finVar=finish.vars.find(v=>key(v).includes('maturity'))
 const extVar=rate.vars.find(v=>/radiation|irradiance/i.test(v))
 const wetVar=water.vars.find(v=>/arid/i.test(v))
 const heatVar=rate.vars.find(v=>/heat/i.test(v)),co2Var=rate.vars.find(v=>/co2/i.test(v))
 const idx=early.vars.find(v=>v===inc.lhs.slice(1))
 const page=doc.clips[early.page]
 const matches=[...page.matchAll(/(?:value is set at|maximum interception(?: is| of)?)\s*(0?\.\d+)/gi)]
 if(matches.length!==1)throw Error('未唯一定位截光上限的原文设定')
 const cap=Number(matches[0][1])
 if(![limit,crit,lightVar,maxVar,dayVar,stateVar,massVar,finVar,extVar,wetVar,heatVar,co2Var,idx].every(Boolean))throw Error('缺少能匹配物理意义的接口或阈值')
 if(!(cap>0&&cap<=1&&params[limit]>0))throw Error('上限或发育阈值越界')
 if(!step.vars.includes(stateVar)||!sum.vars.includes(massVar)||!key(finVar).startsWith(key(massVar).slice(0,-1)))throw Error('前后状态无法闭合')
 const all=[inc,step,rate,sum,finish,early,late,temp,water]
 const available=new Set([...Object.keys(params),...all.map(q=>q.lhs),maxVar,lightVar,dayVar,stateVar,massVar,finVar,extVar,wetVar,co2Var,heatVar,idx].map(key))
 let missing=[...new Set(all.flatMap(q=>q.vars).filter(x=>!available.has(key(x))))]
 if(missing.length)throw Error('缺输入 '+missing.join('、'))
 const reference={paper:doc.title,file:doc.file,zip:doc.zip,doi:doc.doi,id:doc.id,table:table.caption,page:table.page,line:candidate.row.line,raw:candidate.row.raw,notes,cap,maxVar,capPage:early.page,capQuote:matches[0][0],limit,crit}
 return {reference,params,all,roles:{inc,step,rate,sum,finish,early,late,temp,water},keys:{lightVar,maxVar,dayVar,stateVar,massVar,finVar,extVar,wetVar,heatVar,co2Var,idx}}
}
function sharedCheck(part,vars,docs){
 // Compare expression trees as unordered sums, with multiplicity.
 const terms=n=>n[0]==='+'?[...terms(n[1]),...terms(n[2])]:[n]
 const pack=xs=>JSON.stringify(xs.map(x=>JSON.stringify(x)).sort())
 const numerators=part.flatMap(q=>terms(q.tree[1]))
 const total=pack(numerators)===pack(terms(part[0].tree[2]))
 const positive=numerators.every(n=>n[0]==='exp'||(n[0]==='num'&&n[1]>0))
 const symbols=vars.filter(v=>/^[Α-ω].+/.test(v)),matches=[]
 if(symbols.length)for(const d of docs){
   const found=symbols.filter(v=>d.symbols?.[v]?.length)
   if(found.length)matches.push({title:d.title,id:d.id,symbols:found,pages:[...new Set(found.flatMap(v=>d.symbols[v]))].sort((a,b)=>a-b)})
 }
 return {total,positive,symbols,matches,scanned:docs.filter(d=>d.symbols).length}
}
function start(docs,q){
 const res=search(docs,q),options=[],blocked=[]
 for(const h of res.hits)for(const table of index(h.doc).tabs)for(const msg of table.warnings||[])blocked.push(h.doc.title+' · '+msg)
 for(const h of res.hits)for(const c of h.crops){
  try{options.push({cultivar:c.row.cultivar,id:h.doc.id+'-'+c.row.line,program:bind(c,h.doc)})}
  catch(ex){blocked.push(h.doc.title+' · '+c.row.cultivar+'　'+ex.message)}
 }
 // Other papers describe mechanisms that have no matched parameter table.
 let deferred=[]
 for(const h of res.hits.filter(h=>!h.crops.length&&(h.named||h.count>=10))){
  let eq=equations(h.doc).filter(e=>e.kind==='跨行分式'&&e.tree[0]==='/')
  const groups=new Map()
  for(let e of eq){let k=JSON.stringify(e.tree[2]);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(e)}
  for(let part of groups.values())if(part.length>=2){
   const vars=[...new Set(part.flatMap(x=>x.vars))]
   const audit=sharedCheck(part,vars,docs)
   if(audit.total&&audit.positive)deferred.push({id:h.doc.id,title:h.doc.title,file:h.doc.file,doi:h.doc.doi,eq:part,vars,audit})
  }
 }
 return {...res,options,blocked,deferred}
}
function runOne(p,weather,mod){
 const {inc,step,rate,sum,finish,early,late,temp,water}=p.roles
 const {params,keys:k,reference:r}=p
 const x=Object.create(null),set=(a,v)=>x[key(a)]=v,assign=(eq)=>set(eq.lhs,calc(eq,x))
 for(const [a,v] of Object.entries(params))set(a,v)
 set(k.maxVar,r.cap);set(k.co2Var,1);set(k.heatVar,1)
 let tt=0,mass=0,harvest,rows=[],cutover=null
 const series=weather.days
 for(let i=0;i<(series?series.length:1095);i++){
  const {t,rad,arid}=series?series[i]:weather
  if(![t,rad,arid].every(Number.isFinite)||t< -50||t>60||rad<0||rad>60||arid<0||arid>1)throw Error('气温、日辐射或水分输入超出范围')
  if(t>params[r.crit])throw Error('日均温已超过表中热胁迫阈值，当前简化模型不适用')
  set(k.dayVar,t);set(k.extVar,rad);set(k.wetVar,arid)
  set(k.stateVar,tt);let incTT=assign(inc),next=calc(step,x)
  if(incTT < 0||next<tt||Math.abs(next-tt-incTT)>1e-6)throw Error('积温递推检查失败')
  tt=next;set(k.idx,tt)
  let light=r.cap
  if(mod.active.includes(early)){
   light=calc(early,x)
   if(mod.active.includes(late)){
    const sen=calc(late,x)
    if(sen<light&&!cutover)cutover=i+1
    light=Math.min(light,sen)
   }
  }
  set(k.lightVar,light)
  const heat=mod.active.includes(temp)?assign(temp):set(temp.lhs,1)
  const wet=assign(water)
  if([light,heat,wet].some(v=>v<0||v>1))throw Error('截光、温度或水分响应超出 0 至 1')
  set(k.massVar,mass)
  const gain=assign(rate),newMass=calc(sum,x)
  if(gain<0||newMass<0||Math.abs(newMass-mass-gain)>1e-6)throw Error('干物质增量检验失败')
  mass=newMass
  rows.push({day:i+1,tt,light,rate:gain,mass,t,rad,arid})
  if(tt>=params[r.limit]){set(k.finVar,mass);harvest=calc(finish,x);break}
 }
 if(!Number.isFinite(harvest))throw Error(series?'气象序列结束时尚未达到成熟阈值，请补齐天气数据':'模拟期内未达到成熟阈值，请检查温度和参数')
 if(harvest<0||harvest>mass+1e-6)throw Error('收获量超出地上生物量')
 return {rows,mass,harvest,cutover,days:rows.length}
}
function simulate(opt,weather,obs=null){
 if(!opt)throw Error('没有能够闭合的方程组')
 const p=opt.program,{early,late,temp}=p.roles
 // Model family assembled from the discovered branch pair and linked modifiers.
 let variants=[['双阶段截光',[],'以生长与衰老两条曲线的较小值连接两阶段，保留温度和水分响应。'],
 ['仅生长期截光',[late],'移除衰老分支，截光按生长期关系延续至成熟。'],
 ['固定截光上限',[early,late],'移除两个冠层分支，用文献的最大截光比例贯穿全季。'],
 ['关闭生长温度修正',[temp],'保留物候积温和两段截光，将生物量方程中的温度响应设为中性。']]
 const models=variants.map(([name,omit,why],i)=>{
  const active=p.all.filter(q=>!omit.includes(q))
  let mod={id:'M'+(i+1),name,why,active,removed:omit.map(x=>x.lhs),count:active.length}
  try{
   Object.assign(mod,runOne(p,weather,mod))
   if(obs!=null){
    if(!Number.isFinite(obs)||obs<=0)throw Error('实测收获量应为正数')
    mod.error=Math.abs(mod.harvest-obs)
   }
   mod.valid=true
  }catch(ex){mod.valid=false;mod.reason=ex.message}
  delete mod.active;return mod
 })
 const ok=models.filter(x=>x.valid)
 if(!ok.length)throw Error(models[0].reason)
 const score=m=>obs!=null?-m.error:m.count
 const best=Math.max(...ok.map(score)),top=ok.filter(x=>Math.abs(score(x)-best)<1e-8).map(x=>x.id)
 const vals=ok.map(x=>x.harvest)
 return {models,top,min:Math.min(...vals),max:Math.max(...vals),obs,weather}
}
G.CropMine={start,search,simulate,equations,lex}
})(globalThis)
// @next-script
/* Inline, printable SVG and an accessible table. No DOM or graphics library. */
(function (G) {
  'use strict';
  const metrics = {
    mass: ['生物量', 'g/m²'],
    light: ['截光比例', '%'],
    tt: ['积温', '℃·d'],
    rate: ['生物量日增量', 'g/m²/d']
  };
  const colors = ['#116950','#a86823','#497799','#79698c','#527623','#9a3b55'];
  let gradientId = 0;
  const dashes = ['', '9 5', '2 5', '9 4 2 4'];
  const esc = value => String(value ?? '').replace(/[&<>"']/g, x =>
    ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
  const pos = x => +x.toFixed(2);
  const fmt = v => {
    const n = Math.abs(v);
    return n && (n < .01 || n >= 1e6) ? v.toExponential(2) : String(pos(v));
  };
  function ticks(lo, hi, integer) {
    if (lo === hi) hi += 1;
    const desired = (hi - lo) / 5;
    const power = Math.pow(10, Math.floor(Math.log10(desired)));
    let step = ([1,2,2.5,5,10].find(n => n * power >= desired) || 10) * power;
    if (integer) step = Math.max(1, Math.ceil(step));
    const a = Math.floor(lo / step), b = Math.ceil(hi / step);
    const marks = Array.from({length:b - a + 1}, (_,i) => +((a+i)*step).toPrecision(12));
    return {lo:marks[0],hi:marks[marks.length-1],marks};
  }
  const styles = '<style>' +
    '.mine-figure{margin:12px 0 0;max-width:100%;break-inside:avoid;container-type:inline-size;color:#192f2a;font-variant-numeric:tabular-nums}' +
    '.mine-figure .mp-graph{display:block;width:100%;height:auto;max-width:850px;margin:auto;font:15px "Segoe UI","Microsoft YaHei",sans-serif}' +
    '.mine-figure table.mp-values{width:100%;min-width:0;table-layout:fixed;border-collapse:collapse;font-size:13px;line-height:1.55;margin-top:6px}' +
    '.mine-figure .mp-values :is(th,td){text-align:right;vertical-align:middle;overflow-wrap:anywhere;padding:7px 6px;white-space:normal;border-bottom:1px solid #dce4de}' +
    '.mine-figure .mp-values :is(th,td):first-child{text-align:left;width:40%}' +
    '.mine-figure .mp-values thead th{color:#405a50;background:#f4f7f3}' +
    '.mine-figure .mp-values tbody th{font-weight:500;color:inherit;background:none}' +
    '.mine-figure .mp-values .mp-focus>*{background:#e7f3eb;font-weight:700}' +
    '.mine-figure .mp-values .mp-key{display:inline-block;vertical-align:middle;margin-right:6px;width:27px;height:12px}' +
    '.mine-figure .mp-sub{font-size:12px;color:#526962;line-height:1.5}' +
    '@container (max-width:570px){.mine-figure .mp-graph{font-size:20px}.mine-figure table.mp-values{font-size:12px}.mine-figure .mp-values :is(th,td){padding:6px 3px}}' +
    '@container (max-width:410px){.mine-figure .mp-graph{font-size:24px}.mine-figure .mp-values .mp-key{width:21px;margin-right:4px}}' +
    '@media print{.mine-figure{print-color-adjust:exact;break-inside:avoid;page-break-inside:avoid}.mine-figure .mp-graph{width:100%;max-width:165mm;font-size:15px}.mine-figure table.mp-values{font-size:10pt}.mine-figure .mp-values :is(th,td){padding:4px 5px}}' +
    '</style>';

  function draw(models, metric='mass', pick='') {
    if (!Object.prototype.hasOwnProperty.call(metrics,metric)) metric = 'mass';
    const [title,unit] = metrics[metric];
    const factor = metric === 'light' ? 100 : 1;
    const series = (Array.isArray(models) ? models : []).map((m,i) => {
      const id = String(m?.id ?? '');
      const points = (Array.isArray(m?.rows) ? m.rows : [])
        .filter(r => Number.isFinite(r?.day))
        .map(r => ({t:r.day, y:Number.isFinite(r[metric]) ? r[metric]*factor : null}))
        .sort((a,b) => a.t-b.t);
      const valid = points.filter(r => Number.isFinite(r.y));
      const peak = valid.reduce((p,r) => !p || r.y > p.y ? r : p, null);
      return {id,points,peak,last:valid[valid.length-1], chosen:!!id && id===String(pick),
        label:esc([id,m?.name].filter(Boolean).join(' ') || '模型 '+(i+1)),
        color:colors[i%colors.length], dash:dashes[i%dashes.length]};
    });
    let start=Infinity, end=-Infinity, low=0, high=0;
    for (const model of series) for (const p of model.points) {
      if (!Number.isFinite(p.y)) continue;
      start=Math.min(start,p.t); end=Math.max(end,p.t);
      low=Math.min(low,p.y); high=Math.max(high,p.y);
    }
    if (start===Infinity) return '<p class="sub">没有可绘制的'+title+'数据。</p>';
    const tx = ticks(start===1 ? 0 : start, end, true);
    const ty = ticks(low, high, false);
    const x = t => pos(91+(t-tx.lo)/(tx.hi-tx.lo)*555);
    const y = v => pos(239-(v-ty.lo)/(ty.hi-ty.lo)*192);
    const axis = v => {
      const s = String(v);
      return s.length <= 6 ? s : v.toExponential(1).replace('e+','e');
    };
    const titleText = title+'（'+unit+'）';
    const label = (cx,cy,content,align='middle') =>
      '<text x="'+cx+'" y="'+cy+'" text-anchor="'+align+'">'+content+'</text>';
    const opening = '<svg xmlns="http://www.w3.org/2000/svg" class="mp-graph" role="img" aria-label="'+titleText+'随时间变化" viewBox="0 0 690 304" width="690" height="304"'+
      ' data-x0="'+tx.lo+'" data-x1="'+tx.hi+'" data-y0="'+ty.lo+'" data-y1="'+ty.hi+'"><title>'+titleText+'随时间变化</title>';
    let fills='', svg='<g fill="#405a50">'+label(5,23,titleText,'start');
    for (const v of ty.marks) {
      svg+='<path d="M91 '+y(v)+'H646" fill="none" stroke="'+(v===0?'#8da69b':'#dce4de')+'"/>'+
        label(80,y(v)+6,axis(v),'end');
    }
    for (const t of tx.marks) {
      svg+='<path d="M'+x(t)+' 239v5" stroke="#8da69b"/>'+label(x(t),266,axis(t));
    }
    svg+=label(369,296,'时间（天）')+'</g>';
    const focus = series.some(s => s.chosen && s.last);
    const lineStyle = s => ' stroke="'+s.color+'" stroke-width="'+(s.chosen?3.8:2.5)+
      '" stroke-linecap="round" stroke-linejoin="round"'+(s.dash?' stroke-dasharray="'+s.dash+'"':'');
    for (const s of series.slice().sort((a,b) => Number(a.chosen)-Number(b.chosen))) {
      if (!s.last) continue;
      let path='', markers='', count=0, area='';
      // Preserve gaps in incomplete series. Isolated observations still get dots.
      for (const r of s.points) {
        if (!Number.isFinite(r.y)) {
          if (s.chosen && count) area+='V'+y(0)+'Z';
          count=0;
          continue;
        }
        const xx=x(r.t), yy=y(r.y);
        if (s.chosen) area+=(count ? 'L'+xx+' '+yy : 'M'+xx+' '+y(0)+'V'+yy);
        path+=(count++ ? 'L':'M')+xx+' '+yy;
        if (count===1 || r===s.last) markers+='<circle cx="'+xx+'" cy="'+yy+'" r="'+(s.chosen?4.8:3.3)+'"/>';
      }
      if (s.chosen && area) {
        if (count) area+='V'+y(0)+'Z';
        const gradient='mp-shade-'+(++gradientId);
        fills+='<defs><linearGradient id="'+gradient+'" x1="0" y1="0" x2="0" y2="1">'+
          '<stop offset="0" stop-color="'+s.color+'" stop-opacity=".12"/>'+
          '<stop offset="1" stop-color="'+s.color+'" stop-opacity=".012"/></linearGradient></defs>'+
          '<path d="'+area+'" fill="url(#'+gradient+')" pointer-events="none" aria-hidden="true"/>';
      }
      svg+='<g data-series="'+esc(s.id)+'" opacity="'+(focus && !s.chosen ? 0.67 : 1)+'" fill="'+s.color+'"><title>'+s.label+'</title>'+
        '<path d="'+path+'" fill="none"'+lineStyle(s)+'/>'+markers+'</g>';
    }
    svg=opening+fills+svg+'</svg>';
    let table='<table class="mp-values" aria-label="'+titleText+'的模型对照"><thead><tr><th scope="col">模型</th><th scope="col">终点（天）</th><th scope="col">终值</th><th scope="col">峰值</th></tr></thead><tbody>';
    for (const s of series) {
      const swatch='<svg class="mp-key" aria-hidden="true" viewBox="0 0 30 12"><path d="M2 6H28"'+lineStyle(s)+'/></svg>';
      table+='<tr'+(s.chosen?' class="mp-focus"':'')+'><th scope="row">'+swatch+s.label+
        (s.chosen?' <strong>（选中）</strong>':'')+'</th><td>'+(s.last?fmt(s.last.t):'—')+
        '</td><td>'+(s.last?fmt(s.last.y):'—')+'</td><td>'+(s.peak?fmt(s.peak.y)+
        '<div class="mp-sub">第 '+fmt(s.peak.t)+' 天</div>':'—')+'</td></tr>';
    }
    table+='</tbody></table><div class="mp-sub">终值取各模型最后一个有效模拟日的数值，峰值标注首次达到的日期。单位为 '+unit+'。</div>';
    return '<figure class="mine-figure">'+styles+svg+table+'</figure>';
  }
  G.MinePlot = Object.freeze({draw});
})(globalThis);

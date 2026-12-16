/* Only borrow the dimensionless shape of an unambiguous dry-mass vs time
 * expression. Never accept embedded fitted numbers or call code from a paper. */
(function(root){
 'use strict'
 function extract(eqs,papers){
  const use=[],seen=new Set()
  for(const line of eqs){
   if(use.length>=4)break
   const record=papers.find(p=>p.id===line.source)
   const label=[record?.title,record?.excerpt,line.loc].join(' ')
   if(!/(?:above[- ]?ground|shoot|aerial|地上|AGB)/i.test(label)||!/(?:dry|干重|干物质)/i.test(label)||!/(?:time|days?|DAS|DAP|日期|天数|播种后|时间)/i.test(label))continue
   const clean=line.text.replace(/²/g,'^2').replace(/³/g,'^3').replace(/[×·⋅]/g,'*').replace(/[−–]/g,'-').replace(/÷/g,'/').replace(/\s/g,'').replace(/\bln\(/gi,'log(')
   const m=clean.match(/^(?:AGB|AGDM|SDW|B|Biomass|地上干重)(?:\(t\))?=([a-zα-ω])\+([a-zα-ω])\*([0-9t.+*/^()a-z-]+)$/i)
   if(!m||m[1]===m[2]||/[tT]/.test(m[1]+m[2])||m[3].length>90)continue
   try{
    const parsed=MineMath.parse(m[3])
    if(parsed.vars.length!==1||parsed.vars[0]!=='t')continue
    // positive-domain grammar. Only small integer structural constants are admitted.
    const knownPositive=n=>n[0]==='num'?n[1]>0:n[0]==='+'?knownPositive(n[1])||knownPositive(n[2]):n[0]==='*'?knownPositive(n[1])&&knownPositive(n[2]):false
    const allowed=(n,d=0)=>{
     if(d>6)return false
     if(n[0]==='id')return n[1]==='t'
     if(n[0]==='num')return Number.isInteger(n[1])&&n[1]>=1&&n[1]<=4
     if(n[0]==='log')return knownPositive(n[1])&&allowed(n[1],d+1)
     if(n[0]==='sqrt')return allowed(n[1],d+1)
     if(!['*','+','/','^'].includes(n[0]))return false
     if(n[0]==='/'&&!knownPositive(n[2]))return false
     if(n[0]==='^'&&n[2][0]!=='num')return false
     return allowed(n[1],d+1)&&allowed(n[2],d+1)
    }
    if(!allowed(parsed.tree)||['t','t^2','log(1+t)','sqrt(t)'].includes(m[3]))continue
    const key=JSON.stringify(parsed.tree)
    if(seen.has(key))continue
    seen.add(key)
    use.push({op:'article',name:'文献变换 '+(use.length+1),text:'('+m[3]+')',source:line.source,loc:line.loc,raw:line.text,ast:parsed.tree,cost:(m[3].match(/[+*/^]|sqrt|log/g)||[]).length})
   }catch{}
  }
  return use
 }
 root.PlantBasis={extract}
})(globalThis)
// @next-script
/* Empirical dry-biomass curves. No external data, generated code or species priors.
 * CommonJS: require('./curve.js').fit(rows). Browser: PlantFit.fit(rows).
 * x is elapsed time in days, y is dry biomass per unit area in g/m². */
;(function () {
  'use strict';
  const scoreRule = '分数 = 验证 RMSE + 0.02 × 训练干重极差 × (复杂度 − 1) / √训练天数。分数越低越好，单位 g/m²。复杂度计入拟合系数、搜索的尺度和非线性变换。';
  const units = {x: 'd', y: 'g/m²'};
  const mean = a => a.reduce((s, v) => s + v, 0) / a.length;
  const rms = a => Math.sqrt(mean(a.map(v => v * v)));
  const max = a => a.reduce((v, w) => Math.max(v, w), -Infinity);
  function check(v, label) {
    if (!Number.isFinite(v) || v < 0 || v > Number.MAX_SAFE_INTEGER)
      throw new RangeError(label + '应为非负有限数，且不超过安全整数上限。');
  }

  function prepare(data, warnings) {
    if (!Array.isArray(data)) throw new TypeError('请提供观测数组。');
    const byDay = new Map();
    for (let i = 0; i < data.length; i++) {
      const row = data[i], label = '第 ' + (i + 1) + ' 行';
      if (!row) throw new TypeError(label + '缺少观测。');
      check(row.x, label + '天数');
      check(row.y, label + '干重');
      if (row.xUnit !== undefined && !['d', 'day', '天'].includes(row.xUnit))
        throw new TypeError(label + '时间单位须为天（d）。');
      if (row.yUnit !== undefined && !['g/m²', 'g/m2', 'g/m^2'].includes(row.yUnit))
        throw new TypeError(label + '干重单位须为 g/m²。');
      if (!byDay.has(row.x)) byDay.set(row.x, []);
      byDay.get(row.x).push(row.y);
    }
    if (byDay.size < 8) throw new RangeError('至少需要 8 个不同的观测时间，重复时间合为一点。');
    if (data.length !== byDay.size)
      warnings.push('同一时间的干重取算术平均值，共合并 ' + (data.length - byDay.size) + ' 条重复观测。各时间点等权。');
    const rows = Array.from(byDay, ([x, values]) => {
      values.sort((a,b) => a-b);
      const y = mean(values);
      if (values[values.length - 1] - values[0] > y * 0.5)
        warnings.push('第 ' + x + ' 天重复观测极差超过均值的一半，请核对处理及单位。');
      return {x, y, n: values.length};
    }).sort((a,b) => a.x-b.x);
    // Flag isolated spikes and dips without filtering or changing any values.
    const unusual = [];
    for (let i = 1; i < rows.length - 1; i++) {
      const l = rows[i-1].y, r = rows[i+1].y, v = rows[i].y;
      if (v > 2*Math.max(l,r) || v < 0.5*Math.min(l,r)) unusual.push(rows[i].x);
    }
    if (unusual.length) warnings.push('第 ' + unusual.slice(0,8).join('、') +
      ' 天出现局部突变（超过两侧值的两倍或低于两侧值的一半），已保留，请核查。');
    return rows;
  }

  // Restricted expression tree. Each node acts on dimensionless elapsed time.
  const basis = [
    {op:'t', name:'线性', text:'t', cost:0},
    {op:'square', name:'平方', text:'t²', cost:1},
    {op:'sqrt', name:'平方根', text:'√t', cost:1},
    {op:'log', name:'对数', text:'ln(1 + t)', cost:1}
  ];
  function transform(node, t, p) {
    switch (node.op) {
      case 'article': return MineMath.val(node.ast,{t});
      case 't': return t;
      case 'square': return t*t;
      case 'sqrt': return Math.sqrt(t);
      case 'log': return Math.log1p(t);
      case 'ratio': {
        const u = transform(node.child, t, p);
        return u/(p.k+u);
      }
      case 'exp': return -Math.expm1(-transform(node.child,t,p)/p.k);
      case 'peak': {
        const u = transform(node.child,t,p)/p.k;
        return u*Math.exp(-u);
      }
      case 'sigmoid': return 1/(1+Math.exp((p.h-t)/p.k));
      default: throw new Error('未知的曲线变换。');
    }
  }
  function value(tree, p, t) {
    if (tree.op === 'constant') return p.a;
    if (tree.op === 'poly') return p.a+p.b*t+p.c*t*t;
    const u = transform(tree, t, p);
    return tree.bounded ? p.a*(1-u)+p.b*u : p.a+p.b*u;
  }
  function predict(model, x) {
    check(x, '天数');
    if (!model.valid) throw new Error('此候选未通过检查。');
    const p = model.params;
    if (x < p.x0 || x > model.domain[1]) throw new RangeError('仅支持观测区间内的估计。');
    const y = value(model.tree,p,(x-p.x0)/p.span);
    if (!Number.isFinite(y) || y < 0) throw new Error('估计值超出数值范围。');
    return y;
  }

  // Exact two-column nonnegative least squares. For a bounded transform use
  // nonnegative endpoints a,b instead of a nonnegative slope, allowing decline.
  function regress(u, y, bounded) {
    const m = mean(u), avg = mean(y);
    let xx=0, xy=0, uu=0, uy=0, vv=0, vy=0;
    for (let i=0; i<y.length; i++) {
      const z=u[i], v=1-z;
      xx+=(z-m)**2; xy+=(z-m)*(y[i]-avg);
      uu+=z*z; uy+=z*y[i]; vv+=v*v; vy+=v*y[i];
    }
    if (xx < 1e-12*y.length) return null;
    const slope=xy/xx;
    let a=avg-slope*m, b=bounded ? a+slope : slope;
    if (a < 0) { a=0; b=uy/uu; }
    else if (b < 0) { a=bounded ? vy/vv : avg; b=0; }
    if (Math.abs(b-(bounded?a:0)) <= avg*1e-12) return null;
    return {a,b};
  }

  // Centered 2x2 system with free intercept. If an optimum is on a boundary,
  // keep the simpler one-term model or the zero-intercept quadratic instead.
  function quadratic(t,y) {
    const z=t.map(x=>x*x);
    for (const centered of [true,false]) {
      const m=centered?mean(t):0, n=centered?mean(z):0, r=centered?mean(y):0;
      let xx=0, xz=0, zz=0, xy=0, zy=0;
      for (let i=0;i<y.length;i++) {
        const x=t[i]-m, v=z[i]-n, w=y[i]-r;
        xx+=x*x; xz+=x*v; zz+=v*v; xy+=x*w; zy+=v*w;
      }
      const det=xx*zz-xz*xz;
      if (det < 1e-10*xx*zz || det <= 0) return null;
      const b=(xy*zz-zy*xz)/det, c=(zy*xx-xy*xz)/det, a=r-m*b-n*c;
      if (a < 0) continue;
      return b>0 && c>0 ? {a,b,c} : null;
    }
    return null;
  }

  // Profile search over dimensionless scales. Grid and coefficients only
  // see the training block. The validation block ranks complete expressions.
  function* grid(op) {
    if (op === 'sigmoid') {
      for (let i=0; i<=20; i++)
        for (let j=-20; j<=0; j++) yield {h:i/16,k:2**(j/4)};
    } else if (['exp','ratio','peak'].includes(op)) {
      for (let j=-24; j<=32; j++) yield {k:2**(j/8)};
    } else yield {};
  }
  function estimate(tree,t,y) {
    let best=null;
    function evaluate(shape) {
      let p;
      if (tree.op === 'constant') p={a:mean(y)};
      else if (tree.op === 'poly') p=quadratic(t,y);
      else p=regress(t.map(v=>transform(tree,v,shape)),y,tree.bounded);
      if (!p) return;
      Object.assign(p,shape);
      const trainRMSE=rms(t.map((v,i)=>value(tree,p,v)-y[i]));
      if (Number.isFinite(trainRMSE) && (!best || trainRMSE < best.trainRMSE))
        best={p,trainRMSE};
    }
    for (const shape of grid(tree.op)) evaluate(shape);
    // Refine the best grid cell locally. No additional validation comparisons.
    if (best && best.p.k) {
      const shifted=tree.op==='sigmoid';
      for (let step=0.5;step>=1/1024;step/=2) {
        const center=best.p;
        for (const dx of [-step,0,step]) {
          const k=center.k*2**(dx/(shifted?4:8));
          if (!shifted) {
            if (dx && k>=1/8 && k<=16) evaluate({k});
          } else if (k>=1/32 && k<=1) {
            for (const dy of [-step,0,step]) {
              const h=center.h+dy/16;
              if ((dx||dy) && h>=0 && h<=1.25) evaluate({k,h});
            }
          }
        }
      }
    }
    return best;
  }

  function fit(data, shapes=[]) {
    const warnings=[], rows=prepare(data,warnings);
    const nTest=Math.max(2,Math.round(rows.length/5)), nVal=nTest;
    const nTrain=rows.length-nTest-nVal;
    rows.forEach((r,i)=>r.split=i<nTrain?'train':i<nTrain+nVal?'validation':'test');
    const train=rows.slice(0,nTrain), val=rows.slice(nTrain,nTrain+nVal);
    const x0=train[0].x, span=train[nTrain-1].x-x0;
    const time=x=>(x-x0)/span;
    const t=train.map(r=>time(r.x)), y=train.map(r=>r.y);
    const range=max(y)+max(y.map(v=>-v));
    if (!range) warnings.push('训练期干重无变化，只能可靠地估计常数。');
    if (nTest<4) warnings.push('末段测试期仅有 ' + nTest + ' 个时间点，误差估计不稳定。');
    const penalty=0.02*range/Math.sqrt(nTrain);
    const models=[], rounds=[];
    const compare=(a,b)=>Number(b.valid)-Number(a.valid) || a.score-b.score || a.complexity-b.complexity;
    function add(tree, id, complexity, nParams) {
      const formula=tree.op==='constant' ? 'a' : tree.op==='poly' ? 'a + b·t + c·t²'
        : tree.bounded ? 'a + (b − a)·' + tree.text : 'a + b·' + tree.text;
      const m={id,name:tree.name,round:rounds.length+1,tree,complexity,nParams,
        equation:'B = '+formula+'，t = (x − x0) / span', params:{},points:[],
        valid:false,reason:'',trainRMSE:null,validationRMSE:null,score:null,
        penalty:penalty*(complexity-1)};
      models.push(m);
      if (nTrain < 2*nParams) {
        m.reason='拟合 '+nParams+' 个参数至少需要 '+2*nParams+' 个训练时间点。';
        return;
      }
      if(tree.op==='article'){
        try {
          const u=rows.map(r=>transform(tree,time(r.x),{}))
          if(u.some(x=>!Number.isFinite(x)||x<0||x>1e7))throw Error()
        } catch {m.reason='借用的函数在本次时间域超界。';return}
      }
      const result=estimate(tree,t,y);
      if (!result) {
        m.reason='系数退化、数值不稳定或无法满足非负约束。';
        return;
      }
      const {p,trainRMSE}=result;
      const validationRMSE=rms(val.map(r=>value(tree,p,time(r.x))-r.y));
      if (!Number.isFinite(validationRMSE)) {
        m.reason='验证期计算超出数值范围。';
        return;
      }
      Object.assign(m,{params:{...p,x0,span},trainRMSE,validationRMSE,valid:true,
        score:validationRMSE+m.penalty,reason:'通过非负、数值及样本量检查。'});
    }
    function finishRound(label) {
      models.sort(compare);
      const round=rounds.length+1, created=models.filter(m=>m.round===round);
      const count=created.filter(m=>m.valid).length;
      rounds.push({round,top:models[0].id,summary:label+'。新增 '+created.length+
        ' 个候选，通过 '+count+' 个。当前最优为'+models[0].name+'。'});
    }
    add({op:'constant',name:'常数基线'},'constant',1,1);
    add(basis[0],'t',2,2);
    finishRound('建立常数和线性基线');
    for (const u of basis.slice(1)) add(u,u.op,2+u.cost,2);
    add({op:'poly',name:'二次多项式'},'poly',3,3);
    shapes.forEach((tree,i)=>add(tree,'paper-'+i,3+tree.cost,2));
    finishRound('变换时间并组合一次、二次项'+(shapes.length?'，另有 '+shapes.length+' 个来自文献的函数形状':''));

    // Compose the two best admissible elementary expressions and untransformed
    // time, so the simpler saturation law remains available as a comparator.
    const seeds=models.filter(m=>m.valid && basis.includes(m.tree)).slice(0,2).map(m=>m.tree);
    if (!seeds.includes(basis[0])) seeds.push(basis[0]);
    for (const child of seeds) {
      const u=child.text;
      add({op:'ratio',child,name:child.name+'分式饱和',bounded:true,text:'['+u+' / (k + '+u+')]'},
        'ratio-'+child.op,4+child.cost,3);
      add({op:'exp',child,name:child.name+'指数饱和',bounded:true,text:'[1 − exp(−'+u+' / k)]'},
        'exp-'+child.op,4+child.cost,3);
      if (y.some((v,i)=>i && v<y[i-1]))
        add({op:'peak',child,name:child.name+'单峰',text:'('+u+' / k)·exp(−'+u+' / k)'},
          'peak-'+child.op,4+child.cost,3);
    }
    add({op:'sigmoid',name:'平移指数分式',bounded:true,text:'[1 / (1 + exp((h − t) / k))]'},
      'sigmoid',5,4);
    finishRound('将'+seeds.map(s=>s.name).join('、')+'项与饱和变换组合，并检验平移指数分式');

    // Freeze the winner before evaluating the held-out time block. Never
    // change ranking or coefficients based on test predictions or observations.
    const winner=models[0], end=rows[rows.length-1].x;
    for (const m of models) if (m.valid) {
      m.domain=[x0,end];
      m.points=rows.map(({x})=>({x,y:predict(m,x)}));
    }
    const testRMSE=rms(rows.slice(-nTest).map(r=>predict(winner,r.x)-r.y));
    if (!Number.isFinite(testRMSE)) throw new RangeError('测试期计算超出数值范围，请检查观测量级。');
    if (testRMSE > 2*winner.validationRMSE && testRMSE > 0.05*range)
      warnings.push('测试误差明显高于验证误差，请检查生长阶段变化或补充独立观测。');
    return {models,top:winner.id,rounds,nTrain,nVal,nTest,testRMSE,rows,warnings,scoreRule,units:{...units}};
  }
  const api=Object.freeze({fit,predict});
  if (typeof module==='object' && module.exports) module.exports=api;
  if (typeof window!=='undefined') window.PlantFit=api;
})();
// @next-script
/* Browser and CommonJS. Interpret rectangular tables only. No OCR, plot
 * digitisation, interpolation, inferred plant density, or code evaluation.
 * Paper fragments are untrusted display text. Render with textContent.
 * Row references are 1-based within the supplied body, not PDF line numbers.
 * A matching paper title does not verify an experiment. Inspect original
 * treatment, species, observation status and dry-mass definitions before use.
 * Cell means are read before ± errors and significance letters. Ambiguous
 * commas, ranges, repeated times within a group, rates and per-plant units
 * are not imputed or pooled. Only groups with >=8 distinct times survive.
 */
;(function (root) {
  'use strict';
  const list = value => Array.isArray(value) ? value : [];
  const clean = value => String(value ?? '').replace(/\s+/g,' ').trim();
  const norm = value => clean(value).normalize('NFKC').replace(/[−–—‐‑]/g,'-');
  const lower = value => norm(value).toLowerCase();
  const minimum = 8;
  // Synonyms assist matching. Unlisted taxa are searched by supplied names.
  const names = [
    '木豆|pigeonpea|pigeon pea|cajanus cajan', '大豆|黄豆|soybean|soybeans|soya bean|glycine max',
    '小麦|wheat|triticum aestivum', '玉米|maize|corn|zea mays', '水稻|稻米|rice|oryza sativa',
    '马铃薯|土豆|potato|solanum tuberosum', '大麦|barley|hordeum vulgare',
    '向日葵|sunflower|helianthus annuus', '高粱|sorghum|sorghum bicolor',
    '花生|peanut|groundnut|arachis hypogaea', '番茄|西红柿|tomato|solanum lycopersicum',
    '红花|safflower|carthamus tinctorius', '藜麦|quinoa|chenopodium quinoa',
    '油菜|rapeseed|canola|brassica napus', '棉花|cotton|gossypium hirsutum',
    '甜菜|sugar beet|sugarbeet|beta vulgaris', '甘蔗|sugarcane|saccharum officinarum',
    '豌豆|pea|pisum sativum', '蚕豆|faba bean|broad bean|vicia faba',
    '绿豆|mung bean|mungbean|vigna radiata', '黑麦|rye|secale cereale',
    '燕麦|oat|oats|avena sativa', '苜蓿|alfalfa|medicago sativa',
  ].map(s => s.split('|'));
  function mentions(text, alias) {
    if (alias === 'pea') text = text.replace(/\bpigeon[ -]pea\b/g,'');
    if (alias === 'potato') text = text.replace(/\bsweet[ -]potato\b/g,'');
    if (alias === 'rice') text = text.replace(/\bwild rice\b/g,'');
    if (/[\u3400-\u9fff]/.test(alias)) return text.includes(alias);
    for (let i=text.indexOf(alias); i>=0; i=text.indexOf(alias,i+alias.length)) {
      if (!/[\p{L}\p{N}]/u.test(text[i-1] || '') &&
          !/[\p{L}\p{N}]/u.test(text[i+alias.length] || '')) return true;
    }
    return false;
  }
  function taxonomy(species) {
    const input = typeof species === 'object' && species && !Array.isArray(species)
      ? [species.name,species.query,species.latin,species.scientificName,species.canonicalName,
        species.en,species.zh,species.terms,species.names,species.aliases] : [species];
    const requested = input.flat().filter(v=>typeof v==='string').map(lower).filter(Boolean);
    const aliases = new Set(requested), other = [];
    for (const group of names) {
      if (group.some(a => aliases.has(a))) group.forEach(a => aliases.add(a));
      else other.push(...group);
    }
    function identify(value) {
      const s=lower(value), hit=[...aliases].some(a=>mentions(s,a));
      const conflict=other.some(a=>mentions(s,a));
      return conflict ? -1 : hit ? 1 : 0;
    }
    return {identify, valid: aliases.size > 0};
  }

  // Restrict elapsed time to an explicit observation axis. Never accept
  // unrestricted "days" anywhere in a dose / duration / phenology column.
  function axis(header) {
    let h = lower(header).replace(/[()（）[\],.:]/g,' ').replace(/\s+/g,' ').trim();
    h = h.replace(/^(?:(?:sampling|observation|measurement|harvest|sample) (?:date|time|day|age)|time|age|采样时间|取样时间|时间)\s+/,'');
    const m = /^(days?|weeks?|d|wk|wks) (?:after|since|from) (sowing|seeding|planting|emergence|transplanting|germination)(?: (?:da[septg]|wa[septg]))?$/.exec(h);
    if (m) return /^(week|wk)/.test(m[1]) ? 7 : 1;
    if (/^(?:days?|d|da[septg]|plant age (?:days?|d)|生长天数|日龄|天数|天|日)$/.test(h)) return 1;
    if (/^(?:weeks?|wks?|wa[septg])$/.test(h)) return 7;
    const zh = /^(?:播种?|种植|定植|移栽|出苗|萌发)后\s*(天数|日数|天|日|周数|周|d|wk)(?:\s*(?:d|天|日|wk|周))?$/.exec(h);
    return zh ? /周|wk/.test(zh[1]) ? 7 : 1 : 0;
  }
  const nonMass = /\b(?:leaves|leaf|root[s]?|stem[s]?|grain[s]?|seed[s]?|seedling\s+root|tuber[s]?|fruit[s]?|pod[s]?|flower[s]?|branch|panicle|silique|straw|wood|cob|ear|kernel|lint|bulb|weed[s]?|microbial|residue[s]?|litter|dead|below[- ]?ground|fresh|wet|yield[s]?|index|ratio|proportion|percentage|content|concentration|nitrogen|carbon|water|loss|difference|change|rate|efficiency|partitioning|distribution|allocation|increment|gain|error|deviation|variance|sd|se|sem|cv|rmse|lsd|rgr|cgr|lai|simulated|simulations?|computed|estimated|fitted|modeled|modelled|predictions?|predicted|potential|projected|theoretical)\b|叶|根|茎|籽|花器|果实|穗|荚|块茎|杂草|鲜重|鲜质量|湿重|产量|含量|浓度|比例|分配|增量|速率|效率|模拟|预测|估计|拟合|误差|偏差|%/i;
  const mass = /(?:\b(?:dry[- ]*(?:bio[- ]?mass|matter|mass|weight|wt)|(?:bio[- ]?mass|mass|weight)\s*\(?dry(?:\s+weight)?\b|tdm|tdw|agdm|agdw|adw|dma)\b)|干(?:生物量|物质(?:量|积累量)?|重|质量)/i;
  function measure(label) {
    const text = norm(label).replace(/\^\(\s*(-?\s*[12])\s*\)/g,'$1').replace(/[{}^]/g,'').replace(/\s*-\s*(?=[12]\b)/g,'-');
    if (nonMass.test(text) || !mass.test(text)) return null;
    // Ratios and rates cannot be converted by area alone. Capital M matters.
    if (/\b(?:pot|row|hill|shoots|day|days|year|week|month|yr)\b|(?:[dhs]|yr|wk)\s*-\d|(?:\/|per\s+)\s*plant|plant\s*-\s*1|[每单/]\s*株|株\s*-\s*1|盆|每天|每年|\/天|\/日|·天/i.test(text)) return null;
    const re = /(?:^|[^a-zA-Z])((?:Mg|mg|kg|g|t|tonnes?|千克|公斤|吨|克)\s*(?:[·⋅.*]\s*)?(?:\/\s*(?:m\s*2|ha|hm\s*2|平方米|公顷)|(?:m|hm)\s*-2|ha\s*-1|per (?:ha|m2)))(?![a-zA-Z0-9/])/g;
    const all = [...text.matchAll(re)];
    if (all.length !== 1) return null;
    const rawUnit = all[0][1];
    const k = /^(Mg|mg|kg|g|t|千克|公斤|吨|克)/.exec(rawUnit)[1];
    const grams = ({Mg:1e6,mg:.001,kg:1000,g:1,t:1e6,'千克':1000,'公斤':1000,'吨':1e6,'克':1})[k];
    const multiplier = grams / (/ha|hm|公顷/.test(rawUnit) ? 10000 : 1);
    const scope = /above[- ]?ground|aerial|\bshoot\b|\bagd[mw]\b|地上/i.test(text) ? '地上部' :
      /\btotal\b|whole[- ]?plant|\btd[mw]\b|全株|总/.test(lower(text)) ? '全株' : '干重范围待核';
    return {measurement:clean(label), rawUnit, multiplier, scope};
  }
  function numeric(cell, response) {
    const s = norm(cell).replace(/\^\(([a-f]{1,3})\)$/i,'$1');
    if (!s || s.length > 80) return null;
    const value = response ? /^(\+?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d{1,3})?)(?:\s*±\s*(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d{1,3})?)?\s*[a-f]{0,3}\*{0,3}$/i.exec(s)
      : /^(\d+(?:\.\d+)?)$/.exec(s);
    if (!value) return null;
    const n=Number(value[1]);
    return Number.isFinite(n) && n<=Number.MAX_SAFE_INTEGER ? n : null;
  }
  const speciesColumn = /^(?:species(?: name)?|crop(?: species| name)?|plant species|scientific name|botanical name|物种(?:名称)?|作物(?:名称|种类)?|植物名称|学名)$/i;
  const condition = /\b(?:treatments?|variety|varieties|cultivars?|genotypes?|hybrids?|season|years?|site|station|location|plot|replicate|experiment|trial|block|rep|density|dose|level|management|irrigation|fertili[sz]er|rates?|sowing date|field|cohort|water regime|n|p|k)\b|处理|品种|栽培|年份|年度|地点|试验|季节|重复|区组|剂量|密度|施肥|灌溉/i;
  const outcome = /\b(?:height|leaf|weight|yield|lai|cgr|rgr|biomass|mass|matter|mean|observed|predicted|se|sd|sem|ci|length|width|number|index|error|size|source|doi|url|notes?|reference)\b|株高|叶面积|质量|干重|生物量|产量|备注|来源/i;
  const statistics = /^(?:lsd|se|sem|sd|cv|cd|p[- ]?value|f[- ]?value|anova|mean squares?|significance|standard error|标准差|变异系数)(?:\b|$)/i;
  function groupColumns(headers, excluded) {
    const groups = [];
    headers.forEach((h,i) => {
      if (excluded.has(i) || speciesColumn.test(h)) return;
      if (!outcome.test(h) || condition.test(h) && !mass.test(h)) groups.push(i);
    });
    return groups;
  }
  function wideTime(h) {
    const match=norm(h).match(/(?:^|[\s,|;:(])(\d{1,4}(?:\.\d+)?)\s*(DA[SEPTG]|WA[SEPTG]|(?:days?|weeks?) (?:after|since) (?:sowing|seeding|planting|emergence|transplanting|germination))\s*\)?$/i);
    if (!match) return null;
    return {x:Number(match[1])*axis(match[2]), timeLabel:match[2], label:clean(norm(h).slice(0,match.index)).replace(/[,:|;/-]+$/,'').trim()};
  }
  const parameter = /\b(?:parameters?|coefficients?|constants?|asymptote|base temperature|thermal time|growth rate|radiation use efficiency|harvest index|rue|kext|tbase|topt|tsum|sla|lai(?:max)?|rmax)\b|参数|系数|基温|积温|消光|利用效率|收获指数|生长速率/i;
  const evidenceExcluded = /\b(?:p[- ]?values?|RMSE|RRMSE|nRMSE|MSE|MAPE|AIC|BIC|MAE|anova|correlation coefficient)\b|\b(?:p|n|r\s*\^?\(?2\)?)\s*[<=>]|显著性/i;
  function evidence(out, source, loc, value, paramTable=false) {
    const text=clean(value);
    if (text.length < 3 || text.length > 720 || evidenceExcluded.test(norm(text))) return;
    const parts=norm(text).split('=');
    const numericUnit=parts.length>1 && /^\s*[-+]?(?:\d*\.?\d+)\s*(?:mg|kg|g|MJ|d|day|h|°C)(?:\b|[./-])/i.test(parts[1]);
    if (!numericUnit && parts.length>1 && /[a-zA-Z\u0370-\u03FF\u3400-\u9FFF]/.test(parts[0]) &&
        /[a-zA-Z\u0370-\u03FF\u3400-\u9FFF]/.test(parts[1]) &&
        /(?:[+*×·÷/^−]|[a-zA-Z0-9)]\s*-\s*\w|\b(?:exp|log|ln|sqrt|sin|cos)\s*\()/i.test(parts[1]) &&
        out.equations.length<60) out.equations.push({source,loc,text});
    else if (/\d/.test(text) && (paramTable || parameter.test(text) ||
      /^\s*[a-zA-Zα-ωΑ-Ω](?:_?\w+)?\s*=\s*[+-]?\d/.test(text)) && out.parameters.length<60)
      out.parameters.push({source,loc,text});
  }
  const simulated = /\b(?:predictions?|predicted|simulated|simulations?|estimated|model(?:led|ed)|projected|fitted|scenario|theoretical|potential biomass)\b|模拟|预测|估算|拟合|情景/i;
  const measured = /\b(?:measured|observed|actual|field observations?)\b|实测|观测/i;
  const duration = /\b(?:(?:treatment|stress|drought|exposure|irrigation|flooding) duration|duration of (?:treatment|stress|drought|exposure|irrigation|flooding)|(?:days?|weeks?) after (?:treatment|application|exposure|stress))\b|处理时长|处理天数|胁迫天数|干旱持续/i;
  const organ = /\b(?:weeds?|roots?|leaves|leaf|petioles?|stems?|flowers?|panicles?|grain|seeds?|tubers?|fruits?|pods?|straw|residues?|microbial|litter|below[- ]?ground)\b|杂草|地下部|花瓣|叶片|籽粒|根系|果实/i;
  function extract({species, records}={}) {
    const {identify,valid} = taxonomy(species);
    const out={series:[],gaps:[],equations:[],parameters:[]}, gaps=new Set();
    const gap = text => { if (gaps.size<25) gaps.add(text); };
    if (!valid) {out.gaps.push('缺少目标物种名称。');return out;}
    for (const paper of list(records)) {
      const source=clean(paper?.id);
      if (!source) {gap('有文献缺少可追溯的编号，已跳过。');continue;}
      const title=clean(paper.title), context=identify(title) || identify(paper.excerpt);
      const trusted=context===1;
      if (trusted) for (const line of list(paper.lines)) {
        if (identify(line?.text) >= 0) evidence(out,source,clean(line?.loc),line?.text);
      }
      for (const [index,table] of list(paper.tables).entries()) {
        const loc=clean(table?.loc) || '表 '+(index+1);
        const headers=list(table?.headers).map(clean), rows=list(table?.rows);
        const prefix=source+' · '+loc.slice(0,55)+'　';
        const specHeaders=headers.map((h,i)=>speciesColumn.test(h)?i:-1).filter(i=>i>=0);
        const targetTable=identify(loc);
        const scopeOK=targetTable===1 || (!targetTable && trusted);
        if (headers.length<2 || !rows.length || headers.length>100 || rows.length>10000) {
          gap(prefix+'表格为空或超出解析范围。'); continue;
        }
        const accepted=[], paramTable=parameter.test(loc+' '+headers.join(' '));
        for (const [i,r] of rows.entries()) {
          if (!Array.isArray(r)||r.length!==headers.length) {gap(prefix+'跳过列数与表头不符的行。');continue;}
          const row=r.map(clean);
          if (!specHeaders.every(j=>identify(row[j])===1)) continue;
          if ((scopeOK || specHeaders.length) && !statistics.test(row[0])) {
            if (paramTable || parameter.test(row[0]) || row.some(s=>s.includes('='))) {
              evidence(out,source,loc+' · 第 '+(i+1)+' 行',row.map((s,j)=>headers[j]+' '+s).join(' · '),paramTable);
            }
          }
          accepted.push({row,i});
        }
        if (!accepted.length) {gap(prefix+'未找到与目标物种匹配的完整数据行。');continue;}
        const times=headers.map((h,j)=>({j,scale:axis(h)})).filter(t=>t.scale);
        if (times.length>1) {gap(prefix+'存在多个时间基准，未自动选择。');continue;}
        const candidates=[];
        const allowed=info=>{
          const label=info.measurement, taxon=identify(label);
          if (taxon<0 || (!specHeaders.length && !scopeOK && !taxon)) return false;
          if (simulated.test(loc+' '+title) && !measured.test(label)) return false;
          if (organ.test(label) || info.scope==='干重范围待核' && organ.test(loc)) return false;
          return !duration.test(loc);
        };
        if (times.length===1) {
          const {j,scale}=times[0];
          headers.forEach((label,k)=>{
            const info=measure(label);
            if (k===j || !info || !allowed(info)) return;
            candidates.push({...info, timeLabel:headers[j], axisCol:j, scale, columns:[{k}]});
          });
        } else {
          // A wide series must have the same explicit variable and unit
          // across columns, or day-only headings with one shared caption.
          const wide=new Map();
          headers.forEach((h,k)=>{
            const t=wideTime(h);
            if (!t) return;
            const label=t.label || loc;
            const info=measure(label);
            if (!info || !allowed(info)) return;
            const key=JSON.stringify([label,t.timeLabel]);
            if (!wide.has(key)) wide.set(key,{...info,timeLabel:t.timeLabel,columns:[]});
            wide.get(key).columns.push({k,x:t.x});
          });
          candidates.push(...wide.values());
        }
        if (!candidates.length) {
          if (!scopeOK && !specHeaders.length) gap(prefix+'物种不匹配或有多个物种，无法确定干重归属。');
          else if (!times.length && !headers.some(wideTime)) gap(prefix+'缺少以天或周计的观测时间，不能用处理剂量、日期或物候阶段代替。');
          else gap(prefix+'未确认可换算到 g/m² 的实测干重。单株量、器官量、产量、速率及模拟值均不纳入。');
          continue;
        }
        for (const candidate of candidates) {
          const {columns,axisCol,scale,...info}=candidate;
          const excluded=new Set([axisCol,...columns.map(c=>c.k)]);
          const groups=groupColumns(headers,excluded);
          const buckets=new Map();
          for (const {row,i} of accepted) {
            const flags=groups.map(j=>row[j]);
            if (flags.some(v=>!v || statistics.test(v) || simulated.test(v) || organ.test(v))) continue;
            const label=groups.map((j,k)=>headers[j]+' '+flags[k]).join(' · ');
            const key=axisCol===undefined ? String(i) : JSON.stringify(flags);
            if (!buckets.has(key)) buckets.set(key,{label,points:[]});
            for (const col of columns) {
              const day=axisCol===undefined ? col.x : numeric(row[axisCol],false);
              const raw=numeric(row[col.k],true);
              if (day===null || raw===null) continue;
              const x=day*(scale || 1), y=raw*info.multiplier;
              if (x<=Number.MAX_SAFE_INTEGER && y<=Number.MAX_SAFE_INTEGER)
                buckets.get(key).points.push({x,y,index:i+1,col:col.k+1});
            }
          }
          let best=0, used=0;
          for (const {label,points} of buckets.values()) {
            const n=new Set(points.map(p=>p.x)).size;
            best=Math.max(n,best);
            if (n<minimum) continue;
            if (n!==points.length) {gap(prefix+'同一时刻有多行且分组不清，未跨行取均值。');continue;}
            points.sort((a,b)=>a.x-b.x);
            if (new Set(points.map(p=>p.y)).size<2) {gap(prefix+'干重没有变化，未用于生长拟合。');continue;}
            const seriesTitle=[title || source, info.measurement, label].filter(Boolean).join(' · ');
            out.series.push({title:seriesTitle,source,loc,group:label,...info,unit:'g/m²',
              timeUnit:'d',timeMultiplier:scale || axis(info.timeLabel),
              rows:points.map(({x,y})=>({x,y})),rowNumbers:points.map(p=>p.index),columnNumbers:points.map(p=>p.col)});
            used++;
          }
          if (!used && best<minimum) gap(prefix+'同一组最多有 '+best+' 个有效观测时间，拟合至少需要 8 个。');
        }
      }
      if (!trusted && !list(paper.tables).length) gap(source+'　题名或摘要未能确认目标物种。');
    }
    if (!out.series.length && !gaps.size) gap('未发现可追溯的实测时序表。需同组至少 8 个观测日及单位面积干重。');
    out.gaps=[...gaps];
    return out;
  }
  const api=Object.freeze({extract});
  if (typeof module==='object' && module.exports) module.exports=api;
  root.PlantTables=api;
})(typeof window!=='undefined'?window:globalThis);
// @next-script
;(function(G){
'use strict'
// Standalone example for the local TXT importer. It carries no observations or paper identifiers.
const example = [
 '合成自测 · 燕麦 oat · 仅演示数学结构，全部参数虚构',
 'Y = A * (1 - exp(-k * t)) ^ b',
 't: 播种后天数 [d]',
 'Y: 地上部干物质 [g/m²]',
 '0 <= t <= 80',
 '',
 'Parameter,Value,Unit,Description',
 'A,400,g/m²,渐近上限',
 'k,0.03,d⁻¹,速率系数',
 'b,1.5,1,形状系数',
 '',
 '这份 TXT 只供导入自测。检索物种填燕麦或 oat。每行写一个公式、变量定义或区间。',
 '变量和参数区分大小写，乘法请写 *。单位用方括号，表列依次为符号、数值、单位、说明。',
 '可替换公式、作物和参数后重新导入。此处结果不能作为田间建议。'
].join('\n')

const num = /(?:\d+(?:\.\d*)?|\.\d+)(?:[Ee][+-]?\d+)?/
const numeric = new RegExp('^[+-]?'+num.source+'$')
const symbol = /^[a-zA-Zα-ωΑ-Ω][a-zA-Zα-ωΑ-Ω_0-9]{0,39}$/u
const functions = new Map([['exp',Math.exp],['ln',Math.log],['sqrt',Math.sqrt]])
const validKey = s => symbol.test(s) && !functions.has(s) && !/^(?:constructor|prototype|Infinity|NaN)$/i.test(s)
const norm = s => String(s??'').replace(/[−–]/g,'-').replace(/[·⋅×\u2062]/g,'*').replace(/÷/g,'/').replace(/\u2061/g,'').replace(/≤/g,'<=').replace(/：/g,':').trim()
const fail = () => {throw Error('unsupported expression')}

// Recursive descent. Power binds more tightly than unary minus and associates to the right.
function compile(text){
 const scanner=new RegExp(num.source+'|[a-zA-Zα-ωΑ-Ω][a-zA-Zα-ωΑ-Ω_0-9]*|[()+*/^\\-]|\\s+','uy')
 const tokens=[],vars=new Set()
 for(let i=0;i<text.length;){
  scanner.lastIndex=i
  const token=scanner.exec(text)?.[0]
  if(!token||tokens.length>=160)fail()
  i=scanner.lastIndex
  if(token.trim())tokens.push(token)
 }
 let i=0
 const take=t=>tokens[i]===t && !!(++i)
 function atom(){
  const t=tokens[i++]
  if(!t)fail()
  if(numeric.test(t)&&Number.isFinite(+t))return {op:'number',value:+t}
  if(t==='('||functions.has(t)){
   if(t!=='('&&!take('('))fail()
   const a=sum()
   if(!take(')'))fail()
   return t==='('?a:{op:t,a}
  }
  if(!validKey(t))fail()
  vars.add(t)
  return {op:'variable',key:t}
 }
 function unary(){
  if(take('+'))return unary()
  if(take('-'))return {op:'neg',a:unary()}
  const a=atom()
  return take('^')?{op:'^',a,b:unary()}:a
 }
 function chain(parse,ops){
  let a=parse()
  while(ops.includes(tokens[i]))a={op:tokens[i++],a,b:parse()}
  return a
 }
 const product=()=>chain(unary,['*','/'])
 const sum=()=>chain(product,['+','-'])
 const tree=sum()
 if(i!==tokens.length||vars.size<2||vars.size>20)fail()
 return {tree,vars:[...vars]}
}
function compute(node,scope){
 const {op}=node
 if(op==='number')return node.value
 if(op==='variable')return scope.get(node.key)
 const a=compute(node.a,scope),b=node.b?compute(node.b,scope):null
 let y
 switch(op){
  case 'neg': y=-a;break
  case '+': y=a+b;break
  case '-': y=a-b;break
  case '*': y=a*b;break
  case '/': if(b===0)fail();y=a/b;break
  case '^': if(a===0&&b===0)fail();y=a**b;break
  default: y=functions.get(op)(a)
 }
 if(!Number.isFinite(y))fail()
 return y
}

// TXT importers may supply only lines. Do not combine different tables or different documents.
const paramHead=/^(?:parameter|symbol|coefficient|参数|参数名|符号)$/i
const valueHead=/^(?:value|estimate|estimated value|parameter value|数值|取值|估计值|值)$/i
function tablesOf(paper,lines){
 const tables=[...(paper.tables||[])].slice(0,32)
 for(let i=0;i<lines.length;i++){
  const sep=lines[i].text.includes('\t')?'\t':','
  const cells=s=>s.split(sep).map(v=>v.trim())
  const headers=cells(lines[i].text)
  if(!headers.some(h=>paramHead.test(h))||!headers.some(h=>valueHead.test(h)))continue
  const rows=[]
  for(let j=i+1;j<lines.length&&lines[j].text.trim()&&rows.length<=500;j++){
   const row=cells(lines[j].text)
   if(row.length!==headers.length)break
   rows.push(row)
  }
  const loc=lines[i].loc
  if(rows.length&&!tables.some(t=>t.loc===loc))tables.push({loc,headers,rows})
 }
 return tables
}
function parameters(t,keys){
 if(!t?.loc||!Array.isArray(t.headers)||!Array.isArray(t.rows)||t.headers.length>60||t.rows.length>500)return
 const col=re=>t.headers.map((h,i)=>re.test(String(h).trim())?i:-1).filter(i=>i>=0)
 const names=col(paramHead),vals=col(valueHead),units=col(/^(?:units?|单位)$/i),labels=col(/^(?:meaning|description|definition|说明|含义)$/i)
 if(names.length!==1||vals.length!==1||units.length>1||labels.length>1)return
 const found=new Map()
 for(const [i,row] of t.rows.entries()){
  if(!Array.isArray(row)||row.length!==t.headers.length)return
  const key=String(row[names[0]]).trim()
  if(!keys.includes(key))continue
  const raw=String(row[vals[0]]).trim(),s=norm(raw)
  if(found.has(key)||s.length>60||!numeric.test(s)||!Number.isFinite(+s))return
  const label=String(row[labels[0]]||key).slice(0,100),unit=String(row[units[0]]||'未标注').slice(0,60)
  found.set(key,{key,label,unit,value:+s,raw,loc:t.loc+' · 数据行 '+(i+1)+' · '+t.headers[vals[0]]})
 }
 if(found.size===keys.length)return keys.map(k=>found.get(k))
}

function definitions(lines){
 const labels=new Map(),ranges=new Map()
 function add(map,key,v){
  if(!map.has(key))map.set(key,v)
  else if(map.get(key)?.data!==v.data)map.set(key,null)
 }
 const n='([+-]?'+num.source+')',id='([a-zA-Zα-ωΑ-Ω][a-zA-Zα-ωΑ-Ω_0-9]{0,39})'
 const bounds=new RegExp('^'+n+'\\s*<=\\s*'+id+'\\s*<=\\s*'+n+'$')
 const range=new RegExp('^'+id+'\\s*(?:∈\\s*\\[|(?:values )?(?:ranges?|ranged|varies|varied) from\\s+|范围\\s*)'+n+'\\s*(?:,|to|至)\\s*'+n+'\\]?$','i')
 for(const {text,loc} of lines){
  const part=norm(text).replace(/[.。]$/,'')
  const m=part.match(bounds),r=part.match(range)
  if(m||r){
   const key=m?m[2]:r[1],min=+(m?m[1]:r[2]),max=+(m?m[3]:r[3])
   add(ranges,key,{data:[min,max].join(','),min,max,loc,raw:text})
  }
  for(const seg of text.trim().replace(/[.。]$/,'').split(/\s*(?:[,;，；]|\band\b)\s*/i)){
   const desc=seg.trim().match(/^(?:where\s+|其中\s*)?([a-zA-Zα-ωΑ-Ω][\wα-ωΑ-Ω]*)\s*(?:[:：]|为|是|\s+(?:is|denotes|represents)\s+)\s*([^()[\]]{1,90}?)\s*(?:\[([^\]]{1,50})\]|\(([^()]{1,50})\))$/i)
   if(!desc)continue
   const key=desc[1],label=desc[2].trim(),unit=(desc[3]||desc[4]).trim()
   if(label&&unit)add(labels,key,{data:label+' '+unit,label,unit,loc})
  }
 }
 return {labels,ranges}
}
function extract(paper,names){
 if(!paper?.id||!Array.isArray(paper.lines)||!Array.isArray(names))return []
 const lines=paper.lines.slice(0,6000).filter(l=>l?.loc&&typeof l.text==='string'&&l.text.length<=1000)
 const title=String(paper.title||'')
 const synthetic=title.includes('合成自测')||lines.some(l=>l.text.includes('合成自测'))
 if(/retract(?:ion|ed)|withdrawn/i.test(title))return []
 const first=lines.find(l=>l.text.trim())?.text.trim()||''
 const scope=/^(?:合成自测|(?:title|题名|标题|作物|crop)\s*[:：])/i.test(first)?first:title
 if(!names.some(s=>typeof s==='string'&&s.trim()&&s.length<100&&new RegExp('(?:^|[^a-zA-Z])'+s.trim().replace(/[.*+?^$()|[\]\\]/g,'\\$&')+'(?:$|[^a-zA-Z])','i').test(scope)))return []
 const {labels,ranges}=definitions(lines)
 if(!ranges.size||labels.size<2)return []
 const tables=tablesOf(paper,lines),cards=[]
 for(const {text,loc} of lines){
  if(cards.length>=16)break
  const formula=norm(text).replace(/^(?:Eq\.?\s*)?\(\d+\)\s*/i,'').replace(/[.。]$/,'')
  const m=formula.match(/^([\wα-ωΑ-Ω]+)(?:\(([\wα-ωΑ-Ω]+)\))?\s*=\s*([^=]+)$/u)
  if(!m||!validKey(m[1])||!labels.get(m[1]))continue
  try{
   const {tree,vars}=compile(m[3])
   const inputs=vars.filter(k=>ranges.has(k))
   if(inputs.length!==1||vars.includes(m[1]))continue
   const x=inputs[0],y=m[1],domain=ranges.get(x),xd=labels.get(x),yd=labels.get(y)
   if(!xd||!domain||!(domain.min<domain.max)||m[2]&&m[2]!==x)continue
   const keys=vars.filter(k=>k!==x)
   const matches=tables.map(t=>parameters(t,keys)).filter(Boolean)
   if(matches.length!==1)continue
   const params=matches[0],env=new Map(params.map(p=>[p.key,p.value]))
   const points=[]
   for(let i=0;i<=100;i++){
    const z=i===100?domain.max:domain.min+(domain.max-domain.min)*i/100
    if(!Number.isFinite(z)||i&&z<=points[i-1].x)fail()
    env.set(x,z)
    points.push({x:z,y:compute(tree,env)})
   }
   const prefix=synthetic?'合成自测':'结构试算'
   cards.push({source:paper.id,kind:'expression',group:prefix+' · '+loc,name:prefix+' · '+yd.label,
    formula,rawFormula:text,formulaLoc:loc,parameters:params,domain,points,synthetic,
    xLabel:xd.label+' '+x,xUnit:xd.unit,yLabel:yd.label+' '+y,yUnit:yd.unit,
    summary:prefix+'。在 '+domain.min+' 至 '+domain.max+' '+xd.unit+' 内按来源公式等距计算 '+points.length+' 点。',
    assumptions:[synthetic?'公式和参数均为虚构，仅用于验证导入流程。':'仅使用本篇资料的公式和表列参数。','未校验量纲、连续性和田间预测精度，不能用作生产建议。'],
    checks:['自变量与因变量定义见 '+xd.loc+'、'+yd.loc+'。',domain.loc+' · '+domain.raw,'全部参数匹配同一张表，所有采样点和中间结果均为有限实数。']})
  }catch{/* A malformed or numerically undefined equation is not runnable. */}
 }
 return cards
}
// Isolate a symbol that occurs once. Inversions are algebraic operations on the parsed source tree.
function fraction(source){
 const [left,right,...tail]=norm(source).replace(/\s/g,'').split('=')
 if(tail.length||!right||right.length>360||!['k','F'].includes(left))fail()
 const {tree,vars}=compile(right)
 const target=left==='F'?'k':'F'
 if(vars.length!==2||!vars.includes(target)||!vars.includes('LAI'))fail()
 const leaf=key=>({op:'variable',key})
 const contains=n=>!!n&&(n.key==='F'||contains(n.a)||contains(n.b))
 function isolate(lhs,rhs){
  if(lhs.key==='F')return rhs
  const {op,a,b}=lhs,aa=contains(a),bb=contains(b)
  if(aa===bb)fail()
  const next=aa?a:b,other=aa?b:a,bin=(op,a,b)=>({op,a,b})
  if(op==='neg')return isolate(a,{op:'neg',a:rhs})
  if(op==='ln')return isolate(a,{op:'exp',a:rhs})
  if(op==='exp')return isolate(a,{op:'ln',a:rhs})
  if(op==='+')return isolate(next,bin('-',rhs,other))
  if(op==='-')return isolate(next,aa?bin('+',rhs,b):bin('-',a,rhs))
  if(op==='*')return isolate(next,bin('/',rhs,other))
  if(op==='/')return isolate(next,aa?bin('*',rhs,b):bin('/',a,rhs))
  fail()
 }
 const forward=left==='F'?tree:isolate(tree,leaf('k'))
 const format=n=>n.op==='variable'?n.key:n.op==='number'?String(n.value):n.op==='neg'?'−'+format(n.a):n.b?'('+format(n.a)+' '+({'*':'×','-':'−'}[n.op]||n.op)+' '+format(n.b)+')':n.op+'('+format(n.a)+')'
 function at(k,lai){
  if(!(Number.isFinite(k)&&Number.isFinite(lai)&&k>=0&&lai>=0))fail()
  const m=new Map([['k',k],['LAI',lai]])
  const v=compute(forward,m)
  if(!Number.isFinite(v)||v<0||v>1)fail()
  if(left==='k'&&lai>1e-5&&v<.9999999){
   m.set('F',v)
   if(Math.abs(compute(tree,m)-k)>1e-6)fail()
  }
  return v
 }
 return {at,formula:'F = '+format(forward),forward}
}
G.GenericEquation={extract,example,fraction}

if(typeof module!=='undefined'&&module.exports)module.exports=G.GenericEquation
})(globalThis)
// @next-script
(function(G){
'use strict'
const mean=xs=>xs.reduce((n,x)=>n+x,0)/xs.length
const sum=xs=>xs.reduce((n,x)=>n+x,0)
function linear(X,Y){
 const xm=mean(X),ym=mean(Y),den=sum(X.map(x=>(x-xm)**2))
 if(den<=1e-15)return null
 const b=sum(X.map((x,i)=>(x-xm)*(Y[i]-ym)))/den
 const a=ym-b*xm
 // Compare the interior solution with both boundaries in the nonnegative quadrant.
 const choices=[[ym,0],[0,sum(X.map((x,i)=>x*Y[i]))/sum(X.map(x=>x*x))],[a,b]].filter(s=>s.every(v=>Number.isFinite(v)&&v>=0))
 const loss=([c,d])=>sum(X.map((x,i)=>(c+d*x-Y[i])**2))
 return choices.sort((p,q)=>loss(p)-loss(q))[0]
}
function challenge(u,articles){
 const eqs=[]
 for(const art of articles){
  const lights=art.cards.filter(q=>['beer-par','beer-solar'].includes(q.kind))
  if(lights.length!==1||!lights[0].sourceExpression||lights[0].parameters?.length!==1)continue
  const c=lights[0],p=c.parameters[0]
  if(p.key!=='k'||p.unit!=='1'||!Number.isFinite(p.value)||p.value<=0)continue
  eqs.push({id:art.id,origin:art.origin,formula:c.formula,loc:c.formulaLoc,sourceExpression:c.sourceExpression,k:p.value,basis:c.kind==='beer-par'?'PAR':'总辐射'})
 }
 if(!eqs.length)return
 const rows=u.rows.map(r=>{
  const vals=u.rawRows.filter(v=>v.x===r.x).map(t=>t.lai)
  return {...r,lai:vals.length&&vals.every(v=>Number.isFinite(v)&&v>=0)?mean(vals):null}
 })
 if(rows.some(r=>r.lai===null))return
 const train=rows.filter(r=>r.split==='train')
 function design(k,at){
  const frac=rows.map(r=>k==null?1:at(k,r.lai)),area=[0]
  for(let i=1;i<rows.length;i++)area.push(area[i-1]+(rows[i].x-rows[i-1].x)*(frac[i]+frac[i-1])/2)
  return {frac,area}
 }
 function rmse(points,split){return Math.sqrt(mean(rows.map((r,i)=>r.split===split?(r.y-points[i].y)**2:null).filter(v=>v!=null)))}
 const models=[]
 for(const ref of [{id:'time'},...eqs]){
  let at,plan,stress
  try{at=ref.k==null?null:G.GenericEquation.fraction(ref.sourceExpression).at;plan=design(ref.k,at);if(at)stress=design(ref.k*1.1,at)}catch{continue}
  const {frac,area}=plan,coefs=linear(area.slice(0,train.length),train.map(r=>r.y))
  if(!coefs)continue
  const [a,b]=coefs
  const points=rows.map((r,i)=>({x:r.x,y:a+b*area[i],effective:area[i],fraction:frac[i]}))
  const trainRMSE=rmse(points,'train'),validationRMSE=rmse(points,'validation')
  if(!points.every(p=>Number.isFinite(p.y)&&p.y>=0&&p.fraction<=1&&p.fraction>=0)||![trainRMSE,validationRMSE].every(Number.isFinite))continue
  const sensitivity=ref.k!=null?a+b*stress.area.at(-1)-points.at(-1).y:null
  models.push({...ref,name:ref.k==null?'线性时间对照':ref.basis+' · k = '+ref.k,params:{a,b},points,valid:true,trainRMSE,validationRMSE,sensitivity})
 }
 if(models.length<2||!models.some(m=>m.id==='time'))return
 models.sort((a,b)=>a.validationRMSE-b.validationRMSE||Number(!!a.k)-Number(!!b.k)||a.id.localeCompare(b.id))
 const winner=models[0],testRMSE=rmse(winner.points,'test')
 if(!Number.isFinite(testRMSE))return
 return {kind:'fit',conditional:true,models,rows,top:winner.id,testRMSE,nTrain:u.nTrain,nTest:u.nTest,nVal:u.nVal,record:u.record,
  scoreRule:'各候选只在训练段估计非负截距与斜率。验证段按干重 RMSE 从小到大排序，同分先取时间对照，再按来源编号排序。锁定后只对首选报告末段测试误差。',
  equation:[...new Set(models.filter(m=>m.k!=null).map(m=>m.formula)),'A₀ = 0','Aᵢ = Aᵢ₋₁ + Δtᵢ(Fᵢ₋₁ + Fᵢ)/2','Bᵢ = a + b Aᵢ','时间对照取 F = 1。'].join('\n')}
}
function enrich(a,publications,files=[]){
 const arts=[]
 const seen=new Set()
 for(const r of [...(publications.records||[]),...files]){
  const c=[...(r.cards||[])]
  if(G.Partition){
    try{c.push(...G.Partition.extract(r,[...new Set([...a.labels,...(publications.names||[])])]).map(z=>({...z,source:r.id})))}catch{}
  }
  if(!r.scanned&&G.GenericEquation&&!c.some(v=>v.kind==='expression')){
   try{c.push(...G.GenericEquation.extract(r,[...new Set([...a.labels,...(publications.names||[])])]))}catch{}
  }
  const id=r.id
  if(!c.length||seen.has(r.doi||id))continue
  seen.add(r.doi||id)
  arts.push({id,title:r.title,url:r.url||(/^(10\.)/.test(r.doi)?'https://doi.org/'+r.doi:''),doi:r.doi,year:r.year,origin:r.origin||'本机导入',sha256:r.sha256,cards:c})
 }
 a.articles=arts
 const s=a.screen
 if(s?.multi){
  a.openCount=s.bodies.length
  s.executed=arts.filter(r=>r.origin==='在线全文').map(r=>r.id)
  s.disposition={}
  for(const r of publications.records||[]){
   if(!s.bodies.includes(r.id))continue
   const art=arts.find(v=>v.id===r.id)
   const eqCount=(r.lines||[]).filter(l=>l.loc.includes('式 ')||/^[^=]{1,40}=/.test(l.text)).length
   const grids=r.tables?.length||0
   const state=art?art.cards.length+' 组已运行 · '+[...new Set(art.cards.map(c=>c.name))].join(' / '):
     s.inFit.includes(r.id)?'进入时间曲线对照':
     !eqCount&&!grids?'保留片段中没有显式方程或可读表格':
     !eqCount?'保留表格，未识别出可执行的对应方程':
     !grids?'有公式线索，未匹配同文参数或可读表格':'有公式和表格线索，未通过现有结构与参数配对规则'
   s.disposition[r.id]={eqCount,grids,state}
  }
  s.inFit=s.inFit.filter(i=>s.bodies.includes(i))
  s.usable=(publications.records||[]).filter(r=>s.bodies.includes(r.id)&&(r.lines?.length||r.tables?.length||r.cards?.length)).map(v=>v.id)
 }else if(!s)a.openCount=0
 for(const u of a.choices)if(u.kind==='fit')u.bridge=challenge(u,arts)
 if(s?.multi)s.compared=[...new Set(a.choices.flatMap(u=>(u.bridge?.models||[]).map(m=>m.id)).filter(id=>s.executed.includes(id)))]
 return a
}
G.PaperBridge={enrich,challenge}
})(globalThis)

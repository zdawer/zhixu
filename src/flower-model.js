/* 单株福白菊，日步长教学模型。所有数值均为未校准的演示假设。
 * 碳库 g C/株，日通量 g C/株/d，器官输出 g 干重/株，绿原酸 mg/株。
 * 以适采日收盘为终点，花尚在株上。无网络、时钟或随机依赖。 */
(function (global) {
  'use strict';
  const defaults = Object.freeze({start:'cutting', variant:'dynamic', temp:23, light:18, water:1,
    nitrogen:1, day:55, cut:30, shade:0, sourceScale:1});
  const limits = {temp:[14,31],light:[6,30],water:[0.4,1],nitrogen:[0.4,1],
    day:[10,90],cut:[0,80],shade:[0,60],sourceScale:[0.6,1.4]};
  const frac = 0.44, area = 0.11, sla = 0.025, eff = 0.75, dt = 1;
  const clamp = x => Math.min(1,Math.max(0,x));
  const ramp = x => {const z=clamp(x);return z*z*(3-2*z);};
  const sum = xs => xs.reduce((a,b)=>a+b,0);
  const equations = [
    {
      title:'以积温记录发育',
      formula:'H(t) = Σ max[0, min(T, 26) − 8] Δt',
      detail:'步长 Δt 为 1 天。扦插苗自定植起算，种子在积温达到 105 °C·d 时出苗。此后用 h 表示定植或出苗后的积温。h 达到 180、1050、1410、1800 °C·d 时分别标记营养生长、现蕾、开花和适采。适采是采花前的计算终点。模型未考虑日长诱导、春化或胁迫引起的花期改变，阶段标记不保证已经形成花器官。',
      source:'参考 Berghuijs 等（2020）M³ 式 3–4 的积温思路。温度上限和阈值为演示假设。'
    },{
      title:'计算剩余叶片的光合输入',
      formula:'A = 0.44 α a I* [1 − exp(−0.72 LAI)] fᵀ W N',
      detail:'首先在指定日一次移出当时叶碳的设定比例。若尚未出苗则跳过摘叶。当天起日光量 I 持续乘以留光比例。I* = 1.5 I / (1 + I/36)，LAI = 叶干重 × 比叶面积 / 单株占地面积 a。温度因子 fᵀ = exp[−((T−23)/13)²]，W、N 是水氮供应指数，α 为相对光合能力。出苗前 A 为零。光合输入以 g C/株/天计。',
      source:'借鉴 Berghuijs 等（2020）冠层截光思路。饱和光响应及温、水、氮乘积为简化假设，未模拟土壤水氮存量。'
    },{
      title:'种子与非结构碳供给',
      formula:'U = 0.24 Q Δt，D = min[B, max(r B Δt, R* − A Δt − U)]',
      detail:'Q 是尚未动员的种子碳，B 是全株共用储备。U、D 分别为本日从两个库取出的碳量。种子出苗前也消耗储备形成幼根、幼茎和子叶。r = 0.01 + 0.06 b + 0.08 d，随花部库强 b 和叶片相对不足程度 d 增大。R* 为维持呼吸需求，缺碳时可优先动员储备。种子碳低于 10⁻¹² g C/株时并入当日动员量。',
      source:'依据组会资料（2026 年 12 月 7 日）对种子储备与自养的区分。种子起点为探索性假设，未标定福白菊实生苗。'
    },{
      title:'扣除呼吸并保留储备',
      formula:'G = 0.75 (A Δt + U + D − R − S)',
      detail:'M 是去叶后的根、茎、叶、花碳量之和。R* = 0.004 M × 2^((T−23)/10) Δt。维持呼吸 R 以当日可供碳为上限。新储备 S = 0.16 (1−b) max(0, A Δt−R*)。余额的 75% 转化为新器官碳 G，25% 计作生长呼吸。维持需求未满足时发出警告，模型未描述死亡。',
      source:'参考 Holland 等（2019）对碳分配与呼吸限制的讨论。温度系数、储存和生长效率均为设定值。'
    },{
      title:'在四类器官间分配新增碳',
      formula:'ΔCᵢ = G wᵢ / Σw，b = z² (3−2z)',
      detail:'将 z = (h−1050)/570 截断至 0–1，花部库强 b 逐步上升。叶片不足程度 d = max[0, 1−叶碳/((0.46−0.28b) M)]，无器官碳时记为 1。下表列出各器官权重。水氮不足时根的相对权重增加，去叶后叶片再生需求增加，现蕾后花部参与竞争。各器官结构碳除以含碳率得到模型干重，不把共用储备重复分给器官。',
      source:'参考 Holland 等（2025）图 1 的营养期反馈及 Barillot 等（2016）CN-Wheat I 图 2 的器官分区。权重函数为假设，未显式模拟氮输运。'
    },{
      title:'记录衰老、回流与碳流出',
      formula:'Cᵢ′ = Cᵢ − Eᵢ − Lᵢ + ΔCᵢ，B′ = B + S − D + 0.25 ΣLᵢ',
      detail:'Eᵢ 是处理日移走的叶碳。Lᵢ 为扣除采叶后各器官旧组织的日衰老碳量。假设其中 25% 回到储备，次日可再利用，其余记为凋落。现蕾至适采期间花不脱落。每天通过前日整株碳加光合输入，减两项呼吸、凋落和摘叶，复核当日存量，另从初始日累计复核。',
      source:'参考 Rostami 等（2025）对组织损失的处理及福白菊申请书（2026）第 3 个研究方向的离散采收事件。回流比例为假设。'
    },{
      title:'分别核算花中绿原酸总量与含量',
      formula:'P′ = (1−0.003 Δt) P + q ΔW花，c = P′ / W花′',
      detail:'W花 含花蕾，单位 g 干重/株。q = 6 (0.55+0.45b) [0.45+0.55 A/(A+0.02 M)]，单位 mg/g。它是假设新形成花组织中的绿原酸含量，取决于发育与当日供碳。P 以 mg/株计，已包含在花干重中。标记物转化后其碳仍留在花中。无花组织时 c 未定义。含量提高与单株总量提高可能不同步。',
      source:'指标参考马其华等（2025）的成分研究和福白菊申请书（2026）。响应函数及全部系数为待检验假设，未用文献含量作拟合值或验证值。'
    }
  ];
  const params = [
    ['时间步长','1','天','逐日更新，日内处理先于光合'],
    ['扦插苗初始根、茎、叶、储备','0.16 / 0.26 / 0.42 / 0.08','g C/株','演示初值，需测定定植样本'],
    ['种子初始储备与日动员率','0.0004 / 0.24','g C/株，天⁻¹','演示初值，需测种重、含碳率及萌发消耗'],
    ['积温基温、上限','8 / 26','°C','假设，未标定品种光周期'],
    ['出苗积温','105','°C·d','仅种子起点使用'],
    ['营养、现蕾、开花、适采积温','180 / 1050 / 1410 / 1800','°C·d','相对定植或出苗，需连续物候记录'],
    ['干物质含碳率','0.44','g C/g 干重','四器官共用假设值'],
    ['单株占地面积、比叶面积','0.11 / 0.025','m²/株，m²/g 干重','需测株行距及叶面积与干重'],
    ['冠层消光系数','0.72','无量纲','假设，需测冠层上下光量'],
    ['光合换算系数','0.44 × α','g C/mol 光子','换算截获的有效光量，α 可调，需测光合响应'],
    ['日光量饱和尺度','36','mol 光子/m²/天','以日光量 18 时的有效光量为参照'],
    ['假设适温、温度响应宽度','23 / 13','°C','钟形函数，需变温观测'],
    ['维持呼吸率、Q₁₀','0.004 / 2','天⁻¹，无量纲','以 23 °C 为参照，需呼吸测量'],
    ['生长转化效率、最大新储备比例','0.75 / 0.16','无量纲','假设，需碳收支观测'],
    ['储备动员率 r','0.01 + 0.06 b + 0.08 d','天⁻¹','受花库和叶片不足影响，另可弥补维持呼吸'],
    ['根权重','[0.26+0.20(1−W)+0.12(1−N)](1−0.72b)','无量纲','W、N 为相对水氮供应'],
    ['茎、叶、花权重','0.27(1−0.65b) / 0.47(1−0.8b)(1+d) / 1.1b','无量纲','各权重相加归一，需连续分器官取样'],
    ['根、茎、叶、花衰老率','0.001 / 0.0004 / (0.002+0.008b) / 0','天⁻¹','仅旧组织，需观测衰老和落叶'],
    ['衰老回流比例','0.25','无量纲','假设回流到共用非结构碳库'],
    ['绿原酸新生含量尺度、转化率','6 / 0.003','mg/g 干重，天⁻¹','纯假设，需同期花干重与成分检测'],
    ['绿原酸供碳响应参照率','0.02','天⁻¹','与器官碳 M 相乘形成对照通量']
  ].map(([name,value,unit,source])=>({name,value,unit,source}));
  // 三个假设共用相同的物候、光合、呼吸及损失核算，分别改变一个环节。
  const variants=Object.freeze({
    dynamic:Object.freeze({
      name:'动态反馈',
      difference:'叶片相对不足时提高储备动员率和叶片分配权重。花中绿原酸含量随花部发育和供碳变化。',
      test:'同步观测摘叶前后的叶面积、储备碳、花干重及绿原酸含量，分别检验叶片恢复和成分变化。'
    }),
    fixed:Object.freeze({
      name:'同日含量共享',
      difference:'保留动态反馈的全部生长过程。处理与对照共用同日的模拟含量，因此两组当日绿原酸总量的差别只来自花干重。',
      test:'在两组都有花的同一天比较实测含量差。若差异持续超过采样与测定误差，共享含量的假设需修正。'
    }),
    simple:Object.freeze({
      name:'关闭叶片不足反馈',
      difference:'全程令 d = 0，移除叶片不足引起的额外储备动员和叶片分配加成。保留基础动员、维持呼吸优先、器官竞争及成分响应。',
      test:'对照与处理都关闭反馈。用独立实测的摘叶后储备下降和叶片再生轨迹，比较两项反馈是否改善预测。'
    })
  });
  const sharedEquation={
    title:'两组共用同日绿原酸含量',
    formula:'c(t) = c₀(t)，P(t) = c₀(t) W花(t)',
    detail:'用相同起点、温度、光量、水氮供应和光合能力，另运行不摘叶且不遮阴的动态反馈模型。取其第 t 天的模拟含量 c₀(t)，单位 mg/g 干重。两组有花时共用该值，含量仍可随日期改变。乘本组花干重得到绿原酸总量，单位 mg/株。无花时含量未定义、总量为零。若仅参照组无花，含量和总量均缺失。',
    source:'对照假设。参照值来自动态模型的逐日模拟，没有使用实测含量。成分量计入既有花组织，不另计碳。'
  };
  const simpleEquations=equations.map((eq,i)=>{
    if(i===2) return {...eq,
      detail:'Q 是尚未动员的种子碳，B 是共用储备。U 和 D 分别是本日从两者取出的碳量。令 d = 0，动员率 r = 0.01 + 0.06 b，仅随花部库强 b 改变。若供碳不足，仍可优先动员储备满足维持呼吸 R*。种子碳低于 10⁻¹² g C/株时并入当日动员量。',
      source:'简化假设。关闭全程的叶片不足反馈，以检验是否需要额外动员储备。'};
    if(i===4) return {...eq,
      detail:'将 z = (h−1050)/570 截断至 0–1。全程令 d = 0，叶权重 w叶 = 0.47 (1−0.8 b)。水氮不足时根的相对权重增加，现蕾后花部参与竞争。各器官结构碳除以含碳率得到模型干重。去叶仍会改变光合输入和呼吸需求。',
      source:'简化假设。两组都取消叶分配加成，因此干预前的生长也可能与动态模型不同。'};
    return eq;
  });
  const simpleParams=params.map(item=>{
    if(item.name==='储备动员率 r') return {...item,value:'0.01 + 0.06 b',source:'保留花库动员与呼吸补缺，全程 d = 0'};
    if(item.name==='茎、叶、花权重') return {...item,value:'0.27(1−0.65b) / 0.47(1−0.8b) / 1.1b',source:'全程关闭叶片相对不足引起的分配加成'};
    return item;
  });
  const sharedParams=params.map(item=>item.name.startsWith('绿原酸')?
    {...item,source:'仅用于生成两组共用的动态对照含量。'+item.source}:item);
  sharedParams.push({name:'同日含量 c₀(t)',value:'动态对照模拟值',unit:'mg/g 干重',source:'同环境，不摘叶、不遮阴。无花时缺失'});
  const details={
    dynamic:{equations,params},
    simple:{equations:simpleEquations,params:simpleParams},
    fixed:{equations:[...equations.slice(0,-1),sharedEquation],params:sharedParams}
  };
  function validate(options) {
    const p = Object.assign({},defaults,options);
    if (p.start!=='seed' && p.start!=='cutting') throw new RangeError('起点仅支持 seed 或 cutting');
    if (typeof p.variant!=='string'||!Object.prototype.hasOwnProperty.call(variants,p.variant))
      throw new RangeError('模型仅支持 dynamic、fixed 或 simple');
    for (const [k,[lo,hi]] of Object.entries(limits)) {
      if (!Number.isFinite(p[k]) || p[k]<lo || p[k]>hi || (k==='day'&&!Number.isInteger(p[k])))
        throw new RangeError(k+' 超出演示范围 '+lo+'–'+hi);
    }
    return p;
  }
  function run(options={}) {
    const p=validate(options);
    // 参照情景不读实测值，也不使用未来日期的浓度。
    const baseline=p.variant==='fixed'?simulate({...p,variant:'dynamic',cut:0,shade:0}):null;
    const result=simulate(p,baseline?.rows);
    const checks=audit(result.rows,result.summary,p,baseline);
    return {...result,checks,variant:p.variant,difference:variants[p.variant].difference,
      ...details[p.variant]};
  }
  function simulate(p,reference=null) {
    const seedMode=p.start==='seed';
    const heat = Math.max(0,Math.min(p.temp,26)-8);
    const emergence=seedMode?105:0;
    const milestones = seedMode?[[0,'播种'],[105,'出苗']]:[[0,'定植']];
    milestones.push([emergence+180,'营养生长'],[emergence+1050,'现蕾'],
      [emergence+1410,'开花'],[emergence+1800,'适采']);
    const stages=milestones.map(([h,label])=>({day:Math.ceil(h/heat),label}));
    const end=stages[stages.length-1].day;
    const rows=[];
    let m=seedMode?[0,0,0,0]:[0.16,0.26,0.42,0]; // 根、茎、叶、花
    let seed=seedMode?0.0004:0, reserve=seedMode?0:0.08, mg=0;
    let fixed=0,resp=0,lost=0,removed=0,debt=0;
    const totalC=()=>sum(m)+seed+reserve;
    const initial=totalC();
    for(let day=0;day<=end;day++) {
      const before=totalC(), h=day*heat-emergence;
      const stage=stages.filter(s=>s.day<=day).pop().label;
      const bloom=ramp((h-1050)/570);
      let assim=0, maintenance=0, growthResp=0, litter=0, stored=0, remobilized=0,
          cutC=0, seedUse=0, recycled=0, flux=[0,0,0,0], unfunded=0;
      const light=p.light*(day>=p.day?1-p.shade/100:1);
      if(day>0) {
        // 先移去组织及其碳，随后计算当天余下叶片的总光合。
        cutC=day===p.day&&h>=0?m[2]*p.cut/100:0;
        m[2]-=cutC;
        removed+=cutC;
        const mass=sum(m);
        const lai=m[2]*sla/(frac*area);
        const effLight=1.5*light/(1+light/36);
        const fT=Math.exp(-Math.pow((p.temp-23)/13,2));
        assim=(h<0?0:0.44*p.sourceScale*area*effLight*(1-Math.exp(-0.72*lai))
              *fT*p.water*p.nitrogen);
        seedUse=Math.min(seed,seed*0.24*dt);
        if(seed<1e-12) seedUse=seed;
        seed-=seedUse;
        const needs=0.004*Math.pow(2,(p.temp-23)/10)*mass*dt;
        const fresh=assim*dt+seedUse;
        const deficit=p.variant==='simple'?0:clamp(1-m[2]/Math.max(1e-15,(0.46-0.28*bloom)*mass));
        const release=(0.01+0.06*bloom+0.08*deficit)*reserve*dt;
        remobilized=Math.min(reserve,Math.max(release,needs-fresh));
        reserve-=remobilized;
        const gross=fresh+remobilized;
        maintenance=Math.min(needs,gross);
        unfunded=needs-maintenance;
        debt+=unfunded;
        stored=0.16*(1-bloom)*Math.max(0,assim*dt-needs);
        reserve+=stored;
        const available=Math.max(0,gross-maintenance-stored);
        growthResp=(1-eff)*available;
        const sinks=[
          (0.26+0.20*(1-p.water)+0.12*(1-p.nitrogen))*(1-0.72*bloom),
          0.27*(1-0.65*bloom),
          0.47*(1-0.8*bloom)*(1+deficit),
          1.1*bloom];
        const demand=sum(sinks);
        flux=sinks.map(s=>eff*available*s/demand/dt);
        // 旧组织衰老，回流部分于下一日再动员。花留至适采。
        const rates=[0.001,0.0004,0.002+0.008*bloom,0];
        let senesced=0;
        m=m.map((mass,i)=>{
          const sen=mass*rates[i]*dt;
          senesced+=sen;
          return mass-sen+flux[i]*dt;
        });
        recycled=0.25*senesced;
        litter=senesced-recycled;
        reserve+=recycled;
        // 绿原酸是花干物质内的成分标记。转化只改变标记量，不新增或扣除整株碳。
        if(!reference) {
          const supply=assim/(assim+0.02*mass+1e-30);
          const quality=6*(0.55+0.45*bloom)*(0.45+0.55*supply);
          mg=mg*(1-0.003*dt)+quality*flux[3]*dt/frac;
        }
        fixed+=assim*dt;
        resp+=maintenance+growthResp;
        lost+=cutC+litter;
      }
      const total=totalC();
      const [root,stem,leaf,flower]=m.map(v=>v/frac);
      let cga=flower>0?mg/flower:null;
      if(reference) {
        const base=reference[day];
        cga=flower>0?base.cga:null;
        // 相同花量时沿用参照总量，避免无干预情形下的浮点往返误差。
        mg=flower===0?0:cga===null?null:flower===base.flower?base.mg:cga*flower;
      }
      const [toRoot,toStem,toLeaf,toFlower]=flux;
      const dailyError=before+assim*dt-maintenance-growthResp-litter-cutC-total;
      const error=initial+fixed-resp-lost-total;
      rows.push({day,stage,root,stem,leaf,flower,reserve,seed,fixed,resp,lost,removed,total,
        cga,mg,assim,toRoot,toStem,toLeaf,toFlower,error,dailyError,
        maintenance,growthResp,litter,remobilized,seedUse,stored,cutC,recycled,unfunded,
        light,thermal:heat*day});
    }
    const maxCumError=Math.max(...rows.map(r=>Math.abs(r.error)));
    const maxDailyError=Math.max(...rows.map(r=>Math.abs(r.dailyError)));
    const maxError=Math.max(maxCumError,maxDailyError);
    const summary={initial,maxError,maxCumError,maxDailyError,unfunded:debt};
    return {rows,stages,summary};
  }
  // 量纲按 [碳质量, 干物质量, 面积, 光子量, 天, 株, 温差, 成分质量] 的幂次表示。
  // C、干重、成分质量采用相互独立的标签，强制要求显式转换系数。
  function dimensionAudit() {
    const unit=i=>Array.from({length:8},(_,k)=>+(k===i));
    const [C,DM,area,photons,time,plant,deg,mg]=Array.from({length:8},(_,k)=>unit(k));
    const one=unit(-1);
    const mul=(...terms)=>terms.reduce((a,b)=>a.map((n,i)=>n+b[i]),one);
    const div=(x,...ys)=>ys.reduce((a,b)=>a.map((n,i)=>n-b[i]),x);
    const Cpool=div(C,plant), W=div(DM,plant), Cflux=div(Cpool,time),
      rate=div(one,time), f=div(C,DM), a=div(area,plant), sla=div(area,DM),
      par=div(photons,area,time), yieldC=div(C,photons),
      P=div(mg,plant), c=div(mg,DM), H=mul(deg,time);
    const failures=[];
    let count=0;
    function same(label,x,...ys) {
      count++;
      if(!ys.every(y=>x.every((n,i)=>y[i]===n))) failures.push(label);
    }
    const LAI=div(mul(div(Cpool,f),sla),a);
    const light=div(par,one);
    const assim=mul(yieldC,a,light,one);
    const release=mul(rate,Cpool,time);
    const maintenance=mul(rate,Cpool,time);
    const growth=mul(one,Cpool);
    const aging=mul(Cpool,rate,time);
    const assimilationC=mul(assim,time);
    const newW=div(growth,f);
    same('积温比例',one,div(H,mul(deg,time)));
    same('温度响应指数',one,div(deg,deg));
    same('光量饱和比',one,div(par,par));
    same('冠层消光指数',one,mul(one,LAI));
    same('总光合通量',Cflux,assim);
    same('碳库加减',Cpool,release,maintenance,assimilationC,growth,aging);
    same('器官分配通量',Cflux,div(growth,time));
    same('回流与脱落',Cpool,mul(one,aging));
    same('器官干重',W,newW);
    same('供碳响应分母',assim,mul(rate,Cpool));
    same('成分转化比例',one,mul(rate,time));
    same('成分总量',P,mul(c,newW));
    same('成分含量',c,div(P,W));
    return {count,failures};
  }
  function audit(rows,summary,p,baseline) {
    const tests=[];
    const check=(name,ok,detail)=>tests.push({name,status:ok?'pass':'fail',detail});
    const warn=(name,detail)=>tests.push({name,status:'warn',detail});
    const tol=1e-9;
    const nonneg=['root','stem','leaf','flower','reserve','seed','fixed','resp','lost','removed',
      'total','mg','assim','toRoot','toStem','toLeaf','toFlower','maintenance','growthResp',
      'litter','remobilized','seedUse','stored','cutC','recycled','unfunded','light','thermal'];
    const failed=new Set();
    let imbalance=0, flowError=0, markerError=0;
    let feedbackError=0,sharedError=0,missing=0,paired=0;
    for(let k=0;k<rows.length;k++) {
      const r=rows[k], last=rows[k-1];
      const ref=baseline?.rows[k];
      const unavailable=ref&&r.flower>0&&ref.flower===0;
      if(unavailable) missing++;
      if(!nonneg.every(s=>s==='mg'&&unavailable?r.mg===null:Number.isFinite(r[s])&&r[s]>=0)
        ||!Number.isFinite(r.error)||!Number.isFinite(r.dailyError)
        ||(r.flower>0&&!unavailable?!(Number.isFinite(r.cga)&&r.cga>=0):r.cga!==null)) failed.add(k);
      const stock=(r.root+r.stem+r.leaf+r.flower)*frac+r.seed+r.reserve;
      imbalance=Math.max(imbalance,Math.abs(stock-r.total));
      if(!unavailable) markerError=Math.max(markerError,Math.abs((r.cga||0)*r.flower-r.mg),
        r.mg-1000*r.flower);
      if(ref&&r.flower>0&&ref.flower>0) {
        paired++;
        sharedError=Math.max(sharedError,Math.abs(r.cga-ref.cga),Math.abs(r.mg-ref.cga*r.flower));
      }
      if(!last) continue;
      const distributed=r.toRoot+r.toStem+r.toLeaf+r.toFlower;
      if(p.variant==='simple') {
        const b=ramp((r.thermal-(p.start==='seed'?105:0)-1050)/570);
        const leafWeight=0.47*(1-0.8*b);
        const weight=leafWeight+0.27*(1-0.65*b)+1.1*b+
          (0.26+0.2*(1-p.water)+0.12*(1-p.nitrogen))*(1-0.72*b);
        const oldMass=(last.root+last.stem+last.leaf+last.flower)*frac-r.cutC;
        const shortfall=0.004*Math.pow(2,(p.temp-23)/10)*oldMass-r.assim-r.seedUse;
        const draw=Math.min(last.reserve,Math.max((0.01+0.06*b)*last.reserve,shortfall));
        feedbackError=Math.max(feedbackError,Math.abs(r.remobilized-draw),
          Math.abs(r.toLeaf-distributed*leafWeight/weight));
      }
      const flow=r.assim+r.seedUse+r.remobilized-r.maintenance-r.growthResp-r.stored;
      const expectedCut=k===p.day&&r.stage!=='播种'?last.leaf*frac*p.cut/100:0;
      flowError=Math.max(flowError,Math.abs(distributed-flow),
        Math.abs(r.cutC-expectedCut),Math.abs(r.removed-last.removed-r.cutC),
        Math.abs(r.seed-last.seed+r.seedUse),
        Math.abs(r.reserve-last.reserve-r.stored+r.remobilized-r.recycled),
        Math.abs(r.lost-last.lost-r.cutC-r.litter),
        Math.abs(r.fixed-last.fixed-r.assim),
        Math.abs(r.resp-last.resp-r.maintenance-r.growthResp));
    }
    const dims=dimensionAudit();
    check('核心方程量纲',dims.failures.length===0,dims.failures.length?'量纲不匹配 '+dims.failures.join('、'):
      dims.count+' 项单位幂次运算一致，区分碳质量、干重与成分质量。');
    check('非负与有限值',failed.size===0,failed.size?'异常日 '+[...failed].slice(0,5).join('、'):
      rows.length+' 个时点已检查。无花时含量记为空值。');
    check('逐日碳平衡',summary.maxDailyError<tol,'最大残差 '+summary.maxDailyError.toExponential(3)+' g C/株，容差 10⁻⁹ g C/株。');
    check('累计碳平衡',summary.maxCumError<tol,'最大残差 '+summary.maxCumError.toExponential(3)+' g C/株，容差 10⁻⁹ g C/株。');
    check('内部流量与存量',Math.max(imbalance,flowError)<tol,
      '复核器官碳、储备、种子、分配及采出量。最大差值 '+Math.max(imbalance,flowError).toExponential(3)+' g C/株。');
    check('花中成分核算',markerError<tol,'检查含量与花干重的乘积，另核验成分质量不超过花干重。');
    if(p.variant==='simple') check('关闭叶片不足反馈',feedbackError<tol,
      '逐日复核储备动员量及分配给叶片的碳量。最大差值 '+feedbackError.toExponential(3)+' g C/株。');
    if(baseline) {
      if(paired>0) check('同日含量共享',sharedError<tol,
        '两组均有花的 '+paired+' 天，逐日核对模拟含量与本组总量。');
      else warn('同日含量共享','没有两组同时有花的日期，无法核对含量。');
      if(missing) warn('缺少同日参照','参照组尚无花的 '+missing+' 天，处理组的成分含量与总量均记为空。');
      if(baseline.summary.unfunded>1e-12) warn('参照组供碳不足','动态对照无法满足维持呼吸，不宜解释共用的成分含量。');
    }
    if(p.cut>0&&rows[p.day].stage==='播种') warn('摘叶时点','指定日期早于出苗，未移去叶片。遮阴设置仍按指定日期生效。');
    if(summary.unfunded>1e-12) warn('维持呼吸供碳不足','累计缺口 '+summary.unfunded.toExponential(3)+' g C/株。模型未模拟死亡，不能解读此情景的采收结果。');
    if(rows[rows.length-1].flower===0) warn('未形成花组织','仅达到设定积温，花干重为零，无法报告成分含量。');
    warn('实测参数','缺少同批植株的物候、叶面积、器官干重、储备碳和花中绿原酸时序。尚未拟合或独立验证。');
    return tests;
  }
  global.PlantModel=Object.freeze({defaults,run,equations,params,variants});
})(globalThis);

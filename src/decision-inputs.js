window.choiceCfg={
  "version": "2.0",
  "hurdle": 0,
  "delta": 1,
  "amount": 0.15,
  "cutFraction": 0.5,
  "regrowth": [
    0,
    1
  ],
  "efficiency": [
    0,
    1
  ],
  "allocation": [
    0,
    -0.5,
    0.5
  ],
  "baseShare": 0.65,
  "halfLife": 0.35,
  "pilotFractions": [
    0.25,
    0.5,
    0.75
  ],
  "preFractions": [
    0.5,
    0.9
  ],
  "preOrgans": [
    {
      "key": "leaf",
      "label": "叶干重",
      "eps": 3,
      "cost": 2
    },
    {
      "key": "stem",
      "label": "茎干重",
      "eps": 3,
      "cost": 2
    }
  ],
  "pilotOrgans": [
    {
      "key": "leaf",
      "label": "叶干重",
      "eps": 1,
      "cost": 2
    },
    {
      "key": "stem",
      "label": "茎干重",
      "eps": 1,
      "cost": 2
    },
    {
      "key": "fruit",
      "label": "全荚干重",
      "eps": 1,
      "cost": 2
    }
  ],
  "bias": 0.5,
  "shareCost": 3,
  "shareEps": 0.5,
  "endpointCost": 12,
  "endpointEps": 0.5,
  "notes": "统一的探索性网格。处理日取初始化到最后有效观测日的中点，收获端为该有效期末的籽粒干重代理量。成本为假设的相对单位，收益及误差口径按各项定义。所有量化到百分之一的万分之一，即 10⁻⁶。独立比较静态固定日程，先导小区的结果仅用于可比的后续批次。"
}
;window.choiceStyle="body:has(#choice:not([hidden])) header [data-export]{display:none}\n.dc-page{margin:0 auto;background:#f7f8f4;color:#203b31;font:15px/1.75 \"Microsoft YaHei UI\",\"PingFang SC\",sans-serif}.dc-page main{max-width:1080px;padding:44px 5%;margin:auto}\n.dc-page a,.dc a{color:#1f7159;text-decoration:none}.dc a:hover{text-decoration:underline}.dc-page h1{font-size:clamp(25px,3.5vw,36px);letter-spacing:-.04em;margin:.5em 0 .7em}.dc-page h2{font-size:24px;margin:38px 0 12px}.dc-page h3{margin:16px 0 7px;font-size:18px}.dc-page section{margin-top:44px;border-top:1px solid #ccd8d1}.dc-mark{color:#607c71;letter-spacing:2px;font-size:13px}\n.dc,.dc *{box-sizing:border-box}.dc{color:#203b31;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}.dc p{font-size:14px;line-height:1.85;margin:9px 0;color:#50675d}.dc .dc-heading,.dc .dc-story,.dc .dc-bars,.dc .dc-params,.dc .dc-edit{display:flex;gap:12px;align-items:center;flex-wrap:wrap}.dc .dc-heading{justify-content:space-between;margin:16px 0 10px;font-size:13px;color:#647b70}.dc .dc-story{margin:13px 0 18px;padding:0 4px;font-size:14px;color:#557063}.dc .dc-story small{margin-left:auto;color:#697970;font-size:12px}\n.dc .dc-stages{display:grid;grid-template-columns:repeat(var(--count),minmax(0,1fr));gap:6px;margin:10px 0}.dc .dc-stage{display:flex;align-items:center;justify-content:space-between;text-align:left;border:1px solid #dae2d9;background:transparent;color:#5d7467;border-radius:11px;font-size:13px;gap:6px;flex-wrap:wrap;min-height:52px;padding:12px 16px}.dc button.dc-stage:hover{color:#164e39;background:#e9f1e8}.dc .dc-stage.selected{background:#e2eddf;border-color:#7da38b;color:#23543e}.dc .dc-stage strong{color:inherit;font-size:14px}\n.dc .dc-hero{display:grid;grid-template-columns:1.1fr 1fr;gap:0;border:1px solid #dde5da;border-radius:19px;overflow:hidden;background:#fff;margin:14px 0}.dc .dc-main,.dc .dc-aside{padding:26px clamp(18px,3.2vw,38px);display:flex;flex-direction:column;justify-content:center}.dc .dc-main{background:#143e34;color:#fff}.dc .dc-main small{font-size:13px;letter-spacing:.04em;color:#c6dccb}.dc .dc-main h2{margin:12px 0 5px;line-height:1.3;font-size:clamp(24px,2.4vw,33px);font-weight:600;color:#fbfff9}.dc .dc-main p{color:#e8f0e5;font-size:15px}.dc .dc-line{border-top:1px solid #416559;padding-top:13px;margin-top:14px;font-size:12px;line-height:1.7;color:#c9ddce}.dc .dc-aside small,.dc .dc-pair small{font-size:13px;color:#667b6c}.dc .dc-aside h3{margin:14px 0 4px;font-size:26px}.dc .dc-aside p{font-size:13px;margin:6px 0}.dc .dc-pair{display:grid;grid-template-columns:repeat(2,1fr);margin:12px 0;gap:12px}.dc .dc-pair>div{display:grid;gap:3px}.dc .dc-pair b{color:#1e7857;font-size:23px;line-height:1.3}.dc .dc-pair div+div b{color:#a45834}.dc .dc-pair span{font-size:12px;color:#678071}\n.dc .dc-fold{display:block;background:transparent;border:0;border-bottom:1px solid #d8e1d9;border-radius:0;margin:0;padding:0}.dc .dc-fold>summary{list-style:none;cursor:pointer;padding:15px 3px;font:600 15px/1.5 inherit;color:#224539;background:transparent;display:flex;justify-content:space-between}.dc .dc-fold>summary:after{content:'＋';font-size:15px;margin-left:10px}.dc .dc-fold[open]>summary:after{content:'−'}.dc .dc-fold>div{padding:0 4px 17px}.dc .dc-fold h4{margin:18px 0 8px}.dc .dc-scroll{overflow:auto;margin:10px 0 14px;max-width:100%}.dc .dc-scroll table{border-collapse:collapse;width:100%;background:transparent;text-align:left;font-size:13px;line-height:1.55}.dc .dc-scroll td,.dc .dc-scroll th{padding:10px 12px;vertical-align:top;border:0;border-bottom:1px solid #e0e7df;min-width:72px;white-space:normal;max-width:340px}.dc .dc-scroll th{background:#eaf0e7;color:#50685a;text-align:left;font-weight:500}.dc .dc-scroll td:first-child{min-width:112px}\n.dc .dc-bars{justify-content:space-between;gap:4px}.dc .dc-bars .dc-fold{flex:1 1 160px;border:0}.dc .dc-bars .dc-fold[open]{flex-basis:100%}.dc .dc-bars .dc-fold>summary{justify-content:flex-start;color:#517161;font-size:14px;padding:7px 0}.dc .dc-bars .wv-buttons{gap:5px;flex-wrap:wrap}.dc .dc-bars .wv-buttons button{font-size:13px;background:none;border:0;padding:6px;color:#245e49}.dc .dc-bars button:hover{background:#eef2eb}.dc #dcStatus{font-size:14px;color:#995332;margin-top:9px}.dc #dcStatus:empty{display:none}.dc #dcTrial{max-width:258px}.dc select{max-width:100%;text-overflow:ellipsis}.dc .dc-params{align-items:end}.dc .dc-params label,.dc .dc-edit label{font-size:13px;display:grid;gap:4px;text-align:left}.dc .dc-params input,.dc .dc-edit input,.dc .dc-scroll input{margin:0;padding:8px 10px;width:115px;font-size:14px;color:#244e40;border:1px solid #c4d2c9;border-radius:9px;background:#fff}.dc input[type=checkbox]{width:16px!important;height:16px!important;accent-color:#266649;vertical-align:middle}.dc textarea{width:100%;min-height:200px;border:1px solid #bbcabe;border-radius:12px;padding:14px;background:#fbfcf9;color:#213e32;font:13px/1.45 Consolas,monospace}.dc button.dc-action{background:#236348;border:1px solid #236348;color:white}.dc .dc-edit{align-items:flex-end;margin:12px 0}.dc .dc-edit input{width:166px}.dc .dc-eval{border-left:3px solid #6e9a78;padding:9px 16px;margin:14px 0;background:#edf3eb}.dc .dc-eval:empty{display:none}.dc .dc-eval p{margin:3px 0}.dc [hidden]{display:none!important}.dc button:disabled{opacity:.4}.dc .dc-itemgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(245px,1fr));gap:6px}.dc .dc-itemgrid label{display:flex;align-items:center;font-size:13px;gap:5px;justify-content:space-between;padding:4px;border-bottom:1px solid #dfe8df}.dc .dc-itemgrid input[type=number]{width:70px;padding:5px}.dc .dc-itemgrid label span{flex:1}\n@media(max-width:830px){.dc .dc-hero{grid-template-columns:1fr}.dc .dc-main,.dc .dc-aside{padding:20px}.dc .dc-stages{grid-template-columns:repeat(min(var(--count),2),1fr)}.dc .dc-stage{padding:10px;font-size:12px}.dc .dc-stage strong{font-size:13px}.dc .dc-heading{gap:6px}.dc .dc-story{gap:7px;font-size:12px}.dc .dc-story small{margin-left:0}.dc .dc-bars{gap:0}.dc .dc-heading span{font-size:12px}.dc #dcTrial{max-width:208px}.dc .dc-pair b{font-size:20px}.dc .dc-aside p{font-size:13px}.dc .dc-pair{margin:9px 0}.dc .dc-scroll th,.dc .dc-scroll td{min-width:84px}.dc-page main{padding-top:25px}}\n@media print{.dc-page{background:white}.dc-page main{padding:0}.dc .dc-hero,.dc .dc-pair,.dc tr{break-inside:avoid;print-color-adjust:exact}.dc .dc-scroll{overflow:visible}.dc .dc-scroll th,.dc .dc-scroll td{font-size:10px;padding:4px;min-width:0}.dc .dc-hero{grid-template-columns:1fr 1fr}}\r\n";window.fieldProjects=[{"type":"LeafDecision/1","kind":"field","unit":"百分点","actions":["不摘叶","摘叶"],"hurdle":0,"delta":1,"id":"chick-flw-5","name":"鹰嘴豆","source":"https://harvest.usask.ca/server/api/core/bitstreams/13c40a3e-2d1a-402b-b47b-f42ee3e4fa15/content#page=71","title":"鹰嘴豆 · 初花期摘叶约一半 · 5 个站点年份","treatment":"约半数植株开出首花时，主茎与所有分枝隔叶摘一次，约去除一半叶面积","note":"五组均为 Sanford 与 CDC Yuma 的处理均值。剔除仅报告单品种产量的 2005 年 Saskatoon。初花摘叶均在 7 月。密度约在播后四周计数，采用跨处理与品种的站点均值作代理。产量单位 kg/ha，原文未检出初花摘叶的显著产量差异。成本与误差半径为假设。","items":[{"id":"may_temp_c","label":"5 月平均气温","unit":"℃","eps":1,"bias":0,"batch":"may_temp_c","level":0,"cost":1},{"id":"may_rain_mm","label":"5 月降水量","unit":"mm","eps":5,"bias":0,"batch":"may_rain_mm","level":0,"cost":1},{"id":"june_temp_c","label":"6 月平均气温","unit":"℃","eps":1,"bias":0,"batch":"june_temp_c","level":0,"cost":1},{"id":"june_rain_mm","label":"6 月降水量","unit":"mm","eps":5,"bias":0,"batch":"june_rain_mm","level":0,"cost":1},{"id":"stand_plants_m2","label":"播后约四周站点平均密度（代理）","unit":"株/m²","eps":3,"bias":0,"batch":"stand_plants_m2","level":0,"cost":2}],"scenarios":[{"id":"Saskatoon 2003","initial":true,"gain":-12.041885,"values":[11.8,13.8,15.9,30.8,67],"control":955,"treated":840},{"id":"Swift Current 2003","initial":true,"gain":11.724138,"values":[11,41.9,15.1,78.7,72],"control":725,"treated":810},{"id":"Saskatoon 2004","initial":true,"gain":4.281891,"values":[7.9,36,13,86.6,71],"control":1121,"treated":1169},{"id":"Swift Current 2004","initial":true,"gain":-16.361974,"values":[8.3,83.7,13,66.2,53],"control":2188,"treated":1830},{"id":"Swift Current 2005","initial":true,"gain":-8.758701,"values":[9.8,22.4,14.7,123.2,75],"control":1724,"treated":1573}]},{"type":"LeafDecision/1","kind":"field","unit":"百分点","actions":["不摘叶","摘叶"],"hurdle":0,"delta":1,"id":"chick-flw-6","name":"鹰嘴豆","source":"https://harvest.usask.ca/server/api/core/bitstreams/13c40a3e-2d1a-402b-b47b-f42ee3e4fa15/content#page=71","title":"鹰嘴豆 · 初花期摘叶约一半 · 6 个站点年份（敏感性）","treatment":"约半数植株开出首花时，主茎与所有分枝隔叶摘一次，约去除一半叶面积","note":"含 2005 年 Saskatoon，苗病后只保留三个区组，产量仅含 CDC Yuma。其余五组为双品种均值。初花摘叶均在 7 月。密度约在播后四周计数，采用跨处理与品种的站点均值作代理。产量单位 kg/ha，原文未检出初花摘叶的显著产量差异。成本与误差半径为假设。","items":[{"id":"may_temp_c","label":"5 月平均气温","unit":"℃","eps":1,"bias":0,"batch":"may_temp_c","level":0,"cost":1},{"id":"may_rain_mm","label":"5 月降水量","unit":"mm","eps":5,"bias":0,"batch":"may_rain_mm","level":0,"cost":1},{"id":"june_temp_c","label":"6 月平均气温","unit":"℃","eps":1,"bias":0,"batch":"june_temp_c","level":0,"cost":1},{"id":"june_rain_mm","label":"6 月降水量","unit":"mm","eps":5,"bias":0,"batch":"june_rain_mm","level":0,"cost":1},{"id":"stand_plants_m2","label":"播后约四周站点平均密度（代理）","unit":"株/m²","eps":3,"bias":0,"batch":"stand_plants_m2","level":0,"cost":2}],"scenarios":[{"id":"Saskatoon 2003","initial":true,"gain":-12.041885,"values":[11.8,13.8,15.9,30.8,67],"control":955,"treated":840},{"id":"Swift Current 2003","initial":true,"gain":11.724138,"values":[11,41.9,15.1,78.7,72],"control":725,"treated":810},{"id":"Saskatoon 2004","initial":true,"gain":4.281891,"values":[7.9,36,13,86.6,71],"control":1121,"treated":1169},{"id":"Swift Current 2004","initial":true,"gain":-16.361974,"values":[8.3,83.7,13,66.2,53],"control":2188,"treated":1830},{"id":"Saskatoon 2005","initial":true,"gain":38.909599,"values":[9.8,27.6,14.6,173.2,65],"control":2146,"treated":2981},{"id":"Swift Current 2005","initial":true,"gain":-8.758701,"values":[9.8,22.4,14.7,123.2,75],"control":1724,"treated":1573}]},{"type":"LeafDecision/1","kind":"field","unit":"百分点","actions":["不摘叶","摘叶"],"hurdle":0,"delta":1,"id":"soy-r3-15","name":"大豆","title":"大豆 · 南豆 12 初荚期上层摘叶 15%","source":"https://www.mdpi.com/2223-7747/10/8/1497","treatment":"R3 自冠顶一次剪去每株 3 枚充分展开的三出复叶（标称 15%）","note":"雅安同地三季，收获籽粒产量按 kg/ha 计。R4、R5 的变化按同年处理与对照均值计算，均在 R3 后取得，仅供回顾或后续相似批次使用。本季摘叶前无可用指标。各项成本 1、误差半径 4 个百分点均为演示假设。","items":[{"id":"spad4","label":"R4 叶绿度相对变化","unit":"百分点","eps":4,"bias":0,"batch":"spad4","level":1,"cost":1,"stage":"R4"},{"id":"veg4","label":"R4 茎叶干重相对变化","unit":"百分点","eps":4,"bias":0,"batch":"veg4","level":1,"cost":1,"stage":"R4"},{"id":"rep4","label":"R4 荚粒干重相对变化","unit":"百分点","eps":4,"bias":0,"batch":"rep4","level":1,"cost":1,"stage":"R4"},{"id":"spad5","label":"R5 叶绿度相对变化","unit":"百分点","eps":4,"bias":0,"batch":"spad5","level":1,"cost":1,"stage":"R5"},{"id":"par5","label":"R5 透光率相对变化","unit":"百分点","eps":4,"bias":0,"batch":"par5","level":1,"cost":1,"stage":"R5"},{"id":"pn5","label":"R5 光合速率相对变化","unit":"百分点","eps":4,"bias":0,"batch":"pn5","level":1,"cost":1,"stage":"R5"},{"id":"veg5","label":"R5 茎叶干重相对变化","unit":"百分点","eps":4,"bias":0,"batch":"veg5","level":1,"cost":1,"stage":"R5"},{"id":"rep5","label":"R5 荚粒干重相对变化","unit":"百分点","eps":4,"bias":0,"batch":"rep5","level":1,"cost":1,"stage":"R5"}],"scenarios":[{"id":"雅安 2017","initial":true,"gain":8.453359,"values":[-9.322034,-10.488861,34.774436,-9.71564,40.298507,15.254237,-5.550025,28.106255],"control":2069,"treated":2243.9},{"id":"雅安 2018","initial":true,"gain":8.239486,"values":[-6.217617,-8.393216,13.895782,-4.109589,30.188679,27.642276,-8.128763,23.595506],"control":2273.2,"treated":2460.5},{"id":"雅安 2019","initial":true,"gain":11.488729,"values":[-3.915663,-13.281919,31.984586,-7.065217,60.273973,53.398058,-10.986402,45.474138],"control":2018.5,"treated":2250.4}]},{"type":"LeafDecision/1","kind":"field","unit":"百分点","actions":["不摘叶","摘叶"],"hurdle":0,"delta":1,"id":"soy-r3-30","name":"大豆","title":"大豆 · 南豆 12 初荚期上层摘叶 30%","source":"https://www.mdpi.com/2223-7747/10/8/1497","treatment":"R3 自冠顶一次剪去每株 6 枚充分展开的三出复叶（标称 30%）","note":"雅安同地三季，收获籽粒产量按 kg/ha 计。R4、R5 的变化按同年处理与对照均值计算，均在 R3 后取得，仅供回顾或后续相似批次使用。本季摘叶前无可用指标。各项成本 1、误差半径 4 个百分点均为演示假设。","items":[{"id":"spad4","label":"R4 叶绿度相对变化","unit":"百分点","eps":4,"bias":0,"batch":"spad4","level":1,"cost":1,"stage":"R4"},{"id":"veg4","label":"R4 茎叶干重相对变化","unit":"百分点","eps":4,"bias":0,"batch":"veg4","level":1,"cost":1,"stage":"R4"},{"id":"rep4","label":"R4 荚粒干重相对变化","unit":"百分点","eps":4,"bias":0,"batch":"rep4","level":1,"cost":1,"stage":"R4"},{"id":"spad5","label":"R5 叶绿度相对变化","unit":"百分点","eps":4,"bias":0,"batch":"spad5","level":1,"cost":1,"stage":"R5"},{"id":"par5","label":"R5 透光率相对变化","unit":"百分点","eps":4,"bias":0,"batch":"par5","level":1,"cost":1,"stage":"R5"},{"id":"pn5","label":"R5 光合速率相对变化","unit":"百分点","eps":4,"bias":0,"batch":"pn5","level":1,"cost":1,"stage":"R5"},{"id":"veg5","label":"R5 茎叶干重相对变化","unit":"百分点","eps":4,"bias":0,"batch":"veg5","level":1,"cost":1,"stage":"R5"},{"id":"rep5","label":"R5 荚粒干重相对变化","unit":"百分点","eps":4,"bias":0,"batch":"rep5","level":1,"cost":1,"stage":"R5"}],"scenarios":[{"id":"雅安 2017","initial":true,"gain":-15.727405,"values":[-14.689266,-27.784653,-21.804511,-20.14218,98.507463,31.355932,-24.738676,-27.077978],"control":2069,"treated":1743.6},{"id":"雅安 2018","initial":true,"gain":-16.53616,"values":[-19.948187,-28.025295,-18.114144,-21.004566,81.132075,41.463415,-25.266327,-22.247191],"control":2273.2,"treated":1897.3},{"id":"雅安 2019","initial":true,"gain":-23.968293,"values":[-12.349398,-25.935447,-13.680154,-14.673913,123.287671,50.485437,-26.613425,2.262931],"control":2018.5,"treated":1534.7}]},{"type":"LeafDecision/1","kind":"field","unit":"百分点","actions":["不摘叶","摘叶"],"hurdle":0,"delta":1,"id":"soy-r3-45","name":"大豆","title":"大豆 · 南豆 12 初荚期上层摘叶 45%","source":"https://www.mdpi.com/2223-7747/10/8/1497","treatment":"R3 自冠顶一次剪去每株 9 枚充分展开的三出复叶（标称 45%）","note":"雅安同地三季，收获籽粒产量按 kg/ha 计。R4、R5 的变化按同年处理与对照均值计算，均在 R3 后取得，仅供回顾或后续相似批次使用。本季摘叶前无可用指标。各项成本 1、误差半径 4 个百分点均为演示假设。","items":[{"id":"spad4","label":"R4 叶绿度相对变化","unit":"百分点","eps":4,"bias":0,"batch":"spad4","level":1,"cost":1,"stage":"R4"},{"id":"veg4","label":"R4 茎叶干重相对变化","unit":"百分点","eps":4,"bias":0,"batch":"veg4","level":1,"cost":1,"stage":"R4"},{"id":"rep4","label":"R4 荚粒干重相对变化","unit":"百分点","eps":4,"bias":0,"batch":"rep4","level":1,"cost":1,"stage":"R4"},{"id":"spad5","label":"R5 叶绿度相对变化","unit":"百分点","eps":4,"bias":0,"batch":"spad5","level":1,"cost":1,"stage":"R5"},{"id":"par5","label":"R5 透光率相对变化","unit":"百分点","eps":4,"bias":0,"batch":"par5","level":1,"cost":1,"stage":"R5"},{"id":"pn5","label":"R5 光合速率相对变化","unit":"百分点","eps":4,"bias":0,"batch":"pn5","level":1,"cost":1,"stage":"R5"},{"id":"veg5","label":"R5 茎叶干重相对变化","unit":"百分点","eps":4,"bias":0,"batch":"veg5","level":1,"cost":1,"stage":"R5"},{"id":"rep5","label":"R5 荚粒干重相对变化","unit":"百分点","eps":4,"bias":0,"batch":"rep5","level":1,"cost":1,"stage":"R5"}],"scenarios":[{"id":"雅安 2017","initial":true,"gain":-32.493958,"values":[-24.858757,-44.337871,-34.774436,-32.464455,134.328358,44.915254,-41.264311,-44.387318],"control":2069,"treated":1396.7},{"id":"雅安 2018","initial":true,"gain":-30.283301,"values":[-26.165803,-40.298936,-36.972705,-26.712329,119.811321,61.788618,-36.336267,-47.715356],"control":2273.2,"treated":1584.8},{"id":"雅安 2019","initial":true,"gain":-35.461977,"values":[-17.46988,-40.045701,-33.333333,-23.641304,187.671233,81.553398,-36.196849,-42.025862],"control":2018.5,"treated":1302.7}]}];window.fieldEval=(function(){const solver=globalThis.Robust,fixed=x=>Math.round(x*1e6),S=1e6;return function evaluate(project) {
  const all = project.scenarios, n = all.length
  if (n < 2 || new Set(all.map(s => s.id)).size !== n)
    throw Error('留一检验至少需要两个不同的站点年份，每组一条记录')
  const rows = all.map((held, index) => {
    const train = {...project, scenarios:all.filter((_, i) => i !== index)}
    const plan = solver.solve(train)
    // 训练阶段的列与顺序在读取留出站点年份前已确定。
    const {indices, cost} = plan
    const selected = indices.map(i => train.items[i].label)
    const result = plan.status === 'optimal'
      ? solver.infer(train, indices, indices.map(i => held.values[i]))
      : {status:plan.status, decision:null, ids:[]}
    const {status, decision} = result
    const net = fixed(held.gain) - fixed(project.hurdle)
    const loss = decision === null ? null : Math.max(0, decision === 1 ? -net : net) / S
    return {id:held.id, cost, items:selected, status, decision, loss, gain:held.gain,
      safe:status === 'decided' && loss !== null && loss <= project.delta,
      compatible:result.ids}
  })
  const decided = rows.filter(r => r.status === 'decided').length
  const safe = rows.filter(r => r.safe).length
  return {n, decided, safe, abstained:n-decided, coverage:decided/n, rows}
}})()

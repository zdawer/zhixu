window.planSettings={"version":"1.8","budget":3,"maxBudget":5,"organs":["leaf","stem","fruit"],"fraction":0.6666666666666666,"noiseFloor":5,"noiseRelative":0.1,"logScale":0.1,"alpha":0.5,"threshold":2,"seed":20261215,"randomDraws":4096,"exhaustLimit":40000,"primary":"固定后段全部可用叶、茎、荚干重的合并 RMSE。按前一试验分数加权，按所选读数的独立高斯似然更新结构权重。与无新增、同预算随机日期及器官、等间隔日期全器官组合、纯判别与纯参数对照。","secondary":"首选结构在相同选点下作局部线性岭更新，报告同一后段的 RMSE。不得解释为参数真值恢复。","selection":"每个日期最多一项干重。逐步最大化模型对高斯分离度和首选结构 log det(I+JᵀJ) 的边际收益，分别除以初次最大值，各半加权。","prior":"按第一试验验证分数相对于最小分数的比值，取 exp[(1−比值平方)/2] 后归一化。","split":"第二试验首日初始化。其余有效日按时间先后分组，前2/3向下取整供设计、末段固定评分。保留可测性、天气、LAI 和成熟边界。","sensitivity":"预算 1–5，另做相对噪声 5% 和 20% 及只用第一试验驱动排程的稳健性对照。"};window.designExtra=[{"name":"大豆","names":["soybean","Glycine max","黄豆","soybeans","soya bean","soya","soy"],"id":"UFGA7901SB","title":"大豆 · BRAGG · 1979-06-19 · 处理 1","source":["https://raw.githubusercontent.com/DSSAT/dssat-csm-data/99c95b340acb9515c2d0a8ab582f5fbbf076f345/Soybean/UFGA7901.SBX","https://raw.githubusercontent.com/DSSAT/dssat-csm-data/99c95b340acb9515c2d0a8ab582f5fbbf076f345/Soybean/UFGA7901.SBT","https://raw.githubusercontent.com/DSSAT/dssat-csm-data/99c95b340acb9515c2d0a8ab582f5fbbf076f345/Soybean/UFGA7901.SBA","https://raw.githubusercontent.com/DSSAT/dssat-csm-data/99c95b340acb9515c2d0a8ab582f5fbbf076f345/Weather/UFGA7901.WTH"],"note":"DSSAT UFGA7901SB，地块 UFGA0001，气象站 UFGA。以播种日为第 0 天。地上干重不含根，荚干重含籽粒。有 8 次荚干重缺测。第 113 天叶、茎、荚之和比地上干重高 1 g/m²，保留原值。","days":[{"day":0,"tmin":20,"tmax":35.6,"rad":23},{"day":1,"tmin":21.1,"tmax":36.1,"rad":17.8},{"day":2,"tmin":21.1,"tmax":32.8,"rad":20.1},{"day":3,"tmin":19.4,"tmax":32.8,"rad":17},{"day":4,"tmin":20,"tmax":32.2,"rad":22.2},{"day":5,"tmin":20,"tmax":33.3,"rad":23.6},{"day":6,"tmin":20,"tmax":33.3,"rad":18.5},{"day":7,"tmin":20.6,"tmax":32.2,"rad":10},{"day":8,"tmin":19.4,"tmax":30.6,"rad":21.6},{"day":9,"tmin":20,"tmax":30.6,"rad":18.4},{"day":10,"tmin":19.4,"tmax":32.2,"rad":22.1},{"day":11,"tmin":20,"tmax":33.3,"rad":26.1},{"day":12,"tmin":21.1,"tmax":33.9,"rad":23.8},{"day":13,"tmin":23.9,"tmax":36.1,"rad":25.1},{"day":14,"tmin":23.9,"tmax":36.1,"rad":21.5},{"day":15,"tmin":21.1,"tmax":36.1,"rad":24.2},{"day":16,"tmin":23.3,"tmax":35,"rad":22.5},{"day":17,"tmin":21.7,"tmax":34.4,"rad":25.8},{"day":18,"tmin":24.4,"tmax":34.4,"rad":21.3},{"day":19,"tmin":22.2,"tmax":31.7,"rad":23.4},{"day":20,"tmin":23.3,"tmax":32.2,"rad":18.7},{"day":21,"tmin":21.7,"tmax":32.2,"rad":21},{"day":22,"tmin":23.3,"tmax":33.9,"rad":20.1},{"day":23,"tmin":22.2,"tmax":33.9,"rad":19.2},{"day":24,"tmin":23.3,"tmax":34.4,"rad":25.2},{"day":25,"tmin":23.9,"tmax":35,"rad":25.6},{"day":26,"tmin":21.7,"tmax":35,"rad":24.4},{"day":27,"tmin":22.2,"tmax":34.4,"rad":15.1},{"day":28,"tmin":22.2,"tmax":31.1,"rad":10.3},{"day":29,"tmin":22.8,"tmax":32.2,"rad":14.1},{"day":30,"tmin":22.2,"tmax":33.3,"rad":21},{"day":31,"tmin":22.2,"tmax":34.4,"rad":21},{"day":32,"tmin":23.3,"tmax":33.3,"rad":25.2},{"day":33,"tmin":23.9,"tmax":33.3,"rad":17.4},{"day":34,"tmin":23.9,"tmax":34.4,"rad":22.4},{"day":35,"tmin":22.2,"tmax":33.9,"rad":13.2},{"day":36,"tmin":22.8,"tmax":33.3,"rad":20.2},{"day":37,"tmin":22.2,"tmax":33.9,"rad":23.9},{"day":38,"tmin":22.8,"tmax":35,"rad":21.7},{"day":39,"tmin":22.2,"tmax":35,"rad":25.8},{"day":40,"tmin":21.1,"tmax":35,"rad":27.3},{"day":41,"tmin":22.2,"tmax":33.9,"rad":13.9},{"day":42,"tmin":22.8,"tmax":32.2,"rad":21},{"day":43,"tmin":21.7,"tmax":32.2,"rad":11.4},{"day":44,"tmin":22.8,"tmax":32.8,"rad":20.2},{"day":45,"tmin":21.7,"tmax":32.2,"rad":18.7},{"day":46,"tmin":22.2,"tmax":35,"rad":22.8},{"day":47,"tmin":21.7,"tmax":35,"rad":17.7},{"day":48,"tmin":21.1,"tmax":33.3,"rad":19.6},{"day":49,"tmin":21.1,"tmax":33.3,"rad":20.1},{"day":50,"tmin":20.6,"tmax":33.9,"rad":20.2},{"day":51,"tmin":21.1,"tmax":33.9,"rad":21.6},{"day":52,"tmin":20.6,"tmax":33.9,"rad":16},{"day":53,"tmin":20.6,"tmax":29.4,"rad":21.7},{"day":54,"tmin":21.1,"tmax":27.2,"rad":7.6},{"day":55,"tmin":21.7,"tmax":30.6,"rad":13.8},{"day":56,"tmin":22.8,"tmax":33.3,"rad":20.3},{"day":57,"tmin":22.2,"tmax":32.8,"rad":24},{"day":58,"tmin":20.6,"tmax":33.3,"rad":21.8},{"day":59,"tmin":22.2,"tmax":33.3,"rad":22.8},{"day":60,"tmin":21.1,"tmax":30,"rad":19.8},{"day":61,"tmin":22.8,"tmax":34.4,"rad":23.2},{"day":62,"tmin":23.3,"tmax":35,"rad":21.9},{"day":63,"tmin":23.3,"tmax":35,"rad":18.2},{"day":64,"tmin":21.7,"tmax":35,"rad":17.3},{"day":65,"tmin":20.6,"tmax":32.2,"rad":14.2},{"day":66,"tmin":21.1,"tmax":33.3,"rad":22.3},{"day":67,"tmin":21.1,"tmax":32.8,"rad":22.9},{"day":68,"tmin":22.8,"tmax":33.9,"rad":21.4},{"day":69,"tmin":22.8,"tmax":33.3,"rad":16.5},{"day":70,"tmin":22.8,"tmax":33.3,"rad":20.9},{"day":71,"tmin":21.7,"tmax":33.3,"rad":24.5},{"day":72,"tmin":22.2,"tmax":33.9,"rad":19},{"day":73,"tmin":22.2,"tmax":33.3,"rad":15.2},{"day":74,"tmin":20.6,"tmax":32.2,"rad":19.1},{"day":75,"tmin":22.8,"tmax":33.3,"rad":21.6},{"day":76,"tmin":23.3,"tmax":30,"rad":12.6},{"day":77,"tmin":21.7,"tmax":27.2,"rad":5.5},{"day":78,"tmin":23.3,"tmax":32.2,"rad":12.8},{"day":79,"tmin":22.2,"tmax":32.8,"rad":18},{"day":80,"tmin":22.2,"tmax":33.9,"rad":21.5},{"day":81,"tmin":22.2,"tmax":33.9,"rad":16.7},{"day":82,"tmin":21.1,"tmax":31.1,"rad":14.3},{"day":83,"tmin":22.2,"tmax":30,"rad":17.1},{"day":84,"tmin":22.8,"tmax":31.1,"rad":17.3},{"day":85,"tmin":23.9,"tmax":31.1,"rad":15.1},{"day":86,"tmin":23.9,"tmax":32.2,"rad":15},{"day":87,"tmin":23.9,"tmax":31.7,"rad":9.9},{"day":88,"tmin":23.3,"tmax":28.9,"rad":9.4},{"day":89,"tmin":21.1,"tmax":29.4,"rad":11.9},{"day":90,"tmin":23.3,"tmax":31.1,"rad":14.7},{"day":91,"tmin":22.2,"tmax":32.2,"rad":18.1},{"day":92,"tmin":21.7,"tmax":32.2,"rad":17},{"day":93,"tmin":21.7,"tmax":32.2,"rad":18.7},{"day":94,"tmin":24.4,"tmax":32.2,"rad":10.6},{"day":95,"tmin":24.4,"tmax":31.7,"rad":10.4},{"day":96,"tmin":21.1,"tmax":27.8,"rad":13},{"day":97,"tmin":21.7,"tmax":29.4,"rad":5.9},{"day":98,"tmin":21.1,"tmax":27.8,"rad":8.7},{"day":99,"tmin":21.1,"tmax":30,"rad":11.1},{"day":100,"tmin":21.1,"tmax":32.2,"rad":16.6},{"day":101,"tmin":21.1,"tmax":32.2,"rad":17.5},{"day":102,"tmin":20.6,"tmax":30.6,"rad":8.7},{"day":103,"tmin":18.9,"tmax":31.7,"rad":16.1},{"day":104,"tmin":20,"tmax":30.6,"rad":16.7},{"day":105,"tmin":20,"tmax":31.1,"rad":19.4},{"day":106,"tmin":20.6,"tmax":30.6,"rad":19.7},{"day":107,"tmin":15.6,"tmax":31.1,"rad":16.4},{"day":108,"tmin":16.1,"tmax":31.1,"rad":19.9},{"day":109,"tmin":8.9,"tmax":26.7,"rad":20.8},{"day":110,"tmin":12.8,"tmax":28.9,"rad":20.4},{"day":111,"tmin":9.4,"tmax":27.8,"rad":20.6},{"day":112,"tmin":11.1,"tmax":30,"rad":16.4},{"day":113,"tmin":15.6,"tmax":29.4,"rad":15.3},{"day":114,"tmin":16.1,"tmax":29.4,"rad":18.2},{"day":115,"tmin":10,"tmax":28.9,"rad":20},{"day":116,"tmin":15.6,"tmax":28.9,"rad":9.4},{"day":117,"tmin":16.1,"tmax":26.1,"rad":10.7},{"day":118,"tmin":12.8,"tmax":28.3,"rad":17.4},{"day":119,"tmin":15.6,"tmax":30,"rad":14.9},{"day":120,"tmin":19.4,"tmax":30.6,"rad":17.9},{"day":121,"tmin":20,"tmax":30.6,"rad":15.2},{"day":122,"tmin":20,"tmax":29.4,"rad":12.7},{"day":123,"tmin":20,"tmax":30.6,"rad":14.1},{"day":124,"tmin":18.3,"tmax":30,"rad":16.9},{"day":125,"tmin":18.3,"tmax":32.2,"rad":15.3},{"day":126,"tmin":16.7,"tmax":31.1,"rad":15.4},{"day":127,"tmin":15,"tmax":30.6,"rad":17.6}],"obs":[{"day":15,"lai":0.1,"shoot":6.8,"leaf":3.6,"stem":3.2,"fruit":null},{"day":22,"lai":0.29,"shoot":15.3,"leaf":10.4,"stem":4.9,"fruit":null},{"day":29,"lai":0.71,"shoot":36.5,"leaf":22.8,"stem":13.7,"fruit":null},{"day":36,"lai":1.7,"shoot":83.6,"leaf":44.6,"stem":39,"fruit":null},{"day":43,"lai":2.75,"shoot":166.9,"leaf":79.8,"stem":87.1,"fruit":null},{"day":50,"lai":4.42,"shoot":275,"leaf":116.8,"stem":158.3,"fruit":null},{"day":57,"lai":4.09,"shoot":299.9,"leaf":116.9,"stem":183,"fruit":null},{"day":64,"lai":4.71,"shoot":397,"leaf":147.9,"stem":249.1,"fruit":null},{"day":71,"lai":4.47,"shoot":444.4,"leaf":154.8,"stem":264.9,"fruit":24.6},{"day":78,"lai":3.92,"shoot":560.3,"leaf":182.9,"stem":259.6,"fruit":117.8},{"day":85,"lai":4.69,"shoot":626.8,"leaf":167,"stem":321.4,"fruit":138.4},{"day":92,"lai":4.42,"shoot":681.9,"leaf":157.1,"stem":313.7,"fruit":211.1},{"day":99,"lai":4.03,"shoot":664.9,"leaf":144.7,"stem":255.5,"fruit":264.8},{"day":106,"lai":4.1,"shoot":787.8,"leaf":145.3,"stem":277.9,"fruit":364.6},{"day":113,"lai":2.68,"shoot":727.2,"leaf":100.9,"stem":236.7,"fruit":390.6},{"day":120,"lai":1,"shoot":654.8,"leaf":37.8,"stem":224.1,"fruit":392.8},{"day":127,"lai":0.06,"shoot":501.3,"leaf":2,"stem":145.5,"fruit":353.9}],"phenology":{"flower":43,"maturity":119}},{"name":"大豆","names":["soybean","Glycine max","黄豆","soybeans","soya bean","soya","soy"],"id":"UFGA8401SB","title":"大豆 · BRAGG · 1984-06-12 · 处理 1","source":["https://raw.githubusercontent.com/DSSAT/dssat-csm-data/99c95b340acb9515c2d0a8ab582f5fbbf076f345/Soybean/UFGA8401.SBX","https://raw.githubusercontent.com/DSSAT/dssat-csm-data/99c95b340acb9515c2d0a8ab582f5fbbf076f345/Soybean/UFGA8401.SBT","https://raw.githubusercontent.com/DSSAT/dssat-csm-data/99c95b340acb9515c2d0a8ab582f5fbbf076f345/Soybean/UFGA8401.SBA","https://raw.githubusercontent.com/DSSAT/dssat-csm-data/99c95b340acb9515c2d0a8ab582f5fbbf076f345/Weather/UFGA8401.WTH"],"note":"DSSAT UFGA8401SB，地块 UFGA0001，气象站 UFGA。以播种日为第 0 天。地上干重不含根，荚干重含籽粒。第 143 天因叶面积指数、叶干重缺测未纳入。有 7 次荚干重缺测。","days":[{"day":0,"tmin":19.4,"tmax":33.3,"rad":27},{"day":1,"tmin":20.6,"tmax":32.8,"rad":15.5},{"day":2,"tmin":20.6,"tmax":33.3,"rad":21.7},{"day":3,"tmin":20,"tmax":33.9,"rad":27.1},{"day":4,"tmin":21.1,"tmax":33.9,"rad":16.6},{"day":5,"tmin":22.2,"tmax":30.6,"rad":12.7},{"day":6,"tmin":21.1,"tmax":33.3,"rad":20.9},{"day":7,"tmin":22.8,"tmax":34.4,"rad":22.3},{"day":8,"tmin":23.3,"tmax":35.6,"rad":26.5},{"day":9,"tmin":22.8,"tmax":35,"rad":21.3},{"day":10,"tmin":21.1,"tmax":34.4,"rad":12.8},{"day":11,"tmin":22.2,"tmax":32.8,"rad":22.6},{"day":12,"tmin":21.7,"tmax":33.9,"rad":26},{"day":13,"tmin":23.9,"tmax":33.3,"rad":18.6},{"day":14,"tmin":21.1,"tmax":34.4,"rad":24.2},{"day":15,"tmin":21.1,"tmax":34.4,"rad":26.1},{"day":16,"tmin":22.2,"tmax":33.9,"rad":16.2},{"day":17,"tmin":22.2,"tmax":30,"rad":7.9},{"day":18,"tmin":21.7,"tmax":27.8,"rad":8.1},{"day":19,"tmin":20.6,"tmax":30.6,"rad":19.1},{"day":20,"tmin":20.6,"tmax":32.2,"rad":22.5},{"day":21,"tmin":18.9,"tmax":32.8,"rad":20.3},{"day":22,"tmin":18.9,"tmax":32.8,"rad":26.4},{"day":23,"tmin":20.6,"tmax":32.8,"rad":27.7},{"day":24,"tmin":20.6,"tmax":32.8,"rad":26.2},{"day":25,"tmin":21.7,"tmax":34.4,"rad":27.4},{"day":26,"tmin":22.2,"tmax":35,"rad":27.2},{"day":27,"tmin":22.8,"tmax":35,"rad":17.9},{"day":28,"tmin":22.2,"tmax":33.3,"rad":22.1},{"day":29,"tmin":22.2,"tmax":33.3,"rad":17.4},{"day":30,"tmin":20.6,"tmax":33.9,"rad":25.8},{"day":31,"tmin":22.8,"tmax":32.8,"rad":16},{"day":32,"tmin":20.6,"tmax":32.2,"rad":19.1},{"day":33,"tmin":21.1,"tmax":33.3,"rad":23.2},{"day":34,"tmin":21.7,"tmax":32.8,"rad":25.4},{"day":35,"tmin":21.7,"tmax":33.3,"rad":25.4},{"day":36,"tmin":22.2,"tmax":33.3,"rad":14.8},{"day":37,"tmin":21.1,"tmax":25.6,"rad":4.4},{"day":38,"tmin":21.1,"tmax":30,"rad":11.1},{"day":39,"tmin":20.6,"tmax":30.6,"rad":15.4},{"day":40,"tmin":21.1,"tmax":30.6,"rad":16.5},{"day":41,"tmin":21.1,"tmax":31.7,"rad":22},{"day":42,"tmin":21.1,"tmax":31.7,"rad":18.4},{"day":43,"tmin":20.6,"tmax":33.3,"rad":24.2},{"day":44,"tmin":21.1,"tmax":33.9,"rad":23.3},{"day":45,"tmin":20.6,"tmax":32.8,"rad":15.2},{"day":46,"tmin":21.1,"tmax":31.1,"rad":13.4},{"day":47,"tmin":20,"tmax":32.2,"rad":10.7},{"day":48,"tmin":20,"tmax":30,"rad":8.9},{"day":49,"tmin":21.7,"tmax":31.7,"rad":15.8},{"day":50,"tmin":23.9,"tmax":33.9,"rad":21.4},{"day":51,"tmin":22.2,"tmax":33.9,"rad":20.5},{"day":52,"tmin":22.2,"tmax":33.9,"rad":22.7},{"day":53,"tmin":23.9,"tmax":33.9,"rad":21.9},{"day":54,"tmin":23.9,"tmax":34.4,"rad":16.8},{"day":55,"tmin":22.2,"tmax":34.4,"rad":16.7},{"day":56,"tmin":22.2,"tmax":35,"rad":21.3},{"day":57,"tmin":22.8,"tmax":35,"rad":21.9},{"day":58,"tmin":21.7,"tmax":35.6,"rad":22.4},{"day":59,"tmin":22.8,"tmax":35.6,"rad":21.4},{"day":60,"tmin":23.3,"tmax":35,"rad":17.2},{"day":61,"tmin":20,"tmax":35,"rad":20},{"day":62,"tmin":22.2,"tmax":34.4,"rad":15.8},{"day":63,"tmin":22.2,"tmax":33.9,"rad":20},{"day":64,"tmin":22.2,"tmax":35,"rad":18.1},{"day":65,"tmin":22.2,"tmax":35.6,"rad":18.2},{"day":66,"tmin":23.3,"tmax":34.4,"rad":18.8},{"day":67,"tmin":23.3,"tmax":33.3,"rad":12.6},{"day":68,"tmin":22.8,"tmax":31.7,"rad":10.7},{"day":69,"tmin":21.7,"tmax":30.6,"rad":11.1},{"day":70,"tmin":21.1,"tmax":30.6,"rad":10.6},{"day":71,"tmin":20.6,"tmax":30,"rad":21.1},{"day":72,"tmin":19.4,"tmax":29.4,"rad":5.6},{"day":73,"tmin":20.6,"tmax":32.2,"rad":19.1},{"day":74,"tmin":20.6,"tmax":33.3,"rad":16.8},{"day":75,"tmin":21.7,"tmax":30.6,"rad":14.9},{"day":76,"tmin":18.9,"tmax":31.1,"rad":19.8},{"day":77,"tmin":17.8,"tmax":31.1,"rad":19.3},{"day":78,"tmin":16.7,"tmax":32.2,"rad":21.1},{"day":79,"tmin":20,"tmax":33.3,"rad":19.3},{"day":80,"tmin":20,"tmax":33.3,"rad":20},{"day":81,"tmin":22.2,"tmax":35.6,"rad":16.5},{"day":82,"tmin":22.8,"tmax":35.6,"rad":19.3},{"day":83,"tmin":20.6,"tmax":33.3,"rad":20.4},{"day":84,"tmin":22.2,"tmax":33.3,"rad":15.2},{"day":85,"tmin":21.1,"tmax":31.7,"rad":7.8},{"day":86,"tmin":20.6,"tmax":27.2,"rad":9.4},{"day":87,"tmin":18.3,"tmax":29.4,"rad":17.6},{"day":88,"tmin":17.8,"tmax":30,"rad":15.4},{"day":89,"tmin":20,"tmax":28.3,"rad":8.6},{"day":90,"tmin":20.6,"tmax":29.4,"rad":14},{"day":91,"tmin":18.9,"tmax":32.8,"rad":19.5},{"day":92,"tmin":19.4,"tmax":34.4,"rad":19.6},{"day":93,"tmin":20.6,"tmax":35,"rad":19},{"day":94,"tmin":18.9,"tmax":35,"rad":16.3},{"day":95,"tmin":20.6,"tmax":35,"rad":17},{"day":96,"tmin":20.6,"tmax":34.4,"rad":14.7},{"day":97,"tmin":20,"tmax":29.4,"rad":8.4},{"day":98,"tmin":20.6,"tmax":27.2,"rad":10},{"day":99,"tmin":19.4,"tmax":27.8,"rad":10.3},{"day":100,"tmin":18.9,"tmax":30.6,"rad":18.6},{"day":101,"tmin":18.9,"tmax":31.1,"rad":19.6},{"day":102,"tmin":20.6,"tmax":32.2,"rad":17.7},{"day":103,"tmin":19.4,"tmax":32.2,"rad":18.7},{"day":104,"tmin":20,"tmax":31.1,"rad":16.8},{"day":105,"tmin":19.4,"tmax":31.1,"rad":16.2},{"day":106,"tmin":20.6,"tmax":32.2,"rad":16.4},{"day":107,"tmin":20.6,"tmax":31.7,"rad":8.9},{"day":108,"tmin":17.8,"tmax":26.7,"rad":2.9},{"day":109,"tmin":17.2,"tmax":28.3,"rad":17.1},{"day":110,"tmin":17.2,"tmax":29.4,"rad":13.3},{"day":111,"tmin":14.4,"tmax":28.3,"rad":19},{"day":112,"tmin":11.1,"tmax":24.4,"rad":19.1},{"day":113,"tmin":8.9,"tmax":26.1,"rad":17.9},{"day":114,"tmin":11.7,"tmax":27.8,"rad":18.3},{"day":115,"tmin":13.9,"tmax":28.3,"rad":14},{"day":116,"tmin":15,"tmax":29.4,"rad":15.9},{"day":117,"tmin":17.8,"tmax":29.4,"rad":13.2},{"day":118,"tmin":19.4,"tmax":28.9,"rad":15.2},{"day":119,"tmin":17.8,"tmax":29.4,"rad":13.1},{"day":120,"tmin":19.4,"tmax":28.9,"rad":13},{"day":121,"tmin":18.3,"tmax":27.8,"rad":14.5},{"day":122,"tmin":16.7,"tmax":27.8,"rad":16.9},{"day":123,"tmin":12.2,"tmax":28.9,"rad":15.6},{"day":124,"tmin":14.4,"tmax":31.1,"rad":16},{"day":125,"tmin":16.1,"tmax":31.7,"rad":13.1},{"day":126,"tmin":20.6,"tmax":32.8,"rad":15.3},{"day":127,"tmin":18.9,"tmax":32.2,"rad":11.8},{"day":128,"tmin":18.3,"tmax":31.7,"rad":14.2},{"day":129,"tmin":18.9,"tmax":31.1,"rad":13.3},{"day":130,"tmin":18.3,"tmax":31.1,"rad":14.1},{"day":131,"tmin":20,"tmax":31.7,"rad":11.9},{"day":132,"tmin":20.6,"tmax":32.2,"rad":12.9},{"day":133,"tmin":18.3,"tmax":32.2,"rad":13},{"day":134,"tmin":16.7,"tmax":31.1,"rad":13},{"day":135,"tmin":18.3,"tmax":30,"rad":13},{"day":136,"tmin":21.1,"tmax":30,"rad":13}],"obs":[{"day":17,"lai":0.2,"shoot":8.6,"leaf":5.6,"stem":3,"fruit":null},{"day":24,"lai":0.5,"shoot":25.1,"leaf":15.7,"stem":9.4,"fruit":null},{"day":31,"lai":1.2,"shoot":56.7,"leaf":32.4,"stem":24.3,"fruit":null},{"day":38,"lai":1.8,"shoot":98.7,"leaf":51.6,"stem":47.1,"fruit":null},{"day":45,"lai":2.8,"shoot":157.2,"leaf":75.1,"stem":82.1,"fruit":null},{"day":52,"lai":3.4,"shoot":254.5,"leaf":107.2,"stem":147.3,"fruit":null},{"day":59,"lai":5.1,"shoot":362.2,"leaf":140.4,"stem":221.8,"fruit":null},{"day":66,"lai":5.1,"shoot":450.2,"leaf":163.8,"stem":283.8,"fruit":2.6},{"day":73,"lai":6,"shoot":528.3,"leaf":187.2,"stem":327.4,"fruit":13.7},{"day":80,"lai":5.5,"shoot":645.1,"leaf":182.4,"stem":400.8,"fruit":61.9},{"day":87,"lai":4.4,"shoot":653.7,"leaf":159.8,"stem":391.7,"fruit":102.2},{"day":94,"lai":3.9,"shoot":701.3,"leaf":147.6,"stem":357.3,"fruit":196.4},{"day":101,"lai":3.3,"shoot":723.5,"leaf":138.3,"stem":322.6,"fruit":262.6},{"day":108,"lai":3.5,"shoot":825.2,"leaf":132.9,"stem":320.9,"fruit":371.4},{"day":115,"lai":3.1,"shoot":881.4,"leaf":130.7,"stem":350.2,"fruit":400.5},{"day":122,"lai":1.7,"shoot":822.5,"leaf":63.2,"stem":293,"fruit":466.3},{"day":129,"lai":0.2,"shoot":669.3,"leaf":7.2,"stem":236.3,"fruit":425.8},{"day":136,"lai":0.2,"shoot":675.8,"leaf":6.8,"stem":219.8,"fruit":449.2}],"phenology":{"flower":47,"maturity":122}},{"name":"大豆","names":["soybean","Glycine max","黄豆","soybeans","soya bean","soya","soy"],"id":"UFGA8501SB","title":"大豆 · COBB · 1985-06-20 · 处理 1","source":["https://raw.githubusercontent.com/DSSAT/dssat-csm-data/99c95b340acb9515c2d0a8ab582f5fbbf076f345/Soybean/UFGA8501.SBX","https://raw.githubusercontent.com/DSSAT/dssat-csm-data/99c95b340acb9515c2d0a8ab582f5fbbf076f345/Soybean/UFGA8501.SBT","https://raw.githubusercontent.com/DSSAT/dssat-csm-data/99c95b340acb9515c2d0a8ab582f5fbbf076f345/Soybean/UFGA8501.SBA","https://raw.githubusercontent.com/DSSAT/dssat-csm-data/99c95b340acb9515c2d0a8ab582f5fbbf076f345/Weather/UFGA8501.WTH"],"note":"DSSAT UFGA8501SB，地块 UFGA0001，气象站 UFGA。以播种日为第 0 天。地上干重不含根，荚干重含籽粒。T 文件没有荚干重列。有 10 次荚干重缺测。","days":[{"day":0,"tmin":21.1,"tmax":33.3,"rad":23.6},{"day":1,"tmin":21.1,"tmax":31.7,"rad":18},{"day":2,"tmin":21.7,"tmax":32.8,"rad":25.4},{"day":3,"tmin":22.2,"tmax":33.3,"rad":27},{"day":4,"tmin":20,"tmax":32.8,"rad":24.2},{"day":5,"tmin":26.1,"tmax":31.7,"rad":20.3},{"day":6,"tmin":22.8,"tmax":33.9,"rad":28.1},{"day":7,"tmin":21.7,"tmax":35,"rad":25.5},{"day":8,"tmin":21.1,"tmax":31.1,"rad":14},{"day":9,"tmin":21.1,"tmax":28.3,"rad":10.6},{"day":10,"tmin":20,"tmax":27.8,"rad":15.3},{"day":11,"tmin":21.7,"tmax":28.9,"rad":13.3},{"day":12,"tmin":20.6,"tmax":31.1,"rad":19.9},{"day":13,"tmin":20.6,"tmax":32.2,"rad":25.2},{"day":14,"tmin":18.3,"tmax":32.8,"rad":28.5},{"day":15,"tmin":20.6,"tmax":32.8,"rad":22.8},{"day":16,"tmin":21.1,"tmax":33.3,"rad":25.7},{"day":17,"tmin":21.7,"tmax":33.3,"rad":23},{"day":18,"tmin":21.1,"tmax":33.3,"rad":29},{"day":19,"tmin":22.8,"tmax":34.4,"rad":28.1},{"day":20,"tmin":22.2,"tmax":35,"rad":25.3},{"day":21,"tmin":23.3,"tmax":32.8,"rad":20.2},{"day":22,"tmin":22.2,"tmax":33.9,"rad":15.6},{"day":23,"tmin":20.6,"tmax":32.8,"rad":15.5},{"day":24,"tmin":20,"tmax":33.3,"rad":28.7},{"day":25,"tmin":21.1,"tmax":33.3,"rad":23.6},{"day":26,"tmin":21.1,"tmax":32.8,"rad":20.9},{"day":27,"tmin":22.2,"tmax":31.7,"rad":25.5},{"day":28,"tmin":21.7,"tmax":30.6,"rad":12.3},{"day":29,"tmin":21.7,"tmax":31.1,"rad":11.9},{"day":30,"tmin":22.2,"tmax":32.2,"rad":23},{"day":31,"tmin":21.7,"tmax":32.8,"rad":30.9},{"day":32,"tmin":22.2,"tmax":33.3,"rad":29.1},{"day":33,"tmin":21.1,"tmax":33.3,"rad":24.7},{"day":34,"tmin":21.1,"tmax":32.8,"rad":23.3},{"day":35,"tmin":22.2,"tmax":32.2,"rad":11.2},{"day":36,"tmin":21.7,"tmax":30.6,"rad":11.9},{"day":37,"tmin":21.7,"tmax":34.4,"rad":26.7},{"day":38,"tmin":21.7,"tmax":34.4,"rad":24.5},{"day":39,"tmin":22.2,"tmax":34.4,"rad":18.5},{"day":40,"tmin":20.6,"tmax":34.4,"rad":15.5},{"day":41,"tmin":19.4,"tmax":32.2,"rad":15.2},{"day":42,"tmin":20.6,"tmax":31.7,"rad":23.1},{"day":43,"tmin":22.2,"tmax":32.2,"rad":25.3},{"day":44,"tmin":22.2,"tmax":31.7,"rad":15.5},{"day":45,"tmin":22.2,"tmax":31.1,"rad":18.5},{"day":46,"tmin":20.6,"tmax":33.3,"rad":23.6},{"day":47,"tmin":22.2,"tmax":32.8,"rad":21.4},{"day":48,"tmin":22.2,"tmax":32.8,"rad":18.8},{"day":49,"tmin":22.2,"tmax":28.3,"rad":10.7},{"day":50,"tmin":21.7,"tmax":30.6,"rad":17.6},{"day":51,"tmin":22.8,"tmax":32.2,"rad":14},{"day":52,"tmin":21.7,"tmax":31.7,"rad":21.8},{"day":53,"tmin":23.9,"tmax":33.9,"rad":20.9},{"day":54,"tmin":23.9,"tmax":32.8,"rad":16},{"day":55,"tmin":21.1,"tmax":31.7,"rad":12.8},{"day":56,"tmin":21.7,"tmax":32.8,"rad":19.3},{"day":57,"tmin":23.3,"tmax":34.4,"rad":23.5},{"day":58,"tmin":22.2,"tmax":32.2,"rad":17.3},{"day":59,"tmin":22.8,"tmax":32.2,"rad":17.9},{"day":60,"tmin":22.8,"tmax":33.3,"rad":24.1},{"day":61,"tmin":21.7,"tmax":31.7,"rad":20.2},{"day":62,"tmin":22.2,"tmax":32.2,"rad":10.2},{"day":63,"tmin":21.7,"tmax":33.3,"rad":23.8},{"day":64,"tmin":22.2,"tmax":33.3,"rad":18.1},{"day":65,"tmin":20.6,"tmax":32.8,"rad":22.1},{"day":66,"tmin":21.7,"tmax":29.4,"rad":10.8},{"day":67,"tmin":21.7,"tmax":33.9,"rad":24.1},{"day":68,"tmin":21.1,"tmax":31.1,"rad":18.6},{"day":69,"tmin":22.2,"tmax":32.2,"rad":21.2},{"day":70,"tmin":21.7,"tmax":30.6,"rad":12},{"day":71,"tmin":22.8,"tmax":30,"rad":9.9},{"day":72,"tmin":22.2,"tmax":28.9,"rad":3.9},{"day":73,"tmin":22.2,"tmax":25.6,"rad":3.7},{"day":74,"tmin":21.7,"tmax":31.7,"rad":18.8},{"day":75,"tmin":23.3,"tmax":32.8,"rad":19.4},{"day":76,"tmin":22.2,"tmax":31.7,"rad":17.2},{"day":77,"tmin":21.1,"tmax":31.1,"rad":18.3},{"day":78,"tmin":21.7,"tmax":31.1,"rad":15.6},{"day":79,"tmin":22.2,"tmax":32.8,"rad":20.8},{"day":80,"tmin":20.6,"tmax":33.3,"rad":23.4},{"day":81,"tmin":21.1,"tmax":33.9,"rad":20.7},{"day":82,"tmin":22.2,"tmax":34.4,"rad":16.5},{"day":83,"tmin":21.7,"tmax":33.3,"rad":15.8},{"day":84,"tmin":20.6,"tmax":33.3,"rad":16.2},{"day":85,"tmin":20,"tmax":30.6,"rad":18.3},{"day":86,"tmin":19.4,"tmax":27.2,"rad":16.5},{"day":87,"tmin":18.9,"tmax":29.4,"rad":19.8},{"day":88,"tmin":17.8,"tmax":29.4,"rad":20.8},{"day":89,"tmin":20,"tmax":28.3,"rad":13.6},{"day":90,"tmin":18.9,"tmax":28.9,"rad":20.9},{"day":91,"tmin":18.9,"tmax":28.9,"rad":17.5},{"day":92,"tmin":20.6,"tmax":26.1,"rad":7.6},{"day":93,"tmin":21.1,"tmax":30,"rad":16.8},{"day":94,"tmin":20,"tmax":31.1,"rad":17.1},{"day":95,"tmin":21.7,"tmax":32.8,"rad":19.4},{"day":96,"tmin":20.6,"tmax":32.2,"rad":16.8},{"day":97,"tmin":21.1,"tmax":32.8,"rad":17.5},{"day":98,"tmin":21.1,"tmax":31.7,"rad":17.3},{"day":99,"tmin":20,"tmax":30,"rad":21.6},{"day":100,"tmin":16.1,"tmax":29.4,"rad":18.2},{"day":101,"tmin":18.9,"tmax":30,"rad":15.6},{"day":102,"tmin":20.6,"tmax":30.6,"rad":15.7},{"day":103,"tmin":20,"tmax":29.4,"rad":18},{"day":104,"tmin":21.1,"tmax":32.2,"rad":19.7},{"day":105,"tmin":21.7,"tmax":32.8,"rad":13.7},{"day":106,"tmin":21.1,"tmax":31.7,"rad":15.1},{"day":107,"tmin":22.2,"tmax":31.7,"rad":14.4},{"day":108,"tmin":12.8,"tmax":30,"rad":22.1},{"day":109,"tmin":10.6,"tmax":26.1,"rad":21.2},{"day":110,"tmin":15,"tmax":30.6,"rad":17.6},{"day":111,"tmin":15,"tmax":30,"rad":15.5},{"day":112,"tmin":20,"tmax":29.4,"rad":4},{"day":113,"tmin":21.7,"tmax":28.9,"rad":9.4},{"day":114,"tmin":26.1,"tmax":32.8,"rad":18},{"day":115,"tmin":19.4,"tmax":31.1,"rad":13.7},{"day":116,"tmin":20.6,"tmax":31.1,"rad":17.7},{"day":117,"tmin":20,"tmax":32.2,"rad":13.7},{"day":118,"tmin":19.4,"tmax":31.7,"rad":14.4},{"day":119,"tmin":19.4,"tmax":31.1,"rad":15.4},{"day":120,"tmin":22.2,"tmax":31.1,"rad":15.8},{"day":121,"tmin":21.7,"tmax":31.1,"rad":16.8},{"day":122,"tmin":18.9,"tmax":31.1,"rad":14.7},{"day":123,"tmin":20.6,"tmax":31.1,"rad":14.1},{"day":124,"tmin":18.9,"tmax":31.1,"rad":17.6},{"day":125,"tmin":17.8,"tmax":31.1,"rad":16.1},{"day":126,"tmin":19.4,"tmax":31.7,"rad":16.2},{"day":127,"tmin":18.9,"tmax":28.9,"rad":10.5},{"day":128,"tmin":20,"tmax":28.3,"rad":12},{"day":129,"tmin":20.6,"tmax":26.7,"rad":7.1},{"day":130,"tmin":22.8,"tmax":29.4,"rad":10.8},{"day":131,"tmin":22.2,"tmax":25.6,"rad":4.7},{"day":132,"tmin":18.9,"tmax":28.9,"rad":11.2},{"day":133,"tmin":17.2,"tmax":25.6,"rad":10.5},{"day":134,"tmin":18.9,"tmax":26.7,"rad":12.4},{"day":135,"tmin":12.2,"tmax":23.9,"rad":13.2},{"day":136,"tmin":18.9,"tmax":28.3,"rad":8.4},{"day":137,"tmin":12.2,"tmax":23.3,"rad":17.9},{"day":138,"tmin":5.6,"tmax":18.3,"rad":18.3},{"day":139,"tmin":3.3,"tmax":20.6,"rad":17.7}],"obs":[{"day":13,"lai":0.07,"shoot":4.6,"leaf":2.5,"stem":0.9,"fruit":null},{"day":27,"lai":0.38,"shoot":19.4,"leaf":12.1,"stem":7.3,"fruit":null},{"day":41,"lai":1.32,"shoot":89.1,"leaf":43.9,"stem":45.1,"fruit":null},{"day":55,"lai":4.02,"shoot":204.8,"leaf":87.2,"stem":117.6,"fruit":null},{"day":69,"lai":4.6,"shoot":331.4,"leaf":123.6,"stem":202.8,"fruit":null},{"day":83,"lai":4.74,"shoot":486.3,"leaf":140.9,"stem":296.2,"fruit":null},{"day":97,"lai":3.57,"shoot":507.4,"leaf":123.2,"stem":254.9,"fruit":null},{"day":111,"lai":3.81,"shoot":788.5,"leaf":135.6,"stem":294.9,"fruit":null},{"day":125,"lai":1.18,"shoot":644.3,"leaf":42.2,"stem":207.3,"fruit":null},{"day":139,"lai":0.11,"shoot":605.3,"leaf":4.2,"stem":184.7,"fruit":null}],"phenology":{"flower":51,"maturity":128}},{"name":"大豆","names":["soybean","Glycine max","黄豆","soybeans","soya bean","soya","soy"],"id":"CLMO8501SB","title":"大豆 · EVANS · 1985-05-20 · 处理 1","source":["https://raw.githubusercontent.com/DSSAT/dssat-csm-data/99c95b340acb9515c2d0a8ab582f5fbbf076f345/Soybean/CLMO8501.SBX","https://raw.githubusercontent.com/DSSAT/dssat-csm-data/99c95b340acb9515c2d0a8ab582f5fbbf076f345/Soybean/CLMO8501.SBT","https://raw.githubusercontent.com/DSSAT/dssat-csm-data/99c95b340acb9515c2d0a8ab582f5fbbf076f345/Soybean/CLMO8501.SBA","https://raw.githubusercontent.com/DSSAT/dssat-csm-data/99c95b340acb9515c2d0a8ab582f5fbbf076f345/Weather/CLMO8501.WTH"],"note":"DSSAT CLMO8501SB，地块 CLMO0001，气象站 CLMO。以播种日为第 0 天。地上干重不含根，荚干重含籽粒。第 126 天因叶面积指数、叶干重缺测未纳入。有 6 次荚干重缺测。","days":[{"day":0,"tmin":5.6,"tmax":15.6,"rad":29.3},{"day":1,"tmin":4.4,"tmax":22.2,"rad":29},{"day":2,"tmin":11.1,"tmax":27.2,"rad":19.2},{"day":3,"tmin":12.8,"tmax":23.9,"rad":27.6},{"day":4,"tmin":9.4,"tmax":28.9,"rad":23.8},{"day":5,"tmin":15.6,"tmax":29.4,"rad":18.6},{"day":6,"tmin":11.7,"tmax":16.7,"rad":9.4},{"day":7,"tmin":8.9,"tmax":21.1,"rad":27.9},{"day":8,"tmin":12.8,"tmax":25,"rad":15.8},{"day":9,"tmin":12.8,"tmax":23.3,"rad":14},{"day":10,"tmin":10.6,"tmax":27.2,"rad":16.3},{"day":11,"tmin":11.7,"tmax":18.3,"rad":19.5},{"day":12,"tmin":5.6,"tmax":15.6,"rad":20.4},{"day":13,"tmin":3.9,"tmax":14.4,"rad":15.8},{"day":14,"tmin":5,"tmax":17.8,"rad":17.2},{"day":15,"tmin":7.8,"tmax":16.7,"rad":20.7},{"day":16,"tmin":4.4,"tmax":21.1,"rad":26.3},{"day":17,"tmin":13.3,"tmax":26.1,"rad":15},{"day":18,"tmin":15,"tmax":31.7,"rad":26.2},{"day":19,"tmin":18.3,"tmax":31.7,"rad":25},{"day":20,"tmin":12.8,"tmax":22.2,"rad":29.5},{"day":21,"tmin":11.1,"tmax":17.2,"rad":7.5},{"day":22,"tmin":10,"tmax":17.8,"rad":15.3},{"day":23,"tmin":8.3,"tmax":20,"rad":27.1},{"day":24,"tmin":7.8,"tmax":21.7,"rad":26.4},{"day":25,"tmin":15,"tmax":22.8,"rad":18.3},{"day":26,"tmin":13.9,"tmax":24.4,"rad":25},{"day":27,"tmin":13.9,"tmax":30.6,"rad":28.4},{"day":28,"tmin":11.7,"tmax":16.7,"rad":11.7},{"day":29,"tmin":13.3,"tmax":21.1,"rad":22.1},{"day":30,"tmin":8.3,"tmax":22.2,"rad":30.2},{"day":31,"tmin":10,"tmax":30,"rad":28.2},{"day":32,"tmin":12.2,"tmax":29.4,"rad":16.7},{"day":33,"tmin":10.6,"tmax":27.2,"rad":29.4},{"day":34,"tmin":9.4,"tmax":21.7,"rad":30.7},{"day":35,"tmin":10,"tmax":28.9,"rad":27.6},{"day":36,"tmin":15.6,"tmax":33.9,"rad":19.7},{"day":37,"tmin":13.3,"tmax":21.1,"rad":18.2},{"day":38,"tmin":11.7,"tmax":19.4,"rad":16},{"day":39,"tmin":7.8,"tmax":20,"rad":18.6},{"day":40,"tmin":10,"tmax":23.3,"rad":24.5},{"day":41,"tmin":11.7,"tmax":27.2,"rad":29.7},{"day":42,"tmin":14.4,"tmax":29.4,"rad":26.6},{"day":43,"tmin":12.2,"tmax":26.1,"rad":28.5},{"day":44,"tmin":15.6,"tmax":32.2,"rad":28.3},{"day":45,"tmin":16.7,"tmax":23.9,"rad":26.8},{"day":46,"tmin":14.4,"tmax":27.2,"rad":28.4},{"day":47,"tmin":14.4,"tmax":31.7,"rad":25.3},{"day":48,"tmin":17.2,"tmax":35,"rad":28.6},{"day":49,"tmin":19.4,"tmax":29.4,"rad":16},{"day":50,"tmin":15,"tmax":27.8,"rad":28.1},{"day":51,"tmin":10.6,"tmax":31.1,"rad":28.5},{"day":52,"tmin":12.2,"tmax":26.1,"rad":27.6},{"day":53,"tmin":16.1,"tmax":30.6,"rad":26.6},{"day":54,"tmin":18.3,"tmax":27.8,"rad":12.2},{"day":55,"tmin":15.6,"tmax":24.4,"rad":18},{"day":56,"tmin":10.6,"tmax":24.4,"rad":27.6},{"day":57,"tmin":11.1,"tmax":27.8,"rad":19.9},{"day":58,"tmin":16.7,"tmax":26.7,"rad":11},{"day":59,"tmin":20,"tmax":27.2,"rad":15.7},{"day":60,"tmin":13.3,"tmax":25,"rad":26.6},{"day":61,"tmin":10.6,"tmax":27.8,"rad":28.6},{"day":62,"tmin":12.2,"tmax":25,"rad":28.6},{"day":63,"tmin":7.2,"tmax":25.6,"rad":28.3},{"day":64,"tmin":13.3,"tmax":29.4,"rad":25.3},{"day":65,"tmin":15,"tmax":22.8,"rad":12.1},{"day":66,"tmin":12.8,"tmax":25,"rad":23.7},{"day":67,"tmin":12.8,"tmax":27.2,"rad":28},{"day":68,"tmin":17.8,"tmax":30,"rad":16.1},{"day":69,"tmin":15.6,"tmax":25,"rad":24.6},{"day":70,"tmin":10.6,"tmax":23.3,"rad":24.5},{"day":71,"tmin":14.4,"tmax":20.6,"rad":7.1},{"day":72,"tmin":12.8,"tmax":24.4,"rad":25.7},{"day":73,"tmin":11.7,"tmax":26.1,"rad":26},{"day":74,"tmin":13.3,"tmax":25,"rad":18.2},{"day":75,"tmin":16.1,"tmax":27.2,"rad":18.5},{"day":76,"tmin":17.2,"tmax":28.3,"rad":19.1},{"day":77,"tmin":15,"tmax":27.2,"rad":21},{"day":78,"tmin":13.3,"tmax":26.7,"rad":16.1},{"day":79,"tmin":10.6,"tmax":30.6,"rad":22.4},{"day":80,"tmin":17.2,"tmax":29.4,"rad":11},{"day":81,"tmin":11.7,"tmax":22.8,"rad":11},{"day":82,"tmin":9.4,"tmax":21.7,"rad":24.4},{"day":83,"tmin":10.6,"tmax":22.8,"rad":22.1},{"day":84,"tmin":15,"tmax":22.8,"rad":9.2},{"day":85,"tmin":13.3,"tmax":22.2,"rad":23.7},{"day":86,"tmin":8.3,"tmax":23.9,"rad":23.8},{"day":87,"tmin":10.6,"tmax":25,"rad":22.5},{"day":88,"tmin":12.2,"tmax":25,"rad":17.3},{"day":89,"tmin":12.2,"tmax":21.7,"rad":14.7},{"day":90,"tmin":7.2,"tmax":19.4,"rad":25.7},{"day":91,"tmin":5.6,"tmax":18.3,"rad":19},{"day":92,"tmin":5,"tmax":20.6,"rad":21.1},{"day":93,"tmin":14.4,"tmax":24.4,"rad":15.3},{"day":94,"tmin":15.6,"tmax":22.2,"rad":8.3},{"day":95,"tmin":13.3,"tmax":22.8,"rad":14.5},{"day":96,"tmin":12.8,"tmax":19.4,"rad":7.1},{"day":97,"tmin":11.1,"tmax":24.4,"rad":23},{"day":98,"tmin":10.6,"tmax":25,"rad":20.4},{"day":99,"tmin":13.9,"tmax":21.7,"rad":8.8},{"day":100,"tmin":14.4,"tmax":22.8,"rad":7.3},{"day":101,"tmin":15.6,"tmax":20.6,"rad":7.4},{"day":102,"tmin":14.4,"tmax":22.8,"rad":13.1},{"day":103,"tmin":15.6,"tmax":26.1,"rad":6.5},{"day":104,"tmin":13.9,"tmax":24.4,"rad":20.6},{"day":105,"tmin":13.9,"tmax":21.7,"rad":5.1},{"day":106,"tmin":13.3,"tmax":20.6,"rad":8.9},{"day":107,"tmin":12.2,"tmax":23.3,"rad":5.9},{"day":108,"tmin":13.9,"tmax":25.6,"rad":13.5},{"day":109,"tmin":15.6,"tmax":26.1,"rad":21.4},{"day":110,"tmin":15.6,"tmax":26.7,"rad":14.2},{"day":111,"tmin":10.6,"tmax":19.4,"rad":1.8},{"day":112,"tmin":11.1,"tmax":21.1,"rad":16.2},{"day":113,"tmin":11.7,"tmax":15.6,"rad":6.1},{"day":114,"tmin":11.7,"tmax":18.9,"rad":13.6},{"day":115,"tmin":12.2,"tmax":17.8,"rad":1.2},{"day":116,"tmin":10.6,"tmax":15,"rad":7.9},{"day":117,"tmin":11.1,"tmax":20.6,"rad":14.1},{"day":118,"tmin":10.6,"tmax":23.3,"rad":16.1},{"day":119,"tmin":15.6,"tmax":21.1,"rad":16.6},{"day":120,"tmin":16.1,"tmax":28.3,"rad":17.1},{"day":121,"tmin":16.1,"tmax":29.4,"rad":16.3},{"day":122,"tmin":9.4,"tmax":28.3,"rad":9},{"day":123,"tmin":3.9,"tmax":11.7,"rad":10.1},{"day":124,"tmin":1.1,"tmax":15.6,"rad":18.8},{"day":125,"tmin":8.9,"tmax":15.6,"rad":5.3},{"day":126,"tmin":2.8,"tmax":9.4,"rad":6.7}],"obs":[{"day":23,"lai":0.18,"shoot":8.6,"leaf":6.1,"stem":2.5,"fruit":null},{"day":28,"lai":0.11,"shoot":9.1,"leaf":6.5,"stem":2.6,"fruit":null},{"day":35,"lai":0.32,"shoot":23,"leaf":15.6,"stem":7.4,"fruit":null},{"day":42,"lai":0.54,"shoot":36.9,"leaf":24.5,"stem":12.5,"fruit":null},{"day":49,"lai":1.23,"shoot":78.6,"leaf":47.2,"stem":31.4,"fruit":null},{"day":56,"lai":2.5,"shoot":156.8,"leaf":82.7,"stem":74.1,"fruit":null},{"day":63,"lai":3.02,"shoot":225.5,"leaf":111.3,"stem":113.8,"fruit":0.4},{"day":70,"lai":3.74,"shoot":313.8,"leaf":140.6,"stem":169.2,"fruit":4},{"day":77,"lai":4.88,"shoot":378.8,"leaf":142.8,"stem":218.2,"fruit":17.9},{"day":85,"lai":3.82,"shoot":476.4,"leaf":139.8,"stem":234,"fruit":102.7},{"day":91,"lai":4.11,"shoot":585,"leaf":178,"stem":269.4,"fruit":137.6},{"day":98,"lai":3.34,"shoot":531.1,"leaf":124.4,"stem":215.2,"fruit":191.5},{"day":107,"lai":2.66,"shoot":628.2,"leaf":102.1,"stem":248.4,"fruit":277.7},{"day":112,"lai":1.94,"shoot":660.5,"leaf":70,"stem":218.6,"fruit":371.8},{"day":119,"lai":0.02,"shoot":532.7,"leaf":1.9,"stem":171.3,"fruit":359.5}],"phenology":{"flower":48,"maturity":126}},{"name":"大豆","names":["soybean","Glycine max","黄豆","soybeans","soya bean","soya","soy"],"id":"IUAM8801SB","title":"大豆 · WILLIAMS-82 · 1988-05-11 · 处理 1","source":["https://raw.githubusercontent.com/DSSAT/dssat-csm-data/99c95b340acb9515c2d0a8ab582f5fbbf076f345/Soybean/IUAM8801.SBX","https://raw.githubusercontent.com/DSSAT/dssat-csm-data/99c95b340acb9515c2d0a8ab582f5fbbf076f345/Soybean/IUAM8801.SBT","https://raw.githubusercontent.com/DSSAT/dssat-csm-data/99c95b340acb9515c2d0a8ab582f5fbbf076f345/Soybean/IUAM8801.SBA","https://raw.githubusercontent.com/DSSAT/dssat-csm-data/99c95b340acb9515c2d0a8ab582f5fbbf076f345/Weather/IUAM8801.WTH"],"note":"DSSAT IUAM8801SB，地块 IUAM0001，气象站 IUAM。以播种日为第 0 天。地上干重不含根，荚干重含籽粒。第 118 天叶、茎、荚之和比地上干重低 13.6 g/m²，保留原值。","days":[{"day":0,"tmin":11.1,"tmax":27.7,"rad":23.2},{"day":1,"tmin":11.7,"tmax":29.4,"rad":26.5},{"day":2,"tmin":7.8,"tmax":29.4,"rad":27.8},{"day":3,"tmin":11.7,"tmax":33.9,"rad":24.6},{"day":4,"tmin":11.1,"tmax":33.3,"rad":27.6},{"day":5,"tmin":7.8,"tmax":26.6,"rad":28.2},{"day":6,"tmin":3.9,"tmax":23.9,"rad":28.1},{"day":7,"tmin":11.1,"tmax":26.6,"rad":24.1},{"day":8,"tmin":12.8,"tmax":27.7,"rad":21.8},{"day":9,"tmin":13.9,"tmax":30,"rad":26.6},{"day":10,"tmin":12.2,"tmax":30,"rad":17.1},{"day":11,"tmin":16.1,"tmax":26.1,"rad":6.7},{"day":12,"tmin":16.1,"tmax":25,"rad":15.5},{"day":13,"tmin":12.8,"tmax":25.5,"rad":28},{"day":14,"tmin":8.3,"tmax":25,"rad":28.9},{"day":15,"tmin":10.5,"tmax":29.4,"rad":24.1},{"day":16,"tmin":15,"tmax":28.9,"rad":21.3},{"day":17,"tmin":15.5,"tmax":32.2,"rad":27.4},{"day":18,"tmin":15,"tmax":31.1,"rad":24},{"day":19,"tmin":16.6,"tmax":31.1,"rad":27},{"day":20,"tmin":15,"tmax":31.6,"rad":25.2},{"day":21,"tmin":16.6,"tmax":31.6,"rad":23.3},{"day":22,"tmin":16.6,"tmax":30,"rad":19.9},{"day":23,"tmin":16.6,"tmax":28.3,"rad":24.9},{"day":24,"tmin":12.2,"tmax":26.6,"rad":25.7},{"day":25,"tmin":10.5,"tmax":28.3,"rad":29},{"day":26,"tmin":11.7,"tmax":30.5,"rad":29.2},{"day":27,"tmin":12.8,"tmax":32.2,"rad":25.2},{"day":28,"tmin":18.3,"tmax":32.2,"rad":25.4},{"day":29,"tmin":8.9,"tmax":30.5,"rad":30.3},{"day":30,"tmin":10,"tmax":25.5,"rad":29.6},{"day":31,"tmin":10,"tmax":28.3,"rad":29.7},{"day":32,"tmin":14.4,"tmax":31.1,"rad":27.7},{"day":33,"tmin":15,"tmax":33.3,"rad":23.8},{"day":34,"tmin":17.2,"tmax":33.3,"rad":24.9},{"day":35,"tmin":15.5,"tmax":32.2,"rad":28.3},{"day":36,"tmin":13.3,"tmax":29.4,"rad":28.3},{"day":37,"tmin":14.4,"tmax":28.3,"rad":8.5},{"day":38,"tmin":15.5,"tmax":31.6,"rad":26.7},{"day":39,"tmin":20,"tmax":35.5,"rad":25.4},{"day":40,"tmin":19.4,"tmax":36.1,"rad":27.1},{"day":41,"tmin":23.9,"tmax":37.7,"rad":27.3},{"day":42,"tmin":22.8,"tmax":36.6,"rad":26.6},{"day":43,"tmin":16.1,"tmax":33.9,"rad":22.2},{"day":44,"tmin":20,"tmax":37.2,"rad":26.5},{"day":45,"tmin":23.3,"tmax":36.6,"rad":25.7},{"day":46,"tmin":13.9,"tmax":31.6,"rad":29.3},{"day":47,"tmin":12.2,"tmax":27.7,"rad":28.6},{"day":48,"tmin":12.2,"tmax":36.6,"rad":27.5},{"day":49,"tmin":16.6,"tmax":36.1,"rad":8.7},{"day":50,"tmin":15,"tmax":25.5,"rad":23.8},{"day":51,"tmin":9.4,"tmax":25.5,"rad":24.4},{"day":52,"tmin":13.3,"tmax":27.7,"rad":25.8},{"day":53,"tmin":12.2,"tmax":29.4,"rad":27.9},{"day":54,"tmin":13.9,"tmax":33.3,"rad":27.7},{"day":55,"tmin":16.6,"tmax":35,"rad":26.5},{"day":56,"tmin":18.3,"tmax":35,"rad":26.3},{"day":57,"tmin":21.1,"tmax":33.9,"rad":24.2},{"day":58,"tmin":18.3,"tmax":32.7,"rad":24.1},{"day":59,"tmin":19.4,"tmax":32.2,"rad":10.7},{"day":60,"tmin":18.9,"tmax":29.4,"rad":22.5},{"day":61,"tmin":16.1,"tmax":28.9,"rad":15.2},{"day":62,"tmin":16.6,"tmax":30.5,"rad":26.9},{"day":63,"tmin":20,"tmax":36.1,"rad":25.4},{"day":64,"tmin":23.3,"tmax":35,"rad":26.5},{"day":65,"tmin":22.2,"tmax":36.1,"rad":20.9},{"day":66,"tmin":20.5,"tmax":32.7,"rad":25.3},{"day":67,"tmin":19.4,"tmax":31.6,"rad":20.2},{"day":68,"tmin":18.9,"tmax":30,"rad":23.9},{"day":69,"tmin":17.8,"tmax":29.4,"rad":13.1},{"day":70,"tmin":15.5,"tmax":26.6,"rad":26.7},{"day":71,"tmin":11.7,"tmax":26.1,"rad":27.4},{"day":72,"tmin":15,"tmax":28.3,"rad":23.2},{"day":73,"tmin":16.1,"tmax":29.4,"rad":26.8},{"day":74,"tmin":17.8,"tmax":29.4,"rad":20.5},{"day":75,"tmin":15,"tmax":28.9,"rad":27.7},{"day":76,"tmin":14.4,"tmax":29.4,"rad":26.1},{"day":77,"tmin":15,"tmax":31.6,"rad":26.3},{"day":78,"tmin":16.1,"tmax":32.2,"rad":25.9},{"day":79,"tmin":18.9,"tmax":32.2,"rad":22.1},{"day":80,"tmin":20,"tmax":35,"rad":24.5},{"day":81,"tmin":20.5,"tmax":37.2,"rad":25.2},{"day":82,"tmin":19.4,"tmax":36.6,"rad":24.5},{"day":83,"tmin":22.8,"tmax":35,"rad":24.6},{"day":84,"tmin":22.2,"tmax":35.5,"rad":22.8},{"day":85,"tmin":21.6,"tmax":35,"rad":19.7},{"day":86,"tmin":16.6,"tmax":29.4,"rad":25.9},{"day":87,"tmin":12.8,"tmax":32.2,"rad":25.2},{"day":88,"tmin":16.1,"tmax":36.1,"rad":23.8},{"day":89,"tmin":22.2,"tmax":35.5,"rad":12.3},{"day":90,"tmin":19.4,"tmax":30.5,"rad":21},{"day":91,"tmin":16.6,"tmax":32.7,"rad":24.1},{"day":92,"tmin":19.4,"tmax":35.5,"rad":23.7},{"day":93,"tmin":20.5,"tmax":35,"rad":22.6},{"day":94,"tmin":21.6,"tmax":32.7,"rad":16.2},{"day":95,"tmin":18.3,"tmax":38.3,"rad":23.6},{"day":96,"tmin":20,"tmax":38.3,"rad":23.6},{"day":97,"tmin":23.3,"tmax":38.3,"rad":23.7},{"day":98,"tmin":21.6,"tmax":38.8,"rad":23.8},{"day":99,"tmin":21.1,"tmax":37.7,"rad":12.9},{"day":100,"tmin":19.4,"tmax":27.2,"rad":4.8},{"day":101,"tmin":17.2,"tmax":29.4,"rad":20.1},{"day":102,"tmin":17.2,"tmax":31.6,"rad":19.8},{"day":103,"tmin":18.9,"tmax":30,"rad":4.7},{"day":104,"tmin":14.4,"tmax":28.3,"rad":23.6},{"day":105,"tmin":14.4,"tmax":28.3,"rad":23.8},{"day":106,"tmin":14.4,"tmax":28.3,"rad":23.4},{"day":107,"tmin":10.5,"tmax":26.1,"rad":20},{"day":108,"tmin":15,"tmax":23.9,"rad":11},{"day":109,"tmin":7.8,"tmax":22.8,"rad":23.4},{"day":110,"tmin":7.2,"tmax":24.4,"rad":17.6},{"day":111,"tmin":9.4,"tmax":28.3,"rad":22.1},{"day":112,"tmin":11.7,"tmax":28.3,"rad":17.2},{"day":113,"tmin":13.9,"tmax":28.9,"rad":16.3},{"day":114,"tmin":13.9,"tmax":31.1,"rad":19.7},{"day":115,"tmin":11.7,"tmax":31.1,"rad":12.3},{"day":116,"tmin":13.9,"tmax":24.4,"rad":13.6},{"day":117,"tmin":7.8,"tmax":23.9,"rad":16.3},{"day":118,"tmin":5.5,"tmax":23.3,"rad":21.7},{"day":119,"tmin":6.7,"tmax":25.5,"rad":19.1},{"day":120,"tmin":14.4,"tmax":26.6,"rad":15.9},{"day":121,"tmin":6.7,"tmax":26.6,"rad":19},{"day":122,"tmin":10,"tmax":29.4,"rad":18.2},{"day":123,"tmin":13.3,"tmax":30.5,"rad":18.8},{"day":124,"tmin":16.1,"tmax":29.4,"rad":16},{"day":125,"tmin":10.5,"tmax":23.3,"rad":17.5},{"day":126,"tmin":12.2,"tmax":26.6,"rad":18},{"day":127,"tmin":14.4,"tmax":26.6,"rad":2.9},{"day":128,"tmin":16.1,"tmax":27.2,"rad":16.8},{"day":129,"tmin":17.2,"tmax":32.7,"rad":18.1},{"day":130,"tmin":21.1,"tmax":30.5,"rad":12.3},{"day":131,"tmin":9.4,"tmax":26.1,"rad":5.1},{"day":132,"tmin":8.9,"tmax":21.1,"rad":19},{"day":133,"tmin":8.3,"tmax":21.6,"rad":4.8},{"day":134,"tmin":16.1,"tmax":26.6,"rad":8.7}],"obs":[{"day":21,"lai":0.11,"shoot":6.77,"leaf":5.17,"stem":1.58,"fruit":0},{"day":35,"lai":0.71,"shoot":41.52,"leaf":27.55,"stem":14,"fruit":0},{"day":49,"lai":2.49,"shoot":165.4,"leaf":90.08,"stem":75.28,"fruit":0},{"day":63,"lai":3.4,"shoot":266.9,"leaf":131.4,"stem":135.5,"fruit":0},{"day":77,"lai":5.57,"shoot":498.1,"leaf":215.6,"stem":277.4,"fruit":5.08},{"day":91,"lai":5.35,"shoot":702.2,"leaf":234.2,"stem":378.4,"fruit":89.6},{"day":105,"lai":3.82,"shoot":744.6,"leaf":177.5,"stem":351.2,"fruit":215.9},{"day":118,"lai":2.4,"shoot":761,"leaf":111.9,"stem":321.9,"fruit":313.6},{"day":134,"lai":0,"shoot":611.8,"leaf":0,"stem":214.4,"fruit":397.3}],"phenology":{"flower":51,"maturity":129}},{"name":"大豆","names":["soybean","Glycine max","黄豆","soybeans","soya bean","soya","soy"],"id":"OHWO8801SB","title":"大豆 · WILLIAMS-82 · 1988-05-01 · 处理 1","source":["https://raw.githubusercontent.com/DSSAT/dssat-csm-data/99c95b340acb9515c2d0a8ab582f5fbbf076f345/Soybean/OHWO8801.SBX","https://raw.githubusercontent.com/DSSAT/dssat-csm-data/99c95b340acb9515c2d0a8ab582f5fbbf076f345/Soybean/OHWO8801.SBT","https://raw.githubusercontent.com/DSSAT/dssat-csm-data/99c95b340acb9515c2d0a8ab582f5fbbf076f345/Soybean/OHWO8801.SBA","https://raw.githubusercontent.com/DSSAT/dssat-csm-data/99c95b340acb9515c2d0a8ab582f5fbbf076f345/Weather/OHWO8801.WTH"],"note":"DSSAT OHWO8801SB，地块 OHWO0001，气象站 OHWO。以播种日为第 0 天。地上干重不含根，荚干重含籽粒。第 92 天叶、茎、荚之和比地上干重低 2.8 g/m²，保留原值。第 99 天叶、茎、荚之和比地上干重低 23.28 g/m²，保留原值。第 106 天叶、茎、荚之和比地上干重低 13.58 g/m²，保留原值。第 113 天叶、茎、荚之和比地上干重低 2.2 g/m²，保留原值。第 120 天叶、茎、荚之和比地上干重低 0.4 g/m²，保留原值。第 134 天叶、茎、荚之和比地上干重低 0.4 g/m²，保留原值。第 141 天叶、茎、荚之和比地上干重低 0.63 g/m²，保留原值。第 148 天叶、茎、荚之和比地上干重低 3.3 g/m²，保留原值。第 155 天叶、茎、荚之和比地上干重低 5.1 g/m²，保留原值。","days":[{"day":0,"tmin":0.3,"tmax":19.3,"rad":26},{"day":1,"tmin":0.7,"tmax":18.6,"rad":20.9},{"day":2,"tmin":4.7,"tmax":17.6,"rad":24.1},{"day":3,"tmin":0.9,"tmax":17.5,"rad":12.9},{"day":4,"tmin":10.4,"tmax":13.6,"rad":2.6},{"day":5,"tmin":9.6,"tmax":21.1,"rad":22.6},{"day":6,"tmin":2.7,"tmax":23.5,"rad":26.2},{"day":7,"tmin":4,"tmax":28.9,"rad":24},{"day":8,"tmin":12.9,"tmax":23.4,"rad":14.1},{"day":9,"tmin":11.8,"tmax":22.1,"rad":19.6},{"day":10,"tmin":5.2,"tmax":17.7,"rad":27},{"day":11,"tmin":3,"tmax":25.4,"rad":24.9},{"day":12,"tmin":11,"tmax":24.9,"rad":17.7},{"day":13,"tmin":7.4,"tmax":21.9,"rad":27.6},{"day":14,"tmin":4.7,"tmax":30.4,"rad":24.8},{"day":15,"tmin":10.3,"tmax":23.9,"rad":26},{"day":16,"tmin":8.6,"tmax":17.9,"rad":14.8},{"day":17,"tmin":11.2,"tmax":17.6,"rad":10.7},{"day":18,"tmin":10.8,"tmax":18.4,"rad":6.7},{"day":19,"tmin":11.2,"tmax":18.8,"rad":6.8},{"day":20,"tmin":8.9,"tmax":25.4,"rad":20.7},{"day":21,"tmin":11.1,"tmax":29.2,"rad":22.5},{"day":22,"tmin":13.5,"tmax":28.3,"rad":18.3},{"day":23,"tmin":7.1,"tmax":22.7,"rad":14.3},{"day":24,"tmin":2.7,"tmax":13.6,"rad":16.4},{"day":25,"tmin":0.5,"tmax":23.1,"rad":27.7},{"day":26,"tmin":6.9,"tmax":26.7,"rad":27.9},{"day":27,"tmin":6.9,"tmax":29.1,"rad":27.4},{"day":28,"tmin":9.4,"tmax":31.4,"rad":23.4},{"day":29,"tmin":15,"tmax":33.3,"rad":24.4},{"day":30,"tmin":13.6,"tmax":31.9,"rad":26.7},{"day":31,"tmin":13.9,"tmax":32,"rad":25.4},{"day":32,"tmin":10.1,"tmax":19.2,"rad":15.6},{"day":33,"tmin":6.4,"tmax":17.2,"rad":13.6},{"day":34,"tmin":3.3,"tmax":21.1,"rad":25.1},{"day":35,"tmin":9.6,"tmax":28.4,"rad":28},{"day":36,"tmin":16.1,"tmax":33.2,"rad":24.9},{"day":37,"tmin":15.9,"tmax":33,"rad":26.2},{"day":38,"tmin":10.7,"tmax":27.3,"rad":24.6},{"day":39,"tmin":7.1,"tmax":18.2,"rad":29.8},{"day":40,"tmin":3.6,"tmax":18.8,"rad":23},{"day":41,"tmin":2.6,"tmax":26.6,"rad":27.6},{"day":42,"tmin":10.3,"tmax":30.8,"rad":25.4},{"day":43,"tmin":11,"tmax":32.7,"rad":26.4},{"day":44,"tmin":14.6,"tmax":34.4,"rad":26.3},{"day":45,"tmin":14.7,"tmax":33.3,"rad":24.2},{"day":46,"tmin":13.8,"tmax":23.6,"rad":5.4},{"day":47,"tmin":8.7,"tmax":26.6,"rad":25.9},{"day":48,"tmin":9,"tmax":28,"rad":26},{"day":49,"tmin":10.4,"tmax":32.3,"rad":27.5},{"day":50,"tmin":14.7,"tmax":34.7,"rad":24.5},{"day":51,"tmin":18.7,"tmax":37.3,"rad":26.8},{"day":52,"tmin":23.7,"tmax":36.4,"rad":23.2},{"day":53,"tmin":11.6,"tmax":28.3,"rad":26.7},{"day":54,"tmin":10,"tmax":32.2,"rad":28.3},{"day":55,"tmin":12.8,"tmax":38.6,"rad":24.4},{"day":56,"tmin":11.2,"tmax":24.3,"rad":17.6},{"day":57,"tmin":7.2,"tmax":25.9,"rad":27},{"day":58,"tmin":6.1,"tmax":28,"rad":14.5},{"day":59,"tmin":8.1,"tmax":24.6,"rad":27.7},{"day":60,"tmin":4.9,"tmax":21.9,"rad":23.9},{"day":61,"tmin":3.9,"tmax":24.6,"rad":23.4},{"day":62,"tmin":5,"tmax":28.1,"rad":27.2},{"day":63,"tmin":8.2,"tmax":31.9,"rad":28.3},{"day":64,"tmin":10.9,"tmax":35.3,"rad":26.8},{"day":65,"tmin":13.9,"tmax":37.1,"rad":25.1},{"day":66,"tmin":15.3,"tmax":38.5,"rad":25.1},{"day":67,"tmin":16.3,"tmax":39.6,"rad":23.6},{"day":68,"tmin":17.7,"tmax":39.1,"rad":21},{"day":69,"tmin":18.1,"tmax":37.3,"rad":22.8},{"day":70,"tmin":17.9,"tmax":33.6,"rad":14.7},{"day":71,"tmin":19.8,"tmax":31.7,"rad":19.8},{"day":72,"tmin":14.8,"tmax":31.2,"rad":22.3},{"day":73,"tmin":12.6,"tmax":33.1,"rad":22.3},{"day":74,"tmin":20.9,"tmax":33.3,"rad":19.2},{"day":75,"tmin":17.2,"tmax":37.9,"rad":25},{"day":76,"tmin":19.8,"tmax":38.7,"rad":22.1},{"day":77,"tmin":19.2,"tmax":31.1,"rad":13.8},{"day":78,"tmin":17.3,"tmax":33.9,"rad":13.6},{"day":79,"tmin":21.1,"tmax":28.6,"rad":9.7},{"day":80,"tmin":18,"tmax":25.1,"rad":5.2},{"day":81,"tmin":15.9,"tmax":28.6,"rad":18.6},{"day":82,"tmin":14.5,"tmax":31.2,"rad":19.6},{"day":83,"tmin":17,"tmax":26.6,"rad":15.2},{"day":84,"tmin":15.9,"tmax":28.9,"rad":23.6},{"day":85,"tmin":15.3,"tmax":29.2,"rad":18.5},{"day":86,"tmin":16,"tmax":29.4,"rad":20.6},{"day":87,"tmin":16.5,"tmax":30.7,"rad":23.1},{"day":88,"tmin":16.7,"tmax":30.3,"rad":19.3},{"day":89,"tmin":20.9,"tmax":33.6,"rad":23.7},{"day":90,"tmin":19.3,"tmax":30.9,"rad":17.2},{"day":91,"tmin":16.8,"tmax":29.6,"rad":18.1},{"day":92,"tmin":15.7,"tmax":32.2,"rad":22.5},{"day":93,"tmin":20.8,"tmax":35.6,"rad":21.8},{"day":94,"tmin":19.6,"tmax":34.2,"rad":21.7},{"day":95,"tmin":22.9,"tmax":32.9,"rad":23.1},{"day":96,"tmin":20.8,"tmax":31.8,"rad":16.1},{"day":97,"tmin":20.2,"tmax":29.2,"rad":16.1},{"day":98,"tmin":16.3,"tmax":30.9,"rad":24.9},{"day":99,"tmin":16.6,"tmax":32.4,"rad":24.4},{"day":100,"tmin":16.7,"tmax":31.7,"rad":23.4},{"day":101,"tmin":19.2,"tmax":32.8,"rad":15.4},{"day":102,"tmin":20.1,"tmax":33.3,"rad":18.6},{"day":103,"tmin":20.8,"tmax":34.1,"rad":19},{"day":104,"tmin":21.8,"tmax":32.5,"rad":19.9},{"day":105,"tmin":22.4,"tmax":32.7,"rad":20.2},{"day":106,"tmin":19.1,"tmax":29.3,"rad":16.3},{"day":107,"tmin":15.8,"tmax":31.4,"rad":19.4},{"day":108,"tmin":19.7,"tmax":35.8,"rad":20.2},{"day":109,"tmin":19,"tmax":29.6,"rad":15.9},{"day":110,"tmin":15.9,"tmax":21.1,"rad":6.2},{"day":111,"tmin":14.3,"tmax":26.7,"rad":21},{"day":112,"tmin":11.8,"tmax":24.8,"rad":18.6},{"day":113,"tmin":7.9,"tmax":24.6,"rad":20},{"day":114,"tmin":13.6,"tmax":22.8,"rad":3.1},{"day":115,"tmin":15.8,"tmax":25.4,"rad":17.1},{"day":116,"tmin":13.4,"tmax":26.6,"rad":20.5},{"day":117,"tmin":12.5,"tmax":24.1,"rad":22.1},{"day":118,"tmin":10,"tmax":27.8,"rad":15.8},{"day":119,"tmin":16.9,"tmax":22.1,"rad":3.4},{"day":120,"tmin":9.7,"tmax":22.2,"rad":10.8},{"day":121,"tmin":8,"tmax":22.7,"rad":18.5},{"day":122,"tmin":6.8,"tmax":24.8,"rad":21.6},{"day":123,"tmin":9.4,"tmax":26.9,"rad":20.4},{"day":124,"tmin":11.2,"tmax":27.9,"rad":18},{"day":125,"tmin":17.7,"tmax":20.2,"rad":2.9},{"day":126,"tmin":15.3,"tmax":22.1,"rad":11.1},{"day":127,"tmin":6.3,"tmax":17,"rad":10.8},{"day":128,"tmin":4.7,"tmax":17.6,"rad":18},{"day":129,"tmin":3.1,"tmax":21.1,"rad":20.7},{"day":130,"tmin":4.8,"tmax":23.8,"rad":21.2},{"day":131,"tmin":9.8,"tmax":25.2,"rad":15.7},{"day":132,"tmin":11,"tmax":27.2,"rad":18.7},{"day":133,"tmin":9.3,"tmax":27.6,"rad":16.4},{"day":134,"tmin":13,"tmax":25.5,"rad":8.5},{"day":135,"tmin":13.6,"tmax":21.8,"rad":4},{"day":136,"tmin":7.3,"tmax":22.7,"rad":19.8},{"day":137,"tmin":7.9,"tmax":21.1,"rad":20.1},{"day":138,"tmin":7.9,"tmax":25.9,"rad":15},{"day":139,"tmin":19.1,"tmax":23.9,"rad":7.5},{"day":140,"tmin":19,"tmax":26.4,"rad":11.3},{"day":141,"tmin":18.4,"tmax":24.4,"rad":7},{"day":142,"tmin":15.7,"tmax":23.9,"rad":18},{"day":143,"tmin":13.5,"tmax":16.6,"rad":4.1},{"day":144,"tmin":13.1,"tmax":22.3,"rad":11.7},{"day":145,"tmin":9.8,"tmax":24.8,"rad":8},{"day":146,"tmin":9.8,"tmax":19.1,"rad":9.8},{"day":147,"tmin":7.1,"tmax":22.2,"rad":17.9},{"day":148,"tmin":4.9,"tmax":24.3,"rad":16.9},{"day":149,"tmin":6.1,"tmax":25.5,"rad":16.2},{"day":150,"tmin":9.2,"tmax":21.8,"rad":12.2},{"day":151,"tmin":8.2,"tmax":26.8,"rad":15},{"day":152,"tmin":12.7,"tmax":26,"rad":11.3},{"day":153,"tmin":16.1,"tmax":26.8,"rad":11.7},{"day":154,"tmin":10.9,"tmax":19.6,"rad":4.7},{"day":155,"tmin":2.9,"tmax":17.2,"rad":11.6}],"obs":[{"day":43,"lai":0.51,"shoot":20.28,"leaf":17.42,"stem":2.85,"fruit":0},{"day":50,"lai":0.86,"shoot":46.41,"leaf":33.04,"stem":13.38,"fruit":0},{"day":57,"lai":2.35,"shoot":125,"leaf":80.92,"stem":44.05,"fruit":0},{"day":65,"lai":2.66,"shoot":183.2,"leaf":106.5,"stem":76.66,"fruit":0},{"day":71,"lai":4.82,"shoot":284.5,"leaf":149,"stem":135.5,"fruit":0},{"day":78,"lai":5.31,"shoot":325.5,"leaf":157.6,"stem":167.9,"fruit":0},{"day":85,"lai":6.03,"shoot":436.4,"leaf":202.7,"stem":233.7,"fruit":0},{"day":92,"lai":5.66,"shoot":449.1,"leaf":180.9,"stem":265.4,"fruit":0},{"day":99,"lai":7.65,"shoot":774.9,"leaf":275.5,"stem":471.1,"fruit":5.02},{"day":106,"lai":6.24,"shoot":777.9,"leaf":223.7,"stem":461.8,"fruit":78.82},{"day":113,"lai":6.41,"shoot":967.6,"leaf":251.2,"stem":501,"fruit":213.2},{"day":120,"lai":4.94,"shoot":967.8,"leaf":200.8,"stem":462.5,"fruit":304.1},{"day":128,"lai":4.18,"shoot":1064.1,"leaf":185.4,"stem":444.7,"fruit":433.8},{"day":134,"lai":3.55,"shoot":1031.6,"leaf":141.6,"stem":420.4,"fruit":469.2},{"day":141,"lai":1.72,"shoot":866.6,"leaf":59.07,"stem":320.3,"fruit":486.6},{"day":148,"lai":0,"shoot":926.5,"leaf":0,"stem":301,"fruit":622.2},{"day":155,"lai":0,"shoot":809.1,"leaf":0,"stem":267.1,"fruit":536.9}],"phenology":{"flower":71,"maturity":145}},{"name":"鹰嘴豆","names":["chickpea","Cicer arietinum","chick pea","chickpeas","garbanzo bean","鸡豆"],"id":"ITBP8401CH","title":"鹰嘴豆 · ANNIGERI · 1984-11-04 · 处理 1","source":["https://raw.githubusercontent.com/DSSAT/dssat-csm-data/99c95b340acb9515c2d0a8ab582f5fbbf076f345/Chickpea/ITBP8401.CHX","https://raw.githubusercontent.com/DSSAT/dssat-csm-data/99c95b340acb9515c2d0a8ab582f5fbbf076f345/Chickpea/ITBP8401.CHT","https://raw.githubusercontent.com/DSSAT/dssat-csm-data/99c95b340acb9515c2d0a8ab582f5fbbf076f345/Chickpea/ITBP8401.CHA","https://raw.githubusercontent.com/DSSAT/dssat-csm-data/99c95b340acb9515c2d0a8ab582f5fbbf076f345/Weather/ITHY8401.WTH","https://raw.githubusercontent.com/DSSAT/dssat-csm-data/99c95b340acb9515c2d0a8ab582f5fbbf076f345/Weather/ITHY8501.WTH"],"note":"DSSAT ITBP8401CH，地块 ITBP0001，气象站 ITHY。以播种日为第 0 天。地上干重不含根，荚干重含籽粒。有 1 次荚干重缺测。","days":[{"day":0,"tmin":19.5,"tmax":28.5,"rad":15},{"day":1,"tmin":19.5,"tmax":28.2,"rad":18.8},{"day":2,"tmin":18.1,"tmax":29.5,"rad":19.1},{"day":3,"tmin":16,"tmax":30,"rad":20.1},{"day":4,"tmin":12.5,"tmax":30,"rad":20.1},{"day":5,"tmin":12.5,"tmax":29,"rad":19.7},{"day":6,"tmin":12.5,"tmax":30,"rad":19.3},{"day":7,"tmin":13.4,"tmax":29.9,"rad":16.4},{"day":8,"tmin":13.2,"tmax":29,"rad":14.3},{"day":9,"tmin":18.6,"tmax":27.7,"rad":11.6},{"day":10,"tmin":14,"tmax":27.5,"rad":21},{"day":11,"tmin":13.8,"tmax":28.6,"rad":13.6},{"day":12,"tmin":13.5,"tmax":28,"rad":18.2},{"day":13,"tmin":16.4,"tmax":29.2,"rad":17.3},{"day":14,"tmin":13.7,"tmax":29.2,"rad":16.9},{"day":15,"tmin":11.6,"tmax":28.8,"rad":18.6},{"day":16,"tmin":11.1,"tmax":28.5,"rad":17.8},{"day":17,"tmin":11,"tmax":27.8,"rad":18},{"day":18,"tmin":10.9,"tmax":27.2,"rad":18.2},{"day":19,"tmin":11,"tmax":27.6,"rad":17.9},{"day":20,"tmin":10.7,"tmax":27,"rad":17.4},{"day":21,"tmin":10.2,"tmax":26.8,"rad":18},{"day":22,"tmin":9.4,"tmax":26.2,"rad":17.5},{"day":23,"tmin":9.5,"tmax":26,"rad":17.7},{"day":24,"tmin":9.4,"tmax":26,"rad":17.3},{"day":25,"tmin":8.5,"tmax":26.5,"rad":17.7},{"day":26,"tmin":8.5,"tmax":26.5,"rad":15.5},{"day":27,"tmin":10.5,"tmax":24.8,"rad":14.1},{"day":28,"tmin":20.5,"tmax":28.4,"rad":12.1},{"day":29,"tmin":18.8,"tmax":28.9,"rad":8.6},{"day":30,"tmin":21,"tmax":27.5,"rad":12.9},{"day":31,"tmin":19,"tmax":30,"rad":15.5},{"day":32,"tmin":16.4,"tmax":31,"rad":16.7},{"day":33,"tmin":15.8,"tmax":30.6,"rad":16.5},{"day":34,"tmin":15.5,"tmax":30.4,"rad":16.3},{"day":35,"tmin":14.5,"tmax":30.1,"rad":16},{"day":36,"tmin":13.9,"tmax":29.2,"rad":17},{"day":37,"tmin":11.8,"tmax":29.2,"rad":17},{"day":38,"tmin":11,"tmax":29.9,"rad":17},{"day":39,"tmin":12.5,"tmax":30.6,"rad":17},{"day":40,"tmin":13.6,"tmax":31.2,"rad":16.5},{"day":41,"tmin":11.5,"tmax":29.8,"rad":17},{"day":42,"tmin":11.6,"tmax":29.6,"rad":17},{"day":43,"tmin":10.5,"tmax":29.5,"rad":16.9},{"day":44,"tmin":11.5,"tmax":29.6,"rad":17},{"day":45,"tmin":10.7,"tmax":29.5,"rad":16.3},{"day":46,"tmin":11,"tmax":29.5,"rad":16.1},{"day":47,"tmin":11,"tmax":28,"rad":16.5},{"day":48,"tmin":10.7,"tmax":27.5,"rad":15.4},{"day":49,"tmin":10.9,"tmax":26.5,"rad":15.8},{"day":50,"tmin":9.6,"tmax":27.1,"rad":14.1},{"day":51,"tmin":8.5,"tmax":27,"rad":16.1},{"day":52,"tmin":11.2,"tmax":28.5,"rad":13.9},{"day":53,"tmin":13.5,"tmax":28.5,"rad":15.9},{"day":54,"tmin":17,"tmax":30,"rad":14.9},{"day":55,"tmin":14.6,"tmax":29.4,"rad":15.5},{"day":56,"tmin":19,"tmax":30.4,"rad":14.6},{"day":57,"tmin":18.3,"tmax":29,"rad":5.8},{"day":58,"tmin":20.2,"tmax":29,"rad":5.8},{"day":59,"tmin":19,"tmax":25.2,"rad":12.9},{"day":60,"tmin":18.5,"tmax":25.2,"rad":16},{"day":61,"tmin":13.4,"tmax":26.6,"rad":16.7},{"day":62,"tmin":14.5,"tmax":28.1,"rad":16.7},{"day":63,"tmin":14.4,"tmax":29.2,"rad":17.2},{"day":64,"tmin":17,"tmax":30.8,"rad":13.8},{"day":65,"tmin":18.5,"tmax":29.4,"rad":14.5},{"day":66,"tmin":18.7,"tmax":30.6,"rad":14.9},{"day":67,"tmin":18.5,"tmax":29.6,"rad":17},{"day":68,"tmin":18,"tmax":28.6,"rad":16.5},{"day":69,"tmin":17,"tmax":28.8,"rad":16.2},{"day":70,"tmin":16,"tmax":28.9,"rad":13.8},{"day":71,"tmin":14.9,"tmax":27.5,"rad":14.6},{"day":72,"tmin":16,"tmax":28.2,"rad":15.2},{"day":73,"tmin":14,"tmax":27.5,"rad":16.9},{"day":74,"tmin":14.5,"tmax":29,"rad":16.5},{"day":75,"tmin":16.3,"tmax":28.5,"rad":15.9},{"day":76,"tmin":15.2,"tmax":29,"rad":16.2},{"day":77,"tmin":17.3,"tmax":30,"rad":15.3},{"day":78,"tmin":18.8,"tmax":29.8,"rad":14.4},{"day":79,"tmin":17.2,"tmax":27.8,"rad":17.5},{"day":80,"tmin":14.7,"tmax":28.5,"rad":17},{"day":81,"tmin":14.6,"tmax":28.6,"rad":17.5},{"day":82,"tmin":14,"tmax":29.4,"rad":17.5},{"day":83,"tmin":15,"tmax":29.9,"rad":17.6},{"day":84,"tmin":17.5,"tmax":30.2,"rad":17.1},{"day":85,"tmin":17.7,"tmax":31,"rad":17.9},{"day":86,"tmin":17.4,"tmax":31.5,"rad":17.2},{"day":87,"tmin":17.5,"tmax":31,"rad":18},{"day":88,"tmin":15.5,"tmax":31,"rad":19},{"day":89,"tmin":15.5,"tmax":31,"rad":18.5},{"day":90,"tmin":19.7,"tmax":31.4,"rad":17.5},{"day":91,"tmin":16.9,"tmax":30.8,"rad":19},{"day":92,"tmin":17.4,"tmax":31.8,"rad":19.1}],"obs":[{"day":22,"lai":0.08,"shoot":8.06,"leaf":5.57,"stem":2.48,"fruit":0},{"day":26,"lai":0.12,"shoot":11.06,"leaf":6.97,"stem":4.09,"fruit":0},{"day":32,"lai":0.4,"shoot":22.81,"leaf":14.37,"stem":8.44,"fruit":0},{"day":38,"lai":0.4,"shoot":44.89,"leaf":28.89,"stem":16.01,"fruit":0},{"day":45,"lai":0.45,"shoot":50.58,"leaf":27.58,"stem":22.99,"fruit":0},{"day":52,"lai":0.72,"shoot":104.4,"leaf":54.6,"stem":46.86,"fruit":2.93},{"day":60,"lai":1,"shoot":202.5,"leaf":61.83,"stem":93.97,"fruit":46.67},{"day":64,"lai":0.92,"shoot":153.4,"leaf":66.9,"stem":52.54,"fruit":33.94},{"day":71,"lai":0.55,"shoot":163.3,"leaf":43.78,"stem":54.87,"fruit":64.6},{"day":78,"lai":0.17,"shoot":211.9,"leaf":41.72,"stem":51.74,"fruit":118.4},{"day":86,"lai":0.11,"shoot":248.1,"leaf":32.98,"stem":57.39,"fruit":157.7},{"day":92,"lai":1,"shoot":269,"leaf":42.15,"stem":39.3,"fruit":null}],"phenology":{"flower":40,"maturity":83}},{"name":"鹰嘴豆","names":["chickpea","Cicer arietinum","chick pea","chickpeas","garbanzo bean","鸡豆"],"id":"ITBP8603CH","title":"鹰嘴豆 · JG 74 · 1986-10-30 · 处理 1","source":["https://raw.githubusercontent.com/DSSAT/dssat-csm-data/99c95b340acb9515c2d0a8ab582f5fbbf076f345/Chickpea/ITBP8603.CHX","https://raw.githubusercontent.com/DSSAT/dssat-csm-data/99c95b340acb9515c2d0a8ab582f5fbbf076f345/Chickpea/ITBP8603.CHT","https://raw.githubusercontent.com/DSSAT/dssat-csm-data/99c95b340acb9515c2d0a8ab582f5fbbf076f345/Chickpea/ITBP8603.CHA","https://raw.githubusercontent.com/DSSAT/dssat-csm-data/99c95b340acb9515c2d0a8ab582f5fbbf076f345/Weather/ITHY8601.WTH","https://raw.githubusercontent.com/DSSAT/dssat-csm-data/99c95b340acb9515c2d0a8ab582f5fbbf076f345/Weather/ITHY8701.WTH"],"note":"DSSAT ITBP8603CH，地块 ITBP0001，气象站 ITHY。以播种日为第 0 天。地上干重不含根，荚干重含籽粒。第 95 天叶、茎、荚之和比地上干重高 202.5 g/m²，保留原值。","days":[{"day":0,"tmin":22,"tmax":30.5,"rad":16.5},{"day":1,"tmin":22.5,"tmax":28,"rad":8.1},{"day":2,"tmin":17.5,"tmax":27,"rad":7.5},{"day":3,"tmin":20.6,"tmax":30.5,"rad":16.7},{"day":4,"tmin":21.5,"tmax":31,"rad":15.2},{"day":5,"tmin":22.4,"tmax":29.2,"rad":12.2},{"day":6,"tmin":22.5,"tmax":29,"rad":12.5},{"day":7,"tmin":21.5,"tmax":29,"rad":12.1},{"day":8,"tmin":19.5,"tmax":29,"rad":13.8},{"day":9,"tmin":20.5,"tmax":29,"rad":7.7},{"day":10,"tmin":19.5,"tmax":30,"rad":17.4},{"day":11,"tmin":18,"tmax":30.2,"rad":18.3},{"day":12,"tmin":18.6,"tmax":32.1,"rad":18.7},{"day":13,"tmin":21.5,"tmax":32.5,"rad":17.3},{"day":14,"tmin":20,"tmax":32.8,"rad":15.4},{"day":15,"tmin":18,"tmax":31.2,"rad":16.5},{"day":16,"tmin":17.1,"tmax":31.2,"rad":17.7},{"day":17,"tmin":15.6,"tmax":31,"rad":18.3},{"day":18,"tmin":15.7,"tmax":31.5,"rad":18.4},{"day":19,"tmin":16.4,"tmax":31.7,"rad":18.3},{"day":20,"tmin":15.2,"tmax":31.1,"rad":17.9},{"day":21,"tmin":15.5,"tmax":29.6,"rad":18.2},{"day":22,"tmin":14.2,"tmax":28.5,"rad":18},{"day":23,"tmin":13.5,"tmax":29.2,"rad":17.7},{"day":24,"tmin":13,"tmax":29.2,"rad":18.3},{"day":25,"tmin":10.9,"tmax":28.9,"rad":18.5},{"day":26,"tmin":12.2,"tmax":28.5,"rad":18.3},{"day":27,"tmin":13.5,"tmax":28,"rad":17.1},{"day":28,"tmin":13.5,"tmax":28,"rad":16.9},{"day":29,"tmin":12.5,"tmax":29,"rad":17.2},{"day":30,"tmin":15.2,"tmax":29,"rad":17.5},{"day":31,"tmin":19,"tmax":29,"rad":13.9},{"day":32,"tmin":12.8,"tmax":28,"rad":16.9},{"day":33,"tmin":11,"tmax":28.5,"rad":17.2},{"day":34,"tmin":10.2,"tmax":28.1,"rad":16.2},{"day":35,"tmin":10,"tmax":27.8,"rad":17.4},{"day":36,"tmin":11,"tmax":28.7,"rad":17.4},{"day":37,"tmin":10.5,"tmax":29,"rad":17},{"day":38,"tmin":11,"tmax":28.3,"rad":16.8},{"day":39,"tmin":11.6,"tmax":27.5,"rad":16.3},{"day":40,"tmin":15.7,"tmax":29,"rad":15.5},{"day":41,"tmin":18,"tmax":29.5,"rad":13.6},{"day":42,"tmin":20.5,"tmax":29.7,"rad":14.7},{"day":43,"tmin":21.2,"tmax":31,"rad":13.6},{"day":44,"tmin":20,"tmax":29.2,"rad":8.6},{"day":45,"tmin":18.5,"tmax":30.3,"rad":13.8},{"day":46,"tmin":18.5,"tmax":29.5,"rad":13.9},{"day":47,"tmin":19,"tmax":30.2,"rad":15},{"day":48,"tmin":17.2,"tmax":30,"rad":16.8},{"day":49,"tmin":13,"tmax":30,"rad":18.3},{"day":50,"tmin":15.5,"tmax":29.2,"rad":18.3},{"day":51,"tmin":16.5,"tmax":29,"rad":17.7},{"day":52,"tmin":15.2,"tmax":29,"rad":17.5},{"day":53,"tmin":14.2,"tmax":29,"rad":16.5},{"day":54,"tmin":15.6,"tmax":28.5,"rad":17.4},{"day":55,"tmin":18.5,"tmax":28.9,"rad":17.1},{"day":56,"tmin":19,"tmax":29.5,"rad":16.4},{"day":57,"tmin":19,"tmax":26.7,"rad":12.5},{"day":58,"tmin":18.5,"tmax":25.5,"rad":9.9},{"day":59,"tmin":15.2,"tmax":25,"rad":10},{"day":60,"tmin":14.5,"tmax":26,"rad":17.2},{"day":61,"tmin":11.8,"tmax":26.3,"rad":16.5},{"day":62,"tmin":12.5,"tmax":26,"rad":13.9},{"day":63,"tmin":9.5,"tmax":27,"rad":17.1},{"day":64,"tmin":9.5,"tmax":27,"rad":18.5},{"day":65,"tmin":9.2,"tmax":26.8,"rad":18.2},{"day":66,"tmin":11.4,"tmax":27,"rad":17.9},{"day":67,"tmin":11.3,"tmax":26.5,"rad":18.1},{"day":68,"tmin":11.6,"tmax":27.7,"rad":17.9},{"day":69,"tmin":15.5,"tmax":27,"rad":17},{"day":70,"tmin":15.5,"tmax":28,"rad":18.5},{"day":71,"tmin":18,"tmax":28.9,"rad":17.5},{"day":72,"tmin":19.5,"tmax":29,"rad":14.1},{"day":73,"tmin":19.9,"tmax":28.5,"rad":11.2},{"day":74,"tmin":17.7,"tmax":28.8,"rad":16.1},{"day":75,"tmin":21,"tmax":29.2,"rad":15.2},{"day":76,"tmin":19,"tmax":28,"rad":14.3},{"day":77,"tmin":18.5,"tmax":29,"rad":16.4},{"day":78,"tmin":17.5,"tmax":28.8,"rad":18.5},{"day":79,"tmin":16.3,"tmax":28.2,"rad":17.7},{"day":80,"tmin":14.9,"tmax":29.4,"rad":18.8},{"day":81,"tmin":15.7,"tmax":29,"rad":17.3},{"day":82,"tmin":16,"tmax":29,"rad":18},{"day":83,"tmin":16.5,"tmax":28,"rad":17.5},{"day":84,"tmin":18.5,"tmax":28.5,"rad":13.2},{"day":85,"tmin":18.4,"tmax":29.5,"rad":12.3},{"day":86,"tmin":15.5,"tmax":30.5,"rad":16.5},{"day":87,"tmin":15.1,"tmax":29.3,"rad":16.9},{"day":88,"tmin":13.3,"tmax":29.7,"rad":18.1},{"day":89,"tmin":10,"tmax":29.6,"rad":19.8},{"day":90,"tmin":12.5,"tmax":29,"rad":19.1},{"day":91,"tmin":11.5,"tmax":29.4,"rad":19.2},{"day":92,"tmin":13,"tmax":31,"rad":19.2},{"day":93,"tmin":13,"tmax":30,"rad":19.1},{"day":94,"tmin":14,"tmax":29.2,"rad":18.7},{"day":95,"tmin":14.5,"tmax":30.5,"rad":17.7},{"day":96,"tmin":14.8,"tmax":29.9,"rad":18.4},{"day":97,"tmin":13.5,"tmax":29.5,"rad":19},{"day":98,"tmin":13.2,"tmax":29.3,"rad":18.7},{"day":99,"tmin":14.5,"tmax":28.8,"rad":18.6},{"day":100,"tmin":12.5,"tmax":28,"rad":19}],"obs":[{"day":26,"lai":0.21,"shoot":17.64,"leaf":12.27,"stem":5.37,"fruit":0},{"day":34,"lai":0.29,"shoot":32.16,"leaf":17.53,"stem":14.63,"fruit":0},{"day":41,"lai":0.56,"shoot":51.39,"leaf":28.15,"stem":23.24,"fruit":0},{"day":48,"lai":1.17,"shoot":110.8,"leaf":59.64,"stem":51.13,"fruit":0},{"day":54,"lai":1.39,"shoot":125.2,"leaf":64.41,"stem":60.75,"fruit":0},{"day":69,"lai":3.12,"shoot":290.3,"leaf":155.8,"stem":127.7,"fruit":6.88},{"day":74,"lai":3.39,"shoot":304.8,"leaf":142.8,"stem":129.7,"fruit":32.33},{"day":83,"lai":1.43,"shoot":441.3,"leaf":144.3,"stem":145.7,"fruit":151.3},{"day":95,"lai":3.39,"shoot":398.3,"leaf":119.7,"stem":167.9,"fruit":313.2}],"phenology":{"flower":50,"maturity":100}},{"name":"鹰嘴豆","names":["chickpea","Cicer arietinum","chick pea","chickpeas","garbanzo bean","鸡豆"],"id":"ITBW9205CH","title":"鹰嘴豆 · ICCV 88202 · 1992-11-03 · 处理 1","source":["https://raw.githubusercontent.com/DSSAT/dssat-csm-data/99c95b340acb9515c2d0a8ab582f5fbbf076f345/Chickpea/ITBW9205.CHX","https://raw.githubusercontent.com/DSSAT/dssat-csm-data/99c95b340acb9515c2d0a8ab582f5fbbf076f345/Chickpea/ITBW9205.CHT","https://raw.githubusercontent.com/DSSAT/dssat-csm-data/99c95b340acb9515c2d0a8ab582f5fbbf076f345/Chickpea/ITBW9205.CHA","https://raw.githubusercontent.com/DSSAT/dssat-csm-data/99c95b340acb9515c2d0a8ab582f5fbbf076f345/Weather/ITHY9201.WTH","https://raw.githubusercontent.com/DSSAT/dssat-csm-data/99c95b340acb9515c2d0a8ab582f5fbbf076f345/Weather/ITHY9301.WTH"],"note":"DSSAT ITBW9205CH，地块 ITBW0001，气象站 ITHY。以播种日为第 0 天。地上干重不含根，荚干重含籽粒。T 文件标题作 ITBW9205PN，与 X、A 及文件名不符。处理 1 的末次籽粒、地上部和荚干重及最大叶面积指数与 A 文件一致。第 90 天因叶面积指数、叶干重、茎干重缺测未纳入。","days":[{"day":0,"tmin":17,"tmax":31.5,"rad":17},{"day":1,"tmin":16.2,"tmax":31.5,"rad":19.5},{"day":2,"tmin":16,"tmax":30.5,"rad":19.5},{"day":3,"tmin":16,"tmax":31,"rad":19.4},{"day":4,"tmin":15.5,"tmax":30.5,"rad":19.9},{"day":5,"tmin":21.5,"tmax":30,"rad":17.5},{"day":6,"tmin":22,"tmax":29.5,"rad":16},{"day":7,"tmin":22,"tmax":30.5,"rad":15.7},{"day":8,"tmin":19.5,"tmax":30,"rad":15.4},{"day":9,"tmin":14.5,"tmax":30,"rad":18.5},{"day":10,"tmin":18.5,"tmax":28.5,"rad":16.8},{"day":11,"tmin":16.5,"tmax":29.5,"rad":16.2},{"day":12,"tmin":20.2,"tmax":29,"rad":15.1},{"day":13,"tmin":20.6,"tmax":28,"rad":11.8},{"day":14,"tmin":19,"tmax":23,"rad":4.6},{"day":15,"tmin":20,"tmax":21,"rad":2.9},{"day":16,"tmin":21,"tmax":23.5,"rad":5.1},{"day":17,"tmin":20.5,"tmax":25,"rad":6.9},{"day":18,"tmin":20.5,"tmax":27.5,"rad":13.7},{"day":19,"tmin":21,"tmax":28,"rad":12.1},{"day":20,"tmin":20,"tmax":29.5,"rad":16.8},{"day":21,"tmin":18.5,"tmax":30,"rad":18.5},{"day":22,"tmin":19.5,"tmax":30,"rad":16.2},{"day":23,"tmin":16,"tmax":28.5,"rad":15.8},{"day":24,"tmin":12.5,"tmax":28,"rad":18.2},{"day":25,"tmin":16,"tmax":27,"rad":18.5},{"day":26,"tmin":14,"tmax":28,"rad":16.1},{"day":27,"tmin":13,"tmax":28,"rad":17.8},{"day":28,"tmin":12.5,"tmax":27.5,"rad":18.3},{"day":29,"tmin":13,"tmax":27.5,"rad":17.6},{"day":30,"tmin":13.5,"tmax":27,"rad":17.6},{"day":31,"tmin":12.5,"tmax":27.5,"rad":17.3},{"day":32,"tmin":15,"tmax":26.5,"rad":17.5},{"day":33,"tmin":12.6,"tmax":26.5,"rad":15.9},{"day":34,"tmin":11.5,"tmax":27,"rad":17.2},{"day":35,"tmin":10.5,"tmax":26.5,"rad":17.2},{"day":36,"tmin":11.5,"tmax":27,"rad":17.5},{"day":37,"tmin":12,"tmax":27,"rad":17.7},{"day":38,"tmin":11.5,"tmax":26,"rad":16.5},{"day":39,"tmin":11.5,"tmax":27,"rad":17.1},{"day":40,"tmin":12,"tmax":27,"rad":16.8},{"day":41,"tmin":11,"tmax":26.5,"rad":16.8},{"day":42,"tmin":13.2,"tmax":27,"rad":16.7},{"day":43,"tmin":13,"tmax":27,"rad":16},{"day":44,"tmin":13.5,"tmax":26,"rad":15.2},{"day":45,"tmin":12,"tmax":26.5,"rad":16.4},{"day":46,"tmin":12,"tmax":27,"rad":16.9},{"day":47,"tmin":13.5,"tmax":26.5,"rad":17.4},{"day":48,"tmin":13,"tmax":26,"rad":16.8},{"day":49,"tmin":11.5,"tmax":27,"rad":16.8},{"day":50,"tmin":11,"tmax":27,"rad":17},{"day":51,"tmin":9.5,"tmax":27.5,"rad":17.7},{"day":52,"tmin":8.5,"tmax":26.5,"rad":18.4},{"day":53,"tmin":9,"tmax":26.2,"rad":18.1},{"day":54,"tmin":9,"tmax":27,"rad":18.2},{"day":55,"tmin":9.5,"tmax":27,"rad":17.8},{"day":56,"tmin":10.5,"tmax":27.5,"rad":17.4},{"day":57,"tmin":12,"tmax":27,"rad":17.6},{"day":58,"tmin":12,"tmax":27,"rad":17.4},{"day":59,"tmin":11.2,"tmax":28,"rad":17.2},{"day":60,"tmin":10.5,"tmax":29,"rad":17.6},{"day":61,"tmin":12.5,"tmax":29.5,"rad":17.7},{"day":62,"tmin":12,"tmax":29,"rad":15.7},{"day":63,"tmin":13,"tmax":30,"rad":18},{"day":64,"tmin":12,"tmax":29.5,"rad":14.5},{"day":65,"tmin":13.5,"tmax":31,"rad":16.6},{"day":66,"tmin":13.5,"tmax":31,"rad":17.6},{"day":67,"tmin":12.5,"tmax":32.5,"rad":18.1},{"day":68,"tmin":12.5,"tmax":29.5,"rad":17.3},{"day":69,"tmin":13,"tmax":30,"rad":17.1},{"day":70,"tmin":14,"tmax":30.5,"rad":16.8},{"day":71,"tmin":12,"tmax":31,"rad":17.5},{"day":72,"tmin":12,"tmax":30.5,"rad":17.5},{"day":73,"tmin":12,"tmax":30,"rad":17.5},{"day":74,"tmin":15,"tmax":31,"rad":12.4},{"day":75,"tmin":14,"tmax":28.5,"rad":15},{"day":76,"tmin":14.5,"tmax":30,"rad":18},{"day":77,"tmin":14,"tmax":31,"rad":18.6},{"day":78,"tmin":12.5,"tmax":31,"rad":18.8}],"obs":[{"day":22,"lai":0.21,"shoot":15.86,"leaf":10.14,"stem":5.72,"fruit":0},{"day":34,"lai":0.56,"shoot":60.19,"leaf":39.01,"stem":21.17,"fruit":0},{"day":42,"lai":1.13,"shoot":129.8,"leaf":73.83,"stem":56.01,"fruit":0},{"day":48,"lai":1.31,"shoot":185.1,"leaf":97.53,"stem":83.84,"fruit":3.72},{"day":63,"lai":1.49,"shoot":336.6,"leaf":135,"stem":92.96,"fruit":108.6},{"day":71,"lai":0.76,"shoot":345.3,"leaf":89.67,"stem":79.69,"fruit":176},{"day":78,"lai":0.42,"shoot":365.5,"leaf":54.91,"stem":78.17,"fruit":232.4}],"phenology":{"flower":36,"maturity":78}},{"name":"鹰嘴豆","names":["chickpea","Cicer arietinum","chick pea","chickpeas","garbanzo bean","鸡豆"],"id":"ITBW9306CH","title":"鹰嘴豆 · ICCV 88202 · 1993-11-11 · 处理 1","source":["https://raw.githubusercontent.com/DSSAT/dssat-csm-data/99c95b340acb9515c2d0a8ab582f5fbbf076f345/Chickpea/ITBW9306.CHX","https://raw.githubusercontent.com/DSSAT/dssat-csm-data/99c95b340acb9515c2d0a8ab582f5fbbf076f345/Chickpea/ITBW9306.CHT","https://raw.githubusercontent.com/DSSAT/dssat-csm-data/99c95b340acb9515c2d0a8ab582f5fbbf076f345/Chickpea/ITBW9306.CHA","https://raw.githubusercontent.com/DSSAT/dssat-csm-data/99c95b340acb9515c2d0a8ab582f5fbbf076f345/Weather/ITHY9301.WTH","https://raw.githubusercontent.com/DSSAT/dssat-csm-data/99c95b340acb9515c2d0a8ab582f5fbbf076f345/Weather/ITHY9401.WTH"],"note":"DSSAT ITBW9306CH，地块 ITBW0001，气象站 ITHY。以播种日为第 0 天。地上干重不含根，荚干重含籽粒。第 92 天因茎干重缺测未纳入。","days":[{"day":0,"tmin":20.5,"tmax":28.5,"rad":16.8},{"day":1,"tmin":19.5,"tmax":27.5,"rad":12.4},{"day":2,"tmin":18,"tmax":28.5,"rad":17.5},{"day":3,"tmin":14.5,"tmax":29,"rad":15.1},{"day":4,"tmin":14,"tmax":29,"rad":19},{"day":5,"tmin":17,"tmax":29,"rad":18.2},{"day":6,"tmin":17,"tmax":30,"rad":18.1},{"day":7,"tmin":15.5,"tmax":31,"rad":18.4},{"day":8,"tmin":15.5,"tmax":31,"rad":18.5},{"day":9,"tmin":18,"tmax":30,"rad":17.8},{"day":10,"tmin":17,"tmax":29.5,"rad":17.3},{"day":11,"tmin":16,"tmax":29.5,"rad":15.9},{"day":12,"tmin":14.5,"tmax":29.5,"rad":16.4},{"day":13,"tmin":12,"tmax":29,"rad":17.5},{"day":14,"tmin":10.5,"tmax":29,"rad":18.9},{"day":15,"tmin":10,"tmax":28.5,"rad":19},{"day":16,"tmin":9,"tmax":28,"rad":17.5},{"day":17,"tmin":9.5,"tmax":28,"rad":19.9},{"day":18,"tmin":9,"tmax":27.8,"rad":19.5},{"day":19,"tmin":11,"tmax":28.5,"rad":18.8},{"day":20,"tmin":10.5,"tmax":28,"rad":18.8},{"day":21,"tmin":10,"tmax":28,"rad":16.2},{"day":22,"tmin":11.5,"tmax":27.5,"rad":17.8},{"day":23,"tmin":10.2,"tmax":26.8,"rad":14},{"day":24,"tmin":15.5,"tmax":28,"rad":13.6},{"day":25,"tmin":17,"tmax":19,"rad":3.8},{"day":26,"tmin":19.5,"tmax":22.5,"rad":5.5},{"day":27,"tmin":17.5,"tmax":26,"rad":11},{"day":28,"tmin":15,"tmax":28,"rad":16.5},{"day":29,"tmin":13.5,"tmax":29,"rad":17.5},{"day":30,"tmin":14.5,"tmax":28,"rad":16.6},{"day":31,"tmin":12.5,"tmax":28,"rad":17.4},{"day":32,"tmin":12,"tmax":28,"rad":17.7},{"day":33,"tmin":9.5,"tmax":27,"rad":18.1},{"day":34,"tmin":8,"tmax":25.5,"rad":18.8},{"day":35,"tmin":9.5,"tmax":26,"rad":18.5},{"day":36,"tmin":10.5,"tmax":25.5,"rad":17},{"day":37,"tmin":9.5,"tmax":26,"rad":18.4},{"day":38,"tmin":10.5,"tmax":26,"rad":17.1},{"day":39,"tmin":8.5,"tmax":22,"rad":8.2},{"day":40,"tmin":8.5,"tmax":25.5,"rad":14.8},{"day":41,"tmin":7.5,"tmax":26.5,"rad":18.2},{"day":42,"tmin":10,"tmax":26.5,"rad":18.1},{"day":43,"tmin":11,"tmax":26,"rad":17.4},{"day":44,"tmin":12.5,"tmax":26,"rad":16.4},{"day":45,"tmin":10,"tmax":25.5,"rad":16.7},{"day":46,"tmin":10,"tmax":25.5,"rad":16},{"day":47,"tmin":11,"tmax":27,"rad":14.4},{"day":48,"tmin":16.5,"tmax":25.5,"rad":13.1},{"day":49,"tmin":13,"tmax":26,"rad":14.1},{"day":50,"tmin":12,"tmax":28,"rad":16.7},{"day":51,"tmin":13.5,"tmax":28,"rad":16.1},{"day":52,"tmin":13,"tmax":27,"rad":15.2},{"day":53,"tmin":12,"tmax":27.5,"rad":16.2},{"day":54,"tmin":11.5,"tmax":28.5,"rad":16.8},{"day":55,"tmin":12.5,"tmax":29,"rad":16},{"day":56,"tmin":12.5,"tmax":29,"rad":16.3},{"day":57,"tmin":12,"tmax":27.5,"rad":16},{"day":58,"tmin":12.5,"tmax":28,"rad":17.1},{"day":59,"tmin":12.2,"tmax":28.4,"rad":17.1},{"day":60,"tmin":12.4,"tmax":27,"rad":14.2},{"day":61,"tmin":13,"tmax":27.5,"rad":15.4},{"day":62,"tmin":13.6,"tmax":26.7,"rad":16.9},{"day":63,"tmin":17.5,"tmax":28,"rad":16.6},{"day":64,"tmin":17,"tmax":29,"rad":13.9},{"day":65,"tmin":17.4,"tmax":29.6,"rad":16.3},{"day":66,"tmin":14.5,"tmax":28,"rad":9.1},{"day":67,"tmin":13,"tmax":25.8,"rad":13.4},{"day":68,"tmin":18.2,"tmax":28,"rad":15.8},{"day":69,"tmin":19.2,"tmax":29.6,"rad":14.7},{"day":70,"tmin":19.5,"tmax":28.2,"rad":14.9},{"day":71,"tmin":18,"tmax":28.2,"rad":14.9},{"day":72,"tmin":15,"tmax":27.3,"rad":18},{"day":73,"tmin":14.2,"tmax":28.2,"rad":17.4},{"day":74,"tmin":15.5,"tmax":29.2,"rad":18.9},{"day":75,"tmin":15,"tmax":29,"rad":18.2},{"day":76,"tmin":14.5,"tmax":29.6,"rad":17.4},{"day":77,"tmin":13.5,"tmax":30,"rad":19},{"day":78,"tmin":13.4,"tmax":30.6,"rad":19.4},{"day":79,"tmin":13,"tmax":30.6,"rad":19.5},{"day":80,"tmin":14.3,"tmax":31,"rad":19.9},{"day":81,"tmin":14,"tmax":31.8,"rad":19.4},{"day":82,"tmin":15,"tmax":31,"rad":19},{"day":83,"tmin":18.5,"tmax":32,"rad":17.7},{"day":84,"tmin":16,"tmax":27.5,"rad":18.4},{"day":85,"tmin":18,"tmax":29,"rad":19.2},{"day":86,"tmin":18.5,"tmax":28.5,"rad":16},{"day":87,"tmin":18.5,"tmax":30,"rad":16},{"day":88,"tmin":16.9,"tmax":29.5,"rad":18.6},{"day":89,"tmin":16,"tmax":31,"rad":20},{"day":90,"tmin":17.5,"tmax":31.6,"rad":20}],"obs":[{"day":21,"lai":0.12,"shoot":11.75,"leaf":7.29,"stem":4.45,"fruit":0},{"day":32,"lai":0.41,"shoot":33.59,"leaf":20.21,"stem":13.39,"fruit":0},{"day":43,"lai":0.82,"shoot":89.09,"leaf":49.32,"stem":39.77,"fruit":0},{"day":55,"lai":1.18,"shoot":142.1,"leaf":73.65,"stem":56.18,"fruit":12.29},{"day":67,"lai":1.22,"shoot":265.6,"leaf":75.39,"stem":67.17,"fruit":123.1},{"day":78,"lai":0.47,"shoot":320,"leaf":47.66,"stem":69.27,"fruit":203.1},{"day":90,"lai":0,"shoot":335.1,"leaf":0,"stem":77.03,"fruit":258}],"phenology":{"flower":41,"maturity":75}}];window.designStyle=weaveStyle+"\n"+"body:has(#plan:not([hidden])) header [data-export]{display:none}\n.wv .pl-config,.wv .pl-meta,.wv .pl-axis,.wv .pl-find{display:flex;align-items:center;justify-content:space-between;gap:12px}\n.wv .pl-config{align-items:baseline;flex-wrap:wrap;padding-top:5px}.pl-config .wv-opt{flex:1 1 240px}.pl-config .wv-opt[open]{flex-basis:100%}\n.wv .pl-save button{font-size:13px;background:transparent;border:0;padding:5px 8px;color:#337259}.wv .pl-save button:hover{background:#eaf1e9}\n.wv .pl-meta{color:#587668;font-size:13px;margin:14px 0 12px;flex-wrap:wrap}.wv .pl-meta b{font:600 17px/1.6 \"Segoe UI\",\"Microsoft YaHei\",sans-serif;color:#153f30}\n.wv .pl-board{display:grid;grid-template-columns:1fr 1.14fr;background:white;overflow:hidden;border:1px solid #dfe6de;border-radius:18px;font-variant-numeric:tabular-nums}\n.wv .pl-order{background:linear-gradient(130deg,#11392f,#18533e);color:white;padding:23px 28px;display:flex;flex-direction:column;justify-content:center}\n.wv .pl-axis{font-size:16px;margin-bottom:12px}.wv .pl-axis span,.wv .pl-small{font-size:12px;color:#bdd7c8;letter-spacing:.3px}\n.wv .pl-pick{border-top:1px solid #ffffff25;display:grid;align-items:center;gap:11px;grid-template-columns:82px minmax(3em,auto) 1fr;padding:9px 0}\n.wv .pl-pick b{font:500 29px/1.25 Georgia,serif;color:#fff}.wv .pl-pick strong,.wv .pl-order .pl-axis strong{color:#fff}.wv .pl-pick strong{font-size:16px;overflow-wrap:anywhere}\n.wv .pl-pick div{color:#bfdac9;font-size:12px}.wv .pl-pick span{color:#d5e7db;text-align:right;font-size:13px;white-space:nowrap}.wv .pl-small{margin-top:12px}\n.wv .pl-metric{padding:22px 30px;display:flex;flex-direction:column;justify-content:center}\n.wv .pl-metric .pl-axis span{color:#698074}.wv .pl-bar{display:grid;grid-template-columns:85px 1fr 66px;gap:10px;align-items:center;padding:4px 0;font-size:13px;color:#547060}\n.wv .pl-bar strong{text-align:right;font-size:15px;font-weight:500;color:#355a48}\n.wv .pl-bar i,.wv .pl-bar i b{display:block;height:8px;border-radius:6px;background:#f2f4ef}.wv .pl-bar i b{background:#afc8ba}\n.wv .pl-bar:nth-child(2){color:#155740;font-weight:600}.wv .pl-bar:nth-child(2) i b{background:#207555}.wv .pl-bar:nth-child(2) strong{font-weight:650;color:#155740}\n.wv .pl-comment,.wv .pl-find{font-size:13px;color:#506c5d;line-height:1.8}.wv .pl-comment{margin-top:14px;padding-top:10px;border-top:1px solid var(--border)}\n.wv .pl-find{justify-content:flex-start;padding:15px 7px 17px}.wv .pl-find b{color:#885c2b;white-space:nowrap}\n.wv #plStatus{color:#83591e;padding:8px 0}.wv #plStatus:empty{display:none}.wv button:disabled{opacity:.52;cursor:wait}\n.wv .wv-buttons #plTrial,.wv .wv-buttons #plPlant{max-width:185px;text-overflow:ellipsis}\n.wv .wv-buttons #plBudget{max-width:95px}\n@media(max-width:930px){.wv .pl-order,.wv .pl-metric{padding:19px}.wv .pl-pick{grid-template-columns:68px auto 1fr;gap:8px}.wv .pl-pick span{font-size:12px}}\n@media(max-width:760px){.wv .pl-board{grid-template-columns:1fr}.wv .pl-axis{flex-wrap:wrap;gap:4px}.wv .pl-meta{gap:3px;margin:10px 0}.wv .pl-config{gap:1px}.wv .pl-save{gap:2px}.wv .pl-save button{padding:4px 6px;font-size:12px}.wv .pl-find{display:block}.wv .pl-find b{margin-right:9px}.wv .pl-pick{padding:7px 0}.wv .pl-pick span{white-space:normal;overflow-wrap:anywhere}.wv .pl-pick b{font-size:25px}.wv .pl-bar{grid-template-columns:71px 1fr 54px}.wv .pl-order,.wv .pl-metric{padding:16px}.wv .wv-buttons #plTrial{max-width:148px}.wv .wv-buttons #plPlant{max-width:112px}.wv .wv-buttons #plBudget{max-width:90px}.wv .pl-axis span,.wv .pl-small{font-size:11px}}\n@media print{.wv .pl-board{break-inside:avoid;print-color-adjust:exact}.wv .pl-order{print-color-adjust:exact}.wv .wv-table tr{break-inside:avoid}}\r\n";window.designSummary=[
  {
    "name": "大豆",
    "initial": true,
    "tag": "K1",
    "train": "UFGA7802SB",
    "id": "UFGA8101SB",
    "budget": 1,
    "picks": [
      [
        80,
        "fruit"
      ]
    ],
    "days": [
      13,
      19,
      27,
      31,
      33,
      35,
      38,
      42,
      46,
      48,
      52,
      56,
      60,
      68,
      69,
      74,
      75,
      80,
      82
    ],
    "holdout": [
      84,
      89,
      90,
      94,
      96,
      97,
      101,
      103,
      110,
      117
    ],
    "models": 24,
    "alerts": 184,
    "covered": 133,
    "rank": 1,
    "effective": 1,
    "rmse": 69.77490864962726,
    "base": 66.04787698953493,
    "random": 64.60796576695587,
    "even": 63.1689015804286,
    "onlyD": 69.87493501198634,
    "onlyP": 63.71806199255899,
    "linear": 78.24359817737576,
    "linBase": 57.136052120099244,
    "linR": 60.303694171668354,
    "linEven": 63.36948756278876,
    "negative": 0,
    "better": 0.03508771929824561,
    "count": 45,
    "exact": true,
    "outside": 18,
    "points": 30
  },
  {
    "name": "大豆",
    "initial": true,
    "tag": "K2",
    "train": "UFGA7802SB",
    "id": "UFGA8101SB",
    "budget": 2,
    "picks": [
      [
        80,
        "fruit"
      ],
      [
        82,
        "stem"
      ]
    ],
    "days": [
      13,
      19,
      27,
      31,
      33,
      35,
      38,
      42,
      46,
      48,
      52,
      56,
      60,
      68,
      69,
      74,
      75,
      80,
      82
    ],
    "holdout": [
      84,
      89,
      90,
      94,
      96,
      97,
      101,
      103,
      110,
      117
    ],
    "models": 24,
    "alerts": 184,
    "covered": 137,
    "rank": 2,
    "effective": 2,
    "rmse": 65.60368151383301,
    "base": 66.04787698953493,
    "random": 63.60458888945379,
    "even": 63.538700855671294,
    "onlyD": 70.51711973681441,
    "onlyP": 65.60368151383302,
    "linear": 67.2010344358054,
    "linBase": 57.136052120099244,
    "linR": 61.55185244036095,
    "linEven": 53.079055656701065,
    "negative": 0,
    "better": 0.3245614035087725,
    "count": 957,
    "exact": true,
    "outside": 18,
    "points": 30
  },
  {
    "name": "大豆",
    "initial": true,
    "tag": "K3",
    "train": "UFGA7802SB",
    "id": "UFGA8101SB",
    "budget": 3,
    "picks": [
      [
        75,
        "leaf"
      ],
      [
        80,
        "fruit"
      ],
      [
        82,
        "stem"
      ]
    ],
    "days": [
      13,
      19,
      27,
      31,
      33,
      35,
      38,
      42,
      46,
      48,
      52,
      56,
      60,
      68,
      69,
      74,
      75,
      80,
      82
    ],
    "holdout": [
      84,
      89,
      90,
      94,
      96,
      97,
      101,
      103,
      110,
      117
    ],
    "models": 24,
    "alerts": 184,
    "covered": 137,
    "rank": 3,
    "effective": 2,
    "rmse": 63.6269797112039,
    "base": 66.04787698953493,
    "random": 62.91449180869458,
    "even": 61.56719678796892,
    "onlyD": 64.55063308621783,
    "onlyP": 64.89074540372084,
    "linear": 71.77774489946731,
    "linBase": 57.136052120099244,
    "linR": 62.31566261735127,
    "linEven": 56.265787595855215,
    "negative": 0,
    "better": 0.410039941902682,
    "count": 12785,
    "exact": true,
    "outside": 18,
    "points": 30
  },
  {
    "name": "大豆",
    "initial": true,
    "tag": "K4",
    "train": "UFGA7802SB",
    "id": "UFGA8101SB",
    "budget": 4,
    "picks": [
      [
        74,
        "fruit"
      ],
      [
        75,
        "leaf"
      ],
      [
        80,
        "fruit"
      ],
      [
        82,
        "stem"
      ]
    ],
    "days": [
      13,
      19,
      27,
      31,
      33,
      35,
      38,
      42,
      46,
      48,
      52,
      56,
      60,
      68,
      69,
      74,
      75,
      80,
      82
    ],
    "holdout": [
      84,
      89,
      90,
      94,
      96,
      97,
      101,
      103,
      110,
      117
    ],
    "models": 24,
    "alerts": 184,
    "covered": 164,
    "rank": 4,
    "effective": 2,
    "rmse": 64.99513437876917,
    "base": 66.04787698953493,
    "random": 62.401162955088225,
    "even": 59.68355574702016,
    "onlyD": 65.79585347994669,
    "onlyP": 64.97112812817994,
    "linear": 75.10653311719871,
    "linBase": 57.136052120099244,
    "linR": 62.881026193048655,
    "linEven": 57.0251282244422,
    "negative": 0,
    "better": 0.254150390625,
    "count": 4096,
    "exact": false,
    "outside": 18,
    "points": 30
  },
  {
    "name": "大豆",
    "initial": true,
    "tag": "K5",
    "train": "UFGA7802SB",
    "id": "UFGA8101SB",
    "budget": 5,
    "picks": [
      [
        38,
        "leaf"
      ],
      [
        74,
        "fruit"
      ],
      [
        75,
        "leaf"
      ],
      [
        80,
        "fruit"
      ],
      [
        82,
        "stem"
      ]
    ],
    "days": [
      13,
      19,
      27,
      31,
      33,
      35,
      38,
      42,
      46,
      48,
      52,
      56,
      60,
      68,
      69,
      74,
      75,
      80,
      82
    ],
    "holdout": [
      84,
      89,
      90,
      94,
      96,
      97,
      101,
      103,
      110,
      117
    ],
    "models": 24,
    "alerts": 184,
    "covered": 168,
    "rank": 5,
    "effective": 3,
    "rmse": 63.06848177103322,
    "base": 66.04787698953493,
    "random": 62.12264323985756,
    "even": 61.683542211314375,
    "onlyD": 62.69653632851079,
    "onlyP": 64.2460555919198,
    "linear": 74.91972565071259,
    "linBase": 57.136052120099244,
    "linR": 63.48563164215973,
    "linEven": 56.671946407402764,
    "negative": 0,
    "better": 0.37060546875,
    "count": 4096,
    "exact": false,
    "outside": 18,
    "points": 30
  },
  {
    "name": "大豆",
    "initial": true,
    "tag": "噪声0.05",
    "train": "UFGA7802SB",
    "id": "UFGA8101SB",
    "budget": 3,
    "picks": [
      [
        75,
        "leaf"
      ],
      [
        80,
        "stem"
      ],
      [
        82,
        "fruit"
      ]
    ],
    "days": [
      13,
      19,
      27,
      31,
      33,
      35,
      38,
      42,
      46,
      48,
      52,
      56,
      60,
      68,
      69,
      74,
      75,
      80,
      82
    ],
    "holdout": [
      84,
      89,
      90,
      94,
      96,
      97,
      101,
      103,
      110,
      117
    ],
    "models": 24,
    "alerts": 248,
    "covered": 215,
    "rank": 3,
    "effective": 3,
    "rmse": 57.87313891479467,
    "base": 66.04787698953493,
    "random": 61.733871560618915,
    "even": 60.389707783698576,
    "onlyD": 56.49693703313476,
    "onlyP": 62.98262731457773,
    "linear": 58.42303960570503,
    "linBase": 57.136052120099244,
    "linR": 63.87691045364828,
    "linEven": 57.49665984360385,
    "negative": 0,
    "better": 0.7075832282230415,
    "count": 12785,
    "exact": true,
    "outside": 18,
    "points": 30
  },
  {
    "name": "大豆",
    "initial": true,
    "tag": "噪声0.2",
    "train": "UFGA7802SB",
    "id": "UFGA8101SB",
    "budget": 3,
    "picks": [
      [
        74,
        "fruit"
      ],
      [
        75,
        "fruit"
      ],
      [
        82,
        "stem"
      ]
    ],
    "days": [
      13,
      19,
      27,
      31,
      33,
      35,
      38,
      42,
      46,
      48,
      52,
      56,
      60,
      68,
      69,
      74,
      75,
      80,
      82
    ],
    "holdout": [
      84,
      89,
      90,
      94,
      96,
      97,
      101,
      103,
      110,
      117
    ],
    "models": 24,
    "alerts": 110,
    "covered": 92,
    "rank": 3,
    "effective": 1,
    "rmse": 67.73638303853677,
    "base": 66.04787698953493,
    "random": 64.75969050324518,
    "even": 63.59821204528597,
    "onlyD": 68.99496713819273,
    "onlyP": 62.042306233307144,
    "linear": 66.36823121470599,
    "linBase": 57.136052120099244,
    "linR": 60.093213209001476,
    "linEven": 55.63680114965497,
    "negative": 0,
    "better": 0.1136194243779368,
    "count": 12785,
    "exact": true,
    "outside": 18,
    "points": 30
  },
  {
    "name": "大豆",
    "initial": true,
    "tag": "参考季排程",
    "train": "UFGA7802SB",
    "id": "UFGA8101SB",
    "budget": 3,
    "picks": [
      [
        42,
        "leaf"
      ],
      [
        75,
        "fruit"
      ],
      [
        82,
        "stem"
      ]
    ],
    "days": [
      13,
      19,
      27,
      31,
      33,
      35,
      38,
      42,
      46,
      48,
      52,
      56,
      60,
      68,
      69,
      74,
      75,
      80,
      82
    ],
    "holdout": [
      84,
      89,
      90,
      94,
      96,
      97,
      101,
      103,
      110,
      117
    ],
    "models": 24,
    "alerts": 175,
    "covered": 158,
    "rank": 3,
    "effective": 1,
    "rmse": 63.55063047662338,
    "base": 66.04787698953493,
    "random": 62.91449180869458,
    "even": 61.56719678796892,
    "onlyD": 64.04447289376851,
    "onlyP": 64.89074540372084,
    "linear": 70.66530148494476,
    "linBase": 57.136052120099244,
    "linR": 62.31566261735127,
    "linEven": 56.265787595855215,
    "negative": 0,
    "better": 0.416107671138626,
    "count": 12785,
    "exact": true,
    "outside": 18,
    "points": 30
  },
  {
    "name": "大豆",
    "initial": false,
    "tag": "K1",
    "train": "UFGA7802SB",
    "id": "UFGA7901SB",
    "budget": 1,
    "picks": [
      [
        78,
        "fruit"
      ]
    ],
    "days": [
      22,
      29,
      36,
      43,
      50,
      57,
      64,
      71,
      78
    ],
    "holdout": [
      85,
      92,
      99,
      106,
      113
    ],
    "models": 24,
    "alerts": 187,
    "covered": 150,
    "rank": 1,
    "effective": 1,
    "rmse": 58.225251143413665,
    "base": 67.5550966439406,
    "random": 66.86489963507174,
    "even": 67.14028586877316,
    "onlyD": 75.73174742804468,
    "onlyP": 66.78169565348881,
    "linear": 64.74700742472041,
    "linBase": 63.64085722110941,
    "linR": 65.66633146761883,
    "linEven": 61.93235041374611,
    "negative": 0,
    "better": 0.962962962962963,
    "count": 20,
    "exact": true,
    "outside": 11,
    "points": 15
  },
  {
    "name": "大豆",
    "initial": false,
    "tag": "K2",
    "train": "UFGA7802SB",
    "id": "UFGA7901SB",
    "budget": 2,
    "picks": [
      [
        71,
        "stem"
      ],
      [
        78,
        "fruit"
      ]
    ],
    "days": [
      22,
      29,
      36,
      43,
      50,
      57,
      64,
      71,
      78
    ],
    "holdout": [
      85,
      92,
      99,
      106,
      113
    ],
    "models": 24,
    "alerts": 187,
    "covered": 150,
    "rank": 2,
    "effective": 1,
    "rmse": 58.37783703639006,
    "base": 67.5550966439406,
    "random": 66.3193789705412,
    "even": 64.39037133068601,
    "onlyD": 62.51915625266709,
    "onlyP": 65.95057149772775,
    "linear": 46.79640041940354,
    "linBase": 63.64085722110941,
    "linR": 65.98423781275339,
    "linEven": 65.68816383323241,
    "negative": 0,
    "better": 0.9475308641975307,
    "count": 177,
    "exact": true,
    "outside": 11,
    "points": 15
  },
  {
    "name": "大豆",
    "initial": false,
    "tag": "K3",
    "train": "UFGA7802SB",
    "id": "UFGA7901SB",
    "budget": 3,
    "picks": [
      [
        64,
        "leaf"
      ],
      [
        71,
        "stem"
      ],
      [
        78,
        "fruit"
      ]
    ],
    "days": [
      22,
      29,
      36,
      43,
      50,
      57,
      64,
      71,
      78
    ],
    "holdout": [
      85,
      92,
      99,
      106,
      113
    ],
    "models": 24,
    "alerts": 187,
    "covered": 150,
    "rank": 3,
    "effective": 1,
    "rmse": 58.054928863410865,
    "base": 67.5550966439406,
    "random": 65.89289690097434,
    "even": 64.14144144078406,
    "onlyD": 61.94239160472386,
    "onlyP": 65.84229034059659,
    "linear": 49.480629102277,
    "linBase": 63.64085722110941,
    "linR": 65.83424089149331,
    "linEven": 61.451117123172686,
    "negative": 0,
    "better": 0.9520502645502635,
    "count": 910,
    "exact": true,
    "outside": 11,
    "points": 15
  },
  {
    "name": "大豆",
    "initial": false,
    "tag": "K4",
    "train": "UFGA7802SB",
    "id": "UFGA7901SB",
    "budget": 4,
    "picks": [
      [
        43,
        "leaf"
      ],
      [
        64,
        "leaf"
      ],
      [
        71,
        "stem"
      ],
      [
        78,
        "fruit"
      ]
    ],
    "days": [
      22,
      29,
      36,
      43,
      50,
      57,
      64,
      71,
      78
    ],
    "holdout": [
      85,
      92,
      99,
      106,
      113
    ],
    "models": 24,
    "alerts": 187,
    "covered": 158,
    "rank": 4,
    "effective": 2,
    "rmse": 57.723998458122864,
    "base": 67.5550966439406,
    "random": 65.56519945690687,
    "even": 63.46160752630603,
    "onlyD": 61.81924678668178,
    "onlyP": 63.31797644221926,
    "linear": 48.89011189169446,
    "linBase": 63.64085722110941,
    "linR": 65.5975688847144,
    "linEven": 61.032957245915746,
    "negative": 0,
    "better": 0.9679232804232681,
    "count": 2996,
    "exact": true,
    "outside": 11,
    "points": 15
  },
  {
    "name": "大豆",
    "initial": false,
    "tag": "K5",
    "train": "UFGA7802SB",
    "id": "UFGA7901SB",
    "budget": 5,
    "picks": [
      [
        43,
        "leaf"
      ],
      [
        57,
        "stem"
      ],
      [
        64,
        "leaf"
      ],
      [
        71,
        "stem"
      ],
      [
        78,
        "fruit"
      ]
    ],
    "days": [
      22,
      29,
      36,
      43,
      50,
      57,
      64,
      71,
      78
    ],
    "holdout": [
      85,
      92,
      99,
      106,
      113
    ],
    "models": 24,
    "alerts": 187,
    "covered": 158,
    "rank": 5,
    "effective": 3,
    "rmse": 57.76997886721506,
    "base": 67.5550966439406,
    "random": 65.3197814539824,
    "even": 62.55350950486778,
    "onlyD": 62.21557549770584,
    "onlyP": 62.65844159767033,
    "linear": 49.12094395123617,
    "linBase": 63.64085722110941,
    "linR": 65.34457169529576,
    "linEven": 60.05836701555672,
    "negative": 0,
    "better": 0.9586089065256699,
    "count": 6552,
    "exact": true,
    "outside": 11,
    "points": 15
  },
  {
    "name": "大豆",
    "initial": false,
    "tag": "噪声0.05",
    "train": "UFGA7802SB",
    "id": "UFGA7901SB",
    "budget": 3,
    "picks": [
      [
        64,
        "leaf"
      ],
      [
        71,
        "stem"
      ],
      [
        78,
        "fruit"
      ]
    ],
    "days": [
      22,
      29,
      36,
      43,
      50,
      57,
      64,
      71,
      78
    ],
    "holdout": [
      85,
      92,
      99,
      106,
      113
    ],
    "models": 24,
    "alerts": 230,
    "covered": 198,
    "rank": 3,
    "effective": 3,
    "rmse": 57.13962519561324,
    "base": 67.5550966439406,
    "random": 65.25684924249246,
    "even": 63.373272813371955,
    "onlyD": 58.06573333045863,
    "onlyP": 63.65887592671091,
    "linear": 52.771709633696226,
    "linBase": 63.64085722110941,
    "linR": 67.57819382282554,
    "linEven": 62.266139261081385,
    "negative": 0,
    "better": 0.9642857142857133,
    "count": 910,
    "exact": true,
    "outside": 11,
    "points": 15
  },
  {
    "name": "大豆",
    "initial": false,
    "tag": "噪声0.2",
    "train": "UFGA7802SB",
    "id": "UFGA7901SB",
    "budget": 3,
    "picks": [
      [
        64,
        "stem"
      ],
      [
        71,
        "fruit"
      ],
      [
        78,
        "fruit"
      ]
    ],
    "days": [
      22,
      29,
      36,
      43,
      50,
      57,
      64,
      71,
      78
    ],
    "holdout": [
      85,
      92,
      99,
      106,
      113
    ],
    "models": 24,
    "alerts": 118,
    "covered": 118,
    "rank": 3,
    "effective": 1,
    "rmse": 66.09238763757308,
    "base": 67.5550966439406,
    "random": 66.67231535444225,
    "even": 64.84630119389314,
    "onlyD": 65.12169882161373,
    "onlyP": 66.89231355125786,
    "linear": 57.26736053739938,
    "linBase": 63.64085722110941,
    "linR": 64.14647109278269,
    "linEven": 60.391076110826845,
    "negative": 0,
    "better": 0.65757275132275,
    "count": 910,
    "exact": true,
    "outside": 11,
    "points": 15
  },
  {
    "name": "大豆",
    "initial": false,
    "tag": "参考季排程",
    "train": "UFGA7802SB",
    "id": "UFGA7901SB",
    "budget": 3,
    "picks": [
      [
        43,
        "leaf"
      ],
      [
        71,
        "stem"
      ],
      [
        78,
        "fruit"
      ]
    ],
    "days": [
      22,
      29,
      36,
      43,
      50,
      57,
      64,
      71,
      78
    ],
    "holdout": [
      85,
      92,
      99,
      106,
      113
    ],
    "models": 24,
    "alerts": 171,
    "covered": 133,
    "rank": 3,
    "effective": 1,
    "rmse": 57.918328830254794,
    "base": 67.5550966439406,
    "random": 65.89289690097434,
    "even": 64.14144144078406,
    "onlyD": 61.94239160472387,
    "onlyP": 65.84229034059659,
    "linear": 47.12128274055176,
    "linBase": 63.64085722110941,
    "linR": 65.83424089149331,
    "linEven": 61.451117123172686,
    "negative": 0,
    "better": 0.9616402116402106,
    "count": 910,
    "exact": true,
    "outside": 11,
    "points": 15
  },
  {
    "name": "大豆",
    "initial": false,
    "tag": "K1",
    "train": "UFGA7802SB",
    "id": "UFGA8401SB",
    "budget": 1,
    "picks": [
      [
        80,
        "fruit"
      ]
    ],
    "days": [
      24,
      31,
      38,
      45,
      52,
      59,
      66,
      73,
      80,
      87
    ],
    "holdout": [
      94,
      101,
      108,
      115,
      122
    ],
    "models": 24,
    "alerts": 186,
    "covered": 118,
    "rank": 1,
    "effective": 1,
    "rmse": 94.77632813698854,
    "base": 85.99871088646148,
    "random": 85.22639311214716,
    "even": 85.12355488164872,
    "onlyD": 92.61720527420059,
    "onlyP": 80.92380093072025,
    "linear": 130.3269312500957,
    "linBase": 76.51445039257024,
    "linR": 77.69385979460596,
    "linEven": 72.94043259775538,
    "negative": 0,
    "better": 0.03333333333333333,
    "count": 24,
    "exact": true,
    "outside": 13,
    "points": 15
  },
  {
    "name": "大豆",
    "initial": false,
    "tag": "K2",
    "train": "UFGA7802SB",
    "id": "UFGA8401SB",
    "budget": 2,
    "picks": [
      [
        80,
        "fruit"
      ],
      [
        87,
        "stem"
      ]
    ],
    "days": [
      24,
      31,
      38,
      45,
      52,
      59,
      66,
      73,
      80,
      87
    ],
    "holdout": [
      94,
      101,
      108,
      115,
      122
    ],
    "models": 24,
    "alerts": 186,
    "covered": 124,
    "rank": 2,
    "effective": 2,
    "rmse": 87.52454710765097,
    "base": 85.99871088646148,
    "random": 84.90005882087746,
    "even": 87.61756095471668,
    "onlyD": 92.7793523903976,
    "onlyP": 87.52454710765097,
    "linear": 88.34167645921981,
    "linBase": 76.51445039257024,
    "linR": 77.47982534177305,
    "linEven": 76.45836172182068,
    "negative": 0,
    "better": 0.24691358024691362,
    "count": 258,
    "exact": true,
    "outside": 13,
    "points": 15
  },
  {
    "name": "大豆",
    "initial": false,
    "tag": "K3",
    "train": "UFGA7802SB",
    "id": "UFGA8401SB",
    "budget": 3,
    "picks": [
      [
        45,
        "leaf"
      ],
      [
        80,
        "fruit"
      ],
      [
        87,
        "stem"
      ]
    ],
    "days": [
      24,
      31,
      38,
      45,
      52,
      59,
      66,
      73,
      80,
      87
    ],
    "holdout": [
      94,
      101,
      108,
      115,
      122
    ],
    "models": 24,
    "alerts": 186,
    "covered": 124,
    "rank": 3,
    "effective": 2,
    "rmse": 82.29385891293609,
    "base": 85.99871088646148,
    "random": 84.76476201393808,
    "even": 87.2834046912173,
    "onlyD": 96.01372969979396,
    "onlyP": 87.9126668903359,
    "linear": 93.10244570625521,
    "linBase": 76.51445039257024,
    "linR": 77.69536983569571,
    "linEven": 73.6550650070187,
    "negative": 0,
    "better": 0.5383487654320964,
    "count": 1636,
    "exact": true,
    "outside": 13,
    "points": 15
  },
  {
    "name": "大豆",
    "initial": false,
    "tag": "K4",
    "train": "UFGA7802SB",
    "id": "UFGA8401SB",
    "budget": 4,
    "picks": [
      [
        45,
        "leaf"
      ],
      [
        73,
        "fruit"
      ],
      [
        80,
        "fruit"
      ],
      [
        87,
        "stem"
      ]
    ],
    "days": [
      24,
      31,
      38,
      45,
      52,
      59,
      66,
      73,
      80,
      87
    ],
    "holdout": [
      94,
      101,
      108,
      115,
      122
    ],
    "models": 24,
    "alerts": 186,
    "covered": 164,
    "rank": 4,
    "effective": 2,
    "rmse": 85.63435346405768,
    "base": 85.99871088646148,
    "random": 84.6971939352852,
    "even": 85.70911112019702,
    "onlyD": 92.97627215071076,
    "onlyP": 85.80202187519656,
    "linear": 103.13533263782323,
    "linBase": 76.51445039257024,
    "linR": 78.33124209492316,
    "linEven": 77.87963265216236,
    "negative": 0,
    "better": 0.35873750734861753,
    "count": 6777,
    "exact": true,
    "outside": 13,
    "points": 15
  },
  {
    "name": "大豆",
    "initial": false,
    "tag": "K5",
    "train": "UFGA7802SB",
    "id": "UFGA8401SB",
    "budget": 5,
    "picks": [
      [
        45,
        "leaf"
      ],
      [
        52,
        "leaf"
      ],
      [
        73,
        "fruit"
      ],
      [
        80,
        "fruit"
      ],
      [
        87,
        "stem"
      ]
    ],
    "days": [
      24,
      31,
      38,
      45,
      52,
      59,
      66,
      73,
      80,
      87
    ],
    "holdout": [
      94,
      101,
      108,
      115,
      122
    ],
    "models": 24,
    "alerts": 186,
    "covered": 164,
    "rank": 5,
    "effective": 3,
    "rmse": 83.91046657226461,
    "base": 85.99871088646148,
    "random": 84.64186587231211,
    "even": 85.68521321656074,
    "onlyD": 93.77873820522439,
    "onlyP": 85.45256473738068,
    "linear": 102.49300709028394,
    "linBase": 76.51445039257024,
    "linR": 79.19290399786846,
    "linEven": 78.85254733218751,
    "negative": 0,
    "better": 0.4223404125025222,
    "count": 19164,
    "exact": true,
    "outside": 13,
    "points": 15
  },
  {
    "name": "大豆",
    "initial": false,
    "tag": "噪声0.05",
    "train": "UFGA7802SB",
    "id": "UFGA8401SB",
    "budget": 3,
    "picks": [
      [
        66,
        "leaf"
      ],
      [
        80,
        "stem"
      ],
      [
        87,
        "fruit"
      ]
    ],
    "days": [
      24,
      31,
      38,
      45,
      52,
      59,
      66,
      73,
      80,
      87
    ],
    "holdout": [
      94,
      101,
      108,
      115,
      122
    ],
    "models": 24,
    "alerts": 219,
    "covered": 203,
    "rank": 3,
    "effective": 3,
    "rmse": 88.25017502392137,
    "base": 85.99871088646148,
    "random": 85.01226280015752,
    "even": 88.79434476044642,
    "onlyD": 93.21509265617598,
    "onlyP": 85.77529086024751,
    "linear": 99.13868351981223,
    "linBase": 76.51445039257024,
    "linR": 79.05566878430918,
    "linEven": 76.21171346011506,
    "negative": 0,
    "better": 0.25015432098765467,
    "count": 1636,
    "exact": true,
    "outside": 13,
    "points": 15
  },
  {
    "name": "大豆",
    "initial": false,
    "tag": "噪声0.2",
    "train": "UFGA7802SB",
    "id": "UFGA8401SB",
    "budget": 3,
    "picks": [
      [
        73,
        "fruit"
      ],
      [
        80,
        "fruit"
      ],
      [
        87,
        "stem"
      ]
    ],
    "days": [
      24,
      31,
      38,
      45,
      52,
      59,
      66,
      73,
      80,
      87
    ],
    "holdout": [
      94,
      101,
      108,
      115,
      122
    ],
    "models": 24,
    "alerts": 145,
    "covered": 97,
    "rank": 3,
    "effective": 1,
    "rmse": 90.10601192703524,
    "base": 85.99871088646148,
    "random": 85.22060210458145,
    "even": 86.22680013530194,
    "onlyD": 87.93507745654166,
    "onlyP": 87.5178348009349,
    "linear": 92.8101460799235,
    "linBase": 76.51445039257024,
    "linR": 76.33296749951177,
    "linEven": 72.02561802669624,
    "negative": 0,
    "better": 0.08456790123456767,
    "count": 1636,
    "exact": true,
    "outside": 13,
    "points": 15
  },
  {
    "name": "大豆",
    "initial": false,
    "tag": "参考季排程",
    "train": "UFGA7802SB",
    "id": "UFGA8401SB",
    "budget": 3,
    "picks": [
      [
        45,
        "leaf"
      ],
      [
        73,
        "fruit"
      ],
      [
        87,
        "stem"
      ]
    ],
    "days": [
      24,
      31,
      38,
      45,
      52,
      59,
      66,
      73,
      80,
      87
    ],
    "holdout": [
      94,
      101,
      108,
      115,
      122
    ],
    "models": 24,
    "alerts": 170,
    "covered": 152,
    "rank": 3,
    "effective": 1,
    "rmse": 80.33072398158698,
    "base": 85.99871088646148,
    "random": 84.76476201393808,
    "even": 87.2834046912173,
    "onlyD": 87.32855088816268,
    "onlyP": 88.68842146208189,
    "linear": 86.54843153979009,
    "linBase": 76.51445039257024,
    "linR": 77.69536983569571,
    "linEven": 73.6550650070187,
    "negative": 0,
    "better": 0.8276620370370473,
    "count": 1636,
    "exact": true,
    "outside": 13,
    "points": 15
  },
  {
    "name": "大豆",
    "initial": false,
    "tag": "K1",
    "train": "UFGA7802SB",
    "id": "UFGA8501SB",
    "budget": 1,
    "picks": [
      [
        41,
        "leaf"
      ]
    ],
    "days": [
      27,
      41,
      55,
      69,
      83
    ],
    "holdout": [
      97,
      111,
      125
    ],
    "models": 24,
    "alerts": 64,
    "covered": 64,
    "rank": 1,
    "effective": 1,
    "rmse": 65.49776569752483,
    "base": 65.25438703324774,
    "random": 65.17097476405125,
    "even": 65.4340804548502,
    "onlyD": 65.49776569752483,
    "onlyP": 62.569019438657605,
    "linear": 62.13508143385716,
    "linBase": 61.87630260681333,
    "linR": 64.28988627111579,
    "linEven": 65.33419031499524,
    "negative": 0,
    "better": 0.30000000000000004,
    "count": 10,
    "exact": true,
    "outside": 5,
    "points": 6
  },
  {
    "name": "大豆",
    "initial": false,
    "tag": "K2",
    "train": "UFGA7802SB",
    "id": "UFGA8501SB",
    "budget": 2,
    "picks": [
      [
        41,
        "leaf"
      ],
      [
        83,
        "stem"
      ]
    ],
    "days": [
      27,
      41,
      55,
      69,
      83
    ],
    "holdout": [
      97,
      111,
      125
    ],
    "models": 24,
    "alerts": 64,
    "covered": 64,
    "rank": 2,
    "effective": 1,
    "rmse": 63.04342754201437,
    "base": 65.25438703324774,
    "random": 65.05717947840469,
    "even": 62.98890165721676,
    "onlyD": 63.04342754201437,
    "onlyP": 62.90953136564887,
    "linear": 62.824852633343795,
    "linBase": 61.87630260681333,
    "linR": 64.30208742448663,
    "linEven": 62.71909682917425,
    "negative": 0,
    "better": 0.8500000000000004,
    "count": 40,
    "exact": true,
    "outside": 5,
    "points": 6
  },
  {
    "name": "大豆",
    "initial": false,
    "tag": "K3",
    "train": "UFGA7802SB",
    "id": "UFGA8501SB",
    "budget": 3,
    "picks": [
      [
        41,
        "leaf"
      ],
      [
        55,
        "leaf"
      ],
      [
        83,
        "stem"
      ]
    ],
    "days": [
      27,
      41,
      55,
      69,
      83
    ],
    "holdout": [
      97,
      111,
      125
    ],
    "models": 24,
    "alerts": 64,
    "covered": 64,
    "rank": 3,
    "effective": 2,
    "rmse": 63.15876678104744,
    "base": 65.25438703324774,
    "random": 64.88672620253257,
    "even": 63.3138163064108,
    "onlyD": 63.15876678104744,
    "onlyP": 63.202398749218766,
    "linear": 63.272911214736375,
    "linBase": 61.87630260681333,
    "linR": 63.69464734485106,
    "linEven": 60.68530271676243,
    "negative": 0,
    "better": 0.7999999999999992,
    "count": 80,
    "exact": true,
    "outside": 5,
    "points": 6
  },
  {
    "name": "大豆",
    "initial": false,
    "tag": "K4",
    "train": "UFGA7802SB",
    "id": "UFGA8501SB",
    "budget": 4,
    "picks": [
      [
        41,
        "leaf"
      ],
      [
        55,
        "leaf"
      ],
      [
        69,
        "stem"
      ],
      [
        83,
        "stem"
      ]
    ],
    "days": [
      27,
      41,
      55,
      69,
      83
    ],
    "holdout": [
      97,
      111,
      125
    ],
    "models": 24,
    "alerts": 64,
    "covered": 64,
    "rank": 4,
    "effective": 2,
    "rmse": 64.24304740681369,
    "base": 65.25438703324774,
    "random": 64.62809643378012,
    "even": 64.18392052194885,
    "onlyD": 64.24304740681369,
    "onlyP": 63.278076806453896,
    "linear": 63.45650452726527,
    "linBase": 61.87630260681333,
    "linR": 63.060809475581955,
    "linEven": 62.05716904208581,
    "negative": 0,
    "better": 0.36250000000000016,
    "count": 80,
    "exact": true,
    "outside": 5,
    "points": 6
  },
  {
    "name": "大豆",
    "initial": false,
    "tag": "K5",
    "train": "UFGA7802SB",
    "id": "UFGA8501SB",
    "budget": 5,
    "picks": [
      [
        27,
        "leaf"
      ],
      [
        41,
        "leaf"
      ],
      [
        55,
        "leaf"
      ],
      [
        69,
        "stem"
      ],
      [
        83,
        "stem"
      ]
    ],
    "days": [
      27,
      41,
      55,
      69,
      83
    ],
    "holdout": [
      97,
      111,
      125
    ],
    "models": 24,
    "alerts": 64,
    "covered": 64,
    "rank": 5,
    "effective": 2,
    "rmse": 64.22610791969457,
    "base": 65.25438703324774,
    "random": 64.29254013311865,
    "even": 64.29254013311865,
    "onlyD": 64.22610791969457,
    "onlyP": 63.264481739877716,
    "linear": 63.48462819808687,
    "linBase": 61.87630260681333,
    "linR": 62.4869135808925,
    "linEven": 62.4869135808925,
    "negative": 0,
    "better": 0.34375,
    "count": 32,
    "exact": true,
    "outside": 5,
    "points": 6
  },
  {
    "name": "大豆",
    "initial": false,
    "tag": "噪声0.05",
    "train": "UFGA7802SB",
    "id": "UFGA8501SB",
    "budget": 3,
    "picks": [
      [
        55,
        "leaf"
      ],
      [
        69,
        "stem"
      ],
      [
        83,
        "stem"
      ]
    ],
    "days": [
      27,
      41,
      55,
      69,
      83
    ],
    "holdout": [
      97,
      111,
      125
    ],
    "models": 24,
    "alerts": 159,
    "covered": 141,
    "rank": 3,
    "effective": 2,
    "rmse": 63.566387854102786,
    "base": 65.25438703324774,
    "random": 64.93023087400539,
    "even": 62.86183838174653,
    "onlyD": 62.269265964683726,
    "onlyP": 62.00702927789923,
    "linear": 63.68489951958559,
    "linBase": 61.87630260681333,
    "linR": 65.14824629799494,
    "linEven": 61.238869500430035,
    "negative": 0,
    "better": 0.6249999999999998,
    "count": 80,
    "exact": true,
    "outside": 5,
    "points": 6
  },
  {
    "name": "大豆",
    "initial": false,
    "tag": "噪声0.2",
    "train": "UFGA7802SB",
    "id": "UFGA8501SB",
    "budget": 3,
    "picks": [
      [
        41,
        "leaf"
      ],
      [
        55,
        "leaf"
      ],
      [
        83,
        "stem"
      ]
    ],
    "days": [
      27,
      41,
      55,
      69,
      83
    ],
    "holdout": [
      97,
      111,
      125
    ],
    "models": 24,
    "alerts": 0,
    "covered": 0,
    "rank": 3,
    "effective": 1,
    "rmse": 64.35178479219086,
    "base": 65.25438703324774,
    "random": 65.0445903714685,
    "even": 64.39836924479081,
    "onlyD": 65.50558408928786,
    "onlyP": 64.31374408986576,
    "linear": 61.918047686370414,
    "linBase": 61.87630260681333,
    "linR": 62.49463035480344,
    "linEven": 60.87736405895055,
    "negative": 0,
    "better": 0.7749999999999992,
    "count": 80,
    "exact": true,
    "outside": 5,
    "points": 6
  },
  {
    "name": "大豆",
    "initial": false,
    "tag": "参考季排程",
    "train": "UFGA7802SB",
    "id": "UFGA8501SB",
    "budget": 3,
    "picks": [
      [
        41,
        "leaf"
      ],
      [
        55,
        "leaf"
      ],
      [
        83,
        "stem"
      ]
    ],
    "days": [
      27,
      41,
      55,
      69,
      83
    ],
    "holdout": [
      97,
      111,
      125
    ],
    "models": 24,
    "alerts": 64,
    "covered": 64,
    "rank": 3,
    "effective": 2,
    "rmse": 63.15876678104744,
    "base": 65.25438703324774,
    "random": 64.88672620253257,
    "even": 63.3138163064108,
    "onlyD": 63.05106371053404,
    "onlyP": 63.202398749218766,
    "linear": 63.272911214736375,
    "linBase": 61.87630260681333,
    "linR": 63.69464734485106,
    "linEven": 60.68530271676243,
    "negative": 0,
    "better": 0.7999999999999992,
    "count": 80,
    "exact": true,
    "outside": 5,
    "points": 6
  },
  {
    "name": "大豆",
    "initial": false,
    "tag": "K1",
    "train": "UFGA7802SB",
    "id": "CLMO8501SB",
    "budget": 1,
    "picks": [
      [
        56,
        "leaf"
      ]
    ],
    "days": [
      28,
      35,
      42,
      49,
      56,
      63,
      70,
      77,
      85
    ],
    "holdout": [
      91,
      98,
      107,
      112,
      119
    ],
    "models": 24,
    "alerts": 74,
    "covered": 36,
    "rank": 1,
    "effective": 1,
    "rmse": 188.97366143006684,
    "base": 189.04761448892447,
    "random": 188.9941167182208,
    "even": 189.49302796709085,
    "onlyD": 188.97366143006684,
    "onlyP": 186.26559903708102,
    "linear": 201.35735796530105,
    "linBase": 192.16674645349684,
    "linR": 196.48126686686498,
    "linEven": 203.74948777001094,
    "negative": 0,
    "better": 0.6851851851851851,
    "count": 22,
    "exact": true,
    "outside": 13,
    "points": 15
  },
  {
    "name": "大豆",
    "initial": false,
    "tag": "K2",
    "train": "UFGA7802SB",
    "id": "CLMO8501SB",
    "budget": 2,
    "picks": [
      [
        56,
        "leaf"
      ],
      [
        85,
        "stem"
      ]
    ],
    "days": [
      28,
      35,
      42,
      49,
      56,
      63,
      70,
      77,
      85
    ],
    "holdout": [
      91,
      98,
      107,
      112,
      119
    ],
    "models": 24,
    "alerts": 74,
    "covered": 42,
    "rank": 2,
    "effective": 1,
    "rmse": 188.80130579382504,
    "base": 189.04761448892447,
    "random": 188.90779535923122,
    "even": 188.14646140185653,
    "onlyD": 189.20063338605777,
    "onlyP": 187.2727134148412,
    "linear": 207.04771005383952,
    "linBase": 192.16674645349684,
    "linR": 198.46761943397203,
    "linEven": 192.01446116232665,
    "negative": 0,
    "better": 0.6450617283950627,
    "count": 214,
    "exact": true,
    "outside": 13,
    "points": 15
  },
  {
    "name": "大豆",
    "initial": false,
    "tag": "K3",
    "train": "UFGA7802SB",
    "id": "CLMO8501SB",
    "budget": 3,
    "picks": [
      [
        49,
        "leaf"
      ],
      [
        56,
        "leaf"
      ],
      [
        85,
        "stem"
      ]
    ],
    "days": [
      28,
      35,
      42,
      49,
      56,
      63,
      70,
      77,
      85
    ],
    "holdout": [
      91,
      98,
      107,
      112,
      119
    ],
    "models": 24,
    "alerts": 74,
    "covered": 50,
    "rank": 3,
    "effective": 1,
    "rmse": 189.05445879507417,
    "base": 189.04761448892447,
    "random": 188.80741105084377,
    "even": 188.51553884309823,
    "onlyD": 189.05445879507417,
    "onlyP": 186.5712998433209,
    "linear": 209.95564726387846,
    "linBase": 192.16674645349684,
    "linR": 199.15043160929991,
    "linEven": 197.71937749523445,
    "negative": 0,
    "better": 0.4076829805996444,
    "count": 1208,
    "exact": true,
    "outside": 13,
    "points": 15
  },
  {
    "name": "大豆",
    "initial": false,
    "tag": "K4",
    "train": "UFGA7802SB",
    "id": "CLMO8501SB",
    "budget": 4,
    "picks": [
      [
        49,
        "leaf"
      ],
      [
        56,
        "leaf"
      ],
      [
        77,
        "stem"
      ],
      [
        85,
        "stem"
      ]
    ],
    "days": [
      28,
      35,
      42,
      49,
      56,
      63,
      70,
      77,
      85
    ],
    "holdout": [
      91,
      98,
      107,
      112,
      119
    ],
    "models": 24,
    "alerts": 74,
    "covered": 50,
    "rank": 4,
    "effective": 1,
    "rmse": 190.25877161103418,
    "base": 189.04761448892447,
    "random": 188.7044385287205,
    "even": 188.1965951276773,
    "onlyD": 190.25877161103418,
    "onlyP": 187.02762496146875,
    "linear": 213.9255456324655,
    "linBase": 192.16674645349684,
    "linR": 199.13769627160576,
    "linEven": 196.34614847905775,
    "negative": 0,
    "better": 0.2126200274348389,
    "count": 4361,
    "exact": true,
    "outside": 13,
    "points": 15
  },
  {
    "name": "大豆",
    "initial": false,
    "tag": "K5",
    "train": "UFGA7802SB",
    "id": "CLMO8501SB",
    "budget": 5,
    "picks": [
      [
        49,
        "leaf"
      ],
      [
        56,
        "leaf"
      ],
      [
        70,
        "leaf"
      ],
      [
        77,
        "stem"
      ],
      [
        85,
        "stem"
      ]
    ],
    "days": [
      28,
      35,
      42,
      49,
      56,
      63,
      70,
      77,
      85
    ],
    "holdout": [
      91,
      98,
      107,
      112,
      119
    ],
    "models": 24,
    "alerts": 74,
    "covered": 50,
    "rank": 5,
    "effective": 2,
    "rmse": 189.2505287158216,
    "base": 189.04761448892447,
    "random": 188.60556425706753,
    "even": 188.51195993640437,
    "onlyD": 190.81134787323887,
    "onlyP": 187.19949212965977,
    "linear": 202.16754773121426,
    "linBase": 192.16674645349684,
    "linR": 198.7772332578692,
    "linEven": 198.15255101447383,
    "negative": 0,
    "better": 0.37850284146581054,
    "count": 10442,
    "exact": true,
    "outside": 13,
    "points": 15
  },
  {
    "name": "大豆",
    "initial": false,
    "tag": "噪声0.05",
    "train": "UFGA7802SB",
    "id": "CLMO8501SB",
    "budget": 3,
    "picks": [
      [
        63,
        "leaf"
      ],
      [
        77,
        "leaf"
      ],
      [
        85,
        "stem"
      ]
    ],
    "days": [
      28,
      35,
      42,
      49,
      56,
      63,
      70,
      77,
      85
    ],
    "holdout": [
      91,
      98,
      107,
      112,
      119
    ],
    "models": 24,
    "alerts": 185,
    "covered": 135,
    "rank": 3,
    "effective": 2,
    "rmse": 186.2505851303055,
    "base": 189.04761448892447,
    "random": 188.73371340571168,
    "even": 188.37943742726887,
    "onlyD": 188.0249920379416,
    "onlyP": 186.25617515794238,
    "linear": 185.44021455632955,
    "linBase": 192.16674645349684,
    "linR": 200.15493347099653,
    "linEven": 198.2427794951582,
    "negative": 0,
    "better": 0.8140432098765457,
    "count": 1208,
    "exact": true,
    "outside": 13,
    "points": 15
  },
  {
    "name": "大豆",
    "initial": false,
    "tag": "噪声0.2",
    "train": "UFGA7802SB",
    "id": "CLMO8501SB",
    "budget": 3,
    "picks": [
      [
        49,
        "stem"
      ],
      [
        56,
        "leaf"
      ],
      [
        85,
        "stem"
      ]
    ],
    "days": [
      28,
      35,
      42,
      49,
      56,
      63,
      70,
      77,
      85
    ],
    "holdout": [
      91,
      98,
      107,
      112,
      119
    ],
    "models": 24,
    "alerts": 0,
    "covered": 0,
    "rank": 3,
    "effective": 1,
    "rmse": 188.60622156476975,
    "base": 189.04761448892447,
    "random": 188.88987585808377,
    "even": 188.845162088971,
    "onlyD": 188.67506378254816,
    "onlyP": 187.69438702688774,
    "linear": 200.96136405544814,
    "linBase": 192.16674645349684,
    "linR": 196.76439477716048,
    "linEven": 195.65143322866183,
    "negative": 0,
    "better": 0.7621252204585546,
    "count": 1208,
    "exact": true,
    "outside": 13,
    "points": 15
  },
  {
    "name": "大豆",
    "initial": false,
    "tag": "参考季排程",
    "train": "UFGA7802SB",
    "id": "CLMO8501SB",
    "budget": 3,
    "picks": [
      [
        49,
        "leaf"
      ],
      [
        77,
        "fruit"
      ],
      [
        85,
        "stem"
      ]
    ],
    "days": [
      28,
      35,
      42,
      49,
      56,
      63,
      70,
      77,
      85
    ],
    "holdout": [
      91,
      98,
      107,
      112,
      119
    ],
    "models": 24,
    "alerts": 159,
    "covered": 108,
    "rank": 3,
    "effective": 1,
    "rmse": 189.35062252865922,
    "base": 189.04761448892447,
    "random": 188.80741105084377,
    "even": 188.51553884309823,
    "onlyD": 189.02673966592866,
    "onlyP": 187.71708036906833,
    "linear": 211.3123199423006,
    "linBase": 192.16674645349684,
    "linR": 199.15043160929991,
    "linEven": 197.71937749523445,
    "negative": 0,
    "better": 0.334545855379187,
    "count": 1208,
    "exact": true,
    "outside": 13,
    "points": 15
  },
  {
    "name": "大豆",
    "initial": false,
    "tag": "K1",
    "train": "UFGA7802SB",
    "id": "IUAM8801SB",
    "budget": 1,
    "picks": [
      [
        49,
        "leaf"
      ]
    ],
    "days": [
      35,
      49,
      63,
      77
    ],
    "holdout": [
      91,
      105,
      118
    ],
    "models": 24,
    "alerts": 91,
    "covered": 20,
    "rank": 1,
    "effective": 1,
    "rmse": 34.05535542399663,
    "base": 36.00338516768899,
    "random": 35.50494321289121,
    "even": 35.01630553044825,
    "onlyD": 39.27236622827346,
    "onlyP": 36.27936652735402,
    "linear": 51.72546488327127,
    "linBase": 53.764884145365144,
    "linR": 53.37601512437281,
    "linEven": 54.43312600304327,
    "negative": 0,
    "better": 0.75,
    "count": 12,
    "exact": true,
    "outside": 1,
    "points": 9
  },
  {
    "name": "大豆",
    "initial": false,
    "tag": "K2",
    "train": "UFGA7802SB",
    "id": "IUAM8801SB",
    "budget": 2,
    "picks": [
      [
        49,
        "leaf"
      ],
      [
        77,
        "stem"
      ]
    ],
    "days": [
      35,
      49,
      63,
      77
    ],
    "holdout": [
      91,
      105,
      118
    ],
    "models": 24,
    "alerts": 91,
    "covered": 20,
    "rank": 2,
    "effective": 1,
    "rmse": 32.255505608925844,
    "base": 36.00338516768899,
    "random": 35.155421955248734,
    "even": 35.85702958030254,
    "onlyD": 38.34987603169788,
    "onlyP": 30.99985555724875,
    "linear": 49.74619237459348,
    "linBase": 53.764884145365144,
    "linR": 52.884804103362534,
    "linEven": 51.54743288548532,
    "negative": 0,
    "better": 0.9629629629629619,
    "count": 54,
    "exact": true,
    "outside": 1,
    "points": 9
  },
  {
    "name": "大豆",
    "initial": false,
    "tag": "K3",
    "train": "UFGA7802SB",
    "id": "IUAM8801SB",
    "budget": 3,
    "picks": [
      [
        49,
        "leaf"
      ],
      [
        63,
        "leaf"
      ],
      [
        77,
        "stem"
      ]
    ],
    "days": [
      35,
      49,
      63,
      77
    ],
    "holdout": [
      91,
      105,
      118
    ],
    "models": 24,
    "alerts": 91,
    "covered": 20,
    "rank": 3,
    "effective": 1,
    "rmse": 29.92520634587393,
    "base": 36.00338516768899,
    "random": 34.90638935486915,
    "even": 35.22663826122922,
    "onlyD": 38.380896942869505,
    "onlyP": 29.92520634587393,
    "linear": 53.68139988325819,
    "linBase": 53.764884145365144,
    "linR": 52.47447705047954,
    "linEven": 52.04274210514358,
    "negative": 0,
    "better": 0.9814814814814831,
    "count": 108,
    "exact": true,
    "outside": 1,
    "points": 9
  },
  {
    "name": "大豆",
    "initial": false,
    "tag": "K4",
    "train": "UFGA7802SB",
    "id": "IUAM8801SB",
    "budget": 4,
    "picks": [
      [
        35,
        "leaf"
      ],
      [
        49,
        "leaf"
      ],
      [
        63,
        "leaf"
      ],
      [
        77,
        "stem"
      ]
    ],
    "days": [
      35,
      49,
      63,
      77
    ],
    "holdout": [
      91,
      105,
      118
    ],
    "models": 24,
    "alerts": 91,
    "covered": 24,
    "rank": 4,
    "effective": 2,
    "rmse": 29.798152233744908,
    "base": 36.00338516768899,
    "random": 34.73043097350023,
    "even": 34.73043097350023,
    "onlyD": 38.22410929325251,
    "onlyP": 29.51126331208685,
    "linear": 52.93165194624628,
    "linBase": 53.764884145365144,
    "linR": 52.19928787313755,
    "linEven": 52.19928787313755,
    "negative": 0,
    "better": 0.962962962962965,
    "count": 81,
    "exact": true,
    "outside": 1,
    "points": 9
  },
  {
    "name": "大豆",
    "initial": false,
    "tag": "噪声0.05",
    "train": "UFGA7802SB",
    "id": "IUAM8801SB",
    "budget": 3,
    "picks": [
      [
        49,
        "leaf"
      ],
      [
        63,
        "leaf"
      ],
      [
        77,
        "stem"
      ]
    ],
    "days": [
      35,
      49,
      63,
      77
    ],
    "holdout": [
      91,
      105,
      118
    ],
    "models": 24,
    "alerts": 175,
    "covered": 132,
    "rank": 3,
    "effective": 2,
    "rmse": 24.188118215613688,
    "base": 36.00338516768899,
    "random": 33.776923209851574,
    "even": 34.1651071802512,
    "onlyD": 38.34464044910956,
    "onlyP": 24.188118215613688,
    "linear": 56.11559490514068,
    "linBase": 53.764884145365144,
    "linR": 54.018594579158666,
    "linEven": 52.76224735179667,
    "negative": 0,
    "better": 0.9814814814814831,
    "count": 108,
    "exact": true,
    "outside": 1,
    "points": 9
  },
  {
    "name": "大豆",
    "initial": false,
    "tag": "噪声0.2",
    "train": "UFGA7802SB",
    "id": "IUAM8801SB",
    "budget": 3,
    "picks": [
      [
        49,
        "stem"
      ],
      [
        63,
        "leaf"
      ],
      [
        77,
        "leaf"
      ]
    ],
    "days": [
      35,
      49,
      63,
      77
    ],
    "holdout": [
      91,
      105,
      118
    ],
    "models": 24,
    "alerts": 74,
    "covered": 0,
    "rank": 3,
    "effective": 1,
    "rmse": 34.454357072433545,
    "base": 36.00338516768899,
    "random": 35.76364637427522,
    "even": 35.98957475893163,
    "onlyD": 38.358083682507,
    "onlyP": 35.068985360216665,
    "linear": 52.62861180771254,
    "linBase": 53.764884145365144,
    "linR": 51.32775122419341,
    "linEven": 51.847395491436416,
    "negative": 0,
    "better": 0.731481481481482,
    "count": 108,
    "exact": true,
    "outside": 1,
    "points": 9
  },
  {
    "name": "大豆",
    "initial": false,
    "tag": "参考季排程",
    "train": "UFGA7802SB",
    "id": "IUAM8801SB",
    "budget": 3,
    "picks": [
      [
        49,
        "leaf"
      ],
      [
        63,
        "stem"
      ],
      [
        77,
        "fruit"
      ]
    ],
    "days": [
      35,
      49,
      63,
      77
    ],
    "holdout": [
      91,
      105,
      118
    ],
    "models": 24,
    "alerts": 118,
    "covered": 106,
    "rank": 3,
    "effective": 1,
    "rmse": 37.5416619763377,
    "base": 36.00338516768899,
    "random": 34.90638935486915,
    "even": 35.22663826122922,
    "onlyD": 38.53817306606553,
    "onlyP": 29.92520634587393,
    "linear": 50.468909320645174,
    "linBase": 53.764884145365144,
    "linR": 52.47447705047954,
    "linEven": 52.04274210514358,
    "negative": 0,
    "better": 0.23148148148148134,
    "count": 108,
    "exact": true,
    "outside": 1,
    "points": 9
  },
  {
    "name": "大豆",
    "initial": false,
    "tag": "K1",
    "train": "UFGA7802SB",
    "id": "OHWO8801SB",
    "budget": 1,
    "picks": [
      [
        106,
        "stem"
      ]
    ],
    "days": [
      50,
      57,
      65,
      71,
      78,
      85,
      92,
      99,
      106
    ],
    "holdout": [
      113,
      120,
      128,
      134,
      141
    ],
    "models": 24,
    "alerts": 185,
    "covered": 18,
    "rank": 1,
    "effective": 1,
    "rmse": 176.4776630649131,
    "base": 191.04692991460408,
    "random": 186.72458831420383,
    "even": 188.48289860938644,
    "onlyD": 154.43326285058754,
    "onlyP": 186.6801903657022,
    "linear": 210.14407283517383,
    "linBase": 210.7719879270135,
    "linR": 211.3812680027706,
    "linEven": 211.54388559134472,
    "negative": 0,
    "better": 0.8518518518518514,
    "count": 27,
    "exact": true,
    "outside": 11,
    "points": 15
  },
  {
    "name": "大豆",
    "initial": false,
    "tag": "K2",
    "train": "UFGA7802SB",
    "id": "OHWO8801SB",
    "budget": 2,
    "picks": [
      [
        99,
        "leaf"
      ],
      [
        106,
        "stem"
      ]
    ],
    "days": [
      50,
      57,
      65,
      71,
      78,
      85,
      92,
      99,
      106
    ],
    "holdout": [
      113,
      120,
      128,
      134,
      141
    ],
    "models": 24,
    "alerts": 185,
    "covered": 18,
    "rank": 2,
    "effective": 1,
    "rmse": 177.32039221416989,
    "base": 191.04692991460408,
    "random": 182.8906849589312,
    "even": 172.16150395315418,
    "onlyD": 154.4310032697474,
    "onlyP": 165.49488020990412,
    "linear": 204.30259018071052,
    "linBase": 210.7719879270135,
    "linR": 210.61351697271152,
    "linEven": 210.89435008610224,
    "negative": 0,
    "better": 0.7283950617283977,
    "count": 324,
    "exact": true,
    "outside": 11,
    "points": 15
  },
  {
    "name": "大豆",
    "initial": false,
    "tag": "K3",
    "train": "UFGA7802SB",
    "id": "OHWO8801SB",
    "budget": 3,
    "picks": [
      [
        92,
        "stem"
      ],
      [
        99,
        "leaf"
      ],
      [
        106,
        "stem"
      ]
    ],
    "days": [
      50,
      57,
      65,
      71,
      78,
      85,
      92,
      99,
      106
    ],
    "holdout": [
      113,
      120,
      128,
      134,
      141
    ],
    "models": 24,
    "alerts": 185,
    "covered": 28,
    "rank": 3,
    "effective": 2,
    "rmse": 172.22961499955787,
    "base": 191.04692991460408,
    "random": 179.49186475058278,
    "even": 170.88372247243387,
    "onlyD": 154.43156659663165,
    "onlyP": 165.01587631812154,
    "linear": 204.54050494492805,
    "linBase": 210.7719879270135,
    "linR": 209.34803173791911,
    "linEven": 208.42722439116247,
    "negative": 0,
    "better": 0.7037037037036855,
    "count": 2268,
    "exact": true,
    "outside": 11,
    "points": 15
  },
  {
    "name": "大豆",
    "initial": false,
    "tag": "K4",
    "train": "UFGA7802SB",
    "id": "OHWO8801SB",
    "budget": 4,
    "picks": [
      [
        65,
        "leaf"
      ],
      [
        92,
        "stem"
      ],
      [
        99,
        "leaf"
      ],
      [
        106,
        "stem"
      ]
    ],
    "days": [
      50,
      57,
      65,
      71,
      78,
      85,
      92,
      99,
      106
    ],
    "holdout": [
      113,
      120,
      128,
      134,
      141
    ],
    "models": 24,
    "alerts": 185,
    "covered": 28,
    "rank": 4,
    "effective": 2,
    "rmse": 172.34857880770286,
    "base": 191.04692991460408,
    "random": 176.48193997870212,
    "even": 169.0482470057771,
    "onlyD": 154.43204145147385,
    "onlyP": 165.48378748039917,
    "linear": 204.63823083677244,
    "linBase": 210.7719879270135,
    "linR": 207.98411452133394,
    "linEven": 206.58048434510852,
    "negative": 0,
    "better": 0.6018028610621025,
    "count": 10206,
    "exact": true,
    "outside": 11,
    "points": 15
  },
  {
    "name": "大豆",
    "initial": false,
    "tag": "K5",
    "train": "UFGA7802SB",
    "id": "OHWO8801SB",
    "budget": 5,
    "picks": [
      [
        65,
        "leaf"
      ],
      [
        85,
        "stem"
      ],
      [
        92,
        "stem"
      ],
      [
        99,
        "leaf"
      ],
      [
        106,
        "stem"
      ]
    ],
    "days": [
      50,
      57,
      65,
      71,
      78,
      85,
      92,
      99,
      106
    ],
    "holdout": [
      113,
      120,
      128,
      134,
      141
    ],
    "models": 24,
    "alerts": 185,
    "covered": 28,
    "rank": 5,
    "effective": 2,
    "rmse": 166.48659910597263,
    "base": 191.04692991460408,
    "random": 173.81938506859444,
    "even": 169.21761894689584,
    "onlyD": 154.43209663412355,
    "onlyP": 165.58144723039234,
    "linear": 204.39776984340858,
    "linBase": 210.7719879270135,
    "linR": 206.68812367979982,
    "linEven": 205.78085297360138,
    "negative": 0,
    "better": 0.6400483375791368,
    "count": 30618,
    "exact": true,
    "outside": 11,
    "points": 15
  },
  {
    "name": "大豆",
    "initial": false,
    "tag": "噪声0.05",
    "train": "UFGA7802SB",
    "id": "OHWO8801SB",
    "budget": 3,
    "picks": [
      [
        92,
        "stem"
      ],
      [
        99,
        "leaf"
      ],
      [
        106,
        "stem"
      ]
    ],
    "days": [
      50,
      57,
      65,
      71,
      78,
      85,
      92,
      99,
      106
    ],
    "holdout": [
      113,
      120,
      128,
      134,
      141
    ],
    "models": 24,
    "alerts": 227,
    "covered": 156,
    "rank": 3,
    "effective": 2,
    "rmse": 164.6142519166427,
    "base": 191.04692991460408,
    "random": 177.43304042470947,
    "even": 168.65556271209638,
    "onlyD": 154.432157786402,
    "onlyP": 164.26015946237405,
    "linear": 202.42910222514382,
    "linBase": 210.7719879270135,
    "linR": 209.66360170975457,
    "linEven": 208.47133381462507,
    "negative": 0,
    "better": 0.8139329805996256,
    "count": 2268,
    "exact": true,
    "outside": 11,
    "points": 15
  },
  {
    "name": "大豆",
    "initial": false,
    "tag": "噪声0.2",
    "train": "UFGA7802SB",
    "id": "OHWO8801SB",
    "budget": 3,
    "picks": [
      [
        92,
        "stem"
      ],
      [
        99,
        "leaf"
      ],
      [
        106,
        "stem"
      ]
    ],
    "days": [
      50,
      57,
      65,
      71,
      78,
      85,
      92,
      99,
      106
    ],
    "holdout": [
      113,
      120,
      128,
      134,
      141
    ],
    "models": 24,
    "alerts": 157,
    "covered": 0,
    "rank": 3,
    "effective": 1,
    "rmse": 182.51632743523402,
    "base": 191.04692991460408,
    "random": 183.44007160707264,
    "even": 175.27658032380253,
    "onlyD": 154.9494924997377,
    "onlyP": 172.06876770604643,
    "linear": 207.00659035193826,
    "linBase": 210.7719879270135,
    "linR": 209.31606787347604,
    "linEven": 208.66320808418885,
    "negative": 0,
    "better": 0.7473544973544778,
    "count": 2268,
    "exact": true,
    "outside": 11,
    "points": 15
  },
  {
    "name": "大豆",
    "initial": false,
    "tag": "参考季排程",
    "train": "UFGA7802SB",
    "id": "OHWO8801SB",
    "budget": 3,
    "picks": [
      [
        71,
        "fruit"
      ],
      [
        99,
        "fruit"
      ],
      [
        106,
        "stem"
      ]
    ],
    "days": [
      50,
      57,
      65,
      71,
      78,
      85,
      92,
      99,
      106
    ],
    "holdout": [
      113,
      120,
      128,
      134,
      141
    ],
    "models": 24,
    "alerts": 146,
    "covered": 145,
    "rank": 3,
    "effective": 2,
    "rmse": 174.0564539628046,
    "base": 191.04692991460408,
    "random": 179.49186475058278,
    "even": 170.88372247243387,
    "onlyD": 191.04692991460408,
    "onlyP": 174.27749778764664,
    "linear": 210.14407283517383,
    "linBase": 210.7719879270135,
    "linR": 209.34803173791911,
    "linEven": 208.42722439116247,
    "negative": 0,
    "better": 0.6781305114638274,
    "count": 2268,
    "exact": true,
    "outside": 11,
    "points": 15
  },
  {
    "name": "鹰嘴豆",
    "initial": true,
    "tag": "K1",
    "train": "ITBP8502CH",
    "id": "ITBP8704CH",
    "budget": 1,
    "picks": [
      [
        62,
        "fruit"
      ]
    ],
    "days": [
      28,
      37,
      43,
      50,
      55,
      62
    ],
    "holdout": [
      70,
      78,
      85,
      92
    ],
    "models": 16,
    "alerts": 26,
    "covered": 26,
    "rank": 1,
    "effective": 0,
    "rmse": 90.9191346521466,
    "base": 96.93713973086332,
    "random": 96.64856605118098,
    "even": 97.17865179734534,
    "onlyD": 90.9191346521466,
    "onlyP": 101.00754709308869,
    "linear": 80.81258271230031,
    "linBase": 108.03186063232866,
    "linR": 108.83897926376177,
    "linEven": 106.19118668070813,
    "negative": 0,
    "better": 0.9444444444444448,
    "count": 18,
    "exact": true,
    "outside": 11,
    "points": 12
  },
  {
    "name": "鹰嘴豆",
    "initial": true,
    "tag": "K2",
    "train": "ITBP8502CH",
    "id": "ITBP8704CH",
    "budget": 2,
    "picks": [
      [
        55,
        "stem"
      ],
      [
        62,
        "fruit"
      ]
    ],
    "days": [
      28,
      37,
      43,
      50,
      55,
      62
    ],
    "holdout": [
      70,
      78,
      85,
      92
    ],
    "models": 16,
    "alerts": 26,
    "covered": 26,
    "rank": 2,
    "effective": 1,
    "rmse": 94.10218089718286,
    "base": 96.93713973086332,
    "random": 96.36364704560316,
    "even": 94.73916134298373,
    "onlyD": 90.91280317775859,
    "onlyP": 103.67514618848364,
    "linear": 80.3592986445497,
    "linBase": 108.03186063232866,
    "linR": 108.90295349677139,
    "linEven": 109.44534584231181,
    "negative": 0,
    "better": 0.7111111111111119,
    "count": 135,
    "exact": true,
    "outside": 11,
    "points": 12
  },
  {
    "name": "鹰嘴豆",
    "initial": true,
    "tag": "K3",
    "train": "ITBP8502CH",
    "id": "ITBP8704CH",
    "budget": 3,
    "picks": [
      [
        50,
        "stem"
      ],
      [
        55,
        "stem"
      ],
      [
        62,
        "fruit"
      ]
    ],
    "days": [
      28,
      37,
      43,
      50,
      55,
      62
    ],
    "holdout": [
      70,
      78,
      85,
      92
    ],
    "models": 16,
    "alerts": 26,
    "covered": 26,
    "rank": 3,
    "effective": 1,
    "rmse": 95.91323645983518,
    "base": 96.93713973086332,
    "random": 96.08352528690075,
    "even": 95.02615615420912,
    "onlyD": 93.21382524811499,
    "onlyP": 105.51318916969979,
    "linear": 80.38961138970758,
    "linBase": 108.03186063232866,
    "linR": 108.46671567744775,
    "linEven": 107.35528724643322,
    "negative": 0,
    "better": 0.4925925925925896,
    "count": 540,
    "exact": true,
    "outside": 11,
    "points": 12
  },
  {
    "name": "鹰嘴豆",
    "initial": true,
    "tag": "K4",
    "train": "ITBP8502CH",
    "id": "ITBP8704CH",
    "budget": 4,
    "picks": [
      [
        43,
        "stem"
      ],
      [
        50,
        "stem"
      ],
      [
        55,
        "stem"
      ],
      [
        62,
        "fruit"
      ]
    ],
    "days": [
      28,
      37,
      43,
      50,
      55,
      62
    ],
    "holdout": [
      70,
      78,
      85,
      92
    ],
    "models": 16,
    "alerts": 26,
    "covered": 26,
    "rank": 4,
    "effective": 1,
    "rmse": 96.73644853904425,
    "base": 96.93713973086332,
    "random": 95.80924304140932,
    "even": 94.9743270129509,
    "onlyD": 94.42918203443097,
    "onlyP": 105.24584106250548,
    "linear": 80.45721461388442,
    "linBase": 108.03186063232866,
    "linR": 107.70396668056254,
    "linEven": 107.69240209297124,
    "negative": 0,
    "better": 0.39506172839506365,
    "count": 1215,
    "exact": true,
    "outside": 11,
    "points": 12
  },
  {
    "name": "鹰嘴豆",
    "initial": true,
    "tag": "K5",
    "train": "ITBP8502CH",
    "id": "ITBP8704CH",
    "budget": 5,
    "picks": [
      [
        37,
        "leaf"
      ],
      [
        43,
        "stem"
      ],
      [
        50,
        "stem"
      ],
      [
        55,
        "stem"
      ],
      [
        62,
        "fruit"
      ]
    ],
    "days": [
      28,
      37,
      43,
      50,
      55,
      62
    ],
    "holdout": [
      70,
      78,
      85,
      92
    ],
    "models": 16,
    "alerts": 26,
    "covered": 26,
    "rank": 5,
    "effective": 1,
    "rmse": 96.37801667058675,
    "base": 96.93713973086332,
    "random": 95.541707586863,
    "even": 94.86037489688084,
    "onlyD": 94.3037319231398,
    "onlyP": 104.66226832921353,
    "linear": 80.56648649388012,
    "linBase": 108.03186063232866,
    "linR": 106.73437140696495,
    "linEven": 107.04498264939645,
    "negative": 0,
    "better": 0.4149519890260595,
    "count": 1458,
    "exact": true,
    "outside": 11,
    "points": 12
  },
  {
    "name": "鹰嘴豆",
    "initial": true,
    "tag": "噪声0.05",
    "train": "ITBP8502CH",
    "id": "ITBP8704CH",
    "budget": 3,
    "picks": [
      [
        50,
        "stem"
      ],
      [
        55,
        "stem"
      ],
      [
        62,
        "stem"
      ]
    ],
    "days": [
      28,
      37,
      43,
      50,
      55,
      62
    ],
    "holdout": [
      70,
      78,
      85,
      92
    ],
    "models": 16,
    "alerts": 46,
    "covered": 21,
    "rank": 3,
    "effective": 1,
    "rmse": 107.4083159670225,
    "base": 96.93713973086332,
    "random": 96.49716271903166,
    "even": 95.30482122750675,
    "onlyD": 97.26972102935919,
    "onlyP": 104.30155024479605,
    "linear": 99.06399725425362,
    "linBase": 108.03186063232866,
    "linR": 108.79251807904913,
    "linEven": 108.49881835600385,
    "negative": 0,
    "better": 0,
    "count": 540,
    "exact": true,
    "outside": 11,
    "points": 12
  },
  {
    "name": "鹰嘴豆",
    "initial": true,
    "tag": "噪声0.2",
    "train": "ITBP8502CH",
    "id": "ITBP8704CH",
    "budget": 3,
    "picks": [
      [
        50,
        "stem"
      ],
      [
        55,
        "stem"
      ],
      [
        62,
        "fruit"
      ]
    ],
    "days": [
      28,
      37,
      43,
      50,
      55,
      62
    ],
    "holdout": [
      70,
      78,
      85,
      92
    ],
    "models": 16,
    "alerts": 16,
    "covered": 16,
    "rank": 3,
    "effective": 1,
    "rmse": 93.84222534938795,
    "base": 96.93713973086332,
    "random": 95.68472372934694,
    "even": 94.90930784193225,
    "onlyD": 92.49245792063596,
    "onlyP": 101.78971184560659,
    "linear": 83.34786270176149,
    "linBase": 108.03186063232866,
    "linR": 107.69486641342033,
    "linEven": 105.35574533615146,
    "negative": 0,
    "better": 0.7592592592592604,
    "count": 540,
    "exact": true,
    "outside": 11,
    "points": 12
  },
  {
    "name": "鹰嘴豆",
    "initial": true,
    "tag": "参考季排程",
    "train": "ITBP8502CH",
    "id": "ITBP8704CH",
    "budget": 3,
    "picks": [
      [
        50,
        "leaf"
      ],
      [
        55,
        "stem"
      ],
      [
        62,
        "stem"
      ]
    ],
    "days": [
      28,
      37,
      43,
      50,
      55,
      62
    ],
    "holdout": [
      70,
      78,
      85,
      92
    ],
    "models": 16,
    "alerts": 16,
    "covered": 0,
    "rank": 3,
    "effective": 1,
    "rmse": 102.44622021410518,
    "base": 96.93713973086332,
    "random": 96.08352528690075,
    "even": 95.02615615420912,
    "onlyD": 92.20519335355014,
    "onlyP": 100.28998432848145,
    "linear": 105.80974522924575,
    "linBase": 108.03186063232866,
    "linR": 108.46671567744775,
    "linEven": 107.35528724643322,
    "negative": 0,
    "better": 0.053703703703703726,
    "count": 540,
    "exact": true,
    "outside": 11,
    "points": 12
  },
  {
    "name": "鹰嘴豆",
    "initial": false,
    "tag": "K1",
    "train": "ITBP8502CH",
    "id": "ITBP8401CH",
    "budget": 1,
    "picks": [
      [
        60,
        "stem"
      ]
    ],
    "days": [
      26,
      32,
      38,
      45,
      52,
      60
    ],
    "holdout": [
      64,
      71,
      78
    ],
    "models": 16,
    "alerts": 0,
    "covered": 0,
    "rank": 1,
    "effective": 1,
    "rmse": 33.03999241659401,
    "base": 30.543463093203556,
    "random": 30.481557743213916,
    "even": 30.570483552812924,
    "onlyD": 27.308720200985846,
    "onlyP": 33.03999241659401,
    "linear": 29.778766259729537,
    "linBase": 27.38180844814124,
    "linR": 27.4972116759888,
    "linEven": 27.630848922469802,
    "negative": 0,
    "better": 0,
    "count": 18,
    "exact": true,
    "outside": 9,
    "points": 9
  },
  {
    "name": "鹰嘴豆",
    "initial": false,
    "tag": "K2",
    "train": "ITBP8502CH",
    "id": "ITBP8401CH",
    "budget": 2,
    "picks": [
      [
        52,
        "stem"
      ],
      [
        60,
        "stem"
      ]
    ],
    "days": [
      26,
      32,
      38,
      45,
      52,
      60
    ],
    "holdout": [
      64,
      71,
      78
    ],
    "models": 16,
    "alerts": 0,
    "covered": 0,
    "rank": 2,
    "effective": 1,
    "rmse": 33.03630089018199,
    "base": 30.543463093203556,
    "random": 30.422640874109064,
    "even": 30.238884260576683,
    "onlyD": 27.30502756886954,
    "onlyP": 33.00529108293627,
    "linear": 28.35457089483618,
    "linBase": 27.38180844814124,
    "linR": 27.50474759060523,
    "linEven": 28.186274766438572,
    "negative": 0,
    "better": 0.08148148148148146,
    "count": 135,
    "exact": true,
    "outside": 9,
    "points": 9
  },
  {
    "name": "鹰嘴豆",
    "initial": false,
    "tag": "K3",
    "train": "ITBP8502CH",
    "id": "ITBP8401CH",
    "budget": 3,
    "picks": [
      [
        45,
        "leaf"
      ],
      [
        52,
        "stem"
      ],
      [
        60,
        "stem"
      ]
    ],
    "days": [
      26,
      32,
      38,
      45,
      52,
      60
    ],
    "holdout": [
      64,
      71,
      78
    ],
    "models": 16,
    "alerts": 0,
    "covered": 0,
    "rank": 3,
    "effective": 1,
    "rmse": 33.0374347962226,
    "base": 30.543463093203556,
    "random": 30.366720974261153,
    "even": 30.247275789822115,
    "onlyD": 27.32298162977604,
    "onlyP": 33.004500791371925,
    "linear": 28.478471007572875,
    "linBase": 27.38180844814124,
    "linR": 27.431429754342858,
    "linEven": 27.094389431052182,
    "negative": 0,
    "better": 0.08703703703703711,
    "count": 540,
    "exact": true,
    "outside": 9,
    "points": 9
  },
  {
    "name": "鹰嘴豆",
    "initial": false,
    "tag": "K4",
    "train": "ITBP8502CH",
    "id": "ITBP8401CH",
    "budget": 4,
    "picks": [
      [
        38,
        "leaf"
      ],
      [
        45,
        "leaf"
      ],
      [
        52,
        "stem"
      ],
      [
        60,
        "stem"
      ]
    ],
    "days": [
      26,
      32,
      38,
      45,
      52,
      60
    ],
    "holdout": [
      64,
      71,
      78
    ],
    "models": 16,
    "alerts": 0,
    "covered": 0,
    "rank": 4,
    "effective": 1,
    "rmse": 33.022567099288125,
    "base": 30.543463093203556,
    "random": 30.313834802656636,
    "even": 30.21339801196654,
    "onlyD": 27.31058049639356,
    "onlyP": 32.999764593891065,
    "linear": 28.356334334675413,
    "linBase": 27.38180844814124,
    "linR": 27.30085426976773,
    "linEven": 27.959249486053338,
    "negative": 0,
    "better": 0.13333333333333294,
    "count": 1215,
    "exact": true,
    "outside": 9,
    "points": 9
  },
  {
    "name": "鹰嘴豆",
    "initial": false,
    "tag": "K5",
    "train": "ITBP8502CH",
    "id": "ITBP8401CH",
    "budget": 5,
    "picks": [
      [
        32,
        "leaf"
      ],
      [
        38,
        "leaf"
      ],
      [
        45,
        "leaf"
      ],
      [
        52,
        "stem"
      ],
      [
        60,
        "stem"
      ]
    ],
    "days": [
      26,
      32,
      38,
      45,
      52,
      60
    ],
    "holdout": [
      64,
      71,
      78
    ],
    "models": 16,
    "alerts": 0,
    "covered": 0,
    "rank": 5,
    "effective": 1,
    "rmse": 33.020803050545744,
    "base": 30.543463093203556,
    "random": 30.26404625668167,
    "even": 30.221253889651457,
    "onlyD": 27.309011314689577,
    "onlyP": 32.999156116505155,
    "linear": 28.352079902848033,
    "linBase": 27.38180844814124,
    "linR": 27.133037107980268,
    "linEven": 27.096673892463173,
    "negative": 0,
    "better": 0.14060356652949307,
    "count": 1458,
    "exact": true,
    "outside": 9,
    "points": 9
  },
  {
    "name": "鹰嘴豆",
    "initial": false,
    "tag": "噪声0.05",
    "train": "ITBP8502CH",
    "id": "ITBP8401CH",
    "budget": 3,
    "picks": [
      [
        45,
        "leaf"
      ],
      [
        52,
        "stem"
      ],
      [
        60,
        "stem"
      ]
    ],
    "days": [
      26,
      32,
      38,
      45,
      52,
      60
    ],
    "holdout": [
      64,
      71,
      78
    ],
    "models": 16,
    "alerts": 0,
    "covered": 0,
    "rank": 3,
    "effective": 1,
    "rmse": 33.71923489389073,
    "base": 30.543463093203556,
    "random": 30.473551401133456,
    "even": 30.456237557779307,
    "onlyD": 27.324088300220573,
    "onlyP": 33.737326475813255,
    "linear": 29.29359590900896,
    "linBase": 27.38180844814124,
    "linR": 27.727532955401887,
    "linEven": 27.568597702097538,
    "negative": 0,
    "better": 0.14259259259259274,
    "count": 540,
    "exact": true,
    "outside": 9,
    "points": 9
  },
  {
    "name": "鹰嘴豆",
    "initial": false,
    "tag": "噪声0.2",
    "train": "ITBP8502CH",
    "id": "ITBP8401CH",
    "budget": 3,
    "picks": [
      [
        45,
        "stem"
      ],
      [
        52,
        "stem"
      ],
      [
        60,
        "fruit"
      ]
    ],
    "days": [
      26,
      32,
      38,
      45,
      52,
      60
    ],
    "holdout": [
      64,
      71,
      78
    ],
    "models": 16,
    "alerts": 0,
    "covered": 0,
    "rank": 3,
    "effective": 1,
    "rmse": 27.32199072610748,
    "base": 30.543463093203556,
    "random": 30.143654300111717,
    "even": 29.794745646120248,
    "onlyD": 27.32199072610748,
    "onlyP": 31.591370509669773,
    "linear": 24.066824975525442,
    "linBase": 27.38180844814124,
    "linR": 27.046549560511288,
    "linEven": 26.647470928707786,
    "negative": 0,
    "better": 0.8481481481481508,
    "count": 540,
    "exact": true,
    "outside": 9,
    "points": 9
  },
  {
    "name": "鹰嘴豆",
    "initial": false,
    "tag": "参考季排程",
    "train": "ITBP8502CH",
    "id": "ITBP8401CH",
    "budget": 3,
    "picks": [
      [
        45,
        "leaf"
      ],
      [
        52,
        "stem"
      ],
      [
        60,
        "stem"
      ]
    ],
    "days": [
      26,
      32,
      38,
      45,
      52,
      60
    ],
    "holdout": [
      64,
      71,
      78
    ],
    "models": 16,
    "alerts": 0,
    "covered": 0,
    "rank": 3,
    "effective": 1,
    "rmse": 33.0374347962226,
    "base": 30.543463093203556,
    "random": 30.366720974261153,
    "even": 30.247275789822115,
    "onlyD": 27.32298162977604,
    "onlyP": 33.0374347962226,
    "linear": 28.478471007572875,
    "linBase": 27.38180844814124,
    "linR": 27.431429754342858,
    "linEven": 27.094389431052182,
    "negative": 0,
    "better": 0.08703703703703711,
    "count": 540,
    "exact": true,
    "outside": 9,
    "points": 9
  },
  {
    "name": "鹰嘴豆",
    "initial": false,
    "tag": "K1",
    "train": "ITBP8502CH",
    "id": "ITBP8603CH",
    "budget": 1,
    "picks": [
      [
        69,
        "fruit"
      ]
    ],
    "days": [
      34,
      41,
      48,
      54,
      69
    ],
    "holdout": [
      74,
      83,
      95
    ],
    "models": 16,
    "alerts": 64,
    "covered": 38,
    "rank": 1,
    "effective": 1,
    "rmse": 86.45789649881834,
    "base": 108.87616194509516,
    "random": 104.99865940075904,
    "even": 105.5998459387196,
    "onlyD": 97.54040902876754,
    "onlyP": 86.45789649881834,
    "linear": 109.40992063463982,
    "linBase": 119.18591307535121,
    "linR": 135.2582017162984,
    "linEven": 115.43001013412196,
    "negative": 0,
    "better": 0.9333333333333332,
    "count": 15,
    "exact": true,
    "outside": 9,
    "points": 9
  },
  {
    "name": "鹰嘴豆",
    "initial": false,
    "tag": "K2",
    "train": "ITBP8502CH",
    "id": "ITBP8603CH",
    "budget": 2,
    "picks": [
      [
        54,
        "stem"
      ],
      [
        69,
        "fruit"
      ]
    ],
    "days": [
      34,
      41,
      48,
      54,
      69
    ],
    "holdout": [
      74,
      83,
      95
    ],
    "models": 16,
    "alerts": 64,
    "covered": 38,
    "rank": 2,
    "effective": 1,
    "rmse": 86.43583995431408,
    "base": 108.87616194509516,
    "random": 101.7349878806088,
    "even": 95.47762695135334,
    "onlyD": 86.45327595478021,
    "onlyP": 86.43583995431408,
    "linear": 99.34654587616555,
    "linBase": 119.18591307535121,
    "linR": 143.53488669757715,
    "linEven": 187.8135868249186,
    "negative": 0,
    "better": 0.9777777777777763,
    "count": 90,
    "exact": true,
    "outside": 9,
    "points": 9
  },
  {
    "name": "鹰嘴豆",
    "initial": false,
    "tag": "K3",
    "train": "ITBP8502CH",
    "id": "ITBP8603CH",
    "budget": 3,
    "picks": [
      [
        48,
        "stem"
      ],
      [
        54,
        "stem"
      ],
      [
        69,
        "fruit"
      ]
    ],
    "days": [
      34,
      41,
      48,
      54,
      69
    ],
    "holdout": [
      74,
      83,
      95
    ],
    "models": 16,
    "alerts": 64,
    "covered": 38,
    "rank": 3,
    "effective": 1,
    "rmse": 86.43928875902716,
    "base": 108.87616194509516,
    "random": 99.01418419325186,
    "even": 95.40469985915315,
    "onlyD": 86.45660089472734,
    "onlyP": 86.43928875902716,
    "linear": 93.04100364602674,
    "linBase": 119.18591307535121,
    "linR": 146.8448968719198,
    "linEven": 155.1474630553606,
    "negative": 0,
    "better": 0.9407407407407353,
    "count": 270,
    "exact": true,
    "outside": 9,
    "points": 9
  },
  {
    "name": "鹰嘴豆",
    "initial": false,
    "tag": "K4",
    "train": "ITBP8502CH",
    "id": "ITBP8603CH",
    "budget": 4,
    "picks": [
      [
        41,
        "leaf"
      ],
      [
        48,
        "stem"
      ],
      [
        54,
        "stem"
      ],
      [
        69,
        "fruit"
      ]
    ],
    "days": [
      34,
      41,
      48,
      54,
      69
    ],
    "holdout": [
      74,
      83,
      95
    ],
    "models": 16,
    "alerts": 64,
    "covered": 38,
    "rank": 4,
    "effective": 1,
    "rmse": 86.43742544121697,
    "base": 108.87616194509516,
    "random": 96.76616293336605,
    "even": 94.90892942019752,
    "onlyD": 86.46288486932909,
    "onlyP": 86.43742544121697,
    "linear": 91.52589907577534,
    "linBase": 119.18591307535121,
    "linR": 147.15944038595728,
    "linEven": 148.82516702658893,
    "negative": 0,
    "better": 0.9037037037037,
    "count": 405,
    "exact": true,
    "outside": 9,
    "points": 9
  },
  {
    "name": "鹰嘴豆",
    "initial": false,
    "tag": "K5",
    "train": "ITBP8502CH",
    "id": "ITBP8603CH",
    "budget": 5,
    "picks": [
      [
        34,
        "leaf"
      ],
      [
        41,
        "leaf"
      ],
      [
        48,
        "stem"
      ],
      [
        54,
        "stem"
      ],
      [
        69,
        "fruit"
      ]
    ],
    "days": [
      34,
      41,
      48,
      54,
      69
    ],
    "holdout": [
      74,
      83,
      95
    ],
    "models": 16,
    "alerts": 64,
    "covered": 38,
    "rank": 5,
    "effective": 1,
    "rmse": 86.4391614829691,
    "base": 108.87616194509516,
    "random": 94.92135655006635,
    "even": 94.92135655006635,
    "onlyD": 86.45974157422084,
    "onlyP": 86.4391614829691,
    "linear": 91.40450407585875,
    "linBase": 119.18591307535121,
    "linR": 145.79501031586338,
    "linEven": 145.79501031586338,
    "negative": 0,
    "better": 0.8436213991769522,
    "count": 243,
    "exact": true,
    "outside": 9,
    "points": 9
  },
  {
    "name": "鹰嘴豆",
    "initial": false,
    "tag": "噪声0.05",
    "train": "ITBP8502CH",
    "id": "ITBP8603CH",
    "budget": 3,
    "picks": [
      [
        48,
        "stem"
      ],
      [
        54,
        "stem"
      ],
      [
        69,
        "fruit"
      ]
    ],
    "days": [
      34,
      41,
      48,
      54,
      69
    ],
    "holdout": [
      74,
      83,
      95
    ],
    "models": 16,
    "alerts": 89,
    "covered": 70,
    "rank": 3,
    "effective": 2,
    "rmse": 86.34630879076154,
    "base": 108.87616194509516,
    "random": 98.75407156053761,
    "even": 95.41750255516165,
    "onlyD": 86.3463132368476,
    "onlyP": 86.34630879076154,
    "linear": 107.52791986067076,
    "linBase": 119.18591307535121,
    "linR": 154.3752978833468,
    "linEven": 164.5656727164002,
    "negative": 0,
    "better": 0.9703703703703646,
    "count": 270,
    "exact": true,
    "outside": 9,
    "points": 9
  },
  {
    "name": "鹰嘴豆",
    "initial": false,
    "tag": "噪声0.2",
    "train": "ITBP8502CH",
    "id": "ITBP8603CH",
    "budget": 3,
    "picks": [
      [
        48,
        "stem"
      ],
      [
        54,
        "fruit"
      ],
      [
        69,
        "fruit"
      ]
    ],
    "days": [
      34,
      41,
      48,
      54,
      69
    ],
    "holdout": [
      74,
      83,
      95
    ],
    "models": 16,
    "alerts": 30,
    "covered": 30,
    "rank": 3,
    "effective": 1,
    "rmse": 90.08241666065555,
    "base": 108.87616194509516,
    "random": 100.75092821147841,
    "even": 97.50665092585751,
    "onlyD": 90.03663015838288,
    "onlyP": 91.35016096766628,
    "linear": 86.88574174061905,
    "linBase": 119.18591307535121,
    "linR": 133.61101127197296,
    "linEven": 137.51210431494698,
    "negative": 0,
    "better": 0.9518518518518463,
    "count": 270,
    "exact": true,
    "outside": 9,
    "points": 9
  },
  {
    "name": "鹰嘴豆",
    "initial": false,
    "tag": "参考季排程",
    "train": "ITBP8502CH",
    "id": "ITBP8603CH",
    "budget": 3,
    "picks": [
      [
        48,
        "stem"
      ],
      [
        54,
        "stem"
      ],
      [
        69,
        "fruit"
      ]
    ],
    "days": [
      34,
      41,
      48,
      54,
      69
    ],
    "holdout": [
      74,
      83,
      95
    ],
    "models": 16,
    "alerts": 47,
    "covered": 47,
    "rank": 3,
    "effective": 1,
    "rmse": 86.43928875902716,
    "base": 108.87616194509516,
    "random": 99.01418419325186,
    "even": 95.40469985915315,
    "onlyD": 86.45660089472734,
    "onlyP": 104.27324752272045,
    "linear": 93.04100364602674,
    "linBase": 119.18591307535121,
    "linR": 146.8448968719198,
    "linEven": 155.1474630553606,
    "negative": 0,
    "better": 0.9407407407407353,
    "count": 270,
    "exact": true,
    "outside": 9,
    "points": 9
  },
  {
    "name": "鹰嘴豆",
    "initial": false,
    "tag": "K1",
    "train": "ITBP8502CH",
    "id": "ITBW9205CH",
    "budget": 1,
    "picks": [
      [
        63,
        "fruit"
      ]
    ],
    "days": [
      34,
      42,
      48,
      63
    ],
    "holdout": [
      71,
      78
    ],
    "models": 16,
    "alerts": 64,
    "covered": 64,
    "rank": 1,
    "effective": 1,
    "rmse": 82.12250483013814,
    "base": 89.2938085053184,
    "random": 87.97483178257437,
    "even": 89.03528685865948,
    "onlyD": 82.12250483013814,
    "onlyP": 82.95535590222029,
    "linear": 102.86051599542249,
    "linBase": 81.8060311338857,
    "linR": 84.34476761931083,
    "linEven": 82.53562827108584,
    "negative": 0,
    "better": 0.9166666666666667,
    "count": 12,
    "exact": true,
    "outside": 5,
    "points": 6
  },
  {
    "name": "鹰嘴豆",
    "initial": false,
    "tag": "K2",
    "train": "ITBP8502CH",
    "id": "ITBW9205CH",
    "budget": 2,
    "picks": [
      [
        48,
        "stem"
      ],
      [
        63,
        "fruit"
      ]
    ],
    "days": [
      34,
      42,
      48,
      63
    ],
    "holdout": [
      71,
      78
    ],
    "models": 16,
    "alerts": 64,
    "covered": 64,
    "rank": 2,
    "effective": 1,
    "rmse": 82.17638899239802,
    "base": 89.2938085053184,
    "random": 86.7527879631084,
    "even": 84.56145730828092,
    "onlyD": 82.21183756012624,
    "onlyP": 82.60928394772431,
    "linear": 70.84677431215802,
    "linBase": 81.8060311338857,
    "linR": 84.81856405869335,
    "linEven": 89.15462077057617,
    "negative": 0,
    "better": 0.851851851851851,
    "count": 54,
    "exact": true,
    "outside": 5,
    "points": 6
  },
  {
    "name": "鹰嘴豆",
    "initial": false,
    "tag": "K3",
    "train": "ITBP8502CH",
    "id": "ITBW9205CH",
    "budget": 3,
    "picks": [
      [
        42,
        "leaf"
      ],
      [
        48,
        "stem"
      ],
      [
        63,
        "fruit"
      ]
    ],
    "days": [
      34,
      42,
      48,
      63
    ],
    "holdout": [
      71,
      78
    ],
    "models": 16,
    "alerts": 64,
    "covered": 64,
    "rank": 3,
    "effective": 1,
    "rmse": 82.0191600346262,
    "base": 89.2938085053184,
    "random": 85.59897181707316,
    "even": 84.50875180123344,
    "onlyD": 81.98656898713244,
    "onlyP": 82.67408497854281,
    "linear": 73.31459450970294,
    "linBase": 81.8060311338857,
    "linR": 84.00934019770456,
    "linEven": 84.55445694540147,
    "negative": 0,
    "better": 0.8981481481481494,
    "count": 108,
    "exact": true,
    "outside": 5,
    "points": 6
  },
  {
    "name": "鹰嘴豆",
    "initial": false,
    "tag": "K4",
    "train": "ITBP8502CH",
    "id": "ITBW9205CH",
    "budget": 4,
    "picks": [
      [
        34,
        "leaf"
      ],
      [
        42,
        "leaf"
      ],
      [
        48,
        "stem"
      ],
      [
        63,
        "fruit"
      ]
    ],
    "days": [
      34,
      42,
      48,
      63
    ],
    "holdout": [
      71,
      78
    ],
    "models": 16,
    "alerts": 64,
    "covered": 64,
    "rank": 4,
    "effective": 1,
    "rmse": 81.99445919588905,
    "base": 89.2938085053184,
    "random": 84.49143108106922,
    "even": 84.49143108106922,
    "onlyD": 81.98553435578187,
    "onlyP": 82.67142023299857,
    "linear": 73.37143118379237,
    "linBase": 81.8060311338857,
    "linR": 82.44582866491035,
    "linEven": 82.44582866491035,
    "negative": 0,
    "better": 0.8395061728395077,
    "count": 81,
    "exact": true,
    "outside": 5,
    "points": 6
  },
  {
    "name": "鹰嘴豆",
    "initial": false,
    "tag": "噪声0.05",
    "train": "ITBP8502CH",
    "id": "ITBW9205CH",
    "budget": 3,
    "picks": [
      [
        42,
        "leaf"
      ],
      [
        48,
        "leaf"
      ],
      [
        63,
        "stem"
      ]
    ],
    "days": [
      34,
      42,
      48,
      63
    ],
    "holdout": [
      71,
      78
    ],
    "models": 16,
    "alerts": 64,
    "covered": 20,
    "rank": 3,
    "effective": 2,
    "rmse": 82.14647625740123,
    "base": 89.2938085053184,
    "random": 85.45403618330755,
    "even": 84.32906183881329,
    "onlyD": 82.34564293847131,
    "onlyP": 82.14647625740123,
    "linear": 72.55186876397285,
    "linBase": 81.8060311338857,
    "linR": 84.27491420898845,
    "linEven": 84.7157699240286,
    "negative": 0,
    "better": 0.7777777777777785,
    "count": 108,
    "exact": true,
    "outside": 5,
    "points": 6
  },
  {
    "name": "鹰嘴豆",
    "initial": false,
    "tag": "噪声0.2",
    "train": "ITBP8502CH",
    "id": "ITBW9205CH",
    "budget": 3,
    "picks": [
      [
        42,
        "leaf"
      ],
      [
        48,
        "stem"
      ],
      [
        63,
        "fruit"
      ]
    ],
    "days": [
      34,
      42,
      48,
      63
    ],
    "holdout": [
      71,
      78
    ],
    "models": 16,
    "alerts": 59,
    "covered": 59,
    "rank": 3,
    "effective": 1,
    "rmse": 82.16728510789477,
    "base": 89.2938085053184,
    "random": 86.53780957006401,
    "even": 85.72122663392932,
    "onlyD": 82.2717402297446,
    "onlyP": 82.16728510789477,
    "linear": 81.20202488577833,
    "linBase": 81.8060311338857,
    "linR": 82.6746989533856,
    "linEven": 83.03322024285258,
    "negative": 0,
    "better": 0.8981481481481494,
    "count": 108,
    "exact": true,
    "outside": 5,
    "points": 6
  },
  {
    "name": "鹰嘴豆",
    "initial": false,
    "tag": "参考季排程",
    "train": "ITBP8502CH",
    "id": "ITBW9205CH",
    "budget": 3,
    "picks": [
      [
        42,
        "leaf"
      ],
      [
        48,
        "stem"
      ],
      [
        63,
        "fruit"
      ]
    ],
    "days": [
      34,
      42,
      48,
      63
    ],
    "holdout": [
      71,
      78
    ],
    "models": 16,
    "alerts": 41,
    "covered": 41,
    "rank": 3,
    "effective": 1,
    "rmse": 82.0191600346262,
    "base": 89.2938085053184,
    "random": 85.59897181707316,
    "even": 84.50875180123344,
    "onlyD": 82.27308419166202,
    "onlyP": 82.7477452241338,
    "linear": 73.31459450970294,
    "linBase": 81.8060311338857,
    "linR": 84.00934019770456,
    "linEven": 84.55445694540147,
    "negative": 0,
    "better": 0.8981481481481494,
    "count": 108,
    "exact": true,
    "outside": 5,
    "points": 6
  },
  {
    "name": "鹰嘴豆",
    "initial": false,
    "tag": "K1",
    "train": "ITBP8502CH",
    "id": "ITBW9306CH",
    "budget": 1,
    "picks": [
      [
        43,
        "stem"
      ]
    ],
    "days": [
      32,
      43
    ],
    "holdout": [
      55,
      67
    ],
    "models": 16,
    "alerts": 0,
    "covered": 0,
    "rank": 1,
    "effective": 0,
    "rmse": 49.41223842164188,
    "base": 49.56869146184528,
    "random": 49.53763248079939,
    "even": 49.56258491317303,
    "onlyD": 49.41223842164188,
    "onlyP": 49.41223842164188,
    "linear": 46.21960335581173,
    "linBase": 44.605506349363495,
    "linR": 45.362962069457176,
    "linEven": 44.71080524045921,
    "negative": 0,
    "better": 0.8333333333333333,
    "count": 6,
    "exact": true,
    "outside": 6,
    "points": 6
  },
  {
    "name": "鹰嘴豆",
    "initial": false,
    "tag": "K2",
    "train": "ITBP8502CH",
    "id": "ITBW9306CH",
    "budget": 2,
    "picks": [
      [
        32,
        "leaf"
      ],
      [
        43,
        "stem"
      ]
    ],
    "days": [
      32,
      43
    ],
    "holdout": [
      55,
      67
    ],
    "models": 16,
    "alerts": 0,
    "covered": 0,
    "rank": 2,
    "effective": 0,
    "rmse": 49.40261982063591,
    "base": 49.56869146184528,
    "random": 49.50777684519651,
    "even": 49.50777684519651,
    "onlyD": 49.40261982063591,
    "onlyP": 49.40261982063591,
    "linear": 46.373390805483986,
    "linBase": 44.605506349363495,
    "linR": 46.08838943032053,
    "linEven": 46.08838943032053,
    "negative": 0,
    "better": 0.8888888888888891,
    "count": 9,
    "exact": true,
    "outside": 6,
    "points": 6
  }
]

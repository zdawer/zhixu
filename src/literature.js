(function(G){
'use strict';
// Only the two fields passed to online() enter a network query. All excerpt parsing is local.
const catalog=[
 ['福白菊','马其华等',2025,'福白菊不同采收期不同部位有效成分及抗氧化活性评价','https://xdspkj.alljournals.cn/xdspkj/article/pdf/20251123','表 1、4 对照了苗及花期的叶、茎、花。两次采集跨年，无法据此计算同株合成速率或去叶反应。','绿原酸 木犀草苷 异绿原酸A 异绿原酸B 异绿原酸C 新绿原酸 蒙花苷 芹菜素 槲皮苷 粗脂肪 粗蛋白 粗纤维 总黄酮 总酚 中性多糖 酸性多糖','实测'],
 ['福白菊','蔡晓霖等',2024,'摘心及定植方式对‘福白菊’产量的影响','https://www.nyxb.sh.cn/CN/10.15955/j.issn1000-3924.2024.05.05','比较 15 种摘心处理，花期测株高、冠幅、单株花数与产量。摘心改变顶端和分枝，不能等同按比例去叶。','','实测'],
 ['福白菊','刘大会等',2007,'不同钾肥用量对福田河白菊产量和质量的影响','https://www.tiprpress.com/zcy/article/abstract/20070142','盆栽施钾试验测产量、不同花期的成分及相关酶活。材料名为福田河白菊，需核对具体品系和施肥条件。','总黄酮 绿原酸 可溶性总氨基酸 粗蛋白','产区资料'],
 ['菊花','Kang 等',2012,'A virtual plant that responds to the environment like a real one: the case for chrysanthemum','10.1111/j.1469-8137.2012.04177.x','Splendid Reagan 的虚拟植株研究。可参照式 2–3 的同化物供给与器官竞争，需重新估计特定品种的库强、叶面积及开花响应。','','模型','Splendid Reagan'],
 ['菊花','Jin 等',2012,'Growth and accumulation of bioactive compounds in medicinal Chrysanthemum morifolium Ramat. cv. ‘Chuju’ under different colored shade polyethylene','https://academicjournals.org/article/article1380630796_Jin%20et%20al%20%209.pdf','滁菊生根插条，四种膜下比较五个开花阶段的成分，生物量仅在末期测定。膜色和透光量同时变化。','绿原酸 总黄酮 槲皮素 芹菜素 金合欢素','实测','滁菊'],
 ['菊花','刘大会等',2012,'氮肥用量对药用菊花生长及其药用品质的影响','10.11674/zwyf.2012.11175','药菊盆栽试验中鲜花产量、成分浓度和累积量对氮的响应不同。需分别记录干物质与含量，品系待核。','可溶性糖 总黄酮 绿原酸 可溶性氨基酸','实测'],
 ['菊花','Ma 等',2016,'Effects of enhanced UV-B radiation on the nutritional and active ingredient contents during the floral development of medicinal chrysanthemum','https://pubmed.ncbi.nlm.nih.gov/26985737/','报道两个 UV-B 水平、四个花发育阶段的营养和活性物质变化。仅据摘要，不能外推为全株田间受光响应。','可溶性糖 总黄酮 绿原酸 氨基酸 维生素C','摘要'],
 ['大豆','Matthews 等',2022,'Soybean-BioCro: a semi-mechanistic model of soybean growth','10.1093/insilicoplants/diab032','用物候进程控制器官分配与衰老，对照 SoyFACE 数据。可借鉴发育与分配函数，不能直接移植品种参数。','','模型'],
 ['大豆','Proulx 与 Naeve',2009,'Pod Removal, Shade, and Defoliation Effects on Soybean Yield, Protein, and Oil','10.2134/agronj2008.0222x','比较去荚、遮光、去叶对产量与籽粒品质的影响，区分碳源减少和库需求下降。','蛋白质 油脂','实测'],
 ['大豆','Parvej 等',2025,'Impact of soybean defoliation on canopy recovery, yield, and seed quality','10.1002/agj2.70105','在 R4 和 R5 两个时期设置五档去叶，记录冠层恢复、产量和品质。需保留处理强度与发育阶段的交互作用。','蛋白质 油脂','实测'],
 ['大豆','Raza 等',2021,'Growth Rate, Dry Matter Accumulation, and Partitioning in Soybean (Glycine max L.) in Response to Defoliation under High-Rainfall Conditions','10.3390/plants10081497','多雨条件下初荚期顶部去叶的田间试验，测干物质与产量。去叶位置和原有冠层状态影响解释。','','实测'],
 ['小麦','Barillot 等',2016,'CN-Wheat, a functional–structural model of carbon and nitrogen metabolism in wheat culms after anthesis. I. Model description','10.1093/aob/mcw143','将结构物质、可运输物质和储存物质分开，耦合花后碳氮交换。模型中的物质池不等于实测浓度。','蔗糖 淀粉 果聚糖','模型'],
 ['小麦','Fang 等',2024,'Source–sink relationships during grain filling in wheat in response to various temperature, water deficit, and nitrogen deficit regimes','10.1093/jxb/erae310','对 13 年、六个小麦基因型的半控制田间数据进行源库分析。花前同化物对灌浆的贡献是推算值。','','数据分析'],
 ['小麦','Zhang 等',2024,'Cell-type proteomic and metabolomic resolution of early and late grain filling stages of wheat endosperm','https://pmc.ncbi.nlm.nih.gov/articles/PMC12047074/','图 1 测定花后 7–28 天发育籽粒的糖和淀粉。籽粒的浓度不能代替整株碳流量。','蔗糖 可溶性糖 淀粉','实测'],
 ['玉米','Liu 等',2015,'Optimum leaf removal increases canopy apparent photosynthesis, 13C-photosynthate distribution and grain yield of maize crops grown at high density','10.1016/j.fcr.2014.09.015','高密度玉米去叶试验比较冠层光合、碳同位素标记同化物分配及籽粒产量。移用前需核对密度、叶位和去叶时点。','','实测'],
 ['玉米','糯玉米低温试验',2022,'Effects of post-silking low temperature on the starch and protein metabolism, endogenous hormone contents, and quality of grains in waxy maize','https://pmc.ncbi.nlm.nih.gov/articles/PMC9673756/','糯玉米吐丝后低温处理，观测籽粒淀粉和蛋白质代谢。品种、温度和生育期须单独匹配。','淀粉 蛋白质 可溶性糖','实测','糯玉米'],
 ['拟南芥','Küstner 等',2019,'Mathematical modeling of diurnal patterns of carbon allocation to shoot and root in Arabidopsis thaliana','10.1038/s41540-018-0080-1','对照两种光强下的叶片代谢，模拟昼夜碳分配、地上部生长和向库器官输出。未覆盖全生育期。','蔗糖 淀粉','模型'],
 ['拟南芥','种子储油研究',2011,'Seed Storage Oil Mobilization Is Important But Not Essential for Germination or Seedling Establishment in Arabidopsis','https://pmc.ncbi.nlm.nih.gov/articles/PMC3192569/','比较种子储油动员与萌发后幼苗生长，支持将幼苗早期储备与后期光合输入分开。','三酰甘油 油脂','实测'],
 ['水稻','Min 等',2021,'GC-MS-based metabolite profiling of key differential metabolites between superior and inferior spikelets of rice during the grain filling stage','https://pmc.ncbi.nlm.nih.gov/articles/PMC8477532/','对比强弱势粒灌浆，图 3 用色谱测四种糖随发育的变化。注意不同穗位的差异。','蔗糖 葡萄糖 果糖 海藻糖','实测'],
 ['通用','Wang 等',2024,'Functional–Structural Plant Model “GreenLab”: A State-of-the-Art Review','10.34133/plantphenomics.0118','跨物种的器官发生、同化物生产和分配综述。结构可参考，具体物候和器官需求需要数据。','','综述'],
 ['通用','Zhao 等',2019,'A SIMPLE crop model','10.1016/j.eja.2019.01.009','以辐射截获和利用效率描述生物量累积，作为整季尺度的参考。器官成分和分配还需另行观测。','','模型']
];
const archive=[["Identification of species traits enhancing yield in wheat-faba bean intercropping: development and sensitivity analysis of a minimalist mixture model","2020","10.1007/s11104-020-04668-0","公开题录"],["Evaluating a new intercrop model for capturing mixture effects with an extensive intercrop dataset","2025","10.1016/j.agee.2024.109302","公开题录"],["A dynamical system model for plant-nutrient interactions with symbiotic nitrogen fixation and allee…","2025","10.1016/j.nls.2025.100018","公开题录"],["Dynamic analysis of competition and complementarity for light and N use to understand the yield and…","2010","10.1007/s11104-009-0082-2","公开题录"],["Short-term intercropping reduces total symbiotic N2 fixation and alters the fate of nitrogen derived from free-living fixation","2026","10.1093/jpe/rtag020","公开题录"],["Rhizosphere flavonoids alleviate inhibition of soybean nodulation caused by shading under maize–soybean strip intercropping","2026","10.1016/j.jia.2024.09.030","公开题录"],["Relay intercropping boosts soybean recovery growth and delays nodule senescence to achieve yield advantages","2024","10.1016/j.agee.2024.109030","公开题录"],["Quantifying the light interception and canopy photosynthesis of strip intercropping system based on 3D canopy photosynthesis model","2026","10.1016/j.compag.2026.111850","公开题录"],["Disentangling the contribution of trait plasticity to improve the productivity of a maize–soybean intercrop system for the Midwest, USA","2026","10.1093/insilicoplants/diag003","公开题录"],["Maximizing the Radiation Use Efficiency by Matching the Leaf Area and Leaf Nitrogen Vertical Distributions in a Maize Canopy: A Simulation Study","2024","10.34133/plantphenomics.0217","公开题录"],["Combining modelling and experiment to quantify light interception and inter row variability on intercropped soybean in strip intercropping","2025","10.1016/j.eja.2025.127508","公开题录"],["Effects of narrow-wide row planting patterns on canopy photosynthetic characteristics, bending resistance and yield of soybean in maize‒soybean intercropping systems","2024","10.1038/s41598-024-59916-5","公开题录"],["Row configuration affects plant growth and grain yield of drip - irrigated maize-soybean strip intercropping system by regulating photosynthetic capacity and grain filling process","2025","10.1016/j.jafr.2025.101920","公开题录"],["Optimized row configuration enhances dry matter and nitrogen accumulation and translocation in drip-fertigated maize-soybean strip intercropping","2026","10.1016/j.fcr.2025.110290","公开题录"],["Optimal interspecific distance maintains soybean yield by promoting canopy–root synergy in a maize–soybean relay strip cropping system","2026","10.1016/j.cj.2025.10.002","公开题录"],["行比配置对玉米大豆带状复合种植系统冠层光合特性及产量形成的影响","2025","10.3864/j.issn.0578-1752.2025.23.005","公开题录"],["行距配置对间作玉米冠层特性及产量的影响","2025","10.3864/j.issn.0578-1752.2025.23.006","公开题录"],["Modeling tree crown dynamics with 3D partial differential equations","2014","10.3389/fpls.2014.00329","公开题录"],["Plant population growth and competition in a light gradient A mathematical model of canopy partitio…","2007","10.1016/j.jtbi.2006.10.015","公开题录"],["Simulation of Defoliation Effects on Relay Strip Intercropping Soybean: Elucidating Foliar Shedding and Leaf‐to‐Nodule Growth Plasticity","2026","10.1111/pce.15251","公开题录"],["Impact of soybean defoliation on canopy recovery, yield, and seed quality","2025","10.1002/agj2.70105","公开题录"],["Pod Removal, Shade, and Defoliation Effects on Soybean Yield, Protein, and Oil","2009","10.2134/agronj2008.0222x","公开题录"],["Growth Rate, Dry Matter Accumulation, and Partitioning in Soybean (Glycine max L.) in Response to Defoliation under High-Rainfall Conditions","2021","10.3390/plants10081497","公开题录"],["Soybean Reproductive Sink Size and Short‐term Reductions in Photosynthesis during Flowering and Pod Set","2010","10.2135/cropsci2009.09.0518","公开题录"],["Shade and Temporal Distribution of Pod Production and Pod Set in Soybean","2005","10.2135/cropsci2004.0557","公开题录"],["Light recovery after maize harvesting promotes soybean flowering in a maize–soybean relay strip intercropping system","2024","10.1111/tpj.16738","公开题录"],["SOYPOD A Model of Fruit Set in Soybean","2010","10.2134/agronj2009.0222","公开题录"],["Pod Set in Soybean: Investigations with SOYPODP, a Whole Plant Model","2015","10.2134/agronj14.0330","公开题录"],["A theoretical analysis of how plant growth is limited by carbon allocation strategies and respiratio…","2019","10.1093/insilicoplants/diz004","公开题录"],["Coupling kinetic models and advection–diffusion equations. 1. Framework development and application…","2021","10.1093/insilicoplants/diab013","公开题录"],["Alterations in plant architecture and physiology allow maize to sustain yield after early defoliation","2026","10.1002/agg2.70295","公开题录"],["Optimum leaf removal increases canopy apparent photosynthesis, 13C-photosynthate distribution and grain yield of maize crops grown at high density","2015","10.1016/j.fcr.2014.09.015","公开题录"],["Maize leaf-removal: A new agronomic approach to increase dry matter, flower number and seed-yield of soybean in maize soybean relay intercropping system","2019","10.1038/s41598-019-49858-8","公开题录"],["Optimum leaf defoliation_ A new agronomic approach for increasing nutrient uptake and land equivalent ratio of maize soybean relay intercropping system","2019","10.1016/j.fcr.2019.107647","公开题录"],["Moderate maize canopy defoliation improves light distribution, crop yields, and soybean seed quality in additive maize-soybean intercropping","2026","10.1016/j.fcr.2026.110695","公开题录"],["Mathematical Modeling of the Dynamics of Shoot-Root Interactions and Resource Partitioning in Plant Growth","2015","10.1371/journal.pone.0127905","公开题录"],["Implementing a framework of carbon and nitrogen feedback responses into a plant resource allocation model","2025","10.1093/insilicoplants/diaf004","公开题录"],["Lettuce modelling for growth control in precision agriculture","2023","10.1016/j.ejcon.2023.100843","公开题录"],["An in-depth study of the dynamics of Thornley’s mathematical model in plant biology with a view to an improved model","2025","10.1016/j.jtbi.2025.112071","公开题录"],["Spatial sucrose sink profiles shape phloem transport efficiency and xylem-phloem water exchange","2026","10.1016/j.jtbi.2025.112346","公开题录"],["A Mathematical Model of Water and Nutrient Transport in Xylem Vessels of a Wheat Plant","2014","10.1007/s11538-013-9932-4","公开题录"],["Coupling kinetic models and advection–diffusion equations. 2. Sensitivity analysis of an advection–d…","2021","10.1093/insilicoplants/diab014","公开题录"],["SOYPOD: A Model of Fruit Set in Soybean","2010","10.2134/agronj2009.0222","公开题录"],["Pod Set in Soybean: Investigations with SOYPODP, a Whole Plant Model","2015","10.2134/agronj14.0330","公开题录"],["Source–sink relationships during grain filling in wheat in response to various temperature, water deficit, and nitrogen deficit regimes","2024","10.1093/jxb/erae310","公开题录"],["Sucrose transport to the root and shoot in the seedling phloem","2026","10.1016/j.jtbi.2025.112291","公开题录"],["CN-Wheat, a functional–structural model of carbon and nitrogen metabolism in wheat culms after anthesis. I. Model description","2016","10.1093/aob/mcw143","公开题录"],["CN-Wheat, a functional–structural model of carbon and nitrogen metabolism in wheat culms after anthesis. II. Model evaluation","2016","10.1093/aob/mcw144","公开题录"],["Relay intercropping boosts soybean recovery growth and delays nodule senescence to achieve yield advantages","2024","10.1016/j.agee.2024.109030","公开题录"],["Nitrogen availability determines the vertical patterns of accumulation, partitioning, and reallocation of dry matter and nitrogen in maize","2023","10.1016/j.fcr.2023.108927","公开题录"],["Membrane-permeable trehalose 6-phosphate precursor spray increases wheat yields in field trials","2026","10.1038/s41587-025-02611-1","公开题录"],["Physiological mechanisms underlying nitrogen remobilization in the vegetative organs of maize in response to sink strength","2026","10.1016/j.eja.2025.127863","公开题录"],["How does increasing planting density regulate biomass production, allocation, and remobilization of maize temporally and spatially: A global meta-analysis","2024","10.1016/j.fcr.2024.109430","公开题录"],["Use of the Stable Nitrogen Isotope to Reveal the Source-Sink Regulation of Nitrogen Uptake and Remobilization during Grain Filling Phase in Maize","2016","10.1371/journal.pone.0162201","公开题录"],["Analytical solutions of the nitrogen uptake model with Michaelis-Menten flux","2023","10.1016/j.amc.2022.127570","公开题录"],["Fractional nutrient uptake model of plant roots","2024","10.1016/j.biosystems.2024.105210","公开题录"],["Nitrogen evaluation under different maize–soybean intercropping row configurations by HYDRUS (2D3D)…","2026","10.1016/j.fcr.2026.110365","公开题录"],["Optimizing root distribution and water use efficiency in maizesoybean intercropping under different…","2025","10.1016/j.still.2025.106490","公开题录"],["Complementarity in root architecture for nutrient uptake in ancient maizebean and maizebeansquash…","2012","10.1093/aob/mcs082","公开题录"],["A mathematical model for water and nutrient uptake by plant root systems","2004","10.1016/j.jtbi.2003.12.013","公开题录"],["Response of reactive nitrogen losses and nitrogen fate in the soil-crop system to intercropping regimes","2025","10.1016/j.fcr.2025.109870","公开题录"],["Facilitation‐ vs. competition‐driven succession: the key role of resource‐ratio","2018","10.1111/ele.12966","公开题录"],["Simulating Global Terrestrial Carbon and Nitrogen Biogeochemical Cycles With Implicit and Explicit Representations of Soil Microbial Activity","2024","10.1029/2023MS004156","公开题录"],["Microbial-mediated soil carbon accrual under 12-year reduced nitrogen fertilisation and intercropping","2026","10.1016/j.agee.2026.110479","公开题录"],["Methodologies for estimating nitrogen transfer between legumes and companion species in agro-ecosystems: A review of 15N-enriched techniques","2014","10.1016/j.soilbio.2014.02.005","公开题录"],["Intercropping of grain legumes and cereals improves the use of soil N resources and reduces the requirement for synthetic fertilizer N: A global-scale analysis","2020","10.1007/s13593-020-0607-x","公开题录"],["Underground interaction saves nitrogen input by driving nitrogen fixation and transfer in maize-soybean intercropping","2025","10.1016/j.fcr.2025.110150","公开题录"],["Short-term intercropping reduces total symbiotic N2 fixation and alters the fate of nitrogen derived from free-living fixation","2026","10.1093/jpe/rtag020","公开题录"],["Allocation of Nitrogen and Carbon Is Regulated by Nodulation and Mycorrhizal Networks in SoybeanMai…","2016","10.3389/fpls.2016.01901","公开题录"],["Narrow-spectrum resource-utilizing bacteria drive the stability of synthetic communities through enhancing metabolic interactions","2025","10.1038/s41467-025-61432-7","公开题录"],["A general stochastic model shows that plant-soil feedbacks can buffer plant species from extinction risks in unpredictable environments","2023","10.1007/s11104-022-05698-6","公开题录"],["A new model of carbon and phosphorus transfers in arbuscular mycorrhizas","2008","10.1111/j.1469-8137.2007.02268.x","公开题录"],["Nutrient exchange in arbuscular mycorrhizal symbiosis from a thermodynamic point of view","2019","10.1111/nph.15646","公开题录"],["A genome‐scale metabolic reconstruction of soybean and Bradyrhizobium diazoefficiens reveals the cost–benefit of nitrogen fixation","2023","10.1111/nph.19203","公开题录"],["A simple plant–mycorrhizal fungal resource trade co‐evolution model explains mutualism stability, extinction and transitory parasitism via fitness feedback","2025","10.1111/nph.70540","公开题录"],["Microbial inoculants and root microbiome: a path to sustainable agroecosystem management","2026","10.1038/s44264-026-00164-7","公开题录"],["Survival of a microbial inoculant in soil after recurrent inoculations","2024","10.1038/s41598-024-54069-x","公开题录"],["Niche availability and competitive loss by facilitation control proliferation of bacterial strains intended for soil microbiome interventions","2024","10.1038/s41467-024-46933-1","公开题录"],["Reduced nitrogen input enhances phosphorus acquisition advantage in maizesoybean intercropping…","2026","10.1016/j.agee.2025.110158","公开题录"],["Fungal–bacterial cooperation secures plant growth under nitrogen limitation","2026","10.1038/s41586-026-11358-x","公开题录"],["Conservation agriculture raises crop nitrogen acquisition by amplifying plant-microbe synergy under climate warming","2025","10.1038/s41467-025-65999-z","公开题录"],["Legume rhizodeposition promotes nitrogen fixation by soil microbiota under crop diversification","2024","10.1038/s41467-024-47159-x","公开题录"],["Microbial biomass P mediates post-silking rhizosphere P mobilization in maize–soybean relay strip intercropping","2026","10.1016/j.fcr.2026.110400","公开题录"],["A Nonlinear Mathematical Model of Competition and Mutualism for Examining Pollinator Intervention in Crop-Weed Interactions","2026","10.1007/s12591-025-00726-0","公开题录"],["Assessing innovative sowing patterns for integrated weed management with a 3D crop:weed competition model","2014","10.1016/j.eja.2013.09.019","公开题录"],["Managing species dominance in cereal-legume intercrop systems","2026","10.1016/j.eja.2026.128065","公开题录"],["Effects of cereal-legume intercrop system design on weed suppression","2026","10.1016/j.eja.2026.128164","公开题录"],["Weed‐suppressive ability and species dominance in intercropping: A meta‐regression","2025","10.1111/1365-2745.70090","公开题录"],["The impact of intercrop design on weed suppression of species mixtures: A model-based exploration","2025","10.1016/j.eja.2025.127563","公开题录"],["A predictive model for weed biomass in annual intercropping","2022","10.1016/j.fcr.2021.108388","公开题录"],["Annual intercropping suppresses weeds: A meta-analysis","2021","10.1016/j.agee.2021.107658","公开题录"],["The usage of imidazolinone-tolerant maize in maize-soybean strip intercropping greatly facilitates w…","2025","10.3389/fagro.2025.1498417","公开题录"],["Optimal Crop Rotations subject to Weed Dynamics: Exponential Stability and Nonlinear Programming","2024","10.1109/CDC56724.2024.10885833","公开题录"],["Assessing innovative sowing patterns for integrated weed management with a 3D cropWeed competition…","2014","10.1016/j.eja.2013.09.019","公开题录"],["Linking pod-set and seed yield of faba bean across organ, phytomer, plant, and population scales","2025","10.1093/jxb/eraf176","公开题录"],["Insect pest damage increases faba bean (Vicia faba) yield components but only in the absence of insect pollination","2022","10.1002/ece3.8686","公开题录"],["Quantifying crop pollinator dependence and its heterogeneity using multi‐level meta‐analysis","2021","10.1111/1365-2664.13830","公开题录"],["Yield benefits of additional pollination to faba bean vary with cultivar, scale, yield parameter and experimental method","2020","10.1038/s41598-020-58518-1","公开题录"],["Insect pollination reduces yield loss following heat stress in faba bean (vicia faba L.)","2016","10.1016/j.agee.2015.12.007","公开题录"],["Systemic Effects of Nitrate, Asparagine, and Glutamine on Nodulation and Biological Nitrogen Fixation in Soybean","2026","10.3390/plants15081187","公开题录"],["The indirect effect of nitrate on the soybean nodule growth and nitrogen fixation activity in relati…","2025","10.1186/s12870-025-07004-9","公开题录"],["Control of the rhizobium–legume symbiosis by the plant nitrogen demand is tightly integrated at the whole plant level and requires inter-organ systemic signaling","2023","10.3389/fpls.2023.1114840","公开题录"],["Self-organized vegetation patterns promote persistence of plant–pollinator mutualisms under environmental stress","2026","10.1371/journal.pesy.0000021","公开题录"],["Pollen carryover, pollinator movement, and spatial context impact the delivery of pollination services in apple orchards","2023","10.1002/eap.2917","公开题录"],["Niche Theory for Mutualism: A Graphical Approach to Plant-Pollinator Network Dynamics","2021","10.1086/712831","公开题录"],["Adaptive foraging allows the maintenance of biodiversity of pollination networks","2013","10.1111/j.1600-0706.2012.20830.x","公开题录"],["Functional–Structural Plant Model “GreenLab”: A State-of-the-Art Review","2024","10.34133/plantphenomics.0118","公开题录"],["Biophysical modelling as a tool for advancing plant science and engineering","2025","10.3389/fpls.2025.1693857","公开题录"],["The Virtual Plant Laboratory: a modern plant modelling framework in Julia","2025","10.1093/insilicoplants/diaf005","公开题录"],["Functional–Structural Plant Models Mission in Advancing Crop Science: Opportunities and Prospects","2021","10.3389/fpls.2021.747142","公开题录"],["Mathematical modeling of diurnal patterns of carbon allocation to shoot and root in Arabidopsis thaliana","2019","10.1038/s41540-018-0080-1","公开题录"],["Timescale separation and models of symbiosis: state space reduction, multiple attractors and initialization","2022","10.1093/conphys/coac026","公开题录"],["A Whole Leaf Comparative Study of Stomatal Conductance Models","2022","10.3389/fpls.2022.766975","公开题录"],["The Existence and Uniqueness of Solutions in the Leaf Photosynthesis‐Transpiration‐Stomatal Conductance Model for C3 Plants","2026","10.1111/gcb.70974","公开题录"],["CPlantBox, a whole-plant modelling framework for the simulation of water- and carbon-related processes","2020","10.1093/insilicoplants/diaa001","公开题录"],["Mycorrhizal associations change root functionality: a 3D modelling study on competitive interactions between plants for light and nutrients","2021","10.1111/nph.17435","公开题录"],["A simple three-dimensional macroscopic root water uptake model based on the hydraulic architecture approach","2012","10.5194/hess-16-2957-2012","公开题录"],["From hydraulic root architecture models to efficient macroscopic sink terms including perirhizal resistance  quantifying accuracy","2025","10.5194/hess-29-1759-2025","公开题录"],["Unravelling drivers of local adaptation through evolutionary functional–structural plant modelling","2024","10.1111/nph.20098","公开题录"],["T&C-CROP  representing mechanistic crop growth with a terrestrial biosphere model (T&C, v1.5) – model formulation and validation","2025","10.5194/gmd-18-1287-2025","公开题录"],["A SIMPLE crop model","2019","10.1016/j.eja.2019.01.009","公开题录"],["APSIM – Evolution towards a new generation of agricultural systems simulation","2014","10.1016/j.envsoft.2014.07.009","公开题录"],["Soybean-BioCro: a semi-mechanistic model of soybean growth","2022","10.1093/insilicoplants/diab032","公开题录"],["Seasonal climate conditions impact the effectiveness of improving photosynthesis to increase soybean yield","2023","10.1016/j.fcr.2023.108907","公开题录"],["Modeling symbiotic biological nitrogen fixation in grain legumes globally with LPJ-GUESS (v4.0, r102…","2022","10.5194/gmd-15-815-2022","公开题录"]];
const speciesList=[
'福白菊|Chrysanthemum morifolium Fubaiju|Fubaiju|福田河白菊|麻城福白菊|福白菊花|Fu Bai Ju',
'菊花|Chrysanthemum morifolium|Chrysanthemum × morifolium|Chrysanthemum|药用菊花|药菊|菊',
'大豆|Glycine max|soybean|soybeans|黄豆|毛豆','小麦|Triticum aestivum|wheat|冬小麦|春小麦|普通小麦','玉米|Zea mays|maize|corn|糯玉米|甜玉米','拟南芥|Arabidopsis thaliana|Arabidopsis','水稻|Oryza sativa|rice|稻米|稻',
'番茄|Solanum lycopersicum|tomato|西红柿','茶树|Camellia sinensis|tea plant|茶叶','棉花|Gossypium hirsutum|cotton','马铃薯|Solanum tuberosum|potato|土豆','甘薯|Ipomoea batatas|sweet potato|红薯','高粱|Sorghum bicolor|sorghum','油菜|Brassica napus|rapeseed|甘蓝型油菜','大麦|Hordeum vulgare|barley','向日葵|Helianthus annuus|sunflower','花生|Arachis hypogaea|peanut','蚕豆|Vicia faba|faba bean','豌豆|Pisum sativum|pea','生菜|Lactuca sativa|lettuce|莴苣','葡萄|Vitis vinifera|grapevine','苹果|Malus domestica|apple','草莓|Fragaria ananassa|strawberry','辣椒|Capsicum annuum|pepper','黄瓜|Cucumis sativus|cucumber','西瓜|Citrullus lanatus|watermelon','柑橘|Citrus','烟草|Nicotiana tabacum|tobacco','甘蔗|Saccharum officinarum|sugarcane','咖啡|Coffea|咖啡树','黄芪|Astragalus membranaceus','黄芩|Scutellaria baicalensis','甘草|Glycyrrhiza uralensis','人参|Panax ginseng','丹参|Salvia miltiorrhiza','青蒿|Artemisia annua|黄花蒿','金银花|Lonicera japonica','三七|Panax notoginseng','枸杞|Lycium barbarum','杜仲|Eucommia ulmoides','地黄|Rehmannia glutinosa','银杏|Ginkgo biloba','蓝莓|Vaccinium blueberry','薄荷|Mentha','当归|Angelica sinensis','黄连|Coptis chinensis','牡丹|Paeonia suffruticosa','蒲公英|Taraxacum','玫瑰|Rosa rugosa','水飞蓟|Silybum marianum','山药|Dioscorea polystachya','铁皮石斛|Dendrobium officinale'
].map(x=>x.split('|'));
const dictionary=[
'绿原酸|chlorogenic acid|5-caffeoylquinic acid|CGA','新绿原酸|neochlorogenic acid','异绿原酸A|isochlorogenic acid A|3,5-dicaffeoylquinic acid|3,5-DCQA|3,5-O-二咖啡酰奎尼酸','异绿原酸B|isochlorogenic acid B','异绿原酸C|isochlorogenic acid C','木犀草苷|luteoloside|luteolin-7-O-glucoside','木犀草素|luteolin','蒙花苷|linarin','芹菜素|apigenin','槲皮苷|quercitrin','槲皮素|quercetin','金合欢素|acacetin','黄酮|flavonoids|flavonoid','总黄酮|total flavonoids','总酚|total phenolics','酚酸|phenolic acids','多酚|polyphenols|polyphenol','花青素|anthocyanins|anthocyanin|花色苷','槲皮素苷|quercetin glycosides','咖啡酸|caffeic acid','阿魏酸|ferulic acid','芦丁|rutin','儿茶素|catechins|catechin','茶多酚|tea polyphenols','咖啡因|caffeine|咖啡碱','茶氨酸|theanine','表没食子儿茶素没食子酸酯|epigallocatechin gallate|EGCG','青蒿素|artemisinin','人参皂苷|ginsenosides|ginsenoside','丹参酮|tanshinones|tanshinone','丹酚酸B|salvianolic acid B','黄芩苷|baicalin','小檗碱|berberine','甘草酸|glycyrrhizic acid|glycyrrhizin','黄芪甲苷|astragaloside IV','大豆异黄酮|soy isoflavones','异黄酮|isoflavones|isoflavone','生物碱|alkaloids','皂苷|saponins','萜类|terpenoids','维生素C|ascorbic acid|vitamin C|抗坏血酸','胡萝卜素|carotene','类胡萝卜素|carotenoids|carotenoid','叶绿素|chlorophyll','番茄红素|lycopene','辣椒素|capsaicin','烟碱|nicotine|尼古丁','白藜芦醇|resveratrol','叶黄素|lutein','苹果酸|malic acid','柠檬酸|citric acid','葡萄糖|glucose','果糖|fructose','蔗糖|sucrose','海藻糖|trehalose','淀粉|starch','直链淀粉|amylose','支链淀粉|amylopectin','可溶性糖|soluble sugars|soluble sugar','果聚糖|fructans|fructan','多糖|polysaccharides|polysaccharide','中性多糖|neutral polysaccharides','酸性多糖|acidic polysaccharides','纤维素|cellulose','粗纤维|crude fiber','木质素|lignin','粗脂肪|crude fat','油脂|oil|seed oil|脂肪','脂质|lipids','三酰甘油|triacylglycerol|甘油三酯','油酸|oleic acid','亚油酸|linoleic acid','蛋白质|protein|proteins|蛋白','粗蛋白|crude protein','氨基酸|amino acids|amino acid','可溶性氨基酸|soluble amino acids','可溶性总氨基酸|total soluble amino acids','脯氨酸|proline','游离氨基酸|free amino acids','谷氨酸|glutamic acid','赖氨酸|lysine'
].map(x=>x.split('|'));
const clean=x=>String(x??'').normalize('NFKC').replace(/[\u0000-\u001f\u007f]/g,' ').replace(/\s+/g,' ').trim();
const norm=x=>clean(x).toLowerCase().replace(/[-\s·‐‑–—×’‘"']/g,'');
const esc=x=>x.replace(/[.*+?^$()|[\]\\]/g,'\\$&');
function matchWord(text,w){
 const s=clean(w);
 if(!s)return false;
 if(/[\u3400-\u9fff]/.test(s))return text.includes(s);
 return new RegExp('(?:^|[^A-Za-z0-9])'+esc(s).replace(/ /g,'[ ×-]+')+'(?=$|[^A-Za-z0-9])','i').test(text);
}
const terms=(rows,key)=>rows.find(a=>a.some(w=>norm(w)===norm(key)))||[key,key];
dictionary.push(['木犀草苷','luteolin-7-O-β-D-glucoside'],['海藻糖-6-磷酸','trehalose 6-phosphate','trehalose-6-phosphate'],['芹菜素-7-O-葡萄糖苷','apigenin-7-O-β-D-glucoside','apigenin-7-O-glucoside'],['木犀草素葡萄糖醛酸苷','luteolin-7-O-β-D-glucuronide','luteolin-7-O-glucuronide'],['木犀草素芸香糖苷','luteolin-7-O-β-D-rutinoside','luteolin-7-O-rutinoside']);
const chemicals=dictionary.flatMap(row=>row.map(w=>[w,row[0]])).sort((a,b)=>b[0].length-a[0].length);
const names=new Map(chemicals.map(([w,n])=>[norm(w),n]));
function extract(text,aim){
 let left=clean(text).replace(/\b(?:protein kinase|protein coding|gene expression|protein expression|protein synthesis|protein family|oil palm)\b/ig,'');
 const hits=[];
 for(const [word,label] of chemicals){
   if(!matchWord(left,word))continue;
   if(!hits.includes(label))hits.push(label);
   left=left.replace(new RegExp(esc(word),'gi'),' ');
 }
 if(aim && !names.has(norm(aim)) && matchWord(text,aim))hits.push(aim);
 return hits;
}
const validUrl=u=>/^https?:\/\/[^\s<>"]+$/i.test(u||'')?u:'';
const doiUrl=u=>/^10\.\d{4,9}\//.test(u)?validUrl('https://doi.org/'+u):validUrl(u);
function context(species,target){
 const name=clean(species).slice(0,90),aim=clean(target).slice(0,90);
 const group=terms(speciesList,name), key=group[0], genus=key==='福白菊'?'菊花':key;
 const chem=terms(dictionary,aim);
 const isKnown=catalog.some(r=>r[0]===genus||r[0]===key);
 const query=[group[1],chem[1]||'metabolite composition'].filter(Boolean).join(' ');
 const matches=text=>group.some(w=>w.length>=2&&matchWord(text,w));
 const related=text=>key==='福白菊'&&speciesList[1].some(w=>w.length>=2&&matchWord(text,w));
 return {name,aim,key,genus,query,known:isKnown,matches,related,wanted:chem[0]};
}
const normTitle=t=>norm(t).replace(/[^\p{L}\p{N}]/gu,'');
function unique(rows){
 const links=new Set(),titles=new Set();
 return rows.filter(r=>{
   const t=normTitle(r.title), u=clean(r.url).toLowerCase().replace(/[#?].*$/,'').replace(/\/$/,'');
   if(!t||titles.has(t)||u&&links.has(u))return false;
   titles.add(t);if(u)links.add(u);return true;
 });
}
const sources=catalog.map(([plant,author,year,title,uri,note,compounds,type,cultivar=''])=>({plant,author,year,title,url:doiUrl(uri),note,type,cultivar,chem:compounds?compounds.split(' '):[]}));
const library=unique([...sources,...archive.map(([title,year,doi,src])=>({title,year,url:doiUrl(doi),type:'题录',note:src+' · 根据 PDF 题名或文件名匹配，题名可能截短。请核实正文和发表年份。'}))]);
function local(species,target,extras=[]){return combine(species,target,extras,[])}
function combine(species,target,extras=[],onlineRecords=[]){
 const c=context(species,target),{name,aim,key,genus,wanted,query,known}=c;
 const list=[];
 function insert(r,scope,score,affinity,chem){
  list.push({...r,scope,score:score+(aim&&chem.includes(wanted)?12:0),affinity,chem});
 }
 for(const row of library){
  if(row.type==='题录'){
    const chem=extract(row.title,aim);
    const mixed=/intercrop|rhizosphere|competition|间作|套作|根际/i.test(row.title);
    if(c.matches(row.title)||c.related(row.title))insert(row,'本地题录',36,c.matches(row.title)?2:1,mixed?[]:chem);
    else if(aim&&chem.includes(wanted))insert(row,'跨物种 · 题录',19,0,[]);
    continue;
  }
  const r={...row,note:row.author+'，'+row.year+'。'+row.note+(row.chem.length?' 涉及'+row.chem.join('、')+'。':'')};
  if(row.plant===key || (key==='菊花'&&row.plant==='福白菊'))insert(r,row.plant+' · '+row.type,80,3,row.chem);
  else if(key==='福白菊'&&row.plant==='菊花')insert(r,(row.cultivar?'同种其他品种':'菊花品种待核')+' · '+row.type,58,1,row.chem);
  else if(row.plant==='通用')insert(r,'通用机制',22,0,[]);
  else if(aim&&row.chem.includes(wanted))insert(r,'跨物种 · '+row.plant,27,0,[]);
  else if([3,7,11,16,17].includes(sources.indexOf(row)))insert(r,'跨物种 · '+row.plant,15,0,[]);
 }
 for(const record of extras||[]){
   const title=clean(record.title||'补充摘录'),note=clean(record.note),text=title+' '+note;
   const direct=!!c.matches(text), near=c.related(text);
   const other=speciesList.some(a=>a.some(w=>w.length>1&&matchWord(text,w)));
   const affinity=direct?2:near?1:other?0:2;
   insert({title,note,url:validUrl(record.url),year:'',author:'本地摘录',type:'用户摘录'},'用户摘录 · '+(direct?'待核实':near?'近缘资料':other?'跨物种':'物种待核'),direct?95:other?29:75,affinity,affinity?extract(text,aim):[]);
 }
 for(const r of onlineRecords||[]){
   const text=r.title+' '+(r.note||'');
   if(!c.matches(text)&&!c.related(text))continue;
   insert({...r,url:validUrl(r.url),type:'在线题录'},'在线题录 · '+(r.provider||'待核实'),c.matches(text)?61:46,c.matches(text)?2:1,extract(text,aim));
 }
 const records=unique(list.sort((a,b)=>b.score-a.score));
 const byName=new Map();
 for(let i=0;i<records.length;i++){
   const r=records[i];
   if(!r.affinity)continue;
   for(const n of r.chem){
   const label=r.affinity===3?r.author+' '+r.year+' · '+r.type:r.scope+' · 待核线索';
     const source='['+(i+1)+'] '+label;
     const hit=byName.get(n);
     if(hit){hit.count++;if(hit.count<=3)hit.source+='；'+source}
     else byName.set(n,{name:n,source,count:1,rank:r.affinity});
   }
 }
 const components=[...byName.values()].sort((a,b)=>Number(b.name===wanted)-Number(a.name===wanted)||b.rank-a.rank||b.count-a.count).slice(0,24);
 const reuse=['按生育阶段区分初始储备、光合固定、呼吸和器官分配。先检查有无种子、插条或多年生储藏器官。'];
 const gaps=[];
 const tips={
  '菊花':['参照 Kang 等的器官竞争框架。去叶减少现有叶面积，摘心还会改变分枝，需分开比较。','需测品种的光周期响应、现蕾至采花时间、单位叶干重的面积及不同去叶比例后的恢复。'],
  '大豆':['按 Soybean-BioCro 的物候组织分配。把去叶、遮光和去荚分别视为源面积、光环境和库需求变化。','需测开花与结荚时点、不同叶位去叶后的冠层恢复、荚数及分期籽粒干重。'],
  '小麦':['参照 CN-Wheat，分开计算花后新同化物与花前积累后再动员的储备。','需测抽穗至开花时点、茎秆可溶性糖储量、再动员效率和灌浆速率。'],
  '玉米':['区分 C4 冠层光合与籽粒需求。密植去叶既影响总叶面积，也会改变下层受光。','需测叶位和密度、吐丝期、冠层截光、结粒数及籽粒灌浆进程。'],
  '拟南芥':['将种子储油动员与莲座叶昼夜碳分配衔接，检查向根输出和夜间消耗。','需测种子储油、子叶展开时点、昼夜叶淀粉变化及抽薹时间。'],
  '水稻':['将强弱势粒的库需求分开，结合灌浆期糖变化检查分配趋势。','需测分蘖动态、抽穗与开花日、不同穗位粒数和籽粒干重。']
 };
 if(tips[genus]){reuse.push(tips[genus][0]);gaps.push(tips[genus][1])}
 else {reuse.push('参考 GreenLab 的器官发生与分配思路，先核实生活史、光合类型、收获器官和生长期。');gaps.push('本地精选资料未覆盖该对象。需核实学名与品种，并补充起始干重、物候阈值、叶面积、光响应和器官干重序列。')}
 if(aim){
   const found=records.some(r=>r.affinity===3&&r.type==='实测'&&r.chem.includes(wanted));
   reuse.push('把'+aim+'含量与目标器官干重分开，用同一基准计算总量，避免把生长稀释当成降解。');
   gaps.push((found?'已有相关成分观测，仍缺':'尚未核实直接匹配的定量实测。需查找')+aim+'在同一器官的分期含量、合成和损失速率，以及对照与处理的配对数据。');
 }else gaps.push('先选目标器官和成分，核实取样期、干鲜重基准与测量单位。题名或摘要只提供待查线索。');
 gaps.push('需要独立批次的气象、管理和分器官干重记录，检验模型能否迁移。');
 return {records,components,reuse,gaps,query,known};
}
function decodeAbstract(index){
 const words=[];
 for(const [w,positions] of Object.entries(index||{}))if(Array.isArray(positions))for(const p of positions)if(Number.isInteger(p)&&p>=0&&p<450)words[p]=w;
 return words.join(' ');
}
const strip=t=>clean(String(t||'').replace(/<[^>]*>/g,' ').replace(/&amp;/gi,'&').replace(/&nbsp;/gi,' '));
async function fetchPapers(provider,c){
 const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),12000);
 const oa=provider==='OpenAlex';
 const q=encodeURIComponent(c.query);
 const u=oa?'https://api.openalex.org/works?per-page=12&select=display_name,doi,id,publication_year,abstract_inverted_index,is_retracted&search='+q:'https://api.crossref.org/works?rows=12&filter=type:journal-article&select=title,DOI,published,abstract&query.bibliographic='+q;
 try{
  const resp=await fetch(u,{signal:ctl.signal,credentials:'omit',referrerPolicy:'no-referrer'});
  if(!resp.ok)throw Error('HTTP '+resp.status);
  const payload=await resp.json(),rows=oa?payload.results:payload.message?.items;
  if(!Array.isArray(rows))throw Error('格式异常');
  return rows.filter(x=>!x.is_retracted).map(x=>{
   const title=strip(oa?x.display_name:x.title?.[0]);
   const abstract=strip(oa?decodeAbstract(x.abstract_inverted_index):x.abstract);
   const year=oa?x.publication_year:x.published?.['date-parts']?.[0]?.[0];
   const url=validUrl(oa?x.doi||x.id:doiUrl(x.DOI));
   if(!title||!url||/^(?:withdrawn|retracted|correction:|erratum:)/i.test(title))return null;
   if(!c.matches(title)&&!c.related(title)&&!c.matches(abstract))return null;
   const targetIn=c.aim&&extract(abstract+' '+title,c.aim).includes(c.wanted);
   const sentences=abstract.split(/(?<=[.!?。])\s+/);
   let snippet=sentences.find(s=>targetIn&&extract(s,c.aim).includes(c.wanted))||sentences.find(s=>extract(s,'').length>0)||abstract;
   const words=snippet.split(/\s+/);
   if(words.length>22)snippet=words.slice(0,22).join(' ')+'…';
   if(snippet.length>180)snippet=snippet.slice(0,178)+'…';
   return {title,url,year:year||'',scope:'在线题录',provider,note:'仅供定位，物种、处理及实测方法须核对原文。'+(snippet?' 摘要片段 · '+snippet:' 暂无摘要。'),priority:(c.matches(title)?3:0)+(targetIn?4:0)+(abstract?1:0)};
  }).filter(Boolean);
 }finally{clearTimeout(timer)}
}
const cache=new Map();
async function online(species,target){
 const c=context(species,target),query=c.query;
 if(!c.name||/[:\/\\@#<>\r\n]|(?:\.pdf|\.zip|\.docx?)\b/i.test(String(species||'')+' '+String(target||''))||String(species||'').length>90||String(target||'').length>90)return {records:[],query:'',notice:'请仅填写植物名和简短成分名，已保留本地结果。'};
 const saved=cache.get(query);if(saved&&Date.now()-saved.when<120000)return saved.value;
 const providers=['OpenAlex','Crossref'];
 const responses=await Promise.allSettled(providers.map(p=>fetchPapers(p,c)));
 const missing=providers.filter((_,i)=>responses[i].status==='rejected');
 const records=unique(responses.flatMap(r=>r.value||[]).sort((a,b)=>b.priority-a.priority)).slice(0,12);
 const notice=(missing.length?missing.join('、')+' 暂不可用。':'')+(records.length?'在线匹配 '+records.length+' 条候选题录，与本地结果合并去重。':'未取得匹配的在线题录，使用本地资料。');
 const value={query,records,notice};if(records.length)cache.set(query,{when:Date.now(),value});return value;
}
G.PlantSearch=Object.freeze({local,online,combine,count:library.length,curated:sources.length});
})(globalThis);

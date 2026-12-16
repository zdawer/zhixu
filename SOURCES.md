# 资料来源和范围

公开版本保留复算所需的题录、数学关系、参数和实验样例。完整论文、研究资料压缩包、私人对话、个人凭据及本机缓存均未随仓库发布。

## 福白菊

[文献观测来源](https://xdspkj.alljournals.cn/xdspkj/article/pdf/20251123)用于展示不同样品的成分观测。跨年份或不同器官的样品没有拼成同一批植株的逐日数据。`src/flower-model.js` 中的日步长模拟与这些观测分开表示，参数、假设和来源可从「福白菊实验」的「方程检验」查看。

## 作物建模和实验设计

- 试验样例引用 [DSSAT 作物数据仓库](https://github.com/DSSAT/dssat-csm-data)，部分案例使用[固定数据版本](https://github.com/DSSAT/dssat-csm-data/tree/99c95b340acb9515c2d0a8ab582f5fbbf076f345)。研究输入中保留来源、试验编号、日期和处理信息。使用时请追溯原试验及其数据条款。
- `src/paper-catalogue.js` 是带 DOI 的压缩题录索引。数值表及数学关系经过重新排版，仅部分题录有可计算内容。
- `src/paper-equations.js` 包含用于示例的结构化记录和解析器。可按题录的 DOI 或 PMC 编号回到论文核对模型定义、单位和适用范围。
- `src/assembly-inputs.js`、`src/sampling-inputs.js`、`src/sequence-inputs.js` 与 `src/decision-inputs.js` 保存相应分析的输入和部分参考运行结果。模拟干预、独立实测和历史条件下的回放在分析中分别标注。
- 选择联网检索后，可能访问 OpenAlex、Crossref、PubMed、PMC 等开放接口。自行导入或下载资料时，应检查对应来源的访问、引用和再分发条件。

## 复现和解释

请记录版本、数据来源、作物与品种、起点、处理日、环境、误差、预算、选用的模型和观测窗口。报告里的拟合分数或排序不代表真实模型的后验概率。相同历史数据的反复回放也不等同于新的田间验证。

MIT 许可证适用于本项目原创程序和文档。第三方材料保留自身的作者、来源和许可条件。

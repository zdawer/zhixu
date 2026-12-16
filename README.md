# 植序 · ZhiXu

植序是一个中文植物生长建模与实验设计工作台。可以从一株福白菊的逐日变化开始，查看摘叶后各器官干重和碳分配的模拟轨迹，再用大豆、鹰嘴豆案例研究哪些观测有助于选择处理方案。

**[打开植序 · GitHub Pages](https://zdawer.github.io/zhixu/)**

[福白菊生长回放](https://zdawer.github.io/zhixu/#sim) · [研究对话](https://zdawer.github.io/zhixu/#chat) · [跨论文组装](https://zdawer.github.io/zhixu/#assembly) · [摘叶决策](https://zdawer.github.io/zhixu/#choice)

## 先试一次摘叶实验

1. 进入福白菊实验。默认显示适采日。按播放键即可从第 0 天开始回放，1 倍速每秒前进 6 个模拟日。
2. 点击处理日，来回查看第 54 天与第 55 天。默认处理是在定植后第 55 天摘去 30% 的叶片，对照组不摘叶。
3. 切换处理组和对照组，查看器官、碳分配、碳源和绿原酸。点击图上的日期或直接拖动时间轴，展开逐日读数核对数值。
4. 在实验条件中改用种子起点或调整温度，查看生育阶段和适采日怎样变化。可放大植株，用 Esc 返回。

**科学边界**　福白菊采用尚未完成田间校准的日步长模型。形态图由器官碳库、干重和物候驱动，株高、叶片数量与花朵数量仅作示意。摘叶比例是情景输入。模型计算结果不能直接作为生产建议。

## 三个工作区

| 工作区 | 可以做的事 |
| --- | --- |
| 研究对话 | 用中文追问、设置预算、调整误差、录入读数或定位工具。可尝试“大豆摘叶前最少测什么？”和“为什么不够？” |
| 文献与建模 | 检索题录，浏览结构化方程与参数，组装和比较生长模型，检查量纲与碳收支 |
| 实验与决策 | 对比固定和逐次采样方案，寻找可能改变行动的情景对，检验给定损失容限下是否存在足够的观测方案 |

可复用的是数据接口和算法。更换物种时，需要提供相容的方程、参数、物候和观测记录。题录命中数、可提取方程的文献数和实际用于计算的模型数应分别理解。最低成本与不可判定的结论受候选机制、允许误差、观测窗口及成本表约束。

## 从源码运行

使用 Node.js 22 或更新版本。构建与自检只用 Node.js 内置模块。

```sh
git clone https://github.com/zdawer/zhixu.git
cd zhixu
node build.cjs
node check.cjs
```

打开 `dist/index.html` 即可使用浏览器内置的模型、对话和示例。静态部署只需发布 `dist` 目录。对话和临时修改会随刷新清空，请预先导出。

### 发布到 GitHub Pages

源码在 `main` 分支。[在线版](https://zdawer.github.io/zhixu/)由 [`gh-pages` 分支](https://github.com/zdawer/zhixu/tree/gh-pages)的根目录发布。更新网页时，先在 `main` 运行上面的构建和自检，再将 `dist/index.html` 提交为 `gh-pages` 根目录的 `index.html`，保留 `.nojekyll`。GitHub 会在发布分支更新后部署新版本。

### 可选本机服务

```sh
node server/proxy.cjs --free
```

从终端打印的本机地址打开。服务仅监听 `127.0.0.1`，可以按需查询开放论文与田间记录。公开演示使用已整理的示例，本机服务还可以检索和解析新资料。外部服务的可用性、数据授权与覆盖度会影响结果。

如需模型答疑，可在本机运行 `node server/proxy.cjs`，按终端提示设置个人密钥，再在页面单独选择 AI 答疑。不要把密钥写进源码、对话或提交记录。每次调用可能计费。公网演示不提供共享密钥或共享推理代理。

## 代码导航

| 路径 | 内容 |
| --- | --- |
| `src/flower-model.js` | 福白菊日步长模型、适采判定与碳平衡 |
| `src/player.js`、`src/specimen.js`、`src/garden.css` | 回放、交互曲线与矢量植株 |
| `src/paper-equations.js`、`src/crop-extraction.js`、`src/assembly.js` | 文献结构化、方程识别与候选模型组装 |
| `src/sampling-design.js`、`src/sequence.js`、`src/decisions.js` | 采样设计、序贯更新、决策损失和反例搜索 |
| `src/language.js`、`src/response.js`、`src/conversation.js` | 对话意图、回答生成与工作台交互 |
| `server/` | 仅供本机使用的可选文献及模型接口 |
| `build.cjs`、`check.cjs` | 单页构建与离线回归测试 |

`src/index.html` 是构建模板。为保留浏览器脚本作用域和既有执行顺序，部分文件用 `// @next-script` 标记经典脚本的边界。

## 授权和数据

原创程序及配套文档采用 [MIT 许可证](LICENSE)。第三方论文、原始试验记录和外部数据库遵循各自来源的许可与引用要求。详见[资料来源和范围](SOURCES.md)。

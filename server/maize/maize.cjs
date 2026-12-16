'use strict'
const {parse, first, all, elements, plain, plainLabel, value} = require('../xml.cjs')

// Only evaluate the supported Beer–Lambert relation, never executable text from a paper.
function predict(k, lai) {
  if (!Number.isFinite(k) || k <= 0 || !Number.isFinite(lai) || lai < 0) return null
  return -Math.expm1(-k * lai)
}

function isInterception(text) {
  const math = text.normalize('NFKC')
    .replace(/\\(?:mathrm|text|operatorname)\{([a-z]+)\}/gi, '$1')
    .replace(/\{e\}/g, 'e').replace(/\^\{([^{}]+)\}/g, '^($1)')
    .replace(/\\(?:cdot|times)\b|[·⋅×\u2062]/g,'*')
    .replace(/[\s\u2061]/gu,'').replace(/[−–]/g,'-').replace(/[.,]$/,'')
  return /^(?:fPARi|fIPAR|fPAR)=1-(?:e\^|exp)\(-(?:k\*?LAI|LAI\*?k)\)$/i.test(math)
}

function equation(body) {
  for (const [i, node] of all(body, 'disp-formula').entries()) {
    // If both encodings exist, reject disagreements rather than choosing the matching one.
    const versions = [...all(node,'math'), ...all(node,'tex-math')].map(plain)
    if (!versions.length || !versions.every(isInterception)) continue
    return {rawFormula: versions[0], formulaLoc: '式 ' + (plainLabel(node) || '#' + (i+1))}
  }
}

// Explicit observed LAI range, kept separate from the fitted coefficient and its uncertainty.
function domain(paragraphs) {
  const ranges = new Map()
  for (const text of paragraphs) {
    const found = text.matchAll(/\b(?:LAI|leaf area index)(?: values)? (?:ranged|varied|ranges|varies) (?:from|between) (\d+(?:\.\d+)?) (?:and|to) (\d+(?:\.\d+)?)(?![\dEe]|\.\d|\s*%)/gi)
    for (const [raw,a,b] of found) {
      const min = Number(a), max = Number(b)
      if (Number.isFinite(max) && min < max) ranges.set([min,max].join(','), {min,max,raw})
    }
  }
  if (ranges.size === 1) return [...ranges.values()][0]
}

const methods = [
  /^Bayesian(?: \(beta\))?$/i, /^MLE \(beta\)$/i, /^LSE$/i, /^MLE \(normal\)$/i, /^LogTLM$/i,
  /^(?:k|(?:light )?extinction coefficient \(k\))$/i
]
function estimates(wrap, index) {
  const caption = value(wrap,'caption')
  if (!/\b(?:estimates? of k\b|(?:light )?extinction coefficients?\b.*?\bk\b)/i.test(caption)) return []
  const table = all(wrap,'table')[0]
  const heads = all(first(table,'thead'),'tr'), rows = all(first(table,'tbody'),'tr')
  if (heads.length !== 1 || rows.length > 200) return []
  function cells(row) {
    const fields = elements(row).filter(n => n.tag === 'td' || n.tag === 'th')
    if (fields.some(n => /\b(?:rowspan|colspan)=["'](?!1["'])/.test(n.attrs))) return []
    return fields.map(plain)
  }
  const headers = cells(heads[0])
  if (headers.length > 25 || new Set(headers).size !== headers.length) return []
  const groupIndex = headers.findIndex(s => /^(?:genotype|cultivar|hybrid|treatment|variety)$/i.test(s))
  if (groupIndex === -1) return []
  const label = plainLabel(wrap) || '表 ' + (index+1)
  const records = rows.map(cells).filter(row => row.length === headers.length)
  const parsed = []
  for (const rule of methods) {
    const i = headers.findIndex(s => rule.test(s))
    if (i === -1) continue
    const method = headers[i]
    for (const row of records) {
      const cultivar = row[groupIndex], raw = row[i]
      if (!cultivar || cultivar.length > 85 || raw.length > 100) continue
      const m = raw.match(/^(\d+(?:\.\d+)?)(?:\s*\((\d+(?:\.\d+)?)\s*[–−-]\s*(\d+(?:\.\d+)?)\))?$/)
      if (!m || !(Number(m[1]) > 0)) continue
      const k = Number(m[1])
      if (m[2] && !(Number(m[2]) > 0 && Number(m[2]) <= k && k <= Number(m[3]))) continue
      const group = cultivar + ' · ' + method
      const parameter = {key:'k',label:'冠层消光系数',value:k,unit:'1',loc:label+' · '+group,raw}
      if (m[2]) parameter.interval = {lower:Number(m[2]),upper:Number(m[3]),level:caption.match(/\d+(?:\.\d+)?%/)?.[0] || ''}
      parsed.push({parameter,group,method})
    }
  }
  return parsed
}

function extract(xml, meta = {}) {
  if (typeof xml !== 'string') return []
  let articles
  try { articles = all(parse(xml),'article') } catch { return [] }
  if (articles.length !== 1) return []
  const article = articles[0], body = first(article,'body')
  const ids = all(first(article,'front'),'article-id')
  const id = plain(ids.find(n => /\bpub-id-type=["'](?:pmcid|pmc|pmcaid)["']/.test(n.attrs)))
  if (meta?.id && id && String(meta.id).replace(/^PMC/,'') !== id.replace(/^PMC/,'')) return []
  if (Array.isArray(meta?.names) && meta.names.length) {
    const words = s => ' ' + String(s).normalize('NFKC').toLowerCase().replace(/[^\p{L}\d]+/gu,' ').trim() + ' '
    const title = words(plain(all(first(article,'front'),'article-title')[0]))
    if (!meta.names.some(name => title.includes(words(name)))) return []
  }
  const eq = equation(body)
  if (!eq) return []
  const paragraphs = all(body,'p').map(plain)
  if (!paragraphs.some(s => /\bk is (?:the |a )?(?:light )?extinction coefficient\b/i.test(s))) return []
  const range = domain(paragraphs)
  if (!range) return []
  const {min,max} = range
  const cards = []
  for (const [i, wrap] of all(body,'table-wrap').entries()) {
    for (const {group,parameter,method} of estimates(wrap,i)) {
      const k = parameter.value
      // Sample the article's pooled domain on a uniform grid. These are model outputs.
      const points = Array.from({length:101}, (_,j) => {
        const x = j === 100 ? max : min + (max-min)*j/100
        return {x,y:predict(k,x)}
      })
      if (!points.every(({x,y},j) => Number.isFinite(y) && y >= 0 && y <= 1 &&
          (j === 0 || (x > points[j-1].x && y >= points[j-1].y)))) continue
      const assumptions = [
        '论文报告的整体叶面积指数范围为 ' + min + '–' + max + '，各组可能只覆盖其中一部分。',
        '每组采用固定的 k。曲线由方程计算，未重新拟合观测数据。跨品种或种植条件使用需验证。',
        '截光比例是光合有效辐射被冠层截获的份额。估算生物量还需入射辐射和辐射利用效率。'
      ]
      if (parameter.interval) assumptions.push('仅代入表中中心值，括号内为 k 的区间，未传播至截光曲线。')
      cards.push({
        kind:'beer-par',name:'冠层光合有效辐射截获比例',group,
        formula:'fPARi = 1 − exp(−k × LAI)', ...eq, parameters:[parameter],
        xLabel:'叶面积指数 LAI',xUnit:'m²/m²',yLabel:'光合有效辐射截获比例 fPARi',yUnit:'1',
        points,domain:range,assumptions,
        summary:group+' 的消光系数 k = '+k+'。当 LAI 从 '+min+' 增加到 '+max+'，模型计算的截光比例从 '+(100*points[0].y).toFixed(1)+'% 增加到 '+(100*points.at(-1).y).toFixed(1)+'%。',
        checks:['已核对指数项的负号、k 与 LAI 的乘积及截光方程。','k 为正值，全部计算点均在 [0, 1] 内且随 LAI 单调不减。',range.raw],
        method
      })
    }
  }
  return cards
}

module.exports = {extract,predict}

'use strict'
const { parse, first, all, elements, render, plain, plainLabel, clean, value } = require('../xml.cjs')

// Only recognize a three-parameter logistic with the scale in the denominator.
// Capture the parameter names from MathML, then join them to the table by name.
const shape = /^([A-Za-z])=\(([A-Za-z])\)\/\(1\+e\^\(-\(\(([A-Za-z])-([A-Za-z])\)\)\/\(([A-Za-z])\)\)\)$/
const compact = s => s.replace(/\s+/g, '').replace(/[−–]/g, '-')
const axes = [
  [/days? (?:after|from|since) emergence\b/i, '出苗后天数', 'DAE'],
  [/days? (?:after|from|since) sowing\b/i, '播种后天数', 'DAS'],
  [/days? (?:after|from|since) planting\b/i, '种植后天数', 'DAP'],
  [/days? (?:after|from|since) transplanting\b/i, '移栽后天数', 'DAT']
]
const outcomes = [
  [/^(?:DM|dry matter(?: \(DM\))?|dry mass|biomass) accumulation$/i, /\bDM\b|dry matter|dry mass|biomass/i, '干物质积累量'],
  [/^(?:N|nitrogen(?: \(N\))?) accumulation$/i, /\bN\b|nitrogen/i, '氮积累量']
]

function findModels (body) {
  const candidates = []
  for (const eq of all(body, 'disp-formula')) {
    const rawFormula = clean(eq.children.map(render).join(''))
    const m = shape.exec(compact(rawFormula))
    if (!m || new Set(m.slice(1)).size !== 5 || all(eq, 'msup').length !== 1) continue
    const fractions = all(eq, 'mfrac')
    if (fractions.length !== 1 || all(fractions[0], 'mfrac').length !== 1) continue
    const [, y, a, t, b, c] = m
    const base = compact(plain(elements(all(eq, 'msup')[0])[0]))
    if (base !== 'e' && base !== '1+e') continue
    candidates.push({ eq, rawFormula, y, a, t, b, c, ambiguous: base === '1+e' })
  }
  return candidates
}

function locate (body, model) {
  // Work in the nearest section to avoid borrowing units or a derivative from another model.
  let section = body
  while (true) {
    const inner = all(section, 'sec').find(s => all(s, 'disp-formula').includes(model.eq))
    if (!inner) break
    section = inner
  }
  const { eq, t, a, b, c, y, ambiguous } = model
  const nodes = all(section, 'disp-formula')
  const loc = n => '式 ' + (plainLabel(n) || '#' + (nodes.indexOf(n) + 1))
  const formulaLoc = [value(section, 'title').slice(0, 80), loc(eq)].filter(Boolean).join(' · ')
  const definition = all(section, 'p').map(plain).find(p =>
    p.includes('d' + y + '/d' + t) && /\baccumulation\b/i.test(p) &&
    /kgha\^\(-1\)(?:d|day)\^\(-1\)/i.test(compact(p)) && axes.some(([re]) => re.test(p)))
  if (!definition) return
  const matching = axes.filter(([re]) => re.test(definition))
  if (matching.length !== 1) return
  const [, axis, abbr] = matching[0]
  const assumptions = []
  // Some JATS gives the whole "1+e" as the base of msup. It is unsafe to infer
  // intent from that form alone. Require all three independent inflection identities.
  if (ambiguous) {
    const formulas = nodes.map(n => compact(n.children.map(render).join('')))
    const conditions = [s => s === t + '=' + b,
      s => s.includes('/(d' + t + ')') && s.replace(/[.·×*]/g, '').endsWith('=(' + a + ')/(4' + c + ')'),
      s => s.includes('=0)') && s.endsWith('=(' + a + ')/(2)')]
    const support = conditions.map(test => nodes[formulas.findIndex(test)])
    if (support.some(n => !n)) return
    assumptions.push('原文 XML 将 1+e 整体标为幂的底数。根据' + support.map(loc).join('、') + ' 给出的拐点、最大速率和半量关系，计算时仅对 e 取幂。')
  }
  return { formulaLoc, definition, axis, abbr, assumptions }
}

function number (s) {
  if (typeof s !== 'string' || s.length > 30 || !/^(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?$/.test(s)) return
  const n = Number(s.replaceAll(',', ''))
  if (Number.isFinite(n) && n > 0) return n
}

// The table may repeat a local header inside tbody. Never carry values from one
// group into another, or treat SE/CI and test statistics as parameter estimates.
function tableGroups (wrap, index, model, context) {
  const table = all(wrap, 'table')[0]
  const records = all(table, 'tr')
  if (!records.length || records.length > 300) return []
  const groups = []
  const keys = [model.a, model.b, model.c]
  let title = value(wrap, 'caption').replace(/\.$/, '')
  let group
  for (const row of records) {
    const cells = elements(row).filter(n => n.tag === 'th' || n.tag === 'td')
    const strings = cells.map(plain)
    if (cells.length === 1) {
      title = strings[0]
      group = undefined
      continue
    }
    const nameColumn = strings.findIndex(s => /^(?:parameter|symbol)$/i.test(s))
    if (nameColumn !== -1) {
      group = undefined
      const outcome = outcomes.find(([re, hint]) => re.test(title) && hint.test(context.definition))
      const estimates = strings.map((s, i) => /^(?:value|estimate)$/i.test(s) ? i : -1).filter(i => i >= 0)
      if (!outcome || estimates.length !== 1) continue
      const column = estimates[0]
      if (cells.slice(0, Math.max(nameColumn, column) + 1).some(n => /\bcolspan=["'](?!1["'])/.test(n.attrs))) continue
      const loc = (plainLabel(wrap) || '表 ' + (index + 1)) + ' · ' + title
      group = { title, label: outcome[2], loc, nameColumn, column, colName: strings[column], values: new Map() }
      groups.push(group)
      continue
    }
    if (!group) continue
    const key = strings[group.nameColumn]
    if (!keys.includes(key)) continue
    const raw = strings[group.column]
    const value = number(raw)
    if (!value || group.values.has(key) || cells.some(n => /\b(?:col|row)span=["'](?!1["'])/.test(n.attrs))) {
      group.invalid = true
      continue
    }
    const loc = group.loc + ' · ' + key + ' 行 · ' + group.colName + ' 列'
    group.values.set(key, { key, value, raw, loc })
  }
  return groups.filter(g => !g.invalid && g.values.size === keys.length)
}

const display = n => String(Number(n.toFixed(2)))
function compute (model, context, group, cultivar) {
  const { y, t, rawFormula } = model
  const { axis, abbr, assumptions, formulaLoc } = context
  const parameters = [model.a, model.b, model.c].map((key, i) => ({
    ...group.values.get(key),
    label: ['渐近上限', '积累速率达峰时间', '时间尺度'][i],
    unit: i ? 'd' : 'kg/ha'
  }))
  const [a, b, c] = parameters.map(p => p.value)
  const curve = x => a / (1 + Math.exp(-(x - b) / c))
  const peak = a / (4 * c)
  const half = curve(b)
  const h = c * 0.0001
  const slope = (curve(b + h) - curve(b - h)) / (2 * h)
  if (!Number.isFinite(peak) || !Number.isFinite(slope) || Math.abs(peak - slope) > 1e-6 * peak) return
  // Plot to 95% of the fitted asymptote, preserving the exact fitted inflection time.
  const last = Math.ceil(b + c * Math.log(19))
  if (!Number.isSafeInteger(last) || last < 1) return
  const steps = Math.min(last, 198)
  const times = Array.from({ length: steps + 1 }, (_, i) => Math.round(last * i / steps))
  if (!times.includes(b)) times.push(b)
  const points = times.sort((x, y) => x - y).map(x => ({ x, y: curve(x) }))
  if (!points.every((p, i) => Number.isFinite(p.y) && p.y >= 0 && p.y <= a && (!i || p.y >= points[i - 1].y))) return
  const start = axis.replace('天数', '')
  return {
    name: group.label + '随' + axis + '的变化', kind: 'logistic',
    formula: y + ' = ' + model.a + ' / (1 + exp(−(' + t + ' − ' + model.b + ') / ' + model.c + '))',
    rawFormula, formulaLoc, group: group.title, parameters, points,
    xLabel: axis + '（' + abbr + '）', xUnit: 'd', yLabel: group.label, yUnit: 'kg/ha',
    summary: start + ' ' + display(b) + ' 天时，' + group.label + '达到 ' + display(half) + ' kg/ha，积累速率最高，约为 ' + display(peak) + ' kg/(ha·d)。',
    assumptions: [...assumptions,
      '从' + start + '第 0 天画到积累量达到拟合上限 95% 的首个整日。终点仅用于展示，不代表收获日期。',
      (cultivar ? '试验品种为 ' + cultivar + '。' : '') + '仅复现原试验的经验拟合，外推到其他品种或环境需重新验证。'],
    checks: ['拐点处积累量等于拟合上限的一半，曲线单调不减。',
      '用拐点两侧的差分估计斜率，结果与 ' + model.a + '/(4' + model.c + ') 一致。']
  }
}

function extract (xml, meta = {}) {
  if (typeof xml !== 'string' || !xml || xml.length > 8200000) return []
  let root
  try { root = parse(xml) } catch { return [] }
  const articles = all(root, 'article')
  const article = articles.find(n => {
    const ids = all(first(n, 'front'), 'article-id').filter(x => /\bpub-id-type=["'](?:pmcid|pmc|pmcaid)["']/.test(x.attrs))
    return !meta?.id || !ids.length || ids.some(x => plain(x).replace(/^PMC/, '') === String(meta.id).replace(/^PMC/, ''))
  })
  const body = first(article, 'body')
  if (!body) return []
  const models = findModels(body)
  if (models.length !== 1) return []
  const [model] = models
  const context = locate(body, model)
  if (!context) return []
  const cultivar = all(body, 'p').map(plain).map(s => s.match(/\bcultivar (?:used )?was [‘'"]([^’'"]{1,60})[’'"]/i)?.[1]).find(Boolean)
  const groups = all(body, 'table-wrap').slice(0, 60).flatMap((w, i) => tableGroups(w, i, model, context))
  return groups.filter(g => groups.filter(h => h.label === g.label).length === 1)
    .map(g => compute(model, context, g, cultivar)).filter(Boolean)
}

module.exports = { extract }

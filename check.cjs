'use strict'
// Run with node check.cjs after building. These checks make no external requests.
const test = require('node:test')
const assert = require('node:assert/strict')
const path = require('node:path')
const fs = require('node:fs')
const vm = require('node:vm')
const {gunzipSync} = require('node:zlib')
const {render} = require('./build.cjs')
const read = f => fs.readFileSync(path.join(__dirname, f), 'utf8')
const html = read('dist/index.html')
const scope = vm.createContext({}, {codeGeneration:{strings:false, wasm:false}})
vm.runInContext(read('src/flower-model.js'), scope)
vm.runInContext(read('src/specimen.js'), scope)
const M = scope.PlantModel

test('The single HTML page matches its sources and has no local proxy session', () => {
  assert.equal(render() === html, true)
  assert.ok(!/<meta[^>]+name=["']plant-(?:session|key-ready)/i.test(html))
  assert.match(html,/id="gsPlay"/)
  assert.match(html,/id="tcInput"/)
  assert.match(html,/id="choice"/)
})
test('Both starting points and all three growth variants conserve carbon', () => {
  for (const start of ['seed','cutting']) for (const variant of Object.keys(M.variants)) {
    const trial = M.run({...M.defaults,start,variant})
    assert.equal(trial.rows[0].day, 0)
    assert.equal(trial.rows.at(-1).stage, '适采')
    assert.equal(trial.rows.length,trial.stages.at(-1).day+1)
    assert.ok(trial.summary.maxError < 1e-8)
    for (const {day,label} of trial.stages) {
      const row = trial.rows[day]
      assert.equal(row.stage,label)
      const svg = scope.plant(row,trial.rows.at(-1),trial)
      assert.match(svg,/^<svg/)
      assert.doesNotMatch(svg,/NaN|undefined|Infinity/)
    }
  }
})
test('Defoliation leaves the earlier trajectory intact', () => {
  const p = {...M.defaults}
  const a = M.run({...p,cut:0}), b = M.run(p)
  assert.deepEqual(a.rows.slice(0,p.day), b.rows.slice(0,p.day))
  assert.ok(b.rows[p.day].leaf < a.rows[p.day].leaf)
  assert.ok(b.rows[p.day].removed > 0)
  assert.equal(b.rows.at(-1).day,120)
  assert.equal(b.rows.at(-1).flower.toFixed(2),'37.62')
  assert.ok(M.run({...p,temp:19}).rows.length>b.rows.length)
})
test('The bibliography is a DOI index, without uploaded file paths', () => {
  const pack=html.match(/globalThis\.PaperPack='([A-Za-z0-9+/=]+)'/)[1]
  const records=JSON.parse(gunzipSync(Buffer.from(pack,'base64')))
  assert.ok(records.length>0)
  for (const r of records) {
    assert.match(r.doi,/^10\./)
    assert.doesNotMatch(JSON.stringify(r),/file:\/\/|[a-z]:[\\/]+users|\.pdf\b|\.zip\b|\.docx\b/i)
  }
})
test('Optional local service can read the structured examples without the original documents', () => {
  const {offline} = require('./server/harvest.cjs')
  assert.equal(offline(['soybean']).length,4)
  assert.equal(offline(['maize']).length,3)
  assert.equal(offline(['unknown-species-for-test']).length,0)
})

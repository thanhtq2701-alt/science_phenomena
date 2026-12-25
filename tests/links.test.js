/**
 * Link chia sẻ và tìm kiếm: chạy đúng code mà trang dùng (web/js/core/links.js, lang.js).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadSims } from '../tools/build-catalog.js';
import { defaultParams } from '../web/js/core/engine.js';
import { applyQuery, parseHash, simQuery } from '../web/js/core/links.js';
import { plainText } from '../web/js/core/lang.js';

const all = await loadSims();
const sims = Object.fromEntries(all.map((s) => [s.id, s]));
/** Controls of a simulation after opening a link such as physics-boyle?V=1.5 */
const open = (link) => { const { arg, query } = parseHash('#/sim/' + link); return applyQuery(sims[arg], defaultParams(sims[arg]), query); };
const isRange = (spec) => (spec.type || 'range') === 'range';
/** Every value the control can have on the page */
const valuesOf = (spec) => {
  if (spec.type === 'toggle') return [true, false];
  if (spec.type === 'select') return spec.options.map((o) => o[0]);
  const step = spec.step ?? 1, count = Math.round((spec.max - spec.min) / step);
  return Array.from({ length: count + 1 }, (_, i) => Number((spec.min + i * step).toFixed(6)));
};

test('link chia sẻ của cả 81 bài mở lại đúng giá trị, ở mọi nấc của mọi điều khiển', () => {
  let checked = 0;
  for (const sim of all) for (const spec of sim.params || []) for (const value of valuesOf(spec)) {
    const params = { ...defaultParams(sim), [spec.key]: value };
    assert.deepEqual(open(`${sim.id}?${simQuery(sim, params)}`), params, `${sim.id}: ${spec.key} = ${value}`);
    checked++;
  }
  assert.ok(checked > 5000, `mới kiểm ${checked} giá trị`);
  assert.equal(simQuery(sims['physics-boyle'], defaultParams(sims['physics-boyle'])), '', 'giá trị mặc định thì link không cần tham số');
});

test('link có giá trị lệch nấc, ngoài khoảng, rỗng hoặc sai: bài vẫn nhận giá trị hợp lệ', () => {
  const defaults = (id) => defaultParams(sims[id]);
  assert.equal(open('physics-gas-pressure?N=91.5').N % 1, 0, 'số phân tử phải nguyên');
  assert.equal(open('physics-gas-pressure?N=999999').N, sims['physics-gas-pressure'].params.find((p) => p.key === 'N').max);
  assert.equal(open('bio-chromosome-structure?level=1.5').level % 1, 0);
  for (const bad of ['V=', 'V=%20', 'V=abc', 'V=Infinity', 'V=NaN', 'V=%', 'khongco=1']) assert.deepEqual(open('physics-gas-pressure?' + bad), defaults('physics-gas-pressure'), bad);
  assert.equal(open('chem-galvanic-cell?bridge=').bridge, true, 'công tắc: giá trị rỗng thì giữ mặc định');
  assert.equal(open('chem-galvanic-cell?bridge=0').bridge, false);
  assert.equal(open('chem-galvanic-cell?A=XYZ').A, 'Zn');
  for (const sim of all) for (const spec of (sim.params || []).filter(isRange)) {
    const allowed = [...valuesOf(spec), spec.value];
    for (const raw of [spec.min + (spec.step ?? 1) * 0.37, spec.max - (spec.step ?? 1) * 0.37, spec.min - 1e6, spec.max + 1e6, spec.value]) {
      const value = open(`${sim.id}?${spec.key}=${raw}`)[spec.key];
      assert.ok(allowed.includes(value), `${sim.id}?${spec.key}=${raw} → ${value}`);
    }
  }
});

test('địa chỉ viết hỏng không làm hỏng trang', () => {
  assert.deepEqual([parseHash('').page, parseHash('#/').page, parseHash('#/chem/polymer').arg], ['', '', 'polymer']);
  assert.equal(parseHash('#/search/' + encodeURIComponent('điện phân 50%')).arg, 'điện phân 50%');
  assert.equal(parseHash('#/search/%').arg, '%');
  assert.equal(parseHash('#/search/50%25%').arg, '50%25%');
});

test('tìm không dấu vẫn ra bài có dấu, kể cả chữ đ', () => {
  const find = (q) => all.filter((s) => plainText(s.title + ' ' + s.keywords.join(' ')).includes(plainText(q))).map((s) => s.id);
  for (const [typed, accented] of [['dien phan', 'điện phân'], ['dot bien', 'đột biến'], ['DINH LUAT', 'định luật'], ['trang bac', 'tráng bạc']]) {
    assert.ok(find(accented).length > 0, accented);
    assert.deepEqual(find(typed), find(accented), `"${typed}" phải ra như "${accented}"`);
  }
});

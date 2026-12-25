/**
 * Bản tiếng Anh (?lang=en): chạy sáu bài đã dịch ở mọi lựa chọn và báo lỗi nếu còn chữ tiếng Việt.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// lang.js reads the address once, when it is first imported
globalThis.location = { search: '?lang=en' };
const { SIMS, UI } = await import('../web/js/core/en.js');
const lang = await import('../web/js/core/lang.js');
const { fmtVal, renderMetrics, md, chem } = await import('../web/js/core/ui.js');
const { formula } = await import('../web/js/core/draw.js');
const { loadSims } = await import('../tools/build-catalog.js');

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (...file) => fs.readFileSync(path.join(ROOT, ...file), 'utf8');
const sims = Object.fromEntries((await loadSims()).map((s) => [s.id, s]));
const curriculum = JSON.parse(read('data', 'curriculum.json'));

// Accented letters, or common Vietnamese words written without accents. × and ÷ sit between the accented letters in Unicode.
const VIETNAMESE = /[À-ÖØ-öø-ʯḀ-ỹ]|(^|[^A-Za-z])(dd|theo|trong|khi|cho|hay|sang|tan|xanh|pin|galvani|Sinh|[Ss]accharose)(?![A-Za-z])|t°/;
const checkEnglish = (str, where) => {
  assert.doesNotMatch(str, VIETNAMESE, `${where}: còn tiếng Việt`);
  assert.doesNotMatch(str, /\d,\d/, `${where}: số thập phân phải dùng dấu chấm`);
};
const flat = (value) => (Array.isArray(value) ? value.flatMap(flat) : value == null ? [] : [value]);
const combos = (specs) => specs.reduce((all, spec) => {
  const values = spec.type === 'select' ? spec.options.map((o) => o[0]) : spec.type === 'toggle' ? [true, false] : [...new Set([spec.min, spec.value, spec.max, ...(spec.key === 'temp' ? [70] : [])])];
  return all.flatMap((p) => values.map((v) => ({ ...p, [spec.key]: v })));
}, [{}]);

test('sáu bài nổi bật trên trang chủ đều có bản tiếng Anh', () => {
  const featured = [...read('web', 'js', 'app.js').match(/function pickFeatured\(\) \{\s*const ids = \[(.*?)\]/)[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
  assert.deepEqual([...featured].sort(), Object.keys(SIMS).sort());
});

for (const id of Object.keys(SIMS)) {
  test(`${id}: tên bài, lí thuyết, câu hỏi, điều khiển đều là tiếng Anh`, () => {
    const sim = lang.localizeSim(sims[id]);
    lang.useSim(id);
    for (const key of ['title', 'summary', 'equation', 'theory', 'observe', 'exam']) for (const s of flat(sim[key])) { checkEnglish(s, `${id}.${key}`); checkEnglish(md(s) + chem(s), `${id}.${key}`); }
    for (const s of [sim.quiz.question, ...sim.quiz.options, sim.quiz.explanation]) checkEnglish(s, `${id}.quiz`);
    for (const s of sim.keywords.slice(sims[id].keywords.length, -1)) checkEnglish(s, `${id}.keywords`);
    assert.equal(sim.quiz.answer, sims[id].quiz.answer);
    for (const p of sim.params) { checkEnglish([p.label, p.unit, p.help, ...(p.options || []).map((o) => o[1])].join(' | '), `${id}.${p.key}`); checkEnglish(fmtVal(p.value, p), `${id}.${p.key}`); }
    for (const a of sim.actions || []) checkEnglish(a.label, `${id}.${a.key}`);
  });

  test(`${id}: chữ trên hình và số liệu đều là tiếng Anh, ở mọi lựa chọn`, () => {
    const sim = lang.localizeSim(sims[id]);
    lang.useSim(id);
    const drawn = new Set();
    const g = new Proxy({}, { get: (_, k) => (k === 'measureText' ? () => ({ width: 10 }) : (...a) => { if (k === 'fillText') drawn.add(a[0]); return { addColorStop() {} }; }), set: () => true });
    const cell = () => ({ textContent: '', style: {} });
    const starts = combos(sim.params);
    // Tests with heat: one run at a constant temperature and one that changes it halfway, to reach every message
    const runs = 'temp' in starts[0] ? starts.flatMap((p) => [p, { ...p, change: true }]) : starts;
    for (const p of runs) {
      const inst = sim.create({ w: 900, h: 520, params: p, runner: null });
      for (let step = 0; step <= 50; step++) {
        if (step % 2 === 0) {
          inst.draw(g, 900, 520, p, step);
          const rows = inst.metrics(p, step), box = { childElementCount: rows.length, children: rows.map(() => ({ firstChild: cell(), lastChild: cell() })) };
          renderMetrics(box, rows);
          for (const row of box.children) drawn.add(row.firstChild.textContent).add(row.lastChild.textContent);
        }
        if (step === 20) for (const a of sim.actions || []) if (a.key !== 'clear') inst.action(a.key, p);
        if (step === 25 && p.change) p.temp = p.temp === 70 ? 100 : 70;
        for (let k = 0; k < 10; k++) inst.update(0.05, p, step / 2 + k * 0.05);
      }
    }
    assert.ok(drawn.size > 20, `${id}: phải vẽ ra chữ`);
    for (const s of drawn) checkEnglish(s, `${id} vẽ "${s}"`);
  });

  test(`${id}: câu nào trong từ điển cũng còn trong bài`, () => {
    const [, subject, name] = id.match(/^(\w+?)-(.+)$/);
    const text = read('web', 'js', 'sims', subject, name + '.js') + JSON.stringify(sims[id]).replace(/\\"/g, '"');
    for (const key of Object.keys(SIMS[id])) for (const piece of key.split(/\{n?\}/)) assert.ok(text.includes(piece.trim()), `từ điển có "${key}" mà bài không còn câu này`);
  });
}

test('menu, nút bấm, tên môn và tên chương đều có tiếng Anh', () => {
  const page = read('web', 'index.html');
  const code = ['app.js', 'core/ui.js'].map((f) => read('web', 'js', f)).join('\n').replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$|\s\/\/ .*$/gm, '');
  const names = curriculum.subjects.flatMap((s) => [s.name, s.short, s.tagline, ...s.chapters.map((c) => c.title)]);
  for (const s of names) assert.ok(UI[s], `"${s}" chưa có trong từ điển`); // some names have no accents, so checkEnglish cannot see them
  const literals = [...code.matchAll(/'((?:[^'\\\n]|\\.)*)'|`((?:[^`\\]|\\.)*)`/g)].map((m) => m[1] ?? m[2].replace(/\$\{[^}]*\}/g, '1'));
  literals.push(...[...code.matchAll(/tr\('([^']+)'\)/g)].map((m) => m[1]));
  const html = [...page.matchAll(/>([^<>]+)</g), ...page.matchAll(/(?:content|aria-label)="([^"]+)"/g)].map((m) => m[1].trim());
  const all = [...names, ...literals, ...html].filter((s) => /[À-ÖØ-öø-ʯḀ-ỹ]/.test(s) && !['Trần Quốc Thành · ', 'Cờ Chill', 'Tiếng Việt'].includes(s));
  assert.ok(all.length > 60);
  for (const s of all) checkEnglish(lang.tr(s), `"${s}"`);
  const text = page + code + JSON.stringify(curriculum);
  for (const key of Object.keys(UI)) for (const piece of key.split(/\{n?\}/)) assert.ok(text.includes(piece), `từ điển có "${key}" mà trang không còn câu này`);
});

test('bài chưa dịch giữ nguyên tiếng Việt, kể cả dấu phẩy thập phân', () => {
  const id = 'physics-boyle';
  assert.equal(lang.localizeSim(sims[id]), sims[id]);
  lang.useSim(id);
  assert.equal(formula('p = 1.5'), 'p = 1,5');
  lang.useSim('chem-galvanic-cell');
  assert.equal(formula('E = -0.76 V; -0.00'), 'E = −0.76 V; 0.00');
});

test('không có ?lang=en thì trang vẫn là tiếng Việt', async () => {
  globalThis.location = { search: '' };
  const vi = await import('../web/js/core/lang.js?vi');
  assert.equal(vi.ENGLISH, false);
  assert.equal(vi.tr('Tất cả'), 'Tất cả');
  for (const id of Object.keys(SIMS)) { assert.equal(vi.localizeSim(sims[id]), sims[id]); vi.useSim(id); assert.equal(vi.simText(sims[id].title), sims[id].title); }
  assert.equal(vi.decimalComma(), true);
});

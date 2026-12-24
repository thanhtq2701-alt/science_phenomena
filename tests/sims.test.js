/**
 * Kiểm tra tính hợp lệ của mọi module mô phỏng: metadata, chương tồn tại, tham số đúng kiểu,
 * create()/update()/draw() chạy được với canvas giả lập.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadSims } from '../tools/build-catalog.js';
import { buildControls, fmtVal } from '../web/js/core/ui.js';
import { formula } from '../web/js/core/draw.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const curriculum = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'curriculum.json'), 'utf8'));
const sims = await loadSims();

/** Canvas 2D giả: mọi phương thức đều no-op, đủ để chạy draw() */
function fakeContext() {
  const noop = () => {};
  const grad = { addColorStop: noop };
  return new Proxy({}, {
    get(_, prop) {
      if (prop === 'measureText') return () => ({ width: 10 });
      if (prop === 'createLinearGradient' || prop === 'createRadialGradient') return () => grad;
      if (prop === 'getImageData') return () => ({ data: new Uint8ClampedArray(4) });
      return noop;
    },
    set() { return true; }
  });
}

test('có ít nhất 40 mô phỏng', () => { assert.ok(sims.length >= 40, `chỉ có ${sims.length}`); });

test('id duy nhất và đúng tiền tố môn', () => {
  const ids = new Set();
  for (const s of sims) {
    assert.ok(!ids.has(s.id), `id trùng: ${s.id}`);
    ids.add(s.id);
    assert.ok(s.id.startsWith(s.subject + '-'), `${s.id} phải bắt đầu bằng ${s.subject}-`);
  }
});

test('môn và chương tồn tại trong curriculum', () => {
  for (const s of sims) {
    const sub = curriculum.subjects.find((x) => x.id === s.subject);
    assert.ok(sub, `${s.id}: môn ${s.subject} không tồn tại`);
    assert.ok(sub.chapters.some((c) => c.id === s.chapter), `${s.id}: chương ${s.chapter} không có trong ${s.subject}`);
  }
});

test('mỗi chương có ít nhất một mô phỏng', () => {
  for (const sub of curriculum.subjects) for (const c of sub.chapters) {
    assert.ok(sims.some((s) => s.subject === sub.id && s.chapter === c.id), `chương ${sub.id}/${c.id} chưa có bài`);
  }
});

test('metadata đầy đủ', () => {
  for (const s of sims) {
    assert.equal(typeof s.title, 'string');
    assert.ok(s.title.length > 5, `${s.id}: title ngắn`);
    assert.ok(s.summary && s.summary.length > 20, `${s.id}: thiếu summary`);
    assert.ok(s.theory && s.theory.length, `${s.id}: thiếu theory`);
    assert.equal(typeof s.create, 'function', `${s.id}: thiếu create()`);
  }
});

test('tham số có key/label/value hợp lệ', () => {
  for (const s of sims) for (const p of s.params || []) {
    assert.ok(p.key && p.label, `${s.id}: param thiếu key/label`);
    const type = p.type || 'range';
    if (type === 'range') {
      assert.ok(typeof p.min === 'number' && typeof p.max === 'number', `${s.id}.${p.key}: thiếu min/max`);
      assert.ok(p.value >= p.min && p.value <= p.max, `${s.id}.${p.key}: value ngoài khoảng`);
    } else if (type === 'select') {
      assert.ok(Array.isArray(p.options) && p.options.length >= 2, `${s.id}.${p.key}: select cần ≥2 options`);
      assert.ok(p.options.some((o) => String(o[0]) === String(p.value)), `${s.id}.${p.key}: value không nằm trong options`);
    } else if (type === 'toggle') {
      assert.equal(typeof p.value, 'boolean', `${s.id}.${p.key}: toggle cần boolean`);
    } else assert.fail(`${s.id}.${p.key}: kiểu ${type} không hỗ trợ`);
  }
});

test('bài nào cũng có quiz "Dự đoán trước" hợp lệ', () => {
  for (const s of sims) {
    assert.ok(s.quiz, `${s.id}: chưa có quiz`);
    const q = s.quiz;
    assert.ok(typeof q.question === 'string' && q.question.length > 10, `${s.id}: quiz thiếu question`);
    assert.ok(Array.isArray(q.options) && q.options.length >= 2, `${s.id}: quiz cần ≥2 options`);
    assert.ok(q.options.every((o) => typeof o === 'string' && o.length), `${s.id}: quiz có option rỗng`);
    assert.equal(new Set(q.options).size, q.options.length, `${s.id}: quiz có option trùng`);
    assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length, `${s.id}: quiz.answer ngoài options`);
    assert.ok(typeof q.explanation === 'string' && q.explanation.length > 10, `${s.id}: quiz thiếu explanation`);
  }
});

test('create/update/draw/metrics chạy không lỗi (mọi tổ hợp select)', () => {
  const g = fakeContext();
  for (const s of sims) {
    const base = {};
    for (const p of s.params || []) base[p.key] = p.value;
    const selects = (s.params || []).filter((p) => p.type === 'select');
    const variants = [base];
    for (const sel of selects) for (const [v] of sel.options) variants.push({ ...base, [sel.key]: v });
    for (const params of variants) {
      const inst = s.create({ w: 900, h: 520, params, runner: null });
      assert.ok(inst && typeof inst.update === 'function' && typeof inst.draw === 'function', `${s.id}: instance thiếu update/draw`);
      let t = 0;
      for (let i = 0; i < 90; i++) { t += 1 / 60; inst.update(1 / 60, params, t); }
      inst.draw(g, 900, 520, params, t);
      inst.draw(g, 360, 340, params, t);
      if (inst.metrics) {
        const m = inst.metrics(params, t);
        assert.ok(Array.isArray(m), `${s.id}: metrics phải trả về mảng`);
        for (const row of m) assert.ok(Array.isArray(row) && row.length >= 2, `${s.id}: hàng metrics không hợp lệ`);
      }
      for (const a of s.actions || []) if (inst.action) inst.action(a.key, params);
      if (inst.onParam) for (const p of s.params || []) inst.onParam(p.key, params);
      inst.update(1 / 60, params, t + 1 / 60);
      inst.draw(g, 900, 520, params, t);
    }
  }
});

test('mọi thanh trượt, ô chọn và nút bật/tắt đều có tên cho trình đọc màn hình', () => {
  // Just enough of the DOM for buildControls
  class FakeNode {
    constructor(tag) { this.nodeType = 1; this.tag = tag; this.attrs = {}; this.children = []; this.on = {}; }
    setAttribute(k, v) { this.attrs[k] = String(v); if (k === 'value') this.value = String(v); }
    addEventListener(name, fn) { this.on[name] = fn; }
    append(...nodes) { for (const n of nodes) { n.parent = this; this.children.push(n); } }
    set textContent(s) { this.children = [{ nodeType: 3, text: s }]; }
    get textContent() { return this.children.map((c) => c.text ?? c.textContent).join(''); }
    all() { return [this, ...this.children.flatMap((c) => (c.all ? c.all() : []))]; }
  }
  const before = globalThis.document;
  globalThis.document = { createElement: (tag) => new FakeNode(tag), createTextNode: (text) => ({ nodeType: 3, text }) };
  try {
    for (const s of sims) {
      const params = Object.fromEntries((s.params || []).map((p) => [p.key, p.value]));
      const nodes = buildControls(s, params, () => {}).all();
      const fields = nodes.filter((n) => n.tag === 'input' || n.tag === 'select');
      assert.equal(fields.length, (s.params || []).length, s.id);
      const ids = fields.map((f) => f.attrs.id).filter(Boolean);
      assert.equal(new Set(ids).size, ids.length, `${s.id}: id bị trùng`);
      fields.forEach((f, i) => {
        const p = s.params[i], own = nodes.find((n) => n.tag === 'label' && f.attrs.id && n.attrs.for === f.attrs.id);
        const name = f.attrs['aria-label'] ?? own?.textContent ?? (f.parent.tag === 'label' ? f.parent.textContent : '');
        assert.equal(name, formula(p.label), `${s.id}.${p.key}: thiếu tên`);
        if (f.attrs.type !== 'range') return;
        assert.equal(f.attrs['aria-valuetext'], fmtVal(p.value, p), `${s.id}.${p.key}: giá trị đọc lên phải có đơn vị`);
        f.value = String(p.max); f.on.input();
        assert.equal(f.attrs['aria-valuetext'], fmtVal(p.max, p), `${s.id}.${p.key}: giá trị đọc lên phải đổi theo thanh trượt`);
      });
    }
  } finally { globalThis.document = before; }
});

test('trang web: thanh điều hướng nào cũng có tên, tiêu đề không nhảy cấp', () => {
  const html = fs.readFileSync(path.join(ROOT, 'web', 'index.html'), 'utf8');
  const app = fs.readFileSync(path.join(ROOT, 'web', 'js', 'app.js'), 'utf8');
  const navs = [...html.matchAll(/<nav[^>]*>/g), ...app.matchAll(/el\('nav', \{[^}]*\}/g)].map((m) => m[0]);
  assert.equal(navs.length, 3);
  for (const nav of navs) assert.match(nav, /aria-label/, nav);
  // Every page has one h1, then h2 sections; only the cards inside a section use h3
  assert.deepEqual([...app.matchAll(/el\('(h[3-6])'/g)].map((m) => m[0]), [], 'tiêu đề phần phải là h2');
});

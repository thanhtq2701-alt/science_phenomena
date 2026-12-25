/** Xây bảng điều khiển (slider / select / toggle / nút) từ spec của sim. */
import { fmt, formula, typeset } from './draw.js';
import { simText, tr } from './lang.js';

const TEXT_ATTRS = ['placeholder', 'title', 'aria-label'];

export function el(tag, attrs = {}, ...children) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') n.className = v;
    else if (k === 'html') n.innerHTML = v;
    else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
    else if (v !== undefined && v !== null) n.setAttribute(k, TEXT_ATTRS.includes(k) ? tr(v) : v);
  }
  for (const c of children.flat()) if (c != null) n.append(c.nodeType ? c : document.createTextNode(tr(String(c))));
  return n;
}

export function buildControls(sim, params, onChange) {
  const box = el('div', { class: 'controls' });
  for (const s of sim.params || []) {
    const type = s.type || 'range';
    const id = 'ctl-' + s.key; // ties each visible label to its control, also for screen readers
    const row = el('div', { class: 'ctl' });
    if (type === 'range') {
      const val = el('span', { class: 'ctl-val' }, fmtVal(params[s.key], s));
      const input = el('input', { type: 'range', min: s.min, max: s.max, step: s.step ?? 1, value: params[s.key], id, 'aria-label': formula(s.label), 'aria-valuetext': fmtVal(params[s.key], s) });
      input.addEventListener('input', () => {
        const v = parseFloat(input.value);
        val.textContent = fmtVal(v, s);
        input.setAttribute('aria-valuetext', fmtVal(v, s));
        onChange(s.key, v);
      });
      row.append(el('label', { for: id }, el('span', {}, formula(s.label)), val), input);
      if (s.help) row.append(el('div', { class: 'ctl-help' }, formula(s.help)));
    } else if (type === 'select') {
      const sel = el('select', { id });
      for (const [v, lbl] of s.options) sel.append(el('option', { value: v, selected: String(v) === String(params[s.key]) ? '' : undefined }, formula(lbl)));
      sel.addEventListener('change', () => {
        const opt = s.options.find((o) => String(o[0]) === sel.value);
        onChange(s.key, opt ? opt[0] : sel.value);
      });
      row.append(el('label', { for: id }, el('span', {}, formula(s.label))), sel);
      if (s.help) row.append(el('div', { class: 'ctl-help' }, formula(s.help)));
    } else if (type === 'toggle') {
      const input = el('input', { type: 'checkbox' });
      input.checked = !!params[s.key];
      input.addEventListener('change', () => onChange(s.key, input.checked));
      row.append(el('label', { class: 'toggle' }, input, el('span', {}, formula(s.label))));
      if (s.help) row.append(el('div', { class: 'ctl-help' }, formula(s.help)));
    }
    box.append(row);
  }
  return box;
}

export function fmtVal(v, s) {
  if (typeof v !== 'number') return String(v);
  const n = s.decimals != null ? v.toFixed(s.decimals) : fmt(v, s.step && s.step < 1 ? 2 : 0);
  return formula(n + (s.unit ? ' ' + s.unit : ''));
}

export function buildActions(sim, runner, onAny) {
  const box = el('div', { class: 'actions' });
  const pause = el('button', { class: 'btn', onclick: () => { runner.action('pause'); pause.textContent = tr(runner.running ? '⏸ Tạm dừng' : '▶ Tiếp tục'); } }, '⏸ Tạm dừng');
  const reset = el('button', { class: 'btn', onclick: () => { runner.action('reset'); pause.textContent = tr('⏸ Tạm dừng'); onAny && onAny(); } }, '↺ Làm lại');
  box.append(pause, reset);
  for (const a of sim.actions || []) {
    box.append(el('button', { class: 'btn btn-accent', onclick: () => { runner.action(a.key); if (!runner.running) { runner.running = true; pause.textContent = tr('⏸ Tạm dừng'); } onAny && onAny(); } }, formula(a.label)));
  }
  const speed = el('select', { class: 'speed', title: 'Tốc độ mô phỏng' });
  for (const v of [0.25, 0.5, 1, 2, 4]) speed.append(el('option', { value: v, selected: v === 1 ? '' : undefined }, formula(`×${v}`)));
  speed.addEventListener('change', () => { runner.speed = parseFloat(speed.value); });
  box.append(el('label', { class: 'speed-wrap' }, 'Tốc độ ', speed));
  return box;
}

export function renderMetrics(container, rows) {
  if (!rows || !rows.length) { container.innerHTML = ''; return; }
  // Tránh tạo DOM mỗi frame: cập nhật text tại chỗ
  if (container.childElementCount !== rows.length) {
    container.innerHTML = '';
    for (const r of rows) container.append(el('div', { class: 'metric' }, el('span', { class: 'metric-k' }, r[0]), el('span', { class: 'metric-v' }, '')));
  }
  rows.forEach((r, i) => {
    const node = container.children[i];
    const name = formula(simText(r[0]));
    if (node.firstChild.textContent !== name) node.firstChild.textContent = name;
    const v = formula(typeof r[1] === 'number' ? fmt(r[1], r[2] ?? 2) : simText(r[1]));
    if (node.lastChild.textContent !== v) node.lastChild.textContent = v;
    if (r[3]) node.lastChild.style.color = r[3]; else node.lastChild.style.color = '';
  });
}

const escapeHtml = (str) => String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const tag = (name) => (s) => `<${name}>${s}</${name}>`;
/** Formula marks on escaped text: E_{lk}, e^(−λt), then the shared rules for H2SO4, Cu2+, V1 */
const formulaHtml = (html) => typeset(
  html.replace(/_\{([^}]+)\}/g, '<sub>$1</sub>').replace(/\^\(([^)]+)\)|\^([−-]?\w+)/g, (m, group, plain) => `<sup>${group ?? plain}</sup>`),
  tag('sub'), tag('sup')
);

/** Markdown siêu nhẹ: **đậm**, *nghiêng*, `mã`, xuống dòng, chỉ số ^ và _{} cho công thức */
export function md(str) {
  if (!str) return '';
  return formulaHtml(escapeHtml(str))
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
    .replace(/\*(.+?)\*/g, '<i>$1</i>')
    .replace(/`(.+?)`/g, '<code>$1</code>')
    .replace(/\n/g, '<br>');
}

/** Chuyển công thức hóa học kiểu "H2SO4" / "Cu2+" sang HTML với chỉ số */
export function chem(str) {
  return formulaHtml(escapeHtml(str).replace(/->/g, '→'));
}

/**
 * Reading and writing the address after #. No DOM here, so that the tests run the same code as the site.
 */
import { defaultParams } from './engine.js';

/** #/<page>/<arg>?<query>, e.g. #/physics/ideal-gas or #/sim/physics-boyle?V=1.5 */
export function parseHash(hash) {
  const [path, query = ''] = hash.replace(/^#\/?/, '').split('?');
  const [page, arg = ''] = path.split('/');
  return { page, arg: decode(arg), query: new URLSearchParams(query) };
}

/** A % that is not part of a valid code throws; keep the text as typed instead */
function decode(str) { try { return decodeURIComponent(str); } catch { return str; } }

/** Nearest value the slider can have: some simulations need whole numbers */
function snap(spec, value) {
  if (value === spec.value) return value; // a few defaults sit between two steps
  const step = spec.step ?? 1;
  const near = spec.min + Math.round((value - spec.min) / step) * step;
  return Math.min(spec.max, Math.max(spec.min, Number(near.toFixed(6))));
}

/** Đặt sẵn tham số từ link, vd #/sim/physics-kinetic-model?temp=610 (bỏ qua giá trị không hợp lệ) */
export function applyQuery(sim, params, query) {
  for (const spec of sim.params || []) {
    if (!query.has(spec.key)) continue;
    const raw = query.get(spec.key);
    const type = spec.type || 'range';
    if (type === 'range') { const v = Number(raw); if (raw.trim() && Number.isFinite(v)) params[spec.key] = snap(spec, v); }
    else if (type === 'toggle') { if (['1', 'true', '0', 'false'].includes(raw)) params[spec.key] = raw === '1' || raw === 'true'; }
    else if (type === 'select') { const opt = spec.options.find((o) => String(o[0]) === raw); if (opt) params[spec.key] = opt[0]; }
  }
  return params;
}

/** The controls that differ from their defaults, as the query of a link */
export function simQuery(sim, params) {
  const query = new URLSearchParams();
  const defaults = defaultParams(sim);
  for (const spec of sim.params || []) {
    const type = spec.type || 'range';
    const serialize = (value) => {
      if (type === 'toggle') return value ? '1' : '0';
      if (type === 'range') {
        const step = String(spec.step ?? 1).toLowerCase();
        const [base, exponent = '0'] = step.split('e');
        const decimals = spec.decimals ?? Math.max(0, (base.split('.')[1] || '').length - Number(exponent));
        return String(Number(Number(value).toFixed(decimals)));
      }
      return String(value);
    };
    const value = serialize(params[spec.key]);
    if (value !== serialize(defaults[spec.key])) query.set(spec.key, value);
  }
  return query.toString();
}

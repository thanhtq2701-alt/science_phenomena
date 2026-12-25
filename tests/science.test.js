/**
 * Đối chiếu đáp số của mô phỏng với giá trị chuẩn trong SGK / tính tay.
 * Mỗi kiểm tra đọc số liệu (metrics) hiển thị cho học sinh, nên nếu sai ở đây là học sinh thấy sai.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadSims } from '../tools/build-catalog.js';
import { chem, md } from '../web/js/core/ui.js';
import { formula, mixColor, withAlpha } from '../web/js/core/draw.js';
import { defaultParams } from '../web/js/core/engine.js';
import { applyQuery } from '../web/js/core/links.js';

const sims = Object.fromEntries((await loadSims()).map((s) => [s.id, s]));

function run(id, override = {}, { seconds = 0, actions = [] } = {}) {
  const sim = sims[id];
  assert.ok(sim, `không có bài ${id}`);
  const p = {};
  for (const q of sim.params || []) p[q.key] = q.value;
  Object.assign(p, override);
  const inst = sim.create({ w: 900, h: 520, params: p, runner: null });
  let t = 0;
  for (let i = 0; i < seconds * 60; i++) { t += 1 / 60; inst.update(1 / 60, p, t); }
  for (const a of actions) inst.action(a, p);
  const m = Object.fromEntries((inst.metrics ? inst.metrics(p, t) : []).map((r) => [r[0], r[1]]));
  return { inst, m, p };
}
const num = (v) => parseFloat(String(v).replace(',', '.'));
/** Draws once on a fake canvas and records every call as [method, ...args], to check where things are drawn */
function drawCalls(inst, p) {
  const calls = [];
  const g = new Proxy({}, { get: (_, k) => (k === 'measureText' ? () => ({ width: 10 }) : (...a) => { calls.push([k, ...a]); return { addColorStop() {} }; }), set: () => true });
  inst.draw(g, 900, 520, p, 0);
  return calls;
}
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: ${a} ≠ ${b} (±${tol})`);

test('Hóa: ester hóa K = 4, tỉ lệ 1:1 → hiệu suất cân bằng 2/3', () => {
  near(num(run('chem-esterification', { ratio: 1 }).m['Hiệu suất cân bằng (theo acid)']), 66.7, 0.1, 'H%');
  // dư ethanol 3:1 → hiệu suất ≈ 90,2 %
  near(num(run('chem-esterification', { ratio: 3 }).m['Hiệu suất cân bằng (theo acid)']), 90.2, 0.3, 'H% dư alcohol');
});

test('Hóa: ester hóa – chưng cất ester làm tăng độ chuyển hóa nhưng không quá 100 %', () => {
  const after = (ratio, times) => {
    const { inst, p } = run('chem-esterification', { ratio });
    const settle = () => { for (let i = 1; i <= 1200; i++) inst.update(0.05, p, i * 0.05); };
    settle();
    for (let i = 0; i < times; i++) { inst.action('distill', p); settle(); }
    return num(inst.metrics(p).find((r) => r[0] === 'Độ chuyển hóa hiện tại')[1]);
  };
  near(after(1, 0), 66.7, 0.1, 'chưa chưng cất');
  near(after(1, 1), 74.6, 0.1, 'lấy ra 0,4 mol: (T − 0,4)·T = 4(1 − T)²');
  assert.ok(after(1, 5) > 80 && after(1, 5) <= 100, 'tỉ lệ 1:1 tối đa 100 %');
  assert.ok(after(0.5, 5) <= 50, 'thiếu ethanol một nửa thì tối đa 50 % acid');
});

test('Hóa: điện di glycine – cation trôi về cathode (−), anion trôi về anode (+)', () => {
  const at = (ph) => {
    const { inst, p } = run('chem-amino-acid', { ph, field: true }, { seconds: 5 });
    const texts = drawCalls(inst, p).filter((c) => c[0] === 'fillText');
    const x = (ok) => texts.find((c) => ok(String(c[1])))[2];
    return { molecule: x((s) => /COO/.test(s)), plus: x((s) => s === '+'), minus: x((s) => s === '−') };
  };
  const acid = at(2), base = at(12);
  assert.ok(Math.abs(acid.molecule - acid.minus) < Math.abs(acid.molecule - acid.plus), 'pH 2: gần cực âm hơn');
  assert.ok(Math.abs(base.molecule - base.plus) < Math.abs(base.molecule - base.minus), 'pH 12: gần cực dương hơn');
});

test('Hóa: E° pin Zn–Cu = 1,10 V; Mg–Ag = 3,17 V', () => {
  assert.equal(run('chem-galvanic-cell', { A: 'Zn', B: 'Cu' }).m['E° pin'], '1.10 V');
  assert.equal(run('chem-galvanic-cell', { A: 'Mg', B: 'Ag' }).m['E° pin'], '3.17 V');
  assert.equal(run('chem-galvanic-cell', { A: 'Zn', B: 'Cu' }).m['Anode (−)'], 'Zn');
});

test('Hóa: dãy điện hóa – Fe đẩy Cu, Cu không đẩy Fe', () => {
  assert.equal(run('chem-activity-series', { metal: 'Fe', sol: 'Cu2+' }).m['Phản ứng'], 'có');
  assert.equal(run('chem-activity-series', { metal: 'Cu', sol: 'Fe2+' }).m['Phản ứng'], 'không');
  assert.equal(run('chem-activity-series', { metal: 'Cu', sol: 'H+ (HCl)' }).m['Phản ứng'], 'không');
  // Pb đứng trước H nhưng PbCl2 ít tan phủ kín thanh Pb nên gần như không tan trong HCl loãng
  assert.equal(run('chem-activity-series', { metal: 'Pb', sol: 'H+ (HCl)' }, { seconds: 3 }).m['Phản ứng'], 'gần như không (PbCl2 ít tan)');
});

test('Hóa: chuẩn độ KMnO4 – 10 mL Fe2+ 0,1 M cần 10 mL KMnO4 0,02 M', () => {
  const r = run('chem-kmno4-titration', { cFe: 0.1, cMn: 0.02, step: 1 }, { actions: Array(9).fill('drop') });
  assert.equal(r.m['Đã qua điểm tương đương'], 'chưa');
  r.inst.action('drop', r.p);
  assert.equal(r.inst.metrics(r.p).find((x) => x[0] === 'Đã qua điểm tương đương')[1], 'có');
});

test('Hóa: điều chế kim loại – Na chỉ bằng điện phân nóng chảy', () => {
  assert.equal(run('chem-metal-extraction', { metal: 'Na' }).m['Phương pháp phù hợp nhất'], 'điện phân nóng chảy');
  assert.equal(run('chem-metal-extraction', { metal: 'Fe' }).m['Phương pháp phù hợp nhất'], 'nhiệt luyện');
});

test('Hóa: Na2CO3 không bị nhiệt phân, CaCO3 phân hủy ở 900 °C', () => {
  assert.equal(run('chem-carbonate-decomp', { salt: 'Na2CO3', temp: 1500 }, { seconds: 5 }).m['Đã phân hủy'], '0 %');
  assert.equal(run('chem-carbonate-decomp', { salt: 'CaCO3', temp: 600 }, { seconds: 5 }).m['Đã phân hủy'], '0 %');
  assert.notEqual(run('chem-carbonate-decomp', { salt: 'CaCO3', temp: 1000 }, { seconds: 5 }).m['Đã phân hủy'], '0 %');
});

test('Lí: máy biến áp lí tưởng U2 = U1·N2/N1', () => {
  assert.equal(run('physics-transformer', { N1: 200, N2: 400, U1: 12, ac: true }).m.U2, '24.0 V');
  assert.equal(run('physics-transformer', { N1: 200, N2: 400, U1: 12, ac: false }).m.U2, '0.0 V');
});

test('Lí: thấu kính f = R/(2(n−1)); d = 2f cho ảnh thật bằng vật', () => {
  const { m } = run('physics-thin-lens', { d: 30, n: 1.5, R: 15 });
  assert.equal(m['Tiêu cự f'], '15.0 cm');
  assert.equal(m['d′'], '30.0 cm');
  assert.equal(m['Số phóng đại k'], '-1.00');
});

test('Lí: cân dòng điện F = NBIL', () => {
  near(num(run('physics-current-balance', { N: 50, Btrue: 0.08, I: 2 }).m['F = NBIL']), 0.32, 1e-4, 'F');
});

test('Lí: bán rã – sau 1 chu kì còn ≈ 1/2 (thống kê 2000 hạt)', () => {
  const { m } = run('physics-radioactive-decay', { N0: 2000, rate: 1 }, { seconds: 10 });
  near(num(m['t / T']), 1, 0.02, 't/T');
  near(num(String(m['Còn lại N']).split('/')[0]), 1000, 120, 'N còn lại');
});

test('Lí: năng lượng liên kết riêng Fe-56 ≈ 8,8 MeV, U-238 ≈ 7,6 MeV', () => {
  near(num(run('physics-nucleus', { Z: 26, N: 30 }).m['Năng lượng liên kết riêng']), 8.79, 0.01, 'Fe-56');
  near(num(run('physics-nucleus', { Z: 2, N: 2 }).m['Năng lượng liên kết riêng']), 7.07, 0.05, 'He-4');
  near(num(run('physics-nucleus', { Z: 92, N: 146 }).m['Năng lượng liên kết riêng']), 7.57, 0.01, 'U-238');
});

test('Lí: cảm ứng điện từ – Φ tính cho một vòng, e = −N·ΔΦ/Δt tỉ lệ với N', () => {
  const at = (N, motion) => run('physics-faraday-induction', { N, motion, Bm: 0.5 }, { seconds: 1 }).m;
  for (const N of [300, 600]) near(num(at(N, 'still')['Từ thông Φ qua một vòng']), 0.5, 1e-9, 'Φ = BS'); // 0,5 T · 10 cm²
  const e1 = num(at(300, 'osc')['e cảm ứng']), e2 = num(at(600, 'osc')['e cảm ứng']);
  assert.ok(Math.abs(e1) > 0.05, 'nam châm đang chuyển động');
  near(e2 / e1, 2, 0.02, 'e tỉ lệ với N');
});

test('Lí: cân bằng nhiệt – vật nóng là nước thì không quá 100 °C, kim loại thì được', () => {
  assert.equal(run('physics-thermal-equilibrium', { mat: 'water', T1: 150, T2: 20, m1: 0.5, m2: 0.5 }).m['T cân bằng (lí thuyết)'], '60.0 °C');
  assert.equal(run('physics-thermal-equilibrium', { mat: 'cu', T1: 150, T2: 20, m1: 0.5, m2: 0.5 }).m['T cân bằng (lí thuyết)'], '30.8 °C');
});

test('Lí: thang sóng – 2,4 GHz (Wi-Fi, lò vi sóng) thuộc vi sóng 1 mm – 1 m, 100 MHz là sóng vô tuyến', () => {
  assert.equal(run('physics-em-wave', { logf: 9.38 }).m['Vùng'], 'Vi sóng');
  assert.equal(run('physics-em-wave', { logf: 8 }).m['Vùng'], 'Sóng vô tuyến');
});

test('Lí: định luật I – ΔU = A + Q trong mọi quá trình', () => {
  for (const proc of ['compress', 'heatP', 'heatV', 'expand']) {
    const { m } = run('physics-first-law', { proc }, { seconds: 4 });
    near(num(m['ΔU']), num(m.A) + num(m.Q), 0.3, proc);
  }
});

test('Lí: dao động tắt dần – khớp nghiệm chính xác khi vật rất nhẹ, cản mạnh, chạy nhanh ×4 hoặc máy chậm', () => {
  const m = 0.1, k = 200, c = 50, x0 = 1; // góc thanh trượt khó tính nhất: c/m = 500 s⁻¹
  const root = Math.sqrt(c * c - 4 * k * m), r1 = (-c + root) / (2 * m), r2 = (-c - root) / (2 * m);
  const exact = (t) => x0 * (r2 * Math.exp(r1 * t) - r1 * Math.exp(r2 * t)) / (r2 - r1);
  for (const dt of [1 / 60, 2 / 60, 4 / 60, 0.05, 0.2]) { // 0,2 s = khung hình dài nhất (0,05 s) × tốc độ 4
    const { inst, p } = run('physics-damped-oscillator', { m, k, c, x0 });
    const n = Math.round(0.4 / dt);
    for (let i = 1; i <= n; i++) inst.update(dt, p, i * dt);
    near(num(inst.metrics(p).find((r) => r[0] === 'x hiện tại')[1]), exact(n * dt), 0.001, `x(t) với dt = ${dt}`);
  }
  // Không có lực cản thì cơ năng ½kx0² = 100 J không đổi, kể cả khi chạy nhanh
  const free = run('physics-damped-oscillator', { m, k, c: 0, x0 });
  for (let i = 1; i <= 50; i++) free.inst.update(0.2, free.p, i * 0.2);
  near(num(free.inst.metrics(free.p).find((r) => r[0] === 'Cơ năng')[1]), 100, 1, 'cơ năng sau 10 s');
});

test('Lí: máy phát điện – khung vuông góc B thì e = 0, khung song song B thì e = E0', () => {
  const at = (angle) => {
    const { inst, p } = run('physics-ac-generator');
    inst.update(angle / p.omega, p, angle / p.omega);
    const ends = drawCalls(inst, p).filter((c) => c[0] === 'arc' && c[3] === 7); // hai cạnh khung dây; B nằm ngang
    const m = Object.fromEntries(inst.metrics(p).map((r) => [r[0], r[1]]));
    return { dx: Math.abs(ends[0][1] - ends[1][1]), dy: Math.abs(ends[0][2] - ends[1][2]), e: Math.abs(num(m['e tức thời'])) };
  };
  const start = at(0), quarter = at(Math.PI / 2);
  near(start.e, 0, 0.01, 'α = 0'); near(start.dx, 0, 1e-6, 'α = 0: khung vuông góc B');
  near(quarter.e, 2.4, 0.01, 'α = 90°'); near(quarter.dy, 0, 1e-6, 'α = 90°: khung song song B');
});

test('Lí: thang nhiệt độ 0 °C = 273,15 K; −40 °C = −40 °F', () => {
  assert.equal(run('physics-temperature-scales', { t: 0 }).m.Kelvin, '273.15 K');
  assert.equal(run('physics-temperature-scales', { t: -40 }).m.Fahrenheit, '-40.0 °F');
});

test('Sinh: Hardy–Weinberg – một thế hệ ngẫu phối từ 0,5 AA + 0,5 aa → 0,25 : 0,5 : 0,25', () => {
  const { m } = run('bio-hardy-weinberg', { AA: 0.5, aa: 0.5, mating: 'random', sel: 0 }, { actions: ['gen'] });
  assert.equal(m['AA / Aa / aa'], '0.250 / 0.500 / 0.250');
});

test('Sinh: tự phối – dị hợp giảm một nửa mỗi thế hệ', () => {
  const { m } = run('bio-hardy-weinberg', { AA: 0, aa: 0, mating: 'self', sel: 0 }, { actions: ['gen', 'gen'] });
  assert.equal(m['AA / Aa / aa'], '0.375 / 0.250 / 0.375');
});

test('Sinh: Hardy–Weinberg – toàn aa và chọn lọc loại hết aa thì không có thế hệ sau, không hiện NaN', () => {
  for (const mating of ['random', 'self']) {
    const { m } = run('bio-hardy-weinberg', { AA: 0, aa: 1, mating, sel: 1 }, { actions: ['gen', 'reset10'] });
    assert.equal(m['AA / Aa / aa'], '0.000 / 0.000 / 1.000');
    assert.equal(m['Thế hệ'], 0);
  }
});

test('Sinh: Hardy–Weinberg – đang có chọn lọc thì không báo cân bằng', () => {
  const balanced = (override) => {
    const { inst, p } = run('bio-hardy-weinberg', override, { actions: ['gen', 'gen'] });
    return drawCalls(inst, p).some((c) => c[0] === 'fillText' && /CÂN BẰNG/.test(c[1]));
  };
  assert.equal(balanced({ sel: 0 }), true);
  assert.equal(balanced({ sel: 0.5 }), false);
  assert.equal(balanced({ AA: 1, aa: 0, sel: 0.5 }), true, 'không có allele a thì chọn lọc không tác động');
});

test('Sinh: liên kết X – XᴬXᵃ × XᴬY → 50 % con trai bệnh, 0 % con gái bệnh', () => {
  const { m } = run('bio-sex-linked', { mom: 'XAXa', dad: 'XAY' });
  assert.equal(m['P(con trai bệnh)'], '50 %');
  assert.equal(m['P(con gái bệnh)'], '0 %');
});

test('Sinh: tương tác gene – tỉ lệ lí thuyết', () => {
  assert.equal(run('bio-gene-interaction', { mode: 'comp' }).m['Tỉ lệ lí thuyết'], '9 : 7');
  assert.equal(run('bio-gene-interaction', { mode: 'add' }).m['Tỉ lệ lí thuyết'], '15 : 1');
});

test('Sinh: thí nghiệm Gause – P. caudatum bị loại khi nuôi chung, đạt K khi nuôi riêng', () => {
  const together = run('bio-species-interactions', { rel: 'competition', together: true }, { seconds: 60 }).m;
  assert.equal(together['P. caudatum'], 0);
  near(together['P. aurelia'], 100, 2, 'P. aurelia đạt K');
  const apart = run('bio-species-interactions', { rel: 'competition', together: false }, { seconds: 60 }).m;
  near(apart['P. caudatum'], 100, 2, 'nuôi riêng đạt K');
});

test('Sinh: di truyền ngoài nhân – con luôn giống mẹ', () => {
  assert.equal(run('bio-extranuclear', { mom: 'var', dad: 'green' }).m['Kiểu hình F1'], 'lá đốm');
  assert.equal(run('bio-extranuclear', { mom: 'green', dad: 'var' }).m['Kiểu hình F1'], 'lá xanh');
});

test('Sinh: chu trình carbon cân bằng khi không có tác động của con người', () => {
  const { m } = run('bio-carbon-cycle', { fossil: 0, forest: 100 }, { seconds: 20 });
  near(num(m['CO₂ khí quyển']), 399, 3, 'ppm ổn định');
  const burn = run('bio-carbon-cycle', { fossil: 8, forest: 100 }, { seconds: 20 }).m;
  assert.ok(num(burn['CO₂ khí quyển']) > 420, 'đốt nhiên liệu làm CO2 tăng');
  // Mốc ban đầu khớp số đo: 399,4 ppm năm 2015 (NOAA), ấm hơn trước 1850 khoảng 1 °C (WMO)
  const start = run('bio-carbon-cycle').m;
  assert.equal(start['Năm'], 2015);
  near(num(start['Nhiệt độ tăng']), 1.02, 0.01, 'ấm lên năm 2015');
});

test('Sinh: kì trung gian – NST đơn trước khi nhân đôi, NST kép sau khi nhân đôi', () => {
  for (const mode of ['mitosis', 'meiosis']) {
    const early = run('bio-mitosis-meiosis', { mode, n: 2 }).m;
    assert.equal(early['Kì'], 'Kì trung gian');
    assert.equal(early['Bộ NST'], '2n đơn');
    assert.equal(early['Chromatid / tế bào'], 0);
    const late = run('bio-mitosis-meiosis', { mode, n: 2 }, { seconds: 2 }).m;
    assert.equal(late['Kì'], 'Kì trung gian');
    assert.equal(late['Bộ NST'], '2n kép');
    assert.equal(late['Chromatid / tế bào'], 8);
  }
});

test('Sinh: tăng trưởng logistic tiến về K', () => {
  near(num(run('bio-population-growth', { mode: 'logistic', r: 0.5, K: 500, N0: 20 }, { seconds: 25 }).m['N hiện tại']), 500, 5, 'N → K');
});

test('Sinh: tăng trưởng không giới hạn – N = N0·e^(rt), không có đoạn đi ngang', () => {
  const { inst, p } = run('bio-population-growth', { mode: 'exp', r: 0.3, N0: 20 });
  const read = () => { const m = Object.fromEntries(inst.metrics(p).map((r) => [r[0], num(r[1])])); return [m['Thời gian'], m['N hiện tại']]; };
  let [t0, n0] = read(), restarted = false;
  for (let i = 1; i <= 60 * 40; i++) {
    inst.update(1 / 60, p, i / 60);
    const [t, n] = read();
    if (t < t0) { restarted = true; assert.ok(n < 25, 'chạy lại từ N0'); }
    else if (t > t0) assert.ok(n > n0 || n < 100, `t = ${t}: N đứng yên ở ${n}`);
    if (n > 1000 && n < 4500) near(n / (20 * Math.exp(0.3 * t)), 1, 0.03, `N(${t})`);
    [t0, n0] = [t, n];
  }
  assert.ok(restarted, 'tới mép đồ thị thì chạy lại');
});

test('Công thức: điện tích ion viết lên trên, chỉ số viết xuống dưới', () => {
  const cases = {
    'Zn → Zn2+ + 2e': 'Zn → Zn²⁺ + 2e', 'MnO4− + 5Fe2+ + 8H+ → Mn2+ + 5Fe3+ + 4H2O': 'MnO₄⁻ + 5Fe²⁺ + 8H⁺ → Mn²⁺ + 5Fe³⁺ + 4H₂O',
    'NH4+, SO4 2−, OH−, [Ag(NH3)2]+': 'NH₄⁺, SO₄²⁻, OH⁻, [Ag(NH₃)₂]⁺', '[Cu(NH3)4]2+': '[Cu(NH₃)₄]²⁺', 'RCOO−Na+': 'RCOO⁻Na⁺',
    '(C6H10O5)n': '(C₆H₁₀O₅)ₙ', 'p1·V1 = p2·V2': 'p₁·V₁ = p₂·V₂', 'λ = ln2 / T': 'λ = ln2 / T', 'A_B_ : A_bb': 'A_B_ : A_bb', '4.14e-7 eV': '4,14·10⁻⁷ eV',
    '1.10 V': '1,10 V', 'k = -1.00': 'k = −1,00', '-0.00': '0,00', 'U-235, 2,4,6-tribromoaniline': 'U-235, 2,4,6-tribromoaniline'
  };
  for (const [raw, shown] of Object.entries(cases)) {
    assert.equal(formula(raw), shown);
    assert.equal(formula(shown), shown, 'định dạng hai lần không đổi kết quả');
  }
  assert.equal(chem('Cu2+ + 2e → Cu'), 'Cu<sup>2+</sup> + 2e → Cu');
  assert.equal(chem('N = N0·e^(−λt)'), 'N = N<sub>0</sub>·e<sup>−λt</sup>');
  assert.equal(md('**E_{lk}** của Ca2+'), '<b>E<sub>lk</sub></b> của Ca<sup>2+</sup>');
});

test('Màu: trộn tiếp từ kết quả rgb() không bị đen', () => {
  const twice = mixColor(mixColor('#ffffff', '#ffffff', 0.5), '#ffffff', 0.5);
  assert.equal(twice, 'rgb(255,255,255)');
  assert.equal(withAlpha(twice, 0.5), 'rgba(255,255,255,0.5)');
});

test('Hóa: dãy điện hóa – phương trình ion cân bằng, đúng điện tích', () => {
  const eq = (metal, sol) => run('chem-activity-series', { metal, sol }).m['Phương trình'];
  assert.equal(eq('Fe', 'Cu2+'), 'Fe + Cu2+ → Fe2+ + Cu');
  assert.equal(eq('Al', 'Cu2+'), '2Al + 3Cu2+ → 2Al3+ + 3Cu');
  assert.equal(eq('Al', 'H+ (HCl)'), '2Al + 6H+ → 2Al3+ + 3H2↑');
  assert.equal(eq('Cu', 'Ag+'), 'Cu + 2Ag+ → Cu2+ + 2Ag');
  assert.equal(eq('Ag', 'Ag+'), '—');
});

test('Hóa: Ni(DMG)2 có số phối trí 4, chỉ hiện khi phức đã tạo thành', () => {
  assert.equal(run('chem-complex-ions', { exp: 'ni_dmg', drops: 10 }, { seconds: 8 }).m['Số phối trí'], 4);
  assert.equal(run('chem-complex-ions', { exp: 'cu_nh3', drops: 3 }, { seconds: 8 }).m['Số phối trí'], '—');
});

test('Lí: lực từ – B vào màn hình, I hướng xuống thì F sang phải; đổi dấu I thì đổi chiều', () => {
  assert.equal(run('physics-lorentz-force', { B: 0.5, I: 2 }).m['Chiều F'], 'sang phải');
  assert.equal(run('physics-lorentz-force', { B: 0.5, I: -2 }).m['Chiều F'], 'sang trái');
});

test('Lí: kim nam châm quanh dây thẳng nằm theo tiếp tuyến đường sức', () => {
  // Kim đầu tiên nằm bên phải dây: I ra khỏi màn hình thì cực N chỉ lên (góc 0), I vào thì chỉ xuống (góc π)
  const firstAngle = (I) => {
    const angles = [];
    const g = new Proxy({}, { get: (_, k) => (k === 'rotate' ? (a) => angles.push(a) : k === 'measureText' ? () => ({ width: 10 }) : () => {}), set: () => true });
    const { inst, p } = run('physics-magnetic-field', { src: 'wire', I });
    inst.draw(g, 900, 520, p, 0);
    return angles[0];
  };
  assert.equal(firstAngle(5), 0);
  near(firstAngle(-5), Math.PI, 1e-9, 'đổi chiều I');
});

test('Lí: phân hạch – neutron đầu tiên gây được phản ứng ngay khi mở bài', () => {
  assert.ok(run('physics-fission-fusion', { density: 100, control: 0 }, { seconds: 3 }).m['Số phản ứng'] > 0);
});

// Links reserved in advance for the weather board of Thanh's City. The city does not use them yet, but once it does,
// renaming one of these ids or params would break its links: keep them, or tell the owner so both sides change together.
const CITY_LINKS = {
  'physics-temperature-scales?t=31': (m) => m.Kelvin === '304.15 K',
  'physics-em-wave?logf=15': (m) => m['Vùng'] === 'Tử ngoại',
  'physics-first-law?proc=expand': (m) => num(m['Nhiệt độ']) < 300,
  'physics-latent-heat-lab': (m) => num(m['Năng lượng cấp']) > 0,
  'chem-corrosion': (m) => num(m['Fe bị gỉ']) > 0,
  'bio-miller-urey': (m) => num(m['Chất hữu cơ']) > 0,
  'physics-ac-generator?omega=15': (m) => m['E0 = NBSω'] === '6.00 V',
  'physics-charles': (m) => m['T (K)'] === 300,
  'physics-kinetic-model?temp=510': (m) => m['Thể hiện tại'] === 'khí'
};

test('Link đặt sẵn tham số: bài bắt đầu đúng trạng thái, link hẹn trước cho thành phố vẫn mở được', () => {
  for (const [link, expected] of Object.entries(CITY_LINKS)) {
    const [id, query] = link.split('?');
    const preset = {};
    for (const [key, raw] of new URLSearchParams(query)) {
      const spec = sims[id]?.params.find((p) => p.key === key);
      assert.ok(spec, `${link}: bài không còn tham số ${key}`);
      preset[key] = spec.type === 'select' ? raw : Number(raw);
      assert.ok(spec.type === 'select' ? spec.options.some((o) => String(o[0]) === raw) : preset[key] >= spec.min && preset[key] <= spec.max, `${link}: giá trị ${raw} không còn hợp lệ`);
    }
    assert.deepEqual(applyQuery(sims[id], defaultParams(sims[id]), new URLSearchParams(query)), { ...defaultParams(sims[id]), ...preset }, `${link}: trang đặt sai tham số`);
    assert.ok(expected(run(id, preset, { seconds: 3 }).m), `${link}: bài không còn hiện đúng nội dung đã hứa`);
  }
  assert.equal(run('physics-latent-heat-lab', { mode: 'lambda' }).m['Đá đã tan'], '0.0 g');
  assert.equal(run('bio-succession', { type: 'secondary' }).m['Loại diễn thế'], 'thứ sinh');
});

test('Sinh: hình thành loài – chỉ phân hóa khi có chướng ngại địa lí', () => {
  assert.ok(run('bio-speciation', { barrier: true }, { seconds: 15 }).m['Sai khác'] > 0.25);
  assert.ok(run('bio-speciation', { barrier: false }, { seconds: 15 }).m['Sai khác'] < 0.1);
});

const texts = (inst, p) => drawCalls(inst, p).filter((c) => c[0] === 'fillText').map((c) => ({ s: c[1], x: c[2], y: c[3] }));

test('Sinh: dịch mã – anticodon của tRNA nằm đúng trên codon bổ sung', () => {
  const pair = { A: 'U', U: 'A', G: 'C', C: 'G' };
  for (const n of [5, 8, 14]) {
    for (let done = 0; done < n - 1; done++) {
      const { inst, p } = run('bio-translation', { n, speed: 1 }, { seconds: done + 0.8 });
      const drawn = texts(inst, p), bases = drawn.filter((c) => /^[AUGC]$/.test(c.s) && c.y > 300);
      const low = Math.max(...bases.map((c) => c.y));
      const mrna = bases.filter((c) => c.y === low), anti = bases.filter((c) => c.y > low - 36 && c.y < low - 20);
      assert.equal(anti.length, 3, 'tRNA có ba base anticodon');
      for (const b of anti) {
        const below = mrna.find((c) => Math.abs(c.x - b.x) < 1);
        assert.ok(below, `n = ${n}, codon ${done + 1}: không có base mRNA nào ngay dưới anticodon`);
        assert.equal(below.s, pair[b.s], `n = ${n}, codon ${done + 1}: ${b.s} đứng trên ${below.s}`);
      }
    }
  }
});

test('Sinh: chuyển đoạn – các gene chỉ đổi chỗ, không gene nào xuất hiện hai lần', () => {
  const { inst, p } = run('bio-chromosome-mutation', { group: 'struct', stype: 'translocation' });
  const genes = texts(inst, p).filter((c) => /^[A-Z]$/.test(c.s));
  const row = (y, from, to) => genes.filter((c) => Math.abs(c.y - y) < 5 && c.x >= from && c.x < to).map((c) => c.s);
  const before = [...row(110, 0, 900), ...row(320, 0, 340)], after = [...row(240, 0, 900), ...row(320, 340, 900)];
  assert.equal(new Set(after).size, after.length, `gene bị lặp: ${after.join('')}`);
  assert.deepEqual([...after].sort(), [...before].sort());
});

test('Sinh: nhân đôi DNA – mỗi lần nhân đôi chỉ đếm một lần, đổi gene thì đếm lại từ đầu', () => {
  const { inst, p } = run('bio-dna-replication', { len: 12, speed: 4 });
  const read = () => { const m = Object.fromEntries(inst.metrics(p)); return [m['Số lần nhân đôi'], m['Số phân tử DNA']]; };
  const finish = () => { for (let i = 0; i < 60 * 5; i++) inst.update(1 / 60, p, 0); };
  finish();
  assert.deepEqual(read(), [1, 2]);
  inst.action('again', p);
  assert.deepEqual(read(), [1, 2], 'lần hai chưa xong');
  finish();
  assert.deepEqual(read(), [2, 4]);
  p.len = 14; inst.onParam('len', p);
  assert.deepEqual(read(), [0, 1]);
});

test('Sinh: phả hệ – chú thích khớp với hình (người bệnh tô kín màu sáng, không phải màu đen)', () => {
  const key = sims['bio-pedigree'].equation[0];
  assert.doesNotMatch(key, /tô đen/);
  assert.match(key, /tô kín màu sáng: bị bệnh/);
});

test('Sinh: đột biến gene – thay một nucleotide bằng chính nó không phải là đột biến', () => {
  const same = /thay (.) → \1/, none = /Không có đột biến/, silent = /ĐỒNG NGHĨA/;
  for (let i = 0; i < 100; i++) {
    const { inst, p } = run('bio-gene-mutation');
    inst.action('new', p);
    assert.ok(!texts(inst, p).some((c) => none.test(c.s) || same.test(c.s)), 'gene mới phải có đột biến thật');
    let unchanged = 0;
    for (const b of 'AUGC') {
      p.newBase = b;
      const drawn = texts(inst, p);
      assert.ok(!drawn.some((c) => same.test(c.s)));
      if (drawn.some((c) => none.test(c.s))) { unchanged++; assert.ok(!drawn.some((c) => silent.test(c.s))); }
    }
    assert.equal(unchanged, 1, 'đúng một trong bốn base trùng với base cũ');
  }
});

test('Sinh: lưới thức ăn – một loài đứng riêng không phải là chuỗi thức ăn', () => {
  assert.equal(run('bio-food-web', { focus: 'mouse', remove: false }).m['Số chuỗi thức ăn'], 7);
  assert.equal(run('bio-food-web', { focus: 'mouse', remove: true }).m['Số chuỗi thức ăn'], 3);
});

test('Sinh: diễn thế – chỉ cháy rừng khi đã có rừng', () => {
  const fire = (type, seconds) => run('bio-succession', { type, speed: 10 }, { seconds, actions: ['fire'] }).m;
  assert.deepEqual(fire('primary', 0), { 'Năm': 0, 'Loại diễn thế': 'nguyên sinh' }, 'đá trần không cháy');
  assert.deepEqual(fire('primary', 12), { 'Năm': 0, 'Loại diễn thế': 'thứ sinh' });
  assert.ok(fire('secondary', 1.5)['Năm'] > 10, 'mới có cỏ và cây bụi');
  assert.equal(fire('secondary', 5)['Năm'], 0);
});

test('Sinh: chọn lọc tự nhiên – trục thế hệ của đồ thị chạy theo số thế hệ thật', () => {
  const axis = (count) => { const { inst, p } = run('bio-natural-selection', { auto: false }, { actions: Array(count).fill('gen') }); return texts(inst, p).map((c) => c.s); };
  assert.ok(axis(20).includes('20'));
  const late = axis(150);
  assert.ok(late.includes('71') && late.includes('150'), 'giữ 80 thế hệ gần nhất: 71 đến 150');
});

/** Runs an existing simulation for some more seconds, at 60 steps per second */
const advance = (inst, p, seconds, each = () => {}) => { for (let i = 0; i < seconds * 60; i++) { inst.update(1 / 60, p, i / 60); each(); } };
const metric = (inst, p, name) => Object.fromEntries(inst.metrics(p, 0).map((r) => [r[0], r[1]]))[name];

test('Lí: định luật Boyle – thể tích giảm 5 lần thì va chạm vào pit-tông mỗi giây tăng khoảng 5 lần', () => {
  const { inst, p } = run('physics-boyle');
  const rate = (V) => {
    p.V = V; advance(inst, p, 4);
    let sum = 0;
    for (let k = 0; k < 60; k++) { advance(inst, p, 2); sum += inst.metrics(p).find((r) => /^Va chạm/.test(r[0]))[1]; }
    return sum / 60;
  };
  near(rate(1) / rate(5), 5, 0.6, 'tỉ số va chạm khi V = 1 L và V = 5 L');
});

test('Lí: định luật Boyle – đường đẳng nhiệt không có đoạn nằm ngang ở mép trên đồ thị', () => {
  for (const T of [200, 350, 500]) {
    const { inst, p } = run('physics-boyle', { T });
    const calls = drawCalls(inst, p), top = 60;
    const flat = calls.filter((c, i) => i && c[0] === 'lineTo' && calls[i - 1][0] === 'lineTo' && Math.abs(c[2] - top) < 0.01 && Math.abs(calls[i - 1][2] - top) < 0.01);
    assert.equal(flat.length, 0, `T = ${T} K: ${flat.length} đoạn nằm ngang ở p = 500 kPa`);
  }
});

test('Lí: đẳng tích thì khí chiếm cả bình kín; đẳng áp thì cột khí tỉ lệ với T tới 400 °C', () => {
  const rects = (mode, t) => { const { inst, p } = run('physics-charles', { mode, t }); return drawCalls(inst, p).filter((c) => c[0] === 'fillRect').slice(0, 2); };
  const [box, gas] = rects('isochoric', 100);
  assert.deepEqual(gas, box, 'khí phải chiếm hết bình');
  const height = (t) => rects('isobaric', t)[1][4];
  near(height(400) / height(27), 673 / 300, 0.001, 'cột khí ở 400 °C so với 27 °C');
  assert.ok(height(400) <= rects('isobaric', 400)[0][4], 'pit-tông còn nằm trong xi lanh');
});

test('Lí: đo nhiệt dung riêng – chất lỏng không vượt nhiệt độ sôi, sôi thì đo lại từ đầu', () => {
  for (const [liq, boil] of [['water', 100], ['alcohol', 78]]) {
    const { inst, p } = run('physics-specific-heat-lab', { liq, m: 0.1, U: 12 });
    let max = 0, last = 0, restarted = false;
    advance(inst, p, 45, () => { const T = num(metric(inst, p, 'Nhiệt độ')); max = Math.max(max, T); if (T < last - 20) restarted = true; last = T; });
    near(max, boil, 0.1, `${liq}: nhiệt độ cao nhất`);
    assert.ok(restarted, `${liq}: đo lại từ đầu sau khi sôi`);
  }
});

test('Lí: đun nước đá – hết đồ thị thì dừng ở 150 °C, đổi khối lượng thì đun lại từ đầu', () => {
  const { inst, p } = run('physics-heating-curve', { mass: 0.2, power: 3000, scale: 60 }, { seconds: 60 });
  const total = 0.2 * (2100 * 20 + 334000 + 4200 * 100 + 2260000 + 2000 * 50) / 1000;
  near(num(metric(inst, p, 'Q đã cấp')), total, 0.1, 'tổng nhiệt lượng tới 150 °C');
  const point = drawCalls(inst, p).filter((c) => c[0] === 'arc' && c[3] === 5).pop();
  assert.ok(point[1] <= 870.01, `điểm nằm ngoài đồ thị: x = ${point[1]}`);
  p.mass = 1; inst.onParam('mass', p);
  assert.equal(metric(inst, p, 'Q đã cấp'), '0.0 kJ');
  assert.equal(num(metric(inst, p, 'Nhiệt độ')), -20);
});

test('Lí: tia phóng xạ – β chỉ cong trong vùng từ trường, ra ngoài thì đi thẳng', () => {
  const { inst, p } = run('physics-radiation-types', { B: 0.3, show: 'beta' }, { seconds: 5 });
  const field = drawCalls(inst, p).filter((c) => c[0] === 'fillText' && /^B = /.test(c[1]));
  assert.equal(field.length, 1);
  const dots = () => drawCalls(inst, p).filter((c) => c[0] === 'arc' && c[3] === 2.5);
  const frames = [dots()];
  for (let i = 0; i < 2; i++) { inst.update(1 / 60, p, 0); frames.push(dots()); }
  const next = (d, list) => list.find((c) => Math.hypot(c[1] - d[1], c[2] - d[2]) < 15);
  let inside = 0, outside = 0;
  for (const a of frames[0]) {
    const b = next(a, frames[1]), c = b && next(b, frames[2]);
    if (!c) continue;
    const turn = Math.abs(Math.atan2(c[2] - b[2], c[1] - b[1]) - Math.atan2(b[2] - a[2], b[1] - a[1]));
    if (a[1] > 530 && a[1] < 800) { outside++; assert.ok(turn < 1e-6, `β vẫn cong ở x = ${a[1]}, ngoài vùng từ trường`); }
    if (a[1] > 120 && a[1] < 500) { inside++; assert.ok(turn > 1e-4, 'β phải cong trong từ trường'); }
  }
  assert.ok(inside >= 3 && outside >= 2, `đủ hạt để kiểm: ${inside} trong, ${outside} ngoài`);
});

test('Lí: đo nhiệt nóng chảy riêng – tên đồ thị nói đúng đã trừ đối chứng hay chưa', () => {
  const title = (correct) => { const { inst, p } = run('physics-latent-heat-lab', { mode: 'lambda', correct }); return texts(inst, p).find((c) => /^Khối lượng đá tan/.test(c.s)).s; };
  assert.match(title(true), /đã trừ đối chứng/);
  assert.match(title(false), /chưa trừ đối chứng/);
});

test('Lí: áp suất chất khí – áp kế đủ thang cho áp suất lớn nhất', () => {
  const { inst, m, p } = run('physics-gas-pressure', { N: 150, T: 600, V: 1 });
  const marks = texts(inst, p).filter((c) => /^\d+$/.test(c.s)).map((c) => Number(c.s));
  assert.ok(Math.max(...marks) >= num(m['p = nRT/V']), `áp suất ${m['p = nRT/V']} vượt thang ${Math.max(...marks)} kPa`);
});

test('Sinh: phiêu bạt di truyền – các đường không chạy ra ngoài đồ thị sau 600 thế hệ', () => {
  for (let k = 0; k < 20; k++) {
    const { inst, p } = run('bio-genetic-drift', { N: 100, speed: 10 }, { seconds: 60 });
    const left = Math.min(...drawCalls(inst, p).filter((c) => c[0] === 'moveTo' || c[0] === 'lineTo').map((c) => c[1]));
    assert.ok(left >= 59.99, `lần chạy ${k + 1}: đường vẽ tới x = ${left}, đồ thị bắt đầu ở 60`);
  }
});

/** Like drawCalls, at time t, and keeps the fill colour in use for each call: { k: method, a: arguments, fill } */
function styledCalls(inst, p, t = 0) {
  const calls = [];
  const g = new Proxy(Object.create(null), { get: (o, k) => (k in o ? o[k] : k === 'measureText' ? () => ({ width: 10 }) : (...a) => { calls.push({ k, a, fill: o.fillStyle }); return { addColorStop() {} }; }), set: (o, k, v) => { o[k] = v; return true; } });
  inst.draw(g, 900, 520, p, t);
  return calls;
}
const arcs = (inst, p, r, t) => styledCalls(inst, p, t).filter((c) => c.k === 'arc' && Math.abs(c.a[2] - r) < 1e-9);
const says = (inst, p, re) => texts(inst, p).some((c) => re.test(c.s));
const change = (inst, p, key, value) => { p[key] = value; inst.onParam?.(key, p); };

test('Hóa: điện phân – electron rời anode, tới cathode; không có dòng điện thì ion không trôi', () => {
  const { inst, p } = run('chem-electrolysis', { I: 1 });
  const [a1, , c1] = arcs(inst, p, 3.5, 0.2), [a2, , c2] = arcs(inst, p, 3.5, 0.6);
  assert.ok(a2.a[1] < a1.a[1], 'trên dây anode electron đi lên, về phía nguồn');
  assert.ok(c2.a[1] > c1.a[1], 'trên dây cathode electron đi xuống điện cực');
  const ionX = (I, t) => { p.I = I; return styledCalls(inst, p, t).filter((c) => c.k === 'fillText' && /^Cu/.test(c.a[0]) && c.a[2] > 170 && c.a[2] < 360 && c.a[0].length < 6).map((c) => c.a[1]); };
  assert.equal(ionX(0, 1).length, 6);
  assert.deepEqual(ionX(0, 0), ionX(0, 2), 'I = 0 thì ion Cu²⁺ đứng yên');
  assert.ok(ionX(2, 0.2)[3] < ionX(2, 0)[3], 'có dòng điện thì Cu²⁺ đi về cathode');
});

test('Hóa: lên men – enzyme đã biến tính thì để nguội cũng không hoạt động lại', () => {
  const { inst, p } = run('chem-fermentation', { temp: 70 }, { seconds: 10 });
  const ethanol = () => num(metric(inst, p, 'Ethanol'));
  change(inst, p, 'temp', 32); advance(inst, p, 20);
  assert.equal(ethanol(), 0);
  assert.ok(says(inst, p, /biến tính/));
  change(inst, p, 'glucose', 200); advance(inst, p, 20);
  assert.ok(ethanol() > 10, 'mẻ mới có nấm men mới');
});

test('Hóa: thủy phân tinh bột – enzyme đã biến tính không hoạt động lại; tráng bạc được ngay khi đã thủy phân', () => {
  const { inst, p } = run('chem-carb-hydrolysis', { cat: 'enz', temp: 90 }, { seconds: 10 });
  const done = () => num(metric(inst, p, 'Đã thủy phân'));
  inst.action('ag', p);
  assert.ok(says(inst, p, /Không có gương bạc/));
  change(inst, p, 'temp', 37); advance(inst, p, 20);
  assert.equal(done(), 0);
  assert.equal(metric(inst, p, 'Enzyme hoạt động'), 'biến tính');
  change(inst, p, 'cat', 'acid'); change(inst, p, 'cat', 'enz');
  for (let i = 0; i < 6000 && done() === 0; i++) inst.update(1 / 60, p, i / 60);
  assert.ok(done() > 0 && done() < 30, `mới thủy phân ${done()} %`);
  inst.action('ag', p);
  assert.ok(says(inst, p, /Có gương bạc/));
  assert.doesNotMatch(sims['chem-carb-hydrolysis'].theory.join(' '), /fructose với saccharose\) có nhóm –CHO/);
});

test('Hóa: vật liệu polymer – nhựa nhiệt rắn không giãn, cao su lưu hóa không nóng chảy', () => {
  const at = (over) => run('chem-polymer-materials', over, { seconds: 10 }).m;
  const bakelite = at({ mat: 'bakelite', pull: 100 });
  assert.ok(num(bakelite['Độ giãn']) <= 2, `nhựa phenol-formaldehyde giãn ${bakelite['Độ giãn']}`);
  assert.equal(num(bakelite['Biến dạng vĩnh viễn']), 0);
  assert.ok(num(at({ mat: 'pe', pull: 100 })['Biến dạng vĩnh viễn']) > 20, 'PE vẫn biến dạng vĩnh viễn');
  assert.equal(at({ mat: 'vulc', temp: 300 })['Trạng thái nhiệt'], 'rắn');
  assert.equal(at({ mat: 'pe', temp: 300 })['Trạng thái nhiệt'], 'mềm/chảy');
});

test('Hóa: ăn mòn – Zn tan hết thì không còn bảo vệ Fe', () => {
  const { inst, p } = run('chem-corrosion', { pair: 'fezn', salt: 5 });
  assert.ok(says(inst, p, /^Zn$/) && says(inst, p, /được bảo vệ/));
  for (let i = 0; i < 6000 && metric(inst, p, 'Zn bị tan') !== '100 %'; i++) inst.update(1 / 60, p, 0);
  advance(inst, p, 1);
  assert.ok(!says(inst, p, /^Zn$/), 'không còn vẽ thanh Zn');
  assert.ok(!says(inst, p, /cathode \(được bảo vệ\)/));
  const before = num(metric(inst, p, 'Fe bị gỉ')); advance(inst, p, 10);
  assert.ok(num(metric(inst, p, 'Fe bị gỉ')) - before >= 20, 'Fe gỉ nhanh như khi đứng riêng');
});

test('Hóa: acquy chì – nạp thì PbSO4 giảm, electron về cực Pb; đổi sang pin nhiên liệu thì đếm từ 0', () => {
  const { inst, p } = run('chem-batteries', {}, { seconds: 10 });
  const pb = () => num(texts(inst, p).find((c) => /^Pb .*: [\d.,]+ g$/.test(c.s)).s.split(':')[1]);
  const used = pb();
  change(inst, p, 'mode', 'charge'); advance(inst, p, 5);
  assert.ok(pb() < used, `nạp điện mà Pb tiêu thụ đi từ ${used} tới ${pb()} g`);
  const electron = texts(inst, p).find((c) => c.s === 'e⁻');
  assert.ok(electron && electron.x < 190, 'electron vẽ ở phía cực Pb');
  const calls = drawCalls(inst, p), i = calls.findIndex((c) => c[0] === 'moveTo' && c[2] === 38 && c[1] <= 160);
  assert.ok(i >= 0 && calls[i + 1][1] < calls[i][1], 'mũi tên chỉ về cực Pb');
  advance(inst, p, 30);
  assert.ok(Math.abs(texts(inst, p).find((c) => /^đầy/.test(c.s)).y - 50) > 30, 'dòng "đầy" không đè lên bộ sạc');
  change(inst, p, 'type', 'fuel');
  assert.equal(num(metric(inst, p, 'H2 tiêu thụ')), 0);
});

test('Hóa: nước cứng – cột trao đổi ion không tạo kết tủa', () => {
  const falling = (method) => { const { inst, p } = run('chem-hard-water', { method }, { seconds: 4 }); return styledCalls(inst, p).filter((c) => c.k === 'arc' && c.fill === '#f8fafc').length; };
  assert.equal(falling('resin'), 0);
  assert.ok(falling('boil') > 0);
});

test('Hóa: màu ngọn lửa – khoảng cách hai mức năng lượng vẽ tỉ lệ với ΔE', () => {
  const gap = (el) => {
    const { inst, p } = run('chem-flame-test', { el });
    const calls = drawCalls(inst, p), ys = calls.filter((c, i) => c[0] === 'moveTo' && calls[i + 1][0] === 'lineTo' && calls[i + 1][1] - c[1] === 200 && calls[i + 1][2] === c[2]).map((c) => c[2]);
    assert.equal(ys.length, 2, 'hai vạch mức năng lượng');
    return Math.abs(ys[0] - ys[1]);
  };
  near(gap('K') / gap('Li'), 671 / 404, 0.01, 'K (404 nm) so với Li (671 nm)');
});

test('Hóa: liên kết kim loại – nóng lên thì electron trôi chậm lại, theo đúng độ dẫn điện', () => {
  const drift = (temp) => {
    const { inst, p } = run('chem-metallic-bond', { temp });
    const xs = () => arcs(inst, p, 2.6).map((c) => c.a[0]);
    let sum = 0, n = 0, last = xs();
    for (let i = 0; i < 600; i++) { inst.update(1 / 20, p, 0); const now = xs(); now.forEach((x, k) => { const d = x - last[k]; if (Math.abs(d) < 100) { sum += d; n++; } }); last = now; }
    return sum / n;
  };
  near(drift(800) / drift(25), 1.1 / 4.2, 0.08, 'tốc độ trôi ở 800 °C so với 25 °C');
});

test('Hóa: thủy phân ester – đổi sang chất béo thì bắt đầu lại', () => {
  const { inst, p } = run('chem-ester-hydrolysis', {}, { seconds: 20 });
  assert.ok(num(metric(inst, p, 'Ester còn lại – ống NaOH')) < 50);
  change(inst, p, 'sub', 'fat');
  assert.equal(num(metric(inst, p, 'Ester còn lại – ống acid')), 100);
  assert.equal(num(metric(inst, p, 'Ester còn lại – ống NaOH')), 100);
});

test('Hóa: amine – chưa cho thuốc thử thì chưa báo hiện tượng; methylamine đủ 5 nguyên tử H', () => {
  const at = (test, amine = 'methyl') => run('chem-amine-reactions', { drops: 0, test, amine }, { seconds: 5 });
  let r = at('litmus');
  assert.ok(!says(r.inst, r.p, /XANH/));
  assert.equal(texts(r.inst, r.p).filter((c) => c.s === 'H').length, 5, 'CH3NH2 có 5 H');
  r = at('hcl'); assert.ok(!says(r.inst, r.p, /KHÓI/));
  r = at('hcl', 'aniline'); assert.equal(styledCalls(r.inst, r.p).filter((c) => c.k === 'arc' && c.fill === '#f1f5f9' && c.a[0] < 400).length, 0, 'không có HCl thì không có khói');
  r = at('br2'); assert.ok(!says(r.inst, r.p, /vẫn màu vàng/));
});

test('Hóa: hồ tinh bột – chưa nhỏ iodine thì không nói I2 nằm trong xoắn', () => {
  const at = (iodine) => { const { inst, p } = run('chem-starch-iodine', { iodine }, { seconds: 5 }); return says(inst, p, /nằm trong lòng xoắn/); };
  assert.equal(at(0), false);
  assert.equal(at(5), true);
});

test('Hóa: xà phòng – số phân tử vẽ ra theo lượng chất tẩy', () => {
  const heads = (amount) => { const { inst, p } = run('chem-soap-micelle', { amount }); return arcs(inst, p, 5).filter((c) => c.a[0] === 0 && c.a[1] === 0).length - 1; }; // one more is in the key
  assert.equal(heads(0), 0);
  assert.equal(heads(5), 20);
  assert.equal(heads(10), 40);
});

test('Hóa: kim loại kiềm với nước – mẩu Na nhỏ không bốc cháy, K luôn cháy', () => {
  const burns = (metal, size) => {
    const { inst, p } = run('chem-na-water', { metal, size });
    for (let i = 0; i < 40; i++) { advance(inst, p, 0.25); if (drawCalls(inst, p).some((c) => c[0] === 'quadraticCurveTo')) return true; }
    return false;
  };
  assert.equal(burns('Na', 1), false);
  assert.equal(burns('Na', 5), true);
  assert.equal(burns('K', 1), true);
  assert.doesNotMatch(sims['chem-na-water'].theory.join(' '), /Vì nhẹ hơn nước/);
});

test('Hóa: nhận biết glucose – phản ứng xong thì hết kết tủa rơi; gương bạc đã bám thì vẫn còn khi đun mạnh', () => {
  let r = run('chem-glucose-tests', { temp: 90 }, { seconds: 60 });
  assert.equal(r.m['Cu2O tạo thành'], '100 %');
  assert.equal(styledCalls(r.inst, r.p).filter((c) => c.k === 'arc' && c.a[2] < 4 && c.fill === '#b91c1c').length, 0, 'không còn hạt Cu2O rơi');
  r = run('chem-glucose-tests', { test: 'ag', temp: 70 }, { seconds: 60 });
  change(r.inst, r.p, 'temp', 95); advance(r.inst, r.p, 2);
  assert.ok(says(r.inst, r.p, /GƯƠNG BẠC/) && !says(r.inst, r.p, /không bám gương/));
  assert.ok(!styledCalls(r.inst, r.p).some((c) => c.k === 'fillRect' && c.fill === '#111827'), 'gương đã tạo hết Ag thì không có bột đen');
  r = run('chem-glucose-tests', { test: 'ag', temp: 95 }, { seconds: 60 });
  change(r.inst, r.p, 'temp', 65);
  assert.ok(!says(r.inst, r.p, /GƯƠNG BẠC/), 'Ag đã thành bột đen thì hạ nhiệt không tạo ra gương');
});

test('Sinh: diễn thế – sinh khối, số loài, độ dày đất ghi bằng chữ theo giai đoạn, không ghi số không có nguồn', () => {
  const at = (type, year) => {
    const { inst, p } = run('bio-succession', { type, speed: 1 }, { seconds: year });
    const all = texts(inst, p).map((c) => c.s), get = (name) => all.find((s) => s.startsWith(name + ': ')).slice(name.length + 2);
    const row = [get('Sinh khối'), get('Số loài'), get('Độ dày đất')];
    for (const s of row) assert.doesNotMatch(s, /\d/, `${type}, năm ${year}: còn ghi số`);
    return row;
  };
  assert.deepEqual(at('primary', 0), ['gần như không có', 'chưa có', 'chưa có đất'], 'đá trần chưa có sinh vật, chưa có đất');
  assert.deepEqual(at('primary', 9), ['rất ít', 'rất ít', 'rất mỏng']);
  assert.deepEqual(at('primary', 30), ['ít', 'ít', 'mỏng']);
  assert.deepEqual(at('primary', 210), ['lớn', 'nhiều', 'dày']);
  assert.deepEqual(at('secondary', 0), ['gần như không có', 'rất ít', 'mỏng'], 'đất bỏ hoang vẫn còn đất và mầm sống');
  assert.deepEqual(at('secondary', 15), ['vừa', 'vừa', 'vừa']);
});

test('Lí: đo L và λ – đổi công suất giữa chừng vẫn ra giá trị chuẩn, chỉ L chưa trừ thất thoát mới lớn hơn', () => {
  const measured = (mode, powers, correct = true) => {
    const { inst, p } = run('physics-latent-heat-lab', { mode, correct, P: powers[0] }, { seconds: 80 });
    if (powers[1]) change(inst, p, 'P', powers[1]);
    advance(inst, p, 80);
    return num(texts(inst, p).find((c) => /ΔQ\/Δm ≈/.test(c.s)).s.match(/sai số ([+−-]?[\d.,]+)%/)[1].replace('−', '-'));
  };
  for (const powers of [[150], [50, 300], [300, 50], [100, 200]]) {
    near(measured('L', powers), 0, 1, `L, công suất ${powers.join(' → ')} W: sai số (%)`);
    near(measured('lambda', powers), 0, 1, `λ, công suất ${powers.join(' → ')} W: sai số (%)`);
  }
  near(measured('L', [150], false), 11.1, 1, 'chưa trừ: 150/(150 − 15) = 1,111');
  const axis = (mode, correct) => { const r = run('physics-latent-heat-lab', { mode, correct }); return texts(r.inst, r.p).filter((c) => /^Q.*\(kJ\)$/.test(c.s)).map((c) => c.s); };
  assert.deepEqual([axis('L', true), axis('L', false), axis('lambda', true)], [['Q đã trừ thất thoát (kJ)'], ['Q (kJ)'], ['Q (kJ)']], 'trục hoành ghi đúng đại lượng');
});

test('Hóa: chuẩn độ KMnO4 – hết Fe2+ thì báo hết, dư một giọt là hồng nhạt bền, dư nhiều là quá điểm', () => {
  const at = (cFe, cMn, V, acid = true) => { const r = run('chem-kmno4-titration', { cFe, cMn, step: 0.05, acid }, { actions: Array(Math.round(V / 0.05)).fill('drop') }); return { ...r, sees: (re) => says(r.inst, r.p, re) }; };
  for (const [cFe, cMn, Veq] of [[0.1, 0.02, 10], [0.07, 0.02, 7], [0.02, 0.05, 0.8], [0.2, 0.01, 40]]) {
    assert.ok(at(cFe, cMn, Veq - 0.05).sees(/còn Fe²⁺/), `${Veq} mL: trước điểm tương đương vẫn còn Fe²⁺`);
    const exact = at(cFe, cMn, Veq);
    assert.ok(exact.sees(/vừa hết Fe²⁺/) && !exact.sees(/còn Fe²⁺/), `${Veq} mL: đúng điểm tương đương thì hết Fe²⁺`);
    assert.equal(exact.m['Đã qua điểm tương đương'], 'có');
    const end = at(cFe, cMn, Veq + 0.05);
    assert.ok(end.sees(/HỒNG NHẠT BỀN/) && end.sees(/^C\(Fe²⁺\) = /), `${Veq} mL: dư một giọt thì hồng nhạt bền và tính được nồng độ`);
    assert.ok(at(cFe, cMn, Veq + 1).sees(/quá điểm tương đương/), `${Veq} mL: dư 1 mL là quá điểm`);
  }
  assert.ok(!at(0.1, 0.02, 10.05, false).sees(/HỒNG NHẠT BỀN|^C\(Fe²⁺\) = /), 'thiếu acid thì không có điểm cuối đúng để tính');
});

test('Hóa: nhận biết glucose – fructose là ketose, không ghi có nhóm –CHO', () => {
  const heated = (sugar) => run('chem-glucose-tests', { sugar, temp: 90 }, { seconds: 10 });
  const fructose = heated('fructose'), glucose = heated('glucose');
  assert.ok(says(fructose.inst, fructose.p, /ĐỎ GẠCH/) && says(fructose.inst, fructose.p, /Fructose chuyển hóa thành glucose/));
  assert.ok(!says(fructose.inst, fructose.p, /–CHO/));
  assert.ok(says(glucose.inst, glucose.p, /có nhóm –CHO/));
});

test('Hóa: pin Galvani – đổi kim loại là pin mới, điện lượng đếm lại từ 0; phương trình Zn–Cu ghi rõ là ví dụ', () => {
  const { inst, p } = run('chem-galvanic-cell', {}, { seconds: 40 });
  assert.ok(num(metric(inst, p, 'Điện lượng đã qua')) > 8);
  change(inst, p, 'load', 10);
  assert.ok(num(metric(inst, p, 'Điện lượng đã qua')) > 8, 'đổi điện trở vẫn là pin cũ');
  change(inst, p, 'A', 'Mg');
  assert.equal(metric(inst, p, 'Điện lượng đã qua'), '0.0 C');
  assert.equal(metric(inst, p, 'Khối lượng anode tan'), '0.0000 g');
  assert.match(sims['chem-galvanic-cell'].equation[0], /^Ví dụ/);
});

test('Lí: cân bằng nhiệt – nước không vượt quá 100 °C; vật lạnh hơn nước thì nhiệt truyền ngược lại', () => {
  for (const [m1, m2] of [[0.5, 0.2], [2, 0.1]]) {
    const { inst, p } = run('physics-thermal-equilibrium', { mat: 'al', T1: 300, T2: 20, m1, m2 });
    advance(inst, p, 60, () => assert.ok(num(metric(inst, p, 'T nước hiện tại')) <= 100, 'nước lỏng quá 100 °C'));
    assert.ok(says(inst, p, /nước sôi/i));
    assert.equal(metric(inst, p, 'T cân bằng (lí thuyết)'), 'nước sôi trước');
    near(num(metric(inst, p, 'Q trao đổi')), m2 * 4.2 * 80, 0.01, 'nhiệt nước nhận tới lúc sôi (kJ)');
  }
  const { inst, p, m } = run('physics-thermal-equilibrium', { T1: 30, T2: 60 }, { seconds: 1 });
  near(num(m['T cân bằng (lí thuyết)']), 57.5, 0.05, '(0,5·380·30 + 0,5·4200·60)/(0,5·4580)');
  assert.ok(says(inst, p, /vật lạnh hơn nước/i));
  assert.equal(m['Q trao đổi'], '5.23 kJ');
  assert.ok(!texts(inst, p).some((c) => /-\d/.test(c.s)), 'nhiệt lượng tỏa và thu ghi số dương');
});

test('Lí: từ trường của dòng điện – I = 0 thì không vẽ đường sức, chiều dòng điện hay cực N, S', () => {
  for (const src of ['wire', 'loop', 'solenoid']) {
    const off = run('physics-magnetic-field', { src, I: 0 }), on = run('physics-magnetic-field', { src, I: 5 });
    assert.ok(says(off.inst, off.p, /không có từ trường/), src);
    assert.ok(!says(off.inst, off.p, /hướng ra|hướng vào|• ra|B tại tâm|^N$|^S$/), `${src}: còn ghi chiều`);
    assert.ok(!drawCalls(off.inst, off.p).some((c) => ['ellipse', 'rotate', 'lineTo'].includes(c[0])), `${src}: còn vẽ đường sức hoặc mũi tên`);
    assert.ok(!says(on.inst, on.p, /không có từ trường/));
  }
});

test('Lí: định luật I – cột khí luôn tỉ lệ với thể tích, kể cả khi đun đẳng áp tới 900 K', () => {
  for (const proc of ['heatP', 'compress', 'expand']) {
    const { inst, p } = run('physics-first-law', { proc, rate: 1 });
    const perLitre = () => styledCalls(inst, p).find((c) => c.k === 'fillRect').a[3] / num(metric(inst, p, 'Thể tích'));
    const start = perLitre();
    for (let i = 0; i < 25; i++) { advance(inst, p, 1); near(perLitre() / start, 1, 0.02, `${proc}, giây ${i + 1}: chiều cao cột khí trên mỗi lít`); }
    if (proc === 'heatP') assert.ok(num(metric(inst, p, 'Thể tích')) > 5.9, 'đã đun tới gần 6 L');
  }
});

test('Sinh: dịch mã – công thức đếm amino acid khớp với chuỗi trong hình', () => {
  const { m } = run('bio-translation', { n: 8 }, { seconds: 12 });
  assert.equal(m['Trạng thái'], 'kết thúc');
  assert.equal(m['Amino acid trong chuỗi'], 7);
  assert.match(sims['bio-translation'].equation[2], /vừa dịch xong = số codon − 1/);
  assert.match(sims['bio-translation'].equation[2], /cắt Met mở đầu = số codon − 2/);
});

test('Sinh: Hardy–Weinberg – sau thế hệ 60, trục đồ thị ghi đúng số thế hệ', () => {
  const axis = (tens) => { const { inst, p } = run('bio-hardy-weinberg', {}, { actions: Array(tens).fill('reset10') }); return texts(inst, p).map((c) => c.s).filter((s) => /^\d+$/.test(s)); };
  assert.ok(axis(7).includes('70') && axis(7).includes('11'), 'thế hệ 70: trục từ 11 đến 70');
  assert.ok(axis(2).includes('20') && axis(2).includes('0'), 'thế hệ 20: trục từ 0 đến 20');
});

test('Lí: dao động tắt dần – đường bao ôm sát dao động, kể cả khi đổi m, k, c giữa chừng', () => {
  // The two envelope curves are drawn with 101 points each, in the same axes as the motion
  const curves = (inst, p) => { const lines = []; for (const c of drawCalls(inst, p)) { if (c[0] === 'moveTo') lines.push([]); if (c[0] === 'moveTo' || c[0] === 'lineTo') lines.at(-1)?.push([c[1], c[2]]); } return lines; };
  const check = (changes, start = {}) => {
    const { inst, p } = run('physics-damped-oscillator', { m: 1, k: 50, c: 0.5, x0: 0.6, ...start }, { seconds: 3 });
    for (const [key, value] of changes) { change(inst, p, key, value); advance(inst, p, 4); }
    const lines = curves(inst, p), [upper] = lines.filter((l) => l.length === 101), motion = lines.at(-1);
    assert.ok(upper, 'phải vẽ đường bao');
    const at = (x) => { const i = upper.findIndex((q) => q[0] >= x); if (i < 1) return null; const [a, b] = [upper[i - 1], upper[i]]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); };
    const gaps = motion.map(([x, y]) => [at(x), y]).filter(([e]) => e !== null).map(([e, y]) => y - e); // pixels below the upper curve
    assert.ok(gaps.length > 150);
    assert.ok(Math.min(...gaps) > -1.5, `dao động vượt đường bao ${(-Math.min(...gaps)).toFixed(1)} px`);
    assert.ok(Math.min(...gaps) < 1.5, `đường bao cách đỉnh dao động ${Math.min(...gaps).toFixed(1)} px`);
  };
  check([]);
  check([['c', 1]], { c: 0 });
  check([['c', 0.2], ['k', 120], ['m', 3]]);
  check([['x0', -0.8]]);
});

test('Hóa: dãy điện hóa – Ni tan ra thì dung dịch có màu xanh lục của Ni2+, không phải không màu', () => {
  const color = (metal) => { const { inst, p } = run('chem-activity-series', { metal, sol: 'Cu2+' }, { seconds: 60 }); return styledCalls(inst, p).find((c) => /^(rgba?|#)/.test(String(c.fill)) && c.k === 'fill' || c.k === 'fillRect').fill; };
  const rgb = (c) => c.match(/\d+/g).slice(0, 3).map(Number);
  const [r, green, b] = rgb(color('Ni'));
  assert.ok(green > r + 20 && green > b + 20, `màu dung dịch: ${color('Ni')}`);
  const zinc = rgb(color('Zn'));
  assert.ok(Math.max(...zinc) - Math.min(...zinc) < 20, 'Zn2+ không màu');
});

test('Sinh: giảm phân – từ kì giữa I sang kì sau I, mỗi nhiễm sắc thể đi về đúng phía đang đứng', () => {
  for (const n of [1, 2, 3]) {
    const at = (phase) => {
      const { inst, p } = run('bio-mitosis-meiosis', { mode: 'meiosis', n });
      for (let i = 0; i < phase; i++) inst.action('next', p);
      assert.equal(metric(inst, p, 'Kì'), ['', '', 'Kì giữa I', 'Kì sau I'][phase]);
      const list = []; let where, color; // chromosomes: translate to the place, then stroke with the color
      const g = new Proxy({}, { get: (_, k) => (k === 'measureText' ? () => ({ width: 10 }) : (...a) => { if (k === 'translate') where = a; if (k === 'rotate') list.push([where, () => color]); return { addColorStop() {} }; }), set: (_, k, v) => { if (k === 'strokeStyle' && list.length && !list.at(-1)[2]) list.at(-1)[2] = v; return true; } });
      inst.draw(g, 900, 520, p, 0);
      return list.sort((a, b) => a[0][1] - b[0][1] || a[0][0] - b[0][0]).map((c) => c[2]);
    };
    assert.equal(at(2).length, 2 * n);
    assert.deepEqual(at(3), at(2), `n = ${n}: màu từ trái sang phải phải giữ nguyên`);
  }
});

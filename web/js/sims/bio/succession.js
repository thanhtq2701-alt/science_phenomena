import { COLORS, text, label, circle, roundRect, bar, mixColor } from '../../core/draw.js';
import { clamp } from '../../core/engine.js';

// name, first year, then biomass, species and soil as indexes into WORDS (words only, because no source was found for numbers)
const STAGES_PRIMARY = [['Đá trần / dung nham', 0, 0, 0, 0], ['Địa y, rêu', 5, 1, 1, 1], ['Cỏ, cây thân thảo', 20, 2, 2, 2], ['Cây bụi', 50, 3, 3, 3], ['Cây gỗ ưa sáng', 100, 4, 4, 4], ['Rừng ổn định (đỉnh cực)', 200, 4, 4, 4]];
const STAGES_SECONDARY = [['Đất trống sau cháy/khai thác', 0, 0, 1, 2], ['Cỏ dại', 2, 2, 2, 2], ['Cây bụi', 10, 3, 3, 3], ['Cây gỗ ưa sáng', 30, 4, 4, 3], ['Rừng thứ sinh', 80, 4, 4, 4], ['Rừng ổn định (đỉnh cực)', 150, 4, 4, 4]];
const WORDS = {
  biomass: ['gần như không có', 'rất ít', 'ít', 'vừa', 'lớn'],
  species: ['chưa có', 'rất ít', 'ít', 'vừa', 'nhiều'],
  soil: ['chưa có đất', 'rất mỏng', 'mỏng', 'vừa', 'dày']
};
const FOREST_YEAR = { primary: 100, secondary: 30 }; // first stage with trees in each list above

export default {
  id: 'bio-succession',
  subject: 'bio',
  chapter: 'ecology',
  title: 'Diễn thế sinh thái nguyên sinh và thứ sinh',
  summary: 'Quần xã thay đổi tuần tự theo thời gian: từ đá trần (nguyên sinh) hoặc đất bỏ hoang (thứ sinh) tới rừng ổn định. Đất dày lên, độ đa dạng và sinh khối tăng; tác động của con người có thể làm diễn thế đi ngược.',
  equation: ['Diễn thế nguyên sinh: môi trường trống trơn → quần xã tiên phong → … → quần xã đỉnh cực', 'Diễn thế thứ sinh: quần xã bị phá hủy → … → quần xã ổn định hoặc suy thoái'],
  keywords: ['diễn thế sinh thái', 'nguyên sinh', 'thứ sinh', 'quần xã đỉnh cực', 'sinh vật tiên phong', 'địa y', 'đa dạng sinh học', 'rừng thứ sinh'],
  theory: [
    '**Diễn thế sinh thái** là quá trình biến đổi tuần tự của quần xã qua các giai đoạn, tương ứng với sự biến đổi của môi trường. Nguyên nhân bên ngoài (khí hậu, thiên tai, con người) và bên trong (cạnh tranh, hoạt động của chính quần xã làm thay đổi môi trường).',
    '**Nguyên sinh**: bắt đầu từ môi trường **chưa có sinh vật** (đá trần, đảo núi lửa). Sinh vật tiên phong (địa y, rêu) phong hóa đá tạo đất mỏng → cỏ → cây bụi → cây gỗ → quần xã **đỉnh cực** tương đối ổn định. **Thứ sinh**: bắt đầu từ nơi quần xã đã bị phá hủy nhưng **còn đất**, nên nhanh hơn; có thể dẫn tới quần xã suy thoái nếu tiếp tục bị khai thác.',
    'Xu hướng chung: **đất dày và giàu mùn hơn, số loài tăng, lưới thức ăn phức tạp hơn, sinh khối tăng**, quần xã ổn định hơn. Hiểu diễn thế giúp khai thác hợp lí và phục hồi rừng.'
  ],
  observe: ['So sánh thời gian đạt rừng ổn định: nguyên sinh lâu hơn nhiều.', 'Bấm "Cháy rừng" khi đã thành rừng: quần xã quay về giai đoạn đầu của diễn thế thứ sinh.'],
  exam: ['Phân biệt diễn thế nguyên sinh và thứ sinh (khởi đầu, kết quả, ví dụ).', 'Nêu xu hướng biến đổi các chỉ số của quần xã trong diễn thế.'],
  quiz: {
    question: 'Một bãi đá trần do núi lửa tạo ra và một khu rừng vừa bị cháy nhưng còn đất. Nơi nào trở thành rừng ổn định nhanh hơn?',
    options: ['Bãi đá trần', 'Khu rừng vừa bị cháy', 'Hai nơi như nhau'],
    answer: 1,
    explanation: 'Nơi bị cháy còn đất, hạt và mầm sống nên diễn thế thứ sinh nhanh hơn. Trên đá trần, địa y và rêu phải tạo đất từ đầu: đó là diễn thế nguyên sinh.'
  },
  params: [
    { key: 'type', label: 'Loại diễn thế', type: 'select', value: 'primary', options: [['primary', 'Nguyên sinh (đá trần)'], ['secondary', 'Thứ sinh (đất bỏ hoang)']] },
    { key: 'speed', label: 'Năm / giây', min: 1, max: 30, step: 1, value: 10 }
  ],
  actions: [{ key: 'fire', label: '🔥 Cháy rừng' }],
  create(ctx) {
    const st = { year: 0, type: ctx.params.type, note: 0 };
    return {
      onParam(k, p) { if (k === 'type') { st.year = 0; st.type = p.type; } },
      action(key) { if (key !== 'fire') return; if (st.year < FOREST_YEAR[st.type]) { st.note = 2.5; return; } st.type = 'secondary'; st.year = 0; },
      update(dt, p) { st.year = Math.min(260, st.year + dt * p.speed); st.note = Math.max(0, st.note - dt); },
      draw(g, w, h, p, t) {
        const stages = st.type === 'primary' ? STAGES_PRIMARY : STAGES_SECONDARY;
        let idx = 0; for (let i = 0; i < stages.length; i++) if (st.year >= stages[i][1]) idx = i;
        const nextY = stages[idx + 1] ? stages[idx + 1][1] : stages[idx][1] + 1;
        const frac = clamp((st.year - stages[idx][1]) / (nextY - stages[idx][1]), 0, 1);
        const level = clamp((idx + frac) / (stages.length - 1), 0, 1);
        // cảnh
        const gx = 30, gy = 60, gw = w - 60, gh = h - 200;
        g.fillStyle = mixColor('#0c4a6e', '#38bdf8', 0.3); roundRect(g, gx, gy, gw, gh, 10); g.fill();
        const groundY = gy + gh - 40;
        const soil = st.type === 'primary' ? level * 30 : 10 + level * 25; // drawing only
        g.fillStyle = '#57534e'; g.fillRect(gx, groundY, gw, 40); g.fillStyle = '#78350f'; g.fillRect(gx, groundY - soil * 0.3, gw, soil * 0.3);
        const rnd = (i) => ((i * 9301 + 49297) % 233280) / 233280;
        for (let i = 0; i < 60; i++) {
          const x = gx + 10 + rnd(i) * (gw - 20);
          const r = rnd(i + 99);
          if (level > 0.1 && r < 0.9) { g.fillStyle = '#a3e635'; g.fillRect(x, groundY - 3, 6, 3); } // địa y/rêu
          if (level > 0.3 && r < 0.75) { g.strokeStyle = '#4ade80'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, groundY); g.lineTo(x - 3, groundY - 14 * clamp((level - 0.3) * 4, 0, 1)); g.moveTo(x, groundY); g.lineTo(x + 3, groundY - 12 * clamp((level - 0.3) * 4, 0, 1)); g.stroke(); }
          if (level > 0.5 && r < 0.4) circle(g, x, groundY - 18, 14 * clamp((level - 0.5) * 4, 0, 1), '#16a34a');
          if (level > 0.7 && r < 0.22) { const th = 90 * clamp((level - 0.7) * 3.3, 0, 1); g.fillStyle = '#78350f'; g.fillRect(x - 3, groundY - th, 6, th); circle(g, x, groundY - th, 26 * clamp((level - 0.7) * 3.3, 0, 1), '#15803d'); }
        }
        label(g, `Năm ${Math.floor(st.year)}: ${stages[idx][0]}`, w / 2, gy + 20, { size: 12.5 });
        if (st.note > 0) label(g, 'Chưa có rừng để cháy', w / 2, gy + 48, { size: 11.5, color: COLORS.warn });
        // timeline giai đoạn
        const ty = h - 120, tw = w - 80;
        stages.forEach(([nm, y], i) => { const x = 40 + i * tw / (stages.length - 1); circle(g, x, ty, i === idx ? 9 : 5, i <= idx ? '#4ade80' : '#475569'); const align = i === 0 ? 'left' : i === stages.length - 1 ? 'right' : 'center', tx = x + (i === 0 ? -10 : i === stages.length - 1 ? 10 : 0); text(g, nm, tx, ty + 22, { size: 9.5, align, color: i === idx ? COLORS.text : COLORS.muted }); text(g, `~${y} năm`, tx, ty + 36, { size: 9, align, color: COLORS.muted }); });
        // chỉ số
        const by = h - 50, bw = (w - 100) / 3, [, , biomass, species, depth] = stages[idx];
        bar(g, 40, by, bw - 20, 9, species / 4, '#a3e635', `Số loài: ${WORDS.species[species]}`);
        bar(g, 40 + bw, by, bw - 20, 9, biomass / 4, '#16a34a', `Sinh khối: ${WORDS.biomass[biomass]}`);
        bar(g, 40 + 2 * bw, by, bw - 20, 9, depth / 4, '#b45309', `Độ dày đất: ${WORDS.soil[depth]}`);
      },
      metrics() { return [['Năm', Math.floor(st.year)], ['Loại diễn thế', st.type === 'primary' ? 'nguyên sinh' : 'thứ sinh']]; }
    };
  }
};

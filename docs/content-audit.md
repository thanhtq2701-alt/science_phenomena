# Rà soát kiến thức – 81 bài mô phỏng

## English summary

This file records a review of the science in all 81 simulations, done in December 2026. AI (Claude) looked for errors and the author approved the fixes. **No teacher has checked the result.**

The first pass, on 17 December, questioned 18 simulations. After later passes, 56 of the 81 had been corrected. Five examples:

| Simulation | Error | Source or check | Fix |
|---|---|---|---|
| Complex ions of copper (`chem-complex-ions`, #25) | Two equations were not balanced. One was Cu²⁺ + 2NH₃ + 2H₂O → Cu(OH)₂, with a charge of +2 on the left and 0 on the right. | Atoms and charge must be equal on both sides. | Added the missing 2NH₄⁺ to the first equation and 2OH⁻ to the second. |
| Electromagnetic waves (`physics-em-wave`, #44) | At 2.4 GHz (12.5 cm), used by Wi-Fi and microwave ovens, the label said "radio waves". | Table 11.1 of the Vietnamese Physics 11 textbook (*Kết nối tri thức* series), read in an [online copy](https://vietjack.com/vat-li-11-kn/hoat-dong-trang-47-vat-li-11.jsp): microwaves are 1 mm to 1 m. | Moved the upper limit for microwaves from 10 cm to 1 m. |
| Carbon cycle (`bio-carbon-cycle`, #80) | The start was labeled "year 2000" with 399 ppm of CO₂ and 1.53 °C of warming. | [NOAA](https://www.ncei.noaa.gov/news/reporting-state-climate-2015): 399.4 ppm was the global average of 2015. [World Meteorological Organization](https://news.un.org/en/story/2016/01/520822): about 1 °C of warming in 2015. [NOAA data](https://gml.noaa.gov/webdata/ccgg/trends/co2/co2_annmean_gl.txt) for 2000: 369 ppm. | The start is now 2015, with 399 ppm and 1.02 °C. |
| Translation (`bio-translation`, #53) | Each tRNA landed on the codon after its own, so its anticodon did not match the codon below it. | Base pairing: A with U, G with C. | Each tRNA now lands on its own codon, and the drawing marks the P and A sites. |
| Latent heat experiment (`physics-latent-heat-lab`, #33) | Changing the heater power during a run could make the measured latent heat about 24% too low. | Heat balance: the heat lost up to each reading depends on time, not on the power chosen later. | The loss is now subtracted at each reading. |

The first three were wrong text or numbers and were found by reading the code and recalculating. The last two were found later, by checking the drawing and by changing controls during a run.

The rest of this file is in Vietnamese. It lists every simulation, every question raised and every fix. Many rows rest on a calculation or on the simulation's own explanation, not on an outside source. Errors may remain: 18 simulations still have no science test.

## Thông tin chung

Ngày rà: 17/12/2026, trên bản `main` sau PR #8. Các phần từ đây tới hết "Bảng chi tiết" ghi nghi vấn đúng như lúc rà, chưa sửa gì. Kết quả sau khi người duyệt cho sửa (18/12/2026) nằm ở phần cuối, [Kết quả xử lí](#kết-quả-xử-lí-18122026).

Người rà: AI (Claude) tìm lỗi, Thanh duyệt cách sửa. Chưa có giáo viên xem lại.

**Cách rà**

- Đọc từng file trong `web/js/sims/`: phương trình (`equation`), lí thuyết (`theory`), gợi ý quan sát (`observe`), liên hệ bài thi (`exam`), câu "Dự đoán trước" (`quiz`) cùng đáp án, và các bảng hằng số trong mã.
- Chạy từng bài ở thông số mặc định, đọc số liệu hiển thị và tính lại bằng tay những số có thể kiểm: E°, Faraday, 24,79 L/mol, v_rms, p = nRT/V, B của dây dẫn, ΔP truyền tải, logistic, Lotka–Volterra, năng lượng liên kết.
- Ưu tiên soi: đơn vị, dấu, hằng số, tỉ lệ di truyền, chiều dòng điện và electron, và các câu khẳng định mạnh ("luôn", "lớn nhất", "không bao giờ").

**Mức độ chắc chắn**

- **Cao**: kiểm được bằng cân bằng phương trình, số đo chuẩn hoặc mâu thuẫn ngay trong bài.
- **Vừa**: khác cách viết hay phạm vi của SGK; cần mở SGK để xác nhận.
- **Thấp**: chỉ là cách diễn đạt có thể gây hiểu nhầm, hoặc nguồn tham khảo ghi khác nhau.

## Tóm tắt

| Mức chắc chắn | Số bài | Bài |
|---|---|---|
| Cao | 5 | #1, #25, #44, #50, #80 |
| Vừa | 4 | #29, #37, #38, #48 |
| Thấp | 9 | #23, #41, #47, #49, #53, #57, #59, #65, #75 |
| Không có nghi vấn | 63 | các bài còn lại |

Mỗi bài chỉ tính một lần, theo nghi vấn có mức cao nhất của bài đó. Tổng cộng 18/81 bài có nghi vấn.

### 5 nghi vấn đáng xem nhất

1. **#25 Phức chất (chem-complex-ions), cao.** Hai phương trình đầu chưa cân bằng: `Cu2+ + 2NH3 + 2H2O → Cu(OH)2↓` thiếu `+ 2NH4+` (điện tích vế trái +2, vế phải 0), và `Cu(OH)2 + 4NH3 → [Cu(NH3)4]2+` thiếu `+ 2OH−`. Học sinh hay chép nguyên phương trình.
2. **#1 Ester hóa (chem-esterification), cao.** Câu "ethyl acetate: mùi dứa chín" không đúng. SGK thường nêu: isoamyl acetate mùi chuối chín, ethyl butyrate (hoặc ethyl propionate) mùi dứa; ethyl acetate chỉ có mùi thơm trái cây nhẹ. Mùi của ester là câu hỏi hay gặp trong đề thi.
3. **#44 Sóng điện từ (physics-em-wave), cao.** Chỉnh tần số 2,4 GHz (λ = 12,5 cm), ô "Vùng" hiện "Sóng vô tuyến", trong khi gợi ý quan sát ghi 2,4 GHz là Wi-Fi và lò **vi sóng**. Nguyên nhân là bảng vùng đặt vi sóng chỉ từ 1 mm tới 10 cm; cách chia thường gặp là khoảng 1 mm tới 1 m.
4. **#80 Chu trình carbon (bio-carbon-cycle), cao.** Bài bắt đầu ở "Năm 2000" với 399 ppm CO₂ và "Nhiệt độ tăng 1,53 °C". Số đo thật năm 2000 khoảng 370 ppm, nhiệt độ tăng chưa tới 1 °C. Mức 399 ppm chỉ đạt khoảng năm 2014. Nhiệt độ tính bằng 3·log2(ppm/280), tức mức tăng khi đã cân bằng lâu dài, nên cao hơn mức tăng đo được. Mặc định 4 Gt C/năm cũng thấp hơn lượng phát thải thật (khoảng 7 Gt năm 2000, khoảng 10 Gt hiện nay). Số liệu đi kèm năm thật nên dễ bị đọc như số liệu đo.
5. **#50 Thấu kính hội tụ (physics-thin-lens), cao.** Phần lí thuyết hiện cho học sinh xem có một câu ghi chú của người làm: "Bản gốc dùng công thức f = 5/(độ tụ·(n − 0,5)) không có cơ sở vật lí…". Đây không phải kiến thức sai, nhưng là nội dung kĩ thuật lọt vào trang học.

## Bảng chi tiết

Cột "Dự đoán trước" ghi tóm tắt câu hỏi và đáp án đúng. Dấu "—" ở cột Nghi vấn nghĩa là không thấy gì đáng ngờ.

| # | Bài (id) | Môn | Chương | Công thức, phương trình, hằng số chính | Dự đoán trước (đáp án) | Liên hệ bài thi | Nghi vấn | Mức |
|---|---|---|---|---|---|---|---|---|
| 1 | Phản ứng ester hóa (chem-esterification) | Hóa | Ester – Lipid | CH3COOH + C2H5OH ⇌ CH3COOC2H5 + H2O (H2SO4 đặc, t°); K ≈ 4 → H ≈ 67% (1:1), ≈ 90% (3:1); ΔH ≈ 0 | Tỉ lệ 1:1 → khoảng 67% | Tính H% từ K; vai trò H2SO4 đặc | "ethyl acetate: mùi dứa chín" sai: mùi dứa là ethyl butyrate/propionate, isoamyl acetate mùi chuối chín | Cao |
| 2 | Thủy phân ester (chem-ester-hydrolysis) | Hóa | Ester – Lipid | Thủy phân trong H+ (thuận nghịch); xà phòng hóa NaOH (một chiều); (RCOO)3C3H5 + 3NaOH → 3RCOONa + C3H5(OH)3 | Lớp ester còn ở ống H2SO4 loãng | Viết PT thủy phân chất béo; giải thích lớp ester | — | |
| 3 | Xà phòng và chất giặt rửa (chem-soap-micelle) | Hóa | Ester – Lipid | RCOO−Na+; 2RCOO− + Ca2+ → (RCOO)2Ca↓; R–SO3−Na+ không kết tủa | Nước cứng → tẩy dầu giảm mạnh | Cơ chế tẩy rửa; nước cứng | — | |
| 4 | Nhận biết glucose (chem-glucose-tests) | Hóa | Carbohydrate | Phức xanh lam với Cu(OH)2; Cu2O đỏ gạch (t°); tráng bạc 1 glucose → 2Ag; fructose tráng bạc trong kiềm | Nhiệt độ thường → dung dịch xanh lam | Phân biệt glucose/fructose/saccharose/tinh bột; m Ag | — (đã kiểm cân bằng 2 phương trình) | |
| 5 | Hồ tinh bột + iodine (chem-starch-iodine) | Hóa | Carbohydrate | Amylose xoắn (~6 gốc/vòng) + I2 → xanh tím; đun mất màu, nguội có lại | Mất màu khi nóng, có lại khi nguội | Nhận biết tinh bột | — | |
| 6 | Thủy phân saccharose và tinh bột (chem-carb-hydrolysis) | Hóa | Carbohydrate | C12H22O11 + H2O → glucose + fructose; (C6H10O5)n + nH2O → nC6H12O6; enzyme biến tính > 60 °C | Amylase 37 → 80 °C: gần như dừng | Bài toán thủy phân, lên men, tráng bạc | — | |
| 7 | Lên men glucose (chem-fermentation) | Hóa | Carbohydrate | C6H12O6 → 2C2H5OH + 2CO2; 30–35 °C; ethanol ~12–15% ức chế nấm men; số liệu dùng 24,79 L/mol | Nước vôi vẩn đục trắng | m ethanol, V CO2 với H% | — (đã kiểm số liệu: 30 g glucose → 15,3 g ethanol, 8,3 L CO2) | |
| 8 | Cellulose (chem-cellulose) | Hóa | Carbohydrate | Mỗi mắt xích 3 –OH; [C6H7O2(OH)3]n + 3nHNO3 → [C6H7O2(ONO2)3]n + 3nH2O; tan trong nước Schweizer | Chỉ tan trong nước Schweizer | m cellulose trinitrate; phân biệt tinh bột – cellulose | — | |
| 9 | Amine (chem-amine-reactions) | Hóa | Hợp chất chứa nitrogen | CH3NH2 + H2O ⇌ CH3NH3+ + OH− (Kb ≈ 4·10⁻⁴); C6H5NH2 + 3Br2 → C6H2Br3NH2↓ + 3HBr | Methylamine làm quỳ xanh, aniline không | So sánh tính base; nhận biết aniline | — | |
| 10 | Amino acid, điện di, biuret (chem-amino-acid) | Hóa | Hợp chất chứa nitrogen | Ion lưỡng cực; glycine pI ≈ 6,0; biuret cần ≥ 2 liên kết peptide | pH 2 → về cực âm | PT với HCl, NaOH; chiều điện di; biuret | — | |
| 11 | Protein: đông tụ, phản ứng màu (chem-protein-denaturation) | Hóa | Hợp chất chứa nitrogen | Biến tính không cắt liên kết peptide; HNO3 đặc → vàng; Cu(OH)2 → tím | Liên kết peptide không bị đứt | Hiện tượng đun/thêm acid; nhận biết protein | — | |
| 12 | Trùng hợp và trùng ngưng (chem-polymerization) | Hóa | Polymer | nCH2=CH2 → PE; nylon-6,6 + 2nH2O; M = n × M mắt xích (PE: 28) | Trùng hợp không tạo thêm chất nào | Hệ số polymer hóa; phân loại monomer | — | |
| 13 | Vật liệu polymer (chem-polymer-materials) | Hóa | Polymer | Lưu hóa: cầu –S–S–; nhiệt dẻo và nhiệt rắn; tơ thiên nhiên, nhân tạo, tổng hợp | Cao su lưu hóa co lại gần như ban đầu | Phân loại polymer; điều chế PE, PVC, nylon-6,6, cao su buna | — | |
| 14 | Pin Galvani Zn–Cu (chem-galvanic-cell) | Hóa | Pin điện và điện phân | E° (V): Mg −2,37; Al −1,66; Zn −0,76; Fe −0,44; Cu 0,34; Ag 0,80; Au 1,50; E°pin = 1,10 V; e⁻ đi từ anode (−) sang cathode (+) | Rút cầu muối → vôn kế về 0 | Anode/cathode, chiều electron, E°pin | — (đã kiểm: I = 0,22 A với 5 Ω; khối lượng Zn tan khớp Faraday) | |
| 15 | Điện phân và mạ điện (chem-electrolysis) | Hóa | Pin điện và điện phân | m = A·I·t/(n·F), F = 96 485; CuSO4: Cu ở cathode, O2 ở anode; NaCl có màng ngăn; H2 : O2 = 2 : 1 | Cathode: Cu đỏ bám lên | m kim loại, V khí theo I, t; pH sau điện phân | — (đã kiểm: 360 C → 0,119 g Cu và 0,023 L O2, dùng 24,79 L/mol) | |
| 16 | Acquy chì và pin nhiên liệu (chem-batteries) | Hóa | Pin điện và điện phân | Pb + PbO2 + 2H2SO4 → 2PbSO4 + 2H2O (~2 V/ngăn, 6 ngăn = 12 V); 2H2 + O2 → 2H2O (E° = 1,23 V) | Phóng điện → nồng độ H2SO4 giảm | Quá trình điện cực khi phóng/nạp | — | |
| 17 | Dãy điện hóa (chem-activity-series) | Hóa | Đại cương về kim loại | Quy tắc α; bảng E° như #14 thêm K −2,93, Na −2,71; Fe + Cu2+: ΔE° = 0,78 V | Fe trong CuSO4: Cu đỏ bám, dung dịch nhạt màu | Dự đoán phản ứng; tăng giảm khối lượng thanh kim loại | — ("Ag+ phản ứng với mọi kim loại khác" đúng vì danh sách chọn được không có Au, K, Na) | |
| 18 | Liên kết kim loại và hợp kim (chem-metallic-bond) | Hóa | Đại cương về kim loại | Dẫn điện: Ag > Cu > Au > Al > Fe; nhiệt độ tăng → dẫn điện giảm | Đun nóng → dẫn điện giảm | Tính chất vật lí chung; hợp kim | — | |
| 19 | Ăn mòn điện hóa (chem-corrosion) | Hóa | Đại cương về kim loại | Fe → Fe2+ + 2e; O2 + 2H2O + 4e → 4OH−; anode hi sinh Zn | Fe–Cu trong nước muối: gỉ nhanh hơn | Điều kiện ăn mòn điện hóa; bảo vệ vỏ tàu | — | |
| 20 | Điều chế kim loại (chem-metal-extraction) | Hóa | Đại cương về kim loại | Mⁿ⁺ + ne → M; nhiệt luyện (sau Al), thủy luyện, điện phân nóng chảy (K → Al); Al2O3 trong cryolite ~950 °C | Na2O + CO: không, phải điện phân nóng chảy | Chọn phương pháp; tính theo Faraday | — | |
| 21 | Kim loại kiềm + nước (chem-na-water) | Hóa | Nguyên tố nhóm IA, IIA | 2Na + 2H2O → 2NaOH + H2; Na nóng chảy ~98 °C; Li < Na < K | Na chạy trên mặt nước, sủi bọt, nước hóa hồng | V H2, nồng độ NaOH; bảo quản | — | |
| 22 | Nước cứng (chem-hard-water) | Hóa | Nguyên tố nhóm IA, IIA | Ca(HCO3)2 →(t°) CaCO3↓; Na2CO3, Na3PO4, trao đổi ion; cứng tạm thời, vĩnh cửu, toàn phần | Cứng vĩnh cửu đun sôi → độ cứng không đổi | Phân loại; chọn hóa chất làm mềm | — | |
| 23 | Nhiệt phân carbonate (chem-carbonate-decomp) | Hóa | Nguyên tố nhóm IA, IIA | Nhiệt độ phân hủy trong mã: NaHCO3 ~100 °C, MgCO3 350, CaCO3 900, BaCO3 1300 °C, Na2CO3 không phân hủy; MgCO3 < CaCO3 < SrCO3 < BaCO3 | CaCO3 ở 600 °C: chưa, phải ~900 °C | Độ bền nhiệt; CO2 + Ca(OH)2 | "Na2CO3: tới 1500 °C vẫn không có khí" khẳng định quá mạnh: Na2CO3 nóng chảy ở 851 °C và bắt đầu phân hủy một phần ở nhiệt độ cao hơn. SGK chỉ ghi "bền nhiệt" | Thấp |
| 24 | Màu ngọn lửa (chem-flame-test) | Hóa | Nguyên tố nhóm IA, IIA | Li 671 nm đỏ tía; Na 589 vàng; K 404 tím; Ca 622 đỏ cam; Sr 650 đỏ son; Ba 524 lục vàng; E = hc/λ (Na 2,11 eV) | NaCl → ngọn lửa vàng | Nhận biết ion bằng màu ngọn lửa | — | |
| 25 | Phức chất và màu sắc (chem-complex-ions) | Hóa | Kim loại chuyển tiếp & phức chất | [Cu(NH3)4]2+ xanh lam đậm; [Fe(SCN)]2+ đỏ máu; Fe(OH)2 trắng xanh → Fe(OH)3 nâu đỏ; phối trí 4 và 6 | NH3 dư vào Cu2+: kết tủa xanh rồi tan | Nhận biết Fe2+, Fe3+, Cu2+, Ni2+; số phối trí | Hai phương trình đầu chưa cân bằng: thiếu "+ 2NH4+" (điện tích lệch 2+) và "+ 2OH−" | Cao |
| 26 | Chuẩn độ Fe2+ bằng KMnO4 (chem-kmno4-titration) | Hóa | Kim loại chuyển tiếp & phức chất | MnO4− + 5Fe2+ + 8H+ → Mn2+ + 5Fe3+ + 4H2O; n(Fe2+) = 5·n(MnO4−); hồng nhạt bền ~20 s | Còn Fe2+: màu tím mất ngay | Tính C(Fe2+); vai trò H2SO4 | — | |
| 27 | Mô hình động học phân tử (physics-kinetic-model) | Lí | Vật lí nhiệt | W̄đ = (3/2)kT; v_rms(N2, 300 K) = 517 m/s | Đun nóng → phân tử chuyển động nhanh hơn | Đặc điểm ba thể | — (đã kiểm 6,21·10⁻²¹ J và 517 m/s) | |
| 28 | Thang nhiệt độ (physics-temperature-scales) | Lí | Vật lí nhiệt | T = t + 273,15; °F = 1,8t + 32; ΔT(K) = Δt(°C) | 20 → 30 °C: tăng 10 K | Đổi đơn vị; độ không tuyệt đối | — | |
| 29 | Chuyển động Brown (physics-brownian) | Lí | Vật lí nhiệt | ⟨x²⟩ ∝ T·t/(η·r); Brown 1827, Einstein 1905 | Hạt lớn hơn → chuyển động yếu đi | Giải thích chuyển động Brown | Phương trình gọi ⟨x²⟩ là "quãng đường dịch chuyển trung bình"; ⟨x²⟩ là trung bình bình phương độ dời, không phải quãng đường | Vừa |
| 30 | Đun nước đá (physics-heating-curve) | Lí | Vật lí nhiệt | λ = 334 kJ/kg; L = 2260 kJ/kg; c nước 4200, c đá ~2100 J/kg·K; L ≈ 6,8λ | Đang tan → giữ 0 °C | Tổng nhiệt lượng; đọc đồ thị T–t | — (đã kiểm: 60 kJ → 77% đá tan) | |
| 31 | Cân bằng nhiệt (physics-thermal-equilibrium) | Lí | Vật lí nhiệt | Q tỏa = Q thu; c Cu 380, c nước 4200 J/kg·K | 0,5 kg Cu 150 °C + 0,5 kg nước 20 °C → ~31 °C | Tính T cân bằng, c kim loại | — (đã kiểm 30,8 °C và 22,65 kJ) | |
| 32 | Đo nhiệt dung riêng (physics-specific-heat-lab) | Lí | Vật lí nhiệt | UIt = mcΔT; c = P/(m·k); c nước 4200, dầu 2000, ethanol 2500; hao phí làm c đo lớn hơn | Dầu ăn nóng lên nhanh hơn | Phương án thí nghiệm; sai số | — | |
| 33 | Đo nhiệt hóa hơi, nóng chảy riêng (physics-latent-heat-lab) | Lí | Vật lí nhiệt | L = ΔQ/Δm = 2,26·10⁶ J/kg; λ = 3,34·10⁵ J/kg; phễu đối chứng | Nước đang sôi trên cân: số chỉ giảm đều | Phương án, bảng số liệu, sai số | — | |
| 34 | Định luật I nhiệt động lực học (physics-first-law) | Lí | Vật lí nhiệt | ΔU = A + Q (A > 0: nhận công; Q > 0: nhận nhiệt); đẳng áp A = −pΔV | Nén nhanh → nhiệt độ tăng | Áp dụng ΔU = A + Q đúng dấu | — (nén đoạn nhiệt 300 → 410 K khớp γ = 5/3) | |
| 35 | Định luật Boyle (physics-boyle) | Lí | Khí lí tưởng | p1V1 = p2V2; đường hypebol | Giảm V một nửa → p gấp đôi | Bài toán đẳng nhiệt; nhận dạng đồ thị | — (đã kiểm 0,1 mol, 3 L, 300 K → 83,1 kPa) | |
| 36 | Định luật Charles và đẳng tích (physics-charles) | Lí | Khí lí tưởng | V/T = const; p/T = const; T = t + 273; 0 K = −273,15 °C | 27 → 327 °C đẳng áp: V gấp đôi | Bài toán đổi sang K; đồ thị | — | |
| 37 | Áp suất chất khí (physics-gas-pressure) | Lí | Khí lí tưởng | p = (1/3)·n·m·v̄²; pV = nRT; W̄đ = (3/2)kT | Gấp đôi số phân tử → p gấp đôi | pV = nRT; giải thích vi mô | Cùng một khung dùng "n" cho cả mật độ phân tử lẫn số mol; "v̄²" dễ đọc thành bình phương tốc độ trung bình, trong khi công thức cần trung bình của bình phương tốc độ (SGK đặt gạch ngang trên cả v² và kí hiệu mật độ phân tử là μ). Câu "gộp ba định luật Boyle, Charles và Gay-Lussac": cần đối chiếu tên gọi trong SGK | Vừa |
| 38 | Từ trường của dòng điện (physics-magnetic-field) | Lí | Từ trường | B = 2·10⁻⁷ I/r; vòng dây B = 2π·10⁻⁷ NI/R; ống dây B = 4π·10⁻⁷ nI; quy tắc nắm tay phải | r gấp đôi → B còn một nửa | Tính B của dây thẳng, vòng dây, ống dây; chồng chất từ trường | Số liệu đúng (5 A, 5 cm → 20 μT). Nhưng các công thức B này và "chồng chất từ trường hai dây" có thể nằm ngoài chương trình Vật lí 12 GDPT 2018, nên mục "Liên hệ bài thi" có thể dẫn học sinh ôn ngoài phạm vi. Cần đối chiếu SGK | Vừa |
| 39 | Lực từ lên dây dẫn (physics-lorentz-force) | Lí | Từ trường | F = BIL·sinα; quy tắc bàn tay trái | Đổi chiều I → bị đẩy theo chiều ngược lại | F = BIL sinα; thanh trên ray | — (0,5 T·2 A·0,2 m → 0,2 N) | |
| 40 | Cân dòng điện (physics-current-balance) | Lí | Từ trường | F = NBIL = Δm·g; B = k/(NL) | Đổi chiều I → số chỉ cân nhỏ hơn lúc chưa có dòng | Phương án đo B; đồ thị F–I | — | |
| 41 | Cảm ứng điện từ (physics-faraday-induction) | Lí | Từ trường | Φ = N·B·S·cosα; e = −ΔΦ/Δt; định luật Lenz | Vào và ra → kim lệch hai chiều ngược nhau | Từ thông, suất điện động, chiều dòng cảm ứng | Viết Φ = NBScosα: SGK thường định nghĩa từ thông qua một vòng Φ = BScosα, rồi nhân N khi tính e. Dễ làm học sinh tính dư N | Thấp |
| 42 | Máy phát điện xoay chiều (physics-ac-generator) | Lí | Từ trường | e = NBSω·sin(ωt); E0 = NBSω; E = E0/√2; f = ω/2π; 50 Hz | Quay nhanh gấp đôi → E0 và f cùng gấp đôi | Viết e(t); Φ và e lệch pha π/2 | — | |
| 43 | Máy biến áp, truyền tải (physics-transformer) | Lí | Từ trường | U2/U1 = N2/N1; I2/I1 = N1/N2; ΔP = P²R/U² (1 MW, 10 Ω, 110 kV → 0,83 kW) | 200/400 vòng, 12 V → 24 V | U2, I2; hao phí, hiệu suất | — | |
| 44 | Sóng điện từ (physics-em-wave) | Lí | Từ trường | c = λf = 3·10⁸ m/s; E ⊥ B ⊥ v, cùng pha; ε = hf; vùng trong mã: vi sóng 1 mm – 10 cm, hồng ngoại 760 nm – 1 mm, khả kiến 380–760 nm | Cả ba sóng nhanh như nhau | Tính λ, f; thang sóng | 2,4 GHz (Wi-Fi, lò vi sóng như bài tự ghi) hiện "Sóng vô tuyến" vì vi sóng chỉ tính tới 10 cm. Cách chia thường gặp là 1 mm – 1 m (300 MHz – 300 GHz). Nếu sửa ranh giới, link thành phố physics-em-wave?logf=15 (Tử ngoại) không bị ảnh hưởng | Cao |
| 45 | Phóng xạ và chu kì bán rã (physics-radioactive-decay) | Lí | Vật lí hạt nhân | N = N0·2^(−t/T); λ = ln2/T; H = λN; T: C-14 5730 năm, I-131 8,02 ngày, Ra-226 1600 năm, U-238 4,47·10⁹ năm, Co-60 5,27 năm | 400 hạt I-131 sau 16 ngày → khoảng 100 | Tính N, H, tuổi mẫu vật | — | |
| 46 | Các loại tia phóng xạ (physics-radiation-types) | Lí | Vật lí hạt nhân | α: +2e, ~2·10⁷ m/s, giấy chặn; β±: nhôm vài mm; γ không lệch, chì; β lệch nhiều hơn α | γ đi thẳng | So sánh các tia; chiều lệch | — | |
| 47 | Phân hạch và nhiệt hạch (physics-fission-fusion) | Lí | Vật lí hạt nhân | n + U-235 → Ba-141 + Kr-92 + 3n + ≈200 MeV; D + T → He-4 + n + 17,6 MeV; k < 1, = 1, > 1; ~10⁸ K | Đẩy thanh điều khiển vào → phản ứng yếu đi | Cân bằng phương trình; vai trò thanh điều khiển | Ngay sau ví dụ D + T, bài ghi nhiệt hạch "xảy ra trong lòng Mặt Trời". Mặt Trời chủ yếu tổng hợp H → He (chu trình p–p), không phải D + T; câu này dễ bị hiểu là Mặt Trời đốt D + T | Thấp |
| 48 | Cấu tạo hạt nhân, năng lượng liên kết (physics-nucleus) | Lí | Vật lí hạt nhân | Δm = Zmp + Nmn − m; Elk = Δm·c² (931,5 MeV/u); hạt nhân nhẹ dùng số đo (He-4 28,30 MeV), từ A > 16 dùng công thức bán thực nghiệm | Fe-56 bền nhất | Tính Δm, Elk, Elk/A; so sánh độ bền | Fe-56 hiện 8,85 MeV/nucleon, Elk = 495,4 MeV, Δm = 0,5318 u; số đo thật là 8,79 MeV, 492,3 MeV và 0,5285 u (sai khoảng 0,6%, làm tròn 1 chữ số thành 8,9). Ni-62 hiện 8,86 > Fe-56, trong khi bài ghi "lớn nhất ở Fe-56". U-238 7,62 và He-4 7,08 thì khớp | Vừa |
| 49 | Dao động tắt dần (physics-damped-oscillator) | Lí | Mở rộng (kế thừa bản gốc) | mx″ + cx′ + kx = 0; ωn = √(k/m); ζ = c/(2√(km)); T = 2π√(m/k) | Vật 5 → 20 kg: chu kì gấp đôi | Nhận dạng tắt dần, cưỡng bức, cộng hưởng | Kiến thức đúng, nhưng dao động tắt dần, cưỡng bức, cộng hưởng thuộc Vật lí 11; mục "Liên hệ bài thi" không nói rõ đây là kiến thức lớp 11 | Thấp |
| 50 | Thấu kính hội tụ (physics-thin-lens) | Lí | Mở rộng (kế thừa bản gốc) | 1/f = 1/d + 1/d′; k = −d′/d; 1/f = (n − 1)(1/R1 − 1/R2) | d = 2f → ảnh thật, ngược chiều, bằng vật | Tính d′, k; vẽ ảnh | Lí thuyết có câu ghi chú kĩ thuật "Bản gốc dùng công thức f = 5/(độ tụ·(n − 0,5)) không có cơ sở vật lí…" hiện cho học sinh. Thấu kính cũng không thuộc Vật lí 12 GDPT 2018 | Cao |
| 51 | Nhân đôi DNA (bio-dna-replication) | Sinh | Di truyền phân tử | A–T, G–C; bán bảo toàn; 2ᵏ phân tử; N·(2ᵏ − 1) nucleotide; Okazaki; pha S | Một mạch cũ + một mạch mới | Số nucleotide sau k lần; Meselson – Stahl | — | |
| 52 | Phiên mã (bio-transcription) | Sinh | Di truyền phân tử | Mạch khuôn 3′→5′; mRNA 5′→3′; A–U, T–A, G–C | 3′–TAC–5′ → 5′–AUG–3′ | Trình tự mRNA; số ribonucleotide | — | |
| 53 | Dịch mã (bio-translation) | Sinh | Di truyền phân tử | AUG (Met); UAA, UAG, UGA; số amino acid hoàn chỉnh = số codon − 2 | 8 codon → 7 amino acid (tính cả Met) | Chuỗi amino acid; số tRNA, liên kết peptide | Ghi chắc chắn "Met mở đầu bị cắt bỏ"; thực tế Met thường bị cắt nhưng không phải luôn luôn. Quy ước "số codon − 2" của đề thi vẫn giữ được nếu ghi "thường" | Thấp |
| 54 | Operon Lac (bio-lac-operon) | Sinh | Di truyền phân tử | P + O + Z, Y, A; gene điều hòa R ngoài operon; lactose gắn protein ức chế | R đột biến, không lactose → Z, Y, A vẫn phiên mã | Cấu trúc operon; đột biến R, O, P | — | |
| 55 | DNA tái tổ hợp, insulin (bio-recombinant-dna) | Sinh | Di truyền phân tử | Restrictase + ligase; plasmid; gene đánh dấu | Cùng enzyme cắt → đầu dính khớp nhau | Các bước tạo DNA tái tổ hợp; thành tựu | — | |
| 56 | Đột biến gene (bio-gene-mutation) | Sinh | Di truyền phân tử | Thay thế: đồng nghĩa / sai nghĩa / vô nghĩa; thêm/mất → dịch khung | Mất một cặp → đổi nhiều amino acid nhất | Phân loại đột biến điểm; liên kết hydrogen sau đột biến | — | |
| 57 | Nguyên phân và giảm phân (bio-mitosis-meiosis) | Sinh | Di truyền nhiễm sắc thể | 2n → 2 × 2n; 2n → 4 × n; 2ⁿ loại giao tử | 2n = 4 nguyên phân → con có 4 NST | Số NST, chromatid, tâm động mỗi kì | Ngay đầu kì trung gian, số liệu đã hiện "2n kép, 8 chromatid". Thực ra NST chỉ thành kép sau pha S; nên ghi "cuối kì trung gian" hoặc đổi số theo tiến độ | Thấp |
| 58 | Cấu trúc siêu hiển vi NST (bio-chromosome-structure) | Sinh | Di truyền nhiễm sắc thể | Nucleosome = 8 histone + ~146 cặp nucleotide quấn 1¾ vòng; 2 → 11 → 30 → 300 → 700 nm | DNA quấn histone, xếp gọn nhiều mức | Các mức cấu trúc; tâm động, đầu mút | — | |
| 59 | Đột biến NST (bio-chromosome-mutation) | Sinh | Di truyền nhiễm sắc thể | Mất, lặp, đảo, chuyển đoạn; 2n ± 1; 3n, 4n; số loại thể ba = n | 2n = 6 → thể ba có 7 NST | Nhận dạng đột biến; số NST thể lệch bội/đa bội | Chuyển đoạn chỉ được định nghĩa là trao đổi giữa các NST không tương đồng; SGK còn có chuyển đoạn trong một NST | Thấp |
| 60 | Phép lai Mendel (bio-punnett) | Sinh | Quy luật di truyền | Aa × Aa → 1:2:1, 3:1; AaBb × AaBb → 9:3:3:1; Aa × aa → 1:1 | 3 vàng : 1 xanh | Sơ đồ lai; xác suất | — | |
| 61 | Liên kết và hoán vị gene (bio-linkage) | Sinh | Quy luật di truyền | AB = ab = (1 − f)/2; Ab = aB = f/2; f ≤ 50%; 1% = 1 cM | 20 cM → Ab = 10% | Tính f; khoảng cách, trật tự gene | — | |
| 62 | Liên kết giới tính (bio-sex-linked) | Sinh | Quy luật di truyền | XᴬXᵃ × XᴬY → 50% con trai bệnh, con gái không bệnh; gene trên Y di truyền thẳng | Con gái không bệnh, ~50% con trai bệnh | Kiểu gene từ phả hệ; xác suất theo giới | — | |
| 63 | Tương tác gene (bio-gene-interaction) | Sinh | Quy luật di truyền | 9:7, 9:6:1, 9:3:3:1; 12:3:1, 13:3; 15:1, 1:4:6:4:1 | Cần cả A và B → 9 đỏ : 7 trắng | Nhận dạng kiểu tương tác từ tỉ lệ F2 | — | |
| 64 | Di truyền ngoài nhân (bio-extranuclear) | Sinh | Quy luật di truyền | Lai thuận ≠ lai nghịch; con giống mẹ; Mirabilis jalapa; bệnh Leber | ♀ xanh × ♂ đốm → con đều xanh | Phân biệt gene ngoài nhân, liên kết giới tính | — | |
| 65 | Thường biến và mức phản ứng (bio-reaction-norm) | Sinh | Quy luật di truyền | Kiểu hình = kiểu gene + môi trường; thỏ Himalaya: enzyme melanin hoạt động dưới ~33 °C (trong mã: (33 − t)/5); cẩm tú cầu: đất chua → xanh lam | Nuôi ở 35 °C → lông mới mọc màu trắng | Thí nghiệm thỏ Himalaya; mức phản ứng | Ngưỡng ~33 °C: các tài liệu ghi khác nhau (khoảng 30–35 °C). Bài này đã nằm trong danh sách cần giáo viên xem | Thấp |
| 66 | Phân tích phả hệ (bio-pedigree) | Sinh | Quy luật di truyền | Bố mẹ bình thường sinh con bệnh → lặn; con gái bệnh mà bố bình thường → không trên X | Bố mẹ bình thường, con gái bệnh → lặn, NST thường | Kiểu gene từ phả hệ; xác suất | — | |
| 67 | Cân bằng Hardy – Weinberg (bio-hardy-weinberg) | Sinh | Di truyền quần thể | p + q = 1; p² + 2pq + q² = 1; cân bằng sau 1 thế hệ ngẫu phối; tự phối: dị hợp giảm một nửa mỗi thế hệ | 0,5 AA : 0,5 aa → 0,25 : 0,5 : 0,25 | p, q từ kiểu hình; tự phối n thế hệ | — | |
| 68 | Di – nhập gene, đột biến, giao phối không ngẫu nhiên (bio-gene-flow) | Sinh | Di truyền quần thể | p′ = (1 − m)p + mP; p′ = p(1 − u); đột biến 10⁻⁶ – 10⁻⁴ | Tần số ở đảo tiến dần về đất liền | So sánh các nhân tố tiến hóa | — | |
| 69 | Chọn lọc tự nhiên: bướm đêm (bio-natural-selection) | Sinh | Tiến hóa | CLTN tác động lên kiểu hình, đổi tần số allele có hướng; Biston betularia, allele tối trội | Nền sáng → allele tối giảm dần | Chọn lọc chống allele trội/lặn | — | |
| 70 | Bằng chứng tiến hóa (bio-evolution-evidence) | Sinh | Tiến hóa | Cơ quan tương đồng, tương tự, thoái hóa; trình tự DNA/protein càng giống → họ hàng càng gần | Cánh dơi và vây cá voi: cùng kiểu sắp xếp xương | Phân biệt các loại cơ quan; dữ liệu trình tự | — | |
| 71 | Hình thành loài khác khu vực địa lí (bio-speciation) | Sinh | Tiến hóa | Cách li địa lí → phân hóa vốn gene → cách li sinh sản; cách li trước và sau hợp tử | Chim bay qua lại sông → không thành hai loài | Cơ chế; các dạng cách li | — | |
| 72 | Phiêu bạt di truyền (bio-genetic-drift) | Sinh | Tiến hóa | Phương sai ≈ pq/(2N); cổ chai; hiệu ứng sáng lập | Quần thể 10 cá thể dễ mất allele hơn | Phân biệt phiêu bạt với CLTN | — | |
| 73 | Thí nghiệm Miller – Urey (bio-miller-urey) | Sinh | Tiến hóa | CH4 + NH3 + H2 + H2O, tia lửa điện → amino acid; 1953; không có O2 | Không phóng điện → hầu như không có chất hữu cơ | Mục đích, kết luận; các giai đoạn phát sinh sự sống | — | |
| 74 | Tăng trưởng quần thể (bio-population-growth) | Sinh | Sinh thái học | dN/dt = rN; logistic dN/dt = rN(1 − N/K); tăng nhanh nhất ở N = K/2 | K = 500 → đường cong chữ S | Hai kiểu tăng trưởng; đọc đồ thị | — (đã kiểm t = 6: N = 101, dN/dt = 24,1) | |
| 75 | Đặc trưng của quần thể (bio-population-traits) | Sinh | Sinh thái học | Mật độ = số cá thể/diện tích; phân bố theo nhóm, đồng đều, ngẫu nhiên; tháp tuổi | Phân bố phổ biến nhất: theo nhóm | Ý nghĩa kiểu phân bố; đọc tháp tuổi | "Mật độ … là đặc trưng quan trọng nhất": cần đối chiếu cách nói của SGK (thường là "đặc trưng cơ bản") | Thấp |
| 76 | Vật ăn thịt – con mồi (bio-predator-prey) | Sinh | Sinh thái học | Lotka–Volterra; thỏ cân bằng = d/c = 50, cáo = a/b = 40; đỉnh cáo trễ hơn đỉnh thỏ | Đỉnh cáo sau đỉnh thỏ | Khống chế sinh học; đọc đồ thị | — (đã chạy: giảm b còn 0,01 thì thỏ có lúc xuống 5 con, đúng như gợi ý quan sát) | |
| 77 | Quan hệ giữa các loài (bio-species-interactions) | Sinh | Sinh thái học | Lotka–Volterra cạnh tranh với hệ số α; dấu (+, −, 0); Gause: P. aurelia thắng P. caudatum | Nuôi chung → một loài bị loại | Phân biệt quan hệ theo dấu; thí nghiệm Gause | — | |
| 78 | Chuỗi, lưới thức ăn (bio-food-web) | Sinh | Sinh thái học | Hiệu suất ~10%; tháp năng lượng luôn đáy rộng; 10 000 → 1 000 → 100 → 10 kcal | SV tiêu thụ bậc 2 nhận ~100 kcal | Đếm chuỗi; hiệu suất sinh thái | — | |
| 79 | Diễn thế sinh thái (bio-succession) | Sinh | Sinh thái học | Nguyên sinh (đá trần → đỉnh cực); thứ sinh (còn đất, nhanh hơn) | Rừng cháy còn đất hồi phục nhanh hơn | Phân biệt hai loại diễn thế | — | |
| 80 | Chu trình carbon (bio-carbon-cycle) | Sinh | Sinh thái học | 6CO2 + 6H2O → C6H12O6 + 6O2; ppm = GtC/2,13; ΔT = 3·log2(ppm/280); mặc định 4 Gt C/năm, bắt đầu năm 2000 | Giảm rừng → CO2 tăng nhanh hơn | Mô tả chu trình; hiệu ứng nhà kính | Năm 2000 hiện 399 ppm và +1,53 °C, trong khi thật là ~370 ppm và dưới +1 °C. ΔT là mức tăng khi đã cân bằng lâu dài, không phải mức đo được. 4 Gt C/năm thấp hơn phát thải thật (~10 Gt). Nên bỏ năm thật hoặc chỉnh mốc | Cao |
| 81 | Giới hạn sinh thái (bio-tolerance-limits) | Sinh | Sinh thái học | Cá rô phi 5,6 – 42 °C, thuận lợi 20 – 35 °C | Nước 10 °C → cá còn sống, hoạt động yếu | Đọc đồ thị giới hạn sinh thái | — | |

## Ghi chú

- Đáp án đúng của cả 81 câu "Dự đoán trước" đều đúng về kiến thức; không thấy câu nào đánh dấu nhầm đáp án.
- Các hằng số chính đã khớp với giá trị chuẩn: E° kim loại, F = 96 485 C/mol, 24,79 L/mol, R, k, λ và L của nước, c của nước/đồng/dầu/ethanol, chu kì bán rã của 5 đồng vị, bước sóng màu ngọn lửa. Riêng năng lượng liên kết từ A > 16 dùng công thức gần đúng (xem #48).
- Các nghi vấn về phạm vi chương trình (#38, #49, #50) lúc rà chưa kết luận; kết quả đối chiếu của #38 nằm ở phần cuối.

## Kết quả xử lí (18/12/2026)

Lượt kiểm tra thứ hai đọc thêm phần tóm tắt, nhãn thông số, chữ vẽ trên canvas, và chạy mọi lựa chọn của các thông số dạng chọn và bật/tắt. Lượt này tìm thêm 3 lỗi (#4, #8, #17) và một chỗ chữ kĩ thuật ở tên chương "Mở rộng".

### Đã sửa

| # | Bài | Lỗi | Đã sửa thành |
|---|---|---|---|
| 1 | chem-esterification | "ethyl acetate: mùi dứa chín" | Nhiều ester có mùi hoa quả: isoamyl acetate mùi chuối chín, ethyl butyrate mùi dứa |
| 4 | chem-glucose-tests | "m(Ag) lí thuyết" tăng theo tiến độ, không khớp n(Ag) lí thuyết | Đổi nhãn thành "m(Ag) đã tạo" |
| 8 | chem-cellulose | Cellulose trinitrate "chất rắn màu vàng", hình tô vàng đậm | Sợi trắng như bông, hơi ngả vàng; hình tô trắng ngà |
| 17 | chem-activity-series | Pb + HCl loãng hiện có phản ứng, sủi H2 | Không phản ứng: ΔE° > 0 nhưng PbCl2 ít tan phủ kín thanh Pb; thêm ghi chú vào lí thuyết |
| 23 | chem-carbonate-decomp | "Na2CO3: tới 1500 °C vẫn không có khí" | "Nung mạnh vẫn hầu như không có khí – muối carbonate kim loại kiềm bền nhiệt" |
| 25 | chem-complex-ions | Hai phương trình Cu2+ + NH3 chưa cân bằng; tóm tắt ghi "tứ diện" | Thêm "+ 2NH4+" và "+ 2OH−"; tóm tắt ghi "vuông phẳng/bát diện" như hình |
| 29 | physics-brownian | ⟨x²⟩ gọi là "quãng đường dịch chuyển trung bình" | "Bình phương độ dời trung bình ⟨x²⟩" |
| 37 | physics-gas-pressure | "n" dùng cho cả mật độ và số mol; viết "v̄²" | p = (1/3)·μ·m·⟨v²⟩ (μ: mật độ phân tử); pV = nRT (n: số mol) |
| 44 | physics-em-wave | Vi sóng chỉ tới 10 cm nên 2,4 GHz hiện "Sóng vô tuyến" | Vi sóng 1 mm – 1 m theo Bảng 11.1 SGK Vật lí 11 (KNTT) |
| 47 | physics-fission-fusion | Gắn phản ứng D + T với "lòng Mặt Trời" | D–T cần ~10⁸ K; trong Mặt Trời (~1,5·10⁷ K) nhiệt hạch biến hydrogen thành helium |
| 48 | physics-nucleus | Fe-56 hiện 8,85 MeV/nucleon (công thức gần đúng) | Số đo cho Fe-56, Ni-62, U-235, U-238 (Fe-56: 492,26 MeV, 8,79 MeV/nucleon); "lớn nhất ở vùng Fe, Ni" |
| 49, 50 | physics-damped-oscillator, physics-thin-lens | Tóm tắt và lí thuyết có ghi chú cho người làm ("kế thừa bản gốc") | Viết lại cho học sinh; thấu kính: f = R/(2(n − 1)). Chương đổi tên thành "Mở rộng (ngoài chương trình lớp 12)" |
| 53 | bio-translation | "Met mở đầu bị cắt bỏ" như luôn luôn | "thường được cắt bỏ"; quy ước "số codon − 2" giữ nguyên |
| 57 | bio-mitosis-meiosis | Đầu kì trung gian đã báo "2n kép, 8 chromatid" trong khi hình vẽ NST đơn | Nửa đầu kì: 2n đơn, 0 chromatid; nửa sau: 2n kép |
| 59 | bio-chromosome-mutation | Chuyển đoạn chỉ có giữa các NST không tương đồng | Thêm chuyển đoạn trên cùng một NST |
| 80 | bio-carbon-cycle | "Năm 2000: 399 ppm, +1,53 °C" | Mốc năm 2015 (NOAA: 399,4 ppm); nhiệt độ 2·log2(ppm/280) cho +1,02 °C (WMO: khoảng 1 °C năm 2015). Diễn biến mô hình giữ nguyên |

### Đợt đầu không sửa, sửa bổ sung ngày 21/12/2026

Ngày 18/12, năm mục này được giữ nguyên; lí do của #41, #65, #75 khi đó viết theo trí nhớ, chưa tra nguồn. Tra lại thì cả năm đều cần sửa.

| # | Bài | Nguồn cho thấy | Đã sửa thành |
|---|---|---|---|
| 31 | physics-thermal-equilibrium | Nước lỏng không quá 100 °C ở áp suất thường | Vật nóng là nước thì tính tối đa 100 °C, có ghi chú ở thanh trượt |
| 38 | physics-magnetic-field | Chương trình Vật lí 2018 (Thông tư 32/2018) lớp 12 không yêu cầu tính B của dây thẳng, vòng dây, ống dây | Công thức ghi là để tham khảo; liên hệ bài thi chuyển sang chiều và hình dạng đường sức từ |
| 41 | physics-faraday-induction | Vật lí 12 KNTT, bài 16: Φ = BScosα; khung N vòng: e = −N·ΔΦ/Δt, Φ qua một vòng | Viết theo SGK; số liệu và đồ thị Φ tính cho một vòng, e không đổi |
| 65 | bio-reaction-norm | Không tìm được nguồn cho ngưỡng 33 °C; các nguồn ghi số rất khác nhau | Chỉ ghi "chỗ da lạnh hơn thân"; ngưỡng trong mã là số minh họa. Sửa thêm: ở 35 °C, mút cơ thể từng bị tính nóng hơn thân |
| 75 | bio-population-traits | Các trang lí thuyết Sinh 12 đã xem không gọi mật độ là "quan trọng nhất" | "một đặc trưng cơ bản" |

Bài máy phát điện (#42) giữ Φ = NBScos(ωt), chỉ ghi thêm là qua cả N vòng. E0 = NBSω khớp sách.

### Kiểm tra sau khi sửa (18/12/2026)

- `npm test`: 46/46, trong đó có test mới cho Pb trong HCl, vi sóng 2,4 GHz, NST ở kì trung gian, mốc năm 2015 của chu trình carbon, và sai số ±0,01 MeV cho Fe-56, U-238.
- Chụp lại các bài đã sửa bằng Chrome chạy ẩn: dãy điện hóa (Pb, HCl), sóng điện từ (2,4 GHz), cellulose, chu trình carbon, nguyên phân, năng lượng liên kết.
- Không đổi id hay tham số nào; các link hẹn trước cho Thanh's City vẫn qua test.

## Soát thêm ngày 24/12/2026

Lượt này do AI thực hiện, tập trung vào hình vẽ, thông số ở mức biên và việc đổi nhiều điều khiển cùng lúc. Tìm thêm bảy lỗi ở sáu bài mà hai lượt trước bỏ sót.

| # | Bài | Lỗi | Căn cứ | Đã sửa thành |
|---|---|---|---|---|
| 1 | chem-esterification | Chưng cất nhiều lần thì độ chuyển hóa lên 107%, 147% | Tính lại từ K = 4 có trừ phần đã lấy ra: lấy 0,4 mol thì (T − 0,4)·T = 4(1 − T)², T = 74,6% | Cân bằng tính theo lượng acid, ethanol, nước còn trong bình; tối đa 100% |
| 10 | chem-amino-acid | Hình glycine trôi ngược chiều với mũi tên và số liệu | F = qE; lí thuyết của chính bài | Cation về cực âm, anion về cực dương |
| 42 | physics-ac-generator | Khung dây vẽ lệch 90° so với góc α | Φ = NBScosα, α là góc giữa pháp tuyến và B | α = 0 thì khung vuông góc với B, Φ cực đại, e = 0 |
| 49 | physics-damped-oscillator | Vật rất nhẹ, cản mạnh: li độ tăng vọt rồi hiện NaN | So với nghiệm chính xác của phương trình | Chia nhỏ bước tính, công thức giữ nguyên |
| 67 | bio-hardy-weinberg | Toàn aa và s = 1: hiện NaN | Không còn cá thể sinh sản | Báo không có thế hệ sau |
| 67 | bio-hardy-weinberg | Đang chọn lọc vẫn báo cân bằng | Điều kiện của định luật: không có chọn lọc | Báo chọn lọc đang làm p và q thay đổi |
| 74 | bio-population-growth | Chữ J đi ngang ở N = 5000 | N = N0·e^(rt) không có mức trần | Tới 5000 thì dừng hình 2 giây rồi chạy lại |

Câu "Dự đoán trước" của #38 (physics-magnetic-field) không còn cần B ~ 1/r, mà hỏi chiều kim nam châm khi đổi chiều dòng điện.

## Soát 49 bài chưa có test kiến thức (24/12/2026)

Lượt này do AI thực hiện: đọc mã của 49 bài chưa có test đối chiếu kiến thức, chạy lại số liệu và xem hình ở những bài nghi có lỗi. Chưa có giáo viên xem lại. Bảng dưới là 8 bài Sinh đã sửa, mỗi bài có thêm một test. Bảy bài Lí nằm ở bảng tiếp theo. Mười lăm bài Hóa nằm ở bảng cuối. Ở 18 bài còn lại, lượt này không thấy lỗi cần sửa.

| # | Bài | Lỗi | Căn cứ | Đã sửa thành |
|---|---|---|---|---|
| 51 | bio-dna-replication | Bấm nhân đôi tiếp thì số lần nhân đôi tăng hai lần; đổi độ dài gene vẫn giữ số đếm cũ | n lần nhân đôi cho 2ⁿ phân tử | Chỉ đếm khi nhân đôi xong; gene mới đếm lại từ 0 |
| 53 | bio-translation | tRNA đậu trên codon kế tiếp, anticodon không khớp với codon bên dưới | A–U, G–C giữa anticodon và codon; lí thuyết của chính bài | tRNA đậu đúng codon; tRNA đầu tiên vào vị trí P, các tRNA sau vào vị trí A |
| 56 | bio-gene-mutation | Thay một nucleotide bằng chính nó vẫn báo "đột biến đồng nghĩa" | Trình tự không đổi thì không có đột biến | Báo "Không có đột biến"; gene mới luôn khác nucleotide đang chọn |
| 59 | bio-chromosome-mutation | Chuyển đoạn làm gene M, N xuất hiện hai lần | Chuyển đoạn tương hỗ: hai NST đổi đoạn, tổng số gene không đổi | E–F–G đổi chỗ với O–P–Q |
| 66 | bio-pedigree | Chú thích ghi "tô đen" nhưng hình tô màu sáng | Hình vẽ của chính bài | "Tô kín màu sáng: bị bệnh" |
| 69 | bio-natural-selection | Sau thế hệ 80, trục đồ thị vẫn ghi 0 đến 79 | Số thế hệ hiện trên cùng màn hình | Trục chạy theo số thế hệ thật |
| 78 | bio-food-web | Bỏ một loài thì sinh vật sản xuất đứng riêng vẫn tính là một chuỗi | Chuỗi thức ăn cần ít nhất hai mắt xích | Chỉ đếm chuỗi có từ hai loài |
| 79 | bio-succession | Đá trần cũng cháy rừng được, rồi thành diễn thế thứ sinh | Diễn thế thứ sinh bắt đầu ở nơi từng có quần xã | Chỉ cháy khi đã có cây gỗ; nếu chưa thì báo "Chưa có rừng để cháy" |

Bảy bài Lí đã sửa, cùng bài Phiêu bạt di truyền (#72) tìm thấy thêm. Mỗi bài có ít nhất một test mới:

| # | Bài | Lỗi | Căn cứ | Đã sửa thành |
|---|---|---|---|---|
| 30 | physics-heating-curve | Tới 150 °C thì Q vẫn tăng, điểm chạy ra ngoài đồ thị; đổi khối lượng giữa chừng làm Q không khớp | Q = mcΔT + mλ + mL: 0,2 kg từ −20 °C tới 150 °C cần 631,2 kJ | Dừng ở 150 °C; đổi khối lượng thì đun lại từ đầu |
| 32 | physics-specific-heat-lab | Nước lên tới khoảng 149 °C, ethanol khoảng 208 °C mà vẫn lỏng | Ở áp suất khí quyển, nước sôi ở 100 °C, ethanol ở khoảng 78 °C | Tới nhiệt độ sôi thì dừng, 3 giây sau đo lại từ đầu |
| 33 | physics-latent-heat-lab | Tắt đối chứng mà tên đồ thị vẫn ghi "đã trừ đối chứng"; đổi công suất giữa chừng thì L lệch tới khoảng 24% | Số liệu trên cùng màn hình; nhiệt thất thoát tính theo thời gian, không theo công suất đang chọn | Tên đồ thị đổi theo nút bật/tắt; trừ phần thất thoát ở từng điểm đo |
| 35 | physics-boyle | Số va chạm mỗi giây không đổi khi nén khí; đường đẳng nhiệt nằm ngang ở 500 kPa | p tỉ lệ với số va chạm trên cùng một diện tích, p ~ 1/V; lí thuyết của chính bài | Đếm va chạm vào pit-tông, V giảm 5 lần thì tăng khoảng 5 lần; đường cong dừng ở mép đồ thị |
| 36 | physics-charles | Đẳng tích: khí chỉ chiếm phần dưới của bình kín; đẳng áp: pit-tông đứng yên từ khoảng 377 °C | Khí chiếm toàn bộ thể tích bình; V/T = hằng số | Khí chiếm cả bình; cột khí tỉ lệ với T tới 400 °C |
| 37 | physics-gas-pressure | Áp suất lên tới 998 kPa, áp kế chỉ tới 600 | p = nRT/V với 0,2 mol, 600 K, 1 L | Thang áp kế tới 1000 kPa |
| 46 | physics-radiation-types | Tia β vẫn cong khi đã ra khỏi vùng từ trường | Không có từ trường thì không có lực từ, hạt đi thẳng | Chỉ cong trong vùng từ trường |
| 72 | bio-genetic-drift | Sau khoảng 300 thế hệ, có lúc các đường chạy ra ngoài mép trái đồ thị | Hình vẽ của chính bài | Mọi quần thể cùng giữ 300 thế hệ gần nhất |

Mười lăm bài Hóa đã sửa, cùng các con số chưa có nguồn của bài Diễn thế (#79). Mỗi bài có một test mới:

| # | Bài | Lỗi | Căn cứ | Đã sửa thành |
|---|---|---|---|---|
| 2 | chem-ester-hydrolysis | Đổi sang chất béo giữa chừng vẫn giữ tiến độ của ethyl acetate | Hai chất khác nhau, hai phản ứng riêng | Đổi chất thì bắt đầu lại từ 100% |
| 3 | chem-soap-micelle | Lượng chất tẩy bằng 0 vẫn vẽ 40 phân tử | Số liệu trên cùng màn hình | Số phân tử vẽ ra theo lượng chất tẩy |
| 4 | chem-glucose-tests | Xong phản ứng vẫn có kết tủa rơi; đã có gương mà đun 95 °C lại báo "không bám gương" | Hết chất phản ứng thì không tạo thêm kết tủa; Ag đã bám không tự rời ra | Hết phản ứng thì ngừng rơi; phân biệt phần Ag đã thành gương và phần thành bột đen |
| 5 | chem-starch-iodine | Chưa có iodine vẫn ghi "I2 nằm trong lòng xoắn" | Lí thuyết của chính bài: màu do I2 trong xoắn | Ghi "Chưa có I2" |
| 6 | chem-carb-hydrolysis | Enzyme biến tính ở 90 °C, hạ xuống 37 °C lại hoạt động; đã thủy phân 27% mà thử tráng bạc báo "chưa thủy phân"; lí thuyết viết fructose có –CHO | Biến tính do nhiệt làm enzyme mất hoạt tính; đã có đường khử thì tráng bạc được; fructose là ketose, chuyển thành glucose trong kiềm | Biến tính rồi thì phải thêm enzyme mới; dương tính ngay khi đã thủy phân; sửa câu lí thuyết |
| 7 | chem-fermentation | Nấm men ở 70 °C, hạ xuống 32 °C lại lên men | Như #6 | Phải dùng nấm men mới |
| 9 | chem-amine-reactions | 0 giọt thuốc thử vẫn báo quỳ hóa xanh, khói trắng; methylamine thiếu 3 H | Chưa có thuốc thử thì chưa có hiện tượng; công thức CH3NH2 | Ghi "chưa cho thuốc thử"; vẽ đủ 5 H |
| 13 | chem-polymer-materials | Nhựa phenol-formaldehyde giãn 91%; cao su lưu hóa "nóng chảy" trên 200 °C | Mạng không gian và cầu nối giữ các mạch không trượt lên nhau; lí thuyết của chính bài | Nhựa nhiệt rắn giãn khoảng 1%, không biến dạng vĩnh viễn; cao su lưu hóa không chảy, quá nóng thì phân hủy |
| 15 | chem-electrolysis | Trên dây anode, electron chạy xuống điện cực; I = 0 mà ion vẫn trôi | Anode nhường electron cho mạch ngoài | Electron đi từ anode lên nguồn; ion trôi theo cường độ dòng điện |
| 16 | chem-batteries | Đang nạp mà "Pb tiêu thụ" vẫn tăng; mũi tên khi nạp không rõ là hạt gì; đổi sang pin nhiên liệu vẫn giữ điện lượng cũ | Nạp là phản ứng ngược: PbSO4 thành Pb và PbO2 | Lượng PbSO4 tính theo mức sạc; electron đi về cực Pb; đổi thiết bị thì đếm từ 0 |
| 18 | chem-metallic-bond | Độ dẫn điện giảm khi nóng nhưng electron trôi nhanh như cũ | Cùng hiệu điện thế, dẫn điện kém hơn thì dòng nhỏ hơn | Tốc độ trôi tỉ lệ với độ dẫn điện |
| 19 | chem-corrosion | Zn tan 100% vẫn còn hình và vẫn bảo vệ Fe | Hết anode hi sinh thì không còn bảo vệ | Zn hết thì Fe gỉ như khi đứng riêng |
| 21 | chem-na-water | Mẩu Na nhỏ nhất vẫn bốc cháy; ghi phải ngâm dầu hỏa vì nhẹ hơn nước | Chú thích của chính bài: "ngọn lửa vàng nếu mẩu to"; Na, K phản ứng với nước và O2 trong không khí | Chỉ cỡ 4 và 5 mới cháy; sửa lí do bảo quản |
| 22 | chem-hard-water | Cột trao đổi ion vẫn có kết tủa trắng rơi | 2R–Na + Ca2+ → R2Ca + 2Na+, không tạo kết tủa | Không vẽ kết tủa |
| 24 | chem-flame-test | Khoảng cách hai mức năng lượng như nhau ở mọi nguyên tố | ΔE = hc/λ | Vẽ tỉ lệ với ΔE |
| 79 | bio-succession | Mới có địa y, rêu đã ghi khoảng 80 t/ha; năm 0 trên đá trần đã ghi 5 loài | Không tìm được nguồn cho các con số; lí thuyết của chính bài: đá trần chưa có sinh vật | Sinh khối, số loài, độ dày đất ghi bằng chữ theo giai đoạn. Các mốc năm ("~5 năm", "~20 năm"…) vẫn là số ước chừng, chưa có nguồn |

## Soát lần cuối (25/12/2026)

Lượt này do AI thực hiện, đọc lại cả trang như một người chưa biết dự án, rồi chạy lại từng lỗi trước khi sửa. Chưa có giáo viên xem lại. Mỗi bài có một test mới.

| # | Bài | Lỗi | Căn cứ | Đã sửa thành |
|---|---|---|---|---|
| 4 | chem-glucose-tests | Đun fructose với Cu(OH)2, hình ghi "có nhóm –CHO" | Lí thuyết của chính bài: fructose không có –CHO, chuyển hóa thành glucose trong kiềm | Ghi đúng lí do này cho fructose |
| 14 | chem-galvanic-cell | Đổi kim loại vẫn giữ điện lượng của pin cũ, nên khối lượng anode tan sai; phương trình luôn là Zn–Cu mà không ghi là ví dụ | Pin khác thì đếm điện lượng riêng | Đổi kim loại thì đếm lại từ 0; ghi "Ví dụ với pin Zn–Cu" |
| 17 | chem-activity-series | Ni tan ra mà dung dịch thành không màu | Ion Ni2+ trong nước có màu xanh lục, như bài pin Galvani đã vẽ | Dung dịch chuyển sang xanh lục nhạt |
| 26 | chem-kmno4-titration | Ở nồng độ mặc định không bao giờ hiện "HỒNG NHẠT BỀN"; đúng điểm tương đương vẫn ghi "còn Fe²⁺" | n(Fe2+) = 5·n(MnO4−): 10 mL là vừa hết; lí thuyết của chính bài: ngay sau đó MnO4− dư cho màu hồng nhạt | Vừa hết Fe²⁺ thì báo thêm 1 giọt; dư tới 0,3 mL là hồng nhạt bền; thiếu acid thì không tính nồng độ |
| 31 | physics-thermal-equilibrium | Nước lỏng lên tới 117,7 °C (0,5 kg nhôm 300 °C, 0,2 kg nước 20 °C); vật lạnh hơn nước thì Q ghi số âm | Nước sôi ở 100 °C ở áp suất thường | Nước tới 100 °C thì dừng và báo sôi; vật lạnh hơn nước thì mũi tên đổi chiều, có ghi chú |
| 34 | physics-first-law | Đun đẳng áp: pit-tông đứng yên từ 4,2 L trong khi khí nở tới 6 L | Số liệu trên cùng màn hình | Cột khí tỉ lệ với thể tích tới 6 L |
| 38 | physics-magnetic-field | I = 0 vẫn vẽ đường sức và chiều dòng điện | B tỉ lệ với I | Ghi "I = 0: không có từ trường", chỉ vẽ dây dẫn |
| 49 | physics-damped-oscillator | Đổi lực cản giữa chừng thì đường bao vẽ sai: dao động còn 0,43 m, đường bao 0,004 m | Biên độ A tính từ li độ và vận tốc lúc đổi; sau đó A·e^(−ct/2m) | Đường bao bắt đầu lại từ lúc đổi m, k, c |
| 53 | bio-translation | Hình ghi 7 amino acid, công thức ghi "số codon − 2" mà không nói tính lúc nào | 8 codon: 7 amino acid khi vừa dịch xong, 6 sau khi cắt Met | Công thức ghi cả hai lúc |
| 57 | bio-mitosis-meiosis | Từ kì giữa I sang kì sau I, hai nhiễm sắc thể của cặp thứ hai đổi chỗ cho nhau | Mỗi nhiễm sắc thể kép đi về cực ở phía nó đang đứng | Kì giữa I xếp đúng như kì sau I |
| 67 | bio-hardy-weinberg | Sau thế hệ 60, trục đồ thị vẫn ghi 0 đến 59 | Số thế hệ hiện trên cùng màn hình | Trục chạy theo số thế hệ thật |

Lỗi vẫn có thể còn: test đối chiếu kiến thức chưa phủ hết 81 bài.

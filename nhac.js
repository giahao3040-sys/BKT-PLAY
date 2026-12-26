// Nhạc nền và tiếng động, chỉ phát ở laptop. Máy tự đánh các bài Giáng sinh cổ, không dùng file nhạc nào.
(function () {
  const NOT = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, tan = (s) => { const m = /^([A-G])([#b]?)(\d)$/.exec(s); return 440 * 2 ** ((NOT[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (Number(m[3]) + 1) * 12 - 69) / 12); };
  const doc = (s) => s.trim().split(/\s+/).map((x) => { const [n, d] = x.split(':'); return [n === '-' ? null : n, Number(d || 1)]; });
  const lap = (s, n) => Array(n).fill(s).join(' ');
  const DK = 'B4 B4 B4:2 B4 B4 B4:2 B4 D5 G4:1.5 A4:.5 B4:4 C5 C5 C5:1.5 C5:.5 C5 B4 B4 B4:.5 B4:.5 ';
  // hop: hợp âm của từng nhịp, ô: số phách mỗi ô nhịp, nh: tốc độ
  const BAI = {
    chuong: { nh: 176, o: 4, giai: doc('D4 B4 A4 G4 D4:3 D4:.5 D4:.5 D4 B4 A4 G4 E4:4 E4 C5 B4 A4 F#4:4 D5 D5 C5 A4 B4:4 D4 B4 A4 G4 D4:4 D4 B4 A4 G4 E4:3 E4 E4 C5 B4 A4 D5 D5 D5 D5 E5 D5 C5 A4 G4:2 D5:2 ' + DK + 'B4 A4 A4 B4 A4:2 D5:2 ' + DK + 'D5 D5 C5 A4 G4:4'), hop: 'G G G C Am D D G G G G C Am D D G G G G G C G A D G G G G C G D G'.split(' ') },
    trangtri: { nh: 160, o: 2, giai: doc(lap('C5:1.5 Bb4:.5 A4 G4 F4 G4 A4 F4 G4:.5 A4:.5 Bb4:.5 G4:.5 A4:1.5 G4:.5 F4 E4 F4:2', 2) + ' G4:1.5 A4:.5 Bb4 G4 A4:1.5 Bb4:.5 C5 G4 A4:.5 B4:.5 C5 D5:.5 E5:.5 F5 E5 D5 C5:2 C5:1.5 Bb4:.5 A4 G4 F4 G4 A4 F4 D5:.5 D5:.5 D5:.5 D5:.5 C5:1.5 Bb4:.5 A4 G4 F4:2'), hop: 'F F F F C F C F F F F F C F C F C C F C F Dm G C F F F F Bb F C F'.split(' ') },
    chucmung: { nh: 168, o: 3, giai: doc('-:2 D4 G4 G4:.5 A4:.5 G4:.5 F#4:.5 E4 E4 E4 A4 A4:.5 B4:.5 A4:.5 G4:.5 F#4 D4 D4 B4 B4:.5 C5:.5 B4:.5 A4:.5 G4 E4 D4:.5 D4:.5 E4 A4 F#4 G4:2 D4 G4 G4 G4 F#4:2 F#4 G4 F#4 E4 D4:2 A4 B4 A4 G4 D5 D4 D4:.5 D4:.5 E4 A4 F#4 G4:3'), hop: 'G G C A D B Em D G G D A D G D D G'.split(' ') },
    hoihop: { nh: 150, o: 3, giai: doc(lap('Bb4 A4:.5 Bb4:.5 G4', 8) + ' ' + lap('D5 C5:.5 D5:.5 Bb4', 4) + ' ' + lap('Bb4 A4:.5 Bb4:.5 G4', 4)), hop: 'Gm Gm Gm Gm Gm F Eb D Gm F Eb D Gm Gm Gm Gm'.split(' ') }
  };
  const am3 = (h) => { const m = /^([A-G][b#]?)(m?)$/.exec(h), g = tan(m[1] + '3') / (NOT[m[1][0]] >= 7 ? 2 : 1); return [g / 1, g * 2 ** ((m[2] ? 3 : 4) / 12), g * 2 ** (7 / 12)]; };
  let K, tong, nen, on, vang, dang = null, moc = {};
  const N = window.NHAC = { tat: false, to: 6 };
  try { const c = JSON.parse(localStorage.getItem('bkt-nhac')); if (c) { N.tat = !!c.tat; N.to = c.to ?? 6; } } catch (_) {}
  const luu = () => { try { localStorage.setItem('bkt-nhac', JSON.stringify({ tat: N.tat, to: N.to })); } catch (_) {} };
  function mo() {
    if (!K) {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return; K = N.K = new C(); tong = K.createGain(); const ep = K.createDynamicsCompressor(); tong.connect(ep).connect(K.destination);
      vang = K.createConvolver(); const L = K.sampleRate * 1.6, b = K.createBuffer(2, L, K.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < L; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / L) ** 3; } vang.buffer = b; const v = K.createGain(); v.gain.value = 0.16; vang.connect(v).connect(tong);
      on = K.createBuffer(1, K.sampleRate * 0.4, K.sampleRate); const d = on.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      nen = K.createGain(); nen.connect(tong); nen.connect(vang); dieu(); setInterval(len, 200); K.onstatechange = () => N.khiDoi && N.khiDoi();
    }
    if (K.state !== 'running') K.resume().catch(() => {});
  }
  function dieu() { if (K) tong.gain.setTargetAtTime(N.tat ? 0 : (N.to / 10) ** 1.5 * 2.1, K.currentTime, 0.08); }
  function tieng(f, t, dai, manh, ra, kieu) { const o = K.createOscillator(), g = K.createGain(); o.type = kieu || 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(manh, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dai); o.connect(g).connect(ra); o.start(t); o.stop(t + dai + 0.02); }
  const chuongNho = (f, t, dai, m, ra) => { tieng(f, t, dai, m, ra); tieng(f * 2, t, dai * 0.6, m * 0.35, ra); tieng(f * 5.4, t, 0.09, m * 0.16, ra); };
  function lucLac(t, m, ra) { const s = K.createBufferSource(), l = K.createBiquadFilter(), g = K.createGain(); s.buffer = on; l.type = 'highpass'; l.frequency.value = 7200; g.gain.setValueAtTime(m, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07); s.connect(l).connect(g).connect(ra); s.start(t, Math.random() * 0.2, 0.09); }
  function trai(ten) {
    const b = BAI[ten]; if (b.xong) return b; const su = []; let t = 0; b.giai.forEach(([n, d]) => { if (n) su.push([t, 0, tan(n), d]); t += d; }); b.dai = t;
    b.hop.forEach((h, i) => { const a = am3(h), p = i * b.o; su.push([p, 1, a[0], b.o]); for (let k = 1; k < b.o; k++) su.push([p + k, 2, a, 1]); }); for (let k = 0; k < t; k++) su.push([k, 3, k % b.o ? 0.5 : 1]); su.sort((x, y) => x[0] - y[0]); b.su = su; b.xong = true; return b;
  }
  // xếp nốt trước hơn một giây để tab bị chậm cũng không đứt nhạc
  function len() {
    if (!K || K.state !== 'running' || !dang) return; const b = trai(dang.ten), p = 60 / b.nh, han = K.currentTime + 1.3;
    for (;;) { if (dang.k >= b.su.length) { dang.k = 0; dang.dau += b.dai * p; } const s = b.su[dang.k], t = dang.dau + s[0] * p; if (t > han) break; dang.k++; if (t < K.currentTime - 0.05) continue;
      if (s[1] === 0) chuongNho(s[2] * 2, t, Math.max(0.5, s[3] * p * 1.5), 0.13, dang.g); else if (s[1] === 1) tieng(s[2], t, b.o * p * 0.8, 0.17, dang.g, 'triangle'); else if (s[1] === 2) { if (b.o < 4 || s[0] % 2) s[2].forEach((f) => tieng(f * 2, t, 0.22, 0.035, dang.g, 'triangle')); } else lucLac(t, 0.045 * s[2], dang.g); }
  }
  function doiBai(ten) { if (!K) return; if (dang && dang.ten === ten) return; if (dang) { const c = dang.g; c.gain.setTargetAtTime(0, K.currentTime, 0.25); setTimeout(() => c.disconnect(), 2500); } const g = K.createGain(); g.connect(nen); dang = { ten, g, k: 0, dau: K.currentTime + 0.5 }; N.dang = ten; len(); }
  const DONG = {
    lac(t) { for (let i = 0; i < 16; i++) lucLac(t + i * 0.105, 0.2, tong); },
    mo(t) { ['G5', 'B5', 'D6', 'G6'].forEach((n, i) => chuongNho(tan(n), t + i * 0.07, 0.8, 0.2, tong)); },
    dung(t) { chuongNho(tan('E6'), t, 0.5, 0.24, tong); chuongNho(tan('A6'), t + 0.12, 0.9, 0.24, tong); },
    sai(t) { tieng(tan('E4'), t, 0.25, 0.3, tong, 'triangle'); tieng(tan('C4'), t + 0.2, 0.5, 0.3, tong, 'triangle'); },
    tich(t) { tieng(1500, t, 0.06, 0.2, tong, 'triangle'); },
    dem(t) { tieng(tan('A5'), t, 0.2, 0.32, tong, 'triangle'); },
    coi(t) { tieng(tan('A6'), t, 0.55, 0.3, tong, 'triangle'); },
    het(t) { [0, 0.09, 0.18].forEach((d) => chuongNho(tan('C6'), t + d, 0.6, 0.24, tong)); },
    vao(t) { tieng(tan('C6'), t, 0.14, 0.13, tong); tieng(tan('G6'), t + 0.08, 0.2, 0.13, tong); },
    thang(t) { ['C5', 'E5', 'G5', 'C6', 'G5', 'C6'].forEach((n, i) => { chuongNho(tan(n), t + [0, 0.13, 0.26, 0.39, 0.6, 0.73][i], i === 5 ? 1.6 : 0.4, 0.26, tong); tieng(tan(n) / 2, t + [0, 0.13, 0.26, 0.39, 0.6, 0.73][i], i === 5 ? 1.2 : 0.3, 0.2, tong, 'triangle'); }); }
  };
  N.keu = (x) => { N.vua = x; (N.so = N.so || {})[x] = (N.so[x] || 0) + 1; if (K && K.state === 'running' && !N.tat) DONG[x](K.currentTime + 0.02); };
  // đọc tình hình trò chơi rồi chọn bài, độ to và tiếng động
  N.theo = (P) => {
    const s = P.s, e = P.E.state || {}, c = P.C && P.C.state, ph = e.ph || e.phase || '', choi = s.man === 'choi'; let bai = 'chuong', to = 0.8;
    if (choi) {
      const xong = ['tong', 'chot'].includes(ph) || ph === 'het', gap = (s.tro === 'ts' && ph === 'choi') || ['bau', 'doan', 'hoa'].includes(ph) && s.tro === 'gm';
      bai = xong ? 'chucmung' : gap ? 'hoihop' : 'trangtri';
      // lúc cần nghe người nói thì nhạc nhỏ hẳn
      to = xong ? 0.9 : s.tro === 'tt' && ['doan', 'dau'].includes(ph) || s.tro === 'gm' && ph === 'noi' ? 0.22 : s.tro === 'tl' && ['dem', 'cham'].includes(ph) ? 0.15 : gap ? 0.6 : 0.5;
    }
    if (s.hop) to = 0.12; doiBai(bai); if (K) nen.gain.setTargetAtTime(to, K.currentTime, 0.35);
    const m = { ph: s.man + s.tro + ph + (e.step ?? ''), lac: ph === 'lac' || !!c && s.man === 'chiadoi' && c.phase === 'shake', luot: choi ? [e.called && e.called.length, e.vong, e.k, e.r, e.t, e.i].join() : '', trung: Object.keys(e.trung || {}).length, gio: !choi || s.hop ? null : s.tro === 'ts' && ph === 'choi' ? e.left : s.tro === 'tl' && ph === 'ban' ? e.left : s.tro === 'gm' && ['noi', 'bau', 'doan'].includes(ph) ? e.giay : null, dem: choi && s.tro === 'tl' && ph === 'dem' ? e.dem : null, n: s.nguoi.length, chia: c && s.man === 'chiadoi' ? c.phase : '', chot: !!e.chot, kq: choi && e.kq || '' }, u = moc; moc = m;
    if (u.ph === undefined) return; const keu = N.keu, moi = m.ph !== u.ph;
    if (m.lac && !u.lac) keu('lac'); if (m.chia === 'open' && u.chia !== 'open') keu('mo'); if (s.man !== 'choi' && m.n > u.n && m.n - u.n < 4) keu('vao');
    if (m.trung > u.trung) keu('dung'); if (m.chot && !u.chot) keu('mo'); if (m.dem !== null && m.dem !== u.dem) keu('dem');
    if (m.gio !== null && m.gio !== u.gio && m.gio > 0 && m.gio <= 5) keu('tich');
    if (m.kq && m.kq !== u.kq) keu(m.kq === 'dung' ? 'dung' : 'sai');
    if (choi && moi && u.ph.startsWith('choi')) { if (['tong', 'chot'].includes(ph) || ph === 'het') keu('thang'); else if (s.tro === 'tt') { if (ph === 'mo') keu(e.ok ? 'dung' : 'sai'); else if (['dau', 'doan'].includes(ph)) keu('mo'); } else if (s.tro === 'tl' && ph === 'cham') keu('coi'); else if (s.tro === 'gm' && ph === 'kq') keu('mo'); else if (s.tro === 'ts' && (ph === 'mo' || ph === 'choi' && e.step > 0)) keu('het'); }
    else if (choi && s.tro === 'gm' && ph === 'noi' && m.luot !== u.luot) keu('vao');
  };
  N.chu = () => K && K.state === 'running' ? (N.tat ? 'Nhạc: đang tắt' : 'Nhạc: đang bật') : 'Bấm để bật nhạc';
  N.batTat = () => { const c = K && K.state === 'running'; mo(); N.tat = c ? !N.tat : false; luu(); dieu(); if (N.khiDoi) N.khiDoi(); };
  N.chinh = (d) => { mo(); N.to = Math.max(1, Math.min(10, N.to + d)); N.tat = false; luu(); dieu(); if (N.khiDoi) N.khiDoi(); };
  // trình duyệt chỉ cho phát tiếng sau khi có người chạm vào trang
  N.gan = (nut, ve) => { const doi = () => { nut.textContent = N.chu(); if (ve) ve(); }; N.khiDoi = doi; nut.addEventListener('click', (e) => { e.stopPropagation(); N.batTat(); }); const cham = (e) => { if (!nut.contains(e.target)) mo(); }; addEventListener('pointerdown', cham); addEventListener('keydown', cham); nut.textContent = N.chu(); };
})();

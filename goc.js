// Tự sinh từ bản thiết kế, đừng sửa tay
window.GOC={};
GOC['Main'] = class extends DCLogic {
  renderVals() {
    const names = this.props.ten;
    const colors = ['#FFE98F', '#FFFFFF', '#BDEBFF', '#FFC7DD'];
    const rows = [2, 4, 5, 7, 9, 11];
    const joined = this.props.joined ?? 18;
    const spots = [];
    rows.forEach((n, r) => {
      for (let i = 0; i < n; i++) {
        const t = i - (n - 1) / 2;
        const sag = 14 * (1 - Math.pow(t / ((n - 1) / 2), 2));
        spots.push({ c: (i + r * 2) % 4, x: Math.round(330 + t * 56 - 27), y: Math.round(118 + r * 88 + sag - 27) });
      }
    });
    const bulbs = spots.map((s, i) => {
      const k = (i * 15) % 38;
      const on = k < joined;
      return { ...s, on, name: on ? names[k] : '', bg: on ? 'radial-gradient(circle at 35% 25%, #FFFFFF, ' + colors[s.c] + ' 55%, #C9A3E0)' : 'radial-gradient(circle at 34% 28%, #FFB3C6, #E0295A 48%, #7A0C36)', border: on ? '4px solid #FFD23F' : '0 solid #FFFFFF', org: on ? '50% -15%' : '50% 50%', anim: on ? 'treo ' + (2.6 + (i % 5) * 0.3).toFixed(1) + 's ease-in-out -' + ((i * 0.7) % 3).toFixed(1) + 's infinite' : 'none', size: on ? 'none' : 'scale(0.58)', shadow: on ? '0 5px 8px rgba(4,40,50,0.55), inset 0 -4px 7px rgba(75,31,69,0.35)' : '0 4px 6px rgba(4,40,50,0.45), inset 0 -4px 7px rgba(3,40,40,0.5)' };
    });
    const tro = this.props.tro, giu = tro === 'giudoi', team = tro === 'tamsao', gia = tro === 'giamao';
    return { team, giu, gia, khoa: !giu, solo: !team && !giu && !gia, title: gia ? 'AI LÀ KẺ GIẢ MẠO' : giu ? 'TÂM LINH TƯƠNG THÔNG' : team ? 'TAM SAO THẤT BẢN GIÁNG SINH' : 'TÔI THẤY', titleSize: gia ? 54 : team || giu ? 46 : 84, news: gia ? 'Trò này ai chơi phần nấy nha!' : giu ? 'Vẫn 4 đội cũ, điểm tính từ đầu!' : team ? 'Vào rồi thì khỏi quét lại nha!' : '', joinedText: joined, bulbs, lockLabel: this.state.locked ? 'Mở phòng' : 'Khóa phòng', toggleLock: () => this.setState({ locked: !this.state.locked }) };
  }
};
GOC['ChiaDoi'] = class extends DCLogic {
  shuffled(a) {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  batch() {
    const { n, t } = this.state;
    const rounds = Math.ceil(n / t);
    return t * Math.max(1, Math.min(Math.floor(8 / t), Math.ceil(rounds / 7)));
  }
  go(auto) {
    clearTimeout(this.t);
    let { placed, phase, names, n } = this.state;
    if (phase === 'shake') { this.setState({ auto }); this.wait(); return; }
    if (phase === 'open') placed = Math.min(n, placed + this.batch());
    if (placed >= n) { this.setState({ placed, phase: 'idle', auto: false }); return; }
    const rest = names.slice(n);
    names = names.slice(0, placed).concat(this.shuffled(names.slice(placed, n)), rest);
    this.setState({ placed, names, phase: 'shake', auto, pop: true });
    this.wait();
  }
  wait() {
    clearTimeout(this.t);
    this.t = setTimeout(() => {
      this.setState({ phase: 'open' });
      this.t = setTimeout(() => {
        const placed = Math.min(this.state.n, this.state.placed + this.batch());
        this.setState({ placed, phase: 'idle' });
        if (this.state.auto && placed < this.state.n) this.t = setTimeout(() => this.go(true), 350);
      }, 2400);
    }, 1100);
  }
  renderVals() {
    const { names, placed, phase, pop, n, t } = this.state;
    const ink = '#4B1F45', joined = this.state.names.length, most = joined;
    const defs = [['Tuần Lộc', '#C99BFF'], ['Người Tuyết', '#6CC8FF'], ['Kẹo Gậy', '#FF8FA9'], ['Chuông Vàng', '#FFD23F'], ['Bánh Gừng', '#FFB057'], ['Cây Thông', '#74DE98'], ['Quả Châu', '#F29BE6'], ['Tất Len', '#5FDAD2']].slice(0, t);
    const big = Math.ceil(n / t), small = Math.floor(n / t);
    const rowH = Math.floor((640 - 10 * (t - 1)) / t), W = 540;
    const short = DL.ngan;
    let best = null;
    for (let r = 1; r <= 5; r++) for (const lines of [1, 2]) {
      const per = Math.ceil(big / r), cw = Math.min(118, Math.floor(W / per));
      const fs = Math.min(18, Math.floor((cw - 4) / (lines === 1 ? 7 : 4.3)));
      if (fs < 12) continue;
      const nh = Math.round(fs * 1.12 * lines);
      const f = Math.min(76, cw - 8, Math.floor((rowH - 8) / r) - nh - 7);
      if (f < 24) continue;
      const score = f + fs * 2.2;
      if (!best || score > best.score) best = { score, cw, f, fi: f - 4, fs, nh, lh: Math.round(fs * 1.12) };
    }
    const cell = best;
    const teams = defs.map(([name, bg], i) => {
      const m = names.slice(0, placed).filter((_, k) => k % t === i);
      const size = small + (i < n % t ? 1 : 0);
      return { name, bg, fg: ink, count: (placed ? m.length + '/' : '') + size + ' người', slots: Array.from({ length: size }, (_, k) => m[k] ? { ...cell, on: true, name: m[k], tag: short[m[k]] || m[k], bg: '#D9F3FF', line: '3px solid ' + bg } : { ...cell, on: false, name: '', tag: '', bg: '#FFF1F7', line: '3px dashed #F0B3CE' }) };
    });
    const b = this.batch(), show = Math.min(b, n - placed);
    const oc = show <= 3 ? show : show === 4 ? 2 : show <= 6 ? 3 : 4;
    const ow = show <= 2 ? 150 : show === 3 ? 124 : show === 4 ? 84 : 80;
    const out = names.slice(placed, placed + show).map((name, k) => ({ name, tag: short[name] || name, w: ow, bg: defs[(placed + k) % t][1], fg: ink, anim: pop ? 'bat .55s ' + k * 0.09 + 's both ease-out' : 'none' }));
    const done = placed >= n, setup = placed === 0 && phase === 'idle';
    const tMax = Math.min(8, Math.floor(n / 2));
    const setN = (v) => { v = Math.max(4, Math.min(most, v)); this.setState({ n: v, t: this.state.tuChon ? Math.min(t, 8, Math.floor(v / 2)) : Math.max(2, Math.min(8, Math.floor((v + 1) / 4))) }); };
    const setT = (v) => this.setState({ tuChon: true, t: Math.max(2, Math.min(tMax, v)) });
    return {
      n, t, setup, tMax, rowH, cols: Math.max(1, oc), tagFs: oc === 4 ? 14 : 18,
      nDown: () => setN(n - 1), nUp: () => setN(n + 1), tDown: () => setT(t - 1), tUp: () => setT(t + 1),
      nDownO: n > 4 ? 1 : 0.35, nUpO: n < most ? 1 : 0.35, tDownO: t > 2 ? 1 : 0.35, tUpO: t < tMax ? 1 : 0.35,
      joinedNote: n === joined ? 'Theo số người đã quét mã' : 'Đã quét mã: ' + joined + ' người',
      summary: t + ' đội, mỗi đội ' + (big === small ? big : small + ' đến ' + big) + ' người',
      teams, out, done, notDone: !done, isOpen: phase === 'open',
      boxScale: phase === 'open' ? 'scale(0.92)' : setup ? 'scale(0.84)' : 'translateY(-6px) scale(1.42)',
      shakeAnim: phase === 'shake' ? 'lac 1.1s ease-in-out' : phase === 'idle' ? 'goi 2.6s ease-in-out infinite' : 'none',
      glow: phase === 'open' ? 1 : 0,
      glowAnim: phase === 'open' ? 'toa 1.6s ease-in-out infinite' : 'none',
      lid: phase === 'open' ? 'translate(-84px, 34px) rotate(-30deg) scale(0.88)' : 'none',
      lidZ: phase === 'open' ? 0 : 2,
      shake: () => this.go(false), auto: () => this.go(true),
      reset: () => { clearTimeout(this.t); this.setState({ placed: 0, phase: 'idle', auto: false }); }
    };
  }
};
GOC['XepHang'] = class extends DCLogic {
  renderVals() {
    const p = this.props, cot = p.cot || ['Vòng 1', 'Vòng 2', 'Vòng 3'];
    const mau = [['Tuần Lộc', '#C99BFF', [135, 0, 238]], ['Người Tuyết', '#6CC8FF', [142, 128, 214]], ['Kẹo Gậy', '#FF8FA9', [0, 141, 312]], ['Chuông Vàng', '#FFD23F', [128, 0, 224]]].map(([name, bg, diem]) => ({ name, bg, diem }));
    const t = (p.bang || mau).map((x) => ({ ...x, tong: x.diem.reduce((a, b) => a + b, 0) })), nt = t.length, max = Math.max(0, ...t.map((x) => x.tong));
    const teams = t.map((x) => { const rank = 1 + t.filter((y) => y.tong > x.tong).length, nhat = rank === 1 && max > 0; return { ...x, score: x.tong, fg: '#4B1F45', hang: max ? 'Hạng ' + rank : 'Chưa có điểm', rank, h: Math.max(96, Math.round(340 * (max ? x.tong / max : 0.4))), star: nhat ? 1 : 0, scoreColor: nhat ? '#E0295A' : '#7B4FC9' }; });
    const nhat = teams.filter((x) => x.star);
    return { ten: p.ten || 'Tên trò chơi', headline: p.tua || (!nhat.length ? 'Chưa đội nào có điểm' : nhat.length === 1 ? nhat[0].name + ' vô địch!' : nhat.length + ' đội đồng hạng nhất!'), teams, nt, tw: nt > 6 ? 90 : 120, tfs: nt > 6 ? 14 : 17,
      rong: cot.length > 2 ? 57 : 66, tieuCot: cot, hang: teams.slice().sort((a, b) => b.tong - a.tong), cao: nt > 6 ? 42 : 50, tenFs: cot.length > 2 ? 17 : 20, ghi: p.ghi || '' };
  }
};
GOC['TranhVe'] = class extends DCLogic {
  renderVals() {
    const w = Number(this.props.w ?? 240), so = Number(this.props.so ?? 1);
    const o = { w, cao: Math.round(w * 0.75) };
    for (let k = 0; k < 10; k++) o['t' + k] = k === so;
    return o;
  }
};
GOC['ToiThay'] = class extends DCLogic {
  stop() { clearTimeout(this.wait); clearInterval(this.spin); }
  people() { return this.all.slice(0, this.props.soNguoi ?? 18); }
  rest() { return this.people().filter((x) => !this.state.called.includes(x)); }
  lac(phase, then) {
    this.stop();
    const pool = this.rest(), any = () => pool[Math.floor(Math.random() * pool.length)];
    this.setState({ phase, flash: any() });
    this.spin = setInterval(() => this.setState({ flash: any() }), 120);
    this.wait = setTimeout(() => { clearInterval(this.spin); then(any()); }, 1900);
  }
  begin() {
    if (this.state.phase !== 'cho') return;
    this.lac('lac', (who) => this.setState({ phase: 'ra', who, first: who, flash: '', called: [who] }));
  }
  goNext() {
    const { phase, who, next } = this.state;
    if (phase !== 'ra' && phase !== 'mo') return;
    if (!this.rest().length) { this.setState({ phase: 'het' }); return; }
    this.setState({ who: phase === 'mo' ? next : who, next: '' });
    this.lac('lacdoan', (x) => this.setState({ phase: 'doan', next: x, flash: '' }));
  }
  judge(ok) {
    const { phase, who, next, called, missed } = this.state;
    if (phase !== 'doan') return;
    this.setState({ phase: 'mo', ok, called: called.concat(next), missed: ok ? missed : missed.concat(who) });
  }
  redo() {
    const { who, next, called, missed } = this.state;
    this.setState({ phase: 'doan', called: called.filter((x) => x !== next), missed: missed.filter((x) => x !== who) });
  }
  renderVals() {
    const s = this.state, people = this.people(), n = people.length, rest = this.rest(), m = s.missed;
    const ph = s.phase, short = DL.ngan, tag = (x) => short[x] || x;
    const who = tag(s.who || ''), next = tag(s.next || ''), nick = DL.nick[s.next] || '';
    const size = (x, top) => Math.min(top, Math.floor(top * 9.5 / x.length));
    const guess = ph === 'doan', shown = ph === 'mo', spin2 = ph === 'lacdoan', stage = guess || shown || spin2, out = ph === 'ra';
    const cols = n <= 12 ? 3 : n <= 20 ? 4 : n <= 30 ? 5 : 6, rows = Math.ceil(n / cols);
    const cw = Math.floor(376 / cols), fs = cols === 6 ? 14 : cols === 5 ? 16 : 18, lh = Math.round(fs * 1.12);
    const fd = Math.min(96, cw - 12, Math.floor(550 / rows) - lh * 2 - 7);
    const faces = people.map((name) => {
      const cur = (stage || out) && name === s.who, now = (shown || guess) && name === s.next;
      const on = s.called.includes(name), hot = s.flash === name && (ph === 'lac' || spin2), miss = m.includes(name);
      const dim = on && !cur && !now && ph !== 'het';
      return {
        name, tag: tag(name).replace(' ', '\n'), done: on && !cur && !now && !miss, miss, fade: dim ? 0.45 : 1,
        bg: cur ? '#FFE0EC' : hot || now ? '#FFF0A8' : dim ? '#EAF6F1' : '#D9F3FF',
        line: cur ? '#E0295A' : hot || miss || now ? '#FFB20F' : on ? '#9ADFC0' : '#FFD23F',
        glow: cur ? '0 0 0 4px #FFC2D8' : hot || now ? '0 0 0 5px #FFE58A' : 'none',
        scale: hot ? 'scale(1.16)' : 'none', ink: dim ? '#7A4F74' : '#4B1F45'
      };
    });
    const nextOut = shown || guess, opened = out || nextOut;
    return {
      faces, lh, lh2: lh * 2, cw, fd, fi: fd - 8, fs, count: s.called.length + '/' + n,
      who: s.who || '', whoList: [s.who || ''], next: s.next || '', whoTag: who, nextTag: next, nick,
      whoSize: size(who, 44), nextSize: size(next, 34), lineSize: shown ? Math.min(46, Math.floor(690 / ((9.5 + nick.length) * 0.56))) : 46, hidden: !shown,
      hopMo: !!s.hop, hopDung: s.hop === 'dung', hopDoi: s.hop === 'doi', hopTen: s.hop === 'doi' ? 'Đổi trò khác?' : 'Tạm dừng', hopNote: s.hop === 'doi' ? 'Trò này không tính điểm nên bỏ dở cũng không sao.' : 'Cả nhà nghỉ xíu. Bấm Chơi tiếp là quay lại đúng chỗ này.',
      moDung: () => this.setState({ hop: 'dung' }), moDoi: () => this.setState({ hop: 'doi' }), dongHop: () => this.setState({ hop: '' }),
      ketThuc: () => { this.stop(); this.setState({ phase: 'het', flash: '', hop: '' }); }, hetTen: s.called.length < n ? 'Dừng ở đây nhé!' : 'Đủ mặt cả nhà rồi!',
      isIntro: ph === 'cho' || ph === 'lac', isOut: out, onStage: stage, isGuess: guess, shown, isEnd: ph === 'het', isShaking: spin2,
      canNext: out || shown, nextLabel: rest.length ? 'Lắc người tiếp theo' : 'Kết thúc',
      shakeLabel: ph === 'lac' ? 'Đang lắc...' : 'Lắc hộp quà',
      kick: spin2 ? 'Ai ra tiếp theo đây?' : guess ? who + ' ơi, biệt danh của ' + next + ' là gì?' : s.ok ? who + ' hô đúng rồi!' : who + ' chưa nhớ, biệt danh là',
      kickInk: shown ? (s.ok ? '#17804E' : '#8A5200') : '#C21E50',
      
      nextOut,
      missSum: !m.length ? (s.called.length > 1 ? 'Hô đúng cả ' + (s.called.length - 1) + ' lần, ai cũng nhớ!' : 'Chưa ai kịp hô cả!') : 'Hô đúng ' + Math.max(0, s.called.length - 1 - m.length) + ', chưa nhớ ' + m.length + (m.length <= 3 ? ': ' + m.map(tag).join(', ') : ', có dấu ? ở bảng bên'),
      trio: [s.first || '', '', s.who || '', '', '', ''].filter((x, i, a) => a.indexOf(x) === i && people.includes(x)).slice(0, 3).map((name, i) => ({ name, w: i === 1 ? 232 : 188 })),
      showBox: ph !== 'het', boxX: stage ? 598 : 300,
      boxScale: stage ? (nextOut ? 'scale(0.72)' : 'scale(0.8)') : out ? 'scale(0.96)' : 'scale(1.22)',
      shakeAnim: ph === 'lac' || spin2 ? 'lac 1.1s ease-in-out infinite' : ph === 'cho' ? 'goi 2.6s ease-in-out infinite' : 'none',
      glow: opened ? 1 : 0, glowAnim: opened ? 'toa 1.6s ease-in-out infinite' : 'none',
      lid: opened ? 'translate(-84px, 34px) rotate(-30deg) scale(0.88)' : 'none', lidZ: opened ? 0 : 2,
      begin: () => this.begin(), goNext: () => this.goNext(), right: () => this.judge(true), wrong: () => this.judge(false), redo: () => this.redo(),
      restart: () => { this.stop(); this.setState({ ...this.zero }); }
    };
  }
};
GOC['TamSao'] = class extends DCLogic {
  rutTu() { const a = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]; for (let i = 9; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  chiaVai(m, toi) {
    const h = m.map((name, i) => ({ name, i, n: 0, ve: 0, doan: 0, lv: false, ld: false, last: -9 }));
    let ra = null;
    for (let r = 0; r <= toi; r++) {
      const chon = h.slice().sort((a, b) => a.n - b.n || a.last - b.last || a.i - b.i).slice(0, Math.min(4, h.length));
      const ve = chon.slice().sort((a, b) => a.lv - b.lv || a.ve - b.ve || a.i - b.i)[0];
      const doan = chon.filter((x) => x !== ve).sort((a, b) => a.ld - b.ld || a.doan - b.doan || b.i - a.i)[0];
      const dien = chon.filter((x) => x !== ve && x !== doan);
      h.forEach((x) => { x.lv = x === ve; x.ld = x === doan; });
      chon.forEach((x) => { x.n++; x.last = r; }); ve.ve++; doan.doan++;
      ra = { ve: ve.name, dien: dien.length ? dien.map((x) => x.name) : [ve.name], doan: doan.name, nghi: h.filter((x) => !chon.includes(x)).map((x) => x.name), ghep: !dien.length };
    }
    return ra;
  }
  soNguoi() { const nt = this.props.soDoi ?? 4; return Math.max(this.props.soNguoi ?? 18, nt * 2); }
  phieuCua(r) { const nt = this.props.soDoi ?? 4, c = [4, 9, 3, 6, 2, 1, 5, 3], cho = Array.from({ length: nt }, (_, i) => c[(i + r) % 8]), t = cho.reduce((a, b) => a + b, 0); return cho.map((x) => Math.floor(x / t * (this.soNguoi() - 1))); }
  conCua(r, i) { return this.con[(i + r * 3) % 8]; }
  diemVong(r) { const p = this.phieuCua(r), nhat = p.indexOf(Math.max(...p)), he = r === 2 ? 2 : 1; return p.map((_, i) => { const c = this.conCua(r, i); return (c > 0 ? (100 + c) * he : 0) + (i === nhat ? 30 : 0); }); }
  chay() {
    clearInterval(this.clock); this.setState({ run: true });
    this.clock = setInterval(() => { const v = this.state.left - 1; if (v <= 0) this.sang(); else this.setState({ left: v }); }, 1000);
  }
  mo(hop) { clearInterval(this.clock); this.setState({ hop, dangChay: this.state.run, run: false }); }
  sang() {
    clearInterval(this.clock);
    const { step } = this.state;
    if (step >= 2) { this.setState({ phase: 'mo', run: false, chot: false }); return; }
    this.setState({ step: step + 1, left: [45, 10, 60][step + 1] }); this.chay();
  }
  renderVals() {
    const s = this.state, nt = this.soDoi(), n = this.soBau(), V = this.vong[s.round];
    const ph = s.phase, tag = (x) => this.short[x] || x, he = s.round === 2 ? 2 : 1;
    const cols = nt <= 4 ? nt : nt <= 6 ? 3 : 4, mot = nt <= 4;
    const M = { ve: ['#E0295A', '#FFFFFF', 'Vẽ'], dien: ['#FFC93C', '#4B1F45', 'Diễn'], doan: ['#1C9159', '#FFFFFF', 'Đoán'] };
    const phieu = this.phieuCua(s.round), nhatI = phieu.indexOf(Math.max(...phieu));
    let nghi = 0;
    const teams = this.defs.slice(0, nt).map(([name, bg], i) => {
      const w = s.w[i], R = this.vaiDoi(i), co = s.trung[i] !== undefined, con = s.trung[i] || 0; nghi += R.nghi.length;
      const mk = (x, v) => ({ name: x, tag: mot ? tag(x) : tag(x).replace(' ', '\n'), mau: M[v][0], chu: M[v][1], vai: M[v][2] });
      const vai = [{ ...mk(R.ve, 've'), vai: R.ghep ? 'Vẽ + diễn' : 'Vẽ' }].concat(R.ghep ? [] : R.dien.map((x) => mk(x, 'dien')), [mk(R.doan, 'doan')]).filter((x) => x.name);
      const xongVe = !!s.gui[i], trung = co, diem = (100 + con) * he;
      const tt = s.step === 0 ? (xongVe ? 'Vẽ xong rồi!' : R.ve ? tag(R.ve) + ' đang vẽ' : 'Đội này nghỉ') : s.step === 1 ? 'Đang xem tranh' : s.lai[i] && !trung ? 'Từ mới, vẽ và diễn lại' : trung ? 'Đoán đúng! +' + diem : R.doan ? tag(R.doan) + ' đang đoán' : 'Đội này nghỉ';
      const tot = (s.step === 0 && xongVe) || (s.step === 2 && trung);
      return { i, w, name, bg, vai, tt, ai: (s.step === 0 ? [R.ve] : s.step === 1 ? R.dien : [R.doan]).filter(Boolean), nets: s.tranh[i] || [], vien: tot ? '#2FA56C' : bg, mauChu: tot ? '#17804E' : '#4B1F45', tu: V.tu[w] || '', doan: co ? 'Đoán đúng, còn ' + con + ' giây' : (s.sai[i] || []).length ? 'Đoán: ' + s.sai[i][s.sai[i].length - 1] : 'Chưa đoán ra', mauDoan: co ? '#17804E' : '#B0123F', diem: co ? '+' + diem : '0', phieu: phieu[i], nhat: s.chot && this.haiNhat(i), hon: s.chot && this.haiNhat(i) ? '6px solid #E0295A' : 'none', anim: 'lat .45s ' + (i * 0.07).toFixed(2) + 's both ease-out' };
    });
    const mo = ph === 'mo', full = [45, 10, 60][s.step];
    return {
      hopMo: !!s.hop, hopDung: s.hop === 'dung', hopDoi: s.hop === 'doi', hopTen: s.hop === 'doi' ? 'Đổi trò khác?' : 'Tạm dừng', hopNote: s.hop === 'doi' ? 'Trò này dừng điểm ở các vòng đã xong. Trò mới tính điểm từ đầu.' : 'Đồng hồ đã dừng. Kết thúc thì chốt điểm các vòng đã xong.',
      moDung: () => this.mo('dung'), moDoi: () => this.mo('doi'), dongHop: () => { this.setState({ hop: '' }); if (s.dangChay) this.chay(); },
      vong: s.round + 1, tenVong: V.ten, x2: he === 2, teams, cols,
      isTong: ph === 'tong', tTen: 'Tam Sao Thất Bản Giáng Sinh', tCot: [1, 2, 3].slice(0, s.xongV).map((v) => 'Vòng ' + v), tBang: this.defs.slice(0, nt).map(([name, bg], i) => ({ name, bg, diem: [0, 1, 2].slice(0, s.xongV).map((r) => (s.diem[r] || [])[i] || 0) })),
      tTua: !s.som && s.xongV < 3 ? 'Điểm sau vòng ' + s.xongV : '', tGhi: 'Đã tính 30 điểm tranh hài nhất.' + (s.xongV === 3 ? ' Vòng 3 nhân đôi điểm đoán.' : ''), tHet: s.som || s.xongV >= 3, tConChoi: !s.som && s.xongV < 3, tTiepTen: 'Bốc vai vòng ' + (s.round + 2),
      tTiep: () => this.setState({ phase: 'vai', round: s.round + 1, chot: false }), tLai: () => { this.rut = this.vong.map(() => this.rutTu()); this.setState({ phase: 'luat', round: 0, step: 0, left: 45, chot: false, xongV: 0, som: false, seed: 0 }); },
      ketThuc: () => { clearInterval(this.clock); this.setState({ phase: 'tong', hop: '', run: false, som: true }); }, xemDiem: () => this.setState({ phase: 'tong' }), xemTen: s.round < 2 ? 'Xem điểm' : 'Chốt điểm', xemBg: s.round < 2 ? 'linear-gradient(180deg, #FFEB8A 0%, #FFCE33 50%, #FFB20F 100%)' : 'linear-gradient(180deg, #F2527B 0%, #DE2657 50%, #BE1748 100%)', xemFg: s.round < 2 ? '#4B1F45' : '#FFFFFF', xemSh: s.round < 2 ? 'inset 0 3px 0 rgba(255,255,255,0.75), 0 7px 0 #B87400, 0 16px 22px rgba(58,15,94,0.28)' : 'inset 0 3px 0 rgba(255,255,255,0.45), 0 7px 0 #860F33, 0 16px 22px rgba(58,15,94,0.35)',
      isLuat: ph === 'luat', isVai: ph === 'vai', isChoi: ph === 'choi', isMo: mo, dangBau: mo && !s.chot, daChot: mo && s.chot, conVong: mo && s.chot && s.round < 2,
      tfs: mot ? 28 : 23, pad: mot ? '14px 18px' : '6px 6px', pcols: mot ? 'minmax(0, 1fr)' : 'repeat(4, minmax(0, 1fr))', pj: mot ? 'start' : 'center', pdir: mot ? 'row' : 'column', pgap: mot ? '14px' : '5px', pta: mot ? 'left' : 'center', pai: mot ? 'flex-start' : 'center',
      fd: mot ? 84 : nt > 6 ? 56 : 66, fi: mot ? 76 : nt > 6 ? 48 : 58, rfs: mot ? 18 : nt > 6 ? 14 : 16, nfs: mot ? 20 : nt > 6 ? 14 : 16,
      buoc: ['1. Vẽ', '2. Xem tranh', '3. Diễn và đoán'].map((t, i) => ({ t, bg: i === s.step ? '#E0295A' : i < s.step ? '#BFEFD9' : 'rgba(255,255,255,0.75)', fg: i === s.step ? '#FFFFFF' : '#4B1F45', sh: i === s.step ? '0 6px 0 #860F33' : 'none' })),
      loi: ['Vẽ đi nào, cấm viết chữ!', 'Người Diễn nhớ kỹ bức tranh nhé!', 'Diễn hết mình, cấm nói!'][s.step],
      left: s.left, wax: Math.round(30 + 190 * Math.min(1, s.left / full)), lua: s.left > 0 ? 1 : 0,
      sfs: nt > 6 ? 20 : 23, sdir: mot ? 'column' : 'row', sta: mot ? 'center' : 'left', sd: mot ? 88 : nt > 6 ? 54 : 66, sdi: mot ? 80 : nt > 6 ? 46 : 58, stf: mot ? 22 : nt > 6 ? 17 : 20,
      tw: mot ? (nt <= 2 ? 400 : nt === 3 ? 330 : 256) : 164, kfs: mot ? 24 : nt > 6 ? 17 : 20,
      ghiChu: ph === 'vai' && nghi ? nghi + ' bạn nghỉ vòng này, vòng sau được ưu tiên' : mo && !s.chot ? 'Cả nhà bình chọn tranh hài nhất: ' + phieu.reduce((a, b) => a + b, 0) + '/' + n : '',
      dungLabel: s.run ? 'Tạm dừng' : 'Bắt đầu giờ', sangLabel: ['Sang phần xem tranh', 'Sang phần diễn', 'Mở tranh'][s.step], vongSauLabel: 'Bốc vai vòng ' + (s.round + 2),
      bocVai: () => this.setState({ phase: 'vai' }), bocLai: () => this.setState({ seed: s.seed + 1 }),
      batDau: () => { this.setState({ phase: 'choi', step: 0, left: 45 }); this.chay(); },
      dung: () => { if (s.run) { clearInterval(this.clock); this.setState({ run: false }); } else this.chay(); },
      them: () => this.setState({ left: s.left + 15 }), sang: () => this.sang(), chot: () => this.setState({ chot: true, xongV: s.round + 1 }),
      vongSau: () => this.setState({ phase: 'vai', round: s.round + 1, chot: false })
    };
  }
};
GOC['TamLinh'] = class extends DCLogic {
  tag(x) { return this.short[x] || x; }
  loi(r, k) { return 'Tạo dáng ' + this.tu[r].tu[k]; }
  tuCua(r, t, i) { return this.loi(r, (t * 5 + i) % 40); }
  chiaSan(ds, r) {
    const co = ds.filter((m) => m.length > 1).map((m) => m.length), k = co.length ? Math.min(6, ...co) : 0;
    return ds.map((m) => {
      if (m.length < 2) return { ra: [], duBi: m.slice() };
      const d = m.length - k, bi = []; for (let j = 0; j < d; j++) bi.push(m[(((m.length - 1 - r * d - j) % m.length) + m.length) % m.length]);
      return { ra: m.filter((x) => !bi.includes(x)), duBi: bi };
    });
  }
  so() { return this.props.soDoi ?? 4; }
  sanDau(r) { const nt = this.so(), n = Math.max(this.props.soNguoi ?? 18, nt * 2), ds = this.order.slice(0, n); return this.chiaSan(this.defs.slice(0, nt).map((_, t) => ds.filter((_, k) => k % nt === t)), r); }
  con(t) { const s = this.state; return this.san()[t].ra.filter((x) => !(s.loai[t] || []).includes(x)); }
  hen(f, ms) { clearTimeout(this.wait); this.viec = f; this.wait = setTimeout(f, ms); }
  he() { return this.state.r === 1 ? 2 : 1; }
  diemHiep(t) { const c = this.con(t).length; return ((this.state.dl[t] || 0) * 20 + (['hiep', 'tong'].includes(this.state.phase) && c > 1 ? c * 10 : 0)) * this.he(); }
  chayBan() { this.hen(() => { const v = this.state.left - 1; if (v <= 0) this.vaoSan(); else { this.setState({ left: v }); this.chayBan(); } }, 1000); }
  vaoSan() { clearTimeout(this.wait); this.setState({ phase: 'san', t: 0, i: 0 }); }
  raTu() { this.setState({ phase: 'dem', dem: 3 }); this.demLui(); }
  demLui() { this.hen(() => { const v = this.state.dem - 1; if (v > 0) { this.setState({ dem: v }); this.demLui(); } else { this.setState({ phase: 'im' }); this.choCham(); } }, 1000); }
  choCham() {
    this.hen(() => {
      const s = this.state, k = ['dong', 'loai', 'dong', 'hoa', 'loai', 'dong', 'dong'][s.lan % 7], c = this.con(s.t), x = c[(s.lan * 3 + 1) % c.length];
      this.setState({ phase: 'kq', kq: k, lan: s.lan + 1, moi: k === 'loai' ? [x] : [], loai: k === 'loai' ? { ...s.loai, [s.t]: (s.loai[s.t] || []).concat(x) } : s.loai, dl: k === 'dong' ? { ...s.dl, [s.t]: (s.dl[s.t] || 0) + 1 } : s.dl });
    }, 3500);
  }
  tiep() {
    const s = this.state;
    if (s.phase === 'san') { this.raTu(); return; }
    if (s.phase === 'hiep') {
      const goc = {}; for (let t = 0; t < this.so(); t++) goc[t] = (s.goc[t] || 0) + this.diemHiep(t);
      this.setState({ phase: 'ban', r: s.r + 1, t: 0, i: 0, left: 60, loai: {}, dl: {}, goc }); this.chayBan(); return;
    }
    if (s.i < 4 && this.con(s.t).length > 1) { this.setState({ i: s.i + 1 }); this.raTu(); return; }
    this.setState(s.t < this.so() - 1 ? { phase: 'san', t: s.t + 1, i: 0 } : { phase: 'hiep' });
  }
  mo(hop) { clearTimeout(this.wait); this.setState({ hop }); }
  renderVals() {
    const s = this.state, nt = this.so(), S = this.san(), ph = s.phase, mot = nt <= 4, cols = mot ? nt : nt <= 6 ? 3 : 4, he = this.he();
    const doi = this.defs[s.t][0], tu = this.tuCua(s.r, s.t, s.i), con = this.con(s.t), het = con.length < 2, dem = ph === 'dem', im = ph === 'im', kq = ph === 'kq';
    const tong = S.map((_, t) => (s.goc[t] || 0) + this.diemHiep(t)), max = Math.max(...tong), k = Math.max(...S.map((x) => x.ra.length));
    const teams = this.defs.slice(0, nt).map(([name, bg], t) => {
      const L = s.loai[t] || [], c = S[t].ra.length - L.length, dl = s.dl[t] || 0, cong = this.diemHiep(t), con = c > 1 ? c : 0;
      return { name, bg, diem: tong[t], vien: t === s.t ? '#E0295A' : '#FFFFFF', tt: !S[t].ra.length ? 'Nghỉ' : t < s.t ? 'Đã xong' : t > s.t ? 'Chờ lượt' : c < 2 ? 'Dừng' : 'Thử thách ' + (s.i + 1),
        nguoi: S[t].ra.map((x, j) => ({ name: x, tag: this.tag(x), cham: j < c ? '#1C9159' : '#CDB4CB', day: j < c ? '#1C9159' : '#FFFFFF' })),
        duBi: S[t].duBi.length ? 'Dự bị: ' + (S[t].duBi.length > 2 ? S[t].duBi.length + ' bạn' : S[t].duBi.map((x) => this.tag(x)).join(', ')) : '',
        dl, dDl: dl * 20 * he, con: con ? 'Còn ' + con + ' người' : 'Bị loại', dCon: con * 10 * he, cong, tong: tong[t], dan: ph === 'hiep' && tong[t] === max && tong.filter((x) => x === max).length === 1, hon: ph === 'hiep' && tong[t] === max ? '5px solid #E0295A' : 'none' };
    });
    const ten = s.moi.map((x) => this.tag(x)).join(', ');
    const to = ph === 'san' ? (s.i ? 'Đội ' + doi + ', sẵn sàng!' : 'Mời đội ' + doi + '!') : dem ? tu : im ? 'Đứng im!' : het ? 'Đội ' + doi + ' dừng ở đây' : s.kq === 'dong' ? 'Đồng lòng!' : s.kq === 'hoa' ? 'Chia đều rồi!' : ten + ' bị loại';
    const cuoi = s.i >= 4 || het, sau = this.doiSau(s.t + 1) >= 0;
    return {
      hopMo: !!s.hop, hopDung: s.hop === 'dung', hopDoi: s.hop === 'doi', hopTen: s.hop === 'doi' ? 'Đổi trò khác?' : 'Tạm dừng', hopNote: s.hop === 'doi' ? 'Trò này dừng điểm ở các hiệp đã xong. Trò mới tính điểm từ đầu.' : 'Kết thúc thì chốt điểm các hiệp đã xong.',
      moDung: () => this.mo('dung'), moDoi: () => this.mo('doi'), dongHop: () => { this.setState({ hop: '' }); if (ph === 'ban') this.chayBan(); else if (dem) this.demLui(); else if (im) this.choCham(); },
      isTong: ph === 'tong', tTen: 'Tâm Linh Tương Thông', tCot: ['Hiệp 1', 'Hiệp 2'].slice(0, s.xongH), tBang: this.defs.slice(0, nt).map(([name, bg], t) => ({ name, bg, diem: (s.r ? [s.goc[t] || 0, this.diemHiep(t)] : [this.diemHiep(t)]).slice(0, s.xongH) })),
      tTua: '', tGhi: s.xongH === 2 ? 'Hiệp 2 đã nhân đôi điểm.' : '', tHet: true, tConChoi: false, tTiepTen: '', tTiep: () => {}, tLai: () => this.setState({ phase: 'luat', r: 0, t: 0, i: 0, left: 60, loai: {}, dl: {}, goc: {}, xongH: 0, som: false }),
      ketThuc: () => { clearTimeout(this.wait); this.setState({ phase: 'tong', hop: '', xongH: ph === 'hiep' ? s.r + 1 : s.r }); }, xemDiem: () => this.setState({ phase: 'tong', xongH: 2 }),
      isLuat: ph === 'luat', isBan: ph === 'ban', isSan: ['san', 'dem', 'im', 'kq'].includes(ph), isDem: dem, isHiep: ph === 'hiep', x2: s.r === 1, hiep: s.r + 1, tenHiep: this.tu[s.r].ten, dem: s.dem,
      goiY: ['Hiệp 1: những dáng quen thuộc hằng ngày.', 'Hiệp 2: những dáng thể thao. Điểm nhân đôi!'][s.r],
      left: s.left, wax: Math.round(60 + Math.min(1, s.left / 60) * 130), cols, mot, sfs: nt > 6 ? 21 : 24, bd: mot ? (k > 4 ? 60 : 68) : k > 4 ? 40 : 46, bdi: (mot ? (k > 4 ? 60 : 68) : k > 4 ? 40 : 46) - 8, bw: mot ? (nt < 4 ? 100 : 96) : k > 4 ? 41 : 47,
      rgap: nt > 6 ? 6 : 12, rpad: nt > 6 ? '3px 12px' : nt > 4 ? '7px 12px' : '13px 14px', rin: nt > 6 ? 0 : nt > 4 ? 3 : 8, hfs: nt > 6 ? 17 : mot ? 20 : 18, hto: mot ? 72 : 38, teams,
      tren: ph === 'san' ? con.map((x) => this.tag(x)).join(', ') : dem ? 'Đội ' + doi + ', thử thách ' + (s.i + 1) + '/5' : 'Từ khóa: ' + tu, to,
      duoi: ph === 'san' ? 'Đứng hàng ngang, nhìn lên màn hình nhé.' : dem || im ? '' : het ? 'Hẹn cả đội ở hiệp sau nhé.' : s.kq === 'dong' ? 'Cả đội giống nhau, +' + 20 * he + ' điểm' : s.kq === 'hoa' ? 'Không ai bị loại, cũng không có điểm.' : 'Đội còn ' + con.length + ' người chơi tiếp.',
      cFs: im ? 104 : dem ? (to.length > 22 ? 48 : to.length > 14 ? 60 : 76) : to.length > 22 ? 46 : 58, cBg: im ? '#E0295A' : '#FFFFFF', cFg: im ? '#FFFFFF' : '#4B1F45', cTo: im ? '#FFFFFF' : kq && s.kq === 'dong' ? '#17804E' : kq && s.kq === 'loai' ? '#C21E50' : '#4B1F45', cAnim: im || dem ? 'hien .35s both ease-out' : 'none',
      nw: k > 5 ? 136 : k > 4 ? 160 : 184,
      san: S[s.t].ra.map((x) => { const l = (s.loai[s.t] || []).includes(x), moi = kq && s.moi.includes(x); return { name: x, tag: l ? (moi ? 'Bị loại' : this.tag(x)) : this.tag(x), mo: l ? 0.4 : 1, xam: l ? 'grayscale(1)' : 'none', nBg: moi ? '#E0295A' : l ? '#EADDEB' : '#FFFFFF', nFg: moi ? '#FFFFFF' : l ? '#7A4F74' : '#4B1F45', nSh: moi ? '#860F33' : '#D3B6DE' }; }),
      hiepTen: s.r === 1 ? 'Hết trò rồi!' : 'Hết hiệp ' + (s.r + 1) + '!',
      ghiChu: im ? 'Chủ trò đang chấm trên điện thoại...' : '',
      vaoBan: () => { this.setState({ phase: 'ban', left: 60 }); this.chayBan(); }, them: () => this.setState({ left: s.left + 15 }), vaoSan: () => this.vaoSan(), vaoSanLabel: 'Mời đội ' + this.defs[Math.max(0, this.doiSau(0))][0] + ' lên',
      coTiep: ph === 'san' || kq || (ph === 'hiep' && s.r < 1), xongHet: ph === 'hiep' && s.r === 1, tiep: () => this.tiep(),
      tiepLabel: ph === 'san' ? 'Hiện từ khóa' : ph === 'hiep' ? 'Sang hiệp ' + (s.r + 2) : !cuoi ? 'Từ khóa tiếp theo' : sau ? 'Mời đội ' + this.defs[this.doiSau(s.t + 1)][0] + ' lên' : 'Xem điểm hiệp ' + (s.r + 1)
    };
  }
};
GOC['GiaMao'] = class extends DCLogic {
  tag(x) { return this.short[x] || x; }
  xao(a) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)), x = b[i]; b[i] = b[j]; b[j] = x; } return b; }
  nen(n) { const t = Math.max(1, Math.round(n / 6)), w = t > 1 ? 1 : 0; return { gia: t - w, trang: w }; }
  chiaVai(ds, gia, trang) { const x = this.xao(ds), v = {}; ds.forEach((d) => { v[d] = 'dan'; }); x.slice(0, gia).forEach((d) => { v[d] = 'gia'; }); x.slice(gia, gia + trang).forEach((d) => { v[d] = 'trang'; }); return v; }
  gian() { const s = this.state; return s.con.filter((x) => (s.vai[x] || 'dan') !== 'dan').length; }
  soLoai() { return this.state.con.length > 4 ? 2 : 1; }
  vongMoi() {
    const s = this.state, t = this.xao(s.con), a = t.findIndex((x) => s.vai[x] !== 'trang');
    // giấy trắng không bao giờ phải gợi ý đầu tiên
    if (a > 0) { const x = t[0]; t[0] = t[a]; t[a] = x; }
    this.setState({ ph: 'noi', thu: t, k: 0, vong: s.vong + 1, ung: null, cho: [], phieu: {}, moi: [], pham: false, giay: 15, xn: false }); this.chay();
  }
  noiTiep() { const s = this.state; this.setState(s.k < s.thu.length - 1 ? { k: s.k + 1, giay: 15, xn: false } : { ph: 'bau', phieu: {}, giay: 20, xn: false }); this.chay(); }
  chot(phieu) {
    const s = this.state, ung = s.ung || s.con, cho = s.cho.slice(); let cung = this.soLoai() - cho.length, hoa = [];
    const muc = [...new Set(ung.map((x) => phieu[x] || 0).filter((v) => v > 0))].sort((a, b) => b - a);
    for (const m of muc) { if (cung <= 0) break; const g = ung.filter((x) => phieu[x] === m); if (g.length <= cung) { cho.push(...g); cung -= g.length; } else { hoa = g; break; } }
    if (hoa.length && !s.ung) { this.dung(); this.setState({ ph: 'hoa', ung: hoa, cho, phieu }); return; }
    this.loaiRa(cho, phieu, false);
  }
  goiThem() { this.setState({ ph: 'noi', thu: this.state.ung.slice(), k: 0, giay: 15, xn: false }); this.chay(); }
  loaiRa(xs, phieu, pham) {
    const s = this.state; this.dung();
    this.setState({ ph: 'kq', moi: xs, phieu, pham, con: s.con.filter((x) => !xs.includes(x)), loai: s.loai.concat(xs), doan: xs.filter((x) => s.vai[x] === 'trang'), xn: false });
  }
  tiep() { if (this.state.doan.length) { this.setState({ ph: 'doan', giay: 20 }); this.chay(); } else this.xet(); }
  ketDoan(ok) {
    this.dung();
    if (ok) { this.ketVan('gia', this.state.doan[0]); return; }
    this.setState({ doan: this.state.doan.slice(1) }); this.tiep();
  }
  duoc(x, thang) { const dan = (this.state.vai[x] || 'dan') === 'dan'; return thang === 'dan' ? (dan ? 20 : 0) : dan ? 0 : 50; }
  ketVan(thang, lat) { this.dung(); const s = this.state, diem = { ...s.diem }; s.tat.forEach((x) => { diem[x] = (diem[x] || 0) + this.duoc(x, thang); }); this.setState({ ph: 'het', thang, lat, diem, van: s.van + 1 }); }
  xet() {
    const s = this.state;
    if (!this.gian()) { this.ketVan('dan', ''); return; }
    if (s.con.length <= 2) { this.ketVan('gia', ''); return; }
    if (!s.pham) { this.vongMoi(); return; }
    // loại vì nói thẳng từ khóa thì chơi tiếp vòng đang dở
    const x = s.moi[0], i = s.thu.indexOf(x), thu = s.thu.filter((y) => y !== x), ung = s.ung && s.ung.filter((y) => y !== x), k = i >= 0 && i < s.k ? s.k - 1 : s.k;
    this.setState({ thu, ung, k, pham: false, moi: [] });
    if (ung && ung.length < 2) { this.loaiRa(s.cho, s.phieu, false); return; }
    this.setState(k < thu.length ? { ph: 'noi', giay: 15 } : { ph: 'bau', phieu: {}, giay: 20 }); this.chay();
  }
  gieo() { const s = this.state, p = {}; s.con.forEach((v) => { const c = []; (s.ung || s.con).forEach((x) => { if (x !== v) { c.push(x); if (s.vai[x] !== 'dan') c.push(x); } }); if (c.length) { const x = c[Math.floor(Math.random() * c.length)]; p[x] = (p[x] || 0) + 1; } }); return p; }
  dung() { clearTimeout(this.wait); }
  chay() {
    this.dung(); if (!['noi', 'bau', 'doan'].includes(this.state.ph)) return;
    this.wait = setTimeout(() => {
      const s = this.state, g = s.giay - 1; if (g < 0) return; this.setState({ giay: g });
      if (g === 0 && s.ph === 'bau') { this.chot(this.gieo()); return; }
      if (g === 0 && s.ph === 'doan') { this.ketDoan(false); return; }
      this.chay();
    }, 1000);
  }
  phat() { const ds = this.order.slice(0, this.props.soNguoi ?? 18), g = this.nen(ds.length); this.setState({ ph: 'phat', con: ds, tat: ds, vai: this.chiaVai(ds, g.gia, g.trang), cap: Math.floor(Math.random() * this.cap.length), vong: 0, loai: [], moi: [], doan: [], thang: '', lat: '', pham: false }); }
  mo(hop) { this.dung(); this.setState({ hop }); }
  renderVals() {
    const s = this.state, ph = s.ph, n = s.tat.length, tag = (x) => this.tag(x), g = this.gian(), nguoi = s.thu[s.k] || s.con[0], ke = s.thu[s.k + 1], noi = ph === 'noi', bau = ph === 'bau', kq = ph === 'kq', hoa = ph === 'hoa', doan = ph === 'doan', het = ph === 'het', chotD = ph === 'chot', phat = ph === 'phat', luat = ph === 'luat';
    const cols = n <= 12 ? 3 : n <= 20 ? 4 : n <= 30 ? 5 : 6, rows = Math.ceil(n / cols), cw = Math.floor(376 / cols), fs = cols === 6 ? 14 : cols === 5 ? 16 : 18, lh = Math.round(fs * 1.12);
    const fd = Math.min(96, cw - 12, Math.floor(550 / rows) - lh * 2 - 7);
    const bay = phat ? s.con.filter((x) => s.xem[x]) : bau ? s.con.filter((x) => s.la[x]) : [], dem = bay.length;
    const top = Math.max(0, ...s.tat.map((x) => s.diem[x] || 0)), dung = s.tat.filter((x) => top && (s.diem[x] || 0) === top);
    const faces = s.tat.map((x) => {
      const ra = !s.con.includes(x), gia = ra && s.vai[x] !== 'dan', nay = (noi && x === nguoi) || (hoa && s.ung.includes(x)) || (kq && s.moi.includes(x)) || (doan && x === s.doan[0]), xong = (phat || bau) && bay.includes(x), lo = het && s.vai[x] !== 'dan';
      return { name: x, tag: tag(x).replace(' ', '\n'), fade: ra && !nay && !lo && !chotD ? 0.4 : 1, xam: ra && !nay && !lo && !chotD ? 'grayscale(1)' : 'none', bg: nay ? '#FFE0EC' : ra && !chotD ? '#F1E9F1' : '#D9F3FF', line: nay || lo || (chotD && top && (s.diem[x] || 0) === top) ? '#E0295A' : ra && !chotD ? '#CDB4CB' : xong ? '#2FA56C' : '#FFD23F', glow: nay ? '0 0 0 4px #FFC2D8' : 'none', ink: ra && !nay && !lo && !chotD ? '#7A4F74' : '#4B1F45',
        ...(het || chotD ? (() => { const d = chotD ? s.diem[x] || 0 : this.duoc(x, s.thang); return { dau: d ? (chotD ? '' + d : '+' + d) : lo ? '!' : '', dBg: chotD ? (d === top ? '#C21E50' : '#6B4A9E') : lo ? '#C21E50' : '#1C9159' }; })() : { dau: xong ? '✓' : gia || lo ? '!' : ra ? '×' : '', dBg: xong ? '#1C9159' : gia || lo ? '#C21E50' : '#8A6A88' }) };
    });
    const V = (x) => ({ name: x, tag: tag(x), vai: this.loaiVai[s.vai[x] || 'dan'][0], mau: this.loaiVai[s.vai[x] || 'dan'][1] }), lo = s.tat.filter((x) => s.vai[x] && s.vai[x] !== 'dan').map(V);
    const danThang = s.thang === 'dan', con = s.con.length, tt = 'Còn ' + con + ' người trên bàn, còn ' + g + ' kẻ giả mạo.';
    const T = phat ? ['Xem từ khóa trên điện thoại', 'Giữ ngón tay để xem, thả ra là ẩn. Đừng cho ai thấy!'] : noi ? [s.giay > 0 ? tag(nguoi) + ' gợi ý nào!' : 'Hết giờ rồi!', s.ung ? 'Hòa phiếu nên nói thêm một câu nữa nhé.' : 'Nói một câu ngắn, đừng nói thẳng từ khóa.']
      : bau ? ['Ai đáng nghi nhất?', s.ung ? 'Bầu lại, chỉ chọn trong: ' + s.ung.map(tag).join(', ') + '.' : 'Mở điện thoại, chọn một người. Phiếu được giữ kín.'] : hoa ? ['Hòa phiếu!', (s.ung.length > 4 ? s.ung.length + ' bạn viền đỏ ở bảng bên' : 'Mỗi bạn') + ' gợi ý thêm một câu, rồi cả nhà bầu lại.']
      : kq ? [s.pham ? 'Nói thẳng từ khóa rồi!' : s.moi.length ? 'Vòng ' + s.vong + ', chia tay...' : 'Vẫn hòa phiếu!', s.moi.length ? tt : 'Vòng này không ai bị loại. ' + tt] : doan ? ['Giấy trắng đoán từ!', 'Đoán đúng từ của dân thường là lật kèo, phe giả mạo thắng luôn.'] : ['', ''];
    const cap2 = hoa ? s.ung.map((x) => ({ name: x, tag: tag(x), vai: '', mau: '', phieu: (s.phieu[x] || 0) + ' phiếu' })) : s.moi.map((x) => ({ ...V(x), phieu: s.pham ? '' : (s.phieu[x] || 0) + ' phiếu' }));
    const N = { luat: ['Phát từ khóa', () => this.phat()], phat: ['Bắt đầu vòng 1', () => this.vongMoi()], noi: [ke ? 'Người tiếp theo' : 'Bỏ phiếu', () => this.noiTiep()], hoa: ['Gợi ý thêm', () => this.goiThem()], kq: [s.doan.length ? 'Cho giấy trắng đoán từ' : !g || con <= 2 ? 'Xem kết quả' : s.pham ? 'Chơi tiếp' : 'Vòng ' + (s.vong + 1), () => this.tiep()] }[ph];
    return {
      hopMo: !!s.hop, hopDung: s.hop === 'dung', hopDoi: s.hop === 'doi', hopTen: s.hop === 'doi' ? 'Đổi trò khác?' : 'Tạm dừng', hopNote: s.hop === 'doi' ? 'Ván đang chơi dở không tính điểm. Trò mới tính điểm từ đầu.' : 'Đồng hồ đã dừng. Kết thúc thì chốt điểm các ván đã xong.',
      moDung: () => this.mo('dung'), moDoi: () => this.mo('doi'), dongHop: () => { this.setState({ hop: '' }); this.chay(); },
      isLuat: luat, coSan: !luat && !het && !chotD, coBang: !luat, nutX: luat ? 48 : 488, nutL: luat ? 48 : 24, nutW: luat ? 1184 : 792, coThe: !luat && !het && !chotD, to: T[0], nho: T[1], toFs: T[0].length > 24 ? 40 : 46, toMau: kq && s.pham ? '#C21E50' : '#4B1F45',
      motNguoi: noi || doan, ai: [doan ? s.doan[0] : nguoi], aiTen: tag(doan ? s.doan[0] : nguoi), coHop: phat || bau || (hoa && s.ung.length > 4), coGio: noi || bau || doan, giay: s.giay, coKe: noi && !!ke, keTen: ke ? tag(ke) : '',
      nhieuNguoi: (hoa && s.ung.length <= 4) || (kq && s.moi.length > 0), cap2, khe: het ? (lo.length > 4 ? 14 : lo.length > 3 ? 26 : 44) : cap2.length > 3 ? 14 : 60, cw2: cap2.length > 3 ? 130 : hoa ? 190 : 166,
      isHet: het, hetTen: danThang ? 'Dân thường thắng!' : s.lat ? 'Lật kèo rồi!' : 'Phe giả mạo thắng!', tuDan: this.cap[s.cap][0], tuGia: this.cap[s.cap][1], lo: lo.slice(0, 5), lw: lo.length > 4 ? 104 : 128,
      hetNho: (danThang ? 'Mỗi bạn dân thường được 20 điểm.' : (s.lat ? tag(s.lat) + ' đoán trúng từ khóa. ' : '') + 'Mỗi kẻ giả mạo được 50 điểm.') + (lo.length > 5 ? ' Còn ' + (lo.length - 5) + ' kẻ giả mạo nữa ở bảng bên.' : ''),
      ghiChu: bau ? dem + '/' + con + ' bạn đã bầu' : doan ? 'Chủ trò đang chấm trên điện thoại...' : phat ? dem + '/' + n + ' bạn đã xem' : '', coNut: !!N, nut: N ? N[0] : '', bam: () => N && N[1](), vanMoi: () => this.phat(), chotDiem: () => this.setState({ ph: 'chot' }), ketThuc: () => { this.dung(); this.setState({ ph: 'chot', hop: '' }); }, isChot: chotD,
      cTua: !dung.length ? 'Chốt điểm!' : dung.length === 1 ? tag(dung[0]) + ' dẫn đầu!' : 'Đồng hạng nhất!', cNho: !dung.length ? 'Chưa có ván nào chơi xong nên chưa có điểm.' : dung.length === 1 ? 'Cao nhất với ' + top + ' điểm.' : dung.length + ' bạn cùng được ' + top + ' điểm.' + (dung.length > 4 ? ' Xem viền đỏ ở bảng bên.' : ''),
      dau: dung.slice(0, 4).map((x) => ({ name: x, tag: tag(x), diem: top })), cW: dung.length > 3 ? 132 : 164, cFs: dung.length > 3 ? 25 : 30, cKhe: dung.length > 3 ? 20 : 48,
      bTen: chotD ? 'Điểm từng bạn' : 'Còn trên bàn', bNho: chotD ? 'Sau ' + s.van + ' ván' : het ? 'Lộ mặt hết rồi!' : 'Còn ' + g + ' kẻ giả mạo', bSo: chotD ? '' : con + '/' + n, faces, cw, fd, fi: fd - 8, fs, lh, lh2: lh * 2
    };
  }
};
GOC['DT-VaoPhong'] = class extends DCLogic {
  renderVals() {
    const names = this.props.ten;
    const taken = this.props.lay;
    const flat = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').trim();
    const { q, me } = this.state;
    const k = flat(q);
    const hit = k ? names.filter((n) => (' ' + flat(n)).includes(' ' + k)).slice(0, 4) : [];
    return {
      q, me: me || '', meSize: (me || '').length > 14 ? 24 : 36, picking: !me, confirming: !!me,
      onQ: (e) => this.setState({ q: e.target.value }),
      back: () => this.setState({ me: '' }),
      hint: !k ? 'Nhân vật của bạn sẽ hiện ở đây.' : hit.length ? 'Bạn là ai?' : 'Chưa thấy tên này. Thử gõ tên khác, hoặc báo chủ trò nhé.',
      found: hit.map((name) => { const t = taken.includes(name); return { name, w: hit.length > 2 ? 112 : 136, taken: t, fade: t ? 0.55 : 1, note: t ? 'Đã có người nhận' : 'Chạm để chọn', pick: () => this.setState({ me: name }) }; })
    };
  }
};
GOC['DT-TamSao'] = class extends DCLogic {
  rutTu() { const a = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]; for (let i = 9; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  chiaVai(m, toi) {
    const h = m.map((name, i) => ({ name, i, n: 0, ve: 0, doan: 0, lv: false, ld: false, last: -9 }));
    let ra = null;
    for (let r = 0; r <= toi; r++) {
      const chon = h.slice().sort((a, b) => a.n - b.n || a.last - b.last || a.i - b.i).slice(0, Math.min(4, h.length));
      const ve = chon.slice().sort((a, b) => a.lv - b.lv || a.ve - b.ve || a.i - b.i)[0];
      const doan = chon.filter((x) => x !== ve).sort((a, b) => a.ld - b.ld || a.doan - b.doan || b.i - a.i)[0];
      const dien = chon.filter((x) => x !== ve && x !== doan);
      h.forEach((x) => { x.lv = x === ve; x.ld = x === doan; });
      chon.forEach((x) => { x.n++; x.last = r; }); ve.ve++; doan.doan++;
      ra = { ve: ve.name, dien: dien.length ? dien.map((x) => x.name) : [ve.name], doan: doan.name, nghi: h.filter((x) => !chon.includes(x)).map((x) => x.name), ghep: !dien.length };
    }
    return ra;
  }
  diem(e) { const r = e.currentTarget.getBoundingClientRect(); return ((e.clientX - r.left) / r.width * 200).toFixed(1) + ' ' + ((e.clientY - r.top) / r.height * 172).toFixed(1); }
  renderVals() {
    const s = this.state, flat = (x) => x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/\s+/g, ' ').trim();
    const o = { gio: { ve: '16 giây', dien: '27 giây', doan: '27 giây', xem: '27 giây' }[s.ph] || '16 giây', go: s.go, sai: s.sai };
    for (let i = 0; i < 5; i++) { o['d' + i] = s.nets.filter((x) => x.c === i).map((x) => x.d).join(' ') || 'M0 0'; o['chon' + i] = () => this.setState({ mau: i }); o['vm' + i] = s.mau === i ? '#FFFFFF' : 'rgba(255,255,255,0.35)'; }
    o.dk = s.nets.filter((x) => x.c === 5).map((x) => x.d).join(' ') || 'M0 0';
    return {
      ...o, isVai: s.ph === 'vai', isVe: s.ph === 've', isGui: s.ph === 'gui', isDien: s.ph === 'dien', isDoan: s.ph === 'doan', isTrung: s.ph === 'trung', isXem: s.ph === 'xem', isBau: s.ph === 'bau',
      xuong: (e) => { if (e.currentTarget.setPointerCapture) try { e.currentTarget.setPointerCapture(e.pointerId); } catch (_) {} this.net = true; this.setState({ nets: s.nets.concat({ c: s.mau, d: 'M' + this.diem(e) + ' l0.1 0.1' }) }); },
      keo: (e) => { if (!this.net) return; const a = this.state.nets.slice(), x = a[a.length - 1]; if (!x) return; a[a.length - 1] = { c: x.c, d: this.noi(x.d, this.diem(e)) }; this.setState({ nets: a }); },
      nhac: () => { if (this.net && this.xongNet) this.xongNet(); this.net = null; }, hoan: () => { this.setState({ nets: s.nets.slice(0, -1) }); if (this.xongNet) this.xongNet(); }, xoa: () => { this.setState({ nets: [] }); if (this.xongNet) this.xongNet(); },
      guiTranh: () => this.setState({ ph: 'gui' }), veTiep: () => this.setState({ ph: 've' }),
      onGo: (e) => this.setState({ go: e.target.value }),
      gui: (e) => { if (e && e.preventDefault) e.preventDefault(); const g = s.go.trim(); if (!g) return; this.setState(flat(g) === 'cay thong noel' ? { ph: 'trung', go: '' } : { go: '', sai: s.sai.concat(g).slice(-6) }); },
      
      
    };
  }
};
GOC['DT-ChuTro'] = class extends DCLogic {
  rest() { return this.all.filter((x) => !this.state.called.includes(x) && !this.state.nghi.includes(x)); }
  shake() {
    const { phase, who, next, called } = this.state, pool = this.rest();
    if (phase === 'lac') return;
    if (phase === 'het') { this.setState({ phase: 'cho', who: '', next: '', called: [], missed: [] }); return; }
    if (!pool.length) { this.setState({ phase: 'het' }); return; }
    this.setState({ phase: 'lac', who: phase === 'mo' ? next : who });
    clearTimeout(this.wait);
    // chọn tên lúc quà mở ra, để ai vừa xin nghỉ thì không bị gọi
    this.wait = setTimeout(() => {
      const con = this.rest(), first = phase === 'cho' || this.state.nghi.includes(this.state.who);
      if (!con.length) { this.setState({ phase: 'het' }); return; }
      const pick = con[Math.floor(Math.random() * con.length)];
      this.setState(first ? { phase: 'dau', who: pick, called: this.state.called.concat(pick) } : { phase: 'doan', next: pick });
    }, 1900);
  }
  danhSach(ds) {
    const s = this.state, tag = (x) => (this.short || {})[x] || x;
    const flat = (x) => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase().trim();
    const nghi = (x) => s.nghi.includes(x), mat = (x) => s.mat.includes(x) && !nghi(x);
    const xep = ds.slice().sort((a, b) => s.mat.includes(b) - s.mat.includes(a) || a.localeCompare(b, 'vi')).filter((x) => flat(x).includes(flat(s.tim)));
    const choNghi = (x) => { const note = this.raVe(x); this.setState({ nghi: this.state.nghi.concat(x), hoi: '', dsNote: note }); };
    const soMat = ds.filter(mat).length, soNghi = ds.filter(nghi).length, ke = s.hoi ? this.ke(s.hoi) : null;
    return {
      dsRows: xep.map((x) => {
        const n = nghi(x), m = mat(x);
        return { name: x, ten: tag(x), phu: n ? 'Đang nghỉ' : m ? 'Mất kết nối, ' + this.phu(x) : this.phu(x).replace(/^./, (c) => c.toUpperCase()), mau: m ? '#B0123F' : '#7A4F74', nen: '#FFFFFF', vien: n ? '#D9C3D6' : m ? '#E0295A' : '#FFC93C', mo: n ? 0.45 : 1,
          nut: n ? 'Vào lại' : 'Cho nghỉ', nhan: (n ? 'Cho vào lại: ' : 'Cho nghỉ: ') + tag(x), bv: n ? '#17804E' : '#B07AAA', bn: n ? '#17804E' : '#FFFFFF', bc: n ? '#FFFFFF' : '#4B1F45',
          bam: () => { if (n) { const note = this.vaoLai(x); this.setState({ nghi: this.state.nghi.filter((y) => y !== x), dsNote: note }); } else if (this.ke(x)) this.setState({ hoi: x, dsNote: '' }); else choNghi(x); } };
      }),
      dsTrong: !xep.length, dsDem: (ds.length - soNghi) + ' chơi' + (soNghi ? ', ' + soNghi + ' nghỉ' : '') + (soMat ? ', ' + soMat + ' mất kết nối' : ''),
      coMat: soMat > 0, soMat, dsNote: s.dsNote, coNote: !!s.dsNote, tim: s.tim, onTim: (e) => this.setState({ tim: e.target.value }),
      hoiList: s.hoi ? [s.hoi] : [], hoiTen: 'Cho ' + tag(s.hoi) + ' nghỉ nhé?', hoiNote: ke ? ke.text : '', hoiOk: () => choNghi(s.hoi), hoiThoi: () => this.setState({ hoi: '' })
    };
  }
  phu(x) {
    const { phase: ph, who, next, called } = this.state;
    return x === who && ['dau', 'doan'].includes(ph) ? 'đang trên sân khấu' : x === next && ph === 'doan' ? 'vừa được lắc ra' : x === next && ph === 'mo' ? 'sắp lên sân khấu' : called.includes(x) ? 'đã được gọi' : 'chưa được gọi';
  }
  ke(x) {
    const { phase: ph, who, next, called } = this.state, tag = (y) => this.short[y] || y;
    if (ph === 'doan' && x === who) return { text: tag(next) + ' sẽ lên sân khấu thay, bạn lắc tiếp người sau. ' + tag(who) + ' không bị ghi chưa nhớ.', moi: { phase: 'dau', who: next, next: '', called: called.concat(next) } };
    if (ph === 'doan' && x === next) return { text: 'Hộp quà sẽ gọi một bạn khác để ' + tag(who) + ' hô.', moi: { phase: 'dau', next: '' } };
    if (ph === 'dau' && x === who) return { text: 'Hộp quà sẽ gọi một bạn khác lên sân khấu.', moi: { phase: 'cho', who: '', called: called.filter((y) => y !== x) } };
    if (ph === 'mo' && x === next) return { text: 'Hộp quà sẽ gọi một bạn khác lên sân khấu.', moi: { phase: 'cho', who: '', next: '' } };
    return null;
  }
  raVe(x) { const k = this.ke(x); if (k) this.setState(k.moi); return (this.short[x] || x) + ' đã nghỉ, hộp quà không gọi bạn ấy nữa.'; }
  vaoLai(x) { if (this.state.phase === 'het' && !this.rest().length && !this.state.called.includes(x)) this.setState({ phase: 'cho', who: '', next: '' }); return (this.short[x] || x) + ' đã vào lại.'; }
  judge(ok) {
    const { who, next, called, missed } = this.state;
    this.setState({ phase: 'mo', ok, called: called.concat(next), missed: ok ? missed : missed.concat(who) });
  }
  renderVals() {
    const s = this.state, ph = s.phase, m = s.missed, short = DL.ngan, tag = (x) => short[x] || x;
    const who = s.who || '', next = s.next || '', nick = (DL.nick[next] || ""), end = ph === 'het', left = this.rest().length;
    return {
      hopMo: !!s.hop && s.hop !== 'nguoi', hopDung: s.hop === 'dung', hopDoi: s.hop === 'doi', hopXong: s.hop === 'xong',
      hopTen: s.hop === 'doi' ? 'Đổi sang trò nào?' : s.hop === 'xong' ? s.hopTen : 'Tạm dừng', hopNote: s.hop === 'doi' ? 'Trò này không tính điểm nên bỏ dở cũng không sao.' : s.hop === 'xong' ? s.hopNote : 'Màn hình lớn cũng đang dừng.',
      troKhac: [['Tôi Thấy', '#5CC6F8'], ['Tam Sao Thất Bản Giáng Sinh', '#FF8FA9'], ['Tâm Linh Tương Thông', '#62DDB6'], ['Ai Là Kẻ Giả Mạo', '#B58CF0']].filter((x) => x[0] !== 'Tôi Thấy').map(([ten, mau]) => ({ ten, mau, chon: () => this.setState({ hop: 'xong', hopTen: 'Đổi trò rồi!', hopNote: 'Màn hình lớn đang mở phòng chờ của trò ' + ten + '.' }) })),
      moDung: () => this.setState({ hop: 'dung' }), moDoi: () => this.setState({ hop: 'doi' }), dongHop: () => this.setState({ hop: '' }),
      ketThuc: () => { clearTimeout(this.wait); this.setState({ phase: 'het', hop: '' }); },
      dsMo: s.hop === 'nguoi', dsList: !s.hoi, dsHoi: !!s.hoi, moNguoi: () => this.setState({ hop: 'nguoi', hoi: '', tim: '', dsNote: '' }),
      ...this.danhSach(this.all),
      head: ph === 'ma' ? 'Dành cho chủ trò' : 'Tôi Thấy', inGame: ph !== 'ma', count: s.called.length + '/' + this.all.filter((x) => s.called.includes(x) || !s.nghi.includes(x)).length,
      isPin: ph === 'ma', pin: s.pin, pinNote: s.pinNote, pinType: s.seen ? 'text' : 'password', peekLabel: s.seen ? 'Ẩn' : 'Hiện', peek: () => this.setState({ seen: !s.seen }),
      onPin: (e) => this.setState({ pin: e.target.value, pinNote: '' }),
      enter: (e) => { if (e && e.preventDefault) e.preventDefault(); this.setState(!s.pin.trim() ? { pinNote: 'Bạn chưa nhập mã.' } : { phase: 'cho' }); },
      isIdle: ['cho', 'lac', 'dau', 'het'].includes(ph), hasBox: ph !== 'dau', hasWho: ph === 'dau', whoList: [who],
      boxAnim: ph === 'lac' ? 'lac .5s ease-in-out infinite' : 'none',
      idleTitle: ph === 'cho' ? (s.called.length ? 'Gọi bạn khác nhé!' : 'Sẵn sàng chưa nè?') : ph === 'lac' ? 'Đang lắc...' : end ? (left ? 'Dừng ở đây nhé!' : 'Đủ mặt cả nhà rồi!') : s.called.length > 1 ? tag(who) + ' lên sân khấu!' : tag(who) + ' mở màn!',
      idleNote: ph === 'cho' ? 'Bấm là hộp quà trên màn hình lớn lắc ngay.' : ph === 'lac' ? 'Nhìn lên màn hình lớn nhé.' : end ? (m.length ? 'Chưa nhớ: ' + m.map(tag).join(', ') : 'Cả nhà nhớ hết biệt danh!') : 'Lắc tiếp để chọn người cho ' + tag(who) + ' hô.',
      canShake: ph !== 'lac', shakeLabel: ph === 'cho' ? 'Lắc hộp quà' : end ? 'Chơi lại' : 'Lắc người tiếp theo',
      isAsk: ph === 'doan' || ph === 'mo', isGuess: ph === 'doan', isDone: ph === 'mo',
      who, whoTag: tag(who), nextTag: tag(next), nextList: [next], nick, nickSize: nick.length > 20 ? 30 : nick.length > 14 ? 36 : 42,
      state: ph === 'doan' ? 'đang hô' : s.ok ? 'đã hô đúng' : 'được đánh dấu chưa nhớ',
      line: ph === 'doan' ? '#FFC93C' : s.ok ? '#2FA56C' : '#FFB20F',
      nextLabel: left ? 'Lắc người tiếp theo' : 'Kết thúc',
      shake: () => this.shake(), right: () => this.judge(true), wrong: () => this.judge(false),
      redo: () => this.setState({ phase: 'doan', called: s.called.filter((x) => x !== s.next), missed: m.filter((x) => x !== s.who) })
    };
  }
};
GOC['DT-ChuTro-TS'] = class extends DCLogic {
  rutTu() { const a = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]; for (let i = 9; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  chiaVai(m, toi) {
    const h = m.map((name, i) => ({ name, i, n: 0, ve: 0, doan: 0, lv: false, ld: false, last: -9 }));
    let ra = null;
    for (let r = 0; r <= toi; r++) {
      const chon = h.slice().sort((a, b) => a.n - b.n || a.last - b.last || a.i - b.i).slice(0, Math.min(4, h.length));
      const ve = chon.slice().sort((a, b) => a.lv - b.lv || a.ve - b.ve || a.i - b.i)[0];
      const doan = chon.filter((x) => x !== ve).sort((a, b) => a.ld - b.ld || a.doan - b.doan || b.i - a.i)[0];
      const dien = chon.filter((x) => x !== ve && x !== doan);
      h.forEach((x) => { x.lv = x === ve; x.ld = x === doan; });
      chon.forEach((x) => { x.n++; x.last = r; }); ve.ve++; doan.doan++;
      ra = { ve: ve.name, dien: dien.length ? dien.map((x) => x.name) : [ve.name], doan: doan.name, nghi: h.filter((x) => !chon.includes(x)).map((x) => x.name), ghep: !dien.length };
    }
    return ra;
  }
  danhSach(ds) {
    const s = this.state, tag = (x) => (this.short || {})[x] || x;
    const flat = (x) => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase().trim();
    const nghi = (x) => s.nghi.includes(x), mat = (x) => s.mat.includes(x) && !nghi(x);
    const xep = ds.slice().sort((a, b) => s.mat.includes(b) - s.mat.includes(a) || a.localeCompare(b, 'vi')).filter((x) => flat(x).includes(flat(s.tim)));
    const choNghi = (x) => { const note = this.raVe(x); this.setState({ nghi: this.state.nghi.concat(x), hoi: '', dsNote: note }); };
    const soMat = ds.filter(mat).length, soNghi = ds.filter(nghi).length, ke = s.hoi ? this.ke(s.hoi) : null;
    return {
      dsRows: xep.map((x) => {
        const n = nghi(x), m = mat(x);
        return { name: x, ten: tag(x), phu: n ? 'Đang nghỉ' : m ? 'Mất kết nối, ' + this.phu(x) : this.phu(x).replace(/^./, (c) => c.toUpperCase()), mau: m ? '#B0123F' : '#7A4F74', nen: '#FFFFFF', vien: n ? '#D9C3D6' : m ? '#E0295A' : '#FFC93C', mo: n ? 0.45 : 1,
          nut: n ? 'Vào lại' : 'Cho nghỉ', nhan: (n ? 'Cho vào lại: ' : 'Cho nghỉ: ') + tag(x), bv: n ? '#17804E' : '#B07AAA', bn: n ? '#17804E' : '#FFFFFF', bc: n ? '#FFFFFF' : '#4B1F45',
          bam: () => { if (n) { const note = this.vaoLai(x); this.setState({ nghi: this.state.nghi.filter((y) => y !== x), dsNote: note }); } else if (this.ke(x)) this.setState({ hoi: x, dsNote: '' }); else choNghi(x); } };
      }),
      dsTrong: !xep.length, dsDem: (ds.length - soNghi) + ' chơi' + (soNghi ? ', ' + soNghi + ' nghỉ' : '') + (soMat ? ', ' + soMat + ' mất kết nối' : ''),
      coMat: soMat > 0, soMat, dsNote: s.dsNote, coNote: !!s.dsNote, tim: s.tim, onTim: (e) => this.setState({ tim: e.target.value }),
      hoiList: s.hoi ? [s.hoi] : [], hoiTen: 'Cho ' + tag(s.hoi) + ' nghỉ nhé?', hoiNote: ke ? ke.text : '', hoiOk: () => choNghi(s.hoi), hoiThoi: () => this.setState({ hoi: '' })
    };
  }
  tag(x) { return this.short[x] || x; }
  doiCua(x) { const c = this.state.chuyen[x]; return c === undefined ? this.ds.indexOf(x) % this.so : c; }
  conLai(i) { return this.ds.filter((x) => this.doiCua(x) === i && !this.state.nghi.includes(x)); }
  goc(i) { const R = this.chiaVai(this.ds.filter((_, k) => k % this.so === i), 0); return this.state.sua[i] || { ve: R.ve, dien1: R.dien[0], dien2: R.dien[1] || '', doan: R.doan, ghep: false }; }
  giu(m) { return ['ve'].concat(m.ghep ? [] : ['dien1', 'dien2'], 'doan').filter((k) => m[k]); }
  vaiCua(x) { const m = this.goc(this.doiCua(x)); return this.giu(m).find((k) => m[k] === x) || ''; }
  xong(i) { const s = this.state; return s.buoc === 'dien' && (s.them.includes(i) || (!s.tuMoi[i] && !this.gan()[i])); }
  gan() { return ['', 'Cây thông', 'Con nai', '', '', 'Cái nồi cơm']; }
  phu(x) {
    const i = this.doiCua(x), v = this.vaiCua(x), ve = this.state.buoc === 've', ten = this.defs[i][0];
    if (!v) return ten + ', chờ vòng sau';
    if (this.xong(i)) return ten + ', đã xong lượt';
    return ten + ', ' + (v === 've' ? (ve ? 'đang vẽ' : 'đã vẽ xong') : v === 'doan' ? (ve ? 'lát nữa đoán' : 'đang đoán') : ve ? 'lát nữa diễn' : 'đang diễn');
  }
  tinh(x) {
    const i = this.doiCua(x), ten = this.defs[i][0], m = { ...this.goc(i) }, v = this.vaiCua(x), con = this.conLai(i).filter((y) => y !== x), t = (y) => this.tag(y);
    if (con.length < 2) {
      const khac = this.defs.slice(0, this.so).map((_, k) => k).filter((k) => k !== i && this.conLai(k).length).sort((a, b) => this.conLai(a).length - this.conLai(b).length)[0], y = con[0];
      const het = { ve: '', dien1: '', dien2: '', doan: '', ghep: false };
      if (!y || khac === undefined) return { i, m: het, text: '' };
      return { i, m: het, sang: [y, khac], text: 'Đội ' + ten + ' chỉ còn ' + t(y) + ', nên ' + t(y) + ' sẽ sang đội ' + this.defs[khac][0] + ' từ vòng sau.' };
    }
    if (!v) return { i, m: null, text: '' };
    if (this.xong(i)) { m[v] = ''; return { i, m, text: '' }; }
    const giu = this.giu(m).map((k) => m[k]), cho = con.filter((y) => !giu.includes(y))[0], ve = this.state.buoc === 've', dien = m.ghep ? [] : [m.dien1, m.dien2].filter((y) => y && y !== x);
    const lai = (text, tuMoi) => ({ i, m, tuMoi, text });
    const xepLai = () => { m.ve = con[0]; m.doan = con[con.length - 1]; m.dien1 = con.length > 2 ? con[1] : ''; m.dien2 = con.length > 3 ? con[2] : ''; m.ghep = con.length < 3; return lai('Đội ' + ten + ' chia vai lại, nhận từ khóa mới và làm lại lượt.', true); };
    if (v === 've') {
      if (!ve && !m.ghep && dien.length) { m.ve = ''; return lai('Tranh đã vẽ xong nên đội ' + ten + ' vẫn chơi tiếp.'); }
      if (cho) { m.ve = cho; return lai(ve ? t(cho) + ' đang chờ vòng sau, sẽ vào vẽ thay.' : t(cho) + ' sẽ vào diễn thay.'); }
      if (!ve || !dien.length) return xepLai();
      if (dien.length > 1) { m.ve = dien[0]; m.dien1 = dien[1]; m.dien2 = ''; return lai(t(dien[0]) + ' sẽ chuyển sang vẽ, ' + t(dien[1]) + ' diễn một mình.'); }
      m.ve = dien[0]; m.dien1 = m.dien2 = ''; m.ghep = true; return lai(t(dien[0]) + ' sẽ vừa vẽ vừa diễn.');
    }
    if (v !== 'doan') {
      if (dien.length) { m.dien1 = dien[0]; m.dien2 = ''; return lai(t(dien[0]) + ' sẽ diễn một mình.'); }
      if (m.ve) { m.dien1 = m.dien2 = ''; m.ghep = true; return lai(ve ? t(m.ve) + ' sẽ vừa vẽ vừa diễn.' : t(m.ve) + ' sẽ diễn thay.'); }
      if (cho) { m.dien1 = cho; m.dien2 = ''; return lai(t(cho) + ' sẽ vào diễn thay.'); }
      return xepLai();
    }
    if (cho) { m.doan = cho; return lai(t(cho) + (ve ? ' đang chờ vòng sau, sẽ vào đoán thay.' : ' sẽ vào đoán thay.')); }
    if (!dien.length || !m.ve) return xepLai();
    const d = dien[dien.length - 1]; m.doan = d;
    if (dien.length > 1) { m.dien1 = dien[0]; m.dien2 = ''; } else { m.dien1 = m.dien2 = ''; m.ghep = true; }
    return ve ? lai(t(d) + ' sẽ chuyển sang đoán' + (m.ghep ? ', ' + t(m.ve) + ' vừa vẽ vừa diễn.' : '.')) : lai('Cả đội đã xem tranh, nên đội ' + ten + ' nhận từ khóa mới và làm lại lượt. ' + t(d) + ' sẽ đoán.', true);
  }
  ke(x) { const k = this.tinh(x); return k.text ? k : null; }
  raVe(x) {
    const k = this.tinh(x), s = this.state;
    this.setState({ luu: false, sua: k.m ? { ...s.sua, [k.i]: k.m } : s.sua, chuyen: k.sang ? { ...s.chuyen, [k.sang[0]]: k.sang[1] } : s.chuyen,
      tuMoi: k.tuMoi ? { ...s.tuMoi, [k.i]: this.so + s.dungThem % (10 - this.so) } : s.tuMoi, dungThem: s.dungThem + (k.tuMoi ? 1 : 0) });
    return this.tag(x) + ' đã nghỉ. ' + (k.text || 'Đội ' + this.defs[k.i][0] + ' giữ nguyên điểm.');
  }
  vaoLai(x) {
    let i = this.doiCua(x);
    if (!this.conLai(i).length) { i = this.defs.slice(0, this.so).map((_, k) => k).filter((k) => this.conLai(k).length).sort((a, b) => this.conLai(a).length - this.conLai(b).length)[0]; if (i === undefined) i = this.doiCua(x); else this.setState({ chuyen: { ...this.state.chuyen, [x]: i } }); }
    return this.tag(x) + ' vào lại đội ' + this.defs[i][0] + ', chơi từ vòng sau.';
  }
  renderVals() {
    const s = this.state, cham = s.tab === 'cham', i = s.doi, m = this.goc(i), ve = s.buoc === 've', ban = this.conLai(i);
    const luu = (moi) => this.setState({ sua: { ...s.sua, [i]: moi }, luu: false });
    // đổi người thì hai bạn tráo vai cho nhau, không ai giữ hai vai
    const doi = (k) => (e) => { const x = e.target.value, n = { ...m }, cu = n[k]; for (const q of ['ve', 'dien1', 'dien2', 'doan']) if (n[q] === x) n[q] = cu; n[k] = x; luu(n); };
    const mau = { ve: ['Vẽ', '#E0295A', '#FFFFFF'], dien1: ['Diễn', '#FFC93C', '#4B1F45'], dien2: ['Diễn', '#FFC93C', '#4B1F45'], doan: ['Đoán', '#1C9159', '#FFFFFF'] };
    const vai = this.giu(m).map((k) => ({ vai: mau[k][0], mau: mau[k][1], chu: mau[k][2], name: m[k], doi: doi(k) }));
    const gan = this.gan(), tan = (k) => !this.conLai(k).length;
    return {
      hopMo: !!s.hop && s.hop !== 'nguoi', hopDung: s.hop === 'dung', hopDoi: s.hop === 'doi', hopXong: s.hop === 'xong',
      hopTen: s.hop === 'doi' ? 'Đổi sang trò nào?' : s.hop === 'xong' ? s.hopTen : 'Tạm dừng', hopNote: s.hop === 'doi' ? 'Trò mới tính điểm từ đầu.' : s.hop === 'xong' ? s.hopNote : 'Màn hình lớn cũng đang dừng.',
      troKhac: [['Tôi Thấy', '#5CC6F8'], ['Tam Sao Thất Bản Giáng Sinh', '#FF8FA9'], ['Tâm Linh Tương Thông', '#62DDB6'], ['Ai Là Kẻ Giả Mạo', '#B58CF0']].filter((x) => x[0] !== 'Tam Sao Thất Bản Giáng Sinh').map(([ten, mau]) => ({ ten, mau, chon: () => this.setState({ hop: 'xong', hopTen: 'Đổi trò rồi!', hopNote: 'Màn hình lớn đang mở phòng chờ của trò ' + ten + '.' }) })),
      moDung: () => this.setState({ hop: 'dung' }), moDoi: () => this.setState({ hop: 'doi' }), dongHop: () => this.setState({ hop: '' }),
      ketThuc: () => this.setState({ hop: 'xong', hopTen: 'Đã kết thúc trò', hopNote: 'Màn hình lớn đang hiện màn chốt điểm.' }),
      dsMo: s.hop === 'nguoi', dsList: !s.hoi, dsHoi: !!s.hoi, moNguoi: () => this.setState({ hop: 'nguoi', hoi: '', tim: '', dsNote: '' }),
      ...this.danhSach(this.ds),
      giay: ve ? '16 giây' : '27 giây',
      isCham: cham, isDoi: !cham, moCham: () => this.setState({ tab: 'cham' }), moVai: () => this.setState({ tab: 'vai' }),
      bgA: cham ? '#4B1F45' : '#FFFFFF', fgA: cham ? '#FFFFFF' : '#4B1F45', bgB: cham ? '#FFFFFF' : '#4B1F45', fgB: cham ? '#4B1F45' : '#FFFFFF',
      doi: this.defs.slice(0, this.so).map(([name, bg], k) => {
        const d = this.xong(k), tu = this.tuDoi(k), het = tan(k);
        return { name, bg, tu, doan: het ? 'Đội này đã nghỉ' : d ? this.xongChu(k) : ve ? (s.phase === 'vai' ? 'Sắp vẽ' : s.gui[k] ? 'Vẽ xong rồi' : 'Đang vẽ') : this.dangGi(k), mau: het || (ve && !d) ? '#7A4F74' : d ? '#17804E' : '#B0123F', cho: s.phase === 'choi' && s.step === 2 && !d && !het, dung: () => this.setState({ them: s.them.concat(k) }) };
      }),
      tenDoi: this.defs.slice(0, this.so).map((x) => x[0]), chonDoi: this.defs[i][0], onDoi: (e) => this.setState({ doi: Math.max(0, this.defs.findIndex((x) => x[0] === e.target.value)), luu: false }),
      vai, ban, ghep: m.ghep,
      doiGhep: () => { if (!m.ghep) { if (m.ve) luu({ ...m, ghep: true }); return; } const d = [m.dien1, m.dien2].filter((x) => ban.includes(x) && x !== m.ve && x !== m.doan), c = d[0] || ban.find((x) => x !== m.ve && x !== m.doan); if (c) luu({ ...m, ghep: false, dien1: c, dien2: d[1] || '' }); },
      ghi: s.luu ? 'Đã đổi. Máy của các bạn đó báo vai mới ngay.' : ban.length < 3 ? 'Đội còn 2 người nên Vẽ kiêm Diễn.' : 'Chọn tên khác là hai bạn tráo vai.',
      nut: cham ? (ve ? 'Sang phần xem tranh' : 'Mở tranh') : 'Lưu vai mới', chinh: () => { if (!cham) this.setState({ luu: true }); else if (ve) this.setState({ buoc: 'dien' }); }
    };
  }
};
GOC['DT-ChuTro-TL'] = class extends DCLogic {
  tag(x) { return this.short[x] || x; }
  loi(r, k) { return 'Tạo dáng ' + this.tu[r].tu[k]; }
  tuCua(r, t, i) { return this.loi(r, (t * 5 + i) % 40); }
  chiaSan(ds, r) {
    const co = ds.filter((m) => m.length > 1).map((m) => m.length), k = co.length ? Math.min(6, ...co) : 0;
    return ds.map((m) => {
      if (m.length < 2) return { ra: [], duBi: m.slice() };
      const d = m.length - k, bi = []; for (let j = 0; j < d; j++) bi.push(m[(((m.length - 1 - r * d - j) % m.length) + m.length) % m.length]);
      return { ra: m.filter((x) => !bi.includes(x)), duBi: bi };
    });
  }
  danhSach(ds) {
    const s = this.state, tag = (x) => (this.short || {})[x] || x;
    const flat = (x) => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase().trim();
    const nghi = (x) => s.nghi.includes(x), mat = (x) => s.mat.includes(x) && !nghi(x);
    const xep = ds.slice().sort((a, b) => s.mat.includes(b) - s.mat.includes(a) || a.localeCompare(b, 'vi')).filter((x) => flat(x).includes(flat(s.tim)));
    const choNghi = (x) => { const note = this.raVe(x); this.setState({ nghi: this.state.nghi.concat(x), hoi: '', dsNote: note }); };
    const soMat = ds.filter(mat).length, soNghi = ds.filter(nghi).length, ke = s.hoi ? this.ke(s.hoi) : null;
    return {
      dsRows: xep.map((x) => {
        const n = nghi(x), m = mat(x);
        return { name: x, ten: tag(x), phu: n ? 'Đang nghỉ' : m ? 'Mất kết nối, ' + this.phu(x) : this.phu(x).replace(/^./, (c) => c.toUpperCase()), mau: m ? '#B0123F' : '#7A4F74', nen: '#FFFFFF', vien: n ? '#D9C3D6' : m ? '#E0295A' : '#FFC93C', mo: n ? 0.45 : 1,
          nut: n ? 'Vào lại' : 'Cho nghỉ', nhan: (n ? 'Cho vào lại: ' : 'Cho nghỉ: ') + tag(x), bv: n ? '#17804E' : '#B07AAA', bn: n ? '#17804E' : '#FFFFFF', bc: n ? '#FFFFFF' : '#4B1F45',
          bam: () => { if (n) { const note = this.vaoLai(x); this.setState({ nghi: this.state.nghi.filter((y) => y !== x), dsNote: note }); } else if (this.ke(x)) this.setState({ hoi: x, dsNote: '' }); else choNghi(x); } };
      }),
      dsTrong: !xep.length, dsDem: (ds.length - soNghi) + ' chơi' + (soNghi ? ', ' + soNghi + ' nghỉ' : '') + (soMat ? ', ' + soMat + ' mất kết nối' : ''),
      coMat: soMat > 0, soMat, dsNote: s.dsNote, coNote: !!s.dsNote, tim: s.tim, onTim: (e) => this.setState({ tim: e.target.value }),
      hoiList: s.hoi ? [s.hoi] : [], hoiTen: 'Cho ' + tag(s.hoi) + ' nghỉ nhé?', hoiNote: ke ? ke.text : '', hoiOk: () => choNghi(s.hoi), hoiThoi: () => this.setState({ hoi: '' })
    };
  }
  doiCua(x) { const c = this.state.chuyen[x]; return c === undefined ? this.ds.indexOf(x) % this.so : c; }
  conLai(t) { return this.ds.filter((x) => this.doiCua(x) === t && !this.state.nghi.includes(x)); }
  xepSan(r) { return this.chiaSan(this.defs.slice(0, this.so).map((_, t) => this.conLai(t)), r).map((x) => x.ra); }
  con(t) { const s = this.state; return s.ra[t].filter((x) => !(s.loai[t] || []).includes(x)); }
  he() { return this.state.r === 1 ? 2 : 1; }
  tuNay() { const s = this.state, k = s.thay[s.r + '-' + s.t + '-' + s.i]; return k === undefined ? this.tuCua(s.r, s.t, s.i) : this.loi(s.r, k); }
  doiSau(t) { for (let k = t; k < this.so; k++) if (this.state.ra[k].length > 1) return k; return -1; }
  raTu() { this.setState({ phase: 'dem', dem: 3, danh: [], kq: '' }); this.demLui(); }
  demLui() { clearTimeout(this.wait); this.wait = setTimeout(() => { const v = this.state.dem - 1; if (v > 0) { this.setState({ dem: v }); this.demLui(); } else this.setState({ phase: 'cham' }); }, 1000); }
  cham(hoa) {
    const s = this.state, t = s.t, out = hoa ? [] : s.danh, kq = hoa ? 'hoa' : out.length ? 'loai' : 'dong';
    this.setState({ phase: 'kq', kq, danh: out, loai: out.length ? { ...s.loai, [t]: (s.loai[t] || []).concat(out) } : s.loai, dl: kq === 'dong' ? { ...s.dl, [t]: (s.dl[t] || 0) + 1 } : s.dl });
  }
  sua() {
    const s = this.state, t = s.t;
    this.setState({ phase: 'cham', kq: '', loai: { ...s.loai, [t]: (s.loai[t] || []).filter((x) => !s.danh.includes(x)) }, dl: s.kq === 'dong' ? { ...s.dl, [t]: s.dl[t] - 1 } : s.dl });
  }
  diemHiep(t) { const c = this.con(t).length; return ((this.state.dl[t] || 0) * 20 + (c > 1 ? c * 10 : 0)) * this.he(); }
  tiep() {
    const s = this.state;
    if (s.phase === 'hiep') {
      if (s.r === 1) { this.setState({ hop: 'xong', hopTen: 'Đã kết thúc trò', hopNote: 'Màn hình lớn đang hiện màn chốt điểm.' }); return; }
      const goc = {}; for (let t = 0; t < this.so; t++) goc[t] = (s.goc[t] || 0) + this.diemHiep(t);
      this.setState({ r: s.r + 1, ra: this.xepSan(s.r + 1), loai: {}, dl: {}, goc, i: 0, danh: [], kq: '' });
      const d = this.doiSau(0); this.setState(d < 0 ? { phase: 'hiep' } : { phase: 'san', t: d }); return;
    }
    if (s.i < 4 && this.con(s.t).length > 1) { this.setState({ phase: 'san', i: s.i + 1, danh: [], kq: '' }); return; }
    const d = this.doiSau(s.t + 1); this.setState(d < 0 ? { phase: 'hiep', danh: [] } : { phase: 'san', t: d, i: 0, danh: [], kq: '' });
  }
  duBi(t) { const s = this.state; return this.conLai(t).filter((x) => !s.ra[t].includes(x) && !(s.loai[t] || []).includes(x)); }
  phu(x) {
    const s = this.state, t = this.doiCua(x), ten = this.defs[t][0];
    if ((s.loai[t] || []).includes(x)) return ten + ', bị loại hiệp này';
    return ten + (s.ra[t].includes(x) ? (s.phase !== 'hiep' && t === s.t ? ', đang trên sân khấu' : ', ra sân hiệp này') : ', dự bị');
  }
  tinh(x) {
    const s = this.state, t = this.doiCua(x), ten = this.defs[t][0], con = this.conLai(t).filter((y) => y !== x);
    if (con.length === 1) {
      const z = this.defs.slice(0, this.so).map((_, k) => k).filter((k) => k !== t && this.conLai(k).length).sort((a, b) => this.conLai(a).length - this.conLai(b).length)[0];
      if (z !== undefined) return { t, bo: true, sang: [con[0], z], text: 'Đội ' + ten + ' chỉ còn ' + this.tag(con[0]) + ', nên ' + this.tag(con[0]) + ' sẽ sang đội ' + this.defs[z][0] + ' từ hiệp sau.' };
    }
    if (!s.ra[t].includes(x) || (s.loai[t] || []).includes(x) || s.phase === 'hiep' || t < s.t) return { t, text: '' };
    const y = this.duBi(t).filter((q) => q !== x)[0], c = this.con(t).length - 1;
    if (y) return { t, vao: y, text: this.tag(y) + ' đang dự bị, sẽ vào thay.' };
    return { t, text: c > 1 ? 'Đội ' + ten + ' không còn dự bị, chơi tiếp với ' + c + ' người.' : 'Đội ' + ten + ' còn 1 người nên dừng hiệp này.' };
  }
  ke(x) { const k = this.tinh(x); return k.text ? k : null; }
  raVe(x) {
    const s = this.state, k = this.tinh(x), ra = s.ra.map((m) => m.slice()), L = (s.loai[k.t] || []).filter((y) => y !== x), j = ra[k.t].indexOf(x);
    if (k.bo) ra[k.t] = []; else if (j >= 0) ra[k.t].splice(j, 1, ...(k.vao ? [k.vao] : []));
    const moi = { ra, loai: { ...s.loai, [k.t]: k.bo ? [] : L }, danh: s.danh.filter((y) => y !== x), chuyen: k.sang ? { ...s.chuyen, [k.sang[0]]: k.sang[1] } : s.chuyen };
    if (k.t === s.t && s.phase !== 'hiep' && ra[k.t].filter((y) => !L.includes(y)).length < 2) { clearTimeout(this.wait); Object.assign(moi, { phase: 'kq', kq: 'dung', danh: [] }); }
    this.setState(moi);
    return this.tag(x) + ' đã nghỉ. ' + (k.text || 'Đội ' + this.defs[k.t][0] + ' giữ nguyên điểm.');
  }
  vaoLai(x) {
    let t = this.doiCua(x);
    if (!this.conLai(t).length) { const z = this.defs.slice(0, this.so).map((_, k) => k).filter((k) => this.conLai(k).length).sort((a, b) => this.conLai(a).length - this.conLai(b).length)[0]; if (z !== undefined) { t = z; this.setState({ chuyen: { ...this.state.chuyen, [x]: z } }); } }
    return this.tag(x) + ' vào lại đội ' + this.defs[t][0] + ', chơi từ hiệp sau.';
  }
  renderVals() {
    const s = this.state, ph = s.phase, t = s.t, doi = this.defs[t][0], tu = this.tuNay(), con = this.con(t), L = s.loai[t] || [], he = this.he(), n = s.danh.length, tag = (x) => this.tag(x);
    const het = con.length < 2, sauDoi = this.doiSau(t + 1), cuoi = s.i >= 4 || het, ra = s.ra[t], ten = s.danh.map(tag).join(', '), hiep = ph === 'hiep';
    const bang = this.defs.slice(0, this.so).map(([name, bg], k) => { const c = this.con(k).length, d = s.dl[k] || 0; return { name, bg, ct: 'Đồng lòng ' + d + ' lần, ' + (c > 1 ? 'còn ' + c + ' người' : 'bị loại'), diem: '+' + this.diemHiep(k) }; });
    const conTu = this.so * 5 + s.dung < 40;
    return {
      hopMo: !!s.hop && s.hop !== 'nguoi', hopDung: s.hop === 'dung', hopDoi: s.hop === 'doi', hopXong: s.hop === 'xong',
      hopTen: s.hop === 'doi' ? 'Đổi sang trò nào?' : s.hop === 'xong' ? s.hopTen : 'Tạm dừng', hopNote: s.hop === 'doi' ? 'Trò mới tính điểm từ đầu.' : s.hop === 'xong' ? s.hopNote : 'Màn hình lớn cũng đang dừng.',
      troKhac: [['Tôi Thấy', '#5CC6F8'], ['Tam Sao Thất Bản Giáng Sinh', '#FF8FA9'], ['Tâm Linh Tương Thông', '#62DDB6'], ['Ai Là Kẻ Giả Mạo', '#B58CF0']].filter((x) => x[0] !== 'Tâm Linh Tương Thông').map(([ten, mau]) => ({ ten, mau, chon: () => this.setState({ hop: 'xong', hopTen: 'Đổi trò rồi!', hopNote: 'Màn hình lớn đang mở phòng chờ của trò ' + ten + '.' }) })),
      moDung: () => this.setState({ hop: 'dung' }), moDoi: () => this.setState({ hop: 'doi' }), dongHop: () => this.setState({ hop: '' }),
      ketThuc: () => this.setState({ hop: 'xong', hopTen: 'Đã kết thúc trò', hopNote: 'Màn hình lớn đang hiện màn chốt điểm.' }),
      dsMo: s.hop === 'nguoi', dsList: !s.hoi, dsHoi: !!s.hoi, moNguoi: () => this.setState({ hop: 'nguoi', hoi: '', tim: '', dsNote: '' }),
      ...this.danhSach(this.ds),
      hiep: s.r + 1, goc: hiep ? '' : 'Lượt ' + (s.i + 1) + '/5', thu: s.i + 1, doi, tu, tuFs: tu.length > 20 ? 34 : tu.length > 12 ? 40 : 50,
      isSan: ph === 'san', isDem: ph === 'dem', isCham: ph === 'cham', isKq: ph === 'kq', isHiep: hiep, dem: s.dem,
      tenRa: con.map(tag).join(', '), raTu: () => this.raTu(),
      doiTu: () => { if (conTu) this.setState({ dung: s.dung + 1, thay: { ...s.thay, [s.r + '-' + s.t + '-' + s.i]: this.so * 5 + s.dung } }); else { const k = Math.floor(Math.random() * 40); this.setState({ thay: { ...s.thay, [s.r + '-' + s.t + '-' + s.i]: k } }); } },
      cot: ra.length > 4 ? 3 : 2, nw: ra.length > 4 ? 78 : 100,
      nguoi: ra.map((x) => { const l = L.includes(x), c = s.danh.includes(x); return { name: x, tag: tag(x), khoa: l, chon: c, mo: l ? 0.35 : 1, vien: c ? '#E0295A' : l ? '#EADDEB' : '#FFFFFF', nen: c ? '#FFDCE6' : l ? '#F7EEF6' : '#FFFFFF', tt: l ? 'Đã bị loại' : c ? 'Loại' : 'Giống nhau', mau: c ? '#B0123F' : l ? '#7A4F74' : '#17804E',
        bam: () => { if (!l) this.setState({ danh: c ? s.danh.filter((y) => y !== x) : s.danh.concat(x) }); } }; }),
      xong: () => this.cham(false), hoa: () => this.cham(true), xLabel: n ? 'Chấm xong, loại ' + n + ' người' : 'Cả đội giống nhau!', xBg: n ? '#D4214F' : '#1C8A55', xSh: n ? '#860F33' : '#0A4A2B',
      anhKq: s.kq === 'loai' && n ? s.danh : con.length ? con : ra, kw: (s.kq === 'loai' && n ? n : Math.max(1, con.length)) > 2 ? 88 : 140, kMau: s.kq === 'dong' ? '#17804E' : s.kq === 'loai' ? '#C21E50' : '#4B1F45',
      kTo: s.kq === 'dong' ? 'Đồng lòng! +' + 20 * he : s.kq === 'hoa' ? 'Chia đều, không ai bị loại' : s.kq === 'loai' && n ? ten + ' bị loại' : 'Đội ' + doi + ' dừng ở đây',
      kNho: het ? 'Đội ' + doi + ' không đủ 2 người, hẹn hiệp sau.' : s.kq === 'dong' ? 'Màn hình lớn đang chúc mừng đội ' + doi + '.' : s.kq === 'hoa' ? 'Đội không có điểm lượt này.' : 'Đội ' + doi + ' còn ' + con.length + ' người chơi tiếp.',
      suaDuoc: s.kq !== 'dung', sua: () => this.sua(), tiep: () => this.tiep(), bang,
      tiepLabel: hiep ? (s.r === 1 ? 'Chốt điểm' : 'Sang hiệp ' + (s.r + 2)) : !cuoi ? 'Từ khóa tiếp theo' : sauDoi >= 0 ? 'Mời đội ' + this.defs[sauDoi][0] + ' lên' : 'Xem điểm hiệp ' + (s.r + 1), tiepFs: 23,
      hTo: s.r === 1 ? 'Hết trò rồi!' : 'Hết hiệp ' + (s.r + 1) + '!', hNho: s.r === 1 ? 'Hiệp 2 đã nhân đôi điểm.' : 'Sang hiệp mới, ai bị loại cũng chơi lại.'
    };
  }
};
GOC['DT-ChuTro-GM'] = class extends DCLogic {
  tag(x) { return this.short[x] || x; }
  xao(a) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)), x = b[i]; b[i] = b[j]; b[j] = x; } return b; }
  nen(n) { const t = Math.max(1, Math.round(n / 6)), w = t > 1 ? 1 : 0; return { gia: t - w, trang: w }; }
  chiaVai(ds, gia, trang) { const x = this.xao(ds), v = {}; ds.forEach((d) => { v[d] = 'dan'; }); x.slice(0, gia).forEach((d) => { v[d] = 'gia'; }); x.slice(gia, gia + trang).forEach((d) => { v[d] = 'trang'; }); return v; }
  gian() { const s = this.state; return s.con.filter((x) => (s.vai[x] || 'dan') !== 'dan').length; }
  soLoai() { return this.state.con.length > 4 ? 2 : 1; }
  vongMoi() {
    const s = this.state, t = this.xao(s.con), a = t.findIndex((x) => s.vai[x] !== 'trang');
    // giấy trắng không bao giờ phải gợi ý đầu tiên
    if (a > 0) { const x = t[0]; t[0] = t[a]; t[a] = x; }
    this.setState({ ph: 'noi', thu: t, k: 0, vong: s.vong + 1, ung: null, cho: [], phieu: {}, moi: [], pham: false, giay: 15, xn: false }); this.chay();
  }
  noiTiep() { const s = this.state; this.setState(s.k < s.thu.length - 1 ? { k: s.k + 1, giay: 15, xn: false } : { ph: 'bau', phieu: {}, giay: 20, xn: false }); this.chay(); }
  chot(phieu) {
    const s = this.state, ung = s.ung || s.con, cho = s.cho.slice(); let cung = this.soLoai() - cho.length, hoa = [];
    const muc = [...new Set(ung.map((x) => phieu[x] || 0).filter((v) => v > 0))].sort((a, b) => b - a);
    for (const m of muc) { if (cung <= 0) break; const g = ung.filter((x) => phieu[x] === m); if (g.length <= cung) { cho.push(...g); cung -= g.length; } else { hoa = g; break; } }
    if (hoa.length && !s.ung) { this.dung(); this.setState({ ph: 'hoa', ung: hoa, cho, phieu }); return; }
    this.loaiRa(cho, phieu, false);
  }
  goiThem() { this.setState({ ph: 'noi', thu: this.state.ung.slice(), k: 0, giay: 15, xn: false }); this.chay(); }
  loaiRa(xs, phieu, pham) {
    const s = this.state; this.dung();
    this.setState({ ph: 'kq', moi: xs, phieu, pham, con: s.con.filter((x) => !xs.includes(x)), loai: s.loai.concat(xs), doan: xs.filter((x) => s.vai[x] === 'trang'), xn: false });
  }
  tiep() { if (this.state.doan.length) { this.setState({ ph: 'doan', giay: 20 }); this.chay(); } else this.xet(); }
  ketDoan(ok) {
    this.dung();
    if (ok) { this.ketVan('gia', this.state.doan[0]); return; }
    this.setState({ doan: this.state.doan.slice(1) }); this.tiep();
  }
  duoc(x, thang) { const dan = (this.state.vai[x] || 'dan') === 'dan'; return thang === 'dan' ? (dan ? 20 : 0) : dan ? 0 : 50; }
  ketVan(thang, lat) { this.dung(); const s = this.state, diem = { ...s.diem }; s.tat.forEach((x) => { diem[x] = (diem[x] || 0) + this.duoc(x, thang); }); this.setState({ ph: 'het', thang, lat, diem, van: s.van + 1 }); }
  xet() {
    const s = this.state;
    if (!this.gian()) { this.ketVan('dan', ''); return; }
    if (s.con.length <= 2) { this.ketVan('gia', ''); return; }
    if (!s.pham) { this.vongMoi(); return; }
    // loại vì nói thẳng từ khóa thì chơi tiếp vòng đang dở
    const x = s.moi[0], i = s.thu.indexOf(x), thu = s.thu.filter((y) => y !== x), ung = s.ung && s.ung.filter((y) => y !== x), k = i >= 0 && i < s.k ? s.k - 1 : s.k;
    this.setState({ thu, ung, k, pham: false, moi: [] });
    if (ung && ung.length < 2) { this.loaiRa(s.cho, s.phieu, false); return; }
    this.setState(k < thu.length ? { ph: 'noi', giay: 15 } : { ph: 'bau', phieu: {}, giay: 20 }); this.chay();
  }
  gieo() { const s = this.state, p = {}; s.con.forEach((v) => { const c = []; (s.ung || s.con).forEach((x) => { if (x !== v) { c.push(x); if (s.vai[x] !== 'dan') c.push(x); } }); if (c.length) { const x = c[Math.floor(Math.random() * c.length)]; p[x] = (p[x] || 0) + 1; } }); return p; }
  dung() { clearTimeout(this.wait); }
  chay() {
    this.dung(); if (!['noi', 'bau', 'doan'].includes(this.state.ph)) return;
    this.wait = setTimeout(() => {
      const s = this.state, g = s.giay - 1; if (g < 0) return; this.setState({ giay: g });
      if (g === 0 && s.ph === 'bau') { this.chot(this.gieo()); return; }
      if (g === 0 && s.ph === 'doan') { this.ketDoan(false); return; }
      this.chay();
    }, 1000);
  }
  danhSach(ds) {
    const s = this.state, tag = (x) => (this.short || {})[x] || x;
    const flat = (x) => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase().trim();
    const nghi = (x) => s.nghi.includes(x), mat = (x) => s.mat.includes(x) && !nghi(x);
    const xep = ds.slice().sort((a, b) => s.mat.includes(b) - s.mat.includes(a) || a.localeCompare(b, 'vi')).filter((x) => flat(x).includes(flat(s.tim)));
    const choNghi = (x) => { const note = this.raVe(x); this.setState({ nghi: this.state.nghi.concat(x), hoi: '', dsNote: note }); };
    const soMat = ds.filter(mat).length, soNghi = ds.filter(nghi).length, ke = s.hoi ? this.ke(s.hoi) : null;
    return {
      dsRows: xep.map((x) => {
        const n = nghi(x), m = mat(x);
        return { name: x, ten: tag(x), phu: n ? 'Đang nghỉ' : m ? 'Mất kết nối, ' + this.phu(x) : this.phu(x).replace(/^./, (c) => c.toUpperCase()), mau: m ? '#B0123F' : '#7A4F74', nen: '#FFFFFF', vien: n ? '#D9C3D6' : m ? '#E0295A' : '#FFC93C', mo: n ? 0.45 : 1,
          nut: n ? 'Vào lại' : 'Cho nghỉ', nhan: (n ? 'Cho vào lại: ' : 'Cho nghỉ: ') + tag(x), bv: n ? '#17804E' : '#B07AAA', bn: n ? '#17804E' : '#FFFFFF', bc: n ? '#FFFFFF' : '#4B1F45',
          bam: () => { if (n) { const note = this.vaoLai(x); this.setState({ nghi: this.state.nghi.filter((y) => y !== x), dsNote: note }); } else if (this.ke(x)) this.setState({ hoi: x, dsNote: '' }); else choNghi(x); } };
      }),
      dsTrong: !xep.length, dsDem: (ds.length - soNghi) + ' chơi' + (soNghi ? ', ' + soNghi + ' nghỉ' : '') + (soMat ? ', ' + soMat + ' mất kết nối' : ''),
      coMat: soMat > 0, soMat, dsNote: s.dsNote, coNote: !!s.dsNote, tim: s.tim, onTim: (e) => this.setState({ tim: e.target.value }),
      hoiList: s.hoi ? [s.hoi] : [], hoiTen: 'Cho ' + tag(s.hoi) + ' nghỉ nhé?', hoiNote: ke ? ke.text : '', hoiOk: () => choNghi(s.hoi), hoiThoi: () => this.setState({ hoi: '' })
    };
  }
  dsChoi() { return this.ds.filter((x) => !this.state.nghi.includes(x)); }
  toiDa() { return Math.max(1, Math.floor((this.dsChoi().length - 1) / 2)); }
  dat(k, d) { const s = this.state, v = Math.max(0, s[k] + d), kia = k === 'soGia' ? s.soTrang : s.soGia; if (v + kia < 1 || (d > 0 && v + kia > this.toiDa())) return; this.setState({ [k]: v }); }
  phat() { const s = this.state, ds = this.dsChoi(); let g = s.soGia, w = s.soTrang; while (g + w > this.toiDa()) { if (w > 0) w--; else g--; } this.setState({ ph: 'phat', con: ds, tat: ds, vai: this.chiaVai(ds, g, w), soGia: g, soTrang: w, vong: 0, loai: [], moi: [], doan: [], thang: '', lat: '', pham: false, ung: null, cho: [], phieu: {}, tab: 'choi' }); }
  phu(x) { const s = this.state; if (s.ph === 'cai') return 'sẵn sàng chơi'; if (!s.tat.includes(x)) return 'chờ ván sau'; return !s.con.includes(x) ? 'đã bị loại' : s.ph === 'noi' && s.thu[s.k] === x ? 'đang gợi ý' : 'còn trên bàn'; }
  ke(x) {
    const s = this.state; if (['cai', 'het'].includes(s.ph) || !s.con.includes(x)) return null;
    const v = s.vai[x], g = this.gian() - (v !== 'dan' ? 1 : 0), c = s.con.length - 1, t = this.tag(x);
    return { text: (v === 'dan' ? t + ' là dân thường. ' : t + ' là ' + this.loaiVai[v][0].toLowerCase() + '. ') + (!g ? 'Nghỉ bây giờ thì hết kẻ giả mạo, dân thường thắng.' : c <= 2 ? 'Trên bàn chỉ còn 2 người, phe giả mạo thắng.' : 'Còn ' + c + ' người chơi tiếp.') };
  }
  raVe(x) {
    const s = this.state, t = this.tag(x) + ' đã nghỉ.'; if (s.ph === 'cai' || s.ph === 'het' || !s.con.includes(x)) return t;
    const con = s.con.filter((y) => y !== x), i = s.thu.indexOf(x), thu = s.thu.filter((y) => y !== x), k = i >= 0 && i < s.k ? s.k - 1 : s.k, ung = s.ung && s.ung.filter((y) => y !== x), phieu = { ...s.phieu }; delete phieu[x];
    this.setState({ con, thu, k, ung, phieu, cho: s.cho.filter((y) => y !== x), tat: s.tat });
    if (!this.gian() || con.length <= 2) { this.setState({ doan: [] }); this.xet(); return t + ' Ván này kết thúc.'; }
    if (ung && ung.length < 2 && ['noi', 'bau', 'hoa'].includes(s.ph)) this.loaiRa(this.state.cho, phieu, false);
    else if (s.ph === 'noi' && k >= thu.length) { this.setState({ ph: 'bau', phieu: {}, giay: 20 }); this.chay(); }
    return t + ' Cả nhà chơi tiếp.';
  }
  vaoLai(x) { return this.tag(x) + (['cai', 'het'].includes(this.state.ph) ? ' đã vào lại.' : ' vào lại, chơi từ ván sau.'); }
  renderVals() {
    const s = this.state, ph = s.ph, tag = (x) => this.tag(x), c = this.cap[s.cap], cai = ph === 'cai', coTab = !['cai', 'phat', 'het'].includes(ph), choi = !coTab || s.tab === 'choi', g = this.gian(), con = s.con.length;
    const V = (x) => ({ name: x, tag: tag(x), vai: this.loaiVai[s.vai[x] || 'dan'][0], mau: this.loaiVai[s.vai[x] || 'dan'][1] }), nguoi = s.thu[s.k] || s.con[0], ke = s.thu[s.k + 1], v = s.vai[nguoi] || 'dan';
    const n = this.dsChoi().length, nen = this.nen(n), het = ph === 'het', dan = s.thang === 'dan', hoa = ph === 'hoa', kq = ph === 'kq';
    const xep = (a) => a.slice().sort((x, y) => ({ gia: 0, trang: 1, dan: 2 }[s.vai[x] || 'dan'] - { gia: 0, trang: 1, dan: 2 }[s.vai[y] || 'dan']) || x.localeCompare(y, 'vi'));
    const kDs = het ? xep(s.tat).filter((x) => s.vai[x] !== 'dan').map(V) : hoa ? s.ung.map(V) : s.moi.map(V), tong = Object.values(s.phieu).reduce((a, b) => a + b, 0);
    const N = { cai: ['Phát từ khóa', () => this.phat()], phat: ['Bắt đầu vòng 1', () => this.vongMoi()], noi: [ke ? 'Người tiếp theo' : 'Bỏ phiếu', () => this.noiTiep()], bau: ['Chốt phiếu', () => this.chot(tong ? s.phieu : this.gieo())], hoa: ['Gợi ý thêm', () => this.goiThem()], kq: [s.doan.length ? 'Cho giấy trắng đoán từ' : !g || con <= 2 ? 'Xem kết quả' : s.pham ? 'Chơi tiếp' : 'Sang vòng ' + (s.vong + 1), () => this.tiep()], het: ['Chơi ván nữa', () => this.setState({ ph: 'cai', con: this.dsChoi(), tat: this.dsChoi(), cap: (s.cap + 1) % this.cap.length, vong: 0 })], doan: ['', () => {}] }[ph] || ['', () => {}];
    return {
      hopMo: !!s.hop && s.hop !== 'nguoi', hopDung: s.hop === 'dung', hopDoi: s.hop === 'doi', hopXong: s.hop === 'xong',
      hopTen: s.hop === 'doi' ? 'Đổi sang trò nào?' : s.hop === 'xong' ? s.hopTen : 'Tạm dừng', hopNote: s.hop === 'doi' ? 'Ván đang chơi dở thì không tính điểm.' : s.hop === 'xong' ? s.hopNote : 'Màn hình lớn cũng đang dừng.',
      troKhac: [['Tôi Thấy', '#5CC6F8'], ['Tam Sao Thất Bản Giáng Sinh', '#FF8FA9'], ['Tâm Linh Tương Thông', '#62DDB6'], ['Ai Là Kẻ Giả Mạo', '#B58CF0']].filter((x) => x[0] !== 'Ai Là Kẻ Giả Mạo').map(([ten, mau]) => ({ ten, mau, chon: () => this.setState({ hop: 'xong', hopTen: 'Đổi trò rồi!', hopNote: 'Màn hình lớn đang mở phòng chờ của trò ' + ten + '.' }) })),
      moDung: () => this.setState({ hop: 'dung' }), moDoi: () => this.setState({ hop: 'doi' }), dongHop: () => this.setState({ hop: '' }),
      ketThuc: () => { this.dung(); this.setState({ hop: 'xong', hopTen: 'Đã kết thúc trò', hopNote: 'Màn hình lớn đang hiện màn chốt điểm.' }); },
      dsMo: s.hop === 'nguoi', dsList: !s.hoi, dsHoi: !!s.hoi, moNguoi: () => this.setState({ hop: 'nguoi', hoi: '', tim: '', dsNote: '' }),
      ...this.danhSach(this.ds),
      dau: s.vong && !cai ? 'Giả Mạo, vòng ' + s.vong : 'Ai Là Kẻ Giả Mạo', goc: cai ? n + ' người' : ph === 'noi' || ph === 'bau' || ph === 'doan' ? s.giay + ' giây' : con + ' người',
      coTab, tab1: () => this.setState({ tab: 'choi' }), tab2: () => this.setState({ tab: 'ai' }), bgA: choi ? '#4B1F45' : '#FFFFFF', fgA: choi ? '#FFFFFF' : '#4B1F45', bgB: choi ? '#FFFFFF' : '#4B1F45', fgB: choi ? '#4B1F45' : '#FFFFFF',
      isCai: cai, isPhat: ph === 'phat', isNoi: choi && ph === 'noi', isBau: choi && ph === 'bau', isKq: choi && (kq || hoa || het), isDoan: choi && ph === 'doan', isAi: !choi, isHet: het, chinhTen: N[0], chinh: N[1],
      nenChu: 'Có ' + n + ' người, nên để ' + nen.gia + ' kẻ giả mạo và ' + nen.trang + ' giấy trắng.', soGia: s.soGia, soTrang: s.soTrang, giaTru: () => this.dat('soGia', -1), giaCong: () => this.dat('soGia', 1), trangTru: () => this.dat('soTrang', -1), trangCong: () => this.dat('soTrang', 1),
      caiNho: s.soGia + s.soTrang >= this.toiDa() ? 'Đã tối đa, phe giả mạo phải ít hơn dân thường.' : (n - s.soGia - s.soTrang) + ' bạn còn lại là dân thường.', tuDan: c[0], tuGia: c[1], doiCap: () => this.setState({ cap: (s.cap + 1) % this.cap.length }),
      daXem: s.con.filter((x) => s.xem[x]).length + '/' + s.con.length, dGo: (s.go || {})[s.doan[0]] || 'Chưa gõ gì...', nThu: 'Người thứ ' + (s.k + 1) + ' trong ' + s.thu.length, nAi: [nguoi], nTen: tag(nguoi), nVai: this.loaiVai[v][0], nMau: this.loaiVai[v][1], nTu: v === 'trang' ? 'Không có từ' : 'Từ: ' + (v === 'gia' ? c[1] : c[0]), nKe: ke ? 'Tiếp theo: ' + tag(ke) : 'Người cuối vòng này',
      phamLuat: () => { if (s.xn) this.loaiRa([nguoi], s.phieu, true); else this.setState({ xn: true }); }, xTen: s.xn ? 'Bấm lần nữa để loại ' + tag(nguoi) : 'Nói thẳng từ khóa, loại', xBg: s.xn ? '#C21E50' : '#FFFFFF', xFg: s.xn ? '#FFFFFF' : '#B0123F',
      bauTo: tong + '/' + con + ' đã bầu', bauNho: s.ung ? 'Bầu lại giữa ' + s.ung.map(tag).join(', ') : 'Loại ' + this.soLoai() + ' người nhiều phiếu nhất', bang: Object.keys(s.phieu).sort((a, b) => s.phieu[b] - s.phieu[a]).map((x) => ({ ...V(x), phieu: s.phieu[x] })),
      kTo: het ? (dan ? 'Dân thường thắng!' : s.lat ? tag(s.lat) + ' lật kèo rồi!' : 'Phe giả mạo thắng!') : hoa ? 'Hòa phiếu!' : s.pham ? 'Loại vì nói thẳng từ khóa' : s.moi.length ? 'Bị loại vòng ' + s.vong : 'Vẫn hòa, không ai bị loại', kDs, kw: kDs.length > 4 ? 72 : kDs.length > 2 ? 92 : 130,
      kNho: het ? (dan ? 'Mỗi bạn dân thường +20 điểm.' : 'Mỗi kẻ giả mạo +50 điểm.') : hoa ? 'Mỗi bạn nói thêm một câu rồi bầu lại.' : 'Còn ' + con + ' người trên bàn, còn ' + g + ' kẻ giả mạo.',
      dTen: s.doan[0] ? tag(s.doan[0]) : '', dDung: () => this.ketDoan(true), dSai: () => this.ketDoan(false),
      aiDs: xep(s.tat).map((x) => ({ ...V(x), mo: s.con.includes(x) ? 1 : 0.4, tt: s.con.includes(x) ? 'Còn trên bàn' : s.loai.includes(x) ? 'Đã bị loại' : 'Đã nghỉ' }))
    };
  }
};
// Bộ não trò chơi, chạy trên laptop. Mọi máy khác chỉ hiện màn hình và gửi lại chỗ vừa bấm.
(function () {
  const DEFS = [['Tuần Lộc', '#C99BFF'], ['Người Tuyết', '#6CC8FF'], ['Kẹo Gậy', '#FF8FA9'], ['Chuông Vàng', '#FFD23F'], ['Bánh Gừng', '#FFB057'], ['Cây Thông', '#74DE98'], ['Quả Châu', '#F29BE6'], ['Tất Len', '#5FDAD2']];
  const TRO = { tt: ['TÔI THẤY', 'Tôi Thấy', '#5CC6F8'], ts: ['TAM SAO THẤT BẢN GIÁNG SINH', 'Tam Sao Thất Bản Giáng Sinh', '#FF8FA9'], tl: ['TÂM LINH TƯƠNG THÔNG', 'Tâm Linh Tương Thông', '#62DDB6'], gm: ['AI LÀ KẺ GIẢ MẠO', 'Ai Là Kẻ Giả Mạo', '#B58CF0'] };
  const CO_DOI = { ts: 1, tl: 1 };
  const xao = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const tag = (x) => DL.ngan[x] || x || '';
  const phang = (x) => String(x).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
  const liet = (a) => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' và ' + a[a.length - 1];
  const NUT = { do: ['linear-gradient(180deg, #F2527B 0%, #DE2657 50%, #BE1748 100%)', '#FFFFFF', '#860F33', 78, 24], vang: ['linear-gradient(180deg, #FFEB8A 0%, #FFCE33 50%, #FFB20F 100%)', '#4B1F45', '#B87400', 60, 20], trang: ['#FFFFFF', '#4B1F45', '#D3B6DE', 60, 20] };
  const nut = (ten, bam, k) => { const m = NUT[k || 'vang']; return { ten, bam, nen: m[0], chu: m[1], bong: m[2], cao: m[3], fs: m[4] }; };
  let NAY = null;

  // Phần chung của mọi trò: lấy người, đội từ phòng; dừng trò, cho nghỉ, vào lại
  const Nen = (G) => class extends G {
    constructor() { super(); this.P = NAY; this.defs = DEFS; this.loaiVai = { dan: ['Dân thường', '#17804E'], gia: ['Kẻ giả mạo', '#C21E50'], trang: ['Giấy trắng', '#5B3FA8'] }; this.short = DL.ngan; this.order = DL.ten; this.vong = DL.vong; this.tu = DL.tu; this.cap = DL.cap; this.state = { nghi: [], mat: [], tim: '', hoi: '', dsNote: '', hop: '', tab: '', ...this.dau() }; }
    get ds() { return this.P.tatCa(); }
    get so() { return this.P.s.soDoi; }
    dau() { return {}; }
    setState(o) {
      o = { ...o };
      if ('nghi' in o) { this.P.s.nghi = o.nghi; delete o.nghi; o._doiNguoi = 1; }
      if ('chuyen' in o) { Object.assign(this.P.s.doi, o.chuyen); delete o.chuyen; }
      if ('hop' in o) { if (o.hop === 'dung' || o.hop === 'doi') { this.P.moHop(o.hop); o.hop = ''; } else if (o.hop !== 'nguoi') { o.hop = ''; if (this.P.s.hop) this.P.dongHop(); } }
      const dn = o._doiNguoi; delete o._doiNguoi;
      this.state = { ...this.state, ...o };
      if (dn) this.nguoiDoi();
      this.P.ve();
    }
    nguoiDoi() {}
    // gắn thêm danh sách nghỉ, mất kết nối trước khi dựng màn
    lamTuoi() { this.state = { ...this.state, nghi: this.P.s.nghi, mat: this.P.matMang(), chuyen: {} }; }
    doiCua(x) { return this.P.s.doi[x] ?? 0; }
    conLai(i) { return this.ds.filter((x) => this.P.s.doi[x] === i && !this.P.s.nghi.includes(x)); }
    ngung() { clearTimeout(this.wait); clearInterval(this.spin); }
    chayTiep() {}
    moc() { return ''; }
    nhan() {}
    // màn điện thoại chủ trò
    vCT() {
      this.lamTuoi(); const v = this.renderVals(), h = this.P.s.hop;
      return this.phuHop(v, h);
    }
    phuHop(v, h) {
      return { ...v, hopMo: !!h, hopDung: h === 'dung', hopDoi: h === 'doi', hopXong: false, hopTen: h === 'doi' ? 'Đổi sang trò nào?' : 'Tạm dừng', hopNote: h === 'doi' ? this.P.noteDoi() : 'Màn hình lớn cũng đang dừng.',
        troKhac: Object.keys(TRO).filter((k) => k !== this.P.s.tro).map((k) => ({ ten: TRO[k][1], mau: TRO[k][2], chon: () => this.P.chonTro(k) })), dongHop: () => { if (this.P.s.hop) this.P.dongHop(); else this.setState({ hop: '' }); }, ketThuc: () => this.P.ketThuc(),
        dsMo: this.state.hop === 'nguoi' && !h };
    }
    // màn chủ trò đơn giản: một dòng to, một dòng nhỏ và vài nút
    cho(o) {
      this.lamTuoi(); const v = this.danhSach(this.ds);
      return ['CT-Cho', this.phuHop({ ...v, dsList: !this.state.hoi, dsHoi: !!this.state.hoi, moNguoi: () => this.setState({ hop: 'nguoi', hoi: '', tim: '', dsNote: '' }), moDung: () => this.P.moHop('dung'), moDoi: () => this.P.moHop('doi'), coDung: true, coDoi: true, coHop: false, lacHop: 'none', dau: { tt: 'Tôi Thấy', ts: 'Tam Sao', tl: 'Tâm Linh', gm: 'Kẻ Giả Mạo' }[this.P.s.tro] || 'Chủ trò', goc: '', nho: '', nut: [], ...o }, this.P.s.hop)];
    }
    baoTin(ten, tren, to, loi) { return ['DT-TamLinh', { tren, to, ai: [ten], loi }]; }
  };
  const L_HOP = (P, noi) => ({ hopMo: !!P.s.hop, hopDung: P.s.hop === 'dung', hopDoi: P.s.hop === 'doi', hopTen: P.s.hop === 'doi' ? 'Đổi trò khác?' : 'Tạm dừng', hopNote: P.s.hop === 'doi' ? P.noteDoi() : noi, moDung: () => P.moHop('dung'), moDoi: () => P.moHop('doi'), dongHop: () => P.dongHop(), ketThuc: () => P.ketThuc(), di_ChonTro: () => P.veChon() });
  // khung nhìn laptop: dùng lại phần dựng màn trong bản thiết kế, việc thì giao cho bộ não
  function khung(ten, E, st, viec) { const v = new GOC[ten](); v.defs = DEFS; v.loaiVai = E.loaiVai; v.short = DL.ngan; v.order = DL.ten; v.vong = DL.vong; v.tu = DL.tu; v.cap = DL.cap; Object.assign(v, viec); v.state = st; v.setState = () => {}; return v; }

  // ---------- Phòng chờ, chia đội
  class Cho extends Nen(class extends DCLogic {}) {
    danhSach(ds) { return GOC['DT-ChuTro'].prototype.danhSach.call(this, ds); }
    ke() { return null; }
    phu(x) { const P = this.P; return CO_DOI[P.s.tro] && P.s.soDoi && P.s.doi[x] !== undefined ? 'đội ' + DEFS[P.s.doi[x]][0] : 'đã vào phòng'; }
    raVe(x) { return tag(x) + ' đã nghỉ.'; }
    vaoLai(x) { return tag(x) + ' đã vào lại.'; }
    nguoiDoi() { if (this.P.s.man === 'chiadoi') this.P.moChia(); }
  }

  // ---------- Tôi Thấy
  class TT extends Nen(GOC['DT-ChuTro']) {
    dau() { return { phase: 'cho', who: '', next: '', ok: true, called: [], missed: [], flash: '', lanDau: false }; }
    get all() { return this.ds; }
    rest() { return this.ds.filter((x) => !this.state.called.includes(x) && !this.P.s.nghi.includes(x)); }
    lac() {
      this.ngung(); const any = () => { const c = this.rest(); return c[Math.floor(Math.random() * c.length)] || ''; };
      this.spin = setInterval(() => { this.state = { ...this.state, flash: any() }; this.P.veLaptop(); }, 130);
      // chọn tên lúc quà mở ra, để ai vừa xin nghỉ thì không bị gọi
      this.wait = setTimeout(() => {
        clearInterval(this.spin); const con = this.rest(), dau = !this.state.who || this.P.s.nghi.includes(this.state.who);
        if (!con.length) { this.setState({ phase: 'het', flash: '' }); return; }
        const pick = any(); this.setState(dau ? { phase: 'dau', who: pick, flash: '', called: this.state.called.concat(pick) } : { phase: 'doan', next: pick, flash: '' });
      }, 1900);
    }
    shake() {
      const { phase, who, next } = this.state; if (phase === 'lac' || phase === 'doan') return;
      if (phase === 'het') { this.setState(this.dau()); return; }
      if (!this.rest().length) { this.setState({ phase: 'het' }); return; }
      this.setState({ phase: 'lac', who: phase === 'mo' ? next : phase === 'cho' ? '' : who, next: '' }); this.lac();
    }
    judge(ok) { if (this.state.phase === 'doan') super.judge(ok); }
    sua() { const s = this.state; this.setState({ phase: 'doan', called: s.called.filter((x) => x !== s.next), missed: s.missed.filter((x) => x !== s.who) }); }
    raVe(x) { const r = super.raVe(x); return r; }
    chayTiep() { if (this.state.phase === 'lac') this.lac(); }
    ketThuc() { this.ngung(); this.setState({ phase: 'het', flash: '' }); }
    moc() { const s = this.state; return s.phase + s.called.length + s.who + s.next; }
    ct() { return ['DT-ChuTro', { ...this.vCT(), shake: () => this.shake() }]; }
    laptop() {
      const s = this.state, all = this.ds.filter((x) => s.called.includes(x) || !this.P.s.nghi.includes(x));
      const ph = { dau: 'ra', lac: s.who ? 'lacdoan' : 'lac' }[s.phase] || s.phase;
      const V = khung('ToiThay', this, { ...s, phase: ph, first: s.called[0] || '', hop: '' }, { people: () => all, rest: () => this.rest() }), v = V.renderVals();
      return ['ToiThay', { ...v, ...L_HOP(this.P, 'Cả nhà nghỉ xíu. Bấm Chơi tiếp là quay lại đúng chỗ này.'), hopNote: this.P.s.hop === 'doi' ? 'Trò này không tính điểm nên bỏ dở cũng không sao.' : 'Cả nhà nghỉ xíu. Bấm Chơi tiếp là quay lại đúng chỗ này.', viDu: this.viDu || (this.viDu = DL.nick[xao(DL.ten)[0]]), begin: () => this.shake(), goNext: () => this.shake(), right: () => this.judge(true), wrong: () => this.judge(false), redo: () => this.sua(), restart: () => this.shake() }];
    }
    nguoi(x) {
      const s = this.state, ph = s.phase;
      if (ph === 'doan' && s.who === x) return ['DT-ToiThay', { isTurn: true, isWait: false, toi: x, nextTag: tag(s.next), rung: 'tt' + s.called.length }];
      if (ph === 'dau' && s.who === x) return this.baoTin(x, 'Hộp quà gọi bạn rồi!', 'Lên sân khấu nào!', 'Lát nữa một bạn hiện ra, hô thật to biệt danh của bạn ấy nha.');
      if (ph === 'het') return this.baoTin(x, 'Tôi Thấy', 'Hết vòng rồi!', 'Nhìn lên màn hình lớn xem ai chưa nhớ biệt danh nhé.');
      const co = s.called.includes(x) && x !== s.next, w = ph === 'doan' || ph === 'dau' || ph === 'mo' ? s.who : '';
      return ['DT-ToiThay', { isTurn: false, isWait: true, toi: x, cTo: co ? 'Xong lượt rồi!' : 'Hồi hộp quá!', cLoi: ph === 'mo' && x === s.next ? 'Lượt sau bạn lên sân khấu đó!' : co ? 'Ngồi xem và cổ vũ cả nhà nhé.' : 'Hộp quà có thể gọi bạn ở lượt tiếp theo đó.', who: w || x, whoTo: w ? tag(w) + (ph === 'mo' ? (s.ok ? ' hô đúng rồi!' : ' chưa nhớ') : ph === 'doan' ? ' đang hô' : ' lên sân khấu') : ph === 'lac' ? 'Đang lắc...' : 'Chuẩn bị nha!', whoNho: ph === 'mo' ? 'Nhìn lên màn hình lớn nhé.' : 'Suỵt, đừng nhắc bài nha!' }];
    }
  }

  // ---------- Tam Sao Thất Bản
  const TRONG = { ve: '', dien1: '', dien2: '', doan: '', ghep: false };
  class TS extends Nen(GOC['DT-ChuTro-TS']) {
    dau() { return { phase: 'luat', round: 0, step: 0, left: 45, run: false, chot: false, xongV: 0, som: false, lich: {}, vai: [], w: [], du: [], tranh: {}, gui: {}, sai: {}, trung: {}, bau: {}, lai: {}, diem: [], hai: [], tab: 'cham', doi: 0, luu: false }; }
    setState(o) {
      o = { ...o }; const s = this.state;
      if (o.sua) { const vai = s.vai.slice(); for (const i in o.sua) vai[i] = o.sua[i]; o.vai = vai; delete o.sua; }
      if (o.tuMoi) { const w = s.w.slice(), du = s.du.slice(), moi = { lai: { ...s.lai }, tranh: { ...s.tranh }, gui: { ...s.gui }, sai: { ...s.sai } }; for (const i in o.tuMoi) { if (du.length) w[i] = du.shift(); if (s.step > 0) moi.lai[i] = true; delete moi.tranh[i]; delete moi.gui[i]; delete moi.sai[i]; } Object.assign(o, moi, { w, du }); delete o.tuMoi; delete o.dungThem; }
      if (o.them) { const t = { ...s.trung }; o.them.forEach((k) => { if (t[k] === undefined) t[k] = s.left; }); o.trung = t; delete o.them; }
      super.setState(o);
    }
    lamTuoi() { super.lamTuoi(); this.state = { ...this.state, buoc: this.state.step === 0 ? 've' : 'dien', sua: {}, tuMoi: {}, them: [], dungThem: 0 }; }
    get choi() { return this.state.phase === 'choi'; }
    goc(i) { return this.state.vai[i] || TRONG; }
    gan() { return []; }
    tuDoi(i) { const s = this.state; return s.phase === 'luat' ? 'Chưa rút từ' : DL.vong[s.round].tu[s.w[i]] || ''; }
    xong(i) { return this.state.trung[i] !== undefined || ['mo', 'tong'].includes(this.state.phase); }
    xongChu(i) { const s = this.state; return s.trung[i] !== undefined ? 'Đã đoán đúng, còn ' + s.trung[i] + ' giây' : 'Chưa đoán ra'; }
    dangGi(i) { const s = this.state, a = s.sai[i] || []; return s.phase === 'vai' || s.phase === 'luat' ? 'Sắp bắt đầu' : s.lai[i] ? 'Từ mới, vẽ và diễn lại' : s.step === 1 ? 'Đang xem tranh' : a.length ? 'Vừa đoán: ' + a[a.length - 1] : 'Chưa đoán lần nào'; }
    phu(x) { return ['luat', 'tong'].includes(this.state.phase) ? 'đội ' + DEFS[this.doiCua(x)][0] : super.phu(x); }
    vaiDoi(i) { const m = this.goc(i), giu = [m.ve, m.dien1, m.dien2, m.doan]; return { ve: m.ve, dien: m.ghep ? [m.ve] : [m.dien1, m.dien2].filter(Boolean), doan: m.doan, ghep: m.ghep, nghi: m.ve || m.doan ? this.conLai(i).filter((x) => !giu.includes(x)) : [] }; }
    // Chia vai: ai chơi ít được lên trước, không ai Vẽ hoặc Đoán hai vòng liền
    xepVai(i) {
      const L = this.state.lich, r = this.state.round, h = xao(this.conLai(i)).map((n, k) => ({ n0: n, k, ...(L[n] || { n: 0, ve: 0, doan: 0, lv: -9, ld: -9, last: -9 }) })); if (h.length < 2) return { ...TRONG };
      const chon = h.slice().sort((a, b) => a.n - b.n || a.last - b.last || a.k - b.k).slice(0, 4), lien = (x, k) => x[k] === r - 1 ? 1 : 0;
      const ve = chon.slice().sort((a, b) => lien(a, 'lv') - lien(b, 'lv') || a.ve - b.ve || a.k - b.k)[0], doan = chon.filter((x) => x !== ve).sort((a, b) => lien(a, 'ld') - lien(b, 'ld') || a.doan - b.doan || a.k - b.k)[0], d = chon.filter((x) => x !== ve && x !== doan);
      return { ve: ve.n0, dien1: d[0] ? d[0].n0 : '', dien2: d[1] ? d[1].n0 : '', doan: doan.n0, ghep: !d.length };
    }
    bocVai(round) { const a = xao([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]); this.setState({ phase: 'vai', round, step: 0, left: 45, run: false, chot: false, w: a.slice(0, this.so), du: a.slice(this.so), tranh: {}, gui: {}, sai: {}, trung: {}, bau: {}, lai: {}, hai: [], tab: 'cham' }); this.bocLai(); }
    bocLai() { this.setState({ vai: Array.from({ length: this.so }, (_, i) => this.xepVai(i)), luu: false }); }
    batDau() {
      const lich = { ...this.state.lich }, r = this.state.round;
      this.state.vai.forEach((m) => ['ve', 'dien1', 'dien2', 'doan'].forEach((k) => { const x = m[k]; if (!x) return; const c = { n: 0, ve: 0, doan: 0, lv: -9, ld: -9, last: -9, ...lich[x] }; c.n++; c.last = r; if (k === 've') { c.ve++; c.lv = r; } if (k === 'doan') { c.doan++; c.ld = r; } lich[x] = c; }));
      this.setState({ phase: 'choi', step: 0, left: 45, run: true, lich }); this.dem();
    }
    dem() { this.ngung(); if (!this.choi || !this.state.run) return; this.wait = setTimeout(() => { const v = this.state.left - 1; if (v <= 0) this.sang(); else { this.setState({ left: v }); this.dem(); } }, 1000); }
    chayTiep() { this.dem(); }
    sang() { this.ngung(); const s = this.state; if (!this.choi) return; if (s.step >= 2) { this.setState({ phase: 'mo', run: false, chot: false }); return; } this.setState({ step: s.step + 1, left: [45, 10, 60][s.step + 1], run: true }); this.dem(); }
    soPhieu() { const c = Array(this.so).fill(0); Object.values(this.state.bau).forEach((i) => c[i]++); return c; }
    haiNhat(i) { return this.state.hai.includes(i); }
    he() { return this.state.round === 2 ? 2 : 1; }
    chotBau() {
      const s = this.state, p = this.soPhieu(), max = Math.max(...p), hai = max > 0 ? p.map((x, i) => x === max ? i : -1).filter((i) => i >= 0) : [], diem = s.diem.slice();
      diem[s.round] = p.map((_, i) => (s.trung[i] !== undefined ? (100 + s.trung[i]) * this.he() : 0) + (hai.includes(i) ? 30 : 0)); this.setState({ chot: true, xongV: s.round + 1, diem, hai });
    }
    ketThuc() { this.ngung(); this.setState({ phase: 'tong', run: false, som: this.state.xongV < 3 }); }
    choiLai() { this.ngung(); this.setState(this.dau()); }
    moc() { const s = this.state; return s.phase + s.round + s.step + s.chot; }
    vaiToi(x) { const i = this.doiCua(x), m = this.goc(i); return [i, m, m.ve === x ? 've' : m.dien1 === x || m.dien2 === x ? 'dien' : m.doan === x ? 'doan' : '']; }
    nhan(x, m) {
      const s = this.state, [i, , v] = this.vaiToi(x);
      if (m.tranh && v === 've' && this.choi && (s.step === 0 || s.lai[i])) {
        const nets = m.tranh.slice(0, 400).map((n) => ({ c: Number(n.c) || 0, d: String(n.d).slice(0, 6000).replace(/[^MLCZmlcz0-9 .,-]/g, '') })); this.setState({ tranh: { ...s.tranh, [i]: nets }, gui: { ...s.gui, [i]: !!m.xong } });
        const d = this.state.vai.map((q, k) => q.ve ? k : -1).filter((k) => k >= 0); if (s.step === 0 && m.xong && d.every((k) => this.state.gui[k]) && this.state.left > 4) this.setState({ left: 4 });
      } else if ('xong' in m && v === 've') this.setState({ gui: { ...s.gui, [i]: !!m.xong } });
      if (m.doan && v === 'doan' && this.choi && s.step === 2 && s.trung[i] === undefined) {
        if (phang(m.doan) === phang(this.tuDoi(i))) { this.setState({ trung: { ...s.trung, [i]: s.left } }); const d = this.state.vai.map((q, k) => q.doan ? k : -1).filter((k) => k >= 0); if (d.every((k) => this.state.trung[k] !== undefined) && this.state.left > 4) this.setState({ left: 4 }); } else this.setState({ sai: { ...s.sai, [i]: (s.sai[i] || []).concat(String(m.doan).slice(0, 60)).slice(-6) } });
      }
      if ('bau' in m && s.phase === 'mo' && !s.chot && m.bau !== i && m.bau >= 0 && m.bau < this.so) this.setState({ bau: { ...s.bau, [x]: m.bau } });
    }
    tiepCT() {
      const s = this.state;
      return s.phase === 'luat' ? ['Bốc vai vòng 1', () => this.bocVai(0)] : s.phase === 'vai' ? ['Bắt đầu vẽ', () => this.batDau()] : s.phase === 'choi' ? [['Sang phần xem tranh', 'Sang phần diễn', 'Mở tranh'][s.step], () => this.sang()] : s.phase === 'mo' ? (!s.chot ? ['Chốt bình chọn', () => this.chotBau()] : [s.round < 2 ? 'Xem điểm' : 'Chốt điểm', () => this.setState({ phase: 'tong' })]) : ['Bốc vai vòng ' + (s.round + 2), () => this.bocVai(s.round + 1)];
    }
    ct() {
      const s = this.state, het = s.phase === 'tong' && (s.som || s.xongV >= 3);
      if (s.phase === 'luat') return this.cho({ to: 'Cả nhà xem luật chơi', nho: 'Đọc luật xong thì bốc vai cho từng đội.', nut: [nut('Bốc vai vòng 1', () => this.bocVai(0), 'do')] });
      if (het) return this.cho(this.P.hetTro(() => this.choiLai()));
      const v = this.vCT(), [ten, f] = this.tiepCT(), cham = s.tab === 'cham';
      return ['DT-ChuTro-TS', { ...v, dauTro: 'Tam Sao, vòng ' + (s.round + 1) + '/3', giay: this.choi ? s.left + ' giây' : s.phase === 'mo' && !s.chot ? Object.keys(s.bau).length + ' phiếu' : '', nut: cham ? ten : v.nut, chinh: cham ? f : v.chinh }];
    }
    soBau() { return this.ds.filter((x) => !this.P.s.nghi.includes(x)).length; }
    laptop() {
      const s = this.state, V = khung('TamSao', this, { ...s, hop: '' }, { soDoi: () => this.so, soBau: () => this.soBau(), vaiDoi: (i) => this.vaiDoi(i), haiNhat: (i) => this.haiNhat(i), phieuCua: () => this.soPhieu() }), v = V.renderVals();
      return ['TamSao', { ...v, ...L_HOP(this.P, 'Đồng hồ đã dừng. Kết thúc thì chốt điểm các vòng đã xong.'), bocVai: () => this.bocVai(0), bocLai: () => this.bocLai(), batDau: () => this.batDau(), dung: () => { if (s.run) { this.ngung(); this.setState({ run: false }); } else { this.setState({ run: true }); this.dem(); } }, them: () => this.setState({ left: s.left + 15 }), sang: () => this.sang(), chot: () => this.chotBau(), vongSau: () => this.bocVai(s.round + 1), tTiep: () => this.bocVai(s.round + 1), xemDiem: () => this.setState({ phase: 'tong' }), tLai: () => this.choiLai() }];
    }
    nguoi(x) {
      const s = this.state, [i, m, v] = this.vaiToi(x), d = DEFS[i][0], R = this.vaiDoi(i), ten = 'DT-TamSao', khac = R.dien.filter((y) => y !== x);
      const nen = { toi: x, ph: '', gio: s.left + ' giây', tuKhoa: '', khoaVe: [s.round, i, s.w[i], x].join('-'), tranhDoi: [], rung: '' };
      if (s.phase === 'luat') return this.baoTin(x, 'Tam Sao Thất Bản', 'Sắp bắt đầu!', 'Bạn ở đội ' + d + '. Xem luật chơi trên màn hình lớn nhé.');
      if (s.phase === 'tong') return this.baoTin(x, 'Đội ' + d, 'Chốt điểm nè!', 'Nhìn lên màn hình lớn xem đội mình hạng mấy nha.');
      if (s.phase === 'vai') {
        if (!v) return [ten, { ...nen, ph: 'xem', gio: 'Vòng ' + (s.round + 1), xTo: 'Ngồi coi thôi!', xGiua: 'Vòng này bạn nghỉ', xLoi: 'Vòng sau bạn được ưu tiên lên chơi. Cổ vũ thôi, đừng nhắc bài nha!' }];
        const g = m.ghep && v === 've';
        return [ten, { ...nen, ph: 'vai', rung: 'v' + s.round + v, vTren: 'Vòng ' + (s.round + 1) + ', đội ' + d, vTen: tag(x) + ' ơi, bạn là người', vVai: g ? 'VẼ + DIỄN' : { ve: 'VẼ', dien: 'DIỄN', doan: 'ĐOÁN' }[v], vFs: g ? 54 : 92, vLoi: v === 've' ? 'Lát nữa bạn sẽ thấy từ khóa. Vẽ thật nhanh, cấm viết chữ!' : v === 'dien' ? 'Lát nữa bạn xem tranh 10 giây, rồi diễn cho ' + tag(m.doan) + ' đoán. Cấm nói!' : 'Nhìn ' + liet(R.dien.map(tag)) + ' diễn rồi gõ câu đoán lên máy này.', vDuoi: v === 've' ? 'Từ khóa hiện khi chủ trò bấm bắt đầu' : 'Chờ chủ trò bấm bắt đầu nhé' }];
      }
      if (s.phase === 'mo') {
        if (s.chot) return this.baoTin(x, 'Vòng ' + (s.round + 1), s.hai.includes(i) ? 'Tranh hài nhất!' : 'Mở tranh rồi!', s.hai.includes(i) ? 'Đội ' + d + ' được thêm 30 điểm.' : 'Nhìn lên màn hình lớn nhé.');
        return [ten, { ...nen, ph: 'bau', bau: s.bau[x] ?? -1, tr: Array.from({ length: this.so }, (_, k) => k).filter((k) => k !== i && this.goc(k).ve).map((k) => ({ i: k, name: DEFS[k][0], bg: DEFS[k][1], tu: this.tuDoi(k), nets: s.tranh[k] || [] })) }];
      }
      const ve = s.step === 0 || s.lai[i], trung = s.trung[i] !== undefined;
      if (trung) return [ten, { ...nen, ph: 'trung', rung: 'tr' + s.round, tuKhoa: this.tuDoi(i), duoc: '+' + (100 + s.trung[i]) * this.he() + ' điểm' }];
      if (v === 've' && ve) return [ten, { ...nen, ph: s.gui[i] ? 'gui' : 've', tuKhoa: this.tuDoi(i), rung: 've' + s.round }];
      if (v === 've' && !m.ghep) return [ten, { ...nen, ph: 'gui', khoaXem: true }];
      if ((v === 'dien' || v === 've') && s.step > 0) return [ten, { ...nen, ph: 'dien', nguoiVe: v === 've' ? 'Bạn' : tag(m.ve), tranhDoi: s.tranh[i] || [], cungAi: khac[0] || m.doan, cungTen: khac.length ? 'Diễn cùng ' + tag(khac[0]) : 'Bạn diễn một mình', choAi: tag(m.doan), rung: 'di' + s.round }];
      if (v === 'doan' && s.step === 2) return [ten, { ...nen, ph: 'doan', sai: s.sai[i] || [], nhinAi: 'Nhìn ' + liet(R.dien.map(tag)) + ' diễn, rồi gõ câu đoán. Sai cứ đoán tiếp!', rung: 'do' + s.round }];
      return [ten, { ...nen, ph: 'xem', xTo: v ? 'Chờ xíu nha!' : 'Ngồi coi thôi!', xGiua: v === 'dien' ? tag(m.ve) + ' đang vẽ' : v === 'doan' ? (s.step ? 'Sắp tới bạn đoán' : tag(m.ve) + ' đang vẽ') : 'Vòng này bạn nghỉ', xLoi: v === 'dien' ? 'Vẽ xong bạn sẽ được xem tranh 10 giây.' : v === 'doan' ? 'Đừng nhìn trộm tranh của đội mình nha!' : 'Vòng sau bạn được ưu tiên lên chơi. Cổ vũ thôi, đừng nhắc bài nha!' }];
    }
    ao(x) {
      const s = this.state, [i, , v] = this.vaiToi(x);
      if (this.choi && v === 've' && (s.step === 0 || s.lai[i]) && !s.gui[i]) return [2500, 9000, { tranh: TRANH_MAU[s.round ? [[0, 1, 0, 4, 6, 9, 4, 5, 4, 5], [0, 3, 2, 3, 0, 9, 4, 3, 1, 2]][s.round - 1][s.w[i]] : s.w[i]] || TRANH_MAU[0], xong: 1 }];
      if (this.choi && v === 'doan' && s.step === 2 && s.trung[i] === undefined) return [3000, 14000, { doan: Math.random() < 0.38 ? this.tuDoi(i) : xao(['Cục bông', 'Cây kem', 'Con bò đội nơ', 'Ông nội', 'Cái bánh chưng', 'Cái nồi cơm', 'Que diêm', 'Đôi ủng', 'Con bướm', 'Con gấu bông'])[0] }];
      if (s.phase === 'mo' && !s.chot && s.bau[x] === undefined) { const k = xao(Array.from({ length: this.so }, (_, k) => k).filter((k) => k !== i && this.goc(k).ve))[0]; if (k !== undefined) return [1200, 7000, { bau: k }]; }
    }
  }

  // ---------- Tâm Linh Tương Thông
  class TL extends Nen(GOC['DT-ChuTro-TL']) {
    constructor() { super(); this.state.ra = this.xepSan(0); }
    dau() { return { phase: 'luat', r: 0, t: 0, i: 0, left: 60, dem: 3, danh: [], kq: '', loai: {}, dl: {}, goc: {}, thay: {}, dung: 0, ra: [], xongH: 0, xep: DL.tu.map((v) => xao(v.tu.map((_, k) => k))) }; }
    loi(r, k) { return 'Tạo dáng ' + DL.tu[r].tu[this.state.xep[r][k]]; }
    nguoiDoi() { if (['luat', 'ban'].includes(this.state.phase)) this.state = { ...this.state, ra: this.xepSan(this.state.r) }; }
    xepSan(r) { return this.chiaSan(DEFS.slice(0, this.so).map((_, t) => this.conLai(t)), r).map((x) => x.ra); }
    con(t) { const s = this.state; return (s.ra[t] || []).filter((x) => !(s.loai[t] || []).includes(x)); }
    vaoBan() { this.setState({ phase: 'ban', left: 60, ra: this.xepSan(this.state.r) }); this.demBan(); }
    demBan() { this.ngung(); this.wait = setTimeout(() => { if (this.state.phase !== 'ban') return; const v = this.state.left - 1; if (v <= 0) this.vaoSan(); else { this.setState({ left: v }); this.demBan(); } }, 1000); }
    vaoSan() { this.ngung(); const d = this.doiSau(0); this.setState(d < 0 ? { phase: 'hiep' } : { phase: 'san', t: d, i: 0, danh: [], kq: '' }); }
    chayTiep() { if (this.state.phase === 'ban') this.demBan(); else if (this.state.phase === 'dem') this.demLui(); }
    tiep() {
      const s = this.state;
      if (s.phase === 'san') { this.raTu(); return; }
      if (s.phase === 'hiep') {
        if (s.r === 1) { this.ketThuc(); return; }
        const goc = {}; for (let t = 0; t < this.so; t++) goc[t] = this.diemHiep(t);
        this.setState({ r: 1, loai: {}, dl: {}, goc, i: 0, t: 0, danh: [], kq: '' }); this.vaoBan(); return;
      }
      super.tiep();
    }
    diemL(t) { const s = this.state, c = this.con(t).length; return ((s.dl[t] || 0) * 20 + (['hiep', 'tong'].includes(s.phase) && c > 1 ? c * 10 : 0)) * this.he(); }
    ketThuc() { this.ngung(); const s = this.state; if (s.phase === 'tong') return; this.setState({ phase: 'tong', xongH: s.phase === 'hiep' ? s.r + 1 : s.r }); }
    choiLai() { this.ngung(); this.setState(this.dau()); this.setState({ ra: this.xepSan(0) }); }
    phu(x) { return this.state.phase === 'tong' ? 'đội ' + DEFS[this.doiCua(x)][0] : super.phu(x); }
    ke(x) { return this.state.phase === 'tong' ? null : super.ke(x); }
    moc() { const s = this.state; return s.phase + s.r + s.t + s.i; }
    ct() {
      const s = this.state, d = this.doiSau(0), len = d < 0 ? 'Xem điểm' : 'Mời đội ' + DEFS[d][0] + ' lên';
      if (s.phase === 'luat') return this.cho({ to: 'Cả nhà xem luật chơi', nho: 'Đọc luật xong thì cho các đội bàn chiến thuật 60 giây.', nut: [nut('Bàn chiến thuật', () => this.vaoBan(), 'do')] });
      if (s.phase === 'ban') return this.cho({ goc: s.left + ' giây', to: 'Các đội đang bàn chiến thuật', nho: 'Hiệp ' + (s.r + 1) + ': ' + DL.tu[s.r].ten + (s.r ? ', nhân đôi điểm.' : '.'), nut: [nut(len, () => this.vaoSan(), 'do'), nut('Thêm 15 giây', () => this.setState({ left: this.state.left + 15 }))] });
      if (s.phase === 'tong') return this.cho(this.P.hetTro(() => this.choiLai()));
      return ['DT-ChuTro-TL', this.vCT()];
    }
    laptop() {
      const s = this.state, S = s.ra.map((ra, t) => ({ ra, duBi: this.duBi(t) }));
      const V = khung('TamLinh', this, { ...s, phase: s.phase === 'cham' ? 'im' : s.phase, moi: s.kq === 'loai' ? s.danh : [], hop: '' }, { so: () => this.so, san: () => S, he: () => this.he(), tuCua: () => this.tuNay(), con: (t) => this.con(t), diemHiep: (t) => this.diemL(t), doiSau: (t) => this.doiSau(t) }), v = V.renderVals();
      return ['TamLinh', { ...v, ...L_HOP(this.P, 'Kết thúc thì chốt điểm các hiệp đã xong.'), vaoBan: () => this.vaoBan(), them: () => this.setState({ left: s.left + 15 }), vaoSan: () => this.vaoSan(), tiep: () => this.tiep(), xemDiem: () => this.ketThuc(), tLai: () => this.choiLai() }];
    }
    nguoi(x) {
      const s = this.state, t = this.doiCua(x), d = DEFS[t][0], tren = 'Hiệp ' + (s.r + 1) + ', đội ' + d, ph = s.phase;
      if (ph === 'tong') return this.baoTin(x, 'Đội ' + d, 'Chốt điểm nè!', 'Nhìn lên màn hình lớn xem đội mình hạng mấy nha.');
      if (ph === 'luat') return this.baoTin(x, 'Đội ' + d, 'Sắp bắt đầu!', 'Xem luật chơi trên màn hình lớn nhé.');
      if (ph === 'hiep') return this.baoTin(x, tren, 'Hết hiệp ' + (s.r + 1) + '!', s.r ? 'Nhìn lên màn hình lớn xem điểm nha.' : 'Hiệp 2 ai bị loại cũng được chơi lại, điểm nhân đôi!');
      const ra = s.ra[t] || [];
      if (!ra.includes(x)) return this.baoTin(x, tren, 'Hiệp này bạn dự bị', s.r ? 'Cổ vũ cho đội thật to nha!' : 'Hiệp sau bạn vào thay. Giờ cổ vũ cho đội thật to nha!');
      if ((s.loai[t] || []).includes(x)) return this.baoTin(x, tren, 'Bạn bị loại rồi!', s.r ? 'Xuống cổ vũ đồng đội nha.' : 'Sang hiệp 2 bạn được chơi lại. Giờ cổ vũ đồng đội nha!');
      if (ph === 'ban') return this.baoTin(x, tren, 'Bàn chiến thuật!', 'Thống nhất với cả đội: gặp từ này thì tạo dáng sao cho giống nhau?');
      return this.baoTin(x, tren, t === s.t ? 'Lên sân khấu nào!' : 'Cất điện thoại đi nha!', t === s.t ? 'Đứng hàng ngang, nhìn lên màn hình lớn.' : t < s.t ? 'Đội bạn chơi xong hiệp này rồi. Cổ vũ đội khác nhé!' : 'Trò này chơi bằng cả người. Tới đội bạn thì lên sân khấu, nhìn màn hình lớn.');
    }
  }

  // ---------- Ai Là Kẻ Giả Mạo
  class GM extends Nen(GOC['DT-ChuTro-GM']) {
    dau() { const n = this.dsChoi().length, g = this.nen(n), ds = this.dsChoi(); return { tab: 'choi', soGia: g.gia, soTrang: g.trang, tay: false, ph: 'cai', con: ds, tat: ds, vai: {}, cap: Math.floor(Math.random() * DL.cap.length), vong: 0, thu: [], k: 0, giay: 15, ung: null, cho: [], phieu: {}, la: {}, xem: {}, go: {}, moi: [], loai: [], doan: [], pham: false, thang: '', lat: '', diem: {}, van: 0, xn: false }; }
    dsChoi() { return this.P.dangChoi(); }
    setState(o) { o = { ...o }; if (o.phieu && !Object.keys(o.phieu).length) o.la = {}; super.setState(o); }
    lamTuoi() { super.lamTuoi(); const s = this.state; if (s.ph === 'cai') { const n = this.dsChoi(), g = this.nen(n.length); this.state = { ...s, con: n, tat: n, ...(s.tay ? {} : { soGia: g.gia, soTrang: g.trang }) }; } }
    dat(k, d) { this.state.tay = true; super.dat(k, d); }
    phat() { if (this.dsChoi().length < 4) { this.P.bao('Trò này cần ít nhất 4 bạn.'); return; } super.phat(); this.setState({ la: {}, xem: {}, go: {}, hop: '' }); }
    gieo() { return this.state.phieu; }
    vanNua() { const s = this.state; this.ngung(); this.setState({ ph: 'cai', con: this.dsChoi(), tat: this.dsChoi(), vai: {}, cap: (s.cap + 1) % DL.cap.length, vong: 0, tab: 'choi' }); }
    ketThuc() { this.ngung(); this.setState({ ph: 'chot', xn: false }); }
    ngung() { clearTimeout(this.wait); }
    dung() { clearTimeout(this.wait); }
    chayTiep() { this.chay(); }
    chay() { if (!this.P.s.hop) super.chay(); }
    ke(x) { return this.state.ph === 'chot' ? null : super.ke(x); }
    phu(x) { return ['chot', 'het'].includes(this.state.ph) ? (this.state.diem[x] || 0) + ' điểm' : super.phu(x); }
    raVe(x) { return this.state.ph === 'chot' ? tag(x) + ' đã nghỉ.' : super.raVe(x); }
    moc() { const s = this.state; return s.ph + s.vong + '-' + s.k + '-' + s.van; }
    nhan(x, m) {
      const s = this.state;
      if (m.xem && !s.xem[x]) this.setState({ xem: { ...s.xem, [x]: 1 } });
      if (m.bau && s.ph === 'bau' && s.con.includes(x) && m.bau !== x && (s.ung || s.con).includes(m.bau)) {
        const la = { ...s.la, [x]: m.bau }, phieu = {}; Object.values(la).forEach((y) => { phieu[y] = (phieu[y] || 0) + 1; }); this.setState({ la, phieu });
        if (s.con.every((y) => la[y]) && this.state.giay > 3) this.setState({ giay: 3 });
      }
      if (m.doan && s.ph === 'doan' && s.doan[0] === x) this.setState({ go: { ...s.go, [x]: String(m.doan).slice(0, 60) } });
    }
    ct() {
      const s = this.state; if (s.ph === 'chot') return this.cho(this.P.hetTro(() => this.vanNua(), 'Chơi ván nữa'));
      const v = this.vCT(); return ['DT-ChuTro-GM', s.ph === 'het' ? { ...v, chinh: () => this.vanNua() } : v];
    }
    laptop() {
      const s = this.state, ph = s.ph === 'cai' ? 'luat' : s.ph;
      this.lamTuoi(); const V = khung('GiaMao', this, { ...this.state, ph, hop: '' }, { gian: () => this.gian(), duoc: (x, t) => this.duoc(x, t), phat: () => this.phat(), vongMoi: () => this.vongMoi(), noiTiep: () => this.noiTiep(), goiThem: () => this.goiThem(), tiep: () => this.tiep() }), v = V.renderVals();
      return ['GiaMao', { ...v, ...L_HOP(this.P, 'Đồng hồ đã dừng. Kết thúc thì chốt điểm các ván đã xong.'), hopNote: this.P.s.hop === 'doi' ? 'Ván đang chơi dở không tính điểm. Trò mới tính điểm từ đầu.' : 'Đồng hồ đã dừng. Kết thúc thì chốt điểm các ván đã xong.', vanMoi: () => this.vanNua(), chotDiem: () => this.ketThuc() }];
    }
    nguoi(x) {
      const s = this.state, ph = s.ph, v = s.vai[x], ten = 'DT-GiaMao', c = DL.cap[s.cap], loai = s.loai.includes(x), con = s.con.includes(x);
      const o = { toi: x, st: 'tu', giay: s.giay, tu: v === 'gia' ? c[1] : v === 'dan' ? c[0] : '', trang: v === 'trang', van: s.van + '-' + s.cap, rung: '' };
      if (ph === 'cai') return this.baoTin(x, 'Ai Là Kẻ Giả Mạo', 'Sắp phát từ khóa!', 'Cầm chắc điện thoại, đừng cho ai nhìn màn hình của bạn nha.');
      if (ph === 'chot') return this.baoTin(x, 'Ai Là Kẻ Giả Mạo', (s.diem[x] || 0) + ' điểm', 'Nhìn lên màn hình lớn xem ai dẫn đầu nhé.');
      if (!s.tat.includes(x)) return this.baoTin(x, 'Ai Là Kẻ Giả Mạo', 'Ván sau bạn vào chơi nhé!', 'Ván này đang chơi dở. Ngồi xem cả nhà tí nha.');
      if (ph === 'het') { const d = this.duoc(x, s.thang); return this.baoTin(x, s.thang === 'dan' ? 'Dân thường thắng!' : 'Phe giả mạo thắng!', d ? 'Bạn được +' + d + '!' : 'Tiếc quá!', 'Bạn là ' + this.loaiVai[v][0].toLowerCase() + '. Tổng điểm của bạn: ' + (s.diem[x] || 0) + '.'); }
      if (ph === 'doan' && s.doan[0] === x) return [ten, { ...o, st: 'doan', daGui: !!s.go[x], rung: 'doan' }];
      if (!con) return [ten, { ...o, st: 'loai', tu: '', lVai: this.loaiVai[v][0] + '!', lLoi: v === 'dan' ? 'Oan quá trời! Ngồi xem tiếp nhé, đừng tiết lộ từ khóa của bạn.' : 'Ngồi xem tiếp nhé. Suỵt, đừng tiết lộ gì hết!' }];
      if (ph === 'noi' && s.thu[s.k] === x) return [ten, { ...o, st: 'noi', rung: 'noi' + s.vong + '-' + s.k }];
      if (ph === 'bau') return [ten, { ...o, st: 'bau', bau: s.la[x] || '', ung: (s.ung || s.con).filter((y) => y !== x), rung: 'bau' + s.vong }];
      return [ten, o];
    }
    ao(x) {
      const s = this.state; if (s.ph === 'phat' && !s.xem[x]) return [800, 6000, { xem: 1 }];
      if (s.ph === 'bau' && s.con.includes(x) && !s.la[x]) { const c = (s.ung || s.con).filter((y) => y !== x).flatMap((y) => s.vai[y] !== 'dan' ? [y, y, y] : [y]); if (c.length) return [2000, 13000, { bau: xao(c)[0] }]; }
      if (s.ph === 'doan' && s.doan[0] === x && !s.go[x]) return [3000, 8000, { doan: Math.random() < 0.3 ? DL.cap[s.cap][0] : xao(DL.cap)[0][0] }];
    }
  }
  const LOP = { cho: Cho, tt: TT, ts: TS, tl: TL, gm: GM };

  // ---------- Phòng
  window.Phong = class {
    constructor(o) {
      this.khiVe = o.khiVe; this.luuLai = o.luu; this.link = o.link || ''; this.hen = {};
      this.s = { man: 'chon', tro: '', nguoi: [], uid: {}, nghi: [], doi: {}, soDoi: 0, khoa: false, hop: '', ao: [], nhac: '' }; this.mat = {};
      NAY = this; this.E = new Cho();
      const c = o.cu; if (c && c.s) { this.s = { ...this.s, ...c.s }; if (c.t && this.s.man === 'choi') { this.E = new LOP[this.s.tro](); this.E.state = { ...this.E.state, ...c.t }; if (!this.s.hop) this.E.chayTiep(); } else if (this.s.man === 'chiadoi') this.moChia(); }
      this.mocCu = ''; this.mocLuc = 0;
    }
    tatCa() { return this.s.nguoi; }
    dangChoi() { return this.s.nguoi.filter((x) => !this.s.nghi.includes(x)); }
    matMang() { return this.s.nguoi.filter((x) => this.mat[x]); }
    ve() { if (this._v) return; this._v = true; queueMicrotask(() => { this._v = false; this.veHet(); }); }
    veHet() {
      const m = this.moc(); if (m !== this.mocCu) { this.mocCu = m; this.mocLuc = Date.now(); }
      this.khiVe(this); this.henAo(); if (this.luuLai) this.luuLai(() => ({ s: this.s, t: this.s.man === 'choi' ? this.E.state : null }));
    }
    veLaptop() { this.khiVe(this, true); }
    moc() { return this.s.man + this.s.tro + this.s.hop + this.E.moc() + (this.s.man === 'chiadoi' && this.C ? this.C.state.phase + this.C.state.placed : ''); }
    // bấm hai cái liền thì cái sau không được ăn vào màn mới
    kip() { return Date.now() - this.mocLuc > (window.CHONG_BAM ?? 350); }
    bao(t) { this.s.nhac = t; clearTimeout(this._b); this._b = setTimeout(() => { this.s.nhac = ''; this.ve(); }, 4000); this.ve(); }
    noteDoi() { return this.s.tro === 'tt' ? 'Trò này không tính điểm nên bỏ dở cũng không sao.' : this.s.tro === 'gm' ? 'Ván đang chơi dở thì không tính điểm.' : 'Trò mới tính điểm từ đầu.'; }
    moHop(h) { this.E.ngung(); this.s.hop = h; this.ve(); }
    dongHop() { this.s.hop = ''; this.E.chayTiep(); this.ve(); }
    ketThuc() { this.s.hop = ''; if (this.E.ketThuc) this.E.ketThuc(); this.ve(); }
    doiE(k) { this.E.ngung(); if (this.C) this.C.ngung(); this.C = null; NAY = this; this.E = new LOP[k](); }
    veChon() { this.s.man = 'chon'; this.s.tro = ''; this.s.hop = ''; this.doiE('cho'); this.ve(); }
    chonTro(k) { this.s.tro = k; this.s.man = 'sanh'; this.s.hop = ''; this.doiE('cho'); this.ve(); }
    can() { return CO_DOI[this.s.tro] || this.s.tro === 'gm' ? 4 : 2; }
    duNguoi() { const c = this.can(); if (this.dangChoi().length >= c) return true; this.bao('Cần ít nhất ' + c + ' bạn mới chơi được.'); return false; }
    get giu() { return !!CO_DOI[this.s.tro] && this.s.soDoi > 0; }
    batDau() { if (!this.duNguoi()) return; if (CO_DOI[this.s.tro] && !this.s.soDoi) { this.moChia(); return; } this.xepMuon(); this.doiE(this.s.tro); this.s.man = 'choi'; this.s.daChoi = true; this.ve(); }
    moChia() {
      if (!this.duNguoi()) { this.s.man = 'sanh'; this.ve(); return; }
      this.doiE('cho'); this.s.man = 'chiadoi'; const n = xao(this.dangChoi()), C = this.C = new GOC.ChiaDoi();
      C.state = { names: n, n: n.length, t: Math.max(2, Math.min(8, Math.floor((n.length + 1) / 4))), tuChon: false, placed: 0, phase: 'idle', auto: false, pop: true }; C.khiDoi = () => this.ve(); C.ngung = () => clearTimeout(C.t); const go = C.go; C.go = (a) => { if (C.state.phase === 'shake') C.setState({ auto: a || C.state.auto }); else go.call(C, a); }; this.ve();
    }
    chotDoi() { const s = this.C.state, d = {}; if (s.placed < s.n) return; s.names.forEach((x, k) => { d[x] = k % s.t; }); this.s.doi = d; this.s.soDoi = s.t; this.batDau(); }
    // người đến muộn hoặc chưa có đội thì vào đội ít người nhất
    xepMuon() { if (!this.s.soDoi) return; const dem = (i) => this.dangChoi().filter((x) => this.s.doi[x] === i).length; this.s.nguoi.forEach((x) => { if (this.s.doi[x] === undefined) this.s.doi[x] = Array.from({ length: this.s.soDoi }, (_, i) => i).sort((a, b) => dem(a) - dem(b))[0]; }); }
    hetTro(lai, ten) { return { coDung: false, coDoi: false, to: 'Chốt điểm rồi!', nho: 'Màn hình lớn đang hiện bảng điểm.', nut: [nut('Chọn trò tiếp theo', () => this.veChon(), 'do'), nut(ten || 'Chơi lại trò này', lai)] }; }
    // ---- người chơi vào phòng
    nhanTen(uid, ten) {
      const cu = Object.keys(this.s.uid).find((x) => this.s.uid[x] === uid); if (!DL.ten.includes(ten) || cu === ten) return;
      const giu = this.s.uid[ten]; if (giu && !this.mat[ten] && !String(giu).startsWith('ao')) return;
      if (!this.s.nguoi.includes(ten)) { if (this.s.khoa) return; this.s.nguoi = this.s.nguoi.concat(ten); }
      if (cu) delete this.s.uid[cu];
      this.s.ao = this.s.ao.filter((x) => x !== ten); this.s.uid[ten] = uid; this.mat[ten] = false; this.xepMuon(); this.E.nguoiDoi(); if (this.s.man === 'chiadoi' && this.C && !this.C.state.names.includes(ten) && !this.C.state.placed) this.moChia(); this.ve();
    }
    tenCua(uid) { return Object.keys(this.s.uid).find((x) => this.s.uid[x] === uid); }
    coMat(uid, co) { const t = this.tenCua(uid); if (t && !!this.mat[t] === !!co) { this.mat[t] = !co; this.ve(); } }
    tin(uid, m) { if (m.nhan) { this.nhanTen(uid, m.nhan); return; } const t = this.tenCua(uid); if (t && this.s.man === 'choi' && !this.s.hop && !this.s.nghi.includes(t)) this.E.nhan(t, m); }
    // ---- bấm từ điện thoại chủ trò: tìm lại đúng nút rồi bấm giúp
    bamCT(m) {
      const go = /^onTim$/.test(m.p); if (!go && (m.moc !== this.moc() || !this.kip())) return;
      let v = this.ct()[1]; const p = m.p.split('.');
      for (let i = 0; i < p.length; i++) { if (Array.isArray(v) && m.ten !== undefined && v[p[i]] && v[p[i]].name !== m.ten) v = v.find((x) => x && x.name === m.ten); else v = v == null ? v : v[p[i]]; }
      if (typeof v === 'function') v({ target: { value: m.v, checked: m.v }, preventDefault() {} });
    }
    // ---- màn hình của từng máy
    ct() { const [m, v] = this.ctGoc(); return [m, window.NHAC ? { ...v, nhacChu: NHAC.chu() === 'Bấm để bật nhạc' ? '' : NHAC.tat ? 'Bật nhạc' : 'Tắt nhạc', batNhac: () => NHAC.batTat() } : v]; }
    ctGoc() {
      const s = this.s, E = this.E, n = this.dangChoi().length; if (s.man === 'choi') return E.ct();
      if (s.man === 'chon') return E.cho({ coDung: false, coDoi: false, goc: n + ' bạn', to: 'Chơi trò nào đây?', nho: 'Bấm ở đây hoặc bấm trên laptop đều được.', nut: Object.keys(TRO).map((k) => { const b = nut(TRO[k][1], () => this.chonTro(k), 'trang'); b.nen = TRO[k][2]; b.bong = 'rgba(75,31,69,0.35)'; return b; }) });
      if (s.man === 'sanh') return E.cho({ coDung: false, goc: n + ' bạn', coHop: true, to: s.nhac || (n ? n + ' bạn đã vào phòng' : 'Đang chờ mọi người'), nho: s.daChoi && n ? 'Mọi người vẫn ở trong phòng, không cần vào lại. Bấm nút đỏ là chơi luôn.' : 'Đủ mặt thì bấm nút đỏ. Bạn nào vào muộn vẫn chơi được.', nut: this.giu ? [nut('Giữ đội cũ, vào chơi', () => this.batDau(), 'do'), nut('Lắc lại đội', () => this.moChia())] : CO_DOI[s.tro] ? [nut('Lắc quà chia đội', () => this.moChia(), 'do')] : [nut('Bắt đầu chơi', () => this.batDau(), 'do')] });
      const C = this.C, c = C.state, xong = c.placed >= c.n;
      return E.cho({ coDung: false, goc: c.t + ' đội', coHop: true, lacHop: c.phase === 'shake' ? 'lac .5s ease-in-out infinite' : 'none', to: xong ? 'Đủ đội rồi!' : c.phase === 'idle' && !c.placed ? c.n + ' bạn, ' + c.t + ' đội' : 'Đang chia đội...', nho: xong ? 'Chốt đội là vào chơi luôn.' : 'Muốn đổi số đội thì bấm + và − trên laptop.', nut: xong ? [nut('Chốt đội, vào chơi', () => this.chotDoi(), 'do'), nut('Làm lại từ đầu', () => this.moChia())] : [nut('Lắc hộp quà', () => C.go(false), 'do'), nut('Lắc đến hết', () => C.go(true))] });
    }
    laptop() {
      const s = this.s; if (s.man === 'choi') return this.E.laptop();
      if (s.man === 'chon') return ['ChonTro', { di_Main: () => this.chonTro('tt'), di_SanhDoi: () => this.chonTro('ts'), di_SanhGiuDoi: () => this.chonTro('tl'), di_SanhGiaMao: () => this.chonTro('gm') }];
      if (s.man === 'chiadoi') { const v = this.C.renderVals(); return ['ChiaDoi', { ...v, reset: () => this.moChia(), di_TamSao: () => this.chotDoi() }]; }
      const ds = this.dangChoi(), gm = s.tro === 'gm', giu = this.giu, team = !!CO_DOI[s.tro] && !giu, moi = ds[ds.length - 1];
      const ten = ds.concat(Array(Math.max(0, 38 - ds.length)).fill('')), v = new GOC.Main({ joined: ds.length, tro: '', ten }).renderVals(), k = TRO[s.tro][0];
      return ['Main', { ...v, title: k, titleSize: s.tro === 'tt' ? 84 : gm ? 54 : 46, solo: s.tro === 'tt', gia: gm, team, giu, khoa: !giu, joinedText: ds.length, moiNhat: moi || '#25', news: s.nhac || (!moi ? 'Quét mã để vào phòng nha!' : s.daChoi && !giu ? 'Ai vào rồi thì khỏi quét lại nha!' : giu ? 'Vẫn ' + s.soDoi + ' đội cũ, điểm tính từ đầu!' : tag(moi) + ' vừa tới!'), lockLabel: s.khoa ? 'Mở phòng' : 'Khóa phòng', toggleLock: () => { s.khoa = !s.khoa; this.ve(); },
        ...maQr(this.link), moiTo: this.link ? (s.daChoi && ds.length ? 'Chỉ bạn mới tới mới cần quét:' : 'Quét mã hoặc mở:') : 'Bản chơi thử', link: this.link ? this.link.replace(/^https?:\/\//, '') : 'Máy người chơi nằm ở bên cạnh', linkFs: 22, di_ToiThay: () => this.batDau(), di_GiaMao: () => this.batDau(), di_TamLinh: () => this.batDau(), di_ChiaDoi: () => this.moChia(), di_ChonTro: () => this.veChon() }];
    }
    nguoi(ten) {
      const s = this.s, cho = (o) => ['DT-PhongCho', { toi: ten, hello: 'Chào ' + tag(ten) + ',', big: 'Vào phòng rồi!', bigSize: 46, tip: 'Giữ nguyên trang này nhé. Chủ trò bấm bắt đầu là máy bạn tự chuyển.', btn: 'Đang chờ chủ trò...', mates: [], vienDoi: '#6CC8FF', ...o }];
      if (s.nghi.includes(ten)) return cho({ hello: tag(ten) + ' ơi,', big: 'Nghỉ xíu nha!', tip: 'Muốn chơi lại thì nhắn chủ trò một tiếng.', btn: 'Đang nghỉ' });
      if (s.man === 'choi') return this.E.nguoi(ten);
      if (s.man === 'chiadoi') {
        const c = this.C.state, k = c.names.indexOf(ten), mo = c.placed + (c.phase === 'open' ? this.C.batch() : 0);
        if (k >= 0 && k < mo) { const d = DEFS[k % c.t], ban = c.names.filter((x, q) => q < mo && q % c.t === k % c.t && x !== ten); return cho({ hello: tag(ten) + ' ơi, bạn thuộc đội', big: d[0], bigSize: 56, vienDoi: d[1], tip: ban.length ? 'Đồng đội của bạn nè' : 'Bạn là người đầu tiên của đội!', btn: 'Nhìn lên màn hình lớn nhé', mates: ban.slice(0, 5).map(tag).map((x, q) => ban[q]), rung: 'doi' }); }
        return cho({ big: 'Hộp quà đang lắc!', bigSize: 40, tip: 'Sắp biết bạn ở đội nào rồi.', btn: 'Nhìn lên màn hình lớn nhé' });
      }
      return cho(this.giu && s.doi[ten] !== undefined ? { hello: 'Bạn vẫn ở đội', big: DEFS[s.doi[ten]][0], bigSize: 54, vienDoi: DEFS[s.doi[ten]][1], tip: 'Bạn vẫn ở trong phòng, không cần nhập tên lại. Chủ trò bấm bắt đầu là máy bạn tự chuyển.' } : s.daChoi ? { hello: s.man === 'sanh' ? 'Trò tiếp theo' : tag(ten) + ' ơi,', big: s.man === 'sanh' ? { tt: 'Tôi Thấy', ts: 'Tam Sao', tl: 'Tâm Linh', gm: 'Kẻ Giả Mạo' }[s.tro] : 'Chờ trò mới nha!', tip: 'Bạn vẫn ở trong phòng, không cần nhập tên lại. Chủ trò bấm bắt đầu là máy bạn tự chuyển.' } : {});
    }
    congKhai() { return { ten: DL.ten, so: DL.so, lay: this.s.nguoi.filter((x) => !this.mat[x] && !this.s.ao.includes(x)), khoa: this.s.khoa }; }
    // ---- người chơi ảo để thử một mình
    datAo(n) {
      const s = this.s; n = Math.max(0, Math.min(DL.ten.length - (s.nguoi.length - s.ao.length), n));
      while (s.ao.length < n) { const x = DL.ten.find((y) => !s.nguoi.includes(y)); if (!x) break; s.nguoi = s.nguoi.concat(x); s.ao = s.ao.concat(x); s.uid[x] = 'ao-' + x; }
      while (s.ao.length > n) { const x = s.ao[s.ao.length - 1]; s.ao = s.ao.slice(0, -1); if (s.man === 'choi') { if (!s.nghi.includes(x)) this.E.raVe(x); s.nghi = s.nghi.concat(x); s.uid[x] = ''; } else { s.nguoi = s.nguoi.filter((y) => y !== x); s.nghi = s.nghi.filter((y) => y !== x); delete s.uid[x]; delete s.doi[x]; } }
      this.xepMuon(); if (s.man === 'chiadoi') this.moChia(); this.E.nguoiDoi(); this.ve();
    }
    henAo() {
      if (this.s.man !== 'choi' || !this.E.ao || this.s.hop) return;
      for (const x of this.s.ao) {
        if (this.hen[x] || this.s.nghi.includes(x)) continue; const v = this.E.ao(x); if (!v) continue; const moc = this.moc();
        this.hen[x] = setTimeout(() => { delete this.hen[x]; if (!this.s.ao.includes(x)) return; const lai = this.s.man === 'choi' && this.E.ao && this.E.ao(x); if (lai && this.moc() === moc) this.tin(this.s.uid[x], v[2]); else this.henAo(); }, v[0] + Math.random() * (v[1] - v[0]));
      }
    }
  };
  const khoQr = {};
  window.maQr = (link) => {
    if (!link) return { qr: '', qrHop: '0 0 1 1', khongQr: true }; if (khoQr[link]) return khoQr[link];
    const q = qrcode(0, 'M'); q.addData(link); q.make(); const n = q.getModuleCount(); let d = '';
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += 'M' + x + ' ' + y + 'h1v1h-1z';
    return khoQr[link] = { qr: d, qrHop: '-2 -2 ' + (n + 4) + ' ' + (n + 4), khongQr: false };
  };
  // bỏ hàm trước khi gửi qua mạng, chỉ để lại dấu "bấm được"
  window.boHam = (v) => typeof v === 'function' ? CHAY.HAM : Array.isArray(v) ? v.map(boHam) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, boHam(x)])) : v;
  window.PHANG = phang;
})();

// Một máy bất kỳ (người chơi, chủ trò): nhận màn hình rồi hiện lên, bấm gì thì gửi về laptop
(function () {
  window.DL = window.DL || { ten: [], so: {}, ngan: {}, nick: {}, cap: [], vong: [], tu: [] };
  const LOC = {
    'DT-VaoPhong'(v, m) {
      const c = m.nho('vao', () => { const x = new GOC['DT-VaoPhong'](); x.state = { q: '', me: '' }; return x; }); c.props = { ten: v.ten, lay: v.lay };
      const r = c.renderVals(), n = v.ten.includes(c.state.me) && v.lay.includes(c.state.me); if (n) { c.state.me = ''; return LOC['DT-VaoPhong'](v, m); }
      return { ...r, phong: v.phong, hint: v.khoa ? 'Phòng đang khóa, nhờ chủ trò mở nhé.' : r.hint, di_DT_DaVao: () => m.gui({ nhan: c.state.me }) };
    },
    'DT-TamSao'(v, m) {
      const c = m.nho('ts' + v.khoaVe, () => { const x = new GOC['DT-TamSao'](); x.state = { ph: 've', mau: 0, nets: [], go: '', sai: [], bau: 0 }; x.net = null; x.noi = (d, p) => { const a = d.lastIndexOf('L') < 0 ? null : d.slice(d.lastIndexOf('L') + 1).split(' ').map(Number), b = p.split(' ').map(Number); return a && Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) < 1.6 ? d : d + ' L' + p; }; return x; });
      c.xongNet = () => m.gui({ tranh: c.state.nets }); c.state.ph = v.ph; c.state.sai = v.sai || [];
      const r = c.renderVals(), dg = (v.tr || []).find((x) => x.i === v.bau);
      return { ...r, ...v, gio: v.gio, sai: v.sai || [], guiTranh: () => m.gui({ tranh: c.state.nets, xong: 1 }), veTiep: () => m.gui({ xong: 0 }),
        gui: (e) => { e.preventDefault(); const g = c.state.go.trim(); if (g) { m.gui({ doan: g }); c.setState({ go: '' }); } },
        tranh: (v.tr || []).map((t) => ({ ...t, on: t.i === v.bau, vien: t.i === v.bau ? '#E0295A' : '#FFFFFF', bam: () => m.gui({ bau: t.i }) })), bauNote: dg ? 'Đang chọn: ' + dg.name : 'Chạm vào bức tranh bạn thích' };
    },
    'DT-GiaMao'(v, m) {
      const c = m.nho('gm' + v.van, () => { const x = new DCLogic(); x.state = { xem: false, chon: '', go: '' }; return x; }), s = c.state, set = (o) => c.setState(o), st = v.st;
      const mo = () => { set({ xem: true }); m.gui({ xem: 1 }); }, tag = (x) => DL.ngan[x] || x, chon = st === 'bau' ? (v.ung.includes(s.chon) ? s.chon : v.bau) : ''; if (st !== 'bau') s.chon = '';
      return { ...v, isTu: st === 'tu', isNoi: st === 'noi', isBau: st === 'bau', isLoai: st === 'loai', isDoan: st === 'doan', kin: !s.xem, hienTu: s.xem && !v.trang, hienTrang: s.xem && v.trang, giuNut: s.xem ? 'Thả ra là ẩn' : 'Giữ để xem', nhacNut: s.xem ? (v.trang ? 'Bạn là giấy trắng' : v.tu) : 'Giữ để xem lại từ của bạn',
        mo, dong: () => { if (c.state.xem) set({ xem: false }); }, chan: (e) => e.preventDefault(), phimMo: (e) => { if ((e.key === ' ' || e.key === 'Enter') && !s.xem) mo(); },
        ds: (v.ung || []).map((x) => { const on = chon === x; return { name: x, tag: tag(x), on, vien: on ? '#E0295A' : '#FFFFFF', nen: on ? '#FFDCE6' : '#FFFFFF', bam: () => set({ chon: x }) }; }),
        bauNho: v.bau && chon === v.bau ? 'Đã gửi phiếu. Còn giờ thì vẫn đổi được.' : 'Chọn một người, phiếu được giữ kín.', bauNut: !chon ? 'Chưa chọn ai' : v.bau === chon ? 'Đã bầu ' + tag(chon) : 'Bầu ' + tag(chon), gui: () => { if (chon && chon !== v.bau) m.gui({ bau: chon }); },
        go: s.go, onGo: (e) => set({ go: e.target.value }), guiDoan: (e) => { e.preventDefault(); if (s.go.trim()) m.gui({ doan: s.go.trim() }); }, doanNho: v.daGui ? 'Đã gửi, chờ chủ trò chấm nhé!' : '' };
    }
  };
  let am;
  function chuong() { try { am = am || new (window.AudioContext || window.webkitAudioContext)(); if (am.state === 'suspended') am.resume(); [0, 0.16, 0.32].forEach((t, i) => { const o = am.createOscillator(), g = am.createGain(); o.frequency.value = [880, 1108, 1318][i]; g.gain.setValueAtTime(0.0001, am.currentTime + t); g.gain.exponentialRampToValueAtTime(0.22, am.currentTime + t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, am.currentTime + t + 0.35); o.connect(g).connect(am.destination); o.start(am.currentTime + t); o.stop(am.currentTime + t + 0.4); }); } catch (_) {} }
  window.May = class {
    constructor(el, o) { this.el = el; Object.assign(this, { rungDuoc: true }, o); this.kho = {}; this.vung = new Vung(el, { xa: o.xa, gui: (x) => this.gui({ ...x, moc: this.v && this.v._moc }) }); el.addEventListener('pointerdown', () => { if (!am && this.rungDuoc) { try { am = new (window.AudioContext || window.webkitAudioContext)(); } catch (_) {} } }, { once: true }); }
    nho(k, f) { const n = k.slice(0, 2); if (!this.kho[n] || this.kho[n].k !== k) { const x = f(); x.khiDoi = () => this.ve(); this.kho[n] = { k, x }; } return this.kho[n].x; }
    nhan(man, v) { const r = v.rung && v.rung !== this.rungCu; if (this.man === man || v.rung) this.rungCu = v.rung; this.man = man; this.v = v; this.ve(true); if (r && this.rungDuoc) { if (navigator.vibrate) navigator.vibrate([180, 90, 180]); chuong(); this.el.animate([{ filter: 'brightness(1.7)' }, { filter: 'none' }, { filter: 'brightness(1.7)' }, { filter: 'none' }], 700); } }
    ve(ngay) { const f = () => { this._c = 0; if (this.man) this.vung.ve(this.man, LOC[this.man] ? LOC[this.man](this.v, this) : this.v, this.xa && this.v.nhacChu ? [['CT-Nhac', this.v]] : null); }; if (ngay) f(); else if (!this._c) this._c = requestAnimationFrame(f); }
  };
  // vừa khung điện thoại: giữ bề ngang 390, chiều cao co theo máy
  window.vuaKhung = (o, w, h, el, dt) => { const cao = dt ? Math.max(812, Math.min(900, Math.round(h / (w / 390)))) : 720, rong = dt ? 390 : 1280, k = Math.min(w / rong, h / cao); el.style.setProperty('--cao', cao + 'px'); el.style.width = rong + 'px'; el.style.height = cao + 'px'; el.style.transform = `translate(${Math.max(0, (w - rong * k) / 2)}px, ${dt ? 0 : Math.max(0, (h - cao * k) / 2)}px) scale(${k})`; };
  window.themCss = () => { const s = document.createElement('style'); s.textContent = CSS_MAN; document.head.appendChild(s); };
})();

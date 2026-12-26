// Máy chính: nối bộ não với màn hình lớn và bảng cài đặt chủ trò
(function () {
  window.LAPTOP = class {
    constructor(el, o) { this.vung = new Vung(el, {}); this.o = o; this.mo = false; this.hoi = false; }
    caiDat() {
      const P = this.P, dat = (x) => { Object.assign(this, x); P.ve(); };
      return ['LT-CaiDat', { dong: () => dat({ mo: false, hoi: false }), ...maQr(this.o.linkCT), qrChu: this.o.linkCT ? 'Quét bằng điện thoại của bạn rồi nhập mã chủ trò' : 'Bản chơi thử: điện thoại chủ trò nằm ở bên cạnh', toNhac: window.NHAC ? NHAC.to : 0, nhoNhac: () => NHAC.chinh(-1), toHon: () => NHAC.chinh(1), soAo: P.s.ao.length, aoTru: () => P.datAo(P.s.ao.length - 1), aoCong: () => P.datAo(P.s.ao.length + 1), lmTen: this.hoi ? 'Bấm lần nữa để xóa' : 'Làm mới', lmNen: this.hoi ? '#C21E50' : '#FFE0EC', lmChu: this.hoi ? '#FFFFFF' : '#A31445', lamMoi: () => { if (!this.hoi) { dat({ hoi: true }); return; } this.mo = this.hoi = false; this.o.lamMoi(); }, coNap: !!this.o.nap, napChu: DL.ten.length ? 'Đang có ' + DL.ten.length + ' tên. Chọn file khác nếu bạn vừa sửa.' : 'Chưa có. Chọn file du-lieu-bi-mat.json.', nap: (e) => this.o.nap && this.o.nap(e.target.files[0]) }];
    }
    ve(P) {
      this.P = P; if (window.NHAC) NHAC.theo(P); const [man, v] = P.laptop(), khoa = (f) => (e) => { if (P.kip()) f(e); }, boc = (o, sau) => { const r = {}; for (const k in o) { const x = o[k]; r[k] = typeof x === 'function' ? khoa(x) : sau && Array.isArray(x) && x[0] && typeof x[0] === 'object' ? x.map((y) => boc(y)) : x; } return r; };
      this.vung.ve(man, boc(v, true), this.mo ? [this.caiDat()] : null);
      if (this.nut) this.nut.style.display = P.s.man === 'chon' || P.s.man === 'sanh' ? '' : 'none';
    }
    datNut(el) { this.nut = el; el.addEventListener('click', () => { this.mo = true; this.P.ve(); }); }
  };
})();

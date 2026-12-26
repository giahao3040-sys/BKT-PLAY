// Bộ dựng màn hình: đọc màn trong man.js, điền giá trị rồi cập nhật đúng chỗ thay đổi
(function () {
  const SVG = 'http://www.w3.org/2000/svg';
  window.DCLogic = class { constructor(p) { this.props = p || {}; this.state = {}; } setState(o) { this.state = { ...this.state, ...o }; if (this.khiDoi) this.khiDoi(); } };
  let GOC_ANH = 'anh/';
  const HAM = '\u0192'; // dấu báo "chỗ này bấm được" khi giá trị được gửi qua mạng
  const COMP = {};
  const hole = /\{\{\s*([\w.]+)\s*\}\}/g, mot = /^\{\{\s*([\w.]+)\s*\}\}$/;
  // tìm giá trị; trả thêm đường dẫn để máy ở xa báo lại đã bấm chỗ nào
  function tim(sc, ten) {
    if (ten === 'true') return [true]; if (ten === 'false') return [false]; if (/^\d/.test(ten)) return [Number(ten)];
    const p = ten.split('.'); let s = sc;
    while (s && !(p[0] in s.v)) s = s.cha;
    if (!s) return [undefined, ten];
    let v = s.v[p[0]], d = s.d ? s.d[p[0]] : p[0];
    for (let i = 1; i < p.length; i++) { v = v == null ? undefined : v[p[i]]; d += '.' + p[i]; }
    return [v, d, s.muc];
  }
  function dien(s, sc) { const m = mot.exec(s); if (m) return tim(sc, m[1])[0]; return s.replace(hole, (_, t) => { const v = tim(sc, t)[0]; return v == null ? '' : v; }); }
  const tinh = new WeakMap();
  // phần không có chỗ điền thì dựng một lần, về sau bỏ qua luôn
  function laTinh(n) {
    if (typeof n === 'string') return !n.includes('{{');
    if (tinh.has(n)) return tinh.get(n);
    const r = !/^(sc-|dc-)/.test(n[0]) && Object.entries(n[1]).every(([k, v]) => !v.includes('{{') && !(k === 'style' && v.includes('animation'))) && n[2].every(laTinh);
    tinh.set(n, r); return r;
  }
  const khoTinh = new WeakMap();
  function doiTen(st, kf, man) { return st.replace(/animation:\s*([^;]+)/g, (_, a) => 'animation: ' + a.replace(/(^|,\s*)([a-zA-Z]\w*)(?=\s)/g, (m, x, t) => kf.includes(t) ? x + man + '_' + t : m)); }
  function nut(n, sc, ctx, key) {
    const [tag, A, C] = n, tt = laTinh(n);
    if (tt && khoTinh.has(n)) { const c = khoTinh.get(n); return c.key === key ? c : { ...c, key }; }
    const a = {}, ev = {};
    for (const k in A) {
      const s = A[k];
      if (/^on[A-Z]/.test(k)) { const m = mot.exec(s); if (m) ev[k] = tim(sc, m[1]); continue; }
      let v = s.includes('{{') ? dien(s, sc) : s;
      if (k === 'style' && typeof v === 'string' && v.includes('animation')) v = doiTen(v, ctx.kf, ctx.man);
      if (k === 'src' && typeof v === 'string' && v.startsWith('@anh/')) v = GOC_ANH + v.slice(5);
      a[k] = v;
    }
    const r = { key, tag, a, ev, c: con(C, sc, ctx, '') };
    if (tt) khoTinh.set(n, r);
    return r;
  }
  function con(ds, sc, ctx, pre) {
    const out = [];
    ds.forEach((n, i) => {
      const key = pre + i;
      if (typeof n === 'string') { out.push({ key, text: n.includes('{{') ? String(dien(n, sc) ?? '') : n }); return; }
      const [tag, A, C] = n;
      if (tag === 'sc-if') { if (dien(A.value, sc)) out.push(...con(C, sc, ctx, key + '/')); return; }
      if (tag === 'sc-for') {
        const m = mot.exec(A.list), [L, d] = tim(sc, m[1]), thay = {};
        (L || []).forEach((x, k) => {
          let q = x && typeof x === 'object' ? x.name ?? k : typeof x === 'string' ? x : k; if (thay[q]) q = q + '#' + k; thay[q] = 1;
          out.push(...con(C, { v: { [A.as]: x }, d: { [A.as]: d + '.' + k }, muc: x && x.name, cha: sc }, ctx, key + ':' + q + '/'));
        });
        return;
      }
      if (tag === 'dc-import') { const p = {}; for (const k in A) if (k !== 'name') p[k] = dien(A[k], sc); out.push(...ghep(A.name, p, key + '@')); return; }
      out.push(nut(n, sc, ctx, key));
    });
    return out;
  }
  const nho = new Map();
  function ghep(ten, p, pre) {
    const g = COMP[ten]; if (!g || !MAN[ten]) return [];
    const k = pre + ten + '|' + (p.nets ? p.nets.length + '~' + JSON.stringify(p.nets).length + '~' + JSON.stringify(p.nets).slice(-60) + p.w : JSON.stringify(p));
    if (nho.has(k)) return nho.get(k);
    const r = con(MAN[ten], { v: g(p) }, { kf: KF[ten] || [], man: ten.replace(/-/g, '_') }, pre);
    if (nho.size > 1500) nho.clear();
    nho.set(k, r); return r;
  }
  const SU = { onClick: 'click', onSubmit: 'submit', onPointerDown: 'pointerdown', onPointerMove: 'pointermove', onPointerUp: 'pointerup', onPointerLeave: 'pointerleave', onPointerCancel: 'pointercancel', onContextMenu: 'contextmenu', onKeyDown: 'keydown', onKeyUp: 'keyup' };
  function dat(el, k, v, cu, vung) {
    if (k === 'value' && el.tagName !== 'OPTION') { el._gt = v; if (document.activeElement === el && vung.xa && el.tagName === 'INPUT') return; if (el.value !== String(v ?? '')) el.value = v ?? ''; return; }
    if (k === 'checked' || k === 'disabled') { el[k] = v === '' || !!v; return; }
    if (v === cu) return;
    if (v === false && k.startsWith('aria-')) v = 'false';
    if (v == null || v === false) el.removeAttribute(k); else el.setAttribute(k, v === true ? (k.startsWith('aria-') ? 'true' : '') : v);
  }
  function tao(v, vung, svg) {
    if (v.text !== undefined) { const t = document.createTextNode(v.text); t._v = v; return t; }
    const s = svg || v.tag === 'svg', el = s ? document.createElementNS(SVG, v.tag) : document.createElement(v.tag);
    el._svg = s; el._vung = vung; el._c = []; va(el, v, vung, true); return el;
  }
  function va(el, v, vung, moi) {
    const cu = el._v; if (cu === v) return; el._v = v;
    if (v.text !== undefined) { if (!cu || cu.text !== v.text) el.nodeValue = v.text; return; }
    const ca = cu && !moi ? cu.a : {};
    for (const k in v.a) if (k !== 'value') dat(el, k, v.a[k], ca[k], vung);
    for (const k in ca) if (!(k in v.a)) el.removeAttribute(k);
    for (const k in v.ev) {
      const doi = k === 'onChange', loai = doi ? (v.a.type === 'checkbox' || v.a.type === 'file' || v.tag === 'select' ? 'change' : 'input') : SU[k];
      if (!loai) continue; const co = el._ev || (el._ev = {});
      if (!co[k]) { co[k] = true; el.addEventListener(loai, (e) => goi(el, k, e)); }
    }
    noiCon(el, v.c, vung);
    if ('value' in v.a) dat(el, 'value', v.a.value, 0, vung);
  }
  function goi(el, k, e) {
    const h = el._v.ev[k]; if (!h) return; const [f, d, muc] = h, vung = el._vung;
    if (k === 'onSubmit') e.preventDefault();
    if (typeof f === 'function') { f(e); if (vung.sauBam) vung.sauBam(); }
    else if (f === HAM && vung.gui) vung.gui({ p: d, ten: muc, v: el.type === 'checkbox' ? el.checked : el.value });
  }
  function noiCon(el, ds, vung) {
    const cu = new Map(el._c.map((x) => [x._v.key, x])), moi = [];
    for (const v of ds) {
      let x = cu.get(v.key);
      if (x && (x._v.text !== undefined ? v.text !== undefined : x._v.tag === v.tag)) { cu.delete(v.key); va(x, v, vung); } else x = tao(v, vung, el._svg && el.tagName !== 'foreignObject');
      moi.push(x);
    }
    cu.forEach((x) => { if (x.parentNode === el) el.removeChild(x); });
    let t = el.firstChild;
    for (const x of moi) { if (x === t) t = t.nextSibling; else el.insertBefore(x, t); }
    el._c = moi;
  }
  // ---- màn con dùng chung
  let LOPNV, NGUOI = {};
  COMP.NhanVat = (p) => {
    const i = typeof p.who === 'string' && p.who[0] === '#' ? Number(p.who.slice(1)) : NGUOI[p.who] ?? 25, w = Number(p.w ?? 240), face = p.face === true, [kind, upR, upL] = KIEU[i] || [0, 1, 0], h = face ? w : Math.round(w * 347 / 260);
    const d = (s, n) => s.toFixed(2) + 's ease-in-out -' + ((i * 0.73 + n) % 5).toFixed(2) + 's infinite', t = 2.4 + (i % 5) * 0.22;
    const all = kind === 1 ? 'nvDu ' + d(t * 1.25, 0) : kind === 2 ? 'nvBay ' + d(t * 1.2, 0) : ['nvNhay ' + d(t * 1.7, 0), 'nvLac ' + d(t * 1.1, 0), 'nvNhun ' + d(t * 0.62, 0)][i % 3];
    const L = (k, origin, anim) => ({ k, x: -k * w, origin, anim });
    return { alt: 'Nhân vật', w, h, src: GOC_ANH + 's' + String(i).padStart(2, '0') + '.webp', full: !face, face, fw: w * 6, ava: GOC_ANH + 'avatar.webp', aw: w * 8, ah: w * 5, ax: -(i % 8) * w, ay: -Math.floor(i / 8) * w, all, allO: kind === 1 ? '50% 3%' : '50% 95%', bong: i % 3 === 0 && kind === 0 ? 'nvBong ' + d(t * 1.7, 0) : 'none',
      layers: [L(0, kind === 2 ? '50% 63%' : '63% 86%', kind === 2 ? 'nvCanh ' + d(0.9, 0) : 'nvDuoi ' + d(t * 0.6, 1)), L(1, '37.7% 60.5%', upL ? 'nvVayT ' + d(t * 1.5, 0.35) : 'nvTayT ' + d(t * 0.8, 0.2)), L(2, '63% 60.5%', upR ? 'nvVayP ' + d(t * 1.5, 0) : 'nvTayP ' + d(t * 0.8, 0)), L(3, '50% 95%', 'none'), L(4, kind === 3 ? '50% 90%' : '50% 57%', kind === 1 ? 'none' : kind === 3 ? 'nvDauNhe ' + d(t, 0.5) : 'nvDau ' + d(t * 1.15, 0.5)), L(5, '50% 57%', 'nvKhan ' + d(t * 1.15, 0.3))] };
  };
  const MAU = window.MAU_BUT = ['#3A2140', '#E0295A', '#1C9159', '#F5A700', '#2F8FE8', '#8A5A2B'];
  COMP.TranhThat = (p) => { const w = Number(p.w); return { w, cao: Math.round(w * 0.75), net: (p.nets || []).map((x) => ({ d: x.d, m: MAU[x.c] || MAU[0] })) }; };
  for (const t of ['TranhVe', 'XepHang']) COMP[t] = (p) => new GOC[t](p).renderVals();
  // ---- một vùng màn hình
  window.Vung = class {
    constructor(el, o) { this.el = el; el._c = []; el._vung = this; Object.assign(this, o || {}); }
    ve(man, v, them) { const ctx = { kf: KF[man] || [], man: man.replace(/-/g, '_') }; let ds = con(MAN[man], { v }, ctx, man + '|'); if (them) for (const [m, x] of them) ds = ds.concat(con(MAN[m], { v: x }, { kf: KF[m] || [], man: m.replace(/-/g, '_') }, m + '|')); noiCon(this.el, ds, this); }
  };
  window.CHAY = { HAM, datNguoi: (m) => { if (JSON.stringify(m) !== JSON.stringify(NGUOI)) { NGUOI = m; nho.clear(); } }, datAnh: (g) => { GOC_ANH = g; } };
})();

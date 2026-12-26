// Nối các máy với nhau qua Firebase. Người chơi chỉ đọc được màn hình của chính mình.
(function () {
  const vai = document.documentElement.dataset.vai, $ = (x) => document.getElementById(x);
  themCss(); window.setTimeout(() => {}, 0);
  const dt = vai !== 'laptop', el = $('man'), vua = () => vuaKhung(document.body, innerWidth, innerHeight, el, dt); vua(); addEventListener('resize', vua);
  const v0 = new Vung(el, {}), loi = (to, nho) => v0.ve('DT-TamLinh', { tren: 'Game Giáng sinh BKT', to, ai: ['#0'], loi: nho });
  if (!window.CAU_HINH || !CAU_HINH.apiKey) { document.body.innerHTML = '<p style="font:700 20px/1.5 Nunito,sans-serif;padding:32px;color:#4B1F45;background:#FFF1F7;margin:0;min-height:100vh">Chưa có cấu hình Firebase.<br>Mở file app/cau-hinh.js và làm theo HUONG-DAN.md nhé.</p>'; return; }
  const may = new URLSearchParams(location.search).get('may') || '';
  const app = firebase.initializeApp(CAU_HINH, vai + may), au = app.auth(), db = app.database(), goc = location.href.replace(/[?#].*$/, '').replace(/[^/]*$/, '');
  const thuc = async () => { try { if (navigator.wakeLock) await navigator.wakeLock.request('screen'); } catch (_) {} }; addEventListener('pointerdown', thuc); addEventListener('visibilitychange', () => { if (!document.hidden) thuc(); });
  document.addEventListener('fullscreenchange', () => { const t = $('to'); if (t) t.style.display = document.fullscreenElement ? 'none' : ''; });
  const lop = $('mat'), mat = new Vung(lop, {});
  // mất mạng thì phủ màn "Đèn vừa tắt", có mạng lại thì tự gỡ
  function canhMang(sau) { let t; db.ref('.info/connected').on('value', (s) => { clearTimeout(t); if (s.val()) { lop.style.display = 'none'; sau(); } else t = setTimeout(() => { if (!dt) { $('canh').style.display = ''; return; } vuaKhung(document.body, innerWidth, innerHeight, lop, true); lop.style.display = ''; mat.ve('DT-MatMang', { noiLai: () => location.reload() }); }, 3500); if (s.val() && $('canh')) $('canh').style.display = 'none'; }); }
  const go = (o) => { const r = {}; let m; for (const k in o) if (k === '_m') m = o[k]; else r[k] = JSON.parse(o[k]); return [m, r]; };

  if (vai === 'nguoi') {
    loi('Đang vào phòng...', 'Chờ xíu nha.'); let cong = null, man = null, uid, hen = 0;
    // bấm "Đúng là mình" mà laptop chưa trả lời thì báo rõ và tự gửi lại
    const bang = document.createElement('div'); bang.setAttribute('role', 'status'); bang.style.cssText = 'display:none;position:fixed;left:16px;right:16px;top:44px;z-index:80;padding:12px 16px;border-radius:18px;background:#fff;color:#4B1F45;font:800 16px/1.45 Nunito,sans-serif;text-align:center;box-shadow:0 5px 0 #D3B6DE'; document.body.appendChild(bang);
    const noi = (t) => { bang.textContent = t; bang.style.display = t ? '' : 'none'; };
    const day = (d) => db.ref('tin').push({ u: uid, d: JSON.stringify(d) });
    const xin = (ten, lan) => { clearTimeout(hen); const c = m.kho.va; if (man || !cong || !c || c.x.state.me !== ten) { noi(''); return; }
      noi(lan < 2 ? 'Đang vào phòng...' : 'Laptop chưa trả lời. Nhờ chủ trò mở lại trang laptop nhé, máy bạn sẽ tự vào.');
      day({ nhan: ten }).catch((e) => { clearTimeout(hen); noi('Chưa gửi được: ' + (e.code || e.message) + '. Nhờ chủ trò xem lại phần Rules của Firebase nhé.'); }); hen = setTimeout(() => xin(ten, lan + 1), 3000); };
    const m = new May(el, { gui: (d) => { if (d.nhan) xin(d.nhan, 0); else day(d).catch(() => {}); } });
    const ve = () => { if (man || !cong) { clearTimeout(hen); noi(''); } if (man) { m.nhan(...go(man)); return; } if (cong) m.nhan('DT-VaoPhong', { ...cong, phong: 'BKT Giáng sinh' }); else loi('Chưa mở phòng', 'Chờ chủ trò mở máy chính nhé, trang này sẽ tự chuyển.'); };
    au.onAuthStateChanged((u) => {
      if (!u) { au.signInAnonymously().catch((e) => loi('Chưa vào được', 'Lỗi: ' + e.code)); return; } if (uid) return; uid = u.uid;
      canhMang(() => { const r = db.ref('co/' + uid); r.onDisconnect().remove(); r.set(true); });
      db.ref('cong').on('value', (s) => { cong = s.val() ? JSON.parse(s.val()) : null; if (cong) { CHAY.datNguoi(cong.so); DL.ngan = cong.ngan; } ve(); });
      db.ref('man/' + uid).on('value', (s) => { man = s.val(); ve(); });
    });
    return;
  }
  // laptop và điện thoại chủ trò: phải nhập mã
  function hoiMa(xong) {
    const st = { pin: '', pinNote: '', seen: false }, ve = () => {
      const vao = (e) => { e.preventDefault(); if (!st.pin.trim()) { st.pinNote = 'Bạn chưa nhập mã.'; ve(); return; } st.pinNote = 'Đang vào...'; ve(); au.signInWithEmailAndPassword(TAI_KHOAN, st.pin.trim()).catch((x) => { st.pinNote = /wrong|invalid|not-found/.test(x.code) ? 'Mã chưa đúng, thử lại nhé.' : 'Chưa vào được: ' + x.code; ve(); }); };
      const o = { ...st, onPin: (e) => { st.pin = e.target.value; st.pinNote = ''; ve(); } };
      if (vai === 'laptop') v0.ve('LT-DangNhap', { ...o, vao }); else v0.ve('DT-ChuTro', { ...o, head: 'Dành cho chủ trò', inGame: false, isPin: true, pinType: st.seen ? 'text' : 'password', peekLabel: st.seen ? 'Ẩn' : 'Hiện', peek: () => { st.seen = !st.seen; ve(); }, enter: vao });
    }; let vaoRoi = false;
    au.onAuthStateChanged((u) => { if (u && u.email === TAI_KHOAN) { if (!vaoRoi) { vaoRoi = true; xong(u.uid); } } else ve(); });
  }
  if (vai === 'chutro') {
    hoiMa((uid) => {
      const m = new May(el, { xa: true, rungDuoc: false, gui: (d) => db.ref('tin').push({ u: uid, r: 'ct', d: JSON.stringify(d) }) });
      db.ref('cong').on('value', (s) => { if (s.val()) CHAY.datNguoi(JSON.parse(s.val()).so); }); canhMang(() => {});
      db.ref('man/chutro').on('value', (s) => { if (s.val()) m.nhan(...go(s.val())); else loi('Chưa mở máy chính', 'Mở trang laptop trước nhé, máy này sẽ tự chuyển.'); });
    });
    return;
  }
  hoiMa(async (uid) => {
    let P, cong = '', luuHen = 0; const cu = {}, co = {};
    const L = new LAPTOP(el, { linkCT: goc + 'chutro.html', lamMoi, nap });
    // chỉ gửi phần vừa đổi
    function gui(noi, ten, v) {
      const o = { _m: ten }; for (const k in v) { const j = JSON.stringify(boHam(v[k])); if (j !== undefined) o[k] = j; } const c = cu[noi] || {}, d = {}; let n = 0;
      if (c._m !== ten) { cu[noi] = o; db.ref('man/' + noi).set(o); return; }
      for (const k in o) if (o[k] !== c[k]) { d[k] = o[k]; n++; } for (const k in c) if (!(k in o)) { d[k] = null; n++; } if (n) { cu[noi] = o; db.ref('man/' + noi).update(d); }
    }
    function ve(p, chiLaptop) {
      L.ve(p); if (chiLaptop) return; const [a, b] = p.ct(); gui('chutro', a, { ...b, _moc: p.moc() });
      const giu = new Set(['chutro']); p.s.nguoi.forEach((t) => { const u = p.s.uid[t]; if (!u || u.startsWith('ao')) return; giu.add(u); const [m, v] = p.nguoi(t); gui(u, m, v); });
      Object.keys(cu).forEach((u) => { if (!giu.has(u)) { delete cu[u]; db.ref('man/' + u).remove(); } });
      const c = JSON.stringify({ ...p.congKhai(), ngan: DL.ngan }); if (c !== cong) { cong = c; db.ref('cong').set(c); }
    }
    function mo(l) { if (P) P.E.ngung(); P = window.P = new Phong({ khiVe: ve, cu: l, link: goc, luu: (f) => { if (!luuHen) luuHen = setTimeout(() => { luuHen = 0; db.ref('luu').set(JSON.stringify(f())); }, 1200); } }); P.s.nguoi.forEach((t) => { const u = P.s.uid[t]; P.mat[t] = !!u && !u.startsWith('ao') && !co[u]; }); P.ve(); }
    async function lamMoi() { await db.ref('man').remove(); for (const k in cu) delete cu[k]; mo(null); }
    async function nap(f) { try { const d = JSON.parse(await f.text()); if (!d.ten || !d.tu) throw 0; await db.ref('bimat').set(JSON.stringify(d)); window.DL = d; CHAY.datNguoi(d.so); cong = ''; mo(null); L.mo = true; P.ve(); } catch (_) { P.bao('File này không đúng, chọn lại nhé.'); alert('File này không đúng. Chọn file du-lieu-bi-mat.json nhé.'); } }
    const bm = (await db.ref('bimat').get()).val(); if (bm) { window.DL = JSON.parse(bm); CHAY.datNguoi(DL.so); }
    const c0 = (await db.ref('co').get()).val() || {}; Object.assign(co, c0); await db.ref('man').remove(); await db.ref('tin').remove();
    const l = (await db.ref('luu').get()).val(); mo(l && bm ? JSON.parse(l) : null); L.datNut($('caidat')); NHAC.gan($('nhac'), () => { if (P) P.ve(); }); $('nhac').style.display = ''; if (!bm) { L.mo = true; P.ve(); }
    db.ref('co').on('child_added', (s) => { co[s.key] = 1; P.coMat(s.key, true); }); db.ref('co').on('child_removed', (s) => { delete co[s.key]; P.coMat(s.key, false); });
    db.ref('tin').on('child_added', (s) => { const x = s.val(); s.ref.remove(); let d; try { d = JSON.parse(x.d); } catch (_) { return; } try { if (x.r === 'ct') { if (x.u === uid) P.bamCT(d); } else if (d.nhan) { delete cu[x.u]; P.tin(x.u, d); P.ve(); } else P.tin(x.u, d); } catch (e) { console.error(e); } });
    // laptop tắt thì phòng tự đóng, mở lại thì phòng tự mở
    const rc = db.ref('cong'); canhMang(() => { rc.onDisconnect().remove(); if (cong) rc.set(cong); }); rc.on('value', (s) => { if (!s.val() && cong) rc.set(cong); });
    addEventListener('beforeunload', () => { if (P) db.ref('luu').set(JSON.stringify({ s: P.s, t: P.s.man === 'choi' ? P.E.state : null })); });
    $('to').addEventListener('click', () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen(); });
  });
})();

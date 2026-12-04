/* ==========================================================
   سامانه هوشمند مدیریت حمل‌ونقل ثمین‌بار
   فایل اصلی برنامه (بدون نیاز به نصب یا سرور)
   ========================================================== */
(function () {
'use strict';

/* ---------- ابزارهای عمومی ---------- */
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const FA = '۰۱۲۳۴۵۶۷۸۹';
const toFa = s => String(s == null ? '' : s).replace(/[0-9]/g, d => FA[d]);
const toEn = s => String(s == null ? '' : s)
  .replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))
  .replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
;
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const num = v => { const n = parseFloat(toEn(v).replace(/٫/g, '.').replace(/[^0-9.\-]/g, '')); return isNaN(n) ? 0 : n; };
const sum = (arr, f) => arr.reduce((a, x) => a + (f ? f(x) : x), 0);
const group = (arr, f) => arr.reduce((m, x) => { const k = f(x); (m[k] = m[k] || []).push(x); return m; }, {});
const sep = n => { const s = Math.round(n).toString(); return s.replace(/\B(?=(\d{3})+(?!\d))/g, '٬'); };
const fnum = n => toFa(sep(num(n) < 0 ? -num(n) : num(n)).replace(/٬/g, '٬')).replace(/^/, num(n) < 0 ? '\u200E−' : '');
const fdec = (n, d) => toFa((Math.round(n * Math.pow(10, d || 1)) / Math.pow(10, d || 1)).toString().replace('.', '٫'));

/* ---------- تقویم شمسی ---------- */
const BR = [-61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097, 2192, 2262, 2324, 2394, 2456, 3178];
const div = (a, b) => ~~(a / b), mod = (a, b) => a - ~~(a / b) * b;
function jalCal(jy) {
  let bl = BR.length, gy = jy + 621, leapJ = -14, jp = BR[0], jm, jump = 0, leap, leapG, march, n, i;
  for (i = 1; i < bl; i++) {
    jm = BR[i]; jump = jm - jp;
    if (jy < jm) break;
    leapJ += div(jump, 33) * 8 + div(mod(jump, 33), 4); jp = jm;
  }
  n = jy - jp;
  leapJ += div(n, 33) * 8 + div(mod(n, 33) + 3, 4);
  if (mod(jump, 33) === 4 && jump - n === 4) leapJ++;
  leapG = div(gy, 4) - div((div(gy, 100) + 1) * 3, 4) - 150;
  march = 20 + leapJ - leapG;
  if (jump - n < 6) n = n - jump + div(jump + 4, 33) * 33;
  leap = mod(mod(n + 1, 33) - 1, 4); if (leap === -1) leap = 4;
  return { leap, gy, march };
}
function g2d(gy, gm, gd) {
  let d = div((gy + div(gm - 8, 6) + 100100) * 1461, 4) + div(153 * mod(gm + 9, 12) + 2, 5) + gd - 34840408;
  return d - div(div(gy + 100100 + div(gm - 8, 6), 100) * 3, 4) + 752;
}
function d2g(jdn) {
  let j = 4 * jdn + 139361631;
  j += div(div(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908;
  const i = div(mod(j, 1461), 4) * 5 + 308;
  const gd = div(mod(i, 153), 5) + 1, gm = mod(div(i, 153), 12) + 1;
  return { gy: div(j, 1461) - 100100 + div(8 - gm, 6), gm, gd };
}
function j2d(jy, jm, jd) { const r = jalCal(jy); return g2d(r.gy, 3, r.march) + (jm - 1) * 31 - div(jm, 7) * (jm - 7) + jd - 1; }
function d2j(jdn) {
  const gy = d2g(jdn).gy; let jy = gy - 621; const r = jalCal(jy), f = g2d(gy, 3, r.march); let k = jdn - f, jm, jd;
  if (k >= 0) { if (k <= 185) return { jy, jm: 1 + div(k, 31), jd: mod(k, 31) + 1 }; k -= 186; }
  else { jy--; k += 179; if (r.leap === 1) k++; }
  return { jy, jm: 7 + div(k, 30), jd: mod(k, 30) + 1 };
}
const isLeapJ = y => jalCal(y).leap === 0;
const monthLen = (y, m) => m <= 6 ? 31 : m <= 11 ? 30 : (isLeapJ(y) ? 30 : 29);
const pad = n => (n < 10 ? '0' : '') + n;
const MONTHS = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];
const WEEKD = ['یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه', 'شنبه'];
function todayJ() { const d = new Date(); const j = d2j(g2d(d.getFullYear(), d.getMonth() + 1, d.getDate())); return { y: j.jy, m: j.jm, d: j.jd }; }
const todayStr = () => { const t = todayJ(); return t.y + '/' + pad(t.m) + '/' + pad(t.d); };
function parseDate(s) {
  s = toEn(s || '').trim(); const m = s.match(/^(\d{4})[\/\-.](\d{1,2})[\/\-.](\d{1,2})$/); if (!m) return null;
  const y = +m[1], mo = +m[2], d = +m[3];
  if (y < 1300 || y > 1600 || mo < 1 || mo > 12 || d < 1 || d > monthLen(y, mo)) return null;
  return y + '/' + pad(mo) + '/' + pad(d);
}
const dayNum = s => { const p = parseDate(s); if (!p) return null; const a = p.split('/').map(Number); return j2d(a[0], a[1], a[2]); };
const diffDays = (s, from) => { const a = dayNum(s), b = dayNum(from || todayStr()); return a == null || b == null ? null : a - b; };
const fdate = s => s ? toFa(s) : '—';
function addDays(s, n) { const j = d2j(dayNum(s) + n); return j.jy + '/' + pad(j.jm) + '/' + pad(j.jd); }
function weekdayOf(s) { const d = dayNum(s); const g = d2g(d); return WEEKD[new Date(g.gy, g.gm - 1, g.gd).getDay()]; }
const longDate = s => { const a = s.split('/').map(Number); return weekdayOf(s) + ' ' + toFa(a[2]) + ' ' + MONTHS[a[1] - 1] + ' ' + toFa(a[0]); };
const ym = s => (s || '').slice(0, 7);

/* ---------- آیکون‌ها ---------- */
const IC = {
  dashboard: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
  truck: '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.62l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M16 13H8"/><path d="M16 17H8"/><path d="M10 9H8"/>',
  clip: '<path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/><path d="M9 12h6"/><path d="M9 16h6"/>',
  building: '<path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/><path d="M10 6h4"/><path d="M10 10h4"/><path d="M10 14h4"/><path d="M10 18h4"/>',
  up: '<path d="M22 7l-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/>',
  down: '<path d="M22 17l-8.5-8.5-5 5L2 7"/><path d="M16 17h6v-6"/>',
  wallet: '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
  calc: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 6h8"/><path d="M16 14v4"/><path d="M16 10h.01"/><path d="M12 10h.01"/><path d="M8 10h.01"/><path d="M12 14h.01"/><path d="M8 14h.01"/><path d="M12 18h.01"/><path d="M8 18h.01"/>',
  archive: '<rect x="2" y="3" width="20" height="5" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8"/><path d="M10 12h4"/>',
  chart: '<path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
  settings: '<path d="M21 4h-7"/><path d="M10 4H3"/><path d="M21 12h-9"/><path d="M8 12H3"/><path d="M21 20h-5"/><path d="M12 20H3"/><path d="M14 2v4"/><path d="M8 10v4"/><path d="M16 18v4"/>',
  menu: '<path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h16"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
  edit: '<path d="M17 3a2.85 2.85 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>',
  trash: '<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  warn: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5"/><path d="M12 3v12"/>',
  print: '<path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
  cal: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/>',
  chevL: '<path d="m15 18-6-6 6-6"/>',
  chevR: '<path d="m9 18 6-6-6-6"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  drop: '<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/>',
  eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
  coin: '<circle cx="12" cy="12" r="10"/><path d="M12 6v12"/><path d="M15 9.5c0-1.4-1.3-2.5-3-2.5s-3 1.1-3 2.5 1.3 2.2 3 2.5 3 1.1 3 2.5-1.3 2.5-3 2.5-3-1.1-3-2.5"/>',
  scale: '<path d="M12 3v18"/><path d="M5 21h14"/><path d="m3 7 9-4 9 4"/><path d="M3 7l-1 7a4 4 0 0 0 8 0Z"/><path d="M21 7l-1 7a4 4 0 0 1-8 0Z" transform="translate(2 0)"/>',
  refresh: '<path d="M3 12a9 9 0 0 1 15-6.7L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15 6.7L3 16"/><path d="M8 16H3v5"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>'
};
const ico = (n, s) => '<svg class="ic" viewBox="0 0 24 24" width="' + (s || 20) + '" height="' + (s || 20) + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (IC[n] || '') + '</svg>';

/* ---------- ذخیره‌سازی ---------- */
const KEY = 'samin_bar_system_v1';
const ENTS = ['vehicles', 'drivers', 'clients', 'missions', 'waybills', 'contracts', 'incomes', 'expenses', 'documents'];
const defaultSettings = () => ({
  company: 'شرکت حمل‌ونقل فرآورده‌های نفتی ثمین‌بار یاسوج (سهامی خاص)',
  shortName: 'ثمین‌بار',
  latin: 'SAMIN BAR',
  title: 'سامانه هوشمند مدیریت حمل‌ونقل ثمین‌بار',
  regNo: '3973', phone: '', address: 'یاسوج',
  currency: 'تومان', theme: 'light', accent: 'gold', collapsed: false, alertDays: 30,
  authUser: 'admin', authHash: '', passChanged: false, lastBackup: '', sampleLoaded: false
});
let DB = null;
function emptyDB() { const d = { v: 1, settings: defaultSettings() }; ENTS.forEach(e => d[e] = []); return d; }
function hashPass(p) {
  let h1 = 0xdeadbeef ^ 7, h2 = 0x41c6ce57 ^ 7; const s = 'smn|' + p + '|bar';
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}
const DEFAULT_PASS = 'Samin@1405';
function normalizeDB(d) {
  const base = emptyDB(); base.settings.authHash = hashPass(DEFAULT_PASS); if (!d || typeof d !== 'object') return base;
  base.settings = Object.assign(base.settings, d.settings || {});
  ENTS.forEach(e => { base[e] = Array.isArray(d[e]) ? d[e].filter(x => x && typeof x === 'object' && x.id) : []; });
  if (!base.settings.authHash) base.settings.authHash = hashPass(DEFAULT_PASS);
  return base;
}
function loadDB() {
  let raw = null; try { raw = localStorage.getItem(KEY); } catch (e) { }
  if (raw) { try { return normalizeDB(JSON.parse(raw)); } catch (e) { console.warn('داده ناسازگار', e); } }
  const d = normalizeDB(null); return d;
}
let saveErr = false;
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(DB)); saveErr = false; return true; }
  catch (e) { if (!saveErr) toast('حافظهٔ مرورگر پر است؛ لطفاً از اطلاعات پشتیبان بگیرید و فایل‌های پیوست را کم کنید.', 'error'); saveErr = true; return false; }
}
const S = () => DB.settings;
const CUR = () => S().currency || 'تومان';
const money = n => fnum(n) + ' ' + CUR();
function moneyShort(n) {
  const a = Math.abs(num(n)), s = n < 0 ? '\u200E−' : '';
  if (a >= 1e9) return s + fdec(a / 1e9, 2) + ' میلیارد';
  if (a >= 1e6) return s + fdec(a / 1e6, 1) + ' میلیون';
  return s + fnum(a);
}
const get = (ent, id) => DB[ent].find(x => x.id === id);
const nm = (ent, id, f) => { const r = get(ent, id); return r ? (f ? f(r) : r.name || r.plate || r.number) : '—'; };

/* ---------- پیام‌ها، پنجره‌ها ---------- */
function toast(msg, type) {
  let box = $('#toasts'); if (!box) { box = document.createElement('div'); box.id = 'toasts'; document.body.appendChild(box); }
  const t = document.createElement('div'); t.className = 'toast ' + (type || 'success');
  t.innerHTML = '<span class="ti">' + ico(type === 'error' ? 'warn' : type === 'info' ? 'info' : 'check', 18) + '</span><span>' + esc(msg) + '</span>';
  box.appendChild(t); requestAnimationFrame(() => t.classList.add('in'));
  setTimeout(() => { t.classList.remove('in'); setTimeout(() => t.remove(), 300); }, type === 'error' ? 5200 : 3200);
}
let modalStack = [];
function openModal(o) {
  const ov = document.createElement('div'); ov.className = 'modal-ov';
  ov.innerHTML = '<div class="modal ' + (o.size || '') + '" role="dialog" aria-modal="true"><div class="modal-h"><h3>' + (o.icon ? '<span class="mi">' + ico(o.icon, 20) + '</span>' : '') + esc(o.title) + '</h3><button class="icon-btn" data-x aria-label="بستن">' + ico('x', 18) + '</button></div><div class="modal-b"></div>' + (o.noFooter ? '' : '<div class="modal-f"></div>') + '</div>';
  const body = $('.modal-b', ov); if (typeof o.body === 'string') body.innerHTML = o.body; else body.appendChild(o.body);
  const foot = $('.modal-f', ov);
  const api = { el: ov, body, close() { ov.classList.remove('in'); setTimeout(() => ov.remove(), 200); modalStack = modalStack.filter(m => m !== api); if (o.onClose) o.onClose(); } };
  (o.buttons || []).forEach(b => {
    const bt = document.createElement('button'); bt.type = 'button'; bt.className = 'btn ' + (b.cls || 'ghost'); bt.innerHTML = (b.icon ? ico(b.icon, 18) : '') + esc(b.label);
    bt.addEventListener('click', () => { if (b.action) { const r = b.action(api); if (r === false) return; } if (!b.keep) api.close(); });
    if (foot) foot.appendChild(bt);
  });
  $('[data-x]', ov).addEventListener('click', api.close);
  ov.addEventListener('mousedown', e => { if (e.target === ov && !o.sticky) api.close(); });
  document.body.appendChild(ov); modalStack.push(api); requestAnimationFrame(() => ov.classList.add('in'));
  const f = $('input:not([type=hidden]),select,textarea', body); if (f && !o.noFocus && !window.matchMedia('(pointer:coarse)').matches) setTimeout(() => f.focus(), 120);
  return api;
}
document.addEventListener('keydown', e => { if (e.key === 'Escape' && modalStack.length) modalStack[modalStack.length - 1].close(); });
function confirmBox(o) {
  return new Promise(res => {
    let done = false; const fin = v => { if (!done) { done = true; res(v); } };
    openModal({
      title: o.title || 'تأیید عملیات', icon: o.danger ? 'warn' : 'info', size: 'sm', noFocus: true, onClose: () => fin(false),
      body: '<p class="confirm-t">' + o.text + '</p>' + (o.typed ? '<label class="fld"><span>برای ادامه، کلمهٔ «' + esc(o.typed) + '» را بنویسید</span><input id="cfType" autocomplete="off"></label>' : ''),
      buttons: [{ label: 'انصراف', cls: 'ghost' }, {
        label: o.ok || 'تأیید', cls: o.danger ? 'danger' : 'primary', keep: true, action: m => {
          if (o.typed && $('#cfType', m.el).value.trim() !== o.typed) { toast('عبارت تأیید درست نیست.', 'error'); return false; }
          fin(true); m.close(); return false;
        }
      }]
    });
  });
}
function downloadFile(name, content, mime) {
  const blob = new Blob([content], { type: mime || 'text/plain' }); const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
function toCSV(cols, rows) {
  const q = v => { v = String(v == null ? '' : v); return /[",\n\r]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
  return '\ufeff' + [cols.map(c => q(c.l)).join(',')].concat(rows.map(r => cols.map(c => q(c.csv ? c.csv(r) : (c.sv ? c.sv(r) : ''))).join(','))).join('\r\n');
}
function printHTML(html) {
  let box = $('#printDoc'); if (!box) { box = document.createElement('div'); box.id = 'printDoc'; document.body.appendChild(box); }
  box.innerHTML = html; document.body.classList.add('print-doc');
  const off = () => { document.body.classList.remove('print-doc'); window.removeEventListener('afterprint', off); };
  window.addEventListener('afterprint', off); setTimeout(() => window.print(), 80);
}

/* ---------- ثابت‌ها ---------- */
const PRODUCTS = ['بنزین', 'گازوئیل', 'نفت سفید', 'نفت کوره', 'نفتا', 'گاز مایع'];
const M_STATUS = ['ثبت اولیه', 'آماده بارگیری', 'بارگیری شده', 'در حال حمل', 'تخلیه شده', 'تسویه شده', 'لغو شده'];
const M_DONE = ['تخلیه شده', 'تسویه شده'];
const M_CLOSED = ['تخلیه شده', 'تسویه شده', 'لغو شده'];
const INC_CATS = ['درآمد حمل', 'دریافت از کارفرما', 'سایر درآمدها'];
const RECEIPT = 'دریافت از کارفرما';
const EXP_CATS = ['کرایه رانندگان', 'پرداخت پیمانکاران', 'تعمیرات', 'بیمه', 'هزینه‌های اداری', 'سایر هزینه‌ها'];
const STATUS_TONE = {
  'ثبت اولیه': 'gray', 'آماده بارگیری': 'blue', 'بارگیری شده': 'violet', 'در حال حمل': 'amber', 'تخلیه شده': 'teal', 'تسویه شده': 'green', 'لغو شده': 'red',
  'فعال': 'green', 'غیرفعال': 'gray', 'در تعمیر': 'amber', 'همکاری فعال': 'green', 'قطع همکاری': 'red', 'مرخصی': 'amber', 'تعلیق': 'amber',
  'پایان‌یافته': 'gray', 'معلق': 'amber', 'صادر شده': 'blue', 'تحویل شده': 'green', 'ابطال شده': 'red'
};

/* ---------- اطلاعات نمونهٔ آزمایشی ---------- */
function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function buildSample() {
  const r = rng(1405), pick = a => a[Math.floor(r() * a.length)], ri = (a, b) => a + Math.floor(r() * (b - a + 1));
  const T = todayStr(), mk = o => Object.assign({ id: uid(), sample: true }, o);
  const out = {}; ENTS.forEach(e => out[e] = []);
  const names = ['حمید نمونه‌پور', 'رضا آزمایشی', 'مهدی فرضی', 'سعید تستی', 'کامران نمونه', 'بهزاد آزمایشی'];
  out.drivers = names.map((n, i) => mk({ name: n, phone: '0910000000' + (i + 1), nationalId: '000000000' + (i + 1), licenseNo: 'نمونه-' + (9001 + i), licenseExpiry: i === 2 ? addDays(T, 21) : addDays(T, 300 + i * 90), vehicleId: '', status: i === 5 ? 'مرخصی' : 'همکاری فعال', notes: 'راننده نمونهٔ آزمایشی' }));
  const types = ['تانکر ده‌چرخ', 'کشنده تانکردار', 'تانکر ده‌چرخ', 'کشنده تانکردار', 'تانکر شش‌چرخ', 'تانکر ده‌چرخ'];
  const caps = [32000, 36000, 32000, 36000, 14000, 32000];
  out.vehicles = types.map((t, i) => mk({
    plate: (10 + i * 7) + ' ب ' + (200 + i * 53) + ' ایران 78', type: t, chassis: 'NMN' + (100000 + i * 777), engine: 'ENG' + (50000 + i * 311), capacity: caps[i],
    owner: i < 4 ? 'شرکت (نمونه)' : 'مالک نمونه ' + (i - 3), driverId: out.drivers[i].id,
    insuranceDate: i === 0 ? addDays(T, 12) : addDays(T, 150 + i * 40), inspectionDate: i === 1 ? addDays(T, -5) : addDays(T, 200 + i * 30),
    status: i === 4 ? 'در تعمیر' : 'فعال', notes: 'خودروی نمونهٔ آزمایشی'
  }));
  out.drivers.forEach((d, i) => d.vehicleId = out.vehicles[i].id);
  const cl = ['شرکت نمونه پخش سوخت زاگرس', 'شرکت نمونه پالایش جنوب', 'شرکت نمونه انرژی بویراحمد', 'شرکت نمونه پتروکوه'];
  out.clients = cl.map((n, i) => mk({ name: n, contact: ['آقای نمونه', 'خانم آزمایشی', 'آقای فرضی', 'خانم تستی'][i], phone: '0740000000' + (i + 1), nationalId: '1000000000' + (i + 1), address: 'نشانی نمونه — یاسوج', notes: 'کارفرمای نمونهٔ آزمایشی' }));
  const cdef = [
    ['ق-1404-01', 0, 'حمل بنزین از شیراز به یاسوج', 'انبار نفت شیراز', 'انبار نفت یاسوج', 'بنزین', 2000, 850000, .18, 'فعال', addDays(T, -300), addDays(T, 18)],
    ['ق-1404-02', 1, 'حمل گازوئیل از اصفهان به یاسوج', 'انبار نفت اصفهان', 'انبار نفت یاسوج', 'گازوئیل', 3000, 1150000, .2, 'فعال', addDays(T, -250), addDays(T, 120)],
    ['ق-1405-01', 2, 'حمل نفت سفید به دهدشت', 'انبار نفت شیراز', 'دهدشت', 'نفت سفید', 1200, 980000, .16, 'فعال', addDays(T, -100), addDays(T, 200)],
    ['ق-1403-07', 3, 'حمل نفت کوره به گچساران', 'پالایشگاه بندرعباس', 'گچساران', 'نفت کوره', 1500, 1300000, .22, 'پایان‌یافته', addDays(T, -420), addDays(T, -40)]
  ];
  out.contracts = cdef.map(c => mk({ number: c[0], clientId: out.clients[c[1]].id, subject: c[2], origin: c[3], destination: c[4], product: c[5], tonnage: c[6], rate: c[7], amount: c[6] * c[7], contractorCost: Math.round(c[6] * c[7] * c[8]), startDate: c[10], endDate: c[11], status: c[9], notes: 'قرارداد نمونهٔ آزمایشی' }));
  const act = out.contracts.slice(0, 3), N = 128, list = [];
  for (let i = 0; i < N; i++) list.push(i < 8 ? ri(0, 7) : ri(0, 335));
  list.sort((a, b) => b - a);
  list.forEach((off, i) => {
    const ct = pick(act), v = out.vehicles[ri(0, 5)], date = addDays(T, -off), w = Math.round((v.capacity * .74 / 1000 + (r() - .5)) * 10) / 10;
    let st; if (off > 25) st = r() < .04 ? 'لغو شده' : 'تسویه شده'; else if (off > 8) st = r() < .5 ? 'تسویه شده' : 'تخلیه شده'; else st = pick(['ثبت اولیه', 'آماده بارگیری', 'بارگیری شده', 'در حال حمل', 'در حال حمل', 'تخلیه شده']);
    const m = mk({ number: String(1001 + i), date, clientId: ct.clientId, contractId: ct.id, origin: ct.origin, destination: ct.destination, product: ct.product, weight: w, waybillNo: '', remittanceNo: String(700000 + i * 3), driverId: v.driverId, vehicleId: v.id, rate: ct.rate, status: st, notes: '' });
    out.missions.push(m);
    const total = Math.round(w * ct.rate), pct = ct.contractorCost / ct.amount;
    if (['بارگیری شده', 'در حال حمل', 'تخلیه شده', 'تسویه شده'].includes(st)) {
      const wb = mk({ number: String(50000 + i), date, missionId: m.id, unloadWeight: M_DONE.includes(st) ? Math.round((w - r() * .06) * 100) / 100 : '', status: M_DONE.includes(st) ? 'تحویل شده' : 'صادر شده', notes: '' });
      m.waybillNo = wb.number; out.waybills.push(wb);
    }
    if (st === 'لغو شده') return;
    if (M_DONE.includes(st)) out.incomes.push(mk({ date: addDays(date, 2), category: 'درآمد حمل', amount: total, clientId: m.clientId, missionId: m.id, contractId: m.contractId, refNo: 'ف-' + (2000 + i), description: 'کرایه حمل مأموریت ' + m.number }));
    if (st === 'تسویه شده') out.incomes.push(mk({ date: addDays(date, 20), category: RECEIPT, amount: total, clientId: m.clientId, missionId: m.id, contractId: m.contractId, refNo: 'ر-' + (3000 + i), description: 'دریافت وجه مأموریت ' + m.number }));
    if (M_DONE.includes(st)) {
      out.expenses.push(mk({ date: addDays(date, 1), category: 'کرایه رانندگان', amount: Math.round(total * .22 / 1000) * 1000, driverId: m.driverId, vehicleId: m.vehicleId, missionId: m.id, contractId: m.contractId, payee: out.drivers.find(d => d.id === m.driverId).name, refNo: '', description: 'کرایه راننده مأموریت ' + m.number }));
      out.expenses.push(mk({ date: addDays(date, 1), category: 'پرداخت پیمانکاران', amount: Math.round(total * pct / 1000) * 1000, missionId: m.id, contractId: m.contractId, payee: 'پیمانکار نمونه', description: 'سهم پیمانکار مأموریت ' + m.number }));
      if (r() < .5) out.expenses.push(mk({ date: addDays(date, 1), category: 'سایر هزینه‌ها', amount: ri(18, 45) * 100000, missionId: m.id, contractId: m.contractId, payee: 'عوارض و سوخت', description: 'عوارض و هزینهٔ راه مأموریت ' + m.number }));
    }
  });
  const t0 = todayJ();
  for (let k = 0; k < 12; k++) {
    let y = t0.y, mo = t0.m - k; if (mo < 1) { mo += 12; y--; }
    const base = y + '/' + pad(mo) + '/';
    const lim = (k === 0) ? t0.d : 28; if (lim < 3) continue;
    out.expenses.push(mk({ date: base + pad(Math.min(5, lim)), category: 'هزینه‌های اداری', amount: ri(18, 26) * 1000000, payee: 'دفتر مرکزی', description: 'حقوق و هزینه‌های اداری ماهانه' }));
    out.expenses.push(mk({ date: base + pad(Math.min(12, lim)), category: 'تعمیرات', amount: ri(5, 20) * 1000000, vehicleId: pick(out.vehicles).id, payee: 'تعمیرگاه نمونه', description: 'تعمیر و نگهداری ناوگان' }));
    if (k % 3 === 0) out.expenses.push(mk({ date: base + pad(Math.min(15, lim)), category: 'بیمه', amount: ri(15, 30) * 1000000, payee: 'بیمهٔ نمونه', description: 'قسط بیمهٔ ناوگان' }));
    if (k % 4 === 1) out.incomes.push(mk({ date: base + pad(Math.min(10, lim)), category: 'سایر درآمدها', amount: ri(4, 12) * 1000000, description: 'درآمد متفرقهٔ نمونه' }));
  }
  out.documents = [
    mk({ title: 'بیمه‌نامهٔ شخص ثالث ناوگان', type: 'بیمه‌نامه', related: 'ناوگان', date: addDays(T, -330), expiry: addDays(T, 35), file: null, notes: 'سند نمونه' }),
    mk({ title: 'پروانهٔ فعالیت حمل‌ونقل', type: 'مجوز', related: 'شرکت', date: addDays(T, -700), expiry: addDays(T, 400), file: null, notes: 'سند نمونه' }),
    mk({ title: 'اساسنامهٔ شرکت', type: 'اداری', related: 'شرکت', date: '1398/05/10', expiry: '', file: null, notes: 'سند نمونه' })
  ];
  return out;
}
function loadSample() {
  const s = buildSample(); ENTS.forEach(e => DB[e] = DB[e].concat(s[e]));
  S().sampleLoaded = true; save();
}
const hasSample = () => ENTS.some(e => DB[e].some(x => x.sample));

/* ---------- انتخاب تاریخ شمسی ---------- */
function dateField(name, val, extra) {
  return '<div class="dfield"><input class="in" data-date name="' + name + '" value="' + esc(toFa(val || '')) + '" placeholder="' + toFa('1405/01/01') + '" inputmode="numeric" autocomplete="off" ' + (extra || '') + '><button type="button" class="dp-btn" tabindex="-1" aria-label="انتخاب تاریخ">' + ico('cal', 18) + '</button></div>';
}
let DP = null;
function closeDP() { if (DP) { DP.el.remove(); DP = null; } }
function openDP(inp) {
  closeDP();
  const cur = parseDate(inp.value) || todayStr(); const a = cur.split('/').map(Number);
  DP = { el: document.createElement('div'), inp, y: a[0], m: a[1] }; DP.el.className = 'dp'; document.body.appendChild(DP.el);
  renderDP(); placeDP();
}
function placeDP() {
  const r = DP.inp.getBoundingClientRect(), w = DP.el.offsetWidth, h = DP.el.offsetHeight;
  let left = Math.min(Math.max(8, r.left + r.width / 2 - w / 2), window.innerWidth - w - 8), top = r.bottom + 6;
  if (top + h > window.innerHeight - 8) top = Math.max(8, r.top - h - 6);
  DP.el.style.left = left + 'px'; DP.el.style.top = top + 'px';
}
function renderDP() {
  const { y, m, inp } = DP, sel = parseDate(inp.value), t = todayStr(), len = monthLen(y, m);
  const first = (new Date(...(() => { const g = d2g(j2d(y, m, 1)); return [g.gy, g.gm - 1, g.gd]; })()).getDay() + 1) % 7;
  let ys = ''; for (let i = y - 70; i <= y + 15; i++) ys += '<option value="' + i + '"' + (i === y ? ' selected' : '') + '>' + toFa(i) + '</option>';
  let ms = MONTHS.map((n, i) => '<option value="' + (i + 1) + '"' + (i + 1 === m ? ' selected' : '') + '>' + n + '</option>').join('');
  let cells = ''; for (let i = 0; i < first; i++) cells += '<span></span>';
  for (let d = 1; d <= len; d++) { const s = y + '/' + pad(m) + '/' + pad(d); cells += '<button type="button" data-d="' + d + '" class="' + (s === sel ? 'sel ' : '') + (s === t ? 'today' : '') + (((first + d - 1) % 7) === 6 ? ' fri' : '') + '">' + toFa(d) + '</button>'; }
  DP.el.innerHTML = '<div class="dp-h"><button type="button" class="icon-btn" data-nav="-1" aria-label="ماه قبل">' + ico('chevR', 18) + '</button><select data-m>' + ms + '</select><select data-y>' + ys + '</select><button type="button" class="icon-btn" data-nav="1" aria-label="ماه بعد">' + ico('chevL', 18) + '</button></div><div class="dp-w">' + ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'].map(x => '<span>' + x + '</span>').join('') + '</div><div class="dp-g">' + cells + '</div><div class="dp-f"><button type="button" data-today>امروز</button><button type="button" data-clear>پاک کردن</button></div>';
}
function setDateVal(inp, v) { inp.value = toFa(v); inp.dispatchEvent(new Event('input', { bubbles: true })); inp.dispatchEvent(new Event('change', { bubbles: true })); }
document.addEventListener('click', e => {
  const df = e.target.closest('.dfield');
  if (df && !e.target.closest('.dp')) { const inp = $('input', df); if (!DP || DP.inp !== inp) openDP(inp); else if (e.target.closest('.dp-btn')) closeDP(); return; }
  if (DP) {
    const dpEl = e.target.closest('.dp');
    if (!dpEl) { closeDP(); return; }
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.d) { setDateVal(DP.inp, DP.y + '/' + pad(DP.m) + '/' + pad(+b.dataset.d)); closeDP(); }
    else if (b.dataset.nav) { DP.m += +b.dataset.nav; if (DP.m > 12) { DP.m = 1; DP.y++; } if (DP.m < 1) { DP.m = 12; DP.y--; } renderDP(); }
    else if ('today' in b.dataset) { setDateVal(DP.inp, todayStr()); closeDP(); }
    else if ('clear' in b.dataset) { DP.inp.value = ''; DP.inp.dispatchEvent(new Event('change', { bubbles: true })); closeDP(); }
  }
});
document.addEventListener('change', e => {
  if (DP && e.target.closest && e.target.closest('.dp')) { if (e.target.dataset.m) DP.m = +e.target.value; if (e.target.dataset.y) DP.y = +e.target.value; renderDP(); }
  const t = e.target; if (t.matches && t.matches('[data-date]')) { const p = parseDate(t.value); if (p) t.value = toFa(p); }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeDP(); });
window.addEventListener('resize', () => { if (DP) placeDP(); });
document.addEventListener('input', e => {
  const t = e.target; if (!t.matches) return;
  if (t.matches('[data-money]')) {
    const pos = t.selectionStart || 0, nd = toEn(t.value.slice(0, pos)).replace(/\D/g, '').length, raw = toEn(t.value).replace(/\D/g, '').replace(/^0+(?=\d)/, '');
    t.value = raw ? toFa(sep(+raw)) : ''; let c = 0, i = 0; for (; i < t.value.length && c < nd; i++) if (/[۰-۹]/.test(t.value[i])) c++;
    try { t.setSelectionRange(i, i); } catch (_) { }
  } else if (t.matches('[data-num],[data-tel],[data-date]')) {
    const p = t.selectionStart, v = toFa(t.value); if (v !== t.value) { t.value = v; try { t.setSelectionRange(p, p); } catch (_) { } }
  }
});

/* ---------- ساخت فرم از روی تعریف فیلدها ---------- */
const LBL = {
  vehicles: r => toFa(r.plate) + (r.type ? ' — ' + r.type : ''), drivers: r => r.name, clients: r => r.name,
  contracts: r => toFa(r.number) + ' — ' + nm('clients', r.clientId), missions: r => toFa(r.number) + ' — ' + nm('clients', r.clientId) + ' (' + toFa(r.date) + ')'
};
const refOpts = (ent) => DB[ent].slice().sort((a, b) => LBL[ent](a).localeCompare(LBL[ent](b), 'fa')).map(r => ({ v: r.id, l: LBL[ent](r) + (r.sample ? ' [نمونه]' : '') }));
function fieldHTML(f, val) {
  let inner, v = val == null ? '' : val;
  const common = 'name="' + f.k + '" ' + (f.req ? 'required ' : '');
  if (f.t === 'select') inner = '<select class="in" ' + common + '>' + (f.req && !f.blank ? '' : '<option value="">— انتخاب کنید —</option>') + f.opts.map(o => '<option' + (o === v ? ' selected' : '') + '>' + esc(o) + '</option>').join('') + '</select>';
  else if (f.t === 'ref') inner = '<select class="in" ' + common + '><option value="">— انتخاب کنید —</option>' + refOpts(f.ref).map(o => '<option value="' + o.v + '"' + (o.v === v ? ' selected' : '') + '>' + esc(o.l) + '</option>').join('') + '</select>';
  else if (f.t === 'area') inner = '<textarea class="in" rows="3" ' + common + '>' + esc(toFa(v)) + '</textarea>';
  else if (f.t === 'date') inner = dateField(f.k, v);
  else if (f.t === 'money') inner = '<input class="in" data-money inputmode="numeric" autocomplete="off" ' + common + 'value="' + (v !== '' ? toFa(sep(+v)) : '') + '">';
  else if (f.t === 'num') inner = '<input class="in" data-num inputmode="decimal" autocomplete="off" ' + common + 'value="' + esc(toFa(v)) + '">';
  else if (f.t === 'tel') inner = '<input class="in" data-tel inputmode="tel" autocomplete="off" ' + common + 'value="' + esc(toFa(v)) + '">';
  else inner = '<input class="in" type="text" autocomplete="off" ' + common + 'value="' + esc(toFa(v)) + '">';
  return '<label class="fld' + (f.w ? ' w-' + f.w : '') + '" data-k="' + f.k + '"><span>' + esc(f.l) + (f.req ? '<b class="rq">*</b>' : '') + '</span>' + inner + (f.hint ? '<small>' + f.hint + '</small>' : '') + '<em class="ferr"></em></label>';
}
const normText = s => toEn(String(s || '')).replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/\s+/g, ' ').trim();
function readForm(e, form) {
  const data = {}, errs = {};
  e.fields.forEach(f => {
    const el = form.elements[f.k]; if (!el) return; const raw = el.value; let v = raw;
    if (f.t === 'money') { v = raw.trim() === '' ? '' : num(raw); }
    else if (f.t === 'num') { const t = toEn(raw).replace(/٫/g, '.').trim(); if (t !== '' && !/^-?\d+(\.\d+)?$/.test(t)) errs[f.k] = 'فقط عدد وارد کنید'; v = t === '' ? '' : parseFloat(t); }
    else if (f.t === 'date') { const t = raw.trim(); if (t) { const p = parseDate(t); if (!p) errs[f.k] = 'تاریخ نامعتبر است (نمونه: ۱۴۰۵/۰۱/۱۵)'; v = p || ''; } else v = ''; }
    else if (f.t === 'select' || f.t === 'ref') v = raw;
    else v = normText(raw);
    if (f.req && (v === '' || v == null) && !errs[f.k]) errs[f.k] = 'تکمیل این بخش الزامی است';
    if (f.pattern && v && !f.pattern.test(v)) errs[f.k] = f.patMsg || 'قالب وارد‌شده درست نیست';
    if (f.min != null && v !== '' && typeof v === 'number' && v < f.min) errs[f.k] = f.min > 0 ? 'مقدار باید بزرگ‌تر از صفر باشد' : 'مقدار نامعتبر است';
    data[f.k] = v;
  });
  return { data, errs };
}
function showErrs(form, errs) {
  $$('.fld', form).forEach(l => { const m = errs[l.dataset.k]; l.classList.toggle('bad', !!m); const em = $('.ferr', l); if (em) em.textContent = m || ''; });
  const first = Object.keys(errs)[0]; if (first && form.elements[first]) { form.elements[first].focus(); const l = form.elements[first].closest('.fld'); if (l) l.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
}
const keyNorm = v => toEn(String(v || '')).replace(/[\s\-_.]/g, '').toLowerCase();
function openForm(key, rec, preset, done) {
  const e = ENT[key], isNew = !rec; const base = rec || Object.assign({}, e.defaults ? e.defaults() : {}, preset || {});
  const form = document.createElement('form'); form.className = 'form-grid'; form.noValidate = true; form.autocomplete = 'off';
  form.innerHTML = e.fields.map(f => fieldHTML(f, base[f.k])).join('') + (e.formExtra ? e.formExtra() : '');
  if (rec && rec.sample) form.insertAdjacentHTML('afterbegin', '<div class="note w-full">این یک اطلاعات نمونهٔ آزمایشی است. پس از ذخیرهٔ ویرایش، از حالت «نمونه» خارج و به‌عنوان اطلاعات واقعی ثبت می‌شود.</div>');
  const submit = () => {
    const { data, errs } = readForm(e, form);
    if (!Object.keys(errs).length) {
      (e.unique || []).forEach(u => { const v = data[u[0]]; if (v && DB[key].some(x => x.id !== (rec && rec.id) && keyNorm(x[u[0]]) === keyNorm(v))) errs[u[0]] = 'این ' + u[1] + ' قبلاً ثبت شده است'; });
      if (e.validate) { const r = e.validate(data, rec); if (r) Object.assign(errs, typeof r === 'string' ? { [e.fields[0].k]: r } : r); }
    }
    showErrs(form, errs);
    if (Object.keys(errs).length) { toast('لطفاً موارد مشخص‌شده را اصلاح کنید.', 'error'); return false; }
    let out;
    if (rec) { out = rec; Object.assign(rec, data); delete rec.sample; } else { out = Object.assign({ id: uid() }, data); DB[key].push(out); }
    if (e.after) e.after(out, isNew);
    if (save()) toast(isNew ? e.single + ' جدید با موفقیت ثبت شد.' : 'تغییرات با موفقیت ذخیره شد.');
    if (done) done(out); else route();
    return true;
  };
  const m = openModal({
    title: (isNew ? 'ثبت ' : 'ویرایش ') + e.single, icon: isNew ? 'plus' : 'edit', size: 'lg', body: form, sticky: true,
    buttons: [{ label: 'انصراف', cls: 'ghost' }, { label: isNew ? 'ثبت اطلاعات' : 'ذخیره تغییرات', cls: 'primary', icon: 'check', keep: true, action: mm => { if (submit()) mm.close(); return false; } }]
  });
  form.addEventListener('submit', ev => { ev.preventDefault(); if (submit()) m.close(); });
  if (e.hook) { const run = ev => e.hook(form, ev && ev.target && ev.target.name, isNew); form.addEventListener('input', run); form.addEventListener('change', run); e.hook(form, null, isNew, true); }
  return m;
}
async function delRec(key, id) {
  const e = ENT[key], rec = get(key, id); if (!rec) return;
  const refs = (REFS[key] || []).map(r => [r[2], DB[r[0]].filter(x => x[r[1]] === id).length]).filter(x => x[1]);
  if (refs.length) { openModal({ title: 'حذف ممکن نیست', icon: 'warn', size: 'sm', body: '<p class="confirm-t">«' + esc(e.label(rec)) + '» در این بخش‌ها استفاده شده است:</p><ul class="plain">' + refs.map(x => '<li>' + x[0] + ': <b>' + fnum(x[1]) + '</b> مورد</li>').join('') + '</ul><p class="muted">ابتدا آن موارد را حذف یا ویرایش کنید؛ یا برای کنار گذاشتن، وضعیت را «غیرفعال» قرار دهید.</p>', buttons: [{ label: 'متوجه شدم', cls: 'primary' }] }); return; }
  if (!await confirmBox({ title: 'حذف ' + e.single, danger: true, ok: 'بله، حذف شود', text: 'آیا از حذف «<b>' + esc(e.label(rec)) + '</b>» مطمئن هستید؟ این کار قابل بازگشت نیست.' })) return;
  DB[key] = DB[key].filter(x => x.id !== id);
  if (key === 'vehicles') DB.drivers.forEach(d => { if (d.vehicleId === id) d.vehicleId = ''; });
  if (key === 'drivers') DB.vehicles.forEach(v => { if (v.driverId === id) v.driverId = ''; });
  save(); toast(e.single + ' حذف شد.', 'info'); route();
}
const REFS = {
  vehicles: [['missions', 'vehicleId', 'مأموریت‌ها'], ['expenses', 'vehicleId', 'هزینه‌ها']],
  drivers: [['missions', 'driverId', 'مأموریت‌ها'], ['expenses', 'driverId', 'هزینه‌ها']],
  clients: [['missions', 'clientId', 'مأموریت‌ها'], ['contracts', 'clientId', 'قراردادها'], ['incomes', 'clientId', 'درآمدها']],
  contracts: [['missions', 'contractId', 'مأموریت‌ها'], ['incomes', 'contractId', 'درآمدها'], ['expenses', 'contractId', 'هزینه‌ها']],
  missions: [['waybills', 'missionId', 'بارنامه‌ها'], ['incomes', 'missionId', 'درآمدها'], ['expenses', 'missionId', 'هزینه‌ها']]
};

/* ---------- نمای فهرستی (جدول، جست‌وجو، فیلتر، چاپ، CSV) ---------- */
const UI = {};
const badge = (s, tone) => '<span class="badge ' + (tone || STATUS_TONE[s] || 'gray') + '">' + esc(s) + '</span>';
const sampleTag = r => r && r.sample ? ' <span class="stag">نمونه</span>' : '';
const kv = (l, v) => '<div class="kv"><span>' + l + '</span><b>' + (v === '' || v == null ? '—' : v) + '</b></div>';
const cmp = (a, b) => (typeof a === 'number' && typeof b === 'number') ? a - b : String(a == null ? '' : a).localeCompare(String(b == null ? '' : b), 'fa', { numeric: true });
function mountList(cfg, host) {
  const st = UI[cfg.id] = UI[cfg.id] || { q: '', from: '', to: '', status: '', sk: cfg.defSort ? cfg.defSort[0] : null, sd: cfg.defSort ? cfg.defSort[1] : 1, page: 1 };
  const L = c => typeof c.l === 'function' ? c.l() : c.l;
  host.innerHTML = '<div class="stats" data-stats></div><div class="card toolbar"><div class="sbox">' + ico('search', 18) + '<input class="in" data-q placeholder="' + (cfg.ph || 'جست‌وجو در همین فهرست…') + '" value="' + esc(toFa(st.q)) + '"></div>' +
    (cfg.statuses ? '<select class="in" data-st><option value="">' + (cfg.statusAll || 'همهٔ وضعیت‌ها') + '</option>' + cfg.statuses.map(s => '<option' + (s === st.status ? ' selected' : '') + '>' + s + '</option>').join('') + '</select>' : '') +
    (cfg.dateKey ? '<div class="range"><span>از</span>' + dateField('from', st.from) + '<span>تا</span>' + dateField('to', st.to) + '</div>' : '') +
    (cfg.filters || []).map(f => '<select class="in" data-flt="' + f.id + '"><option value="">' + f.l + '</option>' + f.opts().map(o => '<option value="' + esc(o.v) + '"' + (o.v === st['f_' + f.id] ? ' selected' : '') + '>' + esc(o.l) + '</option>').join('') + '</select>').join('') +
    '<button class="btn ghost sm" data-reset>پاک کردن فیلترها</button><span class="tb-r"><span class="count" data-count></span>' +
    '<button class="btn ghost sm" data-csv>' + ico('download', 16) + 'خروجی اکسل</button><button class="btn ghost sm" data-print>' + ico('print', 16) + 'چاپ / PDF</button></span></div><div class="card table-card" data-table></div><div class="pager" data-pager></div>';
  const tbl = $('[data-table]', host);
  const getRows = () => {
    let rows = cfg.rows(); const q = keyNorm2(st.q);
    if (q) rows = rows.filter(r => keyNorm2(cfg.cols.map(c => c.v(r)).join(' ') + ' ' + (cfg.extraSearch ? cfg.extraSearch(r) : '')).includes(q));
    if (cfg.dateKey) { if (st.from) rows = rows.filter(r => (r[cfg.dateKey] || '') >= st.from); if (st.to) rows = rows.filter(r => (r[cfg.dateKey] || '') <= st.to); }
    if (cfg.statuses && st.status) rows = rows.filter(r => r[cfg.statusKey || 'status'] === st.status);
    (cfg.filters || []).forEach(f => { if (st['f_' + f.id]) rows = rows.filter(r => f.test(r, st['f_' + f.id])); });
    if (st.sk != null && cfg.cols[st.sk]) { const c = cfg.cols[st.sk]; rows = rows.slice().sort((a, b) => cmp(c.v(a), c.v(b)) * st.sd); }
    return rows;
  };
  const PER = 15;
  const update = () => {
    const rows = getRows(), pages = Math.max(1, Math.ceil(rows.length / PER)); if (st.page > pages) st.page = pages;
    const part = rows.slice((st.page - 1) * PER, st.page * PER);
    $('[data-count]', host).textContent = fnum(rows.length) + ' ردیف';
    const sb = $('[data-stats]', host); if (cfg.stats) { sb.innerHTML = cfg.stats(rows).map(s => '<div class="stat ' + (s.tone || '') + '"><span>' + s.l + '</span><b>' + s.v + '</b></div>').join(''); } else sb.remove();
    if (!rows.length) {
      const filtered = st.q || st.from || st.to || st.status || (cfg.filters || []).some(f => st['f_' + f.id]);
      tbl.innerHTML = '<div class="empty">' + ico(cfg.icon || 'file', 40) + '<h4>' + (filtered ? 'نتیجه‌ای پیدا نشد' : (cfg.emptyT || 'هنوز موردی ثبت نشده است')) + '</h4><p>' + (filtered ? 'عبارت جست‌وجو یا فیلترها را تغییر دهید.' : (cfg.emptyS || 'برای شروع، اولین مورد را ثبت کنید.')) + '</p>' + (!filtered && cfg.onAdd ? '<button class="btn primary" data-add>' + ico('plus', 18) + cfg.addLabel + '</button>' : '') + '</div>';
      $('[data-pager]', host).innerHTML = ''; return;
    }
    tbl.innerHTML = '<div class="tscroll"><table class="tbl"><thead><tr>' + cfg.cols.map((c, i) => '<th class="' + (c.cls || '') + (st.sk === i ? ' sorted' : '') + '" data-sort="' + i + '">' + L(c) + (st.sk === i ? '<i>' + (st.sd > 0 ? '▲' : '▼') + '</i>' : '') + '</th>').join('') + (cfg.rowBtns ? '<th class="act-h"></th>' : '') + '</tr></thead><tbody>' +
      part.map(r => '<tr data-id="' + r.id + '"' + (cfg.onRow ? ' class="clk"' : '') + '>' + cfg.cols.map(c => '<td class="' + (c.cls || '') + '" data-label="' + esc(L(c)) + '">' + (c.h ? c.h(r) : esc(toFa(c.v(r)))) + '</td>').join('') + (cfg.rowBtns ? '<td class="act" data-label="عملیات">' + cfg.rowBtns(r) + '</td>' : '') + '</tr>').join('') + '</tbody></table></div>';
    $('[data-pager]', host).innerHTML = pages > 1 ? '<button class="btn ghost sm" data-pg="-1"' + (st.page === 1 ? ' disabled' : '') + '>' + ico('chevR', 16) + 'قبلی</button><span>صفحهٔ ' + fnum(st.page) + ' از ' + fnum(pages) + '</span><button class="btn ghost sm" data-pg="1"' + (st.page === pages ? ' disabled' : '') + '>بعدی' + ico('chevL', 16) + '</button>' : '';
  };
  const on = (sel, ev, fn) => { const el = $(sel, host); if (el) el.addEventListener(ev, fn); };
  on('[data-q]', 'input', ev => { st.q = toEn(ev.target.value); st.page = 1; update(); });
  on('[data-st]', 'change', ev => { st.status = ev.target.value; st.page = 1; update(); });
  $$('[data-flt]', host).forEach(el => el.addEventListener('change', ev => { st['f_' + el.dataset.flt] = ev.target.value; st.page = 1; update(); }));
  $$('input[data-date]', host).forEach(el => el.addEventListener('change', () => { st[el.name] = parseDate(el.value) || ''; st.page = 1; update(); }));
  on('[data-reset]', 'click', () => { Object.keys(st).forEach(k => { if (k === 'q' || k === 'from' || k === 'to' || k === 'status' || k.startsWith('f_')) st[k] = ''; }); mountList(cfg, host); });
  on('[data-csv]', 'click', () => { const rows = getRows(); if (!rows.length) { toast('ردیفی برای خروجی وجود ندارد.', 'error'); return; } downloadFile((cfg.csvName || cfg.id) + '-' + todayStr().replace(/\//g, '') + '.csv', toCSV((cfg.csvCols || cfg.cols).map(c => ({ l: L(c).replace(/<[^>]+>/g, ''), csv: c.csv || c.v })), rows), 'text/csv;charset=utf-8'); toast('فایل اکسل (CSV) آماده و دریافت شد.'); });
  on('[data-print]', 'click', () => {
    const rows = getRows(); if (!rows.length) { toast('ردیفی برای چاپ وجود ندارد.', 'error'); return; }
    const flt = [st.q && 'جست‌وجو: ' + toFa(st.q), st.from && 'از تاریخ: ' + toFa(st.from), st.to && 'تا تاریخ: ' + toFa(st.to), st.status && 'وضعیت: ' + st.status].filter(Boolean).join(' — ');
    printHTML(printHead(cfg.title, flt) + '<table class="ptbl"><thead><tr>' + cfg.cols.map(c => '<th>' + L(c) + '</th>').join('') + '</tr></thead><tbody>' + rows.map(r => '<tr>' + cfg.cols.map(c => '<td class="' + (c.cls || '') + '">' + (c.h ? c.h(r) : esc(toFa(c.v(r)))) + '</td>').join('') + '</tr>').join('') + '</tbody></table><p class="pfoot">تعداد ردیف‌ها: ' + fnum(rows.length) + (cfg.printSum ? ' — ' + cfg.printSum(rows) : '') + '</p>');
  });
  host.onclick = ev => {
    const t = ev.target;
    const th = t.closest('[data-sort]'); if (th) { const i = +th.dataset.sort; if (st.sk === i) st.sd = -st.sd; else { st.sk = i; st.sd = 1; } update(); return; }
    const pg = t.closest('[data-pg]'); if (pg) { st.page += +pg.dataset.pg; update(); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    if (t.closest('[data-add]')) { cfg.onAdd(); return; }
    const ab = t.closest('[data-act]'); if (ab) { ev.stopPropagation(); cfg.onAct(ab.dataset.act, ab.dataset.id); return; }
    const tr = t.closest('tr.clk'); if (tr && !t.closest('a,button,input')) cfg.onRow(tr.dataset.id);
  };
  update();
}
const keyNorm2 = s => toEn(String(s || '')).replace(/ي/g, 'ی').replace(/ك/g, 'ک').toLowerCase().replace(/\s+/g, '');
function printHead(title, flt) {
  return '<div class="phead"><img src="assets/logo.svg" alt=""><div><h2>' + esc(S().company) + '</h2><p>' + esc(title) + '</p></div><div class="pmeta"><span>تاریخ گزارش: ' + toFa(todayStr()) + '</span>' + (S().regNo ? '<span>شمارهٔ ثبت: ' + esc(toFa(S().regNo)) + '</span>' : '') + '</div></div>' + (flt ? '<p class="pflt">' + flt + '</p>' : '');
}

/* ---------- محاسبات مالی (یک منبع واحد برای جلوگیری از دوباره‌شماری) ---------- */
// درآمد = «درآمد حمل» + «سایر درآمدها». «دریافت از کارفرما» فقط وصول نقدی است و در سود نمی‌آید.
const isRev = i => i.category !== RECEIPT;
const mTotal = m => Math.round(num(m.weight) * num(m.rate));
const inRange = (d, f, t) => (!f || d >= f) && (!t || d <= t);
function finOf(inc, exp) {
  const rev = sum(inc.filter(isRev), i => num(i.amount)), cost = sum(exp, x => num(x.amount)), rec = sum(inc.filter(i => !isRev(i)), i => num(i.amount));
  return { rev, cost, profit: rev - cost, receipts: rec };
}
const finRange = (f, t) => finOf(DB.incomes.filter(i => inRange(i.date, f, t)), DB.expenses.filter(x => inRange(x.date, f, t)));
const finBy = (prop, id) => finOf(DB.incomes.filter(i => i[prop] === id), DB.expenses.filter(x => x[prop] === id));
function clientFin(id) {
  const inc = DB.incomes.filter(i => i.clientId === id), freight = sum(inc.filter(i => i.category === 'درآمد حمل'), i => num(i.amount)), rec = sum(inc.filter(i => !isRev(i)), i => num(i.amount));
  return { freight, receipts: rec, balance: freight - rec };
}
function contractFin(c) {
  const ms = DB.missions.filter(m => m.contractId === c.id && M_DONE.includes(m.status)), carried = sum(ms, m => num(m.weight)), a = finBy('contractId', c.id);
  const planned = num(c.amount) - num(c.contractorCost);
  return { planned, margin: num(c.amount) ? planned / num(c.amount) * 100 : 0, carried, progress: num(c.tonnage) ? Math.min(100, carried / num(c.tonnage) * 100) : 0, remain: Math.max(0, num(c.tonnage) - carried), rev: a.rev, cost: a.cost, actual: a.profit, count: DB.missions.filter(m => m.contractId === c.id).length };
}
function alertList() {
  const days = +S().alertDays || 30, L = [];
  const chk = (date, what, who, ent, id) => { if (!date) return; const d = diffDays(date); if (d == null || d > days) return; L.push({ d, date, what, who, ent, id, level: d < 0 ? 'bad' : d <= 7 ? 'warn' : 'soon' }); };
  DB.vehicles.filter(v => v.status !== 'غیرفعال').forEach(v => { chk(v.insuranceDate, 'بیمهٔ خودرو', toFa(v.plate), 'vehicles', v.id); chk(v.inspectionDate, 'معاینهٔ فنی خودرو', toFa(v.plate), 'vehicles', v.id); chk(v.trackingExpiry, 'دیپگیری خودرو', toFa(v.plate), 'vehicles', v.id); chk(v.activityExpiry, 'مجوز فعالیت خودرو', toFa(v.plate), 'vehicles', v.id); });
  DB.drivers.filter(d => d.status !== 'قطع همکاری').forEach(d => chk(d.licenseExpiry, 'گواهینامهٔ راننده', d.name, 'drivers', d.id));
  DB.drivers.filter(d => d.status !== 'قطع همکاری').forEach(d => { chk(d.warehouseCardExpiry, 'کارت ورود به انبار راننده', d.name, 'drivers', d.id); chk(d.safetyCardExpiry, 'کارت ایمنی راننده', d.name, 'drivers', d.id); chk(d.healthCardExpiry, 'کارت سلامت راننده', d.name, 'drivers', d.id); });
  DB.contracts.filter(c => c.status === 'فعال').forEach(c => chk(c.endDate, 'پایان قرارداد', toFa(c.number), 'contracts', c.id));
  DB.documents.forEach(x => chk(x.expiry, 'انقضای سند', x.title, 'documents', x.id));
  return L.sort((a, b) => a.d - b.d);
}
function dateCell(s) {
  if (!s) return '—'; const d = diffDays(s), days = +S().alertDays || 30; let c = '', t = '';
  if (d != null && d < 0) { c = 'bad'; t = 'منقضی شده'; } else if (d != null && d <= days) { c = 'warn'; t = fnum(d) + ' روز مانده'; }
  return '<span class="dcell ' + c + '">' + toFa(s) + (t ? '<small>' + t + '</small>' : '') + '</span>';
}

/* ---------- تعریف بخش‌ها ---------- */
const F = (k, l, t, o) => Object.assign({ k, l, t }, o || {});
const col = (l, f, o) => Object.assign({ l, v: f }, o || {});
const rb = (extra) => r => '<div class="rb">' + (extra ? extra(r) : '') + '<button class="icon-btn" data-act="edit" data-id="' + r.id + '" title="ویرایش">' + ico('edit', 17) + '</button><button class="icon-btn dng" data-act="del" data-id="' + r.id + '" title="حذف">' + ico('trash', 17) + '</button></div>';
const xbtn = (act, icon, title) => r => '<button class="icon-btn gold" data-act="' + act + '" data-id="' + r.id + '" title="' + title + '">' + ico(icon, 17) + '</button>';
const mget = id => get('missions', id) || {};
const drvName = id => nm('drivers', id), vehPlate = id => { const v = get('vehicles', id); return v ? toFa(v.plate) : '—'; };
const cname = id => nm('clients', id);
const nextNum = (key, f, start) => { const n = DB[key].map(x => parseInt(toEn(x[f]).replace(/\D/g, ''), 10)).filter(x => !isNaN(x)); return String(n.length ? Math.max.apply(null, n) + 1 : start); };
const dupCheck = (data, rec, key, fields, msg) => DB[key].some(x => x.id !== (rec && rec.id) && fields.every(f => String(x[f] == null ? '' : x[f]) === String(data[f] == null ? '' : data[f]))) ? msg : null;
const ENT = {};

ENT.vehicles = {
  title: 'مدیریت ناوگان', sub: 'ثبت و پیگیری خودروها، تانکرها و مدارک آن‌ها', single: 'خودرو', icon: 'truck', add: 'افزودن خودرو', label: r => toFa(r.plate),
  unique: [['plate', 'شمارهٔ پلاک'], ['chassis', 'شمارهٔ شاسی'], ['engine', 'شمارهٔ موتور']], statuses: ['فعال', 'در تعمیر', 'غیرفعال'], defSort: null,
  fields: [F('plate', 'شمارهٔ پلاک', 'text', { req: 1, hint: 'نمونه: ۱۲ ب ۳۴۵ ایران ۷۸' }), F('type', 'نوع خودرو', 'select', { req: 1, opts: ['تانکر ده‌چرخ', 'تانکر شش‌چرخ', 'کشنده تانکردار', 'کشنده با نیمه‌یدک تانکر', 'سایر'] }),
    F('chassis', 'شمارهٔ شاسی'), F('engine', 'شمارهٔ موتور'), F('capacity', 'ظرفیت تانکر (لیتر)', 'num', { min: 1 }), F('owner', 'نام مالک'),
    F('driverId', 'راننده مربوطه', 'ref', { ref: 'drivers' }), F('status', 'وضعیت فعالیت', 'select', { req: 1, opts: ['فعال', 'در تعمیر', 'غیرفعال'] }),
    F('insuranceDate', 'تاریخ پایان بیمه', 'date'), F('inspectionDate', 'تاریخ پایان معاینهٔ فنی', 'date'), F('trackingExpiry', 'تاریخ انقضای دیپگیری', 'date'), F('activityExpiry', 'تاریخ انقضای فعالیت', 'date'), F('notes', 'توضیحات', 'area', { w: 'full' })],
  defaults: () => ({ status: 'فعال' }),
  cols: [col('شمارهٔ پلاک', r => r.plate, { h: r => '<b>' + toFa(esc(r.plate)) + '</b>' + sampleTag(r) }), col('نوع', r => r.type), col('ظرفیت (لیتر)', r => num(r.capacity), { h: r => fnum(r.capacity), cls: 'n' }), col('مالک', r => r.owner),
    col('راننده', r => drvName(r.driverId)), col('بیمه تا', r => r.insuranceDate, { h: r => dateCell(r.insuranceDate) }), col('معاینه فنی تا', r => r.inspectionDate, { h: r => dateCell(r.inspectionDate) }), col('دیپگیری تا', r => r.trackingExpiry, { h: r => dateCell(r.trackingExpiry) }), col('فعالیت تا', r => r.activityExpiry, { h: r => dateCell(r.activityExpiry) }),
    col('وضعیت', r => r.status, { h: r => badge(r.status) })],
  extraSearch: r => (r.chassis || '') + ' ' + (r.engine || ''),
  stats: rows => [{ l: 'تعداد خودروها', v: fnum(rows.length) }, { l: 'فعال', v: fnum(rows.filter(r => r.status === 'فعال').length), tone: 'good' }, { l: 'در تعمیر / غیرفعال', v: fnum(rows.filter(r => r.status !== 'فعال').length), tone: 'warn' }, { l: 'مجموع ظرفیت (لیتر)', v: fnum(sum(rows, r => num(r.capacity))) }],
  after(v) { DB.drivers.forEach(d => { if (v.driverId && d.id === v.driverId) d.vehicleId = v.id; else if (d.vehicleId === v.id) d.vehicleId = ''; }); }
};
ENT.drivers = {
  title: 'پرونده رانندگان', sub: 'پروندهٔ مستقل برای هر راننده', single: 'راننده', icon: 'users', add: 'افزودن راننده', label: r => r.name,
  unique: [['nationalId', 'کد ملی'], ['licenseNo', 'شمارهٔ گواهینامه']], statuses: ['همکاری فعال', 'تعلیق', 'مرخصی', 'قطع همکاری'],
  fields: [F('name', 'نام و نام خانوادگی', 'text', { req: 1 }), F('phone', 'شمارهٔ تماس', 'tel', { pattern: /^\d{8,12}$/, patMsg: 'شمارهٔ تماس باید فقط عدد و ۸ تا ۱۲ رقم باشد' }),
    F('nationalId', 'کد ملی', 'tel', { pattern: /^\d{10}$/, patMsg: 'کد ملی باید ۱۰ رقم باشد' }), F('licenseNo', 'شمارهٔ گواهینامه'), F('licenseExpiry', 'تاریخ اعتبار گواهینامه', 'date'), F('warehouseCardExpiry', 'تاریخ انقضای کارت ورود به انبار', 'date'), F('safetyCardExpiry', 'تاریخ انقضای کارت ایمنی', 'date'), F('healthCardExpiry', 'تاریخ انقضای کارت سلامت', 'date'),
    F('vehicleId', 'شمارهٔ پلاک خودرو', 'ref', { ref: 'vehicles' }), F('status', 'وضعیت همکاری', 'select', { req: 1, opts: ['همکاری فعال', 'تعلیق', 'مرخصی', 'قطع همکاری'] }), F('notes', 'توضیحات', 'area', { w: 'full' })],
  defaults: () => ({ status: 'همکاری فعال' }),
  cols: [col('نام و نام خانوادگی', r => r.name, { h: r => '<b>' + esc(r.name) + '</b>' + sampleTag(r) }), col('شمارهٔ تماس', r => r.phone), col('کد ملی', r => r.nationalId), col('گواهینامه', r => r.licenseNo),
    col('اعتبار گواهینامه', r => r.licenseExpiry, { h: r => dateCell(r.licenseExpiry) }), col('کارت انبار', r => r.warehouseCardExpiry, { h: r => dateCell(r.warehouseCardExpiry) }), col('کارت ایمنی', r => r.safetyCardExpiry, { h: r => dateCell(r.safetyCardExpiry) }), col('کارت سلامت', r => r.healthCardExpiry, { h: r => dateCell(r.healthCardExpiry) }), col('خودرو', r => vehPlate(r.vehicleId).replace(/<[^>]+>/g, '')), col('وضعیت', r => r.status, { h: r => badge(r.status) })],
  stats: rows => [{ l: 'تعداد رانندگان', v: fnum(rows.length) }, { l: 'همکاری فعال', v: fnum(rows.filter(r => r.status === 'همکاری فعال').length), tone: 'good' }, { l: 'گواهینامهٔ رو به انقضا', v: fnum(rows.filter(r => r.licenseExpiry && diffDays(r.licenseExpiry) <= (+S().alertDays || 30)).length), tone: 'warn' }, { l: 'دارای مدرک رو به انقضا', v: fnum(rows.filter(r => r.status !== 'قطع همکاری' && ['licenseExpiry','warehouseCardExpiry','safetyCardExpiry','healthCardExpiry'].some(k => r[k] && diffDays(r[k]) <= (+S().alertDays || 30))).length), tone: 'warn' }],
  after(d) { DB.vehicles.forEach(v => { if (d.vehicleId && v.id === d.vehicleId) v.driverId = d.id; else if (v.driverId === d.id) v.driverId = ''; }); if (d.vehicleId) DB.drivers.forEach(o => { if (o.id !== d.id && o.vehicleId === d.vehicleId) o.vehicleId = ''; }); }
};
ENT.clients = {
  title: 'مدیریت کارفرمایان', sub: 'مشتریان و طرف‌حساب‌های حمل', single: 'کارفرما', icon: 'building', add: 'افزودن کارفرما', label: r => r.name, unique: [['name', 'نام کارفرما']],
  fields: [F('name', 'نام کارفرما / شرکت', 'text', { req: 1 }), F('contact', 'نام رابط'), F('phone', 'شمارهٔ تماس', 'tel', { pattern: /^\d{8,12}$/, patMsg: 'شمارهٔ تماس باید فقط عدد باشد' }), F('nationalId', 'شناسهٔ ملی / کد اقتصادی', 'tel'), F('address', 'نشانی', 'text', { w: 'full' }), F('notes', 'توضیحات', 'area', { w: 'full' })],
  cols: [col('نام کارفرما', r => r.name, { h: r => '<b>' + esc(r.name) + '</b>' + sampleTag(r) }), col('رابط', r => r.contact), col('تماس', r => r.phone), col('قراردادهای فعال', r => DB.contracts.filter(c => c.clientId === r.id && c.status === 'فعال').length, { h: r => fnum(DB.contracts.filter(c => c.clientId === r.id && c.status === 'فعال').length), cls: 'n' }),
    col('درآمد حمل ثبت‌شده', r => clientFin(r.id).freight, { h: r => fnum(clientFin(r.id).freight), cls: 'n', csv: r => clientFin(r.id).freight }), col('دریافتی', r => clientFin(r.id).receipts, { h: r => fnum(clientFin(r.id).receipts), cls: 'n' }),
    col('مانده حساب', r => clientFin(r.id).balance, { h: r => { const b = clientFin(r.id).balance; return '<b class="' + (b > 0 ? 'neg' : 'pos') + '">' + fnum(b) + '</b>'; }, cls: 'n' })],
  stats: rows => [{ l: 'تعداد کارفرمایان', v: fnum(rows.length) }, { l: 'جمع درآمد حمل', v: moneyShort(sum(rows, r => clientFin(r.id).freight)) + ' ' + CUR() }, { l: 'مطالبات وصول‌نشده', v: moneyShort(sum(rows, r => Math.max(0, clientFin(r.id).balance))) + ' ' + CUR(), tone: 'warn' }]
};
const mState = r => '';
ENT.missions = {
  title: 'مدیریت مأموریت‌ها', sub: 'ثبت و پیگیری کامل هر سفر حمل', single: 'مأموریت', icon: 'pin', add: 'ثبت مأموریت جدید', label: r => 'مأموریت ' + toFa(r.number),
  unique: [['number', 'شمارهٔ مأموریت'], ['waybillNo', 'شمارهٔ بارنامه']], statuses: M_STATUS, dateKey: 'date', defSort: [1, -1],
  fields: [F('number', 'شمارهٔ مأموریت', 'text', { req: 1 }), F('date', 'تاریخ', 'date', { req: 1 }), F('contractId', 'قرارداد مربوطه (اختیاری)', 'ref', { ref: 'contracts' }), F('clientId', 'نام کارفرما', 'ref', { ref: 'clients', req: 1 }),
    F('origin', 'مبدأ', 'text', { req: 1 }), F('destination', 'مقصد', 'text', { req: 1 }), F('product', 'نوع فرآورده', 'select', { req: 1, opts: PRODUCTS.concat(['سایر']) }), F('weight', 'وزن بار (تن)', 'num', { req: 1, min: 0.001 }),
    F('waybillNo', 'شمارهٔ بارنامه'), F('remittanceNo', 'شمارهٔ حواله'), F('vehicleId', 'خودرو', 'ref', { ref: 'vehicles', req: 1 }), F('driverId', 'راننده', 'ref', { ref: 'drivers', req: 1 }),
    F('rate', 'نرخ حمل (هر تن)', 'money', { req: 1 }), F('status', 'وضعیت حمل', 'select', { req: 1, opts: M_STATUS }), F('notes', 'توضیحات', 'area', { w: 'full' })],
  defaults: () => ({ number: nextNum('missions', 'number', 1001), date: todayStr(), status: 'ثبت اولیه' }),
  formExtra: () => '<div class="calc w-full">مبلغ کل حمل (وزن × نرخ): <b data-calc>۰</b></div>',
  hook(form, k, isNew, init) {
    const el = n => form.elements[n];
    if (k === 'contractId' && el('contractId').value) { const c = get('contracts', el('contractId').value); if (c) { el('clientId').value = c.clientId; el('origin').value = toFa(c.origin || ''); el('destination').value = toFa(c.destination || ''); if (c.product) el('product').value = c.product; el('rate').value = c.rate ? toFa(sep(c.rate)) : ''; } }
    if (k === 'vehicleId' && el('vehicleId').value && !el('driverId').value) { const v = get('vehicles', el('vehicleId').value); if (v && v.driverId) el('driverId').value = v.driverId; }
    $('[data-calc]', form).textContent = money(Math.round(num(el('weight').value) * num(el('rate').value)));
  },
  cols: [col('شماره', r => num(r.number) || r.number, { h: r => '<b>' + toFa(esc(r.number)) + '</b>' + sampleTag(r), cls: 'n' }), col('تاریخ', r => r.date, { h: r => toFa(r.date) }),
    col('کارفرما / مسیر', r => cname(r.clientId), { cls: 'wrap', h: r => '<b>' + esc(cname(r.clientId)) + '</b><span class="route sub">' + esc(toFa(r.origin)) + '<i>←</i>' + esc(toFa(r.destination)) + '</span>' }),
    col('فرآورده / وزن', r => num(r.weight), { h: r => esc(r.product) + '<small class="sub">' + fdec(num(r.weight), 2) + ' تن</small>' }),
    col('بارنامه / حواله', r => (r.waybillNo || '') + ' ' + (r.remittanceNo || ''), { h: r => toFa(esc(r.waybillNo || '—')) + '<small class="sub">' + toFa(esc(r.remittanceNo || '')) + '</small>' }),
    col('راننده / خودرو', r => drvName(r.driverId), { h: r => esc(drvName(r.driverId)) + '<small class="sub">' + vehPlate(r.vehicleId) + '</small>' }),
    col(() => 'مبلغ حمل (' + CUR() + ')', r => mTotal(r), { h: r => '<b>' + fnum(mTotal(r)) + '</b>', cls: 'n' }), col('وضعیت', r => r.status, { h: r => badge(r.status) })],
  csvCols: [col('شمارهٔ مأموریت', r => r.number), col('تاریخ', r => r.date), col('کارفرما', r => cname(r.clientId)), col('مبدأ', r => r.origin), col('مقصد', r => r.destination), col('نوع فرآورده', r => r.product), col('وزن (تن)', r => r.weight), col('شمارهٔ بارنامه', r => r.waybillNo), col('شمارهٔ حواله', r => r.remittanceNo), col('راننده', r => drvName(r.driverId)), col('خودرو', r => (get('vehicles', r.vehicleId) || {}).plate || ''), col('نرخ حمل هر تن', r => r.rate), col('مبلغ کل حمل', r => mTotal(r)), col('وضعیت', r => r.status)],
  extraSearch: r => (r.origin || '') + (r.destination || '') + (r.product || '') + vehPlate(r.vehicleId),
  stats: rows => [{ l: 'تعداد مأموریت', v: fnum(rows.length) }, { l: 'جاری', v: fnum(rows.filter(r => !M_CLOSED.includes(r.status)).length), tone: 'warn' }, { l: 'تخلیه / تسویه‌شده', v: fnum(rows.filter(r => M_DONE.includes(r.status)).length), tone: 'good' }, { l: 'تناژ (بدون لغوشده)', v: fdec(sum(rows.filter(r => r.status !== 'لغو شده'), r => num(r.weight)), 1) + ' تن' }, { l: 'جمع مبلغ حمل', v: moneyShort(sum(rows.filter(r => r.status !== 'لغو شده'), mTotal)) + ' ' + CUR() }],
  rowExtra: r => (M_DONE.includes(r.status) && !DB.incomes.some(i => i.missionId === r.id && i.category === 'درآمد حمل')) ? xbtn('income', 'wallet', 'ثبت درآمد حمل این مأموریت')(r) : ''
};
ENT.waybills = {
  title: 'مدیریت بارنامه‌ها', sub: 'صدور، پیگیری و چاپ بارنامهٔ هر مأموریت', single: 'بارنامه', icon: 'file', add: 'صدور بارنامه', label: r => 'بارنامه ' + toFa(r.number),
  unique: [['number', 'شمارهٔ بارنامه']], statuses: ['صادر شده', 'تحویل شده', 'ابطال شده'], dateKey: 'date', defSort: [1, -1],
  fields: [F('number', 'شمارهٔ بارنامه', 'text', { req: 1 }), F('date', 'تاریخ صدور', 'date', { req: 1 }), F('missionId', 'مأموریت مربوطه', 'ref', { ref: 'missions', req: 1 }), F('unloadWeight', 'وزن تخلیه‌شده (تن)', 'num', { min: 0.001, hint: 'پس از تخلیه تکمیل شود' }),
    F('status', 'وضعیت بارنامه', 'select', { req: 1, opts: ['صادر شده', 'تحویل شده', 'ابطال شده'] }), F('notes', 'توضیحات', 'area', { w: 'full' })],
  defaults: () => ({ number: nextNum('waybills', 'number', 50001), date: todayStr(), status: 'صادر شده' }),
  validate: (d, rec) => (d.status !== 'ابطال شده' && DB.waybills.some(x => x.id !== (rec && rec.id) && x.missionId === d.missionId && x.status !== 'ابطال شده')) ? { missionId: 'برای این مأموریت قبلاً بارنامهٔ معتبر صادر شده است' } : null,
  after(w) { const m = get('missions', w.missionId); if (m && !m.waybillNo && w.status !== 'ابطال شده') m.waybillNo = w.number; },
  cols: [col('شمارهٔ بارنامه', r => num(r.number) || r.number, { h: r => '<b>' + toFa(esc(r.number)) + '</b>' + sampleTag(r), cls: 'n' }), col('تاریخ', r => r.date, { h: r => toFa(r.date) }), col('مأموریت', r => mget(r.missionId).number || '—', { h: r => toFa(esc(mget(r.missionId).number || '—')) }),
    col('کارفرما / مسیر', r => cname(mget(r.missionId).clientId), { cls: 'wrap', h: r => { const m = mget(r.missionId); return '<b>' + esc(cname(m.clientId)) + '</b><span class="route sub">' + esc(toFa(m.origin || '—')) + '<i>←</i>' + esc(toFa(m.destination || '')) + '</span>'; } }),
    col('فرآورده', r => mget(r.missionId).product || ''), col('وزن بارگیری / تخلیه (تن)', r => num(mget(r.missionId).weight), { h: r => fdec(num(mget(r.missionId).weight), 2) + '<small class="sub">تخلیه: ' + (r.unloadWeight ? fdec(num(r.unloadWeight), 2) : '—') + '</small>' }),
    col('وضعیت', r => r.status, { h: r => badge(r.status) })],
  stats: rows => [{ l: 'تعداد بارنامه', v: fnum(rows.length) }, { l: 'تحویل‌شده', v: fnum(rows.filter(r => r.status === 'تحویل شده').length), tone: 'good' }, { l: 'کسری کل (کیلوگرم)', v: fnum(sum(rows.filter(r => r.unloadWeight), r => Math.max(0, num(mget(r.missionId).weight) - num(r.unloadWeight))) * 1000), tone: 'warn' }],
  rowExtra: xbtn('print', 'print', 'چاپ بارنامه'),
  extraSearch: r => { const m = mget(r.missionId); return (m.number || '') + (m.origin || '') + (m.destination || '') + (m.product || '') + drvName(m.driverId); },
  csvCols: [col('شمارهٔ بارنامه', r => r.number), col('تاریخ', r => r.date), col('شمارهٔ مأموریت', r => mget(r.missionId).number), col('کارفرما', r => cname(mget(r.missionId).clientId)), col('مبدأ', r => mget(r.missionId).origin), col('مقصد', r => mget(r.missionId).destination), col('فرآورده', r => mget(r.missionId).product), col('وزن بارگیری (تن)', r => mget(r.missionId).weight), col('وزن تخلیه (تن)', r => r.unloadWeight), col('وضعیت', r => r.status)]
};
ENT.contracts = {
  title: 'مدیریت قراردادها', sub: 'قراردادهای حمل، سود و پیشرفت هر قرارداد', single: 'قرارداد', icon: 'clip', add: 'ثبت قرارداد جدید', label: r => 'قرارداد ' + toFa(r.number),
  unique: [['number', 'شمارهٔ قرارداد']], statuses: ['فعال', 'معلق', 'پایان‌یافته', 'لغو شده'], dateKey: 'startDate', defSort: null,
  fields: [F('number', 'شمارهٔ قرارداد', 'text', { req: 1 }), F('clientId', 'نام کارفرما', 'ref', { ref: 'clients', req: 1 }), F('subject', 'موضوع قرارداد', 'text', { req: 1, w: 'full' }), F('origin', 'مبدأ'), F('destination', 'مقصد'),
    F('product', 'نوع فرآورده', 'select', { opts: PRODUCTS.concat(['سایر']) }), F('tonnage', 'تناژ قرارداد (تن)', 'num', { min: 0.001 }), F('rate', 'نرخ حمل هر تن', 'money'), F('amount', 'مبلغ قرارداد', 'money', { req: 1, hint: 'به‌طور خودکار از تناژ × نرخ محاسبه می‌شود؛ در صورت نیاز قابل تغییر است' }),
    F('contractorCost', 'هزینهٔ پیمانکار', 'money'), F('startDate', 'تاریخ شروع', 'date', { req: 1 }), F('endDate', 'تاریخ پایان', 'date', { req: 1 }), F('status', 'وضعیت قرارداد', 'select', { req: 1, opts: ['فعال', 'معلق', 'پایان‌یافته', 'لغو شده'] }), F('notes', 'توضیحات', 'area', { w: 'full' })],
  defaults: () => ({ status: 'فعال', startDate: todayStr() }),
  validate: d => (d.startDate && d.endDate && d.endDate < d.startDate) ? { endDate: 'تاریخ پایان نباید قبل از تاریخ شروع باشد' } : null,
  formExtra: () => '<div class="calc w-full">سود برآوردی قرارداد (مبلغ − هزینهٔ پیمانکار): <b data-calc>۰</b></div>',
  hook(form, k, isNew, init) {
    const el = n => form.elements[n]; if (init) form.dataset.manual = (!isNew && num(el('amount').value) !== num(el('tonnage').value) * num(el('rate').value)) ? '1' : '';
    if (k === 'amount') form.dataset.manual = '1';
    if ((k === 'tonnage' || k === 'rate') && !form.dataset.manual) { const t = Math.round(num(el('tonnage').value) * num(el('rate').value)); el('amount').value = t ? toFa(sep(t)) : ''; }
    $('[data-calc]', form).textContent = money(num(el('amount').value) - num(el('contractorCost').value));
  },
  cols: [col('شمارهٔ قرارداد', r => r.number, { h: r => '<b>' + toFa(esc(r.number)) + '</b>' + sampleTag(r) }), col('کارفرما', r => cname(r.clientId)), col('موضوع', r => r.subject, { h: r => '<span class="clamp">' + esc(toFa(r.subject)) + '</span>' }),
    col('تناژ (تن)', r => num(r.tonnage), { h: r => fnum(r.tonnage), cls: 'n' }), col('مبلغ قرارداد', r => num(r.amount), { h: r => fnum(r.amount), cls: 'n' }), col('هزینهٔ پیمانکار', r => num(r.contractorCost), { h: r => fnum(r.contractorCost), cls: 'n' }),
    col('سود برآوردی', r => contractFin(r).planned, { h: r => '<b class="' + (contractFin(r).planned >= 0 ? 'pos' : 'neg') + '">' + fnum(contractFin(r).planned) + '</b>', cls: 'n' }),
    col('پایان', r => r.endDate, { h: r => r.status === 'فعال' ? dateCell(r.endDate) : toFa(r.endDate) }), col('وضعیت', r => r.status, { h: r => badge(r.status) })],
  stats: rows => [{ l: 'تعداد قراردادها', v: fnum(rows.length) }, { l: 'قراردادهای فعال', v: fnum(rows.filter(r => r.status === 'فعال').length), tone: 'good' }, { l: 'جمع مبلغ قراردادها', v: moneyShort(sum(rows, r => num(r.amount))) + ' ' + CUR() }, { l: 'جمع سود برآوردی', v: moneyShort(sum(rows, r => contractFin(r).planned)) + ' ' + CUR(), tone: 'good' }]
};

const cnum = (ent, id) => { const r = get(ent, id); return r ? toFa(r.number) : '—'; };
const ledgerGuide = '<div class="guide">' + ico('info', 20) + '<div><b>قاعدهٔ محاسبهٔ سود (برای جلوگیری از دوباره‌شماری)</b><p>«درآمد حمل» و «سایر درآمدها» در درآمد و سود حساب می‌شوند. «دریافت از کارفرما» فقط وصول نقدی طلب است؛ مانده حساب کارفرما را کم می‌کند ولی دوباره به درآمد اضافه نمی‌شود. برای هر مأموریت فقط یک «درآمد حمل» قابل ثبت است.</p></div></div>';
const mFill = (form, withDrv) => {
  const m = get('missions', form.elements.missionId.value); if (!m) return;
  if (form.elements.clientId) form.elements.clientId.value = m.clientId || ''; if (form.elements.contractId) form.elements.contractId.value = m.contractId || '';
  if (withDrv) { if (form.elements.driverId) form.elements.driverId.value = m.driverId || ''; if (form.elements.vehicleId) form.elements.vehicleId.value = m.vehicleId || ''; }
};
ENT.incomes = {
  title: 'مدیریت درآمدها', sub: 'ثبت درآمد حمل، دریافت از کارفرما و سایر درآمدها', single: 'درآمد', icon: 'up', add: 'ثبت درآمد جدید', label: r => 'سند درآمد ' + toFa(r.refNo || fdate(r.date)),
  statuses: INC_CATS, statusKey: 'category', dateKey: 'date', defSort: [0, -1], guide: ledgerGuide,
  fields: [F('date', 'تاریخ', 'date', { req: 1 }), F('category', 'نوع درآمد', 'select', { req: 1, opts: INC_CATS }), F('amount', 'مبلغ', 'money', { req: 1, min: 1 }), F('refNo', 'شمارهٔ سند / فیش'), F('missionId', 'مأموریت مربوطه', 'ref', { ref: 'missions' }), F('clientId', 'کارفرما', 'ref', { ref: 'clients' }),
    F('contractId', 'قرارداد مربوطه', 'ref', { ref: 'contracts' }), F('description', 'شرح', 'area', { w: 'full' })],
  defaults: () => ({ date: todayStr(), category: 'درآمد حمل' }),
  formExtra: () => '<div class="note w-full" data-note></div>',
  hook(form, k) {
    const el = n => form.elements[n];
    if (k === 'missionId') { mFill(form); const m = get('missions', el('missionId').value); if (m && el('category').value === 'درآمد حمل' && !num(el('amount').value)) el('amount').value = toFa(sep(mTotal(m))); }
    $('[data-note]', form).innerHTML = el('category').value === RECEIPT ? 'این مبلغ «وصول نقدی» است؛ مانده حساب کارفرما را کم می‌کند ولی دوباره در درآمد و سود شمرده نمی‌شود.' : el('category').value === 'درآمد حمل' ? 'درآمد حمل در سود و زیان حساب می‌شود. اگر مأموریت را انتخاب کنید، مبلغ به‌طور خودکار پر می‌شود.' : 'سایر درآمدها در سود و زیان حساب می‌شود.';
  },
  validate(d, rec) {
    const e = {}; if ((d.category === 'درآمد حمل' || d.category === RECEIPT) && !d.clientId) e.clientId = 'برای این نوع درآمد انتخاب کارفرما الزامی است';
    if (d.category === 'درآمد حمل' && d.missionId && DB.incomes.some(x => x.id !== (rec && rec.id) && x.category === 'درآمد حمل' && x.missionId === d.missionId)) e.missionId = 'برای این مأموریت قبلاً «درآمد حمل» ثبت شده است؛ ثبت دوباره باعث دوباره‌شماری می‌شود';
    if (!Object.keys(e).length && dupCheck(d, rec, 'incomes', ['date', 'category', 'amount', 'clientId', 'missionId', 'contractId', 'refNo', 'description'], 1)) e.amount = 'سندی کاملاً مشابه قبلاً ثبت شده است (ثبت تکراری)';
    return Object.keys(e).length ? e : null;
  },
  cols: [col('تاریخ', r => r.date, { h: r => toFa(r.date) }), col('نوع', r => r.category, { h: r => badge(r.category, r.category === RECEIPT ? 'blue' : r.category === 'درآمد حمل' ? 'green' : 'teal') }), col(() => 'مبلغ (' + CUR() + ')', r => num(r.amount), { h: r => '<b>' + fnum(r.amount) + '</b>', cls: 'n' }),
    col('کارفرما', r => cname(r.clientId)), col('مأموریت', r => mget(r.missionId).number || '—', { h: r => cnum('missions', r.missionId) }), col('قرارداد', r => (get('contracts', r.contractId) || {}).number || '—', { h: r => cnum('contracts', r.contractId) }), col('شمارهٔ سند', r => r.refNo, { h: r => toFa(esc(r.refNo || '—')) + sampleTag(r) }), col('شرح', r => r.description, { h: r => '<span class="clamp">' + esc(toFa(r.description || '')) + '</span>' })],
  stats: rows => [{ l: 'تعداد اسناد', v: fnum(rows.length) }, { l: 'درآمد (حمل + سایر)', v: moneyShort(sum(rows.filter(isRev), r => num(r.amount))) + ' ' + CUR(), tone: 'good' }, { l: 'وصول نقدی از کارفرمایان', v: moneyShort(sum(rows.filter(r => !isRev(r)), r => num(r.amount))) + ' ' + CUR() }],
  printSum: rows => 'جمع درآمد: ' + money(sum(rows.filter(isRev), r => num(r.amount))) + ' — وصول نقدی: ' + money(sum(rows.filter(r => !isRev(r)), r => num(r.amount)))
};
ENT.expenses = {
  title: 'مدیریت هزینه‌ها', sub: 'ثبت کرایه رانندگان، پیمانکاران، تعمیرات و سایر هزینه‌ها', single: 'هزینه', icon: 'down', add: 'ثبت هزینه جدید', label: r => 'سند هزینه ' + toFa(r.refNo || fdate(r.date)),
  statuses: EXP_CATS, statusKey: 'category', dateKey: 'date', defSort: [0, -1],
  guide: '<div class="guide">' + ico('info', 20) + '<div><b>راهنما</b><p>هر هزینه فقط یک‌بار ثبت شود. برای محاسبهٔ سود هر مأموریت یا قرارداد، هزینه را به همان مأموریت یا قرارداد وصل کنید.</p></div></div>',
  fields: [F('date', 'تاریخ', 'date', { req: 1 }), F('category', 'نوع هزینه', 'select', { req: 1, opts: EXP_CATS }), F('amount', 'مبلغ', 'money', { req: 1, min: 1 }), F('payee', 'پرداخت به'), F('missionId', 'مأموریت مربوطه', 'ref', { ref: 'missions' }), F('contractId', 'قرارداد مربوطه', 'ref', { ref: 'contracts' }),
    F('vehicleId', 'خودرو', 'ref', { ref: 'vehicles' }), F('driverId', 'راننده', 'ref', { ref: 'drivers' }), F('refNo', 'شمارهٔ سند / فیش'), F('description', 'شرح', 'area', { w: 'full' })],
  defaults: () => ({ date: todayStr(), category: 'کرایه رانندگان' }),
  hook(form, k) { if (k === 'missionId') { mFill(form, true); } },
  validate: (d, rec) => dupCheck(d, rec, 'expenses', ['date', 'category', 'amount', 'missionId', 'contractId', 'vehicleId', 'driverId', 'payee', 'refNo', 'description'], 1) ? { amount: 'هزینهٔ کاملاً مشابهی قبلاً ثبت شده است (ثبت تکراری)' } : null,
  cols: [col('تاریخ', r => r.date, { h: r => toFa(r.date) }), col('نوع', r => r.category, { h: r => badge(r.category, 'amber') }), col(() => 'مبلغ (' + CUR() + ')', r => num(r.amount), { h: r => '<b>' + fnum(r.amount) + '</b>', cls: 'n' }), col('پرداخت به', r => r.payee),
    col('مأموریت', r => mget(r.missionId).number || '—', { h: r => cnum('missions', r.missionId) }), col('قرارداد', r => (get('contracts', r.contractId) || {}).number || '—', { h: r => cnum('contracts', r.contractId) }), col('خودرو', r => vehPlate(r.vehicleId).replace(/<[^>]+>/g, '')), col('شمارهٔ سند', r => r.refNo, { h: r => toFa(esc(r.refNo || '—')) + sampleTag(r) }), col('شرح', r => r.description, { h: r => '<span class="clamp">' + esc(toFa(r.description || '')) + '</span>' })],
  stats: rows => { const g = group(rows, r => r.category), top = Object.keys(g).sort((a, b) => sum(g[b], x => num(x.amount)) - sum(g[a], x => num(x.amount)))[0]; return [{ l: 'تعداد اسناد', v: fnum(rows.length) }, { l: 'جمع هزینه‌ها', v: moneyShort(sum(rows, r => num(r.amount))) + ' ' + CUR(), tone: 'warn' }, { l: 'بیشترین هزینه', v: top || '—' }]; },
  printSum: rows => 'جمع هزینه: ' + money(sum(rows, r => num(r.amount)))
};
ENT.documents = {
  title: 'بایگانی اسناد', sub: 'نگهداری اطلاعات و فایل اسناد مهم شرکت', single: 'سند', icon: 'archive', add: 'افزودن سند', label: r => r.title, statuses: ['بیمه‌نامه', 'کارت خودرو', 'گواهینامه', 'قرارداد', 'بارنامه', 'فاکتور', 'مجوز', 'اداری', 'سایر'], statusKey: 'type', dateKey: 'date', defSort: null,
  fields: [F('title', 'عنوان سند', 'text', { req: 1, w: 'full' }), F('type', 'نوع سند', 'select', { req: 1, opts: ['بیمه‌نامه', 'کارت خودرو', 'گواهینامه', 'قرارداد', 'بارنامه', 'فاکتور', 'مجوز', 'اداری', 'سایر'] }), F('related', 'مربوط به (خودرو، راننده، قرارداد …)'),
    F('date', 'تاریخ سند', 'date'), F('expiry', 'تاریخ انقضا (در صورت وجود)', 'date', { hint: 'برای هشدار انقضا' }), F('notes', 'توضیحات', 'area', { w: 'full' })],
  defaults: () => ({ date: todayStr(), type: 'اداری' }),
  formExtra: () => '<label class="fld w-full" data-k="file"><span>فایل پیوست (اختیاری — حداکثر ۳۰۰ کیلوبایت)</span><input class="in" type="file" name="file" accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx,.xls,.xlsx"><small>برای فایل‌های بزرگ‌تر، فقط مشخصات سند را ثبت کنید. فایل‌ها در همین مرورگر ذخیره می‌شوند.</small><em class="ferr"></em></label>',
  validate: (d, rec) => { const f = $('input[name=file]') ; return (f && f.files[0] && f.files[0].size > 300 * 1024) ? { file: 'حجم فایل بیشتر از ۳۰۰ کیلوبایت است' } : null; },
  after(r) { const f = $('input[name=file]'); if (f && f.files[0]) { const fl = f.files[0], rd = new FileReader(); rd.onload = () => { r.file = { name: fl.name, size: fl.size, type: fl.type, data: rd.result }; save(); route(); }; rd.readAsDataURL(fl); } },
  cols: [col('عنوان', r => r.title, { h: r => '<b>' + esc(toFa(r.title)) + '</b>' + sampleTag(r) }), col('نوع', r => r.type, { h: r => badge(r.type, 'blue') }), col('مربوط به', r => r.related), col('تاریخ', r => r.date, { h: r => toFa(r.date || '—') }), col('انقضا', r => r.expiry, { h: r => dateCell(r.expiry) }), col('فایل', r => r.file ? r.file.name : '', { h: r => r.file ? '<span class="badge teal">' + esc(r.file.name.length > 18 ? r.file.name.slice(0, 16) + '…' : r.file.name) + '</span>' : '—' })],
  stats: rows => [{ l: 'تعداد اسناد', v: fnum(rows.length) }, { l: 'دارای فایل', v: fnum(rows.filter(r => r.file).length) }, { l: 'رو به انقضا / منقضی', v: fnum(rows.filter(r => r.expiry && diffDays(r.expiry) <= (+S().alertDays || 30)).length), tone: 'warn' }],
  rowExtra: r => r.file ? xbtn('download', 'download', 'دریافت فایل')(r) : ''
};
// ENT.documents.fields بدون فایل است؛ مقدار file در after ذخیره می‌شود.

/* ---------- پنجرهٔ مشاهدهٔ جزئیات ---------- */
const kvs = a => '<div class="kvs">' + a.map(x => kv(x[0], x[1])).join('') + '</div>';
const sect = (t, h) => '<h4 class="sect">' + t + '</h4>' + h;
const miniTbl = (head, rows) => rows.length ? '<div class="tscroll"><table class="tbl mini"><thead><tr>' + head.map(h => '<th>' + h + '</th>').join('') + '</tr></thead><tbody>' + rows.map(r => '<tr>' + r.map((c, i) => '<td data-label="' + head[i] + '">' + c + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>' : '<p class="muted">موردی ثبت نشده است.</p>';
const sgn = n => '<b class="' + (n >= 0 ? 'pos' : 'neg') + '">' + money(n) + '</b>';
ENT.vehicles.view = v => {
  const ms = DB.missions.filter(m => m.vehicleId === v.id && m.status !== 'لغو شده'), ex = DB.expenses.filter(x => x.vehicleId === v.id);
  return kvs([['شمارهٔ پلاک', toFa(esc(v.plate))], ['نوع خودرو', esc(v.type)], ['شمارهٔ شاسی', toFa(esc(v.chassis || '—'))], ['شمارهٔ موتور', toFa(esc(v.engine || '—'))], ['ظرفیت تانکر', v.capacity ? fnum(v.capacity) + ' لیتر' : '—'], ['مالک', esc(toFa(v.owner || '—'))], ['راننده', esc(drvName(v.driverId))], ['وضعیت', badge(v.status)], ['پایان بیمه', dateCell(v.insuranceDate)], ['پایان معاینهٔ فنی', dateCell(v.inspectionDate)], ['دیپگیری', dateCell(v.trackingExpiry)], ['فعالیت', dateCell(v.activityExpiry)]]) +
    sect('عملکرد خودرو', kvs([['تعداد مأموریت', fnum(ms.length)], ['تناژ حمل‌شده', fdec(sum(ms.filter(m => M_DONE.includes(m.status)), m => num(m.weight)), 1) + ' تن'], ['جمع هزینه‌های ثبت‌شده برای این خودرو', money(sum(ex, x => num(x.amount)))]])) + (v.notes ? sect('توضیحات', '<p>' + esc(toFa(v.notes)) + '</p>') : '');
};
ENT.drivers.view = d => {
  const ms = DB.missions.filter(m => m.driverId === d.id && m.status !== 'لغو شده').sort((a, b) => b.date.localeCompare(a.date)), fares = sum(DB.expenses.filter(x => x.driverId === d.id && x.category === 'کرایه رانندگان'), x => num(x.amount));
  return '<div class="dossier"><div class="avatar">' + ico('user', 34) + '</div><div><h3>' + esc(d.name) + '</h3>' + badge(d.status) + '</div></div>' + kvs([['شمارهٔ تماس', toFa(esc(d.phone || '—'))], ['کد ملی', toFa(esc(d.nationalId || '—'))], ['شمارهٔ گواهینامه', toFa(esc(d.licenseNo || '—'))], ['اعتبار گواهینامه', dateCell(d.licenseExpiry)], ['کارت ورود به انبار', dateCell(d.warehouseCardExpiry)], ['کارت ایمنی', dateCell(d.safetyCardExpiry)], ['کارت سلامت', dateCell(d.healthCardExpiry)], ['خودرو', vehPlate(d.vehicleId)]]) +
    sect('سوابق کاری', kvs([['تعداد مأموریت', fnum(ms.length)], ['تناژ حمل‌شده', fdec(sum(ms.filter(m => M_DONE.includes(m.status)), m => num(m.weight)), 1) + ' تن'], ['کرایهٔ پرداخت‌شده', money(fares)]])) +
    sect('آخرین مأموریت‌ها', miniTbl(['شماره', 'تاریخ', 'مسیر', 'وزن', 'وضعیت'], ms.slice(0, 6).map(m => [toFa(esc(m.number)), toFa(m.date), esc(toFa((m.origin || '') + ' ← ' + (m.destination || ''))), fdec(num(m.weight), 1), badge(m.status)]))) + (d.notes ? sect('توضیحات', '<p>' + esc(toFa(d.notes)) + '</p>') : '');
};
ENT.clients.view = c => {
  const f = clientFin(c.id), cs = DB.contracts.filter(x => x.clientId === c.id), ms = DB.missions.filter(m => m.clientId === c.id && m.status !== 'لغو شده');
  return kvs([['نام', esc(c.name)], ['رابط', esc(c.contact || '—')], ['تماس', toFa(esc(c.phone || '—'))], ['شناسهٔ ملی / کد اقتصادی', toFa(esc(c.nationalId || '—'))], ['نشانی', esc(toFa(c.address || '—'))]]) +
    sect('کارنامهٔ مالی', kvs([['تعداد مأموریت', fnum(ms.length)], ['درآمد حمل ثبت‌شده', money(f.freight)], ['دریافت‌شده', money(f.receipts)], ['مانده حساب (طلب ما)', '<b class="' + (f.balance > 0 ? 'neg' : 'pos') + '">' + money(f.balance) + '</b>']])) +
    sect('قراردادها', miniTbl(['شماره', 'موضوع', 'مبلغ', 'وضعیت'], cs.map(x => [toFa(esc(x.number)), esc(toFa(x.subject)), fnum(x.amount), badge(x.status)])));
};
ENT.contracts.view = c => {
  const f = contractFin(c), days = diffDays(c.endDate);
  return kvs([['کارفرما', esc(cname(c.clientId))], ['موضوع', esc(toFa(c.subject))], ['مسیر', esc(toFa((c.origin || '—') + ' ← ' + (c.destination || '—')))], ['فرآورده', esc(c.product || '—')], ['تاریخ شروع', fdate(c.startDate)], ['تاریخ پایان', dateCell(c.endDate)], ['وضعیت', badge(c.status)], ['تناژ قرارداد', fnum(c.tonnage) + ' تن'], ['نرخ هر تن', money(c.rate)]]) +
    sect('محاسبهٔ برآوردی قرارداد', kvs([['مبلغ قرارداد', money(c.amount)], ['هزینهٔ پیمانکار', money(c.contractorCost)], ['سود برآوردی', sgn(f.planned)], ['حاشیهٔ سود', fdec(f.margin, 1) + '٪']])) +
    sect('پیشرفت حمل', '<div class="bar"><i style="width:' + f.progress + '%"></i></div><p class="muted">' + fdec(f.carried, 1) + ' تن از ' + fnum(c.tonnage) + ' تن حمل شده (' + fdec(f.progress, 1) + '٪) — باقی‌مانده: ' + fdec(f.remain, 1) + ' تن — ' + fnum(f.count) + ' مأموریت</p>') +
    sect('عملکرد واقعی (از اسناد مالی مرتبط)', kvs([['درآمد ثبت‌شده', money(f.rev)], ['هزینهٔ ثبت‌شده', money(f.cost)], ['سود واقعی', sgn(f.actual)]])) + (c.notes ? sect('توضیحات', '<p>' + esc(toFa(c.notes)) + '</p>') : '');
};
ENT.missions.view = m => {
  const f = finBy('missionId', m.id), w = DB.waybills.filter(x => x.missionId === m.id);
  return kvs([['شمارهٔ مأموریت', toFa(esc(m.number))], ['تاریخ', fdate(m.date)], ['وضعیت', badge(m.status)], ['کارفرما', esc(cname(m.clientId))], ['قرارداد', cnum('contracts', m.contractId)], ['مبدأ', esc(toFa(m.origin))], ['مقصد', esc(toFa(m.destination))], ['فرآورده', esc(m.product)], ['وزن بار', fdec(num(m.weight), 2) + ' تن'], ['شمارهٔ بارنامه', toFa(esc(m.waybillNo || '—'))], ['شمارهٔ حواله', toFa(esc(m.remittanceNo || '—'))], ['راننده', esc(drvName(m.driverId))], ['خودرو', vehPlate(m.vehicleId)], ['نرخ هر تن', money(m.rate)], ['مبلغ کل حمل', '<b>' + money(mTotal(m)) + '</b>']]) +
    sect('سود و زیان این مأموریت (از اسناد ثبت‌شده)', kvs([['درآمد ثبت‌شده', money(f.rev)], ['هزینهٔ ثبت‌شده', money(f.cost)], ['سود', sgn(f.profit)]])) + (w.length ? sect('بارنامه', miniTbl(['شماره', 'تاریخ', 'وزن تخلیه', 'وضعیت'], w.map(x => [toFa(esc(x.number)), toFa(x.date), x.unloadWeight ? fdec(num(x.unloadWeight), 2) : '—', badge(x.status)]))) : '') + (m.notes ? sect('توضیحات', '<p>' + esc(toFa(m.notes)) + '</p>') : '');
};
ENT.waybills.view = w => { const m = mget(w.missionId); return kvs([['شمارهٔ بارنامه', toFa(esc(w.number))], ['تاریخ', fdate(w.date)], ['وضعیت', badge(w.status)], ['مأموریت', toFa(esc(m.number || '—'))], ['کارفرما', esc(cname(m.clientId))], ['مسیر', esc(toFa((m.origin || '') + ' ← ' + (m.destination || '')))], ['فرآورده', esc(m.product || '—')], ['وزن بارگیری', fdec(num(m.weight), 2) + ' تن'], ['وزن تخلیه', w.unloadWeight ? fdec(num(w.unloadWeight), 2) + ' تن' : '—'], ['کسری', w.unloadWeight ? fnum(Math.max(0, num(m.weight) - num(w.unloadWeight)) * 1000) + ' کیلوگرم' : '—'], ['راننده', esc(drvName(m.driverId))], ['خودرو', vehPlate(m.vehicleId)]]) + (w.notes ? sect('توضیحات', '<p>' + esc(toFa(w.notes)) + '</p>') : ''); };
const ledgerView = r => kvs([['تاریخ', fdate(r.date)], ['نوع', badge(r.category)], ['مبلغ', '<b>' + money(r.amount) + '</b>'], ['کارفرما', esc(cname(r.clientId))], ['پرداخت به', esc(toFa(r.payee || '—'))], ['مأموریت', cnum('missions', r.missionId)], ['قرارداد', cnum('contracts', r.contractId)], ['شمارهٔ سند', toFa(esc(r.refNo || '—'))]]) + (r.description ? sect('شرح', '<p>' + esc(toFa(r.description)) + '</p>') : '');
ENT.incomes.view = ledgerView; ENT.expenses.view = ledgerView;
ENT.documents.view = d => kvs([['عنوان', esc(toFa(d.title))], ['نوع', badge(d.type, 'blue')], ['مربوط به', esc(toFa(d.related || '—'))], ['تاریخ', fdate(d.date)], ['انقضا', dateCell(d.expiry)], ['فایل', d.file ? esc(d.file.name) + ' (' + fnum(Math.round(d.file.size / 1024)) + ' کیلوبایت)' : 'بدون فایل']]) + (d.notes ? sect('توضیحات', '<p>' + esc(toFa(d.notes)) + '</p>') : '');

function showView(key, id) {
  const r = get(key, id); if (!r) return; const e = ENT[key];
  const b = [{ label: 'بستن', cls: 'ghost' }, { label: 'ویرایش', cls: 'primary', icon: 'edit', action: () => { setTimeout(() => openForm(key, r), 230); } }];
  if (key === 'waybills') b.unshift({ label: 'چاپ بارنامه', cls: 'gold', icon: 'print', action: () => { setTimeout(() => printWaybill(r), 230); } });
  openModal({ title: e.label(r), icon: e.icon, size: 'lg', body: '<div class="view">' + e.view(r) + (r.sample ? '<p class="note">این مورد اطلاعات نمونهٔ آزمایشی است.</p>' : '') + '</div>', buttons: b });
}
function printWaybill(w) {
  const m = mget(w.missionId), v = get('vehicles', m.vehicleId) || {}, d = get('drivers', m.driverId) || {}, c = get('clients', m.clientId) || {}, s = S();
  const row = (a, b) => '<tr><th>' + a + '</th><td>' + b + '</td></tr>';
  printHTML('<div class="wb"><div class="wb-h"><img src="assets/logo.svg" alt=""><div><h2>' + esc(s.company) + '</h2><p>' + (s.address ? 'نشانی: ' + esc(toFa(s.address)) : '') + (s.phone ? ' — تلفن: ' + esc(toFa(s.phone)) : '') + '</p></div><div class="wb-n"><span>شمارهٔ بارنامه</span><b>' + toFa(esc(w.number)) + '</b><span>تاریخ: ' + toFa(w.date) + '</span></div></div><h1>بارنامهٔ حمل فرآورده‌های نفتی</h1><table class="wbt">' +
    row('کارفرما / فرستنده', esc(c.name || '—')) + row('مبدأ', esc(toFa(m.origin || '—'))) + row('مقصد', esc(toFa(m.destination || '—'))) + row('نوع فرآورده', esc(m.product || '—')) + row('وزن بارگیری', fdec(num(m.weight), 2) + ' تن') + row('شمارهٔ حواله', toFa(esc(m.remittanceNo || '—'))) + row('شمارهٔ مأموریت', toFa(esc(m.number || '—'))) +
    row('نام راننده', esc(d.name || '—')) + row('شمارهٔ گواهینامه', toFa(esc(d.licenseNo || '—'))) + row('شمارهٔ تماس راننده', toFa(esc(d.phone || '—'))) + row('شمارهٔ پلاک', toFa(esc(v.plate || '—'))) + row('نوع خودرو / ظرفیت', esc(toFa((v.type || '—') + (v.capacity ? ' / ' + fnum(v.capacity) + ' لیتر' : '')))) + row('وزن تخلیه', w.unloadWeight ? fdec(num(w.unloadWeight), 2) + ' تن' : '................') +
    '</table><div class="wb-s"><div>مهر و امضای صادرکننده</div><div>امضای راننده</div><div>مهر و امضای تحویل‌گیرنده</div></div><p class="pfoot">این بارنامه توسط «' + esc(s.title) + '» تهیه شده است.</p></div>');
}
function entityPage(key) {
  const e = ENT[key], host = $('#view');
  host.innerHTML = '<div class="page-head"><div><h1>' + e.title + '</h1><p>' + e.sub + '</p></div><div class="actions"><button class="btn primary" data-addtop>' + ico('plus', 18) + e.add + '</button></div></div>' + (e.guide || '') + '<div id="listHost"></div>';
  $('[data-addtop]', host).addEventListener('click', () => openForm(key));
  mountList({
    id: key, title: e.title, cols: e.cols, csvCols: e.csvCols, rows: () => DB[key].slice().reverse(), dateKey: e.dateKey, statuses: e.statuses, statusKey: e.statusKey, defSort: e.defSort, extraSearch: e.extraSearch, stats: e.stats, printSum: e.printSum, icon: e.icon, csvName: key,
    addLabel: e.add, onAdd: () => openForm(key), rowBtns: rb(e.rowExtra), onRow: id => showView(key, id),
    statusAll: e.statusKey ? 'همهٔ انواع' : null,
    onAct: (a, id) => {
      const r = get(key, id); if (!r) return;
      if (a === 'view') showView(key, id); else if (a === 'edit') openForm(key, r); else if (a === 'del') delRec(key, id);
      else if (a === 'print') printWaybill(r);
      else if (a === 'income') openForm('incomes', null, { category: 'درآمد حمل', missionId: r.id, clientId: r.clientId, contractId: r.contractId, amount: mTotal(r), date: todayStr(), description: 'کرایه حمل مأموریت ' + r.number });
      else if (a === 'download') { const l = document.createElement('a'); l.href = r.file.data; l.download = r.file.name; document.body.appendChild(l); l.click(); l.remove(); }
    }
  }, $('#listHost'));
}

/* ---------- نمودارها (SVG خودکار، بدون کتابخانهٔ خارجی) ---------- */
const PAL = ['#C8A45C', '#1B2B5B', '#8F9BB3', '#2A9D8F', '#3B6FE0', '#7A5BD1', '#D1495B', '#E9B44C'];
function niceMax(v) { if (v <= 0) return 1; const p = Math.pow(10, Math.floor(Math.log10(v))), f = v / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p; }
function chartBars(host, labels, series, line, shortLabels) {
  const W = Math.max(280, host.clientWidth || 700), H = W < 520 ? 250 : 310, l = 8, r = W < 520 ? 62 : 74, t = 14, b = 30, pw = W - l - r, ph = H - t - b;
  const all = series.flatMap(s => s.vals).concat(line ? line.vals : []);
  if (!all.some(v => v)) { host.innerHTML = '<div class="empty sm">' + ico('chart', 30) + '<p>هنوز درآمد یا هزینه‌ای برای این دوره ثبت نشده است</p></div>'; return; }
  let mx = niceMax(Math.max.apply(null, all.concat([1]))), mn = Math.min.apply(null, all.concat([0])); if (mn < 0) mn = -niceMax(-mn); else mn = 0;
  const y = v => t + ph - (v - mn) / (mx - mn) * ph, n = labels.length, step = pw / n, cx = i => W - r - (i + .5) * step, bw = Math.min(20, step * .3);
  let g = '', ticks = 4;
  for (let i = 0; i <= ticks; i++) { const v = mn + (mx - mn) * i / ticks, yy = y(v); g += '<line x1="' + l + '" x2="' + (W - r) + '" y1="' + yy + '" y2="' + yy + '" class="gl"/><text x="' + (W - r + 6) + '" y="' + (yy + 4) + '" class="gt">' + toFa(moneyShort(v)) + '</text>'; }
  if (mn < 0) g += '<line x1="' + l + '" x2="' + (W - r) + '" y1="' + y(0) + '" y2="' + y(0) + '" class="zl"/>';
  labels.forEach((lb, i) => {
    const tip = '<b>' + lb + '</b>' + series.map(s => '<br><i style="background:' + s.color + '"></i>' + s.name + ': ' + money(s.vals[i])).join('') + (line ? '<br><i style="background:' + line.color + '"></i>' + line.name + ': ' + money(line.vals[i]) : '');
    series.forEach((s, k) => { const x = cx(i) + (k === 0 ? 1 : -bw - 1), v = s.vals[i], y0 = y(0), y1 = y(v); g += '<rect class="bar" x="' + (k === 0 ? cx(i) + 1 : cx(i) - bw - 1) + '" y="' + Math.min(y0, y1) + '" width="' + bw + '" height="' + Math.max(1, Math.abs(y0 - y1)) + '" rx="3" fill="' + s.color + '"/>'; });
    g += '<text x="' + cx(i) + '" y="' + (H - 10) + '" class="xt">' + (step < 50 && shortLabels ? shortLabels[i] : lb) + '</text><rect x="' + (cx(i) - step / 2) + '" y="' + t + '" width="' + step + '" height="' + ph + '" fill="transparent" data-tip="' + esc(tip) + '"/>';
  });
  if (line) { const pts = line.vals.map((v, i) => cx(i) + ',' + y(v)); g += '<polyline points="' + pts.join(' ') + '" fill="none" stroke="' + line.color + '" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>' + line.vals.map((v, i) => '<circle cx="' + cx(i) + '" cy="' + y(v) + '" r="3.5" fill="#fff" stroke="' + line.color + '" stroke-width="2"/>').join(''); }
  host.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="نمودار">' + g + '</svg>';
}
function chartDonut(host, items, center, sub) {
  const tot = sum(items, i => i.v), R = 62, C = 2 * Math.PI * R; let off = 0, g = '';
  if (!tot) { host.innerHTML = '<div class="empty sm">' + ico('chart', 28) + '<p>داده‌ای برای نمایش وجود ندارد</p></div>'; return; }
  items.forEach(it => { const len = it.v / tot * C; g += '<circle r="' + R + '" cx="80" cy="80" fill="none" stroke="' + it.color + '" stroke-width="20" stroke-dasharray="' + len + ' ' + (C - len) + '" stroke-dashoffset="' + (-off) + '" transform="rotate(-90 80 80)" data-tip="' + esc('<b>' + it.l + '</b><br>' + it.t + ' (' + fdec(it.v / tot * 100, 1) + '٪)') + '"/>'; off += len; });
  host.innerHTML = '<div class="donut"><svg viewBox="0 0 160 160" width="150" height="150">' + g + '<text x="80" y="78" class="dc">' + center + '</text><text x="80" y="96" class="ds">' + sub + '</text></svg><ul class="legend">' + items.map(i => '<li><i style="background:' + i.color + '"></i><span>' + i.l + '</span><b>' + i.t + '</b></li>').join('') + '</ul></div>';
}
let tipEl;
document.addEventListener('mousemove', e => {
  const t = e.target.closest && e.target.closest('[data-tip]');
  if (!t) { if (tipEl) tipEl.style.display = 'none'; return; }
  if (!tipEl) { tipEl = document.createElement('div'); tipEl.className = 'tip'; document.body.appendChild(tipEl); }
  tipEl.innerHTML = t.getAttribute('data-tip'); tipEl.style.display = 'block';
  const w = tipEl.offsetWidth; let x = e.clientX - w - 14; if (x < 8) x = e.clientX + 14; if (x + w > window.innerWidth - 8) x = window.innerWidth - w - 8;
  tipEl.style.left = x + 'px'; tipEl.style.top = Math.max(8, e.clientY - tipEl.offsetHeight - 10) + 'px';
});

/* ---------- داشبورد ---------- */
const pageHead = (t, s, a) => '<div class="page-head"><div><h1>' + t + '</h1><p>' + s + '</p></div><div class="actions">' + (a || '') + '</div></div>';
const kpi = (ic, l, v, sub, tone, tip) => '<div class="kpi ' + (tone || '') + '"' + (tip ? ' title="' + esc(tip) + '"' : '') + '><div class="kpi-i">' + ico(ic, 22) + '</div><div class="kpi-t"><span>' + l + '</span><b>' + v + '</b><small>' + (sub || '&nbsp;') + '</small></div></div>';
const costColor = () => S().theme === 'dark' ? '#7F96D8' : '#1B2B5B';
const dashState = { mode: 'month', year: null };
function monthlySeries(y) {
  const inc = group(DB.incomes.filter(isRev).filter(i => (i.date || '').startsWith(y + '/')), i => +i.date.slice(5, 7)), ex = group(DB.expenses.filter(x => (x.date || '').startsWith(y + '/')), i => +i.date.slice(5, 7));
  return MONTHS.map((n, i) => ({ l: n, rev: sum(inc[i + 1] || [], x => num(x.amount)), cost: sum(ex[i + 1] || [], x => num(x.amount)) }));
}
function dashboard() {
  const t = todayJ(), mk = t.y + '/' + pad(t.m), host = $('#view'), s = S();
  const mf = finRange(mk + '/01', mk + '/31'), yf = finRange(t.y + '/01/01', t.y + '/12/31'), V = DB.vehicles, M = DB.missions;
  const active = V.filter(v => v.status === 'فعال').length, cur = M.filter(m => !M_CLOSED.includes(m.status)).length, done = M.filter(m => M_DONE.includes(m.status));
  const tonAll = sum(done, m => num(m.weight)), tonMonth = sum(done.filter(m => ym(m.date) === mk), m => num(m.weight));
  const al = alertList(), ac = DB.contracts.filter(c => c.status === 'فعال').length;
  const bk = s.lastBackup ? diffDays(s.lastBackup) : null;
  host.innerHTML = pageHead('داشبورد مدیریت', 'نمای کلی عملکرد ' + esc(s.shortName) + ' — ' + MONTHS[t.m - 1] + ' ' + toFa(t.y),
    '<button class="btn gold" data-go="missions:add">' + ico('plus', 18) + 'مأموریت جدید</button><button class="btn ghost" data-go="incomes:add">' + ico('up', 18) + 'ثبت درآمد</button><button class="btn ghost" data-go="expenses:add">' + ico('down', 18) + 'ثبت هزینه</button>') +
    (hasSample() ? '<div class="banner">' + ico('info', 20) + '<div><b>اطلاعات فعلی نمونهٔ آزمایشی است.</b><span>این اعداد فرضی‌اند تا با امکانات سامانه آشنا شوید. پس از آشنایی، همهٔ نمونه‌ها را یک‌جا حذف کنید و اطلاعات واقعی شرکت را وارد نمایید.</span></div><button class="btn sm light" data-go="settings">حذف اطلاعات نمونه</button></div>' : '') +
    ((bk == null || bk < -14) && !hasSample() && (DB.missions.length || DB.vehicles.length) ? '<div class="banner warn">' + ico('warn', 20) + '<div><b>یادآوری پشتیبان‌گیری</b><span>' + (bk == null ? 'هنوز از اطلاعات پشتیبان نگرفته‌اید.' : 'آخرین پشتیبان‌گیری بیش از دو هفته پیش بوده است.') + ' اطلاعات فقط در همین مرورگر ذخیره می‌شود.</span></div><button class="btn sm light" data-act-backup>دریافت پشتیبان</button></div>' : '') +
    '<div class="kpis">' + kpi('truck', 'تعداد کل خودروها', fnum(V.length), fnum(active) + ' خودرو فعال') + kpi('shield', 'خودروهای فعال', fnum(active), fnum(V.length - active) + ' خودرو در تعمیر یا غیرفعال', 'good') + kpi('users', 'تعداد رانندگان', fnum(DB.drivers.length), fnum(DB.drivers.filter(d => d.status === 'همکاری فعال').length) + ' راننده با همکاری فعال') +
    kpi('pin', 'مأموریت‌های جاری', fnum(cur), 'در انتظار یا در حال حمل', 'warn') + kpi('check', 'مأموریت‌های تکمیل‌شده', fnum(done.length), 'تخلیه یا تسویه‌شده', 'good') + kpi('drop', 'تناژ حمل‌شده', fdec(tonAll, 1) + ' <em>تن</em>', fdec(tonMonth, 1) + ' تن در ' + MONTHS[t.m - 1] + ' ماه') +
    kpi('up', 'درآمد ماه جاری', moneyShort(mf.rev) + ' <em>' + CUR() + '</em>', 'سال جاری: ' + moneyShort(yf.rev), 'good', money(mf.rev)) + kpi('down', 'هزینهٔ ماه جاری', moneyShort(mf.cost) + ' <em>' + CUR() + '</em>', 'سال جاری: ' + moneyShort(yf.cost), 'warn', money(mf.cost)) +
    kpi('coin', 'سود محاسباتی ماه', (mf.profit < 0 ? '<span class="neg">' : '') + moneyShort(mf.profit) + (mf.profit < 0 ? '</span>' : '') + ' <em>' + CUR() + '</em>', 'سود سال جاری: ' + moneyShort(yf.profit), mf.profit >= 0 ? 'gold' : 'bad', money(mf.profit)) +
    kpi('clip', 'قراردادهای فعال', fnum(ac), 'از ' + fnum(DB.contracts.length) + ' قرارداد ثبت‌شده') + kpi('bell', 'هشدار مدارک رو به انقضا', fnum(al.length), al.filter(a => a.d < 0).length ? fnum(al.filter(a => a.d < 0).length) + ' مورد منقضی شده' : 'در ' + fnum(s.alertDays) + ' روز آینده', al.length ? 'bad' : 'good') + '</div>' +
    '<div class="grid2"><div class="card"><div class="card-h"><h3>عملکرد مالی</h3><div class="seg" data-seg><button data-m="month" class="' + (dashState.mode === 'month' ? 'on' : '') + '">ماهانه</button><button data-m="year" class="' + (dashState.mode === 'year' ? 'on' : '') + '">سالانه</button></div><select class="in sm" data-year></select></div><div class="legend-row"><span><i style="background:#C8A45C"></i>درآمد</span><span><i style="background:' + costColor() + '"></i>هزینه</span><span><i class="ln"></i>سود</span></div><div id="chMain" class="chart"></div></div>' +
    '<div class="card"><div class="card-h"><h3>وضعیت مأموریت‌ها</h3></div><div id="chStatus"></div></div></div>' +
    '<div class="grid3"><div class="card"><div class="card-h"><h3>ترکیب هزینه‌ها (سال جاری)</h3></div><div id="chExp"></div></div><div class="card"><div class="card-h"><h3>سهم کارفرمایان از درآمد حمل</h3></div><div id="chCli"></div></div>' +
    '<div class="card"><div class="card-h"><h3>هشدار مدارک و قراردادها</h3><span class="badge ' + (al.length ? 'red' : 'green') + '">' + fnum(al.length) + ' مورد</span></div><div id="alerts" class="alerts"></div></div></div>' +
    '<div class="card"><div class="card-h"><h3>آخرین مأموریت‌ها</h3><button class="btn ghost sm" data-go="missions">مشاهدهٔ همه</button></div><div id="recent"></div></div>';
  // سال‌ها
  const yrs = Array.from(new Set(DB.incomes.concat(DB.expenses).map(x => +(x.date || '0').slice(0, 4)).filter(Boolean).concat([t.y]))).sort((a, b) => b - a);
  if (!dashState.year || !yrs.includes(dashState.year)) dashState.year = t.y;
  const ysel = $('[data-year]', host); ysel.innerHTML = yrs.map(y => '<option value="' + y + '"' + (y === dashState.year ? ' selected' : '') + '>سال ' + toFa(y) + '</option>').join(''); ysel.style.display = dashState.mode === 'month' ? '' : 'none';
  const drawMain = () => {
    const el = $('#chMain'); if (!el) return; const narrow = (el.clientWidth || 700) < 520;
    if (dashState.mode === 'month') {
      const d = monthlySeries(dashState.year);
      chartBars(el, d.map(x => x.l), [{ name: 'درآمد', color: '#C8A45C', vals: d.map(x => x.rev) }, { name: 'هزینه', color: costColor(), vals: d.map(x => x.cost) }], { name: 'سود', color: '#2A9D8F', vals: d.map(x => x.rev - x.cost) }, d.map((x, i) => toFa(i + 1)));
    } else {
      const lo = Math.min.apply(null, yrs), ys = []; for (let y = Math.max(lo, t.y - 5); y <= t.y; y++) ys.push(y); const f = ys.map(y => finRange(y + '/01/01', y + '/12/31'));
      chartBars(el, ys.map(toFa), [{ name: 'درآمد', color: '#C8A45C', vals: f.map(x => x.rev) }, { name: 'هزینه', color: costColor(), vals: f.map(x => x.cost) }], { name: 'سود', color: '#2A9D8F', vals: f.map(x => x.profit) });
    }
  };
  drawMain(); window.__redraw = drawMain;
  $$('[data-seg] button', host).forEach(b => b.addEventListener('click', () => { dashState.mode = b.dataset.m; dashboard(); }));
  ysel.addEventListener('change', () => { dashState.year = +ysel.value; drawMain(); });
  const sc = group(M, m => m.status), tone = { 'ثبت اولیه': '#9AA5B8', 'آماده بارگیری': '#3B6FE0', 'بارگیری شده': '#7A5BD1', 'در حال حمل': '#E9B44C', 'تخلیه شده': '#2A9D8F', 'تسویه شده': '#1F8A5B', 'لغو شده': '#D1495B' };
  chartDonut($('#chStatus'), M_STATUS.filter(k => sc[k]).map(k => ({ l: k, v: sc[k].length, t: fnum(sc[k].length), color: tone[k] })), fnum(M.length), 'مأموریت');
  const eg = group(DB.expenses.filter(x => (x.date || '').startsWith(t.y + '/')), x => x.category);
  chartDonut($('#chExp'), EXP_CATS.filter(k => eg[k]).map((k, i) => ({ l: k, v: sum(eg[k], x => num(x.amount)), t: moneyShort(sum(eg[k], x => num(x.amount))), color: PAL[i] })), moneyShort(sum(DB.expenses.filter(x => (x.date || '').startsWith(t.y + '/')), x => num(x.amount))), CUR());
  const cg = DB.clients.map(c => ({ n: c.name, v: clientFin(c.id).freight })).filter(x => x.v > 0).sort((a, b) => b.v - a.v).slice(0, 5), cmax = cg.length ? cg[0].v : 1;
  $('#chCli').innerHTML = cg.length ? '<div class="hbars">' + cg.map((x, i) => '<div><div class="hb-l"><span>' + esc(x.n) + '</span><b>' + moneyShort(x.v) + '</b></div><div class="bar"><i style="width:' + x.v / cmax * 100 + '%;background:' + PAL[i] + '"></i></div></div>').join('') + '</div>' : '<div class="empty sm">' + ico('building', 28) + '<p>هنوز درآمد حملی ثبت نشده است</p></div>';
  $('#alerts').innerHTML = al.length ? al.slice(0, 8).map(a => '<a class="al ' + a.level + '" href="#/' + ({ vehicles: 'fleet', drivers: 'drivers', contracts: 'contracts', documents: 'archive' })[a.ent] + '"><span class="dot"></span><div><b>' + a.what + '</b><small>' + esc(a.who) + ' — ' + toFa(a.date) + '</small></div><em>' + (a.d < 0 ? 'منقضی' : fnum(a.d) + ' روز') + '</em></a>').join('') + (al.length > 8 ? '<p class="muted c">و ' + fnum(al.length - 8) + ' مورد دیگر</p>' : '') : '<div class="empty sm">' + ico('shield', 28) + '<p>هیچ مدرکی در آستانهٔ انقضا نیست</p></div>';
  const rc = M.slice().sort((a, b) => b.date.localeCompare(a.date) || String(b.number).localeCompare(String(a.number))).slice(0, 7);
  $('#recent').innerHTML = rc.length ? '<div class="tscroll"><table class="tbl"><thead><tr><th>شماره</th><th>تاریخ</th><th>کارفرما</th><th>مسیر</th><th>فرآورده</th><th class="n">وزن (تن)</th><th>راننده</th><th>وضعیت</th></tr></thead><tbody>' + rc.map(m => '<tr data-id="' + m.id + '"><td data-label="شماره"><b>' + toFa(esc(m.number)) + '</b></td><td data-label="تاریخ">' + toFa(m.date) + '</td><td data-label="کارفرما">' + esc(cname(m.clientId)) + '</td><td data-label="مسیر">' + esc(toFa(m.origin) + ' ← ' + toFa(m.destination)) + '</td><td data-label="فرآورده">' + esc(m.product) + '</td><td class="n" data-label="وزن (تن)">' + fdec(num(m.weight), 1) + '</td><td data-label="راننده">' + esc(drvName(m.driverId)) + '</td><td data-label="وضعیت">' + badge(m.status) + '</td></tr>').join('') + '</tbody></table></div>' : '<div class="empty sm">' + ico('pin', 28) + '<p>هنوز مأموریتی ثبت نشده است</p></div>';
  host.onclick = e => {
    const g = e.target.closest('[data-go]'); if (g) { const [pg, act] = g.dataset.go.split(':'); if (act === 'add') { const k = pg; location.hash = '#/' + ({ missions: 'missions', incomes: 'incomes', expenses: 'expenses' })[k]; setTimeout(() => openForm(k), 80); } else location.hash = '#/' + pg; }
    if (e.target.closest('[data-act-backup]')) doBackup();
    const tr = e.target.closest('#recent tr[data-id]'); if (tr) showView('missions', tr.dataset.id);
  };
}

/* ---------- سود و زیان و گزارش‌ها ---------- */
const pc = (v, o) => '<b class="' + (v >= 0 ? 'pos' : 'neg') + '">' + fnum(v) + '</b>';
const unitL = t => () => t + ' (' + CUR() + ')';
const marginOf = f => f.rev ? f.profit / f.rev * 100 : 0;
const finCols = (first, firstV, firstH) => [col(first, firstV, firstH ? { h: firstH } : {}), col(unitL('درآمد'), r => r.rev, { h: r => fnum(r.rev), cls: 'n' }), col(unitL('هزینه'), r => r.cost, { h: r => fnum(r.cost), cls: 'n' }), col(unitL('سود / زیان'), r => r.profit, { h: r => pc(r.profit), cls: 'n' }), col('حاشیهٔ سود', r => marginOf(r), { h: r => fdec(marginOf(r), 1) + '٪', cls: 'n' })];
const pnlStats = rows => { const rev = sum(rows, r => r.rev), cost = sum(rows, r => r.cost), p = rev - cost; return [{ l: 'جمع درآمد', v: moneyShort(rev) + ' ' + CUR(), tone: 'good' }, { l: 'جمع هزینه', v: moneyShort(cost) + ' ' + CUR(), tone: 'warn' }, { l: p >= 0 ? 'سود خالص' : 'زیان خالص', v: moneyShort(p) + ' ' + CUR(), tone: p >= 0 ? 'gold' : 'bad' }, { l: 'حاشیهٔ سود', v: fdec(rev ? p / rev * 100 : 0, 1) + '٪' }]; };
function pnlCfg(kind, year) {
  const base = { stats: pnlStats, icon: 'calc', printSum: rows => 'جمع درآمد: ' + money(sum(rows, r => r.rev)) + ' — جمع هزینه: ' + money(sum(rows, r => r.cost)) + ' — سود: ' + money(sum(rows, r => r.rev - r.cost)) };
  if (kind === 'month') return Object.assign(base, { id: 'pnl-month-' + year, title: 'سود و زیان ماهانه — سال ' + toFa(year), csvName: 'pnl-monthly', cols: finCols('ماه', r => r.n, r => '<b>' + MONTHS[r.n - 1] + '</b>').concat([col(unitL('وصول نقدی'), r => r.receipts, { h: r => fnum(r.receipts), cls: 'n' })]), rows: () => MONTHS.map((n, i) => { const k = year + '/' + pad(i + 1), f = finRange(k + '/01', k + '/31'); return Object.assign({ id: 'm' + i, n: i + 1 }, f); }) });
  if (kind === 'year') return Object.assign(base, { id: 'pnl-year', title: 'سود و زیان سالانه', csvName: 'pnl-yearly', cols: finCols('سال', r => r.y, r => '<b>' + toFa(r.y) + '</b>').concat([col(unitL('وصول نقدی'), r => r.receipts, { h: r => fnum(r.receipts), cls: 'n' })]), rows: () => { const ys = Array.from(new Set(DB.incomes.concat(DB.expenses).map(x => +(x.date || '0').slice(0, 4)).filter(Boolean))).sort((a, b) => b - a); return ys.map(y => Object.assign({ id: 'y' + y, y }, finRange(y + '/01/01', y + '/12/31'))); } });
  if (kind === 'contract') return Object.assign(base, { id: 'pnl-contract', title: 'سود و زیان به تفکیک قرارداد', csvName: 'pnl-contracts', cols: finCols('قرارداد', r => r.c.number, r => '<b>' + toFa(esc(r.c.number)) + '</b><small class="sub">' + esc(cname(r.c.clientId)) + '</small>').concat([col(unitL('سود برآوردی'), r => r.planned, { h: r => fnum(r.planned), cls: 'n' })]), extraSearch: r => r.c.subject + cname(r.c.clientId), rows: () => DB.contracts.map(c => Object.assign({ id: c.id, c, planned: contractFin(c).planned }, finBy('contractId', c.id))) });
  return Object.assign(base, { id: 'pnl-mission', title: 'سود و زیان به تفکیک مأموریت', csvName: 'pnl-missions', dateKey: 'date', defSort: [1, -1], cols: [col('مأموریت', r => num(r.m.number) || r.m.number, { h: r => '<b>' + toFa(esc(r.m.number)) + '</b>' }), col('تاریخ', r => r.date, { h: r => toFa(r.date) }), col('کارفرما', r => cname(r.m.clientId))].concat(finCols('', r => '').slice(1)), extraSearch: r => (r.m.origin || '') + (r.m.destination || ''), rows: () => DB.missions.filter(m => m.status !== 'لغو شده').map(m => Object.assign({ id: m.id, m, date: m.date }, finBy('missionId', m.id))) });
}
function pnlPage() {
  const host = $('#view'), t = todayJ(); UI.pnlTab = UI.pnlTab || 'month'; UI.pnlYear = UI.pnlYear || t.y;
  const tabs = [['month', 'ماهانه'], ['year', 'سالانه'], ['contract', 'به تفکیک قرارداد'], ['mission', 'به تفکیک مأموریت']];
  const yrs = Array.from(new Set(DB.incomes.concat(DB.expenses).map(x => +(x.date || '0').slice(0, 4)).filter(Boolean).concat([t.y]))).sort((a, b) => b - a);
  host.innerHTML = pageHead('محاسبه سود و زیان', 'سود = درآمد حمل و سایر درآمدها − هزینه‌ها؛ وصول نقدی از کارفرما دوباره شمرده نمی‌شود', '') + '<div class="tabs">' + tabs.map(x => '<button data-tab="' + x[0] + '" class="' + (UI.pnlTab === x[0] ? 'on' : '') + '">' + x[1] + '</button>').join('') + (UI.pnlTab === 'month' ? '<select class="in sm" data-y>' + yrs.map(y => '<option value="' + y + '"' + (y === UI.pnlYear ? ' selected' : '') + '>سال ' + toFa(y) + '</option>').join('') + '</select>' : '') + '</div><div id="pl"></div>';
  $$('[data-tab]', host).forEach(b => b.addEventListener('click', () => { UI.pnlTab = b.dataset.tab; pnlPage(); }));
  const ys = $('[data-y]', host); if (ys) ys.addEventListener('change', () => { UI.pnlYear = +ys.value; pnlPage(); });
  mountList(pnlCfg(UI.pnlTab, UI.pnlYear), $('#pl'));
}
function entCfg(key) { const e = ENT[key]; return { id: 'rep-' + key, title: e.title, cols: e.cols, csvCols: e.csvCols, rows: () => DB[key].slice().reverse(), dateKey: e.dateKey, statuses: e.statuses, statusKey: e.statusKey, statusAll: e.statusKey ? 'همهٔ انواع' : null, defSort: e.defSort, extraSearch: e.extraSearch, stats: e.stats, printSum: e.printSum, icon: e.icon, csvName: key }; }
const REPORTS = [
  ['missions', 'گزارش مأموریت‌ها', 'pin', () => entCfg('missions')], ['waybills', 'گزارش بارنامه‌ها', 'file', () => entCfg('waybills')], ['vehicles', 'گزارش ناوگان', 'truck', () => entCfg('vehicles')], ['drivers', 'گزارش رانندگان', 'users', () => entCfg('drivers')],
  ['contracts', 'گزارش قراردادها', 'clip', () => entCfg('contracts')], ['clients', 'گزارش حساب کارفرمایان', 'building', () => entCfg('clients')], ['incomes', 'گزارش درآمدها', 'up', () => entCfg('incomes')], ['expenses', 'گزارش هزینه‌ها', 'down', () => entCfg('expenses')],
  ['pm', 'سود و زیان ماهانه', 'calc', () => pnlCfg('month', UI.pnlYear || todayJ().y)], ['pc', 'سود و زیان قراردادها', 'calc', () => pnlCfg('contract')], ['pms', 'سود و زیان مأموریت‌ها', 'calc', () => pnlCfg('mission')],
  ['al', 'مدارک رو به انقضا', 'bell', () => ({ id: 'rep-al', title: 'مدارک و قراردادهای رو به انقضا', icon: 'bell', csvName: 'expiring', rows: () => alertList().map((a, i) => Object.assign({ id: 'a' + i }, a)), cols: [col('موضوع', r => r.what), col('مربوط به', r => r.who), col('تاریخ انقضا', r => r.date, { h: r => toFa(r.date) }), col('وضعیت', r => r.d, { h: r => r.d < 0 ? badge('منقضی شده — ' + fnum(-r.d) + ' روز', 'red') : badge(fnum(r.d) + ' روز مانده', r.d <= 7 ? 'amber' : 'blue'), csv: r => r.d < 0 ? 'منقضی' : r.d + ' روز مانده' })] }) ]
];
function reportsPage() {
  const host = $('#view'); UI.rep = UI.rep || 'missions';
  host.innerHTML = pageHead('گزارش‌های مدیریتی', 'گزارش مورد نظر را انتخاب کنید؛ سپس جست‌وجو، فیلتر تاریخ، مرتب‌سازی، چاپ و خروجی اکسل در دسترس است', '') + '<div class="rep-grid">' + REPORTS.map(r => '<button class="rep ' + (UI.rep === r[0] ? 'on' : '') + '" data-rep="' + r[0] + '">' + ico(r[2], 20) + '<span>' + r[1] + '</span></button>').join('') + '</div><div id="repHost"></div>';
  $$('[data-rep]', host).forEach(b => b.addEventListener('click', () => { UI.rep = b.dataset.rep; reportsPage(); window.scrollTo({ top: $('#repHost').offsetTop - 80, behavior: 'smooth' }); }));
  const r = REPORTS.find(x => x[0] === UI.rep) || REPORTS[0], cfg = r[3](); cfg.title = r[1];
  $('#repHost').innerHTML = '<h2 class="rep-t">' + r[1] + '</h2><div id="repList"></div>';
  mountList(cfg, $('#repList'));
}

/* ---------- پشتیبان‌گیری و بازیابی ---------- */
function doBackup() {
  const pack = { app: 'samin-bar', version: 1, exportedAt: new Date().toISOString(), data: DB };
  S().lastBackup = todayStr(); save();
  downloadFile('samin-bar-backup-' + todayStr().replace(/\//g, '-') + '.json', JSON.stringify(pack, null, 1), 'application/json');
  toast('فایل پشتیبان با موفقیت دریافت شد. آن را در جای امنی نگه دارید.');
}
function restoreFile(file) {
  const rd = new FileReader();
  rd.onload = async () => {
    let p; try { p = JSON.parse(rd.result); } catch (e) { toast('این فایل پشتیبان معتبر نیست.', 'error'); return; }
    if (!p || p.app !== 'samin-bar' || !p.data) { toast('این فایل مربوط به سامانهٔ ثمین‌بار نیست.', 'error'); return; }
    const d = normalizeDB(p.data), cnt = ENTS.reduce((a, k) => a + d[k].length, 0);
    if (!await confirmBox({ title: 'بازیابی اطلاعات', danger: true, ok: 'بازیابی شود', text: 'اطلاعات فعلی با محتوای این فایل (' + fnum(cnt) + ' رکورد) <b>جایگزین</b> می‌شود. پیشنهاد می‌کنیم قبل از ادامه، از اطلاعات فعلی پشتیبان بگیرید. ادامه می‌دهید؟' })) return;
    DB = d; save(); applyLook(); renderShell(); toast('اطلاعات با موفقیت بازیابی شد.'); route();
  };
  rd.readAsText(file);
}
function cleanRefs() {
  [['missions', 'vehicleId', 'vehicles'], ['missions', 'driverId', 'drivers'], ['missions', 'clientId', 'clients'], ['missions', 'contractId', 'contracts'], ['contracts', 'clientId', 'clients'], ['waybills', 'missionId', 'missions'], ['incomes', 'clientId', 'clients'], ['incomes', 'missionId', 'missions'], ['incomes', 'contractId', 'contracts'],
  ['expenses', 'missionId', 'missions'], ['expenses', 'contractId', 'contracts'], ['expenses', 'vehicleId', 'vehicles'], ['expenses', 'driverId', 'drivers'], ['vehicles', 'driverId', 'drivers'], ['drivers', 'vehicleId', 'vehicles']]
    .forEach(x => DB[x[0]].forEach(r => { if (r[x[1]] && !get(x[2], r[x[1]])) r[x[1]] = ''; }));
}
const usage = () => { try { return (localStorage.getItem(KEY) || '').length * 2; } catch (e) { return 0; } };

/* ---------- تنظیمات ---------- */
function settingsPage() {
  const s = S(), host = $('#view'), u = usage(), pct = Math.min(100, u / (5 * 1024 * 1024) * 100);
  const f = (k, l, extra) => '<label class="fld' + (extra && extra.w ? ' w-full' : '') + '"><span>' + l + '</span><input class="in" name="' + k + '" value="' + esc(toFa(s[k] || '')) + '"' + (extra && extra.tel ? ' data-tel inputmode="tel"' : '') + '></label>';
  host.innerHTML = pageHead('تنظیمات سامانه', 'اطلاعات شرکت، ظاهر، امنیت و مدیریت داده‌ها', '') +
    '<div class="set-grid"><form class="card form-grid" id="fCo"><h3 class="card-t w-full">' + ico('building', 20) + 'اطلاعات شرکت</h3>' + f('company', 'نام کامل شرکت', { w: 1 }) + f('shortName', 'نام کوتاه') + f('latin', 'نام انگلیسی نمایشی') + f('title', 'عنوان سامانه', { w: 1 }) + f('regNo', 'شمارهٔ ثبت', { tel: 1 }) + f('phone', 'شمارهٔ تماس', { tel: 1 }) + f('address', 'نشانی', { w: 1 }) +
    '<label class="fld"><span>واحد پول</span><select class="in" name="currency">' + ['تومان', 'ریال'].map(c => '<option' + (c === s.currency ? ' selected' : '') + '>' + c + '</option>').join('') + '</select><small>فقط برچسب نمایشی است؛ مبالغ ثبت‌شده تغییر نمی‌کنند.</small></label>' +
    '<label class="fld"><span>هشدار انقضا (چند روز مانده به تاریخ)</span><input class="in" data-num name="alertDays" value="' + toFa(s.alertDays) + '"></label><div class="w-full"><button class="btn primary" type="submit">' + ico('check', 18) + 'ذخیرهٔ اطلاعات شرکت</button></div></form>' +
    '<div class="card"><h3 class="card-t">' + ico('sun', 20) + 'تنظیمات ظاهری</h3><div class="fld"><span>حالت نمایش</span><div class="seg" data-theme-seg><button data-v="light" class="' + (s.theme === 'light' ? 'on' : '') + '">روشن</button><button data-v="dark" class="' + (s.theme === 'dark' ? 'on' : '') + '">تیره</button></div></div>' +
    '<div class="fld"><span>رنگ تأکیدی</span><div class="swatches" data-acc>' + [['gold', 'طلایی', '#C8A45C'], ['blue', 'یاقوتی', '#3B6FE0'], ['green', 'زمردی', '#1E9E78'], ['rose', 'مسی', '#C9715A']].map(a => '<button data-v="' + a[0] + '" class="' + (s.accent === a[0] ? 'on' : '') + '" title="' + a[1] + '" style="--c:' + a[2] + '"><span>' + a[1] + '</span></button>').join('') + '</div></div>' +
    '<label class="check"><input type="checkbox" data-col' + (s.collapsed ? ' checked' : '') + '> منوی کناری به‌صورت جمع‌شده شروع شود</label></div>' +
    '<form class="card form-grid" id="fPw"><h3 class="card-t w-full">' + ico('lock', 20) + 'رمز عبور ورود</h3><label class="fld w-full"><span>رمز عبور فعلی</span><input class="in" type="password" name="cur" autocomplete="current-password"></label><label class="fld"><span>رمز عبور جدید</span><input class="in" type="password" name="n1" autocomplete="new-password"></label><label class="fld"><span>تکرار رمز جدید</span><input class="in" type="password" name="n2" autocomplete="new-password"></label><div class="w-full"><button class="btn primary" type="submit">' + ico('lock', 18) + 'تغییر رمز عبور</button></div></form>' +
    '<div class="card"><h3 class="card-t">' + ico('archive', 20) + 'مدیریت اطلاعات</h3><div class="meter"><div class="bar"><i style="width:' + Math.max(1, pct) + '%"></i></div><small>حافظهٔ مصرفی مرورگر: ' + fdec(u / 1024, 0) + ' کیلوبایت از حدود ۵٬۰۰۰ کیلوبایت</small></div>' +
    '<div class="btn-col"><button class="btn gold" data-bk>' + ico('download', 18) + 'دریافت فایل پشتیبان (JSON)</button><button class="btn ghost" data-rs>' + ico('upload', 18) + 'بازیابی از فایل پشتیبان</button><input type="file" id="rsFile" accept=".json,application/json" hidden>' +
    '<button class="btn ghost" data-delsample' + (hasSample() ? '' : ' disabled') + '>' + ico('trash', 18) + 'حذف همهٔ اطلاعات نمونه</button><button class="btn ghost" data-ldsample>' + ico('refresh', 18) + 'افزودن مجدد اطلاعات نمونه</button><button class="btn danger" data-wipe>' + ico('warn', 18) + 'پاک‌سازی کامل همهٔ اطلاعات</button></div>' +
    '<p class="muted">آخرین پشتیبان‌گیری: ' + (s.lastBackup ? toFa(s.lastBackup) : 'تاکنون انجام نشده') + '</p></div></div>';
  $('#fCo').addEventListener('submit', e => {
    e.preventDefault(); const fm = e.target;
    if (!normText(fm.company.value) || !normText(fm.title.value)) { toast('نام شرکت و عنوان سامانه نباید خالی باشد.', 'error'); return; }
    ['company', 'shortName', 'latin', 'title', 'address'].forEach(k => s[k] = normText(fm[k].value)); ['regNo', 'phone'].forEach(k => s[k] = toEn(fm[k].value).trim()); s.currency = fm.currency.value; const ad = parseInt(toEn(fm.alertDays.value), 10); s.alertDays = ad > 0 && ad < 400 ? ad : 30;
    save(); renderShell(); toast('اطلاعات شرکت ذخیره شد.');
  });
  $('#fPw').addEventListener('submit', e => {
    e.preventDefault(); const fm = e.target;
    if (hashPass(fm.cur.value) !== s.authHash) { toast('رمز عبور فعلی درست نیست.', 'error'); return; }
    if (fm.n1.value.length < 6) { toast('رمز جدید باید حداقل ۶ نویسه باشد.', 'error'); return; }
    if (fm.n1.value !== fm.n2.value) { toast('تکرار رمز جدید یکسان نیست.', 'error'); return; }
    s.authHash = hashPass(fm.n1.value); s.passChanged = true; save(); fm.reset(); toast('رمز عبور با موفقیت تغییر کرد.');
  });
  $$('[data-theme-seg] button', host).forEach(b => b.addEventListener('click', () => { s.theme = b.dataset.v; save(); applyLook(); settingsPage(); }));
  $$('[data-acc] button', host).forEach(b => b.addEventListener('click', () => { s.accent = b.dataset.v; save(); applyLook(); settingsPage(); }));
  $('[data-col]', host).addEventListener('change', e => { s.collapsed = e.target.checked; save(); applyLook(); toast('تنظیم منو ذخیره شد.'); });
  $('[data-bk]', host).addEventListener('click', () => { doBackup(); settingsPage(); });
  $('[data-rs]', host).addEventListener('click', () => $('#rsFile').click());
  $('#rsFile').addEventListener('change', e => { if (e.target.files[0]) restoreFile(e.target.files[0]); e.target.value = ''; });
  $('[data-delsample]', host).addEventListener('click', async () => {
    if (!await confirmBox({ title: 'حذف اطلاعات نمونه', danger: true, ok: 'حذف نمونه‌ها', text: 'همهٔ اطلاعات نمونهٔ آزمایشی حذف می‌شود. اطلاعات واقعی که خودتان ثبت کرده‌اید حفظ می‌شود. ادامه می‌دهید؟' })) return;
    ENTS.forEach(k => DB[k] = DB[k].filter(x => !x.sample)); cleanRefs(); save(); toast('اطلاعات نمونه حذف شد.', 'info'); settingsPage();
  });
  $('[data-ldsample]', host).addEventListener('click', async () => {
    if (hasSample() && !await confirmBox({ title: 'افزودن مجدد نمونه', text: 'اطلاعات نمونهٔ موجود دوباره اضافه می‌شود و تکراری خواهد شد. ابتدا نمونه‌های فعلی را حذف کنید. باز هم ادامه می‌دهید؟', ok: 'ادامه' })) return;
    loadSample(); toast('اطلاعات نمونه اضافه شد.'); settingsPage();
  });
  $('[data-wipe]', host).addEventListener('click', async () => {
    if (!await confirmBox({ title: 'پاک‌سازی کامل', danger: true, ok: 'پاک‌سازی همه‌چیز', typed: 'حذف', text: '<b>همهٔ</b> خودروها، رانندگان، مأموریت‌ها، اسناد مالی و … برای همیشه پاک می‌شود. (تنظیمات شرکت و رمز عبور باقی می‌ماند.) پیشنهاد می‌شود ابتدا پشتیبان بگیرید.' })) return;
    ENTS.forEach(k => DB[k] = []); save(); toast('همهٔ اطلاعات پاک شد.', 'info'); settingsPage();
  });
}

/* ---------- ظاهر، قالب و منو ---------- */
const NAV = [['dashboard', 'داشبورد مدیریت', 'dashboard'], ['fleet', 'مدیریت ناوگان', 'truck'], ['drivers', 'پرونده رانندگان', 'users'], ['missions', 'مدیریت مأموریت‌ها', 'pin'], ['waybills', 'مدیریت بارنامه‌ها', 'file'], ['contracts', 'مدیریت قراردادها', 'clip'], ['clients', 'مدیریت کارفرمایان', 'building'], ['incomes', 'مدیریت درآمدها', 'up'], ['expenses', 'مدیریت هزینه‌ها', 'down'], ['pnl', 'محاسبه سود و زیان', 'calc'], ['archive', 'بایگانی اسناد', 'archive'], ['reports', 'گزارش‌های مدیریتی', 'chart'], ['settings', 'تنظیمات سامانه', 'settings']];
const PAGES = { dashboard, fleet: () => entityPage('vehicles'), drivers: () => entityPage('drivers'), missions: () => entityPage('missions'), waybills: () => entityPage('waybills'), contracts: () => entityPage('contracts'), clients: () => entityPage('clients'), incomes: () => entityPage('incomes'), expenses: () => entityPage('expenses'), pnl: pnlPage, archive: () => entityPage('documents'), reports: reportsPage, settings: settingsPage };
function applyLook() { const s = S(), d = document.documentElement; d.dataset.theme = s.theme; d.dataset.accent = s.accent; document.body.classList.toggle('collapsed', !!s.collapsed && window.innerWidth > 960); const th = $('#thTog'); if (th) th.innerHTML = ico(s.theme === 'dark' ? 'sun' : 'moon', 20); }
function renderShell() {
  const s = S(); document.title = s.title;
  $('#nav').innerHTML = NAV.map((n, i) => '<a href="#/' + n[0] + '" data-r="' + n[0] + '" title="' + n[1] + '">' + ico(n[2], 20) + '<span>' + n[1] + '</span></a>').join('');
  $('.brand-n').textContent = s.shortName; $('.brand-l').textContent = s.latin; $('.top-co').textContent = s.company;
  $('#topDate').textContent = longDate(todayStr()); $$('.lg-co').forEach(x => x.textContent = s.company); $$('.lg-title').forEach(x => x.textContent = s.title); $$('.lg-reg').forEach(x => x.textContent = 'شمارهٔ ثبت: ' + toFa(s.regNo));
  $('#foot').textContent = s.title + ' — ' + s.company; applyLook(); updateBell(); markNav();
}
const curRoute = () => (location.hash.replace(/^#\/?/, '') || 'dashboard').split('?')[0];
function markNav() { const r = curRoute(); $$('#nav a').forEach(a => a.classList.toggle('on', a.dataset.r === r)); }
function updateBell() { const n = alertList().length, b = $('#bellN'); b.textContent = fnum(n); b.style.display = n ? '' : 'none'; }
function route() {
  closeDP(); window.__redraw = null; let r = curRoute(); if (!PAGES[r]) r = 'dashboard';
  markNav(); document.body.classList.remove('menu-open'); $('#view').onclick = null;
  try { PAGES[r](); } catch (e) { console.error(e); $('#view').innerHTML = '<div class="empty">' + ico('warn', 40) + '<h4>خطایی در نمایش این صفحه رخ داد</h4><p>صفحه را دوباره بارگذاری کنید. اگر مشکل ادامه داشت از اطلاعات پشتیبان بگیرید.</p></div>'; }
  const nv = NAV.find(n => n[0] === r); $('#pageT').textContent = nv ? nv[1] : ''; updateBell(); window.scrollTo(0, 0);
}
window.addEventListener('hashchange', () => { if ($('#app').hidden) return; route(); });
let rzT; window.addEventListener('resize', () => { clearTimeout(rzT); rzT = setTimeout(() => { if (window.__redraw) window.__redraw(); applyLook(); }, 180); });

/* ---------- جست‌وجوی سریع ---------- */
const SRCH = [['vehicles', 'خودرو', r => [r.plate, r.chassis, r.engine, r.owner]], ['drivers', 'راننده', r => [r.name, r.phone, r.nationalId, r.licenseNo]], ['clients', 'کارفرما', r => [r.name, r.contact, r.phone]], ['missions', 'مأموریت', r => [r.number, r.waybillNo, r.remittanceNo, r.origin, r.destination]], ['waybills', 'بارنامه', r => [r.number]], ['contracts', 'قرارداد', r => [r.number, r.subject]], ['documents', 'سند', r => [r.title, r.related]]];
function quickSearch(q) {
  const box = $('#qsRes'); q = keyNorm2(q); if (!q) { box.hidden = true; return; }
  const res = []; SRCH.forEach(s => DB[s[0]].forEach(r => { if (res.length < 30 && keyNorm2(s[2](r).join(' ')) .includes(q)) res.push([s[0], s[1], r]); }));
  box.innerHTML = res.length ? res.slice(0, 8).map(x => '<button data-k="' + x[0] + '" data-id="' + x[2].id + '"><span class="badge blue">' + x[1] + '</span><b>' + esc(ENT[x[0]].label(x[2])) + '</b></button>').join('') : '<p class="muted c">موردی یافت نشد</p>'; box.hidden = false;
}

/* ---------- ورود و راه‌اندازی ---------- */
function showApp() { $('#login').hidden = true; $('#app').hidden = false; renderShell(); route(); }
function initAuth() {
  const lg = $('#lgForm'); let fails = 0, lock = 0;
  lg.addEventListener('submit', e => {
    e.preventDefault(); const err = $('#lgErr'), u = lg.user.value.trim().toLowerCase(), p = lg.pass.value;
    if (Date.now() < lock) { err.textContent = 'به‌دلیل تلاش‌های ناموفق، چند ثانیه صبر کنید و دوباره تلاش کنید.'; return; }
    if ((u === S().authUser.toLowerCase() || u === 'مدیر') && hashPass(p) === S().authHash) { sessionStorage.setItem('samin_auth', '1'); err.textContent = ''; lg.pass.value = ''; showApp(); }
    else { fails++; err.textContent = 'نام کاربری یا رمز عبور درست نیست.'; if (fails >= 5) { lock = Date.now() + 15000; fails = 0; } lg.classList.remove('shake'); void lg.offsetWidth; lg.classList.add('shake'); }
  });
  $('#pwTog').addEventListener('click', () => { const i = lg.pass; i.type = i.type === 'password' ? 'text' : 'password'; });
  $('#lgForgot').addEventListener('click', () => {
    openModal({
      title: 'بازیابی رمز عبور', icon: 'lock', size: 'sm', body: '<p class="confirm-t">برای بازنشانی رمز به مقدار پیش‌فرض، «شمارهٔ ثبت شرکت» را وارد کنید.</p><label class="fld"><span>شمارهٔ ثبت شرکت</span><input class="in" id="fgReg" data-tel inputmode="numeric"></label>',
      buttons: [{ label: 'انصراف', cls: 'ghost' }, { label: 'بازنشانی رمز', cls: 'primary', keep: true, action: m => { if (toEn($('#fgReg', m.el).value).trim() === toEn(S().regNo).trim() && S().regNo) { S().authHash = hashPass(DEFAULT_PASS); S().passChanged = false; save(); m.close(); toast('رمز عبور به مقدار پیش‌فرض بازگشت. با رمز پیش‌فرض وارد شوید و آن را تغییر دهید.'); } else toast('شمارهٔ ثبت درست نیست.', 'error'); return false; } }]
    });
  });
  if (!S().passChanged) $('#lgHint').hidden = false;
}
function initShell() {
  $('#menuBtn').addEventListener('click', () => { if (window.innerWidth <= 960) document.body.classList.toggle('menu-open'); else { S().collapsed = !S().collapsed; save(); applyLook(); setTimeout(() => window.__redraw && window.__redraw(), 260); } });
  $('#scrim').addEventListener('click', () => document.body.classList.remove('menu-open'));
  $('#thTog').addEventListener('click', () => { S().theme = S().theme === 'dark' ? 'light' : 'dark'; save(); applyLook(); if (window.__redraw) window.__redraw(); });
  $('#bellBtn').addEventListener('click', () => { location.hash = '#/dashboard'; });
  $('#outBtn').addEventListener('click', async () => { if (await confirmBox({ title: 'خروج از سامانه', text: 'از حساب کاربری خارج می‌شوید. اطلاعات شما ذخیره می‌ماند.', ok: 'خروج' })) { sessionStorage.removeItem('samin_auth'); location.reload(); } });
  const qs = $('#qs'); qs.addEventListener('input', () => quickSearch(qs.value));
  qs.addEventListener('focus', () => quickSearch(qs.value));
  $('#qsRes').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { $('#qsRes').hidden = true; qs.value = ''; showView(b.dataset.k, b.dataset.id); } });
  document.addEventListener('click', e => { if (!e.target.closest('.qs')) $('#qsRes').hidden = true; });
}
function boot() {
  DB = loadDB();
  let first = false; try { first = !localStorage.getItem(KEY); } catch (e) { }
  if (first && !DB.settings.sampleLoaded) loadSample(); else save();
  applyLook(); $('#hint-pass').textContent = DEFAULT_PASS; initAuth(); initShell(); renderShell();
  if (sessionStorage.getItem('samin_auth') === '1') showApp(); else { $('#login').hidden = false; $('#app').hidden = true; setTimeout(() => $('#lgForm').user.focus(), 100); }
}
window.addEventListener('error', e => { console.error(e.message); });
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

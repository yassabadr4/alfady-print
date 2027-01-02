/* ==========================================================================
   الفادى برنت — نظام إدارة المطبعة
   نسخة أولى كاملة في المتصفح. البيانات محفوظة على الجهاز.
   ========================================================================== */
(function () {
'use strict';

/* ----------------------------- المراحل ---------------------------------- */
var STAGES = [
  { key: 'design',  name: 'تصميم' },
  { key: 'send',    name: 'ارسال' },
  { key: 'receive', name: 'استقبال' },
  { key: 'zankat',  name: 'زنكات داخليه' },
  { key: 'mold',    name: 'اسطمبه' },
  { key: 'cnc',     name: 'سي إن سي' },
  { key: 'film',    name: 'تصوير' },
  { key: 'offset',  name: 'اوفست' },
  { key: 'print',   name: 'طباعه' },
  { key: 'cover',   name: 'تغطيه' },
  { key: 'press',   name: 'كبس' },
  { key: 'pressplace', name: 'مكان الكبس' },
  { key: 'cut',     name: 'تقطيع' },
  { key: 'store',   name: 'مخزن' },
  { key: 'deliver', name: 'تسليم' }
];
var EMPTY_PLAN_ITEMS = { '10': ['deliver'], '11': ['deliver'], '12': ['deliver'], '13': ['deliver'], '14': ['deliver'], '15': ['deliver'] };
var ITEM_PLANS = {'1': ['design', 'film', 'print', 'cover', 'deliver'], '2': ['design', 'film', 'print', 'cover', 'deliver'], '3': ['design', 'film', 'cover', 'deliver'], '4': ['design', 'film', 'print', 'cover', 'deliver'], '5': ['design', 'print', 'deliver'], '6': ['design', 'print', 'deliver'], '8': ['design', 'print', 'deliver'], '9': ['mold', 'deliver'], '10': [], '11': [], '12': [], '13': [], '14': [], '15': [], '16': ['press', 'deliver'], '17': ['press', 'deliver'], '74': ['design', 'print', 'deliver'], '75': ['design', 'film', 'print', 'cover', 'deliver'], '76': ['design', 'print', 'deliver'], '77': ['design', 'print', 'deliver'], '78': ['design', 'film', 'cover', 'deliver'], '79': ['print', 'deliver'], '81': ['design', 'cut', 'deliver'], '82': ['design', 'print', 'deliver'], '83': ['design', 'press', 'deliver'], '84': ['design', 'cut', 'deliver'], '85': ['design', 'cut', 'deliver'], '87': ['design', 'cut', 'deliver'], '88': ['design', 'cut', 'deliver'], '89': ['design', 'print', 'cut', 'deliver'], '90': ['design', 'cut', 'deliver'], '91': ['design', 'cut', 'deliver'], '93': ['design', 'print', 'cut', 'deliver']};
var PRESS_PLACES = [
  { key: 'sahel',   name: 'الساحل' },
  { key: 'qalioub', name: 'قليوب' },
  { key: 'kafrag',  name: 'كفراج' }
];
function pressPlaceName(k) { for (var i = 0; i < PRESS_PLACES.length; i++) if (PRESS_PLACES[i].key === k) return PRESS_PLACES[i].name; return ''; }
function pressPlaceOptions(cur) {
  return '<option value="">بدون تحديد</option>' + PRESS_PLACES.map(function (p) {
    return '<option value="' + p.key + '"' + (cur === p.key ? ' selected' : '') + '>' + esc(p.name) + '</option>';
  }).join('');
}
var STAGE = {};
STAGES.forEach(function (s, i) { STAGE[s.key] = s; STAGE[s.key].order = i; });
/* ترتيب عرض المراحل في الخطة (غير ترتيب التنفيذ) — ومكان الكبس بقى اختيار مش مرحلة */
var PLAN_ORDER = ['design', 'receive', 'film', 'print', 'press', 'cut', 'cover', 'deliver'];
function planStages() {
  return PLAN_ORDER.map(function (k) { return STAGE[k]; }).filter(Boolean);
}
/* المراحل الظاهرة في أي قايمة/فلتر/تصدير: الـ8 بتاعة الخطة + أي مرحلة قديمة لسه عليها شغل */
function activeStages() {
  var out = planStages().slice();
  var c = stageCounts();
  STAGES.forEach(function (s) { if (out.indexOf(s) < 0 && (c[s.key] || 0) > 0) out.push(s); });
  return out;
}

/* ---------------------------- الأقسام ----------------------------------- */
var DEPARTMENTS = [
  { code: '22',  name: 'اوفست' },
  { code: '23',  name: 'بلاستك' },
  { code: '24',  name: 'سبلميشن' },
  { code: '25',  name: 'DTF' },
  { code: '26',  name: 'رابر TPU' },
  { code: '27',  name: 'رابر' },
  { code: '28',  name: 'اسطمبات' },
  { code: '42',  name: 'رسم تصميم' },
  { code: '75',  name: 'كبس' },
  { code: '82',  name: 'DTF-UV' },
  { code: '85',  name: 'الوان' },
  { code: '91',  name: 'VR رابر فينيل' },
  { code: '94',  name: 'DTF-R' },
  { code: '96',  name: 'كوفراج' },
  { code: '101', name: 'تقطيع ليزر' },
  { code: '104', name: 'فينيل ريفلكت' },
  { code: '107', name: 'فينيل فووم' },
  { code: '110', name: 'رابر يو في' },
  { code: '112', name: 'RD رابر دي تي اف' },
  { code: '119', name: 'FU فرو' }
];

/* ----------------------------- الأصناف ----------------------------------- */
var ITEM_SEED = [
  ['1', 'بلاستك', 15, 'A', ['design','receive','film','print','cover','deliver']],
  ['2', 'ورق لارا عادي', 6, 'C', ['design','receive','film','print','cover','deliver']],
  ['3', 'ورق سلك سكرين', 3, 'D', ['design','film','cover','deliver']],
  ['4', 'ورقه لارا بالبودره', 12, 'B', ['design','receive','film','print','cover','deliver']],
  ['5', 'سبلميشن امتار', 30, 'S', ['design','print','deliver']],
  ['6', 'ترانسفير رول DTF', 150, 'T', ['design','print','deliver']],
  ['8', 'رابر', 0, 'R', ['design','print','deliver']],
  ['9', 'اسطمبه معدن', 1500, 'St', ['mold','deliver']],
  ['10', 'مكبس يدوى 40*40', 0, 'Pr', []],
  ['11', 'مكبس يدوى 40*60', 0, 'Pr', []],
  ['12', 'مكبس هيدروليك 40*60', 0, 'Pr', []],
  ['13', 'مكبس هيدروليك 60*80', 0, 'Pr', []],
  ['14', 'مكبس نصف اوتوماتيك 40×60', 0, 'Pr', []],
  ['15', 'مكبس ميني', 0, 'Pr', []],
  ['16', 'كبس بالقطعة', 0, 'Se.it', ['press','deliver']],
  ['17', 'كبس امتار', 0, 'Se.it', ['press','deliver']],
  ['74', 'ترانسفير رول DTF طباعة جليتر', 300, 'GL', ['design','print','deliver']],
  ['75', 'فووم', 48, 'FO', ['design','receive','film','print','cover','deliver']],
  ['76', 'دي تي اف يو في DTF-UV', 0, 'T.U', ['design','print','deliver']],
  ['77', 'DTF طباعة فويل T.F', 300, 'T.F', ['design','print','deliver']],
  ['78', 'طباعة فويل بالمصنع T.F', 300, 'T.F', ['design','film','cover','deliver']],
  ['79', 'الوان', 0, 'O', ['print','deliver']],
  ['81', 'رابر فينيل VR', 550, 'VR', ['design','cut','deliver']],
  ['82', 'دي تي اف ريفلكت / DTF-R', 300, 'DTF-R', ['design','print','deliver']],
  ['83', 'كوفراج K', 20, 'K', ['design','press','deliver']],
  ['84', 'تقطيع ليزر - Cut', 0, 'Cut', ['design','cut','deliver']],
  ['85', 'فينيل ريفلكت VRR', 300, 'VRR', ['design','cut','deliver']],
  ['87', 'فينيل فووم VF', 500, 'VF', ['design','cut','deliver']],
  ['88', 'رابر يو في UV.P', 550, 'UV.P', ['design','cut','deliver']],
  ['89', 'رابر دي تي اف RD', 0, 'RD', ['design','print','cut','deliver']],
  ['90', 'فينيل V', 0.07, 'V', ['design','cut','deliver']],
  ['91', 'FU فرو', 0.12, 'FU', ['design','cut','deliver']],
  ['93', 'رابر TPU', 0.18, 'TPU', ['design','print','cut','deliver']]
];

var KEY = 'alfady.v3';
/* رابط خادم المزامنة الافتراضي — بيتحط مرة واحدة وقت البناء فيشتغل على كل الأجهزة */
// paused on purpose until Yassa decides how the shop data is protected.
// to turn it back on, put the Apps Script /exec URL back here (or in الإعدادات).
var SYNC_URL = 'https://script.google.com/macros/s/AKfycbw9OcvgHmW0uof5AqSQxtHjlM_jUrbAno1rUpEa918jUMgyiZHwpx6oNkNO-aaL2HnT/exec';
var dataReady = true;      /* بنسمح بالكتابة بس بعد ما بيانات المصنع توصل */
var cachedView = false;    /* بنعرض آخر نسخة محفوظة بسرعة والسيرفر بيحدّث في الخلفية */
var dataLoading = false;
var dataFailed = false;
var TOKEN_KEY = 'alfady.token';
var auth = { token: '', user: null, accounts: -1 };
function api(action, extra) {
  var body = { action: action, token: auth.token };
  if (extra) Object.keys(extra).forEach(function (k) { body[k] = extra[k]; });
  return fetch(SYNC_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(body)
  }).then(function (r) { return r.json(); });
}
function tokenGet() { try { return localStorage.getItem(TOKEN_KEY) || ''; } catch (e) { return ''; } }
function tokenSet(t) { try { if (t) localStorage.setItem(TOKEN_KEY, t); else localStorage.removeItem(TOKEN_KEY); } catch (e) {} }
var USER_KEY = 'alfady.user';
function userGet() {
  try {
    var raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    var u = JSON.parse(raw);
    return (u && u.name) ? u : null;
  } catch (e) { return null; }
}
function userSet(u) {
  try {
    if (!u) { localStorage.removeItem(USER_KEY); return; }
    var prev = null;
    try { prev = JSON.parse(localStorage.getItem(USER_KEY) || 'null'); } catch (e0) { prev = null; }
    var same = prev && ((u.id && prev.id === u.id) || (u.username && prev.username === u.username));
    var roles = (u.roles && u.roles.length) ? u.roles.slice() : (same && prev.roles && prev.roles.length ? prev.roles.slice() : []);
    var role = u.role || (roles[0] || '') || (same ? (prev.role || '') : '');
    localStorage.setItem(USER_KEY, JSON.stringify({ id: u.id, name: u.name, username: u.username, role: role, roles: roles }));
  } catch (e) {}
}
function signOutLocal() { auth.token = ''; auth.user = null; tokenSet(''); userSet(null); }
var DRAFT_KEY = 'alfady.draft.v3';

/* ------------------------------ أدوات ----------------------------------- */
function uid(p) { return (p || '') + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-3); }
function num(v) { var n = parseFloat(String(v == null ? '' : v).replace(/[^\d.\-]/g, '')); return isFinite(n) ? n : 0; }
function money(n) {
  n = Number(n) || 0;
  return (Math.round(n * 100) / 100).toLocaleString('en-US', { maximumFractionDigits: 2 });
}
function pad2(n) { return n < 10 ? '0' + n : '' + n; }
function isoLocal(d) { var x = new Date(d); return x.getFullYear() + '-' + pad2(x.getMonth() + 1) + '-' + pad2(x.getDate()); }
function todayISO() { return isoLocal(new Date()); }
function dmy(iso) { if (!iso) return ''; var p = String(iso).slice(0, 10).split('-'); return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : iso; }
function dmyhm(ts) { var d = new Date(ts); return pad2(d.getDate()) + '/' + pad2(d.getMonth() + 1) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes()); }
function daysSince(iso) {
  var d = new Date(String(iso).slice(0, 10) + 'T00:00:00');
  if (isNaN(d.getTime())) return 0;
  var t = new Date(); t.setHours(0, 0, 0, 0);
  return Math.max(0, Math.round((t - d) / 86400000));
}
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
function byId(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; }
function stageName(k) { return STAGE[k] ? STAGE[k].name : k; }
function toast(msg) {
  var t = document.getElementById('toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; document.body.appendChild(t); }
  t.textContent = msg; t.classList.add('show');
  clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove('show'); }, 2400);
}
function download(name, text, type) {
  var blob = new Blob([text], { type: type || 'text/plain;charset=utf-8' });
  var a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click();
  setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 800);
}
function exportCSV(name, rows) {
  var csv = '\ufeff' + rows.map(function (r) {
    return r.map(function (c) { return '"' + String(c == null ? '' : c).replace(/"/g, '""') + '"'; }).join(',');
  }).join('\r\n');
  download(name + '-' + todayISO() + '.csv', csv, 'text/csv;charset=utf-8');
  toast('تم تصدير ' + Math.max(0, rows.length - 1) + ' سطر');
}

/* ------------------------------- البيانات -------------------------------- */
var db = null;

function seedItems() {
  return ITEM_SEED.map(function (x) {
    return { id: 'i-' + x[0], code: x[0], name: x[1], unit: '', price: x[2], sym: x[3], plan: (x[4] || []).slice(), jobTypeId: '' };
  });
}

function seed() {
  var team = [
    { id: 'u-1',  name: 'دميانة انور', role: 'designer' },
    { id: 'u-2',  name: 'دعاء محمود محمد', role: 'designer' },
    { id: 'u-3',  name: 'أندرو', role: 'designer' },
    { id: 'u-4',  name: 'ميرنا', role: 'designer' },
    { id: 'u-5',  name: 'جهاد', role: 'designer' },
    { id: 'u-6',  name: 'ابراهيم', role: 'designer' },
    { id: 'u-7',  name: 'دينا حمدي', role: 'designer' },
    { id: 'u-8',  name: 'إدوار', role: 'designer' },
    { id: 'u-9',  name: 'قديم', role: 'designer' },
    { id: 'u-10', name: 'محمد مصطفي', role: 'designer' },
    { id: 'u-11', name: 'سعيد سمير', role: 'designer' },
    { id: 'u-12', name: 'جون سامح', role: 'designer' },
    { id: 'u-13', name: 'يسى البدري', role: 'manager' },
    { id: 'u-14', name: 'توني ماجد', role: 'designer' },
    { id: 'u-15', name: 'ابانوب امجد', role: 'designer' },
    { id: 'u-16', name: 'يوسف اسامه', role: 'designer' },
    { id: 'u-17', name: 'احمد رجب', role: 'designer' },
    { id: 'u-18', name: 'عبد الرحمن نصر', role: 'designer' },
    { id: 'u-19', name: 'فرح', role: 'designer' },
    { id: 'u-20', name: 'ShroukTamer', role: 'operator' }
  ];
  team.forEach(function (u) { if (!u.pin) u.pin = (u.role === 'manager' ? '1234' : '1111'); });
  var customers = [
    { id: 'c-1', code: 'C-101', name: 'مصنع ملك', phone: '01001234567', note: '' },
    { id: 'c-2', code: 'C-102', name: 'نونو كيدز', phone: '01119876543', note: '' },
    { id: 'c-3', code: 'C-103', name: 'بتول وابوسفيان', phone: '01225551122', note: '', prices: [] },
    { id: 'c-4', code: 'C-104', name: 'قطوناج', phone: '01094447788', note: 'حساب آجل', prices: [] },
    { id: 'c-5', code: 'C-105', name: 'الرواد للبلاستيك', phone: '01283009911', note: '' },
    { id: 'c-6', code: 'C-106', name: 'عميل نقدي', phone: '', note: 'بيع مباشر', prices: [] },
    { id: 'c-7', code: 'C-107', name: 'سمير نصحي', phone: '', note: 'كود الميزان 102040029' }
  ];
  var jobTypes = [
    { id: 'j-dtf', name: 'DTF', stages: ['design', 'send', 'receive', 'print', 'cut', 'deliver'] },
    { id: 'j-sub', name: 'سبلميشن', stages: ['design', 'print', 'press', 'cut', 'deliver'] },
    { id: 'j-pla', name: 'بلاستك', stages: ['design', 'print', 'cut', 'deliver'] },
    { id: 'j-rap', name: 'رابر / فينيل', stages: ['design', 'print', 'cut', 'deliver'] },
    { id: 'j-mld', name: 'اسطمبه', stages: ['design', 'mold', 'print', 'cut', 'deliver'] },
    { id: 'j-cov', name: 'تغطيه', stages: ['design', 'print', 'cover', 'press', 'cut', 'deliver'] },
    { id: 'j-des', name: 'تصميم فقط', stages: ['design', 'deliver'] }
  ];
  var items = seedItems();

  var serial = 25420;
  function L(code, qty, price, designer, jobTypeId, stageIdx, extra) {
    extra = extra || {};
    var it = null;
    for (var i = 0; i < items.length; i++) if (items[i].code === code) it = items[i];
    var jt = null;
    for (var j = 0; j < jobTypes.length; j++) if (jobTypes[j].id === jobTypeId) jt = jobTypes[j];
    var line = {
      id: uid('l-'), serial: serial++, sym: extra.sym || 'T',
      itemId: it ? it.id : '', itemCode: it ? it.code : code, itemName: it ? it.name : '',
      departmentCode: extra.dept || '',
      desc: extra.desc || '', material: extra.material || '', rawQty: extra.rawQty || '',
      qty: qty, price: price, designer: designer, note: extra.note || '',
      jobTypeId: jt ? jt.id : 'j-des',
      plan: jt ? jt.stages.slice() : ['design', 'deliver'],
      stageIdx: stageIdx || 0, done: false, history: []
    };
    for (var k = 0; k < line.stageIdx; k++) {
      line.history.push({
        stage: line.plan[k], qty: qty, note: '', by: designer,
        at: Date.now() - (line.stageIdx - k) * 86400000 * 1.5
      });
    }
    return line;
  }
  function O(no, daysAgo, custId, lines, deposit, note, stopped) {
    var d = new Date(Date.now() - daysAgo * 86400000);
    return {
      id: 'o-' + no, no: no, date: isoLocal(d), customerId: custId, note: note || '',
      deposit: deposit || 0, stopped: !!stopped, createdBy: 'ShroukTamer', createdAt: d.getTime(),
      lines: lines,
      events: [{ at: d.getTime(), by: 'ShroukTamer', text: 'فتح الطلبية' }]
    };
  }

  var orders = [
    O(1041, 7, 'c-1', [
      L('6', 10, 15, 'عبد الرحمن نصر', 'j-dtf', 5, { sym: 'T', dept: '25', desc: 'لوجو المصنع', material: 'DTF', rawQty: '10 م' }),
      L('5', 30, 30, 'دعاء محمود محمد', 'j-sub', 4, { sym: 'S', dept: '24', desc: 'طباعة أطقم', material: 'سبلميشن', rawQty: '30 م' })
    ], 300, 'تسليم على مرحلتين'),
    O(1042, 6, 'c-2', [
      L('5', 120, 30, 'دينا حمدي', 'j-sub', 3, { sym: 'S', dept: '24', desc: 'أطقم أطفال', material: 'سبلميشن', rawQty: '120 م' })
    ], 1500, ''),
    O(1043, 5, 'c-3', [
      L('87', 62, 150, 'احمد رجب', 'j-rap', 2, { sym: 'T', dept: '107', desc: 'فينيل فووم لواجهة', material: 'VF', rawQty: '62 م' }),
      L('8', 25, 70, 'احمد رجب', 'j-rap', 1, { sym: 'A', dept: '27', desc: 'رابر معرض', material: 'رابر', rawQty: '25 م' })
    ], 1000, 'الوان حسب العينة'),
    O(1044, 4, 'c-4', [
      L('6', 4, 15, 'عبد الرحمن نصر', 'j-dtf', 0, { sym: 'T', dept: '25', desc: 'تصميم تيشيرتات', material: 'DTF', rawQty: '4 رول' }),
      L('1', 40, 15, 'ابانوب امجد', 'j-pla', 0, { sym: 'A', dept: '23', desc: 'بلاستك مطبوع', material: 'بلاستك', rawQty: '40 كجم' })
    ], 0, 'حساب آجل'),
    O(1045, 3, 'c-5', [
      L('5', 80, 30, 'دعاء محمود محمد', 'j-sub', 1, { sym: 'S', dept: '24', desc: 'أعلام دعاية', material: 'سبلميشن', rawQty: '80 م' })
    ], 800, ''),
    O(1046, 2, 'c-1', [
      L('85', 45, 60, 'دينا حمدي', 'j-rap', 0, { sym: 'T', dept: '104', desc: 'فينيل ريفلكت', material: 'VRR', rawQty: '45 م' }),
      L('83', 20, 55, 'دينا حمدي', 'j-cov', 0, { sym: 'S', dept: '96', desc: 'تغطية مطبوعات', material: 'كوفراج', rawQty: '20 م' })
    ], 500, ''),
    O(1047, 1, 'c-2', [
      L('81', 35, 85, 'احمد رجب', 'j-rap', 0, { sym: 'T', dept: '91', desc: 'رابر فينيل على زجاج', material: 'VR', rawQty: '35 م' })
    ], 0, ''),
    O(1048, 0, 'c-6', [
      L('6', 1, 150, 'عبد الرحمن نصر', 'j-dtf', 0, { sym: 'T', dept: '25', desc: 'رول تجربة ألوان', material: 'DTF', rawQty: '1 رول' })
    ], 150, 'دفع كامل'),
    O(1049, 9, 'c-3', [
      L('5', 50, 30, 'ابانوب امجد', 'j-sub', 2, { sym: 'S', dept: '24', desc: 'قماش سبلميشن', material: 'سبلميشن', rawQty: '50 م' })
    ], 500, '', true)
  ];

  return {
    v: 3,
    settings: {
      shop: 'الفادى برنت', branch: 'الرئيسي', phone: '', currency: 'ج.م',
      currentUser: 'يسى البدري', nextOrder: 1050, nextCustomer: 107,
      nextItemSerial: serial,
      stuckHours: {}, stageOwner: {}
    },
    team: team, customers: customers, items: items, jobTypes: jobTypes,
    departments: DEPARTMENTS, orders: orders, notifications: []
  };
}

var ITEMS_VERSION = 4;
function refreshItems(d) {
  var master = seedItems();
  var byCode = {};
  (d.items || []).forEach(function (it) { byCode[String(it.code)] = it; });
  var seen = {};
  var merged = master.map(function (m) {
    seen[String(m.code)] = true;
    var cur = byCode[String(m.code)];
    var blank = function (v) { return v === null || v === undefined || v === ''; };
    return {
      id: (cur && cur.id) || m.id,
      code: m.code,
      name: (cur && !blank(cur.name)) ? cur.name : m.name,
      unit: (cur && cur.unit) || '',
      price: (cur && !blank(cur.price)) ? cur.price : m.price,
      sym: (cur && !blank(cur.sym)) ? cur.sym : m.sym,
      plan: ((cur && cur.plan && cur.plan.length) ? cur.plan.slice() : m.plan.slice()).filter(function (k) { return k !== 'receive'; }),
      jobTypeId: (cur && cur.jobTypeId) || ''
    };
  });
  (d.items || []).forEach(function (it) { if (!seen[String(it.code)]) merged.push(it); });
  d.items = merged;
}
var IMPORT_FIX2 = {
  plans: "27773|1|DC\n36575|120000|DR\n36883|3|DR\n36885|14|DPR\n36920|100|DR\n36921|100|DR\n36925|1|DPRG\n36929|500|DOFG\n36931|1|DRG\n36933|1|DR\n36935|1|DCG\n36936|1|DCG\n36937|1|DCG\n36938|1|DCG\n36940|1|DRG\n36955|250|DORFEG\n36957|1|DPR\n36958|250|DORFEG\n36959|250|DORFEG\n36960|250|DOFG\n36967|470|DCRG\n36978|1|DPRG\n36980|1|DRG\n36986|1|DOFG\n36987|1|DOFG\n36992|1|DR\n36996|1|DR\n37002|1|DRG\n37004|1|DR\n37005|1|DRG\n37006|1|DRG\n37007|1|DRG\n37008|30|DPRG\n37008|30|DPRG\n37015|1|DRG\n37023|1|DPR\n37026|400|DO\n37039|1|DC\n37043|1|DRG\n37044|2|DM\n37045|1|DRG\n37106|1|DR\n37109|1|DRG\n37115|1|DPRG\n37116|1|DPCRG\n37123|1|DR\n37124|1|DPR\n37126|1|DRG\n37128|1|DR\n37129|500|DORFEG\n37134|1|DPRG\n37142|1|DPRG\n37146|1|DRG\n37147|1200|DOR\n37148|1200|DOR\n37149|1200|DOR\n37150|1200|DOR\n37151|1200|DOR\n37153|100|DP\n37154|1|DR\n37155|79|DP\n37159|160|DP\n37160|1|DPRG\n37161|3500|DPC\n37162|1|DR\n37163|1|DC\n37168|1000|DR\n37169|3000|DR\n37170|1500|DR\n37173|80|DCG\n37182|1000|DC\n37184|1|DCRG\n37186|1|DPRG\n37187|1|DPRG\n37188|1|DPRG\n37189|1|DPRG\n37190|1|DRG\n37191|1|DPRG\n37192|1|DPRG\n37194|1|DRG\n37195|1|DRG\n37196|1|DRG\n37197|1|DPRG\n37198|1|DPRG\n37203|1|DRG\n37205|1|DPR\n37207|1000|DORFEG\n37208|500|DORFEG\n37209|1|DRG\n37211|1|DRG\n37212|1|DRG\n37213|1|DPCRG\n37214|1|DPCRG\n37217|1|DR\n37221|1000|DO\n37222|1|DRG\n37223|1|DRG\n37224|2000|DORFEG\n37226|1|DPCRG\n37230|1|DPR\n37231|1|DPR\n37234|1|DRG\n37235|43|DPR\n37239|19|DR\n37243|1|DRG\n37244|1|DPRG\n37247|180|DPC\n37248|1|DR\n37252|1|DRG\n37255|1|DRG\n37256|1|DPRG\n37257|1|DPRG\n37259|190|DC\n37260|84|DR\n37261|93|DPRG\n37263|500|DORFEG\n37266|1|DRG\n37267|1|DR\n37268|1|DPRG\n37269|1|DRG\n37270|1|DRG\n37272|1|DR\n37273|1|DRG\n37276|1|DRG\n37277|160|DP\n37278|40|DR\n37282|1|DC\n37283|1|DRG\n37285|500|DORFEG\n37289|1|DC\n37290|1650|DP\n37293|1|DRG\n37294|1|DRG\n37295|500|DC\n37296|1|DPRG\n37298|1|DRG\n37302|1|DR\n37303|1|DRG\n37304|20|DCG\n37310|1|DRG\n37311|210|DCG\n37313|1|DRG\n37315|245|DCG\n37316|1|DRG\n37317|1|DR\n37318|2|DR\n37320|1|DRG\n37321|100|DC\n37322|10|DPR\n37323|1|DR\n37324|1|DRG\n37325|1|DRG\n37330|15|DR\n37331|2000|DORFEG\n37333|1|DR\n37336|22|DR\n37337|1|DPRG\n37338|1|DPRG\n37339|1|DPRG\n37341|1|DRG\n37344|400|DORFEG\n37345|1|DRG\n37346|1|DRG\n37347|1|DR\n37349|210|DCG\n37350|2|DR\n37352|1|DC\n37355|20|DCG\n37356|1|DRG\n37358|150|DO\n37364|500|DR\n37374|1|DRG\n37375|300|DO\n37376|1|DPR\n37378|1|DRG\n37379|1|DRG\n37380|1|DPR\n37381|1|DRG\n37382|1|DCG\n37383|1|DRG\n37384|400|DOF\n37386|1|DRG\n37387|1|DRG\n37388|500|DOFG\n37392|160|DP\n37393|34|DPR\n37394|1|DPR\n37395|8|DR\n37398|1|DPR\n37400|1|DRG\n37403|1|DM\n37404|1|DR\n37405|1|DRG\n37406|270|DR\n37407|1|DRG\n37408|1|DRG\n37409|1|DC\n37412|1|DRG\n37415|1|DRG\n37418|1|DRG\n37419|1|DCRG\n37421|308|DPR\n37422|1|DR\n37428|1|DPRG\n37432|1|DCG\n37436|1500|DCG\n37437|1500|DCG\n37440|1|DRG\n37449|1|DR\n37453|1|DPRG\n37456|1|DR\n37462|1|DR\n37463|20|DCRG\n37464|3|DR\n37467|1|DRG\n37468|1|DRG\n37471|1|DPCRG\n37479|1|DRG\n37480|1|DRG\n37482|1|DRG\n37486|314|DCR\n37491|15|DPRG\n37504|1|DRG\n37506|1|DRG\n37508|1|DR\n37509|574|DP\n37510|1000|DORFEG\n37517|1|DR\n37525|1|DRG\n37528|12|DR\n37529|1|DCG\n37531|1|DRG\n37534|1|DR\n37538|1|DRG\n37544|1|DCRG\n37545|1|DORFE\n37546|1|DR\n37547|1|DRG\n37549|1|DC\n37555|1|DRG\n37556|1|DCG\n37559|1|DPRG\n37560|500|DORFEG\n37561|4|DCG\n37562|1|DRG\n37566|1|DR\n37567|1|DRG\n37568|130|DC\n37569|1|DR\n37570|1|DRG\n37573|1|DRG\n37574|400|DC\n37575|1|DR\n37576|1|DPRG\n37578|1|DRG\n37580|1|DPRG\n37581|1|DPRG\n37582|1|DRG\n37585|1|DRG\n37588|1|DC\n37589|1|DRG\n37590|1|DRG\n37592|1|DR\n37593|1|DRG\n37595|1000|DORF\n37596|1|DPRG\n37597|1|DPR\n37599|1|DCG\n37604|1|DRG\n37605|1|DRG\n37606|1|DRG\n37608|1|DRG\n37609|1|DR\n37615|1|DRG\n37616|1|DRG\n37617|1|DM\n37633|1|DPR\n37634|500|DORFE\n37635|1|DRG\n37636|500|DORFE\n37637|1|DRG\n37641|1|DRG\n37644|1|DRG\n37647|1|DPR\n37648|11380|DR\n37649|1|DPRG\n37650|21|DPCG\n37651|1|DRG\n37653|7|DR\n37654|1|DRG\n37655|200|DCG\n37656|1|DCG\n37657|1|DRG\n37660|1|DRG\n37662|1|DRG\n37663|1|DR\n37664|1|DCG\n37670|1|DR\n37674|195|DCG\n37675|100|DC\n37677|500|DOR\n37680|1|DRG\n37685|1|DPRG\n37688|3|DR\n37690|7|DR\n37691|1|DRG\n37694|1|DRG\n37695|1|DRG\n37698|55|DR\n37700|500|DC\n37701|1|DRG\n37704|1|DRG\n37705|26|DC\n37710|1|DRG\n37714|500|DORFEG\n37715|1|DR\n37717|120|DPRG\n37718|1|DRG\n37719|1|DPR\n37720|1|DM\n37721|1|DRG\n37722|500|DORFE\n37723|1|DRG\n37724|500|DORFE\n37725|39|DPC\n37726|1500|DORFEG\n37728|1|DRG\n37730|1|DRG\n37732|1|DRG\n37733|1|DPRG\n37734|1000|DP\n37738|1|DR\n37739|100|DO\n37740|156|DC\n37742|1|DPRG\n37745|1|DRG\n37748|1|DRG\n37751|1000|DO\n37752|1|DRG\n37753|30|DR\n37757|1|DCG\n37761|5000|DCR\n37762|1|DRG\n37765|211|DC\n37766|1|DPCRG\n37777|1|DPCR\n37778|1|DPRG\n37780|2000|DOR\n37782|1|DRG\n37783|1|DRG\n37784|15|DCG\n37785|1|DRG\n37786|1|DOFG\n37787|1|DR\n37790|1|DR\n37792|1|DRG\n37794|1|DR\n37795|1|DR\n37796|1|DRG\n37799|2|DR\n37804|1|DRG\n37805|100|DCR\n37811|1|DPR\n37812|1|DPC\n37813|400|DORFEG\n37814|600|DORFEG\n37815|200|DO\n37817|1|DRG\n37818|1|DRG\n37820|1|DRG\n37821|218|DC\n37822|900|DCG\n37823|1100|DCG\n37824|1|DPR\n37825|1|DRG\n37826|1000|DOR\n37828|600|DORFE\n37829|1|DRG\n37833|1|DRG\n37834|1|DRG\n37835|1|DRG\n37836|500|DOFG\n37837|600|DORFE\n37839|600|DORFE\n37840|600|DORFE\n37841|600|DORFE\n37843|1|DPRG\n37844|2|DR\n37845|1|DRG\n37846|1|DCG\n37847|1|DR\n37848|1|DRG\n37849|500|DORFEG\n37850|500|DORFEG\n37851|84|DP\n37854|1|DRG\n37856|1|DRG\n37858|1|DR\n37859|1|DRG\n37860|1000|DORFEG\n37861|1000|DORFEG\n37870|1|DRG\n37872|1|DPRG\n37875|1|DRG\n37876|17|DR\n37879|1|DRG\n37880|144|DR\n37883|1|DRG\n37884|600|DORFEG\n37886|300|DORFEG\n37887|1|DPRG\n37888|1|DCG\n37896|3500|DP\n37897|1|DPRG\n37899|1|DR\n37900|1|DPRG\n37905|1|DPR\n37907|1|DRG\n37908|2000|DPO\n37910|10200|DCG\n37912|1|DRG\n37913|1|DRG\n37914|200|DCG\n37915|1|DCG\n37916|600|DCG\n37918|1|DPRG\n37922|320|DPR\n37924|1|DR\n37926|27|DR\n37927|1|DRG\n37929|1|DRG\n37930|1|DRG\n37931|33|DR\n37934|1|DRG\n37935|1|DRG\n37938|1|DRG\n37940|1|DRG\n37946|1|DRG\n37947|1|DRG\n37948|1|DPM\n37949|500|DCG\n37950|1|DPR\n37951|1|DRG\n37953|1|DPCRG\n37958|1|DPR\n37959|1015|DP\n37960|540|DPO\n37963|1|DPRG\n37964|500|DCG\n37965|1|DPRG\n37967|8|DR\n37968|1|DPR\n37969|1|DR\n37970|1|DR\n37972|1|DR\n37975|1|DCR\n37976|1500|DORFEG\n37978|1|DPRG\n37979|1|DPRG\n37985|1|DPRG\n37986|1|DPRG\n37987|1|DPR\n37988|1000|DC\n37989|100|DCG\n37990|1|DC\n37991|1|DPRG\n37992|1|DRG\n37994|4|DR\n37995|1|DRG\n37998|1|DM\n37999|1|DCRG\n38003|1|DRG\n38006|1|DPRG\n38009|1|DPRG\n38010|1|DRG\n38012|1|DPRG\n38015|1|DPR\n38017|1|DRG\n38018|1|DPRG\n38019|1|DRG\n38023|1|DPRG\n38026|1|DRG\n38027|1|DR\n38028|1|DRG\n38029|1|DR\n38030|1|DRG\n38031|1|DPRG\n38032|20|DC\n38033|1|DRG\n38034|1|DRG\n38035|1|DRG\n38037|500|DOR\n38040|1000|DRG\n38044|1|DRG\n38045|1|DRG\n38049|1|DPRG\n38050|1|DPRG\n38051|1|DRG\n38052|1|DR\n38053|1000|DORFE\n38054|1|DR\n38056|1|DPRG\n38057|138|DPR\n38059|1|DRG\n38062|1|DPRG\n38063|1|DPR\n38064|1|DPR\n38069|1000|DOR\n38071|300|DOR\n38072|300|DOR\n38073|300|DOR\n38074|300|DOR\n38079|1|DR\n38081|1|DRG\n38082|1|DPRG\n38083|1|DRG\n38084|2000|DCR\n38084|7000|DCR\n38084|7000|DCR\n38086|7000|DCR\n38087|7000|DCR\n38087|7000|DCR\n38101|1|DRG\n38102|5|DPR\n38103|1|DRG\n38105|100|DCG\n38106|1|DPRG\n38107|10|DR\n38114|7|DPRG\n38116|1|DPCR\n38118|1|DPRG\n38119|2|DR\n38123|3|DR\n38128|1|DR\n38129|159|DP\n38131|1|DRG\n38132|1|DR\n38133|1|DCG\n38134|1|DPRG\n38135|150|DOF\n38136|500|DRG\n38137|500|DOR\n38138|500|DOR\n38140|480|DC\n38143|2|DPR\n38144|1|DR\n38146|1|DRG\n38147|1|DRG\n38148|1|DR\n38149|1|DRG\n38154|1|DPRG\n38157|1|DRG\n38159|1|DRG\n38160|1000|DOR\n38161|1|DPRG\n38163|1|DRG\n38164|25|DRG\n38166|1|DRG\n38167|1|DR\n38168|1|DPRG\n38170|500|DORFEG\n38171|1|DPRG\n38172|1|DRG\n38174|1|DPRG\n38175|1|DRG\n38176|1|DM\n38178|1|DPCG\n38181|22|DC\n38187|1|DRG\n38189|1|DPRG\n38192|1|DR\n38195|20|DR\n38197|1|DRG\n38198|9|DPR\n38200|10|DRG\n38201|2|DR\n38202|430|DCG\n38205|5|DR\n38207|1|DRG\n38208|1|DM\n38209|1|DPRG\n38215|1|DPR\n38218|272|DP\n38219|500|DP\n38220|255|DP\n38221|1|DPRG\n38227|1|DR\n38235|1|DPRG\n38236|1|DRG\n38237|300|DOFG\n38238|1|DRG\n38240|2|DR\n38242|1|DPR\n38244|1|DPRG\n38247|1600|DORFE\n38248|15|DR\n38252|2000|DO\n38257|1000|DORFE\n38261|250|DOF\n38263|150|DOF\n38265|500|DC\n38266|174|DP\n38280|170|DP\n38283|1|DPCRG\n38284|1|DPRG\n38285|1|DRG\n38286|400|DOR\n38287|600|DOR\n38291|177|DPCG\n38293|39|DPCG\n38294|550|DPORFE\n38295|1|DRG\n38296|1000|DORFE\n38297|1000|DORFE\n38300|1000|DORFE\n38302|1000|DORFE\n38303|1000|DORFE\n38305|1000|DORFE\n38306|1000|DORFE\n38311|1|DRG\n38319|1|DRG\n38320|100|DO\n38321|100|DOR\n38326|110|DPC\n38329|1|DPRG\n38336|123|DR\n38338|1|DPRG\n38344|1|DPR\n38346|1|DPRG\n38347|500|DOR\n38349|600|DP\n38353|2000|DP\n38355|1|DPCG\n38357|1|DCG\n38358|1|DR\n38359|10|DPR\n38360|1|DR\n38364|1|DPRG\n38366|1000|DO\n38367|250|DORFEG\n38368|500|DO\n38369|1|DR\n38373|1|DPRG\n38374|1|DPRG\n38378|250|DORFEG\n38379|500|DORFEG\n38385|1|DCG\n38386|1|DPCG\n38391|1|DR\n38393|210|DPR\n38394|1|DPR\n38395|300|DCG\n38397|500|DOR\n38398|1|DPR\n38403|2000|DC\n38406|1|DPRG\n38407|250|DORFEG\n38408|1|DRG\n38409|1|DR\n38417|1|DPRG\n38418|1|DPRG\n38419|1|DPORFE\n38420|1|DCRG\n38421|1|DPRG\n38426|1000|DORFEG\n38427|1000|DORFEG\n38430|100|DP\n38434|1|DCR\n38435|1|DR\n38436|400|DORFEG\n38437|1|DPRG\n38439|1|DPR\n38441|1|DRG\n38445|1|DRG\n38447|1|DRG\n38448|1|DRG\n38451|1|DRG\n38452|1|DRG\n38453|10|DPR\n38454|1|DPR\n38457|1|DRG\n38459|1|DRG\n38466|40|DCG\n38468|250|DCG\n38473|1|DPRG\n38477|5|DR\n38478|1|DRG\n38480|1|DPRG\n38482|1|DR\n38483|1|DPRG\n38484|1|DR\n38487|1|DPRG\n38491|2000|DOR\n38492|1|DRG\n38493|500|DO\n38494|400|DPC\n38495|1|DPRG\n38496|500|DO\n38506|1|DPRG\n38508|1|DRG\n38511|1|DPR\n38512|1000|DO\n38516|1|DR\n38518|3|DC\n38520|1|DRG\n38522|1|DPR\n38523|1|DPR\n38525|1|DPR\n38526|1|DPR\n38527|1|DPR\n38528|1|DPR\n38529|1|DPR\n38531|1|DPR\n38532|1|DPR\n38533|1|DPR\n38534|1|DPR\n38536|1|DPR\n38537|1|DPR\n38538|1|DPR\n38539|1|DR\n38540|1|DPR\n38541|1|DPR\n38549|20|DPC\n38550|500|DR\n38554|90|DP\n38557|1|DPRG\n38561|2000|DORFEG\n38563|1|DR\n38564|1|DPRG\n38565|1|DPCG\n38570|1|DPRG\n38582|400|DORFEG\n38587|1|DC\n38596|500|DORFEG\n38597|1|DRG\n38605|50|DCR\n38610|1000|DORFE\n38611|1|DPCRG\n38619|1|DRG\n38622|1|DPRG\n38625|1|DPRG\n38628|1|DR\n38629|1000|DCG\n38630|1|DPR\n38631|1|DR\n38632|1|DPRG\n38634|1|DM\n38637|1|DPRG\n38643|100|DCG\n38644|1|DRG\n38646|1|DR\n38647|1|DRG\n38653|500|DCG\n38655|1000|DORFEG\n38656|1000|DORFEG\n38657|1000|DORFEG\n38658|1000|DORFEG\n38659|2000|DORFEG\n38660|34|DPC\n38670|1|DRG\n38672|7000|DP\n38674|1|DRG\n38675|1|DRG\n38679|500|DORFEG\n38680|700|DORFEG\n38681|2150|DP\n38685|340|DP\n38691|1|DPRG\n38692|5000|DCR\n38694|5000|DCR\n38695|1|DR\n38698|1500|DCG\n38702|360|DP\n38704|100|DOFG\n38706|80|DCG\n38711|500|DOFG\n38712|500|DOFG\n38713|500|DOFG\n38714|1|DRG\n38716|1|DRG\n38720|1|DRG\n38726|1|DRG\n38730|1|DRG\n38731|250|DP\n38732|2700|DORFEG\n38735|500000|DR\n38736|1|DRG\n38740|1|DRG\n38743|1|DR\n38747|7000|DP\n38754|1|DRG\n38760|23|DPR\n38761|1|DRG\n38763|500|DP\n38764|1|DR\n38766|1|DPRG\n38768|1|DRG\n38769|1|DR\n38770|1|DCG\n38771|1|DR\n38774|2|DPR\n38775|1|DPCRG\n38778|5000|DP\n38779|5000|DP\n38780|1|DRG\n38782|1500|DORFEG\n38785|1|DRG\n38788|1|DCR\n38789|5000|DCR\n38791|1|DPRG\n38792|5000|DCR\n38793|7000|DCR\n38795|7000|DCRG\n38799|1|DPRG\n38800|1|DPRG\n38801|1|DPRG\n38802|1|DPRG\n38803|7000|DCR\n38806|1|DCR\n38809|10|DPC\n38810|1|DR\n38811|1|DR\n38812|1|DPRG\n38813|70|DORFE\n38814|30|DR\n38815|600|DORFE\n38816|600|DORFE\n38817|205|DPC\n38818|600|DORFE\n38820|34|DPR\n38821|1|DR\n38823|1|DRG\n38826|5|DR\n38827|1|DRG\n38828|3000|DORFE\n38830|1|DRG\n38831|1000|DORFEG\n38832|1|DRG\n38834|3000|DORFE\n38835|36|DPCG\n38836|1500|DORFE\n38837|1|DPRG\n38838|500|DORFE\n38839|600|DOFG\n38841|1|DRG\n38843|1|DRG\n38844|1|DR\n38845|1|DCG\n38846|1|DR\n38847|4|DR\n38849|1|DPRG\n38851|1280|DC\n38852|49|DPR\n38853|1|DRG\n38855|1|DPR\n38863|1|DRG\n38867|300|DORFEG\n38872|1|DRG\n38873|1|DPRG\n38876|500|DORFEG\n38877|500|DORFEG\n38878|1|DRG\n38879|1750|DP\n38881|1|DRG\n38883|1|DR\n38884|1|DR\n38885|400|DORFEG\n38886|1|DRG\n38887|100|DORFEG\n38888|2500|DORFEG\n38890|1|DRG\n38891|1|DPRG\n38894|1|DPR\n38896|1|DPRG\n38900|1|DPR\n38903|1|DRG\n38908|7000|DORFE\n38909|1|DPR\n38910|1|DCRG\n38912|500|DO\n38919|1|DRG\n38920|1|DCG\n38921|2000|DCG\n38924|50|DR\n38928|1|DRG\n38929|300|DORFEG\n38930|1|DR\n38932|1|DRG\n38937|1|DR\n38939|1|DRG\n38941|27|DPR\n38942|1|DPR\n38944|1|DRG\n38948|1|DPRG\n38949|1|DCG\n38950|500|DCRG\n38952|1|DR\n38953|1|DRG\n38955|1|DR\n38958|1|DRG\n38959|1|DR\n38960|1|DRG\n38969|1|DPRG\n38971|1|DPR\n38972|1|DRG\n38973|100|DO\n38975|1|DRG\n38976|200|DORFE\n38979|500|DC\n38980|1|DRG\n38981|1|DPRG\n38982|1|DCG\n38983|300|DORFEG\n38985|500|DORFEG\n38986|60|DC\n38987|7000|DP\n38990|1|DPRG\n38991|1|DRG\n38992|50|DP\n38996|1|DRG\n38997|1|DRG\n38998|1|DR\n38999|100|DO\n39000|1|DPRG\n39006|1|DRG\n39007|1|DPR\n39009|1|DPRG\n39010|1|DPCR\n39014|1|DPR\n39016|1|DPR\n39018|1|DRG\n39019|7000|DCRG\n39020|1|DPRG\n39021|1|DPRG\n39022|1|DPRG\n39023|5000|DCRG\n39025|50|DP\n39026|1|DPRG\n39027|5|DR\n39028|1|DR\n39030|1|DRG\n39031|1|DRG\n39034|1|DR\n39035|1000|DOR\n39036|1000|DOR\n39037|1000|DOR\n39038|1000|DOR\n39039|1|DRG\n39042|85|DCRG\n39043|1|DR\n39044|500|DO\n39045|104|DP\n39046|2200|DPORFEG\n39047|1|DRG\n39048|2000|DORFEG\n39049|1|DRG\n39050|1|DRG\n39051|1|DRG\n39052|1|DPRG\n39053|1000|DORFE\n39054|500|DOFG\n39055|1|DRG\n39056|1000|DORFE\n39057|1|DRG\n39058|5000|DP\n39059|1|DR\n39060|1|DPRG\n39061|1|DR\n39062|1|DRG\n39064|1|DRG\n39065|1|DRG\n39066|1|DR\n39067|600|DPRG\n39068|1000|DO\n39069|3|DR\n39070|500|DO\n39071|640|DC\n39072|1|DRG\n39073|1|DR\n39074|1|DPRG\n39075|1|DRG\n39076|1|DRG\n39077|100|DP\n39078|1|DC\n39079|1|DR\n39080|1|DRG\n39081|1|DR\n39082|1|DRG\n39083|200|DC\n39084|1|DRG\n39085|1|DRG\n39086|1|DR\n39087|1|DR\n39088|1|DRG\n39089|550|DC\n39090|1|DRG\n39091|15|DR\n39092|1000|DORFEG\n39093|1000|DORFE\n39094|18|DR\n39095|1000|DORFE\n39096|1|DPRG\n39097|1|DRG\n39098|1|DRG\n39099|500|DORFE\n39101|240|DC\n39102|1|DR\n39103|165|DCRG\n39104|1|DPR\n39105|147|DPR\n39106|1|DRG\n39107|1|DCG\n39108|1|DPRG\n39109|1|DRG\n39111|1|DRG\n39114|1|DPRG\n39115|1|DRG\n39116|1|DRG\n39117|1|DPRG\n39118|1|DRG\n39120|1|DR\n39121|1|DRG\n39123|1240|DP\n39124|600|DORFEG\n39125|1000|DPCG\n39126|7000|DP\n39127|1|DRG\n39128|400|DO\n39129|1|DRG\n39130|500|DO\n39132|1|DR\n39133|1|DR\n39135|1|DRG\n39136|1|DPRG\n39137|1|DRG\n39138|1|DRG\n39139|1|DR\n39140|8|DR\n39141|1000|DC\n39143|1|DRG\n39144|1|DR\n39145|400|DCG\n39146|30|DR\n39147|1|DRG\n39148|250|DOFG\n39150|1|DRG\n39152|1|DPRG\n39154|1|DR\n39155|1|DRG\n39157|1|DRG\n39158|300|DCG\n39159|1|DPRG\n39162|1|DRG\n39163|1|DRG\n39164|1|DRG\n39165|1|DRG\n39166|4|DPR\n39167|150|DC\n39168|5000|DP\n39169|5000|DP\n39170|1|DRG\n39172|1|DR\n39173|1|DRG\n39175|1|DRG\n39177|4|DR\n39178|1|DC\n39179|1|DRG\n39180|1|DRG\n39181|1|DRG\n39182|1|DCR\n39183|1|DRG\n39184|1|DR\n39185|1|DRG\n39186|1|DRG\n39187|1|DRG\n39189|1|DRG\n39190|300|DORFEG\n39191|500|DORFEG\n39192|1|DPR\n39195|1|DRG\n39197|1|DRG\n39198|1|DRG\n39199|1|DRG\n39200|1|DR\n39201|1|DR\n39202|1|DRG\n39203|40|DCG\n39204|1|DR\n39206|3|DM\n39207|1|DRG\n39208|500|DORFEG\n39209|500|DORFEG\n39210|1|DRG\n39211|1|DRG\n39212|400|DC\n39213|1|DR\n39214|1|DRG\n39215|1|DR\n39217|1|DRG\n39218|600|DORFEG\n39219|1|DRG\n39220|20|DRG\n39221|1|DCRG\n39223|1|DRG\n39225|1|DC\n39226|1|DRG\n39228|1|DCG\n39229|1|DRG\n39230|100|DP\n39231|200|DC\n39232|2000|DP\n39233|250|DC\n39236|11|DR\n39237|200|DOR\n39241|1|DRMG\n39244|1|DR\n39246|1|DRG\n39247|1|DR\n39248|1|DCG\n39250|1|DRG\n39254|2|DM\n39256|1|DRG\n39258|1|DPRG\n39262|265|DP\n39264|1|DRG\n39265|1|DPR\n39269|10|D\n39271|1|DRG\n39274|1|DPR\n39278|500|DORFEG\n39279|1|DRG\n39281|25|DR\n39282|1|DRG\n39287|1|DCG\n39292|1|DRG\n39293|1|DRG\n39299|400|DCG\n39302|500|DO\n39303|1|DRG\n39307|1|DR\n39308|1|DRG\n39309|1|DPRG\n39311|1|DRG\n39312|30|DOF\n39313|1|DPRG\n39315|60|DCRG\n39316|1|DPRG\n39318|1|DRG\n39320|1|DCG\n39321|1|DCG\n39323|1000|DR\n39324|1|DR\n39329|1000|DORFEG\n39330|1000|DORFEG\n39331|1|DRG\n39332|1|DRG\n39333|1256|DP\n39334|12|DPCR\n39335|150|DO\n39336|1|DRG\n39339|2|DM\n39344|1|DCG\n39347|1|DPRG\n39352|1|DRG\n39353|1|DRG\n39355|2|DM\n39357|1|DRG\n39358|400|DORFEG\n39359|1|DRG\n39360|1|DPR\n39364|100|DPR\n39366|100|DPR\n39371|1|DPRG\n39372|1|DR\n39378|500300|D\n39383|1|DRG\n39384|1|DRG\n39388|1|DRG\n39391|3|DR\n39393|200|DCG\n39394|1|DR\n39396|500|DO\n39397|4|DR\n39398|1|DRG\n39399|1|DRG\n39401|1|DRG\n39403|1|DR\n39405|1|DRG\n39408|1|DR\n39409|3|DC\n39413|1|DCG\n39419|1000|DORFEG\n39420|250|DORFEG\n39421|1|DRG\n39426|500|DORFEG\n39429|1|DRG\n39433|1|DR\n39434|1|DRG\n39437|180|DCG\n39438|300|DOR\n39440|1|DRG\n39441|150|DO\n39442|1|DR\n39444|1610|DORFEG\n39446|1|DR\n39447|1|DC\n39449|1|D\n39450|1|DR\n39451|1|DPRG\n39452|1|DRG\n39453|300|DORFEG\n39459|300|DORFEG\n39462|650|DPORFEG\n39464|1|DRG\n39465|1100|DCG\n39471|1700|DCG\n39472|1|DR\n39473|3|DR\n39474|1|DCG\n39475|1|DR\n39477|1|DCG\n39479|50|DCG\n39482|1|DPRG\n39483|300|DORFEG\n39484|1|DC\n39486|300|DOR\n39487|500|DOR\n39488|1|DRG\n39489|1|DRG\n39491|1|DPRG\n39492|5|DPCR\n39493|1|DRG\n39495|150|DCG\n39496|1|DRG\n39499|10|DPR\n39500|1|DP\n39501|1|DRG\n39502|5|DRG\n39503|1|DPCRG\n39504|1610|DORFEG\n39505|1|DPR\n39506|1610|DORFEG\n39508|805|DORFEG\n39509|500|DORFEG\n39512|1|DRG\n39516|1|DCG\n39517|1|DPCR\n39519|33|DR\n39520|1|DRG\n39521|1|DR\n39528|1000|DORFEG\n39529|1|DRG\n39530|500|DORFEG\n39531|1|DR\n39532|1|DRG\n39533|1|DR\n39534|1|DC\n39536|100|DCG\n39537|1|DRG\n39538|12|DCG\n39539|12|DCG\n39540|30|DCG\n39542|20|DCG\n39543|10|DCG\n39544|1000|DORFEG\n39545|160|DPRG\n39546|1|DRG\n39547|1|DRG\n39549|1|DRG\n39550|1000|DCG\n39551|3000|DRG\n39552|1|DRG\n39553|1|DRG\n39554|1|DPRG\n39555|1|DPR\n39556|1|DR\n39557|1|DRG\n39558|1|DR\n39559|20|DRG\n39560|1|DRG\n39561|1|DRG\n39562|1|DR\n39563|1|DPRG\n39564|1|DRG\n39565|1|DRG\n39566|1|DPRG\n39567|1|DRG\n39568|1|DR\n39569|86|DCG\n39570|40|DP\n39571|84|DCG\n39573|1|DR\n39574|1|DRG\n39575|1|DRG\n39576|1|DRG\n39577|1|DPR\n39578|1|DR\n39579|1000|DORFE\n39580|2|DR\n39581|330|DO\n39582|5000|DP\n39584|10|DR\n39585|62|DCG\n39586|1|DRG\n39587|200|DOR\n39588|1|DRG\n39589|1|DR\n39590|1|DRG\n39591|1|DRG\n39592|5|DPR\n39593|0|DR\n39594|1|DPRG\n39595|1|DRG\n39596|1|DR",
  dates: "27773|2026-05-18\n36575|2026-11-03\n36883|2026-11-07\n36885|2026-11-07\n36920|2026-11-09\n36921|2026-11-09\n36925|2026-11-09\n36929|2026-11-09\n36931|2026-11-09\n36933|2026-11-09\n36935|2026-11-09\n36936|2026-11-09\n36937|2026-11-09\n36938|2026-11-09\n36940|2026-11-09\n36955|2026-11-10\n36957|2026-11-10\n36958|2026-11-10\n36959|2026-11-10\n36960|2026-11-10\n36967|2026-11-10\n36978|2026-11-10\n36980|2026-11-10\n36986|2026-11-10\n36987|2026-11-10\n36992|2026-11-10\n36996|2026-11-10\n37002|2026-11-10\n37004|2026-11-10\n37005|2026-11-10\n37006|2026-11-10\n37007|2026-11-10\n37008|2026-11-10\n37015|2026-11-10\n37023|2026-11-11\n37026|2026-11-11\n37039|2026-11-11\n37043|2026-11-11\n37044|2026-11-11\n37045|2026-11-11\n37106|2026-11-12\n37109|2026-11-12\n37115|2026-11-12\n37116|2026-11-12\n37123|2026-11-12\n37124|2026-11-12\n37126|2026-11-12\n37128|2026-11-12\n37129|2026-11-12\n37134|2026-11-12\n37142|2026-11-13\n37146|2026-11-13\n37147|2026-11-13\n37148|2026-11-13\n37149|2026-11-13\n37150|2026-11-13\n37151|2026-11-13\n37153|2026-11-13\n37154|2026-11-13\n37155|2026-11-13\n37159|2026-11-13\n37160|2026-11-13\n37161|2026-11-13\n37162|2026-11-13\n37163|2026-11-13\n37168|2026-11-13\n37169|2026-11-13\n37170|2026-11-13\n37173|2026-11-13\n37182|2026-11-13\n37184|2026-11-13\n37186|2026-11-13\n37187|2026-11-13\n37188|2026-11-13\n37189|2026-11-13\n37190|2026-11-13\n37191|2026-11-13\n37192|2026-11-13\n37194|2026-11-13\n37195|2026-11-13\n37196|2026-11-13\n37197|2026-11-13\n37198|2026-11-13\n37203|2026-11-13\n37205|2026-11-13\n37207|2026-11-14\n37208|2026-11-14\n37209|2026-11-14\n37211|2026-11-14\n37212|2026-11-14\n37213|2026-11-14\n37214|2026-11-14\n37217|2026-11-14\n37221|2026-11-14\n37222|2026-11-14\n37223|2026-11-14\n37224|2026-11-14\n37226|2026-11-14\n37230|2026-11-14\n37231|2026-11-14\n37234|2026-11-14\n37235|2026-11-14\n37239|2026-11-14\n37243|2026-11-14\n37244|2026-11-14\n37247|2026-11-14\n37248|2026-11-14\n37252|2026-11-14\n37255|2026-11-14\n37256|2026-11-14\n37257|2026-11-14\n37259|2026-11-14\n37260|2026-11-14\n37261|2026-11-14\n37263|2026-11-14\n37266|2026-11-14\n37267|2026-11-14\n37268|2026-11-14\n37269|2026-11-16\n37270|2026-11-16\n37272|2026-11-16\n37273|2026-11-16\n37276|2026-11-16\n37277|2026-11-16\n37278|2026-11-16\n37282|2026-11-16\n37283|2026-11-16\n37285|2026-11-16\n37289|2026-11-16\n37290|2026-11-16\n37293|2026-11-16\n37294|2026-11-16\n37295|2026-11-16\n37296|2026-11-16\n37298|2026-11-16\n37302|2026-11-16\n37303|2026-11-16\n37304|2026-11-16\n37310|2026-11-16\n37311|2026-11-16\n37313|2026-11-16\n37315|2026-11-16\n37316|2026-11-16\n37317|2026-11-16\n37318|2026-11-16\n37320|2026-11-16\n37321|2026-11-16\n37322|2026-11-16\n37323|2026-11-16\n37324|2026-11-16\n37325|2026-11-16\n37330|2026-11-16\n37331|2026-11-16\n37333|2026-11-16\n37336|2026-11-16\n37337|2026-11-16\n37338|2026-11-16\n37339|2026-11-16\n37341|2026-11-16\n37344|2026-11-16\n37345|2026-11-16\n37346|2026-11-16\n37347|2026-11-16\n37349|2026-11-16\n37350|2026-11-16\n37352|2026-11-16\n37355|2026-11-17\n37356|2026-11-17\n37358|2026-11-17\n37364|2026-11-17\n37374|2026-11-17\n37375|2026-11-17\n37376|2026-11-17\n37378|2026-11-17\n37379|2026-11-17\n37380|2026-11-17\n37381|2026-11-17\n37382|2026-11-17\n37383|2026-11-17\n37384|2026-11-17\n37386|2026-11-17\n37387|2026-11-17\n37388|2026-11-17\n37392|2026-11-17\n37393|2026-11-17\n37394|2026-11-17\n37395|2026-11-17\n37398|2026-11-17\n37400|2026-11-17\n37403|2026-11-17\n37404|2026-11-17\n37405|2026-11-17\n37406|2026-11-17\n37407|2026-11-17\n37408|2026-11-17\n37409|2026-11-17\n37412|2026-11-17\n37415|2026-11-17\n37418|2026-11-17\n37419|2026-11-17\n37421|2026-11-17\n37422|2026-11-17\n37428|2026-11-17\n37432|2026-11-17\n37436|2026-11-17\n37437|2026-11-17\n37440|2026-11-18\n37449|2026-11-18\n37453|2026-11-18\n37456|2026-11-18\n37462|2026-11-18\n37463|2026-11-18\n37464|2026-11-18\n37467|2026-11-18\n37468|2026-11-18\n37471|2026-11-18\n37479|2026-11-18\n37480|2026-11-18\n37482|2026-11-18\n37486|2026-11-18\n37491|2026-11-18\n37504|2026-11-19\n37506|2026-11-19\n37508|2026-11-19\n37509|2026-11-19\n37510|2026-11-19\n37517|2026-11-19\n37525|2026-11-19\n37528|2026-11-19\n37529|2026-11-19\n37531|2026-11-19\n37534|2026-11-19\n37538|2026-11-19\n37544|2026-11-19\n37545|2026-11-19\n37546|2026-11-19\n37547|2026-11-19\n37549|2026-11-19\n37555|2026-11-19\n37556|2026-11-19\n37559|2026-11-19\n37560|2026-11-19\n37561|2026-11-19\n37562|2026-11-19\n37566|2026-11-19\n37567|2026-11-19\n37568|2026-11-19\n37569|2026-11-19\n37570|2026-11-19\n37573|2026-11-19\n37574|2026-11-19\n37575|2026-11-19\n37576|2026-11-19\n37578|2026-11-19\n37580|2026-11-19\n37581|2026-11-19\n37582|2026-11-20\n37585|2026-11-20\n37588|2026-11-20\n37589|2026-11-20\n37590|2026-11-20\n37592|2026-11-20\n37593|2026-11-20\n37595|2026-11-20\n37596|2026-11-20\n37597|2026-11-20\n37599|2026-11-20\n37604|2026-11-20\n37605|2026-11-20\n37606|2026-11-20\n37608|2026-11-20\n37609|2026-11-20\n37615|2026-11-20\n37616|2026-11-20\n37617|2026-11-20\n37633|2026-11-20\n37634|2026-11-20\n37635|2026-11-20\n37636|2026-11-20\n37637|2026-11-21\n37641|2026-11-21\n37644|2026-11-21\n37647|2026-11-21\n37648|2026-11-21\n37649|2026-11-21\n37650|2026-11-21\n37651|2026-11-21\n37653|2026-11-21\n37654|2026-11-21\n37655|2026-11-21\n37656|2026-11-21\n37657|2026-11-21\n37660|2026-11-21\n37662|2026-11-21\n37663|2026-11-21\n37664|2026-11-21\n37670|2026-11-21\n37674|2026-11-21\n37675|2026-11-21\n37677|2026-11-21\n37680|2026-11-21\n37685|2026-11-21\n37688|2026-11-21\n37690|2026-11-21\n37691|2026-11-21\n37694|2026-11-23\n37695|2026-11-23\n37698|2026-11-23\n37700|2026-11-23\n37701|2026-11-23\n37704|2026-11-23\n37705|2026-11-23\n37710|2026-11-23\n37714|2026-11-23\n37715|2026-11-23\n37717|2026-11-23\n37718|2026-11-23\n37719|2026-11-23\n37720|2026-11-23\n37721|2026-11-23\n37722|2026-11-23\n37723|2026-11-23\n37724|2026-11-23\n37725|2026-11-23\n37726|2026-11-23\n37728|2026-11-23\n37730|2026-11-23\n37732|2026-11-23\n37733|2026-11-23\n37734|2026-11-23\n37738|2026-11-23\n37739|2026-11-23\n37740|2026-11-23\n37742|2026-11-23\n37745|2026-11-23\n37748|2026-11-23\n37751|2026-11-23\n37752|2026-11-23\n37753|2026-11-23\n37757|2026-11-23\n37761|2026-11-23\n37762|2026-11-23\n37765|2026-11-23\n37766|2026-11-23\n37777|2026-11-23\n37778|2026-11-24\n37780|2026-11-24\n37782|2026-11-24\n37783|2026-11-24\n37784|2026-11-24\n37785|2026-11-24\n37786|2026-11-24\n37787|2026-11-24\n37790|2026-11-24\n37792|2026-11-24\n37794|2026-11-24\n37795|2026-11-24\n37796|2026-11-24\n37799|2026-11-24\n37804|2026-11-24\n37805|2026-11-24\n37811|2026-11-24\n37812|2026-11-24\n37813|2026-11-24\n37814|2026-11-24\n37815|2026-11-24\n37817|2026-11-24\n37818|2026-11-24\n37820|2026-11-24\n37821|2026-11-24\n37822|2026-11-24\n37823|2026-11-24\n37824|2026-11-24\n37825|2026-11-24\n37826|2026-11-24\n37828|2026-11-24\n37829|2026-11-24\n37833|2026-11-24\n37834|2026-11-24\n37835|2026-11-24\n37836|2026-11-24\n37837|2026-11-24\n37839|2026-11-24\n37840|2026-11-24\n37841|2026-11-24\n37843|2026-11-24\n37844|2026-11-24\n37845|2026-11-24\n37846|2026-11-24\n37847|2026-11-24\n37848|2026-11-25\n37849|2026-11-25\n37850|2026-11-25\n37851|2026-11-25\n37854|2026-11-25\n37856|2026-11-25\n37858|2026-11-25\n37859|2026-11-25\n37860|2026-11-25\n37861|2026-11-25\n37870|2026-11-25\n37872|2026-11-25\n37875|2026-11-25\n37876|2026-11-25\n37879|2026-11-25\n37880|2026-11-25\n37883|2026-11-25\n37884|2026-11-25\n37886|2026-11-25\n37887|2026-11-25\n37888|2026-11-25\n37896|2026-11-25\n37897|2026-11-25\n37899|2026-11-25\n37900|2026-11-25\n37905|2026-11-25\n37907|2026-11-25\n37908|2026-11-25\n37910|2026-11-26\n37912|2026-11-26\n37913|2026-11-26\n37914|2026-11-26\n37915|2026-11-26\n37916|2026-11-26\n37918|2026-11-26\n37922|2026-11-26\n37924|2026-11-26\n37926|2026-11-26\n37927|2026-11-26\n37929|2026-11-26\n37930|2026-11-26\n37931|2026-11-26\n37934|2026-11-26\n37935|2026-11-26\n37938|2026-11-26\n37940|2026-11-26\n37946|2026-11-26\n37947|2026-11-26\n37948|2026-11-26\n37949|2026-11-26\n37950|2026-11-26\n37951|2026-11-26\n37953|2026-11-26\n37958|2026-11-26\n37959|2026-11-26\n37960|2026-11-26\n37963|2026-11-27\n37964|2026-11-27\n37965|2026-11-27\n37967|2026-11-27\n37968|2026-11-27\n37969|2026-11-27\n37970|2026-11-27\n37972|2026-11-27\n37975|2026-11-27\n37976|2026-11-27\n37978|2026-11-27\n37979|2026-11-27\n37985|2026-11-27\n37986|2026-11-27\n37987|2026-11-27\n37988|2026-11-27\n37989|2026-11-27\n37990|2026-11-27\n37991|2026-11-27\n37992|2026-11-27\n37994|2026-11-27\n37995|2026-11-27\n37998|2026-11-27\n37999|2026-11-27\n38003|2026-11-28\n38006|2026-11-28\n38009|2026-11-28\n38010|2026-11-28\n38012|2026-11-28\n38015|2026-11-28\n38017|2026-11-28\n38018|2026-11-28\n38019|2026-11-28\n38023|2026-11-28\n38026|2026-11-28\n38027|2026-11-28\n38028|2026-11-28\n38029|2026-11-28\n38030|2026-11-28\n38031|2026-11-28\n38032|2026-11-28\n38033|2026-11-28\n38034|2026-11-28\n38035|2026-11-28\n38037|2026-11-28\n38040|2026-11-28\n38044|2026-11-28\n38045|2026-11-28\n38049|2026-11-28\n38050|2026-11-28\n38051|2026-11-28\n38052|2026-11-28\n38053|2026-11-28\n38054|2026-11-28\n38056|2026-11-28\n38057|2026-11-28\n38059|2026-11-28\n38062|2026-11-28\n38063|2026-11-28\n38064|2026-11-28\n38069|2026-11-30\n38071|2026-11-30\n38072|2026-11-30\n38073|2026-11-30\n38074|2026-11-30\n38079|2026-11-30\n38081|2026-11-30\n38082|2026-11-30\n38083|2026-11-30\n38084|2026-11-30\n38086|2026-11-30\n38087|2026-11-30\n38101|2026-11-30\n38102|2026-11-30\n38103|2026-11-30\n38105|2026-11-30\n38106|2026-11-30\n38107|2026-11-30\n38114|2026-11-30\n38116|2026-11-30\n38118|2026-11-30\n38119|2026-11-30\n38123|2026-11-30\n38128|2026-11-30\n38129|2026-11-30\n38131|2026-11-30\n38132|2026-11-30\n38133|2026-11-30\n38134|2026-11-30\n38135|2026-11-30\n38136|2026-11-30\n38137|2026-11-30\n38138|2026-11-30\n38140|2026-11-30\n38143|2026-11-30\n38144|2026-11-30\n38146|2026-11-30\n38147|2026-11-30\n38148|2026-11-30\n38149|2026-11-30\n38154|2026-12-01\n38157|2026-12-01\n38159|2026-12-01\n38160|2026-12-01\n38161|2026-12-01\n38163|2026-12-01\n38164|2026-12-01\n38166|2026-12-01\n38167|2026-12-01\n38168|2026-12-01\n38170|2026-12-01\n38171|2026-12-01\n38172|2026-12-01\n38174|2026-12-01\n38175|2026-12-01\n38176|2026-12-01\n38178|2026-12-01\n38181|2026-12-01\n38187|2026-12-01\n38189|2026-12-01\n38192|2026-12-01\n38195|2026-12-01\n38197|2026-12-01\n38198|2026-12-01\n38200|2026-12-01\n38201|2026-12-01\n38202|2026-12-01\n38205|2026-12-01\n38207|2026-12-01\n38208|2026-12-01\n38209|2026-12-01\n38215|2026-12-01\n38218|2026-12-01\n38219|2026-12-01\n38220|2026-12-01\n38221|2026-12-02\n38227|2026-12-02\n38235|2026-12-02\n38236|2026-12-02\n38237|2026-12-02\n38238|2026-12-02\n38240|2026-12-02\n38242|2026-12-02\n38244|2026-12-02\n38247|2026-12-02\n38248|2026-12-02\n38252|2026-12-02\n38257|2026-12-02\n38261|2026-12-02\n38263|2026-12-02\n38265|2026-12-02\n38266|2026-12-02\n38280|2026-12-02\n38283|2026-12-03\n38284|2026-12-03\n38285|2026-12-03\n38286|2026-12-03\n38287|2026-12-03\n38291|2026-12-03\n38293|2026-12-03\n38294|2026-12-03\n38295|2026-12-03\n38296|2026-12-03\n38297|2026-12-03\n38300|2026-12-03\n38302|2026-12-03\n38303|2026-12-03\n38305|2026-12-03\n38306|2026-12-03\n38311|2026-12-03\n38319|2026-12-03\n38320|2026-12-03\n38321|2026-12-03\n38326|2026-12-03\n38329|2026-12-03\n38336|2026-12-03\n38338|2026-12-03\n38344|2026-12-03\n38346|2026-12-04\n38347|2026-12-04\n38349|2026-12-04\n38353|2026-12-04\n38355|2026-12-04\n38357|2026-12-04\n38358|2026-12-04\n38359|2026-12-04\n38360|2026-12-04\n38364|2026-12-04\n38366|2026-12-04\n38367|2026-12-04\n38368|2026-12-04\n38369|2026-12-04\n38373|2026-12-04\n38374|2026-12-04\n38378|2026-12-04\n38379|2026-12-04\n38385|2026-12-04\n38386|2026-12-04\n38391|2026-12-04\n38393|2026-12-04\n38394|2026-12-04\n38395|2026-12-05\n38397|2026-12-05\n38398|2026-12-05\n38403|2026-12-05\n38406|2026-12-05\n38407|2026-12-05\n38408|2026-12-05\n38409|2026-12-05\n38417|2026-12-05\n38418|2026-12-05\n38419|2026-12-05\n38420|2026-12-05\n38421|2026-12-05\n38426|2026-12-05\n38427|2026-12-05\n38430|2026-12-05\n38434|2026-12-05\n38435|2026-12-05\n38436|2026-12-05\n38437|2026-12-05\n38439|2026-12-05\n38441|2026-12-05\n38445|2026-12-05\n38447|2026-12-07\n38448|2026-12-07\n38451|2026-12-07\n38452|2026-12-07\n38453|2026-12-07\n38454|2026-12-07\n38457|2026-12-07\n38459|2026-12-07\n38466|2026-12-07\n38468|2026-12-07\n38473|2026-12-07\n38477|2026-12-07\n38478|2026-12-07\n38480|2026-12-07\n38482|2026-12-07\n38483|2026-12-07\n38484|2026-12-07\n38487|2026-12-07\n38491|2026-12-07\n38492|2026-12-07\n38493|2026-12-07\n38494|2026-12-07\n38495|2026-12-07\n38496|2026-12-07\n38506|2026-12-07\n38508|2026-12-07\n38511|2026-12-07\n38512|2026-12-07\n38516|2026-12-07\n38518|2026-12-07\n38520|2026-12-07\n38522|2026-12-07\n38523|2026-12-07\n38525|2026-12-07\n38526|2026-12-07\n38527|2026-12-07\n38528|2026-12-07\n38529|2026-12-07\n38531|2026-12-07\n38532|2026-12-07\n38533|2026-12-07\n38534|2026-12-07\n38536|2026-12-07\n38537|2026-12-07\n38538|2026-12-07\n38539|2026-12-07\n38540|2026-12-07\n38541|2026-12-07\n38549|2026-12-08\n38550|2026-12-08\n38554|2026-12-08\n38557|2026-12-08\n38561|2026-12-08\n38563|2026-12-08\n38564|2026-12-08\n38565|2026-12-08\n38570|2026-12-08\n38582|2026-12-08\n38587|2026-12-08\n38596|2026-12-08\n38597|2026-12-08\n38605|2026-12-08\n38610|2026-12-08\n38611|2026-12-09\n38619|2026-12-09\n38622|2026-12-09\n38625|2026-12-09\n38628|2026-12-09\n38629|2026-12-09\n38630|2026-12-09\n38631|2026-12-09\n38632|2026-12-09\n38634|2026-12-09\n38637|2026-12-09\n38643|2026-12-09\n38644|2026-12-09\n38646|2026-12-09\n38647|2026-12-09\n38653|2026-12-09\n38655|2026-12-09\n38656|2026-12-09\n38657|2026-12-09\n38658|2026-12-09\n38659|2026-12-09\n38660|2026-12-09\n38670|2026-12-10\n38672|2026-12-10\n38674|2026-12-10\n38675|2026-12-10\n38679|2026-12-10\n38680|2026-12-10\n38681|2026-12-10\n38685|2026-12-10\n38691|2026-12-10\n38692|2026-12-10\n38694|2026-12-10\n38695|2026-12-10\n38698|2026-12-10\n38702|2026-12-10\n38704|2026-12-10\n38706|2026-12-10\n38711|2026-12-10\n38712|2026-12-10\n38713|2026-12-10\n38714|2026-12-10\n38716|2026-12-10\n38720|2026-12-11\n38726|2026-12-11\n38730|2026-12-11\n38731|2026-12-11\n38732|2026-12-11\n38735|2026-12-11\n38736|2026-12-11\n38740|2026-12-11\n38743|2026-12-11\n38747|2026-12-11\n38754|2026-12-11\n38760|2026-12-11\n38761|2026-12-11\n38763|2026-12-11\n38764|2026-12-12\n38766|2026-12-12\n38768|2026-12-12\n38769|2026-12-12\n38770|2026-12-12\n38771|2026-12-12\n38774|2026-12-12\n38775|2026-12-12\n38778|2026-12-12\n38779|2026-12-12\n38780|2026-12-12\n38782|2026-12-12\n38785|2026-12-12\n38788|2026-12-12\n38789|2026-12-12\n38791|2026-12-12\n38792|2026-12-12\n38793|2026-12-12\n38795|2026-12-12\n38799|2026-12-12\n38800|2026-12-12\n38801|2026-12-12\n38802|2026-12-12\n38803|2026-12-12\n38806|2026-12-12\n38809|2026-12-12\n38810|2026-12-12\n38811|2026-12-12\n38812|2026-12-12\n38813|2026-12-12\n38814|2026-12-12\n38815|2026-12-12\n38816|2026-12-12\n38817|2026-12-12\n38818|2026-12-12\n38820|2026-12-14\n38821|2026-12-14\n38823|2026-12-14\n38826|2026-12-14\n38827|2026-12-14\n38828|2026-12-14\n38830|2026-12-14\n38831|2026-12-14\n38832|2026-12-14\n38834|2026-12-14\n38835|2026-12-14\n38836|2026-12-14\n38837|2026-12-14\n38838|2026-12-14\n38839|2026-12-14\n38841|2026-12-14\n38843|2026-12-14\n38844|2026-12-14\n38845|2026-12-14\n38846|2026-12-14\n38847|2026-12-14\n38849|2026-12-14\n38851|2026-12-14\n38852|2026-12-14\n38853|2026-12-14\n38855|2026-12-14\n38863|2026-12-14\n38867|2026-12-14\n38872|2026-12-14\n38873|2026-12-14\n38876|2026-12-14\n38877|2026-12-14\n38878|2026-12-14\n38879|2026-12-14\n38881|2026-12-14\n38883|2026-12-14\n38884|2026-12-14\n38885|2026-12-14\n38886|2026-12-14\n38887|2026-12-14\n38888|2026-12-14\n38890|2026-12-14\n38891|2026-12-14\n38894|2026-12-14\n38896|2026-12-14\n38900|2026-12-14\n38903|2026-12-15\n38908|2026-12-15\n38909|2026-12-15\n38910|2026-12-15\n38912|2026-12-15\n38919|2026-12-15\n38920|2026-12-15\n38921|2026-12-15\n38924|2026-12-15\n38928|2026-12-15\n38929|2026-12-15\n38930|2026-12-15\n38932|2026-12-15\n38937|2026-12-15\n38939|2026-12-15\n38941|2026-12-15\n38942|2026-12-15\n38944|2026-12-15\n38948|2026-12-15\n38949|2026-12-15\n38950|2026-12-15\n38952|2026-12-15\n38953|2026-12-15\n38955|2026-12-15\n38958|2026-12-15\n38959|2026-12-15\n38960|2026-12-15\n38969|2026-12-16\n38971|2026-12-16\n38972|2026-12-16\n38973|2026-12-16\n38975|2026-12-16\n38976|2026-12-16\n38979|2026-12-16\n38980|2026-12-16\n38981|2026-12-16\n38982|2026-12-16\n38983|2026-12-16\n38985|2026-12-16\n38986|2026-12-16\n38987|2026-12-16\n38990|2026-12-16\n38991|2026-12-16\n38992|2026-12-16\n38996|2026-12-16\n38997|2026-12-16\n38998|2026-12-16\n38999|2026-12-16\n39000|2026-12-16\n39006|2026-12-16\n39007|2026-12-16\n39009|2026-12-16\n39010|2026-12-16\n39014|2026-12-16\n39016|2026-12-16\n39018|2026-12-16\n39019|2026-12-16\n39020|2026-12-16\n39021|2026-12-16\n39022|2026-12-16\n39023|2026-12-16\n39025|2026-12-16\n39026|2026-12-16\n39027|2026-12-16\n39028|2026-12-16\n39030|2026-12-16\n39031|2026-12-16\n39034|2026-12-16\n39035|2026-12-16\n39036|2026-12-16\n39037|2026-12-16\n39038|2026-12-16\n39039|2026-12-16\n39042|2026-12-16\n39043|2026-12-16\n39044|2026-12-16\n39045|2026-12-16\n39046|2026-12-16\n39047|2026-12-17\n39048|2026-12-17\n39049|2026-12-17\n39050|2026-12-17\n39051|2026-12-17\n39052|2026-12-17\n39053|2026-12-17\n39054|2026-12-17\n39055|2026-12-17\n39056|2026-12-17\n39057|2026-12-17\n39058|2026-12-17\n39059|2026-12-17\n39060|2026-12-17\n39061|2026-12-17\n39062|2026-12-17\n39064|2026-12-17\n39065|2026-12-17\n39066|2026-12-17\n39067|2026-12-17\n39068|2026-12-17\n39069|2026-12-17\n39070|2026-12-17\n39071|2026-12-17\n39072|2026-12-17\n39073|2026-12-17\n39074|2026-12-17\n39075|2026-12-17\n39076|2026-12-17\n39077|2026-12-17\n39078|2026-12-17\n39079|2026-12-17\n39080|2026-12-17\n39081|2026-12-17\n39082|2026-12-17\n39083|2026-12-17\n39084|2026-12-17\n39085|2026-12-17\n39086|2026-12-17\n39087|2026-12-17\n39088|2026-12-17\n39089|2026-12-17\n39090|2026-12-17\n39091|2026-12-17\n39092|2026-12-17\n39093|2026-12-17\n39094|2026-12-17\n39095|2026-12-17\n39096|2026-12-17\n39097|2026-12-17\n39098|2026-12-17\n39099|2026-12-17\n39101|2026-12-17\n39102|2026-12-17\n39103|2026-12-17\n39104|2026-12-17\n39105|2026-12-17\n39106|2026-12-17\n39107|2026-12-17\n39108|2026-12-17\n39109|2026-12-17\n39111|2026-12-18\n39114|2026-12-18\n39115|2026-12-18\n39116|2026-12-18\n39117|2026-12-18\n39118|2026-12-18\n39120|2026-12-18\n39121|2026-12-18\n39123|2026-12-18\n39124|2026-12-18\n39125|2026-12-18\n39126|2026-12-18\n39127|2026-12-18\n39128|2026-12-18\n39129|2026-12-18\n39130|2026-12-18\n39132|2026-12-18\n39133|2026-12-18\n39135|2026-12-18\n39136|2026-12-18\n39137|2026-12-18\n39138|2026-12-18\n39139|2026-12-18\n39140|2026-12-18\n39141|2026-12-18\n39143|2026-12-18\n39144|2026-12-18\n39145|2026-12-18\n39146|2026-12-18\n39147|2026-12-18\n39148|2026-12-18\n39150|2026-12-18\n39152|2026-12-18\n39154|2026-12-18\n39155|2026-12-18\n39157|2026-12-19\n39158|2026-12-19\n39159|2026-12-19\n39162|2026-12-19\n39163|2026-12-19\n39164|2026-12-19\n39165|2026-12-19\n39166|2026-12-19\n39167|2026-12-19\n39168|2026-12-19\n39169|2026-12-19\n39170|2026-12-19\n39172|2026-12-19\n39173|2026-12-19\n39175|2026-12-19\n39177|2026-12-19\n39178|2026-12-19\n39179|2026-12-19\n39180|2026-12-19\n39181|2026-12-19\n39182|2026-12-19\n39183|2026-12-19\n39184|2026-12-19\n39185|2026-12-19\n39186|2026-12-19\n39187|2026-12-19\n39189|2026-12-19\n39190|2026-12-19\n39191|2026-12-19\n39192|2026-12-19\n39195|2026-12-19\n39197|2026-12-19\n39198|2026-12-19\n39199|2026-12-19\n39200|2026-12-19\n39201|2026-12-19\n39202|2026-12-19\n39203|2026-12-19\n39204|2026-12-19\n39206|2026-12-19\n39207|2026-12-19\n39208|2026-12-19\n39209|2026-12-19\n39210|2026-12-19\n39211|2026-12-19\n39212|2026-12-21\n39213|2026-12-21\n39214|2026-12-21\n39215|2026-12-21\n39217|2026-12-21\n39218|2026-12-21\n39219|2026-12-21\n39220|2026-12-21\n39221|2026-12-21\n39223|2026-12-21\n39225|2026-12-21\n39226|2026-12-21\n39228|2026-12-21\n39229|2026-12-21\n39230|2026-12-21\n39231|2026-12-21\n39232|2026-12-21\n39233|2026-12-21\n39236|2026-12-21\n39237|2026-12-21\n39241|2026-12-21\n39244|2026-12-21\n39246|2026-12-21\n39247|2026-12-21\n39248|2026-12-21\n39250|2026-12-21\n39254|2026-12-21\n39256|2026-12-21\n39258|2026-12-21\n39262|2026-12-21\n39264|2026-12-21\n39265|2026-12-21\n39269|2026-12-21\n39271|2026-12-21\n39274|2026-12-21\n39278|2026-12-21\n39279|2026-12-21\n39281|2026-12-21\n39282|2026-12-21\n39287|2026-12-21\n39292|2026-12-21\n39293|2026-12-21\n39299|2026-12-22\n39302|2026-12-22\n39303|2026-12-22\n39307|2026-12-22\n39308|2026-12-22\n39309|2026-12-22\n39311|2026-12-22\n39312|2026-12-22\n39313|2026-12-22\n39315|2026-12-22\n39316|2026-12-22\n39318|2026-12-22\n39320|2026-12-22\n39321|2026-12-22\n39323|2026-12-22\n39324|2026-12-22\n39329|2026-12-22\n39330|2026-12-22\n39331|2026-12-22\n39332|2026-12-22\n39333|2026-12-22\n39334|2026-12-22\n39335|2026-12-22\n39336|2026-12-22\n39339|2026-12-22\n39344|2026-12-22\n39347|2026-12-22\n39352|2026-12-22\n39353|2026-12-22\n39355|2026-12-22\n39357|2026-12-22\n39358|2026-12-23\n39359|2026-12-23\n39360|2026-12-23\n39364|2026-12-23\n39366|2026-12-23\n39371|2026-12-23\n39372|2026-12-23\n39378|2026-12-23\n39383|2026-12-23\n39384|2026-12-23\n39388|2026-12-23\n39391|2026-12-23\n39393|2026-12-23\n39394|2026-12-23\n39396|2026-12-23\n39397|2026-12-23\n39398|2026-12-23\n39399|2026-12-23\n39401|2026-12-23\n39403|2026-12-23\n39405|2026-12-23\n39408|2026-12-23\n39409|2026-12-23\n39413|2026-12-23\n39419|2026-12-24\n39420|2026-12-24\n39421|2026-12-24\n39426|2026-12-24\n39429|2026-12-24\n39433|2026-12-24\n39434|2026-12-24\n39437|2026-12-24\n39438|2026-12-24\n39440|2026-12-24\n39441|2026-12-24\n39442|2026-12-24\n39444|2026-12-24\n39446|2026-12-24\n39447|2026-12-24\n39449|2026-12-24\n39450|2026-12-24\n39451|2026-12-24\n39452|2026-12-24\n39453|2026-12-24\n39459|2026-12-24\n39462|2026-12-24\n39464|2026-12-24\n39465|2026-12-24\n39471|2026-12-24\n39472|2026-12-24\n39473|2026-12-24\n39474|2026-12-24\n39475|2026-12-24\n39477|2026-12-24\n39479|2026-12-25\n39482|2026-12-25\n39483|2026-12-25\n39484|2026-12-25\n39486|2026-12-25\n39487|2026-12-25\n39488|2026-12-25\n39489|2026-12-25\n39491|2026-12-25\n39492|2026-12-25\n39493|2026-12-25\n39495|2026-12-25\n39496|2026-12-25\n39499|2026-12-25\n39500|2026-12-25\n39501|2026-12-25\n39502|2026-12-25\n39503|2026-12-25\n39504|2026-12-25\n39505|2026-12-25\n39506|2026-12-25\n39508|2026-12-25\n39509|2026-12-25\n39512|2026-12-25\n39516|2026-12-25\n39517|2026-12-25\n39519|2026-12-25\n39520|2026-12-25\n39521|2026-12-25\n39528|2026-12-26\n39529|2026-12-26\n39530|2026-12-26\n39531|2026-12-26\n39532|2026-12-26\n39533|2026-12-26\n39534|2026-12-26\n39536|2026-12-26\n39537|2026-12-26\n39538|2026-12-26\n39539|2026-12-26\n39540|2026-12-26\n39542|2026-12-26\n39543|2026-12-26\n39544|2026-12-26\n39545|2026-12-26\n39546|2026-12-26\n39547|2026-12-26\n39549|2026-12-26\n39550|2026-12-26\n39551|2026-12-26\n39552|2026-12-26\n39553|2026-12-26\n39554|2026-12-26\n39555|2026-12-26\n39556|2026-12-26\n39557|2026-12-26\n39558|2026-12-26\n39559|2026-12-26\n39560|2026-12-26\n39561|2026-12-26\n39562|2026-12-26\n39563|2026-12-26\n39564|2026-12-26\n39565|2026-12-26\n39566|2026-12-26\n39567|2026-12-26\n39568|2026-12-26\n39569|2026-12-26\n39570|2026-12-26\n39571|2026-12-26\n39573|2026-12-26\n39574|2026-12-26\n39575|2026-12-26\n39576|2026-12-26\n39577|2026-12-26\n39578|2026-12-26\n39579|2026-12-26\n39580|2026-12-26\n39581|2026-12-26\n39582|2026-12-26\n39584|2026-12-26\n39585|2026-12-26\n39586|2026-12-26\n39587|2026-12-26\n39588|2026-12-26\n39589|2026-12-26\n39590|2026-12-26\n39591|2026-12-26\n39592|2026-12-26\n39593|2026-12-26\n39594|2026-12-26\n39595|2026-12-26\n39596|2026-12-26",
  cust: "27773|102049517\n36575|102045664\n36883|102049483\n36920|102046526\n36921|102046526\n36925|102046194\n36929|102044474\n36933|102044356\n36935|102044753\n36936|102044753\n36937|102044753\n36938|102044753\n36940|102042615\n36957|102046166\n36978|102040511\n36980|102040714\n36996|102049171\n37002|102047295\n37004|102049622\n37006|102046652\n37007|102040452\n37015|102040554\n37023|102041816\n37026|102045551\n37044|102042868\n37045|102045456\n37115|102047916\n37116|102047916\n37123|102047877\n37124|102047877\n37134|102044045\n37146|102040981\n37147|102048295\n37148|102048295\n37149|102048295\n37150|102048295\n37151|102048295\n37153|102041816\n37154|102049673\n37161|102048841\n37163|102048841\n37168|102049731\n37173|102043132\n37182|102042411\n37184|102046460\n37186|102041816\n37187|102041366\n37196|102046950\n37207|102045551\n37208|102045551\n37209|102045551\n37211|102045957\n37212|102041535\n37217|102044474\n37221|102042973\n37224|102045542\n37243|102043537\n37252|102045686\n37255|102048361\n37260|102040599\n37263|102044269\n37266|102042187\n37267|102044045\n37268|102041366\n37269|102048928\n37270|102048361\n37272|102045717\n37273|102048271\n37278|102047332\n37283|102049126\n37285|102041765\n37289|102049673\n37293|102046194\n37294|102042187\n37295|102048841\n37296|102045251\n37298|102048264\n37302|102042277\n37303|102040369\n37304|102048361\n37322|102046331\n37323|102041087\n37324|102044753\n37331|102045542\n37333|102043041\n37336|102043967\n37341|102040942\n37344|102045551\n37345|102048268\n37346|102046451\n37347|102040613\n37350|102043383\n37352|102043383\n37355|102048361\n37356|102046651\n37358|102045551\n37375|102042695\n37376|102046331\n37380|102045961\n37383|102046640\n37384|102041154\n37386|102040544\n37387|102046451\n37388|102046194\n37393|102041154\n37394|102041816\n37395|102042715\n37400|102046537\n37403|102048568\n37404|102048568\n37407|102047332\n37412|102041247\n37415|102040564\n37418|102040564\n37421|102040511\n37422|102047877\n37440|102046782\n37463|102049798\n37467|102047898\n37468|102047898\n37471|102047916\n37479|102040942\n37482|102041366\n37506|102042145\n37508|102045251\n37517|102042715\n37528|102044623\n37538|102041247\n37546|102048262\n37559|102041366\n37560|102041765\n37566|102040599\n37568|102049673\n37569|102049673\n37570|102048020\n37574|102042943\n37575|102041944\n37578|102046033\n37582|102046451\n37585|102047912\n37589|102049126\n37590|102047898\n37592|102048290\n37593|102047898\n37604|102049162\n37605|102040544\n37606|102049126\n37609|102042715\n37616|102045717\n37634|102041930\n37635|102047332\n37636|102041930\n37637|102040018\n37647|102041816\n37657|102049878\n37662|102048264\n37663|102041228\n37674|102043132\n37677|102048921\n37680|102047295\n37685|102046452\n37690|102042332\n37691|102049757\n37694|102046451\n37700|102042411\n37710|102048683\n37714|102040265\n37715|102041944\n37718|102048264\n37719|102041816\n37720|102040012\n37726|102045551\n37728|102045961\n37730|102045961\n37732|102040555\n37733|102040555\n37734|102042145\n37739|102045145\n37742|102049626\n37745|102046651\n37748|102040564\n37751|102047062\n37765|102045640\n37766|102047877\n37777|102048616\n37778|102040259\n37780|102045542\n37785|102047295\n37786|102049133\n37792|102044961\n37796|102047281\n37804|102046451\n37815|102045551\n37817|102049126\n37820|102040544\n37821|102045640\n37826|102040840\n37828|102040840\n37829|102040544\n37833|102047912\n37834|102047685\n37835|102040259\n37837|102040840\n37839|102040840\n37840|102040840\n37841|102040840\n37847|102042715\n37848|102040369\n37849|102048175\n37850|102048175\n37858|102047334\n37859|102047685\n37860|102048127\n37861|102048127\n37872|102049626\n37876|102043697\n37880|102040599\n37883|102049863\n37884|102048295\n37886|102045551\n37887|102049126\n37888|102045453\n37896|102042145\n37900|102049545\n37905|102041816\n37908|102042145\n37910|C-107\n37924|102043697\n37926|102043697\n37927|102045872\n37930|102047685\n37931|102043697\n37940|102049260\n37947|102040018\n37948|102041087\n37949|102041087\n37950|102041816\n37951|102040074\n37953|102047916\n37958|102048568\n37959|102048568\n37960|102048568\n37965|102042715\n37976|102048545\n37978|102041763\n37979|102042715\n37985|102047877\n37986|102049545\n37987|102041816\n37988|102042411\n37992|102046640\n38006|102040018\n38009|102049626\n38010|102040544\n38012|102048317\n38023|102041247\n38026|102040544\n38028|102046629\n38031|102042715\n38033|102041513\n38040|102042255\n38044|102044319\n38045|102041216\n38049|102041763\n38050|102041763\n38069|102043661\n38071|102043661\n38072|102043661\n38073|102043661\n38074|102043661\n38079|102048271\n38081|102043261\n38101|102043261\n38114|102046452\n38116|102045554\n38118|102049545\n38123|102041944\n38129|102046489\n38131|102047685\n38132|102041567\n38133|102047685\n38144|102047877\n38149|102042290\n38159|102047912\n38161|102042715\n38164|102048034\n38166|102045551\n38170|102045551\n38174|102049626\n38176|102041682\n38187|102046782\n38189|102042715\n38192|102048146\n38197|102048268\n38198|102046331\n38201|102048280\n38207|102046165\n38208|102045453\n38209|102041763\n38235|102047061\n38236|102049714\n38237|102041765\n38244|C-107\n38247|102040851\n38252|102042145\n38257|102040963\n38265|102042836\n38283|102047916\n38284|102047916\n38285|102047916\n38286|102048921\n38287|102048921\n38295|102049126\n38296|102044481\n38297|102044481\n38300|102044481\n38302|102044481\n38303|102044481\n38305|102044481\n38306|102044481\n38319|102042145\n38321|102045551\n38329|102042145\n38336|102046421\n38338|102049094\n38344|102044222\n38346|102048791\n38347|102049897\n38353|102042145\n38357|102046421\n38359|102041513\n38360|102041513\n38364|102042715\n38366|102048295\n38367|102048095\n38368|102048295\n38378|102040582\n38379|102040582\n38385|102047685\n38386|102047685\n38393|102049094\n38395|102042728\n38397|102047985\n38403|102049179\n38407|102048095\n38417|102046874\n38418|102046874\n38426|102045076\n38427|102045076\n38434|102041816\n38436|102045551\n38437|102046165\n38445|102044474\n38452|102049714\n38459|102046170\n38473|102043537\n38477|102040074\n38478|102040544\n38484|102047877\n38487|102049545\n38491|102045542\n38492|C-107\n38493|102042145\n38494|102040279\n38495|102040555\n38496|102042145\n38511|102042847\n38512|C-107\n38520|102049545\n38522|102042486\n38523|102042486\n38525|102042486\n38527|102042486\n38528|102042486\n38529|102042486\n38531|102042486\n38532|102042486\n38533|102042486\n38534|102042486\n38536|102042486\n38537|102042486\n38538|102042486\n38539|C-107\n38540|102042486\n38541|102042486\n38550|102042255\n38561|102045542\n38563|C-107\n38582|102045295\n38587|C-107\n38596|102045076\n38597|C-107\n38605|102049346\n38610|102045750\n38622|102049434\n38625|C-107\n38628|C-107\n38629|102047397\n38630|102042715\n38631|102043224\n38632|102049626\n38644|C-107\n38647|C-107\n38653|102042255\n38655|C-107\n38656|C-107\n38657|C-107\n38658|102047985\n38659|102045542\n38670|102044552\n38674|C-107\n38675|C-107\n38679|102048921\n38680|102042875\n38685|102048244\n38691|102048278\n38698|102042728\n38702|102044117\n38711|102048127\n38712|102048127\n38713|102048127\n38714|102048872\n38720|102042145\n38730|C-107\n38731|102049126\n38732|102042145\n38736|C-107\n38740|102049545\n38743|C-107\n38754|102049162\n38761|102046261\n38766|102047061\n38768|102047564\n38769|102041731\n38771|C-107\n38782|102047985\n38785|C-107\n38788|102042089\n38791|102049545\n38810|C-107\n38811|C-107\n38812|102048278\n38813|102041331\n38815|102041731\n38816|102041731\n38818|102041731\n38821|102040599\n38823|102043537\n38827|102048135\n38828|102048469\n38831|102041112\n38832|C-107\n38834|102048469\n38837|102049434\n38839|102040775\n38841|102041516\n38843|C-107\n38845|102042089\n38846|C-107\n38849|102047877\n38851|102041586\n38853|102047564\n38855|102041228\n38863|102045281\n38867|102044993\n38872|C-107\n38876|C-107\n38877|C-107\n38878|102040942\n38879|102047916\n38883|C-107\n38884|C-107\n38885|102045551\n38887|102048175\n38888|102040679\n38890|C-107\n38891|102048553\n38896|102048553\n38903|C-107\n38910|C-107\n38912|102045551\n38919|102042290\n38921|102043798\n38924|102048568\n38928|C-107\n38929|102044136\n38930|C-107\n38937|C-107\n38939|102049418\n38942|C-107\n38944|C-107\n38952|C-107\n38958|C-107\n38959|C-107\n38969|102048791\n38971|102049434\n38976|102048534\n38979|C-107\n38981|102047916\n38982|102047752\n38983|102048921\n38985|102048921\n38992|102049413\n38998|C-107\n39007|102041816\n39010|102041816\n39020|102041763\n39021|102041763\n39022|102041763\n39026|102041763\n39030|102041453\n39031|102041453\n39034|C-107\n39039|C-107\n39043|102048529\n39044|102040635\n39048|102045542\n39049|102040018\n39050|C-107\n39053|102044481\n39054|102048095\n39056|102044481\n39059|C-107\n39065|102049413\n39066|C-107\n39068|102048295\n39070|102048295\n39071|102041586\n39072|C-107\n39073|102046421\n39074|102048278\n39076|102042233\n39079|102041675\n39086|102046421\n39087|102046331\n39088|C-107\n39089|102046421\n39091|102049338\n39092|102048921\n39093|102044481\n39095|102044481\n39097|102046651\n39098|102041131\n39101|102041131\n39102|C-107\n39103|102042089\n39104|102049434\n39105|102049434\n39109|102046170\n39111|102041535\n39114|102048791\n39115|C-107\n39117|102041763\n39118|102040018\n39128|102044481\n39129|102049418\n39130|102044474\n39132|C-107\n39136|102044398\n39140|102042332\n39141|102042411\n39147|C-107\n39148|102046470\n39150|C-107\n39154|102046322\n39155|C-107\n39157|102040018\n39158|102045067\n39159|102041763\n39162|C-107\n39163|102045924\n39165|102040714\n39167|102044213\n39170|102048188\n39173|102046651\n39181|102040018\n39182|C-107\n39184|102042125\n39187|102045717\n39189|102042186\n39190|102044136\n39191|102044474\n39195|102045194\n39197|C-107\n39199|C-107\n39200|102040074\n39201|102046421\n39206|102042868\n39208|C-107\n39209|C-107\n39210|102048921\n39211|C-107\n39214|102047340\n39215|102049757\n39217|C-107\n39220|102044769\n39221|102046871\n39225|102046732\n39230|102040411\n39231|102047397\n39232|102042145\n39236|102041944\n39237|102046290\n39244|102048568\n39247|102049470\n39250|102040369\n39256|102045717\n39258|102049545\n39265|102041228\n39271|102049418\n39278|102044520\n39279|102044136\n39287|102040858\n39293|102042896\n39303|C-107\n39307|C-107\n39315|102049641\n39318|102046229\n39323|102043967\n39324|C-107\n39329|102045542\n39330|102045542\n39331|C-107\n39344|102044117\n39347|102047252\n39358|102045295\n39359|C-107\n39360|102049470\n39364|102040411\n39366|102040411\n39371|102042162\n39388|102042145\n39393|102041779\n39396|102045551\n39399|102040038\n39405|C-107\n39413|102042517\n39419|102048921\n39426|102047985\n39429|102046144\n39433|102046331\n39438|102048921\n39441|102045145\n39446|102048290\n39449|102047715\n39450|102049126\n39451|102047252\n39452|C-107\n39462|102049470\n39464|102048620\n39465|102047397\n39472|102041087\n39474|102047636\n39475|102046331\n39479|102042321\n39486|102048921\n39487|102042636\n39489|C-107\n39491|102045957\n39493|102049418\n39499|102044719\n39502|102045273\n39503|102047916\n39509|102040081\n39512|C-107\n39516|102047636\n39517|102042249\n39521|102042156\n39528|102045750\n39531|102049673\n39532|102049517\n39533|102042125\n39534|102049673\n39537|102040554\n39544|102045750\n39545|102049626\n39546|102049162\n39547|C-107\n39549|C-107\n39550|102042411\n39551|102046224\n39553|102047252\n39554|102049126\n39556|102046819\n39557|C-107\n39558|C-107\n39559|102040259\n39562|102049347\n39563|102041763\n39564|C-107\n39565|C-107\n39567|102041131\n39568|102047078\n39574|102049517\n39575|102042127\n39576|102045995\n39579|102040054\n39580|102044117\n39584|102048294\n39585|102043224\n39586|102049126\n39587|102040946\n39590|C-107\n39591|C-107"
};
var FIXLETTER = { D: 'deliver', P: 'press', C: 'cut', O: 'cover', R: 'print', F: 'film', M: 'mold', E: 'receive', S: 'send', G: 'design' };
function importFixMaps() {
  var out = { plans: {}, dates: {}, cust: {} };
  String(IMPORT_FIX2.plans || '').split('\n').forEach(function (r) {
    if (!r) return;
    var p = r.split('|');
    (out.plans[p[0]] = out.plans[p[0]] || []).push({ qty: p[1], plan: String(p[2] || '') });
  });
  String(IMPORT_FIX2.dates || '').split('\n').forEach(function (r) { if (!r) return; var p = r.split('|'); out.dates[p[0]] = p[1]; });
  String(IMPORT_FIX2.cust || '').split('\n').forEach(function (r) { if (!r) return; var p = r.split('|'); out.cust[p[0]] = p[1]; });
  return out;
}
function migrate(d) {
  if (!d.settings) d.settings = {};
  if (d.settings.itemsVersion !== ITEMS_VERSION) {
    refreshItems(d);
    d.settings.itemsVersion = ITEMS_VERSION;
  }
  if ((d.settings.plansVersion || 0) < 3) {
    (d.items || []).forEach(function (it) {
      var pl0 = ITEM_PLANS[String(it.code)];
      var pl = (pl0 && pl0.length) ? pl0 : EMPTY_PLAN_ITEMS[String(it.code)];
      if (pl && pl.length) {
        it.plan = pl.slice().sort(function (a, b) {
          return (STAGE[a] ? STAGE[a].order : 99) - (STAGE[b] ? STAGE[b].order : 99);
        });
      }
    });
    d.settings.plansVersion = 3;
  }
  if ((d.settings.importFix || 0) < 1) {
    var custByCode = {};
    (d.customers || []).forEach(function (c) {
      var k = String(c.code || '').replace('C-', '');
      if (k) custByCode[k] = c.id;
    });
    function linkCustCode(raw) {
      var r = String(raw || '').replace(/[^0-9]/g, '');
      if (!r) return '';
      var cands = [r, r.replace(/^0+/, '')];
      if (r.length > 9) { cands.push(r.slice(0, 9)); cands.push(r.slice(-9)); }
      for (var i = 0; i < cands.length; i++) if (custByCode[cands[i]]) return custByCode[cands[i]];
      return '';
    }
    var codeRe = /كود العميل القديم:\s*([0-9]+)/;
    (d.orders || []).forEach(function (o) {
      if (String(o.id || '').indexOf('o-imp-') !== 0) return;
      if (!o.lines || !o.lines.length) o.noLines = true; else delete o.noLines;
      if (!o.customerId && o.note) {
        var m2 = codeRe.exec(o.note);
        if (m2) {
          var cid2 = linkCustCode(m2[1]);
          if (cid2) o.customerId = cid2;
        }
      }
    });
    d.settings.importFix = 1;
  }
  /* قاعدة: الاستيراد مابيعلّمش سطر إنه خلص. الحالة بتتحسب من المراحل المتعلّمة بس.
     أي سطر جاي من استيراد وعليه done من غير شغل حقيقي بيترجع لآخر مرحلة متعلمة. */
  (d.orders || []).forEach(function (o) {
    if (!o.lines) o.lines = [];
    if (!o.events) o.events = [];
    (o.lines || []).forEach(function (l) {
      if (l.code === undefined) l.code = '';
      if (l.itemName === undefined) l.itemName = '';
      if (l.oldCode === undefined) l.oldCode = '';
      if (!l.plan) l.plan = [];
      if (!l.doneStages) l.doneStages = [];
    });
  });
  (d.customers || []).forEach(function (c) {
    if (c.code === undefined) c.code = '';
    if (c.name === undefined) c.name = '';
    if (c.phone === undefined) c.phone = '';
    if (c.mobile === undefined) c.mobile = '';
    if (c.note === undefined) c.note = '';
  });
  (d.items || []).forEach(function (it) {
    if (it.code === undefined) it.code = '';
    if (it.name === undefined) it.name = '';
    if (it.sym === undefined) it.sym = '';
    if (!it.plan) it.plan = [];
  });
  if (!d.settings.stageTruth) {
    (d.orders || []).forEach(function (o) {
      (o.lines || []).forEach(function (l) {
        if (!l.plan || !l.plan.length) return;
        var open = l.plan.filter(function (k) { return !OPTIONAL_STAGES[k] && (l.doneStages || []).indexOf(k) < 0; });
        var realWork = (l.history || []).some(function (h) { return h && h.at > 1000 && String(h.by || '') !== 'استيراد'; });
        if (l.done && !realWork && open.length) l.done = false;
        if (!l.done && !open.length && (l.doneStages || []).length) l.done = true;
      });
    });
    d.settings.stageTruth = 1;
  }
  if (!d.notifications) d.notifications = [];
  if (!d.departments) d.departments = DEPARTMENTS;
  if (!d.settings.stuckHours) d.settings.stuckHours = {};
  if (!d.settings.sync) d.settings.sync = { url: '', key: '' };
  if (!d.settings.stageOwner) d.settings.stageOwner = {};
  (d.customers || []).forEach(function (c) { if (c.mobile === undefined) c.mobile = ''; });
  if (!d.documents) d.documents = [];
  if (!d.waiting) d.waiting = [];
  if (!d.cash) d.cash = [];
  ['suppliers', 'drivers', 'countries', 'govs', 'groups', 'subgroups'].forEach(function (k) { if (!d[k]) d[k] = []; });
  if (!d.itemTypes) d.itemTypes = [];
  if (!d.countries.length) d.countries.push({ id: 'k-eg', name: 'مصر' });
  var symSeen = {};
  d.itemTypes.forEach(function (t) { if (t && t.code) symSeen[String(t.code)] = 1; });
  (d.items || []).forEach(function (it) {
    var sy = String(it.sym || '').trim();
    if (sy && !symSeen[sy]) { symSeen[sy] = 1; d.itemTypes.push({ id: 'it-' + sy, code: sy, name: '' }); }
  });
  if (!d.settings.nextWait) d.settings.nextWait = 1;
  if (!d.settings.nextDoc) d.settings.nextDoc = 4001;
  (function () {
    var so = d.settings.stageOwner, vals = Object.keys(so).map(function (k) { return so[k]; });
    if (vals.length && vals.every(function (v) { return v === 'ShroukTamer'; })) d.settings.stageOwner = {};
  })();
  if (!d.settings.nextItemSerial) d.settings.nextItemSerial = 25420;
  (d.team || []).forEach(function (u) {
    if (!u.pin) u.pin = (u.role === 'manager' ? '1234' : '1111');
    if (u.pinSet === undefined) u.pinSet = false;
    if (u.role === 'operator') u.role = 'print';
    if (['manager', 'designer', 'print'].indexOf(u.role) < 0) u.role = 'designer';
  });
  if (d.settings.sessionId && !(d.team || []).filter(function (u) { return u.id === d.settings.sessionId; })[0]) {
    d.settings.sessionId = '';
  }
  d.orders.forEach(function (o) {
    if (!o.events) o.events = [];
    if (!o.pub) o.pub = pubTok();
    (o.lines || []).forEach(function (l) {
      if (!l.reprints) l.reprints = [];
      if (!l.versions) l.versions = [];
      l.plan = (l.plan || []).map(function (k) { return k === 'internal' ? 'zankat' : k; })
        .filter(function (k, i, a) { return a.indexOf(k) === i; });
      (l.history || []).forEach(function (h) { if (h.stage === 'internal') h.stage = 'zankat'; });
      if (!l.doneStages) l.doneStages = (l.plan || []).slice(0, Math.max(0, Math.min(l.stageIdx || 0, (l.plan || []).length)));
      l.doneStages = (l.doneStages || []).map(function (k) { return k === 'internal' ? 'zankat' : k; })
        .filter(function (k, i, a) { return a.indexOf(k) === i; });
      if (d.settings.plansVersion >= 3) {
        var it2 = (d.items || []).filter(function (x) { return x.id === l.itemId || String(x.code) === String(l.itemCode); })[0];
        if (it2 && it2.plan && it2.plan.length) {
          l.plan = it2.plan.slice();
          l.doneStages = (l.doneStages || []).filter(function (k) { return l.plan.indexOf(k) >= 0; });
        }
      }
      syncStageIdx(l);
    });
  });
  if ((d.settings.importFix || 0) === 2) {
    var m4 = importFixMaps();
    var codeSet2 = {};
    (d.customers || []).forEach(function (c) { var k = String(c.code || '').replace('C-', ''); if (k) codeSet2[k] = c.id; });
    (d.orders || []).forEach(function (o) {
      if (String(o.id || '').indexOf('o-imp-') !== 0 || o.customerId) return;
      var cc2 = String(m4.cust[String(o.no)] || '').replace(/^C-/, '').trim();
      if (cc2 && codeSet2[cc2]) o.customerId = codeSet2[cc2];
    });
    d.settings.importFix = 3;
  }
  if ((d.settings.importFix || 0) < 2) {
    var m3 = importFixMaps();
    var codeSet = {};
    (d.customers || []).forEach(function (c) { var k = String(c.code || '').replace('C-', ''); if (k) codeSet[k] = c.id; });
    (d.orders || []).forEach(function (o) {
      if (String(o.id || '').indexOf('o-imp-') !== 0) return;
      var no = String(o.no);
      var dt = m3.dates[no];
      if (dt) { o.date = dt; var ms3 = dateMs(dt); if (ms3) o.createdAt = ms3; }
      var cc = String(m3.cust[no] || '').replace(/^C-/, '').trim();
      if (cc && codeSet[cc] && !o.customerId) o.customerId = codeSet[cc];
      var rows = m3.plans[no] || [];
      if (!rows.length) return;
      (o.lines || []).forEach(function (l, li) {
        var row = rows.length === 1 ? rows[0] : rows[li];
        if (!row) return;
        var keys = [];
        String(row.plan || '').split('').forEach(function (ch) { var k = FIXLETTER[ch]; if (k) keys.push(k); });
        keys = keys.filter(function (k, i, a) { return a.indexOf(k) === i; })
          .sort(function (a, b) { return (STAGE[a] ? STAGE[a].order : 99) - (STAGE[b] ? STAGE[b].order : 99); });
        if (!keys.length) return;
        l.plan = keys;
        l.doneStages = [];
        l.stageIdx = 0;
        l.done = false;
        l.history = (l.history || []).filter(function (h) { return h.by !== 'استيراد'; });
      });
    });
    d.settings.importFix = 2;
  }
  /* السطور المستوردة من الميزان بتيجي من غير history/versions — من غيرهم تسجيل المرحلة كان بيرمي خطأ */
  (d.orders || []).forEach(function (o) {
    (o.lines || []).forEach(function (l) {
      if (!l.history) l.history = [];
      if (!l.versions) l.versions = [];
    });
  });
  return d;
}
/* كاش الداتا: localStorage بيقف عند 5 ميجا والملف كبر، فبنحتفظ بنسخة في IndexedDB كمان. */
var IDB_NAME = 'alfady', IDB_STORE = 'kv', idbOk = null, lastPullAt = 0;
function idbOpen(cb) {
  if (idbOk === false || !window.indexedDB) { cb(null); return; }
  var req;
  try { req = indexedDB.open(IDB_NAME, 1); } catch (e) { idbOk = false; cb(null); return; }
  req.onupgradeneeded = function () { try { req.result.createObjectStore(IDB_STORE); } catch (e) {} };
  req.onsuccess = function () { idbOk = true; cb(req.result); };
  req.onerror = function () { idbOk = false; cb(null); };
}
function idbSet(key, val) {
  idbOpen(function (d) {
    if (!d) return;
    try { var tx = d.transaction(IDB_STORE, 'readwrite'); tx.objectStore(IDB_STORE).put(val, key); } catch (e) {}
  });
}
function idbGet(key, cb) {
  idbOpen(function (d) {
    if (!d) { cb(null); return; }
    try {
      var rq = d.transaction(IDB_STORE, 'readonly').objectStore(IDB_STORE).get(key);
      rq.onsuccess = function () { cb(rq.result || null); };
      rq.onerror = function () { cb(null); };
    } catch (e) { cb(null); }
  });
}
function load() {
  var raw = null;
  try { raw = localStorage.getItem(KEY); } catch (e) { raw = null; }
  if (raw) { try { db = JSON.parse(raw); } catch (e) { db = null; } }
  if (!db || !db.orders) db = seed();
  migrate(db);
  return db;
}
function saveLocal() {
  try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { idbSet('db', db); }
  idbSet('db', db);
  idbSet('dbAt', Date.now());
}
function save() {
  if (!dataReady) { try { toast('لسه بيحمّل بيانات المصنع — استنى لحظة'); } catch (e0) {} return; }
  saveLocal();
  if (auth.token) { clearTimeout(pushTimer); pushTimer = setTimeout(pushNow, 700); }
}
function resetAll() {
  db = seed(); save();
  try { localStorage.removeItem(DRAFT_KEY); } catch (e) {}
  go('#/home'); toast('تم إرجاع البيانات التجريبية');
}

/* ------------------------------- استعلامات ------------------------------- */
var custNames = {};
function cust(id) {
  var c = byId(db.customers, id);
  if (c) return c;
  return { name: custNames[id] || '—', code: '', phone: '' };
}
function buildCustNames(raw) {
  custNames = {};
  ((raw && raw.orders) || []).forEach(function (o) { if (o && o.customerId && o.__cust) custNames[o.customerId] = o.__cust; });
}
function itemById(id) { return byId(db.items, id); }
function itemByCode(code) { for (var i = 0; i < db.items.length; i++) if (String(db.items[i].code) === String(code)) return db.items[i]; return null; }
function reprintCount(l) { return (l.reprints || []).length; }
var currentFormCustomerId = '';
function formCustomerId() {
  var el = document.getElementById('d-customer');
  if (el) { var c = findCustomer(el.value); return c ? c.id : ''; }
  return currentFormCustomerId;
}
function jobType(id) { return byId(db.jobTypes, id); }
function deptName(code) { for (var i = 0; i < db.departments.length; i++) if (db.departments[i].code === code) return db.departments[i].name; return ''; }
function orderLines() {
  var out = [];
  db.orders.forEach(function (o) { (o.lines || []).forEach(function (l) { out.push({ order: o, line: l }); }); });
  return out;
}
function orderTotal(o) {
  if (o && o.totalOverride !== undefined && o.totalOverride !== null && o.totalOverride !== '') return num(o.totalOverride);
  var t = 0;
  (o.lines || []).forEach(function (l) { if (l.price == null) return; t += num(l.qty) * num(l.price); });
  return t;
}
function hasTotal(o) {
  if (o && o.totalOverride !== undefined && o.totalOverride !== null && o.totalOverride !== '') return true;
  return (o.lines || []).some(function (l) { return l.price != null; });
}
function unpricedCount(o) { var n = 0; (o.lines || []).forEach(function (l) { if (l.price == null) n++; }); return n; }
function lineTotal(l) { return l.price == null ? null : num(l.qty) * num(l.price); }
/* سعر السطر للعرض: لو السطر ملوش سعر مخزّن وبنعرف إجمالي الطلبية ومالهاش غير سطر واحد،
   بنقسم الإجمالي على الكمية. غير كده منخترعش حاجة. */
function lineShow(o, l) {
  if (l.price != null) return { p: num(l.price), t: num(l.qty) * num(l.price), derived: false };
  var q = num(l.qty);
  if (hasTotal(o) && (o.lines || []).length === 1 && q > 0) {
    var tot = orderTotal(o);
    return { p: Math.round((tot / q) * 100) / 100, t: tot, derived: true };
  }
  return { p: null, t: null, derived: false };
}
function openLines() { return orderLines().filter(function (x) { return !x.line.done && !x.order.stopped; }); }
/* السطر اللي جاي من الميزان من غير طابور (pending) مش «واقف» على أي مرحلة —
   عشان كده مابيدخلش في عدّادات المراحل ولا في الطوابير. */
function lineHasQueue(x) {
  var l = x.line;
  if (l.ns) return false;   /* لسه ما بدأتش — مش في أي طابور ومش في عدّاد */
  if (l.curStages !== undefined) return (l.curStages || []).length > 0;
  if (l.pending !== undefined) return (l.pending || []).length > 0;
  return String((x.order && x.order.id) || '').indexOf('o-imp-') !== 0;
}
function openLinesQueued() { return openLinesView().filter(lineHasQueue); }
/* سطور الميزان اللي لسه ما بدأتش (ns) — بره كل الطوابير والعدّادات */
function nsLines() { return openLines().filter(function (x) { return !!x.line.ns && matchesView(x.line); }); }
function nsCount() { return nsLines().length; }
/* كل سطر شايل مجموعة مراحل من خطة الصنف، وكل مرحلة تتعلّم لما تخلص.
   مفيش ترتيب إلزامي: أي مرحلة تتسجل في أي وقت، واللي بعدها = أول مرحلة لسه متعلمتش. */
/* مراحل بترجع في الخطة بس مش شرط إنها تتعلّم عشان السطر يخلص */
var OPTIONAL_STAGES = { send: 1, receive: 1, pressplace: 1 };
function lineTicked(l, key) { return (l.doneStages || []).indexOf(key) >= 0; }
function lineStages(l) {
  /* ترتيب المراحل = ترتيب خطة السطر زي ما اتكتبت (مش ترتيب عام) */
  return (l.plan || []).filter(function (k) { return !!STAGE[k]; });
}
function lineOpenStages(l) {
  return lineStages(l).filter(function (k) { return !OPTIONAL_STAGES[k] && !lineTicked(l, k); });
}
/* الشغل جاهز للمرحلة دي لما كل اللي قبلها (الإلزامي) خلص */
function stageReady(l, key) {
  var seq = lineStages(l);
  var at = seq.indexOf(key);
  if (at < 0) return false;
  return seq.slice(0, at).every(function (k) {
    if (OPTIONAL_STAGES[k]) return true;
    return lineTicked(l, k);
  });
}
function syncStageIdx(l) {
  /* سطر جاي من الميزان: الحقيقة هي طابور الميزان نفسه — خلص لما الطابور يفضى */
  if (l.pending !== undefined) {
    var q = linePending(l);
    if (!q.length) { l.stageIdx = (l.plan || []).length; l.done = true; if (!l.doneAt) l.doneAt = Date.now(); return; }
    l.done = false;
    var qi = (l.plan || []).indexOf(q[0]);
    l.stageIdx = qi < 0 ? 0 : qi;
    return;
  }
  var open = lineOpenStages(l);
  if (!open.length) { l.stageIdx = (l.plan || []).length; l.done = true; if (!l.doneAt) l.doneAt = Date.now(); return; }
  l.stageIdx = (l.plan || []).indexOf(open[0]);
  if (l.stageIdx < 0) l.stageIdx = 0;
  l.done = false;
}
function newDoc(kind, order, line, stage) {
  if (!db.documents) db.documents = [];
  var n = num(db.settings.nextDoc) || 4001;
  db.settings.nextDoc = n + 1;
  var rec = {
    no: n, kind: kind || 'stage', at: Date.now(), by: userName(),
    orderId: order ? order.id : '', orderNo: order ? order.no : '',
    lineId: line ? line.id : '', itemName: line ? line.itemName : '',
    serial: line ? line.serial : '', qty: line ? num(line.qty) : 0,
    stage: stage || ''
  };
  db.documents.push(rec);
  if (db.documents.length > 5000) db.documents = db.documents.slice(-5000);
  return rec;
}
function lastDocOf(l) {
  var list = (db.documents || []).filter(function (x) { return x.lineId === l.id; });
  return list.length ? list[list.length - 1] : null;
}
function docsOfOrder(o) {
  return (db.documents || []).filter(function (x) { return x.orderId === o.id; })
    .sort(function (a, b) { return b.no - a.no; });
}
function orderFinished(o) {
  if (!o || !o.lines || !o.lines.length) return false;
  return !!(o.lines && o.lines.length && o.lines.every(function (l) { return l.done; }));
}
/* المرايا: السطر بيقف في كل طابور ظاهر فيه في الميزان في نفس الوقت.
   l.pending = مراحل الميزان اللي السطر لسه فيها. لو مش موجود (بيانات قديمة) بنستنتجها من المتعلم. */
function linePending(l) {
  if (l.pending && l.pending.length !== undefined) {
    /* عضوية الميزان زي ما هي — حتى لو المرحلة مش في خطة الصنف عندنا */
    return l.pending.slice().sort(function (a, b) {
      return (STAGE[a] ? STAGE[a].order : 99) - (STAGE[b] ? STAGE[b].order : 99);
    });
  }
  var o = lineOpenStages(l);
  return o.length ? [o[0]] : [];
}
function linePendingAll(l) { return linePending(l).length > 0; }
function currentStage(l) { if (!l.plan || !l.plan.length) return null; var o = linePending(l); return o.length ? o[0] : null; }
/* المرحلة الحالية زي شاشة الميزان: سطر واحد = مرحلة واحدة. curStage بيتكتب من تصدير شاشات المراحل. */
function lineStageList(l) {
  if (l.curStages !== undefined) return l.curStages || [];
  if (l.pending !== undefined) return linePending(l);
  var c = currentStage(l);
  return c ? [c] : [];
}
function nextStageOf(l) { var o = lineOpenStages(l); return o.length > 1 ? o[1] : null; }
function tickStage(l, key) {
  if (l.ns) { try { delete l.ns; } catch (e0) { l.ns = false; } }   /* بدأ الشغل — خرج من «لسه ما بدأتش» */
  if (!l.doneStages) l.doneStages = [];
  if (l.doneStages.indexOf(key) < 0) l.doneStages.push(key);
  /* الشغل الحقيقي بيشيل المرحلة من طابور الميزان */
  if (l.pending && l.pending.indexOf(key) >= 0) l.pending = l.pending.filter(function (k) { return k !== key; });
  if (l.pending) { if (!l.pending.length) l.done = true; }
  else if (!lineOpenStages(l).length) l.done = true;  /* سطر مستورد ملهوش طابور ميزان */
  syncStageIdx(l);
}
function stageLabel(l) {
  var cur = currentStage(l), nxt = nextStageOf(l);
  return 'دلوقتي: ' + (cur ? stageName(cur) : '—') + ' · اللي بعده: ' + (nxt ? stageName(nxt) : 'إغلاق السطر');
}
function stageCounts() {
  var c = {};
  STAGES.forEach(function (s) { c[s.key] = 0; });
  openLines().filter(lineHasQueue).forEach(function (x) {
    if (!matchesView(x.line)) return;   /* الفلتر: مصمم مختار = سطوره بس */
    var k = currentStage(x.line);
    if (!k) return;
    if (c[k] === undefined) c[k] = 0;
    c[k] += 1;
  });
  return c;
}
function nextOrderNo() { var n = num(db.settings.nextOrder) || 1001; db.settings.nextOrder = n + 1; return n; }
function peekSerial() { return num(db.settings.nextItemSerial) || 25420; }
function nextSerial() {
  var n = num(db.settings.nextItemSerial) || 25420;
  db.settings.nextItemSerial = n + 1;
  return n;
}
function nextCustomerCode() { var n = num(db.settings.nextCustomer) || 101; db.settings.nextCustomer = n + 1; return 'C-' + n; }
function teamEntry(u) {
  if (!u) return null;
  for (var i = 0; i < db.team.length; i++) {
    var x = db.team[i];
    if ((u.id && x.id === u.id) || (u.name && x.name === u.name)) return x;
  }
  return null;
}
function rolesOf(u) {
  var t = teamEntry(u);
  if (t && t.roles && t.roles.length) return t.roles.slice();
  if (u && u.roles && u.roles.length) return u.roles.slice();
  /* دور الحساب في قائمة الفريق أولى من دور مخزّن على الجهاز (ممكن يكون قديم) */
  var one = (t && t.role) || (u && u.role) || '';
  return one ? [one] : [];
}
function roleOf(u) { var r = rolesOf(u); return r.indexOf('manager') >= 0 ? 'manager' : (r[0] || ''); }
function currentAccount() {
  var a = auth.user;
  if (!a) return null;
  var roles = rolesOf(a);
  return { id: a.id, name: a.name, username: a.username,
    role: roles.indexOf('manager') >= 0 ? 'manager' : (roles[0] || a.role || ''),
    roles: roles.length ? roles : (a.role ? [a.role] : []) };
}
function myRole() { var a = currentAccount(); return a ? a.role : ''; }
function isManager() { return myRole() === 'manager'; }
/* الأسعار والكميات: مدير + استقبال بس (زي ما السيرفر بيرفض غيرهم) */
function canPrice() { return isManager() || hasPerm('code'); }
/* المراحل اللي السطر واقف عليها وانت صاحبها (زي stageOwner_ في السيرفر) */
function ownedStages(l) {
  if (!l) return [];
  var cur = lineStageList(l);
  if (!cur.length) { var c = currentStage(l); if (c) cur = [c]; }
  var rs = myPerms(), out = [];
  cur.forEach(function (st) {
    var need = STAGE_ROLE[st];
    if (need && rs.indexOf(need) >= 0 && out.indexOf(st) < 0) out.push(st);
  });
  return out;
}
/* صاحب المرحلة بيسجل كمية مرحلته؛ الاستقبال والمدير بيسجلوا أي مرحلة */
function ownsStage(l) { return canPrice() || ownedStages(l).length > 0; }
/* القايمة النهائية من صاحب الشغل — ثابتة، مش بتتولد من المراحل */
var BASE_ROLES = [
  ['designer', 'مصمم'],
  ['code',     'استقبال + تكويد'],
  ['print',    'طباعة'],
  ['press',    'كبس'],
  ['cut',      'تقطيع'],
  ['cnc',      'سي إن سي / اسطمبات'],
  ['store',    'مخزن'],
  ['deliver',  'تسليم مبيعات'],
  ['manager',  'مدير']
];
/* أدوار قديمة اتشالت من القايمة — بنعرضها باسمها لو حساب لسه عليها */
var LEGACY_ROLES = {
  receive: 'استقبال', offset: 'اوفست', film: 'تصوير افلام', cover: 'تغطية', cashier: 'كاشير',
  send: 'ارسال', zankat: 'زنكات داخليه', pressplace: 'مكان الكبس', mold: 'اسطمبة', design: 'تصميم'
};
/* دور قديم اتدمج في دور جديد — الصلاحية بتفضل شغالة */
var LEGACY_ALIAS = { receive: 'code', mold: 'cnc' };
function roleList() { return BASE_ROLES.map(function (r) { return { key: r[0], name: r[1] }; }); }
function roleKnown(r) { for (var i = 0; i < BASE_ROLES.length; i++) if (BASE_ROLES[i][0] === r) return true; return false; }
function roleLabel(r) {
  for (var i = 0; i < BASE_ROLES.length; i++) if (BASE_ROLES[i][0] === r) return BASE_ROLES[i][1];
  if (LEGACY_ROLES[r]) return LEGACY_ROLES[r];
  return r || 'مصمم';
}
function legacyRolesOf(u) {
  return rolesOf(u).filter(function (r) { return r && !roleKnown(r); });
}
function roleCheckboxes(selected) {
  var cur = (selected || []).map(function (r) { return LEGACY_ALIAS[r] || r; });
  return BASE_ROLES.map(function (r, i) {
    return '<label><input type="checkbox" data-role="' + r[0] + '"' + (cur.indexOf(r[0]) >= 0 ? ' checked' : '') + '>' +
      '<span class="rnum">' + (i + 1) + '</span><span class="rname">' + esc(r[1]) + '</span></label>';
  }).join('');
}
var BOXES = [
  { key: 'receive', perm: 'code',    name: 'استقبال', stage: 'receive' },
  { key: 'print',   perm: 'print',   name: 'طباعة',   stage: 'print' },
  { key: 'deliver', perm: 'deliver', name: 'تسليم',   stage: 'deliver' }
];
function myPerms() {
  var a = currentAccount();
  if (!a) return [];
  var raw = (a.roles && a.roles.length) ? a.roles.slice() : (a.role ? [a.role] : []);
  var out = [];
  raw.forEach(function (r) { if (r && out.indexOf(r) < 0) out.push(r); var al = LEGACY_ALIAS[r]; if (al && out.indexOf(al) < 0) out.push(al); });
  return out;
}
function hasPerm(p) { var ps = myPerms(); return ps.indexOf('manager') >= 0 || ps.indexOf(p) >= 0; }
function myBoxes() { return BOXES.filter(function (b) { return hasPerm(b.perm); }); }
function boxByKey(k) { for (var i = 0; i < BOXES.length; i++) if (BOXES[i].key === k) return BOXES[i]; return null; }
/* --------------------- خريطة الشاشات لكل دور ---------------------
   '*' = كل الأدوار. الشاشات اللي مش مذكورة = المدير بس. */
var SCREEN_ROLES = {
  home: ['*'], order: ['*'], print: ['*'], notifs: ['*'], search: ['*'], status: ['*'],
  new: ['code', 'designer'],
  orders: ['code', 'deliver', 'designer'],
  customers: ['deliver'], customer: ['deliver'], custprint: ['deliver'],
  waiting: ['code', 'deliver'],
  workshop: ['designer', 'print', 'press', 'cut', 'cnc', 'store', 'deliver'],
  stages: [],
  stage: 'STAGE',
  box: 'BOX',
  board: [], reports: [], movement: [], docs: ['print'],
  done: ['deliver'], custdel: ['deliver'], daysum: [], printrep: [], machrep: [], itemrep: [],
  close: [], closeprint: [], types: [], items: [], team: [], settings: [], mizimp: [], dirs: [], dir: [],
  cash: ['deliver'], paid: ['deliver'], printfollow: ['print'],
  treasury: ['*'], expenses: ['*'],   /* TREASURY */
  notstarted: ['code']
};
var STAGE_ROLE = {
  design: 'designer', print: 'print', press: 'press', cut: 'cut',
  cnc: 'cnc', mold: 'cnc', store: 'store', deliver: 'deliver',
  send: 'code', receive: 'code', zankat: 'code'
};
function canSee(name, id) {
  if (name === 'status') return true;
  if (!auth.user) return name === 'home';
  var roles = myPerms();
  if (roles.indexOf('manager') >= 0) return true;
  if (name === 'stage') { var r = STAGE_ROLE[id]; return !!r && roles.indexOf(r) >= 0; }
  if (name === 'box') { var b = boxByKey(id); return !!b && hasPerm(b.perm); }
  var allow = SCREEN_ROLES[name];
  if (allow === 'STAGE') { var r2 = STAGE_ROLE[id]; return !!r2 && roles.indexOf(r2) >= 0; }
  if (allow === 'BOX') { var b2 = boxByKey(id); return !!b2 && hasPerm(b2.perm); }
  if (!allow || !allow.length) return false;
  if (allow.indexOf('*') >= 0) return true;
  for (var i = 0; i < allow.length; i++) if (roles.indexOf(allow[i]) >= 0) return true;
  return false;
}
function stageKeyOfRole(r) {
  var k = { designer: 'design', print: 'print', press: 'press', cut: 'cut', cnc: 'cnc', store: 'store', deliver: 'deliver', code: 'receive' };
  return k[r] || '';
}
function myStageScreens() {
  var roles = myPerms(), out = [];
  roles.forEach(function (r) { var k = stageKeyOfRole(r); if (k && out.indexOf(k) < 0) out.push(k); });
  return out;
}
function hashAllowed(h) {
  var x = String(h || '').replace(/^#\/?/, '').split('/');
  return canSee(x[0] || 'home', x[1] || null);
}
function noAccessHTML() {
  return '<div class="card"><div class="card-body empty">الشاشة دي مش من دورك.<br><a href="#/home">رجوع للرئيسية</a></div></div>';
}
function userName() { var a = currentAccount(); if (a) return a.name; return db.settings.currentUser || '—'; }
function viewAs() {
  var a = currentAccount();
  if (a && a.role === 'designer') return a.name;
  if (a && a.role === 'print') return 'all';
  return db.settings.viewAs || 'all';
}
var DATA_TRUTH = 'البيانات محفوظة على سيرفر جوجل في حساب المحل، ومحمية بتسجيل الدخول. الجهاز بيحتفظ بنسخة يشتغل عليها من غير نت.';
var BUILD_STAMP = 'v2027-01-02-3970';
function loginHTML(err) {
  var busy = !!authBusy;
  return '<div class="login">' +
    '<div class="login-head"><span class="brand-mark">ف</span><div><b>' + esc(db.settings.shop) + '</b>' +
      '<i>تسجيل الدخول</i></div></div>' +
    '<label class="fld"><span>اسم المستخدم</span><input id="lg-user" dir="ltr" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="username" value="' + esc(authForm.user) + '"></label>' +
    '<label class="fld" style="margin-top:10px"><span>كلمة السر</span><input id="lg-pass" type="password" autocomplete="current-password" placeholder="••••••" value="' + esc(authForm.pass) + '"></label>' +
    '<div class="login-pin"><button class="btn primary" data-act="login-go"' + (busy ? ' disabled' : '') + '>' + (busy ? 'بيتم الدخول…' : 'دخول') + '</button></div>' +
    (err ? '<div class="err" style="margin-top:10px;background:#fdecea;border:1px solid #f5c2bd;border-radius:10px;padding:10px">' + esc(err) + '</div>' : '') +
    '<div class="hint" style="margin-top:14px;font-size:12px">لو مش معاك حساب، كلّم مدير المحل يعملك واحد.</div>' +
    '<div class="hint" style="margin-top:6px;font-size:10.5px;color:#b8b1a6">' + BUILD_STAMP + '</div>' +
    '</div>';
}
function myStageKeys() { return myBoxes().map(function (b) { return b.stage; }); }
function lineMine(l) {
  if (isManager()) return true;
  var perms = myPerms();
  if (perms.indexOf('designer') >= 0 && (l.designer || '') === userName()) return true;
  var stages = myStageKeys();
  return stages.length > 0 && !l.done && stages.indexOf(currentStage(l)) >= 0;
}
function viewTag() {
  var v = viewAs();
  return v && v !== 'all' ? ' · بتشوف شغل <b>' + esc(v) + '</b> بس' : '';
}
function matchesView(l) {
  var v = viewAs();
  if (v !== 'all') return (l.designer || '') === v;
  return lineMine(l);
}
function openLinesView() { return openLines().filter(function (x) { return matchesView(x.line); }); }
function designers() { return db.team.filter(function (u) { var r = rolesOf(u); return r.indexOf('designer') >= 0 || r.indexOf('manager') >= 0; }); }
function stuckHours(stageKey) {
  var v = db.settings.stuckHours[stageKey];
  return num(v) > 0 ? num(v) : 24;
}
function tsMs(v) {
  var n = num(v);
  if (!n || n <= 0) return null;
  return n < 1e12 ? n * 1000 : n;      // أرقام قديمة بالثواني تتحول لميلي ثانية
}
function dateMs(s) {
  if (!s) return null;
  var t = Date.parse(String(s).length === 10 ? String(s) + 'T00:00:00' : String(s));
  return isFinite(t) ? t : null;
}
function lineSince(x) {
  var l = x.line;
  var last = (l.history && l.history.length) ? l.history[l.history.length - 1] : null;
  var t = last ? tsMs(last.at) : null;
  if (t) return t;
  t = tsMs(x.order.createdAt);
  if (t) return t;
  return dateMs(x.order.date);
}
function hoursInStage(x) {
  var since = lineSince(x);
  if (since === null) return 0;
  return Math.max(0, (Date.now() - since) / 3600000);
}
function ageText(hrs) {
  if (hrs === null || hrs === undefined || !isFinite(hrs) || hrs < 0) return '';
  if (hrs < 1) return 'دلوقتي';
  if (hrs < 24) return Math.round(hrs) + ' ساعة';
  var d = Math.floor(hrs / 24);
  if (d < 60) return d + ' يوم';
  if (d < 365) return Math.round(d / 30) + ' شهر';
  var y = Math.floor(d / 365), m = Math.round((d % 365) / 30);
  return y + ' سنة' + (m ? ' و' + m + ' شهر' : '');
}
/* لو التاريخ مش معروف بنعرض ولا حاجة بدل رقم غلط */
function stageAge(x) {
  var since = lineSince(x);
  if (since === null) return '';
  return ageText((Date.now() - since) / 3600000);
}
function findCustomer(text) {
  var t = String(text || '').trim();
  if (!t) return null;
  for (var i = 0; i < db.customers.length; i++) {
    var c = db.customers[i];
    if (c.name === t || c.code === t || (c.code + ' — ' + c.name) === t || (c.mobile && c.mobile === t)) return c;
  }
  var low = t.toLowerCase();
  for (var j = 0; j < db.customers.length; j++) {
    var c2 = db.customers[j];
    if (c2.name.toLowerCase().indexOf(low) >= 0 || String(c2.code || '').toLowerCase().indexOf(low) >= 0 ||
        String(c2.phone || '').indexOf(t) >= 0 || String(c2.mobile || '').indexOf(t) >= 0) return c2;
  }
  return null;
}
function findItem(text) {
  var t = String(text || '').trim();
  if (!t) return null;
  for (var i = 0; i < db.items.length; i++) {
    var it = db.items[i];
    if (it.name === t || it.code === t || (it.code + ' — ' + it.name) === t) return it;
  }
  var low = t.toLowerCase();
  for (var j = 0; j < db.items.length; j++) {
    var it2 = db.items[j];
    if (it2.name.toLowerCase().indexOf(low) >= 0 || String(it2.code) === t) return it2;
  }
  return null;
}

/* --------------------------- أسعار العميل -------------------------------- */
function priceRows(customerId) {
  var c = byId(db.customers, customerId);
  return (c && c.prices) ? c.prices : [];
}
function defaultPrice(customerId, itemCode, qty) {
  var rows = priceRows(customerId).filter(function (r) { return String(r.code) === String(itemCode); });
  if (!rows.length) return null;
  rows.sort(function (a, b) { return num(b.minQty) - num(a.minQty); });
  for (var i = 0; i < rows.length; i++) if (num(qty) >= num(rows[i].minQty)) return num(rows[i].price);
  return num(rows[rows.length - 1].price);
}

/* ------------------------------ إشعارات --------------------------------- */
function teamPhone(name) {
  var u = db.team.filter(function (x) { return x.name === name; })[0];
  return u && u.phone ? String(u.phone) : '';
}
function waSendLink(phone, text) {
  var ph = waPhone(phone);
  return ph ? ('https://wa.me/' + ph + '?text=' + encodeURIComponent(text)) : ('https://wa.me/?text=' + encodeURIComponent(text));
}
// the single place a notification leaves the app. provider 'tap' = one-tap WhatsApp link.
function isStaffName(n) {
  if (!n) return false;
  for (var i = 0; i < db.team.length; i++) if (db.team[i].name === n) return true;
  return false;
}
function sendOut(who, text, link) {
  if (!who) return;
  if (!isStaffName(who)) return;   // التنبيهات للموظفين بس — مفيش أي مسار بيوصل لرقم عميل
  var rec = {
    id: uid('n-'), to: who, text: text, link: link || '', at: Date.now(), read: false,
    phone: teamPhone(who), provider: (db.settings.notifyProvider || 'tap')
  };
  db.notifications.unshift(rec);
  if (db.notifications.length > 300) db.notifications.length = 300;
  if (who === userName() && window.Notification && Notification.permission === 'granted') {
    try { new Notification('الفادى برنت', { body: text }); } catch (e) {}
  }
  return rec;
}
function notify(who, text, link) { return sendOut(who, text, link); }
var STAGE_PERM = { receive: 'code', print: 'print', deliver: 'deliver' };
function stageOwnerName(stage) {
  // بس اللي متحدد فعلاً للمرحلة — مفيش اسم افتراضي
  return (db.settings.stageOwner && db.settings.stageOwner[stage]) || '';
}
function deliverOwner() { return stageOwnerName('deliver'); }
function waPrompt(title, entries) {
  entries = (entries || []).filter(function (e) { return e && e.name; });
  if (!entries.length) return;
  var rows = entries.map(function (e) {
    var phone = e.phone || teamPhone(e.name);
    var btn = phone
      ? '<a class="btn primary" href="' + waSendLink(phone, e.text) + '" target="_blank" rel="noopener">واتساب لـ ' + esc(e.name) + '</a>'
      : '<span class="hint">مفيش موبايل لـ ' + esc(e.name) + ' — ضيفه من الحسابات</span>' +
        (isManager() ? '<a class="btn sm" href="#/team">ضيف الموبايل</a>' : '');
    return '<div class="waprompt-row"><div><b>' + esc(e.name) + '</b><i>' + esc(e.text) + '</i></div>' + btn + '</div>';
  }).join('');
  openModal(title, '<div class="waprompt">' + rows + '</div>', '<button class="btn" data-act="modal-close">تمام</button>');
}
function unreadCount() {
  var n = 0;
  db.notifications.forEach(function (x) { if (x.to === userName() && !x.read) n++; });
  return n;
}
function audit(order, text) {
  if (!order) return;
  order.updatedAt = Date.now();
  if (!order.events) order.events = [];
  order.events.push({ at: Date.now(), by: userName(), text: text });
}

/* ------------------------------- واتساب --------------------------------- */
function pubTok() { return Math.random().toString(36).slice(2, 8) + Math.random().toString(36).slice(2, 8); }
function statusURL(o) { return location.origin + location.pathname + '#/status/' + o.id + '/' + (o.pub || ''); }
function waPhone(p) {
  var d = String(p || '').replace(/\D/g, '');
  if (!d) return '';
  if (d.indexOf('20') === 0) return d;
  if (d.charAt(0) === '0') return '20' + d.slice(1);
  return d;
}
function orderURL(o) {
  var base = location.origin + location.pathname;
  return base + '#/order/' + o.id;
}
function slipText(o) {
  var c = cust(o.customerId);
  var total = orderTotal(o), dep = num(o.deposit);
  var lines = o.lines.map(function (l, i) {
    if (l.price == null) return (i + 1) + '. ' + l.itemName + ' — ' + money(l.qty);
    return (i + 1) + '. ' + l.itemName + ' — ' + money(l.qty) + ' × ' + money(l.price) + ' = ' + money(num(l.qty) * num(l.price));
  }).join('\n');
  var ready = o.lines.length && o.lines.every(function (l) { return l.done; });
  return (db.settings.shop + ' — فرع ' + db.settings.branch + '\n' +
    (ready ? 'الشغل جاهز للاستلام ✅\n' : '') +
    'طلبية رقم: ' + o.no + '\nالتاريخ: ' + dmy(o.date) + '\nالعميل: ' + c.name + '\n\n' +
    lines + '\n\nالإجمالي: ' + money(total) + '\nالعربون: ' + money(dep) + '\nالباقي: ' + money(Math.max(0, total - dep)) +
    '\n\nمتابعة الطلبية: ' + statusURL(o));
}
function readyMsg(o, line) {
  var c = cust(o.customerId);
  var total = orderTotal(o), dep = num(o.deposit);
  var rem = Math.max(0, total - dep);
  var allDone = o.lines.length && o.lines.every(function (l) { return l.done; });
  var body;
  if (allDone) {
    body = o.lines.map(function (l, i) { return (i + 1) + '. ' + l.itemName + ' — ' + money(l.qty); }).join('\n');
  } else {
    body = 'جاهز: ' + (line ? line.itemName : '') + '\n' + 'باقي الطلبية شغّالة، وهنبلغك أول ما تخلص.';
  }
  return (db.settings.shop || 'الفادى برنت') + ' — ' + (db.settings.branch || '') + '\n' +
    (allDone ? 'طلبيتك جاهزة للاستلام ✅' : 'جزء من طلبيتك جاهز ✅') + '\n' +
    'طلبية رقم: ' + o.no + '\n' + body + '\n' +
    (rem > 0 ? 'الباقي: ' + money(rem) : 'مدفوعة بالكامل') + '\n' +
    'متابعة الطلبية: ' + statusURL(o);
}
function waLink(o, customText) {
  var c = cust(o.customerId);
  var ph = waPhone(c.phone);
  var text = encodeURIComponent(customText || slipText(o));
  return ph ? ('https://wa.me/' + ph + '?text=' + text) : ('https://wa.me/?text=' + text);
}


/* ------------------------------- المزامنة -------------------------------- */
var pushTimer = null;
var pushErr = '';
/* حماية من حلقة إعادة محاولة: تباطؤ تدريجي + وقف بعد 5 فشل + منع نفس الطلب مرتين */
var pushFails = 0, pushNextAt = 0, lastPushSig = '', lastPushAt = 0, pushStuck = false;
function pushSig(str) { var h = 0; for (var i = 0; i < str.length; i++) { h = (h * 31 + str.charCodeAt(i)) | 0; } return String(h); }
function pushFail(msg) {
  pushFails++;
  pushErr = msg || 'خطأ';
  var wait = Math.min(120000, Math.pow(2, pushFails) * 2000);
  pushNextAt = Date.now() + wait;
  if (pushFails >= 5) pushStuck = true;
  syncNote('تعذر الحفظ — هيعيد تاني بعد ' + Math.round(wait / 1000) + ' ثانية');
  try { render(); } catch (e) {}
}
function pushOk() { pushFails = 0; pushNextAt = 0; pushStuck = false; pushErr = ''; lastPushSig = ''; }
function pushBarHTML() {
  if (!pushFails && !pushStuck) return '';
  return '<div class="stale-bar"><b>مش قادر يحفظ على السيرفر</b>' +
    '<span>' + esc(pushErr || 'خطأ') + (pushStuck ? ' · وقف المحاولة لحد ما تحدّث الصفحة' : ' · بيعيد المحاولة لوحده') + '</span>' +
    '<button class="btn sm" data-act="retry-push">جرّب دلوقتي</button></div>';
}
function syncNote(msg) { var el = document.getElementById('sync-status'); if (el) el.textContent = msg; }
/* قياس زمن الفتح: window.__bootT فيه الميلي ثانية لكل خطوة */
var BOOT_T = { at: Date.now() };
function bootMark(k) { BOOT_T[k] = Date.now() - BOOT_T.at; try { window.__bootT = BOOT_T; } catch (e) {} }
/* هل النسخة اللي على الجهاز كاملة؟ (مش ناقصة) */
function cacheFull() {
  if (!db || !db.orders || !db.orders.length || db._partial || db._custLite || db._isSeed) return false;
  var t = serverTotal();
  return t > 0 ? db.orders.length >= t * 0.9 : true;
}
var FULLAT_KEY = 'alfady.fullAt';
function fullAtGet() { var v = 0; try { v = num(localStorage.getItem(FULLAT_KEY)); } catch (e) { v = 0; } return v; }
function fullAtSet() { try { localStorage.setItem(FULLAT_KEY, String(Date.now())); } catch (e) {} }
/* تحديث الشهور القديمة مرة كل 6 ساعات بدل كل فتحة */
function refreshDue() { var at = fullAtGet(); return !at || (Date.now() - at) > 6 * 3600 * 1000; }
/* ------------------- حارس النسخة القديمة (بعد حادثة 31/12) -------------------
   أي حفظ كامل بيتوقف لو النسخة اللي على الجهاز ناقصة، عشان مايمسحش شهور على السيرفر. */
var STALE_KEY = 'alfady.serverTotal';
function serverTotal() {
  var t = 0;
  try { t = num(localStorage.getItem(STALE_KEY)); } catch (e) { t = 0; }
  if (!t && db) t = num(db.serverTotal);
  return t > 0 ? t : 0;
}
function setServerTotal(n) {
  var t = num(n);
  if (t > 0) { if (db) db.serverTotal = t; try { localStorage.setItem(STALE_KEY, String(t)); } catch (e) {} }
}
function dbOrdersN() { return (db && db.orders) ? db.orders.length : 0; }
/* نسخة ناقصة = أقل من نص اللي على السيرفر، أو تحميل باقي الشهور فشل */
function staleCopy() {
  /* «ناقصة» = تحميل الشهور القديمة فشل بعد المحاولات. مفيش أي مقارنة بعدد الطلبيات
     (الجهاز بيشيل الجديد والمفتوح بس، فمقارنته بالعدد الكلي بتخليه يبان ناقص دايمًا). */
  return !!(db && db._partial && db._partial.failed);
}
/* شريط النسخة الجديدة — إشعار بس، مش بيقفل حاجة */
var newerBuild = '';
function checkUpdate() {
  try {
    fetch('version.json?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.json(); })
      .then(function (j) { if (j && j.v && j.v !== BUILD_STAMP && j.v !== newerBuild) { newerBuild = j.v; render(); } })
      .catch(function () {});
  } catch (e) {}
}
function updateBarHTML() {
  if (!newerBuild) return '';
  return '<div class="upd-bar"><b>فيه نسخة جديدة (' + esc(newerBuild) + ')</b>' +
    '<span>حدّث الصفحة عشان تشتغل على آخر نسخة</span>' +
    '<button class="btn sm" data-act="soft-reload">تحديث</button></div>';
}
/* الحفظ الكامل ممنوع إلا لو النسخة كاملة ومطابقة للسيرفر */
function fullSaveBlocked() {
  /* الحفظ الكامل (نسخة المخزن كلها) ممنوع وهو لسه بيحمّل — مسار الحفظ العادي شغال عادي */
  return !!(db && db._partial);
}
function staleBarHTML() {
  if (!staleCopy()) return '';
  return '<div class="stale-bar"><b>الشهور القديمة لسه بتتحمّل</b>' +
    '<span>شغلك بيسجل عادي — ده تنبيه بس</span>' +
    '<button class="btn sm" data-act="soft-reload">تحديث</button></div>';
}
var syncSnap = null;
var lastPushBytes = 0;
function basePartsOf(d) {
  return JSON.stringify({
    customers: d._custLite ? null : d.customers, items: d.items, team: d.team, settings: d.settings,
    departments: d.departments, jobTypes: d.jobTypes, treasury: d.treasury || null   /* TREASURY */
  });
}
function snapParts() { return basePartsOf(db); }
function adoptServerDb(raw) {
  var beforeFix = (raw && raw.settings) ? (raw.settings.importFix || 0) : 0;
  var lite = !!(raw && raw.lite) || !(raw && raw.customers);
  var hadCust = (db && !db._isSeed && db.customers && db.customers.length) ? db.customers : null;
  buildCustNames(raw);
  var preBase = basePartsOf(raw);
  db = migrate(raw);
  if (lite) {
    if (hadCust) { db.customers = hadCust; }
    else { db.customers = []; db._custLite = 1; }
  }
  lastPullAt = Date.now();
  db.cv = 3;
  /* بنكتب في الكاش بس لما تكون قائمة العملاء معانا، عشان الكاش يفضل كامل */
  if (!db._custLite) { saveLocal(); try { idbSet('db', db); } catch (e0) {} }
  try { idbSet('dbAt', lastPullAt); } catch (e1) {}
  var afterFix = (db.settings && db.settings.importFix) || 0;
  if (afterFix !== beforeFix) {
    /* مرة واحدة بس في الجلسة — قبل كده كان كل سحب بيجدول حفظ كامل تاني */
    if (!window.__fixPushed) {
      window.__fixPushed = 1;
      syncSnap = { base: preBase, orders: {}, notif: {} };
      clearTimeout(pushTimer);
      pushTimer = setTimeout(pushNow, 1800);
    }
  } else {
    snapSet();
  }
  return db;
}
function snapSet() {
  var m = {}, n = {};
  (db.orders || []).forEach(function (o) { m[o.id] = JSON.stringify(o); });
  (db.notifications || []).forEach(function (x) { n[x.id] = 1; });
  syncSnap = { base: snapParts(), orders: m, notif: n };
}
var custLoading = false, custCbs = [];
function loadCustomers(cb) {
  if (!db || !db._custLite) { if (cb) cb(); return; }
  if (cb) custCbs.push(cb);
  if (custLoading) return;
  custLoading = true;
  api('customers.get').then(function (r) {
    custLoading = false;
    if (r && r.ok) {
      db.customers = r.customers || [];
      delete db._custLite;
      delete db._isSeed;
      snapSet();
      saveLocal();
      try { idbSet('db', db); idbSet('dbAt', lastPullAt); } catch (e) {}
    }
    var cbs = custCbs.slice(); custCbs = [];
    cbs.forEach(function (f) { try { f(); } catch (e) {} });
    render();
  }).catch(function () { custLoading = false; });
}
function fullSave() {
  if (fullSaveBlocked()) { syncNote('بيتم تحديث الشهور القديمة…'); return; }
  api('save', { db: db }).then(function (r) {
    if (r && r.ok) { pushErr = ''; snapSet(); syncNote('محفوظ كله · ' + new Date().toLocaleTimeString('ar-EG')); }
    else { pushErr = (r && r.error) || 'خطأ'; syncNote('تعذر الحفظ على السيرفر: ' + pushErr); }
  }).catch(function (e) { pushErr = e.message; syncNote('تعذر الحفظ: ' + e.message); });
}
function pushNow() {
  if (!dataReady) return;
  /* الحفظ العادي (سطر/سطر) شغال حتى لو النسخة ناقصة — لأنه ما بيبعتش حذف وهو ناقص.
     الحاجز على الحفظ الكامل بس (ده اللي كان بيمسح الشهور). */
  if (db && db._isSeed) return;   /* بيانات تجريبية — مش بتترفع على المتجر أبدًا */
  if (!auth.token) return;
  if (!syncSnap) snapSet();
  var baseNow = snapParts();
  if (baseNow !== syncSnap.base) {
    var oldBase = {};
    try { oldBase = JSON.parse(syncSnap.base) || {}; } catch (e) { oldBase = {}; }
    var bpay = { base: {} };
    ['customers', 'items', 'team', 'departments', 'jobTypes', 'treasury'].forEach(function (k) {   /* TREASURY */
      var nowList = db[k] || [], oldList = oldBase[k] || [];
      var oldIx = {};
      oldList.forEach(function (x) { oldIx[x.id] = JSON.stringify(x); });
      var nowIds = {}, ups = [];
      nowList.forEach(function (x) {
        if (!x || !x.id) return;
        nowIds[x.id] = 1;
        if (oldIx[x.id] !== JSON.stringify(x)) ups.push(x);
      });
      var dl = oldList.filter(function (x) { return x && x.id && !nowIds[x.id]; }).map(function (x) { return x.id; });
      if (ups.length || dl.length) bpay.base[k] = { upsert: ups, del: dl };
    });
    if (JSON.stringify(db.settings || {}) !== JSON.stringify(oldBase.settings || {})) bpay.base.settings = db.settings;
    var bbytes = JSON.stringify(bpay).length;
    lastPushBytes = bbytes;
    try { window.__lastBaseBytes = bbytes; } catch (e) {}
    if (!Object.keys(bpay.base).length) {
      syncSnap.base = baseNow;
    } else {
      api('saveBase', bpay).then(function (r) {
        if (r && r.ok) { pushErr = ''; snapSet(); syncNote('محفوظ · ' + bbytes + ' بايت · ' + new Date().toLocaleTimeString('ar-EG')); }
        else { fullSave(); }
      }).catch(function () { fullSave(); });
    }
  }
  var upsert = [], del = [], notif = [], nowIds = {};
  (db.orders || []).forEach(function (o) {
    nowIds[o.id] = 1;
    var j = JSON.stringify(o);
    if (syncSnap.orders[o.id] !== j) upsert.push(o);
  });
  if (!db._partial) Object.keys(syncSnap.orders).forEach(function (id) { if (!nowIds[id]) del.push(id); });
  (db.notifications || []).forEach(function (x) { if (!syncSnap.notif[x.id]) notif.push(x); });
  if (!upsert.length && !del.length && !notif.length) { syncNote('مفيش تغييرات'); return; }
  var payload = { upsert: upsert, del: del, notif: notif };
  var sig = pushSig(JSON.stringify(payload));
  if (pushStuck) { syncNote('الحفظ واقف — اضغط «جرّب دلوقتي»'); return; }
  if (Date.now() < pushNextAt) { syncNote('استنى شوية وبعيد المحاولة…'); return; }
  if (sig === lastPushSig && (Date.now() - lastPushAt) < 30000) { return; }   /* نفس الطلب بالظبط — مش بنبعته تاني */
  lastPushSig = sig; lastPushAt = Date.now();
  var bytes = JSON.stringify(payload).length;
  lastPushBytes = bytes;
  try { window.__lastPushBytes = bytes; } catch (e) {}
  api('saveOrders', payload).then(function (r) {
    if (r && r.ok) {
      pushOk(); snapSet();
      syncNote('محفوظ · ' + bytes + ' بايت · ' + new Date().toLocaleTimeString('ar-EG'));
    } else if (r && r.conflict) {
      /* تعارض إصدار: مفيش فايدة نعيد نفس الطلب — بنسحب نسخة السيرفر ونقول للمستخدم */
      pushStuck = true; pushErr = r.error || 'حد تاني عدّل نفس الطلبية';
      syncNote(pushErr);
      try { toast('حد تاني عدّل نفس الطلبية — اعمل تحديث'); } catch (e2) {}
      try { render(); } catch (e3) {}
    } else { pushFail((r && r.error) || 'خطأ'); }
  }).catch(function (e) { pushFail(e.message); });
}
/* دمج طلبيات جاية من السيرفر جوه القايمة الحالية (تحديث بالمطابقة، وإضافة الجديد) */
function mergeOrders(list) {
  if (!list || !list.length) return 0;
  var ix = {};
  (db.orders || []).forEach(function (o, i) { ix[o.id] = i; });
  var names = {};
  (db.customers || []).forEach(function (c) { if (c && c.id) names[c.id] = c.name || ''; });
  var n = 0;
  list.forEach(function (o) {
    if (!o || !o.id) return;
    if (o.customerId && !o.__cust && names[o.customerId]) o.__cust = names[o.customerId];
    if (ix[o.id] !== undefined) db.orders[ix[o.id]] = o; else { db.orders.push(o); ix[o.id] = db.orders.length - 1; }
    if (syncSnap && syncSnap.orders) syncSnap.orders[o.id] = JSON.stringify(o);
    n++;
  });
  return n;
}
/* باقي الطلبيات القديمة بتتحمّل في الخلفية شهر ورا شهر */
var restLoading = false;
function loadRest(cb, isRefresh) {
  if (!isRefresh && (!db || !db._partial || !auth.token)) { if (cb) cb(); return; }
  if (isRefresh && !auth.token) { if (cb) cb(); return; }
  if (restLoading) return;
  restLoading = true;
  var before = '';
  (function step() {
    api('ordersChunk', { before: before }).then(function (r) {
      if (!r || !r.ok) {
        restLoading = false;
        if (isRefresh) { syncNote('تعذر تحديث الشهور القديمة'); if (cb) cb(); return; }
        if (!db._partial) db._partial = {};
        db._partial.tries = (db._partial.tries || 0) + 1;
        if (db._partial.tries <= 2) {   /* جرّب تاني مرتين قبل ما نقول النسخة قديمة */
          restLoading = false;
          setTimeout(function () { loadRest(cb); }, db._partial.tries * 4000);
          return;
        }
        db._partial.failed = 1;
        render(); if (cb) cb(); return;
      }
      /* في التحديث الدوري: الشهر اللي رجع من السيرفر هو الحقيقة — أي طلبية اتشالت هناك تتشال هنا */
      if (isRefresh && r.ym) {
        var ymR = r.ym;
        db.orders = (db.orders || []).filter(function (o) { return String(o.date || '').slice(0, 7) !== ymR; });
      }
      mergeOrders(r.orders || []);
      if (!isRefresh && db._partial) db._partial.loaded = (db.orders || []).length;
      before = r.ym || '';
      if (r.more && before) { setTimeout(step, 120); return; }
      restLoading = false;
      if (!isRefresh) db._partial = null; else fullAtSet();
      try { saveLocal(); idbSet('db', db); } catch (e) {}
      snapSet();
      bootMark('rest-done');
      render();
      if (cb) cb();
    }).catch(function () {
      restLoading = false;
      if (isRefresh) { syncNote('تعذر تحديث الشهور القديمة'); if (cb) cb(); return; }
      if (!db._partial) db._partial = {};
      db._partial.failed = 1;
      render(); if (cb) cb();
    });
  })();
}
function pullNow(then) {
  if (!auth.token) { if (then) then(); return; }
  api('pullHot', { hot: 1 }).then(function (res) {
    if (res && res.ok && res.db && res.db.orders) {
      adoptServerDb(res.db);
      setServerTotal(res.totalOrders || 0);
      db._partial = { total: res.totalOrders || 0, loaded: (db.orders || []).length };
      if (db._custLite) loadCustomers();
      render();
      loadRest(function () { syncNote('متزامن · ' + new Date().toLocaleTimeString('ar-EG')); });
    } else { syncNote('متزامن · ' + new Date().toLocaleTimeString('ar-EG')); }
    if (then) then();
  }).catch(function (e) { syncNote('تعذر السحب: ' + e.message); if (then) then(); });
}

/* ------------------------------- الهيكل ---------------------------------- */
var NAV = [
  ['#/home', 'الرئيسية', 'home'],
  ['#/new', 'طلبية جديدة', 'new'],
  ['#/orders', 'الطلبيات', 'orders'],
  ['#/stages', 'المراحل', 'stages'],
  ['#/box/receive', 'استقبال', 'receive'],
  ['#/box/print', 'طباعة', 'print'],
  ['#/box/deliver', 'تسليم', 'deliver'],
  ['#/board', 'متابعة الشغل', 'board'],
  ['#/reports', 'التقارير', 'reports'],
  ['#/movement', 'حركة الطلبيات', 'movement'],
  ['#/waiting', 'انتظار عميل', 'waiting'],
  ['#/docs', 'المستندات', 'docs'],
  ['#/close', 'تقفيل اليوم', 'close'],
  ['#/workshop', 'شاشة الورشة', 'workshop'],
  ['#/customers', 'البيانات', 'data']
];
var ICONS = {
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.7 12 3l9 7.7"/><path d="M5.5 9.5V21h13V9.5"/></svg>',
  orders: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>',
  new: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  stages: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 3 8l9 5 9-5-9-5Z"/><path d="M3 13l9 5 9-5"/></svg>',
  box: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8.5 12 4l9 4.5v7L12 20l-9-4.5v-7Z"/><path d="M3 8.5 12 13l9-4.5"/><path d="M12 13v7"/></svg>',
  board: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>'
};
ICONS.stage = ICONS.stages;
var TABS = [
  ['#/home', 'الرئيسية', 'home'],
  ['#/orders', 'الطلبيات', 'orders'],
  ['#/new', 'جديدة', 'new'],
  ['#/stages', 'المراحل', 'stages'],
  ['#/treasury', 'الخزنة', 'treasury']   /* TREASURY */
];
var DATA_TABS = [
  ['#/customers', 'العملاء', 'customers'],
  ['#/items', 'الأصناف', 'items'],
  ['#/types', 'أنواع الشغل', 'types'],
  ['#/team', 'الفريق', 'team'],
  ['#/settings', 'الإعدادات', 'settings']
];

var menuOpen = false;
function menuSheetHTML() {
  var counts = stageCounts();
  var boxes = myBoxes();
  var groups = [];
  var daily = [['#/home', 'الرئيسية', '', 'home']];
  if (isManager()) daily.push(['#/new', 'طلبية جديدة', '', 'new']);
  daily.push(['#/orders', 'الطلبيات', '', 'orders']);
  daily.push(['#/board', 'متابعة الشغل', '', 'board']);
  daily.push(['#/waiting', 'انتظار عميل', waitOpen().length ? String(waitOpen().length) : '', 'waiting']);
  daily.push(['#/cash', 'الخزنة والكاشير', '', 'cash']);
  daily.push(['#/treasury', 'الوردية والمصاريف', '', 'cash']);   /* TREASURY */
  groups.push(['الشغل اليومي', daily]);

  var stages = [];
  if (isManager()) {
    stages.push(['#/stages', 'كل المراحل', '', 'stages']);
    var sc = stageCounts();
    planStages().forEach(function (st) {
      stages.push(['#/stage/' + st.key, 'صندوق ' + st.name, sc[st.key] ? String(sc[st.key]) : '', 'stage-' + st.key]);
    });
  }
  if (!isManager()) {
    myStageScreens().forEach(function (k) { stages.push(['#/stage/' + k, stageName(k), String(stageCounts()[k] || ''), 'stage']); });
  }
  boxes.forEach(function (bx) {
    var n = boxQueue(bx.stage).length;
    stages.push(['#/box/' + bx.key, 'صندوق ' + bx.name, n ? String(n) : '', 'box-' + bx.key]);
  });
  if (isManager()) stages.push(['#/movement', 'حركة الطلبيات', '', 'movement']);
  groups.push(['المراحل', stages]);

  var reports = [];
  if (isManager() || hasPerm('print')) reports.push(['#/docs', 'المستندات', '', 'docs']);
  if (isManager()) {
    reports.push(['#/reports', 'التقارير', '', 'reports']);
    reports.push(['#/close', 'تقفيل اليوم', '', 'close']);
    reports.push(['#/done', 'منفذه (خلص)', '', 'done']);
    reports.push(['#/custdel', 'تسليمات العملاء', '', 'custdel']);
    reports.push(['#/daysum', 'ملخص العمليات', '', 'daysum']);
    reports.push(['#/printrep', 'أوردرات الطباعة', '', 'printrep']);
    reports.push(['#/machrep', 'أوردرات المكن', '', 'machrep']);
    reports.push(['#/itemrep', 'تحليلي الأصناف', '', 'itemrep']);
  }
  groups.push(['التقارير', reports]);

  if (isManager()) {
    groups.push(['الإدارة', [['#/team', 'الفريق والحسابات', '', 'team'], ['#/settings', 'الإعدادات', '', 'settings'], ['#/customers', 'العملاء والأصناف', '', 'data'], ['#/dirs', 'الدلائل', '', 'dirs'], ['#/mizimp', 'استيراد أرقام الميزان', '', 'mizimp']]]);
  }

  var on = route.name;
  var html = groups.map(function (g) {
    var items = g[1].filter(function (it) { return hashAllowed(it[0]); }).map(function (it) {
      var active = it[3] === on || (it[3] === 'orders' && on === 'order') || (it[3] === 'stages' && on === 'stage') ||
        (it[3] === 'box-' + route.id && on === 'box') || (it[3] === 'data' && ['customers', 'items', 'types'].indexOf(on) >= 0);
      return '<a class="menu-item' + (active ? ' on' : '') + '" href="' + it[0] + '">' +
        '<span>' + esc(it[1]) + '</span>' + (it[2] ? '<i class="menu-n">' + it[2] + '</i>' : '') + '</a>';
    }).join('');
    if (!items) return '';
    return '<div class="menu-group"><h3>' + esc(g[0]) + '</h3>' + items + '</div>';
  }).join('');
  return '<div class="menu-back" data-act="menu-close"><div class="menu-sheet">' +
      '<div class="menu-head"><b>القائمة</b><button class="btn sm" data-act="menu-close">إغلاق</button></div>' +
      '<div class="menu-body">' + html + '</div>' +
    '</div></div>';
}
var SIDE_GROUPS = [
  { t: 'الرئيسية', items: [['#/home', 'لوحة التحكم', 'home', ['home']]] },
  { t: 'التصنيع والشغل', items: [
    ['#/stages', 'المراحل', 'stages', ['stages', 'stage', 'box']],
    ['#/workshop', 'شاشة الورشة', 'workshop', ['workshop']],
    ['#/board', 'متابعة الشغل', 'board', ['board']],
    ['#/docs', 'المستندات', 'docs', ['docs', 'doc']]
  ] },
  { t: 'الطلبيات', items: [
    ['#/new', 'طلبية جديدة', 'new', ['new']],
    ['#/orders', 'الطلبيات', 'orders', ['orders', 'order', 'print']],
    ['#/movement', 'حركة الطلبيات', 'movement', ['movement']],
    ['#/waiting', 'انتظار عميل', 'waiting', ['waiting']]
  ] },
  { t: 'البيانات', items: [
    ['#/customers', 'العملاء', 'customers', ['customers', 'customer', 'custprint']],
    ['#/items', 'الأصناف', 'items', ['items']],
    ['#/types', 'أنواع الشغل', 'types', ['types']],
    ['#/dirs', 'الدلائل', 'dirs', ['dirs', 'dir']],
    ['#/team', 'الفريق والحسابات', 'team', ['team']],
    ['#/settings', 'الإعدادات', 'settings', ['settings']]
  ] },
  { t: 'التقارير', items: [
    ['#/reports', 'التقارير', 'reports', ['reports']],
    ['#/done', 'خلصوا', 'done', ['done']],
    ['#/custdel', 'تسليم العملاء', 'custdel', ['custdel']],
    ['#/daysum', 'ملخص اليوم', 'daysum', ['daysum']],
    ['#/printrep', 'تقرير الطباعة', 'printrep', ['printrep']],
    ['#/machrep', 'تقرير المكن', 'machrep', ['machrep']],
    ['#/itemrep', 'تحليل الأصناف', 'itemrep', ['itemrep']],
    ['#/paid', 'سداد الطلبيات', 'cash', ['paid']],
    ['#/printfollow', 'متابعة الطباعة', 'printrep', ['printfollow']]
  ] },
  { t: 'المالية', items: [
    ['#/cash', 'الخزنة والكاشير', 'cash', ['cash']],
    ['#/close', 'تقفيل اليوم', 'close', ['close', 'closeprint']]
  ] },
  { t: 'الإدارة', items: [
    ['#/mizimp', 'استيراد الميزان', 'mizimp', ['mizimp']],
    ['#/audit', 'سجل الحركة', 'audit', ['audit']]
  ] }
];
function sideIcon(k) {
  if (ICONS[k]) return ICONS[k];
  var generic = {
    customers: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9.5" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/></svg>',
    items: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M4 12h16M4 17h10"/></svg>',
    workshop: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18"/><path d="M5 21V9l7-5 7 5v12"/><path d="M9 21v-6h6v6"/></svg>',
    board: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M8 4v16M16 4v16"/></svg>',
    movement: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h4l3 8 4-16 3 8h4"/></svg>',
    waiting: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    types: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h16M4 12h16M4 18h7"/></svg>',
    dirs: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/></svg>',
    team: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.2"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 11a3 3 0 1 0 0-6"/><path d="M17 20a5.5 5.5 0 0 0-2-4.3"/></svg>',
    settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2 2 2 0 1 1-4 0 1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3 15a2 2 0 1 1 0-4 1.7 1.7 0 0 0 1.5-2.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 10 4a2 2 0 1 1 4 0 1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1A1.7 1.7 0 0 0 21 11a2 2 0 1 1 0 4Z"/></svg>',
    reports: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V6a2 2 0 0 1 2-2h9l5 5v11a2 2 0 0 1-2 2Z"/><path d="M8 13h8M8 17h5"/></svg>',
    done: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
    custdel: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7h11v8H3z"/><path d="M14 10h4l3 3v2h-7z"/><circle cx="7" cy="18" r="1.6"/><circle cx="17" cy="18" r="1.6"/></svg>',
    daysum: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/></svg>',
    printrep: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M7 9V3h10v6"/><rect x="4" y="9" width="16" height="7" rx="2"/><path d="M7 16h10v5H7z"/></svg>',
    machrep: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/></svg>',
    itemrep: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19V5M4 19h16"/><rect x="7" y="12" width="3" height="7"/><rect x="12" y="8" width="3" height="11"/><rect x="17" y="14" width="3" height="5"/></svg>',
    cash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="6" width="19" height="12" rx="2.5"/><circle cx="12" cy="12" r="2.6"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M5 3h11l4 4v14H5z"/><path d="M9 13l2 2 4-4"/></svg>',
    mizimp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="M8 11l4 4 4-4"/><path d="M4 19h16"/></svg>',
    audit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/></svg>'
  };
  return generic[k] || generic.items;
}
function sideHTML() {
  var groups = SIDE_GROUPS.map(function (g) {
    var items = g.items.filter(function (it) { return hashAllowed(it[0]); });
    if (!items.length) return '';
    var links = items.map(function (it) {
      var active = it[3].indexOf(route.name) >= 0;
      return '<a href="' + it[0] + '" class="side-link' + (active ? ' on' : '') + '">' +
        '<i class="si">' + sideIcon(it[2]) + '</i><span>' + esc(it[1]) + '</span></a>';
    }).join('');
    return '<div class="side-group"><div class="side-title">' + esc(g.t) + '</div>' + links + '</div>';
  }).join('');
  return '<aside class="side">' +
      '<a class="side-brand" href="#/home"><span class="sb-mark">ف</span>' +
        '<span class="sb-txt"><b>' + esc(db.settings.shop) + '</b><i>فرع ' + esc(db.settings.branch) + '</i></span></a>' +
      '<nav class="side-nav">' + groups + '</nav>' +
      '<div class="side-foot">' + esc(userName()) + '<i>' + esc(myPerms().map(roleLabel).join(' + ') || 'بدون دور') + '</i></div>' +
    '</aside>';
}
function navHTML() {
  var on = route.name;
  var users = '<option value="all"' + (viewAs() === 'all' ? ' selected' : '') + '>كل المصممين</option>' +
    designers().map(function (u) {
      return '<option value="' + esc(u.name) + '"' + (u.name === viewAs() ? ' selected' : '') + '>' + esc(u.name) + '</option>';
    }).join('');
  var un = unreadCount();
  var crumb = sideCrumb();
  return sideHTML() +
    pushBarHTML() +
    staleBarHTML() +
    updateBarHTML() +
    '<header class="topbar">' +
      '<div class="topbar-row">' +
        '<button class="icon-btn menu-btn" data-act="menu-open" aria-label="القائمة" title="القائمة">' +
          '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>' +
        '<div class="crumb">' + crumb + '</div>' +
        '<div class="top-search"><input id="g-search" placeholder="دور برقم الطلبية أو العميل أو الموبايل" autocomplete="off"></div>' +
        '<div class="grow"></div>' +
        '<span class="tb-chip"><b>' + dmy(todayISO()) + '</b></span>' +
        '<span class="tb-chip tb-branch">فرع ' + esc(db.settings.branch) + '</span>' +
        '<span class="tb-status"><i class="dot-ok"></i> متصل</span>' +
        '<a class="icon-btn" href="#/notifs" aria-label="التنبيهات" title="التنبيهات">' +
          '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>' +
          (un ? '<span class="dot">' + un + '</span>' : '') + '</a>' +
        (isManager()
          ? '<label class="user-pick"><select data-act="set-user" aria-label="المصمم">' + users + '</select></label>'
          : '') +
        '<button class="icon-btn" data-act="logout" aria-label="خروج" title="خروج">' +
          '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15 17l5-5-5-5"/><path d="M20 12H9"/><path d="M12 19H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h6"/></svg></button>' +
      '</div>' +
    '</header>' +
    '<nav class="tabbar">' + tabsForMe().map(function (t) {
      var active = t[2] === on || (t[2] === 'orders' && on === 'order') || (t[2] === 'stages' && on === 'stage') ||
        (t[2] === 'box' && on === 'box' && t[0] === '#/box/' + route.id);
      if (t[2] === 'new') {
        if (!isManager()) return '';
        return '<a href="' + t[0] + '" class="tab-add" aria-label="طلبية جديدة"><span>' + ICONS.new + '</span></a>';
      }
      return '<a href="' + t[0] + '" class="' + (active ? 'on' : '') + '">' +
        '<i class="ti">' + (ICONS[t[2]] || sideIcon(t[2])) + '</i><span class="tl">' + t[1] + '</span></a>';
    }).join('') +
    '<button class="tab-more" data-act="menu-open" aria-label="المزيد">' +
      '<i class="ti"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg></i>' +
      '<span class="tl">المزيد</span></button>' +
    '</nav>';
}
function sideCrumb() {
  var names = { home: 'لوحة التحكم', orders: 'الطلبيات', order: 'طلبية', new: 'طلبية جديدة', stages: 'المراحل',
    stage: 'مرحلة', box: 'صندوق', workshop: 'الورشة', board: 'متابعة الشغل', docs: 'المستندات',
    customers: 'العملاء', customer: 'عميل', items: 'الأصناف', types: 'أنواع الشغل', team: 'الفريق',
    settings: 'الإعدادات', reports: 'التقارير', done: 'خلصوا', cash: 'الخزنة', close: 'تقفيل اليوم',
    movement: 'حركة الطلبيات', waiting: 'انتظار عميل', notifs: 'التنبيهات', search: 'بحث',
    mizimp: 'استيراد الميزان', audit: 'سجل الحركة', daysum: 'ملخص اليوم', printrep: 'تقرير الطباعة',
    machrep: 'تقرير المكن', itemrep: 'تحليل الأصناف', custdel: 'تسليم العملاء', dirs: 'الدلائل', dir: 'دليل' };
  var here = names[route.name] || 'الرئيسية';
  if (route.name === 'stage' && route.id) here = stageName(route.id);
  return '<a href="#/home">الرئيسية</a><span class="sep">/</span><b>' + esc(here) + '</b>';
}
function tabsForMe() {
  if (isManager()) return TABS.filter(function (t) { return hashAllowed(t[0]); });
  /* البوتون مينيو تحت بيتولد من دور المستخدم — ترتيب صاحب الشغل */
  var role = myRole(), out = [], seen = {};
  function add(href, label, key) {
    if (!hashAllowed(href)) return;
    if (seen[key + href]) return;
    seen[key + href] = 1;
    out.push([href, label, key]);
  }
  var bx = myBoxes()[0], sk = myStageScreens()[0];
  var stageTab = bx ? ['#/box/' + bx.key, bx.name, 'box'] : (sk ? ['#/stage/' + sk, stageName(sk), 'stage'] : null);
  if (role === 'code') {
    add('#/new', 'طلبية جديدة', 'new');
    add('#/orders', 'الطلبيات', 'orders');
    add('#/waiting', 'انتظار عميل', 'waiting');
  } else if (role === 'designer') {
    add('#/new', 'طلبية جديدة', 'new');
    add('#/orders', 'الطلبيات', 'orders');
    if (stageTab) add(stageTab[0], stageTab[1], stageTab[2]);
  } else {
    if (stageTab) add(stageTab[0], stageTab[1], stageTab[2]);
    add('#/orders', 'الطلبيات', 'orders');
    if (role === 'deliver') add('#/waiting', 'انتظار عميل', 'waiting');
  }
  if (!out.length) add('#/home', 'الرئيسية', 'home');
  add('#/treasury', 'الخزنة', 'treasury');   /* TREASURY: الخزنة لكل الموظفين */
  return out.slice(0, 5);
}
function dataTabsHTML() {
  if (!isManager()) return '';   // شريط البيانات (الأصناف/أنواع الشغل/الفريق/الإعدادات/تصدير) للمدير بس
  return '<div class="subtabs">' + DATA_TABS.map(function (t) {
    return '<a href="' + t[0] + '" class="' + (route.name === t[2] ? 'on' : '') + '">' + t[1] + '</a>';
  }).join('') + '</div>';
}

/* ------------------------------- التوجيه -------------------------------- */
var route = { name: 'home', id: null, sub: null };
function go(hash) { if (location.hash === hash) render(); else location.hash = hash; }
var lastHash = null;
function parseRoute() {
  var curHash = location.hash || '';
  if (lastHash !== null && curHash !== lastHash) menuOpen = false;
  lastHash = curHash;
  var h = (location.hash || '#/home').replace(/^#\/?/, '');
  var parts = h.split('/').map(function (x) { try { return decodeURIComponent(x); } catch (e) { return x; } });
  route = { name: parts[0] || 'home', id: parts[1] || null, sub: parts[2] || null };
  if ((route.name === 'order' || route.name === 'print') && !route.id) route.name = 'orders';
}

var pendingItemOpen = '';
var CUST_ROUTES = ['customers', 'customer', 'custprint', 'new', 'reports', 'search'];
function render() {
  parseRoute();
  if (auth.user && db && db._custLite && CUST_ROUTES.indexOf(route.name) >= 0) {
    loadCustomers();
    document.getElementById('app').innerHTML = navHTML() + '<main class="page"><div class="card"><div class="card-body empty">بيانات العملاء بتتحمّل… لحظة</div></div></main>';
    return;
  }
  var body = '';
  switch (route.name) {
    case 'home': body = viewHome(); break;
    case 'orders': body = viewOrders(); break;
    case 'new': body = viewNewOrder(); break;
    case 'order': body = viewOrder(route.id); break;
    case 'print': body = viewPrint(route.id); break;
    case 'stages': body = viewStages(); break;
    case 'notstarted': body = viewNotStarted(); break;
    case 'stage': body = viewStage(route.id); break;
    case 'board': body = viewBoard(); break;
    case 'reports': body = viewReports(); break;
    case 'notifs': body = viewNotifs(); break;
    case 'search': body = viewSearch(route.id); break;
    case 'types': body = viewTypes(); break;
    case 'customers': body = viewCustomers(); break;
    case 'customer': body = viewCustomer(route.id); break;
    case 'custprint': body = viewCustPrint(route.id); break;
    case 'items': body = viewItems(); break;
    case 'mizimp': body = viewMizImport(); break;
    case 'team': body = viewTeam(); break;
    case 'settings': body = viewSettings(); break;
    case 'treasury': body = viewTreasury(); break;   /* TREASURY */
    case 'expenses': body = viewExpenses(); break;   /* TREASURY */
    case 'close': body = viewClose(); break;
    case 'closeprint': body = viewClosePrint(route.id); break;
    case 'workshop': body = viewWorkshop(); break;
    case 'box': body = viewBox(route.id); break;
    case 'docs': body = viewDocs(); break;
    case 'movement': body = viewMovement(); break;
    case 'doc': body = viewDoc(route.id); break;
    case 'waiting': body = viewWaiting(); break;
    case 'done': if (route.id) doneF.stage = route.id; body = viewDone(); break;
    case 'custdel': body = viewCustDel(); break;
    case 'paid': body = viewPaid(); break;
    case 'printfollow': body = viewPrintFollow(); break;
    case 'daysum': body = viewDaySum(); break;
    case 'printrep': body = viewPrintRep(); break;
    case 'machrep': body = viewMachRep(); break;
    case 'dirs': body = viewDirs(); break;
    case 'dir': body = viewDir(route.id); break;
    case 'cash': body = viewCash(); break;
    case 'itemrep': body = viewItemRep(); break;
    case 'status': body = viewStatus(route.id, route.sub); break;
    default: body = viewHome();
  }
  if (pendingItemOpen && route.name === 'items') {
    var pio = pendingItemOpen; pendingItemOpen = '';
    setTimeout(function () { editItemModal(pio); }, 30);
  }
  if (route.name === 'status') {
    document.getElementById('app').innerHTML = '<main class="page">' + body + '</main>';
    loadStatus(route.id, route.sub);
    return;
  }
  if (auth.user && !canSee(route.name, route.id)) {
    document.getElementById('app').innerHTML = navHTML() + '<main class="page">' + noAccessHTML() + '</main>' + (menuOpen ? menuSheetHTML() : '');
    return;
  }
  if (!auth.user) {
    if (auth.token) {
      document.getElementById('app').innerHTML = '<div class="login"><div class="login-head"><span class="brand-mark">ف</span>' +
        '<div><b>' + esc(db.settings.shop) + '</b><i>بندخل على حسابك…</i></div></div>' +
        '<div class="hint">لحظة واحدة، بنجيب آخر بيانات من السيرفر.</div>' +
        '<button class="btn" style="margin-top:14px;width:100%" data-act="logout">تسجيل الخروج</button></div>';
      return;
    }
    document.getElementById('app').innerHTML = loginHTML(loginErr);
    return;
  }
  if (!dataReady && !cachedView) {
    document.getElementById('app').innerHTML = '<main class="page"><div class="loadgate">' +
      '<div class="spin"></div>' +
      '<b>' + (dataFailed ? 'مش قادر أجيب بيانات المصنع' : 'بيتم تحميل بيانات المصنع…') + '</b>' +
      '<span>' + (dataFailed
        ? 'النت فصل أو السيرفر اتأخر. مفيش حاجة هتتكتب على المتجر لحد ما البيانات توصل.'
        : 'لحظة واحدة، بنجيب آخر نسخة من السيرفر. الشاشة مقفولة عشان مفيش حاجة تتكتب بالغلط.') + '</span>' +
      (dataFailed ? '<button class="btn primary" data-act="retry-pull">إعادة المحاولة</button>' : '') +
      '</div></main>';
    return;
  }
  var printOnly = route.name === 'print';
  var cacheBar = '';
  if (cachedView) {
    cacheBar = dataFailed
      ? '<div class="cachebar bad"><b>مش قادر أجيب آخر نسخة من السيرفر</b><span>دي آخر نسخة محفوظة على الجهاز. الكتابة مقفولة لحد ما النت يرجع.</span><button class="btn" data-act="retry-pull">إعادة المحاولة</button></div>'
      : '<div class="cachebar"><b>بيفتح من آخر نسخة محفوظة</b><span>بيحدّث دلوقتي… الكتابة تفتح أول ما البيانات الجديدة توصل.</span></div>';
  }
  document.getElementById('app').innerHTML = (printOnly ? '' : navHTML()) + '<main class="page">' + cacheBar + body + '</main>' + (menuOpen ? menuSheetHTML() : '');
  if (route.name === 'workshop') startWorkshopTimer();
  if (document.getElementById('q-pricebar')) updatePriceBar();
  document.querySelectorAll('table.tbl').forEach(function (tb) {
    var hs = [].map.call(tb.querySelectorAll('thead th'), function (h) { return (h.textContent || '').trim(); });
    tb.querySelectorAll('tbody tr').forEach(function (tr) {
      [].forEach.call(tr.children, function (td, i) {
        if (!td.getAttribute('data-l')) td.setAttribute('data-l', hs[i] || '');
      });
    });
  });
  window.scrollTo(0, 0);
}
var statusData = {};
function loadStatus(id, tok) {
  var k = id + '|' + tok;
  if (statusData[k]) return;
  statusData[k] = { loading: true };
  fetch(SYNC_URL, {
    method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ action: 'status', id: id, tok: tok })
  }).then(function (r) { return r.json(); })
    .then(function (res) { statusData[k] = res || { ok: false }; if (route.name === 'status') render(); })
    .catch(function () { statusData[k] = { ok: false }; if (route.name === 'status') render(); });
}
function viewStatus(id, tok) {
  var d = statusData[id + '|' + tok];
  if (!d || d.loading) return '<div class="card"><div class="card-body empty">بنجيب حالة الطلبية…</div></div>';
  if (!d.ok || !d.status) return '<div class="card"><div class="card-body empty">الرابط ده مش صالح، أو الطلبية اتشالت.</div></div>';
  var s = d.status;
  var rows = (s.items || []).map(function (it) {
    return '<div class="srow"><span class="srow-name">' + esc(it.name) + ' <i>' + money(it.qty) + '</i></span>' +
      '<span class="badge ' + (it.done ? 'green' : 'teal') + '">' + esc(it.done ? 'خلص' : (it.stage || '')) + '</span></div>';
  }).join('');
  return '<div class="card"><div class="card-body">' +
      '<div class="page-head"><div><h1>طلبية ' + esc(s.no) + '</h1>' +
        '<div class="sub">' + esc(s.shop || '') + ' · ' + dmy(s.date) + '</div></div>' +
        '<div class="grow"></div><span class="badge ' + (s.done ? 'green' : 'teal') + '">' + (s.done ? 'جاهزة' : 'شغّالة') + '</span></div>' +
      (s.due ? '<div class="note">التسليم المتوقع: ' + esc(s.due) + '</div>' : '') +
      '<div class="stage-list">' + (rows || '<div class="empty">مفيش أصناف</div>') + '</div>' +
      '<div class="money-strip" style="margin-top:12px">' +
        '<div><b>' + money(s.total) + '</b><span>الإجمالي</span></div>' +
        '<div><b>' + money(s.deposit) + '</b><span>المدفوع</span></div>' +
        '<div><b>' + money(s.remaining) + '</b><span>الباقي</span></div>' +
      '</div>' +
      '<div class="hint" style="margin-top:10px">الحالة بتتحدّث لوحدها أول ما تفتح الرابط تاني. لو محتاج حاجة كلّم ' + esc(s.shop || 'المحل') + '.</div>' +
    '</div></div>';
}
function val(id) { var el = document.getElementById(id); return el ? String(el.value || '') : ''; }

/* -------------------------------- الرئيسية ------------------------------- */
function viewHome() {
  var open = openLinesView();
  var today = db.orders.filter(function (o) { return o.date === todayISO(); });
  var stopped = db.orders.filter(function (o) { return o.stopped && !isImported(o); });
  var due = owedTotal();
  var counts = stageCounts();
  var boxRows = myBoxes().map(function (bx) {
    var n = boxQueue(bx.stage).length;
    return '<a class="srow boxrow" href="#/box/' + bx.key + '">' +
      '<span class="srow-name">صندوق ' + esc(bx.name) + '</span>' +
      '<span class="srow-n">' + n + '</span>' +
      '<span class="srow-go"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg></span></a>';
  }).join('');
  /* المدير يشوف المراحل الشغالة، وأي دور تاني يشوف مرحلته هو حتى لو فاضية */
  var myStages = (isManager() ? activeStages() : STAGES).filter(function (s) { return canSee('stage', s.key); });
  var stageRows = myStages.map(function (s) {
    var n = counts[s.key] || 0;
    return '<a class="srow' + (n ? '' : ' idle') + '" href="#/stage/' + s.key + '">' +
      '<span class="srow-name">' + esc(s.name) + '</span>' +
      '<span class="srow-n">' + n + '</span>' +
      '<span class="srow-go"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg></span></a>';
  }).join('');
  var recent = db.orders.filter(function (o) { return !isImported(o); }).sort(function (a, b) { return b.no - a.no; }).slice(0, 5);
  var rows = recent.map(function (o) {
    var c = cust(o.customerId);
    var rem = Math.max(0, orderTotal(o) - num(o.deposit));
    return '<a class="orow" href="#/order/' + o.id + '">' +
      '<span class="orow-no">' + o.no + (mizanOf(o) ? '<i class="mz">' + esc(mizanOf(o)) + '</i>' : '') + '</span>' +
      '<span class="orow-main"><b>' + esc(c.name) + '</b>' +
        '<i>' + dmy(o.date) + ' · ' + o.lines.length + ' سطر</i>' + moneyLineHTML(o) + '</span>' +
      '<span class="orow-side">' + orderState(o) + '</span></a>';
  }).join('');

  var kpiToday = today.length;
  var queueTotal = 0;
  /* كل دور يشوف عدّاد مراحله هو بس — المدير يشوف الكل */
  myStages.forEach(function (s) { queueTotal += counts[s.key] || 0; });
  var tIso = todayISO();
  /* طلبيات اتقفلت النهاردة: كل سطورها خلصت وآخر سطر اتقفل النهاردة */
  var kpiDoneToday = 0;
  db.orders.forEach(function (o) {
    var ls = o.lines || [];
    if (!ls.length) return;
    var allDone = ls.every(function (l) { return l.done; });
    if (!allDone) return;
    var last = 0;
    ls.forEach(function (l) { var t = tsMs(l.doneAt) || 0; if (t > last) last = t; });
    if (last && isoLocal(last) === tIso) kpiDoneToday++;
  });
  /* متأخرة: سطور واقفة على نفس المرحلة أكتر من 7 أيام */
  /* متأخرة: سطور عليها سجل مرحلة حقيقي من التطبيق (مش استيراد) وواقفة أكتر من 7 أيام */
  var kpiLate = orderLines().filter(function (x) {
    var l = x.line;
    if (l.done || x.order.stopped) return false;
    if (!lineHasQueue(x)) return false;
    var hist = l.history || [];
    var lastReal = 0;
    hist.forEach(function (h) {
      if (!h || !h.at) return;
      if (String(h.by || '') === 'استيراد') return;
      var t = tsMs(h.at) || 0;
      if (t > lastReal) lastReal = t;
    });
    if (!lastReal) return false;
    return (Date.now() - lastReal) / 3600000 > 168;
  }).length;
  var KPI_ICONS = {
    money: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="6" width="19" height="12" rx="2.5"/><circle cx="12" cy="12" r="2.6"/></svg>',
    orders: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>',
    cash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7h18v10H3z"/><path d="M7 12h.01M12 9.5v5M17 12h.01"/></svg>',
    queue: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8.5 12 4l9 4.5v7L12 20l-9-4.5v-7Z"/><path d="M3 8.5 12 13l9-4.5"/><path d="M12 13v7"/></svg>'
  };
  function kpiCard(icon, title, value, sub, cls) {
    return '<div class="kpi ' + (cls || '') + '">' +
      '<div class="kpi-ic">' + icon + '</div>' +
      '<div class="kpi-body"><div class="kpi-t">' + esc(title) + '</div>' +
        '<div class="kpi-v">' + value + '</div>' +
        '<div class="kpi-s">' + esc(sub) + '</div></div></div>';
  }
  return '' +
    '<div class="hero2">' +
      '<div class="hero2-txt"><h2>أهلاً بيك يا ' + esc(userName().split(' ')[0]) + '</h2>' +
        '<p>' + esc(db.settings.shop) + ' — كل الشغل والفلوس في مكان واحد.</p></div>' +
      (isManager() ? '<a class="btn light" href="#/new">+ طلبية جديدة</a>' : '<a class="btn light" href="#/stages">المراحل</a>') +
    '</div>' +
    '<div class="kpis">' +
      kpiCard(KPI_ICONS.orders, 'طلبيات النهاردة', kpiToday, dmy(todayISO()), 'k-orders') +
      kpiCard(KPI_ICONS.queue, 'الشغل الواقف', queueTotal, 'سطر في كل الصناديق', 'k-queue') +
      kpiCard(KPI_ICONS.cash, 'طلبيات خلصت النهاردة', kpiDoneToday, 'اتقفلت النهاردة', 'k-done') +
      kpiCard(KPI_ICONS.money, 'متأخرة', kpiLate, 'سطر عليه سجل مرحلة من التطبيق وأكتر من 7 أيام', 'k-late') +
    '</div>' +
    (stopped.length ? '<div class="note">فيه ' + stopped.length + ' طلبية موقوفة. <a href="#/orders">شوفها</a></div>' : '') +
    (boxRows ? '<div class="sec"><h2>الصناديق بتاعتك</h2><span class="sec-sub">اضغط على الصندوق تشوف اللي مستني</span></div>' +
      '<div class="stage-list">' + boxRows + '</div>' : '') +
    (myStages.length ? '<div class="sec"><h2>الشغل واقف فين</h2><span class="sec-sub">' + (isManager() ? 'اضغط على مرحلة تشوف طابورها' : 'مرحلتك بس') + '</span></div>' +
      '<div class="stage-list">' + stageRows + '</div>' : '') +
    '<div class="sec"><h2>آخر الطلبيات</h2><a class="sec-link" href="#/orders">الكل</a></div>' +
    '<div class="olist">' + (rows || '<div class="empty">مفيش طلبيات</div>') + '</div>';
}

function orderState(o) {
  var open = 0;
  o.lines.forEach(function (l) { if (!l.done) open++; });
  if (o.stopped) return '<span class="badge red">موقوفة</span>';
  if (!o.lines || !o.lines.length) return '<span class="badge gray">بدون سطور</span>';
  if (!open) return '<span class="badge green">خلصت</span>';
  return (o.rush ? '<span class="badge rush">مستعجل</span> ' : '') + '<span class="badge teal">' + open + ' سطر شغّال</span>';
}

/* -------------------------------- الطلبيات ------------------------------- */
var ordersFilter = { q: '', state: 'all', imp: 'all', mode: 'orders', from: '', to: '', designer: 'all', item: 'all' };
function normNo(x) {
  var t = String(x == null ? '' : x).replace(/[^0-9]/g, '');
  return t.replace(/^0+/, '');
}
function mizanOf(o) { return String((o && o.mizanNo) || '').trim(); }
function isImported(o) { return (String(o.id || '').indexOf('o-imp-') === 0) || o.createdBy === 'استيراد'; }

function mineOnly(o) {
  if (isManager()) {
    var v = viewAs();
    if (v === 'all') return true;
    return (o.lines || []).some(function (l) { return (l.designer || '') === v; });
  }
  return (o.lines || []).some(lineMine);
}
function viewOrdersLines(visible, realN, impN) {
  var rows = [];
  visible.forEach(function (o) {
    var c = cust(o.customerId);
    o.lines.forEach(function (l) {
      rows.push({ o: o, l: l, c: c });
    });
  });
  var shown = rows.slice(0, 300);
  var html = shown.map(function (r) {
    var l = r.l, o = r.o, c = r.c;
    var lt = lineTotal(l);
    return '<tr>' +
      '<td><a class="olink" href="#/order/' + o.id + '">' + o.no + '</a></td>' +
      '<td class="mono">' + dmy(o.date) + '</td>' +
      '<td class="mono">' + esc(String(c.code || '').replace('C-', '')) + '</td>' +
      '<td>' + esc(c.name) + '</td>' +
      '<td class="num mono">' + esc(l.serial || '') + '</td>' +
      '<td class="mono">' + esc(c.phone || '—') + '</td>' +
      '<td class="mono">' + esc(c.mobile || '—') + '</td>' +
      '<td>' + esc(l.itemName) + '</td>' +
      '<td class="num">' + money(l.qty) + '</td>' +
      '<td class="num">' + (lt == null ? '<span class="unpriced">بدون سعر</span>' : money(lt)) + '</td>' +
      '<td>' + esc(l.note || l.desc || '') + '</td>' +
      '<td>' + (o.stopped ? '<span class="badge red">موقوف</span>' : (l.done ? '<span class="badge green">خلص</span>' : '<span class="badge teal">شغّال</span>')) + '</td>' +
      '<td><a class="icon-btn" href="#/print/' + o.id + '" title="طباعة" aria-label="طباعة">' +
        '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9V3h12v6"/><rect x="4" y="9" width="16" height="8" rx="2"/><path d="M7 17h10v4H7z"/></svg></a></td>' +
      '</tr>';
  }).join('');
  return '<div class="page-head"><div><h1>الطلبيات</h1><div class="sub">' +
      (isManager() ? (visible.length + ' طلبية') : (visible.length + ' طلبية فيها شغلك بس')) +
      ' · ' + rows.length + ' سطر</div></div>' +
      '<div class="grow"></div><button class="btn sm" data-act="export-orders">تصدير Excel</button></div>' +
    '<div class="filters">' +
      '<button class="chip" data-act="orders-mode" data-id="orders">طلبيات</button>' +
      '<button class="chip on" data-act="orders-mode" data-id="lines">سطور</button>' +
    '</div>' +
    '<div class="filters">' +
      ['all:الكل', 'open:شغّالة', 'done:خلصت', 'stopped:موقوفة'].map(function (x) {
        var k = x.split(':')[0], t = x.split(':')[1];
        return '<button class="chip ' + (ordersFilter.state === k ? 'on' : '') + '" data-act="orders-filter" data-id="' + k + '">' + t + '</button>';
      }).join('') +
    '</div>' +
    '<div class="searchbox"><input id="orders-q" placeholder="رقم الطلبية أو اسم العميل أو الموبايل" value="' + esc(ordersFilter.q) + '" data-act="orders-search"></div>' +
    '<div class="card"><div class="card-body"><div class="table-wrap"><table class="tbl movetbl" id="orders-lines-tbl">' +
      '<thead><tr><th>الطلبية</th><th>التاريخ</th><th>رقم العميل</th><th>الاسم</th><th>رقم الصنف</th><th>تليفون</th><th>موبيل</th><th>الصنف</th><th>الكمية</th><th>الإجمالي</th><th>ملاحظات</th><th>الحالة</th><th></th></tr></thead>' +
      '<tbody>' + (html || '<tr><td colspan="13" class="empty">مفيش سطور</td></tr>') + '</tbody></table></div>' +
      (rows.length > shown.length ? '<div class="hint" style="margin-top:8px">بيتعرض ' + shown.length + ' من ' + rows.length + ' — استخدم البحث</div>' : '') +
    '</div></div>';
}
function viewOrders() {
  if (!isManager()) ordersFilter.imp = 'all';
  var all = db.orders.filter(mineOnly);
  var realN = 0, impN = 0;
  all.forEach(function (o) { if (isImported(o)) impN++; else realN++; });
  var list = all.sort(function (a, b) { return b.no - a.no; });
  var qq = String(ordersFilter.q || '').toLowerCase();
  var visible = list.filter(function (o) {
    var c = cust(o.customerId);
    var openN = o.lines.filter(function (l) { return !l.done; }).length;
    var ok = ordersFilter.state === 'all' ||
      (ordersFilter.state === 'open' && openN > 0 && !o.stopped) ||
      (ordersFilter.state === 'done' && openN === 0) ||
      (ordersFilter.state === 'stopped' && o.stopped);
    if (!ok) return false;
    if (ordersFilter.imp === 'real' && isImported(o)) return false;
    if (ordersFilter.imp === 'imp' && !isImported(o)) return false;
    if (ordersFilter.from && String(o.date || '') < ordersFilter.from) return false;
    if (ordersFilter.to && String(o.date || '') > ordersFilter.to) return false;
    if (ordersFilter.designer !== 'all' && !(o.lines || []).some(function (l) { return (l.designer || '') === ordersFilter.designer; })) return false;
    if (ordersFilter.item !== 'all' && !(o.lines || []).some(function (l) { return String(l.itemCode || '') === String(ordersFilter.item); })) return false;
    if (qq) {
      var hay = (o.no + ' ' + (o.mizanNo || '') + ' ' + o.date + ' ' + c.name + ' ' + c.code + ' ' + (c.phone || '') + ' ' + (c.mobile || '') + ' ' + (o.note || '')).toLowerCase();
      if (hay.indexOf(qq) < 0) {
        var nq = normNo(qq);
        var hitNo = nq && (normNo(o.no).indexOf(nq) === 0 || normNo(o.mizanNo).indexOf(nq) === 0);
        if (!hitNo) return false;
      }
    }
    return true;
  });
  if (ordersFilter.mode === 'lines') return viewOrdersLines(visible, realN, impN);
  var shown = visible.slice(0, 200);
  var rows = shown.map(function (o) {
    var c = cust(o.customerId);
    var openN = (o.lines || []).filter(function (l) { return !l.done; }).length;
    var total = orderTotal(o);
    var known = hasTotal(o);
    var rem = known ? Math.max(0, total - num(o.deposit)) : 0;
    return '<a class="orow' + (o.rush && openN > 0 ? ' rush' : '') + '" href="#/order/' + o.id + '">' +
      '<span class="orow-no">' + o.no + '</span>' +
      '<span class="orow-main"><b>' + esc(c.name) + (o.rush ? ' <span class="badge red sm">مستعجل</span>' : '') + '</b>' +
        '<i>' + dmy(o.date) + ' · ' + o.lines.length + ' سطر · إجمالي ' + (known ? money(total) : '—') +
          ((c.mobile || c.phone) ? ' · <span class="ocard-ph">' + esc(c.mobile || c.phone) + '</span>' : '') + '</i></span>' +
      '<span class="orow-side">' + orderState(o) +
        (known ? (rem > 0 ? '<i class="rem">باقي ' + money(rem) + '</i>' : '<i class="paid">مدفوع</i>') : '<i class="rem">إجمالي مش متسجل</i>') + '</span></a>';
  }).join('');
  return '' +
    '<div class="page-head"><div><h1>الطلبيات</h1><div class="sub">' +
      (isManager()
        ? (viewAs() !== 'all'
            ? (visible.length + ' طلبية لـ ' + viewAs())
            : (visible.length + ' طلبية' + (visible.length !== all.length ? ' من ' + all.length : '')))
        : (visible.length + ' طلبية فيها شغلك بس')) + '</div></div>' +
      '<div class="grow"></div><button class="btn sm" data-act="export-orders">تصدير Excel</button></div>' +
    '<div class="ofilters">' +
    '<div class="of-row">' +
      '<button class="chip ' + (ordersFilter.mode === 'orders' ? 'on' : '') + '" data-act="orders-mode" data-id="orders">طلبيات</button>' +
      '<button class="chip ' + (ordersFilter.mode === 'lines' ? 'on' : '') + '" data-act="orders-mode" data-id="lines">سطور</button>' +
      ['all:الكل', 'open:شغّالة', 'done:خلصت', 'stopped:موقوفة'].map(function (x) {
        var k = x.split(':')[0], t = x.split(':')[1];
        return '<button class="chip ' + (ordersFilter.state === k ? 'on' : '') + '" data-act="orders-filter" data-id="' + k + '">' + t + '</button>';
      }).join('') +
    '</div>' +
    (isManager() && false
      ? '<div class="filters">' +
        ['real:طلبيات المحل (' + realN + ')', 'imp:مستورد من الميزان (' + impN + ')', 'all:الكل'].map(function (x) {
          var k = x.split(':')[0], t = x.slice(k.length + 1);
          return '<button class="chip ' + (ordersFilter.imp === k ? 'on' : '') + '" data-act="orders-imp" data-id="' + k + '">' + esc(t) + '</button>';
        }).join('') + '</div>'
      : '') +
    '<div class="of-row two">' +
      '<label class="fld"><span>من تاريخ' + (ordersFilter.from ? ' · ' + dmy(ordersFilter.from) : '') + '</span><input type="date" id="or-from" lang="ar-EG" value="' + esc(ordersFilter.from) + '" data-act="orders-date"></label>' +
      '<label class="fld"><span>إلى تاريخ' + (ordersFilter.to ? ' · ' + dmy(ordersFilter.to) : '') + '</span><input type="date" id="or-to" lang="ar-EG" value="' + esc(ordersFilter.to) + '" data-act="orders-date"></label>' +
    '</div>' +
    '<div class="of-row">' +
      '<button class="chip" data-act="orders-quick" data-id="today">النهاردة</button>' +
      '<button class="chip" data-act="orders-quick" data-id="7">آخر 7 أيام</button>' +
      '<button class="chip" data-act="orders-quick" data-id="30">آخر 30 يوم</button>' +
      '<button class="chip" data-act="orders-quick" data-id="month">الشهر ده</button>' +
    '</div>' +
    '<div class="of-row two">' +
      '<select class="sel" data-act="orders-designer"><option value="all">كل المصممين</option>' +
        designers().map(function (u) { return '<option value="' + esc(u.name) + '"' + (ordersFilter.designer === u.name ? ' selected' : '') + '>' + esc(u.name) + '</option>'; }).join('') +
      '</select>' +
      '<select class="sel" data-act="orders-item"><option value="all">كل الأصناف</option>' +
        db.items.map(function (it) { return '<option value="' + esc(it.code) + '"' + (ordersFilter.item === String(it.code) ? ' selected' : '') + '>' + esc(it.name) + '</option>'; }).join('') +
      '</select>' +
      ((ordersFilter.from || ordersFilter.to || ordersFilter.designer !== 'all' || ordersFilter.item !== 'all') ? '<button class="btn sm" data-act="orders-clear">مسح الفلاتر</button>' : '') +
    '</div></div>' +
    '<div class="searchbox"><input id="orders-q" placeholder="رقم الطلبية أو اسم العميل أو الموبايل" value="' + esc(ordersFilter.q) + '" data-act="orders-search"></div>' +
    (visible.length > shown.length ? '<div class="hint" style="margin:-4px 0 8px">بيتعرض ' + shown.length + ' من ' + visible.length + ' — اكتب في البحث يوصلك للباقي.</div>' : '') +
    '<div class="olist" id="orders-body">' + (rows || '<div class="empty">مفيش طلبيات</div>') + '</div>';
}

/* ------------------------------ طلبية جديدة ------------------------------ */
var draft = null;
function newDraft() { return { date: todayISO(), customerText: '', note: '', deposit: '', mizanNo: '', lines: [], rush: false }; }
function loadDraft() {
  try { draft = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null'); } catch (e) { draft = null; }
  if (!draft || !draft.lines) draft = newDraft();
}
function saveDraft() { try { localStorage.setItem(DRAFT_KEY, JSON.stringify(draft)); } catch (e) {} }

function customerOptions() {
  if (db.customers.length > 300) return '';
  return db.customers.map(function (c) { return '<option value="' + esc(c.code + ' — ' + c.name) + '"></option>'; }).join('');
}
function itemOptions() {
  return db.items.map(function (i) { return '<option value="' + esc(i.code + ' — ' + i.name) + '"></option>'; }).join('');
}
function designerOptions(sel) {
  return designers().map(function (u) {
    return '<option value="' + esc(u.name) + '"' + (u.name === sel ? ' selected' : '') + '>' + esc(u.name) + '</option>';
  }).join('');
}
function typeOptions(sel) {
  return db.jobTypes.map(function (j) {
    return '<option value="' + j.id + '"' + (j.id === sel ? ' selected' : '') + '>' + esc(j.name) + '</option>';
  }).join('');
}
function deptOptions(sel) {
  return '<option value="">—</option>' + db.departments.map(function (d) {
    return '<option value="' + d.code + '"' + (d.code === sel ? ' selected' : '') + '>' + d.code + ' ' + esc(d.name) + '</option>';
  }).join('');
}

function lineFormHTML() {
  return '' +
    '<div class="entry">' +
      '<div class="entry-grid">' +
        '<label class="fld wide"><span>الصنف</span>' +
          '<button type="button" class="item-pick" id="q-item" data-act="open-items">' +
          '<span class="ip-text">اختار الصنف</span><span class="ip-go">▾</span></button></label>' +
        '<div class="pricebar wide" id="q-pricebar">' +
          '<div class="pb-cell"><span>السعر / وحدة</span><b id="pb-price">—</b></div>' +
          '<div class="pb-cell"><span>الكمية</span><b id="pb-qty">—</b></div>' +
          '<div class="pb-cell tot"><span>إجمالي السطر</span><b id="pb-total">—</b></div>' +
        '</div>' +
        '<label class="fld"><span>الرمز</span><input id="q-sym" readonly style="background:#f2efe9;color:#6b6560" placeholder="من الصنف"></label>' +
        '<label class="fld"><span>رقم الصنف</span><input id="q-serial" value="" placeholder="بيتحدد بعد الصنف" readonly style="background:#f2efe9;color:#6b6560"></label>' +
        '<label class="fld wide"><span>الوصف</span><input id="q-desc" placeholder="وصف الشغل"></label>' +
        '<label class="fld wide"><span>ملاحظات</span><input id="q-note" placeholder="ملاحظة تروح للورشة"></label>' +
        '<label class="fld"><span>الخامة</span><input id="q-material" placeholder="DTF / سبلميشن / فينيل"></label>' +
        '<label class="fld"><span>كمية الخام</span><input id="q-raw" placeholder="مثال: 4 رول"></label>' +
        '<label class="fld"><span>كود قديم</span><input id="q-oldcode" dir="ltr" placeholder="الكود القديم للصنف"></label>' +
        '<label class="fld"><span>سبلمشن</span><input id="q-sub" placeholder="مقاس/ملاحظة السبلمشن"></label>' +
        '<label class="fld"><span>عرض التوب</span><input id="q-top" dir="ltr" placeholder="مثال: 1.60"></label>' +
        '<label class="fld"><span>مكان الكبس</span><select id="q-pressplace">' + pressPlaceOptions('') + '</select></label>' +
        '<label class="fld"><span>المصمم</span><select id="q-designer">' + designerOptions(viewAs() !== 'all' ? viewAs() : userName()) + '</select></label>' +
        '<label class="fld"><span>الكمية</span><input id="q-qty" type="number" step="any" min="0" inputmode="decimal" placeholder="0" data-act="q-qty"></label>' +
        (canPrice()
          ? '<label class="fld"><span>السعر / وحدة</span><input id="q-price" type="number" step="any" min="0" inputmode="decimal" placeholder="السعر" data-act="q-price"></label>'
          : '<div class="fld"><span>السعر / وحدة</span><div class="hint" style="padding:6px 0">بيتحدد من الاستقبال أو المدير</div></div>') +
      '</div>' +
      '<details class="fold sqfold"><summary>كمية كل مرحلة (اختياري)</summary>' +
        '<div class="stage-qty" style="padding:8px 2px 2px">' + planStages().map(function (st) {
          return '<label class="sq-row"><span>' + esc(st.name) + '</span>' +
            '<input class="num-in" type="number" step="any" min="0" inputmode="decimal" data-entry-stage-qty="' + st.key + '" placeholder="الكل"></label>';
        }).join('') + '</div>' +
        '<div class="hint" style="padding:0 2px 6px">لو مرحلة بتاخد كمية أقل من كمية السطر، اكتبها هنا. فاضي = الكمية كلها.</div>' +
      '</details>' +
      '<div class="imgrow">' +
        '<label class="imgpick"><input id="q-image" type="file" accept="image/*" data-act="q-image">' +
          '<span>صورة التصميم</span></label>' +
        '<div class="imgprev" id="q-imgprev"></div>' +
      '</div>' +
      '<div class="entry-foot">' +
        '<button class="btn primary" data-act="draft-add-line">أضافه</button>' +
        '<span class="hint"><span class="kbd">Enter</span> من أي خانة تضيف السطر</span>' +
        '<span class="err" id="q-err"></span>' +
      '</div>' +
    '</div>';
}

function planRank(k) { var i = PLAN_ORDER.indexOf(k); return i < 0 ? 90 + (STAGE[k] ? STAGE[k].order : 0) : i; }
function planChips(l) {
  if (!l.plan || !l.plan.length) return '<div class="plan"><span class="st">بدون مراحل (صنف مخزني)</span></div>';
  var ord = (l.plan || []).slice().sort(function (a, b) { return planRank(a) - planRank(b); });
  return '<div class="plan">' + ord.map(function (k, i) {
    var cls = lineTicked(l, k) ? 'done' : (k === currentStage(l) ? 'now' : '');
    var sq = (l.stageQty && l.stageQty[k]) ? ' <b class="sq">' + esc(money(l.stageQty[k])) + '</b>' : '';
    return '<span class="st ' + cls + '">' + esc(stageName(k)) + sq + '</span>';
  }).join('<span class="arrow">‹</span>') + '</div>';
}

function linesListHTML(lines, opts) {
  opts = opts || {};
  if (!lines.length) return '<div class="empty">مفيش سطور لسه</div>';
  var rows = lines.map(function (l, idx) {
    var plan = (l.plan && l.plan.length)
      ? planChips(l)
      : '<span class="st">بدون مراحل</span>';
    return '<tr>' +
      '<td class="num">' + (idx + 1) + '</td>' +
      '<td><div class="titem">' +
        (l.image ? '<img class="lthumb" src="' + l.image + '" alt="">' : '') +
        '<span><b>' + esc(l.itemName) + '</b>' +
        (l.desc ? '<i>' + esc(l.desc) + '</i>' : '') +
        (function () {
          var bits = [];
          if (l.itemCode) bits.push('كود الصنف: ' + esc(l.itemCode));
          if (l.oldCode) bits.push('كود قديم: ' + esc(l.oldCode));
          if (l.sub) bits.push('سبلمشن: ' + esc(l.sub));
          if (l.topWidth) bits.push('عرض التوب: ' + esc(l.topWidth));
          return bits.length ? '<i class="linemeta">' + bits.join(' · ') + '</i>' : '';
        })() +
        '</span></div></td>' +
      '<td class="num">' + esc(l.sym || '') + '</td>' +
      '<td class="num">' + esc(l.serial || '') + '</td>' +
      '<td class="num">' + money(l.qty) + '</td>' +
      '<td class="num">' + (l.price == null ? '<span class="unpriced">بدون سعر</span>' : money(l.price)) + '</td>' +
      '<td class="num"><b>' + (lineTotal(l) == null ? '<span class="unpriced">—</span>' : money(lineTotal(l))) + '</b></td>' +
      '<td>' + esc(l.designer || '—') + '</td>' +
      '<td class="plan-cell">' + plan + '</td>' +
      '<td class="actions">' +
        (opts.actions === false ? '' :
          (isManager() ? '<button class="btn sm" data-act="line-edit" data-id="' + l.id + '">تعديل</button>' : '') +
          (isManager() ? '<button class="btn sm" data-act="plan-edit" data-id="' + l.id + '">الخطة</button>' : '') +
          ((isManager() || hasPerm('print')) ? '<button class="btn sm' + (reprintCount(l) ? ' danger' : '') + '" data-act="reprint" data-id="' + l.id + '">إعادة طباعة' + (reprintCount(l) ? ' (' + reprintCount(l) + ')' : '') + '</button>' : '') +
          ((l.versions && l.versions.length && (isManager() || hasPerm('designer'))) ? '<button class="btn sm" data-act="versions" data-id="' + l.id + '">النسخ (' + l.versions.length + ')</button>' : '') +
          ((l.plan && l.plan.length && !l.done && (isManager() || hasPerm('designer') || hasPerm('code') || hasPerm('print') || hasPerm('deliver'))) ? '<button class="btn sm" data-act="line-record" data-id="' + l.id + '">تسجيل</button>' : '') +
          (isManager() ? '<button class="btn sm danger" data-act="line-del" data-id="' + l.id + '">حذف</button>' : '')) +
      '</td>' +
      '</tr>';
  }).join('');
  return '<div class="table-wrap"><table class="tbl ltbl">' +
    '<thead><tr><th>#</th><th>الصنف</th><th>الرمز</th><th>رقم الصنف</th><th>الكمية</th><th>السعر</th><th>الإجمالي</th><th>المصمم</th><th>خطة المراحل</th><th></th></tr></thead>' +
    '<tbody>' + rows + '</tbody></table></div>';
}

function custSearch(q, max) {
  var t = String(q || '').trim().toLowerCase();
  if (t.length < 2) return [];
  var out = [], n = 0;
  for (var i = 0; i < db.customers.length && n < (max || 8); i++) {
    var c = db.customers[i];
    var hay = (c.name || '') + ' ' + (c.code || '') + ' ' + (c.phone || '');
    if (hay.toLowerCase().indexOf(t) >= 0) { out.push(c); n++; }
  }
  return out;
}
function showCustSugg(q) {
  var box = document.getElementById('d-cust-sugg');
  if (!box) return;
  var list = custSearch(q, 8);
  if (!list.length) { box.innerHTML = ''; box.style.display = 'none'; return; }
  box.style.display = 'block';
  box.innerHTML = list.map(function (c) {
    return '<button type="button" class="sugg-row" data-act="pick-cust" data-id="' + c.id + '">' +
      '<b>' + esc(c.name) + '</b><i>' + esc(c.code) + (c.phone ? ' · ' + esc(c.phone) : '') + '</i></button>';
  }).join('');
}
function viewNewOrder() {
  loadDraft();
  currentFormCustomerId = (findCustomer(draft.customerText) || {}).id || '';
  var total = 0;
  draft.lines.forEach(function (l) { total += num(l.qty) * num(l.price); });
  var dep = num(draft.deposit);
  return '' +
    '<div class="page-head"><div><h1>طلبية جديدة</h1><div class="sub">الرقم بيتحدد وقت الحفظ</div></div></div>' +
    '<div class="card"><div class="card-body">' +
      '<div class="entry-grid">' +
        '<label class="fld wide"><span>العميل</span>' +
          '<input id="d-customer" list="dl-customers" autocomplete="off" placeholder="اكتب كود أو اسم العميل أو الموبايل" value="' + esc(draft.customerText) + '" data-act="d-customer">' +
          '<div class="sugg" id="d-cust-sugg"></div></label>' +
        '<label class="fld"><span>التاريخ</span><input id="d-date" type="date" value="' + esc(draft.date) + '"></label>' +
        '<label class="fld"><span>العربون</span><input id="d-deposit" type="number" step="any" min="0" inputmode="decimal" value="' + esc(draft.deposit) + '"></label>' +
        '<label class="fld"><span>مستعجل؟</span><select id="d-rush">' +
          '<option value="">عادي</option>' +
          '<option value="1"' + (draft.rush ? ' selected' : '') + '>مستعجل — يسبق الطابور</option>' +
        '</select></label>' +
        '<label class="fld"><span>رقم الميزان</span><input id="d-mizan" dir="ltr" inputmode="numeric" placeholder="لو العميل جاب رقمه القديم" value="' + esc(draft.mizanNo || '') + '"></label>' +
        '<label class="fld wide"><span>ملاحظات الطلبية</span><input id="d-note" value="' + esc(draft.note) + '"></label>' +
      '</div>' +
      '<div class="hint" style="margin-top:8px">لو العميل جديد، اكتب اسمه وهيتعمل بكود لوحده وقت الحفظ.</div>' +
      '<datalist id="dl-customers">' + customerOptions() + '</datalist>' +
    '</div></div>' +
    '<div class="sec"><h2>سطور الشغل</h2><span class="sec-sub">كل سطر شغلانة لوحدها بخطة مراحلها</span></div>' +
    lineFormHTML() +
    '<div class="card"><div class="card-body">' + linesListHTML(draft.lines, { actions: true }) + '</div></div>' +
    '<div class="savebar">' +
      '<div class="savebar-tot"><b>' + money(total) + '</b><span>الإجمالي · عربون ' + money(dep) + ' · باقي ' + money(Math.max(0, total - dep)) + '</span></div>' +
      '<button class="btn primary" data-act="draft-save">حفظ الطلبية</button>' +
    '</div>';
}

/* ------------------------------ تفاصيل الطلبية --------------------------- */
function viewOrder(id) {
  var finished = orderFinished(byId(db.orders, id));
  var o = byId(db.orders, id);
  currentFormCustomerId = o ? o.customerId : '';
  if (!o) return '<div class="card"><div class="card-body empty">الطلبية مش موجودة</div></div>';
  if (!isManager() && !o.lines.some(function (l) { return (l.designer || '') === userName(); })) {
    return '<div class="card"><div class="card-body empty">الطلبية دي مش من شغلك</div></div>';
  }
  var c = cust(o.customerId);
  var total = orderTotal(o), dep = num(o.deposit);
  var openN = o.lines.filter(function (l) { return !l.done; }).length;
  var ready = o.lines.length && o.lines.every(function (l) { return l.done; });

  var auditRows = [];
  (o.events || []).forEach(function (e) { auditRows.push({ at: e.at, by: e.by, text: e.text }); });
  o.lines.forEach(function (l) {
    (l.history || []).forEach(function (h) {
      auditRows.push({
        at: h.at, by: h.by,
        text: stageName(h.stage) + ' — ' + esc(l.itemName) + (h.qty ? ' · كمية ' + money(h.qty) : '') + (h.note ? ' · ' + esc(h.note) : '')
      });
    });
  });
  auditRows.sort(function (a, b) { return b.at - a.at; });
  var auditHTML = auditRows.slice(0, 40).map(function (r) {
    return '<li><span class="audit-when">' + dmyhm(r.at) + '</span>' +
      '<span class="audit-who">' + esc(r.by || '—') + '</span>' +
      '<span class="audit-what">' + r.text + '</span></li>';
  }).join('');

  return '' +
    '<div class="page-head"><div><h1>طلبية ' + o.no + '</h1>' +
      '<div class="sub">' + (o.date ? dmy(o.date) + ' · ' : '') + (o.customerId
        ? '<a class="clink" href="#/customer/' + c.id + '">' + esc(c.name) + '</a>' + (c.code ? ' · كود ' + esc(c.code) : '') + (c.phone ? ' · ' + esc(c.phone) : '') + (c.mobile ? ' · موبيل ' + esc(c.mobile) : '')
        : '<span class="badge gold">بدون عميل</span>') + '</div></div>' +
      '<div class="grow"></div>' + orderState(o) + '</div>' +
    '<div class="actionbar">' +
      '<a class="btn" href="#/print/' + o.id + '">طباعة الإيصال</a>' +
      '<button class="btn" data-act="wa-slip" data-id="' + o.id + '">واتساب العميل</button>' +
      '<button class="btn" data-act="dep-edit" data-id="' + o.id + '">العربون / المدفوع</button>' +
      '<button class="btn" data-act="mizan-edit" data-id="' + o.id + '">رقم الميزان' + (mizanOf(o) ? ': ' + esc(mizanOf(o)) : '') + '</button>' +
      (finished ? '' :
        (o.stopped
          ? '<button class="btn gold" data-act="order-stop" data-id="' + o.id + '">تشغيل الطلبية</button>'
          : '<button class="btn" data-act="order-rush" data-id="' + o.id + '">' + (o.rush ? 'شيل الاستعجال' : 'مستعجل') + '</button>' +
            (ready ? '<button class="btn gold" data-act="wa-ready" data-id="' + o.id + '">بلّغ إنه جاهز</button>' : '') +
            '<button class="btn danger" data-act="order-stop" data-id="' + o.id + '">وقف الطلبية</button>')) +
      (isManager() ? '<button class="btn danger" data-act="order-del-ask" data-id="' + o.id + '">حذف الطلبية</button>' : '') +
    '</div>' +
    (o.stopped ? '<div class="note red">الطلبية موقوفة — مش بتظهر في طابور المراحل.</div>' : '') +
    (docsOfOrder(o).length
      ? '<div class="sec"><h2>المستندات</h2><span class="sec-sub">' + docsOfOrder(o).length + ' مستند</span></div>' +
        '<div class="card"><div class="card-body"><div class="table-wrap"><table class="tbl">' +
        '<thead><tr><th>المستند</th><th>التاريخ</th><th>المرحلة</th><th>الصنف</th><th>الكمية</th><th>بواسطة</th></tr></thead><tbody>' +
        docsOfOrder(o).map(function (d) {
          return '<tr><td class="mono">' + d.no + '</td><td>' + dmyhm(d.at) + '</td><td>' + esc(stageName(d.stage)) + '</td>' +
            '<td>' + esc(d.itemName) + '</td><td class="num">' + money(d.qty) + '</td><td>' + esc(d.by) + '</td></tr>';
        }).join('') + '</tbody></table></div></div></div>'
      : '') +
    (unpricedCount(o) ? '<div class="note">في ' + unpricedCount(o) + ' سطر بدون سعر (مستورد من الميزان) — الإجمالي فوق مش شاملهم.</div>' : '') +
    (!o.customerId ? '<div class="note gold-note">طلبية مستوردة من الميزان بدون سجل عميل — مفيش عميل متسجل عليها.</div>' : '') +
    (mizanOf(o) ? '<div class="note">رقم الميزان: <b class="mono">' + esc(mizanOf(o)) + '</b> — ابحث بيه في الطلبيات زي ما هو أو من غير الأصفار.</div>' : '') +
    (o.rush ? '<div class="note rush-note">طلبية مستعجلة — بتظهر أول الطابور وباللون الأحمر.</div>' : '') +
    '<div class="money-strip">' +
      '<div><b>' + money(total) + '</b><span>الإجمالي</span></div>' +
      '<div><b>' + money(dep) + '</b><span>العربون</span></div>' +
      '<div><b>' + money(Math.max(0, total - dep)) + '</b><span>الباقي</span></div>' +
      '<div><b>' + openN + '</b><span>سطور مفتوحة</span></div>' +
    '</div>' +
    (function () {
      var counts = {};
      o.lines.forEach(function (l) {
        if (l.done) return;
        var k = l.plan && l.plan.length ? l.plan[l.stageIdx] : '';
        if (!k) return;
        counts[k] = (counts[k] || 0) + 1;
      });
      var order = [];
      o.lines.forEach(function (l) { (l.plan || []).forEach(function (k) { if (order.indexOf(k) < 0) order.push(k); }); });
      if (!order.length) return '';
      var chips = order.map(function (k) {
        var n = counts[k] || 0;
        return '<span class="ostep' + (n ? ' on' : '') + '">' + esc(stageName(k)) + (n ? '<b>' + n + '</b>' : '') + '</span>';
      }).join('<span class="oarrow">‹</span>');
      return '<div class="sec"><h2>مراحل الطلبية</h2><span class="sec-sub">كل مرحلة وكام سطر واقف فيها</span></div>' +
        '<div class="card"><div class="card-body"><div class="osteps">' + chips + '</div></div></div>';
    })() +
    '<div class="sec"><h2>سطور الشغل</h2></div>' +
    '<div class="card"><div class="card-body">' + linesListHTML(o.lines, { actions: true }) + '</div></div>' +
    '<details class="fold"><summary>إضافة سطر للطلبية</summary>' +
      lineFormHTML().replace(/data-act="draft-add-line"/, 'data-act="order-add-line" data-id="' + o.id + '"') +
    '</details>' +
    (o.lines && o.lines.length && isManager()
      ? '<details class="fold"><summary>إضافة مرحلة لسطر (للمدير)</summary>' +
          '<div class="card"><div class="card-body"><div class="entry"><div class="entry-grid">' +
            '<label class="fld wide"><span>السطر</span><select id="as-line">' +
              o.lines.map(function (l) { return '<option value="' + l.id + '">' + esc(l.itemName || '—') + ' — ' + money(l.qty) + '</option>'; }).join('') +
            '</select></label>' +
            '<label class="fld wide"><span>المرحلة</span><select id="as-stage">' +
              activeStages().map(function (s) { return '<option value="' + s.key + '">' + esc(s.name) + '</option>'; }).join('') +
            '</select></label>' +
            '<button class="btn wide" data-act="order-add-stage" data-id="' + o.id + '">أضف المرحلة للسطر</button>' +
          '</div></div></div></div>' +
        '</details>'
      : '') +
    '<details class="fold"><summary>سجل الحركة — مين عمل إيه وامتى</summary>' +
      '<div class="card"><div class="card-body"><ul class="audit">' + (auditHTML || '<li class="empty">مفيش حركة</li>') + '</ul></div></div>' +
    '</details>';
}

/* -------------------------------- المراحل -------------------------------- */
function nsRowHTML() {
  if (!(isManager() || hasPerm('code'))) return '';
  var n = nsCount();
  return '<a class="srow' + (n ? '' : ' idle') + '" href="#/notstarted">' +
    '<span class="srow-name">لسه ما بدأتش<i>الميزان لسه محطهمش في أي طابور</i></span>' +
    '<span class="srow-n">' + n + '</span><span class="srow-go">›</span></a>';
}
function viewNotStarted() {
  var list = nsLines().sort(function (a, b) { return (b.order.no || 0) - (a.order.no || 0); });
  var rows = list.slice(0, 300).map(function (x) {
    var l = x.line, o = x.order, c = cust(o.customerId);
    var planTxt = (l.plan || []).map(stageName).join(' › ');
    return '<div class="qcard' + (o.rush ? ' rush' : '') + '">' +
      '<div class="qhead">' +
        '<div class="qqty">' + money(l.qty) + '</div>' +
        '<div class="qmain">' +
          '<b>' + esc(l.itemName) + '</b>' +
          '<i>' + (o.rush ? '<span class="badge rush">مستعجل</span> ' : '') + esc(c.name) + ' · <a class="olink" href="#/order/' + o.id + '">طلبية <span class="mono">' + o.no + '</span></a></i>' +
          '<i class="planline">' + esc(planTxt || '—') + '</i>' +
        '</div>' +
      '</div>' +
      (l.desc ? '<div class="qdesc">' + esc(l.desc) + '</div>' : '') +
      '<div class="qmeta">' +
        '<span>المصمم: ' + esc(l.designer || '—') + '</span>' +
        '<span>التاريخ: ' + esc(dmy(o.date)) + '</span>' +
      '</div>' +
      '<div class="qacts">' +
        '<button class="btn primary" data-act="line-record" data-id="' + l.id + '">ابدأ الشغل</button>' +
        '<a class="btn" href="#/order/' + o.id + '">الطلبية</a>' +
      '</div>' +
    '</div>';
  }).join('');
  return '<div class="page-head"><div><h1>لسه ما بدأتش</h1>' +
      '<div class="sub">' + list.length + ' سطر · الميزان لسه محطهمش في أي طابور — أول ما تسجّل مرحلة يخرج من هنا ويدخل طابوره</div></div>' +
      '<div class="grow"></div><a class="btn sm" href="#/stages">كل المراحل</a></div>' +
    (rows ? '<div class="qlist">' + rows + '</div>' : '<div class="card"><div class="card-body empty">مفيش سطور لسه ما بدأتش</div></div>') +
    (list.length > 300 ? '<div class="hint" style="margin-top:10px">معروض أول 300 من ' + list.length + '</div>' : '');
}
function viewStages() {
  var counts = stageCounts();
  var rows = activeStages().map(function (s) {
    var n = counts[s.key] || 0;
    var owner = db.settings.stageOwner[s.key] || '';
    return '<a class="srow' + (n ? '' : ' idle') + '" href="#/stage/' + s.key + '">' +
      '<span class="srow-name">' + esc(s.name) + (owner ? '<i>' + esc(owner) + '</i>' : '') + '</span>' +
      '<span class="srow-n">' + n + '</span><span class="srow-go">›</span></a>';
  }).join('');
  return '<div class="page-head"><div><h1>المراحل</h1>' +
      '<div class="sub">كل قسم بيشوف اللي واقف عنده، وأول ما يخلص يروح لوحده للي بعده' + viewTag() + '</div></div></div>' +
    '<div class="stage-list">' + rows + nsRowHTML() + '</div>';
}

function stageQueue(key) {
  return orderLines().filter(function (x) {
    var l = x.line;
    if (l.done || x.order.stopped) return false;
    if (!lineHasQueue(x)) return false;
    if (!matchesView(l)) return false;   /* مصمم مختار = سطوره بس */
    /* كل سطور المرحلة، والمرحلة بتعرض بس اللي «دلوقتي» واقف عندها */
    return currentStage(l) === key;
  }).sort(function (a, b) {
    var ra = a.order.rush ? 1 : 0, rb = b.order.rush ? 1 : 0;
    if (ra !== rb) return rb - ra;
    return hoursInStage(b) - hoursInStage(a);
  });
}

var stageCap = 120;
var pressFilter = 'all';
function viewStage(key) {
  var s = STAGE[key];
  if (!s) return '<div class="card"><div class="card-body empty">مرحلة غير معروفة</div></div>';
  var qAll = stageQueue(key);
  if (key === 'press' && pressFilter !== 'all') {
    qAll = qAll.filter(function (x) { return (x.line.pressPlace || '') === pressFilter; });
  }
  var q = qAll.slice(0, stageCap);
  var owner = db.settings.stageOwner[key] || '';
  var cards = q.map(function (x) {
    var l = x.line, o = x.order, c = cust(o.customerId);
    var nextTxt = nextStageOf(l) ? stageName(nextStageOf(l)) : 'إغلاق السطر';
    var hrs = hoursInStage(x);
    var late = hrs > stuckHours(key);
    var age = stageAge(x);
    var qrec = (l.qtyLog || {})[key] || null;
    var qDone = !!(qrec && (qrec.made != null || qrec.good != null));
    var qCan = ownsStage(l);
    var qBtn = qDone
      ? '<button class="btn qty-ok" data-act="line-qty" data-id="' + l.id + '">الكمية اتسجلت ✓ ' + money(qrec.made != null ? qrec.made : qrec.good) + (qrec.made != null && qrec.good != null ? ' / ' + money(qrec.good) : '') + '</button>'
      : (qCan
          ? '<button class="btn qty-todo" data-act="line-qty" data-id="' + l.id + '">سجّل الكمية</button>'
          : '<button class="btn" data-act="line-qty" data-id="' + l.id + '">الكمية</button>');
    return '<div class="qcard' + (late ? ' late' : '') + (o.rush ? ' rush' : '') + '">' +
      '<div class="qhead">' +
        '<div class="qqty">' + money(l.qty) + (!qDone && qCan ? '<span class="qdot" title="الكمية لسه ما اتسجلتش"></span>' : '') + '</div>' +
        '<div class="qmain">' +
          '<b>' + esc(l.itemName) + '</b>' +
          '<i>' + (o.rush ? '<span class="badge rush">مستعجل</span> ' : '') + esc(c.name) + ' · <a class="olink" href="#/order/' + o.id + '">طلبية <span class="mono">' + o.no + '</span></a></i>' +
          '<i class="planline">' + esc(stageLabel(l)) + '</i>' +
        '</div>' +
        (age ? '<div class="qage' + (late ? ' over' : '') + '">' + age + '</div>' : '') +
      '</div>' +
      (l.desc ? '<div class="qdesc">' + esc(l.desc) + '</div>' : '') +
      (l.image ? '<img class="qthumb" src="' + l.image + '" alt="">' : '') +
      '<div class="qmeta">' +
        '<span>المصمم: ' + esc(l.designer || '—') + '</span>' +
        (l.pressPlace ? '<span>مكان الكبس: ' + esc(pressPlaceName(l.pressPlace)) + '</span>' : '') +
        (l.material ? '<span>الخامة: ' + esc(l.material) + '</span>' : '') +
        (l.rawQty ? '<span>خام: ' + esc(l.rawQty) + '</span>' : '') +
        (l.note ? '<span class="qnote">' + esc(l.note) + '</span>' : '') +
        (!qDone && qCan ? '<span class="qmiss">الكمية مش مسجلة</span>' : '') +
      '</div>' +
      planChips(l) +
      '<div class="qacts">' +
        '<button class="btn primary" data-act="line-record" data-id="' + l.id + '">خلصت ← ' + esc(nextTxt) + '</button>' +
        qBtn +
        '<button class="btn' + (reprintCount(l) ? ' danger' : '') + '" data-act="reprint" data-id="' + l.id + '">إعادة طباعة' + (reprintCount(l) ? ' (' + reprintCount(l) + ')' : '') + '</button>' +
        '<a class="btn" href="#/order/' + o.id + '">الطلبية</a>' +
        (l.stageIdx > 0 ? '<button class="btn" data-act="line-back" data-id="' + l.id + '">رجّع</button>' : '') +
        (key === 'deliver' ? '<button class="btn gold" data-act="wa-ready" data-id="' + o.id + '">واتساب</button>' : '') +
      '</div>' +
    '</div>';
  }).join('');
  var comingN = orderLines().filter(function (x) {
    var l = x.line;
    if (l.done || x.order.stopped) return false;
    /* مع بيانات شاشات الميزان مفيش «مستنيين مراحل قبلها» — الشاشة هي الحقيقة */
    if (l.curStages !== undefined) return false;
    if ((l.plan || []).indexOf(key) < 0) return false;
    if (lineTicked(l, key)) return false;
    if (!matchesView(l)) return false;
    if (!lineHasQueue(x)) return false;
    return linePending(l).indexOf(key) < 0;
  }).length;
  return '<div class="page-head"><div><h1>' + esc(s.name) + '</h1>' +
      '<div class="sub">' + qAll.length + ' سطر مستني' + viewTag() + (comingN ? ' · وفيه ' + comingN + ' لسه مستنيين مراحل قبلها' : '') + (owner ? ' · المسؤول: ' + esc(owner) : '') + '</div></div>' +
      '<div class="grow"></div><button class="btn sm" data-act="export-stage" data-sub="' + key + '">تصدير الطابور</button>' +
      '<a class="btn sm" href="#/done/' + key + '">منفذه</a>' +
      '<a class="btn sm" href="#/stages">كل المراحل</a></div>' +
    (key === 'press'
      ? '<div class="pchips">' +
          '<button class="pchip' + (pressFilter === 'all' ? ' on' : '') + '" data-act="press-filter" data-id="all">كل الأماكن</button>' +
          PRESS_PLACES.map(function (p) {
            return '<button class="pchip' + (pressFilter === p.key ? ' on' : '') + '" data-act="press-filter" data-id="' + p.key + '">' + esc(p.name) + '</button>';
          }).join('') +
        '</div>'
      : '') +
    (q.length
      ? (qAll.length > q.length
          ? '<div class="note">بيتعرض ' + q.length + ' من ' + qAll.length + ' سطر — الأقدم الأول.</div>' +
            '<button class="btn wide" data-act="stage-more" data-id="' + key + '">اعرض ' + Math.min(120, qAll.length - q.length) + ' سطر كمان</button>'
          : '') +
        '<div class="qlist">' + cards + '</div>'
      : '<div class="card"><div class="card-body empty">مفيش شغل واقف في المرحلة دي</div></div>');
}


/* ==================== الخزنة والمصاريف — قسم مستقل (TREASURY) ====================
   بياناته في db.settings.treasury ومش بيلمس منطق الطلبيات/الدفع/المراحل.
   عشان تشيله: امسح من هنا لآخر القسم + الأسطر المعلّمة TREASURY في render والمنيو.
   ============================================================================= */

  

  var TCATS = [
    { k: 'paper', n: 'ورق' },
    { k: 'ink', n: 'حبر' },
    { k: 'maint', n: 'صيانة' },
    { k: 'daily', n: 'يوميات' },
    { k: 'other', n: 'غير كده' }
  ];

  /* db.treasury = مصفوفة سجلات {id, kind:'shift'|'exp', ...} — عشان الدمج بالـid على السيرفر */
  function tState() { if (!db.treasury || !(db.treasury instanceof Array)) db.treasury = []; return db.treasury; }
  function tShifts() { return tState().filter(function (r) { return r.kind === 'shift'; }); }
  function tExps() { return tState().filter(function (r) { return r.kind === 'exp'; }); }
  function catName(k) {
    for (var i = 0; i < TCATS.length; i++) if (TCATS[i].k === k) return TCATS[i].n;
    return 'غير كده';
  }
  function tOpenShift() {
    var s = tShifts();
    for (var i = s.length - 1; i >= 0; i--) if (!s[i].closedAt) return s[i];
    return null;
  }
  function tShiftFor(iso) {
    var s = tShifts();
    for (var i = 0; i < s.length; i++) if (s[i].date === iso) return s[i];
    return null;
  }
  function tShiftExpenses(sh) {
    if (!sh) return [];
    return tExps().filter(function (e) { return e.shiftId === sh.id; });
  }
  function tExpensesOn(iso) {
    return tExps().filter(function (e) { return isoLocal(e.at) === iso; });
  }
  function tSum(list) { var t = 0; list.forEach(function (x) { t += num(x.amount); }); return t; }
  function tShiftIn(sh) {
    /* داخل الوردية = تحصيلات الطلبيات + أي إيراد يدوي اتسجل في الخزنة */
    var iso = sh.date, t = 0;
    try { t += takingsOn(iso) || 0; } catch (e) {}
    cashManual().forEach(function (c) { if (c.type !== 'out' && isoLocal(c.at) === iso) t += num(c.amount); });
    return t;
  }
  function tShiftOut(sh) {
    var iso = sh.date, t = tSum(tShiftExpenses(sh));
    cashManual().forEach(function (c) { if (c.type === 'out' && isoLocal(c.at) === iso) t += num(c.amount); });
    return t;
  }
  function tShiftExpected(sh) { return num(sh.opening) + tShiftIn(sh) - tShiftOut(sh); }

  /* ------------------------------- الشاشات ------------------------------- */
  function viewTreasury() {
    var sh = tOpenShift();
    var iso = todayISO();
    var html = '';
    if (sh) {
      var exp = tShiftExpected(sh);
      var closed = !!sh.closedAt;
      html +=
        '<div class="money-strip" style="margin-bottom:12px">' +
          '<div><b>' + money(exp) + '</b><span>المتوقع في الدرج</span></div>' +
          '<div><b>' + money(sh.opening) + '</b><span>رصيد افتتاحي</span></div>' +
          '<div><b>' + money(tShiftIn(sh)) + '</b><span>داخل</span></div>' +
          '<div><b>' + money(tShiftOut(sh)) + '</b><span>خارج</span></div>' +
        '</div>' +
        '<div class="sec" style="margin:0 0 8px"><h2>وردية ' + dmy(sh.date) + '</h2>' +
          '<span class="sec-sub">' + esc(sh.by || '') + ' · ' + (closed ? 'مقفولة' : 'مفتوحة') + '</span></div>' +
        '<div class="flex" style="gap:8px;flex-wrap:wrap;margin-bottom:12px">' +
          '<button class="btn primary" data-t-act="exp-add">+ تسجيل مصروف</button>' +
          (!closed ? '<button class="btn" data-t-act="shift-close">تقفيل الوردية</button>' : '') +
        '</div>' +
        '<div class="sec" style="margin:0 0 8px"><h2>حركة الوردية</h2><span class="sec-sub">' + (tShiftExpenses(sh).length + ' مصروف') + '</span></div>' +
        '<div class="stage-settings">' + (tMovementRows(sh) || '<div class="empty">مفيش حركة لسه</div>') + '</div>';
      if (closed) {
        html += '<div class="note" style="margin-top:12px">الوردية اتقفلت · الفعلي ' + money(sh.counted) +
          ' · الفرق ' + (isManager() ? money(num(sh.counted) - num(sh.expected)) : '—') + '</div>';
      }
    } else {
      html += '<div class="card"><div class="card-body empty">مفيش وردية مفتوحة.<br>' +
        '<button class="btn primary" style="margin-top:10px" data-t-act="shift-open">افتح وردية النهاردة</button></div></div>';
    }
    return '<div class="page-head"><div><h1>الخزنة</h1>' +
        '<div class="sub">رصيد الوردية والمصاريف اللي خرجت منها</div></div>' +
        '<div class="grow"></div><a class="btn sm" href="#/expenses">المصاريف</a>' +
      (canSee('cash') ? '<a class="btn sm" href="#/cash">الكاشير</a>' : '') + '</div>' + html;
  }

  function tMovementRows(sh) {
    var rows = [];
    tShiftExpenses(sh).forEach(function (e) {
      rows.push({ at: e.at, t: 'out', name: catName(e.cat) + (e.note ? ' · ' + e.note : ''), amt: num(e.amount), by: e.by, del: e.id });
    });
    cashManual().forEach(function (c) {
      if (isoLocal(c.at) !== sh.date) return;
      if (c.type === 'out') return;   /* المصاريف بتتسجل من المصاريف */
      rows.push({ at: c.at, t: 'in', name: c.note || 'إيراد', amt: num(c.amount), by: c.by });
    });
    rows.sort(function (a, b) { return (b.at || 0) - (a.at || 0); });
    return rows.map(function (r) {
      return '<div class="srow"><span class="srow-name">' + esc(r.name) +
        '<i>' + dmyhm(r.at) + ' · ' + esc(r.by || '') + '</i></span>' +
        '<b style="color:' + (r.t === 'out' ? '#b3261e' : 'inherit') + '">' + (r.t === 'out' ? '−' : '+') + money(r.amt) + '</b>' +
        (r.del && isManager() ? '<button class="mini danger" data-t-act="exp-del" data-id="' + r.del + '">×</button>' : '') + '</div>';
    }).join('');
  }

  function viewExpenses() {
    var iso = todayISO();
    var month = iso.slice(0, 7);
    var today = tExpensesOn(iso);
    var mon = tExps().filter(function (e) { return isoLocal(e.at).slice(0, 7) === month; });
    var byCat = {};
    mon.forEach(function (e) { byCat[e.cat || 'other'] = (byCat[e.cat || 'other'] || 0) + num(e.amount); });
    var maxC = 0;
    Object.keys(byCat).forEach(function (k) { if (byCat[k] > maxC) maxC = byCat[k]; });
    var bars = TCATS.map(function (c) {
      var v = byCat[c.k] || 0;
      var w = maxC ? Math.round((v / maxC) * 100) : 0;
      return '<div class="tbar"><span class="tbar-n">' + esc(c.n) + '</span>' +
        '<span class="tbar-t"><i style="width:' + w + '%"></i></span>' +
        '<b>' + money(v) + '</b></div>';
    }).join('');
    var list = tExps().slice().sort(function (a, b) { return (b.at || 0) - (a.at || 0); }).slice(0, 80).map(function (e) {
      return '<div class="srow"><span class="srow-name">' + esc(catName(e.cat)) + (e.note ? ' · ' + esc(e.note) : '') +
        '<i>' + dmyhm(e.at) + ' · ' + esc(e.by || '') + (e.standalone ? ' · مستقل' : ' · على الوردية') + '</i></span>' +
        '<b style="color:#b3261e">−' + money(e.amount) + '</b>' +
        (isManager() ? '<button class="mini danger" data-t-act="exp-del" data-id="' + e.id + '">×</button>' : '') + '</div>';
    }).join('');
    return '<div class="page-head"><div><h1>المصاريف</h1>' +
        '<div class="sub">مصاريف الشهر والنهاردة</div></div>' +
        '<div class="grow"></div><a class="btn sm" href="#/treasury">الخزنة</a></div>' +
      '<div class="money-strip" style="margin-bottom:12px">' +
        '<div><b>' + money(tSum(today)) + '</b><span>النهاردة</span></div>' +
        '<div><b>' + money(tSum(mon)) + '</b><span>الشهر</span></div>' +
        '<div><b>' + mon.length + '</b><span>عدد المصاريف</span></div>' +
      '</div>' +
      '<button class="btn primary wide" data-t-act="exp-add">+ تسجيل مصروف</button>' +
      '<div class="sec" style="margin:16px 0 8px"><h2>توزيع البنود</h2><span class="sec-sub">الشهر ده</span></div>' +
      '<div class="card"><div class="card-body">' + bars + '</div></div>' +
      '<div class="sec" style="margin:16px 0 8px"><h2>قايمة المصاريف</h2><span class="sec-sub">' + tExps().length + '</span></div>' +
      '<div class="stage-settings">' + (list || '<div class="empty">مفيش مصاريف مسجلة</div>') + '</div>';
  }

  /* -------------------------------- المودالات ------------------------------- */
  function tExpModal() {
    var sh = tOpenShift();
    var opts = TCATS.map(function (c) { return '<option value="' + c.k + '">' + esc(c.n) + '</option>'; }).join('');
    var body =
      '<div class="entry-grid">' +
        '<label class="fld"><span>المبلغ</span><input id="t-amt" type="number" step="any" min="0" inputmode="decimal" placeholder="0"></label>' +
        '<label class="fld"><span>البند</span><select id="t-cat" class="sel">' + opts + '</select></label>' +
        '<label class="fld wide"><span>البيان</span><input id="t-note" placeholder="مثال: ورق A4 من المورد"></label>' +
      '</div>' +
      '<label class="fld wide" style="margin-top:10px;display:flex;gap:8px;align-items:center">' +
        '<input id="t-standalone" type="checkbox" style="width:auto"' + (sh ? '' : ' checked') + '>' +
        '<span style="margin:0">مصروف مستقل (مش على الوردية)</span></label>' +
      '<div class="hint" style="margin-top:8px">' + (sh ? 'بيتسجل على وردية ' + dmy(sh.date) + ' وبيتخصم من الخزنة على طول.' : 'مفيش وردية مفتوحة — هيتسجل كمصروف مستقل.') + '</div>';
    openModal('تسجيل مصروف', body,
      '<button class="btn primary" data-t-act="exp-save">تسجيل</button>' +
      '<button class="btn" data-t-act="t-close">إلغاء</button>');
  }

  function tOpenShiftModal() {
    openModal('فتح وردية — ' + dmy(todayISO()),
      '<div class="entry-grid">' +
        '<label class="fld wide"><span>الرصيد الافتتاحي في الدرج</span><input id="t-open" type="number" step="any" min="0" inputmode="decimal" value="' + (tShiftFor(todayISO()) ? num(tShiftFor(todayISO()).opening) : 0) + '"></label>' +
      '</div>' +
      '<div class="hint" style="margin-top:8px">اكتب اللي في الدرج دلوقتي — اللي بيفتح الوردية هو اللي بيكتبه.</div>',
      '<button class="btn primary" data-t-act="shift-open-save">فتح الوردية</button>' +
      '<button class="btn" data-t-act="t-close">إلغاء</button>');
  }

  function tCloseShiftModal() {
    var sh = tOpenShift();
    if (!sh) { toast('مفيش وردية مفتوحة'); return; }
    var exp = tShiftExpected(sh);
    openModal('تقفيل وردية ' + dmy(sh.date),
      '<div class="money-strip" style="margin-bottom:12px">' +
        '<div><b>' + money(exp) + '</b><span>المتوقع</span></div>' +
        '<div><b>' + money(tShiftIn(sh)) + '</b><span>داخل</span></div>' +
        '<div><b>' + money(tShiftOut(sh)) + '</b><span>خارج</span></div>' +
      '</div>' +
      '<div class="entry-grid">' +
        '<label class="fld wide"><span>الفعلي في الدرج</span><input id="t-count" type="number" step="any" min="0" inputmode="decimal" value="' + exp + '"></label>' +
      '</div>' +
      '<div class="hint" style="margin-top:8px">الفرق بيظهر للمدير بس في التقفيل.</div>',
      '<button class="btn primary" data-t-act="shift-close-save">تقفيل</button>' +
      '<button class="btn" data-t-act="t-close">إلغاء</button>');
  }

  /* -------------------------------- الأفعال -------------------------------- */
  document.addEventListener('click', function (ev) {
    var el = ev.target.closest('[data-t-act]');
    if (!el) return;
    var act = el.getAttribute('data-t-act');
    var id = el.getAttribute('data-id') || '';
    if (act === 'exp-add') { tExpModal(); return; }
    if (act === 'shift-open') { tOpenShiftModal(); return; }
    if (act === 'shift-close') { tCloseShiftModal(); return; }
    if (act === 't-close') { closeModal(); return; }
    if (act === 'shift-open-save') {
      var amt = num(val('t-open'));
      var iso = todayISO();
      var sh = tShiftFor(iso);
      if (sh) { sh.opening = amt; sh.by = userName(); }
      else tState().push({ id: uid('sh-'), kind: 'shift', date: iso, opening: amt, by: userName(), at: Date.now(), closedAt: 0 });
      save(); closeModal(); render(); toast('الوردية اتفتحت · الرصيد ' + money(amt));
      return;
    }
    if (act === 'exp-save') {
      var a = num(val('t-amt'));
      if (a <= 0) { toast('اكتب مبلغ أكبر من صفر'); return; }
      var sh2 = tOpenShift();
      var standalone = !!(document.getElementById('t-standalone') || {}).checked || !sh2;
      tState().push({
        id: uid('ex-'), kind: 'exp', at: Date.now(), amount: a, cat: val('t-cat') || 'other',
        note: val('t-note').trim(), by: userName(), standalone: standalone,
        shiftId: standalone ? '' : (sh2 ? sh2.id : '')
      });
      save(); closeModal(); render(); toast('اتسجل مصروف ' + money(a));
      return;
    }
    if (act === 'exp-del') {
      if (!isManager()) { toast('الحذف للمدير بس'); return; }
      db.treasury = tState().filter(function (e) { return e.id !== id; });
      save(); render(); toast('اتشال');
      return;
    }
    if (act === 'shift-close-save') {
      var sh3 = tOpenShift();
      if (!sh3) return;
      var counted = num(val('t-count'));
      sh3.expected = tShiftExpected(sh3);
      sh3.counted = counted;
      sh3.closedAt = Date.now();
      sh3.closedBy = userName();
      save(); closeModal(); render();
      toast('الوردية اتقفلت · الفرق ' + (isManager() ? money(counted - sh3.expected) : 'بيظهر للمدير'));
      return;
    }
  });

  
/* ------------------------------ متابعة الشغل ----------------------------- */
var boardFilter = { stage: 'all', designer: 'all', q: '' };

function boardRows() {
  var rows = openLinesView().map(function (x) {
    var l = x.line, o = x.order, c = cust(o.customerId);
    return { order: o, line: l, customer: c, stage: currentStage(l), hrs: hoursInStage(x), days: daysSince(o.date) };
  }).filter(function (r) {
    if (boardFilter.stage !== 'all' && r.stage !== boardFilter.stage) return false;
    if (boardFilter.designer !== 'all' && (r.line.designer || '') !== boardFilter.designer) return false;
    if (boardFilter.q) {
      var hay = (r.order.no + ' ' + r.customer.name + ' ' + (r.customer.phone || '') + ' ' + r.line.itemName + ' ' + (r.line.desc || '') + ' ' + (r.line.designer || '')).toLowerCase();
      if (hay.indexOf(boardFilter.q.toLowerCase()) < 0) return false;
    }
    return true;
  });
  rows.sort(function (a, b) {
    var ra = a.order.rush ? 1 : 0, rb = b.order.rush ? 1 : 0;
    if (ra !== rb) return rb - ra;
    return b.hrs - a.hrs;
  });
  return rows;
}

function viewBoard() {
  var rows = boardRows();
  var cards = rows.map(function (r) {
    var late = r.hrs > stuckHours(r.stage);
    var age = ageText(r.hrs) || '—';
    return '<a class="orow" href="#/order/' + r.order.id + '">' +
      '<span class="orow-no">' + r.order.no + '</span>' +
      '<span class="orow-main"><b>' + esc(r.customer.name) + ' — ' + esc(r.line.itemName) + '</b>' +
        '<i>' + (r.stage ? esc(stageName(r.stage)) : 'بدون مراحل') + ' · ' + esc(r.line.designer || '—') + ' · كمية ' + money(r.line.qty) + '</i></span>' +
      '<span class="orow-side"><span class="badge ' + (late ? 'red' : 'teal') + '">' + age + '</span></span></a>';
  }).join('');
  return '' +
    '<div class="page-head"><div><h1>متابعة الشغل</h1>' +
      '<div class="sub">' + rows.length + ' سطر لسه مخلصش — الأقدم الأول</div></div>' +
      '<div class="grow"></div><button class="btn sm" data-act="export-board">تصدير Excel</button></div>' +
    '<div class="filters">' +
      '<select data-act="board-stage" class="sel"><option value="all">كل المراحل</option>' +
        activeStages().map(function (s) { return '<option value="' + s.key + '"' + (boardFilter.stage === s.key ? ' selected' : '') + '>' + esc(s.name) + '</option>'; }).join('') + '</select>' +
      '<select data-act="board-designer" class="sel"><option value="all">كل المصممين</option>' +
        designers().map(function (u) { return '<option value="' + esc(u.name) + '"' + (boardFilter.designer === u.name ? ' selected' : '') + '>' + esc(u.name) + '</option>'; }).join('') + '</select>' +
      '<input id="board-q" class="grow" placeholder="دور" value="' + esc(boardFilter.q) + '" data-act="board-search">' +
    '</div>' +
    '<div class="olist">' + (cards || '<div class="empty">مفيش شغل مفتوح</div>') + '</div>';
}

/* -------------------------------- التقارير ------------------------------- */
function stuckRows() {
  return openLinesView().map(function (x) {
    var st = currentStage(x.line);
    if (!st) return null;
    return { x: x, stage: st, hrs: hoursInStage(x), limit: stuckHours(st) };
  }).filter(function (r) { return r && r.hrs > r.limit; })
    .sort(function (a, b) { return (b.hrs - b.limit) - (a.hrs - a.limit); });
}

function holdersDump() {
  var out = {};
  orderLines().forEach(function (x) {
    if (x.line.done || x.order.stopped) return;
    var st = currentStage(x.line);
    var who = db.settings.stageOwner[st] || x.line.designer || 'مش متحدد';
    if (!out[who]) out[who] = { n: 0, oldest: 0, stages: {} };
    out[who].n++;
    out[who].stages[st] = (out[who].stages[st] || 0) + 1;
    out[who].oldest = Math.max(out[who].oldest, hoursInStage(x));
  });
  return out;
}
function viewReports() {
  var stuck = stuckRows();
  var stuckHTML = stuck.slice(0, 12).map(function (r) {
    var l = r.x.line, o = r.x.order;
    var days = Math.floor(r.hrs / 24);
    return '<a class="orow" href="#/order/' + o.id + '">' +
      '<span class="orow-no">' + o.no + '</span>' +
      '<span class="orow-main"><b>' + esc(l.itemName) + ' — ' + esc(cust(o.customerId).name) + '</b>' +
        '<i>' + esc(stageName(r.stage)) + ' · الحد ' + r.limit + ' ساعة</i></span>' +
      '<span class="orow-side"><span class="badge red">' + (days >= 1 ? days + ' يوم' : Math.round(r.hrs) + ' ساعة') + '</span></span></a>';
  }).join('');

  // per customer
  var ordersByCust = {};
  (db.orders || []).forEach(function (o) { if (!o.customerId) return; var k = o.customerId; (ordersByCust[k] = ordersByCust[k] || []).push(o); });
  var perCust = db.customers.map(function (c) {
    var os = ordersByCust[c.id] || [];
    var tot = 0, dep = 0, openN = 0;
    os.forEach(function (o) {
      tot += orderTotal(o); dep += num(o.deposit);
      o.lines.forEach(function (l) { if (!l.done) openN++; });
    });
    return { c: c, orders: os.length, total: tot, dep: dep, rem: Math.max(0, tot - dep), openN: openN };
  }).filter(function (r) { return r.orders > 0; }).sort(function (a, b) { return b.total - a.total; });
  var custHTML = perCust.map(function (r) {
    return '<a class="orow" href="#/customers">' +
      '<span class="orow-no">' + esc(String(r.c.code || '').replace('C-', '')) + '</span>' +
      '<span class="orow-main"><b>' + esc(r.c.name) + '</b><i>' + r.orders + ' طلبية · ' + r.openN + ' سطر شغّال</i></span>' +
      '<span class="orow-side"><b class="num">' + money(r.total) + '</b><i class="rem">باقي ' + money(r.rem) + '</i></span></a>';
  }).join('');

  // per designer
  var perDes = designers().map(function (u) {
    var all = orderLines().filter(function (x) { return (x.line.designer || '') === u.name; });
    var openN = all.filter(function (x) { return !x.line.done; }).length;
    var doneN = all.length - openN;
    return { u: u, all: all.length, openN: openN, doneN: doneN };
  }).sort(function (a, b) { return b.openN - a.openN; });
  var desHTML = perDes.map(function (r) {
    return '<a class="orow" href="#/board">' +
      '<span class="orow-no">' + r.openN + '</span>' +
      '<span class="orow-main"><b>' + esc(r.u.name) + '</b><i>' + r.all + ' سطر مسند · ' + r.doneN + ' خلص</i></span>' +
      '<span class="orow-side"><span class="badge teal">شغّال</span></span></a>';
  }).join('');

  // per stage throughput
  var perStage = activeStages().map(function (s) {
    var passed = 0, waited = 0, waitingNow = 0;
    orderLines().forEach(function (x) {
      (x.line.history || []).forEach(function (h) { if (h.stage === s.key) passed++; });
      if (!x.line.done && !x.order.stopped && currentStage(x.line) === s.key) { waitingNow++; waited += hoursInStage(x); }
    });
    return { s: s, passed: passed, waitingNow: waitingNow, avg: waitingNow ? waited / waitingNow : 0 };
  });
  var stageHTML = perStage.map(function (r) {
    return '<a class="orow" href="#/stage/' + r.s.key + '">' +
      '<span class="orow-no">' + r.waitingNow + '</span>' +
      '<span class="orow-main"><b>' + esc(r.s.name) + '</b><i>' + r.passed + ' حركة عدت · متوسط انتظار ' + Math.round(r.avg) + ' ساعة</i></span>' +
      '<span class="orow-side"><span class="badge gray">طابور</span></span></a>';
  }).join('');

  // الهالك — المُنتج مقابل الصالح
  var wBy = {};
  orderLines().forEach(function (x) {
    var ql = x.line.qtyLog || {};
    Object.keys(ql).forEach(function (k) {
      var r = ql[k]; if (!r) return;
      var b = wBy[k] || (wBy[k] = { req: 0, made: 0, good: 0, n: 0 });
      b.req += num(x.line.qty); b.made += num(r.made); b.good += num(r.good); b.n += 1;
    });
  });
  var wasteHTML = STAGES.filter(function (s) { return wBy[s.key]; }).map(function (s) {
    var b = wBy[s.key], waste = b.made - b.good;
    return '<a class="orow" href="#/stage/' + s.key + '">' +
      '<span class="orow-no">' + b.n + '</span>' +
      '<span class="orow-main"><b>' + esc(s.name) + '</b><i>مطلوب ' + money(b.req) + ' · منتج ' + money(b.made) + ' · صالح ' + money(b.good) + '</i></span>' +
      '<span class="orow-side"><span class="badge ' + (waste > 0 ? 'red' : 'gray') + '">هالك ' + money(waste) + '</span></span></a>';
  }).join('');

  var today = todayISO();
  var todayOrders = db.orders.filter(function (o) { return o.date === today; });
  var takings = takingsOn(today);
  var todayValue = todayOrders.reduce(function (n, o) { return n + orderTotal(o); }, 0);
  var holders = holdersDump();
  var holderRows = Object.keys(holders).map(function (k) { return { name: k, h: holders[k] }; })
    .sort(function (a, b) { return b.h.n - a.h.n; }).slice(0, 10).map(function (r) {
      var st = Object.keys(r.h.stages).map(function (k) { return stageName(k) + ' ' + r.h.stages[k]; }).join(' · ');
      var age = r.h.oldest >= 24 ? Math.floor(r.h.oldest / 24) + ' يوم' : Math.round(r.h.oldest) + ' ساعة';
      return '<a class="orow" href="#/board">' +
        '<span class="orow-no">' + r.h.n + '</span>' +
        '<span class="orow-main"><b>' + esc(r.name) + '</b><i>' + esc(st) + '</i></span>' +
        '<span class="orow-side"><span class="badge ' + (r.h.oldest > 48 ? 'red' : 'gray') + '">أقدم شغل ' + age + '</span></span></a>';
    }).join('');

  return '' +
    '<div class="page-head"><div><h1>التقارير</h1><div class="sub">اضغط تصدير لأي تقرير ينزل Excel</div></div>' +
      '<div class="grow"></div><button class="btn sm" data-act="export-dashboard">تصدير لوحة المدير</button></div>' +
    '<div class="olist" style="margin-top:10px">' +
      '<a class="orow" href="#/done"><span class="orow-no">10</span><span class="orow-main"><b>منفذه — لكل مرحلة</b><i>الشغل اللي خلص في كل مرحلة، بفترة وفلتر</i></span><span class="orow-side"><span class="badge teal">تقرير</span></span></a>' +
      '<a class="orow" href="#/custdel"><span class="orow-no">2</span><span class="orow-main"><b>تسليمات العملاء</b><i>اللي اتسلّم للعملاء، لكل عميل</i></span><span class="orow-side"><span class="badge teal">تقرير</span></span></a>' +
      '<a class="orow" href="#/daysum"><span class="orow-no">1</span><span class="orow-main"><b>ملخص العمليات</b><i>يوم بيوم: طلبيات · تحصيل · حركة مراحل</i></span><span class="orow-side"><span class="badge teal">تقرير</span></span></a>' +
      '<a class="orow" href="#/printrep"><span class="orow-no">2</span><span class="orow-main"><b>متابعة أوردرات الطباعة</b><i>مستني / اتطبع · لكل قسم طباعة</i></span><span class="orow-side"><span class="badge teal">تقرير</span></span></a>' +
      '<a class="orow" href="#/machrep"><span class="orow-no">1</span><span class="orow-main"><b>متابعة أوردرات المكن</b><i>سطور المكن على قسم الطباعة</i></span><span class="orow-side"><span class="badge teal">تقرير</span></span></a>' +
      '<a class="orow" href="#/itemrep"><span class="orow-no">33</span><span class="orow-main"><b>تحليلي الأصناف</b><i>كمية وقيمة كل صنف في الفترة</i></span><span class="orow-side"><span class="badge teal">تقرير</span></span></a>' +
    '</div>' +
    '<div class="money-strip">' +
      '<div><b>' + money(takings) + '</b><span>تحصيل النهاردة</span></div>' +
      '<div><b>' + money(todayValue) + '</b><span>قيمة طلبيات النهاردة</span></div>' +
      '<div><b>' + todayOrders.length + '</b><span>عدد الطلبيات</span></div>' +
      '<div><b>' + stuck.length + '</b><span>سطر متأخر</span></div>' +
    '</div>' +
    '<div class="sec"><h2>الهالك — المُنتج والصالح</h2><span class="sec-sub">من تسجيل الكميات في المراحل</span></div>' +
    '<div class="card"><div class="card-body">' + (wasteHTML || '<div class="empty">لسه مفيش كميات مسجلة — سجّلها من شاشة المرحلة بزر «الكمية»</div>') + '</div></div>' +
    ((!db.settings.lastBackup || (Date.now() - db.settings.lastBackup) > 7 * 864e5)
      ? '<div class="note">عدّى أسبوع من غير نسخة احتياطية. <a href="#/settings">خد نسخة من الإعدادات</a></div>'
      : '') +
    '<div class="sec"><h2>مين ماسك الشغل</h2><span class="sec-sub">السطور المفتوحة لكل واحد وأقدم شغل عنده</span></div>' +
    '<div class="olist">' + (holderRows || '<div class="empty">مفيش شغل مفتوح</div>') + '</div>' +

    '<div class="sec"><h2>شغل متأخر</h2><span class="sec-sub">' + stuck.length + ' سطر عدّى الحد المسموح</span>' +
      '<a class="sec-link" href="#" data-act="export-stuck">تصدير</a></div>' +
    '<div class="olist">' + (stuckHTML || '<div class="empty">مفيش شغل متأخر — تمام</div>') + '</div>' +

    '<div class="sec"><h2>العملاء</h2><a class="sec-link" href="#" data-act="export-customers">تصدير</a></div>' +
    '<div class="olist">' + (custHTML || '<div class="empty">مفيش بيانات</div>') + '</div>' +

    '<div class="sec"><h2>المصممين</h2><a class="sec-link" href="#" data-act="export-designers">تصدير</a></div>' +
    '<div class="olist">' + desHTML + '</div>' +

    '<div class="sec"><h2>إنتاجية المراحل</h2><a class="sec-link" href="#" data-act="export-stages">تصدير</a></div>' +
    '<div class="olist">' + stageHTML + '</div>';
}

/* ------------------------------- التنبيهات ------------------------------- */
/* ------------------------- تقفيل اليوم + شاشة الورشة --------------------- */
function todayOrders() { var t = todayISO(); return db.orders.filter(function (o) { return o.date === t; }); }
function paymentsOn(iso) {
  var out = [];
  db.orders.forEach(function (o) {
    var pays = o.payments || [];
    if (pays.length) {
      pays.forEach(function (py) { if (isoLocal(py.at) === iso) out.push({ order: o, pay: py }); });
    } else if (o.date === iso && num(o.deposit) > 0) {
      out.push({ order: o, pay: { at: Date.now(), amount: num(o.deposit), by: o.createdBy || '', note: 'عربون مع الطلبية' } });
    }
  });
  return out.sort(function (a, b) { return (b.pay.at || 0) - (a.pay.at || 0); });
}
function takingsOn(iso) {
  var t = 0;
  db.orders.forEach(function (o) {
    var pays = o.payments || [];
    if (pays.length) {
      pays.forEach(function (p) { if (isoLocal(p.at) === iso) t += num(p.amount); });
    } else if (o.date === iso) {
      t += num(o.deposit);
    }
  });
  return t;
}
function orderPaid(o) {
  var p = num(o.deposit) || 0;
  (o.payments || []).forEach(function (x) { p += num(x.amount) || 0; });
  return p;
}
function orderMoney(o) { var t = orderTotal(o), pd = orderPaid(o); return { tot: t, paid: pd, rem: Math.max(0, t - pd) }; }
function moneyLineHTML(o) {
  var m = orderMoney(o);
  return '<div class="mln">' +
    '<span>إجمالي <b>' + money(m.tot) + '</b></span>' +
    '<span>مسدد <b>' + money(m.paid) + '</b></span>' +
    '<span class="' + (m.rem > 0 ? 'due' : 'ok') + '">باقي <b>' + money(m.rem) + '</b></span></div>';
}
function owedTotal() { var t = 0; db.orders.forEach(function (o) { if (o.stopped) return; t += orderMoney(o).rem; }); return t; }
function owedStopped() { var t = 0; db.orders.forEach(function (o) { if (!o.stopped) return; t += Math.max(0, orderTotal(o) - num(o.deposit)); }); return t; }
function lastClose() { var c = db.settings.closings || []; return c.length ? c[c.length - 1] : null; }
function viewClose() {
  var t = todayISO();
  var list = todayOrders().sort(function (a, b) { return b.no - a.no; });
  var val = 0;
  list.forEach(function (o) { val += orderTotal(o); });
  var cash = takingsOn(t);
  var lc = lastClose();
  var closedToday = lc && lc.date === t;
  var rows = list.map(function (o) {
    var c = cust(o.customerId), tot = orderTotal(o), dep = num(o.deposit);
    return '<tr><td class="num">' + o.no + '</td><td>' + esc(c.name) + '</td>' +
      '<td class="num">' + money(tot) + '</td><td class="num">' + money(dep) + '</td>' +
      '<td class="num">' + money(Math.max(0, tot - dep)) + '</td></tr>';
  }).join('');
  var hist = (db.settings.closings || []).slice(-5).reverse().map(function (c) {
    return '<div class="srow"><span class="srow-name">' + dmy(c.date) + ' — ' + esc(c.by) + '<i>' + dmyhm(c.at) + (c.note ? ' · ' + esc(c.note) : '') + '</i></span>' +
      '<span class="badge teal">' + money(c.cash) + '</span></div>';
  }).join('');
  var pays = paymentsOn(t);
  var payRows = pays.map(function (x) {
    return '<div class="srow"><span class="srow-name">' + x.order.no + ' · ' + esc(cust(x.order.customerId).name) +
      '<i>' + dmyhm(x.pay.at) + ' · ' + esc(x.pay.by || '') + (x.pay.note ? ' · ' + esc(x.pay.note) : '') + '</i></span>' +
      '<b>' + money(x.pay.amount) + '</b></div>';
  }).join('');
  return '<div class="page-head"><div><h1>تقفيل اليوم</h1><div class="sub">' + dmy(t) + ' · ' + list.length + ' طلبية النهاردة</div></div>' +
      '<div class="grow"></div>' + (closedToday ? '<span class="badge green">اتقفل</span>' : '<span class="badge gold">مفتوح</span>') +
      '<a class="btn sm" href="#/closeprint/' + t + '">طباعة التقفيل</a></div>' +
    '<div class="money-strip">' +
      '<div><b>' + money(cash) + '</b><span>كاش داخل النهاردة</span></div>' +
      '<div><b>' + money(val) + '</b><span>قيمة طلبيات النهاردة</span></div>' +
      '<div><b>' + money(owedTotal()) + '</b><span>إجمالي اللي على العملاء</span></div>' +
      (owedStopped() > 0 ? '<div><b>' + money(owedStopped()) + '</b><span>على طلبيات موقوفة (مش داخل في الرقم)</span></div>' : '') +
    '</div>' +
    '<div class="card"><div class="card-body">' +
      (rows ? '<div class="table-wrap"><table class="tbl"><thead><tr><th>طلبية</th><th>العميل</th><th>الإجمالي</th><th>مدفوع</th><th>الباقي</th></tr></thead><tbody>' + rows + '</tbody></table></div>'
            : '<div class="empty">مفيش طلبيات النهاردة</div>') +
    '</div></div>' +
    '<div class="card"><div class="card-body">' +
      '<div class="sec" style="margin:0 0 8px"><h2>تحصيلات النهاردة</h2><span class="sec-sub">' + pays.length + ' دفعة · ' + money(cash) + '</span></div>' +
      (payRows || '<div class="empty">مفيش تحصيل النهاردة</div>') +
    '</div></div>' +
    '<div class="card"><div class="card-body">' +
      '<div class="sec"><h2>توقيع التقفيل</h2><span class="sec-sub">اسم اللي بيراجع الكاش</span></div>' +
      '<div class="entry-grid">' +
        '<label class="fld"><span>اللي قفل</span><input id="cl-by" value="' + esc(userName()) + '"></label>' +
        '<label class="fld wide"><span>ملاحظات</span><input id="cl-note" placeholder="فرق كاش / أي حاجة"></label>' +
      '</div>' +
      '<div class="savebar" style="margin-top:12px"><button class="btn primary" data-act="close-save">اقفل اليوم</button></div>' +
    '</div></div>' +
    (hist ? '<div class="card"><div class="card-body"><div class="sec"><h2>آخر تقفيلات</h2></div>' + hist + '</div></div>' : '');
}

function viewClosePrint(iso) {
  iso = iso || todayISO();
  var list = db.orders.filter(function (o) { return o.date === iso; }).sort(function (a, b) { return b.no - a.no; });
  var val = 0;
  list.forEach(function (o) { val += orderTotal(o); });
  var cash = takingsOn(iso);
  var pays = paymentsOn(iso);
  var orderRows = list.map(function (o) {
    var c = cust(o.customerId), tot = orderTotal(o), dep = num(o.deposit);
    return '<tr><td class="mono">' + o.no + '</td><td>' + esc(c.name) + '</td>' +
      '<td class="num">' + money(tot) + '</td><td class="num">' + money(dep) + '</td>' +
      '<td class="num">' + money(Math.max(0, tot - dep)) + '</td></tr>';
  }).join('');
  var payRows = pays.map(function (x) {
    return '<tr><td class="mono">' + x.order.no + '</td><td>' + esc(cust(x.order.customerId).name) + '</td>' +
      '<td>' + dmyhm(x.pay.at) + '</td><td>' + esc(x.pay.by || '') + '</td>' +
      '<td>' + esc(x.pay.note || '') + '</td><td class="num"><b>' + money(x.pay.amount) + '</b></td></tr>';
  }).join('');
  return '<div class="no-print"><div class="print-toolbar">' +
      '<a class="btn" href="#/close">رجوع</a>' +
      '<button class="btn primary" data-act="do-print">طباعة</button>' +
      '<span class="hint">تقفيل يوم ' + dmy(iso) + '</span>' +
    '</div></div>' +
    '<div class="docsheet">' +
      '<div class="dochead"><div><b>' + esc(db.settings.shop) + '</b><span>فرع ' + esc(db.settings.branch) + '</span></div>' +
        '<div class="docno"><b>تقفيل يوم</b><span>' + dmy(iso) + '</span></div></div>' +
      '<div class="cclose-sum">' +
        '<div><b>' + money(cash) + '</b><span>كاش داخل</span></div>' +
        '<div><b>' + money(val) + '</b><span>قيمة طلبيات اليوم</span></div>' +
        '<div><b>' + list.length + '</b><span>عدد الطلبيات</span></div>' +
        '<div><b>' + money(owedTotal()) + '</b><span>إجمالي اللي على العملاء</span></div>' +
      '</div>' +
      '<div class="sec" style="margin:14px 0 6px"><h2>التحصيلات</h2></div>' +
      '<table class="tbl doctbl"><thead><tr><th>طلبية</th><th>العميل</th><th>الوقت</th><th>حصّل</th><th>ملاحظة</th><th>المبلغ</th></tr></thead>' +
      '<tbody>' + (payRows || '<tr><td colspan="6" class="empty">مفيش تحصيل</td></tr>') + '</tbody></table>' +
      '<div class="sec" style="margin:14px 0 6px"><h2>طلبيات اليوم</h2></div>' +
      '<table class="tbl doctbl"><thead><tr><th>طلبية</th><th>العميل</th><th>الإجمالي</th><th>مدفوع</th><th>الباقي</th></tr></thead>' +
      '<tbody>' + (orderRows || '<tr><td colspan="5" class="empty">مفيش طلبيات</td></tr>') + '</tbody></table>' +
      '<div class="docsign"><span>توقيع اللي قفل</span><span>توقيع المراجع</span></div>' +
    '</div>';
}
var wsTimer = null;
var wsStage = '';
function startWorkshopTimer() {
  if (wsTimer) return;
  wsTimer = setInterval(function () {
    if (route.name !== 'workshop') { clearInterval(wsTimer); wsTimer = null; return; }
    api('pullHot', { hot: 1 }).then(function (r) {
      if (r && r.ok && r.db && r.db.orders) { mergeOrders(r.db.orders); render(); }
    }).catch(function () {});
  }, 60000);
}
function workshopQueue(key) {
  return orderLines().filter(function (x) {
    return !x.line.done && !x.order.stopped && lineHasQueue(x) && currentStage(x.line) === key;
  }).sort(function (a, b) {
    var ra = a.order.rush ? 1 : 0, rb = b.order.rush ? 1 : 0;
    if (ra !== rb) return rb - ra;
    return hoursInStage(b) - hoursInStage(a);
  });
}
function boxQueue(stage) {
  return orderLines().filter(function (x) {
    if (x.line.done || x.order.stopped) return false;
    var l = x.line;
    /* السطر الجاي من الميزان: طابور الميزان هو الحقيقة، مش خطة الصنف */
    if (l.curStages === undefined && (l.plan || []).indexOf(stage) < 0) return false;
    if (lineTicked(l, stage)) return false;
    if (!lineHasQueue(x)) return false;
    if (!matchesView(l)) return false;   /* مصمم مختار = سطوره بس */
    /* الصندوق بيعرض اللي «دلوقتي» واقف على المرحلة دي */
    return currentStage(l) === stage;
  }).sort(function (a, b) {
    var ra = a.order.rush ? 1 : 0, rb = b.order.rush ? 1 : 0;
    if (ra !== rb) return rb - ra;
    return hoursInStage(b) - hoursInStage(a);
  });
}
function waitOpen() { return (db.waiting || []).filter(function (w) { return !w.done; }); }
function viewWaiting() {
  var list = (db.waiting || []).slice().sort(function (a, b) { return b.no - a.no; });
  var openN = waitOpen().length;
  var rows = list.slice(0, 200).map(function (w) {
    return '<div class="orow' + (w.done ? ' done-row' : '') + '">' +
      '<span class="orow-no mono">' + w.no + '</span>' +
      '<span class="orow-main"><b>' + esc(w.name || 'بدون اسم') + '</b>' +
        '<i>' + dmy(w.date) + (w.phone ? ' · ' + esc(w.phone) : ' · مفيش موبايل') + (w.note ? ' · ' + esc(w.note) : '') + '</i>' +
        '<i>' + (w.done ? '<span class="badge teal">تم التنفيذ</span>' : '<span class="badge gold">مستني</span>') +
          (w.sales ? ' <span class="badge">مبيعات: ' + esc(w.sales) + '</span>' : '') +
          (w.orderNo ? ' <span class="badge">طلبية ' + w.orderNo + '</span>' : '') + '</i></span>' +
      '<span class="orow-side">' +
        (!w.done ? '<button class="btn sm primary" data-act="wait-convert" data-id="' + w.id + '">حوّلها لطلبية</button>' : '') +
        '<button class="btn sm" data-act="wait-sales" data-id="' + w.id + '">' + (w.sales ? 'شيل المبيعات' : 'مبيعات') + '</button>' +
        '<button class="btn sm' + (w.done ? '' : ' gold') + '" data-act="wait-done" data-id="' + w.id + '">' + (w.done ? 'رجّعها' : 'تم التنفيذ') + '</button>' +
        (isManager() ? '<button class="btn sm danger" data-act="wait-del" data-id="' + w.id + '">حذف</button>' : '') +
      '</span></div>';
  }).join('');
  return '<div class="page-head"><div><h1>انتظار عميل</h1><div class="sub">' + openN + ' مستني · ' + list.length + ' إجمالي</div></div></div>' +
    '<div class="card"><div class="card-body"><div class="entry-grid">' +
      '<label class="fld"><span>اسم العميل</span><input id="w-name" placeholder="اسم اللي جه يسأل"></label>' +
      '<label class="fld"><span>الموبايل</span><input id="w-phone" dir="ltr" inputmode="tel" placeholder="01xxxxxxxxx"></label>' +
      '<label class="fld wide"><span>ملاحظات</span><input id="w-note" placeholder="عايز إيه / ساب تصميم / رجع امتى"></label>' +
    '</div><div class="entry-foot"><button class="btn primary" data-act="wait-add">سجّل انتظار</button>' +
      '<span class="err" id="w-err"></span></div></div></div>' +
    '<div class="olist">' + (rows || '<div class="empty">مفيش حد مستني</div>') + '</div>';
}
var moveFilter = { from: '', to: '', dept: 'all', item: 'all', page: 0 };
var MOVE_PAGE = 13;
function movementRows() {
  var from = moveFilter.from ? new Date(moveFilter.from + 'T00:00:00').getTime() : null;
  var to = moveFilter.to ? new Date(moveFilter.to + 'T23:59:59').getTime() : null;
  return orderLines().filter(function (x) {
    if (x.line.done || x.order.stopped) return false;
    /* زي الميزان: الحركة غير المنفذة = السطور اللي واقفة على مرحلة في الشاشات */
    if (!lineHasQueue(x)) return false;
    var t = x.order.createdAt || dateMs(x.order.date) || 0;
    if (from && t < from) return false;
    if (to && t > to) return false;
    if (moveFilter.dept !== 'all' && String(x.line.departmentCode || '') !== moveFilter.dept) return false;
    if (moveFilter.item !== 'all' && String(x.line.itemCode || '') !== moveFilter.item) return false;
    if (!matchesView(x.line)) return false;
    return true;
  }).sort(function (a, b) {
    var ta = a.order.createdAt || dateMs(a.order.date) || 0, tb = b.order.createdAt || dateMs(b.order.date) || 0;
    return tb - ta;
  });
}
function viewMovement() {
  if (!isManager()) return '<div class="card"><div class="card-body empty">حركة الطلبيات للمدير بس.</div></div>';
  var rows = movementRows();
  var tQty = 0, tVal = 0, seenO = {};
  rows.forEach(function (x) {
    tQty += num(x.line.qty);
    if (!seenO[x.order.id]) { seenO[x.order.id] = 1; tVal += orderTotal(x.order); }
  });
  var tOrders = Object.keys(seenO).length;
  var pages = Math.max(1, Math.ceil(rows.length / MOVE_PAGE));
  if (moveFilter.page >= pages) moveFilter.page = pages - 1;
  var pageRows = rows.slice(moveFilter.page * MOVE_PAGE, moveFilter.page * MOVE_PAGE + MOVE_PAGE);
  var depts = [];
  db.departments.forEach(function (dp) { depts.push('<option value="' + esc(dp.code) + '"' + (moveFilter.dept === String(dp.code) ? ' selected' : '') + '>' + esc(dp.name) + '</option>'); });
  var items = db.items.map(function (it) { return '<option value="' + esc(it.code) + '"' + (moveFilter.item === String(it.code) ? ' selected' : '') + '>' + esc(it.name) + '</option>'; }).join('');
  var head = '<tr><th>الطلبية</th><th>تاريخ الدخول</th><th>الاسم</th><th>الإجمالي</th><th>المسدد</th><th>الباقي</th><th>المصمم</th><th>الكمية</th><th>الصنف</th><th>رقم الصنف</th>' +
    activeStages().map(function (st) { return '<th class="tickcol">' + esc(st.name) + '</th>'; }).join('') + '</tr>';
  var body = pageRows.map(function (x) {
    var l = x.line, o = x.order, c = cust(o.customerId);
    var when = o.createdAt ? dmyhm(o.createdAt) : (o.date ? dmy(o.date) : '');
    return '<tr>' +
      '<td><a class="olink" href="#/order/' + o.id + '">' + o.no + '</a></td>' +
      '<td class="mono">' + esc(when) + '</td>' +
      '<td>' + esc(c.name) + '</td>' +
      (function () { var m = orderMoney(o); return '<td class="num">' + money(m.tot) + '</td><td class="num">' + money(m.paid) + '</td><td class="num">' + money(m.rem) + '</td>'; })() +
      '<td>' + esc(l.designer || '—') + '</td>' +
      '<td class="num">' + money(l.qty) + '</td>' +
      '<td>' + esc(l.itemName) + '</td>' +
      '<td class="num mono">' + esc(l.serial || '') + '</td>' +
      activeStages().map(function (st) {
        var inPlan = (l.plan || []).indexOf(st.key) >= 0;
        if (!inPlan) return '<td class="tickcol na"></td>';
        return '<td class="tickcol">' + (lineTicked(l, st.key) ? '<span class="tk">✓</span>' : '<span class="tk empty"></span>') + '</td>';
      }).join('') +
      '</tr>';
  }).join('');
  return '<div class="page-head"><div><h1>حركة الطلبيات</h1><div class="sub">' + rows.length + ' سطر غير منفذ · صفحة ' + (moveFilter.page + 1) + ' من ' + pages + '</div></div>' +
      '<div class="grow"></div><button class="btn sm" data-act="move-export">Excel</button><button class="btn sm" data-act="move-print">طباعة</button></div>' +
    '<div class="filters">' +
      '<label class="fld" style="max-width:160px"><span>من</span><input type="date" id="mv-from" value="' + esc(moveFilter.from) + '" data-act="move-date"></label>' +
      '<label class="fld" style="max-width:160px"><span>إلى</span><input type="date" id="mv-to" value="' + esc(moveFilter.to) + '" data-act="move-date"></label>' +
      '<select class="sel" data-act="move-dept"><option value="all">كل الأقسام</option>' + depts + '</select>' +
      '<select class="sel" data-act="move-item"><option value="all">كل الأصناف</option>' + items + '</select>' +
      '<button class="btn sm" data-act="move-clear">مسح الفلاتر</button>' +
    '</div>' +
    '<div class="mvtot">' +
      '<div><b>' + rows.length + '</b><span>سطر في الفترة</span></div>' +
      '<div><b>' + tOrders + '</b><span>طلبية</span></div>' +
      '<div><b>' + money(tQty) + '</b><span>مجموع الكمية</span></div>' +
      '<div><b>' + money(tVal) + '</b><span>إجمالي الطلبيات</span></div>' +
    '</div>' +
    '<div class="card"><div class="card-body"><div class="table-wrap mvw"><table class="tbl movetbl" id="move-tbl">' +
    '<thead>' + head + '</thead><tbody>' + (body || '<tr><td colspan="' + (7 + STAGES.length) + '" class="empty">مفيش سطور في الفترة دي</td></tr>') + '</tbody></table></div>' +
    '<div class="pager">' +
      '<button class="btn sm" data-act="move-page" data-id="' + (moveFilter.page - 1) + '"' + (moveFilter.page <= 0 ? ' disabled' : '') + '>السابق</button>' +
      '<span class="hint">' + (moveFilter.page + 1) + ' / ' + pages + '</span>' +
      '<button class="btn sm" data-act="move-page" data-id="' + (moveFilter.page + 1) + '"' + (moveFilter.page >= pages - 1 ? ' disabled' : '') + '>التالي</button>' +
    '</div></div></div>';
}
var docsFilter = { from: '', to: '' };
function viewDocs() {
  if (!(isManager() || hasPerm('print'))) return '<div class="card"><div class="card-body empty">المستندات للمدير أو الطباعة بس.</div></div>';
  var from = docsFilter.from ? new Date(docsFilter.from + 'T00:00:00').getTime() : null;
  var to = docsFilter.to ? new Date(docsFilter.to + 'T23:59:59').getTime() : null;
  var list = (db.documents || []).filter(function (d) {
    if (from && d.at < from) return false;
    if (to && d.at > to) return false;
    return true;
  }).sort(function (a, b) { return b.no - a.no; });
  var rows = list.slice(0, 300).map(function (d) {
    return '<tr><td class="mono"><a class="olink" href="#/doc/' + d.no + '">' + d.no + '</a></td><td>' + dmyhm(d.at) + '</td>' +
      '<td><a class="olink" href="#/order/' + d.orderId + '">' + esc(d.orderNo) + '</a></td>' +
      '<td>' + esc(stageName(d.stage)) + '</td><td>' + esc(d.itemName) + '</td>' +
      '<td class="num">' + money(d.qty) + '</td><td>' + esc(d.by) + '</td></tr>';
  }).join('');
  return '<div class="page-head"><div><h1>المستندات</h1><div class="sub">' + list.length + ' مستند' +
      (list.length > 300 ? ' — بيتعرض آخر 300' : '') + '</div></div>' +
      '<div class="grow"></div><button class="btn sm" data-act="docs-print">طباعة</button></div>' +
    '<div class="filters">' +
      '<label class="fld" style="max-width:170px"><span>من تاريخ</span><input type="date" id="docs-from" value="' + esc(docsFilter.from) + '" data-act="docs-date"></label>' +
      '<label class="fld" style="max-width:170px"><span>إلى تاريخ</span><input type="date" id="docs-to" value="' + esc(docsFilter.to) + '" data-act="docs-date"></label>' +
      '<button class="btn sm" data-act="docs-clear">كل الفترة</button>' +
    '</div>' +
    '<div class="card"><div class="card-body"><div class="table-wrap"><table class="tbl" id="docs-tbl">' +
    '<thead><tr><th>المستند</th><th>التاريخ</th><th>الطلبية</th><th>المرحلة</th><th>الصنف</th><th>الكمية</th><th>بواسطة</th></tr></thead>' +
    '<tbody>' + (rows || '<tr><td colspan="7" class="empty">مفيش مستندات في الفترة دي</td></tr>') + '</tbody></table></div></div></div>';
}
function viewBox(key) {
  var b = boxByKey(key);
  if (!b) return '<div class="card"><div class="card-body empty">صندوق غير معروف</div></div>';
  if (!hasPerm(b.perm)) return '<div class="card"><div class="card-body empty">الصندوق ده مش من شغلك.</div></div>';
  var q = boxQueue(b.stage);
  var notReady = orderLines().filter(function (x) {
    var l = x.line;
    if (l.done || x.order.stopped) return false;
    if (l.curStages !== undefined) return false;
    if ((l.plan || []).indexOf(b.stage) < 0) return false;
    if (lineTicked(l, b.stage)) return false;
    if (!matchesView(l)) return false;
    if (!lineHasQueue(x)) return false;
    return linePending(l).indexOf(b.stage) < 0;
  }).length;
  var owner = db.settings.stageOwner[b.stage] || '';
  var cards = q.map(function (x) {
    var l = x.line, o = x.order, c = cust(o.customerId);
    var hrs = hoursInStage(x);
    var age = stageAge(x);
    var nextTxt = nextStageOf(l) ? stageName(nextStageOf(l)) : 'إغلاق السطر';
    var head = '<div class="qhead">' +
        '<div class="qqty">' + money(l.qty) + '</div>' +
        '<div class="qmain"><b>' + esc(l.itemName) + '</b>' +
          '<i>' + (o.customerId ? esc(c.name) : 'بدون عميل') + ' · <a class="olink" href="#/order/' + o.id + '">طلبية <span class="mono">' + o.no + '</span></a></i>' +
          '<i class="planline">' + esc(stageLabel(l)) + '</i>' +
          (lastDocOf(l) ? '<i class="planline docline">مستند <span class="mono">' + lastDocOf(l).no + '</span> · ' + esc(stageName(lastDocOf(l).stage)) + '</i>' : '') + '</div>' +
        (age ? '<div class="qage' + (hrs > stuckHours(b.stage) ? ' over' : '') + '">' + age + '</div>' : '') + '</div>';
    var acts = '';
    if (key === 'receive') {
      acts = '<button class="btn primary big" data-act="line-pass" data-id="' + l.id + '">تم الاستقبال ← ' + esc(nextTxt) + '</button>' +
             '<a class="btn" href="#/order/' + o.id + '">الطلبية</a>';
    } else if (key === 'print') {
      acts = '<button class="btn primary big" data-act="line-record" data-id="' + l.id + '">خلصت ← ' + esc(nextTxt) + '</button>' +
             '<button class="btn danger" data-act="reprint" data-id="' + l.id + '">إعادة طباعة' + (reprintCount(l) ? ' (' + reprintCount(l) + ')' : '') + '</button>';
    } else {
      var rem = Math.max(0, orderTotal(o) - num(o.deposit));
      acts = '<button class="btn primary big" data-act="line-record" data-id="' + l.id + '">تم التسليم</button>' +
             (o.customerId ? '<button class="btn gold" data-act="wa-ready" data-id="' + o.id + '">واتساب جاهز</button>' : '') +
             '<a class="btn" href="#/order/' + o.id + '">الطلبية</a>';
    }
    var extra = '';
    if (key === 'receive') {
      extra = (l.desc ? '<div class="qdesc">' + esc(l.desc) + '</div>' : '') +
              (l.note ? '<div class="qdesc">' + esc(l.note) + '</div>' : '') +
              (l.image ? '<img class="qthumb" src="' + l.image + '" alt="">' : '<div class="qdesc">مفيش صورة تصميم مرفوعة</div>');
    } else if (key === 'print') {
      extra = (l.image ? '<img class="qthumb big" src="' + l.image + '" alt="">' : '<div class="qdesc">مفيش صورة تصميم مرفوعة</div>') +
              (l.desc ? '<div class="qdesc">' + esc(l.desc) + '</div>' : '') +
              (l.material ? '<div class="qdesc">الخامة: ' + esc(l.material) + '</div>' : '') +
              '<div class="qdesc">المصمم: ' + esc(l.designer || '—') + '</div>';
    } else {
      var rem2 = Math.max(0, orderTotal(o) - num(o.deposit));
      extra = '<div class="qdesc">' + (o.customerId ? esc(c.phone || 'بدون رقم') : 'بدون عميل متسجل') + '</div>' +
              '<div class="qdesc">الباقي: <b>' + money(rem2) + '</b>' + (unpricedCount(o) ? ' (في سطر بدون سعر)' : '') + '</div>';
    }
    return '<div class="qcard ws-card' + (o.rush ? ' rush' : '') + '">' + head + extra + '<div class="qacts">' + acts + '</div></div>';
  }).join('');
  var mine = myBoxes().map(function (x) {
    return '<a class="chip ' + (x.key === key ? 'on' : '') + '" href="#/box/' + x.key + '">' + esc(x.name) + '</a>';
  }).join('');
  return '<div class="page-head"><div><h1>صندوق ' + esc(b.name) + '</h1>' +
      '<div class="sub">' + q.length + ' سطر مستني' + (owner ? ' · المسؤول: ' + esc(owner) : '') +
        (notReady ? ' · وفيه ' + notReady + ' لسه مستنيين مراحل قبلها' : '') + '</div></div>' +
      '<div class="grow"></div><a class="btn sm" href="#/stages">كل المراحل</a></div>' +
    (myBoxes().length > 1 ? '<div class="filters">' + mine + '</div>' : '') +
    '<div class="ws-list">' + (cards || '<div class="empty">مفيش شغل واقف في الصندوق ده</div>') + '</div>';
}
function viewWorkshop() {
  if (!wsStage) wsStage = myRole() === 'print' ? 'print' : 'print';
  var chips = activeStages().map(function (st) {
    return '<button class="chip ' + (wsStage === st.key ? 'on' : '') + '" data-act="ws-stage" data-id="' + st.key + '">' + esc(st.name) + '</button>';
  }).join('');
  var q = workshopQueue(wsStage);
  var cards = q.map(function (x) {
    var l = x.line, o = x.order, c = cust(o.customerId);
    var hrs = hoursInStage(x);
    var nextTxt = nextStageOf(l) ? stageName(nextStageOf(l)) : 'إغلاق السطر';
    return '<div class="qcard ws-card' + (o.rush ? ' rush' : '') + '">' +
      '<div class="qhead"><div class="qqty">' + money(l.qty) + '</div>' +
        '<div class="qmain"><b>' + esc(l.itemName) + '</b>' +
        '<i>' + esc(c.name) + ' · طلبية ' + o.no + (o.rush ? ' · مستعجل' : '') + '</i></div>' +
        (ageText(hrs) ? '<div class="qage' + (hrs > stuckHours(wsStage) ? ' over' : '') + '">' + ageText(hrs) + '</div>' : '') + '</div>' +
      (l.desc ? '<div class="qdesc">' + esc(l.desc) + '</div>' : '') +
      (l.image ? '<img class="qthumb" src="' + l.image + '" alt="">' : '') +
      '<div class="qacts"><button class="btn primary big" data-act="line-record" data-id="' + l.id + '">خلصت ← ' + esc(nextTxt) + '</button></div>' +
    '</div>';
  }).join('');
  return '<div class="page-head"><div><h1>شاشة الورشة</h1><div class="sub">' + esc(stageName(wsStage)) + ' · بتتحدث لوحدها كل دقيقة</div></div>' +
      '<div class="grow"></div><a class="btn sm" href="#/stages">كل المراحل</a></div>' +
    '<div class="filters">' + chips + '</div>' +
    '<div class="ws-list">' + (cards || '<div class="empty">مفيش شغل واقف على المرحلة دي</div>') + '</div>';
}

function viewNotifs() {
  var mine = db.notifications.filter(function (n) { return n.to === userName(); });
  var list = mine.slice(0, 60).map(function (n) {
    var ph = n.phone || teamPhone(n.to);
    var wa = ph ? '<a class="btn sm" href="' + waSendLink(ph, n.text) + '" target="_blank" rel="noopener">واتساب</a>' : '';
    return '<div class="orow' + (n.read ? '' : ' unread') + '">' +
      '<a class="orow-main" href="' + (n.link || '#/home') + '"><b>' + esc(n.text) + '</b><i>' + dmyhm(n.at) + (n.to ? ' · لـ ' + esc(n.to) : '') + '</i></a>' +
      '<span class="orow-side">' + wa + '</span></div>';
  }).join('');
  return '<div class="page-head"><div><h1>التنبيهات</h1><div class="sub">' + mine.filter(function (n) { return !n.read; }).length + ' جديد</div></div>' +
      '<div class="grow"></div><button class="btn sm" data-act="notifs-read">علّم الكل مقروء</button></div>' +
    '<div class="olist">' + (list || '<div class="empty">مفيش تنبيهات</div>') + '</div>';
}

/* --------------------------------- بحث ---------------------------------- */
function viewSearch(q) {
  q = String(q || '').trim();
  var low = q.toLowerCase();
  var nq = normNo(q);
  var LIM = 20;
  var os = db.orders.filter(function (o) {
    var c = cust(o.customerId);
    var hay = (o.no + ' ' + (o.mizanNo || '') + ' ' + c.name + ' ' + c.code + ' ' + (c.phone || '') + ' ' + (c.mobile || '')).toLowerCase();
    if (hay.indexOf(low) >= 0) return true;
    return nq && (normNo(o.no).indexOf(nq) === 0 || normNo(o.mizanNo).indexOf(nq) === 0);
  }).sort(function (a, b) { return b.no - a.no; });
  var cs = db.customers.filter(function (c) {
    var hay = (c.name + ' ' + c.code + ' ' + (c.phone || '') + ' ' + (c.mobile || '')).toLowerCase();
    if (hay.indexOf(low) >= 0) return true;
    return nq && normNo(String(c.code || '').replace('C-', '')) === nq;
  });
  var its = db.items.filter(function (it) {
    var hay = (it.name + ' ' + (it.code || '') + ' ' + (it.sym || '')).toLowerCase();
    return hay.indexOf(low) >= 0;
  });
  function more(n) {
    return n > LIM ? '<div class="hint" style="margin:2px 0 8px">بيتعرض ' + LIM + ' من ' + n + ' — زوّد حرفين في البحث</div>' : '';
  }
  var orderRows = os.slice(0, LIM).map(function (o) {
    var c = cust(o.customerId);
    var rem = Math.max(0, orderTotal(o) - num(o.deposit));
    return '<a class="orow" href="#/order/' + o.id + '">' +
      '<span class="orow-no">' + o.no + (mizanOf(o) ? '<i class="mz">' + esc(mizanOf(o)) + '</i>' : '') + '</span>' +
      '<span class="orow-main"><b>' + esc(c.name) + '</b><i>' + dmy(o.date) + ' · ' + o.lines.length + ' سطر</i></span>' +
      '<span class="orow-side">' + orderState(o) + (rem > 0 ? '<i class="rem">باقي ' + money(rem) + '</i>' : '') + '</span></a>';
  }).join('');
  var custRowsH = cs.slice(0, LIM).map(function (c) {
    var mine = db.orders.filter(function (o) { return o.customerId === c.id; });
    var open = 0;
    mine.forEach(function (o) { open += o.lines.filter(function (l) { return !l.done; }).length; });
    return '<a class="orow" href="#/customer/' + c.id + '">' +
      '<span class="orow-no">' + esc(String(c.code || '').replace('C-', '')) + '</span>' +
      '<span class="orow-main"><b>' + esc(c.name) + '</b><i>' + esc(c.phone || c.mobile || 'بدون رقم') + '</i></span>' +
      '<span class="orow-side"><span class="badge gray">' + mine.length + ' طلبية</span>' + (open ? '<i class="rem">' + open + ' شغّال</i>' : '') + '</span></a>';
  }).join('');
  var itemRows = its.slice(0, LIM).map(function (it) {
    return '<a class="orow" href="#" data-act="item-open" data-id="' + it.id + '">' +
      '<span class="orow-no">' + esc(it.code || '') + (it.sym ? '<i class="mz">' + esc(it.sym) + '</i>' : '') + '</span>' +
      '<span class="orow-main"><b>' + esc(it.name) + '</b><i>' + ((it.plan && it.plan.length) ? it.plan.length + ' مرحلة' : 'بدون مراحل') + '</i></span>' +
      '<span class="orow-side">' + (it.price ? '<b class="num">' + money(it.price) + '</b>' : '<span class="muted">سعر مفتوح</span>') + '</span></a>';
  }).join('');
  var nothing = (!os.length && !cs.length && !its.length);
  return '<div class="page-head"><div><h1>نتيجة البحث</h1><div class="sub">' + esc(q) + ' — ' +
      os.length + ' طلبية · ' + cs.length + ' عميل · ' + its.length + ' صنف</div></div></div>' +
    (nothing ? '<div class="card"><div class="card-body empty">مفيش حاجة بالاسم أو الرقم ده — جرب رقم الطلبية، رقم الميزان، كود العميل، أو اسم الصنف</div></div>' : '') +
    (os.length ? '<div class="sec"><h2>طلبيات</h2></div>' + more(os.length) + '<div class="olist">' + orderRows + '</div>' : '') +
    (cs.length ? '<div class="sec"><h2>عملاء</h2></div>' + more(cs.length) + '<div class="olist">' + custRowsH + '</div>' : '') +
    (its.length ? '<div class="sec"><h2>أصناف</h2></div>' + more(its.length) + '<div class="olist">' + itemRows + '</div>' : '');
}
/* -------------------------------- البيانات ------------------------------- */
var custFilter = { q: '' };
var CUST_SHOW = 300;
function custRows() {
  var byCust = {};
  db.orders.forEach(function (o) {
    var e = byCust[o.customerId] || (byCust[o.customerId] = { n: 0, open: 0, last: '' });
    e.n++;
    o.lines.forEach(function (l) { if (!l.done) e.open++; });
    if ((o.date || '') > e.last) e.last = o.date || '';
  });
  var q = String(custFilter.q || '').toLowerCase();
  var list = db.customers.map(function (c) {
    var e = byCust[c.id] || { n: 0, open: 0, last: '' };
    return { c: c, n: e.n, open: e.open, last: e.last };
  }).filter(function (r) {
    if (!q) return true;
    return ((r.c.name || '') + ' ' + (r.c.code || '') + ' ' + (r.c.phone || '')).toLowerCase().indexOf(q) >= 0;
  });
  list.sort(function (a, b) {
    if (a.last !== b.last) return a.last < b.last ? 1 : -1;
    return String(a.c.name || '').localeCompare(String(b.c.name || ''), 'ar');
  });
  return list;
}
function viewCustomers() {
  var list = custRows();
  var rows = list.slice(0, CUST_SHOW).map(function (r) {
    var c = r.c;
    return '<a class="orow" href="#/customer/' + c.id + '">' +
      '<span class="orow-no">' + esc(String(c.code || '').replace('C-', '')) + '</span>' +
      '<span class="orow-main"><b>' + esc(c.name) + '</b><i>كود ' + esc(String(c.code || '').replace('C-', '')) + ' · ' + esc(c.phone || 'بدون رقم') +
        (c.mobile ? ' · موبيل ' + esc(c.mobile) : '') + (c.note ? ' · ' + esc(c.note) : '') + '</i></span>' +
      '<span class="orow-side"><span class="badge gray">' + r.n + ' طلبية</span>' +
        (r.open ? '<i class="rem">' + r.open + ' سطر شغّال</i>' : '') + '</span></a>';
  }).join('');
  return dataTabsHTML() +
    '<div class="page-head"><div><h1>العملاء</h1><div class="sub">' + db.customers.length + ' عميل</div></div>' +
      '<div class="grow"></div><button class="btn sm" data-act="export-customers-list">تصدير</button></div>' +
    '<div class="searchbox"><input id="cust-q" placeholder="دور بالاسم أو الكود أو الموبايل" value="' + esc(custFilter.q) + '" data-act="cust-search"></div>' +
    (list.length > CUST_SHOW ? '<div class="hint" style="margin:-4px 0 8px">بيتعرض ' + CUST_SHOW + ' من ' + list.length + ' — اكتب في البحث يوصلك للباقي.</div>' : '') +
    '<div class="olist" id="cust-body">' + rows + '</div>' +
    '<div class="sec"><h2>عميل جديد</h2></div>' +
    '<div class="card"><div class="card-body">' +
      '<div class="entry-grid">' +
        '<label class="fld wide"><span>الاسم</span><input id="nc-name" placeholder="اسم العميل أو المصنع"></label>' +
        '<label class="fld"><span>كود العميل</span><input id="nc-code" dir="ltr" inputmode="numeric" placeholder="لو ليه كود قديم — أو سيبها فاضية"></label>' +
        '<label class="fld"><span>تليفون</span><input id="nc-phone" dir="ltr" inputmode="tel" placeholder="تليفون الأرضي أو الأساسي"></label>' +
        '<label class="fld"><span>موبيل</span><input id="nc-mobile" dir="ltr" inputmode="tel" placeholder="01xxxxxxxxx"></label>' +
        '<label class="fld"><span>ملاحظات</span><input id="nc-note" placeholder="آجل / نقدي"></label>' +
      '</div><div class="entry-foot"><button class="btn primary" data-act="cust-new">إضافة</button>' +
      '<span class="err" id="nc-err"></span></div>' +
    '</div></div>';
}

/* --------------------------- كشف حساب العميل --------------------------- */
function customerStatement(id) {
  var c = byId(db.customers, id);
  if (!c) return null;
  var os = db.orders.filter(function (o) { return o.customerId === c.id; })
    .sort(function (a, b) { return b.no - a.no; });
  var total = 0, dep = 0, openLines = 0, openOrders = 0;
  os.forEach(function (o) {
    total += orderTotal(o); dep += num(o.deposit);
    var op = o.lines.filter(function (l) { return !l.done; }).length;
    openLines += op;
    if (op > 0) openOrders++;
  });
  return {
    c: c, orders: os, total: total, deposit: dep,
    remaining: Math.max(0, total - dep), openLines: openLines, openOrders: openOrders
  };
}
function viewCustomer(id) {
  var st = customerStatement(id);
  if (!st) return '<div class="card"><div class="card-body empty">العميل مش موجود</div></div>';
  var c = st.c;
  var rows = st.orders.slice(0, 120).map(function (o) {
    var op = o.lines.filter(function (l) { return !l.done; }).length;
    var tot = orderTotal(o), dp = num(o.deposit);
    return '<a class="orow" href="#/order/' + o.id + '">' +
      '<span class="orow-no">' + o.no + (mizanOf(o) ? '<i class="mz">' + esc(mizanOf(o)) + '</i>' : '') + '</span>' +
      '<span class="orow-main"><b>' + dmy(o.date) + ' · ' + o.lines.length + ' سطر</b>' +
        '<i>' + (o.lines.slice(0, 2).map(function (l) { return esc(l.itemName); }).join('، ') || '—') +
        (o.lines.length > 2 ? ' …' : '') + '</i></span>' +
      '<span class="orow-side">' + orderState(o) +
        '<i class="' + (tot - dp > 0 ? 'rem' : 'paid') + '">' + (tot - dp > 0 ? 'باقي ' + money(tot - dp) : 'مدفوع') + '</i>' +
        (op ? '<i class="rem">' + op + ' سطر شغّال</i>' : '') + '</span></a>';
  }).join('');
  return '' +
    '<div class="page-head"><div><h1>' + esc(c.name) + '</h1>' +
      '<div class="sub">كود ' + esc(String(c.code || '').replace('C-', '')) +
        (c.phone ? ' · ت ' + esc(c.phone) : '') + (c.mobile ? ' · موبيل ' + esc(c.mobile) : '') +
        (c.note ? ' · ' + esc(c.note) : '') + '</div></div>' +
      '<div class="grow"></div>' + (st.openLines ? '<span class="badge teal">' + st.openLines + ' سطر شغّال</span>' : '<span class="badge green">مفيش شغل مفتوح</span>') + '</div>' +
    '<div class="actionbar">' +
      '<a class="btn" href="#/custprint/' + c.id + '">كشف الحساب</a>' +
      '<button class="btn" data-act="cust-new-order" data-id="' + c.id + '">طلبية جديدة للعميل</button>' +
      '<button class="btn" data-act="cust-edit" data-id="' + c.id + '">تعديل بياناته</button>' +
      (c.mobile || c.phone ? '<a class="btn" href="' + waLinkPhone(c.mobile || c.phone) + '" target="_blank">واتساب</a>' : '') +
    '</div>' +
    '<div class="money-strip">' +
      '<div><b>' + st.orders.length + '</b><span>طلبية</span></div>' +
      '<div><b>' + money(st.total) + '</b><span>الإجمالي</span></div>' +
      '<div><b>' + money(st.deposit) + '</b><span>المدفوع</span></div>' +
      '<div><b>' + money(st.remaining) + '</b><span>الباقي</span></div>' +
    '</div>' +
    '<div class="sec"><h2>طلباته</h2><span class="sec-sub">' + st.orders.length + ' طلبية — الأحدث الأول</span></div>' +
    '<div class="olist">' + (rows || '<div class="empty">مفيش طلبات على العميل ده</div>') + '</div>' +
    (st.orders.length > 120 ? '<div class="hint">بيتعرض 120 من ' + st.orders.length + ' — الكشف المطبوع فيه الكل.</div>' : '');
}
function viewCustPrint(id) {
  if (!id) return '<div class="card"><div class="card-body empty">اختار عميل من قايمة العملاء الأول. <a href="#/customers">العملاء</a></div></div>';
  var st = customerStatement(id);
  if (!st) return '<div class="card"><div class="card-body empty">العميل مش موجود</div></div>';
  var c = st.c;
  var rows = st.orders.map(function (o) {
    var tot = orderTotal(o), dp = num(o.deposit);
    return '<tr>' +
      '<td class="mono">' + o.no + '</td>' +
      '<td class="mono">' + dmy(o.date) + '</td>' +
      '<td class="num">' + o.lines.length + '</td>' +
      '<td class="num">' + money(tot) + '</td>' +
      '<td class="num">' + money(dp) + '</td>' +
      '<td class="num"><b>' + money(Math.max(0, tot - dp)) + '</b></td>' +
      '<td>' + (o.lines.every(function (l) { return l.done; }) ? 'خلصت' : (o.stopped ? 'موقوفة' : 'شغّالة')) + '</td>' +
      '</tr>';
  }).join('');
  return '<div class="no-print"><div class="print-toolbar">' +
      '<a class="btn" href="#/customer/' + c.id + '">رجوع</a>' +
      '<button class="btn primary" data-act="do-print">طباعة كشف الحساب</button>' +
      '<span class="hint">كشف حساب — ' + esc(c.name) + '</span>' +
    '</div></div>' +
    '<div class="docsheet">' +
      '<div class="dochead"><div><b>' + esc(db.settings.shop) + '</b><span>فرع ' + esc(db.settings.branch) + (db.settings.phone ? ' · ت: ' + esc(db.settings.phone) : '') + '</span></div>' +
        '<div class="docno"><b>كشف حساب</b><span>' + dmy(todayISO()) + '</span></div></div>' +
      '<div class="cstmt-head"><b>' + esc(c.name) + '</b>' +
        '<span>كود ' + esc(String(c.code || '').replace('C-', '')) +
        (c.phone ? ' · ت ' + esc(c.phone) : '') + (c.mobile ? ' · موبيل ' + esc(c.mobile) : '') + '</span></div>' +
      '<table class="tbl doctbl"><thead><tr>' +
        '<th>الطلبية</th><th>التاريخ</th><th>سطور</th><th>الإجمالي</th><th>المدفوع</th><th>الباقي</th><th>الحالة</th>' +
      '</tr></thead><tbody>' + (rows || '<tr><td colspan="7" class="empty">مفيش طلبات</td></tr>') + '</tbody></table>' +
      '<div class="ptot"><div>عدد الطلبات: <b>' + st.orders.length + '</b></div>' +
        '<div>الإجمالي: <b>' + money(st.total) + '</b></div>' +
        '<div>المدفوع: ' + money(st.deposit) + '</div>' +
        '<div>الباقي: <b>' + money(st.remaining) + '</b></div></div>' +
      '<div class="docsign"><span>توقيع العميل</span><span>توقيع المسؤول</span></div>' +
    '</div>';
}
function waLinkPhone(phone) {
  var d = String(phone || '').replace(/[^0-9]/g, '');
  if (d.indexOf('0') === 0) d = '2' + d;
  return 'https://wa.me/' + d;
}

/* ------------------------- استيراد أرقام الميزان ------------------------- */
var MIZ_MONEY_COLS = ['order_no', 'total', 'deposit', 'remaining', 'customer_code'];
var MIZ_LINK_COLS = ['order_no', 'customer_code'];
var mizImp = { money: null, link: null, result: '', resultLink: '' };

function getMizText(kind, cb) {
  var elId = kind === 'money' ? 'miz-money-file' : (kind === 'exec' ? 'miz-exec-file' : (kind === 'daily' ? 'miz-daily-file' : 'miz-link-file'));
  var el = document.getElementById(elId);
  if (el && el.files && el.files[0]) {
    readTextFile(elId, function (t) { mizImp[kind + 'Text'] = t; cb(t); });
    return;
  }
  if (mizImp[kind + 'Text']) { cb(mizImp[kind + 'Text']); return; }
  toast('اختار ملف CSV الأول');
}
function readTextFile(id, cb) {
  var el = document.getElementById(id);
  if (!el || !el.files || !el.files[0]) { toast('اختار ملف CSV الأول'); return; }
  var fr = new FileReader();
  fr.onload = function () { cb(String(fr.result || '')); };
  fr.onerror = function () { toast('مش قادر أقرا الملف'); };
  fr.readAsText(el.files[0], 'utf-8');
}
function csvRows(text) {
  var lines = String(text || '').replace(/\r/g, '').split('\n').filter(function (x) { return x.trim() !== ''; });
  return lines.map(function (ln) {
    var out = [], cur = '', q = false;
    for (var i = 0; i < ln.length; i++) {
      var ch = ln.charAt(i);
      if (ch === '"') { if (q && ln.charAt(i + 1) === '"') { cur += '"'; i++; } else q = !q; }
      else if ((ch === ',' || ch === ';' || ch === '\t') && !q) { out.push(cur); cur = ''; }
      else cur += ch;
    }
    out.push(cur);
    return out.map(function (c) { return c.trim(); });
  });
}
function csvNum(v) {
  var t = String(v == null ? '' : v).replace(/[^0-9.\-]/g, '');
  if (t === '' || t === '-' || t === '.') return null;
  return Number(t);
}
function mizFindOrder(no) {
  var want = normNo(no);
  if (!want) return null;
  for (var i = 0; i < db.orders.length; i++) {
    var o = db.orders[i];
    if (normNo(o.no) === want) return o;
  }
  return null;
}
function mizMoneyDry(text) {
  var rows = csvRows(text);
  if (rows.length && !/^[0-9]/.test(rows[0][0])) rows = rows.slice(1);
  var res = { rows: rows.length, applied: 0, notFound: [], noTotal: 0, linked: 0, custMissing: [], sumTotal: 0, sumDeposit: 0, bad: 0 };
  rows.forEach(function (r) {
    if (!r || !r.length) return;
    var o = mizFindOrder(r[0]);
    if (!o) { res.notFound.push(r[0]); return; }
    var tot = csvNum(r[1]), dep = csvNum(r[2]);
    if (tot == null) { res.noTotal++; return; }
    res.applied++;
    res.sumTotal += tot;
    res.sumDeposit += (dep || 0);
    if (r[4]) {
      var code = String(r[4]).replace(/[^0-9]/g, '');
      var c = db.customers.filter(function (x) { return String(x.code || '').replace('C-', '') === code; })[0];
      if (c) { if (!o.customerId) res.linked++; }
      else res.custMissing.push(r[0] + ':' + code);
    }
  });
  return res;
}
function mizMoneyApply(text) {
  var rows = csvRows(text);
  if (rows.length && !/^[0-9]/.test(rows[0][0])) rows = rows.slice(1);
  var log = { at: Date.now(), by: userName(), rows: rows.length, applied: 0, notFound: [], custMissing: [], linked: 0, sumTotal: 0, sumDeposit: 0 };
  rows.forEach(function (r) {
    if (!r || !r.length) return;
    var o = mizFindOrder(r[0]);
    if (!o) { log.notFound.push(r[0]); return; }
    var tot = csvNum(r[1]), dep = csvNum(r[2]);
    if (tot == null) return;
    o.totalOverride = tot;
    var before = num(o.deposit);
    o.deposit = dep == null ? 0 : dep;
    if (o.deposit > 0) {
      o.payments = [{ at: o.createdAt || Date.now(), amount: o.deposit, by: 'استيراد', note: 'مدفوع من الميزان' }];
    } else {
      o.payments = [];
    }
    if (r[4]) {
      var code = String(r[4]).replace(/[^0-9]/g, '');
      var c = db.customers.filter(function (x) { return String(x.code || '').replace('C-', '') === code; })[0];
      if (c) { if (!o.customerId) log.linked++; o.customerId = c.id; }
      else log.custMissing.push(r[0] + ':' + code);
    }
    log.applied++;
    log.sumTotal += tot;
    log.sumDeposit += num(o.deposit);
    audit(o, 'استيراد الميزان: الإجمالي ' + money(tot) + ' · المدفوع ' + money(num(o.deposit)) + (before !== num(o.deposit) ? ' (كان ' + money(before) + ')' : ''));
  });
  if (!db.importLog) db.importLog = [];
  db.importLog.unshift(log);
  if (db.importLog.length > 10) db.importLog.length = 10;
  save();
  return log;
}
function mizLinkApply(text) {
  var rows = csvRows(text);
  if (rows.length && !/^[0-9]/.test(rows[0][0])) rows = rows.slice(1);
  var log = { at: Date.now(), by: userName(), rows: rows.length, linked: 0, already: 0, notFound: [], custMissing: [] };
  rows.forEach(function (r) {
    if (!r || !r.length) return;
    var o = mizFindOrder(r[0]);
    if (!o) { log.notFound.push(r[0]); return; }
    var code = String(r[1] || '').replace(/[^0-9]/g, '');
    if (!code) return;
    var c = db.customers.filter(function (x) { return String(x.code || '').replace('C-', '') === code; })[0];
    if (!c) { log.custMissing.push(r[0] + ':' + code); return; }
    if (o.customerId === c.id) { log.already++; return; }
    o.customerId = c.id;
    log.linked++;
  });
  if (!db.importLog) db.importLog = [];
  db.importLog.unshift(log);
  if (db.importLog.length > 10) db.importLog.length = 10;
  save();
  return log;
}

/* --------------------- استيراد الشغل المنفذ من الميزان -------------------- */
var MIZ_EXEC_COLS = ['order_no', 'entry_date', 'customer_code', 'customer_name', 'item_code', 'item_name', 'qty', 'price', 'designer', 'plan', 'total', 'deposit'];
var MIZ_NAME2KEY = {
  'تصميم': 'design', 'ارسال': 'send', 'إرسال': 'send', 'استقبال': 'receive', 'زنكات': 'zankat', 'زنكات داخليه': 'zankat',
  'اسطمبه': 'mold', 'اسطمبة': 'mold', 'تصوير': 'film', 'طباعه': 'print', 'الطباعه': 'print', 'طباعة': 'print',
  'تغطيه': 'cover', 'تغطية': 'cover', 'كبس': 'press', 'مكان الكبس': 'pressplace', 'تقطيع': 'cut', 'تسليم': 'deliver'
};
function mizPlanFromText(t) {
  var out = [];
  String(t || '').split(/[>،,\-|]/).forEach(function (part) {
    var k = MIZ_NAME2KEY[String(part).trim()];
    if (k && out.indexOf(k) < 0) out.push(k);
  });
  return out.sort(function (a, b) { return (STAGE[a] ? STAGE[a].order : 99) - (STAGE[b] ? STAGE[b].order : 99); });
}
function mizExecParse(text) {
  var rows = csvRows(text);
  if (rows.length && !/^[0-9]/.test(rows[0][0])) rows = rows.slice(1);
  var byOrder = {}, order = [];
  rows.forEach(function (r, idx) {
    if (!r || !r.length || !String(r[0] || '').trim()) return;
    var no = String(r[0]).replace(/[^0-9]/g, '');
    if (!no) return;
    if (!byOrder[no]) { byOrder[no] = []; order.push(no); }
    byOrder[no].push({ row: r, idx: idx + 2 });
  });
  return { order: order, byOrder: byOrder, rows: rows.length };
}
function mizExecDry(text) {
  var p = mizExecParse(text);
  var res = { rows: p.rows, orders: p.order.length, fresh: 0, existing: [], newLines: 0, noDate: 0, noItem: 0, noQty: 0, badPlan: 0, sumTotal: 0, sumDeposit: 0, custLinked: 0, custMissing: 0 };
  p.order.forEach(function (no) {
    if (mizFindOrder(no)) { res.existing.push(no); return; }
    var first = p.byOrder[no][0].row;
    if (!isodate2(first[1])) res.noDate++;
    var dep = csvNum(first[11]);
    res.sumDeposit += (dep || 0);
    var tot = csvNum(first[10]);
    res.sumTotal += (tot || 0);
    if (first[2]) {
      var code = String(first[2]).replace(/[^0-9]/g, '');
      var c = db.customers.filter(function (x) { return String(x.code || '').replace('C-', '') === code; })[0];
      if (c) res.custLinked++; else res.custMissing++;
    }
    res.fresh++;
    p.byOrder[no].forEach(function (x) {
      var r = x.row;
      if (!String(r[5] || '').trim() && !String(r[4] || '').trim()) res.noItem++;
      if (csvNum(r[6]) == null) res.noQty++;
      if (!mizPlanFromText(r[9]).length) res.badPlan++;
      res.newLines++;
    });
  });
  return res;
}
function isodate2(v) {
  var s = String(v || '').trim();
  if (!s) return '';
  var d = s.split(/[ T]/)[0].replace(/\//g, '-');
  var p = d.split('-');
  if (p.length !== 3) return '';
  return p[0] + '-' + ('0' + p[1]).slice(-2) + '-' + ('0' + p[2]).slice(-2);
}
function mizExecApply(text) {
  var p = mizExecParse(text);
  var log = { at: Date.now(), by: userName(), kind: 'executed', rows: p.rows, orders: p.order.length, created: 0, skipped: [], lines: 0, sumTotal: 0, sumDeposit: 0 };
  p.order.forEach(function (no) {
    if (mizFindOrder(no)) { log.skipped.push(no + ' (موجودة)'); return; }
    var first = p.byOrder[no][0].row;
    var iso = '';
    try { iso = isodate2(first[1]) || ''; } catch (e) { iso = ''; }
    var code = String(first[2] || '').replace(/[^0-9]/g, '');
    var c = code ? db.customers.filter(function (x) { return String(x.code || '').replace('C-', '') === code; })[0] : null;
    var lines = [];
    p.byOrder[no].forEach(function (x, i) {
      var r = x.row;
      var plan = mizPlanFromText(r[9]);
      if (!plan.length) plan = ['deliver'];
      var itemCode = String(r[4] || '').replace(/[^0-9]/g, '');
      var it = itemCode ? db.items.filter(function (z) { return String(z.code) === itemCode; })[0] : null;
      var qty = csvNum(r[6]); if (qty == null) qty = 0;
      var price = csvNum(r[7]);
      lines.push({
        id: uid('l-'), serial: nextSerial(), sym: it ? (it.sym || '') : '', image: '',
        itemId: it ? it.id : '', itemCode: itemCode, itemName: String(r[5] || (it ? it.name : '')).trim() || 'صنف',
        departmentCode: '', desc: '', material: '', rawQty: '', oldCode: '', sub: '', topWidth: '',
        qty: qty, price: price, designer: String(r[8] || '').trim(), note: '',
        jobTypeId: '', plan: plan, stageIdx: plan.length, doneStages: plan.slice(), done: true,
        history: [{ stage: plan[plan.length - 1], qty: qty, note: 'منفذ من الميزان', by: 'استيراد', at: 0 }],
        versions: [], reprints: []
      });
    });
    var tot = csvNum(first[10]);
    var dep = csvNum(first[11]) || 0;
    var o = {
      id: 'o-imp-' + no, no: Number(no), date: iso || '', customerId: c ? c.id : '',
      note: '', deposit: dep, stopped: false, rush: false, pub: 'imp' + no,
      createdBy: 'استيراد منفذ', createdAt: iso ? (dateMs(iso) || 0) : 0, hist: true,
      lines: lines, events: [{ at: Date.now(), by: userName(), text: 'استيراد شغل منفذ من الميزان' }]
    };
    if (tot != null) o.totalOverride = tot;
    if (dep > 0) o.payments = [{ at: o.createdAt || Date.now(), amount: dep, by: 'استيراد', note: 'مدفوع من الميزان' }];
    db.orders.push(o);
    log.created++; log.lines += lines.length;
    log.sumTotal += (tot == null ? orderTotal(o) : tot);
    log.sumDeposit += dep;
  });
  if (!db.importLog) db.importLog = [];
  db.importLog.unshift(log);
  if (db.importLog.length > 10) db.importLog.length = 10;
  save();
  return log;
}

/* ------------------ شغل الميزان اليومي (طلبيات النهاردة) ------------------ */
var MIZ_DAILY_COLS = ['رقم الطلبيه', 'تاريخ الطلبيه', 'رقم العميل', 'الاسم', 'رقم الصنف', 'تليفون', 'موبيل', 'الاجمالى', 'ملاحظات', 'موقوف'];
function mizSymItem(code) {
  var pre = String(code || '').match(/^[^0-9]+/);
  var pfx = pre ? pre[0].toLowerCase() : '';
  if (!pfx) return null;
  var best = null;
  db.items.forEach(function (it) {
    var sym = String(it.sym || '').toLowerCase();
    if (!sym) return;
    if (pfx === sym || (pfx.indexOf(sym) === 0)) {
      if (!best || sym.length > String(best.sym || '').length) best = it;
    }
  });
  return best;
}
function mizDailyParse(text) {
  var rows = csvRows(text);
  if (rows.length && !/^[0-9]/.test(rows[0][0])) rows = rows.slice(1);
  var byOrder = {}, order = [];
  rows.forEach(function (r, idx) {
    if (!r || !r.length) return;
    var no = String(r[0] || '').replace(/[^0-9]/g, '');
    if (!no) return;
    if (!byOrder[no]) { byOrder[no] = []; order.push(no); }
    byOrder[no].push({ row: r, line: idx + 2 });
  });
  return { order: order, byOrder: byOrder, rows: rows.length };
}
function mizDailyDry(text) {
  var p = mizDailyParse(text);
  var res = { rows: p.rows, orders: p.order.length, fresh: 0, existing: [], newLines: 0, newCustomers: [], stopped: 0, noTotal: 0, noItem: [], sumTotal: 0 };
  p.order.forEach(function (no) {
    if (mizFindOrder(no)) { res.existing.push(no); return; }
    res.fresh++;
    var first = p.byOrder[no][0].row;
    if (String(first[9] || '').trim() === '1' || /نعم|موقوف/.test(String(first[9] || ''))) res.stopped++;
    if (csvNum(first[7]) == null) res.noTotal++;
    var code = String(first[2] || '').replace(/[^0-9]/g, '');
    if (code) {
      var ex = db.customers.filter(function (x) { return String(x.code || '').replace('C-', '') === code; })[0];
      if (!ex && res.newCustomers.indexOf(code) < 0) res.newCustomers.push(code);
    }
    p.byOrder[no].forEach(function (x) {
      var r = x.row;
      var it = mizSymItem(r[4]);
      if (!it && res.noItem.indexOf(String(r[4])) < 0) res.noItem.push(String(r[4]));
      res.newLines++;
    });
  });
  return res;
}
function mizDailyApply(text) {
  var p = mizDailyParse(text);
  var log = { at: Date.now(), by: userName(), kind: 'daily', rows: p.rows, orders: p.order.length, created: 0, lines: 0, customers: [], skipped: [], stopped: 0, noTotal: 0, noItem: [] };
  p.order.forEach(function (no) {
    if (mizFindOrder(no)) { log.skipped.push(no + ' (موجودة)'); return; }
    var first = p.byOrder[no][0].row;
    var code = String(first[2] || '').replace(/[^0-9]/g, '');
    var c = code ? db.customers.filter(function (x) { return String(x.code || '').replace('C-', '') === code; })[0] : null;
    if (code && !c) {
      c = { id: 'c-imp-' + code, code: 'C-' + code, name: String(first[3] || '').trim() || ('عميل ' + code), phone: String(first[5] || '').trim(), mobile: String(first[6] || '').trim(), note: '' };
      db.customers.push(c);
      log.customers.push(c.code + ' — ' + c.name);
    }
    var stopped = String(first[9] || '').trim() === '1' || /نعم|موقوف/.test(String(first[9] || ''));
    if (stopped) log.stopped++;
    var lines = [];
    p.byOrder[no].forEach(function (x) {
      var r = x.row;
      var it = mizSymItem(r[4]);
      if (!it) { log.noItem.push(String(r[4])); }
      var plan = (it && it.plan && it.plan.length) ? it.plan.slice() : ['deliver'];
      lines.push({
        id: uid('l-'), serial: nextSerial(), sym: it ? (it.sym || '') : '', image: '',
        itemId: it ? it.id : '', itemCode: it ? it.code : '', itemName: it ? it.name : ('صنف ' + String(r[4] || '')),
        departmentCode: '', desc: '', material: '', rawQty: '', oldCode: String(r[4] || ''), sub: '', topWidth: '',
        qty: 1, price: null, designer: '', note: '',
        jobTypeId: '', plan: plan, stageIdx: 0, doneStages: [], done: false, history: [], versions: [], reprints: []
      });
    });
    var tot = csvNum(first[7]);
    var iso = isodate2(first[1]);
    var o = {
      id: 'o-imp-' + no, no: Number(no), date: iso || todayISO(), customerId: c ? c.id : '',
      note: String(first[8] || '').trim(), deposit: 0, stopped: stopped, rush: false, pub: 'imp' + no,
      createdBy: 'استيراد يومي', createdAt: (iso && iso !== todayISO()) ? (dateMs(iso) || Date.now()) : Date.now(),
      lines: lines, events: [{ at: Date.now(), by: userName(), text: 'استيراد من الميزان (شغل اليوم)' }]
    };
    if (tot != null) o.totalOverride = tot; else log.noTotal++;
    db.orders.push(o);
    log.created++; log.lines += lines.length;
  });
  if (!db.importLog) db.importLog = [];
  db.importLog.unshift(log);
  if (db.importLog.length > 10) db.importLog.length = 10;
  save();
  return log;
}
function mizResultHTML(res) {
  if (!res) return '';
  var lines = [];
  if (res.rows !== undefined) lines.push('صفوف في الملف: ' + res.rows);
  if (res.orders !== undefined) lines.push('طلبيات في الملف: ' + res.orders);
  if (res.fresh !== undefined) lines.push('طلبيات جديدة هتتضاف: ' + res.fresh);
  if (res.created !== undefined) lines.push('طلبيات اتضافت: ' + res.created);
  if (res.newLines !== undefined) lines.push('سطور هتتضاف: ' + res.newLines);
  if (res.lines !== undefined) lines.push('سطور اتضافت: ' + res.lines);
  if (res.applied !== undefined) lines.push('طلبيات اتظبطت: ' + res.applied);
  if (res.existing && res.existing.length) lines.push('طلبيات موجودة واتخطت (' + res.existing.length + '): ' + res.existing.slice(0, 10).join(', '));
  if (res.skipped && res.skipped.length) lines.push('اتخطى (' + res.skipped.length + '): ' + res.skipped.slice(0, 10).join(', '));
  if (res.noDate) lines.push('صفوف من غير تاريخ: ' + res.noDate);
  if (res.noQty) lines.push('سطور من غير كمية: ' + res.noQty);
  if (res.badPlan) lines.push('سطور من غير خطة معروفة: ' + res.badPlan);
  if (res.custLinked) lines.push('عملاء هيتوصلوا بالكود: ' + res.custLinked);
  if (res.custMissing) lines.push('أكواد عملاء مش موجودة: ' + res.custMissing);
  if (res.sumTotal) lines.push('مجموع الإجماليات: ' + money(res.sumTotal));
  if (res.sumDeposit) lines.push('مجموع المدفوع: ' + money(res.sumDeposit));
  if (res.linked) lines.push('عملاء اتربطوا: ' + res.linked);
  if (res.already) lines.push('كانوا مربوطين خلاص: ' + res.already);
  if (res.notFound && res.notFound.length) lines.push('طلبيات مش موجودة (' + res.notFound.length + '): ' + res.notFound.slice(0, 10).join(', '));
  if (res.custMissing && res.custMissing.length) lines.push('أكواد عملاء مش موجودة (' + res.custMissing.length + '): ' + res.custMissing.slice(0, 10).join(', '));
  if (res.noTotal) lines.push('صفوف من غير إجمالي: ' + res.noTotal);
  return '<div class="card"><div class="card-body"><ul class="audit">' + lines.map(function (t) { return '<li><span class="audit-what">' + esc(t) + '</span></li>'; }).join('') + '</ul></div></div>';
}
function viewMizImport() {
  if (!isManager()) return '<div class="card"><div class="card-body empty">الشاشة دي للمدير بس</div></div>';
  var logs = (db.importLog || []).map(function (l) {
    return '<div class="srow"><span class="srow-name">' + dmyhm(l.at) + ' · ' + esc(l.by || '') +
      '<i>' + l.rows + ' صف · اتظبط ' + (l.applied || l.linked || 0) + ' · مش موجود ' + ((l.notFound || []).length) + '</i></span></div>';
  }).join('');
  return '<div class="page-head"><div><h1>استيراد أرقام الميزان</h1><div class="sub">الإجمالي والمدفوع وأكواد العملاء — للمدير</div></div></div>' +
    '<div class="card"><div class="card-body">' +
      '<div class="sec" style="margin:0 0 8px"><h2>ملف الفلوس</h2><span class="sec-sub">العمود بالترتيب: رقم الطلبية، الإجمالي، المدفوع، الباقي (بيتحسب لوحده)، كود العميل</span></div>' +
      '<input type="file" id="miz-money-file" accept=".csv,text/csv" data-act="miz-money-file">' +
      '<div class="flex" style="margin-top:10px"><button class="btn" data-act="miz-money-dry">تجربة بدون حفظ</button>' +
      '<button class="btn primary" data-act="miz-money-apply">طبّق على الطلبيات</button></div>' +
      '<div class="hint" style="margin-top:8px">الباقي مش بيتخزن — بيتحسب من الإجمالي ناقص المدفوع زي أي طلبية تانية. الإجمالي بيتخزن على الطلبية نفسها.</div>' +
      (mizImp.result ? mizResultHTML(mizImp.result) : '') +
    '</div></div>' +
    '<div class="card"><div class="card-body">' +
      '<div class="sec" style="margin:0 0 8px"><h2>ملف أكواد العملاء</h2><span class="sec-sub">العمود بالترتيب: رقم الطلبية، كود العميل</span></div>' +
      '<input type="file" id="miz-link-file" accept=".csv,text/csv" data-act="miz-link-file">' +
      '<div class="flex" style="margin-top:10px"><button class="btn primary" data-act="miz-link-apply">اربط العملاء</button></div>' +
      (mizImp.resultLink ? mizResultHTML(mizImp.resultLink) : '') +
    '</div></div>' +
    '<div class="card"><div class="card-body">' +
      '<div class="sec" style="margin:0 0 8px"><h2>شغل الميزان اليومي</h2><span class="sec-sub">طلبيات النهاردة — بتنزل شغل حي في الطوابير</span></div>' +
      '<div class="hint" style="margin-bottom:8px">العمود بالترتيب: ' + esc(MIZ_DAILY_COLS.join(', ')) + '</div>' +
      '<input type="file" id="miz-daily-file" accept=".csv,text/csv" data-act="miz-daily-file">' +
      '<div class="flex" style="margin-top:10px"><button class="btn" data-act="miz-daily-dry">تجربة بدون حفظ</button>' +
      '<button class="btn primary" data-act="miz-daily-apply">نزّل شغل اليوم</button></div>' +
      '<div class="hint" style="margin-top:8px">الصنف بيتعرف من أول حروف رقم الصنف (زي T25425 = ترانسفير)، والكمية بتتسجل 1 لأن الملف مفيهوش كمية، والإجمالي من عمود الاجمالى.</div>' +
      (mizImp.resultDaily ? mizResultHTML(mizImp.resultDaily) : '') +
    '</div></div>' +
    '<div class="card"><div class="card-body">' +
      '<div class="sec" style="margin:0 0 8px"><h2>ملف الشغل المنفذ</h2><span class="sec-sub">طلبيات خلصت خلاص في الميزان — مش بتنزل طوابير</span></div>' +
      '<div class="hint" style="margin-bottom:8px">العمود بالترتيب: ' + esc(MIZ_EXEC_COLS.join(', ')) + '</div>' +
      '<input type="file" id="miz-exec-file" accept=".csv,text/csv" data-act="miz-exec-file">' +
      '<div class="flex" style="margin-top:10px"><button class="btn" data-act="miz-exec-dry">تجربة بدون حفظ</button>' +
      '<button class="btn primary" data-act="miz-exec-apply">طبّق الشغل المنفذ</button>' +
      '<button class="btn" data-act="miz-exec-template">نزّل قالب</button></div>' +
      (mizImp.resultExec ? mizResultHTML(mizImp.resultExec) : '') +
    '</div></div>' +
    (logs ? '<div class="card"><div class="card-body"><div class="sec" style="margin:0 0 8px"><h2>آخر عمليات الاستيراد</h2></div>' + logs + '</div></div>' : '');
}
function viewItems() {
  var rows = db.items.map(function (i) {
    return '<a class="orow" data-row="' + esc((i.name + ' ' + (i.code || '') + ' ' + (i.sym || '')).toLowerCase()) + '" href="#" data-act="item-edit" data-id="' + i.id + '">' +
      '<span class="orow-no">' + esc(i.code || '') + (i.sym ? '<i class="mz">' + esc(i.sym) + '</i>' : '') + '</span>' +
      '<span class="orow-main"><b>' + esc(i.name) + '</b><i>' + (i.code ? 'كود ' + esc(i.code) + ' · ' : '') + (i.sym ? 'رمز ' + esc(i.sym) + ' · ' : '') + ((i.plan && i.plan.length) ? i.plan.length + ' مرحلة' : 'بدون مراحل') + '</i></span>' +
      '<span class="orow-side">' + (i.price ? '<b class="num">' + money(i.price) + '</b>' : '<span class="muted">سعر مفتوح</span>') + '</span></a>';
  }).join('');
  return dataTabsHTML() +
    '<div class="page-head"><div><h1>الأصناف</h1><div class="sub">' + db.items.length + ' صنف — السعر بيتكتب في السطر</div></div>' +
      '<div class="grow"></div><button class="btn sm" data-act="export-items">تصدير</button></div>' +
    '<div class="searchbox"><input id="item-q" placeholder="دور بالاسم أو الكود أو الرمز" data-act="item-search"></div>' +
    '<div class="olist" id="item-body">' + rows + '</div>' +
    '<div class="sec"><h2>صنف جديد</h2></div>' +
    '<div class="card"><div class="card-body">' +
      '<div class="entry-grid">' +
        '<label class="fld wide"><span>الاسم</span><input id="ni-name" placeholder="اسم الصنف"></label>' +
        '<label class="fld"><span>كود الصنف</span><input id="ni-code" dir="ltr" placeholder="كود الميزان (لو موجود)"></label>' +
        '<label class="fld"><span>الرمز</span><input id="ni-sym" dir="ltr" placeholder="مثال: T"></label>' +
        '<label class="fld"><span>الوحدة</span><input id="ni-unit" placeholder="متر / رول / كجم"></label>' +
        '<label class="fld"><span>سعر افتراضي (اختياري)</span><input id="ni-price" type="number" step="any" min="0" inputmode="decimal"></label>' +
        '<label class="fld"><span>نوع الشغل</span><select id="ni-type">' + typeOptions(null) + '</select></label>' +
      '</div><div class="entry-foot"><button class="btn primary" data-act="item-new">إضافة</button>' +
      '<span class="err" id="ni-err"></span></div>' +
    '</div></div>';
}

function viewTypes() {
  var cards = db.jobTypes.map(function (j) {
    var plan = j.stages.map(function (k, i) {
      return '<span class="pstage">' + (i + 1) + '. ' + esc(stageName(k)) +
        '<button class="mini" data-act="type-up" data-id="' + j.id + '" data-sub="' + i + '">▲</button>' +
        '<button class="mini" data-act="type-down" data-id="' + j.id + '" data-sub="' + i + '">▼</button>' +
        '<button class="mini danger" data-act="type-rm" data-id="' + j.id + '" data-sub="' + i + '">×</button></span>';
    }).join('');
    var used = orderLines().filter(function (x) { return x.line.jobTypeId === j.id; }).length;
    return '<div class="card"><div class="card-head"><h3>' + esc(j.name) + '</h3>' +
      '<span class="tag">' + j.stages.length + ' مرحلة</span>' +
      '<div class="grow"></div><span class="muted">' + used + ' سطر</span>' +
      '<button class="btn sm danger" data-act="type-del" data-id="' + j.id + '">حذف</button></div>' +
      '<div class="card-body"><div class="pstages">' + plan + '</div>' +
      '<div class="flex" style="margin-top:10px"><select id="add-' + j.id + '" class="sel"><option value="">+ مرحلة</option>' +
        activeStages().map(function (s) { return '<option value="' + s.key + '">' + esc(s.name) + '</option>'; }).join('') + '</select>' +
        '<button class="btn sm" data-act="type-add" data-id="' + j.id + '">زوّد</button></div></div></div>';
  }).join('');
  return dataTabsHTML() +
    '<div class="page-head"><div><h1>أنواع الشغل</h1>' +
      '<div class="sub">نوع الشغل شايل خطة المراحل — وتقدر تعدّلها لأي سطر لوحده</div></div></div>' +
    cards +
    '<div class="sec"><h2>نوع جديد</h2></div>' +
    '<div class="card"><div class="card-body">' +
      '<div class="entry-grid"><label class="fld"><span>الاسم</span><input id="nt-name" placeholder="مثال: كبس حراري"></label>' +
      '<label class="fld wide"><span>المراحل بالترتيب (فاصلة بينهم)</span><input id="nt-stages" placeholder="تصميم, استقبال, تصوير, طباعه, كبس, تقطيع, تغطيه, تسليم"></label></div>' +
      '<div class="hint" style="margin-top:6px">المراحل المتاحة: ' + activeStages().map(function (s) { return esc(s.name); }).join(' · ') + '</div>' +
      '<div class="entry-foot"><button class="btn primary" data-act="type-new">إضافة</button><span class="err" id="nt-err"></span></div>' +
    '</div></div>';
}

var acctList = null;
var acctSeq = 0;
var createdAccounts = [];
var AR2LAT = {'ا':'a','أ':'a','إ':'a','آ':'a','ب':'b','ت':'t','ث':'th','ج':'g','ح':'h','خ':'kh','د':'d','ذ':'z','ر':'r','ز':'z','س':'s','ش':'sh','ص':'s','ض':'d','ط':'t','ظ':'z','ع':'a','غ':'gh','ف':'f','ق':'k','ك':'k','ل':'l','م':'m','ن':'n','ه':'h','و':'o','ي':'y','ى':'a','ة':'a','ئ':'e','ؤ':'o','ء':'',' ':'','-':'','_':''};
function latinName(nm) {
  var out = '';
  for (var i = 0; i < nm.length; i++) {
    var ch = nm.charAt(i);
    out += (AR2LAT[ch] !== undefined ? AR2LAT[ch] : (/[A-Za-z0-9]/.test(ch) ? ch.toLowerCase() : ''));
  }
  return out.slice(0, 14) || 'user';
}
function randPass() {
  var cs = 'abcdefghjkmnpqrstuvwxyz23456789', p = '';
  for (var i = 0; i < 6; i++) p += cs.charAt(Math.floor(Math.random() * cs.length));
  return p;
}
function loadAccounts(then) {
  var seq = ++acctSeq;
  api('users.list').then(function (r) {
    if (seq !== acctSeq) return;              // a newer load already answered
    acctList = (r && r.ok) ? r.users : [];
    if (then) then();
  }).catch(function () { if (seq === acctSeq) { acctList = []; if (then) then(); } });
}
function phoneFilled() { return db.team.filter(function (u) { return u.phone; }).length; }
function viewTeam() {
  if (!isManager()) return '<div class="card"><div class="card-body empty">الحسابات بتتظبط من المدير بس</div></div>';
  if (acctList === null) { loadAccounts(function () { render(); }); }
  var list = acctList || [];
  var rows = list.map(function (u) {
    var me = auth.user && u.id === auth.user.id;
    return '<div class="orow"><span class="orow-no">' + esc((u.name || '?').charAt(0)) + '</span>' +
      '<span class="orow-main"><b>' + esc(u.name) + (me ? ' <i class="me">(انت)</i>' : '') + '</b>' +
        '<i>@' + esc(u.username) + ' · ' + esc(rolesOf(u).map(roleLabel).join(' + ')) + (teamPhone(u.name) ? ' · ' + esc(teamPhone(u.name)) : ' · مفيش موبايل') + '</i></span>' +
      '<span class="orow-side">' +
        (legacyRolesOf(u).length ? '<span class="badge gold" title="دور مش في القايمة الجديدة">دور قديم: ' + esc(legacyRolesOf(u).map(roleLabel).join(' · ')) + '</span> ' : '') +
        (u.disabled ? '<span class="badge red">موقوف</span> ' : '') +
        '<button class="btn sm" data-act="team-edit" data-id="' + u.id + '">تعديل</button>' +
        '<button class="btn sm" data-act="team-reset" data-id="' + u.id + '">كلمة السر</button>' +
        (me ? '' : '<button class="btn sm danger" data-act="team-del" data-id="' + u.id + '">حذف</button>') +
      '</span></div>';
  }).join('');
  return dataTabsHTML() +
    '<div class="page-head"><div><h1>الحسابات</h1><div class="sub">كل واحد باسم مستخدم وكلمة سر — بتتحفظ على السيرفر</div></div></div>' +
    '<div class="olist">' + (rows || '<div class="empty">مفيش حسابات غير حسابك</div>') + '</div>' +
    '<div class="sec"><h2>المصممين</h2><span class="sec-sub">' + designers().length + ' اسم — من غير حساب دخول</span></div>' +
    '<div class="card"><div class="card-body">' +
      '<div class="dlist">' + (designers().map(function (u) {
        var hasAcct = (acctList || []).some(function (a) { return a.name === u.name; });
        return '<span class="dchip">' + esc(u.name) + (hasAcct ? ' <i class="me">حساب</i>' : '') + '</span>';
      }).join('') || '<span class="hint">مفيش مصممين</span>') + '</div>' +
      '<div class="entry-foot" style="margin-top:10px">' +
        '<input id="d-new" placeholder="اسم المصمم" style="flex:1;min-width:180px">' +
        '<button class="btn primary" data-act="designer-add">أضف مصمم</button>' +
      '</div>' +
      '<div class="hint" style="margin-top:6px">الأسماء دي هي اللي بتظهر في قايمة «المصمم» عند إدخال سطر جديد.</div>' +
    '</div></div>' +
    '<div class="sec"><h2>أرقام الواتساب</h2><span class="sec-sub">' + phoneFilled() + ' من ' + db.team.length + ' عندهم رقم — اكتبهم مرة واحدة واحفظ</span></div>' +
    '<div class="card"><div class="card-body">' +
      '<div class="phone-list">' + db.team.map(function (u) {
        return '<div class="prow"><span class="prow-name"><b>' + esc(u.name) + '</b>' +
            (rolesOf(u).length ? '<i>' + esc(rolesOf(u).map(roleLabel).join(' + ')) + '</i>' : '') + '</span>' +
          '<input class="prow-in" dir="ltr" inputmode="tel" placeholder="01xxxxxxxxx" value="' + esc(u.phone || '') + '" data-phone-for="' + esc(u.name) + '">' +
          (u.phone ? '<span class="prow-ok">✓</span>' : '<span class="prow-no">مفيش</span>') + '</div>';
      }).join('') + '</div>' +
      '<div class="entry-foot"><button class="btn primary" data-act="team-phones-save">حفظ الأرقام</button>' +
        '<span class="hint">اللي تسيبه فاضي بيفضل من غير رقم.</span></div>' +
    '</div></div>' +
    '<div class="sec"><h2>إضافة حساب</h2></div>' +
    '<div class="card"><div class="card-body"><div class="entry-grid">' +
      '<label class="fld"><span>الاسم</span><input id="ntm-name" placeholder="اسم الشخص"></label>' +
      '<label class="fld"><span>اسم المستخدم</span><input id="ntm-user" dir="ltr" placeholder="username" autocomplete="off"></label>' +
      '<label class="fld"><span>كلمة السر</span><input id="ntm-pass" dir="ltr" placeholder="٦ حروف على الأقل" autocomplete="new-password"></label>' +
      '<label class="fld wide"><span>رقم الواتساب (التنبيهات والرسايل بتوصل عليه)</span><input id="ntm-phone" dir="ltr" inputmode="tel" placeholder="01xxxxxxxxx"></label>' +
      '<div class="hint wide" style="margin:-6px 0 4px">مش إجباري، بس من غيره مفيش واتساب بيوصله — تقدر تكمّله بعدين من «أرقام الواتساب» تحت.</div>' +
      '<div class="fld wide"><span>الأدوار (يقدر ياخد أكتر من دور)</span>' +
        '<div class="roles-list" id="ntm-roles">' +
          roleList().map(function (r) {
            return '<label><input type="checkbox" data-role="' + r.key + '"' + (r.key === 'designer' ? ' checked' : '') + '> ' + esc(r.name) + '</label>';
          }).join('') +
        '</div></div>' +
      '</div><div class="entry-foot"><button class="btn primary" data-act="team-new">إضافة الحساب</button>' +
        '<span class="err" id="team-err"></span></div></div></div>' +
    (createdAccounts.length
      ? '<div class="sec"><h2>الحسابات اللي اتعملت دلوقتي</h2><span class="sec-sub">كلمات السر تظهر هنا مرة واحدة — نزّلها وسلّمها لكل واحد بنفسك</span></div>' +
        '<div class="card"><div class="card-body"><div class="table-wrap"><table class="tbl">' +
        '<thead><tr><th>الاسم</th><th>اسم المستخدم</th><th>كلمة السر</th><th>الدور</th></tr></thead><tbody>' +
        createdAccounts.map(function (a) {
          return '<tr><td>' + esc(a.name) + '</td><td dir="ltr">' + esc(a.username) + '</td><td dir="ltr"><b>' + esc(a.password) + '</b></td><td>' + roleLabel(a.role) + '</td></tr>';
        }).join('') + '</tbody></table></div>' +
        '<div class="entry-foot"><button class="btn primary" data-act="team-bulk-csv">تنزيل القائمة CSV</button></div>' +
        '</div></div>'
      : '');
}

function viewSettings() {
  var stageRows = planStages().map(function (s) {
    var owner = db.settings.stageOwner[s.key] || '';
    return '<div class="srow"><span class="srow-name">' + esc(s.name) + '</span>' +
      '<input class="num-in" type="number" min="1" value="' + stuckHours(s.key) + '" data-act="stuck-hours" data-id="' + s.key + '" title="حد التأخير بالساعات">' +
      '<select class="sel" data-act="stage-owner" data-id="' + s.key + '"><option value="">— مسؤول —</option>' +
        db.team.map(function (u) { return '<option value="' + esc(u.name) + '"' + (u.name === owner ? ' selected' : '') + '>' + esc(u.name) + '</option>'; }).join('') +
      '</select></div>';
  }).join('');
  return dataTabsHTML() +
    '<div class="page-head"><div><h1>الإعدادات</h1><div class="sub">بيانات المطبعة، حدود التأخير، النسخ الاحتياطي</div></div></div>' +
    '<div class="card"><div class="card-head"><h3>بيانات المطبعة</h3></div><div class="card-body">' +
      '<div class="entry-grid">' +
        '<label class="fld"><span>الاسم</span><input id="s-shop" value="' + esc(db.settings.shop) + '"></label>' +
        '<label class="fld"><span>الفرع</span><input id="s-branch" value="' + esc(db.settings.branch) + '"></label>' +
        '<label class="fld"><span>التليفون</span><input id="s-phone" value="' + esc(db.settings.phone) + '"></label>' +
      '</div><div class="entry-foot"><button class="btn primary" data-act="settings-save">حفظ</button></div>' +
    '</div></div>' +
    '<div class="card"><div class="card-head"><h3>حدود التأخير والمسؤول</h3></div><div class="card-body">' +
      '<div class="hint" style="margin-bottom:8px">كل مرحلة ليها حد بالساعات، واللي يعدّيه يظهر في تقرير «شغل متأخر».</div>' +
      '<div class="stage-settings">' + stageRows + '</div>' +
    '</div></div>' +
    '<div class="card"><div class="card-head"><h3>التنبيهات</h3></div><div class="card-body">' +
      '<button class="btn" data-act="notif-permission">تشغيل تنبيهات المتصفح</button>' +
      '<div class="hint" style="margin-top:6px">لما تشغّلها، أي تنبيه يوصلك وانت فاتح النظام يظهر كإشعار على الجهاز.</div>' +
    '</div></div>' +
    '<div class="card"><div class="card-head"><h3>حسابك</h3></div><div class="card-body">' +
      '<div class="hint">داخل باسم <b>' + esc(userName()) + '</b> — ' + esc(myPerms().map(roleLabel).join(' + ')) + '. ' + esc(DATA_TRUTH) + '</div>' +
      '<div class="entry-foot"><button class="btn" data-act="sync-now">تحديث من السيرفر</button>' +
        '<button class="btn danger" data-act="logout">خروج</button>' +
        '<span class="hint" id="sync-status">' + (auth.token ? 'متصل' : 'مش متصل') + '</span></div>' +
    '</div></div>' +
    '<div class="card"><div class="card-head"><h3>نسخة احتياطية</h3></div><div class="card-body">' +
      '<div class="flex"><button class="btn primary" data-act="export-all-csv">تصدير كل حاجة Excel</button>' +
      '<button class="btn" data-act="backup-export">تنزيل نسخة كاملة (JSON)</button>' +
      '<button class="btn" data-act="backup-import">استرجاع من ملف</button>' +
      '<button class="btn gold" data-act="restore-server">استرجاع من السيرفر</button>' +
      '<input type="file" id="backup-file" accept="application/json" style="display:none"></div>' +
      '<div class="hint" style="margin-top:8px">' + (db.settings.lastBackup
        ? 'آخر نسخة: ' + dmyhm(db.settings.lastBackup)
        : 'لسه مأخدتش نسخة — خد واحدة النهاردة') + ' · خد نسخة كل أسبوع.' + '</div>' +
      '<div class="hint" style="margin-top:8px">' + esc(DATA_TRUTH) + '</div>' +
    '</div></div>' +
    '<div class="card"><div class="card-body">' +
      '<div class="hint" style="margin-bottom:10px">نسخة النظام: <b>' + BUILD_STAMP + '</b> — لو مش لاقي حاجة جديدة اعمل تحديث.</div>' +
      '<button class="btn" data-act="hard-reload">تحديث النظام</button>' +
      '<button class="btn danger" data-act="reset-all">إرجاع البيانات التجريبية</button>' +
    '</div></div>';
}

/* --------------------------------- الطباعة -------------------------------- */
function qrSVG(text, size) {
  try {
    var qr = qrcode(0, 'M');
    qr.addData(text);
    qr.make();
    return qr.createSvgTag({ cellSize: size || 3, margin: 4, scalable: true });
  } catch (e) { return ''; }
}

function printCopy(o, c, tag) {
  var rows = o.lines.map(function (l, i) {
    return '<tr>' +
      '<td data-l="#">' + (i + 1) + '</td>' +
      '<td data-l="الصنف">' + esc(l.itemName) +
        ((l.itemCode || l.sym) ? '<span class="pitcode">' + (l.itemCode ? 'كود ' + esc(l.itemCode) : '') + (l.itemCode && l.sym ? ' · ' : '') + (l.sym ? 'رمز ' + esc(l.sym) : '') + '</span>' : '') + '</td>' +
      '<td class="num" data-l="الرمز">' + esc(l.sym || '') + '</td>' +
      '<td class="num" data-l="رقم الصنف">' + esc(l.serial || '') + '</td>' +
      '<td data-l="الوصف">' + esc(l.desc || '') + '</td>' +
      '<td class="num" data-l="الكمية">' + money(l.qty) + '</td>' +
      '<td class="num" data-l="السعر">' + (function (sh) { return sh.p == null ? 'بدون سعر' : money(sh.p); })(lineShow(o, l)) + '</td>' +
      '<td class="num" data-l="الإجمالي">' + (function (sh) { return sh.t == null ? '—' : money(sh.t); })(lineShow(o, l)) + '</td>' +
      '<td data-l="المصمم">' + esc(l.designer || '') + '</td>' +
      '<td data-l="المستخدم">' + esc(o.createdBy || '') + '</td>' +
      '<td data-l="ملاحظات">' + esc(l.note || '') + '</td>' +
      '</tr>';
  }).join('');
  var total = orderTotal(o), dep = num(o.deposit);
  return '<div class="pcopy">' +
    '<span class="pcopy-tag">' + esc(tag) + '</span>' +
    '<div class="phead">' +
      '<div class="phead-shop"><div class="shop">' + esc(db.settings.shop) + '</div>' +
        '<div class="sub">فرع ' + esc(db.settings.branch) + (db.settings.phone ? ' · ت: ' + esc(db.settings.phone) : '') + '</div></div>' +
      '<div class="phead-qr">' + qrSVG(statusURL(o), 2) + '<span>امسح لحالة الطلبية</span></div>' +
      '<div class="no"><div>طلب رقم <b>' + o.no + '</b></div>' +
        (mizanOf(o) ? '<div>رقم الميزان: <b>' + esc(mizanOf(o)) + '</b></div>' : '') +
        '<div>التاريخ: ' + dmy(o.date) + '</div></div>' +
    '</div>' +
    '<div class="pmeta">' +
      '<div>العميل: <b>' + esc(c.name) + '</b></div><div>الكود: ' + esc(c.code) + '</div>' +
      (c.phone ? '<div>ت: ' + esc(c.phone) + '</div>' : '') +
      (o.note ? '<div>ملاحظات: ' + esc(o.note) + '</div>' : '') +
    '</div>' +
    '<table class="ptbl"><thead><tr>' +
      '<th>#</th><th>الصنف</th><th>الرمز</th><th>رقم الصنف</th><th>الوصف</th><th>الكمية</th><th>السعر</th><th>الإجمالي</th><th>المصمم</th><th>المستخدم</th><th>ملاحظات</th>' +
    '</tr></thead><tbody>' + rows + '</tbody></table>' +
    '<div class="ptot"><div>الإجمالي: <b>' + money(total) + '</b></div>' +
      '<div>العربون: ' + money(dep) + '</div>' +
      '<div>الباقي: <b>' + money(Math.max(0, total - dep)) + '</b></div></div>' +
    '<div class="psign"><div>توقيع المستلم</div><div>اسم المستلم</div><div>التاريخ</div></div>' +
    '</div>';
}

function viewDoc(no) {
  var d = (db.documents || []).filter(function (x) { return String(x.no) === String(no); })[0];
  if (!d) return '<div class="card"><div class="card-body empty">المستند ده مش موجود.</div></div>';
  var o = byId(db.orders, d.orderId);
  var c = o ? cust(o.customerId) : { name: '', code: '', phone: '' };
  var line = o ? (o.lines || []).filter(function (l) { return l.id === d.lineId; })[0] : null;
  return '<div class="no-print"><div class="print-toolbar">' +
      '<a class="btn" href="#/docs">رجوع للمستندات</a>' +
      '<button class="btn primary" data-act="do-print">طباعة المستند</button>' +
      (o ? '<a class="btn" href="#/order/' + o.id + '">الطلبية</a>' : '') +
      '<span class="hint">معاينة قبل الطباعة — مستند رقم ' + d.no + '</span>' +
    '</div></div>' +
    '<div class="docsheet">' +
      '<div class="dochead"><div><b>' + esc(db.settings.shop) + '</b><span>فرع ' + esc(db.settings.branch) + '</span></div>' +
        '<div class="docno"><b>مستند ' + d.no + '</b><span>' + dmyhm(d.at) + '</span></div></div>' +
      '<table class="tbl doctbl"><tbody>' +
        '<tr><th>الطلبية</th><td class="mono">' + esc(d.orderNo) + '</td><th>العميل</th><td>' + esc(c.name) + (c.code ? ' <span class="mono">(' + esc(c.code) + ')</span>' : '') + '</td></tr>' +
        '<tr><th>الصنف</th><td>' + esc(d.itemName) +
          ((line && (line.itemCode || line.sym)) ? ' <span class="mono">(' + (line.itemCode ? 'كود ' + esc(line.itemCode) : '') + (line.itemCode && line.sym ? ' · ' : '') + (line.sym ? 'رمز ' + esc(line.sym) : '') + ')</span>' : '') +
          '</td><th>رقم الصنف</th><td class="mono">' + esc(d.serial || '') + '</td></tr>' +
        '<tr><th>المرحلة</th><td>' + esc(stageName(d.stage)) + '</td><th>الكمية</th><td class="num">' + money(d.qty) + '</td></tr>' +
        '<tr><th>بواسطة</th><td>' + esc(d.by) + '</td><th>التاريخ</th><td>' + dmyhm(d.at) + '</td></tr>' +
        (function () {
          var q = line && line.qtyLog ? line.qtyLog[d.stage] : null;
          if (!q) return '';
          var waste = num(q.made) - num(q.good);
          return '<tr><th>المُنتج فعليًا</th><td class="num">' + money(q.made) + '</td><th>الصالح</th><td class="num">' + money(q.good) + '</td></tr>' +
            '<tr><th>الهالك</th><td class="num">' + money(waste) + '</td><th>السبب</th><td>' + esc(q.note || '—') + '</td></tr>';
        })() +
        (line && line.desc ? '<tr><th>الوصف</th><td colspan="3">' + esc(line.desc) + '</td></tr>' : '') +
        (line && line.material ? '<tr><th>الخامة</th><td colspan="3">' + esc(line.material) + '</td></tr>' : '') +
      '</tbody></table>' +
      '<div class="docsign"><span>توقيع المستلم</span><span>توقيع المسؤول</span></div>' +
    '</div>';
}
function viewPrint(id) {
  var o = byId(db.orders, id);
  if (!o) return '<div class="card"><div class="card-body empty">الطلبية مش موجودة</div></div>';
  var c = cust(o.customerId);
  audit(o, 'طباعة الإيصال'); save();
  return '<div class="no-print">' +
      '<div class="print-toolbar">' +
        '<a class="btn" href="#/order/' + o.id + '">رجوع</a>' +
        '<button class="btn primary" data-act="do-print">طباعة ٣ نسخ</button>' +
        '<button class="btn" data-act="slip-pdf" data-id="' + o.id + '">تنزيل PDF</button>' +
        '<button class="btn" data-act="wa-slip" data-id="' + o.id + '">واتساب</button>' +
        '<span class="hint">نسخة العميل · نسخة الإيصال · نسخة الورشة</span>' +
      '</div></div>' +
    '<div class="print-page">' +
      printCopy(o, c, 'نسخة العميل') +
      printCopy(o, c, 'نسخة الإيصال') +
      printCopy(o, c, 'نسخة الورشة') +
    '</div>';
}


/* ------------------------- إيصال PDF من غير إنترنت -------------------------
   بنرسم الإيصال على canvas (المتصفح بيعمل تشكيل العربي صح)، وبعدين بنلفّ
   الصورة في ملف PDF بسيط من صفحة واحدة. مفيش أي مكتبة خارجية. */
function slipCanvas(o, c) {
  var W = 1240, H = 1754;
  var cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  var ctx = cv.getContext('2d');
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
  ctx.direction = 'rtl'; ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic';
  var labels = ['نسخة العميل', 'نسخة الإيصال', 'نسخة الورشة'];
  var top = 40, blockH = Math.floor((H - 80) / 3);
  labels.forEach(function (lab, i) { drawSlipBlock(ctx, o, c, lab, top + i * blockH, W - 60, blockH - 18); });
  return cv;
}
function drawSlipBlock(ctx, o, c, label, y, w, h) {
  var x = 30;
  var shop = (db.settings && db.settings.shop) || 'الفادى برنت';
  var bh = Math.min(h, 330);
  ctx.strokeStyle = '#d8d1c4'; ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, bh);
  ctx.save();
  ctx.setLineDash([10, 8]); ctx.strokeStyle = '#cfc7b9'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x, y + h - 6); ctx.lineTo(x + w, y + h - 6); ctx.stroke();
  ctx.restore();
  ctx.fillStyle = '#1f6b4d'; ctx.font = 'bold 40px system-ui, "Segoe UI", Tahoma, sans-serif';
  ctx.fillText(shop, x + w - 24, y + 56);
  ctx.fillStyle = '#6b635a'; ctx.font = '26px system-ui, "Segoe UI", Tahoma, sans-serif';
  ctx.fillText(label, x + w - 24, y + 92);
  ctx.fillStyle = '#221f1b'; ctx.font = 'bold 34px system-ui, "Segoe UI", Tahoma, sans-serif';
  ctx.fillText('طلبية ' + o.no, x + 24 + 260, y + 56);
  ctx.font = '24px system-ui, "Segoe UI", Tahoma, sans-serif';
  ctx.fillStyle = '#3a3630';
  ctx.fillText(dmy(o.date || ''), x + 24 + 260, y + 92);
  ctx.fillStyle = '#221f1b'; ctx.font = '28px system-ui, "Segoe UI", Tahoma, sans-serif';
  ctx.fillText(c.name || 'بدون عميل', x + w - 24, y + 140);
  ctx.font = '22px system-ui, "Segoe UI", Tahoma, sans-serif'; ctx.fillStyle = '#6b635a';
  var meta = [];
  if (c.code) meta.push('كود ' + c.code);
  if (c.mobile || c.phone) meta.push(c.mobile || c.phone);
  if (meta.length) ctx.fillText(meta.join(' · '), x + w - 24, y + 172);

  var ty = y + 210;
  ctx.strokeStyle = '#e6e0d5'; ctx.beginPath(); ctx.moveTo(x + 16, ty - 26); ctx.lineTo(x + w - 16, ty - 26); ctx.stroke();
  ctx.fillStyle = '#6b635a'; ctx.font = 'bold 22px system-ui, "Segoe UI", Tahoma, sans-serif';
  ctx.fillText('الصنف', x + w - 24, ty);
  ctx.fillText('كمية', x + w - 470, ty);
  ctx.fillText('سعر', x + w - 610, ty);
  ctx.fillText('الإجمالي', x + 90, ty);
  ty += 14;
  ctx.strokeStyle = '#efe9df'; ctx.beginPath(); ctx.moveTo(x + 16, ty); ctx.lineTo(x + w - 16, ty); ctx.stroke();
  ty += 34;
  ctx.fillStyle = '#221f1b'; ctx.font = '25px system-ui, "Segoe UI", Tahoma, sans-serif';
  (o.lines || []).slice(0, 6).forEach(function (l) {
    var sh = lineShow(o, l);
    ctx.fillText(String(l.itemName || '').slice(0, 34), x + w - 24, ty);
    ctx.fillText(money(l.qty), x + w - 470, ty);
    ctx.fillText(sh.p == null ? '—' : money(sh.p), x + w - 610, ty);
    ctx.fillText(sh.t == null ? '—' : money(sh.t), x + 90, ty);
    ty += 34;
  });
  var tot = orderTotal(o), dep = num(o.deposit), rem = Math.max(0, tot - dep);
  ty += 10;
  ctx.strokeStyle = '#e6e0d5'; ctx.beginPath(); ctx.moveTo(x + 16, ty - 20); ctx.lineTo(x + w - 16, ty - 20); ctx.stroke();
  ctx.font = 'bold 26px system-ui, "Segoe UI", Tahoma, sans-serif'; ctx.fillStyle = '#221f1b';
  ctx.fillText('الإجمالي ' + (hasTotal(o) ? money(tot) : '—'), x + w - 24, ty + 14);
  ctx.fillText('المدفوع ' + money(dep), x + w - 420, ty + 14);
  ctx.fillText('الباقي ' + money(rem), x + w - 700, ty + 14);
  if (o.note) { ctx.fillStyle = '#6b635a'; ctx.font = '21px system-ui, "Segoe UI", Tahoma, sans-serif'; ctx.fillText(String(o.note).slice(0, 60), x + w - 24, ty + 54); }
}
function pdfBytesFromJpeg(dataUrl, wPt, hPt, imgW, imgH) {
  var b64 = String(dataUrl).split(',')[1] || '';
  var bin = atob(b64), img = new Uint8Array(bin.length);
  for (var i = 0; i < bin.length; i++) img[i] = bin.charCodeAt(i);
  var enc = new TextEncoder(), chunks = [], len = 0, offs = [0];
  function push(v) { var b = (v instanceof Uint8Array) ? v : enc.encode(v); chunks.push(b); len += b.length; }
  function mark() { offs.push(len); }
  push('%PDF-1.4\n');
  mark(); push('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
  mark(); push('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');
  mark(); push('3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + wPt + ' ' + hPt + '] /Resources << /XObject << /Im0 5 0 R >> >> /Contents 4 0 R >>\nendobj\n');
  var content = 'q\n' + wPt + ' 0 0 ' + hPt + ' 0 0 cm\n/Im0 Do\nQ\n';
  mark(); push('4 0 obj\n<< /Length ' + content.length + ' >>\nstream\n' + content + 'endstream\nendobj\n');
  mark(); push('5 0 obj\n<< /Type /XObject /Subtype /Image /Width ' + imgW + ' /Height ' + imgH +
    ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + img.length + ' >>\nstream\n');
  push(img); push('\nendstream\nendobj\n');
  var xrefPos = len, xref = 'xref\n0 ' + offs.length + '\n0000000000 65535 f \n';
  for (var k = 1; k < offs.length; k++) xref += ('0000000000' + offs[k]).slice(-10) + ' 00000 n \n';
  push(xref);
  push('trailer\n<< /Size ' + offs.length + ' /Root 1 0 R >>\nstartxref\n' + xrefPos + '\n%%EOF\n');
  var total = 0; chunks.forEach(function (b) { total += b.length; });
  var out = new Uint8Array(total), p = 0;
  chunks.forEach(function (b) { out.set(b, p); p += b.length; });
  return out;
}
function slipPdf(o) {
  var c = cust(o.customerId);
  var cv = slipCanvas(o, c);
  var url = cv.toDataURL('image/jpeg', 0.9);
  var bytes = pdfBytesFromJpeg(url, 595, 842, cv.width, cv.height);
  var blob = new Blob([bytes], { type: 'application/pdf' });
  var a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'alfady-slip-' + o.no + '.pdf';
  document.body.appendChild(a); a.click();
  setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
  toast('الإيصال نزل PDF');
}

/* -------------------------------- النوافذ -------------------------------- */
function openModal(title, body, foot) {
  document.getElementById('modal-root').innerHTML =
    '<div class="modal-back" data-act="modal-backdrop"><div class="modal">' +
      '<div class="modal-head"><h3>' + esc(title) + '</h3><button class="btn sm" data-act="modal-close">إغلاق</button></div>' +
      '<div class="modal-body">' + body + '</div>' +
      '<div class="modal-foot">' + (foot || '') + '</div>' +
    '</div></div>';
}
function closeModal() { document.getElementById('modal-root').innerHTML = ''; }
function findDraftLine(lineId) {
  var arr = (draft && draft.lines) || [];
  for (var i = 0; i < arr.length; i++) if (arr[i].id === lineId) return { line: arr[i], idx: i };
  return null;
}
function findLine(lineId) {
  for (var i = 0; i < db.orders.length; i++) {
    var o = db.orders[i];
    for (var j = 0; j < o.lines.length; j++) if (o.lines[j].id === lineId) return { order: o, line: o.lines[j] };
  }
  return null;
}

function recordModal(lineId) {
  var hit = findLine(lineId);
  if (!hit) return;
  var l = hit.line, o = hit.order;
  if (l.done) { toast('السطر ده خلص خلاص'); return; }
  var st = currentStage(l);
  var nextTxt = nextStageOf(l) ? stageName(nextStageOf(l)) : 'إغلاق السطر';
  /* الافتراضي: اللي داخل هو اللي بيسجّل — ويتغير من القايمة */
  var owner = userName() || db.settings.stageOwner[st] || '';
  var body = '' +
    '<div class="hint" style="margin-bottom:10px">' + esc(cust(o.customerId).name) + ' · طلبية ' + o.no + ' · ' + esc(l.itemName) + '</div>' +
    planChips(l) +
    '<div class="entry-grid" style="margin-top:12px">' +
      '<label class="fld"><span>الكمية المنفذة</span><input id="m-qty" type="number" step="any" min="0" inputmode="decimal" value="' + esc((l.stageQty && l.stageQty[st]) ? l.stageQty[st] : l.qty) + '"></label>' +
      '<label class="fld"><span>اللي سجّل</span><select id="m-by">' + designerOptions(owner) + '</select></label>' +
      (st === 'press' ? '<label class="fld wide"><span>مكان الكبس</span><select id="m-place">' +
        '<option value="داخلي">داخلي</option><option value="خارجي">خارجي</option><option value="بالمصنع">بالمصنع</option></select></label>' : '') +
      '<label class="fld wide"><span>ملاحظات</span><input id="m-note" placeholder="أي ملاحظة على التنفيذ"></label>' +
      /* الكمية الفعلية اختيارية — لو فاضية مفيش أي تسجيل (TREASURY-QTY) */
      '<label class="fld"><span>المُنتج فعليًا (اختياري)</span><input id="m-made" type="number" step="any" min="0" inputmode="decimal" value="' + ((l.qtyLog && l.qtyLog[st] && l.qtyLog[st].made != null) ? l.qtyLog[st].made : '') + '" placeholder="اختياري"></label>' +
      '<label class="fld"><span>الصالح (اختياري)</span><input id="m-good" type="number" step="any" min="0" inputmode="decimal" value="' + ((l.qtyLog && l.qtyLog[st] && l.qtyLog[st].good != null) ? l.qtyLog[st].good : '') + '" placeholder="اختياري"></label>' +
      '<label class="fld wide"><span>سبب الهالك (اختياري)</span><input id="m-waste" value="' + esc((l.qtyLog && l.qtyLog[st] && l.qtyLog[st].note) ? l.qtyLog[st].note : '') + '" placeholder="مثال: عيب بودرة"></label>' +
      (st === 'design'
        ? '<label class="fld wide"><span>صورة التصميم (مطلوبة عشان السطر يروح للطباعة)</span>' +
          '<input id="m-image" type="file" accept="image/*" data-act="m-image"></label>' +
          '<div class="imgprev" id="m-imgprev">' + (l.image ? '<img src="' + l.image + '" alt="">' : '') + '</div>'
        : '') +
    '</div>' +
    '<div class="hint" style="margin-top:12px">بعد التسجيل السطر هيروح لوحده على: <b>' + esc(nextTxt) + '</b></div>';
  openModal('تسجيل: ' + stageName(st), body,
    '<button class="btn primary" data-act="record-confirm" data-id="' + l.id + '">تم ← ' + esc(nextTxt) + '</button>' +
    '<button class="btn" data-act="modal-close">إلغاء</button>');
}

function planModal(lineId) {
  var hit = findLine(lineId);
  if (!hit) return;
  var l = hit.line;
  var rows = l.plan.map(function (k, i) {
    return '<div class="srow"><span class="srow-name">' + esc(stageName(k)) + '</span>' +
      '<button class="mini" data-act="plan-up" data-id="' + l.id + '" data-sub="' + i + '">▲</button>' +
      '<button class="mini" data-act="plan-down" data-id="' + l.id + '" data-sub="' + i + '">▼</button>' +
      '<button class="mini danger" data-act="plan-rm" data-id="' + l.id + '" data-sub="' + i + '">×</button></div>';
  }).join('');
  var addSel = '<select id="plan-add" class="sel"><option value="">+ مرحلة</option>' +
    planStages().filter(function (s) { return l.plan.indexOf(s.key) < 0; })
      .map(function (s) { return '<option value="' + s.key + '">' + esc(s.name) + '</option>'; }).join('') + '</select>' +
    '<button class="btn sm" data-act="plan-add" data-id="' + l.id + '">زوّد</button>';
  openModal('خطة السطر', '<div class="stage-settings">' + rows + '</div><div class="flex" style="margin-top:10px">' + addSel + '</div>' +
    '<div class="hint" style="margin-top:10px">السطر دلوقتي في: <b>' + esc(stageName(currentStage(l))) + '</b></div>',
    '<button class="btn primary" data-act="modal-close">تم</button>');
}

function qtyModal(lineId) {
  var hit = findLine(lineId); if (!hit) return;
  var l = hit.line, o = hit.order;
  var st = currentStage(l) || (l.plan && l.plan[l.stageIdx]) || '';
  var ownSt = ownedStages(l);
  if (ownSt.length && ownSt.indexOf(st) < 0) st = ownSt[0];   /* لو بيسجل مرحلته هو مش مرحلة تانية */
  var rec = (l.qtyLog || {})[st] || {};
  var ro = !canPrice() && !ownSt.length;   /* صاحب المرحلة + الاستقبال + المدير بس */
  var dis = ro ? ' readonly style="background:#f2efe9;color:#6b6560"' : '';
  openModal('الكمية الفعلية — سجّل منتج/صالح/هالك · ' + (STAGE[st] ? STAGE[st].name : ''),
    '<div class="note">المطلوب: <b>' + money(l.qty) + '</b> · الصنف: ' + esc(l.itemName || '') + ' · طلبية ' + o.no + '</div>' +
    '<div class="entry-grid">' +
      '<label class="fld"><span>المُنتج فعليًا</span><input id="qa-made" type="number" step="any" min="0" inputmode="decimal"' + dis + ' value="' + (rec.made != null ? rec.made : '') + '" placeholder="اكتب المُنتج"></label>' +
      '<label class="fld"><span>الصالح</span><input id="qa-good" type="number" step="any" min="0" inputmode="decimal"' + dis + ' value="' + (rec.good != null ? rec.good : '') + '" placeholder="زي المُنتج"></label>' +
      '<label class="fld wide"><span>سبب الهالك</span><input id="qa-note"' + dis + ' value="' + esc(rec.note || '') + '" placeholder="مثال: عيب بودرة / فوم"></label>' +
    '</div>' +
    (ro ? '<div class="hint" style="margin-top:8px">تسجيل الكميات لصاحب المرحلة أو الاستقبال أو المدير — انت بتشوفها بس.</div>' : ''),
    ro ? '' : '<button class="btn primary" data-act="qty-save" data-id="' + l.id + '">حفظ الكمية</button>');
}

function paymentsModal(id) {
  var od = byId(db.orders, id); if (!od) return;
      var paid = num(od.deposit), tot = orderTotal(od);
      var pays = (od.payments || []);
      var payRows = pays.map(function (py, i) {
        return '<div class="srow"><span class="srow-name">' + dmyhm(py.at) + ' · ' + esc(py.by || '') +
          (py.note ? '<i>' + esc(py.note) + '</i>' : '') + '</span>' +
          '<b>' + money(py.amount) + '</b>' +
          (isManager() ? '<button class="mini danger" data-act="pay-del" data-id="' + od.id + '" data-sub="' + i + '">×</button>' : '') + '</div>';
      }).join('');
      openModal('العربون / المدفوع — طلبية ' + od.no,
        '<div class="money-strip" style="margin-bottom:12px">' +
          '<div><b>' + money(tot) + '</b><span>الإجمالي</span></div>' +
          '<div><b>' + money(paid) + '</b><span>المدفوع</span></div>' +
          '<div><b>' + money(Math.max(0, tot - paid)) + '</b><span>الباقي</span></div>' +
        '</div>' +
        '<div class="sec" style="margin:0 0 8px"><h2>تحصيل جديد</h2></div>' +
        '<div class="entry-grid">' +
          '<label class="fld"><span>المبلغ</span><input id="pay-val" type="number" step="any" min="0" inputmode="decimal" placeholder="0"></label>' +
          '<label class="fld"><span>ملاحظة</span><input id="pay-note" placeholder="كاش / فيزا / تحويل"></label>' +
        '</div>' +
        '<div class="entry-foot" style="margin-top:8px">' +
          '<button class="btn primary" data-act="pay-add" data-id="' + od.id + '">تحصيل</button>' +
          '<span class="hint">بيتضاف على المدفوع، والباقي بيتحسب لوحده.</span>' +
        '</div>' +
        '<div class="sec" style="margin:16px 0 8px"><h2>الدفعات</h2><span class="sec-sub">' + (pays.length || 'مفيش دفعات مسجلة') + '</span></div>' +
        '<div class="stage-settings">' + (payRows || '<div class="empty">' + (paid ? 'المدفوع ' + money(paid) + ' مسجل قبل كده من غير تفصيل' : 'مفيش دفعات لسه') + '</div>') + '</div>' +
        '<div class="sec" style="margin:16px 0 8px"><h2>تصحيح المدفوع كله</h2></div>' +
        '<div class="entry-grid"><label class="fld wide"><span>إجمالي المدفوع</span>' +
        '<input id="dep-val" type="number" step="any" min="0" inputmode="decimal" value="' + paid + '"></label></div>',
        '<button class="btn" data-act="dep-save" data-id="' + od.id + '">حفظ التصحيح</button>' +
        '<button class="btn" data-act="modal-close">إغلاق</button>');
}

function editCustomerModal(id) {
  var c = byId(db.customers, id); if (!c) return;
  if (!c.prices) c.prices = [];
  var rows = c.prices.map(function (r, i) {
    var it = itemByCode(r.code);
    return '<div class="srow"><span class="srow-name">' + esc(it ? it.name : r.code) + '<i>من ' + money(r.minQty) + '</i></span>' +
      '<b>' + money(r.price) + '</b>' +
      '<button class="mini danger" data-act="cust-price-del" data-id="' + c.id + '" data-sub="' + i + '">×</button></div>';
  }).join('');
  var addRow = '<div class="flex" style="margin-top:10px">' +
    '<select id="cp-item" class="sel" style="flex:1;min-width:150px">' +
      db.items.map(function (i) { return '<option value="' + esc(i.code) + '">' + esc(i.code + ' ' + i.name) + '</option>'; }).join('') +
    '</select>' +
    '<input id="cp-qty" class="num-in" type="number" min="1" value="1" title="من كمية">' +
    '<input id="cp-price" class="num-in" type="number" min="0" placeholder="سعر">' +
    '<button class="btn sm" data-act="cust-price-add" data-id="' + c.id + '">زوّد</button></div>';
  openModal('عميل: ' + c.name,
    '<div class="entry-grid"><label class="fld wide"><span>الاسم</span><input id="ec-name" value="' + esc(c.name) + '"></label>' +
    '<label class="fld"><span>كود العميل</span><input id="ec-code" dir="ltr" inputmode="numeric" value="' + esc(c.code || '') + '"></label>' +
    '<label class="fld"><span>تليفون</span><input id="ec-phone" dir="ltr" value="' + esc(c.phone || '') + '" inputmode="tel"></label>' +
    '<label class="fld"><span>موبيل</span><input id="ec-mobile" dir="ltr" value="' + esc(c.mobile || '') + '" inputmode="tel"></label>' +
    '<label class="fld wide"><span>ملاحظات</span><input id="ec-note" value="' + esc(c.note || '') + '"></label></div>' +
    '<div class="sec" style="margin:18px 0 8px"><h2>قائمة أسعاره</h2></div>' +
    '<div class="hint" style="margin-bottom:8px">السعر بيتحدد للعميل ده على الصنف، ويقدر يبقى بمراحل حسب الكمية.</div>' +
    '<div class="stage-settings">' + (rows || '<div class="empty">مفيش أسعار مسجلة</div>') + '</div>' + addRow,
    '<button class="btn primary" data-act="cust-save" data-id="' + c.id + '">حفظ</button>' +
    '<button class="btn" data-act="modal-close">إغلاق</button>');
}

function editItemModal(id) {
  var it = itemById(id); if (!it) return;
  openModal('تعديل صنف',
    '<div class="entry-grid"><label class="fld wide"><span>الاسم</span><input id="ei-name" value="' + esc(it.name) + '"></label>' +
    '<label class="fld"><span>الوحدة</span><input id="ei-unit" value="' + esc(it.unit || '') + '"></label>' +
    '<label class="fld"><span>سعر افتراضي</span><input id="ei-price" type="number" step="any" value="' + (it.price == null ? '' : esc(it.price)) + '"></label>' +
    '<label class="fld"><span>كود الصنف</span><input id="ei-code" dir="ltr" placeholder="كود الميزان" value="' + esc(it.code || '') + '"></label>' +
    '<label class="fld"><span>الرمز</span><input id="ei-sym" dir="ltr" value="' + esc(it.sym || '') + '"></label>' +
    '<label class="fld"><span>المجموعة</span><select id="ei-group">' + groupOptions(it.groupId) + '</select></label>' +
    '<label class="fld"><span>المجموعة الفرعية</span><select id="ei-sub">' + subgroupOptions(it.groupId, it.subgroupId) + '</select></label>' +
    '<label class="fld wide"><span>خطة المراحل — بالترتيب، فاضية = بدون مراحل (المتاح: ' + planStages().map(function (x) { return esc(x.name); }).join(' · ') + ')</span><input id="ei-plan" value="' + esc((it.plan || []).map(stageName).join(', ')) + '"></label></div>',
    '<button class="btn primary" data-act="item-save" data-id="' + it.id + '">حفظ</button>' +
    '<button class="btn" data-act="modal-close">إلغاء</button>');
}

function autoPrice(force) {
  var pr = document.getElementById('q-price'); if (!pr) return;
  var it = findItem(val('q-item')); if (!it) return;
  var custId = formCustomerId();
  var qty = num(val('q-qty'));
  var p = custId ? defaultPrice(custId, it.code, qty) : null;
  if (p == null) p = (it.price == null ? null : num(it.price));
  if (p == null) return;
  if (force || pr.value === '' || pr.dataset.auto === '1') {
    pr.value = p; pr.dataset.auto = '1';
  }
}

var chosenItemId = '';
function openItemSheet() {
  openModal('اختار الصنف',
    '<input id="sheet-q" class="sheet-q" placeholder="دور بالاسم أو الكود أو DTF" data-act="sheet-search">' +
    '<div id="sheet-list" class="sheet-list"></div>',
    '<button class="btn" data-act="modal-close">إغلاق</button>');
  renderSheet('');
  setTimeout(function () { var q = document.getElementById('sheet-q'); if (q) q.focus(); }, 50);
}
function renderSheet(q) {
  var box = document.getElementById('sheet-list');
  if (!box) return;
  var list = q ? itemMatches(q) : db.items.slice(0, 60);
  box.innerHTML = list.map(function (it) {
    return '<button type="button" class="combo-row" data-act="pick-item" data-id="' + it.id + '">' +
      '<span class="cr-code">' + esc(it.code) + '</span>' +
      '<span class="cr-name">' + esc(it.name) + '</span>' +
      '<span class="cr-sym">' + esc(it.sym || '') + '</span>' +
      '<span class="cr-price">' + (it.price == null ? '' : money(it.price)) + '</span>' +
      '</button>';
  }).join('') || '<div class="empty">مفيش صنف بالاسم ده</div>';
}
var itemPickIndex = -1;
function itemScore(it, q) {
  var code = String(it.code || '').toLowerCase();
  var name = String(it.name || '').toLowerCase();
  var sym = String(it.sym || '').toLowerCase();
  if (sym && sym === q) return 0.5;
  if (sym && sym.indexOf(q) === 0) return 2.5;
  if (code === q) return 0;
  if (name === q) return 1;
  if (code.indexOf(q) === 0) return 2;
  if (name.indexOf(q) === 0) return 3;
  if (name.indexOf(q) >= 0) return 4;
  if (code.indexOf(q) >= 0) return 5;
  return 99;
}
function itemMatches(q) {
  q = String(q || '').trim().toLowerCase();
  if (!q) return [];
  return db.items.map(function (it) { return { it: it, sc: itemScore(it, q) }; })
    .filter(function (r) { return r.sc < 99; })
    .sort(function (a, b) { return a.sc - b.sc || String(a.it.code).localeCompare(String(b.it.code)); })
    .slice(0, 8).map(function (r) { return r.it; });
}
function renderItemList(q) {
  var box = document.getElementById('q-item-list');
  if (!box) return;
  var list = itemMatches(q);
  itemPickIndex = list.length ? 0 : -1;
  box.innerHTML = list.map(function (it, i) {
    return '<button type="button" class="combo-row' + (i === 0 ? ' sel' : '') + '" data-act="pick-item" data-id="' + it.id + '">' +
      '<span class="cr-code">' + esc(it.code) + '</span>' +
      '<span class="cr-name">' + esc(it.name) + '</span>' +
      '<span class="cr-sym">' + esc(it.sym || '') + '</span>' +
      '<span class="cr-price">' + (it.price == null ? '' : money(it.price)) + '</span>' +
      '</button>';
  }).join('');
  box.style.display = list.length ? 'block' : 'none';
}
function hideItemList() {
  var box = document.getElementById('q-item-list');
  if (box) { box.style.display = 'none'; box.innerHTML = ''; }
  itemPickIndex = -1;
}
function updatePriceBar() {
  var bar = document.getElementById('q-pricebar');
  if (!bar) return;
  var pr = document.getElementById('q-price');
  var qt = document.getElementById('q-qty');
  var p = pr && pr.value !== '' ? num(pr.value) : null;
  var q = qt && qt.value !== '' ? num(qt.value) : null;
  var set = function (id, txt) { var e = document.getElementById(id); if (e) e.textContent = txt; };
  var waiting = chosenItemId && (p == null);
  set('pb-price', waiting ? '…' : (p == null ? '—' : money(p) + ' ج.م'));
  set('pb-qty', q == null ? '—' : money(q));
  set('pb-total', (p == null || q == null) ? '—' : money(p * q) + ' ج.م');
  bar.classList.toggle('has', p != null);
}
function pickItem(itemId) {
  var it = itemById(itemId);
  if (!it) return;
  chosenItemId = it.id;
  var inp = document.getElementById('q-item');
  if (inp) { var txt = inp.querySelector('.ip-text'); if (txt) txt.textContent = it.code + ' — ' + it.name; }
  closeModal();
  var sy = document.getElementById('q-sym'); if (sy) sy.value = it.sym || '';
  var se = document.getElementById('q-serial'); if (se) se.value = peekSerial();
  var pr = document.getElementById('q-price');
  if (pr) { pr.value = (it.price == null ? '' : it.price); pr.dataset.auto = '1'; }
  hideItemList();
  updatePriceBar();
  var q = document.getElementById('q-qty'); if (q) q.focus();
}
function clearPicked() {
  chosenItemId = '';
  var inp = document.getElementById('q-item');
  if (inp) { var txt = inp.querySelector('.ip-text'); if (txt) txt.textContent = 'اختار الصنف'; }
  clearDerived();
}
function clearDerived() {
  ['q-sym', 'q-price', 'q-serial'].forEach(function (id) {
    var el = document.getElementById(id); if (el) el.value = '';
  });
}

var pendingImage = null;
var modalImage = null;
var nextStageWa = null;
var loginSel = '';
var setPinFor = '';
function setPinHTML() {
  var a = currentAccount();
  return '<div class="login"><div class="login-head"><span class="brand-mark">ف</span>' +
    '<div><b>أهلاً ' + esc(a ? a.name : '') + '</b><i>اختار رقم سري خاص بك</i></div></div>' +
    '<div class="hint" style="margin-bottom:12px">الرقم اللي هتختاره هو اللي هتدخل بيه من هنا ورايح. ميقدرش حد تاني يشوفه.</div>' +
    '<label class="fld"><span>الرقم السري الجديد (٤ أرقام أو أكتر)</span>' +
      '<input id="sp-new" type="password" inputmode="numeric" autocomplete="new-password" placeholder="••••"></label>' +
    '<label class="fld" style="margin-top:10px"><span>تأكيد الرقم</span>' +
      '<input id="sp-again" type="password" inputmode="numeric" autocomplete="new-password" placeholder="••••"></label>' +
    (spErr ? '<div class="err" style="margin-top:8px">' + esc(spErr) + '</div>' : '') +
    '<div class="login-pin"><button class="btn primary" data-act="setpin-save">حفظ وادخل</button>' +
    (a && a.role === 'manager' ? '<button class="btn" data-act="setpin-skip">بعدين</button>' : '') +
    '</div></div>';
}
var loginErr = '';
var authBusy = false;
var authShowSetup = false;
var authForm = { name: '', user: '', pass: '' };
function captureAuthForm() {
  var n = document.getElementById('lg-name'), u = document.getElementById('lg-user'), p = document.getElementById('lg-pass');
  if (n) authForm.name = n.value;
  if (u) authForm.user = u.value;
  if (p) authForm.pass = p.value;
}
var spErr = '';
function readImageFile(file, cb) {
  if (!file) return cb(null);
  var fr = new FileReader();
  fr.onload = function () {
    var img = new Image();
    img.onload = function () {
      var max = 900, w = img.width, h = img.height;
      if (w > max || h > max) { var k = Math.min(max / w, max / h); w = Math.round(w * k); h = Math.round(h * k); }
      var cv = document.createElement('canvas'); cv.width = w; cv.height = h;
      cv.getContext('2d').drawImage(img, 0, 0, w, h);
      try { cb(cv.toDataURL('image/jpeg', 0.72)); } catch (e) { cb(null); }
    };
    img.onerror = function () { cb(null); };
    img.src = String(fr.result);
  };
  fr.readAsDataURL(file);
}

/* ------------------------------ قراءة الفورم ----------------------------- */
function readLineForm() {
  var it = itemById(chosenItemId);
  if (!it) return { error: 'اختار الصنف من القايمة' };
  var qty = num(val('q-qty'));
  if (qty <= 0) return { error: 'الكمية لازم تكون أكبر من صفر' };
  var priceRaw = val('q-price');
  var sym = it.sym || val('q-sym') || '';
  var plan = (it.plan || []).slice();
  if (!plan.length) return { error: 'الصنف «' + it.name + '» ملوش خطة مراحل — ظبطها من الأصناف الأول' };
  var price = priceRaw === '' ? (it.price == null ? 0 : num(it.price)) : num(priceRaw);
  var stageQty = {};
  [].forEach.call(document.querySelectorAll('[data-entry-stage-qty]'), function (inp) {
    var k = inp.getAttribute('data-entry-stage-qty'), v = String(inp.value || '').trim();
    if (v !== '' && num(v) > 0 && num(v) !== qty) stageQty[k] = num(v);
  });
  return {
    line: {
      id: uid('l-'), serial: nextSerial(), sym: sym, image: pendingImage || '',
      itemId: it.id, itemCode: it.code, itemName: it.name,
      departmentCode: '',
      desc: val('q-desc'), material: val('q-material'), rawQty: val('q-raw'),
      oldCode: val('q-oldcode'), sub: val('q-sub'), topWidth: val('q-top'),
      qty: qty, price: price,
      designer: val('q-designer') || userName(), note: val('q-note'), pressPlace: val('q-pressplace') || '',
      jobTypeId: it.jobTypeId || '', plan: plan, stageIdx: 0, done: false, history: [],
      stageQty: stageQty
    }
  };
}

function clearLineForm() {
  pendingImage = null;
  var prev = document.getElementById('q-imgprev'); if (prev) prev.innerHTML = '';
  var ser = document.getElementById('q-serial'); if (ser) ser.value = peekSerial();
  var sy = document.getElementById('q-sym'); if (sy) sy.value = '';
  ['q-item', 'q-qty', 'q-price', 'q-material', 'q-raw', 'q-desc', 'q-note'].forEach(function (id) {
    var el = document.getElementById(id); if (el) el.value = '';
  });
  var e = document.getElementById('q-err'); if (e) e.textContent = '';
  var f = document.getElementById('q-item'); if (f) f.focus();
}
function syncDraftHeader() {
  if (!draft) return;
  ['d-customer|customerText', 'd-date|date', 'd-deposit|deposit', 'd-note|note', 'd-mizan|mizanNo'].forEach(function (p) {
    var parts = p.split('|'), el = document.getElementById(parts[0]);
    if (el) draft[parts[1]] = el.value;
  });
  var rushEl = document.getElementById('d-rush');
  if (rushEl) draft.rush = !!rushEl.value;
}

/* -------------------------------- الأحداث -------------------------------- */
function handleAct(act, el, ev) {
  if (db && db._custLite && String(act || '').indexOf('export-') === 0) { loadCustomers(); toast('بيانات العملاء بتتحمّل — جرّب تاني بعد لحظة'); return; }
  var id = el.getAttribute('data-id');
  var sub = parseInt(el.getAttribute('data-sub'), 10);
  switch (act) {
    case 'modal-close': closeModal(); break;
    case 'modal-backdrop': if (ev.target === el) closeModal(); break;

    case 'orders-filter': ordersFilter.state = id; render(); break;
    case 'orders-imp': ordersFilter.imp = id; render(); break;
    case 'pf-month': {
      var sel = document.querySelector('[data-act="pf-month"]');
      pfF.month = sel ? sel.value : 'all'; render(); break;
    }
    case 'pf-search': pfF.q = (document.getElementById('pf-q') || {}).value || ''; render(); break;
    case 'export-printfollow': {
      var pr = [['كبس ورق', 'عدد الاوردر', 'تاريخ التسليم', 'تم', 'تاريخ الطباعه', 'تاريخ الزنكات', 'كود التصميم', 'نوع الورق', 'عدد الورق', 'اسم المصمم', 'تاريخ الطلبيه', 'رقم الطلبيه', 'الاسم']];
      pfRows().forEach(function (r) {
        pr.push([r.press, r.orderCount, r.deliverDate, r.done, r.printDate, r.zankatDate, r.designCode, r.paper, r.paperQty, r.designer, r.orderDate, r.orderNo, r.customer]);
      });
      exportCSV('متابعة-الطباعة', pr); break;
    }
    case 'paid-date': {
      paidF.from = (document.getElementById('pd-from') || {}).value || '';
      paidF.to = (document.getElementById('pd-to') || {}).value || '';
      render(); break;
    }
    case 'paid-search': paidF.q = (document.getElementById('paid-q') || {}).value || ''; render(); break;
    case 'paid-quick': {
      var dq = new Date();
      function isoP(x) { return x.getFullYear() + '-' + ('0' + (x.getMonth() + 1)).slice(-2) + '-' + ('0' + x.getDate()).slice(-2); }
      if (id === 'month') { paidF.from = isoP(new Date(dq.getFullYear(), dq.getMonth(), 1)); paidF.to = todayISO(); }
      else if (id === 'year') { paidF.from = '2026-01-01'; paidF.to = '2026-12-31'; }
      else { paidF.from = ''; paidF.to = ''; paidF.q = ''; }
      render(); break;
    }
    case 'export-paid': {
      var prows = [['موقوف', 'الباقى', 'المسدد', 'القيمه', 'ملاحظات', 'تليفون', 'الاسم', 'تاريخ الطلبيه', 'رقم الطلبيه']];
      paidRows().forEach(function (r) {
        prows.push([r.o.stopped ? 'موقوف' : '', r.m.rem, r.m.paid, r.m.tot,
          (r.l && (r.l.note || r.l.desc)) || '', r.c.phone || '', r.c.name, dmy(r.o.date), r.o.no]);
      });
      exportCSV('سداد-الطلبيات', prows); break;
    }
    case 'orders-quick': {
      var q = id, d0 = new Date();
      function isoQ(x) { return x.getFullYear() + '-' + ('0' + (x.getMonth() + 1)).slice(-2) + '-' + ('0' + x.getDate()).slice(-2); }
      if (q === 'today') { ordersFilter.from = todayISO(); ordersFilter.to = todayISO(); }
      else if (q === '7') { ordersFilter.from = isoQ(new Date(d0.getTime() - 6 * 864e5)); ordersFilter.to = todayISO(); }
      else if (q === '30') { ordersFilter.from = isoQ(new Date(d0.getTime() - 29 * 864e5)); ordersFilter.to = todayISO(); }
      else if (q === 'month') { ordersFilter.from = isoQ(new Date(d0.getFullYear(), d0.getMonth(), 1)); ordersFilter.to = todayISO(); }
      render();
      break;
    }
    case 'orders-mode': ordersFilter.mode = id; render(); break;
    case 'orders-clear': ordersFilter.from = ''; ordersFilter.to = ''; ordersFilter.designer = 'all'; ordersFilter.item = 'all'; ordersFilter.q = ''; render(); break;

    /* ---- تقارير الميزان ---- */
    case 'done-stage': doneF.stage = id || 'all'; doneF.limit = 60; render(); break;
    case 'done-more': doneF.limit += 100; render(); break;
    case 'export-done': exportCSV('monfaza-' + (doneF.stage === 'all' ? 'all' : doneF.stage), doneCSV()); break;
    case 'export-custdel': {
      var cdr = [['التاريخ', 'الطلبية', 'العميل', 'الصنف', 'الكمية', 'سلّمها']];
      cdRows().forEach(function (r) {
        var l = r.x.line, o = r.x.order;
        cdr.push([r.h.at ? dmyhm(r.h.at) : '', o.no, cust(o.customerId).name, l.itemName || '',
          num(r.h.qty != null ? r.h.qty : l.qty), r.h.by || '']);
      });
      exportCSV('taslimat-customers', cdr); break;
    }
    case 'export-daysum': {
      var d0 = dayF.date || todayISO();
      var dr = [['ملخص العمليات', dmy(d0)], [], ['طلبية', 'العميل', 'الإجمالي', 'مدفوع', 'الباقي']];
      db.orders.filter(function (o) { return o.date === d0; }).forEach(function (o) {
        var tot = orderTotal(o), dep = num(o.deposit);
        dr.push([o.no, cust(o.customerId).name, tot, dep, Math.max(0, tot - dep)]);
      });
      dr.push([], ['حركة المراحل', 'عدد']);
      var sd = {};
      orderLines().forEach(function (x) { (x.line.history || []).forEach(function (h) { if (h && h.at && isoLocal(h.at) === d0) sd[h.stage] = (sd[h.stage] || 0) + 1; }); });
      activeStages().forEach(function (st) { if (sd[st.key]) dr.push([st.name, sd[st.key]]); });
      dr.push([], ['تحصيل', takingsOn(d0)]);
      exportCSV('ملخص-العمليات', dr); break;
    }
    case 'export-printrep': {
      var pr = [['الطلبية', 'العميل', 'الصنف', 'الكمية', 'الخامة', 'قسم الطباعة', 'المصمم', 'الحالة', 'تاريخ الطباعة']];
      printRows().forEach(function (r) {
        var l = r.x.line, o = r.x.order;
        pr.push([o.no, cust(o.customerId).name, l.itemName || '', num(l.qty), l.material || '',
          deptName(l.departmentCode) || '', l.designer || '', r.waiting ? 'مستني' : 'اتطبع',
          (r.h && r.h.at) ? dmyhm(r.h.at) : '']);
      });
      exportCSV('print-orders', pr); break;
    }
    case 'export-machrep': {
      var mr = [['الطلبية', 'العميل', 'الصنف', 'الكمية', 'القسم', 'واقف في', 'الحالة']];
      machRows().forEach(function (r) {
        var l = r.x.line, o = r.x.order, cs = currentStage(l);
        mr.push([o.no, cust(o.customerId).name, l.itemName || '', num(l.qty), deptName(l.departmentCode) || '',
          cs ? stageName(cs) : 'خلص', l.done ? 'مقفول' : 'شغّال']);
      });
      exportCSV('machine-orders', mr); break;
    }
    case 'export-dir': {
      var ek = el.getAttribute('data-sub');
      var ed = DIRS[ek]; if (!ed) return;
      var er = [ed.fields.map(function (f) { return f[1]; })];
      dirList(ek).forEach(function (x) {
        er.push(ed.fields.map(function (f) {
          var v = x[f[0]];
          if (f[2] && f[2] !== 'tel') v = dirName(f[2], v);
          return v == null ? '' : v;
        }));
      });
      exportCSV('دليل-' + ed.title, er); break;
    }
    case 'dir-add': {
      var ak = el.getAttribute('data-sub');
      var ad = DIRS[ak]; if (!ad) return;
      var av = dirReadFields(ad, 'dr-');
      if (!av.name && !av.code) { toast('اكتب الاسم'); return; }
      av.id = uid('d-'); av.at = Date.now();
      dirList(ak).push(av);
      save(); render(); toast('اتضاف: ' + (av.name || av.code)); break;
    }
    case 'dir-edit': {
      var gk = el.getAttribute('data-sub');
      var gd = DIRS[gk]; var gr = dirFind(gk, id);
      if (!gd || !gr) return;
      openModal('تعديل — ' + gd.title,
        '<div class="entry-grid">' + dirFieldsHTML(gd, 'de-', gr) + '</div>',
        '<button class="btn primary" data-act="dir-save" data-id="' + id + '" data-sub="' + gk + '">حفظ</button>' +
        '<button class="btn" data-act="modal-close">إلغاء</button>');
      break;
    }
    case 'dir-save': {
      var sk = el.getAttribute('data-sub');
      var sdd = DIRS[sk]; var sr = dirFind(sk, id);
      if (!sdd || !sr) return;
      var sv = dirReadFields(sdd, 'de-');
      if (!sv.name && !sv.code) { toast('اكتب الاسم'); return; }
      Object.keys(sv).forEach(function (k) { sr[k] = sv[k]; });
      save(); closeModal(); render(); toast('اتحفظ'); break;
    }
    case 'open-edit': {
      if (!isManager()) { toast('الرصيد الافتتاحي للمدير بس'); return; }
      var op = cashOpening();
      openModal('الرصيد الافتتاحي للخزنة',
        '<div class="entry-grid">' +
          '<label class="fld"><span>المبلغ</span><input id="op-amt" type="number" step="any" min="0" inputmode="decimal" value="' + esc(op.amount || '') + '"></label>' +
          '<label class="fld"><span>التاريخ</span><input id="op-date" type="date" value="' + esc(op.date || todayISO()) + '"></label>' +
          '<label class="fld wide"><span>ملاحظة</span><input id="op-note" value="' + esc(op.note || '') + '" placeholder="مثال: كاش الدرج أول اليوم"></label>' +
        '</div><div class="hint" style="margin-top:10px">ده رصيد بداية، مش دفعة على طلبية — مش بيقلل باقي أي عميل.</div>',
        '<button class="btn primary" data-act="open-save">حفظ</button><button class="btn" data-act="modal-close">إلغاء</button>');
      break;
    }
    case 'open-save': {
      if (!isManager()) return;
      db.settings.openingCash = { amount: num(val('op-amt')), date: val('op-date') || todayISO(), note: val('op-note') || '' };
      audit(null, 'رصيد افتتاحي: ' + money(num(val('op-amt'))));
      save(); closeModal(); render(); toast('الرصيد الافتتاحي اتحفظ');
      break;
    }
    case 'cash-add': {
      var ctyp = (document.getElementById('csh-type') || {}).value || 'in';
      var camt = num(val('csh-amt'));
      if (camt <= 0) { toast('اكتب مبلغ أكبر من صفر'); return; }
      cashManual().push({ id: uid('csh-'), at: Date.now(), type: ctyp === 'out' ? 'out' : 'in', amount: camt, note: val('csh-note').trim(), by: userName() });
      save(); render();
      toast((ctyp === 'out' ? 'مصروف ' : 'إيراد ') + money(camt) + ' — رصيد الخزنة ' + money(cashBalance()));
      break;
    }
    case 'cash-del': {
      if (!isManager()) { toast('الحذف للمدير بس'); return; }
      var cdel = cashManual().filter(function (c) { return c.id === id; })[0];
      if (!cdel) return;
      db.cash = cashManual().filter(function (c) { return c.id !== id; });
      save(); render(); toast('اتشالت الحركة');
      break;
    }
    case 'export-itemrep': {
      var ir = [['الكود', 'الصنف', 'سطور', 'الكمية', 'القيمة', 'متوسط السعر']];
      itemRepRows().forEach(function (r) {
        ir.push([r.code, r.name, r.n, r.qty, r.val, r.priced ? Math.round(r.val / r.priced * 100) / 100 : '']);
      });
      exportCSV('item-analysis', ir); break;
    }
    case 'export-stage': {
      var sk2 = el.getAttribute('data-sub') || '';
      var q2 = stageQueue(sk2);
      var sr = [['الطلبية', 'العميل', 'الصنف', 'رقم الصنف', 'الكمية', 'المصمم', 'واقف من (ساعة)', 'مكان الكبس']];
      q2.forEach(function (x) {
        var l = x.line, o = x.order;
        sr.push([o.no, cust(o.customerId).name, l.itemName || '', l.serial || '', num(l.qty), l.designer || '',
          Math.round(hoursInStage(x)), l.pressPlace ? pressPlaceName(l.pressPlace) : '']);
      });
      exportCSV('queue-' + sk2, sr); break;
    }
    case 'export-cash': {
      var cr = [['النوع', 'التاريخ', 'البيان', 'المبلغ', 'بواسطة']];
      cashManual().slice().sort(function (a, b) { return (a.at || 0) - (b.at || 0); }).forEach(function (c) {
        cr.push([c.type === 'out' ? 'مصروف' : 'إيراد', dmyhm(c.at), c.note || '', num(c.amount), c.by || '']);
      });
      cr.push([], ['رصيد الخزنة', cashBalance()], ['تحصيلات الطلبيات', collectedAll()], ['متبقي على العملاء', (function () { var t = 0; owedRows().forEach(function (r) { t += r.rem; }); return t; })()]);
      exportCSV('cash', cr); break;
    }
    case 'dir-del': {
      var xk = el.getAttribute('data-sub');
      var xx = dirFind(xk, id);
      if (!xx) return;
      db[xk] = dirList(xk).filter(function (z) { return z.id !== id; });
      save(); render(); toast('اتشال: ' + (xx.name || xx.code)); break;
    }

    case 'draft-add-line': {
      syncDraftHeader();
      var r = readLineForm();
      if (r.error) { var e = document.getElementById('q-err'); if (e) e.textContent = r.error; return; }
      draft.lines.push(r.line); pendingImage = null; chosenItemId = ''; saveDraft(); render();
      toast('اتضاف: ' + r.line.itemName + ' — ' + money(num(r.line.qty) * num(r.line.price)));
      break;
    }
    case 'retry-pull': {
      dataLoading = true; dataFailed = false; render();
      pullSession(2);
      break;
    }
    case 'draft-save': {
      syncDraftHeader();
      if (!draft.lines.length) { toast('ضيف سطر واحد على الأقل'); return; }
      var text = String(draft.customerText || '').trim();
      if (!text) { toast('اكتب اسم العميل'); return; }
      var c = findCustomer(text);
      if (!c) { c = { id: uid('c-'), code: nextCustomerCode(), name: text, phone: '', note: '' }; db.customers.push(c); }
      var o = {
        id: uid('o-'), no: nextOrderNo(), date: draft.date || todayISO(), customerId: c.id,
        note: draft.note || '', deposit: num(draft.deposit), mizanNo: String(draft.mizanNo || '').trim(), stopped: false,
        rush: !!draft.rush, pub: pubTok(),
        createdBy: userName(), createdAt: Date.now(), lines: draft.lines,
        events: [{ at: Date.now(), by: userName(), text: 'فتح الطلبية' }]
      };
      if (num(o.deposit) > 0) o.payments = [{ at: Date.now(), amount: num(o.deposit), by: userName(), note: 'عربون مع الطلبية' }];
      db.orders.push(o);
      o.lines.forEach(function (l) {
        if (l.designer) notify(l.designer, 'تم تسجيل أوردر باسمك يا ' + l.designer + ': ' + l.itemName + ' — طلبية ' + o.no + ' · مرحلة ' + stageName(l.plan[l.stageIdx] || l.plan[0]) + ' · كمية ' + money(l.qty), '#/order/' + o.id);
      });
      save();
      draft = newDraft(); saveDraft();
      go('#/order/' + o.id);
      toast('اتحفظت طلبية ' + o.no);
      waPrompt('اتحفظت طلبية ' + o.no + ' — بلّغ اللي متسجل عليهم',
        o.lines.map(function (l) {
          return l.designer ? { name: l.designer, text: 'تم تسجيل أوردر باسمك يا ' + l.designer + ': ' + l.itemName + ' — طلبية ' + o.no + ' · مرحلة ' + stageName(l.plan[l.stageIdx] || l.plan[0]) + ' · كمية ' + money(l.qty) } : null;
        }));
      break;
    }

    case 'order-add-line': {
      var ro = readLineForm();
      if (ro.error) { var eo = document.getElementById('q-err'); if (eo) eo.textContent = ro.error; return; }
      var ord = byId(db.orders, id); if (!ord) return;
      ord.lines.push(ro.line); pendingImage = null; chosenItemId = '';
      audit(ord, 'إضافة سطر: ' + ro.line.itemName);
      if (ro.line.designer) notify(ro.line.designer, 'شغلانة جديدة عندك: ' + ro.line.itemName + ' — طلبية ' + ord.no, '#/order/' + ord.id);
      save(); render(); toast('اتضاف سطر جديد');
      break;
    }

    case 'order-stop': {
      var _o0 = byId(db.orders, id);
      if (_o0 && _o0.lines.length && _o0.lines.every(function (l) { return l.done; })) { toast('الطلبية خلصت — مفيش إيقاف'); return; }
      var oo = byId(db.orders, id); if (!oo) return;
      oo.stopped = !oo.stopped;
      audit(oo, oo.stopped ? 'وقف الطلبية' : 'شغّل الطلبية');
      save(); render(); toast(oo.stopped ? 'الطلبية اتوقفت' : 'الطلبية رجعت شغالة');
      break;
    }

    case 'open-items': openItemSheet(); break;
    case 'pick-item': pickItem(id); break;
    case 'line-record': recordModal(id); break;
    case 'docs-clear': docsFilter = { from: '', to: '' }; render(); break;
    case 'move-page': moveFilter.page = Math.max(0, num(id)); render(); break;
    case 'wait-add': {
      var wn = val('w-name').trim();
      if (!wn) { var we = document.getElementById('w-err'); if (we) we.textContent = 'اكتب اسم العميل'; return; }
      var wno = num(db.settings.nextWait) || 1;
      db.settings.nextWait = wno + 1;
      db.waiting.push({ id: uid('w-'), no: wno, date: todayISO(), name: wn, phone: val('w-phone').trim(), note: val('w-note').trim(), sales: '', done: false, at: Date.now() });
      save(); render(); toast('اتسجل انتظار رقم ' + wno);
      break;
    }
    case 'wait-done': {
      var w1 = (db.waiting || []).filter(function (x) { return x.id === id; })[0]; if (!w1) return;
      w1.done = !w1.done;
      save(); render(); toast(w1.done ? 'تم التنفيذ' : 'رجعت مستني');
      break;
    }
    case 'wait-sales': {
      var w2 = (db.waiting || []).filter(function (x) { return x.id === id; })[0]; if (!w2) return;
      w2.sales = w2.sales ? '' : userName();
      save(); render(); toast(w2.sales ? 'مبيعات: ' + w2.sales : 'اتشالت');
      break;
    }
    case 'wait-del': {
      if (!isManager()) { toast('الحذف للمدير بس'); return; }
      db.waiting = (db.waiting || []).filter(function (x) { return x.id !== id; });
      save(); render(); toast('اتحذف');
      break;
    }
    case 'wait-convert': {
      var w3 = (db.waiting || []).filter(function (x) { return x.id === id; })[0]; if (!w3) return;
      var found = db.customers.filter(function (c) { return (w3.phone && c.phone === w3.phone) || c.name === w3.name; })[0];
      if (!found) {
        found = { id: uid('c-'), code: nextCustomerCode(), name: w3.name, phone: w3.phone || '', note: 'من انتظار ' + w3.no };
        db.customers.push(found);
      }
      draft = newDraft();
      draft.customerText = (found.code ? found.code + ' — ' : '') + found.name;
      draft.note = w3.note || '';
      saveDraft();
      w3.orderId = ''; w3.done = true; w3.convertedAt = Date.now();
      save();
      go('#/new');
      toast('اتفتحت طلبية للعميل ' + found.name);
      break;
    }
    case 'move-clear': moveFilter = { from: '', to: '', dept: 'all', item: 'all', page: 0 }; render(); break;
    case 'move-print': window.print(); break;
    case 'move-export': {
      var hdr = ['رقم الطلبية', 'تاريخ الدخول', 'الاسم', 'المصمم', 'الكمية', 'الصنف', 'رقم الصنف'].concat(activeStages().map(function (st) { return st.name; }));
      var out = [hdr];
      movementRows().forEach(function (x) {
        var l = x.line, o = x.order, c = cust(o.customerId);
        out.push([o.no, o.createdAt ? dmyhm(o.createdAt) : dmy(o.date), c.name, l.designer || '', l.qty, l.itemName, l.serial || ''].concat(
          activeStages().map(function (st) { return (l.plan || []).indexOf(st.key) < 0 ? '' : (lineTicked(l, st.key) ? '✓' : ''); })));
      });
      exportCSV('حركة-الطلبيات', out); break;
    }
    case 'docs-print': window.print(); break;
    case 'menu-open': menuOpen = true; render(); break;
    case 'menu-close': menuOpen = false; render(); break;
    case 'hard-reload':
      location.replace(location.pathname + '?v=' + Date.now());
      break;
    case 'line-pass': {
      var hp = findLine(id); if (!hp) return;
      var lp = hp.line;
      if (lp.done) return;
      var ri = lp.plan.indexOf('receive');
      if (ri < 0) { toast('السطر ده ملوش مرحلة استقبال'); return; }
      if (!lp.history) lp.history = [];
      lp.history.push({ stage: 'receive', qty: num(lp.qty), note: '', by: userName(), at: Date.now() });
      tickStage(lp, 'receive');
      newDoc('stage', hp.order, lp, 'receive');
      var movedTxt = lp.done ? 'خلص السطر بالكامل' : ('اللي بعده: ' + stageName(currentStage(lp)));
      audit(hp.order, 'استقبال — ' + lp.itemName);
      var ownerNext = lp.done ? '' : stageOwnerName(currentStage(lp));
      if (!lp.done && ownerNext) notify(ownerNext, 'وصل شغل جديد على ' + stageName(currentStage(lp)) + ': ' + lp.itemName + ' — طلبية ' + hp.order.no, '#/order/' + hp.order.id);
      save(); render(); toast(movedTxt);
      break;
    }
    case 'plan-edit': if (!isManager()) { toast('تعديل الخطة للمدير بس'); return; } planModal(id); break;

    case 'plan-up': case 'plan-down': case 'plan-rm': case 'plan-add': {
      var hp = findLine(id); if (!hp) return;
      var p = hp.line.plan;
      if (act === 'plan-up' && sub > 0) { var t = p[sub - 1]; p[sub - 1] = p[sub]; p[sub] = t; }
      if (act === 'plan-down' && sub < p.length - 1) { var t2 = p[sub + 1]; p[sub + 1] = p[sub]; p[sub] = t2; }
      if (act === 'plan-rm') { if (p.length <= 1) { toast('مرحلة واحدة على الأقل'); return; } p.splice(sub, 1); }
      if (act === 'plan-add') { var s = document.getElementById('plan-add'); if (s && s.value) p.push(s.value); }
      if (hp.line.stageIdx > p.length - 1) hp.line.stageIdx = p.length - 1;
      save(); planModal(id); break;
    }

    case 'record-confirm': {
      var hit = findLine(id); if (!hit) return;
      var l = hit.line;
      if (l.done) { closeModal(); return; }
      var qty = num(val('m-qty')); if (qty <= 0) qty = num(l.qty);
      var stage = currentStage(l) || l.plan[l.stageIdx];
      if (stage === 'design') {
        var img = modalImage || l.image || '';
        if (!img) { toast('لازم ترفع صورة التصميم الأول'); return; }
        l.image = img;
        if (!l.versions) l.versions = [];
        l.versions.push({ at: Date.now(), by: val('m-by') || userName(), img: img, note: val('m-note') || '' });
        modalImage = null;
      }
      /* كمية المرحلة: اختيارية، سطر واحد لكل مرحلة، ومابتتكتبش لو فاضية أو زي اللي متسجل */
      var madeV = val('m-made'), goodV = val('m-good'), wasteV = val('m-waste');
      if (madeV !== '' || goodV !== '' || wasteV !== '') {
        var madeN = madeV !== '' ? num(madeV) : (goodV !== '' ? num(goodV) : 0);
        var goodN = goodV !== '' ? num(goodV) : madeN;
        if (goodN > madeN) goodN = madeN;
        var prevQ = (l.qtyLog || {})[stage] || null;
        if (!prevQ || num(prevQ.made) !== madeN || num(prevQ.good) !== goodN || String(prevQ.note || '') !== String(wasteV || '')) {
          l.qtyLog = l.qtyLog || {};
          l.qtyLog[stage] = { made: madeN, good: goodN, note: wasteV || '', at: Date.now(), by: userName() };
        }
      }
      if (!l.history) l.history = [];
      if (!l.versions) l.versions = [];
      l.history.push({
        stage: stage, qty: qty, note: val('m-note'), by: val('m-by') || userName(),
        at: Date.now(), place: document.getElementById('m-place') ? val('m-place') : ''
      });
      tickStage(l, stage);
      var docRec = newDoc('stage', hit.order, l, stage);
      var moved;
      var nx = currentStage(l);
      if (l.done || !nx) { moved = 'خلص السطر بالكامل'; }
      else { moved = 'اللي بعده: ' + stageName(nx); }
      audit(hit.order, stageName(stage) + ' خلصت — ' + l.itemName);
      var allDone = hit.order.lines.length && hit.order.lines.every(function (x) { return x.done; });
      if (allDone) audit(hit.order, 'الطلبية خلصت');
      if (!l.done && currentStage(l) === 'design' && l.designer) {
        notify(l.designer, 'شغل رجع للتصميم: ' + l.itemName + ' — طلبية ' + hit.order.no, '#/order/' + hit.order.id);
      }
      if (!l.done) {
        var arrived = currentStage(l);
        var ownerOfStage = arrived ? stageOwnerName(arrived) : '';
        if (ownerOfStage) {
          notify(ownerOfStage, 'وصل شغل جديد على ' + stageName(arrived) + ': ' + l.itemName + ' — طلبية ' + hit.order.no, '#/order/' + hit.order.id);
          nextStageWa = { name: ownerOfStage, text: 'وصل شغل جديد على ' + stageName(arrived) + ': ' + l.itemName + ' — طلبية ' + hit.order.no };
        }
      }
      var promptEntries = [];
      if (l.done || l.plan[l.stageIdx] === 'deliver') {
        var dlv = deliverOwner();
        if (!l.done && dlv) notify(dlv, 'جاهز للتسليم يا ' + dlv + ': ' + l.itemName + ' — طلبية ' + hit.order.no, '#/order/' + hit.order.id);
        var cc = cust(hit.order.customerId);
        promptEntries.push({ name: (cc.name || 'العميل') + ' — العميل', phone: cc.phone || '', text: readyMsg(hit.order, l) });
      }
      save(); closeModal(); render(); toast(moved);
      if (nextStageWa) { promptEntries.unshift(nextStageWa); nextStageWa = null; }
      if (promptEntries.length) waPrompt('خلّصت التسجيل — بلّغ اللي بعده', promptEntries);
      break;
    }

    case 'line-back': {
      var hb = findLine(id); if (!hb || hb.line.stageIdx <= 0) return;
      var lb = hb.line;
      if (!lb.history) lb.history = [];
      lb.history.push({ stage: lb.plan[lb.stageIdx], qty: 0, note: 'رجوع', by: userName(), at: Date.now() });
      lb.stageIdx--; lb.done = false;
      audit(hb.order, 'رجوع من ' + stageName(lb.plan[lb.stageIdx + 1]) + ' — ' + lb.itemName);
      save(); render(); toast('رجع على: ' + stageName(lb.plan[lb.stageIdx]));
      break;
    }

    case 'line-edit': {
      if (!isManager()) { toast('التعديل للمدير بس'); return; }
      var he = findLine(id); if (!he) return;
      var le = he.line;
      var planBoxes = planStages().map(function (st) {
        var on = (le.plan || []).indexOf(st.key) >= 0;
        var pp = (st.key === 'press')
          ? '<select id="ed-pressplace" class="pp-inline" title="مكان الكبس">' + pressPlaceOptions(le.pressPlace || '') + '</select>'
          : '';
        return '<label class="rolechk-row' + (pp ? ' pp-row' : '') + '"><input type="checkbox" data-edit-stage="' + st.key + '"' + (on ? ' checked' : '') + '> ' + esc(st.name) +
          (lineTicked(le, st.key) ? ' <span class="tickdone">خلصت</span>' : '') + pp + '</label>';
      }).join('');
      openModal('تعديل سطر — ' + he.order.no,
        '<div class="entry-grid">' +
          '<label class="fld wide"><span>الصنف (مش بيتغيّر)</span><input readonly style="background:#f2efe9;color:#6b6560" value="' +
            esc((le.itemName || '') + (le.itemCode ? ' · كود ' + le.itemCode : '') + (le.sym ? ' · رمز ' + le.sym : '')) + '"></label>' +
          '<label class="fld"><span>الكمية</span><input id="ed-qty" type="number" step="any" min="0" inputmode="decimal" value="' + esc(le.qty) + '"></label>' +
          (canPrice()
            ? '<label class="fld"><span>السعر</span><input id="ed-price" type="number" step="any" min="0" inputmode="decimal" value="' + (le.price == null ? '' : esc(le.price)) + '" placeholder="بدون سعر"></label>'
            : '') +
          '<label class="fld wide"><span>المصمم</span><select id="ed-designer">' + designerOptions(le.designer) + '</select></label>' +
          '<label class="fld wide"><span>ملاحظات</span><input id="ed-note" value="' + esc(le.note || '') + '"></label>' +
          '<label class="fld"><span>كود قديم</span><input id="ed-oldcode" dir="ltr" value="' + esc(le.oldCode || '') + '"></label>' +
          '<label class="fld"><span>سبلمشن</span><input id="ed-sub" value="' + esc(le.sub || '') + '"></label>' +
          '<label class="fld"><span>عرض التوب</span><input id="ed-top" dir="ltr" value="' + esc(le.topWidth || '') + '"></label>' +
        '</div>' +
        '<div class="sec" style="margin-top:14px"><h2>خطة المراحل</h2><span class="sec-sub">اللي عليها «خلصت» متسجل خلاص</span></div>' +
        '<div class="rolechk">' + planBoxes + '</div>' +
        '<div class="sec" style="margin-top:12px"><h2>كمية كل مرحلة</h2><span class="sec-sub">سيبها فاضية لو المرحلة بتاخد الكمية كلها</span></div>' +
        '<div class="stage-qty">' + planStages().map(function (st) {
          var v = (le.stageQty && le.stageQty[st.key]) ? le.stageQty[st.key] : '';
          return '<label class="sq-row"><span>' + esc(st.name) + '</span>' +
            '<input class="num-in" type="number" step="any" min="0" inputmode="decimal" data-stage-qty="' + st.key + '" value="' + (v === '' ? '' : esc(v)) + '" placeholder="الكل"></label>';
        }).join('') + '</div>',
        '<button class="btn primary" data-act="line-edit-save" data-id="' + le.id + '">حفظ التعديل</button>' +
        '<button class="btn" data-act="modal-close">إلغاء</button>');
      break;
    }
    case 'line-edit-save': {
      if (!isManager()) { toast('التعديل للمدير بس'); return; }
      var hs = findLine(id); if (!hs) return;
      var ls = hs.line;
      var q2 = num(val('ed-qty')); if (q2 <= 0) { toast('الكمية لازم أكبر من صفر'); return; }
      var pr = val('ed-price');
      var picked2 = [];
      [].forEach.call(document.querySelectorAll('[data-edit-stage]'), function (cb) {
        if (cb.checked) picked2.push(cb.getAttribute('data-edit-stage'));
      });
      if (!picked2.length) { toast('اختار مرحلة واحدة على الأقل'); return; }
      picked2.sort(function (a, b) { return planRank(a) - planRank(b); });
      var dropped = (ls.doneStages || []).filter(function (k) { return picked2.indexOf(k) < 0; });
      ls.qty = q2;
      ls.price = pr === '' ? null : num(pr);
      ls.designer = val('ed-designer') || ls.designer;
      ls.note = val('ed-note');
      ls.pressPlace = val('ed-pressplace') || '';
      ls.oldCode = val('ed-oldcode'); ls.sub = val('ed-sub'); ls.topWidth = val('ed-top');
      var sq = {};
      [].forEach.call(document.querySelectorAll('[data-stage-qty]'), function (inp) {
        var k = inp.getAttribute('data-stage-qty'), v = String(inp.value || '').trim();
        if (v !== '' && num(v) > 0 && num(v) !== num(ls.qty)) sq[k] = num(v);
      });
      ls.stageQty = sq;
      ls.plan = picked2;
      ls.doneStages = (ls.doneStages || []).filter(function (k) { return picked2.indexOf(k) >= 0; });
      syncStageIdx(ls);
      audit(hs.order, 'تعديل سطر: ' + ls.itemName + ' — كمية ' + money(ls.qty) + (ls.price == null ? '' : ' × ' + money(ls.price)));
      save(); closeModal(); render();
      toast('اتحفظ' + (dropped.length ? ' · اتشالت من الخطة: ' + dropped.map(stageName).join('، ') : ''));
      break;
    }
    case 'order-del-ask': {
      if (!isManager()) { toast('الحذف للمدير بس'); return; }
      var odq = byId(db.orders, id); if (!odq) return;
      openModal('حذف طلبية ' + odq.no,
        '<div class="note red">الطلبيه هتتشال نهائي من المتجر (العميل والصنف مش بيتأثروا). عشان تأكد، اكتب رقم الطلبية <b>' + odq.no + '</b> في الخانة.</div>' +
        '<label class="fld wide" style="margin-top:10px"><span>رقم الطلبية</span><input id="del-no" inputmode="numeric" placeholder="' + odq.no + '"></label>' +
        '<div class="hint">هيتسجل في الأوديت: مين حذف وإمتى.</div>',
        '<button class="btn danger" data-act="order-del-yes" data-id="' + odq.id + '">امسح الطلبية نهائي</button>');
      break;
    }
    case 'order-del-yes': {
      if (!isManager()) { toast('الحذف للمدير بس'); closeModal(); return; }
      var ody = byId(db.orders, id); if (!ody) { closeModal(); return; }
      if (String(val('del-no')).trim() !== String(ody.no)) { toast('رقم الطلبية مش مطابق — اكتب ' + ody.no); return; }
      db.deletedOrders = db.deletedOrders || [];
      db.deletedOrders.push({
        no: ody.no, id: ody.id, at: Date.now(), by: userName(),
        total: orderTotal(ody), lines: (ody.lines || []).length, events: ody.events || []
      });
      if (db.deletedOrders.length > 500) db.deletedOrders = db.deletedOrders.slice(-500);
      db.notifications = db.notifications || [];
      db.notifications.unshift({ id: uid('n-'), at: Date.now(), text: 'اتشالت طلبية ' + ody.no + ' — ' + userName(), to: userName(), read: false });
      if (db.notifications.length > 300) db.notifications.length = 300;
      var oidx = db.orders.indexOf(ody); if (oidx >= 0) db.orders.splice(oidx, 1);
      save(); closeModal(); go('#/orders'); toast('اتشالت طلبية ' + ody.no);
      break;
    }
    case 'line-del': {
      if (!isManager()) { toast('حذف السطر للمدير بس'); return; }
      var hdd = findDraftLine(id);
      if (hdd) {
        var nmd = hdd.line.itemName || '';
        draft.lines.splice(hdd.idx, 1);
        saveDraft(); render();
        toast('اتشال «' + nmd + '»' + (draft.lines.length ? '' : ' — الطلبية بقت من غير سطور'));
        break;
      }
      var hd = findLine(id); if (!hd) { toast('السطر مش موجود'); return; }
      var arrd = hd.order.lines, ixd = arrd.indexOf(hd.line);
      if (ixd >= 0) arrd.splice(ixd, 1);
      var nmLine = hd.line.itemName;
      if (!arrd.length) {
        var paidOn = num(hd.order.deposit);
        if (paidOn > 0) {
          hd.order.lines = []; hd.order.noLines = true;
          audit(hd.order, 'حذف سطر: ' + nmLine + ' — الطلبية عليها مدفوع ' + money(paidOn) + ' فمش بتتشال');
          save(); render();
          toast('عليها مدفوع ' + money(paidOn) + ' — سيبتها بصفر سطور');
          break;
        }
        hd.order.lines = []; hd.order.noLines = true;
        audit(hd.order, 'اتشالت الطلبية: مفيش سطور');
        db.deletedOrders = db.deletedOrders || [];
        db.deletedOrders.push({ no: hd.order.no, id: hd.order.id, at: Date.now(), by: userName(), events: hd.order.events || [] });
        if (db.deletedOrders.length > 500) db.deletedOrders = db.deletedOrders.slice(-500);
        db.notifications = db.notifications || [];
        db.notifications.unshift({ id: uid('n-'), at: Date.now(), text: 'اتشالت طلبية ' + hd.order.no + ' — مفيش سطور', to: userName(), read: false, link: '#/movement' });
        if (db.notifications.length > 300) db.notifications.length = 300;
        var oi2 = db.orders.indexOf(hd.order);
        if (oi2 >= 0) db.orders.splice(oi2, 1);
        save(); render(); toast('اتشالت الطلبية ' + hd.order.no + ' — مفيش سطور');
        break;
      }
      audit(hd.order, 'حذف سطر: ' + nmLine);
      save(); render(); toast('اتشال «' + nmLine + '»');
      break;
    }
    case 'draft-del-yes': {
      if (!isManager()) { toast('حذف السطر للمدير بس'); closeModal(); return; }
      var dd = findDraftLine(id);
      if (!dd) { closeModal(); render(); return; }
      var nm = dd.line.itemName || '';
      draft.lines.splice(dd.idx, 1);
      saveDraft(); closeModal(); render();
      toast('اتشال «' + nm + '»' + (draft.lines.length ? '' : ' — الطلبية بقت من غير سطور'));
      break;
    }
    case 'line-del-yes': {
      if (!isManager()) { toast('حذف السطر للمدير بس'); closeModal(); return; }
      var hd2 = findLine(id); if (!hd2) { closeModal(); return; }
      var arr = hd2.order.lines;
      var idx2 = arr.indexOf(hd2.line);
      if (idx2 >= 0) arr.splice(idx2, 1);
      audit(hd2.order, 'حذف سطر: ' + hd2.line.itemName);
      if (!arr.length) { hd2.order.lines = []; hd2.order.noLines = true; }
      save(); closeModal(); render(); toast('اتحذف السطر');
      break;
    }

    case 'mizan-edit': {
      var om = byId(db.orders, id); if (!om) return;
      openModal('رقم الميزان — طلبية ' + om.no,
        '<div class="entry-grid"><label class="fld wide"><span>رقم الميزان (القديم)</span>' +
        '<input id="mz-val" dir="ltr" inputmode="numeric" placeholder="مثال: 00039591" value="' + esc(mizanOf(om)) + '"></label></div>' +
        '<div class="hint" style="margin-top:8px">بيتطبع على الإيصال، والبحث في الطلبيات بيقبله بالصفر أو من غيره.</div>',
        '<button class="btn primary" data-act="mizan-save" data-id="' + om.id + '">حفظ</button>' +
        '<button class="btn" data-act="modal-close">إلغاء</button>');
      break;
    }
    case 'mizan-save': {
      var om2 = byId(db.orders, id); if (!om2) return;
      var mv = String(val('mz-val') || '').replace(/[^0-9]/g, '');
      audit(om2, 'رقم الميزان: ' + (mizanOf(om2) || '—') + ' ← ' + (mv || '—'));
      om2.mizanNo = mv; save(); closeModal(); render();
      toast(mv ? 'اتحفظ رقم الميزان ' + mv : 'اتشال رقم الميزان');
      break;
    }
    case 'dep-edit': paymentsModal(id); break;
    case 'pay-add': {
      var op1 = byId(db.orders, id); if (!op1) return;
      var amt = num(val('pay-val'));
      if (amt <= 0) { toast('اكتب مبلغ أكبر من صفر'); return; }
      if (!op1.payments) op1.payments = [];
      op1.payments.push({ at: Date.now(), amount: amt, by: userName(), note: val('pay-note').trim() });
      op1.deposit = num(op1.deposit) + amt;
      audit(op1, 'تحصيل ' + money(amt) + (val('pay-note').trim() ? ' — ' + val('pay-note').trim() : '') + ' · المدفوع بقى ' + money(op1.deposit));
      save(); closeModal(); render();
      toast('اتحصل ' + money(amt) + ' — الباقي ' + money(Math.max(0, orderTotal(op1) - num(op1.deposit))));
      break;
    }
    case 'pay-del': {
      if (!isManager()) { toast('الحذف للمدير بس'); return; }
      var op2 = byId(db.orders, id); if (!op2 || !op2.payments) return;
      var idx = num(sub);
      var py = op2.payments[idx]; if (!py) return;
      op2.payments.splice(idx, 1);
      op2.deposit = Math.max(0, num(op2.deposit) - num(py.amount));
      audit(op2, 'شيل دفعة ' + money(py.amount) + ' · المدفوع بقى ' + money(op2.deposit));
      save(); render(); toast('اتشالت الدفعة');
      paymentsModal(id);
      break;
    }
    case 'dep-save': {
      var os2 = byId(db.orders, id); if (!os2) return;
      var v = num(val('dep-val'));
      audit(os2, 'العربون: ' + money(num(os2.deposit)) + ' ← ' + money(v));
      os2.deposit = v; save(); closeModal(); render(); toast('اتحفظ العربون');
      break;
    }
    case 'line-qty': qtyModal(id); break;
    case 'stage-more': stageCap += 120; render(); break;
    case 'press-filter': pressFilter = id || 'all'; stageCap = 120; render(); break;
    case 'qty-save': {
      var hq = findLine(id); if (!hq) return;
      var lq = hq.line, oq = hq.order;
      if (!ownsStage(lq)) { toast('تسجيل الكميات لصاحب المرحلة أو الاستقبال أو المدير'); return; }
      var ownQ = ownedStages(lq);
      var stq = ownQ.length ? ownQ[0] : (currentStage(lq) || (lq.plan && lq.plan[lq.stageIdx]) || '');
      var madeVq = val('qa-made'), goodVq = val('qa-good');
      if (madeVq === '' && goodVq === '') { toast('اكتب المُنتج فعليًا الأول'); return; }
      var made = madeVq !== '' ? num(madeVq) : num(goodVq);
      var good = goodVq !== '' ? num(goodVq) : made;
      if (good > made) { toast('الصالح أكبر من المُنتج — راجع الأرقام'); return; }
      lq.qtyLog = lq.qtyLog || {};
      lq.qtyLog[stq] = { made: made, good: good, note: val('qa-note').trim(), at: Date.now(), by: userName() };
      audit(oq, 'كمية ' + stageName(stq) + ': مطلوب ' + money(lq.qty) + ' · منتج ' + money(made) + ' · صالح ' + money(good) + (made > good ? ' · هالك ' + money(made - good) : ''));
      save(); closeModal(); render(); toast('اتسجلت الكمية');
      break;
    }
    case 'order-add-stage': {
      if (!isManager()) { toast('إضافة مرحلة للمدير بس'); return; }
      var oa = byId(db.orders, id); if (!oa) return;
      var lid = val('as-line'), st = val('as-stage');
      var ln = (oa.lines || []).filter(function (x) { return x.id === lid; })[0];
      if (!ln || !st) { toast('اختار السطر والمرحلة'); return; }
      if ((ln.plan || []).indexOf(st) >= 0) { toast('المرحلة دي في الخطة أصلاً'); return; }
      var curKey = (ln.plan || [])[ln.stageIdx];
      var plan = (ln.plan || []).slice();
      plan.push(st);
      plan.sort(function (a, b) { return (STAGE[a] ? STAGE[a].order : 99) - (STAGE[b] ? STAGE[b].order : 99); });
      ln.plan = plan;
      ln.stageIdx = Math.max(0, plan.indexOf(curKey));
      if (!ln.pending) ln.pending = lineOpenStages(ln);
      if (ln.pending.indexOf(st) < 0) ln.pending.push(st);
      if (ln.done) { ln.done = false; }
      audit(oa, 'إضافة مرحلة «' + stageName(st) + '» لسطر «' + (ln.itemName || '') + '»');
      save(); render(); toast('اتضافت «' + stageName(st) + '» — هتظهر في طابور المرحلة');
      break;
    }
    case 'wa-slip': {
      var ow = byId(db.orders, id); if (!ow) return;
      if (db._custLite) { loadCustomers(); toast('لحظة بجيب رقم العميل — دوس تاني'); return; }
      window.open(waLink(ow), '_blank');
      audit(ow, 'إرسال واتساب للعميل'); save();
      break;
    }
    case 'versions': {
      var hv = findLine(id); if (!hv) return;
      var lv = hv.line;
      var vs = (lv.versions || []).slice().reverse();
      var body = vs.map(function (v) {
        var isCur = v.img === lv.image;
        return '<div class="verrow">' +
          '<img src="' + v.img + '" alt="">' +
          '<div class="vermeta"><b>' + (isCur ? 'المعتمد دلوقتي' : 'نسخة') + '</b>' +
            '<i>' + dmyhm(v.at) + ' · ' + esc(v.by || '—') + '</i>' +
            (v.note ? '<i>' + esc(v.note) + '</i>' : '') + '</div>' +
          (isCur ? '<span class="badge green">معتمد</span>'
                 : '<button class="btn sm primary" data-act="version-approve" data-id="' + lv.id + '" data-sub="' + v.at + '">اعتمدها للطباعة</button>') +
        '</div>';
      }).join('');
      openModal('نسخ التصميم — ' + lv.itemName,
        (body || '<div class="empty">مفيش نسخ محفوظة</div>') +
        '<div class="hint" style="margin-top:10px">الطباعة بتاخد النسخة المعتمدة. أي رفع جديد للتصميم بيتسجل هنا لوحده.</div>',
        '<button class="btn" data-act="modal-close">تمام</button>');
      break;
    }
    case 'version-approve': {
      var hva = findLine(id); if (!hva) return;
      var lva = hva.line;
      var atv = num(el.getAttribute('data-sub'));
      var pick = (lva.versions || []).filter(function (v) { return v.at === atv; })[0];
      if (!pick) return;
      lva.image = pick.img;
      audit(hva.order, 'اعتماد نسخة تصميم: ' + lva.itemName + ' (' + dmyhm(pick.at) + ')');
      save(); closeModal(); render(); toast('النسخة دي هي اللي هتتطبع');
      break;
    }
    case 'reprint': {
      if (!(isManager() || hasPerm('print'))) { toast('إعادة الطباعة للمدير أو الطباعة بس'); return; }
      var hrp = findLine(id); if (!hrp) return;
      var lrp = hrp.line;
      var causeOpts = '<option value="العميل">العميل</option>' +
        db.team.map(function (u) { return '<option value="' + esc(u.name) + '">' + esc(u.name) + '</option>'; }).join('') +
        '<option value="خطأ مطبعة">خطأ مطبعة</option><option value="خامة تالفة">خامة تالفة</option>';
      openModal('إعادة طباعة — ' + lrp.itemName,
        '<div class="hint" style="margin-bottom:10px">طلبية ' + hrp.order.no + ' · اتطبعت قبل كده ' + reprintCount(lrp) + ' مرة</div>' +
        '<div class="entry-grid">' +
          '<label class="fld"><span>الكمية المعادة</span><input id="rp-qty" type="number" step="any" min="0" inputmode="decimal" value="' + esc(lrp.qty) + '"></label>' +
          '<label class="fld"><span>مين السبب</span><select id="rp-cause">' + causeOpts + '</select></label>' +
          '<label class="fld wide"><span>السبب</span><input id="rp-why" placeholder="مثال: لون غلط / مقاس غلط / العميل غيّر رأيه"></label>' +
        '</div>' +
        (reprintCount(lrp) ? '<div class="hint" style="margin-top:10px">آخر مرة: ' + esc((lrp.reprints[lrp.reprints.length - 1].cause || '')) + ' — ' + esc(lrp.reprints[lrp.reprints.length - 1].why || '') + ' (' + dmyhm(lrp.reprints[lrp.reprints.length - 1].at) + ')</div>' : ''),
        '<button class="btn primary" data-act="reprint-save" data-id="' + lrp.id + '">سجّل الإعادة</button>' +
        '<button class="btn" data-act="modal-close">إلغاء</button>');
      break;
    }
    case 'reprint-save': {
      var hr2 = findLine(id); if (!hr2) return;
      var lr2 = hr2.line;
      if (!lr2.reprints) lr2.reprints = [];
      var rec = { at: Date.now(), by: userName(), qty: num(val('rp-qty')) || num(lr2.qty), cause: val('rp-cause'), why: val('rp-why') };
      lr2.reprints.push(rec);
      var rdoc = newDoc('reprint', hr2.order, lr2, 'print');
      rec.doc = rdoc.no;
      audit(hr2.order, 'إعادة طباعة: ' + lr2.itemName + ' · كمية ' + money(rec.qty) + ' · السبب: ' + (rec.why || '—') + ' · بسبب: ' + rec.cause);
      var printOwner = db.settings.stageOwner['print'] || '';
      if (printOwner) notify(printOwner, 'إعادة طباعة على ' + lr2.itemName + ' — طلبية ' + hr2.order.no + ' (' + rec.cause + ')', '#/order/' + hr2.order.id);
      save(); closeModal(); render(); toast('اتسجلت إعادة الطباعة');
      break;
    }
    case 'ws-stage': {
      wsStage = el.getAttribute('data-id') || 'print';
      render();
      break;
    }
    case 'close-save': {
      var t2 = todayISO();
      if (!db.settings.closings) db.settings.closings = [];
      var ls = todayOrders(); var cash2 = takingsOn(t2), val2 = 0;
      ls.forEach(function (o) { val2 += orderTotal(o); });
      db.settings.closings.push({
        date: t2, by: val('cl-by') || userName(), at: Date.now(),
        cash: cash2, value: val2, orders: ls.length, owed: owedTotal(), note: val('cl-note')
      });
      save(); render(); toast('اتقفل يوم ' + dmy(t2));
      break;
    }
    case 'pick-cust': {
      var cid = el.getAttribute('data-id');
      var c = byId(db.customers, cid);
      if (!c) return;
      draft.customerText = (c.code ? c.code + ' — ' : '') + c.name;
      saveDraft();
      render();
      toast('العميل: ' + c.name);
      break;
    }
    case 'order-rush': {
      var _o0 = byId(db.orders, id);
      if (_o0 && _o0.lines.length && _o0.lines.every(function (l) { return l.done; })) { toast('الطلبية خلصت — مفيش استعجال'); return; }
      var oru = byId(db.orders, id); if (!oru) return;
      oru.rush = !oru.rush;
      audit(oru, oru.rush ? 'اتعلّمت مستعجل' : 'اتشال عنها الاستعجال');
      save(); render(); toast(oru.rush ? 'الطلبية بقت مستعجلة' : 'الطلبية بقت عادية');
      break;
    }
    case 'wa-ready': {
      var orr = byId(db.orders, id); if (!orr) return;
      var atDeliver = orr.lines.some(function (l) { return l.done || l.plan[l.stageIdx] === 'deliver'; });
      if (!atDeliver) { toast('الطلب لسه مش جاهز — العميل مبيتبعتلهوش غير رسالة الجاهزية'); return; }
      if (db._custLite) { loadCustomers(); toast('لحظة بجيب رقم العميل — دوس تاني'); return; }
      var cw = cust(orr.customerId);
      var rem = Math.max(0, orderTotal(orr) - num(orr.deposit));
      var msg = db.settings.shop + '\nأهلاً ' + cw.name + '، شغل طلبية رقم ' + orr.no + ' جاهز للاستلام ✅' +
        (rem > 0 ? '\nالباقي: ' + money(rem) + ' ' + db.settings.currency : '') +
        '\nمتابعة الطلبية: ' + orderURL(orr);
      window.open(waLink(orr, msg), '_blank');
      audit(orr, 'إبلاغ العميل إن الشغل جاهز'); save();
      break;
    }

    case 'type-up': case 'type-down': case 'type-rm': case 'type-add': {
      var j = jobType(id); if (!j) return;
      if (act === 'type-up' && sub > 0) { var a = j.stages[sub - 1]; j.stages[sub - 1] = j.stages[sub]; j.stages[sub] = a; }
      if (act === 'type-down' && sub < j.stages.length - 1) { var b = j.stages[sub + 1]; j.stages[sub + 1] = j.stages[sub]; j.stages[sub] = b; }
      if (act === 'type-rm') { if (j.stages.length <= 1) { toast('مرحلة واحدة على الأقل'); return; } j.stages.splice(sub, 1); }
      if (act === 'type-add') { var sel = document.getElementById('add-' + id); if (sel && sel.value) j.stages.push(sel.value); }
      save(); render(); break;
    }
    case 'type-del': {
      var jd = jobType(id); if (!jd) return;
      var used = orderLines().filter(function (x) { return x.line.jobTypeId === id; }).length;
      if (used) { toast('النوع مستخدم في ' + used + ' سطر'); return; }
      if (!confirm('تحذف «' + jd.name + '»؟')) return;
      db.jobTypes.splice(db.jobTypes.indexOf(jd), 1); save(); render(); break;
    }
    case 'type-new': {
      var name = val('nt-name').trim();
      if (!name) { var en = document.getElementById('nt-err'); if (en) en.textContent = 'اكتب اسم النوع'; return; }
      var keys = [];
      val('nt-stages').split(/[,،]/).forEach(function (part) {
        var t = part.trim(); if (!t) return;
        var ps = planStages();
        for (var i = 0; i < ps.length; i++) if (ps[i].name === t || ps[i].key === t) { keys.push(ps[i].key); return; }
      });
      if (!keys.length) keys = ['design', 'deliver'];
      db.jobTypes.push({ id: uid('j-'), name: name, stages: keys });
      save(); render(); toast('اتضاف'); break;
    }

    case 'cust-new': {
      var cn = val('nc-name').trim();
      if (!cn) { var ec = document.getElementById('nc-err'); if (ec) ec.textContent = 'اكتب الاسم'; return; }
      var ncode = val('nc-code').trim();
      db.customers.push({ id: uid('c-'), code: ncode || nextCustomerCode(), name: cn,
        phone: val('nc-phone').trim(), mobile: val('nc-mobile').trim(), note: val('nc-note') });
      save(); render(); toast('اتضاف العميل'); break;
    }
    case 'cust-edit': editCustomerModal(id); break;
    case 'item-open': pendingItemOpen = id; go('#/items'); break;
    case 'miz-money-dry': {
      getMizText('money', function (text) {
        mizImp.result = mizMoneyDry(text);
        render();
        toast('تجربة: ' + mizImp.result.applied + ' طلبية هتتظبط');
      });
      break;
    }
    case 'miz-money-apply': {
      if (!isManager()) { toast('للمدير بس'); return; }
      getMizText('money', function (text) {
        var dry = mizMoneyDry(text);
        if (!dry.applied) { toast('مفيش صفوف صالحة في الملف'); return; }
        mizImp.result = mizMoneyApply(text);
        render();
        toast('اتظبط ' + mizImp.result.applied + ' طلبية');
      });
      break;
    }
    case 'miz-daily-file': { readTextFile('miz-daily-file', function (t) { mizImp.dailyText = t; toast('اتقرا ملف شغل اليوم'); }); break; }
    case 'miz-daily-dry': {
      getMizText('daily', function (text) { mizImp.resultDaily = mizDailyDry(text); render(); toast('تجربة: ' + mizImp.resultDaily.fresh + ' طلبية جديدة'); });
      break;
    }
    case 'miz-daily-apply': {
      if (!isManager()) { toast('للمدير بس'); return; }
      getMizText('daily', function (text) {
        var dry = mizDailyDry(text);
        if (!dry.fresh) { toast('مفيش طلبيات جديدة في الملف'); return; }
        mizImp.resultDaily = mizDailyApply(text);
        render();
        toast('نزل ' + mizImp.resultDaily.created + ' طلبية شغل');
      });
      break;
    }
    case 'miz-exec-file': { readTextFile('miz-exec-file', function (t) { mizImp.execText = t; toast('اتقرا ملف الشغل المنفذ'); }); break; }
    case 'miz-exec-dry': {
      getMizText('exec', function (text) { mizImp.resultExec = mizExecDry(text); render(); toast('تجربة: ' + mizImp.resultExec.fresh + ' طلبية جديدة'); });
      break;
    }
    case 'miz-exec-apply': {
      if (!isManager()) { toast('للمدير بس'); return; }
      getMizText('exec', function (text) {
        var dry = mizExecDry(text);
        if (!dry.fresh) { toast('مفيش طلبيات جديدة في الملف'); return; }
        mizImp.resultExec = mizExecApply(text);
        render();
        toast('اتضاف ' + mizImp.resultExec.created + ' طلبية منفذة');
      });
      break;
    }
    case 'miz-exec-template': {
      download('mizan-executed-template.csv', '\ufeff' + MIZ_EXEC_COLS.join(',') + '\n' +
        '00012345,2026-11-20,102049517,محمد محمد الكيلاني مصنع نعنوشه,6,ترانسفير رول DTF,11,15,دميانة انور,تصميم>طباعه>تسليم,165,50\n');
      break;
    }
    case 'miz-link-apply': {
      if (!isManager()) { toast('للمدير بس'); return; }
      getMizText('link', function (text) {
        mizImp.resultLink = mizLinkApply(text);
        render();
        toast('اتربط ' + mizImp.resultLink.linked + ' طلبية بعميل');
      });
      break;
    }
    case 'cust-new-order': {
      var cn = byId(db.customers, id); if (!cn) return;
      loadDraft();
      draft.customerText = (cn.code ? cn.code + ' — ' : '') + cn.name;
      currentFormCustomerId = cn.id;
      saveDraft();
      go('#/new');
      toast('طلبية جديدة لـ ' + cn.name);
      break;
    }
    case 'cust-price-add': {
      var cpa = byId(db.customers, id); if (!cpa) return;
      var code = val('cp-item'), pr = num(val('cp-price')), mq = num(val('cp-qty')) || 1;
      if (!code || pr <= 0) { toast('اختار الصنف واكتب السعر'); return; }
      if (!cpa.prices) cpa.prices = [];
      cpa.prices.push({ code: code, minQty: mq, price: pr });
      cpa.updatedAt = Date.now(); save(); editCustomerModal(id); toast('اتضاف السعر');
      break;
    }
    case 'cust-price-del': {
      var cpd = byId(db.customers, id); if (!cpd || !cpd.prices) return;
      cpd.prices.splice(sub, 1); cpd.updatedAt = Date.now(); save(); editCustomerModal(id);
      break;
    }
    case 'export-dashboard': {
      var rows = [['الشخص', 'سطور مفتوحة', 'أقدم شغل (ساعة)', 'المراحل']];
      var hd = holdersDump();
      Object.keys(hd).forEach(function (k) {
        var h = hd[k];
        rows.push([k, h.n, Math.round(h.oldest), Object.keys(h.stages).map(function (st) { return stageName(st) + ':' + h.stages[st]; }).join(' ')]);
      });
      exportCSV('dashboard', rows);
      break;
    }
    case 'sync-now': pullNow(function () { toast('تم التحديث من السيرفر'); }); break;
    case 'cust-save': {
      var cc = byId(db.customers, id); if (!cc) return;
      cc.name = val('ec-name'); cc.phone = val('ec-phone'); cc.note = val('ec-note');
      if (document.getElementById('ec-code')) cc.code = val('ec-code').trim() || cc.code;
      if (document.getElementById('ec-mobile')) cc.mobile = val('ec-mobile').trim();
      save(); closeModal(); render(); toast('اتحفظ'); break;
    }

    case 'item-new': {
      var inn = val('ni-name').trim();
      if (!inn) { var ei = document.getElementById('ni-err'); if (ei) ei.textContent = 'اكتب الاسم'; return; }
      var pv = val('ni-price');
      db.items.push({ id: uid('i-'), code: String(val('ni-code') || '').trim(), sym: String(val('ni-sym') || '').trim(), name: inn, unit: val('ni-unit'), price: pv === '' ? null : num(pv), jobTypeId: val('ni-type') });
      save(); render(); toast('اتضاف الصنف'); break;
    }
    case 'item-edit': editItemModal(id); break;
    case 'item-save': {
      var ii = itemById(id); if (!ii) return;
      ii.name = val('ei-name'); ii.unit = val('ei-unit');
      var p2 = val('ei-price'); ii.price = p2 === '' ? null : num(p2);
      ii.sym = val('ei-sym').trim();
      ii.code = String(val('ei-code') || '').trim();
      var planTxt = val('ei-plan');
      var keys = [];
      planTxt.split(/[,،]/).forEach(function (part) {
        var t = part.trim(); if (!t) return;
        var ps2 = planStages();
        for (var z = 0; z < ps2.length; z++) if (ps2[z].name === t || ps2[z].key === t) { keys.push(ps2[z].key); return; }
      });
      ii.groupId = val('ei-group'); ii.subgroupId = val('ei-sub');
      ii.plan = keys;
      save(); closeModal(); render(); toast('اتحفظ'); break;
    }

    case 'login-go': {
      if (authBusy) return;
      captureAuthForm();
      var lu = val('lg-user').trim().toLowerCase(), lp = val('lg-pass');
      if (!lu || !lp) { loginErr = 'اكتب اسم المستخدم وكلمة السر'; render(); break; }
      authBusy = true; loginErr = ''; dataReady = false; dataLoading = true; dataFailed = false; render();
      api('login', { username: lu, password: lp, hot: 1 }).then(function (r) {
        authBusy = false;
        if (!r || !r.ok) {
          loginErr = (r && r.locked) ? ((r.error || 'الحساب مقفول') ) : ((r && r.error) || 'مش عارف ادخل');
          dataReady = true; dataLoading = false; render(); return;
        }
        auth.token = r.token; tokenSet(r.token); auth.user = r.user; userSet(r.user); loginErr = '';
        authForm = { name: '', user: '', pass: '' };
        if (r.user.role === 'manager') db.settings.viewAs = 'all';
        var tEnt = db.team.filter(function (u) { return u.name === r.user.name; })[0];
        if (!tEnt) {
          db.team.push({ id: r.user.id, name: r.user.name, role: r.user.role, roles: (r.user.roles && r.user.roles.length ? r.user.roles : [r.user.role]) });
        } else if (r.user.roles && r.user.roles.length && !(tEnt.roles && tEnt.roles.length)) {
          tEnt.roles = r.user.roles.slice();
        }
        if (r.db && r.db.orders) { adoptServerDb(r.db); setServerTotal(r.totalOrders || 0); db._partial = { total: r.totalOrders || 0, loaded: (db.orders || []).length }; dataReady = true; dataLoading = false; dataFailed = false; }
        else { dataFailed = true; dataLoading = false; render(); return; }
        if (db._custLite) loadCustomers();
        go('#/home'); render(); loadRest(); toast('أهلاً ' + r.user.name);
      }).catch(function (e) { authBusy = false; dataReady = true; dataLoading = false; loginErr = 'تعذر الاتصال بالسيرفر — اتأكد من النت وجرّب تاني'; render(); });
      break;
    }
    case 'retry-push': { pushFails = 0; pushNextAt = 0; pushStuck = false; lastPushSig = ''; pushNow(); break; }
    case 'soft-reload': { try { location.reload(); } catch (e) {} break; }
    case 'hard-refresh': {
      try { localStorage.clear(); } catch (e) {}
      try { indexedDB.deleteDatabase('alfady'); } catch (e) {}
      try { location.reload(true); } catch (e) {}
      break;
    }
    case 'show-setup': captureAuthForm(); authShowSetup = true; loginErr = ''; render(); break;
    case 'show-login': captureAuthForm(); authShowSetup = false; loginErr = ''; render(); break;
    case 'setup-go': {
      loginErr = 'الحسابات بتتعمل من المدير بس.';
      render(); return;
      /* eslint-disable no-unreachable */
      if (authBusy) return;
      captureAuthForm();
      var sn = val('lg-name').trim(), su = val('lg-user').trim().toLowerCase(), sp = val('lg-pass');
      if (!sn) { loginErr = 'اكتب اسمك'; render(); break; }
      if (!su) { loginErr = 'اكتب اسم مستخدم بالإنجليزي'; render(); break; }
      if (sp.length < 6) { loginErr = 'كلمة السر ٦ حروف أو أرقام على الأقل'; render(); break; }
      authBusy = true; loginErr = ''; render();
      api('bootstrap', { name: sn, username: su, password: sp }).then(function (r) {
        authBusy = false;
        if (!r || !r.ok) {
          loginErr = (r && r.error) || 'مش عارف اعمل الحساب';
          auth.accounts = -1;
          fetch(SYNC_URL).then(function (x) { return x.json(); }).then(function (h) {
            if (h && typeof h.accounts === 'number') auth.accounts = h.accounts;
            if (auth.accounts > 0) loginErr = 'فيه حساب مدير موجود بالفعل على السيرفر — سجّل دخول باسم المستخدم وكلمة السر';
            render();
          }).catch(function () { render(); });
          render(); return;
        }
        auth.token = r.token; tokenSet(r.token); auth.user = r.user; auth.accounts = 1; loginErr = '';
        authForm = { name: '', user: '', pass: '' }; authShowSetup = false;
        db.settings.viewAs = 'all';
        pushNow();
        go('#/home'); render(); toast('اتعمل حساب المدير');
      }).catch(function () { authBusy = false; loginErr = 'تعذر الاتصال بالسيرفر — اتأكد من النت وجرّب تاني'; render(); });
      break;
    }
    case 'logout': {
      if (auth.token) api('logout').catch(function () {});
      signOutLocal(); acctList = null; loginErr = '';
      try { localStorage.removeItem(KEY); } catch (e) {}
      db = migrate(seed());
      render(); break;
    }
    case 'team-phone': {
      if (!isManager()) { toast('المدير بس'); return; }
      var pn = el.getAttribute('data-name');
      var cur = db.team.filter(function (u) { return u.name === pn; })[0];
      openModal('موبايل ' + pn,
        '<label class="fld"><span>رقم الموبايل</span><input id="tp-phone" dir="ltr" inputmode="tel" value="' + esc(cur && cur.phone ? cur.phone : '') + '" placeholder="01xxxxxxxxx"></label>' +
        '<div class="hint" style="margin-top:8px">التنبيه بيوصله على واتساب بضغطة واحدة من جوه النظام.</div>',
        '<button class="btn primary" data-act="team-phone-save" data-name="' + esc(pn) + '">حفظ</button>' +
        '<button class="btn" data-act="modal-close">إلغاء</button>');
      break;
    }
    case 'team-phone-save': {
      var pn2 = el.getAttribute('data-name');
      var rec2 = db.team.filter(function (u) { return u.name === pn2; })[0];
      if (!rec2) return;
      rec2.phone = val('tp-phone').trim();
      save(); closeModal(); render(); toast('اتحفظ الموبايل');
      break;
    }
    case 'team-reset': {
      if (!isManager()) { toast('المدير بس'); return; }
      var ru0 = (acctList || []).filter(function (u) { return u.id === id; })[0];
      if (!ru0) return;
      openModal('كلمة سر جديدة: ' + ru0.name,
        '<label class="fld"><span>كلمة السر الجديدة</span><input id="tr-pass" dir="ltr" autocomplete="new-password" placeholder="٦ حروف على الأقل"></label>' +
        '<div class="hint" style="margin-top:8px">بلّغها له بنفسك. مفيش حد بيغير كلمة السر غيرك.</div>',
        '<button class="btn primary" data-act="team-reset-save" data-id="' + ru0.id + '">حفظ</button>' +
        '<button class="btn" data-act="modal-close">إلغاء</button>');
      break;
    }
    case 'team-reset-save': {
      var np = val('tr-pass');
      if (np.length < 6) { toast('٦ حروف على الأقل'); return; }
      api('users.reset', { userId: id, password: np }).then(function (r) {
        if (r && r.ok) { closeModal(); toast('اتغيرت كلمة السر'); } else { toast((r && r.error) || 'مش عارف'); }
      });
      break;
    }
    case 'team-bulk': {
      if (!isManager()) { toast('المدير بس'); return; }
      var have = {};
      (acctList || []).forEach(function (u) { have[u.name] = 1; });
      var todo = db.team.filter(function (u) { return !have[u.name]; });
      if (!todo.length) { toast('كل الفريق عنده حسابات'); return; }
      createdAccounts = [];
      var queue = todo.slice();
      (function nextOne() {
        if (!queue.length) { loadAccounts(function () { render(); toast('اتعملت ' + createdAccounts.length + ' حسابات'); }); return; }
        var u = queue.shift();
        var base = latinName(u.name), un = base, n = 2;
        while ((acctList || []).some(function (x) { return x.username === un; }) || createdAccounts.some(function (x) { return x.username === un; })) { un = base + (n++); }
        var pw = randPass();
        api('users.create', { name: u.name, username: un, password: pw, role: (u.role === 'manager' ? 'manager' : (u.role === 'print' ? 'print' : 'designer')) })
          .then(function (r) {
            if (r && r.ok) createdAccounts.push({ name: u.name, username: un, password: pw, role: r.user.role });
            nextOne();
          }).catch(function () { nextOne(); });
      })();
      break;
    }
    case 'team-bulk-csv': {
      var rows = [['الاسم', 'اسم المستخدم', 'كلمة السر', 'الدور']];
      createdAccounts.forEach(function (a) { rows.push([a.name, a.username, a.password, roleLabel(a.role)]); });
      exportCSV('accounts', rows);
      break;
    }
    case 'team-new': {
      var tn = val('ntm-name').trim(), tu = val('ntm-user').trim(), tp = val('ntm-pass');
      if (!tn || !tu || tp.length < 6) { var te = document.getElementById('team-err'); if (te) te.textContent = 'الاسم واسم المستخدم وكلمة سر ٦ حروف'; return; }
      var roles = [];
      ['designer', 'code', 'print', 'press', 'cut', 'cnc', 'store', 'deliver', 'manager'].forEach(function (rk) {
        var cb = document.querySelector('#ntm-roles input[data-role="' + rk + '"]') || document.getElementById('ntm-r-' + rk);
        if (cb && cb.checked) roles.push(rk);
      });
      if (!roles.length) { var te0 = document.getElementById('team-err'); if (te0) te0.textContent = 'اختار دور واحد على الأقل'; return; }
      api('users.create', { name: tn, username: tu, password: tp, role: roles[0], roles: roles }).then(function (r) {
        if (!r || !r.ok) { var te2 = document.getElementById('team-err'); if (te2) te2.textContent = (r && r.error) || 'مش عارف'; return; }
        db.team.push({ id: r.user.id, name: tn, role: roles[0], roles: roles, phone: val('ntm-phone').trim() });
        save(); acctList = null; render(); toast('اتعمل حساب ' + tn);
      });
      break;
    }
    case 'designer-add': {
      if (!isManager()) { toast('المدير بس'); return; }
      var dn = val('d-new').trim();
      if (!dn) { toast('اكتب اسم المصمم'); return; }
      if (db.team.some(function (u) { return u.name === dn; })) { toast('الاسم موجود بالفعل'); return; }
      db.team.push({ id: uid('u-'), name: dn, role: 'designer', roles: ['designer'] });
      save(); render(); toast('اتضاف: ' + dn);
      break;
    }
    case 'team-edit': {
      if (!isManager()) { toast('المدير بس'); return; }
      var ue = (acctList || []).filter(function (x) { return x.id === id; })[0];
      if (!ue) { toast('الحساب مش موجود'); return; }
      var curR = rolesOf(ue);
      var legacy = legacyRolesOf(ue);
      var ropts = roleCheckboxes(curR);
      openModal('تعديل حساب — ' + ue.name,
        '<div class="entry-grid">' +
          '<label class="fld"><span>الاسم</span><input id="te-name" value="' + esc(ue.name || '') + '"></label>' +
          '<label class="fld"><span>اسم المستخدم</span><input id="te-user" dir="ltr" value="' + esc(ue.username || '') + '" autocomplete="off"></label>' +
          '<label class="fld wide"><span>رقم الواتساب</span><input id="te-phone" dir="ltr" inputmode="tel" placeholder="01xxxxxxxxx" value="' + esc(teamPhone(ue.name) || '') + '"></label>' +
          '<div class="fld wide"><span>الأدوار</span><div class="roles-list">' + ropts + '</div></div>' +
          (legacy.length ? '<div class="note red">الحساب ده عليه أدوار مش في القايمة الجديدة: <b>' + esc(legacy.map(roleLabel).join(' · ')) + '</b> — لو حفظت هتتشال من الحساب.</div>' : '') +
          '<div class="fld wide"><span>حالة الحساب</span>' +
            '<label class="rolechk-row"><input type="checkbox" id="te-disabled"' + (ue.disabled ? ' checked' : '') + '> إيقاف الحساب (مايقدرش يسجّل دخول)</label>' +
          '</div>' +
        '</div>' +
        '<div class="hint" style="margin-top:8px">لو غيّرت الاسم، الشغل المسند بالاسم القديم بيفضل زي ما هو — غيّره من الطلبيات لو محتاج.</div>',
        '<button class="btn primary" data-act="team-edit-save" data-id="' + ue.id + '">حفظ</button>' +
        '<button class="btn" data-act="modal-close">إلغاء</button>');
      break;
    }
    case 'team-edit-save': {
      if (!isManager()) { toast('المدير بس'); return; }
      var eu = (acctList || []).filter(function (x) { return x.id === id; })[0] || {};
      var nm = val('te-name').trim(), un = val('te-user').trim().toLowerCase(), ph = val('te-phone').trim();
      var dis = !!(document.getElementById('te-disabled') && document.getElementById('te-disabled').checked);
      var pk = [];
      [].forEach.call(document.querySelectorAll('#modal-root [data-role]'), function (cb) { if (cb.checked) pk.push(cb.getAttribute('data-role')); });
      if (!nm) { toast('اكتب الاسم'); return; }
      if (!/^[a-z0-9._-]{3,}$/.test(un)) { toast('اسم المستخدم حروف إنجليزي وأرقام (٣ على الأقل)'); return; }
      if (!pk.length) { toast('اختار دور واحد على الأقل'); return; }
      var tm = db.team.filter(function (x) { return x.id === id || (eu.name && x.name === eu.name); })[0];
      if (!tm) { tm = { id: id, name: nm, role: pk[0] }; db.team.push(tm); }
      tm.name = nm; tm.roles = pk; tm.role = (pk.indexOf('manager') >= 0 ? 'manager' : pk[0]); tm.phone = ph;
      save();
      api('users.update', { userId: id, name: nm, username: un, disabled: dis, roles: pk }).then(function (r) {
        if (!r || !r.ok) { toast((r && r.error) || 'مش عارف أحفظ على السيرفر'); return; }
        acctList = null; closeModal(); render(); toast('اتحفظ');
      }).catch(function () { toast('تعذر الحفظ على السيرفر — جرّب تاني'); });
      break;
    }
    case 'team-roles': {
      var ru = (acctList || []).filter(function (x) { return x.id === id; })[0];
      if (!ru) return;
      var cur = rolesOf(ru);
      var opts = roleCheckboxes(cur);
      openModal('أدوار ' + ru.name, '<div class="roles-list">' + opts + '</div>' +
        '<div class="hint" style="margin-top:10px">المدير بيشوف كل حاجة. تكويد+استقبال بيفتح صندوق الاستقبال، وطباعة صندوق الطباعة، وتسليم صندوق التسليم.</div>',
        '<button class="btn primary" data-act="team-roles-save" data-id="' + ru.id + '">حفظ</button>' +
        '<button class="btn" data-act="modal-close">إلغاء</button>');
      break;
    }
    case 'team-roles-save': {
      var picked = [];
      [].forEach.call(document.querySelectorAll('#modal-root [data-role]'), function (cb) {
        if (cb.checked) picked.push(cb.getAttribute('data-role'));
      });
      if (!picked.length) { toast('اختار دور واحد على الأقل'); return; }
      var ru2 = (acctList || []).filter(function (x) { return x.id === id; })[0] || {};
      var tm2 = db.team.filter(function (x) { return x.id === id || (ru2.name && x.name === ru2.name); })[0];
      if (!tm2) { tm2 = { id: id, name: ru2.name || '', role: picked[0] }; db.team.push(tm2); }
      tm2.roles = picked;
      tm2.role = (picked.indexOf('manager') >= 0 ? 'manager' : picked[0]);
      save(); closeModal(); acctList = null; render(); toast('اتحفظت الأدوار');
      api('users.update', { userId: id, roles: picked }).then(function (r) {
        if (!r || !r.ok) { toast('الأدوار اتحفظت في المتجر بس — السيرفر رفض: ' + ((r && r.error) || 'مش عارف')); }
      }).catch(function () { toast('الأدوار اتحفظت في المتجر بس — السيرفر مش رادّ'); });
      break;
    }
    case 'team-phones-save': {
      if (!isManager()) { toast('المدير بس'); return; }
      var filled = 0;
      [].forEach.call(document.querySelectorAll('[data-phone-for]'), function (inp) {
        var nm = inp.getAttribute('data-phone-for');
        var v = (inp.value || '').trim();
        var rec = db.team.filter(function (x) { return x.name === nm; })[0];
        if (!rec) { rec = { id: uid('u-'), name: nm, role: 'designer' }; db.team.push(rec); }
        rec.phone = v;
        if (v) filled++;
      });
      save(); render(); toast('اتحفظت أرقام ' + filled + ' واحد');
      break;
    }
    case 'team-del': {
      api('users.delete', { userId: id }).then(function (r) {
        acctList = null; render(); toast(r && r.ok ? 'اتحذف' : 'مش عارف');
      });
      break;
    }

    case 'settings-save':
      db.settings.shop = val('s-shop'); db.settings.branch = val('s-branch'); db.settings.phone = val('s-phone');
      save(); render(); toast('اتحفظ'); break;

    case 'notif-permission':
      if (window.Notification) Notification.requestPermission().then(function (p) { toast(p === 'granted' ? 'التنبيهات شغالة' : 'المتصفح رفض التنبيهات'); });
      else toast('المتصفح مش بيدعم التنبيهات');
      break;

    case 'notifs-read':
      db.notifications.forEach(function (n) { if (n.to === userName()) n.read = true; });
      save(); render(); break;

    case 'backup-export': {
      download('alfady-backup-' + todayISO() + '.json', JSON.stringify(db, null, 2), 'application/json');
      db.settings.lastBackup = Date.now(); save();
      toast('تم تنزيل النسخة'); break;
    }
    case 'export-all-csv': {
      var rows = [];
      rows.push(['الطلبيات']);
      rows.push(['رقم الطلبية', 'التاريخ', 'العميل', 'الموبايل', 'الإجمالي', 'العربون', 'الباقي', 'الحالة', 'عدد السطور']);
      db.orders.forEach(function (o) {
        var c = cust(o.customerId), t = orderTotal(o), d = num(o.deposit);
        rows.push([o.no, o.date, c.name, c.phone || '', t, d, Math.max(0, t - d), o.stopped ? 'موقوفة' : (o.lines.every(function (l) { return l.done; }) ? 'خلصت' : 'شغالة'), o.lines.length]);
      });
      rows.push([]); rows.push(['السطور']);
      rows.push(['رقم الطلبية', 'الصنف', 'الرمز', 'رقم الصنف', 'الكمية', 'السعر', 'الإجمالي', 'المصمم', 'المرحلة الحالية', 'خلص']);
      orderLines().forEach(function (x) {
        var l = x.line;
        rows.push([x.order.no, l.itemName, l.sym || '', l.serial || '', l.qty, l.price, num(l.qty) * num(l.price), l.designer || '', l.done ? 'خلص' : stageName(currentStage(l)), l.done ? 'نعم' : 'لأ']);
      });
      rows.push([]); rows.push(['العملاء']);
      rows.push(['الكود', 'الاسم', 'الموبايل', 'ملاحظات']);
      db.customers.forEach(function (c) { rows.push([c.code, c.name, c.phone || '', c.note || '']); });
      rows.push([]); rows.push(['الأصناف']);
      rows.push(['الكود', 'الاسم', 'الرمز', 'السعر', 'المراحل']);
      db.items.forEach(function (it) { rows.push([it.code, it.name, it.sym || '', it.price == null ? '' : it.price, (it.plan || []).map(stageName).join(' ‹ ')]); });
      rows.push([]); rows.push(['الفريق']);
      rows.push(['الاسم', 'الدور', 'الموبايل']);
      db.team.forEach(function (u) { rows.push([u.name, roleLabel(u.role), u.phone || '']); });
      exportCSV('alfady-all', rows);
      db.settings.lastBackup = Date.now(); save();
      break;
    }
    case 'backup-import': { var f = document.getElementById('backup-file'); if (f) f.click(); break; }
    case 'restore-server': {
      if (!isManager()) { toast('للمدير بس'); return; }
      api('backup.restore', { confirm: 'yes', dry: 1 }).then(function (r) {
        if (!r || !r.ok) { toast((r && r.error) || 'مفيش نسخة على السيرفر'); return; }
        var when = r.at ? dmyhm(new Date(r.at).getTime()) : '—';
        function cmpRow(label, cur, bk) {
          var d = num(bk) - num(cur);
          var sign = d === 0 ? '=' : (d > 0 ? '+' + money(d) : money(d));
          return '<div class="srow"><span class="srow-name">' + label +
            '<i>الحالي ' + money(cur) + ' · النسخة ' + money(bk) + '</i></span>' +
            '<span class="srow-n">' + sign + '</span></div>';
        }
        openModal('استرجاع من السيرفر — مقارنة',
          '<div class="hint" style="margin-bottom:8px">النسخة اللي على السيرفر بتاريخ <b>' + esc(when) + '</b></div>' +
          '<div class="stage-list">' +
            cmpRow('الطلبيات', r.currentOrders, r.backupOrders) +
            cmpRow('العملاء', r.currentCustomers, r.backupCustomers) +
          '</div>' +
          '<div class="note red" style="margin-top:10px">الاسترجاع هيستبدل البيانات الحالية بالنسخة دي. قبلها السيرفر بياخد نسخة أمان من الوضع الحالي تلقائيًا.</div>',
          '<button class="btn danger" data-act="restore-server-go">استرجع النسخة</button>' +
          '<button class="btn" data-act="modal-close">إلغاء</button>');
      }).catch(function () { toast('مش عارف أجيب النسخة — اتأكد من النت'); });
      break;
    }
    case 'restore-server-go': {
      if (!isManager()) { toast('للمدير بس'); return; }
      api('backup.restore', { confirm: 'yes' }).then(function (r) {
        if (!r || !r.ok) {
          closeModal();
          toast((r && r.error) || 'الاسترجاع فشل — البيانات زي ما هي');
          return;
        }
        closeModal();
        toast('اترجعت نسخة ' + (r.at ? dmyhm(new Date(r.at).getTime()) : '') + ' · نسخة الأمان: ' + (r.safety || '—'));
        pullNow(function () { render(); });
      }).catch(function () { closeModal(); toast('الاسترجاع فشل — اتأكد من النت وجرّب تاني'); });
      break;
    }
    case 'reset-all':
      if (!confirm('هترجع البيانات التجريبية وتمسح كل حاجة؟')) return;
      resetAll(); break;

    case 'do-print': window.print(); break;
    case 'slip-pdf': { var po = byId(db.orders, id); if (po) slipPdf(po); break; }

    /* --------------------------- تصدير --------------------------- */
    case 'export-orders': {
      var rows = [['رقم الطلبية', 'التاريخ', 'العميل', 'الكود', 'الموبايل', 'سطور', 'الإجمالي', 'العربون', 'الباقي', 'الحالة']];
      db.orders.slice().sort(function (a, b) { return b.no - a.no; }).forEach(function (o) {
        var c = cust(o.customerId), t = orderTotal(o);
        var openN = o.lines.filter(function (l) { return !l.done; }).length;
        rows.push([o.no, dmy(o.date), c.name, c.code, c.phone || '', o.lines.length, t, num(o.deposit),
          Math.max(0, t - num(o.deposit)), o.stopped ? 'موقوفة' : (openN ? openN + ' سطر شغال' : 'خلصت')]);
      });
      exportCSV('الطلبيات', rows); break;
    }
    case 'export-board': {
      var rows2 = [['رقم الطلبية', 'التاريخ', 'العميل', 'الموبايل', 'الصنف', 'الوصف', 'الكمية', 'السعر', 'الإجمالي', 'المرحلة', 'المصمم', 'ساعات في المرحلة']];
      boardRows().forEach(function (r) {
        rows2.push([r.order.no, dmy(r.order.date), r.customer.name, r.customer.phone || '', r.line.itemName,
          r.line.desc || '', r.line.qty, r.line.price, num(r.line.qty) * num(r.line.price),
          stageName(r.stage), r.line.designer || '', Math.round(r.hrs)]);
      });
      exportCSV('متابعة-الشغل', rows2); break;
    }
    case 'export-stuck': {
      var rows3 = [['رقم الطلبية', 'العميل', 'الصنف', 'المرحلة', 'ساعات', 'الحد', 'المصمم']];
      stuckRows().forEach(function (r) {
        rows3.push([r.x.order.no, cust(r.x.order.customerId).name, r.x.line.itemName,
          stageName(r.stage), Math.round(r.hrs), r.limit, r.x.line.designer || '']);
      });
      exportCSV('شغل-متأخر', rows3); break;
    }
    case 'export-customers': {
      var rows4 = [['الكود', 'العميل', 'الموبايل', 'طلبيات', 'الإجمالي', 'المدفوع', 'الباقي', 'سطور مفتوحة']];
      db.customers.forEach(function (c) {
        var os = db.orders.filter(function (o) { return o.customerId === c.id; });
        var tot = 0, dep = 0, openN = 0;
        os.forEach(function (o) { tot += orderTotal(o); dep += num(o.deposit); o.lines.forEach(function (l) { if (!l.done) openN++; }); });
        if (!os.length) return;
        rows4.push([c.code, c.name, c.phone || '', os.length, tot, dep, Math.max(0, tot - dep), openN]);
      });
      exportCSV('تقرير-العملاء', rows4); break;
    }
    case 'export-designers': {
      var rows5 = [['المصمم', 'سطور مسندة', 'خلصت', 'شغالة']];
      designers().forEach(function (u) {
        var all = orderLines().filter(function (x) { return (x.line.designer || '') === u.name; });
        var openN = all.filter(function (x) { return !x.line.done; }).length;
        rows5.push([u.name, all.length, all.length - openN, openN]);
      });
      exportCSV('تقرير-المصممين', rows5); break;
    }
    case 'export-stages': {
      var rows6 = [['المرحلة', 'حركات عدت', 'واقف دلوقتي', 'متوسط انتظار (ساعة)', 'حد التأخير (ساعة)']];
      planStages().forEach(function (s) {
        var passed = 0, waiting = 0, sum = 0;
        orderLines().forEach(function (x) {
          (x.line.history || []).forEach(function (h) { if (h.stage === s.key) passed++; });
          if (!x.line.done && !x.order.stopped && currentStage(x.line) === s.key) { waiting++; sum += hoursInStage(x); }
        });
        rows6.push([s.name, passed, waiting, waiting ? Math.round(sum / waiting) : 0, stuckHours(s.key)]);
      });
      exportCSV('إنتاجية-المراحل', rows6); break;
    }
    case 'export-customers-list': {
      var rows7 = [['الكود', 'الاسم', 'الموبايل', 'ملاحظات']];
      db.customers.forEach(function (c) { rows7.push([c.code, c.name, c.phone || '', c.note || '']); });
      exportCSV('العملاء', rows7); break;
    }
    case 'export-items': {
      var rows8 = [['الكود', 'الصنف', 'الوحدة', 'سعر افتراضي', 'نوع الشغل']];
      db.items.forEach(function (i) { rows8.push([i.code, i.name, i.unit || '', i.price == null ? '' : i.price, jobTypeName(i.jobTypeId)]); });
      exportCSV('الأصناف', rows8); break;
    }
  }
}

function jobTypeName(id) { var j = jobType(id); return j ? j.name : '—'; }

/* ------------------------------- التوجيه -------------------------------- */
document.addEventListener('click', function (ev) {
  var el = ev.target.closest('[data-act]');
  if (!el) return;
  if (el.getAttribute('data-act') === 'modal-backdrop' && ev.target !== el &&
      ev.target.closest('input,select,textarea,label,button,a')) return;
  if (el.getAttribute('data-act') === 'menu-close' && ev.target.closest('.menu-item')) return;
  var act = el.getAttribute('data-act');
  if (['orders-search', 'board-search', 'cust-search', 'item-search', 'set-user', 'board-stage',
       'board-designer', 'backup-file', 'stuck-hours', 'stage-owner', 'q-image', 'm-image', 'docs-date', 'move-date',
       'orders-date', 'orders-designer', 'orders-item', 'dn-date', 'cd-date', 'daysum-date',
       'po-date', 'po-dept', 'po-state', 'mc-date', 'mc-dept', 'it-date', 'done-by', 'dir-search'].indexOf(act) >= 0) return;
  if (el.tagName === 'A' && el.getAttribute('href') && el.getAttribute('href') !== '#') return;
  ev.preventDefault();
  handleAct(act, el, ev);
});

document.addEventListener('change', function (ev) {
  var el = ev.target.closest('[data-act]');
  if (!el) return;
  var act = el.getAttribute('data-act');
  if (act === 'set-user') {
    db.settings.viewAs = el.value;
    if (el.value !== 'all') { db.settings.currentUser = el.value; ordersFilter.imp = 'all'; }
    else ordersFilter.imp = 'real';
    save(); render();
    toast(el.value === 'all' ? 'بتشوف شغل كل المصممين' : 'بتشوف شغل ' + el.value + ' بس');
  }
  else if (act === 'board-stage') { boardFilter.stage = el.value; render(); }
  else if (act === 'board-designer') { boardFilter.designer = el.value; render(); }
  else if (act === 'sheet-search') { renderSheet(el.value); }
  else if (act === 'm-image') {
    var mf = el.files && el.files[0];
    readImageFile(mf, function (data) {
      modalImage = data;
      var mp = document.getElementById('m-imgprev');
      if (mp) mp.innerHTML = data ? '<img src="' + data + '" alt="">' : '';
    });
  }
  else if (act === 'q-image') {
    var f = el.files && el.files[0];
    readImageFile(f, function (data) {
      pendingImage = data;
      var prev = document.getElementById('q-imgprev');
      if (prev) prev.innerHTML = data ? '<img src="' + data + '" alt="">' : '';
    });
  }
  else if (act === 'team-role') {
    if (!isManager()) { toast('المدير بس'); render(); return; }
    api('users.role', { userId: el.getAttribute('data-id'), role: el.value }).then(function (r) {
      acctList = null; render(); toast(r && r.ok ? 'اتغير الدور' : 'مش عارف');
    });
  }
  else if (act === 'stuck-hours') { db.settings.stuckHours[el.getAttribute('data-id')] = num(el.value); save(); toast('اتحفظ'); }
  else if (act === 'move-dept') { moveFilter.dept = el.value; moveFilter.page = 0; render(); }
  else if (act === 'move-item') { moveFilter.item = el.value; moveFilter.page = 0; render(); }
  else if (act === 'move-date') {
    moveFilter.from = (document.getElementById('mv-from') || {}).value || '';
    moveFilter.to = (document.getElementById('mv-to') || {}).value || '';
    moveFilter.page = 0; render();
  }
  else if (act === 'docs-date') {
    docsFilter.from = (document.getElementById('docs-from') || {}).value || '';
    docsFilter.to = (document.getElementById('docs-to') || {}).value || '';
    render();
  }
  else if (act === 'orders-date') {
    ordersFilter.from = (document.getElementById('or-from') || {}).value || '';
    ordersFilter.to = (document.getElementById('or-to') || {}).value || '';
    render();
  }
  else if (act === 'orders-designer') { ordersFilter.designer = el.value; render(); }
  else if (act === 'orders-item') { ordersFilter.item = el.value; render(); }
  else if (act === 'dn-date') { readRange('dn', doneF); doneF.limit = 60; render(); }
  else if (act === 'done-by') { doneF.by = el.value; render(); }
  else if (act === 'cd-date') { readRange('cd', cdF); render(); }
  else if (act === 'daysum-date') { dayF.date = el.value || todayISO(); render(); }
  else if (act === 'po-date') { readRange('po', poF); render(); }
  else if (act === 'po-dept') { poF.dept = el.value; render(); }
  else if (act === 'po-state') { poF.state = el.value; render(); }
  else if (act === 'mc-date') { readRange('mc', machF); render(); }
  else if (act === 'it-date') { readRange('it', itF); render(); }
  else if (act === 'mc-dept') { machF.dept = el.value; render(); }
  else if (act === 'stage-owner') { db.settings.stageOwner[el.getAttribute('data-id')] = el.value; save(); toast('اتحفظ'); }
  else if (act === 'backup-file') {
    var file = el.files && el.files[0]; if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var data = JSON.parse(String(reader.result));
        if (!data || !data.orders) throw new Error('bad');
        db = migrate(data); save(); render(); toast('تم الاسترجاع');
      } catch (e) { toast('الملف مش صالح'); }
    };
    reader.readAsText(file);
  }
});

/* QTY-FOLLOW: «الصالح» يتبع «المُنتج فعليًا» لحد ما الموظف يلمس خانة الصالح بإيده */
document.addEventListener('input', function (ev) {
  var t = ev.target; if (!t || !t.id) return;
  var mirrorTo = { 'm-made': 'm-good', 'qa-made': 'qa-good' };
  if (mirrorTo[t.id]) {
    var g = document.getElementById(mirrorTo[t.id]);
    if (g && !g.getAttribute('data-touched')) g.value = t.value;
    return;
  }
  if (t.id === 'm-good' || t.id === 'qa-good') t.setAttribute('data-touched', '1');
});

document.addEventListener('input', function (ev) {
  var el = ev.target.closest('[data-act]');
  if (!el) return;
  var act = el.getAttribute('data-act');
  var q = String(el.value || '').toLowerCase();
  function hide(sel) {
    document.querySelectorAll(sel + ' [data-row]').forEach(function (row) {
      row.style.display = (row.getAttribute('data-row') || '').indexOf(q) >= 0 ? '' : 'none';
    });
  }
  if (act === 'orders-date') {
    ordersFilter.from = (document.getElementById('or-from') || {}).value || '';
    ordersFilter.to = (document.getElementById('or-to') || {}).value || '';
    render();
  }
  else if (act === 'orders-designer') { ordersFilter.designer = el.value; render(); }
  else if (act === 'orders-item') { ordersFilter.item = el.value; render(); }
  else if (act === 'orders-search') {
    ordersFilter.q = el.value;
    clearTimeout(el._t);
    el._t = setTimeout(function () {
      render();
      var b = document.getElementById('orders-q');
      if (b) { b.focus(); b.setSelectionRange(b.value.length, b.value.length); }
    }, 350);
  }
  else if (act === 'cust-search') {
    custFilter.q = el.value;
    clearTimeout(el._t);
    el._t = setTimeout(function () {
      render();
      var b = document.getElementById('cust-q');
      if (b) { b.focus(); b.setSelectionRange(b.value.length, b.value.length); }
    }, 350);
  }
  else if (act === 'dir-search') { hide('#dir-body'); }
  else if (act === 'miz-money-file') { readTextFile('miz-money-file', function (t) { mizImp.moneyText = t; toast('اتقرا الملف — اضغط تجربة'); }); }
  else if (act === 'miz-link-file') { readTextFile('miz-link-file', function (t) { mizImp.linkText = t; toast('اتقرا ملف الأكواد'); }); }
  else if (act === 'item-search') {
    var iq = String(el.value || '').trim().toLowerCase();
    var ibox = document.getElementById('item-body');
    if (!ibox) return;
    var irows = ibox.querySelectorAll('[data-row]'), ishown = 0;
    for (var i3 = 0; i3 < irows.length; i3++) {
      var ihit = !iq || irows[i3].getAttribute('data-row').indexOf(iq) >= 0;
      irows[i3].style.display = ihit ? '' : 'none';
      if (ihit) ishown++;
    }
    ibox.style.display = ishown ? '' : 'none';
    var iold = document.getElementById('item-none');
    if (iold) iold.parentNode.removeChild(iold);
    if (!ishown) {
      var idiv = document.createElement('div');
      idiv.id = 'item-none'; idiv.className = 'empty';
      idiv.textContent = 'مفيش صنف بالكود أو الاسم ده';
      ibox.parentNode.insertBefore(idiv, ibox.nextSibling);
    }
  }
  else if (act === 'board-search') {
    boardFilter.q = el.value;
    clearTimeout(el._t);
    el._t = setTimeout(function () { render(); var b = document.getElementById('board-q'); if (b) { b.focus(); b.setSelectionRange(b.value.length, b.value.length); } }, 400);
  }
  else if (act === 'q-item') {
    var it = itemById(chosenItemId);
    autoPrice(true);
    var sy = document.getElementById('q-sym'); if (sy) sy.value = it ? (it.sym || '') : '';
    var se = document.getElementById('q-serial'); if (se) se.value = peekSerial();
  }
  else if (act === 'q-qty' || act === 'd-customer') { autoPrice(false); updatePriceBar(); if (act === 'd-customer') showCustSugg(el.value); }
  else if (act === 'q-price') { el.dataset.auto = '0'; updatePriceBar(); }
  else if (act === 'sheet-search') { renderSheet(el.value); }
});

document.addEventListener('keydown', function (ev) {
  var t0 = ev.target;
  if (t0 && t0.id === 'q-item') {
    var rows = document.querySelectorAll('#q-item-list .combo-row');
    if (rows.length && (ev.key === 'ArrowDown' || ev.key === 'ArrowUp')) {
      ev.preventDefault();
      itemPickIndex = Math.max(0, Math.min(rows.length - 1, itemPickIndex + (ev.key === 'ArrowDown' ? 1 : -1)));
      rows.forEach(function (r, i) { r.classList.toggle('sel', i === itemPickIndex); });
      return;
    }
    if (ev.key === 'Enter' && rows.length && itemPickIndex >= 0) {
      ev.preventDefault();
      pickItem(rows[itemPickIndex].getAttribute('data-id'));
      return;
    }
    if (ev.key === 'Escape') { hideItemList(); return; }
  }
  if (ev.key !== 'Enter') return;
  var t = ev.target;
  if (!t || !t.closest) return;
  if (t.id === 'g-search') {
    ev.preventDefault();
    var q = String(t.value || '').trim();
    if (q) location.hash = '#/search/' + encodeURIComponent(q);
    return;
  }
  var entry = t.closest('.entry');
  if (entry && t.tagName !== 'BUTTON') {
    var itemEl = document.getElementById('q-item');
    if (!chosenItemId) {
      ev.preventDefault();
      var err = document.getElementById('q-err');
      if (err) err.textContent = 'اختار الصنف الأول';
      openItemSheet();
      return;
    }
    ev.preventDefault();
    var btn = entry.querySelector('[data-act="draft-add-line"], [data-act="order-add-line"]');
    if (btn) btn.click();
  }
});

window.addEventListener('hashchange', function () { render(); });

/* ---------------------------------- بدء ---------------------------------- */
function checkForUpdate() {
  fetch(location.pathname + '?probe=' + Date.now(), { cache: 'no-store' })
    .then(function (r) { return r.text(); })
    .then(function (txt) {
      var m = txt.match(/BUILD_STAMP = '([^']+)'/);
      if (m && m[1] && m[1] !== BUILD_STAMP) {
        // نسخة أحدث على السيرفر: نعمل تحديث تلقائي مرة واحدة، وبعدها نعرض شريط لو لسه
        var lastTry = 0;
        try { lastTry = Number(sessionStorage.getItem('alfady.reloadAt') || 0); } catch (e) {}
        if (!lastTry || (Date.now() - lastTry) > 60000) {
          try { sessionStorage.setItem('alfady.reloadAt', String(Date.now())); } catch (e) {}
          location.replace(location.pathname + '?v=' + Date.now());
          return;
        }
        var bar = document.createElement('div');
        bar.className = 'updatebar';
        bar.innerHTML = '<span>فيه نسخة أحدث من النظام (' + m[1] + ')</span>' +
          '<button class="btn sm primary" data-act="hard-reload">حدّث دلوقتي</button>';
        document.body.appendChild(bar);
      }
    })
    .catch(function () {});
}
function boot() {
  setTimeout(checkUpdate, 3000);
  auth.token = tokenGet();
  if (auth.token) auth.user = userGet();
  if (!auth.token) {
    db = migrate(seed());
    db._isSeed = 1;
    try { localStorage.removeItem(KEY); } catch (e) {}
    render();
    fetch(SYNC_URL).then(function (r) { return r.json(); })
      .then(function (h) { auth.accounts = (h && typeof h.accounts === 'number') ? h.accounts : -1; render(); })
      .catch(function () { render(); });
    return;
  }
  db = load();
  snapSet();
  dataReady = false; dataLoading = true; dataFailed = false; cachedView = false;
  render();
  /* بنفتح على آخر نسخة محفوظة على طول — والسيرفر بيحدّث في الخلفية */
  if (db.orders && db.orders.length && !db._isSeed) { showCachedView(); }
  /* لو localStorage فشل (الميجا خلصت) بنجيب النسخة من IndexedDB */
  else {
    idbGet('db', function (cached) {
      if (cached && cached.orders && cached.orders.length && !cached._isSeed) { adoptServerDb(cached); showCachedView(); }
    });
  }
  /* لو فيه نسخة محفوظة حديثة جدًا مش محتاجين ننزّل 3 ميجا تاني */
  idbGet('dbAt', function (at) {
    var age = at ? (Date.now() - at) : Infinity;
    if (age < 45000 && db && db.orders && db.orders.length) { cachedView = false; syncNote('شغال على آخر نسخة محفوظة'); dataReady = true; dataLoading = false; render(); return; }
    pullSession(1);
  });
}
function showCachedView() {
  if (dataReady) return;
  cachedView = true; dataLoading = false; dataFailed = false;
  render();
  syncNote('بيفتح من آخر نسخة محفوظة — بيحدّث…');
}
function renderAfterPull(wasCached) {
  if (!wasCached) { render(); return; }
  var ae = document.activeElement;
  var typing = ae && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName) && String(ae.value || '').length > 0;
  if (typing) { syncNote('البيانات اتحدثت من السيرفر'); try { toast('البيانات اتحدثت من السيرفر'); } catch (e) {} return; }
  render();
}
function pullSession(tries) {
  var hadFull = cacheFull();
  var keep = hadFull ? db.orders.slice() : null;
  bootMark('pull');
  api('pullHot', { hot: 1 }).then(function (res) {
    if (res && res.ok) {
      auth.user = res.user;
      userSet(res.user);
      var wasCached = cachedView;
      if (res.db && res.db.orders) {
        adoptServerDb(res.db);
        setServerTotal(res.totalOrders || 0);
        if (hadFull && keep) {
          /* عندنا نسخة كاملة على الجهاز: بندمج الجديد فيها ونخلص — من غير ما ننزّل 12 شهر تاني */
          mergeOrders(keep);
          db._partial = null;
          db._custLite = null;
          try { saveLocal(); idbSet('db', db); } catch (e) {}
          snapSet();
        } else {
          db._partial = { total: res.totalOrders || 0, loaded: (db.orders || []).length };
        }
      }
      else { pushNow(); }
      dataReady = true; dataLoading = false; dataFailed = false; cachedView = false;
      bootMark('hot-done');
      if (db._custLite) loadCustomers();
      /* دور المستخدم من قائمة الفريق بيتحفظ على الجهاز عشان الفتح السريع يبقى بدور صح */
      try { var ca = currentAccount(); if (ca && ca.roles && ca.roles.length) { auth.user = ca; userSet(ca); } } catch (e1) {}
      renderAfterPull(wasCached);
      if (db._partial) loadRest();
      else if (refreshDue()) setTimeout(function () { loadRest(null, 1); }, 2500);   /* الشهور القديمة مرة كل 6 ساعات */
      else fullAtSet();
      return;
    }
    if (res && res.error === 'unauthorized') {
      if (tries > 0) { setTimeout(function () { pullSession(tries - 1); }, 1500); return; }
      signOutLocal();
      try { localStorage.removeItem(KEY); } catch (e) {}
      db = migrate(seed());
      db._isSeed = 1;
      loginErr = '';
      render();
      fetch(SYNC_URL).then(function (x) { return x.json(); })
        .then(function (h) { auth.accounts = (h && typeof h.accounts === 'number') ? h.accounts : -1; render(); })
        .catch(function () {});
      return;
    }
    syncNote('مش قادر أجيب آخر البيانات — جرّب تحديث بعد شوية');
    dataLoading = false; dataFailed = true; dataReady = false;
    render();
  }).catch(function () {
    syncNote('النت واقف — معروض آخر نسخة محفوظة');
    dataLoading = false; dataFailed = true;
    render();
  });
}
/* ==========================================================================
   جردة الميزان: تقارير «منفذه» · تسليمات العملاء · ملخص العمليات ·
   متابعة أوردرات الطباعة والمكن · الدلائل (موردين/مستلمين/بلد/محافظات/مجموعات)
   ========================================================================== */
function agoISO(n) { var d = new Date(); d.setDate(d.getDate() - n); return isoLocal(d); }
function rngLo(f) { return (f && f.from) ? dateMs(f.from) : null; }
function rngHi(f) { var t = (f && f.to) ? dateMs(f.to) : null; return t ? t + 86399999 : null; }
function inRng(at, f) {
  var a = tsMs(at); if (!a) return false;
  var lo = rngLo(f), hi = rngHi(f);
  if (lo && a < lo) return false;
  if (hi && a > hi) return false;
  return true;
}
function rangeFields(f, p) {
  return '<label class="fld" style="max-width:150px"><span>من</span><input type="date" id="' + p + '-from" value="' + esc(f.from || '') + '" data-act="' + p + '-date"></label>' +
    '<label class="fld" style="max-width:150px"><span>لـ</span><input type="date" id="' + p + '-to" value="' + esc(f.to || '') + '" data-act="' + p + '-date"></label>';
}
function readRange(p, f) {
  var a = document.getElementById(p + '-from'), b = document.getElementById(p + '-to');
  f.from = a ? a.value : '';
  f.to = b ? b.value : '';
}
function notManager() { return '<div class="card"><div class="card-body empty">التقارير دي للمدير بس.</div></div>'; }

/* ------------------------------ منفذه ------------------------------ */
var doneF = { stage: 'all', from: '', to: '', by: 'all', limit: 60 };
function doneInit() { if (!doneF.from) { doneF.from = agoISO(30); doneF.to = todayISO(); } }
/* هل المرحلة دي خلصت على السطر؟ بناخد تسجيل التنفيذ لو موجود،
   وإلا بنعتمد على إن المرحلة مش في طابور الميزان = عدّت (الشغل المستورد من غير تواريخ) */
function lineStageDone(x, key) {
  var l = x.line, h = null;
  (l.history || []).forEach(function (e) { if (e && e.stage === key) h = e; });
  if (h) return { exact: true, at: h.at, by: h.by || '', note: h.note || '', qty: (h.qty != null ? h.qty : l.qty) };
  var inPlan = (l.plan || []).indexOf(key) >= 0 || (l.doneStages || []).indexOf(key) >= 0;
  if (!inPlan) return null;
  var passed;
  if (l.pending && l.pending.length !== undefined) passed = l.pending.indexOf(key) < 0;
  else passed = (l.doneStages || []).indexOf(key) >= 0;
  if (!passed) return null;
  return { exact: false, at: null, by: '', note: '', qty: l.qty, fallbackAt: x.order.createdAt || dateMs(x.order.date) };
}
function doneRows() {
  var out = [];
  var keys = doneF.stage === 'all' ? activeStages().map(function (st) { return st.key; }) : [doneF.stage];
  orderLines().forEach(function (x) {
    if (!matchesView(x.line)) return;
    keys.forEach(function (k) {
      var d = lineStageDone(x, k);
      if (!d) return;
      var at = d.exact ? d.at : d.fallbackAt;
      if (!inRng(at, doneF)) return;
      if (doneF.by !== 'all' && String(d.by || '') !== doneF.by) return;
      out.push({ x: x, h: { at: d.exact ? d.at : null, by: d.by, note: d.note, qty: d.qty, stage: k, exact: d.exact, sortAt: at } });
    });
  });
  out.sort(function (a, b) { return (tsMs(b.h.sortAt) || 0) - (tsMs(a.h.sortAt) || 0); });
  return out;
}
function doneCSV() {
  var rows = [['تاريخ التنفيذ', 'الطلبية', 'العميل', 'الصنف', 'رقم الصنف', 'المرحلة', 'الكمية', 'المصمم', 'نفّذها', 'ملاحظات', 'التاريخ مسجل؟']];
  doneRows().forEach(function (r) {
    var l = r.x.line, o = r.x.order;
    rows.push([r.h.at ? dmyhm(r.h.at) : '', o.no, cust(o.customerId).name, l.itemName || '', l.serial || '',
      stageName(r.h.stage), num(r.h.qty != null ? r.h.qty : l.qty), l.designer || '', r.h.by || '', r.h.note || '',
      r.h.exact ? 'مسجل' : 'من غير تاريخ (الميزان)']);
  });
  return rows;
}
function viewDone() {
  if (!canSee('done')) return notManager();
  doneInit();
  var rows = doneRows();
  var qty = 0, bySet = {}, stageSet = {}, orders = {};
  rows.forEach(function (r) {
    qty += num(r.h.qty != null ? r.h.qty : r.x.line.qty);
    if (r.h.by) bySet[r.h.by] = 1;
    stageSet[r.h.stage] = (stageSet[r.h.stage] || 0) + 1;
    orders[r.x.order.id] = 1;
  });
  var chips = '<div class="pchips">' +
    '<button class="pchip' + (doneF.stage === 'all' ? ' on' : '') + '" data-act="done-stage" data-id="all">كل المراحل</button>' +
    activeStages().map(function (s) {
      return '<button class="pchip' + (doneF.stage === s.key ? ' on' : '') + '" data-act="done-stage" data-id="' + s.key + '">' +
        esc(s.name) + (stageSet[s.key] ? ' ' + stageSet[s.key] : '') + '</button>';
    }).join('') + '</div>';
  var byOpts = '<option value="all">كل اللي نفّذوا</option>' + Object.keys(bySet).sort().map(function (n) {
    return '<option value="' + esc(n) + '"' + (doneF.by === n ? ' selected' : '') + '>' + esc(n) + '</option>';
  }).join('');
  var noDate = 0; rows.forEach(function (r) { if (!r.h.at) noDate++; });
  var shown = rows.slice(0, doneF.limit);
  var body = shown.map(function (r) {
    var l = r.x.line, o = r.x.order, c = cust(o.customerId);
    return '<tr>' +
      '<td class="mono">' + (r.h.at ? dmyhm(r.h.at) : '<span class="muted">بدون تاريخ</span>') + '</td>' +
      '<td><a class="olink" href="#/order/' + o.id + '">' + o.no + '</a></td>' +
      '<td>' + esc(c.name) + '</td>' +
      '<td>' + esc(l.itemName || '') + '</td>' +
      '<td class="mono">' + esc(l.serial || '') + '</td>' +
      '<td>' + esc(stageName(r.h.stage)) + '</td>' +
      '<td class="num">' + money(r.h.qty != null ? r.h.qty : l.qty) + '</td>' +
      '<td>' + esc(l.designer || '—') + '</td>' +
      '<td>' + esc(r.h.by || '—') + '</td>' +
      '<td>' + esc(r.h.note || '') + '</td>' +
    '</tr>';
  }).join('');
  return '<div class="page-head"><div><h1>منفذه — ' + esc(doneF.stage === 'all' ? 'كل المراحل' : stageName(doneF.stage)) + '</h1>' +
      '<div class="sub">الشغل اللي خلص فعلاً في الفترة دي</div></div>' +
      '<div class="grow"></div><button class="btn sm" data-act="export-done">تصدير Excel</button></div>' +
    '<div class="money-strip">' +
      '<div><b>' + rows.length + '</b><span>حركة خلصت</span></div>' +
      '<div><b>' + money(qty) + '</b><span>إجمالي الكمية</span></div>' +
      '<div><b>' + Object.keys(orders).length + '</b><span>طلبية</span></div>' +
    '</div>' +
    chips +
    '<div class="card"><div class="card-body"><div class="entry-grid">' +
      rangeFields(doneF, 'dn') +
      '<label class="fld" style="max-width:200px"><span>نفّذها</span><select data-act="done-by">' + byOpts + '</select></label>' +
    '</div></div></div>' +
    (rows.length
      ? '<div class="card"><div class="card-body">' +
        (noDate ? '<div class="note">' + noDate + ' من الحركات دي مستوردة من الميزان من غير تاريخ تنفيذ — الفلتر عليها بتاريخ الطلبية. اللي بيتسجل من التطبيق بياخد تاريخه بالظبط.</div>' : '') +
        '<div class="table-wrap"><table class="tbl"><thead><tr>' +
          '<th>التاريخ</th><th>الطلبية</th><th>العميل</th><th>الصنف</th><th>رقم الصنف</th><th>المرحلة</th><th>الكمية</th><th>المصمم</th><th>نفّذها</th><th>ملاحظات</th>' +
        '</tr></thead><tbody>' + body + '</tbody></table></div>' +
        (rows.length > shown.length ? '<button class="btn wide" style="margin-top:10px" data-act="done-more">اعرض ' + Math.min(100, rows.length - shown.length) + ' سطر كمان</button>' : '') +
        '</div></div>'
      : '<div class="card"><div class="card-body empty">مفيش شغل منفذ في الفترة دي</div></div>');
}

/* -------------------------- تسليمات العملاء -------------------------- */
var cdF = { from: '', to: '' };
function cdInit() { if (!cdF.from) { cdF.from = agoISO(30); cdF.to = todayISO(); } }
function cdRows() {
  var out = [];
  orderLines().forEach(function (x) {
    var d = lineStageDone(x, 'deliver');
    if (!d) return;
    var at = d.exact ? d.at : d.fallbackAt;
    if (!inRng(at, cdF)) return;
    out.push({ x: x, h: { at: d.exact ? d.at : null, by: d.by, qty: d.qty, exact: d.exact, sortAt: at } });
  });
  out.sort(function (a, b) { return (tsMs(b.h.sortAt) || 0) - (tsMs(a.h.sortAt) || 0); });
  return out;
}
/* -------------------- سداد الطلبيات (نفس تقرير الميزان) -------------------- */
var paidF = { q: '', from: '', to: '' };
function paidRows() {
  var out = [];
  db.orders.forEach(function (o) {
    if (o.stopped && paidF.hideStopped) return;
    var c = cust(o.customerId);
    var m = orderMoney(o);
    var lines = (o.lines && o.lines.length) ? o.lines : [null];
    lines.forEach(function (l) {
      out.push({ o: o, l: l, c: c, m: m });
    });
  });
  if (paidF.from) out = out.filter(function (r) { return String(r.o.date || '') >= paidF.from; });
  if (paidF.to) out = out.filter(function (r) { return String(r.o.date || '') <= paidF.to; });
  if (paidF.q) {
    var q = paidF.q.trim().toLowerCase(), qn = q.replace(/[^0-9]/g, '');
    out = out.filter(function (r) {
      return String(r.o.no).indexOf(qn || q) >= 0 ||
        (r.c.name || '').toLowerCase().indexOf(q) >= 0 ||
        String(r.c.phone || '').indexOf(qn || q) >= 0;
    });
  }
  out.sort(function (a, b) { return (b.o.no || 0) - (a.o.no || 0); });
  return out;
}
function viewPaid() {
  if (!isManager() && !hasPerm('deliver')) return notManager();
  var rows = paidRows();
  var sumV = 0, sumP = 0, sumR = 0;
  rows.forEach(function (r) { sumV += r.m.tot; sumP += r.m.paid; sumR += r.m.rem; });
  var shown = rows.slice(0, 200);
  var head = '<tr><th>موقوف</th><th>الباقى</th><th>المسدد</th><th>القيمه</th><th>ملاحظات</th>' +
    '<th>تليفون</th><th>الاسم</th><th>تاريخ الطلبيه</th><th>رقم الطلبيه</th></tr>';
  var body = shown.map(function (r) {
    return '<tr>' +
      '<td data-l="موقوف">' + (r.o.stopped ? 'موقوف' : '—') + '</td>' +
      '<td class="num" data-l="الباقى">' + money(r.m.rem) + '</td>' +
      '<td class="num" data-l="المسدد">' + money(r.m.paid) + '</td>' +
      '<td class="num" data-l="القيمه">' + money(r.m.tot) + '</td>' +
      '<td data-l="ملاحظات">' + esc((r.l && (r.l.note || r.l.desc)) || '') + '</td>' +
      '<td data-l="تليفون">' + esc(r.c.phone || '') + '</td>' +
      '<td data-l="الاسم">' + esc(r.c.name) + '</td>' +
      '<td data-l="التاريخ">' + dmy(r.o.date) + '</td>' +
      '<td data-l="رقم الطلبيه"><a class="olink" href="#/order/' + r.o.id + '">' + r.o.no + '</a></td></tr>';
  }).join('');
  return '<div class="page-head"><div><h1>سداد الطلبيات</h1>' +
      '<div class="sub">نفس تقرير الميزان — كل صف مستند، والقيمة متكررة على سطور نفس الطلبية زي الميزان</div></div>' +
      '<div class="grow"></div><button class="btn sm" data-act="export-paid">إلى إكسل</button></div>' +
    '<div class="money-strip">' +
      '<div><b>' + money(sumV) + '</b><span>مجموع القيمه</span></div>' +
      '<div><b>' + money(sumP) + '</b><span>مجموع المسدد</span></div>' +
      '<div><b>' + money(sumR) + '</b><span>مجموع الباقى</span></div>' +
      '<div><b>' + rows.length + '</b><span>عدد السطور</span></div>' +
    '</div>' +
    '<div class="ofilters">' +
      '<div class="of-row two">' +
        '<label class="fld"><span>من تاريخ' + (paidF.from ? ' · ' + dmy(paidF.from) : '') + '</span><input type="date" id="pd-from" value="' + esc(paidF.from) + '" data-act="paid-date"></label>' +
        '<label class="fld"><span>إلى تاريخ' + (paidF.to ? ' · ' + dmy(paidF.to) : '') + '</span><input type="date" id="pd-to" value="' + esc(paidF.to) + '" data-act="paid-date"></label>' +
      '</div>' +
      '<div class="of-row">' +
        '<button class="chip" data-act="paid-quick" data-id="month">الشهر ده</button>' +
        '<button class="chip" data-act="paid-quick" data-id="year">السنة كلها</button>' +
        '<button class="chip" data-act="paid-quick" data-id="clear">مسح</button>' +
      '</div>' +
    '</div>' +
    '<div class="searchbox"><input id="paid-q" placeholder="رقم الطلبية أو الاسم أو التليفون" value="' + esc(paidF.q) + '" data-act="paid-search"></div>' +
    (rows.length > shown.length ? '<div class="hint">بيتعرض ' + shown.length + ' من ' + rows.length + ' — استخدم البحث أو مدى التاريخ.</div>' : '') +
    '<div class="card"><div class="card-body"><div class="tbl-wrap"><table class="tbl">' +
      '<thead>' + head + '</thead><tbody>' + (body || '<tr><td colspan="9" class="empty">مفيش صفوف</td></tr>') + '</tbody></table></div></div></div>';
}
/* -------------------- متابعة الطباعة (نفس تقرير الميزان) -------------------- */
var pfF = { month: 'all', q: '' };
function pfRows() {
  var all = db.printFollow || [];
  var out = all.filter(function (r) { return pfF.month === 'all' || r.month === pfF.month; });
  if (pfF.q) {
    var q = pfF.q.trim().toLowerCase(), qn = q.replace(/[^0-9]/g, '');
    out = out.filter(function (r) {
      return (r.orderNo || '').indexOf(qn || q) >= 0 || (r.customer || '').toLowerCase().indexOf(q) >= 0 ||
        (r.paper || '').toLowerCase().indexOf(q) >= 0 || (r.designer || '').toLowerCase().indexOf(q) >= 0;
    });
  }
  return out;
}
function viewPrintFollow() {
  if (!isManager() && !hasPerm('print')) return notManager();
  var rows = pfRows();
  var months = {};
  (db.printFollow || []).forEach(function (r) { months[r.month] = (months[r.month] || 0) + 1; });
  var doneN = rows.filter(function (r) { return r.done === 'تم'; }).length;
  var paperQty = 0;
  rows.forEach(function (r) { paperQty += num(r.paperQty); });
  var shown = rows.slice(0, 200);
  var head = '<tr><th>كبس ورق</th><th>عدد الاوردر</th><th>تاريخ التسليم</th><th>تم</th><th>تاريخ الطباعه</th>' +
    '<th>تاريخ الزنكات</th><th>كود التصميم</th><th>نوع الورق</th><th>عدد الورق</th><th>اسم المصمم</th>' +
    '<th>تاريخ الطلبيه</th><th>رقم الطلبيه</th><th>الاسم</th></tr>';
  var body = shown.map(function (r) {
    return '<tr>' +
      '<td data-l="كبس ورق">' + esc(r.press || '') + '</td>' +
      '<td class="num" data-l="عدد الاوردر">' + esc(r.orderCount || '') + '</td>' +
      '<td data-l="تاريخ التسليم">' + esc(r.deliverDate || '') + '</td>' +
      '<td data-l="تم">' + (r.done === 'تم' ? '<span class="badge green">تم</span>' : '<span class="badge gray">لم يتم</span>') + '</td>' +
      '<td data-l="تاريخ الطباعه">' + esc(r.printDate || '') + '</td>' +
      '<td data-l="تاريخ الزنكات">' + esc(r.zankatDate || '') + '</td>' +
      '<td data-l="كود التصميم">' + esc(r.designCode || '') + '</td>' +
      '<td data-l="نوع الورق">' + esc(r.paper || '') + '</td>' +
      '<td class="num" data-l="عدد الورق">' + esc(r.paperQty || '') + '</td>' +
      '<td data-l="المصمم">' + esc(r.designer || '') + '</td>' +
      '<td data-l="تاريخ الطلبيه">' + esc(r.orderDate || '') + '</td>' +
      '<td data-l="رقم الطلبيه">' + esc(r.orderNo || '') + '</td>' +
      '<td data-l="الاسم">' + esc(r.customer || '') + '</td></tr>';
  }).join('');
  var mopts = '<option value="all">كل الشهور</option>' + Object.keys(months).sort().map(function (m) {
    return '<option value="' + m + '"' + (pfF.month === m ? ' selected' : '') + '>' + m + ' (' + months[m] + ')</option>';
  }).join('');
  return '<div class="page-head"><div><h1>متابعة الطباعة</h1>' +
      '<div class="sub">نفس تقرير الميزان — كبس ورق · عدد الاوردر · تواريخ الطباعة والزنكات والتسليم · كود التصميم</div></div>' +
      '<div class="grow"></div><button class="btn sm" data-act="export-printfollow">إلى إكسل</button></div>' +
    '<div class="money-strip">' +
      '<div><b>' + rows.length + '</b><span>سطر</span></div>' +
      '<div><b>' + doneN + '</b><span>تم طباعته</span></div>' +
      '<div><b>' + money(paperQty) + '</b><span>عدد الورق</span></div>' +
    '</div>' +
    '<div class="ofilters"><div class="of-row two">' +
      '<label class="fld"><span>الشهر</span><select class="sel" data-act="pf-month">' + mopts + '</select></label>' +
      '<label class="fld"><span>بحث</span><input id="pf-q" placeholder="رقم الطلبية أو الاسم أو المصمم" value="' + esc(pfF.q) + '" data-act="pf-search"></label>' +
    '</div></div>' +
    (rows.length > shown.length ? '<div class="hint">بيتعرض ' + shown.length + ' من ' + rows.length + ' — استخدم البحث.</div>' : '') +
    '<div class="card"><div class="card-body"><div class="tbl-wrap"><table class="tbl">' +
      '<thead>' + head + '</thead><tbody>' + (body || '<tr><td colspan="13" class="empty">مفيش صفوف</td></tr>') + '</tbody></table></div></div></div>';
}
function viewCustDel() {
  if (!isManager()) return notManager();
  cdInit();
  var rows = cdRows();
  var byCust = {};
  rows.forEach(function (r) {
    var c = cust(r.x.order.customerId);
    var k = c.id || c.name;
    var b = byCust[k] || (byCust[k] = { c: c, n: 0, qty: 0, last: 0, orders: {} });
    b.n++; b.qty += num(r.h.qty != null ? r.h.qty : r.x.line.qty);
    b.orders[r.x.order.id] = 1;
    var t = tsMs(r.h.at) || 0; if (t > b.last) b.last = t;
  });
  var list = Object.keys(byCust).map(function (k) { return byCust[k]; })
    .sort(function (a, b) { return b.last - a.last; });
  var custHTML = list.map(function (b) {
    var tot = 0, paid = 0;
    Object.keys(b.orders).forEach(function (oid) {
      var oo = byId(db.orders, oid);
      if (oo) { var m = orderMoney(oo); tot += m.tot; paid += m.paid; }
    });
    return '<div class="orow"><span class="orow-no">' + b.n + '</span>' +
      '<span class="orow-main"><b>' + esc(b.c.name) + '</b>' +
        '<i>' + Object.keys(b.orders).length + ' طلبية · كمية ' + money(b.qty) + ' · آخر تسليم ' + (b.last ? dmyhm(b.last) : '—') + '</i>' +
        '<div class="mln"><span>إجمالي <b>' + money(tot) + '</b></span><span>مسدد <b>' + money(paid) + '</b></span>' +
        '<span class="' + (tot - paid > 0 ? 'due' : 'ok') + '">باقي <b>' + money(Math.max(0, tot - paid)) + '</b></span></div></span>' +
      '<span class="orow-side"><span class="badge teal">اتسلّم</span></span></div>';
  }).join('');
  var noDate = 0; rows.forEach(function (r) { if (!r.h.at) noDate++; });
  var det = rows.slice(0, 100).map(function (r) {
    var l = r.x.line, o = r.x.order, c = cust(o.customerId);
    return '<tr><td class="mono">' + (r.h.at ? dmyhm(r.h.at) : '<span class="muted">بدون تاريخ</span>') + '</td>' +
      '<td><a class="olink" href="#/order/' + o.id + '">' + o.no + '</a></td>' +
      '<td>' + esc(c.name) + '</td><td>' + esc(l.itemName || '') + '</td>' +
      '<td class="num">' + money(r.h.qty != null ? r.h.qty : l.qty) + '</td>' +
      '<td>' + esc(r.h.by || '—') + '</td></tr>';
  }).join('');
  return '<div class="page-head"><div><h1>تسليمات العملاء</h1><div class="sub">اللي اتسلّم للعملاء في الفترة — غير طابور تسليم الشركة</div></div>' +
      '<div class="grow"></div><button class="btn sm" data-act="export-custdel">تصدير Excel</button></div>' +
    '<div class="money-strip">' +
      '<div><b>' + rows.length + '</b><span>سطر اتسلّم</span></div>' +
      '<div><b>' + list.length + '</b><span>عميل</span></div>' +
      '<div><b>' + (rows.length - noDate) + '</b><span>بتاريخ مسجل</span></div>' +
    '</div>' +
    (noDate ? '<div class="note">' + noDate + ' سطر مستورد من الميزان من غير تاريخ تسليم — محسوب بتاريخ الطلبية.</div>' : '') +
    '<div class="card"><div class="card-body"><div class="entry-grid">' + rangeFields(cdF, 'cd') + '</div></div></div>' +
    '<div class="sec"><h2>لكل عميل</h2></div>' +
    '<div class="olist">' + (custHTML || '<div class="empty">مفيش تسليمات في الفترة دي</div>') + '</div>' +
    (det ? '<div class="sec"><h2>التفصيل</h2><span class="sec-sub">آخر ' + Math.min(100, rows.length) + ' حركة</span></div>' +
      '<div class="card"><div class="card-body"><div class="table-wrap"><table class="tbl"><thead><tr>' +
      '<th>التاريخ</th><th>الطلبية</th><th>العميل</th><th>الصنف</th><th>الكمية</th><th>سلّمها</th>' +
      '</tr></thead><tbody>' + det + '</tbody></table></div></div></div>' : '');
}

/* -------------------------- ملخص العمليات -------------------------- */
var dayF = { date: '' };
function viewDaySum() {
  if (!isManager()) return notManager();
  if (!dayF.date) dayF.date = todayISO();
  var d = dayF.date;
  var newOrders = db.orders.filter(function (o) { return o.date === d; });
  var val = 0; newOrders.forEach(function (o) { val += orderTotal(o); });
  var cash = takingsOn(d);
  var pays = paymentsOn(d);
  var stageDone = {}, doneList = [];
  orderLines().forEach(function (x) {
    (x.line.history || []).forEach(function (h) {
      if (!h || !h.at || isoLocal(h.at) !== d) return;
      stageDone[h.stage] = (stageDone[h.stage] || 0) + 1;
      doneList.push({ x: x, h: h });
    });
  });
  doneList.sort(function (a, b) { return (tsMs(b.h.at) || 0) - (tsMs(a.h.at) || 0); });
  var ordRows = newOrders.slice(0, 60).map(function (o) {
    var c = cust(o.customerId), tot = orderTotal(o), dep = num(o.deposit);
    return '<tr><td><a class="olink" href="#/order/' + o.id + '">' + o.no + '</a></td><td>' + esc(c.name) + '</td>' +
      '<td class="num">' + money(tot) + '</td><td class="num">' + money(dep) + '</td><td class="num">' + money(Math.max(0, tot - dep)) + '</td></tr>';
  }).join('');
  var stageRows = activeStages().filter(function (s) { return stageDone[s.key]; }).map(function (s) {
    return '<div class="srow"><span class="srow-name">' + esc(s.name) + '</span><b>' + stageDone[s.key] + '</b></div>';
  }).join('');
  var payRows = pays.map(function (x) {
    return '<div class="srow"><span class="srow-name">' + x.order.no + ' · ' + esc(cust(x.order.customerId).name) +
      '<i>' + dmyhm(x.pay.at) + ' · ' + esc(x.pay.by || '') + '</i></span><b>' + money(x.pay.amount) + '</b></div>';
  }).join('');
  return '<div class="page-head"><div><h1>ملخص العمليات</h1><div class="sub">' + dmy(d) + '</div></div>' +
      '<div class="grow"></div><button class="btn sm" data-act="export-daysum">تصدير Excel</button></div>' +
    '<div class="card"><div class="card-body"><div class="entry-grid">' +
      '<label class="fld" style="max-width:180px"><span>اليوم</span><input type="date" id="ds-date" value="' + esc(d) + '" data-act="daysum-date"></label>' +
    '</div></div></div>' +
    '<div class="money-strip">' +
      '<div><b>' + newOrders.length + '</b><span>طلبية جديدة</span></div>' +
      '<div><b>' + money(val) + '</b><span>قيمة الطلبيات</span></div>' +
      '<div><b>' + money(cash) + '</b><span>تحصيل</span></div>' +
      '<div><b>' + doneList.length + '</b><span>حركة خلصت</span></div>' +
    '</div>' +
    '<div class="sec"><h2>الطلبيات اللي اتفتحت</h2><span class="sec-sub">' + newOrders.length + ' طلبية</span></div>' +
    (ordRows ? '<div class="card"><div class="card-body"><div class="table-wrap"><table class="tbl"><thead><tr>' +
      '<th>طلبية</th><th>العميل</th><th>الإجمالي</th><th>مدفوع</th><th>الباقي</th></tr></thead><tbody>' + ordRows + '</tbody></table></div></div></div>'
      : '<div class="card"><div class="card-body empty">مفيش طلبيات اتفتحت اليوم ده</div></div>') +
    '<div class="sec"><h2>حركة المراحل</h2><span class="sec-sub">اللي خلص في اليوم ده</span></div>' +
    (doneList.length ? '' : '<div class="note">مفيش حركات مسجلة بالتاريخ في اليوم ده. الحركة بتتسجل من التطبيق لما حد يضغط «خلصت» — الشغل القديم المستورد من الميزان مش معاه تواريخ تنفيذ.</div>') +
    '<div class="card"><div class="card-body">' + (stageRows || '<div class="empty">مفيش حركة</div>') + '</div></div>' +
    '<div class="sec"><h2>التحصيلات</h2><span class="sec-sub">' + pays.length + ' دفعة · ' + money(cash) + '</span></div>' +
    '<div class="card"><div class="card-body">' + (payRows || '<div class="empty">مفيش تحصيل</div>') + '</div></div>';
}

/* -------------------- متابعة أوردرات الطباعة والمكن -------------------- */
var poF = { from: '', to: '', dept: 'all', state: 'all' };
var MACHINE_STAGES = ['film', 'print'];
function poInit() { if (!poF.from) { poF.from = agoISO(60); poF.to = todayISO(); } }
function printRows() {
  var out = [];
  orderLines().forEach(function (x) {
    var l = x.line;
    var inPlan = (l.plan || []).indexOf('print') >= 0;
    var doneH = null;
    (l.history || []).forEach(function (h) { if (h && h.stage === 'print') doneH = h; });
    if (!inPlan && !doneH) return;
    if (poF.dept !== 'all' && String(l.departmentCode || '') !== poF.dept) return;
    var waiting = !doneH && !l.done;
    if (poF.state === 'waiting' && !waiting) return;
    if (poF.state === 'done' && !doneH) return;
    var at = doneH ? doneH.at : (x.order.createdAt || dateMs(x.order.date));
    if (!inRng(at, poF)) return;
    out.push({ x: x, h: doneH, waiting: waiting, at: at });
  });
  out.sort(function (a, b) { return (tsMs(b.at) || 0) - (tsMs(a.at) || 0); });
  return out;
}
function deptOptions(cur) {
  return '<option value="all">كل أقسام الطباعة</option>' + DEPARTMENTS.map(function (dp) {
    return '<option value="' + esc(dp.code) + '"' + (String(cur) === String(dp.code) ? ' selected' : '') + '>' + esc(dp.name) + '</option>';
  }).join('');
}
function viewPrintRep() {
  if (!isManager()) return notManager();
  poInit();
  var rows = printRows();
  var wait = 0, done = 0, qty = 0;
  rows.forEach(function (r) { if (r.waiting) wait++; else done++; qty += num(r.x.line.qty); });
  var shown = rows.slice(0, 100);
  var body = shown.map(function (r) {
    var l = r.x.line, o = r.x.order, c = cust(o.customerId);
    return '<tr><td><a class="olink" href="#/order/' + o.id + '">' + o.no + '</a></td>' +
      '<td>' + esc(c.name) + '</td><td>' + esc(l.itemName || '') + '</td>' +
      '<td class="num">' + money(l.qty) + '</td>' +
      '<td>' + esc(l.material || '—') + '</td>' +
      '<td>' + esc(deptName(l.departmentCode) || '—') + '</td>' +
      '<td>' + esc(l.designer || '—') + '</td>' +
      '<td>' + (r.waiting ? '<span class="badge gold">مستني الطباعة</span>' : '<span class="badge teal">اتطبع ' + (r.h && r.h.at ? dmyhm(r.h.at) : '') + '</span>') + '</td>' +
    '</tr>';
  }).join('');
  return '<div class="page-head"><div><h1>متابعة أوردرات الطباعة</h1><div class="sub">كل سطر بيعدّي على الطباعة — مستني أو خلص</div></div>' +
      '<div class="grow"></div><button class="btn sm" data-act="export-printrep">تصدير Excel</button></div>' +
    '<div class="money-strip">' +
      '<div><b>' + wait + '</b><span>مستني الطباعة</span></div>' +
      '<div><b>' + done + '</b><span>اتطبع</span></div>' +
      '<div><b>' + money(qty) + '</b><span>إجمالي الكمية</span></div>' +
    '</div>' +
    '<div class="card"><div class="card-body"><div class="entry-grid">' +
      rangeFields(poF, 'po') +
      '<label class="fld" style="max-width:210px"><span>قسم الطباعة</span><select data-act="po-dept">' + deptOptions(poF.dept) + '</select></label>' +
      '<label class="fld" style="max-width:190px"><span>الحالة</span><select data-act="po-state">' +
        '<option value="all"' + (poF.state === 'all' ? ' selected' : '') + '>الكل</option>' +
        '<option value="waiting"' + (poF.state === 'waiting' ? ' selected' : '') + '>مستني</option>' +
        '<option value="done"' + (poF.state === 'done' ? ' selected' : '') + '>اتطبع</option>' +
      '</select></label>' +
    '</div></div></div>' +
    (body ? '<div class="card"><div class="card-body"><div class="table-wrap"><table class="tbl"><thead><tr>' +
      '<th>الطلبية</th><th>العميل</th><th>الصنف</th><th>الكمية</th><th>الخامة</th><th>قسم الطباعة</th><th>المصمم</th><th>الحالة</th>' +
      '</tr></thead><tbody>' + body + '</tbody></table></div>' +
      (rows.length > shown.length ? '<div class="note">بيتعرض ' + shown.length + ' من ' + rows.length + ' — ضيّق الفترة لو محتاج الباقي.</div>' : '') +
      '</div></div>' : '<div class="card"><div class="card-body empty">مفيش سطور في الفترة دي</div></div>');
}
var machF = { from: '', to: '', dept: 'all' };
function machInit() { if (!machF.from) { machF.from = agoISO(30); machF.to = todayISO(); } }
function machRows() {
  var out = [];
  orderLines().forEach(function (x) {
    var l = x.line;
    var isM = (l.plan || []).some(function (k) { return MACHINE_STAGES.indexOf(k) >= 0; });
    if (!isM) return;
    if (machF.dept !== 'all' && String(l.departmentCode || '') !== machF.dept) return;
    var at = x.order.createdAt || dateMs(x.order.date);
    if (!inRng(at, machF)) return;
    out.push({ x: x, at: at });
  });
  out.sort(function (a, b) { return (tsMs(b.at) || 0) - (tsMs(a.at) || 0); });
  return out;
}
function viewMachRep() {
  if (!isManager()) return notManager();
  machInit();
  var rows = machRows();
  var byDept = {};
  rows.forEach(function (r) {
    var k = String(r.x.line.departmentCode || '');
    var b = byDept[k] || (byDept[k] = { open: 0, done: 0, qty: 0 });
    if (r.x.line.done) b.done++; else b.open++;
    b.qty += num(r.x.line.qty);
  });
  var deptList = Object.keys(byDept).map(function (k) { return { code: k, b: byDept[k] }; })
    .sort(function (a, b) { return b.b.open - a.b.open; });
  var deptHTML = deptList.map(function (r) {
    return '<div class="orow"><span class="orow-no">' + r.b.open + '</span>' +
      '<span class="orow-main"><b>' + esc(deptName(r.code) || 'بدون قسم') + '</b>' +
        '<i>' + r.b.done + ' سطر خلص · كمية ' + money(r.b.qty) + '</i></span>' +
      '<span class="orow-side"><span class="badge ' + (r.b.open ? 'gold' : 'gray') + '">شغّال</span></span></div>';
  }).join('');
  var shown = rows.slice(0, 100).map(function (r) {
    var l = r.x.line, o = r.x.order, c = cust(o.customerId);
    var cur = currentStage(l);
    return '<tr><td><a class="olink" href="#/order/' + o.id + '">' + o.no + '</a></td>' +
      '<td>' + esc(c.name) + '</td><td>' + esc(l.itemName || '') + '</td>' +
      '<td class="num">' + money(l.qty) + '</td>' +
      '<td>' + esc(deptName(l.departmentCode) || '—') + '</td>' +
      '<td>' + esc(cur ? stageName(cur) : 'خلص') + '</td>' +
      '<td>' + (l.done ? '<span class="badge teal">مقفول</span>' : '<span class="badge gold">شغّال</span>') + '</td></tr>';
  }).join('');
  return '<div class="page-head"><div><h1>متابعة أوردرات المكن</h1><div class="sub">سطور المكن (تصوير · طباعه) على قسم الطباعة</div></div>' +
      '<div class="grow"></div><button class="btn sm" data-act="export-machrep">تصدير Excel</button></div>' +
    '<div class="card"><div class="card-body"><div class="entry-grid">' +
      rangeFields(machF, 'mc') +
      '<label class="fld" style="max-width:210px"><span>قسم الطباعة</span><select data-act="mc-dept">' + deptOptions(machF.dept) + '</select></label>' +
    '</div></div></div>' +
    '<div class="sec"><h2>على كل مكنة / قسم</h2></div>' +
    '<div class="olist">' + (deptHTML || '<div class="empty">مفيش سطور مكن في الفترة دي</div>') + '</div>' +
    (shown ? '<div class="sec"><h2>التفصيل</h2></div><div class="card"><div class="card-body"><div class="table-wrap"><table class="tbl"><thead><tr>' +
      '<th>الطلبية</th><th>العميل</th><th>الصنف</th><th>الكمية</th><th>القسم</th><th>واقف في</th><th>الحالة</th>' +
      '</tr></thead><tbody>' + shown + '</tbody></table></div></div></div>' : '');
}

/* ------------------------------ الدلائل ------------------------------ */
var DIRS = {
  suppliers: { title: 'الموردين', sub: 'اللي بنشتري منهم الخامات', fields: [['name', 'الاسم'], ['phone', 'التليفون', 'tel'], ['address', 'العنوان'], ['note', 'ملاحظات']] },
  drivers:   { title: 'المستلمين (السواقين)', sub: 'اللي بيستلموا التسليمات', fields: [['name', 'الاسم'], ['phone', 'التليفون', 'tel'], ['car', 'العربية / اللوحة'], ['note', 'ملاحظات']] },
  countries: { title: 'البلد', sub: 'دليل البلدان', fields: [['name', 'الاسم']] },
  govs:      { title: 'المحافظة', sub: 'دليل المحافظات', fields: [['name', 'الاسم'], ['countryId', 'البلد', 'countries']] },
  groups:    { title: 'المجموعات', sub: 'المستوى الأول فوق الصنف', fields: [['name', 'الاسم']] },
  subgroups: { title: 'المجموعات الفرعية', sub: 'المستوى التاني فوق الصنف', fields: [['name', 'الاسم'], ['groupId', 'المجموعة', 'groups']] },
  itemtypes: { title: 'تصنيفات الأصناف (الرمز)', sub: 'المستوى التالت فوق الصنف', fields: [['code', 'الرمز'], ['name', 'الاسم']] }
};
function dirList(k) { if (!db[k]) db[k] = []; return db[k]; }
function dirFind(k, id) { var l = dirList(k); for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return null; }
function dirName(k, id) { var x = dirFind(k, id); return x ? (x.name || x.code || '') : ''; }
function dirLabel(k) { return DIRS[k] ? DIRS[k].title : k; }
function refOptions(k, cur) {
  return '<option value="">—</option>' + dirList(k).map(function (x) {
    return '<option value="' + esc(x.id) + '"' + (cur === x.id ? ' selected' : '') + '>' + esc(x.name || x.code || '') + '</option>';
  }).join('');
}
function groupOptions(cur) { return '<option value="">— بدون مجموعة —</option>' + dirList('groups').map(function (g) { return '<option value="' + esc(g.id) + '"' + (cur === g.id ? ' selected' : '') + '>' + esc(g.name) + '</option>'; }).join(''); }
function subgroupOptions(gid, cur) {
  return '<option value="">— بدون —</option>' + dirList('subgroups').filter(function (s) { return !gid || !s.groupId || s.groupId === gid; }).map(function (s) {
    return '<option value="' + esc(s.id) + '"' + (cur === s.id ? ' selected' : '') + '>' + esc(s.name) + '</option>';
  }).join('');
}
function viewDirs() {
  if (!isManager()) return notManager();
  var rows = Object.keys(DIRS).map(function (k) {
    var d = DIRS[k], n = dirList(k).length;
    return '<a class="orow" href="#/dir/' + k + '"><span class="orow-no">' + n + '</span>' +
      '<span class="orow-main"><b>' + esc(d.title) + '</b><i>' + esc(d.sub || '') + '</i></span>' +
      '<span class="orow-side"><span class="badge gray">دليل</span></span></a>';
  }).join('');
  return dataTabsHTML() +
    '<div class="page-head"><div><h1>الدلائل</h1><div class="sub">الموردين · المستلمين · البلد · المحافظات · المجموعات · تصنيفات الأصناف</div></div></div>' +
    '<div class="olist">' + rows + '</div>';
}
function dirFieldsHTML(d, prefix, row) {
  return d.fields.map(function (f) {
    var k = f[0], lbl = f[1], ref = f[2];
    var v = row ? (row[k] == null ? '' : row[k]) : '';
    if (ref === 'tel') return '<label class="fld"><span>' + esc(lbl) + '</span><input id="' + prefix + k + '" dir="ltr" inputmode="tel" value="' + esc(v) + '"></label>';
    if (ref) return '<label class="fld"><span>' + esc(lbl) + '</span><select id="' + prefix + k + '">' + refOptions(ref, v) + '</select></label>';
    return '<label class="fld"><span>' + esc(lbl) + '</span><input id="' + prefix + k + '" value="' + esc(v) + '"></label>';
  }).join('');
}
function viewDir(key) {
  if (!isManager()) return notManager();
  var d = DIRS[key];
  if (!d) return '<div class="card"><div class="card-body empty">دليل غير معروف</div></div>';
  var list = dirList(key);
  var rows = list.map(function (x) {
    var extra = d.fields.filter(function (f) { return f[0] !== 'name' && f[0] !== 'code'; }).map(function (f) {
      var v = x[f[0]];
      if (f[2] && f[2] !== 'tel') v = dirName(f[2], v);
      return v ? esc(f[1]) + ': ' + esc(v) : '';
    }).filter(Boolean).join(' · ');
    return '<div class="orow" data-row="' + esc((x.name || x.code || '').toLowerCase()) + '">' +
      '<span class="orow-no">' + esc(x.code || (x.name || '').charAt(0)) + '</span>' +
      '<span class="orow-main"><b>' + esc(x.name || x.code || '') + '</b>' + (extra ? '<i>' + extra + '</i>' : '') + '</span>' +
      '<span class="orow-side">' +
        '<button class="btn sm" data-act="dir-edit" data-id="' + x.id + '" data-sub="' + key + '">تعديل</button>' +
        '<button class="btn sm danger" data-act="dir-del" data-id="' + x.id + '" data-sub="' + key + '">حذف</button>' +
      '</span></div>';
  }).join('');
  return dataTabsHTML() +
    '<div class="page-head"><div><h1>' + esc(d.title) + '</h1><div class="sub">' + list.length + ' في الدليل · ' + esc(d.sub || '') + '</div></div>' +
      '<div class="grow"></div><a class="btn sm" href="#/dirs">كل الدلائل</a>' +
      '<button class="btn sm" data-act="export-dir" data-sub="' + key + '">تصدير</button></div>' +
    '<div class="searchbox"><input id="dir-q" placeholder="دور بالاسم" data-act="dir-search"></div>' +
    '<div class="olist" id="dir-body">' + (rows || '<div class="empty">الدليل فاضي — زوّد أول واحد تحت</div>') + '</div>' +
    '<div class="sec"><h2>إضافة</h2></div>' +
    '<div class="card"><div class="card-body"><div class="entry-grid">' + dirFieldsHTML(d, 'dr-', null) + '</div>' +
      '<div class="entry-foot"><button class="btn primary" data-act="dir-add" data-sub="' + key + '">إضافة</button>' +
      '<span class="err" id="dir-err"></span></div></div></div>';
}
function dirReadFields(d, prefix) {
  var o = {};
  d.fields.forEach(function (f) {
    var el = document.getElementById(prefix + f[0]);
    o[f[0]] = el ? String(el.value || '').trim() : '';
  });
  return o;
}

/* ============================ الخزنة والكاشير ============================ */
function cashManual() { if (!db.cash) db.cash = []; return db.cash; }
function collectedAll() {
  var t = 0;
  (db.orders || []).forEach(function (o) {
    var pays = o.payments || [];
    if (pays.length) pays.forEach(function (p) { t += num(p.amount); });
    else t += num(o.deposit);
  });
  return t;
}
function cashManualIn() { var t = 0; cashManual().forEach(function (c) { if (c.type !== 'out') t += num(c.amount); }); return t; }
function cashManualOut() { var t = 0; cashManual().forEach(function (c) { if (c.type === 'out') t += num(c.amount); }); return t; }
function cashOpening() {
  var o = (db.settings && db.settings.openingCash) || null;
  return { amount: o ? num(o.amount) : 0, date: (o && o.date) || '', note: (o && o.note) || '' };
}
function cashBalance() { return cashOpening().amount + collectedAll() + cashManualIn() - cashManualOut(); }
function cashOn(iso) {
  var t = 0;
  cashManual().forEach(function (c) { if (isoLocal(c.at) === iso) t += (c.type === 'out' ? -num(c.amount) : num(c.amount)); });
  return t;
}
function owedRows() {
  var out = [];
  (db.orders || []).forEach(function (o) {
    if (o.stopped) return;
    var tot = orderTotal(o), paid = num(o.deposit), rem = Math.max(0, tot - paid);
    if (rem <= 0) return;
    out.push({ o: o, tot: tot, paid: paid, rem: rem });
  });
  out.sort(function (a, b) { return b.rem - a.rem; });
  return out;
}
function owedByCustomer() {
  var m = {};
  owedRows().forEach(function (r) {
    var c = cust(r.o.customerId);
    var k = c.id || c.name;
    var b = m[k] || (m[k] = { c: c, tot: 0, paid: 0, rem: 0, n: 0 });
    b.tot += r.tot; b.paid += r.paid; b.rem += r.rem; b.n++;
  });
  return Object.keys(m).map(function (k) { return m[k]; }).sort(function (a, b) { return b.rem - a.rem; });
}
function cashHasData() {
  return (db.orders || []).some(function (o) { return (o.payments || []).length > 0 || num(o.deposit) > 0; }) || cashManual().length > 0;
}
function viewCash() {
  if (!canSee('cash')) return noAccessHTML();
  var hasData = cashHasData();
  var today = todayISO();
  var bal = cashBalance(), coll = collectedAll(), man = cashManualIn(), out = cashManualOut();
  var owed = owedRows(), byC = owedByCustomer();
  var owedSum = 0; owed.forEach(function (r) { owedSum += r.rem; });
  var pays = paymentsOn(today);
  var todayCash = takingsOn(today);
  var payHTML = pays.map(function (x) {
    return '<div class="srow"><span class="srow-name">' + x.order.no + ' · ' + esc(cust(x.order.customerId).name) +
      '<i>' + dmyhm(x.pay.at) + ' · ' + esc(x.pay.by || '') + (x.pay.note ? ' · ' + esc(x.pay.note) : '') + '</i></span>' +
      '<b>' + money(x.pay.amount) + '</b></div>';
  }).join('');
  var moves = cashManual().slice().sort(function (a, b) { return (b.at || 0) - (a.at || 0); }).slice(0, 60).map(function (c) {
    var isOut = c.type === 'out';
    return '<div class="srow"><span class="srow-name">' + (isOut ? 'مصروف' : 'إيراد') + ' · ' + esc(c.note || 'بدون بيان') +
      '<i>' + dmyhm(c.at) + ' · ' + esc(c.by || '') + '</i></span>' +
      '<b style="color:' + (isOut ? '#b3261e' : 'inherit') + '">' + (isOut ? '−' : '+') + money(c.amount) + '</b>' +
      (isManager() ? '<button class="mini danger" data-act="cash-del" data-id="' + c.id + '">×</button>' : '') + '</div>';
  }).join('');
  var ordRows = owed.slice(0, 50).map(function (r) {
    var c = cust(r.o.customerId);
    return '<div class="orow"><span class="orow-no">' + r.o.no + '</span>' +
      '<span class="orow-main"><b>' + esc(c.name) + '</b>' +
        '<i>' + dmy(r.o.date) + ' · إجمالي ' + money(r.tot) + ' · مدفوع ' + money(r.paid) + '</i></span>' +
      '<span class="orow-side"><b class="num">' + money(r.rem) + '</b>' +
        '<button class="btn sm primary" data-act="dep-edit" data-id="' + r.o.id + '">تحصيل</button></span></div>';
  }).join('');
  var custRows = byC.slice(0, 30).map(function (b) {
    return '<div class="orow"><span class="orow-no">' + b.n + '</span>' +
      '<span class="orow-main"><b>' + esc(b.c.name) + '</b><i>' + b.n + ' طلبية · إجمالي ' + money(b.tot) + ' · مدفوع ' + money(b.paid) + '</i></span>' +
      '<span class="orow-side"><b class="num">' + money(b.rem) + '</b></span></div>';
  }).join('');
  return '<div class="page-head"><div><h1>الخزنة والكاشير</h1><div class="sub">' + dmy(today) + ' · المدفوع والمتبقي والحركة اليومية</div></div>' +
      '<div class="grow"></div><a class="btn sm" href="#/close">تقفيل اليوم</a>' +
      '<button class="btn sm" data-act="export-cash">تصدير Excel</button></div>' +
    '<div class="money-strip">' +
      '<div><b>' + money(bal) + '</b><span>رصيد الخزنة</span></div>' +
      '<div><b>' + money(todayCash) + '</b><span>تحصيل النهاردة</span></div>' +
      '<div><b>' + money(owedSum) + '</b><span>متبقي على العملاء</span></div>' +
      '<div><b>' + money(out) + '</b><span>مصروفات مسجلة</span></div>' +
    '</div>' +
    '<div class="sec"><h2>الرصيد الافتتاحي</h2><span class="sec-sub">كاش كان موجود في الدرج قبل أي تحصيل — مش دفعة على طلبية</span></div>' +
    '<div class="card"><div class="card-body">' +
      '<div class="srow"><span class="srow-name">الرصيد الافتتاحي' +
        '<i>' + (cashOpening().date ? dmy(cashOpening().date) : 'مش محدد') + (cashOpening().note ? ' · ' + esc(cashOpening().note) : '') + '</i></span>' +
        '<b>' + money(cashOpening().amount) + '</b>' +
        (isManager() ? '<button class="btn sm" data-act="open-edit">تعديل</button>' : '') + '</div>' +
      '<div class="hint" style="margin-top:8px">بيتحسب في رصيد الخزنة، ومش بيتحسب مدفوع على أي طلبية.</div>' +
    '</div></div>' +
    (hasData ? '' : '<div class="note">الميزان مفيهوش أي مدفوعات مسجلة، فالخزنة بتبدأ من الصفر. «متبقي على العملاء» = مجموع إجماليات الطلبيات اللي عندنا دلوقتي (2,024 طلبية).</div>') +
    '<div class="sec"><h2>حركة الخزنة</h2><span class="sec-sub">إيراد ومصروف خارج تحصيلات الطلبيات</span></div>' +
    '<div class="card"><div class="card-body"><div class="entry-grid">' +
      '<label class="fld"><span>النوع</span><select id="csh-type"><option value="in">إيراد</option><option value="out">مصروف</option></select></label>' +
      '<label class="fld"><span>المبلغ</span><input id="csh-amt" type="number" step="any" min="0" inputmode="decimal" placeholder="0"></label>' +
      '<label class="fld wide"><span>البيان</span><input id="csh-note" placeholder="مثال: خامات / بوفيه / تحويل من الخزنة"></label>' +
    '</div><div class="entry-foot"><button class="btn primary" data-act="cash-add">سجّل الحركة</button>' +
      '<span class="err" id="csh-err"></span></div>' +
    '<div class="stage-settings">' + (moves || '<div class="empty">مفيش حركة خزنة مسجلة</div>') + '</div>' +
    '<div class="hint" style="margin-top:8px">الرصيد = تحصيلات الطلبيات (' + money(coll) + ') + إيراد يدوي (' + money(man) + ') − مصروف (' + money(out) + ').</div>' +
    '</div></div>' +
    '<div class="sec"><h2>تحصيل النهاردة</h2><span class="sec-sub">' + pays.length + ' دفعة · ' + money(todayCash) + '</span></div>' +
    '<div class="card"><div class="card-body">' + (payHTML || '<div class="empty">مفيش تحصيل النهاردة</div>') + '</div></div>' +
    '<div class="sec"><h2>السداد — طلبيات عليها باقي</h2><span class="sec-sub">' + owed.length + ' طلبية · ' + money(owedSum) + '</span></div>' +
    '<div class="olist">' + (ordRows || '<div class="empty">مفيش باقي على حد — تمام</div>') + '</div>' +
    (owed.length > 50 ? '<div class="note">بيتعرض 50 من ' + owed.length + ' — رتّب من التقارير أو دوّر على العميل.</div>' : '') +
    '<div class="sec"><h2>متبقي كل عميل</h2><span class="sec-sub">أكبر 30 عميل</span></div>' +
    '<div class="olist">' + (custRows || '<div class="empty">مفيش</div>') + '</div>';
}


/* ===================== تحليلي الأصناف + تصدير الطوابير ===================== */
var itF = { from: '', to: '' };
function itInit() { if (!itF.from) { itF.from = agoISO(30); itF.to = todayISO(); } }
function itemRepRows() {
  var m = {};
  orderLines().forEach(function (x) {
    var o = x.order, l = x.line;
    var at = o.createdAt || dateMs(o.date);
    if (!inRng(at, itF)) return;
    var k = String(l.itemCode || l.itemId || l.itemName || '—');
    var b = m[k] || (m[k] = { code: l.itemCode || '', name: l.itemName || '', n: 0, qty: 0, val: 0, priced: 0 });
    b.n++; b.qty += num(l.qty);
    var t = lineTotal(l);
    if (t != null) { b.val += t; b.priced += num(l.qty); }
  });
  return Object.keys(m).map(function (k) { return m[k]; }).sort(function (a, b) { return b.val - a.val || b.qty - a.qty; });
}
var MIZAN_ITEM_ANALYSIS = [["طباعة فويل بالمصنع T.F", "405", "90000"], ["DTF طباعة فويل T.F", "944", "220180"], ["FU فرو", "84", "13900.359999991953"], ["UV يو في", "13", "5910"], ["اسطمبه معدن", "3662", "1768996"], ["الوان", "597791", "644965.9995231628"], ["بلاستك", "1663176", "24946097"], ["ترانسفير رول DTF", "82580.27999985218", "12222567.499977827"], ["ترانسفير رول DTF طباعة جليتر", "17", "5100"], ["تقطيع ليزر - Cut", "62245.5", "50614.999701976776"], ["دي تي اف ريفلكت / DTF-R", "674", "85000"], ["دي تي اف يو في DTF-UV", "22918.5", "1374358.4997286797"], ["رابر", "1578081", "2177630.507557869"], ["رابر TPU", "97256", "717877.4801071882"], ["رابر دي تي اف RD", "26875", "1528452.25"], ["رابر فينيل VR", "518537.25", "172195509"], ["سبلميشن امتار", "60947.329999923706", "1816360.8999977112"], ["فووم", "40058", "1996430"], ["فينيل V", "359", "28.850000105798244"], ["فينيل ريفلكت VRR", "7496", "550787"], ["فينيل فووم VF", "50887", "14045394.999996185"], ["كبس امتار", "2841", "4314"], ["كبس بالقطعة", "479464", "528301.25"], ["كوفراج K", "9543", "179586"], ["مكبس يدوى 40*60", "1", "1"], ["ورق سلك سكرين", "159370", "478110"], ["ورق لارا عادي", "1404619", "8438209"], ["ورقه لارا بالبودره", "1175715", "14140600"]];
/* أرقام تقرير الميزان الرسمي «تحليل الأصناف» — إجمالي بدون تاريخ، للمقارنة بس */
function viewItemRep() {
  if (!isManager()) return notManager();
  itInit();
  var rows = itemRepRows();
  var tQty = 0, tVal = 0, tLines = 0;
  rows.forEach(function (r) { tQty += r.qty; tVal += r.val; tLines += r.n; });
  var body = rows.map(function (r) {
    var avg = r.priced ? r.val / r.priced : null;
    return '<tr><td class="mono">' + esc(r.code) + '</td><td>' + esc(r.name) + '</td>' +
      '<td class="num">' + r.n + '</td><td class="num">' + money(r.qty) + '</td>' +
      '<td class="num">' + money(r.val) + '</td>' +
      '<td class="num">' + (avg == null ? '<span class="muted">الميزان مش بيصدّر سعر السطر</span>' : money(avg)) + '</td></tr>';
  }).join('');
  return '<div class="page-head"><div><h1>تحليلي الأصناف</h1><div class="sub">كمية وقيمة كل صنف في الفترة</div></div>' +
      '<div class="grow"></div><button class="btn sm" data-act="export-itemrep">تصدير Excel</button></div>' +
    '<div class="money-strip">' +
      '<div><b>' + rows.length + '</b><span>صنف اتحرك</span></div>' +
      '<div><b>' + tLines + '</b><span>سطر</span></div>' +
      '<div><b>' + money(tQty) + '</b><span>إجمالي الكمية</span></div>' +
      '<div><b>' + money(tVal) + '</b><span>إجمالي القيمة</span></div>' +
    '</div>' +
    '<div class="card"><div class="card-body"><div class="entry-grid">' + rangeFields(itF, 'it') + '</div></div></div>' +
    '<div class="card"><div class="card-body"><div class="sec" style="margin:0 0 8px"><h2>أرقام الميزان الرسمية</h2><span class="sec-sub">من تقرير «تحليل الأصناف» في الميزان — إجمالي بدون تاريخ</span></div>' +
      '<div class="table-wrap"><table class="tbl"><thead><tr><th>الصنف</th><th>الكمية</th><th>إجمالي القيمة</th></tr></thead><tbody>' +
      MIZAN_ITEM_ANALYSIS.map(function (r) { var qq = num(r[1]), vv = num(r[2]); return '<tr><td>' + esc(r[0]) + '</td><td class="num">' + money(qq) + '</td><td class="num">' + money(Math.round(vv * 100) / 100) + '</td></tr>'; }).join('') +
      '</tbody></table></div></div></div>' +
    (body ? '<div class="card"><div class="card-body"><div class="table-wrap"><table class="tbl"><thead><tr>' +
      '<th>الكود</th><th>الصنف</th><th>سطور</th><th>الكمية</th><th>القيمة</th><th>متوسط السعر</th>' +
      '</tr></thead><tbody>' + body + '</tbody></table></div></div></div>'
      : '<div class="card"><div class="card-body empty">مفيش حركة في الفترة دي</div></div>');
}

try { boot(); parseRoute(); setTimeout(checkForUpdate, 1500); }
catch (e) {
  try {
    document.getElementById('app').innerHTML = '<div style="padding:16px;font:14px monospace;direction:ltr;color:#b3261e">boot error: ' + (e && e.message) + '</div>';
  } catch (e2) {}
}

})();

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
  { key: 'film',    name: 'تصوير' },
  { key: 'print',   name: 'طباعه' },
  { key: 'cover',   name: 'تغطيه' },
  { key: 'press',   name: 'كبس' },
  { key: 'pressplace', name: 'مكان الكبس' },
  { key: 'cut',     name: 'تقطيع' },
  { key: 'deliver', name: 'تسليم' }
];
var EMPTY_PLAN_ITEMS = { '10': ['deliver'], '11': ['deliver'], '12': ['deliver'], '13': ['deliver'], '14': ['deliver'], '15': ['deliver'] };
var ITEM_PLANS = {'1': ['design', 'film', 'print', 'cover', 'deliver'], '2': ['design', 'film', 'print', 'cover', 'deliver'], '3': ['design', 'film', 'cover', 'deliver'], '4': ['design', 'film', 'print', 'cover', 'deliver'], '5': ['design', 'print', 'deliver'], '6': ['design', 'print', 'deliver'], '8': ['design', 'print', 'deliver'], '9': ['mold', 'deliver'], '10': [], '11': [], '12': [], '13': [], '14': [], '15': [], '16': ['press', 'deliver'], '17': ['press', 'deliver'], '74': ['design', 'print', 'deliver'], '75': ['design', 'film', 'print', 'cover', 'deliver'], '76': ['design', 'print', 'deliver'], '77': ['design', 'print', 'deliver'], '78': ['design', 'film', 'cover', 'deliver'], '79': ['print', 'deliver'], '81': ['design', 'cut', 'deliver'], '82': ['design', 'print', 'deliver'], '83': ['design', 'press', 'deliver'], '84': ['design', 'cut', 'deliver'], '85': ['design', 'cut', 'deliver'], '87': ['design', 'cut', 'deliver'], '88': ['design', 'cut', 'deliver'], '89': ['design', 'print', 'cut', 'deliver'], '90': ['design', 'cut', 'deliver'], '91': ['design', 'cut', 'deliver'], '93': ['design', 'print', 'cut', 'deliver']};
var STAGE = {};
STAGES.forEach(function (s, i) { STAGE[s.key] = s; STAGE[s.key].order = i; });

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
    if (u) localStorage.setItem(USER_KEY, JSON.stringify({ id: u.id, name: u.name, username: u.username, role: u.role, roles: u.roles || [] }));
    else localStorage.removeItem(USER_KEY);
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
      if (!o.lines || !o.lines.length) o.noLines = true;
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
  if (!d.notifications) d.notifications = [];
  if (!d.departments) d.departments = DEPARTMENTS;
  if (!d.settings.stuckHours) d.settings.stuckHours = {};
  if (!d.settings.sync) d.settings.sync = { url: '', key: '' };
  if (!d.settings.stageOwner) d.settings.stageOwner = {};
  (d.customers || []).forEach(function (c) { if (c.mobile === undefined) c.mobile = ''; });
  if (!d.documents) d.documents = [];
  if (!d.waiting) d.waiting = [];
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
  return d;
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
  try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { toast('تعذر الحفظ على الجهاز'); }
}
function save() {
  saveLocal();
  if (auth.token) { clearTimeout(pushTimer); pushTimer = setTimeout(pushNow, 700); }
}
function resetAll() {
  db = seed(); save();
  try { localStorage.removeItem(DRAFT_KEY); } catch (e) {}
  go('#/home'); toast('تم إرجاع البيانات التجريبية');
}

/* ------------------------------- استعلامات ------------------------------- */
function cust(id) { return byId(db.customers, id) || { name: '—', code: '', phone: '' }; }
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
  db.orders.forEach(function (o) { o.lines.forEach(function (l) { out.push({ order: o, line: l }); }); });
  return out;
}
function orderTotal(o) { var t = 0; o.lines.forEach(function (l) { if (l.price == null) return; t += num(l.qty) * num(l.price); }); return t; }
function unpricedCount(o) { var n = 0; o.lines.forEach(function (l) { if (l.price == null) n++; }); return n; }
function lineTotal(l) { return l.price == null ? null : num(l.qty) * num(l.price); }
function openLines() { return orderLines().filter(function (x) { return !x.line.done && !x.order.stopped; }); }
/* كل سطر شايل مجموعة مراحل من خطة الصنف، وكل مرحلة تتعلّم لما تخلص.
   مفيش ترتيب إلزامي: أي مرحلة تتسجل في أي وقت، واللي بعدها = أول مرحلة لسه متعلمتش. */
/* مراحل بترجع في الخطة بس مش شرط إنها تتعلّم عشان السطر يخلص */
var OPTIONAL_STAGES = { send: 1, receive: 1, pressplace: 1 };
function lineTicked(l, key) { return (l.doneStages || []).indexOf(key) >= 0; }
function lineStages(l) {
  return (l.plan || []).slice().sort(function (a, b) {
    return (STAGE[a] ? STAGE[a].order : 99) - (STAGE[b] ? STAGE[b].order : 99);
  });
}
function lineOpenStages(l) {
  return lineStages(l).filter(function (k) { return !OPTIONAL_STAGES[k] && !lineTicked(l, k); });
}
/* الشغل جاهز للمرحلة دي لما كل اللي قبلها (الإلزامي) خلص */
function stageReady(l, key) {
  var ord = STAGE[key] ? STAGE[key].order : 99;
  return lineStages(l).every(function (k) {
    var o = STAGE[k] ? STAGE[k].order : 99;
    if (k === key || o >= ord) return true;
    if (OPTIONAL_STAGES[k]) return true;
    return lineTicked(l, k);
  });
}
function syncStageIdx(l) {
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
  if (!o || o.noLines) return false;
  return !!(o.lines && o.lines.length && o.lines.every(function (l) { return l.done; }));
}
function currentStage(l) { if (!l.plan || !l.plan.length) return null; var o = lineOpenStages(l); return o.length ? o[0] : null; }
function nextStageOf(l) { var o = lineOpenStages(l); return o.length > 1 ? o[1] : null; }
function tickStage(l, key) {
  if (!l.doneStages) l.doneStages = [];
  if (l.doneStages.indexOf(key) < 0) l.doneStages.push(key);
  syncStageIdx(l);
}
function stageLabel(l) {
  var cur = currentStage(l), nxt = nextStageOf(l);
  return 'دلوقتي: ' + (cur ? stageName(cur) : '—') + ' · اللي بعده: ' + (nxt ? stageName(nxt) : 'إغلاق السطر');
}
function stageCounts() {
  var c = {};
  STAGES.forEach(function (s) { c[s.key] = 0; });
  openLinesView().forEach(function (x) { var k = currentStage(x.line); if (k) c[k] = (c[k] || 0) + 1; });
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
  var one = (u && u.role) || (t && t.role) || '';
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
function roleLabel(r) {
  return ({ manager: 'مدير', designer: 'مصمم', code: 'تكويد + استقبال', print: 'طباعة', deliver: 'تسليم' })[r] || 'مصمم';
}
var BOXES = [
  { key: 'receive', perm: 'code',    name: 'استقبال', stage: 'receive' },
  { key: 'print',   perm: 'print',   name: 'طباعة',   stage: 'print' },
  { key: 'deliver', perm: 'deliver', name: 'تسليم',   stage: 'deliver' }
];
function myPerms() {
  var a = currentAccount();
  if (!a) return [];
  if (a.roles && a.roles.length) return a.roles.slice();
  return a.role ? [a.role] : [];
}
function hasPerm(p) { var ps = myPerms(); return ps.indexOf('manager') >= 0 || ps.indexOf(p) >= 0; }
function myBoxes() { return BOXES.filter(function (b) { return hasPerm(b.perm); }); }
function boxByKey(k) { for (var i = 0; i < BOXES.length; i++) if (BOXES[i].key === k) return BOXES[i]; return null; }
function userName() { var a = currentAccount(); if (a) return a.name; return db.settings.currentUser || '—'; }
function viewAs() {
  var a = currentAccount();
  if (a && a.role === 'designer') return a.name;
  if (a && a.role === 'print') return 'all';
  return db.settings.viewAs || 'all';
}
var DATA_TRUTH = 'البيانات محفوظة على سيرفر جوجل في حساب المحل، ومحمية بتسجيل الدخول. الجهاز بيحتفظ بنسخة يشتغل عليها من غير نت.';
var BUILD_STAMP = 'v2026-12-27-2750';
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
function syncNote(msg) { var el = document.getElementById('sync-status'); if (el) el.textContent = msg; }
var syncSnap = null;
var lastPushBytes = 0;
function snapParts() {
  return JSON.stringify({
    customers: db.customers, items: db.items, team: db.team, settings: db.settings,
    departments: db.departments, jobTypes: db.jobTypes
  });
}
function snapSet() {
  var m = {}, n = {};
  (db.orders || []).forEach(function (o) { m[o.id] = JSON.stringify(o); });
  (db.notifications || []).forEach(function (x) { n[x.id] = 1; });
  syncSnap = { base: snapParts(), orders: m, notif: n };
}
function fullSave() {
  api('save', { db: db }).then(function (r) {
    if (r && r.ok) { pushErr = ''; snapSet(); syncNote('محفوظ كله · ' + new Date().toLocaleTimeString('ar-EG')); }
    else { pushErr = (r && r.error) || 'خطأ'; syncNote('تعذر الحفظ على السيرفر: ' + pushErr); }
  }).catch(function (e) { pushErr = e.message; syncNote('تعذر الحفظ: ' + e.message); });
}
function pushNow() {
  if (!auth.token) return;
  if (!syncSnap) snapSet();
  var baseNow = snapParts();
  if (baseNow !== syncSnap.base) {
    var oldBase = {};
    try { oldBase = JSON.parse(syncSnap.base) || {}; } catch (e) { oldBase = {}; }
    var bpay = { base: {} };
    ['customers', 'items', 'team', 'departments', 'jobTypes'].forEach(function (k) {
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
  Object.keys(syncSnap.orders).forEach(function (id) { if (!nowIds[id]) del.push(id); });
  (db.notifications || []).forEach(function (x) { if (!syncSnap.notif[x.id]) notif.push(x); });
  if (!upsert.length && !del.length && !notif.length) { syncNote('مفيش تغييرات'); return; }
  var payload = { upsert: upsert, del: del, notif: notif };
  var bytes = JSON.stringify(payload).length;
  lastPushBytes = bytes;
  try { window.__lastPushBytes = bytes; } catch (e) {}
  api('saveOrders', payload).then(function (r) {
    if (r && r.ok) {
      pushErr = ''; snapSet();
      syncNote('محفوظ · ' + bytes + ' بايت · ' + new Date().toLocaleTimeString('ar-EG'));
    } else { pushErr = (r && r.error) || 'خطأ'; syncNote('تعذر الحفظ على السيرفر: ' + pushErr); }
  }).catch(function (e) { pushErr = e.message; syncNote('تعذر الحفظ: ' + e.message); });
}
function pullNow(then) {
  if (!auth.token) { if (then) then(); return; }
  api('pull').then(function (res) {
    if (res && res.ok && res.db && res.db.orders) { db = migrate(res.db); saveLocal(); snapSet(); render(); }
    syncNote('متزامن · ' + new Date().toLocaleTimeString('ar-EG'));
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
var TABS = [
  ['#/home', 'الرئيسية', 'home'],
  ['#/orders', 'الطلبيات', 'orders'],
  ['#/new', 'جديدة', 'new'],
  ['#/stages', 'المراحل', 'stages'],
  ['#/board', 'المتابعة', 'board']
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
  groups.push(['الشغل اليومي', daily]);

  var stages = [['#/stages', 'كل المراحل', '', 'stages']];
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
  }
  groups.push(['التقارير', reports]);

  if (isManager()) {
    groups.push(['الإدارة', [['#/team', 'الفريق والحسابات', '', 'team'], ['#/settings', 'الإعدادات', '', 'settings'], ['#/customers', 'العملاء والأصناف', '', 'data']]]);
  }

  var on = route.name;
  var html = groups.map(function (g) {
    var items = g[1].map(function (it) {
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
function navHTML() {
  var on = route.name;
  var navList = NAV.slice();
  if (isManager()) navList.splice(navList.length - 1, 0, ['#/team', 'الحسابات', 'team']);
  var links = navList.filter(function (it) {
    if (it[2] === 'receive') return hasPerm('code');
    if (it[2] === 'print') return hasPerm('print');
    if (it[2] === 'deliver') return hasPerm('deliver');
    if (isManager()) return true;
    if (it[2] === 'reports' || it[2] === 'data' || it[2] === 'team') return false;
    if (it[2] === 'new') return false;
    return true;
  }).map(function (it) {
    var active = it[2] === on || (it[2] === 'team' && on === 'team') || (it[2] === 'orders' && on === 'order') ||
      (it[2] === 'stages' && on === 'stage') || (it[2] === 'box' && false) ||
      (it[2] === 'data' && ['customers', 'items', 'types', 'team', 'settings'].indexOf(on) >= 0);
    return '<a href="' + it[0] + '" class="' + (active ? 'on' : '') + '">' + it[1] + '</a>';
  }).join('');
  var users = '<option value="all"' + (viewAs() === 'all' ? ' selected' : '') + '>كل المصممين</option>' +
    designers().map(function (u) {
      return '<option value="' + esc(u.name) + '"' + (u.name === viewAs() ? ' selected' : '') + '>' + esc(u.name) + '</option>';
    }).join('');
  var un = unreadCount();
  return '<header class="topbar">' +
      '<div class="topbar-row">' +
        '<a class="brand" href="#/home"><span class="brand-mark">ف</span>' +
          '<span class="brand-txt"><b>' + esc(db.settings.shop) + '</b>' +
          '<i>فرع ' + esc(db.settings.branch) + '</i></span></a>' +
        '<div class="top-search"><input id="g-search" placeholder="دور برقم الطلبية أو العميل أو الموبايل" autocomplete="off"></div>' +
        '<a class="icon-btn" href="#/notifs" aria-label="التنبيهات">' +
          '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>' +
          (un ? '<span class="dot">' + un + '</span>' : '') + '</a>' +
        (isManager()
          ? '<label class="user-pick"><select data-act="set-user" aria-label="المصمم">' + users + '</select></label>'
          : '<span class="whoami"><b>' + esc(userName()) + '</b><i>' + esc(myPerms().map(roleLabel).join(' + ')) + '</i></span>') +
        (isManager()
          ? '<a class="icon-btn" href="#/team" aria-label="الحسابات" title="الحسابات">' +
            '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9.5" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13A4 4 0 0 1 16 11"/></svg></a>'
          : '') +
        '<button class="icon-btn menu-btn" data-act="menu-open" aria-label="القائمة" title="القائمة">' +
          '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>' +
        '<button class="icon-btn" data-act="logout" aria-label="خروج" title="خروج">' +
          '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15 17l5-5-5-5"/><path d="M20 12H9"/><path d="M12 19H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h6"/></svg></button>' +
      '</div>' +
      '<nav class="nav">' + links + '</nav>' +
    '</header>' +
    '<nav class="tabbar">' + tabsForMe().map(function (t) {
      var active = t[2] === on || (t[2] === 'orders' && on === 'order') || (t[2] === 'stages' && on === 'stage') ||
        (t[2] === 'box' && on === 'box' && t[0] === '#/box/' + route.id);
      if (t[2] === 'new') {
        if (!isManager()) return '';
        return '<a href="' + t[0] + '" class="tab-add" aria-label="طلبية جديدة"><span>' + ICONS.new + '</span></a>';
      }
      return '<a href="' + t[0] + '" class="' + (active ? 'on' : '') + '">' +
        '<i class="ti">' + ICONS[t[2]] + '</i><span class="tl">' + t[1] + '</span></a>';
    }).join('') + '</nav>';
}
function tabsForMe() {
  var boxes = myBoxes();
  if (isManager() || !boxes.length) return TABS;
  var out = TABS.filter(function (t) { return t[2] !== 'stages'; });
  var bx = boxes[0];
  out.splice(3, 0, ['#/box/' + bx.key, bx.name, 'box']);
  return out;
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
function render() {
  parseRoute();
  var body = '';
  switch (route.name) {
    case 'home': body = viewHome(); break;
    case 'orders': body = viewOrders(); break;
    case 'new': body = viewNewOrder(); break;
    case 'order': body = viewOrder(route.id); break;
    case 'print': body = viewPrint(route.id); break;
    case 'stages': body = viewStages(); break;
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
    case 'team': body = viewTeam(); break;
    case 'settings': body = viewSettings(); break;
    case 'close': body = viewClose(); break;
    case 'closeprint': body = viewClosePrint(route.id); break;
    case 'workshop': body = viewWorkshop(); break;
    case 'box': body = viewBox(route.id); break;
    case 'docs': body = viewDocs(); break;
    case 'movement': body = viewMovement(); break;
    case 'doc': body = viewDoc(route.id); break;
    case 'waiting': body = viewWaiting(); break;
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
  if (auth.user && !isManager() && ['customers', 'customer', 'custprint', 'items', 'types', 'team', 'settings'].indexOf(route.name) >= 0) {
    document.getElementById('app').innerHTML = navHTML() + '<main class="page"><div class="card"><div class="card-body empty">الشاشة دي للمدير بس.</div></div></main>';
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
  var printOnly = route.name === 'print';
  document.getElementById('app').innerHTML = (printOnly ? '' : navHTML()) + '<main class="page">' + body + '</main>' + (menuOpen ? menuSheetHTML() : '');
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
  var stageRows = STAGES.map(function (s) {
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
        '<i>' + dmy(o.date) + ' · ' + o.lines.length + ' سطر</i></span>' +
      '<span class="orow-side">' + orderState(o) +
        (rem > 0 ? '<i class="rem">باقي ' + money(rem) + '</i>' : '') + '</span></a>';
  }).join('');

  return '' +
    '<div class="hero">' +
      '<div class="hero-main"><div class="hero-n">' + open.length + '</div>' +
        '<div class="hero-l">سطر شغّال دلوقتي</div></div>' +
      '<div class="hero-side">' +
        '<div><b>' + today.length + '</b><span>طلبية النهاردة</span></div>' +
        (isManager()
          ? '<div><b>' + money(due) + '</b><span>مستحق على العملاء</span></div>'
          : '<div><b>' + open.filter(function (x) { return x.line.designer === userName(); }).length + '</b><span>شغل متسجل عليك</span></div>') +
      '</div>' +
    '</div>' +
    (stopped.length ? '<div class="note">فيه ' + stopped.length + ' طلبية موقوفة. <a href="#/orders">شوفها</a></div>' : '') +
    (boxRows ? '<div class="sec"><h2>الصناديق بتاعتك</h2><span class="sec-sub">اضغط على الصندوق تشوف اللي مستني</span></div>' +
      '<div class="stage-list">' + boxRows + '</div>' : '') +
    '<div class="sec"><h2>الشغل واقف فين</h2><span class="sec-sub">اضغط على مرحلة تشوف طابورها</span></div>' +
    '<div class="stage-list">' + stageRows + '</div>' +
    '<div class="sec"><h2>آخر الطلبيات</h2><a class="sec-link" href="#/orders">الكل</a></div>' +
    '<div class="olist">' + (rows || '<div class="empty">مفيش طلبيات</div>') + '</div>';
}

function orderState(o) {
  var open = 0;
  o.lines.forEach(function (l) { if (!l.done) open++; });
  if (o.stopped) return '<span class="badge red">موقوفة</span>';
  if (o.noLines || !o.lines.length) return '<span class="badge gray">بدون سطور</span>';
  if (!open) return '<span class="badge green">خلصت</span>';
  return (o.rush ? '<span class="badge rush">مستعجل</span> ' : '') + '<span class="badge teal">' + open + ' سطر شغّال</span>';
}

/* -------------------------------- الطلبيات ------------------------------- */
var ordersFilter = { q: '', state: 'all', imp: 'real', mode: 'orders' };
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
      (isManager() ? (realN + ' طلبية' + (impN ? ' · ' + impN + ' مستوردة' : '')) : (visible.length + ' طلبية فيها شغلك بس')) +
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
    var total = orderTotal(o);
    var rem = Math.max(0, total - num(o.deposit));
    return '<a class="orow' + (o.rush && openN > 0 ? ' rush' : '') + '" href="#/order/' + o.id + '">' +
      '<span class="orow-no">' + o.no + (mizanOf(o) ? '<i class="mz">' + esc(mizanOf(o)) + '</i>' : '') + '</span>' +
      '<span class="orow-main"><b>' + esc(c.name) + (o.rush ? ' <span class="badge red sm">مستعجل</span>' : '') + '</b>' +
        '<i>' + dmy(o.date) + ' · ' + o.lines.length + ' سطر · إجمالي ' + money(total) +
          ((c.mobile || c.phone) ? ' · <span class="ocard-ph">' + esc(c.mobile || c.phone) + '</span>' : '') + '</i></span>' +
      '<span class="orow-side">' + orderState(o) +
        (rem > 0 ? '<i class="rem">باقي ' + money(rem) + '</i>' : '<i class="paid">مدفوع</i>') + '</span></a>';
  }).join('');
  return '' +
    '<div class="page-head"><div><h1>الطلبيات</h1><div class="sub">' +
      (isManager()
        ? (viewAs() !== 'all'
            ? (all.length + ' طلبية لـ ' + viewAs())
            : (realN + ' طلبية' + (impN ? ' · ' + impN + ' مستوردة من الميزان في تاب لوحدها' : '')))
        : (all.length + ' طلبية فيها شغلك بس')) + '</div></div>' +
      '<div class="grow"></div><button class="btn sm" data-act="export-orders">تصدير Excel</button></div>' +
    '<div class="filters">' +
      '<button class="chip ' + (ordersFilter.mode === 'orders' ? 'on' : '') + '" data-act="orders-mode" data-id="orders">طلبيات</button>' +
      '<button class="chip ' + (ordersFilter.mode === 'lines' ? 'on' : '') + '" data-act="orders-mode" data-id="lines">سطور</button>' +
    '</div>' +
    '<div class="filters">' +
      ['all:الكل', 'open:شغّالة', 'done:خلصت', 'stopped:موقوفة'].map(function (x) {
        var k = x.split(':')[0], t = x.split(':')[1];
        return '<button class="chip ' + (ordersFilter.state === k ? 'on' : '') + '" data-act="orders-filter" data-id="' + k + '">' + t + '</button>';
      }).join('') +
    '</div>' +
    (isManager()
      ? '<div class="filters">' +
        ['real:طلبيات المحل (' + realN + ')', 'imp:مستورد من الميزان (' + impN + ')', 'all:الكل'].map(function (x) {
          var k = x.split(':')[0], t = x.slice(k.length + 1);
          return '<button class="chip ' + (ordersFilter.imp === k ? 'on' : '') + '" data-act="orders-imp" data-id="' + k + '">' + esc(t) + '</button>';
        }).join('') + '</div>'
      : '') +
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
        '<label class="fld"><span>المصمم</span><select id="q-designer">' + designerOptions(viewAs() !== 'all' ? viewAs() : userName()) + '</select></label>' +
        '<label class="fld"><span>الكمية</span><input id="q-qty" type="number" step="any" min="0" inputmode="decimal" placeholder="0" data-act="q-qty"></label>' +
        '<label class="fld"><span>السعر / وحدة</span><input id="q-price" type="number" step="any" min="0" inputmode="decimal" placeholder="السعر" data-act="q-price"></label>' +
      '</div>' +
      '<details class="fold sqfold"><summary>كمية كل مرحلة (اختياري)</summary>' +
        '<div class="stage-qty" style="padding:8px 2px 2px">' + STAGES.map(function (st) {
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

function planChips(l) {
  if (!l.plan || !l.plan.length) return '<div class="plan"><span class="st">بدون مراحل (صنف مخزني)</span></div>';
  return '<div class="plan">' + (l.plan || []).map(function (k, i) {
    var cls = lineTicked(l, k) ? 'done' : (i === l.stageIdx ? 'now' : '');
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
        : '<span class="badge gold">مستورد — بدون عميل</span>') + '</div></div>' +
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
    '<details class="fold"><summary>سجل الحركة — مين عمل إيه وامتى</summary>' +
      '<div class="card"><div class="card-body"><ul class="audit">' + (auditHTML || '<li class="empty">مفيش حركة</li>') + '</ul></div></div>' +
    '</details>';
}

/* -------------------------------- المراحل -------------------------------- */
function viewStages() {
  var counts = stageCounts();
  var rows = STAGES.map(function (s) {
    var n = counts[s.key] || 0;
    var owner = db.settings.stageOwner[s.key] || '';
    return '<a class="srow' + (n ? '' : ' idle') + '" href="#/stage/' + s.key + '">' +
      '<span class="srow-name">' + esc(s.name) + (owner ? '<i>' + esc(owner) + '</i>' : '') + '</span>' +
      '<span class="srow-n">' + n + '</span><span class="srow-go">›</span></a>';
  }).join('');
  return '<div class="page-head"><div><h1>المراحل</h1>' +
      '<div class="sub">كل قسم بيشوف اللي واقف عنده، وأول ما يخلص يروح لوحده للي بعده</div></div></div>' +
    '<div class="stage-list">' + rows + '</div>';
}

function stageQueue(key) {
  return orderLines().filter(function (x) {
    return !x.line.done && !x.order.stopped && (x.line.plan || []).indexOf(key) >= 0 &&
      !lineTicked(x.line, key) && matchesView(x.line);
  }).sort(function (a, b) {
    var ra = a.order.rush ? 1 : 0, rb = b.order.rush ? 1 : 0;
    if (ra !== rb) return rb - ra;
    return hoursInStage(b) - hoursInStage(a);
  });
}

function viewStage(key) {
  var s = STAGE[key];
  if (!s) return '<div class="card"><div class="card-body empty">مرحلة غير معروفة</div></div>';
  var q = stageQueue(key);
  var owner = db.settings.stageOwner[key] || '';
  var cards = q.map(function (x) {
    var l = x.line, o = x.order, c = cust(o.customerId);
    var nextTxt = nextStageOf(l) ? stageName(nextStageOf(l)) : 'إغلاق السطر';
    var hrs = hoursInStage(x);
    var late = hrs > stuckHours(key);
    var age = stageAge(x);
    return '<div class="qcard' + (late ? ' late' : '') + (o.rush ? ' rush' : '') + '">' +
      '<div class="qhead">' +
        '<div class="qqty">' + money(l.qty) + '</div>' +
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
        (l.material ? '<span>الخامة: ' + esc(l.material) + '</span>' : '') +
        (l.rawQty ? '<span>خام: ' + esc(l.rawQty) + '</span>' : '') +
        (l.note ? '<span class="qnote">' + esc(l.note) + '</span>' : '') +
      '</div>' +
      planChips(l) +
      '<div class="qacts">' +
        '<button class="btn primary" data-act="line-record" data-id="' + l.id + '">خلصت ← ' + esc(nextTxt) + '</button>' +
        '<button class="btn' + (reprintCount(l) ? ' danger' : '') + '" data-act="reprint" data-id="' + l.id + '">إعادة طباعة' + (reprintCount(l) ? ' (' + reprintCount(l) + ')' : '') + '</button>' +
        '<a class="btn" href="#/order/' + o.id + '">الطلبية</a>' +
        (l.stageIdx > 0 ? '<button class="btn" data-act="line-back" data-id="' + l.id + '">رجّع</button>' : '') +
        (key === 'deliver' ? '<button class="btn gold" data-act="wa-ready" data-id="' + o.id + '">واتساب</button>' : '') +
      '</div>' +
    '</div>';
  }).join('');
  return '<div class="page-head"><div><h1>' + esc(s.name) + '</h1>' +
      '<div class="sub">' + q.length + ' سطر مستني' + (owner ? ' · المسؤول: ' + esc(owner) : '') + '</div></div>' +
      '<div class="grow"></div><a class="btn sm" href="#/stages">كل المراحل</a></div>' +
    (viewAs() !== 'all'
      ? '<div class="note">' + (isManager()
          ? 'بتشوف شغل <b>' + esc(viewAs()) + '</b> بس. من فوق تقدر ترجع تشوف الكل.'
          : 'بتشوف شغل <b>' + esc(viewAs()) + '</b> بس — اللي متسجل عليك.') + '</div>'
      : '') +
    (q.length ? '<div class="qlist">' + cards + '</div>' :
      '<div class="card"><div class="card-body empty">مفيش شغل واقف في المرحلة دي</div></div>');
}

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
        STAGES.map(function (s) { return '<option value="' + s.key + '"' + (boardFilter.stage === s.key ? ' selected' : '') + '>' + esc(s.name) + '</option>'; }).join('') + '</select>' +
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
  var perCust = db.customers.map(function (c) {
    var os = db.orders.filter(function (o) { return o.customerId === c.id; });
    var tot = 0, dep = 0, openN = 0;
    os.forEach(function (o) {
      tot += orderTotal(o); dep += num(o.deposit);
      o.lines.forEach(function (l) { if (!l.done) openN++; });
    });
    return { c: c, orders: os.length, total: tot, dep: dep, rem: Math.max(0, tot - dep), openN: openN };
  }).filter(function (r) { return r.orders > 0; }).sort(function (a, b) { return b.total - a.total; });
  var custHTML = perCust.map(function (r) {
    return '<a class="orow" href="#/customers">' +
      '<span class="orow-no">' + esc(r.c.code.replace('C-', '')) + '</span>' +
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
  var perStage = STAGES.map(function (s) {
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
    '<div class="money-strip">' +
      '<div><b>' + money(takings) + '</b><span>تحصيل النهاردة</span></div>' +
      '<div><b>' + money(todayValue) + '</b><span>قيمة طلبيات النهاردة</span></div>' +
      '<div><b>' + todayOrders.length + '</b><span>عدد الطلبيات</span></div>' +
      '<div><b>' + stuck.length + '</b><span>سطر متأخر</span></div>' +
    '</div>' +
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
function owedTotal() { var t = 0; db.orders.forEach(function (o) { if (o.stopped) return; t += Math.max(0, orderTotal(o) - num(o.deposit)); }); return t; }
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
    api('pull').then(function (r) {
      if (r && r.ok && r.db && r.db.orders) { db = migrate(r.db); saveLocal(); render(); }
    }).catch(function () {});
  }, 60000);
}
function workshopQueue(key) {
  return orderLines().filter(function (x) {
    return !x.line.done && !x.order.stopped && currentStage(x.line) === key;
  }).sort(function (a, b) {
    var ra = a.order.rush ? 1 : 0, rb = b.order.rush ? 1 : 0;
    if (ra !== rb) return rb - ra;
    return hoursInStage(b) - hoursInStage(a);
  });
}
function boxQueue(stage) {
  return orderLines().filter(function (x) {
    if (x.line.done || x.order.stopped) return false;
    if (!matchesView(x.line)) return false;
    var l = x.line;
    if ((l.plan || []).indexOf(stage) < 0) return false;
    if (lineTicked(l, stage)) return false;
    return stageReady(l, stage);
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
  var pages = Math.max(1, Math.ceil(rows.length / MOVE_PAGE));
  if (moveFilter.page >= pages) moveFilter.page = pages - 1;
  var pageRows = rows.slice(moveFilter.page * MOVE_PAGE, moveFilter.page * MOVE_PAGE + MOVE_PAGE);
  var depts = [];
  db.departments.forEach(function (dp) { depts.push('<option value="' + esc(dp.code) + '"' + (moveFilter.dept === String(dp.code) ? ' selected' : '') + '>' + esc(dp.name) + '</option>'); });
  var items = db.items.map(function (it) { return '<option value="' + esc(it.code) + '"' + (moveFilter.item === String(it.code) ? ' selected' : '') + '>' + esc(it.name) + '</option>'; }).join('');
  var head = '<tr><th>الطلبية</th><th>تاريخ الدخول</th><th>الاسم</th><th>المصمم</th><th>الكمية</th><th>الصنف</th><th>رقم الصنف</th>' +
    STAGES.map(function (st) { return '<th class="tickcol">' + esc(st.name) + '</th>'; }).join('') + '</tr>';
  var body = pageRows.map(function (x) {
    var l = x.line, o = x.order, c = cust(o.customerId);
    var when = o.createdAt ? dmyhm(o.createdAt) : (o.date ? dmy(o.date) : '');
    return '<tr>' +
      '<td><a class="olink" href="#/order/' + o.id + '">' + o.no + '</a></td>' +
      '<td class="mono">' + esc(when) + '</td>' +
      '<td>' + esc(c.name) + '</td>' +
      '<td>' + esc(l.designer || '—') + '</td>' +
      '<td class="num">' + money(l.qty) + '</td>' +
      '<td>' + esc(l.itemName) + '</td>' +
      '<td class="num mono">' + esc(l.serial || '') + '</td>' +
      STAGES.map(function (st) {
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
    '<div class="card"><div class="card-body"><div class="table-wrap"><table class="tbl movetbl" id="move-tbl">' +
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
      '<div class="sub">' + q.length + ' سطر مستني' + (owner ? ' · المسؤول: ' + esc(owner) : '') + '</div></div>' +
      '<div class="grow"></div><a class="btn sm" href="#/stages">كل المراحل</a></div>' +
    (myBoxes().length > 1 ? '<div class="filters">' + mine + '</div>' : '') +
    '<div class="ws-list">' + (cards || '<div class="empty">مفيش شغل واقف في الصندوق ده</div>') + '</div>';
}
function viewWorkshop() {
  if (!wsStage) wsStage = myRole() === 'print' ? 'print' : 'print';
  var chips = STAGES.map(function (st) {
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
        STAGES.map(function (s) { return '<option value="' + s.key + '">' + esc(s.name) + '</option>'; }).join('') + '</select>' +
        '<button class="btn sm" data-act="type-add" data-id="' + j.id + '">زوّد</button></div></div></div>';
  }).join('');
  return dataTabsHTML() +
    '<div class="page-head"><div><h1>أنواع الشغل</h1>' +
      '<div class="sub">نوع الشغل شايل خطة المراحل — وتقدر تعدّلها لأي سطر لوحده</div></div></div>' +
    cards +
    '<div class="sec"><h2>نوع جديد</h2></div>' +
    '<div class="card"><div class="card-body">' +
      '<div class="entry-grid"><label class="fld"><span>الاسم</span><input id="nt-name" placeholder="مثال: كبس حراري"></label>' +
      '<label class="fld wide"><span>المراحل بالترتيب (فاصلة بينهم)</span><input id="nt-stages" placeholder="تصميم, طباعه, كبس, تسليم"></label></div>' +
      '<div class="hint" style="margin-top:6px">المراحل المتاحة: ' + STAGES.map(function (s) { return esc(s.name); }).join(' · ') + '</div>' +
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
        '<button class="btn sm" data-act="team-roles" data-id="' + u.id + '">الأدوار</button>' +
        '<button class="btn sm" data-act="team-phone" data-name="' + esc(u.name) + '">الموبايل</button>' +
        '<button class="btn sm" data-act="team-reset" data-id="' + u.id + '">كلمة السر</button>' +
        (me ? '' : '<button class="btn sm danger" data-act="team-del" data-id="' + u.id + '">حذف</button>') +
      '</span></div>';
  }).join('');
  return dataTabsHTML() +
    '<div class="page-head"><div><h1>الحسابات</h1><div class="sub">كل واحد باسم مستخدم وكلمة سر — بتتحفظ على السيرفر</div></div></div>' +
    '<div class="olist">' + (rows || '<div class="empty">مفيش حسابات غير حسابك</div>') + '</div>' +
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
      '<label class="fld wide"><span>الأدوار (يقدر ياخد أكتر من دور)</span>' +
        '<span class="rolechk">' +
          '<label><input type="checkbox" id="ntm-r-designer" checked> مصمم</label>' +
          '<label><input type="checkbox" id="ntm-r-code"> تكويد + استقبال</label>' +
          '<label><input type="checkbox" id="ntm-r-print"> طباعة</label>' +
          '<label><input type="checkbox" id="ntm-r-deliver"> تسليم</label>' +
          '<label><input type="checkbox" id="ntm-r-manager"> مدير</label>' +
        '</span></label>' +
      '</div><div class="entry-foot"><button class="btn primary" data-act="team-new">إضافة</button>' +
        '<button class="btn" data-act="team-bulk">اعمل حسابات لكل الفريق</button>' +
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
  var stageRows = STAGES.map(function (s) {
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
      '<button class="btn gold" data-act="restore-server">استرجاع آخر نسخة من السيرفر</button>' +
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
      '<td class="num" data-l="السعر">' + (l.price == null ? 'بدون سعر' : money(l.price)) + '</td>' +
      '<td class="num" data-l="الإجمالي">' + (lineTotal(l) == null ? '—' : money(lineTotal(l))) + '</td>' +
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
        '<button class="btn" data-act="wa-slip" data-id="' + o.id + '">واتساب</button>' +
        '<span class="hint">نسخة العميل · نسخة الإيصال · نسخة الورشة</span>' +
      '</div></div>' +
    '<div class="print-page">' +
      printCopy(o, c, 'نسخة العميل') +
      printCopy(o, c, 'نسخة الإيصال') +
      printCopy(o, c, 'نسخة الورشة') +
    '</div>';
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
  var owner = db.settings.stageOwner[st] || (viewAs() !== 'all' ? viewAs() : userName());
  var body = '' +
    '<div class="hint" style="margin-bottom:10px">' + esc(cust(o.customerId).name) + ' · طلبية ' + o.no + ' · ' + esc(l.itemName) + '</div>' +
    planChips(l) +
    '<div class="entry-grid" style="margin-top:12px">' +
      '<label class="fld"><span>الكمية المنفذة</span><input id="m-qty" type="number" step="any" min="0" inputmode="decimal" value="' + esc((l.stageQty && l.stageQty[st]) ? l.stageQty[st] : l.qty) + '"></label>' +
      '<label class="fld"><span>اللي سجّل</span><select id="m-by">' + designerOptions(owner) + '</select></label>' +
      (st === 'press' ? '<label class="fld wide"><span>مكان الكبس</span><select id="m-place">' +
        '<option value="داخلي">داخلي</option><option value="خارجي">خارجي</option><option value="بالمصنع">بالمصنع</option></select></label>' : '') +
      '<label class="fld wide"><span>ملاحظات</span><input id="m-note" placeholder="أي ملاحظة على التنفيذ"></label>' +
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
    STAGES.filter(function (s) { return l.plan.indexOf(s.key) < 0; })
      .map(function (s) { return '<option value="' + s.key + '">' + esc(s.name) + '</option>'; }).join('') + '</select>' +
    '<button class="btn sm" data-act="plan-add" data-id="' + l.id + '">زوّد</button>';
  openModal('خطة السطر', '<div class="stage-settings">' + rows + '</div><div class="flex" style="margin-top:10px">' + addSel + '</div>' +
    '<div class="hint" style="margin-top:10px">السطر دلوقتي في: <b>' + esc(stageName(currentStage(l))) + '</b></div>',
    '<button class="btn primary" data-act="modal-close">تم</button>');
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
    '<label class="fld wide"><span>خطة المراحل (أسماء المراحل بالترتيب، فاضية = بدون مراحل)</span><input id="ei-plan" value="' + esc((it.plan || []).map(stageName).join(', ')) + '"></label></div>',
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
      designer: val('q-designer') || userName(), note: val('q-note'),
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
  var id = el.getAttribute('data-id');
  var sub = parseInt(el.getAttribute('data-sub'), 10);
  switch (act) {
    case 'modal-close': closeModal(); break;
    case 'modal-backdrop': if (ev.target === el) closeModal(); break;

    case 'orders-filter': ordersFilter.state = id; render(); break;
    case 'orders-imp': ordersFilter.imp = id; render(); break;
    case 'orders-mode': ordersFilter.mode = id; render(); break;

    case 'draft-add-line': {
      syncDraftHeader();
      var r = readLineForm();
      if (r.error) { var e = document.getElementById('q-err'); if (e) e.textContent = r.error; return; }
      draft.lines.push(r.line); pendingImage = null; chosenItemId = ''; saveDraft(); render();
      toast('اتضاف: ' + r.line.itemName + ' — ' + money(num(r.line.qty) * num(r.line.price)));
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
      var hdr = ['رقم الطلبية', 'تاريخ الدخول', 'الاسم', 'المصمم', 'الكمية', 'الصنف', 'رقم الصنف'].concat(STAGES.map(function (st) { return st.name; }));
      var out = [hdr];
      movementRows().forEach(function (x) {
        var l = x.line, o = x.order, c = cust(o.customerId);
        out.push([o.no, o.createdAt ? dmyhm(o.createdAt) : dmy(o.date), c.name, l.designer || '', l.qty, l.itemName, l.serial || ''].concat(
          STAGES.map(function (st) { return (l.plan || []).indexOf(st.key) < 0 ? '' : (lineTicked(l, st.key) ? '✓' : ''); })));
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
      var planBoxes = STAGES.map(function (st) {
        var on = (le.plan || []).indexOf(st.key) >= 0;
        return '<label class="rolechk-row"><input type="checkbox" data-edit-stage="' + st.key + '"' + (on ? ' checked' : '') + '> ' + esc(st.name) +
          (lineTicked(le, st.key) ? ' <span class="tickdone">خلصت</span>' : '') + '</label>';
      }).join('');
      openModal('تعديل سطر — ' + he.order.no,
        '<div class="entry-grid">' +
          '<label class="fld"><span>الكمية</span><input id="ed-qty" type="number" step="any" min="0" inputmode="decimal" value="' + esc(le.qty) + '"></label>' +
          '<label class="fld"><span>السعر</span><input id="ed-price" type="number" step="any" min="0" inputmode="decimal" value="' + (le.price == null ? '' : esc(le.price)) + '" placeholder="بدون سعر"></label>' +
          '<label class="fld wide"><span>المصمم</span><select id="ed-designer">' + designerOptions(le.designer) + '</select></label>' +
          '<label class="fld wide"><span>ملاحظات</span><input id="ed-note" value="' + esc(le.note || '') + '"></label>' +
          '<label class="fld"><span>كود قديم</span><input id="ed-oldcode" dir="ltr" value="' + esc(le.oldCode || '') + '"></label>' +
          '<label class="fld"><span>سبلمشن</span><input id="ed-sub" value="' + esc(le.sub || '') + '"></label>' +
          '<label class="fld"><span>عرض التوب</span><input id="ed-top" dir="ltr" value="' + esc(le.topWidth || '') + '"></label>' +
        '</div>' +
        '<div class="sec" style="margin-top:14px"><h2>خطة المراحل</h2><span class="sec-sub">اللي عليها «خلصت» متسجل خلاص</span></div>' +
        '<div class="rolechk">' + planBoxes + '</div>' +
        '<div class="sec" style="margin-top:12px"><h2>كمية كل مرحلة</h2><span class="sec-sub">سيبها فاضية لو المرحلة بتاخد الكمية كلها</span></div>' +
        '<div class="stage-qty">' + STAGES.map(function (st) {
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
      picked2.sort(function (a, b) { return (STAGE[a] ? STAGE[a].order : 99) - (STAGE[b] ? STAGE[b].order : 99); });
      var dropped = (ls.doneStages || []).filter(function (k) { return picked2.indexOf(k) < 0; });
      ls.qty = q2;
      ls.price = pr === '' ? null : num(pr);
      ls.designer = val('ed-designer') || ls.designer;
      ls.note = val('ed-note');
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
    case 'line-del': {
      if (!isManager()) { toast('حذف السطر للمدير بس'); return; }
      var hd = findLine(id); if (!hd) return;
      openModal('حذف سطر',
        '<div class="hint">هتشيل «' + esc(hd.line.itemName) + '» من طلبية ' + hd.order.no + ' خالص — من الإجمالي ومن طوابير المراحل.</div>',
        '<button class="btn danger" data-act="line-del-yes" data-id="' + hd.line.id + '">احذف</button>' +
        '<button class="btn" data-act="modal-close">إلغاء</button>');
      break;
    }
    case 'line-del-yes': {
      if (!isManager()) { toast('حذف السطر للمدير بس'); closeModal(); return; }
      var hd2 = findLine(id); if (!hd2) { closeModal(); return; }
      var arr = hd2.order.lines;
      var idx2 = arr.indexOf(hd2.line);
      if (idx2 >= 0) arr.splice(idx2, 1);
      audit(hd2.order, 'حذف سطر: ' + hd2.line.itemName);
      if (!arr.length) {
        var oi = db.orders.indexOf(hd2.order);
        if (oi >= 0) db.orders.splice(oi, 1);
      }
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
    case 'wa-slip': {
      var ow = byId(db.orders, id); if (!ow) return;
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
        for (var i = 0; i < STAGES.length; i++) if (STAGES[i].name === t || STAGES[i].key === t) { keys.push(STAGES[i].key); return; }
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
        for (var z = 0; z < STAGES.length; z++) if (STAGES[z].name === t || STAGES[z].key === t) { keys.push(STAGES[z].key); return; }
      });
      ii.plan = keys;
      save(); closeModal(); render(); toast('اتحفظ'); break;
    }

    case 'login-go': {
      if (authBusy) return;
      captureAuthForm();
      var lu = val('lg-user').trim().toLowerCase(), lp = val('lg-pass');
      if (!lu || !lp) { loginErr = 'اكتب اسم المستخدم وكلمة السر'; render(); break; }
      authBusy = true; loginErr = ''; render();
      api('login', { username: lu, password: lp }).then(function (r) {
        authBusy = false;
        if (!r || !r.ok) {
          loginErr = (r && r.locked) ? ((r.error || 'الحساب مقفول') ) : ((r && r.error) || 'مش عارف ادخل');
          render(); return;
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
        if (r.db && r.db.orders) { db = migrate(r.db); saveLocal(); snapSet(); }
        else { pushNow(); }
        go('#/home'); render(); toast('أهلاً ' + r.user.name);
      }).catch(function (e) { authBusy = false; loginErr = 'تعذر الاتصال بالسيرفر — اتأكد من النت وجرّب تاني'; render(); });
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
      [['designer', 'ntm-r-designer'], ['code', 'ntm-r-code'], ['print', 'ntm-r-print'], ['deliver', 'ntm-r-deliver'], ['manager', 'ntm-r-manager']].forEach(function (x) {
        var cb = document.getElementById(x[1]);
        if (cb && cb.checked) roles.push(x[0]);
      });
      if (!roles.length) { var te0 = document.getElementById('team-err'); if (te0) te0.textContent = 'اختار دور واحد على الأقل'; return; }
      api('users.create', { name: tn, username: tu, password: tp, role: roles[0], roles: roles }).then(function (r) {
        if (!r || !r.ok) { var te2 = document.getElementById('team-err'); if (te2) te2.textContent = (r && r.error) || 'مش عارف'; return; }
        db.team.push({ id: r.user.id, name: tn, role: roles[0], roles: roles, phone: val('ntm-phone').trim() });
        save(); acctList = null; render(); toast('اتعمل حساب ' + tn);
      });
      break;
    }
    case 'team-roles': {
      var ru = (acctList || []).filter(function (x) { return x.id === id; })[0];
      if (!ru) return;
      var cur = rolesOf(ru);
      var opts = [['designer', 'مصمم'], ['code', 'تكويد + استقبال'], ['print', 'طباعة'], ['deliver', 'تسليم'], ['manager', 'مدير']].map(function (x) {
        return '<label class="rolechk-row"><input type="checkbox" data-role="' + x[0] + '"' + (cur.indexOf(x[0]) >= 0 ? ' checked' : '') + '> ' + x[1] + '</label>';
      }).join('');
      openModal('أدوار ' + ru.name, '<div class="rolechk">' + opts + '</div>' +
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
      api('backup.get').then(function (r) {
        if (!r || !r.ok || !r.db) { toast((r && r.error) || 'مفيش نسخة على السيرفر'); return; }
        var n = (r.db.orders || []).length, cu = (r.db.customers || []).length;
        if (!confirm('استرجاع نسخة السيرفر (' + dmyhm(new Date(r.at).getTime()) + ')\n' + n + ' طلبية و' + cu + ' عميل\nهيستبدل البيانات الحالية. نكمل؟')) return;
        db = migrate(r.db); save(); render();
        toast('اترجعت نسخة ' + dmyhm(new Date(r.at).getTime()));
      }).catch(function () { toast('مش عارف أجيب النسخة'); });
      break;
    }
    case 'reset-all':
      if (!confirm('هترجع البيانات التجريبية وتمسح كل حاجة؟')) return;
      resetAll(); break;

    case 'do-print': window.print(); break;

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
      STAGES.forEach(function (s) {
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
       'board-designer', 'backup-file', 'stuck-hours', 'stage-owner', 'q-image', 'm-image', 'docs-date', 'move-date'].indexOf(act) >= 0) return;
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
  if (act === 'orders-search') {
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
  auth.token = tokenGet();
  if (auth.token) auth.user = userGet();
  if (!auth.token) {
    db = migrate(seed());
    try { localStorage.removeItem(KEY); } catch (e) {}
    render();
    fetch(SYNC_URL).then(function (r) { return r.json(); })
      .then(function (h) { auth.accounts = (h && typeof h.accounts === 'number') ? h.accounts : -1; render(); })
      .catch(function () { render(); });
    return;
  }
  db = load();
  snapSet();
  render();
  pullSession(1);
}
function pullSession(tries) {
  api('pull').then(function (res) {
    if (res && res.ok) {
      auth.user = res.user;
      userSet(res.user);
      if (res.db && res.db.orders) { db = migrate(res.db); saveLocal(); snapSet(); }
      else { pushNow(); }
      render();
      return;
    }
    if (res && res.error === 'unauthorized') {
      if (tries > 0) { setTimeout(function () { pullSession(tries - 1); }, 1500); return; }
      signOutLocal();
      try { localStorage.removeItem(KEY); } catch (e) {}
      db = migrate(seed());
      loginErr = '';
      render();
      fetch(SYNC_URL).then(function (x) { return x.json(); })
        .then(function (h) { auth.accounts = (h && typeof h.accounts === 'number') ? h.accounts : -1; render(); })
        .catch(function () {});
      return;
    }
    syncNote('مش قادر أجيب آخر البيانات — جرّب تحديث بعد شوية');
    render();
  }).catch(function () {
    syncNote('النت واقف — شغال على آخر نسخة محفوظة');
    render();
  });
}
try { boot(); parseRoute(); setTimeout(checkForUpdate, 1500); }
catch (e) {
  try {
    document.getElementById('app').innerHTML = '<div style="padding:16px;font:14px monospace;direction:ltr;color:#b3261e">boot error: ' + (e && e.message) + '</div>';
  } catch (e2) {}
}

})();

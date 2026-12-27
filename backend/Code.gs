/**
 * الفادى برنت — خادم المزامنة (Google Apps Script)
 * البيانات بتتخزن في ملف JSON على Google Drive بتاع صاحب الحساب.
 *
 * خطوات التركيب (مرة واحدة، مجانية):
 * 1. افتح script.google.com واعمل مشروع جديد.
 * 2. الصق الملف ده كله في Code.gs.
 * 3. من Project Settings → Script properties ضيف خاصية: ALFADY_KEY = كلمة سر طويلة من اختيارك.
 * 4. Deploy → New deployment → Web app. Execute as: Me. Who has access: Anyone.
 * 5. انسخ رابط الـ Web app (بينتهي بـ /exec).
 * 6. في النظام: الإعدادات → المزامنة → حط الرابط وكلمة السر → حفظ.
 */

function out_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function dbFile_() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('ALFADY_FILE_ID');
  if (id) {
    try { return DriveApp.getFileById(id); } catch (e) { /* deleted: make a new one */ }
  }
  var f = DriveApp.createFile('alfady-db.json', JSON.stringify({ orders: [] }), 'application/json');
  props.setProperty('ALFADY_FILE_ID', f.getId());
  return f;
}

function checkKey_(key) {
  var expected = PropertiesService.getScriptProperties().getProperty('ALFADY_KEY');
  return !!expected && String(key) === String(expected);
}

function doGet(e) {
  if (!checkKey_(e && e.parameter ? e.parameter.key : '')) return out_({ ok: false, error: 'bad key' });
  var text = dbFile_().getBlob().getDataAsString() || '{"orders":[]}';
  var db;
  try { db = JSON.parse(text); } catch (err) { db = { orders: [] }; }
  return out_({ ok: true, db: db, savedAt: dbFile_().getLastUpdated().toISOString() });
}

function doPost(e) {
  var body;
  try { body = JSON.parse(e.postData.contents); } catch (err) { return out_({ ok: false, error: 'bad body' }); }
  if (!checkKey_(body.key)) return out_({ ok: false, error: 'bad key' });
  if (!body.db || !body.db.orders) return out_({ ok: false, error: 'bad db' });
  dbFile_().setContent(JSON.stringify(body.db));
  return out_({ ok: true, savedAt: new Date().toISOString(), orders: body.db.orders.length });
}

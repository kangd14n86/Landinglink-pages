/**
 * Backend NEW YEAR RESERVATION 2026-2027
 * Database: spreadsheet NEW YEAR RESERVATION 2026-2027, sheet RESERVASI baris 13-72.
 * Aplikasi hanya menulis kolom input (B,D,E,F,G,H,I,J,K,M,N).
 * Kolom formula A (NO), C (CAPACITY), L (AMOUNT) tidak pernah disentuh.
 *
 * SETUP PIN (sekali saja, oleh owner):
 * 1. Ganti nilai PIN di bawah ini dengan PIN tim (jangan kirim PIN lewat chat).
 * 2. Jalankan fungsi setupPin() sekali dari editor Apps Script.
 *    PIN disimpan sebagai hash SHA-256 di Script Properties, lalu hapus PIN
 *    dari kode ini (kembalikan ke "GANTI_PIN_...") sebelum deploy.
 * 3. Deploy > New deployment > Web app > Execute as: Me,
 *    Who has access: Anyone. Salin URL-nya ke GAS_URL di index.html.
 */

var SPREADSHEET_ID = '1u6gdqefNuq7FtA3siML85MtLz5iJIqB-QbOGEP-hWXI';
var SHEET_NAME = 'RESERVASI';
var FIRST_ROW = 13;
var LAST_ROW = 72;
var VENUES = ['FOX', 'BALL ROOM', 'VIP', 'TERATAI', 'HAMPERS'];
var STATUSES = ['CONFIRM', 'TENTATIVE', 'CANCEL'];
var DEPTS = ['FO', 'FB', 'SALES'];
var PAYMENTS = ['BELUM BAYAR', 'DP', 'LUNAS'];

function setupPin() {
  var pins = {
    FO: 'GANTI_PIN_FO',
    FB: 'GANTI_PIN_FB',
    SALES: 'GANTI_PIN_SALES',
    FOX: 'GANTI_PIN_FOX'
  };
  var props = PropertiesService.getScriptProperties();
  Object.keys(pins).forEach(function (dept) {
    if (pins[dept].indexOf('GANTI') === 0) throw new Error('PIN ' + dept + ' belum diganti');
    props.setProperty('PIN_HASH_' + dept, hash_(pins[dept]));
  });
  Logger.log('Hash PIN tersimpan. Sekarang hapus PIN dari kode setupPin().');
}

function hash_(text) {
  var bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(text), Utilities.Charset.UTF_8);
  return bytes.map(function (b) {
    var v = (b < 0 ? b + 256 : b).toString(16);
    return v.length === 1 ? '0' + v : v;
  }).join('');
}

function checkPin_(dept, pin) {
  if (!dept || !pin) return false;
  var saved = PropertiesService.getScriptProperties().getProperty('PIN_HASH_' + dept);
  return !!saved && saved === hash_(pin);
}

function doPost(e) {
  try {
    var req = JSON.parse(e.postData.contents || '{}');
    if (!checkPin_(req.dept, req.pin)) return json_({ ok: false, error: 'PIN salah' });
    if (req.action === 'login') return json_({ ok: true });
    if (req.action === 'list') return json_({ ok: true, rows: listRows_(req.year) });
    if (req.action === 'add' || req.action === 'update' || req.action === 'delete') {
      var lock = LockService.getScriptLock();
      lock.waitLock(15000);
      try {
        var row = req.action === 'add' ? addRow_(req.data, req.year) : req.action === 'delete' ? deleteRow_(req.row, req.year) : updateRow_(req.row, req.data, req.year);
        return json_({ ok: true, row: row });
      } finally {
        lock.releaseLock();
      }
    }
    return json_({ ok: false, error: 'Aksi tidak dikenal' });
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message || err) });
  }
}

function sheet_(year) {
  var y = Number(year) || 2026;
  if (y < 2020 || y > 2040) throw new Error('Tahun tidak valid');
  var ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  var name = y === 2026 ? SHEET_NAME : SHEET_NAME + '-' + y;
  var sh = ss.getSheetByName(name);
  if (sh) return sh;
  // Tahun baru: salin sheet RESERVASI (dashboard+formula ikut), kosongkan data
  var tpl = ss.getSheetByName(SHEET_NAME);
  if (!tpl) throw new Error('Sheet ' + SHEET_NAME + ' tidak ditemukan');
  sh = tpl.copyTo(ss).setName(name);
  sh.getRange(FIRST_ROW, 2, LAST_ROW - FIRST_ROW + 1, 1).clearContent();
  sh.getRange(FIRST_ROW, 4, LAST_ROW - FIRST_ROW + 1, 8).clearContent();
  sh.getRange(FIRST_ROW, 13, LAST_ROW - FIRST_ROW + 1, 2).clearContent();
  return sh;
}

function listRows_(year) {
  var values = sheet_(year).getRange(FIRST_ROW, 1, LAST_ROW - FIRST_ROW + 1, 14).getValues();
  var rows = [];
  values.forEach(function (v, i) {
    if (!String(v[3] || '').trim()) return;
    rows.push({
      row: FIRST_ROW + i,
      venue: String(v[1] || ''), customer: String(v[3] || ''),
      phone: String(v[4] || ''), status: String(v[5] || ''),
      pax: Number(v[6]) || 0, price: Number(v[7]) || 0,
      pic: String(v[8] || ''), dept: String(v[9] || ''),
      payment: String(v[10] || ''), receipt: String(v[12] || ''),
      note: String(v[13] || '')
    });
  });
  return rows;
}

function validate_(d) {
  if (!d) throw new Error('Data kosong');
  if (VENUES.indexOf(d.venue) < 0) throw new Error('Venue tidak valid');
  if (STATUSES.indexOf(d.status) < 0) throw new Error('Status tidak valid');
  if (DEPTS.indexOf(d.dept) < 0) throw new Error('Departemen tidak valid');
  if (PAYMENTS.indexOf(d.payment) < 0) throw new Error('Payment tidak valid');
  if (!String(d.customer || '').trim()) throw new Error('Customer wajib diisi');
  if (!(Number(d.pax) > 0)) throw new Error('Pax wajib lebih dari 0');
  if (Number(d.price) < 0) throw new Error('Price tidak valid');
}

function writeRow_(sh, row, d) {
  validate_(d);
  sh.getRange(row, 2).setValue(d.venue);                    // B venue
  sh.getRange(row, 4).setValue(String(d.customer).trim());  // D customer
  var phoneCell = sh.getRange(row, 5);                      // E phone (teks, jaga 0 di depan)
  phoneCell.setNumberFormat('@');
  phoneCell.setValue(String(d.phone || '').trim());
  sh.getRange(row, 6).setValue(d.status);                   // F status
  sh.getRange(row, 7).setValue(Number(d.pax));              // G pax / qty hampers
  sh.getRange(row, 8).setValue(Number(d.price) || 0);       // H price
  sh.getRange(row, 9).setValue(String(d.pic || '').trim()); // I pic
  sh.getRange(row, 10).setValue(d.dept);                    // J dept
  sh.getRange(row, 11).setValue(d.payment);                 // K payment
  sh.getRange(row, 13).setValue(String(d.receipt || '').trim()); // M receipt
  sh.getRange(row, 14).setValue(String(d.note || '').trim());    // N keterangan
  SpreadsheetApp.flush();
}

function addRow_(d, year) {
  var sh = sheet_(year);
  var customers = sh.getRange(FIRST_ROW, 4, LAST_ROW - FIRST_ROW + 1, 1).getValues();
  for (var i = 0; i < customers.length; i++) {
    if (!String(customers[i][0] || '').trim()) {
      var row = FIRST_ROW + i;
      writeRow_(sh, row, d);
      return row;
    }
  }
  throw new Error('Tabel reservasi penuh (60 baris). Hubungi owner.');
}

function updateRow_(row, d, year) {
  row = Number(row);
  if (!(row >= FIRST_ROW && row <= LAST_ROW)) throw new Error('Baris tidak valid');
  writeRow_(sheet_(year), row, d);
  return row;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function deleteRow_(row, year) {
  row = Number(row);
  if (!(row >= FIRST_ROW && row <= LAST_ROW)) throw new Error('Baris tidak valid');
  var sh = sheet_(year);
  sh.getRange(row, 2).clearContent();
  sh.getRange(row, 4, 1, 8).clearContent();
  sh.getRange(row, 13, 1, 2).clearContent();
  SpreadsheetApp.flush();
  return row;
}

/**
 * Aktiviti tersimpan dan salinan PDF dalam Google Drive.
 * Dipanggil oleh doPost dalam Code.gs SELEPAS PIN disemak, jadi tiada apa-apa di sini boleh dibaca tanpa PIN.
 *
 * Setiap aktiviti menyimpan salinan maklumat murid seperti yang dicetak pada hari itu,
 * supaya borang lama tidak berubah apabila ibu bapa menghantar borang baharu.
 * Hanya maklumat yang tercetak pada Lampiran B dan D disalin (kelas tidak disalin).
 */
const AKT = 'Aktiviti';
const PST = 'Peserta';
const FOLDER = 'Borang Kokurikulum SKKSAB (PDF)';
const AKEYS = ['a_nama', 'a_tempat', 'a_peringkat', 'a_mula', 'a_akhir', 'a_ppd', 'g_nama', 'g_kp'];
const AHEAD = ['ID', 'Disimpan', 'ts', 'Folder Drive', 'Nama aktiviti', 'Tempat', 'Peringkat', 'Tarikh mula', 'Tarikh akhir', 'PPD', 'Nama Guru Besar', 'No. KP Guru Besar'];
const AF = 4; // lajur sebelum AKEYS
const PF = 3; // ID aktiviti, Bil, Fail Drive, kemudian PKEYS
const pkeys_ = () => KEYS.filter(k => k !== 'm_kelas');

/** Jalankan sekali dari editor: minta kebenaran Google, sediakan tab dan folder Drive. */
function sediakan() {
  ScriptApp.requireScopes(ScriptApp.AuthMode.FULL, [
    'https://www.googleapis.com/auth/spreadsheets', 'https://www.googleapis.com/auth/drive.file']);
  tab_(AKT, AHEAD);
  tab_(PST, phead_());
  induk_();
  console.log('SEDIA. Teruskan dengan Deploy > Manage deployments.');
}

const phead_ = () => ['ID aktiviti', 'Bil', 'Fail Drive'].concat(pkeys_().map(k => LABELS[KEYS.indexOf(k)]));

function tab_(name, head) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let s = ss.getSheetByName(name);
  if (!s) {
    s = ss.insertSheet(name, ss.getNumSheets());
    lebar_(s, head.length);
    s.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold');
    s.setFrozenRows(1);
  }
  return s;
}

function lebar_(s, w) {
  if (w > s.getMaxColumns()) s.insertColumnsAfter(s.getMaxColumns(), w - s.getMaxColumns());
}

function read_(s, w) {
  const n = s.getLastRow();
  return n > 1 ? s.getRange(2, 1, n - 1, w).getValues() : [];
}

function write_(s, rows) {
  const at = s.getLastRow() + 1, need = at + rows.length - 1;
  if (need > s.getMaxRows()) s.insertRowsAfter(s.getMaxRows(), need - s.getMaxRows());
  s.getRange(at, 1, rows.length, rows[0].length).setNumberFormat('@').setValues(rows);
}

const txt_ = x => String(x == null ? '' : x).slice(0, 400);

function aktiviti_(b, lock) {
  const ks = pkeys_(), aw = AF + AKEYS.length, pw = PF + ks.length;
  const act = b.action;
  if (['akt-senarai', 'akt-simpan', 'akt-buka', 'akt-padam', 'akt-pdf'].indexOf(act) < 0) return out_({ ok: false, error: 'Tindakan tidak sah' });
  const as = tab_(AKT, AHEAD), ps = tab_(PST, phead_());

  if (act === 'akt-simpan') {
    const a = b.a || {}, list = Array.isArray(b.murid) ? b.murid.filter(r => r && r.m_nama) : [];
    if (!txt_(a.a_nama).trim()) return out_({ ok: false, error: 'Tiada nama aktiviti' });
    if (!list.length) return out_({ ok: false, error: 'Tiada murid dipilih' });
    if (list.length > 500) return out_({ ok: false, error: 'Terlalu ramai murid' });
    const now = new Date(), id = Utilities.getUuid();
    // Peserta dahulu: jika terhenti di tengah jalan, tiada aktiviti separuh siap dalam senarai.
    write_(ps, list.map((r, i) => [id, String(i + 1), ''].concat(ks.map(k => k === 'tt_tarikh' && r.tetanus !== 'Ya' ? '' : txt_(r[k])))));
    write_(as, [[id, Utilities.formatDate(now, 'Asia/Kuala_Lumpur', 'dd/MM/yyyy HH:mm'), String(now.getTime()), ''].concat(AKEYS.map(k => txt_(a[k])))]);
    return out_({ ok: true, id });
  }

  const arows = read_(as, aw);

  if (act === 'akt-senarai') {
    const n = {}, d = {};
    read_(ps, PF).forEach(r => { n[r[0]] = (n[r[0]] || 0) + 1; if (r[2]) d[r[0]] = (d[r[0]] || 0) + 1; });
    return out_({ ok: true, aktiviti: arows.filter(r => r[0]).map(r => {
      const o = { id: String(r[0]), ts: Number(r[2]) || 0, folder: String(r[3]), n: n[r[0]] || 0, pdf: d[r[0]] || 0 };
      AKEYS.forEach((k, i) => o[k] = String(r[AF + i]));
      return o;
    }) });
  }

  const id = String(b.id || '');
  const ai = arows.findIndex(r => r[0] && String(r[0]) === id);
  if (ai < 0) return out_({ ok: false, error: 'Tidak dijumpai' });
  const prows = read_(ps, pw);

  if (act === 'akt-buka') {
    return out_({ ok: true, murid: prows.filter(r => String(r[0]) === id).map(r => {
      const o = { bil: Number(r[1]), pdf: !!r[2] };
      ks.forEach((k, i) => o[k] = String(r[PF + i]));
      return o;
    }) });
  }

  if (act === 'akt-padam') { // fail dalam Drive tidak disentuh
    as.deleteRow(ai + 2);
    for (let i = prows.length - 1; i >= 0; i--) {
      if (String(prows[i][0]) !== id) continue;
      let j = i;
      while (j > 0 && String(prows[j - 1][0]) === id) j--;
      ps.deleteRows(j + 2, i - j + 1);
      i = j;
    }
    return out_({ ok: true });
  }

  // akt-pdf: satu PDF bagi seorang murid. Kunci dilepaskan semasa memuat naik supaya ibu bapa tidak perlu menunggu.
  const bil = String(Number(b.bil));
  const same = r => String(r[0]) === id && String(Number(r[1])) === bil;
  const p = prows.find(same);
  if (!p) return out_({ ok: false, error: 'Tidak dijumpai' });
  const bytes = Utilities.base64Decode(String(b.pdf || ''));
  if (bytes.length < 5 || String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]) !== '%PDF') return out_({ ok: false, error: 'Fail tidak sah' });
  lock.releaseLock();

  const tulis = (s, test, col, v) => { // cari semula baris, kerana senarai mungkin berubah semasa kunci dilepaskan
    lock.waitLock(20000);
    const i = read_(s, 2).findIndex(test);
    if (i >= 0) s.getRange(i + 2, col).setNumberFormat('@').setValue(v);
    SpreadsheetApp.flush();
    lock.releaseLock();
  };
  const a = arows[ai];
  let folder = hidup_(a[3]);
  if (!folder) {
    folder = Drive.Files.create({
      name: bersih_([a[AF + 3], a[AF]].filter(String).join(' ')), mimeType: 'application/vnd.google-apps.folder', parents: [induk_()]
    }, null, { fields: 'id' }).id;
    tulis(as, r => String(r[0]) === id, 4, folder);
  }
  if (Drive.Files.get(folder, { fields: 'shared' }).shared) return out_({ ok: false, error: 'Folder Drive dikongsi' });
  const name = bersih_(('0' + bil).slice(-Math.max(2, bil.length)) + ' ' + p[PF + ks.indexOf('m_nama')]) + '.pdf';
  const blob = Utilities.newBlob(bytes, 'application/pdf', name);
  const old = hidup_(p[2]);
  const file = old ? Drive.Files.update({ name }, old, blob, { fields: 'id' }).id
    : Drive.Files.create({ name, mimeType: 'application/pdf', parents: [folder] }, blob, { fields: 'id' }).id;

  if (file !== old) tulis(ps, same, 3, file);
  return out_({ ok: true, folder });
}

const bersih_ = s => String(s).replace(/[\\/:*?"<>|\r\n]+/g, ' ').trim().slice(0, 120) || 'Aktiviti';

/** ID itu sendiri jika fail masih ada dan tidak dalam Trash; jika tidak, ''. */
function hidup_(id) {
  if (!id) return '';
  try { return Drive.Files.get(String(id), { fields: 'trashed' }).trashed ? '' : String(id); }
  catch (e) { if (/not found|404/i.test(String(e))) return ''; throw e; }
}

/** Folder induk milik skrip ini. Skop drive.file hanya nampak fail yang dibuat oleh skrip ini. */
function induk_() {
  const q = "mimeType='application/vnd.google-apps.folder' and trashed=false and name='" + FOLDER + "'";
  const f = Drive.Files.list({ q, fields: 'files(id)', pageSize: 1 }).files;
  return f && f.length ? f[0].id : Drive.Files.create({ name: FOLDER, mimeType: 'application/vnd.google-apps.folder' }, null, { fields: 'id' }).id;
}

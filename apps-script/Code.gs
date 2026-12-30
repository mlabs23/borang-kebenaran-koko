/**
 * Peti masuk Borang Kokurikulum SKKSAB
 * Tampal kod ini dalam Extensions > Apps Script pada Google Sheet anda.
 * Tukar PIN di bawah, kemudian Deploy > New deployment > Web app
 * (Execute as: Me, Who has access: Anyone).
 */
const PIN = 'TUKAR-PIN-DI-SINI';
const SHEET = 'Borang';

const KEYS = ['p_nama','p_kp','p_hp','p_r','p_p','m_nama','m_kelas','m_kp','m_jantina','m_ket','m_agama','m_ins',
  'tetanus','tt_tarikh','q1','q2','q3','q4','q5','q6','q7','q8','q9','q10','q11','butiran'];
const LABELS = ['Nama penjaga','No. KP penjaga','Tel. bimbit','Tel. rumah','Tel. pejabat','Nama murid','Kelas','No. KP murid',
  'Jantina','Keturunan','Agama','No. insurans/takaful','Imunisasi tetanus','Tarikh tetanus',
  'Pening/sakit kepala teruk','Pembedahan','Pernafasan/asma','Sawan','Alahan bisa/ubat/air laut','Diabetes/darah tinggi',
  'Kecederaan tulang','Mabuk laut/pergerakan','Sakit jantung','Buah pinggang','Penyakit berjangkit/cirit-birit (sebulan lalu)',
  'Butiran kesihatan'];
const FIRST = 3; // lajur: ID, Diterima, ts, kemudian KEYS
const WIDTH = FIRST + KEYS.length;

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let s = ss.getSheetByName(SHEET);
  if (!s) {
    s = ss.insertSheet(SHEET);
    s.getRange(1, 1, 1, WIDTH).setValues([['ID', 'Diterima', 'ts'].concat(LABELS)]).setFontWeight('bold');
    s.setFrozenRows(1);
    s.hideColumns(3);
  }
  return s;
}

function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

const norm_ = x => String(x || '').replace(/[^0-9a-z]/gi, '').toLowerCase();

function doGet() {
  return out_({ ok: true, app: 'skksab-kokurikulum' });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const b = JSON.parse((e.postData && e.postData.contents) || '{}');
    const s = sheet_();
    const last = s.getLastRow();
    const rows = last > 1 ? s.getRange(2, 1, last - 1, WIDTH).getValues() : [];

    if (b.action === 'submit') {
      const r = b.data || {};
      if (!r.m_nama) return out_({ ok: false, error: 'Tiada nama murid' });
      const kpCol = FIRST + KEYS.indexOf('m_kp');
      const k = norm_(r.m_kp);
      let idx = -1;
      if (k) for (let i = 0; i < rows.length; i++) if (norm_(rows[i][kpCol]) === k) { idx = i; break; }
      const now = new Date();
      const id = idx >= 0 ? String(rows[idx][0]) : Utilities.getUuid();
      const row = [id, Utilities.formatDate(now, 'Asia/Kuala_Lumpur', 'dd/MM/yyyy HH:mm'), String(now.getTime())]
        .concat(KEYS.map(x => String(r[x] == null ? '' : r[x]).slice(0, 400)));
      const at = idx >= 0 ? idx + 2 : last + 1;
      s.getRange(at, 1, 1, WIDTH).setNumberFormat('@').setValues([row]);
      return out_({ ok: true, updated: idx >= 0 });
    }

    if (PIN === 'TUKAR-PIN-' + 'DI-SINI') return out_({ ok: false, error: 'PIN belum ditetapkan' });
    if (String(b.pin || '') !== PIN) return out_({ ok: false, error: 'PIN salah' });

    if (b.action === 'list') {
      const records = rows.filter(r => r[0]).map(r => {
        const o = { id: String(r[0]), ts: Number(r[2]) || 0 };
        KEYS.forEach((x, i) => o[x] = String(r[FIRST + i]));
        return o;
      });
      return out_({ ok: true, records });
    }

    if (b.action === 'delete') {
      for (let i = 0; i < rows.length; i++) {
        if (String(rows[i][0]) === String(b.id)) { s.deleteRow(i + 2); return out_({ ok: true }); }
      }
      return out_({ ok: false, error: 'Tidak dijumpai' });
    }

    return aktiviti_(b, lock); // dalam fail Aktiviti.gs
  } catch (err) {
    return out_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

# Borang maklumat kokurikulum SKKSAB

Borang dalam talian untuk ibu bapa SK Kompleks Sultan Abu Bakar. Ibu bapa isi dan tekan **Hantar kepada guru**; maklumat masuk terus ke Google Sheet guru.

- **Ibu bapa:** https://mlabs23.github.io/borang-kebenaran-koko/
- **Guru:** https://mlabs23.github.io/borang-kebenaran-koko/#guru (masukkan PIN, cetak Lampiran B dan D)

## Aktiviti tersimpan dan Google Drive

Di Ruang guru, isi butiran aktiviti, pilih murid dan tekan **Simpan aktiviti**.

- Aktiviti disimpan dalam tab **Aktiviti** dan **Peserta** pada Google Sheet yang sama, bersama salinan maklumat murid seperti pada hari itu. Borang baharu daripada ibu bapa tidak mengubah aktiviti lama.
- Tandakan **Simpan juga PDF ke Google Drive** untuk menyimpan Lampiran B dan D setiap murid sebagai PDF dalam folder **Borang Kokurikulum SKKSAB (PDF)**. Folder itu peribadi, tiada pautan kongsi dibuat, dan simpanan dihentikan jika folder aktiviti itu didapati dikongsi.
- Memadam murid daripada senarai tidak memadam salinannya dalam aktiviti tersimpan. Memadam aktiviti tidak memadam PDF dalam Drive.
- Semua tindakan ini memerlukan PIN guru.

## Sediakan peti masuk (sekali sahaja)

1. Buat Google Sheet baharu (cth: *Borang Kokurikulum SKKSAB*).
2. **Extensions → Apps Script**. Padam kod sedia ada, tampal isi `apps-script/Code.gs`.
3. Tukar `PIN` di baris atas kepada PIN rahsia anda. Tekan **Save**.
   - Tekan **+ → Script** di sebelah Files, namakan `Aktiviti`, dan tampal isi `apps-script/Aktiviti.gs`.
   - **Project Settings → Show "appsscript.json" manifest file in editor**, kemudian tampal isi `apps-script/appsscript.json` ke dalam fail itu.
   - Pilih fungsi `sediakan` dan tekan **Run** sekali, dan benarkan kedua-dua akses. Buat ini **sebelum** deploy.
4. **Deploy → New deployment → Web app**. Execute as: **Me**. Who has access: **Anyone**. Tekan **Deploy** dan benarkan akses.
5. Salin **Web app URL** (berakhir dengan `/exec`).
6. Dalam `index.html`, tampal URL itu di baris `const API='';`.

Setiap borang menjadi satu baris dalam tab **Borang**. Murid dengan No. KP yang sama akan dikemas kini, bukan ditambah semula.

Jika anda ubah `Code.gs` kemudian, gunakan **Deploy → Manage deployments → Edit → New version** supaya URL kekal sama.

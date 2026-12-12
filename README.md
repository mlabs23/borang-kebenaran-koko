# Borang maklumat kokurikulum SKKSAB

Borang dalam talian untuk ibu bapa SK Kompleks Sultan Abu Bakar. Ibu bapa isi dan tekan **Hantar kepada guru**; maklumat masuk terus ke Google Sheet guru.

- **Ibu bapa:** https://mlabs23.github.io/borang-kebenaran-koko/
- **Guru:** https://mlabs23.github.io/borang-kebenaran-koko/#guru (masukkan PIN, cetak Lampiran B dan D)

## Sediakan peti masuk (sekali sahaja)

1. Buat Google Sheet baharu (cth: *Borang Kokurikulum SKKSAB*).
2. **Extensions → Apps Script**. Padam kod sedia ada, tampal isi `apps-script/Code.gs`.
3. Tukar `PIN` di baris atas kepada PIN rahsia anda. Tekan **Save**.
4. **Deploy → New deployment → Web app**. Execute as: **Me**. Who has access: **Anyone**. Tekan **Deploy** dan benarkan akses.
5. Salin **Web app URL** (berakhir dengan `/exec`).
6. Dalam `index.html`, tampal URL itu di baris `const API='';`.

Setiap borang menjadi satu baris dalam tab **Borang**. Murid dengan No. KP yang sama akan dikemas kini, bukan ditambah semula.

Jika anda ubah `Code.gs` kemudian, gunakan **Deploy → Manage deployments → Edit → New version** supaya URL kekal sama.

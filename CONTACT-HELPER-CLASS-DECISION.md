# Keputusan Kontrak Class Helper Contact

## Ringkasan

**Rekomendasi: Strategi C, dengan kontrak class eksplisit untuk node helper yang dipakai Contact.** Pertahankan definisi JSX VariableHoverText dan GlitchIcon di `components/sections/hero-section.tsx`, pertahankan satu sumber CSS base helper di `components/sections/hero-section.module.css`, dan biarkan aturan interaksi yang khusus Contact berada di Contact Module. Kirim class lokal Contact ke root VariableHoverText lewat prop `className` yang sudah ada, dan tambahkan prop opsional berisi class lokal untuk root/main/layer GlitchIcon. Selector Contact lalu memakai class lokal Contact pada parent dan node helper. Tidak perlu helper baru, selector global, atau perubahan `app/global.css`.

Strategi ini mengubah class contract GlitchIcon (dan menambahkan class pada helper nodes), tetapi tidak mengubah struktur DOM atau perilaku interaksi. Karena JSX class baru diperlukan untuk menghubungkan dua CSS Module, hal ini bukan copy-move murni CSS. Perubahan kode tersebut memerlukan persetujuan saat tahap implementasi.

## Temuan aktual dan batas asumsi

- `VariableHoverText` didefinisikan di `components/sections/hero-section.tsx`; `VariableHoverTextProps` sudah punya `className?: string`.
- `GlitchIcon` didefinisikan di file yang sama. Props saat ini: `Icon`, `size?`, `className?`. Ia menerapkan class Hero pada root, main SVG, layer SVG, dan layer A/B.
- Contact memanggil kedua helper. Hero meneruskan `VariableHoverText` ke FinalCta sebagai renderer.
- FinalCta menerapkan `styles.finalCtaAccent` ke `VariableHoverText` lewat `className`; helper class dan accent class karena itu memang hidup di dua module berbeda pada satu elemen.
- **Perbedaan penting dari asumsi blocker:** pada working tree saat ini `hero-section.module.css` tidak memiliki `.variableHoverText*` atau `.glitchIcon*`. Helper JSX masih meminta nama dari object `styles`, tetapi selector historis tersebut hilang. `3abb24e` adalah sumber yang diketahui memuat deklarasi helper; pemulihan helper ke Hero akan mengembalikan mapping Hero CSS Module yang dimaksud. FinalCta CSS saat ini tetap mengatur `.finalCtaAccent` dan selector `.finalCtaHeadingLine > span`.
- `CONTACT-CSS-EXACT-MAP.md` mencatat selector/deklarasi historis. Cabang result historis di breakpoint/reduced-motion tidak boleh dipulihkan ke Contact karena result sekarang dimiliki `OrderTracking.module.css`; `.contactGlass[data-has-tracking="true"]` tetap Contact.

## Strategi A — helper dan semua selector parent-child tetap di Hero

**Perubahan file pada tahap pemindahan:** Contact TSX/CSS baru; Hero TSX untuk import/pemanggilan dan helper wiring. Hero CSS tetap memuat helper base dan selector interaksi historis.

- **Class:** helper tetap memakai class Hero; class Contact setelah dipindah berasal dari `Contact.module.css`.
- **Hash CSS Module:** helper hash Hero cocok untuk helper. Parent selector `.contactInfoItem:hover ...` di Hero akan memakai hash `.contactInfoItem` dari Hero, sedangkan parent DOM akan memakai hash Contact Module. Keduanya tidak cocok. Tidak ada kecocokan otomatis hanya karena nama lokal sama.
- **Dampak Contact:** base Contact module dapat bekerja, tetapi hover/focus helper di dalam item/tombol tidak akan terpicu oleh selector Hero. Reduced-motion group yang menargetkan Contact classes juga terlewat.
- **Dampak FinalCta:** VariableHoverText tetap bergaya dari Hero dan `finalCtaAccent` tetap bergaya dari FinalCta; tidak berubah.
- **Dampak helper:** base helper aman bila CSS historis dipulihkan ke Hero. Glitch contextual rule tetap gagal untuk Contact karena parent hash.
- **Risiko:** hilangnya transisi huruf saat hover Contact, efek glitch hover/focus, dan beberapa transition reduced-motion. Specificity/deklarasi bisa tetap persis tetapi selector tidak match.
- **Klasifikasi:** copy-move untuk Contact CSS, tetapi hasilnya tidak memenuhi behavior visual. Tidak direkomendasikan.
- **Rollback:** kembalikan pemanggilan/import Contact dan stylesheet Contact; class behavior kembali mengikuti mapping Hero bila Contact tetap ditempatkan di Hero.

## Strategi B — helper CSS dipindah ke Contact Module atau dibuat global

### B1. CSS helper di Contact Module

- **Perubahan file:** Contact Module, Hero CSS, Hero TSX (atau API injection/helper) dan berpotensi FinalCta TSX/CSS.
- VariableHoverText saat ini selalu menambahkan `styles.variableHoverText` dari Hero; FinalCta juga menggunakan helper itu. Memindahkan deklarasi ke Contact Module tidak membuat hash Contact berlaku pada helper yang dirender FinalCta.
- Harus mengubah className contract/helper renderer supaya Contact dan FinalCta menerima class dari module yang sama, atau menduplikasi definisi/deklarasi. Duplikasi dilarang oleh tujuan menjaga satu sumber styling.
- GlitchIcon hanya dipakai Contact, tetapi tetap menambahkan class Hero pada semua node; pemindahan deklarasi juga memerlukan class contract baru untuk setiap node.
- **Klasifikasi:** perubahan arsitektur kepemilikan helper/styling, bukan pemindahan file saja. Risiko tinggi ke FinalCta dan helper; tidak direkomendasikan.
- **Rollback:** kembalikan helper selector ke Hero dan kontrak renderer/class lama, lalu hapus wiring baru.

### B2. Helper global

- **Perubahan file:** stylesheet global atau CSS Module yang memakai `:global`, JSX helper, dan kemungkinan FinalCta. Ini tidak memerlukan file `app/global.css` secara teknis bila CSS module memuat selector global, tetapi menciptakan class global dan ketergantungan urutan stylesheet.
- Nama class literal dapat membuat selector cocok lintas module, tetapi mengubah kontrak class lokal menjadi global; risiko kebocoran, specificity, dan konflik bertambah. `app/global.css` tidak boleh diubah sesuai batas tugas.
- **Klasifikasi:** perubahan arsitektur styling global, bukan refactor lokasi. Tidak direkomendasikan.
- **Rollback:** hapus selector global, pulihkan class Hero module dan markup sebelumnya.

## Strategi C — helper tetap di Hero, Contact memakai class contract eksplisit

- **Perubahan file pada tahap Contact move:** buat `COMPANY_PROFILE/Contact/Contact.tsx` dan `Contact.module.css`; ubah `components/sections/hero-section.tsx` untuk memakai Contact dan mengirim class mapping untuk helper; ubah `components/sections/hero-section.module.css` untuk memulihkan helper base serta modal Hero dan mengeluarkan Contact-only rules. `FinalCta.tsx` dan stylesheet-nya tidak perlu berubah bila renderer/className tetap sama.
- **VariableHoverText:** gunakan prop `className` yang sudah ada untuk menambahkan `Contact.module.css` class lokal pada wrapper saat dipakai di Contact. Pertahankan `styles.variableHoverText` dari Hero sebagai class base. FinalCta tetap memakai class Hero dan meneruskan `.finalCtaAccent` seperti sekarang. Selector helper base/hover umum tetap satu sumber di Hero; selector interaksi `.contact... .variableHoverText > span` berada di Contact Module dan mencocokkan class wrapper lokal yang ditambahkan.
- **GlitchIcon:** pertahankan class Hero pada root/main/layers sebagai base. Tambahkan prop class map opsional untuk class lokal Contact pada root, main, layer, layer A dan layer B, lalu kirim class dari Contact Module. Selector layout/base helper tetap di Hero; contextual hover/focus, child placement, reduced-motion Contact, dan animasi glitch dipetakan di Contact Module memakai parent dan child class lokal. GlitchIcon hanya dipakai Contact, jadi tidak memengaruhi FinalCta.
- **Class dan hash:** nama lokal helper yang sudah ada tetap sama. Node helper menerima class tambahan yang di-hash oleh Contact Module; Contact selectors hanya menarget class dari module yang sama. Hash Hero tetap dipakai untuk base helper styles. Tidak bergantung pada kesamaan hash antarfile.
- **Dampak visual/behavior:** penambahan class tidak mengubah tree DOM, urutan, atribut accessibility, event, atau timing. Aturan CSS historis dipisah menurut pemilik tanpa mengganti deklarasi atau specificity. Hover/focus dan reduced-motion dapat tetap memiliki selector yang cocok.
- **Risiko:** GlitchIcon API berubah untuk menerima class map; jika salah satu class tidak diteruskan ke node yang tepat, layer/animasi bisa hilang. Perlu memverifikasi selector hasil pindah, mapping class dan CSS Modules. Tidak ada circular dependency bila class map berupa props biasa dan Contact tidak mengimpor runtime Hero; type props helper tetap diekspor/didefinisikan terpisah bila diperlukan.
- **Klasifikasi:** bukan copy-move CSS murni; ini penyesuaian class contract kecil untuk memisahkan CSS Modules. Tidak mengubah arsitektur helper atau menambah helper baru, tetapi tetap memerlukan persetujuan karena class props JSX berubah.
- **Rollback:** kembalikan pemanggilan helper ke class Hero saja, hilangkan class map tambahan pada GlitchIcon, lalu kembalikan selector contextual ke Hero CSS bersama Contact rules. FinalCta tidak perlu rollback karena kontraknya tidak berubah.

## Rekomendasi dan persetujuan

Pilih Strategi C jika prioritas utama adalah menjaga tampilan/behavior sambil benar-benar memisahkan Contact CSS Module tanpa CSS global dan tanpa menduplikasi helper. Ini memerlukan persetujuan bahwa className helper boleh bertambah dan GlitchIcon boleh menerima class map opsional. Struktur DOM dan interaksi tidak perlu berubah.

Jika aturan “tidak ada perubahan class name kecuali wajib” diartikan melarang penambahan class mapping, tidak ada strategi yang memenuhi sekaligus pemisahan Contact Module dan pemeliharaan selector parent-child dengan helper tetap di Hero. Dalam kondisi itu, persetujuan perlu memilih antara menunda pemisahan Contact stylesheet (Strategi A sementara, dengan efek helper Contact yang belum terlayani) atau mengizinkan perubahan kontrak Strategi C. Strategi A bukan hasil akhir yang setara secara visual.

## Batas file yang tetap

- Tidak perlu mengubah `app/global.css`.
- Tidak perlu mengubah `COMPANY_PROFILE/FinalCta/FinalCta.tsx` atau `.module.css` bila Strategi C menjaga props renderer dan helper base Hero.
- `OrderTracking.module.css` tidak berubah; selector result tetap di sana.
- Modal tracking dan CSS-nya tetap di Hero.
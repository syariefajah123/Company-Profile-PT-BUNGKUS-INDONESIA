# Rencana Investigasi Pemulihan CSS Contact

## 1. Kondisi saat ini

`components/sections/hero-section.tsx` masih memuat `VariableHoverText`, `GlitchIcon`, dan `ContactSection`. JSX Contact masih memakai class `contact*`, helper `variableHoverText`, serta `glitchIcon*`; kondisi tracking tetap ditampilkan di dalam Contact melalui `OrderTrackingResult` ketika `trackingOrder` tersedia.

`components/sections/hero-section.module.css` saat ini tidak memiliki aturan `.contact*`, `.form*`, `.variableHoverText`, `.glitchIcon*`, `@property --contact-rectangle-angle`, atau keyframe Contact. File ini hanya menyisakan fragmen `prefers-reduced-motion` untuk `.trackingModalBackdrop`, `.trackingModalDialog`, `.trackingModalClose`, `.trackingModalInputWrap`, dan `.trackingModalSubmit` (sekitar baris 734–743). Aturan dasar, animasi, dan breakpoint modal tidak ada.

CSS hasil tracking kini berada di `COMPANY_PROFILE/OrderTracking/OrderTracking.module.css`, termasuk aturan `.trackingResult*`, `.trackingTimeline*`, `.trackingStageBadge*`, keyframe result, breakpoint 1000px/767px/380px, dan reduced-motion result. `COMPANY_PROFILE/FinalCta/FinalCta.module.css` tetap memiliki CSS FinalCta dan `finalCtaMarquee`.

## 2. Commit terakhir yang memuat CSS Contact lengkap

Commit terakhir yang diketahui memuat blok Contact lengkap adalah **`3abb24e` — `refactor: move final cta section`**. Pemeriksaan `git show 3abb24e:components/sections/hero-section.module.css` menunjukkan blok Contact, helper, modal, result, dan responsive rules sebelum pemindahan result.

Pada **`f26c26c` — `refactor: move order tracking result`**, perubahan stylesheet adalah 1 baris ditambahkan dan 1.992 baris dihapus. `git log -S` untuk `contactRectangleBeam` dan `contactGlass` mengidentifikasi `f26c26c` sebagai commit penghapusan yang relevan; `94e3738` juga memuat aturan tersebut. Working tree bersih saat investigasi.

## 3. Class dan selector historis yang dipakai Contact

Daftar selector Contact di `3abb24e` mencakup:

- Struktur dan panel: `.contactSection`, `.contactAmbient`, `.contactContainer`, `.contactGlass`, `.contactGlass::before`, `.contactGlass::after`.
- Intro dan heading: `.contactIntro`, `.contactEyebrow`, `.contactHeadingFrame`, `.contactHeadingFrame::before`, `.contactHeadingFrame::after`, `.contactHeading`, `.contactHeading span`, `.contactDescription`.
- Detail kontak: `.contactInfoList`, `.contactInfoItem`, `.contactInfoItem::before`, `.contactInfoItem:hover`, `.contactInfoIcon`, `.contactInfoIcon::after`, `.contactInfoCopy`, `.contactInfoCopy small`, `.contactInfoCopy strong`, `.contactInfoArrow`, berikut selector hover dan `:focus-visible` pada item, ikon, salinan teks, dan panah.
- Formulir: `.contactFormPanel`, `.contactFormPanel::after`, `.contactForm`, `.contactFormHeader`, `.contactFormTitle`, `.contactFormSubtitle`, `.contactFieldsGrid`, `.contactField`, `.contactFieldFull`, `.contactField > span:first-child`, `.contactInput`, `.contactSelect`, `.contactTextarea`, placeholder/focus/option selectors, `.contactCharacterCount`, `.contactSubmit`, pseudo-element dan selector hover/focus tombol, `.contactPrivacy`.
- Keadaan siap/kirim: `.contactSuccess`, `.contactSuccessIcon`, `.contactSuccessEyebrow`, `.contactSuccess h3`, `.contactSuccessDescription`, `.contactSuccessActions`, `.contactSuccessActions .contactSubmit`, `.contactEmailButton`, `.contactEmailButton::before`, `.contactEmailButton > span`, `.contactEmailButton > .glitchIcon`, hover/focus selectors, `.contactEditButton` dan hover/focus selector.
- Kondisi hasil tracking di panel Contact: `.contactGlass[data-has-tracking="true"]`. Ini adalah selector milik shell Contact; aturan isi `.trackingResult*` adalah milik OrderTrackingResult.

Tidak ditemukan selector `.form*` sebagai namespace tersendiri pada blok historis; formulir memakai nama `.contactForm*` dan `.contactField*`.

## 4. Keyframe dan `@property`

Aturan historis yang perlu diperhitungkan:

- `@property --contact-rectangle-angle` — dipakai oleh beam pada frame heading, ikon detail kontak, dan panel form.
- `@keyframes contactRectangleBeam`.
- `@keyframes contactRectangleShine`.
- `@keyframes contactAmbientMove`.
- `@keyframes contactIconGlitchA` dan `@keyframes contactIconGlitchB`.

`trackingModalIn` adalah milik modal Hero. `trackingCurrentPulse` dan `trackingConnectorFill` sudah berada bersama hasil tracking di `OrderTracking.module.css`; jangan pulihkan keduanya ke Contact. `finalCtaMarquee` tetap berada di `FinalCta.module.css`.

## 5. Media query dan reduced motion

Di stylesheet historis, blok Contact memakai breakpoint `max-width: 1000px`, `max-width: 767px`, dan `max-width: 380px`, lalu `prefers-reduced-motion: reduce`. Selector di dalamnya mengatur layout Contact, ukuran dan jarak form/detail, ornament, interaksi, serta animasi helper. Selector gabungan harus diurai menurut kepemilikannya sebelum dipisahkan.

Modal memiliki aturan tersendiri pada `max-width: 600px` dan reduced-motion. Aturan ini harus tetap bersama modal di `hero-section.module.css`. Hasil tracking memiliki breakpoint 1000px, 767px, 380px, dan reduced-motion yang sekarang sudah berada di `OrderTracking.module.css`.

## 6. Simbol Contact saat ini dan kepemilikannya

| Simbol | Pemilik dan batas pemindahan |
|---|---|
| `CONTACT_WHATSAPP`, `CONTACT_EMAIL`, `CONTACT_MAPS` | Dideklarasikan di `hero-section.tsx`; dipakai Contact untuk link/detail/pesan dan dipakai Hero untuk meneruskan nilai ke Footer. Jangan pindahkan atau gandakan saat pemulihan CSS. |
| `VariableHoverTextProps`, `VariableHoverText` | Dideklarasikan di `hero-section.tsx`; dipakai Contact dan diberikan sebagai renderer ke FinalCta. FinalCta mengimpor type dari Hero dan menerima prop `VariableHoverText`. CSS `.variableHoverText` dan span child adalah helper shared, bukan styling eksklusif satu pemakai. |
| `GlitchIconProps`, `GlitchIcon` | Dideklarasikan di `hero-section.tsx` dan dipakai Contact. Selector `.glitchIcon*` dan animasi glitch mendukung helper ikon Contact; selector hover/focus yang diawali `.contactInfoItem`, `.contactSubmit`, atau `.contactEmailButton` tetap bergantung pada konteks Contact. |
| `trackingOrder`, `onTrackAnother` | State `trackingOrder` dan pembukaan ulang modal dimiliki Hero. Contact menerima `TrackingOrderRecord \| null` dan callback `() => void`, lalu meneruskannya ke `OrderTrackingResult`. Jangan pindahkan state, modal, atau callback saat pemulihan CSS. |
| State form dan `isPrepared` | Lokal pada Contact: field `fullName`, `company`, `email`, `whatsapp`, `packagingType`, `message`; `isPrepared`; `updateField`; submit handler; serta transisi tampilan form/success. CSS harus mendukung kedua keadaan JSX tersebut. |
| Fungsi pembentukan pesan/link | `messageBody`, `whatsappHref`, `emailSubject`, dan `emailHref` berada di Contact; menggunakan konstanta kontak yang ada dan menghasilkan link WhatsApp/email. Tidak perlu perubahan untuk pemulihan CSS. |
| `currentYear` | Prop Hero yang diteruskan ke Footer; bukan dependency Contact CSS. Pertahankan pemilik dan nilai saat ini. |

## 7. Pemisahan kepemilikan selector

| Pemilik | Aturan |
|---|---|
| Contact | Semua selector `.contact*`, termasuk `.contactGlass[data-has-tracking="true"]`, struktur pseudo-element, form dan success state, responsive layout Contact, serta interaksi yang konteksnya hanya Contact. |
| VariableHoverText (shared) | `.variableHoverText`, `.variableHoverText > span`, hover span dan reduced-motion span. Helper dipakai Contact dan dirender FinalCta; jangan membuat salinan style yang bisa berbeda. |
| GlitchIcon (helper Contact) | `.glitchIcon`, `.glitchIconMain`, `.glitchIconLayer`, `.glitchIconLayerA/B`, dan keyframe glitch. Selector konteks `.contact* .glitchIcon*` tetap mengikuti aturan Contact. |
| OrderTrackingResult | `.trackingResult*`, `.trackingTimeline*`, `.trackingStageBadge*`, state selectors, keyframe `trackingCurrentPulse`/`trackingConnectorFill`, serta media/reduced-motion result. Sudah dipindahkan ke `OrderTracking.module.css`. |
| Modal tracking milik Hero | `.trackingModal*`, backdrop/dialog pseudo-element, `trackingBackdropIn`, `trackingModalIn`, responsive modal `max-width: 600px`, dan reduced-motion modal. Tetap di `hero-section.module.css`; modal, portal, input, Escape/focus, dan body scroll lock tetap dikelola Hero. |
| FinalCta | `.finalCta*` dan `finalCtaMarquee` tetap di `FinalCta.module.css`. Aturan tersebut tidak termasuk pemulihan Contact. |

## 8. Aturan yang aman ditempatkan di `Contact.module.css`

Setelah pemulihan disetujui, aturan layout, panel, heading, detail kontak, form, success state, serta breakpoint/reduced-motion yang hanya mengatur Contact dapat ditempatkan di `Contact.module.css` bersama pemakai JSX-nya. Aturan `.contactGlass[data-has-tracking="true"]` ikut Contact karena mengubah shell Contact saat hasil tracking hadir.

Aturan helper `.variableHoverText*` dan `.glitchIcon*` perlu diperlakukan sebagai satu kesatuan dengan helper JSX dan semua pemakainya. Karena VariableHoverText juga dipakai FinalCta, pindahkan helper styling hanya jika mapping CSS module dan cara FinalCta menerima renderer tetap kompatibel; jangan menyalin CSS helper ke FinalCta sebagai versi kedua. Selector gabungan helper/Contact harus dipisah dengan mempertahankan deklarasi dan specificity.

## 9. Aturan yang tetap di Hero atau shared dengan FinalCta

- Semua `.trackingModal*`, keyframe modal, media query 600px, dan reduced-motion modal tetap di `hero-section.module.css` bersama modal Hero.
- Aturan `.finalCta*` dan `finalCtaMarquee` tidak berubah.
- Styling `VariableHoverText` adalah shared helper. FinalCta saat ini menerima `VariableHoverText` melalui prop renderer dan mengimpor `VariableHoverTextProps` dari `hero-section.tsx`; pemulihan tidak boleh merusak kontrak tersebut atau menggandakan helper.
- `app/global.css` tidak memiliki aturan Contact, modal tracking, VariableHoverText, GlitchIcon, atau `contactRectangle`; tidak ada alasan untuk mengubahnya.

## 10. Risiko cascade dan selector bertingkat

- `@property --contact-rectangle-angle` adalah registrasi properti custom; pertahankan nama, syntax, nilai awal, inheritance, dan syntax tepat dari sumber historis.
- Selector hover/focus berikut bergantung pada nesting dan hubungan parent-child: `.contactInfoItem:hover .variableHoverText > span`, `.contactSubmit:hover .variableHoverText > span`, `.contactEmailButton:hover .variableHoverText > span`; selector ikon glitch dengan parent yang sama; `.contactSubmit > span`, `.contactSubmit > .glitchIcon`, `.contactEmailButton > span`, `.contactEmailButton > .glitchIcon`; serta `.contactField > span:first-child`.
- Jangan mengubah urutan deklarasi atau specificity selector pseudo-element, `:focus-visible`, `:focus-within`, `:disabled`, dan selector data-state. Pseudo-element beam/shine terkait langsung dengan animasi dan parent masing-masing.
- Aturan media dan reduced-motion historis memuat grup selector lintas helper/Contact dan modal. Pisahkan grup tanpa menjatuhkan selector, menggandakan deklarasi, atau membawa aturan modal ke Contact.
- CSS Modules memberi nama class hasil mapping. Pemindahan perlu memperbarui mapping `styles.*` pada pemakai ketika tahap kode disetujui; mempertahankan teks class di file CSS saja tidak cukup. Jangan melakukan perubahan itu pada tahap investigasi ini.

## 11. Urutan pemulihan yang aman

1. Gunakan CSS `3abb24e` sebagai sumber historis dan bandingkan dengan `f26c26c`, `FinalCta.module.css`, `OrderTracking.module.css`, dan `app/global.css` sebelum mengambil aturan.
2. Tandai dan keluarkan dari kandidat pemulihan seluruh aturan result yang sudah hadir di `OrderTracking.module.css`; pertahankan selector parent shell `.contactGlass[data-has-tracking="true"]` pada batas Contact.
3. Pisahkan Contact, helper shared, dan modal berdasarkan kepemilikan pada tabel di atas. Pertahankan persis deklarasi, urutan, breakpoint, keyframe, dan reduced-motion behavior.
4. Pada tahap pemulihan CSS yang disetujui, tempatkan aturan Contact/helper di stylesheet Contact dan pulihkan aturan modal yang hilang di stylesheet Hero; jangan mengubah `app/global.css` atau menyalin CSS FinalCta.
5. Setelah perubahan kode diotorisasi, cocokkan seluruh class JSX aktif dengan mapping stylesheet, lalu validasi cascade pada keadaan Contact normal, hasil tracking tampil, form siap, modal terbuka, ukuran responsive, dan reduced motion.

## 12. File yang mungkin berubah pada tahap pemulihan berikutnya

Tahap pemulihan CSS saja, setelah persetujuan terpisah, akan membuat `COMPANY_PROFILE/Contact/Contact.module.css` dan mengubah `components/sections/hero-section.module.css` untuk memulihkan aturan modal yang masih diperlukan Hero serta mengeluarkan aturan Contact/helper yang sudah dipindahkan. `CONTACT-CSS-RECOVERY-PLAN.md` ini menjadi satu-satunya file yang dibuat pada tahap sekarang.

Jika pemulihan dilanjutkan sekaligus dengan pemindahan komponen Contact, file target tambahannya adalah `COMPANY_PROFILE/Contact/Contact.tsx`, dan `components/sections/hero-section.tsx` perlu diperbarui hanya untuk import/pemanggilan serta kompatibilitas helper. Itu tahap kode terpisah; tidak ada file tersebut yang dibuat sekarang.

## 13. `app/global.css`

Pencarian pada `app/global.css` tidak menemukan aturan Contact, modal tracking, VariableHoverText, GlitchIcon, `@property --contact-rectangle-angle`, atau keyframe Contact. Pemulihan cukup ditangani pada batas stylesheet section/helper terkait; `app/global.css` tidak perlu diubah.
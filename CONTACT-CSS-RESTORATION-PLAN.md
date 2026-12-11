# Rencana Pemulihan CSS Contact

## Status

**Belum aman dieksekusi otomatis.** Sumber historis `3abb24e` dan peta exact cocok untuk menemukan deklarasi, tetapi kontrak CSS Module di project terbaru membuat beberapa selector lintas helper tidak dapat dialokasikan ke `Contact.module.css` tanpa perubahan class pada JSX/helper. Rencana ini memetakan aturan yang pasti dan menandai batas yang memerlukan persetujuan sebelum pemulihan.

Tidak ada CSS yang dipulihkan pada tahap penyusunan rencana ini.

## Sumber dan kondisi yang dibandingkan

- Historis: `3abb24e:components/sections/hero-section.module.css` dan `3abb24e:components/sections/hero-section.tsx`.
- Saat ini: `components/sections/hero-section.tsx`, `components/sections/hero-section.module.css`, `COMPANY_PROFILE/FinalCta/FinalCta.tsx`, `COMPANY_PROFILE/FinalCta/FinalCta.module.css`, `COMPANY_PROFILE/OrderTracking/OrderTrackingResult.tsx`, dan `COMPANY_PROFILE/OrderTracking/OrderTracking.module.css`.
- `f26c26c` menghapus blok CSS Contact dan modal dari stylesheet Hero saat memindahkan result. Result kini punya stylesheet sendiri.
- Daftar blok historis dan deklarasi persisnya ada di `CONTACT-CSS-EXACT-MAP.md`. Selector mixed media historis yang menata result tidak boleh disalin ulang ke Contact.

## 1. Kandidat aturan untuk `COMPANY_PROFILE/Contact/Contact.module.css`

Setelah komponen Contact memakai CSS Module ini, aturan yang kepemilikannya jelas sebagai styling Contact adalah seluruh blok historis berikut:

- `.contactSection`, `.contactAmbient`, `.contactContainer`, `.contactGlass`, `.contactGlass::before`, `.contactGlass::after`.
- `.contactIntro`, `.contactEyebrow`, `.contactHeadingFrame`, `.contactHeadingFrame::before`, `.contactHeadingFrame::after`, `.contactHeading`, `.contactHeading span`, `.contactDescription`.
- `.contactInfoList`, `.contactInfoItem`, `.contactInfoItem::before`, `.contactInfoItem:hover`, `.contactInfoIcon`, `.contactInfoIcon::after`, selector hover/focus ikon, `.contactInfoCopy`, `.contactInfoCopy small`, `.contactInfoCopy strong`, selector hover strong, `.contactInfoArrow`, selector hover/focus arrow.
- `.contactFormPanel`, `.contactFormPanel::after`, `.contactForm`, `.contactFormHeader`, `.contactFormTitle`, `.contactFormSubtitle`, `.contactFieldsGrid`, `.contactField`, `.contactFieldFull`, `.contactField > span:first-child`, `.contactInput`, `.contactSelect`, `.contactTextarea`, placeholder/focus/option selectors, `.contactCharacterCount`.
- `.contactSubmit` dan pseudo-element/hover/focus/svg selectors; `.contactPrivacy`; `.contactSuccess` dan seluruh child selectors; `.contactEmailButton` dan pseudo-element/hover selectors; `.contactEditButton` dan hover/focus selector.
- `.contactGlass[data-has-tracking="true"]` untuk shell Contact saat result tampil. Selector result di dalam media yang sama tidak ikut.
- Contact-only responsive rules pada 1000px, 767px, 380px, dan reduced-motion. Deklarasi persisnya ada di bagian 4 peta exact.
- `@property --contact-rectangle-angle`; keyframe `contactRectangleBeam`, `contactRectangleShine`, `contactAmbientMove`, `contactIconGlitchA`, `contactIconGlitchB`.

Selector gabungan yang memuat helper (`.contactInfoItem:hover .variableHoverText > span`, selector `.glitchIcon*` di bawah parent Contact, dan reduced-motion group) belum dialokasikan seluruhnya ke Contact Module. Ikuti bagian 7 sebelum memindahkan cabang tersebut.

## 2. Tetap di `components/sections/hero-section.module.css`

Modal masih dirender dan dikelola Hero. Karena itu stylesheet Hero harus mempertahankan:

- Semua selector `.trackingModal*`: backdrop, dialog dan pseudo-element, close, icon, eyebrow, title, description, form, label, input wrap/input/icon, submit, message, hint, hover/focus/disabled/focus-within.
- `@keyframes trackingBackdropIn` dan `@keyframes trackingModalIn`.
- Aturan modal pada `@media (max-width: 600px)` dan cabang modal di `@media (prefers-reduced-motion: reduce)`.
- Bagian yang tersisa dari group reduced-motion modal: backdrop/dialog `animation: none`; close/inputWrap/submit `transition: none`.

Shared helper rules yang mencocokkan class JSX Hero juga saat ini harus tetap di stylesheet Hero kecuali ada persetujuan untuk mengubah cara class diberikan:

- Base VariableHoverText: `.variableHoverText`, `.variableHoverText > span`, dan cabang `.variableHoverText:hover > span`.
- Base GlitchIcon: `.glitchIcon`, `.glitchIconMain`, `.glitchIconLayer`, `.glitchIconLayerA`, `.glitchIconLayerB`, serta `@keyframes contactIconGlitchA/B`.

Namun cabang helper yang memiliki parent Contact tidak otomatis aman ditinggal di Hero setelah Contact memakai CSS Module lain. Cabang mixed tersebut dibahas di bagian 7 dan menjadi blocker pemisahan.

## 3. Tetap di `COMPANY_PROFILE/OrderTracking/OrderTracking.module.css`

Jangan memulihkan ulang atau menggandakan:

- `.trackingResult*`, `.trackingTimeline*`, `.trackingStageBadge*` dan state/child selectors.
- `@keyframes trackingCurrentPulse`, `@keyframes trackingConnectorFill`.
- Aturan result pada breakpoint 1000px, 767px, 380px, dan reduced-motion.

Di blok historis `@media (max-width: 767px)`, hanya `.contactGlass[data-has-tracking="true"] { align-items: stretch; }` milik shell Contact. Aturan `.trackingResult*` dan `.trackingTimeline*` dari blok yang sama sudah menjadi milik OrderTracking. Di reduced-motion, `.trackingResultSearchButton` dan `.trackingTimelineCurrentDot`/connector tetap OrderTracking; aturan modal tetap Hero.

## 4. Tetap di `COMPANY_PROFILE/FinalCta/FinalCta.module.css`

Pertahankan semua selector `.finalCta*`, `@keyframes finalCtaMarquee`, breakpoint 900px/600px, serta reduced-motion FinalCta di file ini. Tidak ada selector FinalCta pada blok Contact historis yang perlu disalin.

`FinalCta.tsx` menerima `VariableHoverText` sebagai renderer prop. Ia tidak memiliki definisi helper atau CSS helper lokal; type-nya masih diambil dari `hero-section.tsx`.

## 5. VariableHoverText: kontrak dan batas pemulihan

- Definisi JSX dan `VariableHoverTextProps` berada di `components/sections/hero-section.tsx`.
- Contact memakai helper tersebut untuk nilai kontak, tombol kirim, dan tombol WhatsApp/email.
- Hero meneruskan helper yang sama ke FinalCta.
- JSX helper saat ini menyusun `className` dengan `styles.variableHoverText` dari stylesheet Hero, lalu menambahkan `className` prop opsional. Child span tidak mendapat class sendiri.
- CSS historis: `.variableHoverText`, `.variableHoverText > span`, hover selector helper dan parent Contact; reduced-motion mengatur `.variableHoverText > span`.

Agar tidak menggandakan style atau memutus FinalCta, base selector helper tetap satu sumber di `hero-section.module.css` selama helper tidak dipindahkan. Peta belum menyediakan kontrak untuk memetakan class helper dari CSS Module Hero ke selector lokal Contact Module. Karena itu jangan menyalin `.variableHoverText*` ke `Contact.module.css` atau FinalCta sebagai jalan pintas.

## 6. GlitchIcon: kontrak dan batas pemulihan

- Definisi JSX dan type props berada di `components/sections/hero-section.tsx`; pemakai aktifnya Contact.
- Root mendapat `styles.glitchIcon`; main/layer mendapat `styles.glitchIconMain`, `styles.glitchIconLayer`, `styles.glitchIconLayerA/B` dari stylesheet Hero.
- Base selector helper dan keyframe glitch paling konsisten tetap satu sumber di `hero-section.module.css` selama JSX/helper tidak dipindahkan.
- Contact memiliki selector parent-child yang mengaktifkan main/layers ketika item, tombol submit, atau tombol email di-hover/focus. Selector kontekstual ini memuat class lokal dari kedua stylesheet jika Contact dipisahkan.

Peta belum menentukan class Contact Module yang dapat dipasang pada elemen GlitchIcon beserta main/layer tanpa mengubah helper/callsite. Jangan memindahkan atau menyalin selector tersebut sampai kontrak ini diputuskan.

## 7. Selector campuran dan blocker CSS Module

Cabang historis yang perlu dipisahkan secara konseptual:

- VariableHoverText-only: `.variableHoverText:hover > span` dan reduced-motion `.variableHoverText > span`.
- Contact + VariableHoverText: `.contactInfoItem:hover .variableHoverText > span`, `.contactSubmit:hover .variableHoverText > span`, `.contactEmailButton:hover .variableHoverText > span`.
- Contact + GlitchIcon: hover/focus selectors di bawah `.contactInfoItem`, `.contactSubmit`, `.contactEmailButton`; child selectors `.contactSubmit > .glitchIcon` dan `.contactEmailButton > .glitchIcon`.
- Contact + modal tidak ditemukan dalam satu selector historis, tetapi keduanya hadir pada media/reduced-motion terpisah.
- Contact shell + result: `.contactGlass[data-has-tracking="true"]` milik Contact; result/timeline children milik OrderTracking.
- Mixed reduced-motion Contact/helper: group `.contactInfoItem`, `.contactInfoIcon`, `.contactInfoArrow`, `.variableHoverText > span`, `.glitchIconMain`, `.contactSubmit`, `.contactEmailButton`, `.contactEditButton`; group animasi glitch mencampur parent Contact dan layer helper.
- Mixed reduced-motion modal/result: `.trackingModal*` tetap Hero; `.trackingResultSearchButton` dan timeline selectors tetap OrderTracking.

**Konflik yang mencegah keputusan final pemindahan cabang mixed:** selector CSS Module di file Contact tidak otomatis mengenali class hashed yang dikeluarkan Hero module pada VariableHoverText/GlitchIcon. Sebaliknya, selector di Hero module tidak otomatis mengenali class Contact Module. Dengan helper dan markup saat ini, belum ada cara yang terverifikasi untuk memisahkan cabang parent-child lintas module sambil mempertahankan styling persis tanpa duplikasi atau perubahan kontrak class/helper. Ini konflik antara pembagian target file dan pemetaan class aktif, bukan perbedaan nilai deklarasi historis.

Karena instruksi meminta berhenti saat konflik ditemukan, pemindahan cabang mixed belum dapat disahkan. Perlu persetujuan atas strategi class/helper lintas module terlebih dahulu; rencana ini tidak memilih atau menerapkan strategi tersebut.

## 8. Urutan dan risiko cascade

- Pertahankan urutan historis deklarasi: registrasi `@property` dan keyframe Contact sebelum pemakaiannya; layout Contact; heading/detail; helper dan interaksi; form/success; media Contact; blok modal Hero; lalu selector shell/result historis. Pindahkan tiap pemilik tanpa mengurutkan ulang deklarasi di dalam bloknya.
- Jangan mengubah specificity atau hubungan selector `>`, descendant, `:first-child`, `:last-child`, attribute, `:hover`, `:focus-visible`, `:focus-within`, `:disabled`, `::before`, dan `::after`.
- Jangan memindahkan selector result historis dari media 767px ke Contact; stylesheet OrderTracking terbaru telah memuat deklarasi result tersebut.
- `@property --contact-rectangle-angle` adalah registrasi bersama untuk beam Contact. Pertahankan satu definisi saja dan jangan mengubah syntax/inheritance/initial value.
- Pemindahan keyframe ke CSS Module dapat mengubah nama terkompilasi. Semua referensi `animation` harus tetap berada dalam module yang sama dengan keyframe atau memakai pemetaan yang diverifikasi; jangan mengubah nama/value animasi tanpa persetujuan.
- Perubahan helper class dapat berdampak sekaligus pada Contact dan FinalCta.

## 9. File tahap pemulihan setelah blocker diselesaikan

Jika persetujuan nanti diberikan untuk pemisahan Contact dan kontrak class helper:

- Buat `COMPANY_PROFILE/Contact/Contact.module.css` untuk Contact-only rules yang dinyatakan di bagian 1.
- Ubah `components/sections/hero-section.module.css` untuk mengembalikan modal tracking yang hilang serta mempertahankan shared helper styles sesuai strategi yang disetujui.
- Perubahan `components/sections/hero-section.tsx` dan pembuatan `COMPANY_PROFILE/Contact/Contact.tsx` hanya diperlukan bila tahap tersebut sekaligus mengekstrak Contact atau mengubah class/helper contract; itu memerlukan persetujuan tersendiri.
- Jangan ubah `COMPANY_PROFILE/OrderTracking/OrderTracking.module.css`, `COMPANY_PROFILE/FinalCta/FinalCta.module.css`, atau `app/global.css` untuk pemulihan ini.

## 10. Keputusan yang perlu disetujui sebelum pemulihan

1. Bagaimana class lokal Contact Module akan berinteraksi dengan class yang masih dikeluarkan stylesheet Hero pada VariableHoverText/GlitchIcon, khususnya selector mixed hover/focus dan reduced-motion.
2. Apakah tahap pemulihan hanya mengembalikan CSS modal/shared helper ke Hero sambil Contact tetap di stylesheet Hero untuk sementara, atau sekaligus membuat/menghubungkan Contact Module melalui perubahan komponen. Kedua pilihan memberi batas file berbeda; belum dipilih di sini.
3. Setelah batas itu dipilih, selector campuran dapat dipetakan final dan dipulihkan dengan sumber deklarasi `3abb24e` serta pengecualian result yang kini dimiliki OrderTracking.

`app/global.css` tidak perlu diubah: tidak ditemukan aturan Contact, modal tracking, VariableHoverText, GlitchIcon, `@property --contact-rectangle-angle`, atau keyframe Contact di sana.
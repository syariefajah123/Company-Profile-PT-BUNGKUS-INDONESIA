# Rencana Implementasi Pemulihan dan Pemindahan CSS Contact

## Tujuan dan batas

Rencana ini mengikuti Strategi C di `CONTACT-HELPER-CLASS-DECISION.md`, menggunakan deklarasi historis `3abb24e` yang dipetakan di `CONTACT-CSS-EXACT-MAP.md`, dan mengecualikan CSS result yang kini dimiliki `OrderTracking.module.css`.

Tidak ada file kode yang diubah saat membuat rencana ini. Implementasi berikutnya hanya dimulai setelah persetujuan. Tidak ada helper baru, selector global baru, atau perubahan `app/global.css`. Definisi JSX VariableHoverText dan GlitchIcon tetap di `hero-section.tsx`; FinalCta tetap menerima VariableHoverText melalui prop renderer.

## 1. Pemilik CSS dan file tujuan

### Masuk `COMPANY_PROFILE/Contact/Contact.module.css`

Pindahkan deklarasi historis Contact-only, tanpa mengubah property/value atau urutan deklarasi dalam blok:

- `.contactSection`, `.contactAmbient`, `.contactContainer`, `.contactGlass`, `.contactGlass::before`, `.contactGlass::after`.
- `.contactIntro`, `.contactEyebrow`, `.contactHeadingFrame`, `::before`/`::after` frame, `.contactHeading`, `.contactHeading span`, `.contactDescription`.
- `.contactInfoList`, `.contactInfoItem` dan `::before`/hover/focus selectors, `.contactInfoIcon` dan `::after`/hover/focus selectors, `.contactInfoCopy`, `small`, `strong` dan hover selector, `.contactInfoArrow` dan hover/focus selector.
- `.contactFormPanel` dan `::after`, `.contactForm`, `.contactFormHeader`, `.contactFormTitle`, `.contactFormSubtitle`, `.contactFieldsGrid`, `.contactField`, `.contactFieldFull`, `.contactField > span:first-child`, `.contactInput`, `.contactSelect`, `.contactTextarea`, placeholder/focus/option selectors, `.contactCharacterCount`.
- `.contactSubmit`, `::before`, child `span`, SVG, hover/focus selectors, `.contactPrivacy`.
- `.contactSuccess` dan `.contactSuccessIcon`, `.contactSuccessEyebrow`, `h3`, `.contactSuccessDescription`, `.contactSuccessActions`, `.contactSuccessActions .contactSubmit`, `.contactEmailButton`/`::before`/child/hover/focus selectors, `.contactEditButton`/hover/focus selectors.
- `.contactGlass[data-has-tracking="true"]` untuk shell Contact.
- Semua aturan Contact di media 1000px, 767px, 380px dan reduced-motion, setelah selector helper-only/modal/result dikeluarkan sesuai bagian 7.
- `@property --contact-rectangle-angle` dan keyframe `contactRectangleBeam`, `contactRectangleShine`, `contactAmbientMove`.
- Keyframe `contactIconGlitchA` dan `contactIconGlitchB`, karena hanya selector interaksi GlitchIcon Contact yang memanggilnya setelah pemisahan.

Deklarasi lengkap setiap selector dan media rule bersumber dari bagian 2–4 `CONTACT-CSS-EXACT-MAP.md`; tidak ada nilai CSS baru yang direncanakan.

### Tetap di `components/sections/hero-section.module.css`

- Base helper VariableHoverText: `.variableHoverText`, `.variableHoverText > span`, `.variableHoverText:hover > span`.
- Base helper GlitchIcon: `.glitchIcon`, `.glitchIconMain`, `.glitchIconLayer`, `.glitchIconLayerA`, `.glitchIconLayerB`.
- Semua selector modal `.trackingModal*`, `@keyframes trackingBackdropIn`, `@keyframes trackingModalIn`, modal `max-width: 600px`, reduced-motion modal.
- Tidak memindahkan class/keyframe Hero section lainnya.

Helper selector/keyframe historis ini harus dikembalikan dari `3abb24e`, karena tidak ada di stylesheet Hero saat ini. Nama class dan deklarasi helper tetap satu sumber untuk pemanggilnya.

### Tetap di `COMPANY_PROFILE/OrderTracking/OrderTracking.module.css`

Semua `.trackingResult*`, `.trackingTimeline*`, `.trackingStageBadge*`, state/child selectors, `trackingCurrentPulse`, `trackingConnectorFill`, dan breakpoint/reduced-motion result. Tidak disalin ke Contact.

### Tetap di `COMPANY_PROFILE/FinalCta/FinalCta.module.css`

Semua `.finalCta*`, `finalCtaMarquee`, breakpoint 900px/600px, dan reduced-motion FinalCta. Tidak disalin ke Contact atau Hero.

## 2. Kontrak VariableHoverText

JSX helper tetap seperti sekarang: root tetap membawa `styles.variableHoverText` dari Hero. Untuk setiap pemakaian VariableHoverText di Contact, tambahkan class lokal Contact melalui prop `className` yang sudah tersedia:

```tsx
<VariableHoverText
  text="088296573991"
  className={styles.variableHoverText}
/>
```

Terapkan pola yang sama pada seluruh pemakaian di Contact: nomor WhatsApp, email, label lokasi, tombol submit, tombol WhatsApp, dan tombol email. Implementasi helper saat ini menggabungkan class Hero dan `className` prop, sehingga output menjadi dua class lokal dari dua module tanpa mengubah elemen/span, urutan DOM, teks, aria-label, atau perilaku animasi.

FinalCta tidak berubah:

- Pemakaian biasa tetap memakai class helper Hero.
- Pemakaian `ORDER.` tetap menambahkan `styles.finalCtaAccent` melalui prop `className` yang sudah ada.
- Selector `.finalCtaHeadingLine > span` tetap cocok karena elemen root helper tetap span langsung di dalam heading line.
- Base helper CSS tetap satu sumber di Hero; tidak disalin ke FinalCta.

## 3. Kontrak GlitchIcon

`className` saat ini hanya menambah class pada root, sedangkan selector Contact perlu membedakan root, main icon, layer, layer A, dan layer B. Perubahan minimum yang direncanakan adalah mempertahankan `className` lama dan menambahkan prop opsional `classNames`:

```tsx
type GlitchIconProps = {
  Icon: LucideIcon;
  size?: number;
  className?: string;
  classNames?: {
    root?: string;
    main?: string;
    layer?: string;
    layerA?: string;
    layerB?: string;
  };
};
```

Class tambahan digabungkan pada node yang sudah ada, tidak membuat elemen baru:

```tsx
<span className={`${styles.glitchIcon} ${classNames?.root ?? ""} ${className ?? ""}`}>
  <Icon className={`${styles.glitchIconMain} ${classNames?.main ?? ""}`} ... />
  <Icon className={`${styles.glitchIconLayer} ${styles.glitchIconLayerA} ${classNames?.layer ?? ""} ${classNames?.layerA ?? ""}`} ... />
  <Icon className={`${styles.glitchIconLayer} ${styles.glitchIconLayerB} ${classNames?.layer ?? ""} ${classNames?.layerB ?? ""}`} ... />
</span>
```

`...` pada contoh hanya menandai props ikon existing yang tidak berubah: `size`, `strokeWidth={1.9}`, dan urutan atribut/elemen saat ini tetap dipertahankan. Pada tiap pemakaian GlitchIcon di Contact, kirim mapping berikut:

```tsx
classNames={{
  root: styles.glitchIcon,
  main: styles.glitchIconMain,
  layer: styles.glitchIconLayer,
  layerA: styles.glitchIconLayerA,
  layerB: styles.glitchIconLayerB,
}}
```

Dengan begitu base rules Hero masih cocok dengan class Hero pada node, sedangkan Contact parent-child selector memakai class Contact Module yang memang ditambahkan ke node terkait. Tidak ada perubahan pada ikon, ukuran, SVG props, accessibility (`aria-hidden`), urutan node, animasi, atau timing.

## 4. Perubahan JSX/props minimum

1. Pisahkan `ContactSection` menjadi default export `Contact` di `Contact.tsx`; JSX Contact dan urutan DOM-nya disalin tanpa rewrite.
2. Props Contact tetap `trackingOrder` dan `onTrackAnother`, lalu tambahkan renderer/helper dan nilai kontak sebagai props agar Contact tidak mengimpor runtime/type dari Hero:

```tsx
type ContactProps = {
  trackingOrder: TrackingOrderRecord | null;
  onTrackAnother: () => void;
  contactWhatsApp: string;
  contactEmail: string;
  contactMaps: string;
  VariableHoverText: ComponentType<VariableHoverTextProps>;
  GlitchIcon: ComponentType<GlitchIconProps>;
};
```

3. Pertahankan satu sumber konstanta kontak di Hero. Hero meneruskan nilai yang sama ke Contact dan Footer. Contact tidak mengimpor Hero; tidak ada circular dependency.
4. `Contact.tsx` dapat mengimpor `OrderTrackingResult` dan `TrackingOrderRecord` dari `COMPANY_PROFILE/OrderTracking/OrderTrackingResult` seperti dependency saat ini.
5. `hero-section.tsx` mengimpor Contact, meneruskan prop di atas dan mempertahankan posisi render semula. FinalCta tetap menerima helper yang sama.
6. Untuk mencegah type-only import cycle dari FinalCta, type `VariableHoverTextProps` yang dibutuhkan FinalCta tetap diekspor dari `hero-section.tsx`; type dapat didefinisikan di Contact contract lalu di-re-export oleh Hero, sementara Contact tidak mengimpor Hero.
7. GlitchIcon props contract dapat diekspor dari Contact contract dan diimpor type-only ke Hero, atau ditulis sebagai type di Hero dan diteruskan sebagai props; implementasi harus memilih satu arah dependency tanpa Contact mengimpor Hero.

Tidak ada helper baru. `GlitchIcon.classNames` adalah penambahan prop pada helper yang sudah ada, bukan komponen/helper tambahan.

## 5. Pemisahan selector campuran

Selector berikut harus menggunakan class lokal Contact pada parent dan class lokal helper yang disuntikkan melalui props:

- `.contactInfoItem:hover .variableHoverText > span`.
- `.contactSubmit:hover .variableHoverText > span`.
- `.contactEmailButton:hover .variableHoverText > span`.
- `.contactInfoItem:hover .glitchIconMain`, `.contactSubmit:hover .glitchIconMain`, `.contactEmailButton:hover .glitchIconMain`.
- Hover/focus `.glitchIconLayerA` dan `.glitchIconLayerB` di bawah `.contactInfoItem`, `.contactSubmit`, `.contactEmailButton`.
- `.contactSubmit > .glitchIcon` dan `.contactEmailButton > .glitchIcon`.

Selector tersebut tetap dengan hubungan descendant/child, pseudo-class, deklarasi, dan urutan selector historisnya; hanya class mapping yang berasal dari Contact Module, sehingga hash lokalnya satu module.

Reduced-motion Contact dipisah menjadi Contact/helper-context rules di Contact Module. Modal selectors tetap Hero; result selectors tetap OrderTracking. `contactGlass[data-has-tracking="true"]` dan cabang responsif shell Contact tetap Contact.

## 6. Selector/modal/tracking yang tetap

- Modal: seluruh `.trackingModal*`, `trackingBackdropIn`, `trackingModalIn`, media 600px, reduced-motion modal tetap Hero.
- Result: `.trackingResult*`, `.trackingTimeline*`, `.trackingStageBadge*`, `trackingCurrentPulse`, `trackingConnectorFill`, dan responsive/reduced-motion result tetap OrderTracking.
- Parent shell Contact `.contactGlass[data-has-tracking="true"]` masuk Contact Module.
- FinalCta tidak berubah; tidak ada modal/result selector yang dipindahkan ke FinalCta.

## 7. Deklarasi historis, urutan, dan nilai

- Salin selector dan declaration body dari commit `3abb24e` persis; jangan mengubah property/value, vendor prefix, timing, easing, transform, duration, opacity, atau urutan declaration.
- Pertahankan urutan deklarasi dalam tiap rule dan urutan keyframe stop.
- Pertahankan `@property --contact-rectangle-angle` persis: syntax `<angle>`, `inherits: false`, `initial-value: 0deg`.
- Pindahkan `contactRectangleBeam`, `contactRectangleShine`, dan `contactAmbientMove` bersama selector Contact yang memakainya.
- Letakkan `contactIconGlitchA/B` di Contact Module bersama selector contextual yang memanggilnya; base layout GlitchIcon tetap Hero.
- Pertahankan breakpoint 1000px, 767px, 380px dan reduced-motion Contact. Untuk group historis campuran, pertahankan declaration body dan urutan, tetapi pecah group selector menurut file pemilik: Contact/helper-context ke Contact, modal ke Hero, result ke OrderTracking.
- Jangan memulihkan aturan `.trackingResult*` historis dari media 767px/380px/reduced-motion; versi aktif di OrderTracking adalah pemiliknya.

## 8. File yang dibuat/diubah saat implementasi

**Dibuat:**

- `COMPANY_PROFILE/Contact/Contact.tsx`
- `COMPANY_PROFILE/Contact/Contact.module.css`

**Diubah:**

- `components/sections/hero-section.tsx`: import/pemanggilan Contact, pass constants/renderers, tambah class map GlitchIcon, pertahankan helper dan FinalCta renderer/type export.
- `components/sections/hero-section.module.css`: pulihkan CSS modal yang hilang dan base helper rules; singkirkan Contact-owned declarations setelah pindah.

**Tidak diubah:** `app/global.css`, `COMPANY_PROFILE/FinalCta/*`, `COMPANY_PROFILE/OrderTracking/*`, section lain, URL/nilai konstanta.

## 9. Risiko

- **Contact:** class map yang luput pada satu callsite dapat menghilangkan hover/focus/animasi. Cocokkan keenam callsite VariableHoverText dan semua callsite GlitchIcon dengan JSX historis.
- **FinalCta:** perubahan `VariableHoverText` renderer signature atau pemindahan base class dapat menghilangkan accent/hover; pertahankan prop `className`, base Hero class, dan `finalCtaAccent`.
- **Hover/focus:** specificity historis harus dipertahankan. Selector hover dan focus-visible layer glitch harus tetap mencakup semua parent yang sama.
- **Reduced motion:** pisahkan Contact/helper-context dari modal/result tanpa menghilangkan satu cabang; gunakan declaration historis exact.
- **CSS Modules:** hashed names berbeda antarfile; Contact parent/helper class tambahan diperlukan. Jangan mengandalkan kesamaan nama lokal.
- **Keyframes:** tempatkan keyframe di module yang sama dengan pemanggilannya agar name mapping lokal konsisten.
- **Props/types:** hindari runtime import Contact → Hero. Gunakan props renderers dari Hero ke Contact dan type-only dependency satu arah.
- **Behavior:** penambahan class tidak mengubah DOM/aksi, tetapi merupakan perubahan markup class contract; persetujuan eksplisit diperlukan sebelum implementasi.

## 10. Urutan perubahan aman dan validasi

Setiap langkah implementasi berdiri sendiri dan divalidasi sebelum lanjut. Hentikan urutan jika salah satu validasi gagal.

1. **Buat `Contact.module.css`** dari blok historis Contact-only; pisahkan helper base, modal, result. Jangan mengubah deklarasi. Validasi: `npx.cmd tsc --noEmit`, `npm.cmd run lint`, `npm.cmd run build`.
2. **Buat `Contact.tsx`** dengan JSX dan urutan DOM existing, props Contact, dan className/classNames helper. Validasi tiga perintah yang sama.
3. **Perbarui `hero-section.module.css`**: pulihkan modal/helper base dari `3abb24e`, hapus Contact-only rules yang telah masuk Contact Module, pertahankan properti global section lainnya. Validasi tiga perintah yang sama.
4. **Perbarui `hero-section.tsx`**: ekspor/reuse props types, pass constants/renderers, replace ContactSection call dengan Contact di posisi sama, tambah VariableHoverText/GlitchIcon contact class maps; jangan mengubah FinalCta/modal/tracking flow. Validasi tiga perintah yang sama.
5. **Pemeriksaan visual/interaksi** setelah compile: normal, hover tiap detail/tombol, keyboard focus, reduced motion, form/success state, hasil tracking hadir, FinalCta accent/hover, modal Hero terbuka/tertutup. Ini memeriksa behavior yang tidak dibuktikan tsc/lint/build.

Perintah validasi untuk tiap langkah, berurutan:

```text
npx.cmd tsc --noEmit
npm.cmd run lint
npm.cmd run build
```

## 11. Rollback

Jika build gagal atau visual berubah, hentikan sebelum langkah berikutnya. Kembalikan hanya perubahan dari langkah implementasi terakhir pada file yang disebut di langkah itu; jangan reset/restore seluruh working tree karena mungkin ada pekerjaan lain. Jika regresi berasal dari class mapping, hilangkan class map tambahan dan pulihkan selector Contact/helper ke satu stylesheet Hero seperti kondisi sebelum ekstraksi. Pertahankan konstanta, modal, result, FinalCta, dan perubahan user lain. Ulangi validasi setelah rollback.

## 12. Keputusan yang diminta

Sebelum implementasi, persetujuan diperlukan untuk:

1. Penambahan prop opsional `classNames` pada helper GlitchIcon dan lima class Contact yang ditambahkan ke node yang sudah ada.
2. Pass class Contact melalui `VariableHoverText.className` pada callsite Contact.
3. Pemindahan JSX Contact dan penambahan props renderer/constants untuk menghindari import/circular dependency.
4. Pemulihan helper base/modal CSS ke Hero dan pemindahan Contact-only CSS sesuai batas di atas.
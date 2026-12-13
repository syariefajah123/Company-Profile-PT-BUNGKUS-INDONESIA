# Audit Sisa HeroSection

## Cakupan dan kondisi yang diperiksa

Audit ini membaca kondisi project setelah pemindahan Contact. File kode tidak diubah. Target akhir yang direncanakan tetap:

```text
COMPANY_PROFILE/HeroSection/
├── HeroSection.tsx
└── HeroSection.module.css
```

Sumber saat ini adalah `components/sections/hero-section.tsx` dan `components/sections/hero-section.module.css`.

## 1. Semua kode yang masih berada di Hero

### Imports dan registrasi plugin

`hero-section.tsx` masih mengimpor React hooks/types (`useEffect`, `useRef`, `useState`, `CSSProperties`, `FormEvent`), `Image`, GSAP, `ScrollTrigger`, `useGSAP`, `SplitText`, `createPortal`, Framer Motion (`motion`, `useReducedMotion`), ikon Lucide (`MessageCircle`, `Package`, `Search`, `ArrowUpRight`, `LucideIcon`), stylesheet Hero, dan section yang dirangkai di halaman.

Section yang diimpor Hero: `BrandIntroduction`, `CompanyStatistics`, `OurPartners`, `ClientTestimonials`, `OurCapabilities`, `MeetOurTeam`, `Footer`, `ProductShowcase`, `FinalCta`, dan `Contact`. Hero juga mengimpor type `TrackingOrderRecord` dari OrderTracking serta type helper Contact. GSAP mendaftarkan `ScrollTrigger`, `useGSAP`, dan `SplitText` pada scope module.

### Utilitas WebGL dan latar belakang

- `vertexShader` dan `fragmentShader`: sumber shader WebGL untuk latar asap biru.
- `compileShader`: membuat, mengompilasi, memeriksa, dan menghapus shader bila gagal.
- `SmokeShaderBackground`: component lokal Hero yang membuat canvas WebGL, membuat program/buffer, mengukur canvas, menggambar frame, menjeda/menjalankan animasi, serta membersihkan resources dan listeners.
- `ACTIONS`: tiga link CTA (`#contact`, `#produk`, `#final-cta`) berikut teks dan ikon (`MessageCircle`, `Package`, `Search`). Handler mencegah navigasi default dan melakukan `scrollIntoView({behavior:"smooth", block:"center"})` ke id target.

### Helper dan konstanta yang masih di Hero

- `CONTACT_WHATSAPP`, `CONTACT_EMAIL`, `CONTACT_MAPS`: satu sumber nilai kontak yang diteruskan ke Contact dan Footer.
- `VariableHoverText`: definisi JSX masih di Hero; type-nya diambil/diekspor dari Contact agar FinalCta tetap dapat mengimpor type dari Hero. Helper membuat wrapper span ber-`aria-label`, lalu span per karakter dengan inline custom properties `--hover-weight`, `--hover-delay`, `--hover-lift`, `--hover-tilt`.
- `GlitchIcon`: definisi JSX masih di Hero; menerima `Icon`, `size`, `className`, dan `classNames` opsional. Class Hero untuk root/main/layer tetap dipasang; Contact juga mengirim class lokal untuk selector Contact.
- `CharacterV1`: tidak ditemukan sebagai deklarasi atau penggunaan dalam file Hero saat ini.
- Helper lain yang tersisa: `compileShader`, `SmokeShaderBackground`; tidak ada helper komponen Contact yang tertinggal setelah pemindahan.

## 2. Tracking state dan pemiliknya

`HeroSection` memiliki:

- `isTrackingModalOpen` untuk buka/tutup modal;
- `trackingSo` untuk nomor SO yang sedang diinput;
- `trackingMessage` untuk validasi/pesan modal;
- `trackingOrder: TrackingOrderRecord | null` untuk hasil tracking.

`trackingOrder` dimulai `null`. `setTrackingOrder` saat ini hanya dirujuk melalui `void setTrackingOrder` sebagai placeholder integrasi API/database; setter tidak dipanggil oleh handler modal saat ini. State tetap dimiliki Hero dan diteruskan ke Contact. Hero juga punya effect yang scroll ke `#tracking-result` saat `trackingOrder` berubah.

## 3. Modal tracking, portal, fokus, dan body scroll

Modal masih dikelola sepenuhnya Hero:

- `trackingInputRef` menunjuk ke input nomor SO.
- `trackingTriggerRef` menyimpan elemen pemicu dari callback FinalCta.
- `openTrackingModal` mengosongkan nomor SO dan pesan, lalu membuka modal.
- `closeTrackingModal` menutup modal.
- `handleTrackingSubmit` mencegah submit browser, trim dan uppercase nomor SO, menampilkan pesan jika kosong, atau pesan bahwa backend belum tersedia.
- Effect saat modal terbuka menyimpan overflow body sebelumnya, mengunci scroll dengan `document.body.style.overflow = "hidden"`, memfokus input pada `requestAnimationFrame`, memasang Escape handler, lalu pada cleanup mengembalikan overflow, membatalkan frame, melepas listener, dan mengembalikan fokus ke trigger.
- JSX modal dirender melalui `createPortal(..., document.body)`. Backdrop menutup modal hanya bila target pointer sama dengan currentTarget; klik di dialog menghentikan propagation.
- Input, label, submit/disabled state, pesan status, id/aria-describedby/aria-labelledby dan tombol close tetap berada di Hero.

Modal bukan bagian Contact dan tidak boleh ikut ketika Hero dipindahkan sebagai section.

## 4. Props dan callback lintas section

| Pemanggil | Props/callback yang dikirim | Pemilik dan catatan |
|---|---|---|
| `BrandIntroduction` | Tidak ada props | Section mandiri. |
| `CompanyStatistics` | Tidak ada props; saat ini ditulis sebagai JSX open/close dengan body kosong | Jangan mengubah markup saat pemindahan. |
| `ProductShowcase` | Tidak ada props | Data produknya diekspor dari file ProductShowcase. |
| `OurCapabilities` | Tidak ada props | Section mandiri. |
| `MeetOurTeam` | Tidak ada props | Section mandiri. |
| `OurPartners` | Tidak ada props | Section mandiri. |
| `ClientTestimonials` | Tidak ada props | Section mandiri; tidak menerima instance SplitText dari Hero. |
| `FinalCta` | `VariableHoverText` dan `onTrackOrder(trigger)` | Callback menyimpan `event.currentTarget` ke `trackingTriggerRef`, lalu membuka modal Hero. FinalCta tidak memiliki modal/state. |
| `Contact` | `trackingOrder`, `onTrackAnother`, `contactWhatsApp`, `contactEmail`, `contactMaps`, renderer `VariableHoverText`, renderer `GlitchIcon` | Callback membuka modal Hero; Contact merender OrderTrackingResult di dalamnya. Nilai kontak berasal dari konstanta Hero yang sama. |
| `Footer` | `currentYear`, `contactWhatsApp`, `contactEmail`, `contactMaps` | `currentYear` adalah prop Hero; nilai kontak sama dengan yang dikirim ke Contact. |

`OrderTrackingResult` tidak lagi dipanggil langsung oleh Hero; dipakai Contact dan tetap mendapat `order`/`onTrackAnother` dari Contact.

## 5. Hooks, refs, GSAP, selector data, timing, dan cleanup

### Hooks dan refs

Di `HeroSection`:

- `sectionRef` pada `<section id="beranda">`, menjadi scope `useGSAP`.
- `useReducedMotion()` mengatur animasi heading.
- `useState` menyimpan modal state, SO, message, dan trackingOrder.
- `trackingInputRef`, `trackingTriggerRef` untuk input/fokus modal.

Di `SmokeShaderBackground`:

- `canvasRef` dan `useEffect(..., [])` mengelola konteks WebGL dan cleanup.
- `window.matchMedia("(prefers-reduced-motion: reduce)")` dibaca saat effect berjalan; reduced-motion mencegah loop render terus berjalan.

### GSAP

`useGSAP` memakai `scope: sectionRef`; selector hanya mencari elemen dalam section Hero:

- `[data-stage]`, `[data-logo]`, `[data-title]`, `[data-cue]`, `[data-cta]`;
- semua `[data-product]` dan `[data-parallax]` melalui `gsap.utils.toArray` dengan root `section`.

`gsap.matchMedia()` membagi kondisi `reduce`, `mobile: (max-width: 767px)`, dan `desktop: (min-width: 768px)`. Pada semua kondisi dilakukan set nilai awal logo/title/cue/CTA. Dalam reduced-motion, product diset `autoAlpha: 0` dan animasi GSAP berikutnya tidak dibuat.

Di kondisi animasi normal:

- Logo `fromTo`: y -18, scale 0.92, blur 6px ke y 0/scale 1/blur 0; duration 1.2, delay 0.1, `power3.out`.
- Jarak Z product bergantung viewport: mobile far -1200/near 350; desktop far -1700/near 500.
- Formasi product dihitung dari ukuran stage, sudut `index * 137.5°`, radius berdasarkan dimensi stage/index, dan rotasi selang-seling.
- Timeline memakai ScrollTrigger `trigger: section`, `start: "top top"`, `end: "bottom bottom"`, `scrub: 0.65`, `invalidateOnRefresh: true`, `onRefreshInit: setPositions`.
- Title scale 1.35 pada duration 0.5 mulai 0.5; title fade duration 0.15 pada 0.85; cue fade duration 0.12 mulai 0; CTA fade/y -18 duration 0.22 mulai 0.06.
- Tiap product bergerak far-to-near dengan duration 0.55; start `(index / products.length) * 0.45`, opacity masuk 18% durasi, keluar 16% mulai 82% durasi.
- Pointer parallax memakai `gsap.quickTo` durasi 0.65 ease `power3.out`; skala posisi pointer 90px. Di mobile/touch tidak bergerak; pointerleave mengembalikan x/y ke 0.
- `media.revert()` dan cleanup listener pointermove/pointerleave dijalankan dari callback cleanup; konteks `useGSAP` mengelola revert animasi/ScrollTrigger sesuai scope.

### SplitText

`SplitText` diimpor dan didaftarkan di `gsap.registerPlugin`, tetapi tidak ada pembuatan instance atau pemanggilan `SplitText.create` di Hero terbaru. Komentar testimonial yang menyebut SplitText adalah sisa komentar; section testimonial sudah komponen terpisah.

## 6. Konstanta/data yang lintas section

- `PRODUCTS` diimpor dari `@/COMPANY_PROFILE/ProductShowcase/ProductShowcase` dan dipakai Hero untuk kartu produk pada stage 3D. ProductShowcase tetap sumber tunggal data.
- `CONTACT_WHATSAPP`, `CONTACT_EMAIL`, `CONTACT_MAPS` tetap didefinisikan sekali di Hero dan diteruskan ke Contact/Footer.
- `TrackingOrderRecord` type berasal dari `@/COMPANY_PROFILE/OrderTracking/OrderTrackingResult`; Hero menggunakannya pada trackingOrder state.
- `VariableHoverTextProps` diekspor Hero untuk kebutuhan type-only FinalCta; definisi type bersumber dari Contact.
- `currentYear` datang dari pemanggil Hero dan diteruskan ke Footer.
- `ACTIONS`, shader strings, dan `compileShader` hanya dipakai Hero.

## 7. CSS yang masih tersisa dan kepemilikan

### Hero-only

Class Hero saat ini meliputi:

`.landingPage`, `.sharedBackground`, `.landingContent`, `.aurora`, `.aurora canvas`, `.aurora::after`, `.section`, `.stage`, `.logo`, `.logo img`, `.scene`, `.plane`, `.product`, `.productImage`, `.content`, `.titleBlock`, `.eyebrow`, `.heading`, `.heading > span`, `.heading .accent`, `.description`, `.actions`, `.actions a`, `.actions a::before`, `.actions a > svg`, `.actions a > span`, hover/focus actions dan child-nya, `.cue`, `.cue span`, `.headingLine`, `.headingText`, `.headingBold`, `.headingItalic`, `.headingItalicNavy`.

`.product` dan `.productImage` pada file ini adalah kartu stage 3D Hero, bukan selector ProductShowcase. Semua selector itu mencocokkan JSX Hero.

### Helper shared dan modal

- `.variableHoverText`, `.variableHoverText > span`, `.variableHoverText:hover > span`: base helper yang dipakai Contact dan FinalCta.
- `.glitchIcon`, `.glitchIconMain`, `.glitchIconLayer`, `.glitchIconLayerA`, `.glitchIconLayerB`: base GlitchIcon; helper hanya dipakai Contact saat ini.
- `.trackingModal*`, pseudo-element, hover/focus/disabled/focus-within: modal Hero.

### Global rules, keyframe, property, media

- Satu selector global eksplisit: `:global(*) { box-sizing: border-box; }`. Ia berdampak lintas section meski berada di Hero module; jangan menghapus atau mengubahnya saat memindahkan file.
- Keyframe aktif di Hero stylesheet: `trackingBackdropIn`, `trackingModalIn`.
- `@property`: tidak ada di Hero stylesheet saat ini. `--contact-rectangle-angle` sudah berada pada stylesheet Contact.
- Media query Hero: `max-width: 767px` untuk layout Hero dan CTA, `min-width: 768px` untuk scale content desktop, `max-width: 600px` untuk modal, dan beberapa `prefers-reduced-motion: reduce` blocks untuk CTA/heading/helper/modal.
- Selector parent-child/pseudo penting: `.aurora canvas`, `.aurora::after`, `.logo img`, `.heading > span`, `.heading .accent`, `.actions a::before`, `.actions a > svg`, `.actions a > span`, hover/focus selectors CTA, `.cue span`, serta `.trackingModalDialog::before`, `.trackingModalSubmit::before`, `.trackingModalSubmit > *`.
- Tidak ada selector Contact atau tracking result yang masih berada di stylesheet Hero setelah pemindahan Contact. Selector result tetap di OrderTracking.

## 8. Dependency pada section yang telah dipindahkan

- **ProductShowcase:** satu-satunya import data Hero adalah `PRODUCTS`; file ProductShowcase tidak boleh mengimpor Hero agar tidak terbentuk circular dependency.
- **FinalCta:** menerima helper VariableHoverText dari Hero dan type `VariableHoverTextProps` dari Hero. Callback tracking kembali ke Hero untuk membuka modal. FinalCta tidak memiliki CSS/helper copy.
- **Contact:** menerima state trackingOrder, callback buka modal, nilai kontak, dan renderer helper dari Hero. Contact tidak mengimpor Hero runtime.
- **OrderTrackingResult:** dirender oleh Contact; Hero hanya memiliki type TrackingOrderRecord untuk state.
- **Footer:** menerima year dan nilai kontak dari Hero.
- **BrandIntroduction, CompanyStatistics, OurCapabilities, MeetOurTeam, OurPartners, ClientTestimonials:** tidak memiliki props/state dari Hero saat ini.

## 9. Aman tetap di Hero dan bagian yang tidak boleh dipisah

Aman tinggal dalam `HeroSection.tsx` dan `HeroSection.module.css`:

- Hero markup/animasi panggung, ACTIONS, shader/WebGL background, dan lifecycle canvas.
- State `trackingOrder`, state modal, form SO/message, refs, handlers, effects, portal, dan CSS modal.
- `VariableHoverText`, `GlitchIcon` dan base style selama keduanya masih dipasok ke section lain.
- Imports/urutan komposisi section dan props lintas section.

Jangan pisahkan state `trackingOrder` dari modal/flow Hero. Jangan pindahkan portal, input, focus/Escape/scroll lock, atau `onTrackOrder` ke Contact/FinalCta. Jangan pecah useGSAP dari `sectionRef`/`data-*` target atau SmokeShaderBackground dari lifecycle canvas. Jangan menduplikasi PRODUCTS atau konstanta kontak.

## 10. Risiko pemindahan Hero

- **Urutan DOM:** modal portal dirender pada posisi JSX setelah hero, tetapi elemen portal masuk `document.body`; section lain tetap berurutan setelah Hero. Jangan mengganti portal atau urutan anak.
- **GSAP:** perubahan `sectionRef`/markup data selector dapat menyebabkan target tidak ditemukan, merusak initial states, posisi product, ScrollTrigger range, atau cleanup. Scope sekarang hanya section `#beranda`, bukan halaman penuh.
- **Tracking:** state dan callback harus tetap menjadi sumber modal yang sama. FinalCta menyimpan trigger untuk focus restore; Contact membuka modal lewat callback lain. Result tetap dirender oleh Contact saat state tersedia.
- **WebGL:** pindah component tanpa mengubah effect/cleanup berisiko membiarkan RAF, ResizeObserver, event listeners, shader/buffer/program tertahan.
- **CSS Modules:** import stylesheet baru akan mengubah hashes. Semua `styles.*` references pada Hero JSX harus cocok dengan stylesheet hasil pindah; helper class dari Hero juga dipakai FinalCta/Contact.
- **Global CSS scope:** `:global(*)` dalam module Hero memengaruhi seluruh aplikasi. Memindahkannya apa adanya ke HeroSection.module.css tetap memberi efek global; jangan mengganti/duplikasi di global stylesheet.
- **Breakpoint/reduced motion:** pertahankan batas 767/768, 600px, dan semua media groups; GSAP matchMedia breakpoint harus sinkron dengan behavior CSS yang ada.
- **SplitText:** plugin saat ini hanya didaftarkan tanpa penggunaan. Jangan menambahkan pemakaian atau menghapusnya sebagai optimasi dalam refactor copy-move.

## 11. Struktur final yang dituju

```text
COMPANY_PROFILE/HeroSection/
├── HeroSection.tsx
└── HeroSection.module.css
```

`HeroSection.tsx` nantinya memuat seluruh implementasi Hero yang saat ini ada di `components/sections/hero-section.tsx`, termasuk helper, state/modal/portal, shader/WebGL, GSAP, imports section, dan JSX komposisi. `HeroSection.module.css` memuat aturan Hero, base helper, modal, `:global(*)`, keyframe, dan media query yang saat ini berada di `components/sections/hero-section.module.css`.

Rencana ini tidak mengusulkan file helper/komponen tambahan, tidak memindahkan state atau helper, tidak mengubah section lain, dan tidak menghapus file sumber lama.
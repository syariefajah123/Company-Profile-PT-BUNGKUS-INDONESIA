# Audit Refactor Struktur File

Status: Tahap 1 (audit saja). Tidak ada kode yang dipindahkan dan tidak ada file lama yang diubah.

## Berkas yang ditinjau

- `components/sections/hero-section.tsx` (5.063 baris; seluruh file ditinjau)
- `components/sections/hero-section.module.css` (7.120 baris; seluruh file ditinjau)
- `app/page.tsx`, `app/layout.tsx`, `app/global.css`, `tsconfig.json`, `package.json`, `eslint.config.mjs`
- Dependency langsung: React/React DOM, `next/image`, GSAP, `@gsap/react`, `gsap/ScrollTrigger`, `gsap/SplitText`, Framer Motion, Lucide React, dan CSS module lokal. Tidak ada import lokal lain dari file sumber.
- Aset: `/images/hero/products/*`, `/images/brand/logo_bungkus.png`, empat gambar kapabilitas dari `/images/`, serta gambar tim/mitra yang jalurnya dibentuk dari data.

`page.tsx` hanya merender `<HeroSection />` di dalam `<main>`. `layout.tsx` mengimpor `./global.css`, memuat Geist dan metadata. Alias `@/*` mengarah ke root project.

## Section dan urutan sumber

1. Hero / beranda (`id="beranda"`, markup di `HeroSection`)
2. BrandIntroduction (`id="brand-introduction"`, termasuk company story)
3. CompanyStatistics (`id="company-statistics"`)
4. ProductShowcase (`id="produk"`, termasuk lightbox portal)
5. OurCapabilities (`id="our-capabilities"`)
6. MeetOurTeam (`id="meet-our-team"`)
7. OurPartners (`id="our-partners"`)
8. ClientTestimonials (`id="client-testimonials"`)
9. FinalCtaSection (`id="final-cta"`)
10. ContactSection (`id="contact"`)
11. OrderTrackingResult (markup kondisional)
12. Tracking modal (portal dari `HeroSection`)
13. FooterSection (`id="footer"`)

Urutan JSX: Hero, BrandIntroduction, CompanyStatistics, ProductShowcase, OurCapabilities, MeetOurTeam, OurPartners, ClientTestimonials, FinalCtaSection, ContactSection, hasil tracking kondisional, FooterSection. Modal tracking dirender lewat portal dari HeroSection. Urutan render ini harus dipertahankan ketika entry point kelak diperbarui, termasuk FinalCta sebelum Contact.

## Fungsi, type, konstanta, dan data

- Shader/background: `vertexShader`, `fragmentShader`, `compileShader`, `SmokeShaderBackground`.
- Brand: `PRODUCTS`, `ACTIONS`, `BrandIntroduction`.
- Statistik: `CharacterV1Props`, `CharacterV1`, `IconCharacterProps`, `CharacterV3`, `StatsMetricProps`, `StatsMetric`, `Bracket`, `COMPANY_METRICS`, `CompanyStatistics`.
- Showcase: `ProductShowcase`.
- Kapabilitas: `CAPABILITY_STEPS`, `OurCapabilities`.
- Tim/mitra: `TEAM_MEMBERS`, `PARTNER_LOGOS`, `MeetOurTeam`, `OurPartners`.
- Testimoni: `CLIENT_TESTIMONIALS`, `ClientTestimonials`.
- CTA/kontak: `CONTACT_WHATSAPP`, `CONTACT_EMAIL`, `CONTACT_MAPS`, `VariableHoverTextProps`, `VariableHoverText`, `GlitchIconProps`, `GlitchIcon`, `FinalCtaSection`, `ContactSection`.
- Tracking: `TrackingStageId`, `TrackingOrderRecord`, `formatTrackingDate`, `OrderTrackingResult`.
- Footer dan komposisi: `FooterSection`, default export `HeroSection`.
- Helper visual kecil tetap bersama section pemakainya: CharacterV1/V3, StatsMetric, Bracket, VariableHoverText, GlitchIcon, SmokeShaderBackground. Audit tidak menemukan alasan untuk menjadikannya berkas terpisah.

## State, props, hooks, refs, dan event handler

- `SmokeShaderBackground`: canvas ref dan effect untuk lifecycle WebGL, ResizeObserver, visibility/context events dan RAF.
- `BrandIntroduction`: section/visual refs; `useGSAP`; selector teks, box assembly/panels/flaps dan story; timeline entrance/folding/story serta cleanup ScrollTrigger.
- Character helpers memakai props bertipe serta `useTransform`. `StatsMetric` punya state `displayValue` dan effect; `CompanyStatistics` punya dua refs dan dua `useScroll` progress values.
- `ProductShowcase`: refs outer/stage/track/heading/wrappers/visuals, state produk terpilih, close-button ref, effect, GSAP/ScrollTrigger, lightbox dan portal. Stage dan modal terkait erat.
- `OurCapabilities`: refs section/scroll-area/stack/intro, `useReducedMotion`, `useScroll`, `useGSAP`, timeline ScrollTrigger dan cards.
- `ClientTestimonials`: active index, pause state, refs section/content/quote, pointer motion values/springs/transforms, effect, handlers, beberapa `useGSAP` dan ScrollTrigger.
- `ContactSection`: callback tracking dari parent, state form dan status prepared, handler input/submit, state sukses dan kontak interaktif.
- `OrderTrackingResult`: menerima record/handler dari parent dan menampilkan stage timeline.
- `FooterSection`: footer ref, state tahun, effect dan reveal GSAP/ScrollTrigger.
- `HeroSection`: section ref; state modal tracking, nomor SO, pesan/error dan hasil record; input ref serta trigger ref. Handler membuka/menutup/submit tracking, query hasil, memulihkan fokus/scroll, serta mengoordinasi Contact dan modal portal.
- Component dengan props eksplisit: CharacterV1, CharacterV3, StatsMetric, FinalCtaSection, ContactSection, OrderTrackingResult. Tidak ada perubahan props yang direncanakan.

## Dependency antar-section dan batas aman

- `PRODUCTS` dipakai hero dan ProductShowcase (juga data aksi/brand terkait); jangan pindahkan sendiri sebelum semua pemakaian ditangani.
- `ACTIONS` dan CSS `.actions` berbagi aturan dengan `.brandCta`; aturan selector gabungan harus tetap identik.
- Data statistik dan helper karakter/Bracket membentuk unit CompanyStatistics yang dapat dipindah bersama.
- `CAPABILITY_STEPS` mendukung OurCapabilities; Team, Partners, Testimonials, dan Footer punya data/markup sendiri. Secara React masing-masing relatif mandiri, tetapi CSS harus ikut lengkap.
- `CONTACT_*`, helper teks/icon, Final CTA dan Contact memiliki selector/animasi spesifik. Contact memakai callback tracking dari parent.
- Tracking tidak aman dipecah berdasarkan markup: modal, input, hasil, refs, callback, focus/scroll dan state utama berada di `HeroSection`; `OrderTrackingResult` menerima data/handler dari parent. Pertahankan pemilik state/handler, dan jika batas copy-move tidak jelas, hentikan bagian itu.
- `SmokeShaderBackground` punya lifecycle canvas lokal dan tetap di file HeroSection.
- GSAP section umumnya scope ke root sendiri, tetapi selector, markup dan CSS harus dipindah bersama. Tidak ada state/ref lintas section lain yang ditemukan.

## GSAP, ScrollTrigger, dan selector animasi

- Registrasi tingkat modul: `gsap.registerPlugin(ScrollTrigger, useGSAP, SplitText)`.
- GSAP/ScrollTrigger dipakai BrandIntroduction (SplitText/story dan box), ProductShowcase (reveal/timeline horizontal), OurCapabilities (stack), ClientTestimonials (reveal/quote), Footer (reveal), serta HeroSection (intro/produk/parallax). Pertahankan `useGSAP`, `gsap.matchMedia`, semua timeline, refresh/kill, cleanup, reduced-motion branch, selector dan konfigurasi secara persis.
- Selector brand: `[data-brand-experience]`, `[data-brand-copy]`, `[data-brand-line]`, `[data-brand-description]`, `[data-brand-cta]`, `[data-brand-box-assembly]`, `[data-brand-box="base|back|front|left|right|lid|tuck"]`, `[data-brand-box-flap]`, `[data-brand-box-shadow]`, `[data-company-story]`, `[data-story-heading]`, `[data-story-copy]`.
- Selector animasi lain mencakup product reveal/content/block/heading/stage/track/cards/planes, capability cards, testimonial elements, footer items, serta hero title/logo/cue/cta/products/planes. Root scope dan urutan anak menentukan target selector.

## CSS module

Class CSS module dikelompokkan untuk hero (`landingPage`, `sharedBackground`, `landingContent`, `aurora`, `section`, `stage`, `scene`, `plane`, `product`, `content`, `heading`, `actions`, `cue`), brand (`brand*`), statistics (`stats*`, `character*`, `bracket*`), showcase/lightbox (`product*`, `lightbox*`), capability (`capability*`), team (`team*`), partner (`partners*`), contact (`contact*`, `form*`), tracking (`tracking*`), Final CTA (`finalCta*`), testimonials (`testimonial*`), footer (`siteFooter*`). Semua class JSX menggunakan objek `styles`; nama class harus tetap identik.

- Ada `:global(*)` di awal module. Selector parent-child/descendant mencakup `.heading > span`, `.heading .accent`, `.actions a` bersama `.brandCta`, `.brandLineMask > span/strong/em`, `.brandBoxBack/Front > .brandBoxScore`, serta selector child testimonial/footer.
- Selector lintas area yang diketahui: `.actions a` dan `.brandCta`; `.contactGlass[data-has-tracking="true"]` berubah ketika hasil tracking aktif. Kedua aturan perlu mempertahankan cakupan/cascade.
- `@property`: `--contact-rectangle-angle` (baris 3803).
- Keyframes: `productLightboxFade`, `productLightboxEnter`, `productLightboxImageEnter`, `teamMarquee`, `partnersMarquee`, `contactRectangleBeam`, `contactRectangleShine`, `contactAmbientMove`, `contactIconGlitchA/B`, `trackingBackdropIn`, `trackingModalIn`, `trackingCurrentPulse`, `trackingConnectorFill`, `finalCtaMarquee`.
- Media query mencakup breakpoint 1100, 1024, 1000, 900, 767, 640, 639, 600, 390, 380 px; tinggi layar 720/760 px; hover/pointer; dan `prefers-reduced-motion`. Setiap kelompok memiliki aturan responsive/reduced-motion yang perlu ikut utuh.
- CSS hero aurora/gradient menu juga ada di `app/global.css` memakai `.hero-aurora*` dan `.hero-gradient-*`. Global CSS tidak boleh diubah atau dipindah.

## Bagian yang aman dipindahkan dan yang harus tetap bersama

- Kandidat awal paling sederhana berdasarkan dependency aktual: CompanyStatistics sebagai satu unit data/helper/state; berikutnya Team, Partners, Footer masing-masing bersama markup, CSS lengkap, media query, keyframes dan animasinya.
- Kandidat lanjutan: OurCapabilities dan ClientTestimonials, hanya jika seluruh hook/ref/GSAP, markup dan CSS selector terkait dipindah utuh.
- BrandIntroduction dan ProductShowcase lebih terikat data/helper lintas area atau animasi/portal; bukan pilihan pertama.
- Hero, Contact/FinalCta, OrderTracking, dan komposisi Footer lebih berisiko karena callback tracking, portal, data produk, selector gabungan, atau root HeroSection. Jangan memecah pemilik state/handler/modal tracking. Bila perlu mengubah struktur selain copy-move atau batasnya tidak jelas, berhenti dan laporkan.
- Membagi CSS menurut rentang teks saja berisiko karena selector gabungan, media query, keyframes, `@property`, cascade dan selector parent-child. Pemilik setiap aturan harus jelas sebelum pemindahan.

## Urutan pemindahan aman yang disarankan

1. Setelah audit disetujui, tampilkan dependency CompanyStatistics, pindahkan satu blok TSX dan seluruh CSS khusus statistik/karakter, lalu validasi sesuai instruksi sebelum melanjutkan.
2. Pindahkan Team, Partners, Footer satu per satu; setiap kali CSS dan motion terkait ikut utuh dan checkpoint menunggu validasi.
3. Pindahkan OurCapabilities dan ClientTestimonials setelah selector, responsive rules dan animasi dipetakan.
4. Pindahkan BrandIntroduction dan ProductShowcase setelah data/helper bersama dan portal dipastikan tetap utuh.
5. Evaluasi Contact, FinalCta, OrderTracking, dan Hero terakhir. Berhenti jika pemisahan tracking memerlukan perubahan selain copy-move atau batas aman tidak jelas.
6. Setelah semua section tervalidasi, baru perbarui `app/page.tsx` sesuai urutan JSX sumber. Pertahankan `app/layout.tsx`, `app/global.css`, serta import `./global.css`.

Belum ada build/lint yang dijalankan karena tahap ini hanya audit. Tahap 2 menunggu instruksi pengguna.

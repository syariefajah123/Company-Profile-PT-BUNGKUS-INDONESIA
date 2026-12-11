# Pemetaan CSS Contact Secara Persis

## 1. Sumber Historis

- Commit: `3abb24e` (`refactor: move final cta section`).
- CSS: `components/sections/hero-section.module.css` pada commit tersebut.
- JSX: `components/sections/hero-section.tsx` pada commit tersebut.
- Blok di bawah diekstrak dari stylesheet historis; deklarasi ditampilkan apa adanya.

## 2. Selector Contact Lengkap

```css
@keyframes contactRectangleBeam {
  to {
    --contact-rectangle-angle: 360deg;
  }
}
```

```css
@keyframes contactRectangleShine {
  0% {
    transform: translateX(-125%);
    opacity: 0;
  }
  18% {
    opacity: 0.7;
  }
  82% {
    opacity: 0.7;
  }
  100% {
    transform: translateX(125%);
    opacity: 0;
  }
}
```

```css
.contactSection {
  position: relative;
  isolation: isolate;
  width: 100%;
  padding: clamp(85px, 10vw, 145px) 24px;
  overflow: hidden;
  color: #142d55;
  background: transparent;
}
```

```css
/* Soft ambient light — keep the existing blue atmosphere visible. */

.contactAmbient {
  position: absolute;
  z-index: 0;
  top: 8%;
  left: 50%;
  width: min(1000px, 100vw);
  height: 850px;
  transform: translateX(-50%);
  border-radius: 50%;
  background:
    radial-gradient(
      ellipse at 25% 35%,
      rgba(91, 176, 218, 0.17),
      transparent 55%
    ),
    radial-gradient(
      ellipse at 75% 60%,
      rgba(117, 198, 224, 0.14),
      transparent 56%
    );
  filter: blur(72px);
  pointer-events: none;
  animation: contactAmbientMove 13s ease-in-out infinite alternate;
}
```

```css
@keyframes contactAmbientMove {
  from {
    transform: translate(-53%, -2%) scale(0.96);
  }

  to {
    transform: translate(-47%, 3%) scale(1.06);
  }
}
```

```css
/* MAIN LAYOUT */

.contactContainer {
  position: relative;
  z-index: 2;
  width: min(100%, 1280px);
  margin: 0 auto;
}
```

```css
.contactGlass {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
  align-items: center;
  gap: clamp(32px, 4vw, 64px);
  padding: 0;
  background: transparent;
  border: 0;
  border-radius: 0;
  box-shadow: none;
  backdrop-filter: none;
  -webkit-backdrop-filter: none;
}
```

```css
.contactGlass::before,
.contactGlass::after {
  display: none;
}
```

```css
/* LEFT SIDE — PLAIN CONTENT, NO GLASS CARD */

.contactIntro {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-width: 0;
  padding: 12px 0;
}
```

```css
.contactEyebrow,
.contactFormEyebrow,
.contactFormIcon,
.contactNote {
  display: none !important;
}
```

```css
.contactHeadingFrame {
  position: relative;
  isolation: isolate;
  width: fit-content;
  max-width: min(100%, 566px);
  margin: -12px -18px -15px -18px;
  padding: 12px 18px 15px;
  border-radius: 18px;
}
```

```css
.contactHeadingFrame::before,
.contactHeadingFrame::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
}
```

```css
.contactHeadingFrame::before {
  z-index: -1;
  border: 1px solid rgba(39, 135, 164, 0.12);
  background: transparent;
}
```

```css
.contactHeadingFrame::after {
  z-index: 2;
  padding: 1px;
  background: conic-gradient(
    from var(--contact-rectangle-angle),
    transparent 0deg 286deg,
    rgba(39, 135, 164, 0.10) 300deg,
    rgba(54, 163, 189, 0.86) 322deg,
    rgba(255, 255, 255, 0.96) 332deg,
    transparent 348deg 360deg
  );
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  animation: contactRectangleBeam 9s linear infinite;
  opacity: 0.88;
}
```

```css
.contactHeading {
  position: relative;
  z-index: 1;
  max-width: 530px;
  margin: 0;
  color: #142d55;
  font-family:
    var(--font-geist-sans, Arial),
    Helvetica,
    sans-serif;
  font-size: clamp(39px, 4.4vw, 64px);
  font-weight: 850;
  line-height: 1.04;
  letter-spacing: -0.075em;
}
```

```css
.contactHeading span {
  display: block;
  margin-top: 5px;
  color: #2787a4;
  font-family:
    Georgia,
    "Times New Roman",
    serif;
  font-size: 0.96em;
  font-weight: 400;
  font-style: italic;
  letter-spacing: -0.065em;
}
```

```css
.contactDescription {
  max-width: 460px;
  margin: 24px 0 34px;
  color: #637d96;
  font-family:
    var(--font-geist-sans, Arial),
    Helvetica,
    sans-serif;
  font-size: 14px;
  line-height: 1.95;
}
```

```css
/* CONTACT DETAILS — NO ROW CARD BACKGROUND */

.contactInfoList {
  display: grid;
  gap: 17px;
  width: 100%;
  max-width: 560px;
}
```

```css
.contactInfoItem {
  position: relative;
  display: flex;
  align-items: center;
  gap: 16px;
  width: fit-content;
  max-width: 100%;
  min-width: 0;
  padding: 7px 4px;
  overflow: visible;
  border: 0;
  border-radius: 14px;
  color: #17375b;
  background: transparent;
  box-shadow: none;
  backdrop-filter: none;
  -webkit-backdrop-filter: none;
  text-decoration: none;
  transition:
    transform 0.38s cubic-bezier(0.22, 1, 0.36, 1),
    color 0.3s ease;
}
```

```css
.contactInfoItem::before {
  display: none;
}
```

```css
.contactInfoItem:hover {
  transform: translateX(5px);
  border: 0;
  background: transparent;
  box-shadow: none;
}
```

```css
/* ICON TILE — subtle and interactive, not a full-width card */

.contactInfoIcon {
  position: relative;
  z-index: 1;
  isolation: isolate;
  display: grid;
  flex: 0 0 52px;
  width: 52px;
  height: 52px;
  place-items: center;
  border: 1px solid rgba(255, 255, 255, 0.58);
  border-radius: 16px;
  color: #2787a4;
  background: rgba(255, 255, 255, 0.24);
  box-shadow:
    0 5px 16px rgba(39, 135, 164, 0.055),
    inset 0 1px 0 rgba(255, 255, 255, 0.72);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  transition:
    transform 0.4s cubic-bezier(0.22, 1, 0.36, 1),
    background 0.35s ease,
    border-color 0.35s ease,
    box-shadow 0.35s ease;
}
```

```css
.contactInfoIcon::after {
  content: "";
  position: absolute;
  inset: 0;
  z-index: 3;
  padding: 1px;
  border-radius: inherit;
  background: conic-gradient(
    from var(--contact-rectangle-angle),
    transparent 0deg 286deg,
    rgba(39, 135, 164, 0.10) 300deg,
    rgba(54, 163, 189, 0.9) 322deg,
    rgba(255, 255, 255, 0.98) 332deg,
    transparent 348deg 360deg
  );
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  opacity: 0;
  pointer-events: none;
  animation: contactRectangleBeam 2.8s linear infinite;
  transition: opacity 0.25s ease;
}
```

```css
.contactInfoItem:hover .contactInfoIcon::after,
.contactInfoItem:focus-visible .contactInfoIcon::after {
  opacity: 1;
}
```

```css
.contactInfoItem:hover .contactInfoIcon {
  transform: translateY(-3px) rotate(-4deg);
  border-color: rgba(39, 135, 164, 0.32);
  background: rgba(255, 255, 255, 0.48);
  box-shadow:
    0 9px 22px rgba(39, 135, 164, 0.11),
    inset 0 1px 0 rgba(255, 255, 255, 0.9);
}
```

```css
.contactInfoCopy {
  position: relative;
  z-index: 1;
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 7px;
  min-width: 0;
}
```

```css
.contactInfoCopy small {
  color: #7890a6;
  font-family:
    var(--font-geist-sans, Arial),
    Helvetica,
    sans-serif;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.19em;
  text-transform: uppercase;
}
```

```css
.contactInfoCopy strong {
  overflow-wrap: anywhere;
  color: #17375b;
  font-family:
    var(--font-geist-sans, Arial),
    Helvetica,
    sans-serif;
  font-size: clamp(15px, 1.25vw, 18px);
  font-weight: 650;
  font-style: normal;
  line-height: 1.45;
  letter-spacing: -0.025em;
  transition: color 0.3s ease;
}
```

```css
.contactInfoItem:hover .contactInfoCopy strong {
  color: #2787a4;
}
```

```css
.contactInfoArrow {
  position: relative;
  z-index: 1;
  flex: 0 0 auto;
  color: #7d9aaf;
  transition:
    color 0.3s ease,
    transform 0.35s ease;
}
```

```css
.contactInfoItem:hover .contactInfoArrow {
  color: #2787a4;
  transform: translate(4px, -4px);
}
```

```css
.contactInfoItem:focus-visible {
  outline: 2px solid rgba(39, 135, 164, 0.52);
  outline-offset: 5px;
}
```

```css
/* VARIABLE FONT HOVER — LETTERS CHANGE WEIGHT IN A RANDOM STAGGER */

.variableHoverText {
  display: inline;
  white-space: inherit;
}
```

```css
.variableHoverText > span {
  display: inline-block;
  font: inherit;
  font-variation-settings: "wght" 650;
  transform: translate3d(0, 0, 0);
  transform-origin: 50% 75%;
  transition:
    font-weight 0.38s cubic-bezier(0.22, 1, 0.36, 1),
    font-variation-settings 0.38s cubic-bezier(0.22, 1, 0.36, 1),
    transform 0.38s cubic-bezier(0.22, 1, 0.36, 1);
  transition-delay: 0ms;
  will-change: font-variation-settings, transform;
}
```

```css
.variableHoverText:hover > span,
.contactInfoItem:hover .variableHoverText > span,
.contactSubmit:hover .variableHoverText > span,
.contactEmailButton:hover .variableHoverText > span {
  font-weight: var(--hover-weight, 900);
  font-variation-settings: "wght" var(--hover-weight, 900);
  transform:
    translate3d(0, var(--hover-lift, -2px), 0)
    rotate(var(--hover-tilt, 0deg));
  transition-delay: var(--hover-delay, 0ms);
}
```

```css
/* ICON GLITCH — CYAN / BLUE CHANNEL SPLIT ON HOVER */

.glitchIcon {
  position: relative;
  display: inline-grid;
  flex: 0 0 auto;
  width: 1.45em;
  height: 1.45em;
  place-items: center;
  color: currentColor;
  vertical-align: middle;
  isolation: isolate;
}
```

```css
.glitchIconMain,
.glitchIconLayer {
  grid-area: 1 / 1;
  width: 100%;
  height: 100%;
  overflow: visible;
}
```

```css
.glitchIconMain {
  position: relative;
  z-index: 2;
  transition: transform 0.3s ease;
}
```

```css
.glitchIconLayer {
  position: absolute;
  inset: 0;
  z-index: 1;
  opacity: 0;
  pointer-events: none;
}
```

```css
.glitchIconLayerA {
  color: #2787a4;
}
```

```css
.glitchIconLayerB {
  color: #9bdce9;
}
```

```css
.contactInfoItem:hover .glitchIconMain,
.contactSubmit:hover .glitchIconMain,
.contactEmailButton:hover .glitchIconMain {
  transform: scale(1.04);
}
```

```css
.contactInfoItem:hover .glitchIconLayerA,
.contactInfoItem:focus-visible .glitchIconLayerA,
.contactSubmit:hover .glitchIconLayerA,
.contactSubmit:focus-visible .glitchIconLayerA,
.contactEmailButton:hover .glitchIconLayerA,
.contactEmailButton:focus-visible .glitchIconLayerA {
  animation: contactIconGlitchA 480ms steps(2, end) 1;
}
```

```css
.contactInfoItem:hover .glitchIconLayerB,
.contactInfoItem:focus-visible .glitchIconLayerB,
.contactSubmit:hover .glitchIconLayerB,
.contactSubmit:focus-visible .glitchIconLayerB,
.contactEmailButton:hover .glitchIconLayerB,
.contactEmailButton:focus-visible .glitchIconLayerB {
  animation: contactIconGlitchB 480ms steps(2, end) 1;
}
```

```css
@keyframes contactIconGlitchA {
  0%,
  100% {
    opacity: 0;
    transform: translate(0, 0);
    clip-path: inset(50% 0 50% 0);
  }

  16% {
    opacity: 0.8;
    transform: translate(-2px, -1px);
    clip-path: inset(0 0 66% 0);
  }

  34% {
    opacity: 0.7;
    transform: translate(2px, 1px);
    clip-path: inset(32% 0 34% 0);
  }

  58% {
    opacity: 0.8;
    transform: translate(-1px, 2px);
    clip-path: inset(67% 0 0 0);
  }

  78% {
    opacity: 0.55;
    transform: translate(2px, -1px);
    clip-path: inset(22% 0 49% 0);
  }
}
```

```css
@keyframes contactIconGlitchB {
  0%,
  100% {
    opacity: 0;
    transform: translate(0, 0);
    clip-path: inset(50% 0 50% 0);
  }

  13% {
    opacity: 0.75;
    transform: translate(2px, 1px);
    clip-path: inset(8% 0 58% 0);
  }

  39% {
    opacity: 0.7;
    transform: translate(-2px, -1px);
    clip-path: inset(38% 0 30% 0);
  }

  62% {
    opacity: 0.8;
    transform: translate(1px, 2px);
    clip-path: inset(70% 0 0 0);
  }

  84% {
    opacity: 0.5;
    transform: translate(-1px, 0);
    clip-path: inset(18% 0 55% 0);
  }
}
```

```css
/* RIGHT SIDE — ONLY THIS PANEL USES LIQUID GLASS */

.contactFormPanel {
  position: relative;
  z-index: 1;
  isolation: isolate;
  min-width: 0;
  padding: clamp(28px, 3.2vw, 42px);
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.66);
  border-radius: 30px;
  background:
    linear-gradient(
      145deg,
      rgba(255, 255, 255, 0.38),
      rgba(235, 246, 251, 0.19)
    );
  box-shadow:
    0 18px 48px rgba(39, 87, 125, 0.055),
    inset 0 1px 0 rgba(255, 255, 255, 0.72);
  backdrop-filter: blur(23px) saturate(140%);
  -webkit-backdrop-filter: blur(23px) saturate(140%);
}
```

```css
.contactFormPanel::after {
  content: "";
  position: absolute;
  inset: 0;
  z-index: 2;
  padding: 1px;
  border-radius: inherit;
  background: conic-gradient(
    from var(--contact-rectangle-angle),
    transparent 0deg 286deg,
    rgba(39, 135, 164, 0.10) 300deg,
    rgba(54, 163, 189, 0.88) 322deg,
    rgba(255, 255, 255, 0.98) 332deg,
    transparent 348deg 360deg
  );
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  pointer-events: none;
  animation: contactRectangleBeam 8s linear infinite;
  opacity: 0.82;
}
```

```css
/* FORM */

.contactForm {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: 19px;
  width: 100%;
}
```

```css
.contactFormHeader {
  display: block;
  margin-bottom: 8px;
}
```

```css
.contactFormTitle {
  margin: 0;
  color: #17345d;
  font-family:
    var(--font-geist-sans, Arial),
    Helvetica,
    sans-serif;
  font-size: clamp(28px, 2.6vw, 38px);
  font-weight: 850;
  line-height: 1.1;
  letter-spacing: -0.065em;
}
```

```css
.contactFormSubtitle {
  margin: 10px 0 0;
  color: #8196a9;
  font-size: 12px;
  line-height: 1.7;
}
```

```css
/* INPUT GRID */

.contactFieldsGrid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 17px;
}
```

```css
.contactField {
  display: flex;
  flex-direction: column;
  gap: 9px;
  min-width: 0;
}
```

```css
.contactFieldFull {
  width: 100%;
}
```

```css
.contactField > span:first-child {
  color: #405f7e;
  font-family:
    var(--font-geist-sans, Arial),
    Helvetica,
    sans-serif;
  font-size: 11px;
  font-weight: 750;
  letter-spacing: -0.01em;
}
```

```css
/* INPUTS — LIGHTER AND MORE TRANSPARENT */

.contactInput,
.contactSelect,
.contactTextarea {
  display: block;
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  padding: 14px 15px;
  outline: none;
  border: 1px solid rgba(122, 168, 192, 0.23);
  border-radius: 14px;
  color: #17345d;
  background: rgba(255, 255, 255, 0.29);
  font-family:
    var(--font-geist-sans, Arial),
    Helvetica,
    sans-serif;
  font-size: 12px;
  box-shadow: inset 0 1px 4px rgba(53, 102, 135, 0.025);
  transition:
    border-color 0.3s ease,
    background 0.3s ease,
    box-shadow 0.3s ease;
}
```

```css
.contactInput,
.contactSelect {
  min-height: 51px;
}
```

```css
.contactTextarea {
  min-height: 125px;
  resize: vertical;
  line-height: 1.8;
}
```

```css
.contactInput::placeholder,
.contactTextarea::placeholder {
  color: #8fa8ba;
}
```

```css
.contactInput:focus,
.contactSelect:focus,
.contactTextarea:focus {
  border-color: rgba(39, 135, 164, 0.62);
  background: rgba(255, 255, 255, 0.48);
  box-shadow:
    0 0 0 4px rgba(39, 135, 164, 0.065),
    0 8px 24px rgba(39, 135, 164, 0.055);
}
```

```css
.contactSelect {
  cursor: pointer;
}
```

```css
.contactSelect option {
  color: #17345d;
  background: #ffffff;
}
```

```css
/* CHARACTER COUNTER */

.contactCharacterCount {
  align-self: flex-end;
  color: #91a6b8;
  font-size: 10px;
  font-weight: 500;
}
```

```css
/* SUBMIT BUTTON */

.contactSubmit {
  position: relative;
  isolation: isolate;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  width: 100%;
  min-height: 56px;
  padding: 14px 22px;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.35);
  border-radius: 16px;
  color: #ffffff;
  background: linear-gradient(
    110deg,
    #17345d 0%,
    #236d91 60%,
    #2787a4 100%
  );
  font-family:
    var(--font-geist-sans, Arial),
    Helvetica,
    sans-serif;
  font-size: 13px;
  font-weight: 800;
  text-decoration: none;
  box-shadow:
    0 12px 28px rgba(28, 79, 117, 0.15),
    inset 0 1px 0 rgba(255, 255, 255, 0.22);
  cursor: pointer;
  transition:
    transform 0.35s ease,
    box-shadow 0.35s ease,
    filter 0.35s ease;
}
```

```css
.contactSubmit::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: 0;
  border-radius: inherit;
  background: linear-gradient(
    108deg,
    transparent 25%,
    rgba(255, 255, 255, 0.28) 48%,
    transparent 70%
  );
  transform: translateX(-125%);
  opacity: 0;
  pointer-events: none;
}
```

```css
.contactSubmit > span,
.contactSubmit > .glitchIcon {
  position: relative;
  z-index: 1;
}
```

```css
.contactSubmit:hover::before,
.contactSubmit:focus-visible::before {
  animation: contactRectangleShine 850ms ease-out 1;
}
```

```css
.contactSubmit:hover {
  transform: translateY(-3px);
  filter: brightness(1.06);
  box-shadow:
    0 16px 32px rgba(28, 79, 117, 0.20),
    inset 0 1px 0 rgba(255, 255, 255, 0.25);
}
```

```css
.contactSubmit svg {
  flex: 0 0 auto;
}
```

```css
.contactSubmit:focus-visible,
.contactEmailButton:focus-visible,
.contactEditButton:focus-visible {
  outline: 3px solid rgba(39, 135, 164, 0.55);
  outline-offset: 4px;
}
```

```css
.contactPrivacy {
  margin: -8px 0 0;
  color: #91a5b7;
  font-family:
    var(--font-geist-sans, Arial),
    Helvetica,
    sans-serif;
  font-size: 10px;
  line-height: 1.65;
  text-align: center;
}
```

```css
/* SUCCESS STATE */

.contactSuccess {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 490px;
  padding: 20px 0;
  text-align: center;
}
```

```css
.contactSuccessIcon {
  display: grid;
  width: 76px;
  height: 76px;
  place-items: center;
  margin-bottom: 22px;
  border: 1px solid rgba(255, 255, 255, 0.72);
  border-radius: 25px;
  color: #2787a4;
  background: rgba(255, 255, 255, 0.42);
  box-shadow:
    0 10px 28px rgba(39, 135, 164, 0.08),
    inset 0 1px 0 rgba(255, 255, 255, 0.85);
}
```

```css
.contactSuccessEyebrow {
  margin: 0 0 12px;
  color: #2787a4;
  font-size: 9px;
  font-weight: 800;
  letter-spacing: 0.22em;
}
```

```css
.contactSuccess h3 {
  margin: 0;
  color: #17345d;
  font-size: clamp(23px, 2.5vw, 30px);
  font-weight: 850;
  line-height: 1.2;
  letter-spacing: -0.05em;
}
```

```css
.contactSuccessDescription {
  max-width: 380px;
  margin: 15px auto 25px;
  color: #71889d;
  font-size: 12px;
  line-height: 1.85;
}
```

```css
.contactSuccessActions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  width: 100%;
}
```

```css
.contactSuccessActions .contactSubmit {
  min-height: 54px;
  font-size: 11px;
}
```

```css
.contactEmailButton {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  min-width: 0;
  min-height: 54px;
  padding: 12px 15px;
  border: 1px solid rgba(39, 135, 164, 0.22);
  border-radius: 15px;
  color: #236d91;
  background: rgba(255, 255, 255, 0.38);
  font-family:
    var(--font-geist-sans, Arial),
    Helvetica,
    sans-serif;
  font-size: 11px;
  font-weight: 800;
  text-decoration: none;
  transition:
    background 0.3s ease,
    transform 0.3s ease,
    box-shadow 0.3s ease;
}
```

```css
.contactEmailButton::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: 0;
  border-radius: inherit;
  background: linear-gradient(
    108deg,
    transparent 25%,
    rgba(255, 255, 255, 0.65) 48%,
    transparent 70%
  );
  transform: translateX(-125%);
  opacity: 0;
  pointer-events: none;
}
```

```css
.contactEmailButton > span,
.contactEmailButton > .glitchIcon {
  position: relative;
  z-index: 1;
}
```

```css
.contactEmailButton:hover::before,
.contactEmailButton:focus-visible::before {
  animation: contactRectangleShine 850ms ease-out 1;
}
```

```css
.contactEmailButton:hover {
  transform: translateY(-3px);
  background: rgba(255, 255, 255, 0.62);
  box-shadow: 0 10px 24px rgba(39, 135, 164, 0.075);
}
```

```css
.contactEditButton {
  margin-top: 22px;
  padding: 9px 13px;
  border: 0;
  color: #71889d;
  background: transparent;
  font-family:
    var(--font-geist-sans, Arial),
    Helvetica,
    sans-serif;
  font-size: 11px;
  cursor: pointer;
  transition: color 0.3s ease;
}
```

```css
.contactEditButton:hover {
  color: #2787a4;
}
```

```css
/* =====================================================
   ORDER TRACKING RESULT — INSIDE HOMEPAGE CONTACT SECTION
===================================================== */

.contactGlass[data-has-tracking="true"] {
  align-items: start;
}
```

## 3. Keyframe dan @property

```css
@property --contact-rectangle-angle {
  syntax: "<angle>";
  inherits: false;
  initial-value: 0deg;
}
```

```css
@keyframes contactRectangleBeam {
  to {
    --contact-rectangle-angle: 360deg;
  }
}
```

```css
@keyframes contactRectangleShine {
  0% {
    transform: translateX(-125%);
    opacity: 0;
  }
  18% {
    opacity: 0.7;
  }
  82% {
    opacity: 0.7;
  }
  100% {
    transform: translateX(125%);
    opacity: 0;
  }
}
```

```css
@keyframes contactAmbientMove {
  from {
    transform: translate(-53%, -2%) scale(0.96);
  }

  to {
    transform: translate(-47%, 3%) scale(1.06);
  }
}
```

```css
@keyframes contactIconGlitchA {
  0%,
  100% {
    opacity: 0;
    transform: translate(0, 0);
    clip-path: inset(50% 0 50% 0);
  }

  16% {
    opacity: 0.8;
    transform: translate(-2px, -1px);
    clip-path: inset(0 0 66% 0);
  }

  34% {
    opacity: 0.7;
    transform: translate(2px, 1px);
    clip-path: inset(32% 0 34% 0);
  }

  58% {
    opacity: 0.8;
    transform: translate(-1px, 2px);
    clip-path: inset(67% 0 0 0);
  }

  78% {
    opacity: 0.55;
    transform: translate(2px, -1px);
    clip-path: inset(22% 0 49% 0);
  }
}
```

```css
@keyframes contactIconGlitchB {
  0%,
  100% {
    opacity: 0;
    transform: translate(0, 0);
    clip-path: inset(50% 0 50% 0);
  }

  13% {
    opacity: 0.75;
    transform: translate(2px, 1px);
    clip-path: inset(8% 0 58% 0);
  }

  39% {
    opacity: 0.7;
    transform: translate(-2px, -1px);
    clip-path: inset(38% 0 30% 0);
  }

  62% {
    opacity: 0.8;
    transform: translate(1px, 2px);
    clip-path: inset(70% 0 0 0);
  }

  84% {
    opacity: 0.5;
    transform: translate(-1px, 0);
    clip-path: inset(18% 0 55% 0);
  }
}
```

## 4. Media Query

```css
@media (max-width: 1000px) {
  .contactGlass {
    grid-template-columns:
      minmax(0, 0.88fr)
      minmax(0, 1.12fr);
    gap: 25px;
    padding: 0;
  }

  .contactHeading {
    font-size: clamp(36px, 4.5vw, 49px);
  }

  .contactFormPanel {
    padding: 25px 21px;
  }

  .contactInfoItem {
    gap: 12px;
    padding: 7px 2px;
  }

  .contactInfoCopy strong {
    font-size: 15px;
  }
}
```

```css
@media (max-width: 767px) {
  .contactSection {
    padding: 78px 17px 90px;
  }

  .contactGlass {
    grid-template-columns: minmax(0, 1fr);
    gap: 35px;
    padding: 0;
    border: 0;
    border-radius: 0;
    background: transparent;
    box-shadow: none;
  }

  .contactIntro {
    padding: 0;
  }

  .contactHeading {
    max-width: 480px;
    font-size: clamp(39px, 10vw, 54px);
  }

  .contactDescription {
    margin: 18px 0 25px;
    font-size: 13px;
  }

  .contactInfoList {
    gap: 11px;
  }

  .contactInfoItem {
    padding: 6px 2px;
    border-radius: 12px;
  }

  .contactInfoIcon {
    flex-basis: 46px;
    width: 46px;
    height: 46px;
    border-radius: 14px;
  }

  .contactInfoCopy strong {
    font-size: 15px;
  }

  .contactFormPanel {
    padding: 25px 19px;
    border-radius: 23px;
    background:
      linear-gradient(
        145deg,
        rgba(255, 255, 255, 0.43),
        rgba(243, 245, 246, 0.25)
      );
  }

  .contactForm {
    gap: 17px;
  }

  .contactFormTitle {
    font-size: 27px;
  }

  .contactFieldsGrid {
    grid-template-columns: minmax(0, 1fr);
    gap: 16px;
  }

  .contactFieldFull {
    grid-column: auto;
  }

  .contactInput,
  .contactSelect {
    min-height: 49px;
  }

  .contactSuccess {
    min-height: 390px;
  }

  .contactSuccessActions {
    grid-template-columns: minmax(0, 1fr);
  }
}
```

```css
@media (max-width: 380px) {
  .contactSection {
    padding-right: 12px;
    padding-left: 12px;
  }

  .contactFormPanel {
    padding: 20px 14px;
    border-radius: 20px;
  }

  .contactInfoItem {
    gap: 11px;
    padding: 6px 1px;
  }

  .contactInfoCopy strong {
    font-size: 14px;
  }

  .contactHeading {
    font-size: 38px;
  }
}
```

```css
@media (prefers-reduced-motion: reduce) {
  .contactAmbient {
    animation: none;
  }

  .contactHeadingFrame::after,
  .contactInfoIcon::after {
    animation: none;
    opacity: 0.35;
  }

  .contactSubmit::before,
  .contactEmailButton::before {
    animation: none;
    opacity: 0;
  }

  .contactInfoItem,
  .contactInfoIcon,
  .contactInfoArrow,
  .variableHoverText > span,
  .glitchIconMain,
  .contactSubmit,
  .contactEmailButton,
  .contactEditButton {
    transition: none;
  }

  .contactInfoItem:hover .glitchIconLayerA,
  .contactInfoItem:hover .glitchIconLayerB,
  .contactInfoItem:focus-visible .glitchIconLayerA,
  .contactInfoItem:focus-visible .glitchIconLayerB,
  .contactSubmit:hover .glitchIconLayerA,
  .contactSubmit:hover .glitchIconLayerB,
  .contactSubmit:focus-visible .glitchIconLayerA,
  .contactSubmit:focus-visible .glitchIconLayerB,
  .contactEmailButton:hover .glitchIconLayerA,
  .contactEmailButton:hover .glitchIconLayerB,
  .contactEmailButton:focus-visible .glitchIconLayerA,
  .contactEmailButton:focus-visible .glitchIconLayerB {
    animation: none;
    opacity: 0;
  }
}
```

```css
@media (max-width: 600px) {
  .trackingModalBackdrop {
    padding: 14px;
  }

  .trackingModalDialog {
    padding: 29px 21px;
    border-radius: 23px;
  }

  .trackingModalTitle {
    font-size: 33px;
  }
}
```

```css
@media (max-width: 767px) {
  .contactGlass[data-has-tracking="true"] {
    align-items: stretch;
  }

  .trackingResultSection {
    width: 100%;
    margin: 0;
  }

  .trackingResultHeader {
    gap: 13px;
    margin-bottom: 21px;
  }

  .trackingResultTitle {
    font-size: clamp(35px, 10vw, 45px);
  }

  .trackingResultDescription {
    font-size: 11px;
  }

  .trackingResultMetaGrid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 7px 12px;
  }

  .trackingTimelineSection {
    margin-top: 25px;
    padding-top: 21px;
  }

  .trackingTimelineHeader {
    align-items: flex-start;
  }

  .trackingTimelineHeader h3 {
    font-size: 17px;
  }

  .trackingTimelineItem {
    grid-template-columns: 28px minmax(0, 1fr);
    column-gap: 10px;
    min-height: 78px;
    padding-bottom: 18px;
  }

  .trackingTimelineMarker {
    width: 26px;
    height: 26px;
  }

  .trackingTimelineConnector {
    top: 29px;
  }

  .trackingTimelineHeading {
    align-items: flex-start;
    flex-direction: column;
    gap: 6px;
  }
}
```

```css
@media (max-width: 380px) {
  .trackingResultMetaGrid {
    grid-template-columns: minmax(0, 1fr);
  }

  .trackingResultHeaderActions {
    align-items: flex-start;
  }

  .trackingTimelineHeader {
    flex-direction: column;
    align-items: flex-start;
    gap: 7px;
  }
}
```

```css
@media (prefers-reduced-motion: reduce) {
  .trackingModalBackdrop,
  .trackingModalDialog {
    animation: none;
  }

  .trackingModalClose,
  .trackingModalInputWrap,
  .trackingModalSubmit,
  .trackingResultSearchButton {
    transition: none;
  }

  .trackingTimelineCurrentDot {
    animation: none;
  }

  .trackingTimelineConnector[data-state="completed"] {
    animation: none;
    transform: translateX(-50%) scaleY(1);
  }
}
```
```

## 5. Selector Campuran

- Aturan `.variableHoverText*` adalah helper VariableHoverText; pemakaian Contact ikut aturan kontekstual `.contactInfoItem`, `.contactSubmit`, dan `.contactEmailButton`.
- Aturan `.glitchIcon*` adalah helper GlitchIcon; cabang selector ber-parent Contact mengatur interaksi Contact.
- Aturan `.contactGlass[data-has-tracking="true"]` mengatur shell Contact saat result aktif; `.trackingResult*` mengatur isi result.
- Aturan `.trackingModal*` adalah modal Hero. Aturan FinalCta bukan bagian blok Contact; tetap berada di stylesheet FinalCta.

## 6. Perbandingan dengan Kondisi Saat Ini

- `hero-section.module.css`: Contact, helper, `@property`, dan keyframe Contact tidak ditemukan. Modal hanya menyisakan reduced-motion fragment: .trackingModalBackdrop,; .trackingModalDialog {; .trackingModalClose,; .trackingModalInputWrap,; .trackingModalSubmit {.
- `FinalCta.tsx`: menerima `VariableHoverText` sebagai prop renderer dan mengimpor `VariableHoverTextProps` dari Hero.
- `FinalCta.module.css`: .finalCtaSection {, .finalCtaMarquee {, .finalCtaMarqueeTrack {, animation: finalCtaMarquee 42s linear infinite;, .finalCtaMarqueeTrack span {, .finalCtaMarqueeStatic {, @keyframes finalCtaMarquee {, .finalCtaContent {, .finalCtaBadge {, .finalCtaBadgeDot {, .finalCtaHeading {, .finalCtaHeadingLine {, .finalCtaHeadingLine > span {, .finalCtaAccent {, .finalCtaNote {, .finalCtaButton {, .finalCtaButton:hover {, .finalCtaButton:focus-visible {, .finalCtaFootnote {, .finalCtaHeading {, .finalCtaMarqueeTrack span {, .finalCtaSection {, .finalCtaHeading {, .finalCtaNote {, .finalCtaButton {, .finalCtaMarqueeTrack span {, .finalCtaMarqueeTrack {, .finalCtaButton {.
- `OrderTracking.module.css`: sudah memiliki result/timeline selectors, keyframe `trackingCurrentPulse` dan `trackingConnectorFill`, breakpoint 1000/767/380px, serta reduced-motion result.
- `OrderTrackingResult.tsx`: JSX menggunakan `trackingResult*`, `trackingTimeline*`, dan `trackingStageBadge*`; result tetap dirender di dalam Contact saat `trackingOrder` tersedia.

## 7. Pemetaan File Target

- Contact layout/form/success, `.contactGlass[data-has-tracking="true"]`, Contact keyframes/property, dan media Contact → `Contact.module.css` setelah pemulihan disetujui.
- `.trackingModal*`, keyframe modal, media 600px, dan reduced-motion modal → tetap di `hero-section.module.css`.
- `.trackingResult*`, `.trackingTimeline*`, `.trackingStageBadge*`, result keyframes/media/reduced-motion → tetap di `OrderTracking.module.css`.
- `.finalCta*` dan `finalCtaMarquee` → tetap di `FinalCta.module.css`.
- `.variableHoverText*` dan `.glitchIcon*` → helper shared/Contact; perlu keputusan implementasi agar mapping CSS Module tetap berfungsi pada pemakai lintas file.

## 8. Risiko dan Keputusan yang Membutuhkan Persetujuan

- Selector gabungan dalam media/reduced-motion harus dipisahkan berdasarkan pemilik tanpa mengubah deklarasi, urutan, specificity, atau behavior.
- `.variableHoverText` digunakan Contact dan FinalCta. CSS Module Contact tidak otomatis membuat class yang sama dapat dipakai FinalCta; strategi shared helper/mapping perlu disepakati.
- Child/descendant selectors, pseudo-element, `:hover`, `:focus-visible`, `:focus-within`, `:disabled`, dan selector attribute harus tetap cocok dengan nesting JSX.
- Result CSS sudah berada di OrderTracking dan tidak boleh diduplikasi. Selector shell `.contactGlass[data-has-tracking="true"]` tetap milik Contact.
- Modal tetap berada di Hero; seluruh selector dan aturan responsif/reduced-motion modal perlu dipertahankan di stylesheet Hero.
- Belum dilakukan pemulihan atau perubahan kode dalam tugas ini.

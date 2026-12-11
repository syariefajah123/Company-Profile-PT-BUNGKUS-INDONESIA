"use client";

import { createPortal } from "react-dom";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { SplitText } from "gsap/SplitText";
import styles from "./ProductShowcase.module.css";

gsap.registerPlugin(ScrollTrigger, useGSAP, SplitText);
export const PRODUCTS = [
  {
    file: "produk-2.png",
    title: "Gelas Plastik atau Gelas Kertas",
    description: "Gelas kertas berkualitas tinggi untuk minuman panas dan dingin.",
  },
  {
    file: "produk-3.png",
    title: "Paper Bowl",
    description: "Mangkuk kertas atau plastik kokoh untuk sup, mie, dan dessert.",
  },
  {
    file: "produk-4.png",
    title: "Kraft Food Box",
    description: "Kotak kemasan kraft untuk produk makanan.",
  },
  {
    file: "produk-5.png",
    title: "Sleeve & Holder",
    description: "Cup sleeve dan carrier untuk minuman panas.",
  },
  {
    file: "produk-6.png",
    title: "Paper Bag",
    description: "Tas kertas ramah lingkungan dengan pegangan yang diperkuat..",
  },
  {
    file: "produk-7.png",
    title: "Standing Pouch",
    description: "Kantong praktis yang rapat dan tahan lama untuk berbagai produk.",
  },
  {
    file: "produk-8.png",
    title: "Box Kardus",
    description: "Kotak kokoh untuk pengiriman dan penyimpanan produk.",
    
  },
    {
    file: "produk-9.jpeg",
    title: "Kemasan Makanan",
    description: "Kemasan aman dan higienis untuk produk makanan..",
  },
  {
    file: "produk-10.webp",
    title: "Paper Bag",
    description: "Tas kertas praktis untuk membawa dan mempercantik produk.",
  },
  {
    file: "produk-11.jpeg",
    title: "Coffee Cup / Gelas Kopi",
    description: "Gelas plastik atau kertas untuk minuman panas dan dingin.",
  },
  {
    file: "produk-12.jpg",
    title: "Custom Packaging",
    description: "Solusi kemasan lain, seperti plastik baju dan kebutuhan lainnya.",
  },
];

export default function ProductShowcase() {
  const outerRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const wrappersRef = useRef<(HTMLDivElement | null)[]>([]);
  const visualsRef = useRef<(HTMLElement | null)[]>([]);

  // Product image lightbox
  const [selectedProduct, setSelectedProduct] =
    useState<(typeof PRODUCTS)[number] | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!selectedProduct) return;

    const previousOverflow = document.body.style.overflow;
    const previousActiveElement =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    document.body.style.overflow = "hidden";

    const focusFrame = window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelectedProduct(null);
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      window.cancelAnimationFrame(focusFrame);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      previousActiveElement?.focus();
    };
  }, [selectedProduct]);

  useGSAP(
    () => {
      const outer = outerRef.current;
      const stage = stageRef.current;
      const track = trackRef.current;
      const heading = headingRef.current;
      const header = outer?.querySelector<HTMLElement>(
        "[data-product-showcase-header]"
      );
      const scrollLabel = outer?.querySelector<HTMLElement>(
        "[data-scroll-label]"
      );

      if (!outer || !stage || !track || !heading || !header) return;

      // The first 72% of the scroll is the horizontal product journey.
      // The final 28% transforms the same cards into the circular gallery.
      const HORIZONTAL_PHASE = 0.72;
      const FINALE_PHASE = 1 - HORIZONTAL_PHASE;

      const getTravel = () =>
        Math.max(track.scrollWidth - stage.clientWidth, 0);

      const getTotalScrollDistance = () => {
        const travel = getTravel();
        return travel > 0 ? travel / HORIZONTAL_PHASE : stage.clientHeight;
      };

      const updateSectionHeight = () => {
        const stageHeight = stage.offsetHeight || window.innerHeight;
        outer.style.height = `${Math.ceil(
          stageHeight + getTotalScrollDistance()
        )}px`;
      };

      updateSectionHeight();

      let resizeFrame = 0;
      const scheduleRefresh = () => {
        if (resizeFrame) window.cancelAnimationFrame(resizeFrame);
        resizeFrame = window.requestAnimationFrame(() => {
          updateSectionHeight();
          ScrollTrigger.refresh();
        });
      };

      const resizeObserver =
        typeof ResizeObserver !== "undefined"
          ? new ResizeObserver(scheduleRefresh)
          : null;

      if (resizeObserver) {
        resizeObserver.observe(track);
        resizeObserver.observe(stage);
      } else {
        window.addEventListener("resize", scheduleRefresh, {
          passive: true,
        });
      }

      const media = gsap.matchMedia();

      media.add(
        {
          reduce: "(prefers-reduced-motion: reduce)",
          mobile: "(max-width: 639px)",
          tablet: "(min-width: 640px) and (max-width: 1024px)",
          desktop: "(min-width: 1025px)",
        },
        (context) => {
          const { reduce, mobile, tablet } =
            context.conditions as {
              reduce: boolean;
              mobile: boolean;
              tablet: boolean;
              desktop: boolean;
            };

          const revealSplits: SplitText[] = [];
          const revealTimelines: gsap.core.Timeline[] = [];

          const createTextReveal = (
            element: HTMLElement,
            delay = 0
          ) => {
            const split = SplitText.create(element, {
              type: "lines",
              linesClass: styles.productShowcaseRevealLine,
              mask: "lines",
              autoSplit: true,
              onSplit(self) {
                const lineItems = self.lines.map((line) => {
                  const lineElement = line as HTMLElement;
                  const content = document.createElement("span");
                  content.className = styles.productShowcaseRevealContent;
                  const block = document.createElement("span");
                  block.className = styles.productShowcaseRevealBlock;
                  block.setAttribute("aria-hidden", "true");

                  while (lineElement.firstChild) {
                    content.appendChild(lineElement.firstChild);
                  }
                  lineElement.append(content, block);

                  gsap.set(content, { autoAlpha: 0 });
                  gsap.set(block, {
                    scaleX: 0,
                    transformOrigin: "left center",
                  });

                  return { content, block };
                });

                const timeline = gsap.timeline({
                  scrollTrigger: {
                    trigger: outer,
                    start: "top 82%",
                    end: "bottom 18%",
                    toggleActions: "play reverse play reverse",
                  },
                });

                lineItems.forEach(({ content, block }, index) => {
                  const position = delay + index * 0.09;
                  timeline
                    .to(
                      block,
                      {
                        scaleX: 1,
                        duration: 0.34,
                        ease: "power3.inOut",
                      },
                      position
                    )
                    .set(content, { autoAlpha: 1 }, position + 0.34)
                    .set(
                      block,
                      { transformOrigin: "right center" },
                      position + 0.34
                    )
                    .to(
                      block,
                      {
                        scaleX: 0,
                        duration: 0.41,
                        ease: "power3.inOut",
                      },
                      position + 0.34
                    );
                });

                revealTimelines.push(timeline);
                return timeline;
              },
            });

            revealSplits.push(split);
          };

          if (reduce) {
            gsap.set(heading, { autoAlpha: 1, y: 0 });
          } else {
            createTextReveal(heading, 0.12);
          }

          const cards = PRODUCTS.map((product, index) => ({
            product,
            index,
            wrapper: wrappersRef.current[index],
            visual: visualsRef.current[index],
          })).filter(
            (
              card
            ): card is {
              product: (typeof PRODUCTS)[number];
              index: number;
              wrapper: HTMLDivElement;
              visual: HTMLElement;
            } => Boolean(card.wrapper && card.visual)
          );

          if (!cards.length) return;

          gsap.set(stage, {
            perspective: reduce ? "4800px" : "1400px",
          });
          gsap.set(track, { x: 0 });
          gsap.set(
            cards.map((card) => card.wrapper),
            {
              x: 0,
              y: 0,
              scale: 1,
              rotation: 0,
              transformOrigin: "center center",
            }
          );
          gsap.set(
            cards.map((card) => card.visual),
            {
              rotateX: 0,
              rotateY: 0,
              rotation: 0,
              y: 0,
              scale: 1,
              autoAlpha: 1,
              transformOrigin: "center center",
            }
          );

          const getCircleMetrics = (wrapper: HTMLDivElement) => {
            const width = stage.clientWidth;
            const height = stage.clientHeight;
            const total = cards.length;
            const radiusX = width * (mobile ? 0.38 : tablet ? 0.37 : 0.35);
            const radiusY = height * (mobile ? 0.30 : tablet ? 0.27 : 0.27);
            const centerY = height * (mobile ? 0.60 : tablet ? 0.59 : 0.57);
            const baseScale = mobile ? 0.25 : tablet ? 0.40 : 0.55;
            const chord =
              total > 1
                ? 2 * radiusX * Math.sin(Math.PI / total)
                : radiusX * 2;
            const fitScale =
              (chord * 0.86) / Math.max(wrapper.offsetWidth, 1);

            return {
              radiusX,
              radiusY,
              centerY,
              scale: Math.min(baseScale, fitScale),
            };
          };

          const getCirclePosition = (
            wrapper: HTMLDivElement,
            index: number
          ) => {
            const total = cards.length;
            const angle =
              (index / total) * Math.PI * 2 - Math.PI / 2;
            const metrics = getCircleMetrics(wrapper);
            const travel = getTravel();

            const targetCenterX =
              stage.clientWidth / 2 +
              metrics.radiusX * Math.cos(angle);
            const targetCenterY =
              metrics.centerY + metrics.radiusY * Math.sin(angle);

            // offsetLeft/offsetTop are layout coordinates and do not include
            // GSAP transforms, so recalculation stays reliable on resize.
            const baseCenterX =
              track.offsetLeft +
              wrapper.offsetLeft +
              wrapper.offsetWidth / 2;
            const baseCenterY =
              track.offsetTop +
              wrapper.offsetTop +
              wrapper.offsetHeight / 2;
            const currentCenterX = baseCenterX - travel;
            const zIndex =
              30 + Math.round((Math.sin(angle) + 1) * 20);

            return {
              x: targetCenterX - currentCenterX,
              y: targetCenterY - baseCenterY,
              scale: metrics.scale,
              zIndex,
            };
          };

          const getHeaderOffset = () => {
            const centerY =
              stage.clientHeight * (mobile ? 0.60 : tablet ? 0.59 : 0.57);
            return centerY - (header.offsetTop + header.offsetHeight / 2);
          };

          const circleReadyClass = styles.productShowcaseCircleReady;

          const master = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: outer,
              start: "top top",
              end: () => `+=${Math.max(getTotalScrollDistance(), 1)}`,
              scrub: reduce ? true : 1.2,
              invalidateOnRefresh: true,
              onUpdate: (self) => {
                const circleReady = self.progress >= 0.995;
                outer.classList.toggle(circleReadyClass, circleReady);
                outer.dataset.layout = circleReady ? "circle" : "scroll";
                if (scrollLabel) {
                  scrollLabel.textContent = circleReady
                    ? "HOVER TO EXPLORE"
                    : "SCROLL TO EXPLORE";
                }
              },
            },
          });

          // PHASE 1 — smooth horizontal travel.
          master.to(
            track,
            {
              x: () => -getTravel(),
              duration: HORIZONTAL_PHASE,
              ease: "none",
            },
            0
          );

          // Each card gets a restrained entrance and exit as it crosses the
          // viewport. No extreme 3D angles, so the artwork never looks folded.
          cards.forEach(({ wrapper, visual, index }) => {
            const rect = wrapper.getBoundingClientRect();
            const travel = getTravel();
            const startDistance = gsap.utils.clamp(
              0,
              travel,
              rect.left - stage.clientWidth
            );
            const endDistance = gsap.utils.clamp(0, travel, rect.right);
            const rawStartAt =
              travel > 0
                ? (startDistance / travel) * HORIZONTAL_PHASE
                : 0;
            const rawEndAt =
              travel > 0
                ? (endDistance / travel) * HORIZONTAL_PHASE
                : HORIZONTAL_PHASE;
            // Keep every individual-card tween inside phase 1. This prevents
            // it from competing with the circle transition at the phase seam.
            const startAt = Math.min(rawStartAt, HORIZONTAL_PHASE - 0.04);
            const endAt = Math.min(
              Math.max(rawEndAt, startAt + 0.04),
              HORIZONTAL_PHASE
            );
            const cardDuration = endAt - startAt;
            const entranceDuration = cardDuration * 0.58;
            const entranceTilt = reduce ? 0 : index % 2 === 0 ? -7 : 7;
            const exitTilt = reduce ? 0 : index % 2 === 0 ? 4 : -4;

            master.fromTo(
              visual,
              {
                rotateY: entranceTilt,
                rotateX: reduce ? 0 : 1.5,
                y: reduce ? 0 : 14,
                scale: 0.975,
                autoAlpha: 0.62,
                immediateRender: false,
              },
              {
                rotateY: 0,
                rotateX: 0,
                y: 0,
                scale: 1,
                autoAlpha: 1,
                duration: entranceDuration,
                ease: "none",
              },
              startAt
            );

            master.to(
              visual,
              {
                rotateY: exitTilt,
                rotateX: 0,
                y: reduce ? 0 : -5,
                scale: 0.995,
                autoAlpha: 1,
                duration: Math.max(cardDuration - entranceDuration, 0.02),
                ease: "none",
              },
              startAt + entranceDuration
            );
          });

          // PHASE 2 — the same cards gather into a balanced circular gallery.
          // Cards stay upright; the 3D flip is reserved for hover after the
          // ring has fully settled.
          cards.forEach(({ wrapper, visual, index }) => {
            const getTarget = () => getCirclePosition(wrapper, index);

            master.to(
              wrapper,
              {
                x: () => getTarget().x,
                y: () => getTarget().y,
                scale: () => getTarget().scale,
                rotation: 0,
                zIndex: () => getTarget().zIndex,
                duration: FINALE_PHASE,
                ease: "power2.inOut",
              },
              HORIZONTAL_PHASE
            );

            master.to(
              visual,
              {
                rotateX: 0,
                rotateY: 0,
                rotation: 0,
                y: 0,
                scale: 1,
                autoAlpha: 1,
                duration: FINALE_PHASE,
                ease: "power2.inOut",
              },
              HORIZONTAL_PHASE
            );
          });

          // Bring the headline into the centre of the finished ring, matching
          // the composition of the circular gallery reference.
          master.to(
            header,
            {
              y: getHeaderOffset,
              scale: mobile ? 0.56 : tablet ? 0.50 : 0.45,
              transformOrigin: "50% 50%",
              duration: FINALE_PHASE,
              ease: "power2.inOut",
            },
            HORIZONTAL_PHASE
          );

          ScrollTrigger.refresh();

          return () => {
            master.scrollTrigger?.kill();
            master.kill();

            revealTimelines.forEach((timeline) => {
              timeline.scrollTrigger?.kill();
              timeline.kill();
            });
            revealSplits.forEach((split) => split.revert());
          };
        }
      );

      return () => {
        media.revert();
        resizeObserver?.disconnect();
        if (resizeFrame) window.cancelAnimationFrame(resizeFrame);

        if (!resizeObserver) {
          window.removeEventListener("resize", scheduleRefresh);
        }

        outer.style.removeProperty("height");
        outer.classList.remove(styles.productShowcaseCircleReady);
        delete outer.dataset.layout;
      };
    },
    { scope: outerRef }
  );

  return (
    <>
      <section
        ref={outerRef}
        id="produk"
        className={styles.productShowcase}
        aria-labelledby="product-showcase-heading"
        data-layout="scroll"
      >
        <div
          ref={stageRef}
          className={styles.productShowcaseStage}
        >
          <header
            className={styles.productShowcaseHeader}
            data-product-showcase-header
          >
            <h2
              ref={headingRef}
              id="product-showcase-heading"
              className={styles.productShowcaseHeading}
            >
              <span>TEMUKAN KEMASAN UNTUK</span>
              <em>SETIAP CERITA.</em>
            </h2>
          </header>

          <div
            ref={trackRef}
            className={styles.productShowcaseTrack}
            role="list"
            aria-label="Koleksi produk kemasan"
          >
            {PRODUCTS.map((product, index) => (
              <div
                key={product.file}
                ref={(element) => {
                  wrappersRef.current[index] = element;
                }}
                className={styles.productShowcaseItem}
                role="listitem"
              >
                <article
                  ref={(element) => {
                    visualsRef.current[index] = element;
                  }}
                  className={styles.productShowcaseVisual}
                  aria-label={`${product.title}: ${product.description}`}
                >
                  <div className={styles.productShowcaseFlipInner}>
                    {/* FRONT — product photo, name, and description */}
                    <div
                      className={`${styles.productShowcaseFace} ${styles.productShowcaseFront}`}
                    >
                      <div className={styles.productShowcaseMedia}>
                        <button
                          type="button"
                          className={styles.productShowcaseImageTrigger}
                          onClick={() => setSelectedProduct(product)}
                          aria-label={`Perbesar foto ${product.title}`}
                          aria-haspopup="dialog"
                        >
                          <Image
                            src={`/images/hero/products/${product.file}`}
                            alt={product.title}
                            fill
                            sizes="(max-width: 639px) 78vw, (max-width: 1024px) 52vw, 36vw"
                            draggable={false}
                            className={styles.productShowcaseImage}
                          />
                          <span
                            className={styles.productShowcaseImageOverlay}
                            aria-hidden="true"
                          />
                        </button>
                      </div>

                      <div className={styles.productShowcaseInfo}>
                        <div className={styles.productShowcaseInfoText}>
                          <h3 className={styles.productShowcaseTitle}>
                            {product.title}
                          </h3>
                          <p className={styles.productShowcaseCardDescription}>
                            {product.description}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* BACK — flips in only after the circular layout settles */}
                    <button
                      type="button"
                      className={`${styles.productShowcaseFace} ${styles.productShowcaseBack}`}
                      onClick={() => setSelectedProduct(product)}
                      aria-label={`Lihat foto ${product.title}`}
                      tabIndex={-1}
                    >
                      <span className={styles.productShowcaseBackContent}>
                        <span className={styles.productShowcaseBackTitle}>
                          {product.title}
                        </span>
                        <span className={styles.productShowcaseBackDescription}>
                          {product.description}
                        </span>
                      </span>
                    </button>
                  </div>
                </article>
              </div>
            ))}
          </div>

          <div className={styles.productShowcaseScrollHint}>
            <span data-scroll-label>SCROLL TO EXPLORE</span>
            <span className={styles.productShowcaseScrollLine} />
          </div>
        </div>
      </section>

      {selectedProduct &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className={styles.productLightboxBackdrop}
            role="presentation"
            onClick={() => setSelectedProduct(null)}
          >
            <div
              className={styles.productLightboxDialog}
              role="dialog"
              aria-modal="true"
              aria-labelledby="product-lightbox-title"
              onClick={(event) => event.stopPropagation()}
            >
              <button
                ref={closeButtonRef}
                type="button"
                className={styles.productLightboxClose}
                onClick={() => setSelectedProduct(null)}
                aria-label="Tutup gambar produk"
              >
                ×
              </button>

              <div className={styles.productLightboxMedia}>
                <Image
                  src={`/images/hero/products/${selectedProduct.file}`}
                  alt={selectedProduct.title}
                  fill
                  sizes="(max-width: 680px) 90vw, 65vw"
                  className={styles.productLightboxImage}
                  priority
                />
              </div>

              <div className={styles.productLightboxDetails}>
                <h3
                  id="product-lightbox-title"
                  className={styles.productLightboxTitle}
                >
                  {selectedProduct.title}
                </h3>
                <p className={styles.productLightboxDescription}>
                  {selectedProduct.description}
                </p>
                <span className={styles.productLightboxHint}>
                  Klik di luar gambar atau tekan ESC untuk menutup
                </span>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}

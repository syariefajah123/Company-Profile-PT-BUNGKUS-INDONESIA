
"use client";

import { createPortal } from "react-dom";
import { useEffect, useRef, useState } from "react";

import Image from "next/image";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { SplitText } from "gsap/SplitText";

import { createClient } from "@/lib/supabase/client";

import styles from "./ProductShowcase.module.css";

gsap.registerPlugin(
  ScrollTrigger,
  useGSAP,
  SplitText
);

// ============================================
// PRODUCT DATA TYPE
// ============================================

interface Product {
  id: string;
  title: string;
  description: string;
  image_url: string;
  display_order: number;
}

// ============================================
// DYNAMIC PRODUCT SHOWCASE
// FETCH PRODUCTS FROM SUPABASE
// ============================================

export default function ProductShowcase() {

  const [products, setProducts] =
    useState<Product[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  // ==========================================
  // LOAD ACTIVE PRODUCTS
  // ==========================================

  useEffect(() => {
    let cancelled = false;

    const supabase = createClient();

    const fetchProducts = async () => {

      try {
        const { data, error } =
          await supabase
            .from("products")
            .select(`
              id,
              title,
              description,
              image_url,
              display_order
            `)
            .eq("is_active", true)
            .order("display_order", {
              ascending: true,
            })
            .order("id", {
              ascending: true,
            });

        if (error) {
          throw new Error(error.message);
        }

        if (!cancelled) {
          setProducts(data ?? []);
        }

      } catch (error) {

        console.error(
          "Failed to load product showcase:",
          error
        );

        if (!cancelled) {
          setError(
            "Produk belum dapat dimuat."
          );
        }

      } finally {

        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void fetchProducts();

    return () => {
      cancelled = true;
    };

  }, []);

  // Refresh other ScrollTriggers when there
  // are no product cards to initialize.

  useEffect(() => {
    if (!loading && products.length === 0) {
      const frame = requestAnimationFrame(() => {
        ScrollTrigger.refresh();
      });

      return () => cancelAnimationFrame(frame);
    }
  }, [loading, products.length]);

  // ==========================================
  // LOADING STATE
  // ==========================================

  if (loading) {
    return (
      <section
        id="produk"
        className={styles.productShowcase}
        aria-busy="true"
        aria-label="Memuat produk"
      />
    );
  }

  // ==========================================
  // ERROR STATE
  // ==========================================

  if (error) {
    return (
      <section
        id="produk"
        className={styles.productShowcase}
      >
        <p
          role="status"
          style={{
            textAlign: "center",
            padding: "40px 20px",
          }}
        >
          {error}
        </p>
      </section>
    );
  }

  // ==========================================
  // EMPTY PRODUCT STATE
  // ==========================================

  if (products.length === 0) {
    return (
      <section
        id="produk"
        aria-label="Produk"
        hidden
      />
    );
  }

  // Mount gallery only after product data
  // is available.

  return (
    <ProductShowcaseGallery
      products={products}
    />
  );
}

// ============================================
// ORIGINAL PRODUCT SHOWCASE GALLERY
// HORIZONTAL TO CIRCLE ANIMATION
// ============================================

function ProductShowcaseGallery({
  products,
}: {
  products: Product[];
}) {

  const outerRef = useRef<HTMLElement>(null);

  const stageRef =
    useRef<HTMLDivElement>(null);

  const trackRef =
    useRef<HTMLDivElement>(null);

  const headingRef =
    useRef<HTMLHeadingElement>(null);

  const wrappersRef =
    useRef<(HTMLDivElement | null)[]>([]);

  const visualsRef =
    useRef<(HTMLElement | null)[]>([]);

  // Product image lightbox

  const [selectedProduct, setSelectedProduct] =
    useState<Product | null>(null);

  const closeButtonRef =
    useRef<HTMLButtonElement>(null);

  // ==========================================
  // LIGHTBOX BEHAVIOR
  // ==========================================

  useEffect(() => {
    if (!selectedProduct) return;

    const previousOverflow =
      document.body.style.overflow;

    const previousActiveElement =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    document.body.style.overflow = "hidden";

    const focusFrame =
      window.requestAnimationFrame(() => {
        closeButtonRef.current?.focus();
      });

    const handleKeyDown = (
      event: KeyboardEvent
    ) => {
      if (event.key === "Escape") {
        setSelectedProduct(null);
      }
    };

    document.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {

      window.cancelAnimationFrame(focusFrame);

      document.body.style.overflow =
        previousOverflow;

      document.removeEventListener(
        "keydown",
        handleKeyDown
      );

      previousActiveElement?.focus();
    };

  }, [selectedProduct]);

  // ==========================================
  // GSAP ANIMATION
  // ORIGINAL ANIMATION CONFIGURATION
  // ==========================================

  useGSAP(
    () => {

      const outer = outerRef.current;
      const stage = stageRef.current;
      const track = trackRef.current;
      const heading = headingRef.current;

      const header =
        outer?.querySelector<HTMLElement>(
          "[data-product-showcase-header]"
        );

      const scrollLabel =
        outer?.querySelector<HTMLElement>(
          "[data-scroll-label]"
        );

      if (
        !outer ||
        !stage ||
        !track ||
        !heading ||
        !header
      ) {
        return;
      }

      // The first 72% of the scroll is the
      // horizontal product journey.
      //
      // The final 28% transforms the same
      // cards into the circular gallery.

      const HORIZONTAL_PHASE = 0.72;

      const FINALE_PHASE =
        1 - HORIZONTAL_PHASE;

      // ======================================
      // SCROLL DISTANCE
      // ======================================

      const getTravel = () =>
        Math.max(
          track.scrollWidth -
          stage.clientWidth,
          0
        );

      const getTotalScrollDistance = () => {

        const travel = getTravel();

        return travel > 0
          ? travel / HORIZONTAL_PHASE
          : stage.clientHeight;
      };

      const updateSectionHeight = () => {

        const stageHeight =
          stage.offsetHeight ||
          window.innerHeight;

        outer.style.height = `${Math.ceil(
          stageHeight +
          getTotalScrollDistance()
        )}px`;
      };

      updateSectionHeight();

      // ======================================
      // RESPONSIVE SCROLL REFRESH
      // ======================================

      let resizeFrame = 0;

      const scheduleRefresh = () => {

        if (resizeFrame) {
          window.cancelAnimationFrame(
            resizeFrame
          );
        }

        resizeFrame =
          window.requestAnimationFrame(() => {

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

        window.addEventListener(
          "resize",
          scheduleRefresh,
          {
            passive: true,
          }
        );
      }

      // ======================================
      // RESPONSIVE GSAP MEDIA
      // ======================================

      const media = gsap.matchMedia();

      media.add(
        {
          reduce:
            "(prefers-reduced-motion: reduce)",

          mobile:
            "(max-width: 639px)",

          tablet:
            "(min-width: 640px) and (max-width: 1024px)",

          desktop:
            "(min-width: 1025px)",
        },

        (context) => {

          const {
            reduce,
            mobile,
            tablet,
          } = context.conditions as {
            reduce: boolean;
            mobile: boolean;
            tablet: boolean;
            desktop: boolean;
          };

          // ==================================
          // TEXT REVEAL ANIMATION
          // ==================================

          const revealSplits: SplitText[] = [];

          const revealTimelines:
            gsap.core.Timeline[] = [];

          const createTextReveal = (
            element: HTMLElement,
            delay = 0
          ) => {

            const split = SplitText.create(
              element,
              {
                type: "lines",

                linesClass:
                  styles.productShowcaseRevealLine,

                mask: "lines",

                autoSplit: true,

                onSplit(self) {

                  const lineItems =
                    self.lines.map((line) => {

                      const lineElement =
                        line as HTMLElement;

                      const content =
                        document.createElement(
                          "span"
                        );

                      content.className =
                        styles.productShowcaseRevealContent;

                      const block =
                        document.createElement(
                          "span"
                        );

                      block.className =
                        styles.productShowcaseRevealBlock;

                      block.setAttribute(
                        "aria-hidden",
                        "true"
                      );

                      while (
                        lineElement.firstChild
                      ) {
                        content.appendChild(
                          lineElement.firstChild
                        );
                      }

                      lineElement.append(
                        content,
                        block
                      );

                      gsap.set(content, {
                        autoAlpha: 0,
                      });

                      gsap.set(block, {
                        scaleX: 0,

                        transformOrigin:
                          "left center",
                      });

                      return {
                        content,
                        block,
                      };
                    });

                  const timeline =
                    gsap.timeline({

                      scrollTrigger: {
                        trigger: outer,

                        start: "top 82%",

                        end: "bottom 18%",

                        toggleActions:
                          "play reverse play reverse",
                      },
                    });

                  lineItems.forEach(
                    (
                      {
                        content,
                        block,
                      },
                      index
                    ) => {

                      const position =
                        delay +
                        index * 0.09;

                      timeline

                        .to(
                          block,

                          {
                            scaleX: 1,

                            duration: 0.34,

                            ease:
                              "power3.inOut",
                          },

                          position
                        )

                        .set(
                          content,

                          {
                            autoAlpha: 1,
                          },

                          position + 0.34
                        )

                        .set(
                          block,

                          {
                            transformOrigin:
                              "right center",
                          },

                          position + 0.34
                        )

                        .to(
                          block,

                          {
                            scaleX: 0,

                            duration: 0.41,

                            ease:
                              "power3.inOut",
                          },

                          position + 0.34
                        );
                    }
                  );

                  revealTimelines.push(
                    timeline
                  );

                  return timeline;
                },
              }
            );

            revealSplits.push(split);
          };

          if (reduce) {

            gsap.set(heading, {
              autoAlpha: 1,
              y: 0,
            });

          } else {

            createTextReveal(
              heading,
              0.12
            );
          }

          // ==================================
          // DYNAMIC PRODUCT CARDS
          // ==================================

          const cards = products

            .map((product, index) => ({
              product,

              index,

              wrapper:
                wrappersRef.current[index],

              visual:
                visualsRef.current[index],
            }))

            .filter(
              (
                card
              ): card is {
                product: Product;

                index: number;

                wrapper: HTMLDivElement;

                visual: HTMLElement;
              } =>
                Boolean(
                  card.wrapper &&
                  card.visual
                )
            );

          if (!cards.length) return;

          // ==================================
          // INITIAL CARD CONFIGURATION
          // ==================================

          gsap.set(stage, {
            perspective: reduce
              ? "4800px"
              : "1400px",
          });

          gsap.set(track, {
            x: 0,
          });

          gsap.set(
            cards.map(
              (card) => card.wrapper
            ),

            {
              x: 0,

              y: 0,

              scale: 1,

              rotation: 0,

              transformOrigin:
                "center center",
            }
          );

          gsap.set(
            cards.map(
              (card) => card.visual
            ),

            {
              rotateX: 0,

              rotateY: 0,

              rotation: 0,

              y: 0,

              scale: 1,

              autoAlpha: 1,

              transformOrigin:
                "center center",
            }
          );

          // ==================================
          // CIRCULAR GALLERY METRICS
          // ==================================

          const getCircleMetrics = (
            wrapper: HTMLDivElement
          ) => {

            const width =
              stage.clientWidth;

            const height =
              stage.clientHeight;

            const total =
              cards.length;

            const radiusX =
              width *
              (
                mobile
                  ? 0.38
                  : tablet
                    ? 0.37
                    : 0.35
              );

            const radiusY =
              height *
              (
                mobile
                  ? 0.30
                  : tablet
                    ? 0.27
                    : 0.27
              );

            const centerY =
              height *
              (
                mobile
                  ? 0.60
                  : tablet
                    ? 0.59
                    : 0.57
              );

            const baseScale =
              mobile
                ? 0.25
                : tablet
                  ? 0.40
                  : 0.55;

            const chord =
              total > 1
                ? 2 *
                  radiusX *
                  Math.sin(
                    Math.PI / total
                  )
                : radiusX * 2;

            const fitScale =
              (chord * 0.86) /
              Math.max(
                wrapper.offsetWidth,
                1
              );

            return {
              radiusX,

              radiusY,

              centerY,

              scale:
                Math.min(
                  baseScale,
                  fitScale
                ),
            };
          };

          // ==================================
          // DYNAMIC CIRCLE POSITION
          // ==================================

          const getCirclePosition = (
            wrapper: HTMLDivElement,

            index: number
          ) => {

            const total =
              cards.length;

            const angle =
              (index / total) *
              Math.PI *
              2 -
              Math.PI / 2;

            const metrics =
              getCircleMetrics(wrapper);

            const travel =
              getTravel();

            const targetCenterX =
              stage.clientWidth / 2 +
              metrics.radiusX *
              Math.cos(angle);

            const targetCenterY =
              metrics.centerY +
              metrics.radiusY *
              Math.sin(angle);

            // Layout coordinates are used
            // independently of GSAP transforms.

            const baseCenterX =
              track.offsetLeft +
              wrapper.offsetLeft +
              wrapper.offsetWidth / 2;

            const baseCenterY =
              track.offsetTop +
              wrapper.offsetTop +
              wrapper.offsetHeight / 2;

            const currentCenterX =
              baseCenterX - travel;

            const zIndex =
              30 +
              Math.round(
                (Math.sin(angle) + 1) *
                20
              );

            return {
              x:
                targetCenterX -
                currentCenterX,

              y:
                targetCenterY -
                baseCenterY,

              scale:
                metrics.scale,

              zIndex,
            };
          };

          // ==================================
          // HEADLINE FINAL POSITION
          // ==================================

          const getHeaderOffset = () => {

            const centerY =
              stage.clientHeight *
              (
                mobile
                  ? 0.60
                  : tablet
                    ? 0.59
                    : 0.57
              );

            return (
              centerY -
              (
                header.offsetTop +
                header.offsetHeight / 2
              )
            );
          };

          const circleReadyClass =
            styles.productShowcaseCircleReady;

          // ==================================
          // MASTER SCROLL TIMELINE
          // ==================================

          const master = gsap.timeline({

            defaults: {
              ease: "none",
            },

            scrollTrigger: {

              trigger: outer,

              start: "top top",

              end: () =>
                `+=${Math.max(
                  getTotalScrollDistance(),
                  1
                )}`,

              scrub: reduce
                ? true
                : 1.2,

              invalidateOnRefresh: true,

              onUpdate: (self) => {

                const circleReady =
                  self.progress >= 0.995;

                outer.classList.toggle(
                  circleReadyClass,
                  circleReady
                );

                outer.dataset.layout =
                  circleReady
                    ? "circle"
                    : "scroll";

                if (scrollLabel) {

                  scrollLabel.textContent =
                    circleReady
                      ? "HOVER TO EXPLORE"
                      : "SCROLL TO EXPLORE";
                }
              },
            },
          });

          // ==================================
          // PHASE 1
          // HORIZONTAL PRODUCT SCROLLING
          // ==================================

          master.to(
            track,

            {
              x: () => -getTravel(),

              duration:
                HORIZONTAL_PHASE,

              ease: "none",
            },

            0
          );

          // Individual card entrance and exit.

          cards.forEach(
            ({
              wrapper,
              visual,
              index,
            }) => {

              const rect =
                wrapper.getBoundingClientRect();

              const travel =
                getTravel();

              const startDistance =
                gsap.utils.clamp(
                  0,

                  travel,

                  rect.left -
                  stage.clientWidth
                );

              const endDistance =
                gsap.utils.clamp(
                  0,

                  travel,

                  rect.right
                );

              const rawStartAt =
                travel > 0

                  ? (startDistance / travel) *
                    HORIZONTAL_PHASE

                  : 0;

              const rawEndAt =
                travel > 0

                  ? (endDistance / travel) *
                    HORIZONTAL_PHASE

                  : HORIZONTAL_PHASE;

              // Keep all individual animations
              // within the horizontal phase.

              const startAt =
                Math.min(
                  rawStartAt,

                  HORIZONTAL_PHASE - 0.04
                );

              const endAt =
                Math.min(
                  Math.max(
                    rawEndAt,

                    startAt + 0.04
                  ),

                  HORIZONTAL_PHASE
                );

              const cardDuration =
                endAt - startAt;

              const entranceDuration =
                cardDuration * 0.58;

              const entranceTilt =
                reduce

                  ? 0

                  : index % 2 === 0
                    ? -7
                    : 7;

              const exitTilt =
                reduce

                  ? 0

                  : index % 2 === 0
                    ? 4
                    : -4;

              master.fromTo(
                visual,

                {
                  rotateY:
                    entranceTilt,

                  rotateX:
                    reduce ? 0 : 1.5,

                  y:
                    reduce ? 0 : 14,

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

                  duration:
                    entranceDuration,

                  ease: "none",
                },

                startAt
              );

              master.to(
                visual,

                {
                  rotateY:
                    exitTilt,

                  rotateX: 0,

                  y:
                    reduce ? 0 : -5,

                  scale: 0.995,

                  autoAlpha: 1,

                  duration:
                    Math.max(
                      cardDuration -
                      entranceDuration,

                      0.02
                    ),

                  ease: "none",
                },

                startAt +
                entranceDuration
              );
            }
          );

          // ==================================
          // PHASE 2
          // HORIZONTAL TO CIRCULAR GALLERY
          // ==================================

          cards.forEach(
            ({
              wrapper,
              visual,
              index,
            }) => {

              const getTarget = () =>
                getCirclePosition(
                  wrapper,
                  index
                );

              master.to(
                wrapper,

                {
                  x: () =>
                    getTarget().x,

                  y: () =>
                    getTarget().y,

                  scale: () =>
                    getTarget().scale,

                  rotation: 0,

                  zIndex: () =>
                    getTarget().zIndex,

                  duration:
                    FINALE_PHASE,

                  ease:
                    "power2.inOut",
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

                  duration:
                    FINALE_PHASE,

                  ease:
                    "power2.inOut",
                },

                HORIZONTAL_PHASE
              );
            }
          );

          // ==================================
          // MOVE TITLE INTO CENTER OF RING
          // ==================================

          master.to(
            header,

            {
              y:
                getHeaderOffset,

              scale:
                mobile
                  ? 0.56
                  : tablet
                    ? 0.50
                    : 0.45,

              transformOrigin:
                "50% 50%",

              duration:
                FINALE_PHASE,

              ease:
                "power2.inOut",
            },

            HORIZONTAL_PHASE
          );

          ScrollTrigger.refresh();

          // ==================================
          // TIMELINE CLEANUP
          // ==================================

          return () => {

            master.scrollTrigger?.kill();

            master.kill();

            revealTimelines.forEach(
              (timeline) => {

                timeline.scrollTrigger?.kill();

                timeline.kill();
              }
            );

            revealSplits.forEach(
              (split) => split.revert()
            );
          };
        }
      );

      // ======================================
      // COMPONENT CLEANUP
      // ======================================

      return () => {

        media.revert();

        resizeObserver?.disconnect();

        if (resizeFrame) {
          window.cancelAnimationFrame(
            resizeFrame
          );
        }

        if (!resizeObserver) {

          window.removeEventListener(
            "resize",
            scheduleRefresh
          );
        }

        outer.style.removeProperty("height");

        outer.classList.remove(
          styles.productShowcaseCircleReady
        );

        delete outer.dataset.layout;
      };
    },

    {
      scope: outerRef,
    }
  );

  // ==========================================
  // PRODUCT SHOWCASE RENDER
  // ==========================================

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

          {/* ORIGINAL SECTION HEADER */}

          <header
            className={styles.productShowcaseHeader}
            data-product-showcase-header
          >

            <h2
              ref={headingRef}
              id="product-showcase-heading"
              className={styles.productShowcaseHeading}
            >

              <span>
                TEMUKAN KEMASAN UNTUK
              </span>

              <em>
                SETIAP CERITA.
              </em>

            </h2>
          </header>

          {/* DYNAMIC PRODUCT TRACK */}

          <div
            ref={trackRef}
            className={styles.productShowcaseTrack}
            role="list"
            aria-label="Koleksi produk kemasan"
          >

            {products.map((product, index) => (

              <div
                key={product.id}

                ref={(element) => {
                  wrappersRef.current[index] =
                    element;
                }}

                className={
                  styles.productShowcaseItem
                }

                role="listitem"
              >

                <article

                  ref={(element) => {
                    visualsRef.current[index] =
                      element;
                  }}

                  className={
                    styles.productShowcaseVisual
                  }

                  aria-label={`${product.title}: ${product.description}`}
                >

                  <div
                    className={
                      styles.productShowcaseFlipInner
                    }
                  >

                    {/* FRONT PRODUCT CARD */}

                    <div
                      className={`${styles.productShowcaseFace} ${styles.productShowcaseFront}`}
                    >

                      <div
                        className={
                          styles.productShowcaseMedia
                        }
                      >

                        <button
                          type="button"

                          className={
                            styles.productShowcaseImageTrigger
                          }

                          onClick={() =>
                            setSelectedProduct(product)
                          }

                          aria-label={`Perbesar foto ${product.title}`}

                          aria-haspopup="dialog"
                        >

                          {/* IMAGE FROM SUPABASE */}

                          <Image
                            src={product.image_url}

                            alt={product.title}

                            fill

                            sizes="(max-width: 639px) 78vw, (max-width: 1024px) 52vw, 36vw"

                            draggable={false}

                            className={
                              styles.productShowcaseImage
                            }
                          />

                          <span
                            className={
                              styles.productShowcaseImageOverlay
                            }

                            aria-hidden="true"
                          />

                        </button>
                      </div>

                      {/* PRODUCT INFORMATION */}

                      <div
                        className={
                          styles.productShowcaseInfo
                        }
                      >

                        <div
                          className={
                            styles.productShowcaseInfoText
                          }
                        >

                          <h3
                            className={
                              styles.productShowcaseTitle
                            }
                          >
                            {product.title}
                          </h3>

                          <p
                            className={
                              styles.productShowcaseCardDescription
                            }
                          >
                            {product.description}
                          </p>

                        </div>
                      </div>

                    </div>

                    {/* BACK PRODUCT CARD */}
                    {/* ORIGINAL 3D FLIP DESIGN */}

                    <button
                      type="button"

                      className={`${styles.productShowcaseFace} ${styles.productShowcaseBack}`}

                      onClick={() =>
                        setSelectedProduct(product)
                      }

                      aria-label={`Lihat foto ${product.title}`}

                      tabIndex={-1}
                    >

                      <span
                        className={
                          styles.productShowcaseBackContent
                        }
                      >

                        <span
                          className={
                            styles.productShowcaseBackTitle
                          }
                        >
                          {product.title}
                        </span>

                        <span
                          className={
                            styles.productShowcaseBackDescription
                          }
                        >
                          {product.description}
                        </span>

                      </span>

                    </button>

                  </div>

                </article>

              </div>
            ))}

          </div>

          {/* ORIGINAL SCROLL HINT */}

          <div
            className={
              styles.productShowcaseScrollHint
            }
          >

            <span data-scroll-label>
              SCROLL TO EXPLORE
            </span>

            <span
              className={
                styles.productShowcaseScrollLine
              }
            />

          </div>

        </div>
      </section>

      {/* ===================================
          PRODUCT IMAGE LIGHTBOX
          =================================== */}

      {selectedProduct &&

        typeof document !== "undefined" &&

        createPortal(

          <div

            className={
              styles.productLightboxBackdrop
            }

            role="presentation"

            onClick={() =>
              setSelectedProduct(null)
            }
          >

            <div

              className={
                styles.productLightboxDialog
              }

              role="dialog"

              aria-modal="true"

              aria-labelledby="product-lightbox-title"

              onClick={(event) =>
                event.stopPropagation()
              }
            >

              <button

                ref={closeButtonRef}

                type="button"

                className={
                  styles.productLightboxClose
                }

                onClick={() =>
                  setSelectedProduct(null)
                }

                aria-label="Tutup gambar produk"
              >
                ×
              </button>

              {/* LIGHTBOX IMAGE FROM SUPABASE */}

              <div
                className={
                  styles.productLightboxMedia
                }
              >

                <Image

                  src={
                    selectedProduct.image_url
                  }

                  alt={
                    selectedProduct.title
                  }

                  fill

                  sizes="(max-width: 680px) 90vw, 65vw"

                  className={
                    styles.productLightboxImage
                  }

                  priority
                />

              </div>

              {/* DYNAMIC PRODUCT DETAILS */}

              <div
                className={
                  styles.productLightboxDetails
                }
              >

                <h3

                  id="product-lightbox-title"

                  className={
                    styles.productLightboxTitle
                  }
                >
                  {selectedProduct.title}
                </h3>

                <p
                  className={
                    styles.productLightboxDescription
                  }
                >
                  {selectedProduct.description}
                </p>

                <span
                  className={
                    styles.productLightboxHint
                  }
                >

                  Klik di luar gambar atau tekan
                  ESC untuk menutup

                </span>

              </div>

            </div>

          </div>,

          document.body
        )}

    </>
  );
}

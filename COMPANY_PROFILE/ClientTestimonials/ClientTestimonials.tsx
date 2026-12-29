"use client";

import { useEffect, useMemo, useRef, useState, type MouseEvent } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { SplitText } from "gsap/SplitText";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Image from "next/image";
import { createClient } from "@/lib/supabase/client";

import styles from "./ClientTestimonials.module.css";
// =============================================

interface ClientTestimonial {
  id: string;
  company: string;
  quote: string;
  author: string;
  role: string;
  logo_url: string | null;
}

export default function ClientTestimonials() {
  const supabase = useMemo(() => createClient(), []);
  const [testimonials, setTestimonials] = useState<ClientTestimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const prefersReducedMotion = Boolean(useReducedMotion());

  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const quoteRef = useRef<HTMLQuoteElement>(null);

  // Magnetic pointer movement for the oversized index number.
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springX = useSpring(mouseX, { damping: 25, stiffness: 200 });
  const springY = useSpring(mouseY, { damping: 25, stiffness: 200 });
  const numberX = useTransform(springX, [-500, 500], [-17, 17]);
  const numberY = useTransform(springY, [-350, 350], [-10, 10]);

  useEffect(() => {
    let isCurrent = true;

    async function loadTestimonials() {
      try {
        const { data, error } = await supabase
          .from("testimonials")
          .select("id, author, role, company, quote, logo_url")
          .order("id", { ascending: true });

        if (error) throw error;
        if (isCurrent) setTestimonials(data ?? []);
      } catch (error) {
        console.error("Gagal mengambil testimonial Company Profile:", error);
        if (isCurrent) setTestimonials([]);
      } finally {
        if (isCurrent) setLoading(false);
      }
    }

    void loadTestimonials();

    return () => {
      isCurrent = false;
    };
  }, [supabase]);

  const total = testimonials.length;
  const current = testimonials[activeIndex];
  const currentNumber = String(activeIndex + 1).padStart(2, "0");

  const goNext = () => {
    setActiveIndex((previous) => (previous + 1) % total);
  };

  const goPrevious = () => {
    setActiveIndex((previous) => (previous - 1 + total) % total);
  };

  // Auto-advance follows the original testimonial prompt (6 seconds).
  // The timer pauses while the visitor hovers or focuses the carousel.
  useEffect(() => {
    if (prefersReducedMotion || isPaused || total < 2) return;

    const timer = window.setInterval(() => {
      setActiveIndex((previous) => (previous + 1) % total);
    }, 6000);

    return () => window.clearInterval(timer);
  }, [activeIndex, isPaused, prefersReducedMotion, total]);

  // Subtle entrance reveal for the clean editorial composition.
  useGSAP(
    () => {
      const section = sectionRef.current;
      const content = contentRef.current;

      if (!section || !content || prefersReducedMotion) return;

      gsap.fromTo(
        content,
        { autoAlpha: 0, y: 24 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.8,
          ease: "power3.out",
          scrollTrigger: {
            trigger: section,
            start: "top 82%",
            once: true,
          },
        }
      );
    },
    {
      scope: sectionRef,
      dependencies: [total],
      revertOnUpdate: true,
    }
  );

  // Reuse the same SplitText line-mask + sliding block technique already
  // used by BrandIntroduction and ProductShowcase in this file.
  useGSAP(
    () => {
      const quoteElement = quoteRef.current;
      if (!quoteElement) return;

      if (prefersReducedMotion) {
        gsap.set(quoteElement, { clearProps: "all" });
        return;
      }

      const split = SplitText.create(quoteElement, {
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
              trigger: sectionRef.current,
              start: "top 82%",
              toggleActions: "play none none none",
            },
          });

          lineItems.forEach(({ content, block }, index) => {
            const position = index * 0.10;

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
                  duration: 0.42,
                  ease: "power3.inOut",
                },
                position + 0.34
              );
          });

          return timeline;
        },
      });

      return () => split.revert();
    },
    {
      scope: sectionRef,
      dependencies: [activeIndex, prefersReducedMotion, total],
      revertOnUpdate: true,
    }
  );

  const handleMouseMove = (event: MouseEvent<HTMLElement>) => {
    if (prefersReducedMotion) return;

    const bounds = sectionRef.current?.getBoundingClientRect();
    if (!bounds) return;

    const centerX = bounds.left + bounds.width / 2;
    const centerY = bounds.top + bounds.height / 2;

    mouseX.set(event.clientX - centerX);
    mouseY.set(event.clientY - centerY);
  };

  const resetPointer = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  if (loading || !current) return null;

  const initials = current.author
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");

  return (
    <section
      ref={sectionRef}
      id="client-testimonials"
      className={styles.testimonialSection}
      aria-label="Client testimonials"
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => {
        setIsPaused(false);
        resetPointer();
      }}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={(event) => {
        const nextTarget = event.relatedTarget as Node | null;
        if (!nextTarget || !event.currentTarget.contains(nextTarget)) {
          setIsPaused(false);
        }
      }}
    >
      <div className={styles.testimonialContainer}>
        {/* Oversized index number with the original magnetic parallax effect. */}
        <div
          className={styles.testimonialIndexPositioner}
          aria-hidden="true"
        >
          <motion.div
            className={styles.testimonialIndex}
            style={{ x: numberX, y: numberY }}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={current.id}
                initial={
                  prefersReducedMotion
                    ? false
                    : { opacity: 0, scale: 0.82, filter: "blur(10px)" }
                }
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                exit={
                  prefersReducedMotion
                    ? undefined
                    : { opacity: 0, scale: 1.08, filter: "blur(10px)" }
                }
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.6,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                {currentNumber}
              </motion.span>
            </AnimatePresence>
          </motion.div>
        </div>

        <div className={styles.testimonialLayout}>
          {/* Main editorial quote and client identity. */}
          <div ref={contentRef} className={styles.testimonialMain}>
            <div className={styles.testimonialQuoteStage}>
              <blockquote
                ref={quoteRef}
                className={styles.testimonialQuote}
                aria-label={current.quote}
                key={current.id}
              >
                {current.quote}
              </blockquote>
            </div>

            <div className={styles.testimonialBottomRow}>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={current.id}
                  className={styles.testimonialAuthor}
                  initial={
                    prefersReducedMotion ? false : { opacity: 0, y: 18 }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  exit={
                    prefersReducedMotion ? undefined : { opacity: 0, y: -14 }
                  }
                  transition={{
                    duration: prefersReducedMotion ? 0 : 0.42,
                    delay: prefersReducedMotion ? 0 : 0.12,
                  }}
                >
                  {current.logo_url ? (
                    <Image
                      src={current.logo_url}
                      alt=""
                      width={58}
                      height={58}
                      unoptimized
                      className={`${styles.testimonialAvatar} ${styles.testimonialAvatarImage}`}
                      aria-hidden="true"
                    />
                  ) : (
                    <span className={styles.testimonialAvatar} aria-hidden="true">
                      {initials}
                    </span>
                  )}
                  <span className={styles.testimonialAuthorDivider} />
                  <span className={styles.testimonialAuthorCopy}>
                    <strong>{current.author}</strong>
                    <span>
                      {current.role}, {current.company}
                    </span>
                  </span>
                </motion.div>
              </AnimatePresence>

              {/* Previous / next controls. */}
              <div className={styles.testimonialNavigation}>
                <div className={styles.testimonialNavigationButtons}>
                  <motion.button
                    type="button"
                    className={styles.testimonialPrevious}
                    onClick={goPrevious}
                    aria-label="Previous testimonial"
                    whileHover={prefersReducedMotion ? undefined : { y: -3 }}
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
                  >
                    <ArrowLeft size={20} strokeWidth={1.7} aria-hidden="true" />
                  </motion.button>

                  <motion.button
                    type="button"
                    className={styles.testimonialNext}
                    onClick={goNext}
                    aria-label="Next testimonial"
                    whileHover={prefersReducedMotion ? undefined : { y: -3 }}
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
                  >
                    <ArrowRight size={20} strokeWidth={1.7} aria-hidden="true" />
                  </motion.button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

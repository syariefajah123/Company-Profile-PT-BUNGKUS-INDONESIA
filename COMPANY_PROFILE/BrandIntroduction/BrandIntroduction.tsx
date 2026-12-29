"use client";
import { useRef, type MouseEvent } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { SplitText } from "gsap/SplitText";
import { ArrowUpRight } from "lucide-react";
import styles from "./BrandIntroduction.module.css";

export default function BrandIntroduction() {
  const sectionRef = useRef<HTMLElement>(null);
  const visualRef = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;
      const experience = section.querySelector<HTMLElement>(
        "[data-brand-experience]"
      );
      const copy = section.querySelector<HTMLElement>(
        "[data-brand-copy]"
      );
      const headlineLines = gsap.utils.toArray<HTMLElement>(
        "[data-brand-line]",
        section
      );
      const description = section.querySelector<HTMLElement>(
        "[data-brand-description]"
      );
      const cta = section.querySelector<HTMLElement>(
        "[data-brand-cta]"
      );
      const visual = visualRef.current;
      const boxAssembly = section.querySelector<HTMLElement>(
        "[data-brand-box-assembly]"
      );
      const boxBase = section.querySelector<HTMLElement>(
        '[data-brand-box="base"]'
      );
      const boxBack = section.querySelector<HTMLElement>(
        '[data-brand-box="back"]'
      );
      const boxFront = section.querySelector<HTMLElement>(
        '[data-brand-box="front"]'
      );
      const boxLeft = section.querySelector<HTMLElement>(
        '[data-brand-box="left"]'
      );
      const boxRight = section.querySelector<HTMLElement>(
        '[data-brand-box="right"]'
      );
      const boxLid = section.querySelector<HTMLElement>(
        '[data-brand-box="lid"]'
      );
      const boxTuck = section.querySelector<HTMLElement>(
        '[data-brand-box="tuck"]'
      );
      const boxFlaps = gsap.utils.toArray<HTMLElement>(
        "[data-brand-box-flap]",
        section
      );
      const boxShadow = section.querySelector<HTMLElement>(
        "[data-brand-box-shadow]"
      );
      const story = section.querySelector<HTMLElement>(
        "[data-company-story]"
      );
      const storyHeading = section.querySelector<HTMLElement>(
        "[data-story-heading]"
      );
      const storyCopy = section.querySelector<HTMLElement>(
        "[data-story-copy]"
      );
      if (
        !experience ||
        !copy ||
        !headlineLines.length ||
        !description ||
        !cta ||
        !visual ||
        !boxAssembly ||
        !boxBase ||
        !boxBack ||
        !boxFront ||
        !boxLeft ||
        !boxRight ||
        !boxLid ||
        !boxTuck ||
        !story ||
        !storyHeading ||
        !storyCopy
      ) {
        console.warn(
          "BrandIntroduction: Required elements not found."
        );
        return;
      }
      const panels = [
        boxBack,
        boxFront,
        boxLeft,
        boxRight,
        boxLid,
        boxTuck,
        ...boxFlaps,
      ];
      gsap.set(panels, {
        rotationX: 0,
        rotationY: 0,
        rotationZ: 0,
        z: 0,
      });
      const media = gsap.matchMedia();
      media.add(
        {
          reduce: "(prefers-reduced-motion: reduce)",
          mobile: "(max-width: 767px)",
          desktop: "(min-width: 768px)",
        },
        (context) => {
          const {
            reduce,
            mobile,
          } = context.conditions as {
            reduce: boolean;
            mobile: boolean;
            desktop: boolean;
          };
          const storySplits: SplitText[] = [];
          const storyTimelines: gsap.core.Timeline[] = [];
          if (reduce) {
            gsap.set(
              [
                copy,
                headlineLines,
                description,
                cta,
                visual,
                boxAssembly,
                storyHeading,
                storyCopy,
              ],
              {
                autoAlpha: 1,
                y: 0,
              }
            );
            gsap.set(panels, {
              rotationX: 0,
              rotationY: 0,
              rotationZ: 0,
              z: 0,
            });
            return;
          }
          const entrance = gsap.timeline({
            scrollTrigger: {
              trigger: experience,
              start: "top 76%",
              toggleActions: "play none none reverse",
            },
          });
          entrance.fromTo(
            headlineLines,
            {
              yPercent: 112,
              autoAlpha: 0,
              immediateRender: false,
            },
            {
              yPercent: 0,
              autoAlpha: 1,
              duration: 0.95,
              stagger: 0.12,
              ease: "power4.out",
            },
            0
          );
          entrance.fromTo(
            description,
            {
              y: 24,
              autoAlpha: 0,
              immediateRender: false,
            },
            {
              y: 0,
              autoAlpha: 1,
              duration: 0.75,
              ease: "power3.out",
            },
            0.38
          );
          entrance.fromTo(
            cta,
            {
              y: 18,
              autoAlpha: 0,
              immediateRender: false,
            },
            {
              y: 0,
              autoAlpha: 1,
              duration: 0.7,
              ease: "power3.out",
            },
            0.5
          );
          entrance.fromTo(
            visual,
            {
              y: 22,
              scale: 0.96,
              autoAlpha: 0,
              immediateRender: false,
            },
            {
              y: 0,
              scale: 1,
              autoAlpha: 1,
              duration: 1.1,
              ease: "power3.out",
            },
            0.15
          );
          if (boxShadow) {
            entrance.fromTo(
              boxShadow,
              {
                scale: 0.78,
                autoAlpha: 0,
                immediateRender: false,
              },
              {
                scale: 1,
                autoAlpha: 1,
                duration: 1,
                ease: "power2.out",
              },
              0.22
            );
          }
          const folding = gsap.timeline({
            defaults: {
              ease: "none",
            },
            scrollTrigger: {
              trigger: experience,
              start: mobile ? "top bottom" : "top top",
              end: mobile ? "bottom top" : "bottom bottom",
              scrub: mobile ? 0.45 : 0.85,
              invalidateOnRefresh: true,
            },
          });
          folding.to(
            boxBack,
            {
              rotationX: 90,
              z: 1,
              duration: 0.18,
            },
            0.08
          );
          folding.to(
            boxFront,
            {
              rotationX: -90,
              z: 2,
              duration: 0.18,
            },
            0.20
          );
          folding
            .to(
              boxLeft,
              {
                rotationY: -90,
                z: 2,
                duration: 0.20,
              },
              0.34
            )
            .to(
              boxRight,
              {
                rotationY: 90,
                z: 2,
                duration: 0.20,
              },
              0.39
            );
          if (boxFlaps[0]) {
            folding.to(
              boxFlaps[0],
              {
                rotationY: -90,
                z: 4,
                duration: 0.16,
              },
              0.57
            );
          }
          if (boxFlaps[1]) {
            folding.to(
              boxFlaps[1],
              {
                rotationY: 90,
                z: 4,
                duration: 0.16,
              },
              0.61
            );
          }
          folding.to(
            boxLid,
            {
              rotationX: 90,
              z: 8,
              duration: 0.22,
            },
            0.76
          );
          folding.to(
            boxTuck,
            {
              rotationX: -90,
              z: 10,
              duration: 0.10,
            },
            0.94
          );
          folding.to(
            boxAssembly,
            {
              y: mobile ? -5 : -16,
              rotationX: mobile ? 10 : 15,
              rotationY: mobile ? -5 : -11,
              rotation: -2,
              scale: mobile ? 1.015 : 1.035,
              duration: 0.3,
            },
            0.72
          );
          if (boxShadow) {
            folding.to(
              boxShadow,
              {
                scaleX: 1.12,
                scaleY: 0.9,
                autoAlpha: 0.72,
                duration: 0.3,
              },
              0.72
            );
          }
          if (headlineLines[0]) {
            folding.to(
              headlineLines[0],
              {
                x: mobile ? -2 : -8,
              },
              0.05
            );
          }
          if (headlineLines[1]) {
            folding.to(
              headlineLines[1],
              {
                x: mobile ? 2 : 7,
              },
              0.1
            );
          }
          if (headlineLines[2]) {
            folding.to(
              headlineLines[2],
              {
                x: mobile ? 3 : 12,
              },
              0.15
            );
          }
          if (headlineLines[3]) {
            folding.to(
              headlineLines[3],
              {
                x: mobile ? -2 : -7,
              },
              0.2
            );
          }
          folding.to(
            copy,
            {
              y: mobile ? -3 : -14,
              duration: 0.45,
            },
            0.22
          );
          folding.to(
            visual,
            {
              autoAlpha: 0,
              y: mobile ? -12 : -28,
              scale: 0.96,
              duration: 0.10,
              ease: "power2.in",
            },
            0.90
          );
          const createStoryBlockReveal = (
            element: HTMLElement,
            delay = 0
          ) => {
            const split = SplitText.create(element, {
              type: "lines",
              linesClass: styles.brandStoryRevealLine,
              mask: "lines",
              autoSplit: true,
              onSplit(self) {
                const lineItems = self.lines.map((line) => {
                  const lineElement = line as HTMLElement;
                  const content = document.createElement("span");
                  content.className =
                    styles.brandStoryRevealContent;
                  const block = document.createElement("span");
                  block.className =
                    styles.brandStoryRevealBlock;
                  block.setAttribute("aria-hidden", "true");
                  while (lineElement.firstChild) {
                    content.appendChild(lineElement.firstChild);
                  }
                  lineElement.append(content, block);
                  gsap.set(content, {
                    autoAlpha: 0,
                  });
                  gsap.set(block, {
                    scaleX: 0,
                    transformOrigin: "left center",
                  });
                  return { content, block };
                });
                const timeline = gsap.timeline({
                  scrollTrigger: {
                    trigger: story,
                    start: "top 82%",
                    toggleActions: "play none none reverse",
                  },
                });
                lineItems.forEach(({ content, block }, index) => {
                  const position = delay + index * 0.12;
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
                        transformOrigin: "right center",
                      },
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
                storyTimelines.push(timeline);
                return timeline;
              },
            });
            storySplits.push(split);
          };
          createStoryBlockReveal(storyHeading, 0);
          const storyParagraphs =
            storyCopy.querySelectorAll<HTMLElement>("p");
          storyParagraphs.forEach((paragraph, index) => {
            createStoryBlockReveal(
              paragraph,
              0.22 + index * 0.16
            );
          });
          return () => {
            storyTimelines.forEach((timeline) => {
              timeline.scrollTrigger?.kill();
              timeline.kill();
            });
            storySplits.forEach((split) => {
              split.revert();
            });
            [entrance, folding].forEach((timeline) => {
              timeline.scrollTrigger?.kill();
              timeline.kill();
            });
          };
        }
      );
      return () => media.revert();
    },
    {
      scope: sectionRef,
    }
  );
  const handleStoryClick = (
    event: MouseEvent<HTMLAnchorElement>
  ) => {
    event.preventDefault();
    document
      .getElementById("company-story")
      ?.scrollIntoView({
        behavior: window.matchMedia(
          "(prefers-reduced-motion: reduce)"
        ).matches
          ? "auto"
          : "smooth",
        block: "start",
      });
  };
  return (
    <section
      ref={sectionRef}
      id="brand-introduction"
      className={styles.brandSection}
      aria-labelledby="brand-intro-heading"
    >
      <div
        className={styles.brandExperience}
        data-brand-experience
      >
        <div className={styles.brandIntroHero}>
          <div className={styles.brandGrid}>
            <div
              className={styles.brandCopy}
              data-brand-copy
            >
              <h2
                id="brand-intro-heading"
                className={styles.brandHeadline}
              >
                <span className={styles.brandLineMask}>
                  <span data-brand-line>
                    More Than
                  </span>
                </span>
                <span className={styles.brandLineMask}>
                  <strong
                    data-brand-line
                    className={styles.brandHeadlineBold}
                  >
                    PACKAGING.
                  </strong>
                </span>
                <span className={styles.brandLineMask}>
                  <em
                    data-brand-line
                    className={styles.brandHeadlineItalic}
                  >
                    We Create
                  </em>
                </span>
                <span className={styles.brandLineMask}>
                  <strong
                    data-brand-line
                    className={styles.brandHeadlineAccent}
                  >
                    Possibilities.
                  </strong>
                </span>
              </h2>
              <p
                className={styles.brandDescription}
                data-brand-description
              >
                Bungkus Indonesia menghadirkan solusi
                kemasan untuk membantu bisnis menampilkan
                produk dengan lebih baik dan memperkuat
                karakter brand.
              </p>
              <a
                href="#company-story"
                className={styles.brandCta}
                data-brand-cta
                onClick={handleStoryClick}
                aria-label="Discover Our Story"
              >
                <ArrowUpRight
                  size={21}
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
                <span>
                  Discover Our Story
                </span>
              </a>
            </div>

            <div
              ref={visualRef}
              className={styles.brandVisual}
              aria-label="3D packaging folding animation"
            >
              <div className={styles.brandVisualGlow} />
              <div
                className={styles.brandBoxAssembly}
                data-brand-box-assembly
              >
                <div
                  className={styles.brandBoxShadow}
                  data-brand-box-shadow
                />

                <div
                  className={`${styles.brandBoxPanel} ${styles.brandBoxBase}`}
                  data-brand-box="base"
                />

                <div
                  className={`${styles.brandBoxPanel} ${styles.brandBoxBack}`}
                  data-brand-box="back"
                >
                  <span className={styles.brandBoxScore} />
                  <div
                    className={styles.brandBoxLid}
                    data-brand-box="lid"
                  >
                    <div
                      className={styles.brandBoxTuck}
                      data-brand-box="tuck"
                    >
                      <span />
                    </div>
                  </div>
                </div>

                <div
                  className={`${styles.brandBoxPanel} ${styles.brandBoxFront}`}
                  data-brand-box="front"
                >
                  <span className={styles.brandBoxScore} />
                </div>

                <div
                  className={`${styles.brandBoxPanel} ${styles.brandBoxLeft}`}
                  data-brand-box="left"
                >
                  <span className={styles.brandBoxSideLine} />
                  <div
                    className={styles.brandBoxSideFlap}
                    data-brand-box-flap="left"
                  >
                    <span />
                  </div>
                </div>

                <div
                  className={`${styles.brandBoxPanel} ${styles.brandBoxRight}`}
                  data-brand-box="right"
                >
                  <span className={styles.brandBoxSideLine} />
                  <div
                    className={styles.brandBoxSideFlap}
                    data-brand-box-flap="right"
                  >
                    <span />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div
        id="company-story"
        data-company-story
        className={styles.brandStory}
      >
        <div className={styles.brandStoryGrid}>
          <h3
            className={styles.brandStoryHeading}
            data-story-heading
          >
            Every product has a story.
            <em className={styles.brandStoryItalic}>
              Let its packaging tell it.
            </em>
          </h3>
          <div
            className={styles.brandStoryCopy}
            data-story-copy
          >
            <p>
              Kami percaya bahwa kemasan merupakan
              bagian penting dari pengalaman sebuah
              produk. Ia menjadi salah satu hal pertama
              yang dilihat dan dikenali pelanggan.
            </p>
            <p>
              Karena itu, kami ingin membantu bisnis
              menemukan solusi kemasan yang sesuai
              dengan kebutuhan produk dan karakter
              brand mereka.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

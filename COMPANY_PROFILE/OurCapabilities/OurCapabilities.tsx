"use client";

import { useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useReducedMotion, useScroll } from "framer-motion";

import { CharacterV1 } from "@/COMPANY_PROFILE/CompanyStatistics/CompanyStatistics";
import styles from "./OurCapabilities.module.css";
const CAPABILITY_STEPS = [
  {
    title: "Packaging Design",
    description:
      "Kami merancang struktur dan tampilan kemasan agar selaras dengan karakter merek, kebutuhan produk, dan pengalaman pengguna.",
    image: "/images/Packaging_Design.jpg",
    alt: "Peralatan dan bahan untuk proses perancangan kemasan",
    objectPosition: "center center",
  },
  {
    title: "Material Selection",
    description:
      "Kami memilih material berdasarkan karakter produk, kebutuhan perlindungan, serta efisiensi proses produksi.",
    image: "/images/material_selection.jpg",
    alt: "Berbagai gelas plastik sebagai contoh material kemasan",
    objectPosition: "center center",
  },
  {
    title: "Printing & Finishing",
    description:
      "Kami mengelola proses cetak dan finishing untuk menjaga ketajaman warna, detail desain, dan konsistensi hasil akhir.",
    image: "/images/printing_finishing.jpg",
    alt: "Mesin cetak untuk proses printing dan finishing",
    objectPosition: "center center",
  },
  {
    title: "Production & Quality Control",
    description:
      "Kami memastikan proses produksi dan pemeriksaan kualitas berjalan sesuai spesifikasi agar kemasan siap digunakan.",
    image: "/images/Production_%26_Quality%20Control.jpg",
    alt: "Proses penyegelan dan pemeriksaan kemasan kardus",
    objectPosition: "center center",
  },
] as const;

export default function OurCapabilities() {
  const sectionRef = useRef<HTMLElement>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const stackRef = useRef<HTMLDivElement>(null);
  const introScrollRef = useRef<HTMLDivElement>(null);

const reducedMotion = Boolean(useReducedMotion());

const { scrollYProgress: titleProgress } = useScroll({
  target: introScrollRef,
  offset: ["start start", "end end"],
});

const capabilityTitle = Array.from("KAPABILITAS KAMI");

const capabilityTitleCenter = Math.floor(
  capabilityTitle.length / 2
);

  useGSAP(
    () => {
      const scrollArea = scrollAreaRef.current;
      const stack = stackRef.current;

      if (!scrollArea || !stack) return;

      const cards = gsap.utils.toArray<HTMLElement>(
        "[data-capability-card]",
        stack
      );

      if (!cards.length) return;

      // Hormati pengaturan reduced motion pengguna.
      if (
        window.matchMedia(
          "(prefers-reduced-motion: reduce)"
        ).matches
      ) {
        gsap.set(cards, {
          clearProps: "all",
        });
        return;
      }

      // Kartu pertama berada paling depan.
      // Kartu berikutnya terlihat sedikit di belakang.
      gsap.set(cards, {
        autoAlpha: 1,
        y: (index) => index * 14,
        scale: (index) => 1 - index * 0.018,
        zIndex: (index) => cards.length - index,
        transformOrigin: "center center",
        force3D: true,
      });

      // Animasi mengikuti posisi scroll.
      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: scrollArea,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.8,
          invalidateOnRefresh: true,
        },
      });

      cards.forEach((card, index) => {
        const nextCard = cards[index + 1];

        if (!nextCard) return;

        // Kartu aktif bergerak ke atas dan menghilang.
        timeline.to(
          card,
          {
            yPercent: -125,
            autoAlpha: 0,
            scale: 0.96,
            duration: 1,
            ease: "none",
          },
          index
        );

        // Kartu berikutnya naik ke posisi utama.
        timeline.fromTo(
          nextCard,
          {
            y: 72,
            scale: 0.985,
            autoAlpha: 1,
          },
          {
            y: 0,
            scale: 1,
            autoAlpha: 1,
            duration: 1,
            ease: "none",
          },
          index
        );
      });

      ScrollTrigger.refresh();

      return () => {
        timeline.scrollTrigger?.kill();
        timeline.kill();

        gsap.set(cards, {
          clearProps: "all",
        });
      };
    },
    {
      scope: sectionRef,
    }
  );

  return (
    <section
      ref={sectionRef}
      id="our-capabilities"
      className={styles.capabilitiesSection}
      aria-label="Kapabilitas Kami" 
    >
      <div
  ref={introScrollRef}
  className={styles.capabilitiesIntroScroll}
>
  <header className={styles.capabilitiesIntro}>
    <h2
      className={styles.capabilitiesHeading}
      aria-label="Kapabilitas Kami"
    >
      {capabilityTitle.map((char, index) => (
        <CharacterV1
          key={`${index}-${char}`}
          char={char}
          index={index}
          centerIndex={capabilityTitleCenter}
          progress={titleProgress}
          reducedMotion={reducedMotion}
        />
      ))}
    </h2>
  </header>
</div>
      

      {/* Area scroll empat kartu */}
      <div
        ref={scrollAreaRef}
        className={styles.capabilitiesScrollArea}
        data-capabilities-scroll
      >
        <div className={styles.capabilitiesStage}>
          <div
            ref={stackRef}
            className={styles.capabilitiesStack}
          >
            {CAPABILITY_STEPS.map((step, index) => (
              <article
                key={step.title}
                className={styles.capabilitiesCard}
                data-capability-card
                style={{
                  zIndex: CAPABILITY_STEPS.length - index,
                }}
              >
                <div className={styles.capabilitiesCardMedia}>
                  <Image
                    src={step.image}
                    alt={step.alt}
                    fill
                    sizes="(max-width: 767px) 92vw, (max-width: 1100px) 58vw, 760px"
                    priority={index === 0}
                    draggable={false}
                    className={styles.capabilitiesCardImage}
                    style={{
                      objectPosition: step.objectPosition,
                    }}
                  />
                </div>

                <div className={styles.capabilitiesCardContent}>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

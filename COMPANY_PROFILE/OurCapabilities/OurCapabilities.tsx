
"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

import {
  useReducedMotion,
  useScroll,
} from "framer-motion";

import { createClient } from "@/lib/supabase/client";

import { CharacterV1 } from "@/COMPANY_PROFILE/CompanyStatistics/CompanyStatistics";

import styles from "./OurCapabilities.module.css";

gsap.registerPlugin(ScrollTrigger);

// ============================================
// TYPES
// ============================================

interface CapabilityStep {
  id: string;
  title: string;
  description: string;
  image: string;
  alt: string;
  objectPosition: string;
}

// ============================================
// ORIGINAL LOCAL FALLBACK
// ============================================

const FALLBACK_CAPABILITIES: CapabilityStep[] = [
  {
    id: "fallback-1",
    title: "Packaging Design",
    description:
      "Kami merancang struktur dan tampilan kemasan agar selaras dengan karakter merek, kebutuhan produk, dan pengalaman pengguna.",
    image: "/images/Packaging_Design.jpg",
    alt: "Peralatan dan bahan untuk proses perancangan kemasan",
    objectPosition: "center center",
  },
  {
    id: "fallback-2",
    title: "Material Selection",
    description:
      "Kami memilih material berdasarkan karakter produk, kebutuhan perlindungan, serta efisiensi proses produksi.",
    image: "/images/material_selection.jpg",
    alt: "Berbagai gelas plastik sebagai contoh material kemasan",
    objectPosition: "center center",
  },
  {
    id: "fallback-3",
    title: "Printing & Finishing",
    description:
      "Kami mengelola proses cetak dan finishing untuk menjaga ketajaman warna, detail desain, dan konsistensi hasil akhir.",
    image: "/images/printing_finishing.jpg",
    alt: "Mesin cetak untuk proses printing dan finishing",
    objectPosition: "center center",
  },
  {
    id: "fallback-4",
    title: "Production & Quality Control",
    description:
      "Kami memastikan proses produksi dan pemeriksaan kualitas berjalan sesuai spesifikasi agar kemasan siap digunakan.",
    image: "/images/Production_%26_Quality%20Control.jpg",
    alt: "Proses penyegelan dan pemeriksaan kemasan kardus",
    objectPosition: "center center",
  },
];

// ============================================
// COMPONENT
// ============================================

export default function OurCapabilities() {
  const supabase = useMemo(
    () => createClient(),
    []
  );

  const sectionRef = useRef<HTMLElement>(null);

  const scrollAreaRef = useRef<HTMLDivElement>(null);

  const stackRef = useRef<HTMLDivElement>(null);

  const introScrollRef = useRef<HTMLDivElement>(null);

  const [capabilitySteps, setCapabilitySteps] =
    useState<CapabilityStep[]>(FALLBACK_CAPABILITIES);

  const reducedMotion = Boolean(useReducedMotion());

  // ==========================================
  // FETCH SUPABASE DATA
  // ==========================================

  useEffect(() => {
    let cancelled = false;

    const loadCapabilities = async () => {
      try {
        const { data, error } = await supabase
          .from("company_capabilities")
          .select(
            "id, headline, description, image_url, display_order"
          )
          .order("display_order", {
            ascending: true,
          });

        if (error) {
          throw error;
        }

        const mappedData: CapabilityStep[] = (
          data ?? []
        ).map((item) => ({
          id: item.id,
          title: item.headline ?? "",
          description: item.description ?? "",
          image: item.image_url ?? "",
          alt: `${item.headline ?? "Kapabilitas"} - Bungkus Indonesia`,
          objectPosition: "center center",
        }));

        if (!cancelled) {
          setCapabilitySteps(mappedData);
        }
      } catch (error) {
        // Pertahankan data lokal apabila Supabase gagal.
        console.error(
          "Gagal memuat Our Capabilities:",
          error
        );
      }
    };

    void loadCapabilities();

    return () => {
      cancelled = true;
    };
  }, [supabase]);

  // ==========================================
  // TITLE SCROLL ANIMATION
  // ==========================================

  const {
    scrollYProgress: titleProgress,
  } = useScroll({
    target: introScrollRef,
    offset: ["start start", "end end"],
  });

  const capabilityTitle = Array.from(
    "KAPABILITAS KAMI"
  );

  const capabilityTitleCenter = Math.floor(
    capabilityTitle.length / 2
  );

  // ==========================================
  // GSAP CARD ANIMATION
  // ==========================================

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

      // Reduced motion support.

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

      // Original card positioning.

      gsap.set(cards, {
        autoAlpha: 1,

        y: (index) => index * 14,

        scale: (index) =>
          1 - index * 0.018,

        zIndex: (index) =>
          cards.length - index,

        transformOrigin: "center center",

        force3D: true,
      });

      // Scroll animation.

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

      dependencies: [capabilitySteps],

      revertOnUpdate: true,
    }
  );

  // ==========================================
  // RENDER
  // ==========================================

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

      {/* DYNAMIC CAPABILITY CARDS */}

      {capabilitySteps.length > 0 && (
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
              {capabilitySteps.map((step, index) => (
                <article
                  key={step.id}
                  className={styles.capabilitiesCard}
                  data-capability-card
                  style={{
                    zIndex:
                      capabilitySteps.length - index,
                  }}
                >
                  <div className={styles.capabilitiesCardMedia}>
                    
{step.image && (
  <img
    src={step.image}
    alt={step.alt}
    loading={index === 0 ? "eager" : "lazy"}
    decoding="async"
    draggable={false}
    onError={() => {
      console.error(
        "Gagal memuat gambar Our Capabilities:",
        step.image
      );
    }}
    style={{
      position: "absolute",
      inset: 0,
      width: "100%",
      height: "100%",
      objectFit: "cover",
      objectPosition: step.objectPosition,
    }}
  />
)}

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
      )}
    </section>
  );
}

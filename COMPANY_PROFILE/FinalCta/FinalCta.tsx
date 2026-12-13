"use client";

import type { ComponentType } from "react";
import { useReducedMotion } from "framer-motion";
import { ArrowUpRight, Package } from "lucide-react";
import type { VariableHoverTextProps } from "@/COMPANY_PROFILE/HeroSection/HeroSection";
import styles from "./FinalCta.module.css";
export default function FinalCta({
  onTrackOrder,
  VariableHoverText,
}: {
  onTrackOrder: (trigger: HTMLButtonElement) => void;
  VariableHoverText: ComponentType<VariableHoverTextProps>;
}) {
  const prefersReducedMotion = useReducedMotion();
  const marqueeText = "EVERY STEP · EVERY UPDATE · EVERY ORDER · ".repeat(8);

  return (
    <section
      id="final-cta"
      className={styles.finalCtaSection}
      aria-labelledby="final-cta-heading"
    >
      <div className={styles.finalCtaMarquee} aria-hidden="true">
        <div
          className={`${styles.finalCtaMarqueeTrack} ${
            prefersReducedMotion ? styles.finalCtaMarqueeStatic : ""
          }`}
        >
          <span>{marqueeText}</span>
          <span>{marqueeText}</span>
        </div>
      </div>

      <div className={styles.finalCtaContent}>
        <h2
          id="final-cta-heading"
          className={styles.finalCtaHeading}
        >
          <span className={styles.finalCtaHeadingLine}>
            <VariableHoverText text="TRACK YOUR" />
          </span>
          <span className={styles.finalCtaHeadingLine}>
            <VariableHoverText
              text="ORDER."
              className={styles.finalCtaAccent}
            />
          </span>
        </h2>

        <p className={styles.finalCtaNote}>
          Setiap pesanan memiliki proses. Pantau perkembangan
          pesanan Anda bersama Bungkus Indonesia.
        </p>

        <button
          type="button"
          className={styles.finalCtaButton}
          onClick={(event) => onTrackOrder(event.currentTarget)}
        >
          <Package size={19} aria-hidden="true" />
          <span>Lacak Pesanan Anda</span>
          <ArrowUpRight size={19} aria-hidden="true" />
        </button>

        <p className={styles.finalCtaFootnote}>
          Siapkan nomor Sales Order (SO) untuk memulai pelacakan pesanan.
        </p>
      </div>
    </section>
  );
}

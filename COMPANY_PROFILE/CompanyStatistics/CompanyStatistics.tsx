"use client";

import { useEffect, useRef, useState } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import {
  Boxes,
  Coffee,
  Factory,
  Package,
  ShoppingBag,
  Truck,
  type LucideIcon,
} from "lucide-react";

import styles from "./CompanyStatistics.module.css";
type CharacterV1Props = {
  char: string;
  index: number;
  centerIndex: number;
  progress: MotionValue<number>;
  reducedMotion: boolean;
};
export function CharacterV1({
  char,
  index,
  centerIndex,
  progress,
  reducedMotion,
}: CharacterV1Props) {
  const distance = index - centerIndex;
  const x = useTransform(
    progress,
    [0, 0.62, 1],
    [distance * 34, 0, 0]
  );
  const rotateX = useTransform(
    progress,
    [0, 0.62, 1],
    [distance * 5, 0, 0]
  );
  const rotateY = useTransform(
    progress,
    [0, 0.62, 1],
    [distance * -2.5, 0, 0]
  );
  const opacity = useTransform(
    progress,
    [0, 0.25, 0.62, 1],
    [0.55, 0.85, 1, 1]
  );
  return (
    <motion.span
      className={styles.statsCharacter}
      style={
        reducedMotion
          ? undefined
          : {
              x,
              rotateX,
              rotateY,
              opacity,
            }
      }
      aria-hidden="true"
    >
      {char === " " ? "\u00A0" : char}
    </motion.span>
  );
}
type IconCharacterProps = {
  Icon: LucideIcon;
  index: number;
  centerIndex: number;
  progress: MotionValue<number>;
  reducedMotion: boolean;
};
function CharacterV3({
  Icon,
  index,
  centerIndex,
  progress,
  reducedMotion,
}: IconCharacterProps) {
  const distance = index - centerIndex;
  const x = useTransform(
    progress,
    [0, 0.65, 1],
    [distance * 82, 0, 0]
  );
  const y = useTransform(
    progress,
    [0, 0.65, 1],
    [Math.abs(distance) * 22, 0, 0]
  );
  const rotateX = useTransform(
    progress,
    [0, 0.65, 1],
    [distance * -13, 0, 0]
  );
  const rotateY = useTransform(
    progress,
    [0, 0.65, 1],
    [distance * 38, 0, 0]
  );
  const scale = useTransform(
    progress,
    [0, 0.65, 1],
    [0.68, 1, 1]
  );
  const opacity = useTransform(
    progress,
    [0, 0.35, 0.65, 1],
    [0.25, 0.75, 1, 1]
  );
  return (
    <motion.div
      className={styles.statsIcon}
      style={
        reducedMotion
          ? undefined
          : {
              x,
              y,
              rotateX,
              rotateY,
              scale,
              opacity,
            }
      }
      aria-hidden="true"
    >
      <Icon strokeWidth={1.35} />
    </motion.div>
  );
}
type StatsMetricProps = {
  eyebrow: string;
  label: string;
  target: number;
  suffix: string;
  index: number;
  progress: MotionValue<number>;
  reducedMotion: boolean;
};
function StatsMetric({
  eyebrow,
  label,
  target,
  suffix,
  index,
  progress,
  reducedMotion,
}: StatsMetricProps) {
  const revealStart = 0.38 + index * 0.045;
  const count = useTransform(
    progress,
    [revealStart, revealStart + 0.38],
    [0, target]
  );
  const y = useTransform(
    progress,
    [revealStart, revealStart + 0.2],
    [28, 0]
  );
  const opacity = useTransform(
    progress,
    [revealStart, revealStart + 0.16],
    [0, 1]
  );
  const [displayValue, setDisplayValue] = useState(
    reducedMotion ? target : 0
  );
  useEffect(() => {
    if (reducedMotion) return;
    return count.on("change", (latest) => {
      setDisplayValue(Math.round(latest));
    });
  }, [count, reducedMotion]);
  return (
    <motion.article
      className={styles.statsMetric}
      style={
        reducedMotion
          ? undefined
          : {
              y,
              opacity,
            }
      }
    >
      <p className={styles.statsMetricEyebrow}>
        {eyebrow}
      </p>
      <div className={styles.statsMetricNumber}>
        <span>
          {(reducedMotion ? target : displayValue).toLocaleString("id-ID")}
        </span>
        <span className={styles.statsMetricSuffix}>
          {suffix}
        </span>
      </div>
      <p className={styles.statsMetricLabel}>
        {label}
      </p>
    </motion.article>
  );
}
function Bracket({
  className,
}: {
  className: string;
}) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 27 78"
      className={className}
      aria-hidden="true"
    >
      <path
        fill="currentColor"
        d="M26.52 77.21h-5.75c-6.83 0-12.38-5.56-12.38-12.38V48.38C8.39 43.76 4.63 40 .01 40v-4c4.62 0 8.38-3.76 8.38-8.38V12.4C8.38 5.56 13.94 0 20.77 0h5.75v4h-5.75c-4.62 0-8.38 3.76-8.38 8.38V27.6c0 4.34-2.25 8.17-5.64 10.38 3.39 2.21 5.64 6.04 5.64 10.38v16.45c0 4.62 3.76 8.38 8.38 8.38h5.75v4.02Z"
      />
    </svg>
  );
}
const STATISTICS_ICONS: LucideIcon[] = [
  Package,
  Boxes,
  Factory,
  Truck,
  Coffee,
  ShoppingBag,
];
const COMPANY_METRICS = [
  {
    eyebrow: "PARTNERSHIP",
    target: 100,
    suffix: "+",
    label: "Brand Bermitra",
  },
  {
    eyebrow: "PRODUCTION",
    target: 10,
    suffix: "Juta+",
    label: "Kapasitas Produksi Bulanan",
  },
  {
    eyebrow: "EXPERIENCE",
    target: 11,
    suffix: "+",
    label: "Pengalaman Manufaktur",
  },
  {
    eyebrow: "SPECIFICATIONS",
    target: 50,
    suffix: "+",
    label: "Varian Spesifikasi",
  },
];
export default function CompanyStatistics() {
  const textSectionRef = useRef<HTMLDivElement>(null);
  const metricsSectionRef = useRef<HTMLDivElement>(null);
  const reducedMotion = Boolean(useReducedMotion());
  const { scrollYProgress: textProgress } = useScroll({
    target: textSectionRef,
    offset: ["start start", "end end"],
  });
  const { scrollYProgress: metricsProgress } = useScroll({
    target: metricsSectionRef,
    offset: ["start start", "end end"],
  });
  const headline = "lebih dari kemasan";
  const headlineCharacters = Array.from(headline);
  const headlineCenterIndex = Math.floor(
    headlineCharacters.length / 2
  );
  const iconCenterIndex = Math.floor(
    STATISTICS_ICONS.length / 2
  );
  return (
    <section
      id="company-statistics"
      className={styles.statsSection}
      aria-label="Statistik perusahaan Bungkus Indonesia"
    >
      <div
        ref={textSectionRef}
        className={styles.statsScroll}
      >
        <div
          className={`${styles.statsStage} ${styles.statsStageText}`}
        >
          <h2
            id="stats-heading"
            className={styles.statsText}
            aria-label="Lebih dari kemasan"
          >
            {headlineCharacters.map((char, index) => (
              <CharacterV1
                key={`${index}-${char}`}
                char={char}
                index={index}
                centerIndex={headlineCenterIndex}
                progress={textProgress}
                reducedMotion={reducedMotion}
              />
            ))}
          </h2>
        </div>
      </div>

      <div
        ref={metricsSectionRef}
        className={styles.statsScroll}
      >
        <div
          className={`${styles.statsStage} ${styles.statsStageMetrics}`}
        >
          <p className={styles.statsPrompt}>
            <Bracket className={styles.statsBracket} />
            <span>
              Dari produksi hingga distribusi
            </span>
            <Bracket
              className={`${styles.statsBracket} ${styles.statsBracketReverse}`}
            />
          </p>
          <div className={styles.statsIconRow}>
            {STATISTICS_ICONS.map((Icon, index) => (
              <CharacterV3
                key={`icon-v3-${index}`}
                Icon={Icon}
                index={index}
                centerIndex={iconCenterIndex}
                progress={metricsProgress}
                reducedMotion={reducedMotion}
              />
            ))}
          </div>
          <div className={styles.statsMetrics}>
            {COMPANY_METRICS.map((metric, index) => (
              <StatsMetric
                key={metric.eyebrow}
                eyebrow={metric.eyebrow}
                target={metric.target}
                suffix={metric.suffix}
                label={metric.label}
                index={index}
                progress={metricsProgress}
                reducedMotion={reducedMotion}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

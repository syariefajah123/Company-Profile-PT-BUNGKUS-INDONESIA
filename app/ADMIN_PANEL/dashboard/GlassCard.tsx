
"use client";

import {
  type ReactNode,
  type PointerEvent,
} from "react";

import {
  motion,
  useReducedMotion,
} from "motion/react";

import styles from "./dashboard.module.css";

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  interactive?: boolean;
}

export default function GlassCard({
  children,
  className = "",
  delay = 0,
  interactive = true,
}: GlassCardProps) {
  const reducedMotion = useReducedMotion();

  const handlePointerMove = (
    event: PointerEvent<HTMLElement>
  ) => {
    if (!interactive || reducedMotion) return;

    const card = event.currentTarget;
    const rect = card.getBoundingClientRect();

    if (!rect.width || !rect.height) return;

    const x =
      ((event.clientX - rect.left) /
        rect.width) * 100;

    const y =
      ((event.clientY - rect.top) /
        rect.height) * 100;

    card.style.setProperty(
      "--glass-x",
      `${x}%`
    );

    card.style.setProperty(
      "--glass-y",
      `${y}%`
    );
  };

  return (
    <motion.section
      className={`${styles.glassCard} ${className}`}
      initial={
        reducedMotion
          ? false
          : {
              opacity: 0,
              y: 20,
              scale: 0.98,
            }
      }
      animate={{
        opacity: 1,
        y: 0,
        scale: 1,
      }}
      transition={{
        duration: reducedMotion ? 0 : 0.7,
        delay: reducedMotion ? 0 : delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      whileHover={
        interactive && !reducedMotion
          ? {
              y: -4,
              transition: {
                duration: 0.3,
              },
            }
          : undefined
      }
      onPointerMove={handlePointerMove}
      onPointerLeave={(event) => {
        event.currentTarget.style.setProperty(
          "--glass-x",
          "50%"
        );

        event.currentTarget.style.setProperty(
          "--glass-y",
          "0%"
        );
      }}
    >
      <div
        className={styles.glassReflection}
        aria-hidden="true"
      />

      <div
        className={styles.glassSweep}
        aria-hidden="true"
      />

      <div className={styles.glassContent}>
        {children}
      </div>
    </motion.section>
  );
}


"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";

import { createClient } from "@/lib/supabase/client";

import styles from "./OurPartners.module.css";

// ============================================
// TYPES
// ============================================

interface Partner {
  id: string;
  logo_url: string;
}

// ============================================
// CONFIGURATION
// ============================================

// Jumlah pengulangan kelompok logo.
// Semua kelompok memiliki isi yang identik.
const GROUP_COUNT = 6;

// ============================================
// MAIN COMPONENT
// ============================================

export default function OurPartners() {
  const supabase = useMemo(() => createClient(), []);

  const [partners, setPartners] = useState<Partner[]>([]);
  const [loading, setLoading] = useState(true);

  // ==========================================
  // FETCH PARTNERS
  // ==========================================

  const fetchPartners = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from("partners")
        .select("id, logo_url")
        .order("id", { ascending: true });

      if (error) throw error;

      setPartners(data ?? []);
    } catch (error) {
      console.error("Gagal mengambil logo partner:", error);
      setPartners([]);
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    void fetchPartners();
  }, [fetchPartners]);

  // ==========================================
  // RENDER LOGO GROUP
  // ==========================================

  const renderLogoGroup = (
    reverse = false,
    duplicate = false,
    groupIndex = 0
  ) => {
    const logos = reverse
      ? [...partners].reverse()
      : partners;

    return (
      <div
        key={`${reverse ? "reverse" : "normal"}-${groupIndex}`}
        className={styles.partnersMarqueeGroup}
        aria-hidden={duplicate ? true : undefined}
      >
        {logos.map((logo) => (
          <div
            key={`${groupIndex}-${logo.id}`}
            className={styles.partnerLogoItem}
          >
            <Image
              src={logo.logo_url}
              alt={duplicate ? "" : "Logo partner"}
              fill
              unoptimized
              sizes="(max-width: 767px) 150px, (max-width: 1200px) 190px, 230px"
              className={styles.partnerLogoImage}
              draggable={false}
            />
          </div>
        ))}
      </div>
    );
  };

  // ==========================================
  // LOADING / EMPTY STATE
  // ==========================================

  if (loading || partners.length === 0) {
    return null;
  }

  // ==========================================
  // RENDER REPEATED GROUPS
  // ==========================================

  const renderMarqueeGroups = (reverse = false) => {
    return Array.from({ length: GROUP_COUNT }, (_, index) =>
      renderLogoGroup(
        reverse,
        index !== 0,
        index
      )
    );
  };

  // ==========================================
  // MAIN RENDER
  // ==========================================

  return (
    <section
      id="our-partners"
      className={styles.partnersSection}
      aria-labelledby="partners-heading"
    >
      {/* HEADER */}

      <header className={styles.partnersHeader}>
        <h2
          id="partners-heading"
          className={styles.partnersHeading}
        >
          Our <em>Partners.</em>
        </h2>

        <p className={styles.partnersDescription}>
          Terima kasih kepada para brand dan mitra yang telah
          mempercayakan kebutuhan kemasannya kepada Bungkus Indonesia.
        </p>
      </header>

      {/* PARTNER MARQUEE */}

      <div className={styles.partnersMarqueeStack}>

        {/* BARIS PERTAMA - KE KIRI */}

        <div
          className={styles.partnersMarqueeViewport}
          role="group"
          aria-label="Logo partner bergerak ke kiri"
        >
          <div
            className={`${styles.partnersMarqueeTrack} ${styles.partnersTrackLeft}`}
          >
            {renderMarqueeGroups(false)}
          </div>
        </div>

        {/* BARIS KEDUA - KE KANAN */}

        <div
          className={styles.partnersMarqueeViewport}
          role="group"
          aria-label="Logo partner bergerak ke kanan"
        >
          <div
            className={`${styles.partnersMarqueeTrack} ${styles.partnersTrackRight}`}
          >
            {renderMarqueeGroups(true)}
          </div>
        </div>

      </div>
    </section>
  );
}

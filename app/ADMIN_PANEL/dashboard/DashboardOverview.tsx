
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import {
  Package,
  Users,
  Handshake,
  MessageSquareQuote,
  CircleCheck,
  CircleMinus,
  ArrowUpRight,
  LayoutGrid,
  Database,
  Building2,
  Contact,
} from "lucide-react";

import {
  animate,
  motion,
  useReducedMotion,
} from "motion/react";

import { createClient } from "@/lib/supabase/client";

import GlassCard from "./GlassCard";
import styles from "./dashboard.module.css";

// =============================================
// DASHBOARD STATISTICS TYPES
// =============================================

export interface DashboardStats {
  products: number | null;
  team: number | null;
  partners: number | null;
  testimonials: number | null;
  active: number | null;
  inactive: number | null;
}

const initialStats: DashboardStats = {
  products: null,
  team: null,
  partners: null,
  testimonials: null,
  active: null,
  inactive: null,
};

// =============================================
// ANIMATED STATISTIC COUNTER
// =============================================

function AnimatedCounter({
  value,
}: {
  value: number | null;
}) {
  const [display, setDisplay] = useState(0);

  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (value === null || reducedMotion) {
      return;
    }

    const animation = animate(0, value, {
      duration: 1.2,
      ease: [0.22, 1, 0.36, 1],

      onUpdate(latest) {
        setDisplay(Math.round(latest));
      },
    });

    return () => {
      animation.stop();
    };
  }, [value, reducedMotion]);

  if (value === null) {
    return <span>—</span>;
  }

  return (
    <span>
      {(reducedMotion ? value : display).toLocaleString("id-ID")}
    </span>
  );
}

// =============================================
// DASHBOARD OVERVIEW COMPONENT
// =============================================

export default function DashboardOverview({
  stats: providedStats = initialStats,
}: {
  stats?: DashboardStats;
}) {
  const [stats, setStats] =
    useState<DashboardStats>(providedStats);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ===========================================
  // FETCH DASHBOARD STATISTICS FROM SUPABASE
  // ===========================================

  useEffect(() => {
    let cancelled = false;

    const fetchDashboardStats = async () => {
      setLoading(true);
      setError("");

      try {
        const supabase = createClient();

        // =====================================
        // FETCH PRODUCTS AND TEAM MEMBERS
        // =====================================

        const [
          totalProductsResult,
          activeProductsResult,
          inactiveProductsResult,
          totalTeamResult,
        ] = await Promise.all([
          // TOTAL PRODUCTS

          supabase
            .from("products")
            .select("id", {
              count: "exact",
              head: true,
            }),

          // ACTIVE PRODUCTS

          supabase
            .from("products")
            .select("id", {
              count: "exact",
              head: true,
            })
            .eq("is_active", true),

          // INACTIVE PRODUCTS

          supabase
            .from("products")
            .select("id", {
              count: "exact",
              head: true,
            })
            .eq("is_active", false),

          // TOTAL TEAM MEMBERS

          supabase
            .from("team_members")
            .select("id", {
              count: "exact",
              head: true,
            }),
        ]);

        if (cancelled) return;

        // =====================================
        // PRODUCT ERROR HANDLING
        // =====================================

        if (totalProductsResult.error) {
          throw totalProductsResult.error;
        }

        if (activeProductsResult.error) {
          throw activeProductsResult.error;
        }

        if (inactiveProductsResult.error) {
          throw inactiveProductsResult.error;
        }

        // =====================================
        // TEAM ERROR HANDLING
        // =====================================

        if (totalTeamResult.error) {
          console.error(
            "Dashboard: Failed to fetch team members.",
            totalTeamResult.error
          );
        }

        // =====================================
        // GET DATABASE COUNTS
        // =====================================

        const totalProducts =
          totalProductsResult.count ?? 0;

        const activeProducts =
          activeProductsResult.count ?? 0;

        const inactiveProducts =
          inactiveProductsResult.count ?? 0;

        const totalTeam =
          totalTeamResult.error
            ? null
            : totalTeamResult.count ?? 0;

        // =====================================
        // UPDATE DASHBOARD STATISTICS
        // =====================================

        setStats((previousStats) => ({
          ...previousStats,

          products: totalProducts,

          team: totalTeam,

          active: activeProducts,

          inactive: inactiveProducts,
        }));

        // =====================================
        // ERROR MESSAGE
        // =====================================

        if (totalTeamResult.error) {
          setError(
            "Data anggota tim gagal dimuat. Periksa tabel team_members dan izin akses Supabase."
          );
        }

      } catch (fetchError) {
        if (cancelled) return;

        console.error(
          "Dashboard: Failed to fetch statistics.",
          fetchError
        );

        setError(
          fetchError instanceof Error
            ? fetchError.message
            : "Gagal memuat data statistik."
        );

      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void fetchDashboardStats();

    // =========================================
    // AUTO REFRESH WHEN DATABASE CHANGES
    // =========================================

    const supabase = createClient();

    const channel = supabase
      .channel("dashboard-statistics")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "products",
        },
        () => {
          void fetchDashboardStats();
        }
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "team_members",
        },
        () => {
          void fetchDashboardStats();
        }
      )
      .subscribe();

    return () => {
      cancelled = true;
      void supabase.removeChannel(channel);
    };
  }, []);

  // ===========================================
  // STATISTIC CARDS
  // ===========================================

  const cards = [
    {
      label: "Total Produk",
      value: stats.products,
      icon: Package,
      color: "blue",
    },
    {
      label: "Total Anggota Tim",
      value: stats.team,
      icon: Users,
      color: "blue",
    },
    {
      label: "Total Partner",
      value: stats.partners,
      icon: Handshake,
      color: "blue",
    },
    {
      label: "Total Testimonial",
      value: stats.testimonials,
      icon: MessageSquareQuote,
      color: "blue",
    },
    {
      label: "Konten Aktif",
      value: stats.active,
      icon: CircleCheck,
      color: "green",
    },
    {
      label: "Konten Tidak Aktif",
      value: stats.inactive,
      icon: CircleMinus,
      color: "gray",
    },
  ] as const;

  // ===========================================
  // CONTENT MANAGEMENT MODULES
  // ===========================================

  const modules = [
    {
      label: "Produk",
      icon: Package,
    },
    {
      label: "Anggota Tim",
      icon: Users,
    },
    {
      label: "Partner",
      icon: Handshake,
    },
    {
      label: "Testimonial",
      icon: MessageSquareQuote,
    },
    {
      label: "Perusahaan",
      icon: Building2,
    },
    {
      label: "Kontak",
      icon: Contact,
    },
  ];

  // ===========================================
  // PUBLICATION STATISTICS
  // ===========================================

  const hasPublicationData =
    stats.active !== null &&
    stats.inactive !== null;

  const total =
    (stats.active ?? 0) +
    (stats.inactive ?? 0);

  const activePercentage =
    hasPublicationData && total > 0
      ? Math.round(
          ((stats.active ?? 0) / total) * 100
        )
      : 0;

  // ===========================================
  // DASHBOARD RENDER
  // ===========================================

  return (
    <div className={styles.dashboard}>

      {/* PAGE HEADING */}

      <div className={styles.pageHeading}>

        <motion.div
          initial={{
            opacity: 0,
            y: 14,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            duration: 0.6,
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          <h1>Overview</h1>

          <p>
            Kelola dan pantau konten Company Profile.
          </p>
        </motion.div>

        <Link
          href="/admin/dashboard/content"
          className={styles.primaryButton}
        >
          <LayoutGrid size={18} />

          Kelola Konten

          <ArrowUpRight size={16} />
        </Link>

      </div>

      {/* STATISTIC CARDS */}

      <div className={styles.statsGrid}>

        {cards.map((card, index) => {
          const Icon = card.icon;

          return (
            <GlassCard
              key={card.label}
              delay={index * 0.075}
              className={styles.statCard}
            >

              <div className={styles.statHeading}>

                <div
                  className={styles.statIcon}
                  data-color={card.color}
                >
                  <Icon
                    size={23}
                    strokeWidth={1.8}
                  />
                </div>

              </div>

              <div className={styles.statBody}>

                <span className={styles.statLabel}>
                  {card.label}
                </span>

                <strong className={styles.statValue}>
                  <AnimatedCounter
                    value={card.value}
                  />
                </strong>

              </div>

            </GlassCard>
          );
        })}

      </div>

      {/* OVERVIEW PANELS */}

      <div className={styles.overviewGrid}>

        {/* PUBLICATION STATUS */}

        <GlassCard
          delay={0.5}
          interactive={false}
        >

          <div className={styles.panelHeading}>

            <h2>Status Publikasi</h2>

            <p>
              Ringkasan konten produk aktif dan nonaktif.
            </p>

          </div>

          {hasPublicationData ? (
            <>

              <div className={styles.publicationValue}>
                {activePercentage}%
              </div>

              <div
                className={styles.progressTrack}
                role="progressbar"
                aria-label="Persentase konten aktif"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={activePercentage}
              >

                <motion.div
                  className={styles.progressFill}
                  initial={{
                    width: 0,
                  }}
                  animate={{
                    width: `${activePercentage}%`,
                  }}
                  transition={{
                    duration: 1.2,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                />

              </div>

              <div className={styles.publicationLegend}>

                <span>
                  <i className={styles.activeDot} />
                  Aktif: {stats.active}
                </span>

                <span>
                  <i className={styles.inactiveDot} />
                  Nonaktif: {stats.inactive}
                </span>

              </div>

            </>
          ) : (

            <div
              className={styles.emptyState}
              role={error ? "alert" : "status"}
            >

              <Database
                size={30}
                strokeWidth={1.5}
              />

              <p>
                {loading
                  ? "Memuat data statistik..."
                  : error ||
                    "Data statistik belum terhubung."}
              </p>

            </div>

          )}

        </GlassCard>

        {/* CONTENT MANAGEMENT */}

        <GlassCard
          delay={0.58}
          interactive={false}
        >

          <div className={styles.panelHeading}>

            <h2>Manajemen Konten</h2>

            <p>
              Modul pengelolaan Company Profile.
            </p>

          </div>

          <div className={styles.overviewMenu}>

            {modules.map((module) => {
              const Icon = module.icon;

              return (
                <div
                  key={module.label}
                  className={styles.overviewMenuItem}
                >

                  <Icon size={19} />

                  <span>
                    {module.label}
                  </span>

                </div>
              );
            })}

          </div>

          <Link
            href="/admin/dashboard/content"
            className={styles.secondaryButton}
          >

            Buka Manajemen Konten

            <ArrowUpRight size={17} />

          </Link>

        </GlassCard>

      </div>

    </div>
  );
}

"use client";

import {
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { motion } from "motion/react";

import {
  ArrowLeft,
  Plus,
  Search,
  Handshake,
  Pencil,
  Trash2,
  LoaderCircle,
  RefreshCw,
  X,
  CircleCheck,
} from "lucide-react";

import { createClient } from "@/lib/supabase/client";
import GlassCard from "../../GlassCard";

import PartnerForm, {
  type Partner,
  removeUnusedPartnerImage,
  PARTNERS_ROUTE,
} from "./PartnerForm";

import dashboardStyles from "../../dashboard.module.css";
import styles from "./partners.module.css";

// ============================================
// MAIN PAGE
// ============================================

export default function PartnersPage() {
  return (
    <Suspense
      fallback={
        <div className={styles.loadingState}>
          <LoaderCircle
            size={28}
            className={dashboardStyles.spinner}
          />
          Memuat halaman partner...
        </div>
      }
    >
      <PartnersContent />
    </Suspense>
  );
}

// ============================================
// NAVIGATION
// ============================================

function PartnersContent() {
  const searchParams = useSearchParams();

  const editId = searchParams.get("edit");
  const isCreating = searchParams.get("new") === "1";

  // EDIT PARTNER

  if (editId) {
    return (
      <PartnerForm
        key={`edit-${editId}`}
        partnerId={editId}
      />
    );
  }

  // ADD PARTNER

  if (isCreating) {
    return <PartnerForm key="new-partner" />;
  }

  // PARTNER LIST

  return <PartnersList />;
}

// ============================================
// ERROR MESSAGE
// ============================================

function getErrorMessage(
  error: unknown,
  fallback: string
): string {
  if (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof error.message === "string"
  ) {
    return error.message;
  }

  return fallback;
}

// ============================================
// PARTNER LIST
// ============================================

function PartnersList() {
  const supabase = useMemo(() => createClient(), []);

  const [partners, setPartners] = useState<Partner[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadVersion, setLoadVersion] = useState(0);

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [selectedPartner, setSelectedPartner] =
    useState<Partner | null>(null);

  const [deleting, setDeleting] = useState(false);

  const deleteLock = useRef(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  // ==========================================
  // FETCH PARTNERS
  // ==========================================

  useEffect(() => {
    let cancelled = false;

    const loadPartners = async () => {
      setLoading(true);
      setError("");

      try {
        const { data, error } = await supabase
          .from("partners")
          .select("id, name, logo_url")
          .order("id", { ascending: true });

        if (error) throw error;

        if (!cancelled) {
          setPartners((data ?? []) as Partner[]);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            getErrorMessage(
              err,
              "Gagal mengambil data partner."
            )
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void loadPartners();

    return () => {
      cancelled = true;
    };
  }, [supabase, loadVersion]);

  // ==========================================
  // SEARCH PARTNERS
  // ==========================================

  const filteredPartners = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return partners.filter((partner) =>
      (partner.name?.trim() || "Tanpa Nama")
        .toLowerCase()
        .includes(keyword)
    );
  }, [partners, search]);

  // ==========================================
  // DELETE DIALOG
  // ==========================================

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    if (selectedPartner && !dialog.open) {
      dialog.showModal();
    }

    if (!selectedPartner && dialog.open) {
      dialog.close();
    }
  }, [selectedPartner]);

  // ==========================================
  // DELETE PARTNER
  // ==========================================

  const handleDelete = async () => {
    if (!selectedPartner || deleteLock.current) {
      return;
    }

    deleteLock.current = true;

    setDeleting(true);
    setError("");
    setNotice("");

    const partner = selectedPartner;

    try {
      const { error } = await supabase
        .from("partners")
        .delete()
        .eq("id", partner.id)
        .select("id")
        .single();

      if (error) throw error;

      setPartners((current) =>
        current.filter((item) => item.id !== partner.id)
      );

      setSelectedPartner(null);

      const warning = await removeUnusedPartnerImage(
        supabase,
        partner.logo_url
      );

      setNotice(
        warning
          ? `Partner berhasil dihapus. ${warning}`
          : "Partner berhasil dihapus."
      );
    } catch (err) {
      setError(
        getErrorMessage(
          err,
          "Gagal menghapus partner."
        )
      );

      setSelectedPartner(null);
    } finally {
      setDeleting(false);
      deleteLock.current = false;
    }
  };

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <div className={dashboardStyles.dashboard}>
      {/* PAGE HEADER */}

      <div className={styles.headingArea}>
        <Link
          href="/admin/dashboard/content"
          className={dashboardStyles.backLink}
        >
          <ArrowLeft size={16} />
          Content Management
        </Link>

        <div className={dashboardStyles.pageHeading}>
          <div>
            <h1>Manajemen Partner</h1>

            <p>
              Kelola identitas dan logo partner Company Profile.
            </p>
          </div>

          <Link
            href={`${PARTNERS_ROUTE}?new=1`}
            className={dashboardStyles.primaryButton}
          >
            <Plus size={18} />
            Tambah Partner
          </Link>
        </div>
      </div>

      {/* STATISTICS */}

      <div className={dashboardStyles.statsGrid}>
        <GlassCard
          className={styles.statCard}
          interactive={false}
        >
          <div
            className={dashboardStyles.statIcon}
            data-color="blue"
          >
            <Handshake size={22} />
          </div>

          <div className={dashboardStyles.statBody}>
            <span className={dashboardStyles.statLabel}>
              Total Partner
            </span>

            <motion.strong
              key={partners.length}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className={dashboardStyles.statValue}
            >
              {loading ? "—" : partners.length}
            </motion.strong>
          </div>
        </GlassCard>
      </div>

      {/* SUCCESS MESSAGE */}

      {notice && (
        <div
          className={styles.successMessage}
          role="status"
        >
          <CircleCheck size={18} />

          <span>{notice}</span>

          <button
            type="button"
            onClick={() => setNotice("")}
            aria-label="Tutup notifikasi"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* ERROR MESSAGE */}

      {error && (
        <div
          className={dashboardStyles.errorBanner}
          role="alert"
        >
          {error}
        </div>
      )}

      {/* PARTNER TABLE */}

      <GlassCard delay={0.2} interactive={false}>
        <div className={styles.tableHeader}>
          <div className={dashboardStyles.panelHeading}>
            <h2>Daftar Partner</h2>

            <p>
              {loading
                ? "Memuat data partner..."
                : `${filteredPartners.length} partner ditampilkan`}
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              setLoadVersion((value) => value + 1)
            }
            className={styles.iconButton}
            title="Muat ulang data"
            aria-label="Muat ulang data"
            disabled={loading}
          >
            <RefreshCw
              size={18}
              className={
                loading
                  ? dashboardStyles.spinner
                  : undefined
              }
            />
          </button>
        </div>

        {/* SEARCH */}

        <div className={styles.toolbar}>
          <div className={styles.searchBox}>
            <Search size={18} />

            <input
              type="search"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Cari nama partner..."
              aria-label="Cari nama partner"
            />
          </div>
        </div>

        {/* LOADING STATE */}

        {loading ? (
          <div className={styles.loadingState}>
            <LoaderCircle
              size={28}
              className={dashboardStyles.spinner}
            />

            Memuat partner...
          </div>
        ) : filteredPartners.length === 0 ? (
          <div className={styles.loadingState}>
            <Handshake size={32} />

            <p>
              {error
                ? "Data partner belum dapat dimuat."
                : partners.length === 0
                  ? "Belum ada partner."
                  : "Tidak ada partner yang ditemukan."}
            </p>
          </div>
        ) : (
          <div className={styles.tableWrapper}>
            <table className={styles.partnerTable}>
              <thead>
                <tr>
                  <th>Partner</th>
                  <th>Logo</th>
                  <th>Aksi</th>
                </tr>
              </thead>

              <tbody>
                {filteredPartners.map((partner, index) => {
                  const partnerName =
                    partner.name?.trim() || "Tanpa Nama";

                  return (
                    <motion.tr
                      key={partner.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{
                        delay: Math.min(index * 0.025, 0.3),
                      }}
                    >
                      {/* PARTNER NAME */}

                      <td>
                        <div className={styles.partnerInfo}>
                          <div className={styles.partnerText}>
                            <strong>{partnerName}</strong>
                          </div>
                        </div>
                      </td>

                      {/* PARTNER LOGO */}

                      <td>
                        <div className={styles.partnerImage}>
                          <Image
                            src={partner.logo_url}
                            alt={partnerName}
                            width={64}
                            height={64}
                            unoptimized
                            className={styles.thumbnail}
                          />
                        </div>
                      </td>

                      {/* ACTIONS */}

                      <td>
                        <div className={styles.actions}>
                          <Link
                            href={`${PARTNERS_ROUTE}?edit=${encodeURIComponent(
                              partner.id
                            )}`}
                            className={styles.iconButton}
                            title="Edit partner"
                            aria-label={`Edit ${partnerName}`}
                          >
                            <Pencil size={16} />
                          </Link>

                          <button
                            type="button"
                            className={styles.deleteButton}
                            title="Hapus partner"
                            aria-label={`Hapus ${partnerName}`}
                            onClick={() =>
                              setSelectedPartner(partner)
                            }
                            disabled={deleting}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </GlassCard>

      {/* DELETE CONFIRMATION */}

      <dialog
        ref={dialogRef}
        className={styles.deleteDialog}
        aria-labelledby="delete-partner-title"
        onCancel={(event) => {
          event.preventDefault();

          if (!deleting) {
            setSelectedPartner(null);
          }
        }}
      >
        {selectedPartner && (
          <div className={styles.dialogContent}>
            <div className={styles.dangerIcon}>
              <Trash2 size={25} />
            </div>

            <h2 id="delete-partner-title">
              Hapus Partner?
            </h2>

            <p>
              Partner{" "}
              <strong>
                {selectedPartner.name?.trim() || "Tanpa Nama"}
              </strong>{" "}
              akan dihapus dari Company Profile.
              Tindakan ini tidak dapat dibatalkan.
            </p>

            <div className={styles.formActions}>
              <button
                type="button"
                className={styles.cancelButton}
                onClick={() => setSelectedPartner(null)}
                disabled={deleting}
              >
                Batal
              </button>

              <button
                type="button"
                className={styles.dangerButton}
                onClick={() => void handleDelete()}
                disabled={deleting}
              >
                {deleting && (
                  <LoaderCircle
                    size={16}
                    className={dashboardStyles.spinner}
                  />
                )}

                {deleting
                  ? "Menghapus..."
                  : "Hapus Partner"}
              </button>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}

"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  type SupabaseClient,
} from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";

import {
  ArrowLeft,
  Plus,
  Search,
  Pencil,
  Trash2,
  RefreshCw,
  X,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

import TestimonialForm, {
  type Testimonial,
  type TestimonialFormValues,
} from "./TestimonialForm";

import styles from "./testimonials.module.css";
import dashboardStyles from "../../dashboard.module.css";

// ============================================
// SUPABASE CONFIGURATION
// ============================================

const STORAGE_BUCKET = "cms-testimonial-images";
const MAX_FILE_SIZE = 20 * 1024 * 1024;

let supabaseInstance: SupabaseClient | null = null;

function getSupabase(): SupabaseClient {
  if (supabaseInstance) return supabaseInstance;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    const missingVariables = [
      !url && "NEXT_PUBLIC_SUPABASE_URL",
      !key && "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
    ].filter(Boolean);

    throw new Error(
      `Konfigurasi Supabase belum lengkap. Variabel yang belum tersedia: ${missingVariables.join(", ")}. Periksa .env.local di root proyek, lalu restart server Next.js.`
    );
  }

  // Reuse the shared browser client so Admin operations keep the same
  // cookie-backed session and continue to be governed by Supabase RLS.
  supabaseInstance = createClient();

  return supabaseInstance;
}

// ============================================
// STORAGE HELPERS
// ============================================

function getStoragePath(url: string | null): string | null {
  if (!url) return null;

  const marker = `/storage/v1/object/public/${STORAGE_BUCKET}/`;
  const index = url.indexOf(marker);

  if (index === -1) return null;

  try {
    return decodeURIComponent(
      url.substring(index + marker.length).split("?")[0]
    );
  } catch {
    return null;
  }
}

async function removeLogo(url: string | null): Promise<boolean> {
  const path = getStoragePath(url);

  if (!path) return true;

  const { error } = await getSupabase()
    .storage
    .from(STORAGE_BUCKET)
    .remove([path]);

  return !error;
}

// ============================================
// PAGE COMPONENT
// ============================================

type Feedback = {
  type: "success" | "error";
  message: string;
};

export default function TestimonialsPage() {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [search, setSearch] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Testimonial | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Testimonial | null>(null);

  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  // ============================================
  // FETCH TESTIMONIALS
  // ============================================

  const loadTestimonials = useCallback(async () => {
    setLoading(true);
    setLoadError(null);

    try {
      const { data, error } = await getSupabase()
        .from("testimonials")
        .select("id, author, role, company, quote, logo_url")
        .order("author", { ascending: true });

      if (error) throw error;

      setTestimonials((data ?? []) as Testimonial[]);
    } catch (error) {
      console.error("Load testimonials:", error);

      setLoadError(
        error instanceof Error
          ? error.message
          : "Gagal mengambil data testimonial."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadTestimonials();
  }, [loadTestimonials]);

  // ============================================
  // SEARCH
  // ============================================

  const filteredTestimonials = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    if (!keyword) return testimonials;

    return testimonials.filter((item) =>
      [
        item.author,
        item.role,
        item.company,
        item.quote,
      ].some((value) => value.toLowerCase().includes(keyword))
    );
  }, [testimonials, search]);

  // ============================================
  // OPEN FORM
  // ============================================

  function openAddForm() {
    setEditing(null);
    setFormOpen(true);
    setFeedback(null);
  }

  function openEditForm(item: Testimonial) {
    setEditing(item);
    setFormOpen(true);
    setFeedback(null);
  }

  function closeForm() {
    if (saving) return;

    setFormOpen(false);
    setEditing(null);
  }

  // ============================================
  // SAVE TESTIMONIAL
  // ============================================

  async function handleSave(values: TestimonialFormValues) {
    setSaving(true);
    setFeedback(null);

    let uploadedPath: string | null = null;

    try {
      const supabase = getSupabase();

      const payload: {
        author: string;
        role: string;
        company: string;
        quote: string;
        logo_url: string | null;
      } = {
        author: values.author.trim(),
        role: values.role.trim(),
        company: values.company.trim(),
        quote: values.quote.trim(),
        logo_url: editing?.logo_url ?? null,
      };

      // ========================================
      // UPLOAD NEW LOGO
      // ========================================

      if (values.logoFile) {
        const file = values.logoFile;

        if (file.size > MAX_FILE_SIZE) {
          throw new Error("Ukuran logo maksimal 20 MB.");
        }

        const allowedTypes = [
          "image/png",
          "image/jpeg",
          "image/webp",
        ];

        if (!allowedTypes.includes(file.type)) {
          throw new Error("Format logo tidak didukung.");
        }

        const extension =
          file.type === "image/png"
            ? "png"
            : file.type === "image/webp"
              ? "webp"
              : "jpg";

        const filePath = `logos/${crypto.randomUUID()}.${extension}`;

        const { error: uploadError } = await supabase
          .storage
          .from(STORAGE_BUCKET)
          .upload(filePath, file, {
            cacheControl: "3600",
            upsert: false,
            contentType: file.type,
          });

        if (uploadError) throw uploadError;

        uploadedPath = filePath;

        const { data } = supabase
          .storage
          .from(STORAGE_BUCKET)
          .getPublicUrl(filePath);

        payload.logo_url = data.publicUrl;
      } else if (values.removeLogo) {
        payload.logo_url = null;
      }

      // ========================================
      // INSERT / UPDATE DATABASE
      // ========================================

      if (editing) {
        const { error } = await supabase
          .from("testimonials")
          .update(payload)
          .eq("id", editing.id)
          .select("id")
          .single();

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("testimonials")
          .insert(payload);

        if (error) throw error;
      }

      // ========================================
      // DELETE OLD LOGO AFTER SUCCESS
      // ========================================

      if (
        editing?.logo_url &&
        payload.logo_url !== editing.logo_url
      ) {
        const cleanupSuccess = await removeLogo(editing.logo_url);

        if (!cleanupSuccess) {
          console.warn("Logo lama gagal dihapus dari Storage.");
        }
      }

      setFeedback({
        type: "success",
        message: editing
          ? "Testimonial berhasil diperbarui."
          : "Testimonial berhasil ditambahkan.",
      });

      setFormOpen(false);
      setEditing(null);

      await loadTestimonials();

    } catch (error) {
      console.error("Save testimonial:", error);

      // Remove newly uploaded logo if database save fails.
      if (uploadedPath) {
        await getSupabase()
          .storage
          .from(STORAGE_BUCKET)
          .remove([uploadedPath]);
      }

      setFeedback({
        type: "error",
        message:
          error instanceof Error
            ? error.message
            : "Gagal menyimpan testimonial.",
      });

    } finally {
      setSaving(false);
    }
  }

  // ============================================
  // DELETE TESTIMONIAL
  // ============================================

  async function handleDelete() {
    if (!deleteTarget) return;

    setDeleting(true);

    try {
      const supabase = getSupabase();

      const { error } = await supabase
        .from("testimonials")
        .delete()
        .eq("id", deleteTarget.id);

      if (error) throw error;

      const cleanupSuccess = await removeLogo(deleteTarget.logo_url);

      setDeleteTarget(null);

      setFeedback({
        type: cleanupSuccess ? "success" : "error",
        message: cleanupSuccess
          ? "Testimonial berhasil dihapus."
          : "Testimonial terhapus, tetapi logo lama gagal dibersihkan dari Storage.",
      });

      await loadTestimonials();

    } catch (error) {
      console.error("Delete testimonial:", error);

      setFeedback({
        type: "error",
        message:
          error instanceof Error
            ? error.message
            : "Gagal menghapus testimonial.",
      });

    } finally {
      setDeleting(false);
    }
  }

  // ============================================
  // INITIALS
  // ============================================

  function getInitials(name: string) {
    return name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word.charAt(0).toUpperCase())
      .join("");
  }

  // ============================================
  // RENDER
  // ============================================

  return (
    <main className={dashboardStyles.dashboard}>

      {/* HEADER */}

      <Link
        href="/admin/dashboard/content"
        className={dashboardStyles.backLink}
      >
        <ArrowLeft size={16} />
        Kembali ke Content Management
      </Link>

      <section className={dashboardStyles.pageHeading}>
        <div>
          <h1>Testimonial</h1>
          <p>Kelola testimonial yang tampil pada Company Profile.</p>
        </div>
        <button
          type="button"
          className={dashboardStyles.primaryButton}
          onClick={openAddForm}
        >
          <Plus size={17} />
          Tambah Testimonial
        </button>
      </section>

      {/* FEEDBACK */}

      {feedback && (
        <div
          className={`${styles.feedback} ${
            feedback.type === "success"
              ? styles.feedbackSuccess
              : styles.feedbackError
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 size={19} />
          ) : (
            <AlertCircle size={19} />
          )}

          <span>{feedback.message}</span>

          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Tutup notifikasi"
          >
            <X size={17} />
          </button>
        </div>
      )}

      <section className={styles.listSection}>
        <div className={styles.listHeader}>
          <div>
            <h2>Daftar Testimonial</h2>
            <p>
              {loading
                ? "Memuat testimonial..."
                : `${testimonials.length} testimonial`}
            </p>
          </div>

          <button
            type="button"
            className={styles.refreshButton}
            onClick={() => void loadTestimonials()}
            disabled={loading}
            aria-label="Muat ulang testimonial"
          >
            <RefreshCw
              size={16}
              className={loading ? styles.spinning : ""}
            />
            Muat ulang
          </button>
        </div>

        <div className={styles.toolbar}>
          <div className={styles.searchBox}>
            <Search size={16} aria-hidden="true" />
            <input
              type="search"
              aria-label="Cari testimonial"
              placeholder="Cari nama, perusahaan, atau kutipan"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Hapus pencarian"
              >
                <X size={15} />
              </button>
            )}
          </div>
          <span className={styles.resultCount}>
            {filteredTestimonials.length} hasil
          </span>
        </div>

        {loading && (
          <div className={styles.stateBox} role="status">
            <RefreshCw size={17} className={styles.spinning} />
            <p>Memuat testimonial...</p>
          </div>
        )}

        {!loading && loadError && (
          <div className={styles.errorBox} role="alert">
            <strong>Testimonial gagal dimuat</strong>
            <p>{loadError}</p>
            <button
              type="button"
              onClick={() => void loadTestimonials()}
              className={styles.secondaryButton}
            >
              Coba lagi
            </button>
          </div>
        )}

        {!loading && !loadError && testimonials.length === 0 && (
          <div className={styles.emptyState}>
            <h3>Belum ada testimonial</h3>
            <p>
              Tambahkan testimonial untuk menampilkannya pada Company Profile.
            </p>
            <button
              type="button"
              className={dashboardStyles.primaryButton}
              onClick={openAddForm}
            >
              <Plus size={16} />
              Tambah Testimonial
            </button>
          </div>
        )}

        {!loading &&
          !loadError &&
          testimonials.length > 0 &&
          filteredTestimonials.length === 0 && (
            <div className={styles.emptyState}>
              <h3>Data tidak ditemukan</h3>
              <p>Coba kata pencarian lain.</p>
            </div>
          )}

        {!loading && !loadError && filteredTestimonials.length > 0 && (
          <div className={styles.tableWrapper}>
            <table className={styles.testimonialTable}>
              <thead>
                <tr>
                  <th scope="col">Pelanggan</th>
                  <th scope="col">Kutipan</th>
                  <th scope="col" className={styles.actionsHeading}>
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredTestimonials.map((item) => (
                  <tr key={item.id}>
                    <td data-label="Pelanggan">
                      <div className={styles.identity}>
                        <div className={styles.avatar}>
                          {item.logo_url ? (
                            <Image
                              src={item.logo_url}
                              alt=""
                              width={44}
                              height={44}
                              unoptimized
                            />
                          ) : (
                            <span>{getInitials(item.author)}</span>
                          )}
                        </div>
                        <div className={styles.identityText}>
                          <strong>{item.author}</strong>
                          <span>{item.role}</span>
                          <small>{item.company}</small>
                        </div>
                      </div>
                    </td>
                    <td data-label="Kutipan">
                      <p className={styles.quoteText}>{item.quote}</p>
                    </td>
                    <td data-label="Aksi">
                      <div className={styles.cardActions}>
                        <button
                          type="button"
                          className={styles.editButton}
                          onClick={() => openEditForm(item)}
                          aria-label={`Edit testimonial ${item.author}`}
                          title="Edit testimonial"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          className={styles.deleteButton}
                          onClick={() => setDeleteTarget(item)}
                          aria-label={`Hapus testimonial ${item.author}`}
                          title="Hapus testimonial"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* ADD / EDIT FORM */}

      <TestimonialForm
        open={formOpen}
        initialData={editing}
        saving={saving}
        onClose={closeForm}
        onSave={handleSave}
      />

      {/* DELETE CONFIRMATION */}

      {deleteTarget && (
        <div
          className={styles.overlay}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !deleting) {
              setDeleteTarget(null);
            }
          }}
        >

          <div
            className={styles.confirmDialog}
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-testimonial-title"
          >

            <div className={styles.confirmIcon}>
              <Trash2 size={25} />
            </div>

            <h2 id="delete-testimonial-title">Hapus testimonial?</h2>

            <p>
              Apakah kamu yakin ingin menghapus testimonial dari{" "}
              <strong>{deleteTarget.author}</strong>?
              Tindakan ini tidak dapat dibatalkan.
            </p>

            <div className={styles.confirmActions}>

              <button
                type="button"
                className={styles.cancelButton}
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
              >
                Batal
              </button>

              <button
                type="button"
                className={styles.dangerButton}
                disabled={deleting}
                onClick={() => void handleDelete()}
              >
                {deleting ? (
                  <>
                    <RefreshCw size={16} className={styles.spinning} />
                    Menghapus...
                  </>
                ) : (
                  <>
                    <Trash2 size={16} />
                    Ya, Hapus
                  </>
                )}
              </button>

            </div>

          </div>

        </div>
      )}

    </main>
  );
}

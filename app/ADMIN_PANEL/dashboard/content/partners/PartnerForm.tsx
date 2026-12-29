"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
} from "react";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";

import {
  ArrowLeft,
  UploadCloud,
  ImagePlus,
  Save,
  LoaderCircle,
  CircleCheck,
  X,
  Crop,
  Building2,
  ImageIcon,
} from "lucide-react";

import { createClient } from "@/lib/supabase/client";

import GlassCard from "../../GlassCard";
import ImageCropper from "./ImageCropper";

import dashboardStyles from "../../dashboard.module.css";
import styles from "./partners.module.css";

// ============================================
// CONFIGURATION
// ============================================

export const PARTNERS_ROUTE =
  "/admin/dashboard/content/partners";

const BUCKET = "cms-partner-images";

const MAX_FILE_SIZE = 20 * 1024 * 1024;

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

// ============================================
// TYPES
// ============================================

export interface Partner {
  id: string;
  name: string | null;
  logo_url: string;
}

interface PartnerFormProps {
  partnerId?: string;
}

// ============================================
// ERROR HANDLER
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
// REMOVE UNUSED IMAGE
// ============================================

export async function removeUnusedPartnerImage(
  supabase: ReturnType<typeof createClient>,
  imageUrl: string
): Promise<string | null> {
  try {
    if (!imageUrl) return null;

    const { data: marker } = supabase.storage
      .from(BUCKET)
      .getPublicUrl("__cms_marker__");

    const base = marker.publicUrl.replace(
      /__cms_marker__$/,
      ""
    );

    if (!imageUrl.startsWith(base)) {
      return null;
    }

    const path = decodeURIComponent(
      imageUrl.slice(base.length).split("?")[0]
    );

    if (!path) return null;

    // Pastikan gambar tidak digunakan partner lain.

    const { count, error } = await supabase
      .from("partners")
      .select("id", {
        count: "exact",
        head: true,
      })
      .eq("logo_url", imageUrl);

    if (error || count === null) {
      return "Logo lama belum dapat dibersihkan dari Storage.";
    }

    if (count > 0) {
      return null;
    }

    const { error: storageError } =
      await supabase.storage
        .from(BUCKET)
        .remove([path]);

    if (storageError) {
      return "Logo lama belum berhasil dihapus dari Storage.";
    }

    return null;
  } catch {
    return "Logo lama belum dapat dibersihkan dari Storage.";
  }
}

// ============================================
// MAIN COMPONENT
// ============================================

export default function PartnerForm({
  partnerId,
}: PartnerFormProps) {
  const router = useRouter();

  const supabase = useMemo(() => createClient(), []);

  const isEditing = Boolean(partnerId);

  const fileInput = useRef<HTMLInputElement>(null);

  const submitLock = useRef(false);

  const originalImageUrl = useRef("");

  // FORM STATE

  const [name, setName] = useState("");

  const [imageUrl, setImageUrl] = useState("");

  const [imageFile, setImageFile] =
    useState<File | null>(null);

  const [previewUrl, setPreviewUrl] = useState("");

  // CROPPER STATE

  const [cropSource, setCropSource] =
    useState<File | string | null>(null);

  const [dragOver, setDragOver] = useState(false);

  // STATUS STATE

  const [loading, setLoading] = useState(true);

  const [loadFailed, setLoadFailed] = useState(false);

  const [saving, setSaving] = useState(false);

  const [saved, setSaved] = useState(false);

  const [progressText, setProgressText] = useState("");

  const [error, setError] = useState("");

  const [notice, setNotice] = useState("");

  // ==========================================
  // FETCH PARTNER DATA
  // ==========================================

  useEffect(() => {
    let cancelled = false;

    const loadPartner = async () => {
      setLoading(true);
      setLoadFailed(false);
      setError("");

      try {
        if (partnerId) {
          const { data, error } = await supabase
            .from("partners")
            .select("id, name, logo_url")
            .eq("id", partnerId)
            .single();

          if (error) throw error;

          if (cancelled) return;

          const partner = data as Partner;

          originalImageUrl.current = partner.logo_url;

          setName(partner.name ?? "");
          setImageUrl(partner.logo_url);
          setPreviewUrl(partner.logo_url);
        }
      } catch (err) {
        if (!cancelled) {
          setLoadFailed(true);

          setError(
            getErrorMessage(
              err,
              "Gagal memuat data partner."
            )
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void loadPartner();

    return () => {
      cancelled = true;
    };
  }, [partnerId, supabase]);

  // ==========================================
  // CLEANUP PREVIEW URL
  // ==========================================

  useEffect(() => {
    return () => {
      if (previewUrl.startsWith("blob:")) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  // ==========================================
  // SELECT IMAGE
  // ==========================================

  const selectFile = (file?: File) => {
    if (!file || saving) return;

    setError("");
    setNotice("");
    setSaved(false);

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError(
        "Format gambar harus JPG, PNG, atau WEBP."
      );

      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError("Ukuran gambar maksimal 20 MB.");
      return;
    }

    setCropSource(file);
  };

  // ==========================================
  // FILE INPUT
  // ==========================================

  const handleFileChange = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    selectFile(event.target.files?.[0]);

    event.target.value = "";
  };

  // ==========================================
  // DRAG AND DROP
  // ==========================================

  const handleDrop = (
    event: DragEvent<HTMLDivElement>
  ) => {
    event.preventDefault();

    setDragOver(false);

    selectFile(event.dataTransfer.files?.[0]);
  };

  // ==========================================
  // APPLY CROP
  // ==========================================

  const handleApplyCrop = (file: File) => {
    if (!ALLOWED_TYPES.includes(file.type)) {
      setError("Format hasil crop tidak didukung.");
      setCropSource(null);
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError("Ukuran hasil crop melebihi 20 MB.");
      setCropSource(null);
      return;
    }

    setImageFile(file);

    setPreviewUrl(URL.createObjectURL(file));

    setCropSource(null);

    setError("");

    setSaved(false);
  };

  // ==========================================
  // REMOVE SELECTED IMAGE
  // ==========================================

  const handleRemoveImage = () => {
    setImageFile(null);
    setImageUrl("");
    setPreviewUrl("");
    setCropSource(null);
    setSaved(false);
  };

  // ==========================================
  // SAVE PARTNER
  // ==========================================

  const handleSave = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (submitLock.current || loadFailed || saved) {
      return;
    }

    if (!name.trim()) {
      setError("Nama partner wajib diisi.");
      return;
    }

    if (!imageFile && !imageUrl) {
      setError("Silakan pilih logo partner.");
      return;
    }

    submitLock.current = true;

    setSaving(true);
    setSaved(false);
    setError("");
    setNotice("");

    let uploadedImageUrl = "";

    let newImageUrl = imageUrl;

    let databaseSaved = false;

    try {
      // ======================================
      // UPLOAD IMAGE
      // ======================================

      if (imageFile) {
        setProgressText("Mengunggah logo partner...");

        const extension =
          imageFile.type === "image/webp"
            ? "webp"
            : imageFile.type === "image/jpeg"
              ? "jpg"
              : "png";

        const uploadedPath =
          `partners/${crypto.randomUUID()}.${extension}`;

        const { error: uploadError } =
          await supabase.storage
            .from(BUCKET)
            .upload(uploadedPath, imageFile, {
              cacheControl: "3600",
              contentType: imageFile.type,
              upsert: false,
            });

        if (uploadError) {
          throw uploadError;
        }

        newImageUrl = supabase.storage
          .from(BUCKET)
          .getPublicUrl(uploadedPath).data.publicUrl;

        uploadedImageUrl = newImageUrl;
      }

      // ======================================
      // SAVE DATABASE
      // ======================================

      setProgressText("Menyimpan data partner...");

      const payload = {
        name: name.trim(),
        logo_url: newImageUrl,
      };

      if (partnerId) {
        // UPDATE EXISTING PARTNER

        const { error: updateError } = await supabase
          .from("partners")
          .update(payload)
          .eq("id", partnerId)
          .select("id")
          .single();

        if (updateError) {
          throw updateError;
        }
      } else {
        // INSERT NEW PARTNER

        const { error: insertError } = await supabase
          .from("partners")
          .insert(payload)
          .select("id")
          .single();

        if (insertError) {
          throw insertError;
        }
      }

      databaseSaved = true;

      // ======================================
      // CLEANUP OLD IMAGE
      // ======================================

      let cleanupWarning: string | null = null;

      if (
        partnerId &&
        originalImageUrl.current &&
        originalImageUrl.current !== newImageUrl
      ) {
        cleanupWarning = await removeUnusedPartnerImage(
          supabase,
          originalImageUrl.current
        );
      }

      originalImageUrl.current = newImageUrl;

      setImageUrl(newImageUrl);

      setSaved(true);

      const successMessage = partnerId
        ? "Perubahan partner berhasil disimpan."
        : "Partner berhasil ditambahkan.";

      setNotice(
        cleanupWarning
          ? `${successMessage} ${cleanupWarning}`
          : successMessage
      );

      // Jika pembersihan logo lama gagal, tampilkan
      // notifikasi tanpa mengulang penyimpanan.

      if (cleanupWarning) {
        return;
      }

      // ======================================
      // RETURN TO PARTNER LIST
      // ======================================

      router.replace(PARTNERS_ROUTE);
    } catch (err) {
      console.error("Save partner:", err);

      // Bersihkan gambar baru apabila gagal disimpan
      // dan gambar tersebut tidak digunakan database.

      if (uploadedImageUrl && !databaseSaved) {
        const cleanupWarning =
          await removeUnusedPartnerImage(
            supabase,
            uploadedImageUrl
          );

        if (cleanupWarning) {
          console.warn(cleanupWarning);
        }
      }

      setError(
        getErrorMessage(
          err,
          "Gagal menyimpan data partner."
        )
      );
    } finally {
      setSaving(false);

      submitLock.current = false;

      setProgressText("");
    }
  };

  // ==========================================
  // LOADING STATE
  // ==========================================

  if (loading) {
    return (
      <div className={styles.loadingState}>
        <LoaderCircle
          size={28}
          className={dashboardStyles.spinner}
        />

        Memuat formulir partner...
      </div>
    );
  }

  // ==========================================
  // MAIN RENDER
  // ==========================================

  return (
    <motion.div
      className={dashboardStyles.dashboard}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      {/* BACK BUTTON */}

      <Link
        href={PARTNERS_ROUTE}
        className={dashboardStyles.backLink}
      >
        <ArrowLeft size={16} />

        Partner Management
      </Link>

      {/* PAGE HEADER */}

      <div className={dashboardStyles.pageHeading}>
        <div>
          <h1>
            {isEditing
              ? "Edit Partner"
              : "Tambah Partner"}
          </h1>

          <p>
            {isEditing
              ? "Perbarui nama dan logo partner."
              : "Tambahkan identitas dan logo partner baru."}
          </p>
        </div>
      </div>

      {/* ERROR MESSAGE */}

      {error && (
        <div
          className={dashboardStyles.errorBanner}
          role="alert"
        >
          {error}
        </div>
      )}

      {/* SUCCESS MESSAGE */}

      {notice && (
        <div
          className={styles.successMessage}
          role="status"
        >
          <CircleCheck size={18} />

          <span>{notice}</span>
        </div>
      )}

      {/* FORM */}

      {loadFailed ? (
        <GlassCard interactive={false}>
          <div className={styles.loadingState}>
            Data partner tidak dapat dimuat.
          </div>
        </GlassCard>
      ) : (
        <form onSubmit={handleSave}>
          <fieldset
            disabled={saving || saved}
            className={styles.formFieldset}
          >
            <div className={styles.formGrid}>
              {/* PARTNER INFORMATION */}

              <GlassCard interactive={false}>
                <div className={styles.formCard}>
                  <div className={styles.formCardHeader}>
                    <div className={styles.formIcon}>
                      <Building2 size={21} />
                    </div>

                    <div>
                      <h2>Informasi Partner</h2>

                      <p>
                        Identitas partner yang ditampilkan.
                      </p>
                    </div>
                  </div>

                  <label
                    className={styles.formLabel}
                    htmlFor="partner-name"
                  >
                    Nama Partner

                    <input
                      id="partner-name"
                      type="text"
                      value={name}
                      onChange={(event) =>
                        setName(event.target.value)
                      }
                      placeholder="Masukkan nama partner"
                      maxLength={120}
                      required
                      className={styles.formInput}
                    />

                    <small>
                      Gunakan nama resmi brand atau
                      perusahaan partner.
                    </small>
                  </label>
                </div>
              </GlassCard>

              {/* PARTNER LOGO */}

              <GlassCard interactive={false}>
                <div className={styles.formCard}>
                  <div className={styles.formCardHeader}>
                    <div className={styles.formIcon}>
                      <ImagePlus size={21} />
                    </div>

                    <div>
                      <h2>Logo Partner</h2>

                      <p>
                        Unggah dan sesuaikan logo
                        dengan rasio 1:1.
                      </p>
                    </div>
                  </div>

                  {/* UPLOAD AREA */}

                  <div
                    className={`${styles.uploadArea} ${
                      dragOver
                        ? styles.uploadActive
                        : ""
                    }`}
                    onDragOver={(event) => {
                      event.preventDefault();

                      if (!saving && !saved) {
                        setDragOver(true);
                      }
                    }}
                    onDragLeave={() =>
                      setDragOver(false)
                    }
                    onDrop={handleDrop}
                    onClick={() => {
                      if (!saving && !saved) {
                        fileInput.current?.click();
                      }
                    }}
                    role="button"
                    tabIndex={saving || saved ? -1 : 0}
                    aria-disabled={saving || saved}
                    onKeyDown={(event) => {
                      if (
                        event.key === "Enter" ||
                        event.key === " "
                      ) {
                        event.preventDefault();

                        if (!saving && !saved) {
                          fileInput.current?.click();
                        }
                      }
                    }}
                  >
                    <UploadCloud size={28} />

                    <strong>
                      Upload atau drag gambar ke sini
                    </strong>

                    <span>
                      JPG, PNG, WEBP · Maksimal 20 MB
                    </span>
                  </div>

                  <input
                    ref={fileInput}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    hidden
                    onChange={handleFileChange}
                  />

                  {/* IMAGE PREVIEW */}

                  {previewUrl ? (
                    <div className={styles.imagePreview}>
                      <div className={styles.previewImage}>
                        <Image
                          src={previewUrl}
                          alt="Preview logo partner"
                          fill
                          unoptimized
                          sizes="160px"
                        />
                      </div>

                      <div className={styles.previewDetails}>
                        <strong>
                          {name || "Logo Partner"}
                        </strong>

                        <span>Rasio gambar 1:1</span>

                        <button
                          type="button"
                          onClick={() => {
                            const source =
                              imageFile ?? imageUrl;

                            if (source) {
                              setCropSource(source);
                            }
                          }}
                          className={styles.cropButton}
                        >
                          <Crop size={15} />

                          Atur Crop
                        </button>
                      </div>

                      <button
                        type="button"
                        className={styles.removeImage}
                        onClick={handleRemoveImage}
                        aria-label="Hapus gambar"
                        title="Hapus gambar"
                      >
                        <X size={17} />
                      </button>
                    </div>
                  ) : (
                    <div className={styles.noImage}>
                      <ImageIcon size={30} />

                      <span>
                        Belum ada logo dipilih.
                      </span>
                    </div>
                  )}
                </div>
              </GlassCard>
            </div>
          </fieldset>

          {/* FORM ACTIONS */}

          <div className={styles.formActions}>
            {saving ? (
              <button
                type="button"
                className={styles.cancelButton}
                disabled
              >
                Batal
              </button>
            ) : (
              <Link
                href={PARTNERS_ROUTE}
                className={styles.cancelButton}
              >
                {saved ? "Kembali" : "Batal"}
              </Link>
            )}

            <button
              type="submit"
              className={dashboardStyles.primaryButton}
              disabled={
                saving ||
                saved ||
                !name.trim() ||
                (!imageFile && !imageUrl)
              }
            >
              {saving ? (
                <LoaderCircle
                  size={18}
                  className={dashboardStyles.spinner}
                />
              ) : saved ? (
                <CircleCheck size={18} />
              ) : (
                <Save size={18} />
              )}

              {saving
                ? "Menyimpan..."
                : saved
                  ? "Tersimpan"
                  : isEditing
                    ? "Simpan Perubahan"
                    : "Simpan Partner"}
            </button>
          </div>

          {/* SAVE PROGRESS */}

          {saving && (
            <p
              className={styles.savingText}
              role="status"
            >
              <LoaderCircle
                size={16}
                className={dashboardStyles.spinner}
              />

              {progressText}
            </p>
          )}
        </form>
      )}

      {/* IMAGE CROPPER MODAL */}

      {cropSource && (
        <ImageCropper
          source={cropSource}
          partnerName={name}
          onClose={() => setCropSource(null)}
          onApply={handleApplyCrop}
        />
      )}
    </motion.div>
  );
}
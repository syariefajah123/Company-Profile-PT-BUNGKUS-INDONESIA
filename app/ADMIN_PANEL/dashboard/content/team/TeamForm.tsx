
"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type ChangeEvent,
} from "react";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";

import {
  ArrowLeft,
  UploadCloud,
  ImagePlus,
  Save,
  LoaderCircle,
  CircleCheck,
  Crop,
} from "lucide-react";

import { createClient } from "@/lib/supabase/client";

import GlassCard from "../../GlassCard";

import dashboardStyles from "../../dashboard.module.css";
import styles from "./team.module.css";
import cropperStyles from "./TeamImageCropper.module.css";
import TeamImageCropper from "./TeamImageCropper";

// ============================================
// CONFIGURATION
// ============================================

export const TEAM_ROUTE =
  "/admin/dashboard/content/team";

const TEAM_BUCKET = "cms-team-images";

const MAX_FILE_SIZE = 20 * 1024 * 1024;

const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

// ============================================
// TEAM TYPES
// ============================================

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  image_url: string;
  is_active: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

interface TeamFormProps {
  memberId?: string;
}

// ============================================
// STORAGE CLEANUP
// ============================================

export async function removeUnusedTeamImage(
  supabase: ReturnType<typeof createClient>,
  imageUrl: string
): Promise<string | null> {
  try {
    if (!imageUrl) return null;

    const { data: marker } = supabase.storage
      .from(TEAM_BUCKET)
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

    const {
      count,
      error: referenceError,
    } = await supabase
      .from("team_members")
      .select("id", {
        count: "exact",
        head: true,
      })
      .eq("image_url", imageUrl);

    if (referenceError || count === null) {
      return "Foto lama belum dapat dibersihkan dari Storage.";
    }

    if (count > 0) {
      return null;
    }

    const { error: storageError } = await supabase.storage
      .from(TEAM_BUCKET)
      .remove([path]);

    if (storageError) {
      return "Foto lama belum berhasil dihapus dari Storage.";
    }

    return null;
  } catch {
    return "Foto lama belum dapat dibersihkan dari Storage.";
  }
}

// ============================================
// TEAM FORM COMPONENT
// ============================================

export default function TeamForm({
  memberId,
}: TeamFormProps) {

  const router = useRouter();

  const supabase = useMemo(
    () => createClient(),
    []
  );

  const isEditing = Boolean(memberId);

  // ==========================================
  // FORM STATE
  // ==========================================

  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [isActive, setIsActive] = useState(false);
  const [displayOrder, setDisplayOrder] = useState("1");

  // ==========================================
  // IMAGE STATE
  // ==========================================

  const [imageFile, setImageFile] =
    useState<File | null>(null);

  const [previewUrl, setPreviewUrl] = useState("");

  const [cropSource, setCropSource] =
    useState<File | string | null>(null);

  const [preparingCrop, setPreparingCrop] = useState(false);

  // ==========================================
  // UI STATE
  // ==========================================

  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);

  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const [progressText, setProgressText] = useState("");

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const submitLock = useRef(false);

  const fileInput = useRef<HTMLInputElement>(null);

  // ==========================================
  // LOAD MEMBER DATA
  // ==========================================

  useEffect(() => {
    let cancelled = false;

    const loadMember = async () => {
      setLoading(true);
      setError("");
      setLoadFailed(false);

      try {
        if (memberId) {
          const { data, error } = await supabase
            .from("team_members")
            .select("*")
            .eq("id", memberId)
            .single();

          if (error) {
            throw new Error(error.message);
          }

          if (cancelled) return;

          const member = data as TeamMember;

          setName(member.name);
          setRole(member.role);
          setImageUrl(member.image_url ?? "");
          setIsActive(member.is_active);
          setDisplayOrder(
            String(member.display_order)
          );

        } else {
          const { data, error } = await supabase
            .from("team_members")
            .select("display_order")
            .order("display_order", {
              ascending: false,
            })
            .limit(1)
            .maybeSingle();

          if (error) {
            throw new Error(error.message);
          }

          if (!cancelled) {
            setDisplayOrder(
              String((data?.display_order ?? 0) + 1)
            );
          }
        }

      } catch (err) {
        if (!cancelled) {
          setLoadFailed(true);

          setError(
            err instanceof Error
              ? err.message
              : "Gagal memuat formulir anggota tim."
          );
        }

      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void loadMember();

    return () => {
      cancelled = true;
    };

  }, [supabase, memberId]);

  // ==========================================
  // IMAGE PREVIEW
  // ==========================================

  useEffect(() => {
    if (!imageFile) {
      setPreviewUrl("");
      return;
    }

    const url = URL.createObjectURL(imageFile);

    setPreviewUrl(url);

    return () => {
      URL.revokeObjectURL(url);
    };

  }, [imageFile]);

  // ==========================================
  // SELECT IMAGE
  // ==========================================

  const handleImageChange = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    event.target.value = "";

    if (!file) return;

    setError("");
    setNotice("");

    if (!ALLOWED_TYPES[file.type]) {
      setError("Gunakan format JPG, PNG, atau WEBP.");
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError("Ukuran foto maksimal 20 MB.");
      return;
    }

    setCropSource(file);
  };

  // ==========================================
  // EDIT CURRENT IMAGE
  // ==========================================

  const handleEditImage = async () => {
    setError("");
    setNotice("");

    // Gunakan file lokal jika foto baru sudah dipilih.
    if (imageFile) {
      setCropSource(imageFile);
      return;
    }

    if (!imageUrl) {
      setError("Belum ada foto yang dapat diatur ulang.");
      return;
    }

    setPreparingCrop(true);

    try {
      // Ambil URL dasar Supabase Storage.
      const { data: marker } = supabase.storage
        .from(TEAM_BUCKET)
        .getPublicUrl("__cms_marker__");

      const baseUrl = marker.publicUrl.replace(
        "__cms_marker__",
        ""
      );

      if (!imageUrl.startsWith(baseUrl)) {
        throw new Error(
          "Foto bukan berasal dari penyimpanan Team. Silakan unggah ulang foto."
        );
      }

      // Ambil path foto dari URL.
      const encodedPath = imageUrl
        .slice(baseUrl.length)
        .split("?")[0];

      const storagePath = decodeURIComponent(encodedPath);

      if (!storagePath) {
        throw new Error("Lokasi foto tidak ditemukan.");
      }

      // Download foto melalui Supabase Storage.
      const {
        data,
        error: downloadError,
      } = await supabase.storage
        .from(TEAM_BUCKET)
        .download(storagePath);

      if (downloadError) {
        throw new Error(
          `Gagal mengambil foto dari Storage: ${downloadError.message}`
        );
      }

      if (!data) {
        throw new Error("File foto tidak ditemukan.");
      }

      const mimeType = data.type || "image/jpeg";

      const extension = ALLOWED_TYPES[mimeType];

      if (!extension) {
        throw new Error(
          "Format foto yang tersimpan tidak didukung."
        );
      }

      // Ubah Blob menjadi File lokal.
      const localFile = new File(
        [data],
        `team-current.${extension}`,
        {
          type: mimeType,
          lastModified: Date.now(),
        }
      );

      setCropSource(localFile);

    } catch (err) {
      console.error("Team recrop error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Gagal mempersiapkan foto untuk diatur ulang."
      );

    } finally {
      setPreparingCrop(false);
    }
  };

  // ==========================================
  // APPLY CROP
  // ==========================================

  const handleApplyCrop = (file: File) => {
    if (!ALLOWED_TYPES[file.type]) {
      setError("Format hasil crop tidak didukung.");
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError("Hasil crop melebihi 20 MB.");
      return;
    }

    setImageFile(file);
    setCropSource(null);

    setError("");
    setNotice("");
  };

  // ==========================================
  // CLEAR SELECTED IMAGE
  // ==========================================

  const clearSelectedImage = () => {
    setImageFile(null);
    setPreviewUrl("");
    setCropSource(null);

    if (fileInput.current) {
      fileInput.current.value = "";
    }
  };

  // ==========================================
  // SUBMIT FORM
  // ==========================================

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (
      submitLock.current ||
      saved ||
      loading ||
      loadFailed ||
      preparingCrop ||
      cropSource !== null
    ) {
      return;
    }

    setError("");
    setNotice("");

    const order = Number(displayOrder);

    if (!name.trim() || !role.trim()) {
      setError("Nama dan jabatan wajib diisi.");
      return;
    }

    if (
      displayOrder.trim() === "" ||
      !Number.isInteger(order) ||
      order < 0 ||
      order > 2147483647
    ) {
      setError(
        "Urutan tampil harus berupa bilangan bulat yang valid."
      );
      return;
    }

    if (!imageFile && !imageUrl) {
      setError("Silakan pilih foto anggota tim.");
      return;
    }

    if (
      imageFile &&
      (
        !ALLOWED_TYPES[imageFile.type] ||
        imageFile.size > MAX_FILE_SIZE
      )
    ) {
      setError("Format atau ukuran foto tidak valid.");
      return;
    }

    submitLock.current = true;
    setSaving(true);

    let uploadedUrl: string | null = null;
    let databaseSaved = false;

    try {
      let finalImageUrl = imageUrl;

      // ======================================
      // UPLOAD IMAGE
      // ======================================

      if (imageFile) {
        setProgressText(
          "Mengunggah foto anggota tim..."
        );

        const extension =
          ALLOWED_TYPES[imageFile.type];

        const filePath =
          `${crypto.randomUUID()}.${extension}`;

        const {
          error: uploadError,
        } = await supabase.storage
          .from(TEAM_BUCKET)
          .upload(filePath, imageFile, {
            cacheControl: "3600",
            contentType: imageFile.type,
            upsert: false,
          });

        if (uploadError) {
          throw new Error(uploadError.message);
        }

        const { data } = supabase.storage
          .from(TEAM_BUCKET)
          .getPublicUrl(filePath);

        finalImageUrl = data.publicUrl;
        uploadedUrl = finalImageUrl;
      }

      // ======================================
      // SAVE DATABASE
      // ======================================

      setProgressText(
        "Menyimpan data anggota tim..."
      );

      const payload = {
        name: name.trim(),
        role: role.trim(),
        image_url: finalImageUrl,
        is_active: isActive,
        display_order: order,
      };

      const result = memberId
        ? await supabase
            .from("team_members")
            .update(payload)
            .eq("id", memberId)
            .select("id")
            .single()

        : await supabase
            .from("team_members")
            .insert(payload)
            .select("id")
            .single();

      if (result.error) {
        throw new Error(result.error.message);
      }

      databaseSaved = true;

      // ======================================
      // CLEAN UP PREVIOUS IMAGE
      // ======================================

      let cleanupWarning: string | null = null;

      if (
        isEditing &&
        uploadedUrl &&
        imageUrl &&
        uploadedUrl !== imageUrl
      ) {
        setProgressText(
          "Membersihkan foto lama..."
        );

        cleanupWarning = await removeUnusedTeamImage(
          supabase,
          imageUrl
        );
      }

      // ======================================
      // SUCCESS
      // ======================================

      setImageUrl(finalImageUrl);

      clearSelectedImage();

      setSaved(true);

      if (cleanupWarning) {
        setNotice(
          `Data anggota berhasil disimpan. ${cleanupWarning}`
        );
      } else {
        router.replace(TEAM_ROUTE);
      }

    } catch (err) {
      let cleanupWarning: string | null = null;

      if (
        uploadedUrl &&
        !databaseSaved
      ) {
        cleanupWarning = await removeUnusedTeamImage(
          supabase,
          uploadedUrl
        );
      }

      const message =
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat menyimpan data anggota.";

      setError(
        cleanupWarning
          ? `${message} ${cleanupWarning}`
          : message
      );

    } finally {
      setSaving(false);
      setProgressText("");
      submitLock.current = false;
    }
  };

  // ==========================================
  // CURRENT PREVIEW
  // ==========================================

  const currentPreview =
    previewUrl || imageUrl;

  // ==========================================
  // LOADING SCREEN
  // ==========================================

  if (loading) {
    return (
      <GlassCard interactive={false}>
        <div className={styles.loadingState}>
          <LoaderCircle
            size={28}
            className={dashboardStyles.spinner}
          />

          Memuat formulir anggota tim...
        </div>
      </GlassCard>
    );
  }

  // ==========================================
  // LOAD FAILED
  // ==========================================

  if (loadFailed) {
    return (
      <GlassCard interactive={false}>
        <div
          className={dashboardStyles.errorBanner}
          role="alert"
        >
          {error}
        </div>

        <Link
          href={TEAM_ROUTE}
          className={dashboardStyles.primaryButton}
        >
          <ArrowLeft size={16} />
          Kembali ke daftar anggota
        </Link>
      </GlassCard>
    );
  }

  // ==========================================
  // FORM RENDER
  // ==========================================

  return (
    <motion.div
      className={dashboardStyles.dashboard}
      initial={{
        opacity: 0,
        y: 10,
      }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: 0.4,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      {/* PAGE HEADING */}

      <div className={styles.headingArea}>
        <Link
          href={TEAM_ROUTE}
          className={dashboardStyles.backLink}
        >
          <ArrowLeft size={16} />
          Kembali ke Anggota Tim
        </Link>

        <div className={dashboardStyles.pageHeading}>
          <div>
            <h1>
              {isEditing
                ? "Edit Anggota Tim"
                : "Tambah Anggota Tim"}
            </h1>

            <p>
              {isEditing
                ? "Perbarui nama, jabatan, dan foto anggota tim."
                : "Tambahkan profil anggota tim ke Company Profile."}
            </p>
          </div>
        </div>
      </div>

      {/* ERROR */}

      {error && (
        <div
          className={dashboardStyles.errorBanner}
          role="alert"
        >
          {error}
        </div>
      )}

      {/* SUCCESS */}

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

      <form onSubmit={handleSubmit}>
        <fieldset
          disabled={
            saving ||
            saved ||
            preparingCrop ||
            cropSource !== null
          }
          className={styles.formFieldset}
        >
          <div className={styles.formGrid}>
            {/* MEMBER INFORMATION */}

            <GlassCard
              delay={0.05}
              interactive={false}
            >
              <div className={dashboardStyles.panelHeading}>
                <h2>Informasi Anggota</h2>

                <p>
                  Masukkan nama lengkap dan jabatan anggota tim.
                </p>
              </div>

              <div className={styles.formFields}>
                <label className={styles.formLabel}>
                  Nama Lengkap

                  <input
                    className={styles.formInput}
                    value={name}
                    onChange={(event) =>
                      setName(event.target.value)
                    }
                    placeholder="Masukkan nama lengkap"
                    maxLength={150}
                    required
                  />
                </label>

                <label className={styles.formLabel}>
                  Jabatan

                  <input
                    className={styles.formInput}
                    value={role}
                    onChange={(event) =>
                      setRole(event.target.value)
                    }
                    placeholder="Masukkan jabatan"
                    maxLength={150}
                    required
                  />
                </label>
              </div>
            </GlassCard>

            {/* MEMBER PHOTO */}

            <GlassCard
              delay={0.1}
              interactive={false}
            >
              <div className={dashboardStyles.panelHeading}>
                <h2>Foto Anggota</h2>

                <p>
                  Unggah foto profil anggota tim.
                </p>
              </div>

              {/* IMAGE PREVIEW */}

              <div className={styles.imagePreview}>
                {currentPreview ? (
                  <Image
                    src={currentPreview}
                    alt={name || "Preview foto anggota"}
                    fill
                    unoptimized
                    sizes="310px"
                    className={styles.previewImage}
                  />
                ) : (
                  <div className={styles.previewEmpty}>
                    <ImagePlus size={34} />

                    <span>
                      Preview foto akan tampil di sini
                    </span>
                  </div>
                )}
              </div>

              {/* RECROP BUTTON */}

              {currentPreview && (
                <button
                  type="button"
                  className={cropperStyles.triggerButton}
                  onClick={handleEditImage}
                  disabled={preparingCrop || saving}
                >
                  {preparingCrop ? (
                    <>
                      <LoaderCircle
                        size={16}
                        className={dashboardStyles.spinner}
                      />
                      Memuat Foto...
                    </>
                  ) : (
                    <>
                      <Crop size={16} />
                      Atur Ulang Foto
                    </>
                  )}
                </button>
              )}

              {/* UPLOAD */}

              <label className={styles.uploadArea}>
                <UploadCloud size={25} />

                <strong>
                  Pilih Foto Anggota
                </strong>

                <span>
                  JPG, PNG, atau WEBP · Maksimal 20 MB
                </span>

                <input
                  ref={fileInput}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageChange}
                  className={styles.fileInput}
                />
              </label>

              {imageFile && (
                <p className={styles.fileInformation}>
                  Foto baru dipilih: {imageFile.name}
                </p>
              )}
            </GlassCard>

            {/* PUBLICATION SETTINGS */}

            <GlassCard
              className={styles.fullWidth}
              delay={0.15}
              interactive={false}
            >
              <div className={dashboardStyles.panelHeading}>
                <h2>Pengaturan Publikasi</h2>

                <p>
                  Atur status dan urutan tampil anggota tim.
                </p>
              </div>

              <div className={styles.publicationSettings}>
                {/* STATUS */}

                <div className={styles.switchRow}>
                  <div>
                    <strong>
                      Status Anggota
                    </strong>

                    <p>
                      {isActive
                        ? "Anggota ditampilkan pada Company Profile."
                        : "Anggota disimpan sebagai nonaktif dan tidak ditampilkan."}
                    </p>
                  </div>

                  <label className={styles.switch}>
                    <input
                      type="checkbox"
                      checked={isActive}
                      onChange={(event) =>
                        setIsActive(event.target.checked)
                      }
                      aria-label="Status anggota aktif"
                    />

                    <span className={styles.switchTrack} />
                  </label>
                </div>

                {/* DISPLAY ORDER */}

                <label className={styles.formLabel}>
                  Urutan Tampil

                  <input
                    type="number"
                    min={0}
                    max={2147483647}
                    step={1}
                    value={displayOrder}
                    onChange={(event) =>
                      setDisplayOrder(event.target.value)
                    }
                    className={styles.formInput}
                    required
                  />

                  <small>
                    Angka lebih kecil ditampilkan lebih awal.
                  </small>
                </label>
              </div>
            </GlassCard>
          </div>

          {/* FORM ACTIONS */}

          <div className={styles.formActions}>
            {saving ? (
              <span
                className={styles.savingText}
                role="status"
              >
                <LoaderCircle
                  size={18}
                  className={dashboardStyles.spinner}
                />

                {progressText}
              </span>
            ) : (
              <Link
                href={TEAM_ROUTE}
                className={styles.cancelButton}
              >
                Batal
              </Link>
            )}

            <button
              type="submit"
              className={dashboardStyles.primaryButton}
              disabled={saving || saved || preparingCrop}
            >
              {saving ? (
                <LoaderCircle
                  size={18}
                  className={dashboardStyles.spinner}
                />
              ) : (
                <Save size={18} />
              )}

              {saved
                ? "Tersimpan"
                : saving
                  ? "Menyimpan..."
                  : isEditing
                    ? "Simpan Perubahan"
                    : "Simpan Anggota"}
            </button>
          </div>
        </fieldset>
      </form>

      {/* TEAM IMAGE CROPPER */}

      {cropSource !== null && (
        <TeamImageCropper
          source={cropSource}
          memberName={name}
          memberRole={role}
          onClose={() => setCropSource(null)}
          onApply={handleApplyCrop}
        />
      )}
    </motion.div>
  );
}

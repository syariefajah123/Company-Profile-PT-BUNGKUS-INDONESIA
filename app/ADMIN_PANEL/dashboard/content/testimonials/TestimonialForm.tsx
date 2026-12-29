
"use client";

import {
  useEffect,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";

import {
  X,
  Save,
  Upload,
  RefreshCw,
} from "lucide-react";

import ImageCropper from "./ImageCropper";
import styles from "./testimonials.module.css";
import dashboardStyles from "../../dashboard.module.css";

// ============================================
// TYPES
// ============================================

export interface Testimonial {
  id: string;
  author: string;
  role: string;
  company: string;
  quote: string;
  logo_url: string | null;
}

export interface TestimonialFormValues {
  author: string;
  role: string;
  company: string;
  quote: string;
  logoFile: File | null;
  removeLogo: boolean;
}

interface TestimonialFormProps {
  open: boolean;
  initialData: Testimonial | null;
  saving: boolean;
  onClose: () => void;
  onSave: (values: TestimonialFormValues) => Promise<void>;
}

// ============================================
// CONSTANTS
// ============================================

const MAX_FILE_SIZE = 20 * 1024 * 1024;

const ALLOWED_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
];

// ============================================
// HELPERS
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
// COMPONENT
// ============================================

export default function TestimonialForm({
  open,
  initialData,
  saving,
  onClose,
  onSave,
}: TestimonialFormProps) {

  const [author, setAuthor] = useState("");
  const [role, setRole] = useState("");
  const [company, setCompany] = useState("");
  const [quote, setQuote] = useState("");

  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [removeLogo, setRemoveLogo] = useState(false);

  const [cropSource, setCropSource] = useState<string | null>(null);
  const [cropOpen, setCropOpen] = useState(false);

  const [error, setError] = useState("");

  // ============================================
  // INITIALIZE FORM
  // ============================================

  useEffect(() => {
    if (!open) return;

    setAuthor(initialData?.author ?? "");
    setRole(initialData?.role ?? "");
    setCompany(initialData?.company ?? "");
    setQuote(initialData?.quote ?? "");

    setLogoPreview(initialData?.logo_url ?? null);
    setLogoFile(null);
    setRemoveLogo(false);

    setCropSource(null);
    setCropOpen(false);
    setError("");

  }, [open, initialData]);

  // ============================================
  // CLEANUP OBJECT URL
  // ============================================

  useEffect(() => {
    return () => {
      if (logoPreview?.startsWith("blob:")) {
        URL.revokeObjectURL(logoPreview);
      }
    };
  }, [logoPreview]);

  useEffect(() => {
    return () => {
      if (cropSource?.startsWith("blob:")) {
        URL.revokeObjectURL(cropSource);
      }
    };
  }, [cropSource]);

  // ============================================
  // IMAGE SELECTION
  // ============================================

  function handleImageSelect(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    // Allow selecting the same file again.
    event.target.value = "";

    if (!file) return;

    setError("");

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError(
        "Format logo harus PNG, JPG, JPEG, atau WebP."
      );
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError("Ukuran logo tidak boleh lebih dari 20 MB.");
      return;
    }

    const previewUrl = URL.createObjectURL(file);

    setCropSource(previewUrl);
    setCropOpen(true);
  }

  // ============================================
  // CROPPER RESULT
  // ============================================

  function handleCropComplete(file: File) {
    const previewUrl = URL.createObjectURL(file);

    setLogoPreview(previewUrl);
    setLogoFile(file);
    setRemoveLogo(false);

    setCropOpen(false);
    setCropSource(null);
  }

  // ============================================
  // REMOVE LOGO
  // ============================================

  function handleRemoveLogo() {
    setLogoPreview(null);
    setLogoFile(null);
    setRemoveLogo(true);
  }

  // ============================================
  // SUBMIT
  // ============================================

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");

    if (!author.trim()) {
      setError("Nama pelanggan wajib diisi.");
      return;
    }

    if (!role.trim()) {
      setError("Jabatan pelanggan wajib diisi.");
      return;
    }

    if (!company.trim()) {
      setError("Nama perusahaan wajib diisi.");
      return;
    }

    if (!quote.trim()) {
      setError("Pesan testimonial wajib diisi.");
      return;
    }

    await onSave({
      author: author.trim(),
      role: role.trim(),
      company: company.trim(),
      quote: quote.trim(),
      logoFile,
      removeLogo,
    });
  }

  // ============================================
  // LIVE PREVIEW
  // ============================================

  const initials = getInitials(author || "Nama Pelanggan");

  if (!open) return null;

  return (
    <>
      <div
        className={styles.overlay}
        onMouseDown={(event) => {
          if (
            event.target === event.currentTarget &&
            !saving &&
            !cropOpen
          ) {
            onClose();
          }
        }}
      >

        <section
          className={styles.formDialog}
          role="dialog"
          aria-modal="true"
          aria-labelledby="testimonial-form-title"
          tabIndex={-1}
          onKeyDown={(event) => {
            if (event.key === "Escape" && !saving && !cropOpen) {
              event.stopPropagation();
              onClose();
            }
          }}
          onMouseDown={(event) => event.stopPropagation()}
        >

          {/* HEADER */}

          <header className={styles.formHeader}>

            <div>
              <h2 id="testimonial-form-title">
                {initialData
                  ? "Edit Testimonial"
                  : "Tambah Testimonial"}
              </h2>

              <p>
                Lengkapi informasi pelanggan dan pesan testimonial.
              </p>
            </div>

            <button
              type="button"
              className={styles.closeButton}
              onClick={onClose}
              disabled={saving}
              aria-label="Tutup form"
            >
              <X size={19} />
            </button>

          </header>

          {/* FORM BODY */}

          <form onSubmit={handleSubmit}>

            <div className={styles.formBody}>

              {/* LEFT: INPUT FORM */}

              <div className={styles.formMain}>

                <h3 className={styles.formSectionTitle}>
                  Detail testimonial
                </h3>

                {/* AUTHOR */}

                <div className={styles.field}>
                  <label
                    className={styles.fieldLabel}
                    htmlFor="testimonial-author"
                  >
                    Nama Pelanggan <em>*</em>
                  </label>

                  <input
                    id="testimonial-author"
                    type="text"
                    className={styles.textInput}
                    autoFocus
                    placeholder="Contoh: Budi Santoso"
                    value={author}
                    onChange={(event) =>
                      setAuthor(event.target.value)
                    }
                    maxLength={120}
                    required
                  />
                </div>

                {/* ROLE */}

                <div className={styles.field}>
                  <label
                    className={styles.fieldLabel}
                    htmlFor="testimonial-role"
                  >
                    Jabatan <em>*</em>
                  </label>

                  <input
                    id="testimonial-role"
                    type="text"
                    className={styles.textInput}
                    placeholder="Contoh: Procurement Manager"
                    value={role}
                    onChange={(event) =>
                      setRole(event.target.value)
                    }
                    maxLength={120}
                    required
                  />
                </div>

                {/* COMPANY */}

                <div className={styles.field}>
                  <label
                    className={styles.fieldLabel}
                    htmlFor="testimonial-company"
                  >
                    Nama Perusahaan <em>*</em>
                  </label>

                  <input
                    id="testimonial-company"
                    type="text"
                    className={styles.textInput}
                    placeholder="Contoh: PT Makanan Nusantara"
                    value={company}
                    onChange={(event) =>
                      setCompany(event.target.value)
                    }
                    maxLength={160}
                    required
                  />
                </div>

                {/* QUOTE */}

                <div className={styles.field}>
                  <label
                    className={styles.fieldLabel}
                    htmlFor="testimonial-quote"
                  >
                    Pesan Testimonial <em>*</em>
                  </label>

                  <textarea
                    id="testimonial-quote"
                    className={styles.textArea}
                    placeholder="Tuliskan pengalaman pelanggan menggunakan produk dan layanan Bungkus Indonesia..."
                    value={quote}
                    onChange={(event) =>
                      setQuote(event.target.value)
                    }
                    maxLength={2000}
                    required
                  />

                  <span className={styles.helperText}>
                    {quote.length}/2000 karakter
                  </span>
                </div>

                {/* LOGO */}

                <div className={styles.field}>

                  <label
                    className={styles.fieldLabel}
                    htmlFor="testimonial-logo"
                  >
                    Logo Perusahaan
                    <span> (Opsional)</span>
                  </label>

                  <div className={styles.logoControl}>

                    <div className={styles.logoPreview}>

                      {logoPreview ? (
                        <img
                          src={logoPreview}
                          alt="Preview logo perusahaan"
                        />
                      ) : (
                        <span>{initials || "BI"}</span>
                      )}

                    </div>

                    <div className={styles.logoActions}>

                      <label
                        htmlFor="testimonial-logo"
                        className={styles.uploadButton}
                      >
                        <Upload size={14} />
                        {logoPreview
                          ? "Ganti Logo"
                          : "Upload Logo"}
                      </label>

                      <input
                        id="testimonial-logo"
                        type="file"
                        className={styles.hiddenInput}
                        accept="image/png,image/jpeg,image/webp"
                        onChange={handleImageSelect}
                      />

                      {logoPreview && (
                        <button
                          type="button"
                          className={styles.removeLogoButton}
                          onClick={handleRemoveLogo}
                        >
                          Hapus Logo
                        </button>
                      )}

                      <span className={styles.helperText}>
                        PNG, JPG, JPEG, WebP · Maksimal 20 MB
                      </span>

                    </div>

                  </div>

                  <span className={styles.helperText}>
                    Jika logo tidak diunggah, sistem akan
                    menampilkan inisial nama pelanggan.
                  </span>

                </div>

                {/* ERROR */}

                {error && (
                  <span className={styles.fieldError}>
                    {error}
                  </span>
                )}

              </div>

              {/* RIGHT: LIVE PREVIEW */}

              <aside className={styles.previewPanel}>

                <div className={styles.previewHeading}>
                  <strong>Preview pada Company Profile</strong>
                </div>

                <div className={styles.previewCard}>

                  <p className={styles.previewQuote}>
                    {quote.trim() ||
                      "Kutipan testimonial akan tampil di sini."}
                  </p>

                  <div className={styles.previewIdentity}>

                    <div className={styles.previewAvatar}>
                      {logoPreview ? (
                        <img
                          src={logoPreview}
                          alt="Logo perusahaan"
                        />
                      ) : (
                        <span>{initials || "BI"}</span>
                      )}
                    </div>

                    <div className={styles.previewMeta}>

                      <strong>
                        {author.trim() || "Nama Pelanggan"}
                      </strong>

                      <span>
                        {role.trim() || "Jabatan Pelanggan"}
                      </span>

                      <span>
                        {company.trim() || "Nama Perusahaan"}
                      </span>

                    </div>

                  </div>

                </div>

                <p className={styles.helperText}>
                  Testimonial tampil bergantian pada Company Profile.
                </p>

              </aside>

            </div>

            {/* FOOTER */}

            <footer className={styles.formFooter}>

              <button
                type="button"
                className={styles.cancelButton}
                onClick={onClose}
                disabled={saving}
              >
                Batal
              </button>

              <button
                type="submit"
                className={dashboardStyles.primaryButton}
                disabled={saving}
              >
                {saving ? (
                  <>
                    <RefreshCw
                      size={16}
                      className={styles.spinning}
                    />
                    Menyimpan...
                  </>
                ) : (
                  <>
                    <Save size={16} />
                    {initialData
                      ? "Simpan Perubahan"
                      : "Simpan Testimonial"}
                  </>
                )}
              </button>

            </footer>

          </form>

        </section>

      </div>

      {/* IMAGE CROPPER */}

      {cropOpen && cropSource && (
        <ImageCropper
          imageSrc={cropSource}
          onCancel={() => {
            setCropOpen(false);
            setCropSource(null);
          }}
          onCrop={handleCropComplete}
        />
      )}

    </>
  );
}

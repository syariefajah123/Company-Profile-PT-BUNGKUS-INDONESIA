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
  X,
  Crop,
} from "lucide-react";

import { createClient } from "@/lib/supabase/client";

import GlassCard from "../../GlassCard";

import ImageCropper from "./ImageCropper";

import dashboardStyles from "../../dashboard.module.css";

import styles from "./products.module.css";

import cropperStyles from "./ImageCropper.module.css";

// ============================================
// CONFIGURATION
// ============================================

export const PRODUCTS_ROUTE =
  "/admin/dashboard/content/products";

const PRODUCT_BUCKET =
  "cms-product-images";

const MAX_FILE_SIZE =
  20 * 1024 * 1024;

const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

const DEFAULT_CATEGORIES = [
  "Cup Packaging",
  "Food Packaging",
  "Cup Accessories",
  "Paper Bag",
  "Flexible Packaging",
  "Box Packaging",
  "Custom Packaging",
  "Packaging",
];

// ============================================
// PRODUCT TYPES
// ============================================

export interface Product {
  id: string;
  title: string;
  description: string;
  image_url: string;
  category: string;
  is_active: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

interface ProductFormProps {
  productId?: string;
}

// ============================================
// STORAGE CLEANUP
// ============================================

export async function removeUnusedImage(
  supabase: ReturnType<typeof createClient>,
  imageUrl: string
): Promise<string | null> {

  try {

    // Only manage images from our own bucket.

    const { data: marker } =
      supabase.storage
        .from(PRODUCT_BUCKET)
        .getPublicUrl("__cms_marker__");

    const base =
      marker.publicUrl.replace(
        /__cms_marker__$/,
        ""
      );

    if (!imageUrl.startsWith(base)) {
      return null;
    }

    const path = decodeURIComponent(
      imageUrl.slice(base.length)
    );

    if (!path) {
      return null;
    }

    // Make sure no other product references
    // the image before deleting it.

    const {
      count,
      error: referenceError,
    } = await supabase
      .from("products")
      .select("id", {
        count: "exact",
        head: true,
      })
      .eq("image_url", imageUrl);

    if (
      referenceError ||
      count === null
    ) {
      return "Foto lama belum dapat dibersihkan.";
    }

    if (count > 0) {
      return null;
    }

    const { error: storageError } =
      await supabase.storage
        .from(PRODUCT_BUCKET)
        .remove([path]);

    if (storageError) {
      return "Foto lama belum berhasil dihapus dari Storage.";
    }

    return null;

  } catch {
    return "Foto lama belum dapat dibersihkan.";
  }
}

// ============================================
// PRODUCT FORM
// ============================================

export default function ProductForm({
  productId,
}: ProductFormProps) {

  const router = useRouter();

  const supabase = useMemo(
    () => createClient(),
    []
  );

  const isEditing =
    Boolean(productId);

  // ==========================================
  // PRODUCT INFORMATION STATE
  // ==========================================

  const [title, setTitle] =
    useState("");

  const [description, setDescription] =
    useState("");

  const [category, setCategory] =
    useState("Packaging");

  const [imageUrl, setImageUrl] =
    useState("");

  const [isActive, setIsActive] =
    useState(false);

  const [displayOrder, setDisplayOrder] =
    useState("1");

  // ==========================================
  // IMAGE STATE
  // ==========================================

  const [imageFile, setImageFile] =
    useState<File | null>(null);

  const [previewUrl, setPreviewUrl] =
    useState("");

  // ==========================================
  // IMAGE CROPPER STATE
  // ==========================================

  const [cropSource, setCropSource] =
    useState<File | string | null>(null);

  // ==========================================
  // FORM STATE
  // ==========================================

  const [loading, setLoading] =
    useState(true);

  const [loadFailed, setLoadFailed] =
    useState(false);

  const [saving, setSaving] =
    useState(false);

  const [saved, setSaved] =
    useState(false);

  const [progressText, setProgressText] =
    useState("");

  const [error, setError] =
    useState("");

  const [notice, setNotice] =
    useState("");

  const submitLock =
    useRef(false);

  const fileInput =
    useRef<HTMLInputElement>(null);

  // ==========================================
  // LOAD PRODUCT DATA
  // ==========================================

  useEffect(() => {
    let cancelled = false;

    const loadProduct = async () => {
      setLoading(true);
      setError("");
      setLoadFailed(false);

      try {

        if (productId) {

          const { data, error } =
            await supabase
              .from("products")
              .select("*")
              .eq("id", productId)
              .single();

          if (error) {
            throw new Error(
              error.message
            );
          }

          if (cancelled) return;

          const product =
            data as Product;

          setTitle(product.title);

          setDescription(
            product.description
          );

          setCategory(
            product.category
          );

          setImageUrl(
            product.image_url
          );

          setIsActive(
            product.is_active
          );

          setDisplayOrder(
            String(product.display_order)
          );

        } else {

          // Place new products after the last item.

          const { data, error } =
            await supabase
              .from("products")
              .select("display_order")
              .order("display_order", {
                ascending: false,
              })
              .limit(1)
              .maybeSingle();

          if (error) {
            throw new Error(
              error.message
            );
          }

          if (!cancelled) {
            setDisplayOrder(
              String(
                (data?.display_order ?? 0) + 1
              )
            );
          }
        }

      } catch (err) {

        if (!cancelled) {
          setLoadFailed(true);

          setError(
            err instanceof Error
              ? err.message
              : "Gagal memuat formulir produk."
          );
        }

      } finally {

        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void loadProduct();

    return () => {
      cancelled = true;
    };

  }, [supabase, productId]);

  // ==========================================
  // IMAGE PREVIEW
  // ==========================================

  useEffect(() => {

    if (!imageFile) {
      setPreviewUrl("");
      return;
    }

    const url =
      URL.createObjectURL(imageFile);

    setPreviewUrl(url);

    return () => {
      URL.revokeObjectURL(url);
    };

  }, [imageFile]);

  // ==========================================
  // SELECT IMAGE AND OPEN CROPPER
  // ==========================================

  const handleImageChange = (
    event: ChangeEvent<HTMLInputElement>
  ) => {

    const file =
      event.target.files?.[0];

    // Allow selecting the same file again.

    event.target.value = "";

    if (!file) return;

    setError("");
    setNotice("");

    if (!ALLOWED_TYPES[file.type]) {
      setError(
        "Gunakan format JPG, PNG, atau WEBP."
      );

      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError(
        "Ukuran gambar maksimal 20 MB."
      );

      return;
    }

    // Open the image editor before
    // replacing the current image.

    setCropSource(file);
  };

  // ==========================================
  // EDIT EXISTING IMAGE
  // ==========================================

  const handleEditImage = () => {

    setError("");
    setNotice("");

    if (imageFile) {

      // Edit the currently selected image.

      setCropSource(imageFile);

      return;
    }

    if (imageUrl) {

      // Edit the saved Supabase image.

      setCropSource(imageUrl);
    }
  };

  // ==========================================
  // APPLY CROPPED IMAGE
  // ==========================================

  const handleApplyCrop = (
    file: File
  ) => {

    if (!ALLOWED_TYPES[file.type]) {
      setError(
        "Format hasil crop tidak didukung."
      );

      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError(
        "Hasil crop melebihi 20 MB."
      );

      return;
    }

    // Only replace the temporary image.
    // The database remains unchanged
    // until the product is saved.

    setImageFile(file);

    setCropSource(null);

    setError("");
    setNotice("");
  };

  // ==========================================
  // CLOSE IMAGE CROPPER
  // ==========================================

  const handleCloseCropper = () => {
    setCropSource(null);
  };

  // ==========================================
  // REMOVE SELECTED IMAGE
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
  // SAVE PRODUCT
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
      cropSource !== null
    ) {
      return;
    }

    setError("");
    setNotice("");

    const order =
      Number(displayOrder);

    // ========================================
    // VALIDATE PRODUCT INFORMATION
    // ========================================

    if (
      !title.trim() ||
      !description.trim() ||
      !category.trim()
    ) {
      setError(
        "Nama, deskripsi, dan kategori wajib diisi."
      );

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

    if (
      !imageFile &&
      !imageUrl
    ) {
      setError(
        "Silakan pilih foto produk."
      );

      return;
    }

    if (
      imageFile &&
      (
        !ALLOWED_TYPES[imageFile.type] ||
        imageFile.size > MAX_FILE_SIZE
      )
    ) {
      setError(
        "Format atau ukuran foto tidak valid."
      );

      return;
    }

    submitLock.current = true;

    setSaving(true);

    let uploadedUrl:
      string | null = null;

    let databaseSaved = false;

    try {

      let finalImageUrl = imageUrl;

      // ======================================
      // UPLOAD CROPPED PRODUCT IMAGE
      // ======================================

      if (imageFile) {

        setProgressText(
          "Mengunggah hasil crop foto..."
        );

        const extension =
          ALLOWED_TYPES[imageFile.type];

        const filePath =
          `${crypto.randomUUID()}.${extension}`;

        const { error: uploadError } =
          await supabase.storage
            .from(PRODUCT_BUCKET)
            .upload(
              filePath,
              imageFile,
              {
                cacheControl: "3600",

                contentType:
                  imageFile.type,

                upsert: false,
              }
            );

        if (uploadError) {
          throw new Error(
            uploadError.message
          );
        }

        const { data } =
          supabase.storage
            .from(PRODUCT_BUCKET)
            .getPublicUrl(filePath);

        finalImageUrl =
          data.publicUrl;

        uploadedUrl =
          finalImageUrl;
      }

      // ======================================
      // SAVE DATABASE INFORMATION
      // ======================================

      setProgressText(
        "Menyimpan data produk..."
      );

      const payload = {
        title: title.trim(),

        description:
          description.trim(),

        category:
          category.trim(),

        image_url:
          finalImageUrl,

        is_active:
          isActive,

        display_order:
          order,
      };

      const result = productId

        ? await supabase
            .from("products")
            .update(payload)
            .eq("id", productId)
            .select("id")
            .single()

        : await supabase
            .from("products")
            .insert(payload)
            .select("id")
            .single();

      if (result.error) {

        throw new Error(
          result.error.message
        );
      }

      databaseSaved = true;

      // ======================================
      // CLEAN UP PREVIOUS IMAGE
      // ======================================

      let cleanupWarning:
        string | null = null;

      if (
        isEditing &&
        uploadedUrl &&
        imageUrl &&
        uploadedUrl !== imageUrl
      ) {

        setProgressText(
          "Membersihkan foto lama..."
        );

        cleanupWarning =
          await removeUnusedImage(
            supabase,
            imageUrl
          );
      }

      setImageUrl(finalImageUrl);

      clearSelectedImage();

      setSaved(true);

      if (cleanupWarning) {

        setNotice(
          `Produk berhasil disimpan. ${cleanupWarning}`
        );

      } else {

        router.replace(
          PRODUCTS_ROUTE
        );
      }

    } catch (err) {

      let cleanupWarning:
        string | null = null;

      // Remove newly uploaded images only
      // if no product references them.

      if (
        uploadedUrl &&
        !databaseSaved
      ) {

        cleanupWarning =
          await removeUnusedImage(
            supabase,
            uploadedUrl
          );
      }

      const message =
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat menyimpan produk.";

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
            className={
              dashboardStyles.spinner
            }
          />

          Memuat formulir produk...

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
          className={
            dashboardStyles.errorBanner
          }
          role="alert"
        >
          {error}
        </div>

        <Link
          href={PRODUCTS_ROUTE}
          className={
            dashboardStyles.primaryButton
          }
        >

          <ArrowLeft size={16} />

          Kembali ke daftar produk

        </Link>

      </GlassCard>
    );
  }

  // ==========================================
  // PRODUCT FORM RENDER
  // ==========================================

  return (
    <motion.div
      className={
        dashboardStyles.dashboard
      }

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

      {/* ================================== */}
      {/* PAGE HEADING */}
      {/* ================================== */}

      <div className={styles.headingArea}>

        <Link
          href={PRODUCTS_ROUTE}
          className={
            dashboardStyles.backLink
          }
        >

          <ArrowLeft size={16} />

          Kembali ke Produk

        </Link>

        <div
          className={
            dashboardStyles.pageHeading
          }
        >

          <div>

            <h1>
              {isEditing
                ? "Edit Produk"
                : "Tambah Produk"}
            </h1>

            <p>
              {isEditing
                ? "Perbarui informasi dan foto produk."
                : "Tambahkan produk baru ke Company Profile."}
            </p>

          </div>

        </div>

      </div>

      {/* ================================== */}
      {/* ERROR NOTIFICATION */}
      {/* ================================== */}

      {error && (

        <div
          className={
            dashboardStyles.errorBanner
          }
          role="alert"
        >
          {error}
        </div>

      )}

      {/* ================================== */}
      {/* SUCCESS NOTIFICATION */}
      {/* ================================== */}

      {notice && (

        <div
          className={
            styles.successMessage
          }
          role="status"
        >

          <CircleCheck size={18} />

          <span>{notice}</span>

        </div>

      )}

      {/* ================================== */}
      {/* PRODUCT FORM */}
      {/* ================================== */}

      <form onSubmit={handleSubmit}>

        <fieldset
          disabled={
            saving ||
            saved ||
            cropSource !== null
          }

          className={styles.formFieldset}
        >

          <div className={styles.formGrid}>

            {/* ============================== */}
            {/* PRODUCT INFORMATION */}
            {/* ============================== */}

            <GlassCard
              delay={0.05}
              interactive={false}
            >

              <div
                className={
                  dashboardStyles.panelHeading
                }
              >

                <h2>Informasi Produk</h2>

                <p>Atur informasi utama produk.</p>

              </div>

              <div className={styles.formFields}>

                {/* PRODUCT NAME */}

                <label
                  className={
                    styles.formLabel
                  }
                >

                  Nama Produk

                  <input
                    className={
                      styles.formInput
                    }

                    value={title}

                    onChange={(event) =>
                      setTitle(
                        event.target.value
                      )
                    }

                    placeholder="Masukkan nama produk"

                    required

                    maxLength={150}
                  />

                </label>

                {/* PRODUCT CATEGORY */}

                <label
                  className={
                    styles.formLabel
                  }
                >

                  Kategori Produk

                  <input
                    className={
                      styles.formInput
                    }

                    value={category}

                    onChange={(event) =>
                      setCategory(
                        event.target.value
                      )
                    }

                    list="product-categories"

                    placeholder="Pilih atau masukkan kategori"

                    required

                    maxLength={100}
                  />

                  <datalist id="product-categories">

                    {DEFAULT_CATEGORIES.map(
                      (item) => (

                        <option
                          key={item}
                          value={item}
                        />

                      )
                    )}

                  </datalist>

                </label>

                {/* PRODUCT DESCRIPTION */}

                <label
                  className={
                    styles.formLabel
                  }
                >

                  Deskripsi Produk

                  <textarea
                    className={
                      styles.formTextarea
                    }

                    value={description}

                    onChange={(event) =>
                      setDescription(
                        event.target.value
                      )
                    }

                    placeholder="Masukkan deskripsi produk..."

                    rows={6}

                    required

                    maxLength={2000}
                  />

                </label>

              </div>

            </GlassCard>

            {/* ============================== */}
            {/* PRODUCT IMAGE */}
            {/* ============================== */}

            <GlassCard
              delay={0.12}
              interactive={false}
            >

              <div
                className={
                  dashboardStyles.panelHeading
                }
              >

                <h2>Foto Produk</h2>

                <p>
                  Unggah dan sesuaikan
                  foto utama produk.
                </p>

              </div>

              {/* IMAGE PREVIEW */}

              <div
                className={
                  styles.imagePreview
                }
              >

                {currentPreview ? (

                  <Image
                    src={currentPreview}

                    alt={
                      title ||
                      "Preview foto produk"
                    }

                    width={600}

                    height={400}

                    unoptimized

                    className={
                      styles.previewImage
                    }
                  />

                ) : (

                  <div
                    className={
                      styles.previewEmpty
                    }
                  >

                    <ImagePlus size={42} />

                    <span>
                      Belum ada foto produk
                    </span>

                  </div>

                )}

                {imageFile && (

                  <button
                    type="button"

                    className={
                      styles.removePreview
                    }

                    onClick={
                      clearSelectedImage
                    }

                    aria-label="Batalkan foto baru"
                  >

                    <X size={18} />

                  </button>

                )}

              </div>

              {/* EDIT IMAGE BUTTON */}

              {currentPreview && (

                <button
                  type="button"
                  className={
                    cropperStyles.triggerButton
                  }

                  onClick={
                    handleEditImage
                  }

                  disabled={
                    saving ||
                    saved
                  }
                >

                  <Crop size={17} />

                  Edit / Crop Foto

                </button>

              )}

              {/* UPLOAD IMAGE */}

              <label
                className={
                  styles.uploadArea
                }
              >

                <UploadCloud size={28} />

                <strong>
                  {currentPreview
                    ? "Pilih Foto Pengganti"
                    : "Upload Foto Produk"}
                </strong>

                <span>
                  JPG, PNG, WEBP • Maksimal 20 MB
                </span>

                <input
                  ref={fileInput}

                  type="file"

                  accept="image/jpeg,image/png,image/webp"

                  onChange={
                    handleImageChange
                  }

                  className={
                    styles.fileInput
                  }
                />

              </label>

              {/* IMAGE INFORMATION */}

              {imageFile && (

                <p
                  className={
                    styles.fileInformation
                  }
                >

                  {imageFile.name}

                  {" • "}

                  {
                    (
                      imageFile.size /
                      1024 /
                      1024
                    ).toFixed(2)
                  }

                  {" MB"}

                  {" • "}

                  Siap disimpan

                </p>

              )}

            </GlassCard>

            {/* ============================== */}
            {/* PUBLICATION SETTINGS */}
            {/* ============================== */}

            <GlassCard
              className={styles.fullWidth}
              delay={0.18}
              interactive={false}
            >

              <div
                className={
                  dashboardStyles.panelHeading
                }
              >

                <h2>Pengaturan Publikasi</h2>

                <p>
                  Atur status dan urutan tampil di
                  Company Profile.
                </p>

              </div>

              <div
                className={
                  styles.publicationSettings
                }
              >

                {/* PRODUCT STATUS */}

                <label
                  className={
                    styles.switchRow
                  }
                >

                  <div>

                    <strong>
                      Status Produk
                    </strong>

                    <p>
                      Produk aktif akan ditampilkan
                      pada Company Profile.
                    </p>

                  </div>

                  <span
                    className={
                      styles.switch
                    }
                  >

                    <input
                      type="checkbox"

                      checked={isActive}

                      onChange={(event) =>
                        setIsActive(
                          event.target.checked
                        )
                      }
                    />

                    <span
                      className={
                        styles.switchTrack
                      }
                    />

                  </span>

                  <span
                    className={
                      isActive
                        ? styles.activeBadge
                        : styles.inactiveBadge
                    }
                  >

                    <span />

                    {isActive
                      ? "Aktif"
                      : "Nonaktif"}

                  </span>

                </label>

                {/* DISPLAY ORDER */}

                <label
                  className={
                    styles.formLabel
                  }
                >

                  Urutan Tampil

                  <input
                    type="number"

                    min={0}

                    max={2147483647}

                    step={1}

                    value={displayOrder}

                    onChange={(event) =>
                      setDisplayOrder(
                        event.target.value
                      )
                    }

                    className={
                      styles.formInput
                    }

                    required
                  />

                  <small>
                    Angka lebih kecil
                    ditampilkan lebih awal.
                  </small>

                </label>

              </div>

            </GlassCard>

          </div>

          {/* ================================ */}
          {/* FORM ACTION BUTTONS */}
          {/* ================================ */}

          <div className={styles.formActions}>

            {saving ? (

              <span
                className={
                  styles.savingText
                }
                role="status"
              >

                <LoaderCircle
                  size={18}
                  className={
                    dashboardStyles.spinner
                  }
                />

                {progressText}

              </span>

            ) : (

              <Link
                href={PRODUCTS_ROUTE}
                className={
                  styles.cancelButton
                }
              >

                Batal

              </Link>

            )}

            <button
              type="submit"

              className={
                dashboardStyles.primaryButton
              }

              disabled={
                saving ||
                saved ||
                cropSource !== null
              }
            >

              {saving ? (

                <LoaderCircle
                  size={18}

                  className={
                    dashboardStyles.spinner
                  }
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
                    : "Simpan Produk"}

            </button>

          </div>

        </fieldset>

      </form>

      {/* ================================== */}
      {/* IMAGE CROPPER DIALOG */}
      {/* ================================== */}

      {cropSource !== null && (

        <ImageCropper
          source={cropSource}

          productTitle={title}

          onClose={
            handleCloseCropper
          }

          onApply={
            handleApplyCrop
          }
        />

      )}

    </motion.div>
  );
}
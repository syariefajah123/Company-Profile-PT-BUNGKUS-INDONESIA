"use client";

import {
  useCallback,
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
import Cropper from "react-easy-crop";

import {
  ArrowLeft,
  Plus,
  Save,
  Trash2,
  Pencil,
  ImagePlus,
  UploadCloud,
  GripVertical,
  ChevronUp,
  ChevronDown,
  LoaderCircle,
  RefreshCw,
  X,
  CircleCheck,
  Package,
  Check,
} from "lucide-react";

import { createClient } from "@/lib/supabase/client";

import GlassCard from "../../../GlassCard";
import dashboardStyles from "../../../dashboard.module.css";
import styles from "./OurCapabilities.module.css";

const BUCKET = "cms-company-assets";
const MAX_FILE_SIZE = 20 * 1024 * 1024;
const MAX_HEADLINE = 60;
const MAX_DESCRIPTION = 320;
const CROP_ASPECT = 4 / 3;

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

interface Capability {
  id: string;
  headline: string;
  description: string;
  image_url: string;
  display_order: number;
}

interface CropAreaPixels {
  x: number;
  y: number;
  width: number;
  height: number;
}

// IMAGE PROCESSING

async function createCroppedFile(
  imageSrc: string,
  crop: CropAreaPixels,
  originalName: string
): Promise<File> {
  const image = new window.Image();

  await new Promise<void>((resolve, reject) => {
    image.onload = () => resolve();
    image.onerror = () =>
      reject(new Error("Gambar tidak dapat diproses."));
    image.src = imageSrc;
  });

  const canvas = document.createElement("canvas");

  canvas.width = Math.round(crop.width);
  canvas.height = Math.round(crop.height);

  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error(
      "Browser tidak mendukung pemrosesan gambar."
    );
  }

  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";

  context.drawImage(
    image,
    crop.x,
    crop.y,
    crop.width,
    crop.height,
    0,
    0,
    canvas.width,
    canvas.height
  );

  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, "image/webp", 0.92);
  });

  if (!blob) {
    throw new Error("Gagal menghasilkan gambar hasil crop.");
  }

  const baseName =
    originalName.replace(/\.[^/.]+$/, "") || "capability";

  return new File(
    [blob],
    `${baseName}.webp`,
    {
      type: "image/webp",
      lastModified: Date.now(),
    }
  );
}

// ERROR HANDLER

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

// STORAGE HELPERS

function getStoragePath(
  supabase: ReturnType<typeof createClient>,
  imageUrl: string
): string | null {
  try {
    if (!imageUrl) return null;

    const marker = supabase.storage
      .from(BUCKET)
      .getPublicUrl("__company_asset_marker__");

    const baseUrl = marker.data.publicUrl.replace(
      /__company_asset_marker__$/,
      ""
    );

    if (!imageUrl.startsWith(baseUrl)) return null;

    const encodedPath = imageUrl
      .slice(baseUrl.length)
      .split("?")[0];

    const path = decodeURIComponent(encodedPath);

    if (!path.startsWith("capabilities/")) return null;

    return path;
  } catch {
    return null;
  }
}

async function removeUnusedImage(
  supabase: ReturnType<typeof createClient>,
  imageUrl: string
): Promise<string | null> {
  const path = getStoragePath(supabase, imageUrl);

  if (!path) return null;

  try {
    const { count, error } = await supabase
      .from("company_capabilities")
      .select("id", {
        count: "exact",
        head: true,
      })
      .eq("image_url", imageUrl);

    if (error || count === null) {
      return "Gambar lama belum dapat dibersihkan dari Storage.";
    }

    if (count > 0) return null;

    const { error: removeError } = await supabase.storage
      .from(BUCKET)
      .remove([path]);

    if (removeError) {
      return "Gambar lama belum berhasil dihapus dari Storage.";
    }

    return null;
  } catch {
    return "Gambar lama belum dapat dibersihkan dari Storage.";
  }
}

// MAIN COMPONENT

export default function OurCapabilities() {
  const supabase = useMemo(() => createClient(), []);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const editorRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const submitLock = useRef(false);

  // DATABASE

  const [items, setItems] = useState<Capability[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // FORM

  const [isCreating, setIsCreating] = useState(false);
  const [headline, setHeadline] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");

  // CROP

  const [isCropOpen, setIsCropOpen] = useState(false);
  const [cropImageSrc, setCropImageSrc] = useState("");
  const [cropFileName, setCropFileName] = useState("");

  const [crop, setCrop] = useState({
    x: 0,
    y: 0,
  });

  const [zoom, setZoom] = useState(1);

  const [croppedAreaPixels, setCroppedAreaPixels] =
    useState<CropAreaPixels | null>(null);

  const [cropSaving, setCropSaving] = useState(false);

  // STATUS

  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [savingOrder, setSavingOrder] = useState(false);

  const [orderDirty, setOrderDirty] = useState(false);
  const [draggedId, setDraggedId] = useState<string | null>(null);

  const [deleteTarget, setDeleteTarget] =
    useState<Capability | null>(null);

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const selectedItem = items.find(
    (item) => item.id === selectedId
  );

  const hasForm = isCreating || Boolean(selectedId);
  const previewImage = previewUrl || imageUrl;

  // LOAD DATABASE

  const loadCapabilities = useCallback(async () => {
    setLoading(true);
    setLoadFailed(false);
    setError("");

    try {
      const { data, error: fetchError } = await supabase
        .from("company_capabilities")
        .select(
          "id, headline, description, image_url, display_order"
        )
        .order("display_order", {
          ascending: true,
        });

      if (fetchError) throw fetchError;

      setItems((data ?? []) as Capability[]);
      setOrderDirty(false);
    } catch (err) {
      setLoadFailed(true);

      setError(
        getErrorMessage(
          err,
          "Gagal mengambil data Our Capabilities."
        )
      );
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    void loadCapabilities();
  }, [loadCapabilities]);

  // INITIAL SELECTION

  useEffect(() => {
    if (
      loading ||
      loadFailed ||
      isCreating ||
      selectedId ||
      items.length === 0
    ) {
      return;
    }

    const first = items[0];

    setSelectedId(first.id);
    setHeadline(first.headline ?? "");
    setDescription(first.description ?? "");
    setImageUrl(first.image_url ?? "");
    setImageFile(null);
    setPreviewUrl(first.image_url ?? "");
  }, [items, selectedId, isCreating, loading, loadFailed]);

  // EMPTY STATE

  useEffect(() => {
    if (
      loading ||
      loadFailed ||
      items.length > 0 ||
      selectedId ||
      isCreating
    ) {
      return;
    }

    setIsCreating(true);
    setHeadline("");
    setDescription("");
    setImageUrl("");
    setImageFile(null);
    setPreviewUrl("");
  }, [items.length, selectedId, isCreating, loading, loadFailed]);

  // OBJECT URL CLEANUP

  useEffect(() => {
    if (!previewUrl.startsWith("blob:")) return;

    return () => {
      URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  useEffect(() => {
    if (!cropImageSrc.startsWith("blob:")) return;

    return () => {
      URL.revokeObjectURL(cropImageSrc);
    };
  }, [cropImageSrc]);

  // CROP CANCEL

  const handleCancelCrop = useCallback(() => {
    if (cropSaving) return;

    setIsCropOpen(false);
    setCropImageSrc("");
    setCropFileName("");
    setCroppedAreaPixels(null);
    setZoom(1);
  }, [cropSaving]);

  useEffect(() => {
    if (!isCropOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        handleCancelCrop();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isCropOpen, handleCancelCrop]);

  // DELETE DIALOG

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    if (deleteTarget && !dialog.open) {
      dialog.showModal();
    }

    if (!deleteTarget && dialog.open) {
      dialog.close();
    }
  }, [deleteTarget]);

  // EDITOR NAVIGATION

  const scrollToEditor = () => {
    window.requestAnimationFrame(() => {
      editorRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  };

  // SELECT ITEM FOR EDITING

  const selectItem = (item: Capability) => {
    if (saving) return;

    setIsCreating(false);
    setSelectedId(item.id);

    setHeadline(item.headline ?? "");
    setDescription(item.description ?? "");
    setImageUrl(item.image_url ?? "");

    setImageFile(null);
    setPreviewUrl(item.image_url ?? "");

    setError("");
    setNotice("");

    // Fokuskan tampilan ke editor.
    scrollToEditor();
  };

  // CREATE ITEM

  const handleCreate = () => {
    if (saving) return;

    setIsCreating(true);
    setSelectedId(null);

    setHeadline("");
    setDescription("");
    setImageUrl("");

    setImageFile(null);
    setPreviewUrl("");

    setError("");
    setNotice("");

    scrollToEditor();
  };

  // CANCEL EDIT

  const handleCancel = () => {
    if (saving) return;

    if (isCreating) {
      if (items.length > 0) {
        selectItem(items[0]);
      }

      return;
    }

    const current = items.find(
      (item) => item.id === selectedId
    );

    if (current) selectItem(current);
  };

  // IMAGE SELECTION

  const selectFile = (file?: File) => {
    if (!file || saving) return;

    setError("");
    setNotice("");

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError("Format gambar harus PNG, JPEG, atau WebP.");
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError("Ukuran gambar maksimal 20 MB.");
      return;
    }

    const source = URL.createObjectURL(file);

    setCropImageSrc(source);
    setCropFileName(file.name);

    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setCroppedAreaPixels(null);

    setIsCropOpen(true);
  };

  const handleFileChange = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    selectFile(event.target.files?.[0]);
    event.target.value = "";
  };

  const handleDrop = (
    event: DragEvent<HTMLDivElement>
  ) => {
    event.preventDefault();
    selectFile(event.dataTransfer.files?.[0]);
  };

  // CROP CALLBACK

  const handleCropComplete = (
    _area: unknown,
    areaPixels: CropAreaPixels
  ) => {
    setCroppedAreaPixels(areaPixels);
  };

  // APPLY CROP

  const handleApplyCrop = async () => {
    if (
      !cropImageSrc ||
      !croppedAreaPixels ||
      cropSaving
    ) {
      return;
    }

    setCropSaving(true);
    setError("");

    try {
      const croppedFile = await createCroppedFile(
        cropImageSrc,
        croppedAreaPixels,
        cropFileName
      );

      if (croppedFile.size > MAX_FILE_SIZE) {
        throw new Error(
          "Ukuran gambar hasil crop melebihi 20 MB."
        );
      }

      const nextPreviewUrl = URL.createObjectURL(croppedFile);

      setImageFile(croppedFile);
      setPreviewUrl(nextPreviewUrl);

      setIsCropOpen(false);
      setCropImageSrc("");
      setCropFileName("");

      setNotice(
        "Gambar berhasil diatur. Silakan simpan perubahan."
      );
    } catch (err) {
      setError(
        getErrorMessage(err, "Gagal memproses gambar.")
      );
    } finally {
      setCropSaving(false);
    }
  };

  // SAVE CAPABILITY

  const handleSave = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (submitLock.current || saving) return;

    const cleanHeadline = headline.trim();
    const cleanDescription = description.trim();

    if (!cleanHeadline) {
      setError("Headline wajib diisi.");
      return;
    }

    if (cleanHeadline.length > MAX_HEADLINE) {
      setError(
        `Headline maksimal ${MAX_HEADLINE} karakter.`
      );
      return;
    }

    if (!cleanDescription) {
      setError("Description wajib diisi.");
      return;
    }

    if (cleanDescription.length > MAX_DESCRIPTION) {
      setError(
        `Description maksimal ${MAX_DESCRIPTION} karakter.`
      );
      return;
    }

    if (!imageFile && !imageUrl) {
      setError("Silakan pilih gambar kapabilitas.");
      return;
    }

    submitLock.current = true;
    setSaving(true);
    setError("");
    setNotice("");

    let uploadedImageUrl = "";
    let newImageUrl = imageUrl;
    let databaseSaved = false;

    const currentItem = items.find(
      (item) => item.id === selectedId
    );

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) throw authError;

      if (!user) {
        throw new Error(
          "Sesi Admin tidak ditemukan. Silakan login kembali."
        );
      }

      if (imageFile) {
        const uploadedPath =
          `capabilities/${crypto.randomUUID()}.webp`;

        const { error: uploadError } = await supabase.storage
          .from(BUCKET)
          .upload(uploadedPath, imageFile, {
            cacheControl: "3600",
            contentType: "image/webp",
            upsert: false,
          });

        if (uploadError) throw uploadError;

        newImageUrl = supabase.storage
          .from(BUCKET)
          .getPublicUrl(uploadedPath)
          .data.publicUrl;

        uploadedImageUrl = newImageUrl;
      }

      const nextOrder = currentItem
        ? currentItem.display_order
        : items.reduce(
            (maximum, item) =>
              Math.max(maximum, item.display_order),
            0
          ) + 1;

      const payload = {
        headline: cleanHeadline,
        description: cleanDescription,
        image_url: newImageUrl,
        display_order: nextOrder,
      };

      let savedData: Capability;

      if (selectedId && !isCreating) {
        const { data, error: updateError } = await supabase
          .from("company_capabilities")
          .update(payload)
          .eq("id", selectedId)
          .select(
            "id, headline, description, image_url, display_order"
          )
          .single();

        if (updateError) throw updateError;

        savedData = data as Capability;
      } else {
        const { data, error: insertError } = await supabase
          .from("company_capabilities")
          .insert(payload)
          .select(
            "id, headline, description, image_url, display_order"
          )
          .single();

        if (insertError) throw insertError;

        savedData = data as Capability;
      }

      databaseSaved = true;

      let cleanupWarning: string | null = null;

      if (
        currentItem?.image_url &&
        currentItem.image_url !== newImageUrl
      ) {
        cleanupWarning = await removeUnusedImage(
          supabase,
          currentItem.image_url
        );
      }

      setItems((current) => {
        const exists = current.some(
          (item) => item.id === savedData.id
        );

        const next = exists
          ? current.map((item) =>
              item.id === savedData.id ? savedData : item
            )
          : [...current, savedData];

        return next.sort(
          (a, b) => a.display_order - b.display_order
        );
      });

      setSelectedId(savedData.id);
      setIsCreating(false);

      setHeadline(savedData.headline);
      setDescription(savedData.description);
      setImageUrl(savedData.image_url);

      setImageFile(null);
      setPreviewUrl(savedData.image_url);

      setNotice(
        cleanupWarning
          ? `Data berhasil disimpan. ${cleanupWarning}`
          : isCreating
            ? "Kapabilitas berhasil ditambahkan."
            : "Perubahan kapabilitas berhasil disimpan."
      );
    } catch (err) {
      if (uploadedImageUrl && !databaseSaved) {
        const warning = await removeUnusedImage(
          supabase,
          uploadedImageUrl
        );

        if (warning) console.warn(warning);
      }

      setError(
        getErrorMessage(
          err,
          "Gagal menyimpan kapabilitas."
        )
      );
    } finally {
      setSaving(false);
      submitLock.current = false;
    }
  };

  // REORDER ITEMS

  const reorderItems = (
    sourceId: string,
    targetId: string
  ) => {
    if (sourceId === targetId) return;

    setItems((current) => {
      const next = [...current];

      const sourceIndex = next.findIndex(
        (item) => item.id === sourceId
      );

      const targetIndex = next.findIndex(
        (item) => item.id === targetId
      );

      if (sourceIndex < 0 || targetIndex < 0) {
        return current;
      }

      const [moved] = next.splice(sourceIndex, 1);
      next.splice(targetIndex, 0, moved);

      return next.map((item, index) => ({
        ...item,
        display_order: index + 1,
      }));
    });

    setOrderDirty(true);
  };

  const moveItem = (
    index: number,
    direction: -1 | 1
  ) => {
    const targetIndex = index + direction;

    if (
      targetIndex < 0 ||
      targetIndex >= items.length
    ) {
      return;
    }

    reorderItems(
      items[index].id,
      items[targetIndex].id
    );
  };

  // SAVE ORDER

  const handleSaveOrder = async () => {
    if (savingOrder || !orderDirty) return;

    setSavingOrder(true);
    setError("");
    setNotice("");

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) throw authError;

      if (!user) {
        throw new Error("Sesi Admin tidak ditemukan.");
      }

      for (let index = 0; index < items.length; index++) {
        const { error: updateError } = await supabase
          .from("company_capabilities")
          .update({
            display_order: index + 1,
          })
          .eq("id", items[index].id)
          .select("id")
          .single();

        if (updateError) throw updateError;
      }

      setItems((current) =>
        current.map((item, index) => ({
          ...item,
          display_order: index + 1,
        }))
      );

      setOrderDirty(false);
      setNotice("Urutan kapabilitas berhasil disimpan.");
    } catch (err) {
      setError(
        getErrorMessage(
          err,
          "Gagal menyimpan urutan kapabilitas."
        )
      );

      await loadCapabilities();
    } finally {
      setSavingOrder(false);
    }
  };

  // DELETE CAPABILITY

  const handleDelete = async () => {
    if (!deleteTarget || deleting) return;

    setDeleting(true);
    setError("");
    setNotice("");

    const target = deleteTarget;

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) throw authError;

      if (!user) {
        throw new Error("Sesi Admin tidak ditemukan.");
      }

      const { error: deleteError } = await supabase
        .from("company_capabilities")
        .delete()
        .eq("id", target.id)
        .select("id")
        .single();

      if (deleteError) throw deleteError;

      const cleanupWarning = await removeUnusedImage(
        supabase,
        target.image_url
      );

      setItems((current) =>
        current.filter((item) => item.id !== target.id)
      );

      if (selectedId === target.id) {
        setSelectedId(null);
      }

      setDeleteTarget(null);
      setOrderDirty(true);

      setNotice(
        cleanupWarning
          ? `Kapabilitas berhasil dihapus. ${cleanupWarning}`
          : "Kapabilitas berhasil dihapus."
      );
    } catch (err) {
      setError(
        getErrorMessage(
          err,
          "Gagal menghapus kapabilitas."
        )
      );

      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  // RENDER

  return (
    <div className={dashboardStyles.dashboard}>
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
            <h1>Kapabilitas</h1>
            <p>
              Kelola kapabilitas dan tampilan Company Profile
              Bungkus Indonesia.
            </p>
          </div>

          <button
            type="button"
            onClick={handleCreate}
            className={dashboardStyles.primaryButton}
            disabled={saving}
          >
            <Plus size={18} />
            Tambah Kapabilitas
          </button>
        </div>
      </div>

      {notice && (
        <div className={styles.successMessage} role="status">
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

      {error && (
        <div
          className={dashboardStyles.errorBanner}
          role="alert"
        >
          {error}
        </div>
      )}

      <div className={styles.workspace}>
        {/* EDITOR */}

        <div
          ref={editorRef}
          className={styles.editorColumn}
        >
          <GlassCard
            interactive={false}
            className={styles.panel}
          >
            <div className={styles.panelHeader}>
              <div>
                <h2>
                  {isCreating
                    ? "Kapabilitas Baru"
                    : "Detail Kapabilitas"}
                </h2>

                <p>
                  Atur informasi yang akan ditampilkan
                  pada halaman Company Profile.
                </p>
              </div>
            </div>

            {loading ? (
              <div className={styles.loadingState}>
                <LoaderCircle
                  size={25}
                  className={dashboardStyles.spinner}
                />
                Memuat kapabilitas...
              </div>
            ) : loadFailed ? (
              <div className={styles.retryArea}>
                <p>Data belum dapat dimuat.</p>

                <button
                  type="button"
                  className={styles.outlineButton}
                  onClick={() => void loadCapabilities()}
                >
                  <RefreshCw size={15} />
                  Coba Lagi
                </button>
              </div>
            ) : hasForm ? (
              <form
                className={styles.form}
                onSubmit={(event) => void handleSave(event)}
              >
                <label className={styles.field}>
                  <span className={styles.label}>
                    Headline
                  </span>

                  <input
                    className={styles.input}
                    value={headline}
                    maxLength={MAX_HEADLINE}
                    onChange={(event) =>
                      setHeadline(event.target.value)
                    }
                    placeholder="Contoh: Packaging Design"
                    required
                    disabled={saving}
                  />

                  <small className={styles.counter}>
                    {headline.length} / {MAX_HEADLINE} karakter
                  </small>
                </label>

                <label className={styles.field}>
                  <span className={styles.label}>
                    Description
                  </span>

                  <textarea
                    className={styles.textarea}
                    value={description}
                    maxLength={MAX_DESCRIPTION}
                    rows={4}
                    onChange={(event) =>
                      setDescription(event.target.value)
                    }
                    placeholder="Tuliskan deskripsi kapabilitas..."
                    required
                    disabled={saving}
                  />

                  <small className={styles.counter}>
                    {description.length} / {MAX_DESCRIPTION} karakter
                  </small>
                </label>

                <div className={styles.field}>
                  <span className={styles.label}>
                    Gambar Kapabilitas
                  </span>

                  <div
                    className={styles.uploadArea}
                    onDragOver={(event) =>
                      event.preventDefault()
                    }
                    onDrop={handleDrop}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className={styles.fileInput}
                      onChange={handleFileChange}
                      disabled={saving}
                    />

                    {previewImage ? (
                      <div className={styles.imagePreview}>
                        <Image
                          src={previewImage}
                          alt="Preview gambar kapabilitas"
                          fill
                          unoptimized
                          sizes="(max-width: 768px) 100vw, 420px"
                        />
                      </div>
                    ) : (
                      <div className={styles.uploadPlaceholder}>
                        <ImagePlus size={32} />
                        <strong>Belum ada gambar</strong>
                        <span>
                          Pilih gambar atau tarik file ke area ini.
                        </span>
                      </div>
                    )}

                    <div className={styles.uploadActions}>
                      <button
                        type="button"
                        className={styles.outlineButton}
                        onClick={() =>
                          fileInputRef.current?.click()
                        }
                        disabled={saving}
                      >
                        <UploadCloud size={16} />
                        {previewImage
                          ? "Ganti Gambar"
                          : "Pilih Gambar"}
                      </button>

                      {imageFile && (
                        <span className={styles.fileName}>
                          {imageFile.name}
                        </span>
                      )}
                    </div>
                  </div>

                  <small className={styles.helperText}>
                    PNG, JPEG, atau WebP. Maksimal 20 MB.
                    Gambar akan dipotong sebelum diunggah.
                  </small>
                </div>

                <div className={styles.formActions}>
                  <div className={styles.formSecondaryActions}>
                    {!isCreating && selectedItem && (
                      <button
                        type="button"
                        className={styles.deleteEditorButton}
                        onClick={() =>
                          setDeleteTarget(selectedItem)
                        }
                        disabled={saving || deleting}
                      >
                        <Trash2 size={15} />
                        Hapus Kapabilitas
                      </button>
                    )}
                  </div>

                  <div className={styles.formPrimaryActions}>
                    {items.length > 0 && (
                      <button
                        type="button"
                        className={styles.cancelButton}
                        onClick={handleCancel}
                        disabled={saving}
                      >
                        Batal
                      </button>
                    )}

                    <button
                      type="submit"
                      className={dashboardStyles.primaryButton}
                      disabled={saving}
                    >
                      {saving ? (
                        <>
                          <LoaderCircle
                            size={17}
                            className={dashboardStyles.spinner}
                          />
                          Menyimpan...
                        </>
                      ) : (
                        <>
                          <Save size={17} />
                          Simpan Perubahan
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </form>
            ) : (
              <div className={styles.emptyEditor}>
                <Package size={30} />
                <strong>Pilih kapabilitas</strong>
                <p>
                  Pilih salah satu item pada daftar untuk
                  melihat dan mengedit detailnya.
                </p>
              </div>
            )}
          </GlassCard>
        </div>

        {/* PREVIEW + LIST */}

        <aside className={styles.previewColumn}>
          <div className={styles.previewSticky}>
            <GlassCard
              interactive={false}
              className={styles.panel}
            >
              <div className={styles.previewHeader}>
                <div>
                  <h2>Tampilan Website</h2>
                  <p>
                    Pratinjau perubahan sebelum disimpan.
                  </p>
                </div>
              </div>

              <div className={styles.previewWebsite}>
                <h3 className={styles.previewSectionTitle}>
                  KAPABILITAS KAMI
                </h3>

                <article className={styles.previewCard}>
                  <div className={styles.previewMedia}>
                    {previewImage ? (
                      <Image
                        src={previewImage}
                        alt={headline || "Preview kapabilitas"}
                        fill
                        unoptimized
                        sizes="(max-width: 768px) 100vw, 600px"
                      />
                    ) : (
                      <div className={styles.previewImageEmpty}>
                        <ImagePlus size={32} />
                        <span>Preview gambar</span>
                      </div>
                    )}
                  </div>

                  <div className={styles.previewContent}>
                    <h4>
                      {headline || "Headline Kapabilitas"}
                    </h4>

                    <p>
                      {description ||
                        "Deskripsi kapabilitas akan ditampilkan di sini."}
                    </p>
                  </div>
                </article>

                <p className={styles.previewNote}>
                  Preview mengikuti komposisi kartu Our
                  Capabilities pada Company Profile.
                </p>
              </div>
            </GlassCard>
          </div>

          {/* LIST KAPABILITAS */}

          <GlassCard
            interactive={false}
            className={styles.listPanel}
          >
            <div className={styles.listHeader}>
              <div>
                <h2>Daftar Kapabilitas</h2>
                <p>
                  {items.length} kapabilitas terdaftar.
                  Pilih item untuk mengedit atau atur urutannya.
                </p>
              </div>

              <button
                type="button"
                className={styles.outlineButton}
                onClick={() => void loadCapabilities()}
                disabled={loading || savingOrder}
              >
                <RefreshCw
                  size={15}
                  className={
                    loading ? dashboardStyles.spinner : undefined
                  }
                />
                Muat Ulang
              </button>
            </div>

            {loading ? (
              <div className={styles.loadingState}>
                <LoaderCircle
                  size={22}
                  className={dashboardStyles.spinner}
                />
                Memuat daftar kapabilitas...
              </div>
            ) : loadFailed ? (
              <div className={styles.emptyList}>
                Daftar belum dapat dimuat.
              </div>
            ) : items.length === 0 ? (
              <div className={styles.emptyList}>
                <Package size={26} />
                <strong>Belum ada kapabilitas.</strong>
                <span>
                  Gunakan tombol Tambah Kapabilitas untuk memulai.
                </span>
              </div>
            ) : (
              <div className={styles.list}>
                {items.map((item, index) => (
                  <div
                    key={item.id}
                    className={[
                      styles.listRow,
                      selectedId === item.id
                        ? styles.listRowActive
                        : "",
                      draggedId === item.id
                        ? styles.listRowDragging
                        : "",
                    ].join(" ")}
                    draggable
                    onDragStart={(event) => {
                      setDraggedId(item.id);
                      event.dataTransfer.effectAllowed = "move";
                    }}
                    onDragOver={(event) => event.preventDefault()}
                    onDrop={(event) => {
                      event.preventDefault();

                      if (draggedId) {
                        reorderItems(draggedId, item.id);
                      }

                      setDraggedId(null);
                    }}
                    onDragEnd={() => setDraggedId(null)}
                  >
                    <span
                      className={styles.dragHandle}
                      title="Tarik untuk mengatur urutan"
                    >
                      <GripVertical size={18} />
                    </span>

                    <div className={styles.listThumbnail}>
                      {item.image_url ? (
                        <Image
                          src={item.image_url}
                          alt={item.headline}
                          fill
                          unoptimized
                          sizes="76px"
                        />
                      ) : (
                        <ImagePlus size={20} />
                      )}
                    </div>

                    <span className={styles.orderNumber}>
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <button
                      type="button"
                      className={styles.selectRow}
                      onClick={() => selectItem(item)}
                      title={`Pilih ${item.headline}`}
                    >
                      <span className={styles.listText}>
                        <strong>{item.headline}</strong>
                        <small>{item.description}</small>
                      </span>
                    </button>

                    <div className={styles.rowActions}>
                      <button
                        type="button"
                        className={styles.editButton}
                        onClick={() => selectItem(item)}
                        title="Edit kapabilitas"
                        aria-label={`Edit ${item.headline}`}
                        disabled={saving || deleting}
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        type="button"
                        className={styles.deleteButton}
                        onClick={() => setDeleteTarget(item)}
                        title="Hapus kapabilitas"
                        aria-label={`Hapus ${item.headline}`}
                        disabled={deleting || saving}
                      >
                        <Trash2 size={16} />
                      </button>

                      <button
                        type="button"
                        className={styles.smallIconButton}
                        onClick={() => moveItem(index, -1)}
                        disabled={index === 0 || savingOrder}
                        title="Naikkan urutan"
                        aria-label="Naikkan urutan"
                      >
                        <ChevronUp size={16} />
                      </button>

                      <button
                        type="button"
                        className={styles.smallIconButton}
                        onClick={() => moveItem(index, 1)}
                        disabled={
                          index === items.length - 1 ||
                          savingOrder
                        }
                        title="Turunkan urutan"
                        aria-label="Turunkan urutan"
                      >
                        <ChevronDown size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className={styles.orderFooter}>
              <span>
                {orderDirty
                  ? "Urutan belum disimpan."
                  : "Urutan sudah tersimpan."}
              </span>

              <button
                type="button"
                className={styles.outlineButton}
                onClick={() => void handleSaveOrder()}
                disabled={!orderDirty || savingOrder}
              >
                {savingOrder ? (
                  <LoaderCircle
                    size={15}
                    className={dashboardStyles.spinner}
                  />
                ) : (
                  <Save size={15} />
                )}
                Simpan Urutan
              </button>
            </div>
          </GlassCard>
        </aside>
      </div>

      {/* IMAGE CROP MODAL */}

      {isCropOpen && cropImageSrc && (
        <div
          className={styles.cropOverlay}
          role="presentation"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              !cropSaving
            ) {
              handleCancelCrop();
            }
          }}
        >
          <section
            className={styles.cropDialog}
            role="dialog"
            aria-modal="true"
            aria-labelledby="crop-title"
          >
            <div className={styles.cropHeader}>
              <div>
                <h2 id="crop-title">Atur Gambar</h2>
                <p>
                  Cubit untuk memperbesar atau memperkecil.
                  Geser gambar untuk mengatur posisinya.
                </p>
              </div>

              <button
                type="button"
                className={styles.cropClose}
                onClick={handleCancelCrop}
                disabled={cropSaving}
                aria-label="Tutup crop editor"
              >
                <X size={19} />
              </button>
            </div>

            <div className={styles.cropViewport}>
              <Cropper
                image={cropImageSrc}
                crop={crop}
                zoom={zoom}
                minZoom={1}
                maxZoom={3}
                aspect={CROP_ASPECT}
                cropShape="rect"
                showGrid={false}
                restrictPosition
                zoomWithScroll={true}
                objectFit="contain"
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={handleCropComplete}
              />
            </div>

            <div className={styles.cropFooter}>
              <div className={styles.cropInfo}>
                <span className={styles.cropRatio}>4 : 3</span>
                <span>
                  Geser dan cubit gambar untuk menyesuaikan crop.
                </span>
              </div>

              <div className={styles.cropActions}>
                <button
                  type="button"
                  className={styles.cancelButton}
                  onClick={handleCancelCrop}
                  disabled={cropSaving}
                >
                  Batal
                </button>

                <button
                  type="button"
                  className={styles.applyCropButton}
                  onClick={() => void handleApplyCrop()}
                  disabled={
                    cropSaving || !croppedAreaPixels
                  }
                >
                  {cropSaving ? (
                    <>
                      <LoaderCircle
                        size={16}
                        className={styles.spinIcon}
                      />
                      Memproses...
                    </>
                  ) : (
                    <>
                      <Check size={16} />
                      Gunakan Gambar
                    </>
                  )}
                </button>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* DELETE CONFIRMATION */}

      <dialog
        ref={dialogRef}
        className={styles.deleteDialog}
        aria-labelledby="delete-title"
        onCancel={(event) => {
          event.preventDefault();

          if (!deleting) setDeleteTarget(null);
        }}
      >
        {deleteTarget && (
          <div className={styles.dialogContent}>
            <div className={styles.dangerIcon}>
              <Trash2 size={23} />
            </div>

            <h2 id="delete-title">
              Hapus Kapabilitas?
            </h2>

            <p>
              Kamu akan menghapus{" "}
              <strong>{deleteTarget.headline}</strong>.
              Tindakan ini tidak dapat dibatalkan.
            </p>

            <div className={styles.dialogActions}>
              <button
                type="button"
                className={styles.cancelButton}
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
              >
                Batal
              </button>

              <button
                type="button"
                className={styles.confirmDeleteButton}
                onClick={() => void handleDelete()}
                disabled={deleting}
              >
                {deleting ? (
                  <LoaderCircle
                    size={16}
                    className={dashboardStyles.spinner}
                  />
                ) : (
                  <Trash2 size={16} />
                )}
                Hapus
              </button>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
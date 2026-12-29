"use client";

import {
  useEffect,
  useRef,
  useState,
  useCallback,
} from "react";

import Cropper, {
  type Area,
} from "react-easy-crop";

import {
  Crop,
  X,
  RotateCcw,
  RotateCw,
  ZoomIn,
  ZoomOut,
  Check,
  LoaderCircle,
  Image as ImageIcon,
} from "lucide-react";

import styles from "./ImageCropper.module.css";

// =============================================
// IMAGE CROPPER TYPES
// =============================================

interface ImageCropperProps {
  source: File | string;
  productTitle: string;
  onClose: () => void;
  onApply: (file: File) => void;
}

interface LoadedImage {
  url: string;
  image: HTMLImageElement;
}

const MAX_FILE_SIZE = 20 * 1024 * 1024;

const MAX_OUTPUT_SIZE = 2000;

const DEFAULT_QUALITY = 0.92;

// =============================================
// DRAW CROPPED IMAGE
// =============================================

function drawCroppedImage(
  canvas: HTMLCanvasElement,
  image: HTMLImageElement,
  area: Area,
  rotation: number,
  maxSize: number
) {
  if (
    area.width <= 0 ||
    area.height <= 0
  ) {
    throw new Error(
      "Area crop tidak valid."
    );
  }

  const radians =
    (rotation * Math.PI) / 180;

  const width = image.naturalWidth;
  const height = image.naturalHeight;

  const rotatedWidth =
    Math.abs(Math.cos(radians) * width) +
    Math.abs(Math.sin(radians) * height);

  const rotatedHeight =
    Math.abs(Math.sin(radians) * width) +
    Math.abs(Math.cos(radians) * height);

  const scale = Math.min(
    1,
    maxSize / Math.max(
      area.width,
      area.height
    )
  );

  canvas.width = Math.max(
    1,
    Math.round(area.width * scale)
  );

  canvas.height = Math.max(
    1,
    Math.round(area.height * scale)
  );

  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error(
      "Browser tidak mendukung pemrosesan gambar."
    );
  }

  // Preserve transparent backgrounds.

  context.clearRect(
    0,
    0,
    canvas.width,
    canvas.height
  );

  context.imageSmoothingEnabled = true;

  context.imageSmoothingQuality = "high";

  context.scale(
    canvas.width / area.width,
    canvas.height / area.height
  );

  context.translate(
    rotatedWidth / 2 - area.x,
    rotatedHeight / 2 - area.y
  );

  context.rotate(radians);

  context.drawImage(
    image,
    -width / 2,
    -height / 2
  );
}

// =============================================
// CANVAS TO BLOB
// =============================================

function canvasToBlob(
  canvas: HTMLCanvasElement,
  type: string,
  quality?: number
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob(
      resolve,
      type,
      quality
    );
  });
}

// =============================================
// IMAGE CROPPER COMPONENT
// =============================================

export default function ImageCropper({
  source,
  productTitle,
  onClose,
  onApply,
}: ImageCropperProps) {

  const dialogRef =
    useRef<HTMLDialogElement>(null);

  const showcasePreviewRef =
    useRef<HTMLCanvasElement>(null);

  const heroPreviewRef =
    useRef<HTMLCanvasElement>(null);

  const [loadedImage, setLoadedImage] =
    useState<LoadedImage | null>(null);

  const [crop, setCrop] =
    useState({
      x: 0,
      y: 0,
    });

  const [zoom, setZoom] =
    useState(1);

  const [rotation, setRotation] =
    useState(0);

 const [aspect, setAspect] =
  useState(1);

const [aspectMode, setAspectMode] =
  useState("Asli");

  const [croppedArea, setCroppedArea] =
    useState<Area | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [processing, setProcessing] =
    useState(false);

  const [error, setError] =
    useState("");

  // ===========================================
  // OPEN NATIVE DIALOG
  // ===========================================

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    if (!dialog.open) {
      dialog.showModal();
    }

    return () => {
      if (dialog.open) {
        dialog.close();
      }
    };
  }, []);

  // ===========================================
  // LOAD LOCAL OR EXISTING PRODUCT IMAGE
  // ===========================================

  useEffect(() => {
    let cancelled = false;

    let objectUrl: string | null = null;

    const controller =
      new AbortController();

    const loadImage = async () => {
      setLoading(true);
      setError("");
      setLoadedImage(null);
      setCroppedArea(null);

      try {
        let blob: Blob;

        if (typeof source === "string") {

          // Load existing Supabase image.

          const response = await fetch(
            source,
            {
              signal: controller.signal,
            }
          );

          if (!response.ok) {
            throw new Error(
              "Foto lama gagal dimuat. Coba pilih ulang foto dari perangkat."
            );
          }

          blob = await response.blob();

        } else {
          blob = source;
        }

        if (cancelled) return;

        if (
          !["image/jpeg", "image/png", "image/webp"]
            .includes(blob.type)
        ) {
          throw new Error(
            "Format gambar tidak didukung."
          );
        }

        if (blob.size > MAX_FILE_SIZE) {
          throw new Error(
            "Ukuran gambar maksimal 20 MB."
          );
        }

        objectUrl =
          URL.createObjectURL(blob);

        const image =
          new window.Image();

        image.src = objectUrl;

await image.decode();

if (cancelled) return;

// Use the original image aspect ratio.

const originalAspect =
  image.naturalWidth /
  image.naturalHeight;

setAspect(originalAspect);

setAspectMode("Asli");

setZoom(1);

setRotation(0);

setCrop({
  x: 0,
  y: 0,
});

setLoadedImage({
  url: objectUrl,
  image,
});

      } catch (err) {
        if (cancelled) return;

        setError(
          err instanceof Error
            ? err.message
            : "Gambar gagal dimuat."
        );

      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void loadImage();

    return () => {
      cancelled = true;

      controller.abort();

      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [source]);

  // ===========================================
  // LIVE CROP AREA
  // ===========================================

  const handleCropAreaChange =
    useCallback(
      (
        _percentageArea: Area,
        pixelArea: Area
      ) => {
        setCroppedArea(pixelArea);
      },
      []
    );

  // ===========================================
  // LIVE PREVIEW RENDER
  // ===========================================

  useEffect(() => {
    if (
      !loadedImage ||
      !croppedArea ||
      croppedArea.width <= 0 ||
      croppedArea.height <= 0
    ) {
      return;
    }

    const showcaseCanvas =
      showcasePreviewRef.current;

    const heroCanvas =
      heroPreviewRef.current;

    try {
      if (showcaseCanvas) {
        drawCroppedImage(
          showcaseCanvas,
          loadedImage.image,
          croppedArea,
          rotation,
          400
        );
      }

      if (heroCanvas) {
        drawCroppedImage(
          heroCanvas,
          loadedImage.image,
          croppedArea,
          rotation,
          400
        );
      }

    } catch (err) {
      console.error(
        "Crop preview failed:",
        err
      );
    }

  }, [
    croppedArea,
    loadedImage,
    rotation,
  ]);

  // ===========================================
  // ASPECT RATIO
  // ===========================================

  const changeAspect = (
    mode: string,
    ratio: number
  ) => {
    setAspectMode(mode);
    setAspect(ratio);

    setCrop({
      x: 0,
      y: 0,
    });

    setZoom(1);
  };

  const useOriginalAspect = () => {
    if (!loadedImage) return;

    const isSideways =
      Math.abs(rotation % 180) === 90;

    const ratio = isSideways
      ? loadedImage.image.naturalHeight /
        loadedImage.image.naturalWidth

      : loadedImage.image.naturalWidth /
        loadedImage.image.naturalHeight;

    changeAspect("Asli", ratio);
  };

  // ===========================================
  // ROTATE IMAGE
  // ===========================================

  const rotateImage = (
    direction: number
  ) => {
    const nextRotation =
      (
        rotation +
        direction +
        360
      ) % 360;

    if (
      aspectMode === "Asli" &&
      loadedImage
    ) {
      const isSideways =
        nextRotation % 180 !== 0;

      setAspect(
        isSideways
          ? loadedImage.image.naturalHeight /
            loadedImage.image.naturalWidth

          : loadedImage.image.naturalWidth /
            loadedImage.image.naturalHeight
      );
    }

    setRotation(nextRotation);

    setCrop({
      x: 0,
      y: 0,
    });

    setZoom(1);
  };

  // ===========================================
  // RESET CROP
  // ===========================================

  const resetCrop = () => {
  if (!loadedImage) return;

  const originalAspect =
    loadedImage.image.naturalWidth /
    loadedImage.image.naturalHeight;

  setZoom(1);

  setRotation(0);

  setAspect(originalAspect);

  setAspectMode("Asli");

  setCrop({
    x: 0,
    y: 0,
  });

  setError("");
};

  // ===========================================
  // APPLY CROP AND COMPRESS IMAGE
  // ===========================================

  const applyCrop = async () => {
    if (
      !loadedImage ||
      !croppedArea ||
      processing
    ) {
      return;
    }

    setProcessing(true);
    setError("");

    try {
      const canvas =
        document.createElement("canvas");

      drawCroppedImage(
        canvas,
        loadedImage.image,
        croppedArea,
        rotation,
        MAX_OUTPUT_SIZE
      );

      let blob = await canvasToBlob(
        canvas,
        "image/webp",
        DEFAULT_QUALITY
      );

      // Fallback for browsers that
      // do not support WebP encoding.

      if (!blob) {
        blob = await canvasToBlob(
          canvas,
          "image/png"
        );
      }

      if (!blob) {
        throw new Error(
          "Gagal menghasilkan gambar."
        );
      }

      // Additional compression if needed.

      if (
        blob.size > MAX_FILE_SIZE &&
        blob.type === "image/webp"
      ) {
        blob = await canvasToBlob(
          canvas,
          "image/webp",
          0.75
        );
      }

      if (
        !blob ||
        blob.size > MAX_FILE_SIZE
      ) {
        throw new Error(
          "Hasil gambar masih melebihi 20 MB."
        );
      }

      const extension =
        blob.type === "image/webp"
          ? "webp"
          : "png";

      const safeTitle =
        productTitle
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "") ||
        "produk";

      const file = new File(
        [blob],
        `${safeTitle}-crop.${extension}`,
        {
          type: blob.type,
          lastModified: Date.now(),
        }
      );

      onApply(file);

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Gagal menerapkan crop."
      );

    } finally {
      setProcessing(false);
    }
  };

  // ===========================================
  // CROPPER RENDER
  // ===========================================

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby="image-cropper-title"

      onCancel={(event) => {
        event.preventDefault();

        if (!processing) {
          onClose();
        }
      }}
    >

      {/* HEADER */}

      <div className={styles.header}>

        <div className={styles.headerContent}>

          <div className={styles.headerIcon}>
            <Crop size={23} />
          </div>

          <div>
            <h2 id="image-cropper-title">
              Sesuaikan Foto Produk
            </h2>

            <p>
              Atur tampilan foto sebelum disimpan.
            </p>
          </div>

        </div>

        <button
          type="button"
          className={styles.closeButton}
          onClick={onClose}
          disabled={processing}
          aria-label="Tutup editor foto"
        >
          <X size={21} />
        </button>

      </div>

      {/* ERROR STATE */}

      {error && (
        <div
          className={styles.error}
          role="alert"
        >
          {error}
        </div>
      )}

      {/* MAIN EDITOR */}

      <div className={styles.editorGrid}>

        <div className={styles.editorSection}>

          <h3>Crop Gambar</h3>

          <div className={styles.cropStage}>

            {loading ? (

              <div className={styles.emptyState}>
                <LoaderCircle
                  size={30}
                  className={styles.spinner}
                />

                <span>Memuat gambar...</span>
              </div>

            ) : loadedImage ? (

            <Cropper
  image={loadedImage.url}
  crop={crop}
  zoom={zoom}
  rotation={rotation}
  aspect={aspect}

  objectFit="contain"

  minZoom={1}
  maxZoom={5}

  showGrid
  restrictPosition

  cropShape="rect"

  onCropChange={setCrop}
  onZoomChange={setZoom}

  onCropAreaChange={
    handleCropAreaChange
  }

  onCropComplete={
    handleCropAreaChange
  }
/>

            ) : (

              <div className={styles.emptyState}>
                <ImageIcon size={35} />

                <span>Gambar tidak tersedia</span>
              </div>

            )}

          </div>

          {/* ASPECT RATIO BUTTONS */}

          <div className={styles.controls}>

            <span className={styles.controlLabel}>
              Rasio Gambar
            </span>

            <div className={styles.aspectButtons}>

              {[
                { label: "1:1", ratio: 1 },
                { label: "4:5", ratio: 4 / 5 },
                { label: "4:3", ratio: 4 / 3 },
                { label: "16:9", ratio: 16 / 9 },
              ].map((item) => (

                <button
                  key={item.label}
                  type="button"

                  data-active={
                    aspectMode === item.label
                  }

                  disabled={
                    loading ||
                    processing ||
                    !loadedImage
                  }

                  onClick={() =>
                    changeAspect(
                      item.label,
                      item.ratio
                    )
                  }
                >
                  {item.label}
                </button>

              ))}

              <button
                type="button"
                data-active={aspectMode === "Asli"}
                disabled={
                  loading ||
                  processing ||
                  !loadedImage
                }
                onClick={useOriginalAspect}
              >
                Asli
              </button>

              <button
                type="button"
                data-active={aspectMode === "Bebas"}
                disabled={
                  loading ||
                  processing ||
                  !loadedImage
                }
                onClick={() =>
                  changeAspect(
                    "Bebas",
                    Math.min(3, Math.max(0.33, aspect))
                  )
                }
              >
                Bebas
              </button>

            </div>

            {aspectMode === "Bebas" && (

              <label className={styles.sliderLabel}>

                Sesuaikan rasio

                <input
                  type="range"
                  min={0.33}
                  max={3}
                  step={0.01}
                  value={aspect}
                  disabled={processing}

                  onChange={(event) => {
                    setAspect(
                      Number(event.target.value)
                    );

                    setCrop({
                      x: 0,
                      y: 0,
                    });
                  }}
                />

                <span>
                  {aspect.toFixed(2)} : 1
                </span>

              </label>

            )}

            {/* ZOOM */}

            <div className={styles.sliderGroup}>

              <label
                htmlFor="product-image-zoom"
                className={styles.controlLabel}
              >
                Zoom Gambar
              </label>

              <div className={styles.sliderRow}>

                <ZoomOut size={18} />

                <input
                  id="product-image-zoom"
                  type="range"
                  min={1}
                  max={5}
                  step={0.01}
                  value={zoom}

                  disabled={
                    processing ||
                    !loadedImage
                  }

                  onChange={(event) =>
                    setZoom(
                      Number(event.target.value)
                    )
                  }
                />

                <ZoomIn size={18} />

                <span className={styles.zoomValue}>
                  {zoom.toFixed(1)}x
                </span>

              </div>

            </div>

            {/* ROTATION AND RESET */}

            <div className={styles.toolRow}>

              <button
                type="button"
                className={styles.toolButton}
                onClick={() => rotateImage(-90)}
                disabled={
                  processing ||
                  !loadedImage
                }
              >
                <RotateCcw size={17} />
                Putar Kiri
              </button>

              <button
                type="button"
                className={styles.toolButton}
                onClick={() => rotateImage(90)}
                disabled={
                  processing ||
                  !loadedImage
                }
              >
                <RotateCw size={17} />
                Putar Kanan
              </button>

              <button
                type="button"
                className={styles.toolButton}
                onClick={resetCrop}
                disabled={
                  processing ||
                  !loadedImage
                }
              >
                Reset
              </button>

            </div>

          </div>

        </div>

        {/* =================================== */}
        {/* LIVE COMPANY PROFILE PREVIEW */}
        {/* =================================== */}

        <aside className={styles.previewSection}>

          <h3>Preview Company Profile</h3>

          <p className={styles.previewDescription}>
            Simulasi tampilan hasil crop pada website.
          </p>

          {/* PRODUCT SHOWCASE PREVIEW */}

          <div className={styles.previewBlock}>

            <span className={styles.previewLabel}>
              Product Showcase
            </span>

            <div className={styles.showcaseCard}>

              <div className={styles.showcaseMedia}>

                <canvas
                  ref={showcasePreviewRef}
                  role="img"
                  aria-label="Preview Product Showcase"
                  className={styles.previewCanvas}
                />

              </div>

              <div className={styles.showcaseContent}>
                <strong>
                  {productTitle || "Nama Produk"}
                </strong>
                <span>Produk Bungkus Indonesia</span>
              </div>

            </div>

          </div>

          {/* HERO SECTION PREVIEW */}

          <div className={styles.previewBlock}>

            <span className={styles.previewLabel}>
              Hero Section
            </span>

            <div className={styles.heroPreview}>

              <canvas
                ref={heroPreviewRef}
                role="img"
                aria-label="Preview foto Hero Section"
                className={styles.heroCanvas}
              />

            </div>

          </div>

          {croppedArea && (

            <div className={styles.imageInformation}>
              <span>Area Crop</span>

              <strong>
                {Math.round(croppedArea.width)}
                {" × "}
                {Math.round(croppedArea.height)}
                {" px"}
              </strong>
            </div>

          )}

        </aside>

      </div>

      {/* FOOTER ACTIONS */}

      <div className={styles.footer}>

        <p className={styles.footerNote}>
          Foto baru akan disimpan ketika
          formulir produk disimpan.
        </p>

        <div className={styles.footerActions}>

          <button
            type="button"
            className={styles.cancelButton}
            onClick={onClose}
            disabled={processing}
          >
            Batal
          </button>

          <button
            type="button"
            className={styles.applyButton}
            onClick={() => void applyCrop()}

            disabled={
              loading ||
              processing ||
              !loadedImage ||
              !croppedArea
            }
          >

            {processing ? (

              <LoaderCircle
                size={19}
                className={styles.spinner}
              />

            ) : (

              <Check size={19} />

            )}

            {processing
              ? "Memproses..."
              : "Terapkan Crop"}

          </button>

        </div>

      </div>

    </dialog>
  );
}
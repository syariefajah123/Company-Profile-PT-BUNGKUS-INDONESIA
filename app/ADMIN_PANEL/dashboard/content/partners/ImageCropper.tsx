"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";

import { createPortal } from "react-dom";

import Cropper, { type Area } from "react-easy-crop";

import {
  Crop,
  X,
  Check,
  RotateCcw,
  RotateCw,
  RefreshCw,
  ZoomIn,
  ZoomOut,
  LoaderCircle,
} from "lucide-react";

import styles from "./ImageCropper.module.css";

// ============================================
// CONFIGURATION
// ============================================

const MIN_ZOOM = 1;
const MAX_ZOOM = 3;

const OUTPUT_SIZE = 1200;
const PREVIEW_SIZE = 480;

// ============================================
// TYPES
// ============================================

interface ImageCropperProps {
  source: File | string;
  partnerName?: string;
  onClose: () => void;
  onApply: (file: File) => void;
}

// ============================================
// DRAW CROPPED IMAGE
// Digunakan oleh preview dan hasil akhir.
// ============================================

function drawCroppedImage(
  canvas: HTMLCanvasElement,
  image: HTMLImageElement,
  area: Area,
  rotation: number,
  size: number
) {
  if (area.width <= 0 || area.height <= 0) {
    throw new Error("Area crop tidak valid.");
  }

  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error("Gagal menyiapkan canvas.");
  }

  canvas.width = size;
  canvas.height = size;

  const radians = (rotation * Math.PI) / 180;

  const imageWidth = image.naturalWidth;
  const imageHeight = image.naturalHeight;

  const rotatedWidth =
    Math.abs(Math.cos(radians) * imageWidth) +
    Math.abs(Math.sin(radians) * imageHeight);

  const rotatedHeight =
    Math.abs(Math.sin(radians) * imageWidth) +
    Math.abs(Math.cos(radians) * imageHeight);

  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";

  context.clearRect(0, 0, size, size);

  context.save();

  context.scale(
    size / area.width,
    size / area.height
  );

  context.translate(
    rotatedWidth / 2 - area.x,
    rotatedHeight / 2 - area.y
  );

  context.rotate(radians);

  context.drawImage(
    image,
    -imageWidth / 2,
    -imageHeight / 2
  );

  context.restore();
}

// ============================================
// MAIN COMPONENT
// ============================================

export default function ImageCropper({
  source,
  partnerName,
  onClose,
  onApply,
}: ImageCropperProps) {
  const titleId = useId();

  const dialogRef = useRef<HTMLDialogElement>(null);

  const imageRef = useRef<HTMLImageElement | null>(null);

  const previewRef = useRef<HTMLCanvasElement>(null);

  const applyLock = useRef(false);

  const [mounted, setMounted] = useState(false);

  const [imageSrc, setImageSrc] = useState("");

  const [crop, setCrop] = useState({
    x: 0,
    y: 0,
  });

  const [zoom, setZoom] = useState(1);

  const [rotation, setRotation] = useState(0);

  const [cropArea, setCropArea] =
    useState<Area | null>(null);

  const [loading, setLoading] = useState(true);

  const [applying, setApplying] = useState(false);

  const [error, setError] = useState("");

  // ==========================================
  // ENABLE PORTAL
  // ==========================================

  useEffect(() => {
    setMounted(true);
  }, []);

  // ==========================================
  // OPEN CENTERED MODAL
  // ==========================================

  useEffect(() => {
    if (!mounted) return;

    const dialog = dialogRef.current;

    if (!dialog) return;

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow = "hidden";

    if (!dialog.open) {
      dialog.showModal();
    }

    return () => {
      document.body.style.overflow =
        previousOverflow;

      if (dialog.open) {
        dialog.close();
      }
    };
  }, [mounted]);

  // ==========================================
  // LOAD IMAGE
  // ==========================================

  useEffect(() => {
    let cancelled = false;

    setLoading(true);
    setError("");
    setImageSrc("");
    setCropArea(null);

    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setRotation(0);

    const isFile = source instanceof File;

    const url = isFile
      ? URL.createObjectURL(source)
      : source;

    const image = new window.Image();

    if (/^https?:\/\//i.test(url)) {
      image.crossOrigin = "anonymous";
    }

    image.onload = () => {
      if (cancelled) return;

      imageRef.current = image;

      setImageSrc(url);

      setLoading(false);
    };

    image.onerror = () => {
      if (cancelled) return;

      setError(
        "Gambar tidak dapat dimuat. Silakan pilih gambar kembali."
      );

      setLoading(false);
    };

    image.src = url;

    return () => {
      cancelled = true;

      image.onload = null;
      image.onerror = null;

      imageRef.current = null;

      if (isFile) {
        URL.revokeObjectURL(url);
      }
    };
  }, [source]);

  // ==========================================
  // UPDATE CROP AREA
  // ==========================================

  const handleCropAreaChange = useCallback(
    (_area: Area, areaPixels: Area) => {
      setCropArea((previous) => {
        if (
          previous &&
          previous.x === areaPixels.x &&
          previous.y === areaPixels.y &&
          previous.width === areaPixels.width &&
          previous.height === areaPixels.height
        ) {
          return previous;
        }

        return areaPixels;
      });
    },
    []
  );

  // ==========================================
  // LIVE PREVIEW
  // ==========================================

  useEffect(() => {
    const canvas = previewRef.current;

    const image = imageRef.current;

    if (!canvas || !image || !cropArea) {
      return;
    }

    try {
      drawCroppedImage(
        canvas,
        image,
        cropArea,
        rotation,
        PREVIEW_SIZE
      );
    } catch {
      setError("Preview gambar gagal ditampilkan.");
    }
  }, [cropArea, rotation, imageSrc, mounted]);

  // ==========================================
  // ZOOM
  // ==========================================

  const changeZoom = (value: number) => {
    setZoom(
      Math.min(
        MAX_ZOOM,
        Math.max(MIN_ZOOM, value)
      )
    );
  };

  // ==========================================
  // ROTATE IMAGE
  // ==========================================

  const rotateLeft = () => {
    setRotation((previous) =>
      (previous - 90 + 360) % 360
    );
  };

  const rotateRight = () => {
    setRotation((previous) =>
      (previous + 90) % 360
    );
  };

  // ==========================================
  // RESET IMAGE
  // ==========================================

  const handleReset = () => {
    setCrop({
      x: 0,
      y: 0,
    });

    setZoom(1);
    setRotation(0);
    setError("");
  };

  // ==========================================
  // APPLY CROP
  // ==========================================

  const handleApply = async () => {
    if (
      applyLock.current ||
      !cropArea ||
      !imageRef.current
    ) {
      return;
    }

    applyLock.current = true;

    setApplying(true);
    setError("");

    try {
      const canvas = document.createElement("canvas");

      const outputSize = Math.max(
        1,
        Math.min(
          OUTPUT_SIZE,
          Math.round(
            Math.min(
              cropArea.width,
              cropArea.height
            )
          )
        )
      );

      drawCroppedImage(
        canvas,
        imageRef.current,
        cropArea,
        rotation,
        outputSize
      );

      const blob = await new Promise<Blob>(
        (resolve, reject) => {
          canvas.toBlob(
            (result) => {
              if (!result) {
                reject(
                  new Error("Gagal menghasilkan gambar.")
                );

                return;
              }

              resolve(result);
            },
            "image/png"
          );
        }
      );

      const file = new File(
        [blob],
        "partner-logo.png",
        {
          type: "image/png",
          lastModified: Date.now(),
        }
      );

      onApply(file);
    } catch (err) {
      console.error("Partner crop error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Gagal menerapkan crop gambar."
      );
    } finally {
      setApplying(false);

      applyLock.current = false;
    }
  };

  // ==========================================
  // RENDER
  // ==========================================

  if (!mounted) return null;

  const controlsDisabled =
    loading || applying || !imageSrc;

  return createPortal(
    <dialog
      ref={dialogRef}
      className={styles.modal}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();

        if (!applying) {
          onClose();
        }
      }}
    >
      {/* HEADER */}

      <header className={styles.header}>
        <div className={styles.headerContent}>
          <div className={styles.headerIcon}>
            <Crop size={25} />
          </div>

          <div>
            <h2 id={titleId}>
              Sesuaikan Logo Partner
            </h2>

            <p>
              Atur posisi logo untuk Company Profile.
            </p>
          </div>
        </div>

        <button
          type="button"
          className={styles.closeButton}
          onClick={onClose}
          disabled={applying}
          aria-label="Tutup cropper"
        >
          <X size={23} />
        </button>
      </header>

      {/* CONTENT */}

      <div className={styles.content}>
        {/* LEFT COLUMN */}

        <div className={styles.cropSection}>
          <div className={styles.sectionHeading}>
            <h3>Area Crop</h3>

            <span className={styles.ratioBadge}>
              1:1
            </span>
          </div>

          {/* CROP AREA */}

          <div className={styles.cropArea}>
            {loading ? (
              <div className={styles.loadingState}>
                <LoaderCircle
                  size={28}
                  className={styles.spinner}
                />

                <span>Memuat gambar...</span>
              </div>
            ) : imageSrc ? (
              <Cropper
                image={imageSrc}
                crop={crop}
                zoom={zoom}
                rotation={rotation}
                aspect={1}
                minZoom={MIN_ZOOM}
                maxZoom={MAX_ZOOM}
                showGrid
                restrictPosition
                onCropChange={setCrop}
                onZoomChange={changeZoom}
                onCropAreaChange={
                  handleCropAreaChange
                }
                onCropComplete={
                  handleCropAreaChange
                }
                style={{
                  containerStyle: {
                    background: "transparent",
                  },
                  cropAreaStyle: {
                    border: "2px solid #ffffff",
                    color: "rgba(8, 28, 48, 0.45)",
                  },
                }}
              />
            ) : (
              <div className={styles.loadingState}>
                Gambar tidak tersedia.
              </div>
            )}
          </div>

          {/* IMAGE CONTROLS */}

          <div className={styles.controls}>
            <div className={styles.zoomHeader}>
              <label htmlFor={`${titleId}-zoom`}>
                Zoom Gambar
              </label>

              <strong>
                {zoom.toFixed(1)}x
              </strong>
            </div>

            <div className={styles.zoomControls}>
              <button
                type="button"
                className={styles.zoomButton}
                onClick={() =>
                  changeZoom(zoom - 0.1)
                }
                disabled={
                  controlsDisabled ||
                  zoom <= MIN_ZOOM
                }
                aria-label="Perkecil gambar"
              >
                <ZoomOut size={19} />
              </button>

              <input
                id={`${titleId}-zoom`}
                type="range"
                min={MIN_ZOOM}
                max={MAX_ZOOM}
                step={0.01}
                value={zoom}
                onChange={(event) =>
                  changeZoom(
                    Number(event.target.value)
                  )
                }
                disabled={controlsDisabled}
                className={styles.zoomSlider}
              />

              <button
                type="button"
                className={styles.zoomButton}
                onClick={() =>
                  changeZoom(zoom + 0.1)
                }
                disabled={
                  controlsDisabled ||
                  zoom >= MAX_ZOOM
                }
                aria-label="Perbesar gambar"
              >
                <ZoomIn size={19} />
              </button>
            </div>

            {/* ROTATE AND RESET */}

            <div className={styles.controlActions}>
              <button
                type="button"
                className={styles.controlButton}
                onClick={rotateLeft}
                disabled={controlsDisabled}
              >
                <RotateCcw size={17} />

                Putar kiri
              </button>

              <button
                type="button"
                className={styles.controlButton}
                onClick={rotateRight}
                disabled={controlsDisabled}
              >
                <RotateCw size={17} />

                Putar kanan
              </button>

              <button
                type="button"
                className={styles.controlButton}
                onClick={handleReset}
                disabled={controlsDisabled}
              >
                <RefreshCw size={17} />

                Reset
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN - LIVE PREVIEW */}

        <aside className={styles.previewSection}>
          <h3>Preview Logo</h3>

          <div className={styles.previewFrame}>
            <canvas
              ref={previewRef}
              width={PREVIEW_SIZE}
              height={PREVIEW_SIZE}
              className={styles.previewCanvas}
              aria-label="Hasil crop logo partner"
              role="img"
            />
          </div>

          {partnerName?.trim() && (
            <strong className={styles.partnerName}>
              {partnerName.trim()}
            </strong>
          )}

          <span className={styles.previewRatio}>
            Rasio tampilan 1:1
          </span>
        </aside>
      </div>

      {/* ERROR MESSAGE */}

      {error && (
        <div
          className={styles.errorMessage}
          role="alert"
        >
          {error}
        </div>
      )}

      {/* FOOTER */}

      <footer className={styles.footer}>
        <button
          type="button"
          className={styles.cancelButton}
          onClick={onClose}
          disabled={applying}
        >
          Batal
        </button>

        <button
          type="button"
          className={styles.applyButton}
          onClick={() => void handleApply()}
          disabled={
            applying ||
            loading ||
            !cropArea ||
            !imageSrc
          }
        >
          {applying ? (
            <LoaderCircle
              size={18}
              className={styles.spinner}
            />
          ) : (
            <Check size={18} />
          )}

          {applying
            ? "Memproses..."
            : "Terapkan Crop"}
        </button>
      </footer>
    </dialog>,

    document.body
  );
}
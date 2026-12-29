
"use client";

import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";

import {
  X,
  Crop,
  ZoomIn,
  RefreshCw,
} from "lucide-react";

import styles from "./ImageCropper.module.css";

// ============================================
// CONSTANTS
// ============================================

const VIEW_SIZE = 320;
const OUTPUT_SIZE = 512;

interface ImageCropperProps {
  imageSrc: string;
  onCancel: () => void;
  onCrop: (file: File) => void;
}

interface NaturalSize {
  width: number;
  height: number;
}

interface Position {
  x: number;
  y: number;
}

interface DragState {
  active: boolean;
  startX: number;
  startY: number;
  originX: number;
  originY: number;
}

// ============================================
// COMPONENT
// ============================================

export default function ImageCropper({
  imageSrc,
  onCancel,
  onCrop,
}: ImageCropperProps) {

  const imageRef = useRef<HTMLImageElement>(null);
  const dragRef = useRef<DragState>({
    active: false,
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
  });

  const [naturalSize, setNaturalSize] =
    useState<NaturalSize | null>(null);

  const [baseScale, setBaseScale] = useState(1);

  const [zoom, setZoom] = useState(1);

  const [position, setPosition] = useState<Position>({
    x: 0,
    y: 0,
  });

  const [loaded, setLoaded] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");

  // ============================================
  // RESET WHEN IMAGE CHANGES
  // ============================================

  useEffect(() => {
    setNaturalSize(null);
    setBaseScale(1);
    setZoom(1);
    setPosition({ x: 0, y: 0 });
    setLoaded(false);
    setProcessing(false);
    setError("");
  }, [imageSrc]);

  // ============================================
  // IMAGE LOAD
  // ============================================

  function handleImageLoad() {
    const image = imageRef.current;

    if (!image) return;

    const width = image.naturalWidth;
    const height = image.naturalHeight;

    if (!width || !height) {
      setError("Gambar tidak dapat dibaca.");
      return;
    }

    const scale = Math.max(
      VIEW_SIZE / width,
      VIEW_SIZE / height
    );

    const renderedWidth = width * scale;
    const renderedHeight = height * scale;

    setNaturalSize({
      width,
      height,
    });

    setBaseScale(scale);

    setPosition({
      x: (VIEW_SIZE - renderedWidth) / 2,
      y: (VIEW_SIZE - renderedHeight) / 2,
    });

    setLoaded(true);
  }

  // ============================================
  // RENDERED IMAGE SIZE
  // ============================================

  const renderedWidth = naturalSize
    ? naturalSize.width * baseScale * zoom
    : 0;

  const renderedHeight = naturalSize
    ? naturalSize.height * baseScale * zoom
    : 0;

  // ============================================
  // CLAMP POSITION
  // ============================================

  function clampPosition(
    x: number,
    y: number,
    width: number,
    height: number
  ): Position {
    return {
      x: Math.min(0, Math.max(VIEW_SIZE - width, x)),
      y: Math.min(0, Math.max(VIEW_SIZE - height, y)),
    };
  }

  // ============================================
  // DRAG HANDLERS
  // ============================================

  function handlePointerDown(
    event: ReactPointerEvent<HTMLDivElement>
  ) {
    if (!loaded || processing) return;

    event.currentTarget.setPointerCapture(event.pointerId);

    dragRef.current = {
      active: true,
      startX: event.clientX,
      startY: event.clientY,
      originX: position.x,
      originY: position.y,
    };
  }

  function handlePointerMove(
    event: ReactPointerEvent<HTMLDivElement>
  ) {
    if (!dragRef.current.active || !naturalSize) return;

    const deltaX =
      event.clientX - dragRef.current.startX;

    const deltaY =
      event.clientY - dragRef.current.startY;

    const nextPosition = clampPosition(
      dragRef.current.originX + deltaX,
      dragRef.current.originY + deltaY,
      renderedWidth,
      renderedHeight
    );

    setPosition(nextPosition);
  }

  function handlePointerUp(
    event: ReactPointerEvent<HTMLDivElement>
  ) {
    dragRef.current.active = false;

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }

  // ============================================
  // ZOOM
  // ============================================

  function handleZoom(value: number) {
    if (!naturalSize) return;

    const nextZoom = value;

    const centerX = position.x + renderedWidth / 2;
    const centerY = position.y + renderedHeight / 2;

    const nextWidth =
      naturalSize.width * baseScale * nextZoom;

    const nextHeight =
      naturalSize.height * baseScale * nextZoom;

    const nextPosition = clampPosition(
      centerX - nextWidth / 2,
      centerY - nextHeight / 2,
      nextWidth,
      nextHeight
    );

    setZoom(nextZoom);
    setPosition(nextPosition);
  }

  // ============================================
  // RESET CROP
  // ============================================

  function handleReset() {
    if (!naturalSize) return;

    const width = naturalSize.width * baseScale;
    const height = naturalSize.height * baseScale;

    setZoom(1);

    setPosition({
      x: (VIEW_SIZE - width) / 2,
      y: (VIEW_SIZE - height) / 2,
    });
  }

  // ============================================
  // GENERATE CROPPED FILE
  // ============================================

  function handleCrop() {
    const image = imageRef.current;

    if (!image || !naturalSize || !loaded) return;

    setProcessing(true);
    setError("");

    try {
      const canvas = document.createElement("canvas");

      canvas.width = OUTPUT_SIZE;
      canvas.height = OUTPUT_SIZE;

      const context = canvas.getContext("2d");

      if (!context) {
        throw new Error("Canvas tidak dapat digunakan.");
      }

      const scale = baseScale * zoom;

      const sourceX = -position.x / scale;
      const sourceY = -position.y / scale;

      const sourceSize = VIEW_SIZE / scale;

      context.clearRect(
        0,
        0,
        OUTPUT_SIZE,
        OUTPUT_SIZE
      );

      context.drawImage(
        image,
        sourceX,
        sourceY,
        sourceSize,
        sourceSize,
        0,
        0,
        OUTPUT_SIZE,
        OUTPUT_SIZE
      );

      canvas.toBlob(
        (blob) => {
          if (!blob) {
            setProcessing(false);
            setError("Gagal menghasilkan gambar crop.");
            return;
          }

          const file = new File(
            [blob],
            `testimonial-logo-${Date.now()}.png`,
            {
              type: "image/png",
              lastModified: Date.now(),
            }
          );

          setProcessing(false);
          onCrop(file);
        },
        "image/png",
        1
      );

    } catch (error) {
      console.error("Image crop:", error);

      setProcessing(false);

      setError(
        error instanceof Error
          ? error.message
          : "Gagal memproses gambar."
      );
    }
  }

  // ============================================
  // RENDER
  // ============================================

  return (
    <div className={styles.overlay}>

      <section
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cropper-title"
      >

        {/* HEADER */}

        <header className={styles.header}>

          <div>
            <h3 id="cropper-title">
              Crop Logo Perusahaan
            </h3>

            <p>
              Atur posisi dan ukuran logo sebelum disimpan.
            </p>
          </div>

          <button
            type="button"
            className={styles.closeButton}
            onClick={onCancel}
            disabled={processing}
            aria-label="Tutup cropper"
          >
            <X size={19} />
          </button>

        </header>

        {/* IMAGE VIEWPORT */}

        <div
          className={styles.viewport}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >

          <img
            ref={imageRef}
            src={imageSrc}
            alt="Gambar yang akan di-crop"
            className={styles.cropImage}
            draggable={false}
            onLoad={handleImageLoad}
            onError={() =>
              setError("Gambar gagal dimuat.")
            }
            style={{
              width: renderedWidth || "auto",
              height: renderedHeight || "auto",
              left: position.x,
              top: position.y,
              visibility: loaded ? "visible" : "hidden",
            }}
          />

          <div className={styles.cropGuide} />

          {!loaded && !error && (
            <div className={styles.loading}>
              <RefreshCw size={24} />
              <span>Memuat gambar...</span>
            </div>
          )}

        </div>

        {/* ZOOM */}

        <div className={styles.controls}>

          <label htmlFor="crop-zoom">
            <span>
              <ZoomIn size={15} />
              Zoom
            </span>

            <strong>{zoom.toFixed(1)}x</strong>
          </label>

          <input
            id="crop-zoom"
            type="range"
            min="1"
            max="3"
            step="0.05"
            value={zoom}
            disabled={!loaded || processing}
            onChange={(event) =>
              handleZoom(Number(event.target.value))
            }
          />

          <button
            type="button"
            className={styles.resetButton}
            onClick={handleReset}
            disabled={!loaded || processing}
          >
            <RefreshCw size={13} />
            Reset Posisi
          </button>

        </div>

        <p className={styles.hint}>
          Geser gambar untuk mengatur posisi.
          Area persegi merupakan bagian yang akan disimpan.
        </p>

        {/* ERROR */}

        {error && (
          <p className={styles.error}>
            {error}
          </p>
        )}

        {/* FOOTER */}

        <footer className={styles.footer}>

          <button
            type="button"
            className={styles.cancelButton}
            onClick={onCancel}
            disabled={processing}
          >
            Batal
          </button>

          <button
            type="button"
            className={styles.cropButton}
            onClick={handleCrop}
            disabled={!loaded || processing}
          >
            {processing ? (
              <>
                <RefreshCw
                  size={16}
                  className={styles.spinning}
                />
                Memproses...
              </>
            ) : (
              <>
                <Crop size={16} />
                Gunakan Hasil Crop
              </>
            )}
          </button>

        </footer>

      </section>

    </div>
  );
}

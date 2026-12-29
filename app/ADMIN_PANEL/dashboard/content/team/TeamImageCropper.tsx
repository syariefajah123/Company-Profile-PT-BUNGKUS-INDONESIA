
"use client";

import { useEffect, useMemo, useState } from "react";
import styles from "./TeamImageCropper.module.css";

interface TeamImageCropperProps {
  source: File | string;
  memberName: string;
  memberRole: string;
  onClose: () => void;
  onApply: (file: File) => void;
}

const OUTPUT_WIDTH = 930;
const OUTPUT_HEIGHT = 1290;

const FRAME_WIDTH = 310;
const FRAME_HEIGHT = 430;

// Zoom awal dibuat sedikit lebih besar agar posisi vertikal
// dan horizontal sama-sama dapat diatur.
const DEFAULT_ZOOM = 1.15;

export default function TeamImageCropper({
  source,
  memberName,
  memberRole,
  onClose,
  onApply,
}: TeamImageCropperProps) {
  const [imageUrl, setImageUrl] = useState("");
  const [imageSize, setImageSize] = useState({
    width: 0,
    height: 0,
  });

  const [zoom, setZoom] = useState(DEFAULT_ZOOM);
  const [positionX, setPositionX] = useState(50);
  const [positionY, setPositionY] = useState(50);

  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");

  // Membuat URL lokal agar foto yang diproses berasal dari File.
  useEffect(() => {
    let url = "";

    setImageSize({ width: 0, height: 0 });
    setZoom(DEFAULT_ZOOM);
    setPositionX(50);
    setPositionY(50);
    setError("");

    if (typeof source === "string") {
      url = source;
    } else {
      url = URL.createObjectURL(source);
    }

    setImageUrl(url);

    return () => {
      if (typeof source !== "string" && url) {
        URL.revokeObjectURL(url);
      }
    };
  }, [source]);

  // Rasio gambar menyesuaikan kartu Company Profile.
  const baseScale = useMemo(() => {
    if (!imageSize.width || !imageSize.height) return 1;

    return Math.max(
      FRAME_WIDTH / imageSize.width,
      FRAME_HEIGHT / imageSize.height
    );
  }, [imageSize]);

  const renderedWidth = imageSize.width * baseScale * zoom;
  const renderedHeight = imageSize.height * baseScale * zoom;

  const overflowX = Math.max(0, renderedWidth - FRAME_WIDTH);
  const overflowY = Math.max(0, renderedHeight - FRAME_HEIGHT);

  const offsetX = (overflowX * positionX) / 100;
  const offsetY = (overflowY * positionY) / 100;

  const handleImageLoad = (
    event: React.SyntheticEvent<HTMLImageElement>
  ) => {
    const image = event.currentTarget;

    if (!image.naturalWidth || !image.naturalHeight) {
      setError("Foto tidak dapat dibaca oleh browser.");
      return;
    }

    setImageSize({
      width: image.naturalWidth,
      height: image.naturalHeight,
    });

    setZoom(DEFAULT_ZOOM);
    setPositionX(50);
    setPositionY(50);
    setError("");
  };

  const handleReset = () => {
    setZoom(DEFAULT_ZOOM);
    setPositionX(50);
    setPositionY(50);
    setError("");
  };

  // Menghasilkan foto final dengan ukuran 930 x 1290 px.
  const handleApply = async () => {
    if (
      !imageUrl ||
      !imageSize.width ||
      !imageSize.height ||
      processing
    ) {
      return;
    }

    setProcessing(true);
    setError("");

    try {
      const image = new window.Image();

      // Wajib ditetapkan sebelum src untuk sumber URL eksternal.
      if (typeof source === "string") {
        image.crossOrigin = "anonymous";
      }

      image.decoding = "async";

      await new Promise<void>((resolve, reject) => {
        image.onload = () => resolve();
        image.onerror = () => reject(
          new Error("Foto gagal dimuat untuk proses crop.")
        );

        image.src = imageUrl;
      });

      const canvas = document.createElement("canvas");

      canvas.width = OUTPUT_WIDTH;
      canvas.height = OUTPUT_HEIGHT;

      const context = canvas.getContext("2d");

      if (!context) {
        throw new Error("Canvas tidak dapat digunakan.");
      }

      const scale = Math.max(
        OUTPUT_WIDTH / image.naturalWidth,
        OUTPUT_HEIGHT / image.naturalHeight
      ) * zoom;

      const cropWidth = OUTPUT_WIDTH / scale;
      const cropHeight = OUTPUT_HEIGHT / scale;

      const sourceX = Math.max(
        0,
        Math.min(
          image.naturalWidth - cropWidth,
          ((image.naturalWidth - cropWidth) * positionX) / 100
        )
      );

      const sourceY = Math.max(
        0,
        Math.min(
          image.naturalHeight - cropHeight,
          ((image.naturalHeight - cropHeight) * positionY) / 100
        )
      );

      context.imageSmoothingEnabled = true;
      context.imageSmoothingQuality = "high";

      context.drawImage(
        image,
        sourceX,
        sourceY,
        cropWidth,
        cropHeight,
        0,
        0,
        OUTPUT_WIDTH,
        OUTPUT_HEIGHT
      );

      const blob = await new Promise<Blob | null>((resolve) => {
        canvas.toBlob(resolve, "image/jpeg", 0.95);
      });

      if (!blob) {
        throw new Error("Gagal menghasilkan foto hasil crop.");
      }

      const croppedFile = new File(
        [blob],
        `team-${Date.now()}.jpg`,
        {
          type: "image/jpeg",
          lastModified: Date.now(),
        }
      );

      onApply(croppedFile);
    } catch (err) {
      console.error("Team image crop error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan ketika memproses foto."
      );
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div
      className={styles.overlay}
      onMouseDown={(event) => {
        if (
          event.target === event.currentTarget &&
          !processing
        ) {
          onClose();
        }
      }}
    >
      <div
        className={styles.modal}
        role="dialog"
        aria-modal="true"
        aria-labelledby="team-crop-title"
      >
        {/* HEADER */}

        <header className={styles.header}>
          <div>
            <h2 id="team-crop-title">
              Atur Foto Anggota Tim
            </h2>

            <p>
              Sesuaikan posisi foto dengan tampilan Company Profile.
            </p>
          </div>

          <button
            type="button"
            className={styles.closeButton}
            onClick={onClose}
            disabled={processing}
            aria-label="Tutup cropper"
          >
            ×
          </button>
        </header>

        {/* MAIN CONTENT */}

        <div className={styles.content}>
          {/* PREVIEW */}

          <section className={styles.previewSection}>
            <div className={styles.previewLabel}>
              Preview Company Profile
            </div>

            <div className={styles.previewCard}>
              {imageUrl && (
                <img
                  src={imageUrl}
                  alt="Preview foto anggota tim"
                  className={styles.previewImage}
                  onLoad={handleImageLoad}
                  draggable={false}
                  style={{
                    width: `${(renderedWidth / FRAME_WIDTH) * 100}%`,
                    height: `${(renderedHeight / FRAME_HEIGHT) * 100}%`,
                    left: `${(-offsetX / FRAME_WIDTH) * 100}%`,
                    top: `${(-offsetY / FRAME_HEIGHT) * 100}%`,
                  }}
                />
              )}

              <div className={styles.previewShade} />

              <div className={styles.memberInfo}>
                <h3>
                  {memberName.trim() || "Nama Anggota"}
                </h3>

                <p>
                  {memberRole.trim() || "Jabatan"}
                </p>
              </div>
            </div>

            <p className={styles.previewCaption}>
              Rasio foto 310 × 430 px
            </p>
          </section>

          {/* CONTROLS */}

          <section className={styles.controls}>
            <div className={styles.controlHeading}>
              <h3>Pengaturan Foto</h3>
              <p>
                Atur tampilan foto sesuai kebutuhan.
              </p>
            </div>

            {/* ZOOM */}

            <div className={styles.controlGroup}>
              <div className={styles.controlLabel}>
                <label htmlFor="team-zoom">
                  Zoom Foto
                </label>

                <span>{zoom.toFixed(2)}x</span>
              </div>

              <input
                id="team-zoom"
                type="range"
                min="1.15"
                max="3"
                step="0.05"
                value={zoom}
                onChange={(event) =>
                  setZoom(Number(event.target.value))
                }
                disabled={!imageSize.width || processing}
              />

              <div className={styles.rangeInfo}>
                <span>Perkecil</span>
                <span>Perbesar</span>
              </div>
            </div>

            {/* HORIZONTAL */}

            <div className={styles.controlGroup}>
              <div className={styles.controlLabel}>
                <label htmlFor="team-horizontal">
                  Posisi Horizontal
                </label>

                <span>{positionX}%</span>
              </div>

              <input
                id="team-horizontal"
                type="range"
                min="0"
                max="100"
                step="1"
                value={positionX}
                onChange={(event) =>
                  setPositionX(Number(event.target.value))
                }
                disabled={!imageSize.width || processing}
              />

              <div className={styles.rangeInfo}>
                <span>Kiri</span>
                <span>Kanan</span>
              </div>
            </div>

            {/* VERTICAL */}

            <div className={styles.controlGroup}>
              <div className={styles.controlLabel}>
                <label htmlFor="team-vertical">
                  Posisi Vertikal
                </label>

                <span>{positionY}%</span>
              </div>

              <input
                id="team-vertical"
                type="range"
                min="0"
                max="100"
                step="1"
                value={positionY}
                onChange={(event) =>
                  setPositionY(Number(event.target.value))
                }
                disabled={!imageSize.width || processing}
              />

              <div className={styles.rangeInfo}>
                <span>Atas</span>
                <span>Bawah</span>
              </div>
            </div>

            {/* RESET */}

            <button
              type="button"
              className={styles.resetButton}
              onClick={handleReset}
              disabled={!imageSize.width || processing}
            >
              Reset Posisi Foto
            </button>

            {error && (
              <div className={styles.errorMessage} role="alert">
                {error}
              </div>
            )}
          </section>
        </div>

        {/* FOOTER */}

        <footer className={styles.footer}>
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
            onClick={handleApply}
            disabled={
              !imageSize.width ||
              !imageSize.height ||
              processing
            }
          >
            {processing ? "Memproses Foto..." : "Gunakan Foto"}
          </button>
        </footer>
      </div>
    </div>
  );
}

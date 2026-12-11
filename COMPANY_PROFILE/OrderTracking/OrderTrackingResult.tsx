"use client";

import { useReducedMotion, motion } from "framer-motion";
import { CheckCircle2, Search } from "lucide-react";
import styles from "./OrderTracking.module.css";
type TrackingStageId =
  | "received"
  | "confirmed"
  | "production"
  | "quality-control"
  | "shipping"
  | "completed";

export type TrackingOrderRecord = {
  soNumber: string;
  orderDate: string;
  packagingName: string;
  quantity: number;
  quantityUnit: string;
  clientName?: string | null;
  estimatedCompletion?: string | null;
  lastUpdated?: string | null;
  stageHistory?: Partial<
    Record<
      TrackingStageId,
      {
        validatedAt?: string | null;
        note?: string | null;
      }
    >
  >;
};

const TRACKING_STAGES: {
  id: TrackingStageId;
  title: string;
  description: string;
}[] = [
  {
    id: "received",
    title: "Pesanan Diterima",
    description: "Pesanan telah diterima oleh tim Bungkus Indonesia.",
  },
  {
    id: "confirmed",
    title: "Konfirmasi Pesanan",
    description: "Detail dan spesifikasi pesanan telah dikonfirmasi.",
  },
  {
    id: "production",
    title: "Dalam Produksi",
    description: "Pesanan sedang diproses oleh tim produksi.",
  },
  {
    id: "quality-control",
    title: "Quality Control",
    description: "Pesanan menjalani pemeriksaan kualitas.",
  },
  {
    id: "shipping",
    title: "Siap Dikirim / Dalam Pengiriman",
    description: "Pesanan telah memasuki tahap pengiriman.",
  },
  {
    id: "completed",
    title: "Pesanan Selesai",
    description: "Seluruh proses pesanan telah diselesaikan.",
  },
];

function formatTrackingDate(value: string, includeTime = false) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat(
    "id-ID",
    includeTime
      ? { dateStyle: "medium", timeStyle: "short" }
      : { day: "numeric", month: "long", year: "numeric" }
  ).format(date);
}

export default function OrderTrackingResult({
  order,
  onTrackAnother,
}: {
  order: TrackingOrderRecord;
  onTrackAnother: () => void;
}) {
  const reduceMotion = useReducedMotion();

  const currentStageIndex = TRACKING_STAGES.findIndex(
    (stage) => !order.stageHistory?.[stage.id]?.validatedAt
  );

  const currentStatus =
    currentStageIndex === -1
      ? "Pesanan Selesai"
      : TRACKING_STAGES[currentStageIndex].title;

  const completedCount = TRACKING_STAGES.filter((stage) =>
    Boolean(order.stageHistory?.[stage.id]?.validatedAt)
  ).length;

  return (
    <motion.section
      id="tracking-result"
      className={styles.trackingResultSection}
      initial={
        reduceMotion
          ? false
          : { opacity: 0, y: 24, filter: "blur(7px)" }
      }
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      transition={{
        duration: 0.7,
        ease: [0.22, 1, 0.36, 1],
      }}
      aria-live="polite"
    >
      <div className={styles.trackingResultShell}>
        <div className={styles.trackingResultHeader}>
          <div>
            <span className={styles.trackingResultEyebrow}>
              BUNGKUS INDONESIA / ORDER TRACKING
            </span>

            <h2
              id="tracking-result-title"
              className={styles.trackingResultTitle}
            >
              Lacak Pesanan.
            </h2>

            <p className={styles.trackingResultDescription}>
              Pantau perkembangan pesanan packaging Anda bersama
              Bungkus Indonesia.
            </p>

            {order.lastUpdated && (
              <span className={styles.trackingResultLastUpdated}>
                Terakhir diperbarui: {formatTrackingDate(order.lastUpdated, true)}
              </span>
            )}
          </div>

          <div className={styles.trackingResultHeaderActions}>
            <span className={styles.trackingResultStatus}>
              {currentStatus}
            </span>

            <button
              type="button"
              className={styles.trackingResultSearchButton}
              onClick={onTrackAnother}
            >
              <Search size={14} aria-hidden="true" />
              Lacak SO lain
            </button>
          </div>
        </div>

        <div className={styles.trackingResultMetaGrid}>
          <div className={styles.trackingResultMetaCard}>
            <span>Nomor Sales Order</span>
            <strong>{order.soNumber}</strong>
          </div>

          {order.clientName && (
            <div className={styles.trackingResultMetaCard}>
              <span>Nama Client</span>
              <strong>{order.clientName}</strong>
            </div>
          )}

          <div className={styles.trackingResultMetaCard}>
            <span>Tanggal Pesanan</span>
            <strong>{formatTrackingDate(order.orderDate)}</strong>
          </div>

          <div className={styles.trackingResultMetaCard}>
            <span>Jenis Packaging</span>
            <strong>{order.packagingName}</strong>
          </div>

          <div className={styles.trackingResultMetaCard}>
            <span>Jumlah Pesanan</span>
            <strong>
              {new Intl.NumberFormat("id-ID").format(order.quantity)}{' '}
              {order.quantityUnit}
            </strong>
          </div>

          {order.estimatedCompletion && (
            <div className={styles.trackingResultMetaCard}>
              <span>Estimasi Selesai</span>
              <strong>{formatTrackingDate(order.estimatedCompletion)}</strong>
            </div>
          )}
        </div>

        <div className={styles.trackingTimelineSection}>
          <div className={styles.trackingTimelineHeader}>
            <div>
              <h3>Progress Pesanan</h3>
              <p>Ikuti setiap tahapan pengerjaan pesanan Anda.</p>
            </div>

            <span>
              {completedCount} / {TRACKING_STAGES.length} Tahap
            </span>
          </div>

          <div className={styles.trackingTimeline}>
            {TRACKING_STAGES.map((stage, index) => {
              const stageRecord = order.stageHistory?.[stage.id];
              const validatedAt = stageRecord?.validatedAt;
              const isCompleted = Boolean(validatedAt);

              const state:
                | "completed"
                | "current"
                | "pending" = isCompleted
                ? "completed"
                : index === currentStageIndex
                  ? "current"
                  : "pending";

              return (
                <motion.div
                  key={stage.id}
                  className={styles.trackingTimelineItem}
                  data-state={state}
                  initial={reduceMotion ? false : { opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.4,
                    delay: reduceMotion ? 0 : index * 0.06,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  <div className={styles.trackingTimelineRail}>
                    <span className={styles.trackingTimelineMarker}>
                      {isCompleted ? (
                        <CheckCircle2 size={17} strokeWidth={2.5} />
                      ) : state === "current" ? (
                        <span className={styles.trackingTimelineCurrentDot} />
                      ) : null}
                    </span>

                    {index !== TRACKING_STAGES.length - 1 && (
                      <span
                        className={styles.trackingTimelineConnector}
                        data-state={isCompleted ? "completed" : "pending"}
                      />
                    )}
                  </div>

                  <div className={styles.trackingTimelineContent}>
                    <div className={styles.trackingTimelineHeading}>
                      <h4>{stage.title}</h4>
                      <span
                        className={styles.trackingStageBadge}
                        data-state={state}
                      >
                        {state === "completed"
                          ? "Selesai"
                          : state === "current"
                            ? "Sedang Berjalan"
                            : "Menunggu"}
                      </span>
                    </div>

                    <p>{stage.description}</p>

                    {validatedAt && (
                      <time
                        className={styles.trackingTimelineDate}
                        dateTime={validatedAt}
                      >
                        <CheckCircle2 size={13} />
                        {formatTrackingDate(validatedAt, true)}
                      </time>
                    )}

                    {stageRecord?.note && (
                      <p className={styles.trackingTimelineNote}>
                        Catatan tim: {stageRecord.note}
                      </p>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </motion.section>
  );
}

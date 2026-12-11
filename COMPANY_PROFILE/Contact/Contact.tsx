"use client";

import { useState, type ComponentType } from "react";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  CheckCircle2,
  Mail,
  MapPin,
  MessageCircle,
  Send,
  type LucideIcon,
} from "lucide-react";
import OrderTrackingResult, {
  type TrackingOrderRecord,
} from "@/COMPANY_PROFILE/OrderTracking/OrderTrackingResult";
import styles from "./Contact.module.css";

export type VariableHoverTextProps = {
  text: string;
  className?: string;
};

export type GlitchIconProps = {
  Icon: LucideIcon;
  size?: number;
  className?: string;
  classNames?: {
    root?: string;
    main?: string;
    layer?: string;
    layerA?: string;
    layerB?: string;
  };
};

type ContactProps = {
  trackingOrder: TrackingOrderRecord | null;
  onTrackAnother: () => void;
  contactWhatsApp: string;
  contactEmail: string;
  contactMaps: string;
  VariableHoverText: ComponentType<VariableHoverTextProps>;
  GlitchIcon: ComponentType<GlitchIconProps>;
};
export default function Contact({
  trackingOrder,
  onTrackAnother,
  contactWhatsApp,
  contactEmail,
  contactMaps,
  VariableHoverText,
  GlitchIcon,
}: ContactProps) {
  const [form, setForm] = useState({
    fullName: "",
    company: "",
    email: "",
    whatsapp: "",
    packagingType: "",
    message: "",
  });

  const [isPrepared, setIsPrepared] = useState(false);

  const updateField = (field: keyof typeof form, value: string) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const messageBody = [
    "Halo Bungkus Indonesia, saya ingin berkonsultasi mengenai kebutuhan packaging.",
    "",
    `Nama Lengkap: ${form.fullName}`,
    `Brand / Perusahaan: ${form.company || "-"}`,
    `Email: ${form.email}`,
    `WhatsApp: ${form.whatsapp || "-"}`,
    `Kebutuhan Packaging: ${form.packagingType}`,
    "",
    "Detail Kebutuhan:",
    form.message,
  ].join("\n");

  const whatsappHref = `https://wa.me/${contactWhatsApp}?text=${encodeURIComponent(
    messageBody
  )}`;

  
const emailSubject = `Konsultasi Packaging - ${form.fullName}`;

const emailHref = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
  contactEmail
)}&su=${encodeURIComponent(
  emailSubject
)}&body=${encodeURIComponent(
  messageBody
)}`;


  return (
    <section
      id="contact"
      className={styles.contactSection}
      aria-labelledby={trackingOrder ? "tracking-result-title" : "contact-heading"}
    >
      <div className={styles.contactAmbient} aria-hidden="true" />

      <div className={styles.contactContainer}>
        <div
          className={styles.contactGlass}
          data-has-tracking={trackingOrder ? "true" : undefined}
        >
          {/* LEFT: CONTACT INTRO OR ORDER TRACKING */}
          {trackingOrder ? (
            <OrderTrackingResult
              order={trackingOrder}
              onTrackAnother={onTrackAnother}
            />
          ) : (
          <motion.div
            className={styles.contactIntro}
            initial={{ opacity: 0, x: -35 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{
              duration: 0.8,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <div className={styles.contactHeadingFrame}>
              <h2 id="contact-heading" className={styles.contactHeading}>
                Mari Wujudkan
                <span>Kemasan Terbaik.</span>
              </h2>
            </div>

            <p className={styles.contactDescription}>
              Punya ide atau kebutuhan packaging untuk brand Anda? Ceritakan
              kepada kami. Tim Bungkus Indonesia siap membantu mewujudkan solusi
              kemasan yang sesuai dengan kebutuhan bisnis Anda.
            </p>

            <div className={styles.contactInfoList}>
              <a
                href={`https://wa.me/${contactWhatsApp}`}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.contactInfoItem}
                aria-label="Hubungi Bungkus Indonesia melalui WhatsApp"
              >
                <span className={styles.contactInfoIcon}>
                  <GlitchIcon
                    Icon={MessageCircle}
                    size={22}
                    classNames={{
                      root: styles.glitchIcon,
                      main: styles.glitchIconMain,
                      layer: styles.glitchIconLayer,
                      layerA: styles.glitchIconLayerA,
                      layerB: styles.glitchIconLayerB,
                    }}
                  />
                </span>

                <span className={styles.contactInfoCopy}>
                  <small>WhatsApp</small>
                  <strong>
                    <VariableHoverText text="088296573991" className={styles.variableHoverText} />
                  </strong>
                </span>

                <ArrowUpRight
                  size={19}
                  className={styles.contactInfoArrow}
                />
              </a>

              <a
                href={`mailto:${contactEmail}`}
                className={styles.contactInfoItem}
                aria-label="Kirim email kepada Bungkus Indonesia"
              >
                <span className={styles.contactInfoIcon}>
                  <GlitchIcon
                    Icon={Mail}
                    size={22}
                    classNames={{
                      root: styles.glitchIcon,
                      main: styles.glitchIconMain,
                      layer: styles.glitchIconLayer,
                      layerA: styles.glitchIconLayerA,
                      layerB: styles.glitchIconLayerB,
                    }}
                  />
                </span>

                <span className={styles.contactInfoCopy}>
                  <small>Email</small>
                  <strong>
                    <VariableHoverText text="sh441963@gmail.com" className={styles.variableHoverText} />
                  </strong>
                </span>

                <ArrowUpRight
                  size={19}
                  className={styles.contactInfoArrow}
                />
              </a>

              <a
                href={contactMaps}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.contactInfoItem}
                aria-label="Lihat lokasi Bungkus Indonesia di Google Maps"
              >
                <span className={styles.contactInfoIcon}>
                  <GlitchIcon
                    Icon={MapPin}
                    size={22}
                    classNames={{
                      root: styles.glitchIcon,
                      main: styles.glitchIconMain,
                      layer: styles.glitchIconLayer,
                      layerA: styles.glitchIconLayerA,
                      layerB: styles.glitchIconLayerB,
                    }}
                  />
                </span>

                <span className={styles.contactInfoCopy}>
                  <small>Lokasi</small>
                  <strong>
                    <VariableHoverText text="Lihat Lokasi Kami" className={styles.variableHoverText} />
                  </strong>
                </span>

                <ArrowUpRight
                  size={19}
                  className={styles.contactInfoArrow}
                />
              </a>
            </div>
          </motion.div>
          )}

          {/* RIGHT */}
          <motion.div
            className={styles.contactFormPanel}
            initial={{ opacity: 0, y: 35 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{
              duration: 0.85,
              delay: 0.12,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            {!isPrepared ? (
              <form
                className={styles.contactForm}
                onSubmit={(event) => {
                  event.preventDefault();
                  setIsPrepared(true);
                }}
              >
                <div className={styles.contactFormHeader}>
                  <h3 className={styles.contactFormTitle}>Mulai Percakapan</h3>
                  <p className={styles.contactFormSubtitle}>
                    Isi informasi berikut untuk memulai konsultasi.
                  </p>
                </div>

                <div className={styles.contactFieldsGrid}>
                  <label className={styles.contactField}>
                    <span>Nama Lengkap *</span>
                    <input
                      className={styles.contactInput}
                      type="text"
                      name="fullName"
                      placeholder="Masukkan nama Anda"
                      autoComplete="name"
                      minLength={2}
                      maxLength={80}
                      value={form.fullName}
                      onChange={(event) =>
                        updateField("fullName", event.target.value)
                      }
                      required
                    />
                  </label>

                  <label className={styles.contactField}>
                    <span>Brand / Perusahaan</span>
                    <input
                      className={styles.contactInput}
                      type="text"
                      name="company"
                      placeholder="Nama brand atau perusahaan"
                      autoComplete="organization"
                      maxLength={100}
                      value={form.company}
                      onChange={(event) =>
                        updateField("company", event.target.value)
                      }
                    />
                  </label>

                  <label className={styles.contactField}>
                    <span>Alamat Email *</span>
                    <input
                      className={styles.contactInput}
                      type="email"
                      name="email"
                      placeholder="nama@email.com"
                      autoComplete="email"
                      value={form.email}
                      onChange={(event) =>
                        updateField("email", event.target.value)
                      }
                      required
                    />
                  </label>

                  <label className={styles.contactField}>
                    <span>Nomor WhatsApp</span>
                    <input
                      className={styles.contactInput}
                      type="tel"
                      name="whatsapp"
                      placeholder="08xxxxxxxxxx"
                      autoComplete="tel"
                      value={form.whatsapp}
                      onChange={(event) =>
                        updateField("whatsapp", event.target.value)
                      }
                    />
                  </label>
                </div>

                <label
                  className={`${styles.contactField} ${styles.contactFieldFull}`}
                >
                  <span>Kebutuhan Packaging *</span>
                  <select
                    className={styles.contactSelect}
                    name="packagingType"
                    value={form.packagingType}
                    onChange={(event) =>
                      updateField("packagingType", event.target.value)
                    }
                    required
                  >
                    <option value="" disabled>
                      Pilih kebutuhan packaging
                    </option>
                    <option value="Food Packaging">Food Packaging</option>
                    <option value="Beverage Packaging">Beverage Packaging</option>
                    <option value="Paper Bag">Paper Bag</option>
                    <option value="Shipping Packaging">Shipping Packaging</option>
                    <option value="Custom Packaging">Custom Packaging</option>
                    <option value="Lainnya">Lainnya</option>
                  </select>
                </label>

                <label
                  className={`${styles.contactField} ${styles.contactFieldFull}`}
                >
                  <span>Ceritakan Kebutuhan Anda *</span>
                  <textarea
                    className={styles.contactTextarea}
                    name="message"
                    placeholder="Ceritakan produk, jenis kemasan, atau kebutuhan bisnis Anda..."
                    rows={4}
                    maxLength={500}
                    value={form.message}
                    onChange={(event) =>
                      updateField("message", event.target.value)
                    }
                    required
                  />
                  <span
                    className={styles.contactCharacterCount}
                    aria-live="polite"
                  >
                    {form.message.length} / 500 karakter
                  </span>
                </label>

                <button type="submit" className={styles.contactSubmit}>
                  <span>
                    <VariableHoverText text="Kirim Pesan" className={styles.variableHoverText} />
                  </span>
                  <GlitchIcon
                    Icon={Send}
                    size={17}
                    classNames={{
                      root: styles.glitchIcon,
                      main: styles.glitchIconMain,
                      layer: styles.glitchIconLayer,
                      layerA: styles.glitchIconLayerA,
                      layerB: styles.glitchIconLayerB,
                    }}
                  />
                </button>

                <p className={styles.contactPrivacy}>
                  Pesan Anda akan disiapkan untuk dikirim melalui WhatsApp atau
                  Email.
                </p>
              </form>
            ) : (
              <motion.div
                className={styles.contactSuccess}
                initial={{ opacity: 0, scale: 0.96, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.45 }}
                aria-live="polite"
              >
                <span className={styles.contactSuccessIcon}>
                  <CheckCircle2 size={35} />
                </span>

                <p className={styles.contactSuccessEyebrow}>
                  MESSAGE PREPARED
                </p>

                <h3>Terima Kasih, {form.fullName}!</h3>

                <p className={styles.contactSuccessDescription}>
                  Informasi Anda sudah siap. Silakan pilih WhatsApp atau Email
                  untuk melanjutkan pengiriman pesan kepada tim Bungkus
                  Indonesia.
                </p>

                <div className={styles.contactSuccessActions}>
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.contactSubmit}
                  >
                    <span>
                      <VariableHoverText text="Kirim melalui WhatsApp" className={styles.variableHoverText} />
                    </span>
                    <GlitchIcon
                      Icon={MessageCircle}
                      size={18}
                      classNames={{
                        root: styles.glitchIcon,
                        main: styles.glitchIconMain,
                        layer: styles.glitchIconLayer,
                        layerA: styles.glitchIconLayerA,
                        layerB: styles.glitchIconLayerB,
                      }}
                    />
                  </a>

                  
<a
  href={emailHref}
  target="_blank"
  rel="noopener noreferrer"
  className={styles.contactEmailButton}
>
  <span>
    <VariableHoverText text="Kirim melalui Email" className={styles.variableHoverText} />
  </span>
  <GlitchIcon
    Icon={Mail}
    size={18}
    classNames={{
      root: styles.glitchIcon,
      main: styles.glitchIconMain,
      layer: styles.glitchIconLayer,
      layerA: styles.glitchIconLayerA,
      layerB: styles.glitchIconLayerB,
    }}
  />
</a>

                </div>

                <button
                  type="button"
                  className={styles.contactEditButton}
                  onClick={() => setIsPrepared(false)}
                >
                  Kembali dan edit pesan
                </button>
              </motion.div>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}

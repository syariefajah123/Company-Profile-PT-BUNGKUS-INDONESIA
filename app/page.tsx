"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { createPortal } from "react-dom";
import {
  ArrowUpRight,
  Package,
  Search,
} from "lucide-react";

import HeroSection, {
  GlitchIcon,
  VariableHoverText,
} from "@/COMPANY_PROFILE/HeroSection/HeroSection";
import BrandIntroduction from "@/COMPANY_PROFILE/BrandIntroduction/BrandIntroduction";
import CompanyStatistics from "@/COMPANY_PROFILE/CompanyStatistics/CompanyStatistics";
import ProductShowcase from "@/COMPANY_PROFILE/ProductShowcase/ProductShowcase";
import OurCapabilities from "@/COMPANY_PROFILE/OurCapabilities/OurCapabilities";
import MeetOurTeam from "@/COMPANY_PROFILE/MeetOurTeam/MeetOurTeam";
import OurPartners from "@/COMPANY_PROFILE/OurPartners/OurPartners";
import ClientTestimonials from "@/COMPANY_PROFILE/ClientTestimonials/ClientTestimonials";
import FinalCta from "@/COMPANY_PROFILE/FinalCta/FinalCta";
import Contact from "@/COMPANY_PROFILE/Contact/Contact";
import Footer from "@/COMPANY_PROFILE/Footer/Footer";
import {
  type TrackingOrderRecord,
} from "@/COMPANY_PROFILE/OrderTracking/OrderTrackingResult";
import styles from "@/COMPANY_PROFILE/HeroSection/HeroSection.module.css";

const currentYear = 2026;

const CONTACT_WHATSAPP = "6288296573991";
const CONTACT_EMAIL = "sh441963@gmail.com";
const CONTACT_MAPS = "https://maps.app.goo.gl/tT9jSn4cHMRnWgee6";

export default function Home() {
  const [isTrackingModalOpen, setIsTrackingModalOpen] =
    useState(false);
  const [trackingSo, setTrackingSo] = useState("");
  const [trackingMessage, setTrackingMessage] = useState("");
  const [trackingOrder, setTrackingOrder] =
    useState<TrackingOrderRecord | null>(null);

  const trackingInputRef = useRef<HTMLInputElement>(null);
  const trackingTriggerRef = useRef<HTMLElement | null>(null);

  // Setter ini digunakan saat API/database pesanan sudah diintegrasikan.
  void setTrackingOrder;

  const openTrackingModal = () => {
    setTrackingSo("");
    setTrackingMessage("");
    setIsTrackingModalOpen(true);
  };

  const closeTrackingModal = () => {
    setIsTrackingModalOpen(false);
  };

  const handleTrackOrder = (trigger: HTMLButtonElement) => {
    trackingTriggerRef.current = trigger;
    openTrackingModal();
  };

  const handleTrackingSubmit = (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    const normalizedSo = trackingSo.trim().toUpperCase();

    if (!normalizedSo) {
      setTrackingMessage("Masukkan nomor SO terlebih dahulu.");
      return;
    }

    setTrackingSo(normalizedSo);
    setTrackingMessage(
      "Sistem pelacakan belum terhubung ke database pesanan. Validasi nomor SO akan aktif setelah database dan API pesanan tersedia."
    );
  };

  // LOCK BODY SCROLL WHILE THE MODAL IS OPEN
  useEffect(() => {
    if (!isTrackingModalOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusFrame = window.requestAnimationFrame(() => {
      trackingInputRef.current?.focus();
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsTrackingModalOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.cancelAnimationFrame(focusFrame);
      window.removeEventListener("keydown", handleKeyDown);
      trackingTriggerRef.current?.focus();
    };
  }, [isTrackingModalOpen]);

  // SCROLL TO THE RESULT WHEN REAL ORDER DATA IS CONNECTED
  useEffect(() => {
    if (!trackingOrder) return;

    const frame = window.requestAnimationFrame(() => {
      document.getElementById("tracking-result")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });

    return () => window.cancelAnimationFrame(frame);
  }, [trackingOrder]);

  return (
    <main>
      <HeroSection currentYear={currentYear} />
      <BrandIntroduction />
      <CompanyStatistics />
      <ProductShowcase />
      <OurCapabilities />
      <MeetOurTeam />
      <OurPartners />
      <ClientTestimonials />
      <FinalCta
        VariableHoverText={VariableHoverText}
        onTrackOrder={handleTrackOrder}
      />
      <Contact
        trackingOrder={trackingOrder}
        onTrackAnother={openTrackingModal}
        contactWhatsApp={CONTACT_WHATSAPP}
        contactEmail={CONTACT_EMAIL}
        contactMaps={CONTACT_MAPS}
        VariableHoverText={VariableHoverText}
        GlitchIcon={GlitchIcon}
      />
      <Footer
        currentYear={currentYear}
        contactWhatsApp={CONTACT_WHATSAPP}
        contactEmail={CONTACT_EMAIL}
        contactMaps={CONTACT_MAPS}
      />

      {isTrackingModalOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className={styles.trackingModalBackdrop}
            role="presentation"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                closeTrackingModal();
              }
            }}
          >
            <div
              className={styles.trackingModalDialog}
              role="dialog"
              aria-modal="true"
              aria-labelledby="tracking-modal-title"
              aria-describedby="tracking-modal-description"
              onMouseDown={(event) => event.stopPropagation()}
            >
              <button
                type="button"
                className={styles.trackingModalClose}
                onClick={closeTrackingModal}
                aria-label="Tutup modal tracking"
              >
                Ã—
              </button>

              <div className={styles.trackingModalIcon}>
                <Package size={25} strokeWidth={1.8} />
              </div>

              <h2
                id="tracking-modal-title"
                className={styles.trackingModalTitle}
              >
                Lacak Pesanan Anda.
              </h2>

              <p
                id="tracking-modal-description"
                className={styles.trackingModalDescription}
              >
                Masukkan nomor Sales Order untuk melihat
                perkembangan pesanan packaging Anda.
              </p>

              <form
                className={styles.trackingModalForm}
                onSubmit={handleTrackingSubmit}
              >
                <label
                  htmlFor="tracking-so-number"
                  className={styles.trackingModalLabel}
                >
                  Nomor Sales Order (SO)
                </label>

                <div className={styles.trackingModalInputWrap}>
                  <Search
                    size={19}
                    className={styles.trackingModalInputIcon}
                    aria-hidden="true"
                  />
                  <input
                    ref={trackingInputRef}
                    id="tracking-so-number"
                    name="soNumber"
                    type="text"
                    value={trackingSo}
                    onChange={(event) => {
                      setTrackingSo(event.target.value.toUpperCase());
                      setTrackingMessage("");
                    }}
                    placeholder="Masukkan nomor SO Anda"
                    autoComplete="off"
                    autoCapitalize="characters"
                    spellCheck={false}
                    maxLength={50}
                    required
                    className={styles.trackingModalInput}
                  />
                </div>

                <button
                  type="submit"
                  disabled={!trackingSo.trim()}
                  className={styles.trackingModalSubmit}
                >
                  <span>Lacak Pesanan</span>
                  <ArrowUpRight size={19} aria-hidden="true" />
                </button>

                {trackingMessage && (
                  <p
                    className={styles.trackingModalMessage}
                    role="status"
                    aria-live="polite"
                  >
                    {trackingMessage}
                  </p>
                )}
              </form>

              <p className={styles.trackingModalHint}>
                Gunakan nomor SO yang diberikan oleh tim
                Bungkus Indonesia.
              </p>
            </div>
          </div>,
          document.body
        )}
    </main>
  );
}

"use client";

import Image from "next/image";
import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { useReducedMotion } from "framer-motion";
import { ArrowUpRight, MessageCircle, Music2, ShoppingBag } from "lucide-react";
import styles from "./Footer.module.css";
export default function Footer({ currentYear, contactWhatsApp, contactEmail, contactMaps }: { currentYear: number; contactWhatsApp: string; contactEmail: string; contactMaps: string }) {
  const footerRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = Boolean(useReducedMotion());

  const whatsappMessage =
    "Halo Bungkus Indonesia, saya ingin berkonsultasi mengenai kebutuhan packaging.";

  const whatsappHref = `https://wa.me/${contactWhatsApp}?text=${encodeURIComponent(
    whatsappMessage
  )}`;

  // Animasi reveal ketika footer memasuki viewport.
  useGSAP(
    () => {
      const footer = footerRef.current;

      if (!footer || prefersReducedMotion) return;

      const items = gsap.utils.toArray<HTMLElement>(
        "[data-footer-reveal]",
        footer
      );

      gsap.fromTo(
        items,
        {
          autoAlpha: 0,
          y: 22,
          filter: "blur(6px)",
        },
        {
          autoAlpha: 1,
          y: 0,
          filter: "blur(0px)",
          duration: 0.8,
          stagger: 0.09,
          ease: "power3.out",
          scrollTrigger: {
            trigger: footer,
            start: "top 92%",
            once: true,
          },
        }
      );
    },
    { scope: footerRef }
  );

  return (
    <footer
      ref={footerRef}
      id="footer"
      className={styles.siteFooter}
      aria-label="Footer Bungkus Indonesia"
    >
      {/* Ambient Liquid Glass */}
      <div
        className={styles.siteFooterAmbient}
        aria-hidden="true"
      />

      <div className={styles.siteFooterInner}>

        {/* BRAND + NAVIGATION */}
        <div className={styles.siteFooterTop}>

          {/* BRAND */}
          <div
            className={styles.siteFooterBrand}
            data-footer-reveal
          >
            <a
              href="#beranda"
              className={styles.siteFooterLogo}
              aria-label="Bungkus Indonesia - Beranda"
            >
              <Image
                src="/images/brand/logo_bungkus.png"
                alt="Bungkus Indonesia"
                width={440}
                height={220}
              />
            </a>

            <p className={styles.siteFooterDescription}>
              Partner solusi kemasan untuk membantu bisnis
              menghadirkan produk yang lebih menarik,
              profesional, dan berkesan.
            </p>

            {/* WHATSAPP LIQUID GLASS CTA */}
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.siteFooterCta}
              onPointerMove={(event) => {
                if (event.pointerType === "touch") return;

                const rect =
                  event.currentTarget.getBoundingClientRect();

                event.currentTarget.style.setProperty(
                  "--footer-glass-x",
                  `${event.clientX - rect.left}px`
                );

                event.currentTarget.style.setProperty(
                  "--footer-glass-y",
                  `${event.clientY - rect.top}px`
                );
              }}
              onPointerLeave={(event) => {
                event.currentTarget.style.setProperty(
                  "--footer-glass-x",
                  "50%"
                );

                event.currentTarget.style.setProperty(
                  "--footer-glass-y",
                  "50%"
                );
              }}
            >
              <span className={styles.siteFooterCtaIcon}>
                <MessageCircle size={19} strokeWidth={1.8} />
              </span>

              <span className={styles.siteFooterCtaLabel}>
                Konsultasi via WhatsApp
              </span>

              <ArrowUpRight
                size={18}
                className={styles.siteFooterCtaArrow}
              />
            </a>
          </div>

          {/* NAVIGATION */}
          <nav
            className={styles.siteFooterNav}
            aria-label="Navigasi footer"
          >

            {/* JELAJAHI */}
            <div
              className={styles.siteFooterNavGroup}
              data-footer-reveal
            >
              <h3 className={styles.siteFooterNavTitle}>
                Jelajahi
              </h3>

              <a href="#beranda" className={styles.siteFooterNavLink}>
                Beranda
              </a>

              <a
                href="#brand-introduction"
                className={styles.siteFooterNavLink}
              >
                Tentang Kami
              </a>

              <a href="#produk" className={styles.siteFooterNavLink}>
                Produk
              </a>

              <a
                href="#our-capabilities"
                className={styles.siteFooterNavLink}
              >
                Kapabilitas
              </a>

              <a
                href="#client-testimonials"
                className={styles.siteFooterNavLink}
              >
                Testimoni
              </a>
            </div>

            {/* PERUSAHAAN */}
            <div
              className={styles.siteFooterNavGroup}
              data-footer-reveal
            >
              <h3 className={styles.siteFooterNavTitle}>
                Perusahaan
              </h3>

              <a
                href="#meet-our-team"
                className={styles.siteFooterNavLink}
              >
                Tim Kami
              </a>

              <a
                href="#our-partners"
                className={styles.siteFooterNavLink}
              >
                Mitra Kami
              </a>
            </div>

            {/* HUBUNGI KAMI */}
            <div
              className={styles.siteFooterNavGroup}
              data-footer-reveal
            >
              <h3 className={styles.siteFooterNavTitle}>
                Hubungi Kami
              </h3>

              <a
                href={`https://wa.me/${contactWhatsApp}`}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.siteFooterNavLink}
              >
                WhatsApp
              </a>

              <a
                href={`mailto:${contactEmail}`}
                className={styles.siteFooterNavLink}
              >
                Email
              </a>

              <a
                href={contactMaps}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.siteFooterNavLink}
              >
                Lokasi Kami
              </a>
            </div>

          </nav>
        </div>

        {/* E-COMMERCE + SOCIAL MEDIA */}
        <div
          className={styles.siteFooterChannels}
          data-footer-reveal
        >
          <div className={styles.siteFooterChannelsHeading}>
            <h3>Belanja & Ikuti Kami</h3>

            <p>
              Temukan produk dan informasi terbaru
              Bungkus Indonesia melalui kanal resmi kami.
            </p>
          </div>

          <div className={styles.siteFooterChannelsLinks}>

            {/* SHOPEE */}
            <a
              href="https://shopee.co.id/bungkuspackagingonline"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Kunjungi Shopee Bungkus Indonesia"
              className={styles.siteFooterChannelLink}
            >
              <ShoppingBag size={17} />
              <span>Shopee</span>
              <ArrowUpRight size={14} />
            </a>

            {/* INSTAGRAM */}
            <a
              href="https://www.instagram.com/bungkusindonesia/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Kunjungi Instagram Bungkus Indonesia"
              className={styles.siteFooterChannelLink}
            >
              <svg
  width="17"
  height="17"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  strokeWidth="1.8"
  strokeLinecap="round"
  strokeLinejoin="round"
  aria-hidden="true"
>
  <rect x="3" y="3" width="18" height="18" rx="5" />
  <circle cx="12" cy="12" r="4" />
  <circle
    cx="17.5"
    cy="6.5"
    r="0.8"
    fill="currentColor"
    stroke="none"
  />
</svg>
              <span>Instagram</span>
              <ArrowUpRight size={14} />
            </a>

            {/* TIKTOK */}
            <a
              href="https://www.tiktok.com/@bungkusindonesia"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Kunjungi TikTok Bungkus Indonesia"
              className={styles.siteFooterChannelLink}
            >
              <Music2 size={17} />
              <span>TikTok</span>
              <ArrowUpRight size={14} />
            </a>

          </div>
        </div>

        {/* COPYRIGHT + LEGAL */}
        <div
          className={styles.siteFooterBottom}
          data-footer-reveal
        >
          <p>
            © {currentYear} Bungkus Indonesia.
            Hak cipta dilindungi.
          </p>

          <div className={styles.siteFooterLegal}>
            <a
              href="/kebijakan-privasi"
              className={styles.siteFooterLegalLink}
            >
              Kebijakan Privasi
            </a>

            <a
              href="/syarat-ketentuan"
              className={styles.siteFooterLegalLink}
            >
              Syarat & Ketentuan
            </a>

            <a
              href="#beranda"
              className={styles.siteFooterBackToTop}
            >
              Kembali ke atas
              <ArrowUpRight size={14} />
            </a>
          </div>
        </div>

      </div>
    </footer>
  );
}


"use client";

import Link from "next/link";

import {
  ArrowLeft,
  ArrowUpRight,
  Package,
  Users,
  Handshake,
  MessageSquareQuote,
  Building2,
  Contact,
} from "lucide-react";

import GlassCard from "../GlassCard";

import styles from "../dashboard.module.css";

// ============================================
// CONTENT MANAGEMENT MODULES
// ============================================

const modules = [
  {
    title: "Kelola Produk",
    description:
      "Kelola katalog produk, gambar, deskripsi, kategori, dan status publikasi.",
    icon: Package,
    href: "/admin/dashboard/content/products",
    available: true,
  },
  {
    title: "Kelola Anggota Tim",
    description:
      "Kelola profil anggota tim perusahaan.",
    icon: Users,
    href: "/admin/dashboard/content/team",
    available: true,
  },
  {
    title: "Kelola Partner",
    description:
      "Kelola logo dan informasi mitra perusahaan.",
    icon: Handshake,
    href: "/admin/dashboard/content/partners",
    available: true,
  },
  {
    title: "Kelola Testimonial",
    description:
      "Kelola ulasan pelanggan dan testimoni perusahaan.",
    icon: MessageSquareQuote,
    href: "/admin/dashboard/content/testimonials",
    available: true,
  },
  {
    title: "Kelola Kapabilitas",
    description:
      "Kelola informasi kapabilitas perusahaan, termasuk judul, deskripsi, gambar, dan urutan tampilan.",
    icon: Building2,
    href: "/admin/dashboard/content/company",
    available: true,
  },
  {
    title: "Edit Kontak",
    description:
      "Kelola WhatsApp, email, alamat, dan informasi kontak.",
    icon: Contact,
    href: "/admin/dashboard/content/contact",
    available: false,
  },
];

export default function ContentManagementPage() {

  return (
    <div className={styles.dashboard}>

      <Link
        href="/admin/dashboard"
        className={styles.backLink}
      >
        <ArrowLeft size={16} />
        Kembali ke Dashboard
      </Link>

      <div className={styles.pageHeading}>
        <div>
          <h1>Content Management</h1>
          <p>
            Kelola seluruh konten Company Profile
            Bungkus Indonesia.
          </p>
        </div>
      </div>

      <div className={styles.contentGrid}>

        {modules.map((item, index) => {
          const Icon = item.icon;

          return (
            <GlassCard
              key={item.title}
              className={styles.moduleCard}
              delay={index * 0.07}
            >

              <div className={styles.moduleIcon}>
                <Icon size={25} />
              </div>

              <h2>{item.title}</h2>

              <p>{item.description}</p>

              {item.available ? (
                <Link
                  href={item.href}
                  className={styles.secondaryButton}
                  style={{ marginTop: "auto" }}
                >
                  Kelola Konten

                  <ArrowUpRight size={17} />
                </Link>
              ) : (
                <span className={styles.pendingLabel}>
                  Dalam pengembangan
                </span>
              )}

            </GlassCard>
          );
        })}

      </div>

    </div>
  );
}

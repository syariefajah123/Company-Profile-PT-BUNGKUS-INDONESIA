
"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import Link from "next/link";
import Image from "next/image";

import { motion } from "motion/react";

import {
  ArrowLeft,
  Plus,
  Search,
  Package,
  CircleCheck,
  CircleMinus,
  Pencil,
  Trash2,
  LoaderCircle,
  RefreshCw,
  X,
} from "lucide-react";

import { createClient } from "@/lib/supabase/client";

import GlassCard from "../../GlassCard";

import {
  type Product,
  removeUnusedImage,
  PRODUCTS_ROUTE,
} from "./ProductForm";

import dashboardStyles from "../../dashboard.module.css";
import styles from "./products.module.css";

export default function ProductsPage() {
  const supabase = useMemo(() => createClient(), []);

  const [products, setProducts] = useState<Product[]>([]);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [category, setCategory] = useState("all");

  const [loading, setLoading] = useState(true);
  const [loadVersion, setLoadVersion] = useState(0);

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [selectedProduct, setSelectedProduct] =
    useState<Product | null>(null);

  const [deleting, setDeleting] = useState(false);

  const deleteLock = useRef(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  // ========================================
  // FETCH PRODUCTS
  // ========================================

  useEffect(() => {
    let cancelled = false;

    const loadProducts = async () => {
      setLoading(true);
      setError("");

      try {
        const { data, error } = await supabase
          .from("products")
          .select("*")
          .order("display_order", { ascending: true })
          .order("id", { ascending: true });

        if (error) throw error;

        if (!cancelled) {
          setProducts((data ?? []) as Product[]);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Gagal mengambil data produk."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void loadProducts();

    return () => {
      cancelled = true;
    };

  }, [supabase, loadVersion]);

  // ========================================
  // PRODUCT STATISTICS
  // ========================================

  const totalProducts = products.length;

  const activeProducts = products.filter(
    (product) => product.is_active
  ).length;

  const inactiveProducts =
    totalProducts - activeProducts;

  const stats = [
    {
      label: "Total Produk",
      value: totalProducts,
      icon: Package,
      color: "blue",
    },
    {
      label: "Produk Aktif",
      value: activeProducts,
      icon: CircleCheck,
      color: "green",
    },
    {
      label: "Produk Tidak Aktif",
      value: inactiveProducts,
      icon: CircleMinus,
      color: "gray",
    },
  ];

  // ========================================
  // SEARCH & FILTER
  // ========================================

  const categories = useMemo(
    () =>
      Array.from(
        new Set(products.map((product) => product.category))
      ).sort(),
    [products]
  );

  const filteredProducts = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return products.filter((product) => {
      const matchesSearch =
        product.title.toLowerCase().includes(keyword) ||
        product.description.toLowerCase().includes(keyword) ||
        product.category.toLowerCase().includes(keyword);

      const matchesStatus =
        status === "all" ||
        (status === "active" && product.is_active) ||
        (status === "inactive" && !product.is_active);

      const matchesCategory =
        category === "all" ||
        product.category === category;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesCategory
      );
    });
  }, [products, search, status, category]);

  // ========================================
  // DELETE PRODUCT DIALOG
  // ========================================

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    if (selectedProduct && !dialog.open) {
      dialog.showModal();
    }

    if (!selectedProduct && dialog.open) {
      dialog.close();
    }

  }, [selectedProduct]);

  // ========================================
  // DELETE PRODUCT
  // ========================================

  const handleDelete = async () => {
    if (!selectedProduct || deleteLock.current) return;

    deleteLock.current = true;
    setDeleting(true);
    setError("");
    setNotice("");

    const product = selectedProduct;

    try {
      const { error } = await supabase
        .from("products")
        .delete()
        .eq("id", product.id)
        .select("id")
        .single();

      if (error) {
        throw new Error(error.message);
      }

      setProducts((current) =>
        current.filter((item) => item.id !== product.id)
      );

      setSelectedProduct(null);

      // Delete image only after database deletion succeeds.
      // Shared images must not be removed.

      const warning = await removeUnusedImage(
        supabase,
        product.image_url
      );

      setNotice(
        warning
          ? `Produk berhasil dihapus. ${warning}`
          : "Produk berhasil dihapus."
      );

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Gagal menghapus produk."
      );

      setSelectedProduct(null);

    } finally {
      setDeleting(false);
      deleteLock.current = false;
    }
  };

  return (
    <div className={dashboardStyles.dashboard}>

      {/* Page heading */}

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
            <h1>Manajemen Produk</h1>
            <p>
              Kelola katalog dan publikasi produk
              Company Profile.
            </p>
          </div>

          <Link
            href={`${PRODUCTS_ROUTE}/new`}
            className={dashboardStyles.primaryButton}
          >
            <Plus size={18} />
            Tambah Produk
          </Link>
        </div>
      </div>

      {/* Statistics */}

      <div className={dashboardStyles.statsGrid}>
        {stats.map((stat, index) => {
          const Icon = stat.icon;

          return (
            <GlassCard
              key={stat.label}
              className={styles.statCard}
              delay={index * 0.08}
            >
              <div
                className={dashboardStyles.statIcon}
                data-color={stat.color}
              >
                <Icon size={22} />
              </div>

              <div className={dashboardStyles.statBody}>
                <span className={dashboardStyles.statLabel}>
                  {stat.label}
                </span>

                <motion.strong
                  key={stat.value}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={dashboardStyles.statValue}
                >
                  {loading ? "—" : stat.value}
                </motion.strong>
              </div>
            </GlassCard>
          );
        })}
      </div>

      {/* Feedback */}

      {notice && (
        <div className={styles.successMessage} role="status">
          <CircleCheck size={18} />
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice("")}
            aria-label="Tutup notifikasi"
            className={styles.closeButton}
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

      {/* Product table */}

      <GlassCard delay={0.2} interactive={false}>
        <div className={styles.tableHeader}>
          <div className={dashboardStyles.panelHeading}>
            <h2>Daftar Produk</h2>
            <p>
              {!loading
                ? `${filteredProducts.length} produk ditampilkan`
                : "Memuat data produk..."}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setLoadVersion((value) => value + 1)}
            className={styles.iconButton}
            title="Muat ulang data"
            aria-label="Muat ulang data"
            disabled={loading}
          >
            <RefreshCw
              size={18}
              className={
                loading ? dashboardStyles.spinner : undefined
              }
            />
          </button>
        </div>

        {/* Search and filter */}

        <div className={styles.toolbar}>
          <div className={styles.searchBox}>
            <Search size={18} />

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari produk..."
              aria-label="Cari produk"
            />
          </div>

          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className={styles.filterInput}
            aria-label="Filter kategori"
          >
            <option value="all">Semua Kategori</option>

            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className={styles.filterInput}
            aria-label="Filter status"
          >
            <option value="all">Semua Status</option>
            <option value="active">Aktif</option>
            <option value="inactive">Nonaktif</option>
          </select>
        </div>

        {loading ? (
          <div className={styles.loadingState}>
            <LoaderCircle
              size={28}
              className={dashboardStyles.spinner}
            />
            Memuat produk...
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className={styles.loadingState}>
            <Package size={32} />
            <p>Tidak ada produk yang ditemukan.</p>

            {products.length === 0 && (
              <Link
                href={`${PRODUCTS_ROUTE}/new`}
                className={dashboardStyles.primaryButton}
              >
                <Plus size={16} />
                Tambah Produk
              </Link>
            )}
          </div>
        ) : (
          <div className={styles.tableWrapper}>
            <table className={styles.productTable}>
              <thead>
                <tr>
                  <th>Produk</th>
                  <th>Kategori</th>
                  <th>Urutan</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>

              <tbody>
                {filteredProducts.map((product, index) => (
                  <motion.tr
                    key={product.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{
                      delay: Math.min(index * 0.025, 0.3),
                    }}
                  >
                    <td>
                      <div className={styles.productInfo}>
                        <div className={styles.productImage}>
                          <Image
                            src={product.image_url}
                            alt={product.title}
                            width={64}
                            height={64}
                            unoptimized
                            className={styles.thumbnail}
                          />
                        </div>

                        <div className={styles.productText}>
                          <strong>{product.title}</strong>
                          <p>{product.description}</p>
                        </div>
                      </div>
                    </td>

                    <td>{product.category}</td>

                    <td>{product.display_order}</td>

                    <td>
                      <span
                        className={
                          product.is_active
                            ? styles.activeBadge
                            : styles.inactiveBadge
                        }
                      >
                        <span />
                        {product.is_active ? "Aktif" : "Nonaktif"}
                      </span>
                    </td>

                    <td>
                      <div className={styles.actions}>
                        <Link
                          href={`${PRODUCTS_ROUTE}/${product.id}`}
                          className={styles.iconButton}
                          aria-label={`Edit ${product.title}`}
                          title="Edit produk"
                        >
                          <Pencil size={16} />
                        </Link>

                        <button
                          type="button"
                          className={styles.deleteButton}
                          aria-label={`Hapus ${product.title}`}
                          title="Hapus produk"
                          onClick={() => setSelectedProduct(product)}
                          disabled={deleting}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </GlassCard>

      {/* Delete confirmation */}

      <dialog
        ref={dialogRef}
        className={styles.deleteDialog}
        aria-labelledby="delete-product-title"
        onCancel={(event) => {
          event.preventDefault();

          if (!deleting) {
            setSelectedProduct(null);
          }
        }}
      >
        {selectedProduct && (
          <div className={styles.dialogContent}>
            <div className={styles.dangerIcon}>
              <Trash2 size={25} />
            </div>

            <h2 id="delete-product-title">
              Hapus Produk?
            </h2>

            <p>
              Produk <strong>{selectedProduct.title}</strong>{" "}
              akan dihapus dari Company Profile. Tindakan
              ini tidak dapat dibatalkan.
            </p>

            <div className={styles.formActions}>
              <button
                type="button"
                className={styles.cancelButton}
                onClick={() => setSelectedProduct(null)}
                disabled={deleting}
              >
                Batal
              </button>

              <button
                type="button"
                className={styles.dangerButton}
                onClick={handleDelete}
                disabled={deleting}
              >
                {deleting && (
                  <LoaderCircle
                    size={16}
                    className={dashboardStyles.spinner}
                  />
                )}

                {deleting ? "Menghapus..." : "Hapus Produk"}
              </button>
            </div>
          </div>
        )}
      </dialog>

    </div>
  );
}

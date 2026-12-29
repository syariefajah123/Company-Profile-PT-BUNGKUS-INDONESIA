"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "motion/react";

import {
  ArrowLeft,
  Plus,
  Search,
  Users,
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
  type TeamMember,
  removeUnusedTeamImage,
  TEAM_ROUTE,
} from "./TeamForm";

import dashboardStyles from "../../dashboard.module.css";
import styles from "./team.module.css";

export default function TeamPage() {
  const supabase = useMemo(() => createClient(), []);

  const [members, setMembers] = useState<TeamMember[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");

  const [loading, setLoading] = useState(true);
  const [loadVersion, setLoadVersion] = useState(0);

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [selectedMember, setSelectedMember] =
    useState<TeamMember | null>(null);

  const [deleting, setDeleting] = useState(false);

  const deleteLock = useRef(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  // ========================================
  // FETCH TEAM MEMBERS
  // ========================================

  useEffect(() => {
    let cancelled = false;

    const loadMembers = async () => {
      setLoading(true);
      setError("");

      try {
        const { data, error } = await supabase
          .from("team_members")
          .select("*")
          .order("display_order", { ascending: true })
          .order("name", { ascending: true });

        if (error) throw error;

        if (!cancelled) {
          setMembers((data ?? []) as TeamMember[]);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Gagal mengambil data anggota tim."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void loadMembers();

    return () => {
      cancelled = true;
    };
  }, [supabase, loadVersion]);

  // ========================================
  // TEAM STATISTICS
  // ========================================

  const totalMembers = members.length;

  const activeMembers = members.filter(
    (member) => member.is_active
  ).length;

  const inactiveMembers =
    totalMembers - activeMembers;

  const stats = [
    {
      label: "Total Anggota",
      value: totalMembers,
      icon: Users,
      color: "blue",
    },
    {
      label: "Anggota Aktif",
      value: activeMembers,
      icon: CircleCheck,
      color: "green",
    },
    {
      label: "Tidak Aktif",
      value: inactiveMembers,
      icon: CircleMinus,
      color: "gray",
    },
  ];

  // ========================================
  // SEARCH & FILTER
  // ========================================

  const filteredMembers = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return members.filter((member) => {
      const matchesSearch =
        member.name.toLowerCase().includes(keyword) ||
        member.role.toLowerCase().includes(keyword);

      const matchesStatus =
        status === "all" ||
        (status === "active" && member.is_active) ||
        (status === "inactive" && !member.is_active);

      return matchesSearch && matchesStatus;
    });
  }, [members, search, status]);

  // ========================================
  // DELETE DIALOG
  // ========================================

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    if (selectedMember && !dialog.open) {
      dialog.showModal();
    }

    if (!selectedMember && dialog.open) {
      dialog.close();
    }
  }, [selectedMember]);

  // ========================================
  // DELETE TEAM MEMBER
  // ========================================

  const handleDelete = async () => {
    if (!selectedMember || deleteLock.current) return;

    deleteLock.current = true;

    setDeleting(true);
    setError("");
    setNotice("");

    const member = selectedMember;

    try {
      const { error } = await supabase
        .from("team_members")
        .delete()
        .eq("id", member.id)
        .select("id")
        .single();

      if (error) {
        throw new Error(error.message);
      }

      setMembers((current) =>
        current.filter((item) => item.id !== member.id)
      );

      setSelectedMember(null);

      const warning = await removeUnusedTeamImage(
        supabase,
        member.image_url
      );

      setNotice(
        warning
          ? `Anggota berhasil dihapus. ${warning}`
          : "Anggota tim berhasil dihapus."
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Gagal menghapus anggota tim."
      );

      setSelectedMember(null);
    } finally {
      setDeleting(false);
      deleteLock.current = false;
    }
  };

  // ========================================
  // RENDER
  // ========================================

  return (
    <div className={dashboardStyles.dashboard}>

      {/* PAGE HEADING */}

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
            <h1>Manajemen Anggota Tim</h1>

            <p>
              Kelola nama, jabatan, dan foto anggota
              tim perusahaan.
            </p>
          </div>

          <Link
            href={`${TEAM_ROUTE}/new`}
            className={dashboardStyles.primaryButton}
          >
            <Plus size={18} />
            Tambah Anggota
          </Link>

        </div>
      </div>

      {/* STATISTICS */}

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

      {/* SUCCESS NOTIFICATION */}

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

      {/* ERROR NOTIFICATION */}

      {error && (
        <div
          className={dashboardStyles.errorBanner}
          role="alert"
        >
          {error}
        </div>
      )}

      {/* TEAM TABLE */}

      <GlassCard delay={0.2} interactive={false}>

        <div className={styles.tableHeader}>

          <div className={dashboardStyles.panelHeading}>

            <h2>Daftar Anggota Tim</h2>

            <p>
              {!loading
                ? `${filteredMembers.length} anggota ditampilkan`
                : "Memuat data anggota tim..."}
            </p>

          </div>

          <button
            type="button"
            onClick={() =>
              setLoadVersion((value) => value + 1)
            }
            className={styles.iconButton}
            title="Muat ulang data"
            aria-label="Muat ulang data"
            disabled={loading}
          >
            <RefreshCw
              size={18}
              className={
                loading
                  ? dashboardStyles.spinner
                  : undefined
              }
            />
          </button>

        </div>

        {/* SEARCH */}

        <div className={styles.toolbar}>

          <div className={styles.searchBox}>

            <Search size={18} />

            <input
              type="search"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Cari nama atau jabatan..."
              aria-label="Cari anggota tim"
            />

          </div>

          {/* FILTER STATUS */}

          <select
            value={status}
            onChange={(event) =>
              setStatus(event.target.value)
            }
            className={styles.filterInput}
            aria-label="Filter status anggota"
          >
            <option value="all">Semua Status</option>
            <option value="active">Aktif</option>
            <option value="inactive">Nonaktif</option>
          </select>

        </div>

        {/* LOADING */}

        {loading ? (

          <div className={styles.loadingState}>
            <LoaderCircle
              size={28}
              className={dashboardStyles.spinner}
            />
            Memuat anggota tim...
          </div>

        ) : filteredMembers.length === 0 ? (

          /* EMPTY STATE */

          <div className={styles.loadingState}>

            <Users size={32} />

            <p>Tidak ada anggota tim yang ditemukan.</p>

            {members.length === 0 && (
              <Link
                href={`${TEAM_ROUTE}/new`}
                className={dashboardStyles.primaryButton}
              >
                <Plus size={16} />
                Tambah Anggota
              </Link>
            )}

          </div>

        ) : (

          /* TABLE */

          <div className={styles.tableWrapper}>

            <table className={styles.teamTable}>

              <thead>
                <tr>
                  <th>Anggota</th>
                  <th>Jabatan</th>
                  <th>Urutan</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>

              <tbody>

                {filteredMembers.map((member, index) => (

                  <motion.tr
                    key={member.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{
                      delay: Math.min(index * 0.025, 0.3),
                    }}
                  >

                    <td>

                      <div className={styles.memberInfo}>

                        <div className={styles.memberImage}>

                          {member.image_url ? (

                            <Image
                              src={member.image_url}
                              alt={member.name}
                              width={64}
                              height={64}
                              unoptimized
                              className={styles.thumbnail}
                            />

                          ) : (

                            <Users size={22} />

                          )}

                        </div>

                        <strong>{member.name}</strong>

                      </div>

                    </td>

                    <td>{member.role}</td>

                    <td>{member.display_order}</td>

                    <td>

                      <span
                        className={
                          member.is_active
                            ? styles.activeBadge
                            : styles.inactiveBadge
                        }
                      >
                        <span />
                        {member.is_active ? "Aktif" : "Nonaktif"}
                      </span>

                    </td>

                    <td>

                      <div className={styles.actions}>

                        <Link
                          href={`${TEAM_ROUTE}/${member.id}`}
                          className={styles.iconButton}
                          aria-label={`Edit ${member.name}`}
                          title="Edit anggota"
                        >
                          <Pencil size={16} />
                        </Link>

                        <button
                          type="button"
                          className={styles.deleteButton}
                          aria-label={`Hapus ${member.name}`}
                          title="Hapus anggota"
                          onClick={() =>
                            setSelectedMember(member)
                          }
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

      {/* DELETE CONFIRMATION */}

      <dialog
        ref={dialogRef}
        className={styles.deleteDialog}
        aria-labelledby="delete-team-title"
        onCancel={(event) => {
          event.preventDefault();

          if (!deleting) {
            setSelectedMember(null);
          }
        }}
      >

        {selectedMember && (

          <div className={styles.dialogContent}>

            <div className={styles.dangerIcon}>
              <Trash2 size={25} />
            </div>

            <h2 id="delete-team-title">
              Hapus Anggota Tim?
            </h2>

            <p>
              Anggota <strong>{selectedMember.name}</strong>{" "}
              akan dihapus dari Company Profile.
              Tindakan ini tidak dapat dibatalkan.
            </p>

            <div className={styles.formActions}>

              <button
                type="button"
                className={styles.cancelButton}
                onClick={() => setSelectedMember(null)}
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

                {deleting
                  ? "Menghapus..."
                  : "Hapus Anggota"}
              </button>

            </div>

          </div>

        )}

      </dialog>

    </div>
  );
}
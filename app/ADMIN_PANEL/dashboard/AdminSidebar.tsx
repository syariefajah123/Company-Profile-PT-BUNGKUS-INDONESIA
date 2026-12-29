
"use client";

import Link from "next/link";

import {
  LayoutDashboard,
  LayoutGrid,
  PackageSearch,
  LogOut,
  LoaderCircle,
} from "lucide-react";

import { motion } from "motion/react";

import styles from "./dashboard.module.css";

interface AdminSidebarProps {
  active: "dashboard" | "content" | "orders";
  onLogout: () => void;
  loggingOut: boolean;
}

const navigation = [
  {
    id: "dashboard",
    label: "Dashboard",
    href: "/admin/dashboard",
    icon: LayoutDashboard,
  },
  {
    id: "content",
    label: "Content Management",
    href: "/admin/dashboard/content",
    icon: LayoutGrid,
  },
] as const;

export default function AdminSidebar({
  active,
  onLogout,
  loggingOut,
}: AdminSidebarProps) {
  return (
    <motion.aside
      className={styles.sidebar}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
    >
      <nav
        className={styles.sidebarNavigation}
        aria-label="Admin navigation"
      >
        {navigation.map((item) => {
          const Icon = item.icon;

          const selected =
            active === item.id;

          return (
            <Link
              key={item.id}
              href={item.href}
              title={item.label}
              aria-label={item.label}
              aria-current={
                selected ? "page" : undefined
              }
              className={`${styles.dockButton} ${
                selected
                  ? styles.dockButtonActive
                  : ""
              }`}
            >
              {selected && (
                <motion.span
                  layoutId="sidebar-active"
                  className={styles.dockIndicator}
                  transition={{
                    type: "spring",
                    stiffness: 400,
                    damping: 32,
                  }}
                />
              )}

              <motion.span
                className={styles.dockIcon}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                <Icon
                  size={22}
                  strokeWidth={1.8}
                />
              </motion.span>
            </Link>
          );
        })}

        {/* Tracking Order - future module */}

        <span
          className={styles.dockDisabled}
          title="Order Tracking — Coming Soon"
          aria-label="Order Tracking belum tersedia"
        >
          <PackageSearch
            size={22}
            strokeWidth={1.8}
          />
        </span>
      </nav>

      <div className={styles.sidebarDivider} />

      {/* Logout */}

      <motion.button
        type="button"
        className={styles.logoutButton}
        onClick={onLogout}
        disabled={loggingOut}
        aria-label="Logout"
        title="Logout"
        whileTap={{ scale: 0.9 }}
      >
        {loggingOut ? (
          <LoaderCircle
            size={21}
            className={styles.spinner}
          />
        ) : (
          <LogOut
            size={21}
            strokeWidth={1.8}
          />
        )}
      </motion.button>
    </motion.aside>
  );
}

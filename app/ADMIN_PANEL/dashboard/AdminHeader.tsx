
"use client";

import Image from "next/image";
import Link from "next/link";

import {
  LayoutDashboard,
  LayoutGrid,
  PackageSearch,
  UserRound,
} from "lucide-react";

import { motion } from "motion/react";

import styles from "./dashboard.module.css";

interface AdminHeaderProps {
  active: "dashboard" | "content" | "orders";
  email: string;
}

const tabs = [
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

export default function AdminHeader({
  active,
  email,
}: AdminHeaderProps) {
  return (
    <motion.header
      className={styles.header}
      initial={{
        opacity: 0,
        y: -15,
      }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: 0.7,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      {/* Brand */}

      <Link
        href="/admin/dashboard"
        className={styles.headerBrand}
      >
        <Image
          src="/images/brand/logo_bungkus.png"
          alt="Bungkus Indonesia"
          width={440}
          height={180}
          priority
          className={styles.headerLogo}
        />

        <span>Admin Workspace</span>
      </Link>

      {/* Animated horizontal navigation */}

      <nav
        className={styles.headerNavigation}
        aria-label="Primary navigation"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;

          const selected =
            active === tab.id;

          return (
            <Link
              key={tab.id}
              href={tab.href}
              aria-current={
                selected ? "page" : undefined
              }
              className={`${styles.headerTab} ${
                selected
                  ? styles.headerTabActive
                  : ""
              }`}
            >
              {selected && (
                <motion.span
                  layoutId="header-active"
                  className={styles.tabIndicator}
                  transition={{
                    type: "spring",
                    stiffness: 380,
                    damping: 36,
                  }}
                />
              )}

              <Icon size={17} />

              <span>{tab.label}</span>
            </Link>
          );
        })}

        <span
          className={styles.headerTabDisabled}
          title="Order Tracking — Coming Soon"
        >
          <PackageSearch size={17} />

          <span>Order Tracking</span>
        </span>
      </nav>

      {/* Administrator profile */}

      <div className={styles.profile}>
        <div className={styles.profileAvatar}>
          <UserRound
            size={21}
            strokeWidth={1.7}
          />
        </div>

        <div className={styles.profileInformation}>
          <strong>Super Admin</strong>
          <span title={email}>{email}</span>
        </div>
      </div>
    </motion.header>
  );
}

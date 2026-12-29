import { Suspense, type ReactNode } from "react";

import AdminShell from "./AdminShell";

interface DashboardLayoutProps {
  children: ReactNode;
}

export default function DashboardLayout({
  children,
}: DashboardLayoutProps) {
  return (
    <Suspense fallback={null}>
      <AdminShell>
        {children}
      </AdminShell>
    </Suspense>
  );
}
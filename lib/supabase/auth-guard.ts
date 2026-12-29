
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function requireSuperAdmin() {
  const supabase = await createClient();

  // 1. Validasi JWT.
  const { data: claimsData, error: claimsError } =
    await supabase.auth.getClaims();

  if (claimsError || !claimsData?.claims?.sub) {
    redirect("/admin/login");
  }

  // 2. Ambil identitas terbaru dari Supabase Auth.
  const { data: userData, error: userError } =
    await supabase.auth.getUser();

  if (userError || !userData.user) {
    redirect("/admin/login");
  }

  // 3. Periksa role dari app_metadata.
  const role = userData.user.app_metadata?.role;

  if (role !== "super_admin") {
    redirect("/admin/login?error=unauthorized");
  }

  // 4. Periksa tingkat autentikasi MFA.
  const assuranceLevel = claimsData.claims.aal;

  if (assuranceLevel !== "aal2") {
    redirect("/admin/mfa");
  }

  // 5. Pengguna telah lolos seluruh pemeriksaan.
  return {
    user: userData.user,
    role: "super_admin" as const,
  };
}

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,

  partialPrefetching: true,

  // ===========================================
  // SUPABASE STORAGE IMAGE CONFIGURATION
  // ===========================================


images: {
  remotePatterns: [
    {
      protocol: "https",
      hostname: "ygyhdtompncnklizvoih.supabase.co",
      pathname:
        "/storage/v1/object/public/cms-product-images/**",
    },
    {
      protocol: "https",
      hostname: "ygyhdtompncnklizvoih.supabase.co",
      pathname:
        "/storage/v1/object/public/cms-company-assets/**",
    },
  ],
},


  // ===========================================
  // ADMIN PANEL REDIRECTS
  // ===========================================

  async redirects() {
    return [
      {
        source: "/ADMIN_PANEL/:path*",

        destination: "/admin/:path*",

        permanent: false,
      },
    ];
  },

  // ===========================================
  // ADMIN PANEL REWRITES
  // ===========================================

  async rewrites() {
    return [
      {
        source: "/admin/:path*",

        destination: "/ADMIN_PANEL/:path*",
      },
    ];
  },
};

export default nextConfig;
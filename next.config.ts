import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      bodySizeLimit: "4mb",
      // في التطوير فقط: نفق المعاينة يعيد كتابة المضيف، فنسمح بنطاقات المعاينة.
      ...(process.env.NODE_ENV === "production"
        ? {}
        : { allowedOrigins: ["*.freebuff.site", "*.agent37.app", "*.e2b.app", "localhost:3000"] }),
    },
  },
};

export default nextConfig;

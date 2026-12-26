/** @type {import('next').NextConfig} */
const backendUrl = process.env.BACKEND_URL
  ? process.env.BACKEND_URL.replace(/\/+$/, "")
  : "";

const nextConfig = {
  images: {
    // Load images directly from Cloudinary CDN (Vercel Services sub-service skips /_next/image)
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com"
      }
    ]
  },
  async rewrites() {
    if (!backendUrl) return [];
    return [
      {
        source: "/api/:path*",
        destination: `${backendUrl}/api/:path*`
      }
    ];
  }
};

export default nextConfig;

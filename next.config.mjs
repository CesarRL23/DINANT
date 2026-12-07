/** @type {import('next').NextConfig} */
const nextConfig = {
  async headers() {
    return [
      {
        // Permite usar la cámara en el sitio
        source: "/(.*)",
        headers: [{ key: "Permissions-Policy", value: "camera=(self)" }],
      },
    ];
  },
};

export default nextConfig;

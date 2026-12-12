/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // standalone：把 Node 服务端打成自包含产物，容器部署（CloudBase Run / Docker）用得上。
  // Vercel 会忽略这个选项，不影响一键部署。
  output: 'standalone',
};

export default nextConfig;

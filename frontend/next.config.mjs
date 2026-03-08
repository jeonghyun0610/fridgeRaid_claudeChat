/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'www.foodsafetykorea.go.kr',
      },
      {
        protocol: 'http',
        hostname: 'www.foodsafetykorea.go.kr',
      },
    ],
  },
};

export default nextConfig;

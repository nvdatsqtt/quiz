/** @type {import('next').NextConfig} */
const nextConfig = {
  // Tối ưu bóc tách barrel import của react-icons để tránh nạp toàn bộ >1.600 SVG (~4.4 MB) vào mỗi chunk dev
  experimental: {
    optimizePackageImports: ["react-icons", "react-icons/fa"],
  },
  webpack: (config, { dev, isServer }) => {
    if (dev) {
      // Dùng bộ nhớ RAM cho cache dev nhằm tránh nghẽn I/O ghi hàng trăm MB tệp nhỏ xuống phân vùng NTFS FUSE (fuseblk)
      config.cache = { type: "memory" };
      if (!isServer && config.output) {
        // Tăng ngưỡng chờ tải chunk phía trình duyệt khi biên dịch lần đầu ở môi trường dev
        config.output.chunkLoadTimeout = 120000;
      }
    }
    return config;
  },
};

export default nextConfig;

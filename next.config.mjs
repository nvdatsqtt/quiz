import path from "path";

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Tối ưu bóc tách barrel import của react-icons cho các gói icon phụ nếu có sử dụng
  experimental: {
    optimizePackageImports: ["react-icons", "react-icons/fa"],
  },
  webpack: (config, { dev, isServer }) => {
    // Trỏ trực tiếp react-icons/fa sang tập rút gọn (~40 KB) thay vì nạp toàn bộ 4.38 MB / 1.612 icon vào app/layout.js
    config.resolve = config.resolve || {};
    config.resolve.alias = {
      ...(config.resolve.alias || {}),
      "react-icons/fa$": path.resolve(process.cwd(), "src/lib/faIcons.js"),
    };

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

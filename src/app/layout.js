import { Be_Vietnam_Pro, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import "katex/dist/katex.min.css";
import { SpeedInsights } from "@vercel/speed-insights/next"
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { PointsProvider } from "@/context/PointsContext";
import { AuthProvider } from "@/context/AuthContext";
import { LoadingProvider } from "@/context/LoadingContext";

// Sử dụng Be Vietnam Pro và JetBrains Mono với subset vietnamese
// nhằm hiển thị đầy đủ các dấu thanh chồng tiếng Việt (ế, ề, ố, ầ, ấ...),
// khắc phục lỗi mất/lệch dấu của bộ font GeistVF mặc định.
const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-sans",
  display: "swap",
});
const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin", "vietnamese"],
  variable: "--font-mono",
  display: "swap",
});

export const viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export const metadata = {
  title: "Website trắc nghiệm",
  description: "Hệ thống ôn luyện trắc nghiệm nội bộ",
  icons: {
    icon: "/images/vietnam-flag.svg",
    apple: "/images/vietnam-flag.svg",
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="vi"
      className={`${beVietnamPro.variable} ${jetbrainsMono.variable}`}
    >
      <body className="font-sans antialiased">
        <AuthProvider>
          <PointsProvider>
            <LoadingProvider>
              <Header />
              <main className="min-h-screen">{children}</main>
              <SpeedInsights />
              <Footer />
            </LoadingProvider>
          </PointsProvider>
        </AuthProvider>
      </body>
    </html>
  );
}

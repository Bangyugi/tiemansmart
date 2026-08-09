import type { Metadata } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import "./globals.css";
import { ToastProvider } from "@/components/ui/toast/ToastProvider";

const beVietnamPro = Be_Vietnam_Pro({
  weight: ["400", "500", "600", "700"],
  subsets: ["vietnamese"],
  variable: "--font-be-vietnam-pro",
});

export const metadata: Metadata = {
  title: "Tiệm Ăn Smart | Hệ thống đặt cơm văn phòng thông minh",
  description: "Giải pháp quản lý, điều phối đơn hàng và đặt cơm văn phòng định kỳ thông minh tích hợp AI cho Tiệm Ăn Smart.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      className={`${beVietnamPro.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col bg-background-custom text-on-background font-sans">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}


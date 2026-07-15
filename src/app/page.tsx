import Link from "next/link";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background-custom p-6 text-center">
      <div className="max-w-xl rounded-2xl bg-surface-container-low p-8 shadow-xl border border-surface-container-high/50">
        {/* Logo/Icon Container */}
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary text-primary-fixed text-3xl font-bold shadow-md">
          S
        </div>
        
        {/* Title */}
        <h1 className="mb-3 text-3xl font-bold tracking-tight text-on-surface">
          Tiệm Ăn <span className="text-primary">Smart</span>
        </h1>
        
        {/* Subtitle */}
        <p className="mb-8 text-on-surface-variant text-base leading-relaxed">
          Hệ thống đặt cơm văn phòng thông minh dành cho doanh nghiệp đối tác. Tối ưu vận hành, thanh toán linh hoạt, tích hợp chatbot trợ lý AI tiện lợi.
        </p>

        {/* Buttons */}
        <div className="flex flex-col gap-4 sm:flex-row justify-center">
          <Link
            href="/login"
            className="inline-flex h-11 items-center justify-center rounded-xl bg-primary px-6 font-medium text-white transition-all hover:bg-primary-container hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
          >
            Đăng nhập hệ thống
          </Link>
          <Link
            href="/register"
            className="inline-flex h-11 items-center justify-center rounded-xl border border-outline-variant bg-surface-container-lowest px-6 font-medium text-on-surface transition-all hover:bg-surface-container hover:border-outline focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
          >
            Đăng ký tài khoản
          </Link>
        </div>

        {/* Footnote */}
        <div className="mt-8 border-t border-outline-variant/30 pt-6 text-xs text-outline">
          &copy; {new Date().getFullYear()} Tiệm Ăn Smart. All rights reserved.
        </div>
      </div>
    </div>
  );
}

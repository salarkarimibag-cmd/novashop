const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const { protocol, hostname, port, origin: apiOrigin } = new URL(apiUrl);

const isDev = process.env.NODE_ENV === "development";

// Content-Security-Policy: فهرست منابعی که مرورگر اجازه دارد برای این
// سایت بارگذاری یا اجرا کند. توکن ورود در localStorage است، پس اگر روزی
// یک آسیب‌پذیری XSS پیدا شود، این سیاست آخرین سد است: اسکریپتِ تزریق‌شده
// نمی‌تواند از دامنه‌ی دیگری کد بیاورد یا توکن را به سرور مهاجم بفرستد
// (connect-src فقط همین سایت و API خودمان را مجاز می‌کند).
//
// روش «بدون nonce» مستندات Next انتخاب شده: nonce همه‌ی صفحه‌ها را
// داینامیک می‌کند و کش CDN را از کار می‌اندازد. هزینه‌اش 'unsafe-inline'
// در script-src است که برای اسکریپت تم (layout.js) و اسکریپت‌های خودِ
// Next لازم است.
//
// همه‌ی تصاویر و فونت‌ها از خود سایت می‌آیند (public/ و next/font/local،
// و تصاویر API از بهینه‌ساز /_next/image)، پس 'self' کافی است. اگر
// منبع بیرونی جدیدی اضافه شود، باید اینجا هم اضافه شود.
const contentSecurityPolicy = [
  "default-src 'self'",
  // 'unsafe-eval' فقط در توسعه: React برای نشان دادن پشته‌ی خطای سرور
  // در مرورگر از eval استفاده می‌کند
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  // Swiper و sonner استایل را مستقیم روی المان‌ها می‌گذارند
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data:",
  "font-src 'self'",
  `connect-src 'self' ${apiOrigin}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  // هیچ سایتی نمی‌تواند این سایت را در iframe باز کند (clickjacking)
  "frame-ancestors 'none'",
  // در توسعه، API روی http://localhost است و ارتقا به https آن را می‌شکند
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  // مرورگر نوع فایل را از Content-Type می‌خواند، نه با حدس زدن محتوا
  { key: "X-Content-Type-Options", value: "nosniff" },
  // نسخه‌ی قدیمی‌ترِ frame-ancestors، برای مرورگرهایی که CSP را کامل نمی‌شناسند
  { key: "X-Frame-Options", value: "DENY" },
  // آدرس کامل صفحه (مثلاً /account/orders/<id>) به سایت‌های دیگر فرستاده نمی‌شود
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // سایت به این قابلیت‌های مرورگر نیاز ندارد، پس هیچ اسکریپتی هم نباید بگیردشان
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  // هدر X-Powered-By: Next.js فقط به مهاجم می‌گوید سایت با چه ساخته شده
  poweredByHeader: false,

  images: {
    // اگر بک‌اند آدرس کامل تصویر بدهد، next/image بدون این تنظیم خطا می‌دهد.
    // مقدار از NEXT_PUBLIC_API_URL خوانده می‌شود تا با تغییر محیط هماهنگ بماند.
    remotePatterns: [
      {
        protocol: protocol.replace(":", ""),
        hostname,
        port,
        pathname: "/**",
      },
    ],
  },

  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;

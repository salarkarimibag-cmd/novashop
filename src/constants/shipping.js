// سقف ارسال رایگان، فقط برای متن تبلیغاتی (بنر صفحه‌ی اول و بخش ویژگی‌ها).
//
// مبلغ‌های واقعی checkout (هزینه‌ی ارسال، مبلغ قابل پرداخت، مانده تا
// ارسال رایگان) اینجا حساب نمی‌شوند: سرور آن‌ها را همراه سبد خرید
// می‌فرستد (cartStore). این عدد فقط یک کپی از
// FREE_SHIPPING_THRESHOLD در src/utils/shipping.js بک‌اند است و اگر آنجا
// عوض شد، اینجا هم باید عوض شود، وگرنه بنر با فاکتور نمی‌خواند.
//
// بک‌اند فقط یک نرخ ثابت ارسال دارد و روش ارسال نمی‌شناسد، پس در فرانت
// هم نباید چند روش ارسال با قیمت‌های جداگانه نمایش داده شود.
export const FREE_SHIPPING_THRESHOLD = 5000000;

// آستانه به‌صورت متن کوتاه («۵ میلیون تومان») برای بنر و تبلیغات
function formatShortToman(amount) {
  if (amount % 1_000_000 === 0) {
    return `${(amount / 1_000_000).toLocaleString("fa-IR")} میلیون تومان`;
  }
  if (amount % 1_000 === 0) {
    return `${(amount / 1_000).toLocaleString("fa-IR")} هزار تومان`;
  }
  return `${amount.toLocaleString("fa-IR")} تومان`;
}

export const FREE_SHIPPING_LABEL = formatShortToman(FREE_SHIPPING_THRESHOLD);

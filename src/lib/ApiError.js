/**
 * خطای درخواست به API، همراه با کد وضعیت HTTP.
 *
 * Error معمولی فقط پیام دارد؛ ولی فراخوان گاهی باید بداند خطا از چه
 * نوعی است. مثلاً ۴۰۱ یعنی توکن نامعتبر است و باید از حساب خارج شد،
 * ولی ۵۰۰ یا قطعی شبکه فقط یعنی سرور الان در دسترس نیست.
 */
export default class ApiError extends Error {
  constructor(message, status) {
    super(message);

    this.name = "ApiError";

    this.status = status;
  }
}

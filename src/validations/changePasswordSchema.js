import * as Yup from "yup";

const changePasswordSchema = Yup.object({
  currentPassword: Yup.string().required("رمز عبور فعلی الزامی است"),

  newPassword: Yup.string()
    .min(6, "رمز عبور باید حداقل ۶ کاراکتر باشد")
    .notOneOf(
      [Yup.ref("currentPassword")],
      "رمز عبور جدید باید با رمز فعلی فرق داشته باشد",
    )
    .required("رمز عبور جدید الزامی است"),

  confirmPassword: Yup.string()
    .oneOf([Yup.ref("newPassword")], "تکرار رمز عبور صحیح نیست")
    .required("تکرار رمز عبور الزامی است"),
});

export default changePasswordSchema;

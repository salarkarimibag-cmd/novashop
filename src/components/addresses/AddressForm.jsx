"use client";

import { useFormik } from "formik";
import { toast } from "sonner";

import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Textarea from "@/components/ui/Textarea";

import iranCities from "@/data/iranCities";
import addressSchema from "@/validations/addressSchema";

import useAddressStore from "@/store/addressStore";

// بدون address آدرس تازه می‌سازد، و با آن همان آدرس را ویرایش می‌کند.
// onClose بعد از ذخیره‌ی ویرایش یا انصراف صدا زده می‌شود.
export default function AddressForm({ address, onClose }) {
  const isEditing = Boolean(address);

  const addAddress = useAddressStore((state) => state.addAddress);

  const updateAddress = useAddressStore((state) => state.updateAddress);

  const formik = useFormik({
    initialValues: {
      fullName: address?.fullName ?? "",
      phone: address?.phone ?? "",
      province: address?.province ?? "",
      city: address?.city ?? "",
      street: address?.street ?? "",
      plaque: address?.plaque ?? "",
      unit: address?.unit ?? "",
      postalCode: address?.postalCode ?? "",
      isDefault: false,
    },

    validationSchema: addressSchema,

    onSubmit: async (values, { resetForm }) => {
      try {
        if (isEditing) {
          await updateAddress(address._id, values);

          toast.success("آدرس ویرایش شد");

          onClose();
        } else {
          await addAddress(values);

          toast.success("آدرس با موفقیت ذخیره شد");

          resetForm();
        }
      } catch (error) {
        toast.error(error.message || "ذخیره آدرس انجام نشد");
      }
    },
  });

  const cities = iranCities[formik.values.province] || [];

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
      <h2 className="mb-6 text-xl font-bold">
        {isEditing ? "ویرایش آدرس" : "افزودن آدرس جدید"}
      </h2>

      <form onSubmit={formik.handleSubmit} className="space-y-5">
        <Input
          label="نام گیرنده"
          name="fullName"
          // در موبایل فرم بالای فهرست است؛ فوکوس، صفحه را به آن می‌رساند
          autoFocus={isEditing}
          value={formik.values.fullName}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          error={formik.touched.fullName && formik.errors.fullName}
        />

        <Input
          label="شماره موبایل"
          name="phone"
          value={formik.values.phone}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          error={formik.touched.phone && formik.errors.phone}
        />

        <Select
          label="استان"
          name="province"
          value={formik.values.province}
          onChange={(e) => {
            formik.setFieldValue("province", e.target.value);
            formik.setFieldValue("city", "");
          }}
          onBlur={formik.handleBlur}
          error={formik.touched.province && formik.errors.province}
        >
          <option value="">انتخاب استان</option>

          {Object.keys(iranCities).map((province) => (
            <option key={province} value={province}>
              {province}
            </option>
          ))}
        </Select>

        <Select
          label="شهر"
          name="city"
          value={formik.values.city}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          error={formik.touched.city && formik.errors.city}
        >
          <option value="">انتخاب شهر</option>

          {cities.map((city) => (
            <option key={city} value={city}>
              {city}
            </option>
          ))}
        </Select>

        <Textarea
          label="خیابان و آدرس"
          rows={4}
          name="street"
          value={formik.values.street}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          error={formik.touched.street && formik.errors.street}
        />

        <Input
          label="پلاک"
          name="plaque"
          value={formik.values.plaque}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          error={formik.touched.plaque && formik.errors.plaque}
        />

        <Input
          label="واحد (اختیاری)"
          name="unit"
          value={formik.values.unit}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          error={formik.touched.unit && formik.errors.unit}
        />

        <Input
          label="کد پستی"
          name="postalCode"
          value={formik.values.postalCode}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          error={formik.touched.postalCode && formik.errors.postalCode}
        />

        {/* آدرس پیش‌فرض با ویرایش از پیش‌فرض بودن خارج نمی‌شود (قانون
            بک‌اند)؛ برداشتن تیک هیچ اثری نداشت و گمراه‌کننده بود */}
        {!address?.isDefault && (
          <label
            htmlFor="isDefault"
            className="flex cursor-pointer items-center gap-2 text-gray-900 dark:text-gray-100"
          >
            <input
              type="checkbox"
              id="isDefault"
              name="isDefault"
              checked={formik.values.isDefault}
              onChange={formik.handleChange}
              className="h-5 w-5 rounded border-gray-300 accent-black outline-none focus:ring-2 focus:ring-black dark:border-gray-700 dark:accent-white dark:focus:ring-white"
            />
            آدرس پیش‌فرض
          </label>
        )}

        <Button type="submit" disabled={formik.isSubmitting} className="w-full">
          {formik.isSubmitting
            ? "در حال ذخیره..."
            : isEditing
              ? "ذخیره تغییرات"
              : "ذخیره آدرس"}
        </Button>

        {isEditing && (
          <Button
            type="button"
            variant="outline"
            disabled={formik.isSubmitting}
            onClick={onClose}
            className="w-full"
          >
            انصراف
          </Button>
        )}
      </form>
    </div>
  );
}

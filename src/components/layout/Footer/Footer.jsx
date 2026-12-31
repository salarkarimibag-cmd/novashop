import Newsletter from "./Newsletter";
import FooterLinks from "./FooterLinks";
import SocialLinks from "./SocialLinks";
import BackToTop from "./BackToTop";
import AppDownloadBar from "./AppDownloadBar";

export default function Footer() {
  return (
    <footer className="mt-20 border-t bg-gray-900 text-white">
      <BackToTop />

      <AppDownloadBar />

      <div className="mx-auto max-w-7xl px-4 py-14">
        <Newsletter />
        <div className="my-10 border-t border-gray-700" />
        <FooterLinks />
        <div className="my-10 border-t border-gray-700" />
        <SocialLinks />
        <p className="mt-8 text-center text-sm text-gray-400">
          © {new Date().getFullYear()} نوا‌شاپ. تمامی حقوق محفوظ است.
        </p>
        <p className="mt-2 text-center text-xs text-gray-500">
          طراحی و توسعه توسط{" "}
          <a
            href="https://salarkarimi.vercel.app/fa"
            target="_blank"
            rel="noopener"
            className="text-gray-300 underline underline-offset-4 transition hover:text-white"
          >
            سالار کریمی
          </a>
        </p>
      </div>
    </footer>
  );
}
# NovaShop

An online store front end built with Next.js, React and Tailwind CSS. It talks to a separate Express + MongoDB API: [novashop-backend](https://github.com/salarkarimibag-cmd/novashop-backend).

**Live demo:** https://novashop-chi.vercel.app

![NovaShop home page](docs/screenshot.jpg)

## Features

- **Shopping:** product list with filtering by brand and category, sorting, product pages, cart and checkout
- **Accounts:** sign-up, login and password change; profile, saved addresses, wishlist and order history
- **Admin:** pages to manage products, orders and users, including temporary passwords for users who forgot theirs
- **Forms:** validated with Formik and Yup
- **State:** Zustand stores for the cart, wishlist, auth, addresses, checkout and theme
- **SEO:** sitemap, robots.txt and generated Open Graph images

## Tech

Next.js 16 (App Router), React 19, Tailwind CSS v4, Zustand, Formik, Yup, Swiper, Sonner (toasts).

## Running locally

NovaShop needs the [backend API](https://github.com/salarkarimibag-cmd/novashop-backend) running first.

```bash
npm install
# point the app at the API (defaults to http://localhost:5000)
echo "NEXT_PUBLIC_API_URL=http://localhost:5000" > .env.local
npm run dev
```

Then open http://localhost:3000.

## Project structure

```
src/
  app/          pages (App Router): products, cart, checkout, account, admin, auth
  components/   UI grouped by feature (cart, checkout, products, admin, …)
  store/        Zustand stores
  services/     calls to the backend API
  validations/  Yup schemas for the forms
```

# Samy Electronics - Bright E-Commerce & Portfolio Frontend Spec
- **Stack:** React (Vite, JavaScript), `react-router-dom`, `axios`, `sass` (SCSS), `framer-motion`, `lucide-react`, `@react-oauth/google`.
- **Visual Style (Trending Bright UI):**
  - Pure crisp white (`#FFFFFF`), soft ice gray (`#F4F7FB`), electric blue (`#2563EB`), bright cyan (`#06B6D4`), energetic orange (`#F97316`) CTAs. Strictly light/bright theme (no dark mode). Pure English copy.
  - Animations: Framer Motion scroll reveals, floating glass hero badges, infinite TV brand marquee (`SAMSUNG • SONY • LG • ONEPLUS • MI • TCL • PANASONIC • VU`), Apple-style Bento grid for TV repair services, SCSS button shimmer, and 3D card hover lift.
- **Shop Info:** Samy Electronics (Service & Sales), Sugar Mill Main Road, Chinnaru, Perambalur (Dt), Tamil Nadu. Phones: 9600751229, 9443631229, 6382704050. YouTube: https://www.youtube.com/@SamyElectronics.
- **Pages & Components:**
  1. `HomePage.jsx` (`/`): Portfolio & TV repair services (LED/LCD/Plasma/Smart TV chip-level repair Bento grid), YouTube channel showcase, contact & shop location cards, and "Explore Products" CTA.
  2. `ProductsPage.jsx` (`/products`): Category filter pills (`ALL`, `TV`, `UNIVERSAL_REMOTE`, `STABILIZER`, `REMOTE`, `ACCESSORY`), search bar, stock badges, product quick-view modal (with YouTube video embed), live 1% TV EMI preview calculator on TV items, and "Book Now" button.
  3. `AuthModal.jsx`: Google OAuth (`@react-oauth/google`) + Email/Password Register & Login + mandatory 6-digit Email OTP verification step.
  4. `BookingModal.jsx`: Triggered on "Book Now" (opens `AuthModal` first if not logged in/verified). Collects Mobile, Email, Delivery Address, Quantity, and Booking Type (`DIRECT` or `EMI_REQUEST` for TVs) -> `POST /api/bookings`.
  5. `MyBookingsPage.jsx` (`/my-bookings`): Shows user's booked items & status (`GET /api/bookings/my`).
  6. `EmiDashboardPage.jsx` (`/my-emi`, visible for `EMI_USER`): Shows purchased TV, down payment, monthly EMI (1% flat interest), installment due dates (`GET /api/emi/my`), and "Pay via Razorpay" button (`POST /api/emi/installments/:id/razorpay-order` -> Razorpay Checkout script -> `POST /api/emi/installments/:id/verify-payment`).
  7. `AdminDashboardPage.jsx` (`/admin`, visible for `ADMIN`):
     - Products tab: Add/edit/delete products with direct Cloudinary unsigned image upload (`VITE_CLOUDINARY_CLOUD_NAME`, `VITE_CLOUDINARY_UPLOAD_PRESET`) & quick stock update (`PATCH /api/products/:id/stock`).
     - Bookings tab: View all bookings (`GET /api/bookings`), update status, and "Activate TV EMI" modal (`POST /api/emi/activate`).
     - EMI Ledger tab: View all EMI plans (`GET /api/emi/all`) & mark offline cash payments (`PATCH /api/emi/installments/:id/mark-cash`).
  8. `SamyAiWidget.jsx`: Floating bottom-right AI Chat + Voice Assistant on all pages. Supports text chat + Web Speech API (`SpeechRecognition` & `speechSynthesis`) with English (`en-IN`) and Tamil (`ta-IN`) toggle, calling `POST /api/ai/assistant` with `{ message, mode, lang }`.
- **Backend API Base (`src/api/axiosClient.js`):** Uses `import.meta.env.VITE_API_URL` (`http://localhost:5000/api`) with `Authorization: Bearer <token>` interceptor.
  - Endpoints: `/auth/register`, `/auth/login`, `/auth/send-otp`, `/auth/verify-otp`, `/auth/google`, `/auth/me`, `/products`, `/bookings`, `/bookings/my`, `/emi/activate`, `/emi/my`, `/emi/all`, `/emi/installments/:id/razorpay-order`, `/emi/installments/:id/verify-payment`, `/emi/installments/:id/mark-cash`, `/ai/assistant`.
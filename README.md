<div align="center">

<!-- Animated Header Banner -->
<img src="https://capsule-render.vercel.app/api?type=waving&color=0:0f172a,50:047857,100:d97706&height=210&section=header&text=MITTI%20MART&fontSize=56&fontColor=ffffff&animation=fadeIn&fontAlignY=38&desc=मिट्टी%20से%20बाज़ार%20तक%2C%20हुनर%20की%20पहचान।&descAlignY=62&descSize=20" width="100%" alt="MITTI MART Banner" />

<!-- Animated Typing Subtitle -->
<a href="https://mitti-mart.vercel.app">
  <img src="https://readme-typing-svg.demolab.com?font=Plus+Jakarta+Sans&weight=700&size=20&duration=3200&pause=900&color=059669&center=true&vCenter=true&width=720&lines=Empowering+Local+Indian+Artisans+%26+Shops;Zero-Commission+Direct+Buyer-to-Seller+Marketplace;Official+College+Project+for+National+Conference;Architected+%26+Built+Solo+by+Rihan+Pathan" alt="Typing SVG" />
</a>

<br />

<!-- Live Links & Project Badges -->
<p>
  <a href="https://mitti-mart.vercel.app" target="_blank">
    <img src="https://img.shields.io/badge/Live%20Frontend-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white" alt="Live Frontend on Vercel" />
  </a>
  <a href="https://mitti-mart.onrender.com" target="_blank">
    <img src="https://img.shields.io/badge/Live%20Backend%20API-Render-46E3B7?style=for-the-badge&logo=render&logoColor=0f172a" alt="Live Backend on Render" />
  </a>
  <img src="https://img.shields.io/badge/Database-Neon%20PostgreSQL-00E599?style=for-the-badge&logo=postgresql&logoColor=0f172a" alt="Neon PostgreSQL" />
  <img src="https://img.shields.io/badge/Developer-Solo%20Full--Stack-D97706?style=for-the-badge&logo=github&logoColor=white" alt="Solo Full Stack Developer" />
</p>

<p>
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=0f172a" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white" />
  <img src="https://img.shields.io/badge/Tailwind%20CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" />
  <img src="https://img.shields.io/badge/Node.js-Express-339933?style=flat-square&logo=node.js&logoColor=white" />
  <img src="https://img.shields.io/badge/Prisma-ORM-2D3748?style=flat-square&logo=prisma&logoColor=white" />
</p>

</div>

---

## 🌐 Live Deployment Links

| Service | Platform | Live URL | Status |
| :--- | :--- | :--- | :---: |
| **Frontend Web App** | Vercel | [https://mitti-mart.vercel.app](https://mitti-mart.vercel.app) | 🟢 Live |
| **Backend REST API** | Render | [https://mitti-mart.onrender.com](https://mitti-mart.onrender.com) | 🟢 Live |
| **Production Database** | Neon DB | Serverless PostgreSQL | 🟢 Connected |

> **Note:** Since the backend is hosted on Render's free tier, the very first request after inactivity may take ~30–45 seconds to wake up. Subsequent requests run smoothly.

---

## 🎯 Why MITTI MART? (Official National Conference Project)

**MITTI MART** (*"मिट्टी से बाज़ार तक, हुनर की पहचान।"*) was conceptualized and built as an **Official College Project for the National Conference** at **K.J. Somaiya College, Kopargaon** (Kopargaon Taluka Education Society).

### The Problem
Local Indian artisans, potters, handloom weavers, spice makers, and small-town shopkeepers produce authentic, high-quality goods — yet they struggle to reach nearby digital buyers because mainstream e-commerce platforms charge heavy commissions, require complex onboarding, and hide small local businesses behind big brands.

### The Solution
**MITTI MART** bridges this gap with a **zero-commission, hyperlocal, direct buyer-to-seller marketplace**:
- **Zero Middleman Fees:** Customers pay sellers directly via **Cash on Delivery (COD)** or **Direct UPI QR Scan** with screenshot verification.
- **Hyperlocal Discovery:** GPS-powered Haversine distance sorting connects buyers with verified shops in their own town and across India.
- **Trust & Quality Control:** Every new shop goes through an **Admin Verification Gate** (*Under Review*) before going live, preventing spam listings.

---

## ✨ Key Features

### 🛒 Customer Experience
- **GPS-Based Nearby Discovery:** Automatically calculates real-time distance (Haversine formula) to sort nearby shops and products first.
- **Direct UPI QR Payment + Proof Upload:** Scan the seller's personal UPI QR right at checkout and upload the payment screenshot — no third-party payment gateway cut.
- **Store Pickup with Google Maps:** Choose Store Pickup to inspect items in person and open the shop's exact coordinates in Google Maps.
- **Live Order Tracking & Delivery Dates:** Track item-level fulfillment status (`PENDING`, `CONFIRMED`, `READY`, `DELIVERED`) along with the seller's approved **Expected Delivery Date**.
- **Direct Call & WhatsApp Inquiry:** One-tap Call and pre-filled WhatsApp product inquiry directly to the shop owner.
- **Multi-Language Support:** Built-in i18n support for Indian languages.

### 🏪 Seller Hub
- **One-Click Customer-to-Seller Upgrade:** Existing customers can upgrade their same account to a Seller without creating duplicate accounts.
- **Admin Verification Banner:** Clear *"Your shop is under review"* status until approved by Admin; once verified, all new products go live instantly.
- **UPI QR & HD Image Optimization:** Upload shop cover, personal UPI QR scanner, and up to 4 HD product photos (up to 10 MB each — auto-optimized in-browser via HTML5 Canvas to WebP/JPEG for fast loading).
- **Order Fulfillment Dashboard:** View customer UPI payment screenshots in a modal, approve orders, and set an **Expected Delivery Date**.
- **Self-Shop Privacy:** Logged-in sellers don't see their own shop/products cluttering their buyer feed and cannot place self-orders.

### 🛡️ Admin Panel
- **Shop Verification & Moderation:** Review pending shops and approve/toggle live visibility with one click.
- **Category & Admin Access Management:** Manage marketplace categories and approve/revoke sub-admin requests.

---

## 🛠️ Tech Stack

| Layer | Technologies Used |
| :--- | :--- |
| **Frontend** | React, TypeScript, Vite, Tailwind CSS, React Router, Lucide Icons, i18next |
| **Backend** | Node.js, Express.js, TypeScript, JWT Authentication, bcryptjs |
| **Database & ORM** | PostgreSQL (Neon DB in Production, Local PostgreSQL in Dev), Prisma ORM |
| **Deployment** | Vercel (Frontend), Render (Backend), GitHub CI/CD |

---

## 📁 Folder Structure

```text
mitti-mart/
├── client/                              # React + Vite + TypeScript Frontend
│   ├── public/
│   │   └── images/                      # Static public images & branding assets
│   ├── src/
│   │   ├── components/
│   │   │   ├── ErrorBoundary.tsx        # Global React error boundary
│   │   │   ├── Footer.tsx               # Responsive footer component
│   │   │   ├── MittiMartLogo.tsx        # Brand logo & tagline component
│   │   │   ├── Navbar.tsx               # Navigation bar, cart badge & language switcher
│   │   │   └── SplashScreen.tsx         # Animated initial splash screen
│   │   ├── context/
│   │   │   ├── AuthContext.tsx          # Authentication state & JWT persistence
│   │   │   └── CartContext.tsx          # Multi-seller shopping cart state
│   │   ├── i18n/
│   │   │   └── index.ts                 # Multi-language i18next configuration
│   │   ├── lib/
│   │   │   └── api.ts                   # Fetch wrapper & shared TypeScript interfaces
│   │   ├── pages/
│   │   │   ├── AboutPage.tsx            # Project vision & college conference details
│   │   │   ├── AdminAccessPage.tsx      # Admin role request & approval flow
│   │   │   ├── AdminDashboardPage.tsx   # Admin moderation & shop verification
│   │   │   ├── CartPage.tsx             # Home Delivery, Store Pickup Maps, UPI QR & Proof
│   │   │   ├── ExplorePage.tsx          # GPS Haversine sorting, category & price filters
│   │   │   ├── HomePage.tsx             # Business tabs, search, verified shops & products
│   │   │   ├── LoginPage.tsx            # Mobile/Email authentication
│   │   │   ├── OrdersPage.tsx           # Customer order history & expected delivery dates
│   │   │   ├── ProfilePage.tsx          # User profile management
│   │   │   ├── RegisterPage.tsx         # New registration & Customer-to-Seller upgrade
│   │   │   ├── SellerDashboardPage.tsx  # Shop profile, UPI QR, products & incoming orders
│   │   │   └── ShopDetailPage.tsx       # Individual artisan storefront
│   │   ├── App.tsx                      # Application routing
│   │   ├── index.css                    # Tailwind v4 theme & custom styles
│   │   └── main.tsx                     # React entry point
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   ├── vercel.json                      # Vercel SPA rewrite rules
│   └── vite.config.ts
│
├── server/                              # Node.js + Express + Prisma Backend
│   ├── prisma/
│   │   ├── schema.prisma                # PostgreSQL models (User, Shop, Product, Order, Review)
│   │   └── seed.ts                      # Initial categories & seed data
│   ├── src/
│   │   ├── config/
│   │   │   ├── env.ts                   # Environment variable loader
│   │   │   └── prisma.ts                # Prisma client instance
│   │   ├── middleware/
│   │   │   └── auth.middleware.ts       # JWT verification & role-based guards
│   │   ├── routes/
│   │   │   ├── auth.routes.ts           # Register, Login, Become-Seller, Admin Requests
│   │   │   ├── order.routes.ts          # Multi-seller Orders, Payment Proof, Delivery Dates
│   │   │   ├── product.routes.ts        # Product CRUD, Verified Shop filter, Reviews
│   │   │   └── shop.routes.ts           # Shop CRUD, Categories, Verification Gate, UPI QR
│   │   ├── utils/
│   │   │   └── distance.ts              # Haversine distance calculation
│   │   ├── app.ts                       # Express app & CORS configuration
│   │   └── server.ts                    # Server bootstrap
│   ├── .env.example                     # Sample environment variables
│   ├── package.json
│   └── tsconfig.json
│
├── .gitignore
└── README.md
```

---

## 🚀 Local Development Setup

### 1. Clone the Repository
```bash
git clone [https://github.com/rihanpathan23/mitti-mart.git](https://github.com/rihanpathan23/mitti-mart.git)
cd mitti-mart
```

### 2. Backend Setup (`server/`)
```bash
cd server
npm install
```
Create a `server/.env` file (refer to `server/.env.example`):
```env
PORT=5000
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/mitti_mart_local"
JWT_SECRET="your_super_secret_jwt_key"
JWT_EXPIRES_IN="7d"
CORS_ORIGIN="http://localhost:5173"
```
Push the Prisma schema, seed categories, and start the server:
```bash
npx prisma db push
npx prisma generate
npx prisma db seed
npm run dev
```

### 3. Frontend Setup (`client/`)
```bash
cd ../client
npm install
```
Create a `client/.env` file:
```env
VITE_API_URL="http://localhost:5000/api/v1"
```
Start the Vite dev server:
```bash
npm run dev
```

---

## 👨‍💻 Solo Full-Stack Developer

<div align="center">

**Pathan Rihan Hasan (Rihan Pathan)**  
*T.Y.B.C.S. — K.J. Somaiya College, Kopargaon*

> This entire project — from system architecture, database schema design, REST APIs, GPS distance algorithms, UPI QR payment verification workflow, and responsive UI/UX to production deployment on Vercel, Render, and Neon PostgreSQL — was **independently designed, developed, and deployed solo** by **Rihan Pathan** for the **National Conference**.

<p>
  <a href="https://github.com/rihanpathan23" target="_blank">
    <img src="https://img.shields.io/badge/GitHub-rihanpathan23-181717?style=for-the-badge&logo=github&logoColor=white" alt="GitHub" />
  </a>
</p>

<!-- Animated Footer -->
<img src="https://capsule-render.vercel.app/api?type=waving&color=0:d97706,50:047857,100:0f172a&height=110&section=footer" width="100%" alt="MITTI MART Footer" />

</div>
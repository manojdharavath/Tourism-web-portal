# 🌏 YatraVerse — Incredible India Tourism & Travel Portal

<div align="center">

**Explore • Dream • Discover**

[![Live Demo](https://img.shields.io/badge/Live%20App-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://tourism-web-portal.vercel.app/)
[![Angular](https://img.shields.io/badge/Angular-21.1-DD0031?style=for-the-badge&logo=angular&logoColor=white)](https://angular.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/Backend-JSON%20Server-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)

🌐 **Live Website:** [tourism-web-portal.vercel.app](https://tourism-web-portal.vercel.app/)

</div>

---

## 📖 About the Project

**YatraVerse** is a full-stack Indian tourism discovery and multi-mode travel booking portal built with **Angular 21** and a **Node.js + JSON Server** backend. Designed to bring destination exploration, itinerary planning, booking, digital tickets, and real-time admin analytics into one seamless experience, YatraVerse currently connects **54 curated destinations** across **North, South, East, and West India**.

---

## ✨ Key Features

### 🗺️ Destination Discovery & Regional Guides
- **54 Curated Indian Destinations** across Hill Stations, Beaches, Heritage Sites, Pilgrimages, and Wildlife Reserves.
- **Dedicated Regional Explorers** (`/destinations/north`, `/destinations/south`, `/destinations/west`, `/destinations/east`).
- **Infinite Scrolling** with automatic batch loading, spinner feedback, and smart filter reset.
- **Advanced Search & Filtering**: Filter by category (with live counts), region, star rating, price tier (Budget / Mid-Range / Luxury), and sort by popularity, price, or name.
- **Full Travel Guide Modal**: Overview, history, best time to visit, recommended duration, nearest airport/rail hub, highlights, nearby places, and one-click **Google Maps** integration.

### 🎟️ 4-Step Multi-Mode Booking Wizard
- Supports **Flights**, **Trains**, **Buses**, **Hotels**, and **Tour Packages**.
- Dynamic carrier/stay options with departure times, durations, amenities, and seat/room availability.
- **Child Fare Discount** (30% off for children under 12) and live **Promo Code** support (`MYFIRSTTRAVEL` for **10% OFF**).
- **Itemized Fare Breakdown** (Base fare, 5% taxes & fees, promo discount, total payable).
- **My Bookings & Printable E-Tickets**: Filter booked trips by mode or ID, view formatted E-Tickets, print passes, or cancel trips.

### 🔐 Authentication, Security & Profile
- **Traveler Sign Up & Sign In**:
  - Enforces **unique email registration** (prevents duplicate accounts on the same email).
  - Strict **password matching & verification** with a live password strength meter and password reset flow.
  - Displays the signed-in user’s entered name on the sticky navigation bar profile pill.
- **Protected Admin Portal**:
  - Public Admin registration is disabled; access is restricted to verified Admin credentials + Security Key and protected by Angular's `adminGuard` route guard.
- **Wishlist & Theme Toggle**: Save dream destinations with heart toggles and switch seamlessly between **Light** and **Dark** themes.

### 🛡️ Real-Time Admin Command Center
- **Live Revenue Analytics** computed directly from active bookings (gross revenue, current month revenue, average booking value, 6-month revenue chart, destination market share, and travel mode breakdown).
- **Reservation Manager** to monitor or remove live bookings.
- **Customer Support Inbox** displaying inquiries submitted from the Contact Us page with one-click email replies.

### 📩 Contact & Help Center
- Dedicated **Contact Us** page (`/contact`) with interactive FAQs, direct WhatsApp/call/social links, and form submissions saved directly to the backend support inbox for `dharavathmanoj290@gmail.com`.

---

## 🛠️ Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | Angular 21 (Standalone Components), TypeScript 5.9, RxJS 7.8, HTML5, CSS3 |
| **Icons & Styling** | Font Awesome 6.5, Custom Glassmorphism & CSS Variables (Light/Dark Mode) |
| **Backend API** | Node.js, JSON Server (`0.17.4`), REST API (`bookings`, `users`, `destinations`, `messages`) |
| **Testing** | Vitest (`4.0.8`), Angular TestBed (`16` spec suites / `21` unit tests) |
| **Deployment** | **Frontend:** Vercel (`tourism-web-portal.vercel.app`) • **Backend:** Render |

---

## 📁 Project Structure

```text
ang project/
├── backend/
│   ├── db.json                  # JSON Server database (bookings, destinations, users, messages)
│   ├── package.json
│   └── server.js                # Node.js JSON Server entry point (port 3000)
├── tourism-portal/              # Angular 21 application
│   ├── public/
│   │   ├── destinations/        # 54 local destination images
│   │   └── logo.png             # Brand logo & favicon
│   └── src/
│       ├── index.html
│       ├── main.ts
│       ├── styles.css           # Global light/dark theme variables
│       └── app/
│           ├── about/           # About Us & Creator page
│           ├── admin-dashboard/ # Real-time Admin revenue & inquiries center
│           ├── analytics-dashboard/
│           ├── booking/         # 4-step booking & promo checkout wizard
│           ├── contact/         # Contact form, FAQ & support links
│           ├── destinations/    # All + North/South/West/East regional views
│           ├── home/            # Landing page, search, regions & reviews
│           ├── my-bookings/     # Ticket list, E-Ticket modal & cancellation
│           ├── profile/         # User profile & insights
│           ├── signin/          # Sign In, Sign Up, Mobile OTP & Password Reset
│           ├── wishlist/        # Saved destinations
│           ├── admin.guard.ts   # Route guard protecting /admin-dashboard
│           ├── auth.service.ts
│           ├── booking.service.ts
│           └── destinations.service.ts
└── README.md
```

---

## 🚀 Getting Started Locally

### Prerequisites
- **Node.js** (v18+ recommended) and **npm**

### 1. Clone the Repository
```bash
git clone https://github.com/manojdharavath/Tourism-web-portal.git
cd Tourism-web-portal
```

### 2. Start the Backend Server (Port `3000`)
```bash
cd backend
npm install
node server.js
```
The local REST API will run at `http://localhost:3000`.

### 3. Start the Angular Frontend (Port `4200`)
Open a second terminal:
```bash
cd tourism-portal
npm install
npm start
```
*(On Windows PowerShell, if `npm` scripts are restricted, use `npm.cmd start`.)*

Visit **http://localhost:4200/** in your browser.

### 4. Run Unit Tests & Production Build
```bash
cd tourism-portal
npx ng test --watch=false
npm run build
```

---

## 👨‍💻 About the Creator

Hi, I’m **Dharavath Manoj**, a **B.Tech student** passionate about building practical, well-crafted full-stack web applications. Inspired by India’s diverse travel landscape, I built **YatraVerse** to unify trip discovery, travel guides, bookings, and real-time analytics into one clean, responsive portal.

### 📬 Connect with Me
- **Live Portal:** [tourism-web-portal.vercel.app](https://tourism-web-portal.vercel.app/)
- **Email:** [dharavathmanoj290@gmail.com](mailto:dharavathmanoj290@gmail.com)
- **GitHub:** [@manojdharavath](https://github.com/manojdharavath)
- **LinkedIn:** [linkedin.com/in/dharavath-manoj](https://www.linkedin.com/in/dharavath-manoj)
- **Instagram:** [@manojjj_dharavath](https://www.instagram.com/manojjj_dharavath)
- **X (Twitter):** [@DharavathManoj9](https://x.com/DharavathManoj9)

---

<div align="center">
Made with ❤️ in India by <strong>Dharavath Manoj</strong> • © 2026 YatraVerse
</div>

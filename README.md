# 🍽️ FoodieGo – Complete Multi-Role Food Delivery Platform

**Tagline:** *Your Cravings, Delivered.*  
Inspired by industry leaders **Zomato** and **Swiggy**, **FoodieGo** is a modern, responsive food delivery platform engineered with a shared backend and real-time database architecture connecting three specialized role-based interfaces.

---

## 🌟 The 3 Integrated Interfaces

### 1. 🧑‍💻 Customer Interface (`http://127.0.0.1:5173`)
- **Homepage:** Hero showcase, location selector, instant dish & restaurant search, food category carousels, popular & top-rated restaurants, bestselling dishes with 1-click cart addition, and promotional offer banners.
- **Categories:** Pizza, Burger, Biryani, North Indian, South Indian, Chinese, Desserts, Beverages, Fast Food.
- **Restaurant Listing:** Filtering by cuisine, Pure Veg toggle, minimum rating filter, and sorting by rating, delivery time, and minimum order.
- **Restaurant Details & Menu:** Visual menu categorized by course, veg/non-veg indicators, item customization, spice levels, serves count, and floating cart drawer.
- **Cart & Checkout:** Add/remove items, quantity controller, coupon engine (`WELCOME50`, `FOODIE20`, `BINGE150`), automated 5% GST & delivery fee calculation, multi-address selection, Cash on Delivery (COD) and simulated Online Payment.
- **Real-Time Order Tracking (8-Stage Stepper):**
  1. *Order Placed*
  2. *Restaurant Accepted*
  3. *Food Being Prepared*
  4. *Ready for Pickup*
  5. *Delivery Partner Assigned*
  6. *Picked Up*
  7. *Out for Delivery*
  8. *Delivered*
  - Includes real-time progress updates, delivery rider profile card, vehicle number, direct call trigger, order cancellation, and star rating/review modal.
- **Customer Account:** Profile management, saved addresses, past orders, and 1-click reorder functionality.

---

### 2. 🚴 Delivery Partner Portal (`http://127.0.0.1:5173/delivery/login`)
- **Mobile-First Rider Console:** Designed specifically for riders on the go.
- **Dashboard:** Online/Offline toggle, today's earnings counter, completed trips, active delivery banner, and weekly earnings bar chart.
- **Trip Requests:** Real-time incoming delivery requests with restaurant pickup location, customer drop-off address, distance in km, estimated trip duration, and payout.
- **Active Trip Lifecycle:**
  - Pickup confirmation from restaurant (`Mark as Picked Up`).
  - Transition to transit (`Mark Out for Delivery`).
  - Arrival and doorstep handover (`Mark as Delivered`).
  - Direct call links to restaurant kitchen and customer.
- **Earnings & History:** Past completed deliveries, payment breakdown, and vehicle settings.

---

### 3. 👑 Admin Dashboard (`http://127.0.0.1:5173/admin/login`)
- **Executive Control Center:** Professional sidebar layout with live database aggregations (no static mockups).
- **KPI Metrics:** Total Revenue (GMV), Total Orders, Active Fleet Riders, Partner Restaurants, Active Deliveries, Pending Orders, and Cancellation rate.
- **Analytics Charts:** Monthly revenue growth (Recharts AreaChart), order volume trends, and order status lifecycle distribution (PieChart).
- **Order Management & Dispatch:** Live order table, search by order ID, filter by status, and manual/automated **Delivery Partner Assignment**.
- **Restaurant Management:** Register new restaurants, edit operational parameters, set delivery fees, manage commission %, and toggle active status.
- **Food & Menu Management:** Add dishes, set vegetarian/non-veg markers, update prices, and mark items as available or out-of-stock.
- **Customer & Rider Directory:** Search users, inspect order histories, and manage account statuses.
- **Coupons & Promos:** Create promotional codes with percentage or fixed discounts, minimum cart thresholds, and expiry tracking.
- **Financial Reports:** Reconciled transaction ledger, COD collections, restaurant net payouts, and downloadable financial statements.

---

## 🔑 Preconfigured Demo Accounts

Each portal includes a **1-Click Quick Demo Login** button for instant presentation access:

| Role | Email | Password | Direct Portal URL |
|---|---|---|---|
| **Super Admin** | `admin@foodiego.com` | `admin123` | `http://127.0.0.1:5173/admin/login` |
| **Delivery Partner** | `delivery@foodiego.com` | `password123` | `http://127.0.0.1:5173/delivery/login` |
| **Customer (Rahul)** | `customer@foodiego.com` | `password123` | `http://127.0.0.1:5173/login` |

---

## 🛠️ Technology Stack

- **Frontend:** React 18, Vite, Tailwind CSS, React Router DOM v6, Lucide React Icons, Recharts, Socket.IO Client, React Hot Toast.
- **Backend:** Node.js, Express.js, MongoDB, Mongoose, Socket.IO, JWT, bcryptjs, Morgan.
- **Database:** MongoDB daemon running with indexed collections for Users, Restaurants, FoodCategories, FoodItems, Carts, Orders, Coupons, Reviews, and Payments.

---

## 🚀 Running the Project Locally

### 1. Start MongoDB Daemon
```powershell
mongod --dbpath "d:\FoodieGo\data\db" --port 27017
```

### 2. Start Backend API Server (Port 5000)
```powershell
cd d:\FoodieGo\server
npm start
```

### 3. Start Frontend Client (Port 5173)
```powershell
cd d:\FoodieGo\client
npm run dev
```

### 4. Reseed Demo Database (Optional)
```powershell
cd d:\FoodieGo\server
npm run seed
```

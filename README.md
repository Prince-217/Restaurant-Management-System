# 🍔 Food Delivery App — REST API + Admin Dashboard

A Node.js / Express / MongoDB backend for a food delivery platform. It exposes a **REST API** for customers, restaurants, food items, orders and delivery partners, and ships with a server-rendered **EJS admin dashboard** (styled with Tailwind CSS) to manage all of it from the browser.

> Project folder: `REST_API_Project`

---

## 📑 Table of Contents

1. [Features](#-features)
2. [Tech Stack](#-tech-stack)
3. [Project Structure](#-project-structure)
4. [Getting Started](#-getting-started)
5. [Environment Variables](#-environment-variables)
6. [Data Models](#-data-models)
7. [REST API Reference](#-rest-api-reference)
8. [Admin Dashboard](#-admin-dashboard)
9. [Validation & Error Handling](#-validation--error-handling)
10. [Example Requests](#-example-requests)
11. [Known Limitations & Roadmap](#-known-limitations--roadmap)
12. [Author](#-author)

---

## ✨ Features

- **Full CRUD** for 5 resources: Customers, Restaurants, Foods, Orders, Delivery Partners
- **Order lifecycle** with status tracking: `Placed → Confirmed → Preparing → Out for Delivery → Delivered` (or `Cancelled`)
- **Request validation** with `express-validator` (returns clean `422` error lists)
- **Password hashing** with `bcrypt` (passwords are never returned in responses)
- **Pagination, filtering, sorting and search** on list endpoints
- **Geo-ready delivery partners** — `currentLocation` stored as a GeoJSON point with a `2dsphere` index
- **Centralised error handler** and a JSON 404 fallback
- **EJS admin dashboard** — one page with tabs for Overview, Orders, Restaurants, Food Menu, Customers and Delivery Partners, with search, edit mode, flash messages and live counts
- **Server-side order pricing** in the dashboard: prices and totals are read from the database, not trusted from the form

---

## 🧰 Tech Stack

| Layer | Technology |
| --- | --- |
| Runtime | Node.js (ES Modules) |
| Framework | Express 5 |
| Database | MongoDB with Mongoose 9 |
| Templating | EJS |
| Styling | Tailwind CSS v4 (browser build via CDN) |
| Validation | express-validator |
| Security | bcrypt (password hashing), CORS |
| Dev tooling | nodemon |

---

## 📁 Project Structure

```
REST_API_Project/
├── server.js                  # App entry: middleware, routes, DB connect, server start
├── package.json
├── .env                       # PORT, MONGODB_URI (not committed)
├── Food Delivery App API Flow Chart.png   # API flow diagram
├── config/
│   └── db.js                  # Mongoose connection
├── models/                    # Mongoose schemas
│   ├── customer.models.js
│   ├── restaurant.models.js
│   ├── food.models.js
│   ├── orders.models.js
│   └── deliveryPartner.models.js
├── controllers/               # Request handlers
│   ├── customerController.js
│   ├── restaurantController.js
│   ├── foodControllers.js
│   ├── ordersController.js
│   ├── deliveryPartnerController.js
│   └── dashboardController.js # EJS dashboard logic (render + form actions)
├── routes/                    # Express routers
│   ├── customerRoutes.js
│   ├── restaurantRoutes.js
│   ├── foodRoutes.js
│   ├── ordersRoutes.js
│   ├── deliveryPartnerRoutes.js
│   └── dashboardRoutes.js
├── validators/                # express-validator rule sets
│   ├── customerValidator.js
│   ├── restaurantValidator.js
│   ├── foodValidaor.js
│   ├── ordersValidator.js
│   ├── deliveryPartnerValidaor.js
│   └── validate.js            # Shared validation-result handler (422)
├── middleware/
│   └── errorHandler.js        # Global error handler
├── views/                     # EJS templates
│   ├── dashboard.ejs          # Main layout
│   └── partials/
│       ├── header.ejs · footer.ejs · sidebar.ejs · topbar.ejs
│       ├── alerts.ejs · statusBadge.ejs
│       ├── sections/          # overview, orders, restaurants, foods, customers, partners
│       └── forms/             # add/edit forms for each resource
├── public/
│   ├── css/dashboard.css
│   └── js/dashboard.js        # Tab switching, sidebar toggle, UI helpers
└── uploads/                   # Reserved for image uploads
```

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or newer
- A MongoDB database — [MongoDB Atlas](https://www.mongodb.com/atlas) (free tier) or a local instance

### Installation

```bash
# 1. Go to the project folder
cd REST_API_Project

# 2. Install dependencies
npm install

# 3. Create your .env file (see next section)

# 4. Start the server (nodemon, auto-restarts on change)
npm start
```

When everything works you should see:

```
MongoDB Connected! : <your-host>
Server started on : http://localhost:5000
```

### Where to open

| What | URL |
| --- | --- |
| Admin dashboard | http://localhost:5000/dashboard |
| API base | http://localhost:5000/api |

---

## 🔐 Environment Variables

Create a `.env` file in the project root:

```env
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/<database>
```

| Variable | Required | Description |
| --- | --- | --- |
| `MONGODB_URI` | ✅ | MongoDB connection string |
| `PORT` | ❌ | Server port (defaults to `5000`) |

> ⚠️ **Never commit `.env`.** It contains your database credentials. Add `.env` and `node_modules/` to `.gitignore`.

---

## 🗄️ Data Models

All schemas use `timestamps: true` (`createdAt`, `updatedAt`).

### Customer
| Field | Type | Notes |
| --- | --- | --- |
| `name` | String | required |
| `email` | String | required, unique, lowercase |
| `phone` | String | required, unique |
| `password` | String | required, stored as a bcrypt hash |
| `address`, `city` | String | required |
| `profileImage` | String | default `null` |

### Restaurant
| Field | Type | Notes |
| --- | --- | --- |
| `restaurantName`, `ownerName` | String | required |
| `email`, `phone` | String | required, unique |
| `address`, `city` | String | required |
| `description` | String | optional |
| `restaurantImage` | String | default `null` |
| `rating` | Number | 0–5, default `0` |
| `isActive` | Boolean | default `true` |

### Food
| Field | Type | Notes |
| --- | --- | --- |
| `restaurantId` | ObjectId → Restaurant | required |
| `foodTitle` | String | required |
| `description` | String | optional |
| `price` | Number | required, ≥ 0 |
| `category` | String | required |
| `foodImage` | String | default `null` |
| `isAvailable` | Boolean | default `true` |
| `rating` | Number | 0–5, default `0` |

### Order
| Field | Type | Notes |
| --- | --- | --- |
| `customerId` | ObjectId → Customer | required |
| `restaurantId` | ObjectId → Restaurant | required |
| `items[]` | `{ foodId, quantity, price }` | `foodId` → Food, `quantity` ≥ 1 |
| `totalAmount` | Number | required, ≥ 0 |
| `deliveryAddress` | String | required |
| `paymentMode` | String | `COD` · `UPI` · `Card` |
| `status` | String | `Placed` (default) · `Confirmed` · `Preparing` · `Out for Delivery` · `Delivered` · `Cancelled` |

### Delivery Partner
| Field | Type | Notes |
| --- | --- | --- |
| `name` | String | required |
| `email`, `phone` | String | required, unique |
| `password` | String | required |
| `vehicleType` | String | `Bike` · `Scooter` · `Bicycle` |
| `vehicleNumber` | String | optional |
| `licenseNumber` | String | unique |
| `city` | String | required, stored lowercase |
| `isActive` | Boolean | default `true` |
| `profileImage` | String | default `null` |
| `currentLocation` | GeoJSON Point | `[longitude, latitude]`, `2dsphere` index |

### Relationships

```
Restaurant ──< Food
Customer ──< Order >── Restaurant
Order.items[] ──> Food
DeliveryPartner (standalone)
```

---

## 📡 REST API Reference

Base URL: `http://localhost:5000`

| Module | Base route |
| --- | --- |
| Customers | `/api/customers` |
| Restaurants | `/api/restaurants` |
| Foods | `/api/foods` |
| Orders | `/api/orders` |
| Delivery partners | `/api/deliveryPartner` |

### Customers — `/api/customers`

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/` | Register a customer (validated, password hashed) |
| `GET` | `/` | List customers — `?page`, `?limit` (max 100), `?search` (name / email / city) |
| `GET` | `/:id` | Get one customer |
| `PUT` | `/:id` | Update a customer |
| `DELETE` | `/:id` | Delete a customer |

### Restaurants — `/api/restaurants`

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/` | Add a restaurant (rejects duplicate email/phone) |
| `GET` | `/` | List restaurants (filter, sort, paginate) |
| `GET` | `/:id` | Get one restaurant |
| `PUT` | `/:id` | Update a restaurant |
| `DELETE` | `/:id` | Delete a restaurant |

### Foods — `/api/foods`

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/` | Add a food item (restaurant must exist) |
| `GET` | `/` | List foods — `?restaurantId`, `?category` |
| `GET` | `/:id` | Get one food item |
| `PUT` | `/:id` | Update a food item |
| `DELETE` | `/:id` | Delete a food item |

### Orders — `/api/orders`

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/` | Place an order |
| `GET` | `/` | List orders (populated with customer, restaurant, food) |
| `GET` | `/:id` | Get one order |
| `PUT` | `/:id` | Update order status (`{ "status": "Preparing" }`) |
| `DELETE` | `/:id` | Cancel an order |

**Order list query params:** `status`, `paymentMode`, `customerId`, `restaurantId`, `sort` (e.g. `totalAmount`), `order` (`asc` / `desc`), `page` (default 1), `limit` (default 10).

**Cancel rules:** an order that is `Out for Delivery` or `Delivered` cannot be cancelled.

### Delivery Partners — `/api/deliveryPartner`

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/` | Register a partner (rejects duplicates) |
| `GET` | `/` | List partners (filter, sort, paginate) |
| `GET` | `/:id` | Get one partner |
| `PUT` | `/:id` | Update partner (name, phone, vehicle, city, `isActive`, `longitude` + `latitude`) |
| `DELETE` | `/:id` | Delete a partner |

### Standard response shapes

**Success**
```json
{
  "success": true,
  "message": "Order placed successfully...!!",
  "data": { }
}
```

**Paginated list**
```json
{
  "success": true,
  "pagination": {
    "totalItems": 42,
    "currentPage": 1,
    "totalPages": 5,
    "itemsPerPage": 10
  },
  "count": 10,
  "data": [ ]
}
```

**Validation error — `422`**
```json
{
  "success": false,
  "errors": [
    { "field": "email", "message": "Please provide a valid email structure." }
  ]
}
```

**Not found — `404`**
```json
{ "success": false, "message": "Route not found" }
```

---

## 🖥️ Admin Dashboard

Open **http://localhost:5000/dashboard**.

| Section | What you can do |
| --- | --- |
| **Overview** | See live counts of orders, restaurants, foods, customers and partners |
| **Orders** | Create orders, filter by status, change status, cancel |
| **Restaurants** | Add, search, edit, delete |
| **Food Menu** | Add, search, edit, delete food items per restaurant |
| **Customers** | Add, search, edit, delete |
| **Delivery Partners** | Add, search, edit, delete |

### How it works

- The dashboard is **server-rendered**: `GET /dashboard` loads all data in parallel (`Promise.all`) and renders `views/dashboard.ejs`.
- All sections live on **one page**; `public/js/dashboard.js` shows/hides tabs using the URL hash (`#orders`, `#foods`, …) and remembers the last tab.
- Forms use plain HTML `POST`, then **redirect back** with `?message=` or `?error=` which is shown as an alert and then cleaned from the URL.
- **Edit mode** uses query params such as `?editCustomer=<id>`.
- Search uses query params: `customerSearch`, `restaurantSearch`, `foodSearch`, `partnerSearch`, `orderStatus`. Search text is regex-escaped.
- **Order creation** checks that customer, restaurant and foods exist, that each food belongs to the chosen restaurant and is available, and then calculates prices and the total from the database.
- The 50 most recent orders are shown.

### Dashboard routes (`/dashboard`)

| Method | Route | Action |
| --- | --- | --- |
| `GET` | `/` | Render dashboard |
| `POST` | `/customers` · `/customers/:id/update` · `/customers/:id/delete` | Create / update / delete customer |
| `POST` | `/restaurants` · `/restaurants/:id/update` · `/restaurants/:id/delete` | Create / update / delete restaurant |
| `POST` | `/foods` · `/foods/:id/update` · `/foods/:id/delete` | Create / update / delete food |
| `POST` | `/partners` · `/partners/:id/update` · `/partners/:id/delete` | Create / update / delete partner |
| `POST` | `/orders` | Create order |
| `POST` | `/orders/:id/status` | Update order status |
| `POST` | `/orders/:id/cancel` | Cancel order |

> Status changes are blocked for orders that are already `Cancelled` or `Delivered`.

---

## ✅ Validation & Error Handling

- **Validators** (`validators/`) run before the controller on `POST` routes. `validate.js` collects errors and returns `422` with `{ field, message }` pairs.
- **Key rules:** valid email format, password ≥ 6 characters, phone ≥ 10 characters, valid Mongo IDs for references, non-empty `items` array, integer `quantity` ≥ 1, `paymentMode` in `COD | Card | UPI`, `vehicleType` in `Bike | Scooter | Bicycle`.
- **Global error handler** (`middleware/errorHandler.js`) returns `{ success: false, message }` with `err.statusCode` or `500`.
- **Unknown routes** return a JSON `404`.

---

## 🧪 Example Requests

**Register a customer**
```bash
curl -X POST http://localhost:5000/api/customers \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Aarav Shah",
    "email": "aarav@example.com",
    "phone": "9876543210",
    "password": "secret123",
    "address": "12 Ring Road",
    "city": "Surat"
  }'
```

**Add a restaurant**
```bash
curl -X POST http://localhost:5000/api/restaurants \
  -H "Content-Type: application/json" \
  -d '{
    "restaurantName": "Spice Garden",
    "ownerName": "Ramesh Patel",
    "email": "spice@example.com",
    "phone": "9123456780",
    "address": "MG Road",
    "city": "Surat"
  }'
```

**Add a food item**
```bash
curl -X POST http://localhost:5000/api/foods \
  -H "Content-Type: application/json" \
  -d '{
    "restaurantId": "<restaurant_id>",
    "foodTitle": "Paneer Butter Masala",
    "description": "Creamy tomato gravy",
    "price": 220,
    "category": "Main Course"
  }'
```

**Place an order**
```bash
curl -X POST http://localhost:5000/api/orders \
  -H "Content-Type: application/json" \
  -d '{
    "customerId": "<customer_id>",
    "restaurantId": "<restaurant_id>",
    "items": [{ "foodId": "<food_id>", "quantity": 2, "price": 220 }],
    "totalAmount": 440,
    "deliveryAddress": "12 Ring Road, Surat",
    "paymentMode": "UPI"
  }'
```

**Update order status**
```bash
curl -X PUT http://localhost:5000/api/orders/<order_id> \
  -H "Content-Type: application/json" \
  -d '{ "status": "Preparing" }'
```

**List orders (filtered, sorted, paginated)**
```bash
curl "http://localhost:5000/api/orders?status=Placed&sort=totalAmount&order=desc&page=1&limit=5"
```

---

## 🚧 Known Limitations & Roadmap

Honest notes about the current state, useful for contributors and next steps:

- [ ] **No authentication** — API and dashboard are open; `loginCustomer` is a stub. Add JWT auth and an admin login page.
- [ ] **CORS is `*`** — restrict allowed origins before deploying.
- [ ] **Image upload not wired** — `uploads/` exists and controllers read `req.file`, but no upload middleware (e.g. `multer`) is configured yet.
- [ ] **API order total is client-supplied** — `POST /api/orders` trusts `price` / `totalAmount` from the request; compute them server-side like the dashboard does.
- [ ] **Update routes skip validation** — `PUT` endpoints don't use the validators.
- [ ] **Delivery partners are not assigned to orders yet** — add `deliveryPartnerId` to orders and a "nearest partner" lookup using the `2dsphere` index.
- [ ] **Passwords** — dashboard create/update paths should always hash passwords the same way as the API.
- [ ] **Tailwind via CDN** — fine for development; use a build step for production.
- [ ] **Tests and API docs** — add Jest/Supertest tests and Swagger/OpenAPI docs.
- [ ] **Housekeeping** — `.gitignore` is currently empty; add `node_modules/`, `.env`, `uploads/*`.

---

## 👤 Author

**Prince**
Full-stack web development student — RW Skill Education

- GitHub: [Prince-217](https://github.com/Prince-217)
- LinkedIn: [prince-nayi-14ab22368](https://www.linkedin.com/in/prince-nayi-14ab22368)
- LeetCode: [Prince_Nayi](https://leetcode.com/Prince_Nayi)

---

⭐ If you found this project useful, consider giving it a star on GitHub.

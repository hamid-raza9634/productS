# Hamid Shopping Server

A Node.js + Express + MongoDB REST API for an e-commerce product catalogue. Product reads are public; product management requires an admin JWT.

## Requirements
- Node.js 18+
- MongoDB Atlas account or a local MongoDB server
- Postman (recommended for testing)

## 1. Install
Open a terminal in this folder:

```bash
npm install
```

## 2. Configure environment
Copy `.env.example` to `.env`.

Windows PowerShell:
```powershell
Copy-Item .env.example .env
```

macOS/Linux:
```bash
cp .env.example .env
```

Edit `.env`:
- `MONGO_URI`: your full MongoDB connection string. Keep the password private.
- `JWT_SECRET`: use a long random secret (at least 32 characters).
- `ADMIN_EMAIL` and `ADMIN_PASSWORD`: set the initial admin credentials. Password must be at least 12 characters.
- `CLIENT_URL`: your frontend origin, such as `http://localhost:5173` for Vite or `http://localhost:3000` for many React setups.

The first admin is created automatically at startup if that email does not exist. If the account already exists, startup does not reset its password.

For MongoDB Atlas, add your current IP address in Network Access and create a database user with database permissions. The database name in the URI can be `hamid`.

## 3. Start
Development:
```bash
npm run dev
```
Production:
```bash
npm start
```

Check `http://localhost:5000/`. The response should say the API is running and the database is connected.

## API routes

### Public product reads
| Method | URL | Purpose |
|---|---|---|
| GET | `/api/products` | List active products |
| GET | `/api/products/:id` | Get one active product |

Query options:
- `?page=1&limit=20`
- `?search=shoe`
- `?category=Shoes`
- `?minPrice=100&maxPrice=5000`
- `?sort=newest` (also `oldest`, `price_asc`, `price_desc`, `name`)

### Admin login
`POST /api/auth/login`

Body:
```json
{
  "email": "admin@example.com",
  "password": "YOUR_ADMIN_PASSWORD"
}
```

Copy the returned `token`. In Postman, for protected requests, choose Authorization > Bearer Token and paste the token.

### Protected admin product routes
| Method | URL | Purpose |
|---|---|---|
| GET | `/api/products/admin/all` | List all products, including inactive |
| POST | `/api/products` | Create product |
| PUT/PATCH | `/api/products/:id` | Update product |
| DELETE | `/api/products/:id` | Permanently delete product |

Example create/update JSON:
```json
{
  "name": "Everyday Sneakers",
  "description": "Comfortable everyday shoes",
  "price": 4500,
  "category": "Shoes",
  "brand": "Example",
  "stock": 12,
  "image": "https://example.com/shoes.jpg"
}
```

The `image` field accepts an HTTP or HTTPS image URL. This starter server does not upload image files; add Cloudinary or another storage provider for real uploads.

## Frontend connection with Axios

Install Axios in your frontend project:
```bash
npm install axios
```

Example `src/api.js`:
```javascript
import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000/api"
});

export default API;
```

Public product list:
```javascript
API.get("/products")
  .then((response) => console.log(response.data.products))
  .catch((error) => console.error(error.response?.data || error.message));
```

Admin login:
```javascript
API.post("/auth/login", {
  email: "admin@example.com",
  password: "YOUR_ADMIN_PASSWORD"
})
  .then((response) => {
    const token = response.data.token;
    // Keep token handling appropriate for your app.
    console.log("Admin logged in");
  })
  .catch((error) => console.error(error.response?.data || error.message));
```

For admin API requests, send:
```javascript
API.post("/products", productData, {
  headers: { Authorization: `Bearer ${token}` }
});
```

The admin panel and storefront must use the same API base URL. After a successful create/update/delete, refresh the storefront product list (or use a query cache invalidation strategy) so it displays the latest database data.

## Important security notes
- Never commit `.env` or share your MongoDB URI, password, or JWT secret.
- Change any database password that has been exposed.
- Product write endpoints are protected by an admin JWT.
- This project seeds one admin from environment variables; it does not provide public admin registration.
- Use HTTPS in production, configure exact production frontend origins, rotate secrets, and use a managed database with least-privilege access.
- For production image uploads, use a dedicated image storage service. Do not save uploaded files directly in memory or trust arbitrary file paths.

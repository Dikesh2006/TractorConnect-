# TractorConnect (ट्रैक्टर कनेक्ट) – Production Deployment Guide 🚀

This guide explains how to deploy **TractorConnect** to production with zero errors.

---

## 📋 Required Environment Variables Checklist

Before deploying, ensure you have these values ready:

| Variable | Environment | Example / Format | Description |
| :--- | :--- | :--- | :--- |
| `NODE_ENV` | Backend | `production` | Enables production optimizations, logging, and security |
| `PORT` | Backend | `5000` (auto-set on Render/Railway) | Server listen port |
| `MONGODB_URI` | Backend | `mongodb+srv://user:pass@cluster.mongodb.net/tractorconnect?retryWrites=true&w=majority` | **MongoDB Atlas Cloud URI** (Local `127.0.0.1` will NOT work on cloud) |
| `JWT_SECRET` | Backend | `secure_tractorconnect_jwt_secret_key_32_chars_min` | **Must be at least 32 characters** in production |
| `CLIENT_URL` | Backend | `https://your-frontend.vercel.app` or `*` | Allowed CORS frontend origins (comma-separated if multiple) |
| `VITE_API_URL` | Frontend | `https://your-backend.onrender.com/api/v1` | Backend API URL (leave blank for unified single-service deployment) |

---

## 🛠 Option 1: 1-Click Unified Full-Stack Deployment (Render / Railway) — Recommended ⭐

Deploy both the Express backend and React Vite frontend in **one single Web Service**.

### Steps for Render:
1. Push your repository to GitHub.
2. Sign up / Log in to [Render](https://render.com).
3. Click **New +** > **Web Service**.
4. Connect your GitHub repository (`Trector-managment` or `TractorConnect-`).
5. Configure the deployment settings:
   - **Name:** `tractorconnect`
   - **Environment:** `Node`
   - **Build Command:** `npm run build` *(or `npm run install:all && npm run build`)*
   - **Start Command:** `npm start`
6. Add Environment Variables under **Advanced**:
   - `NODE_ENV`: `production`
   - `MONGODB_URI`: `<Your MongoDB Atlas Connection String>`
   - `JWT_SECRET`: `<A random string with at least 32 characters>`
   - `CLIENT_URL`: `*`
7. Click **Deploy Web Service**.
8. Once deployment is live, your website will be available at `https://tractorconnect.onrender.com`. Both the frontend UI and the `/api/v1` endpoints run from the same domain!

---

## 🌐 Option 2: Decoupled Deployment (Vercel Frontend + Render Backend)

### Step A: Deploy Backend on Render
1. Create a **Web Service** on Render with:
   - **Root Directory:** `server`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - Add Environment Variables: `NODE_ENV`, `MONGODB_URI`, `JWT_SECRET`, and `CLIENT_URL` (set to your Vercel URL, e.g. `https://tractorconnect.vercel.app`).
2. Copy your backend URL: e.g. `https://tractorconnect-api.onrender.com`.

### Step B: Deploy Frontend on Vercel
1. Log in to [Vercel](https://vercel.com) and click **Add New** > **Project**.
2. Select your repository.
3. In Project Settings:
   - **Framework Preset:** `Vite`
   - **Root Directory:** `client`
4. Add Environment Variable:
   - `VITE_API_URL`: `https://tractorconnect-api.onrender.com/api/v1`
5. Click **Deploy**. Vercel will build and host the React application with SPA routing handled automatically by `vercel.json`.

---

## 🗄️ Setting Up MongoDB Atlas (Cloud Database)

Cloud hosting platforms cannot connect to `localhost:27017`. You must use MongoDB Atlas:
1. Go to [MongoDB Atlas](https://www.mongodb.com/atlas) and create a free M0 cluster.
2. In **Database Access**, create a user (e.g. `tractor_admin`) with password.
3. In **Network Access**, click **Add IP Address** > choose **Allow Access from Anywhere (`0.0.0.0/0`)**.
4. Click **Connect** > **Drivers** > copy the connection string.
5. Replace `<password>` with your database user password, and set it as `MONGODB_URI`.

---

## 🌱 Seeding Initial Services & Admin in Production

To populate the database with initial farming services and admin account:
1. In the Render / Railway Dashboard, open the **Shell** / **Console** tab.
2. Run:
   ```bash
   npm run seed
   ```
   *(or `npm --prefix server run seed`)*
3. Default admin credentials:
   - **Mobile:** `9876543210`
   - **Password:** `Admin@Tractor2025`

---

## 🔍 Common Deployment Errors & Solutions

| Error Message | Cause | Resolution |
| :--- | :--- | :--- |
| `npm ERR! Missing script: "build"` | Cloud platform executed `npm run build` in root where no build script was defined | Fixed in root `package.json` (`"build": "npm --prefix client run build"`) |
| `npm ERR! Missing script: "start"` | Cloud platform executed `npm start` in root where no start script was defined | Fixed in root `package.json` (`"start": "node server/src/index.js"`) |
| `FATAL SECURITY ERROR: JWT_SECRET must be at least 32 characters` | `JWT_SECRET` was omitted or is too short | Provide a 32+ character random string in host environment variables |
| `MongooseServerSelectionError: connect ECONNREFUSED 127.0.0.1:27017` | `MONGODB_URI` points to local MongoDB | Configure cloud MongoDB Atlas URI in deployment settings |
| `CORS policy violation: Origin ... not allowed` | `CLIENT_URL` doesn't match frontend domain | Set `CLIENT_URL` to your frontend domain or `*` |
| `net::ERR_CONNECTION_REFUSED http://localhost:5000` | Frontend was built with default `localhost` API URL | `axios.js` now automatically defaults to relative `/api/v1` in production |
| `404 Not Found on Page Refresh` | Single Page Application (SPA) routes not rewritten to `index.html` | Fixed via `server/src/app.js` SPA fallback, `client/public/_redirects`, and `client/vercel.json` |

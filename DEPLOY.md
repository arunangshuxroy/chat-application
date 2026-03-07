# 💬 Chat Application

A real-time chat application built with **React**, **Node.js**, **Express**, **Socket.io**, and **MongoDB**.

## Features

- 🔐 JWT Authentication (login/signup)
- 💬 Real-time messaging via Socket.io
- ⌨️ Typing indicators
- 📎 Document/image sharing (< 10KB)
- ✅ Read receipts (sent → delivered → seen)
- 🕐 Real timestamps on messages
- 😀 Emoji picker
- 🔴 Unread message badges
- 🟢 Online status indicators

---

## 🏗️ Project Structure

```
chat-application/
├── backend/           # Express + Socket.io API server
│   ├── config/        # Database configuration
│   ├── controllers/   # Route handlers
│   ├── middleware/     # Auth middleware
│   ├── models/        # Mongoose schemas
│   ├── routes/        # API routes
│   ├── socket/        # Socket.io setup
│   └── index.js       # Entry point
├── frontend/          # React application
│   ├── public/
│   └── src/
│       ├── components/
│       ├── config/
│       ├── hooks/
│       ├── redux/
│       └── services/
├── Dockerfile         # Multi-stage Docker build
├── render.yaml        # Render.com blueprint
└── package.json       # Root scripts
```

---

## 🚀 Deployment Options

### Option 1: Render.com (Recommended — Free Tier)

1. **Create a MongoDB Atlas cluster** at [mongodb.com](https://www.mongodb.com/atlas)
   - Get your connection string: `mongodb+srv://user:pass@cluster.mongodb.net/chatdb`

2. **Push code to GitHub**
   ```bash
   git add .
   git commit -m "Prepare for deployment"
   git push origin main
   ```

3. **Deploy on Render**
   - Go to [render.com](https://render.com) → **New** → **Blueprint**
   - Connect your GitHub repo → It will auto-detect `render.yaml`
   - Set the environment variables when prompted:
     - `MONGO_URI` = your MongoDB Atlas connection string
   - Click **Apply** → done!

   **OR manually:**
   - Go to **New** → **Web Service**
   - Connect your repo
   - **Build Command:** `npm run render-build`
   - **Start Command:** `npm start`
   - **Environment:**
     | Key | Value |
     |-----|-------|
     | `NODE_ENV` | `production` |
     | `MONGO_URI` | `mongodb+srv://...` |
     | `JWT_SECRET_KEY` | (any strong random string) |
     | `CLIENT_URL` | `https://your-app.onrender.com` |

---

### Option 2: Railway.app

1. Go to [railway.app](https://railway.app) → **New Project** → **Deploy from GitHub**
2. Connect your repo
3. Add environment variables in the dashboard:
   - `NODE_ENV=production`
   - `MONGO_URI=mongodb+srv://...`
   - `JWT_SECRET_KEY=your_secret`
   - `CLIENT_URL=https://your-app.up.railway.app`
4. Set **Build Command:** `npm run render-build`
5. Set **Start Command:** `npm start`

---

### Option 3: Docker (Any Cloud — AWS, GCP, Azure, DigitalOcean)

```bash
# Build the image
docker build -t chat-app .

# Run the container
docker run -p 8080:8080 \
  -e NODE_ENV=production \
  -e MONGO_URI="mongodb+srv://user:pass@cluster.mongodb.net/chatdb" \
  -e JWT_SECRET_KEY="your_secret_key" \
  -e CLIENT_URL="https://yourdomain.com" \
  chat-app
```

Then deploy the image to any container service (ECS, Cloud Run, App Service, etc.)

---

### Option 4: VPS (Ubuntu/Debian)

```bash
# Clone and install
git clone https://github.com/YOUR_USER/chat-application.git
cd chat-application
npm run install-all
npm run build

# Create backend/.env
cat > backend/.env << EOF
PORT=8080
NODE_ENV=production
MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/chatdb
JWT_SECRET_KEY=your_secret_key
CLIENT_URL=https://yourdomain.com
EOF

# Run with PM2
npm install -g pm2
cd backend && pm2 start index.js --name chat-app
pm2 save && pm2 startup
```

Use **Nginx** as a reverse proxy:
```nginx
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://localhost:8080;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

---

## 🧑‍💻 Local Development

```bash
# 1. Clone the repo
git clone https://github.com/YOUR_USER/chat-application.git
cd chat-application

# 2. Install all dependencies
npm run install-all

# 3. Create backend/.env (copy from example)
cp backend/.env.example backend/.env
# Edit backend/.env with your MongoDB URI and JWT secret

# 4. Start backend (terminal 1)
cd backend && npm run dev

# 5. Start frontend (terminal 2)
cd frontend && npm start
```

Frontend runs on `http://localhost:3000`, Backend on `http://localhost:8080`.

---

## 🔑 Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `PORT` | No | Backend port (default: 8080) |
| `NODE_ENV` | Yes (prod) | Set to `production` for deployment |
| `MONGO_URI` | Yes | MongoDB Atlas connection string |
| `JWT_SECRET_KEY` | Yes | Secret for JWT token signing |
| `CLIENT_URL` | Yes (prod) | Frontend URL for CORS (e.g. `https://your-app.onrender.com`) |
| `LOCAL_MONGO_URI` | No | Local MongoDB fallback for development |
| `REACT_APP_API_URL` | No | Override API URL in frontend (usually not needed in prod) |

---

## 📝 Notes

- **WebSockets**: This app uses Socket.io which requires WebSocket support. Vercel does NOT support WebSockets — use Render, Railway, or Docker.
- **File size**: Document sharing is limited to 10KB (base64 encoded in MongoDB). For larger files, consider integrating Cloudinary or AWS S3.
- **MongoDB Atlas**: Make sure to whitelist `0.0.0.0/0` in Atlas Network Access for cloud deployments.

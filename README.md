# PALS-IIT-PROJECT 🚜🌾 HillSmart Farming Platform

## Features
- 🛒 Marketplace for farm products
- 🚜 Tractor rental system  
- 📊 IoT sensor dashboards (NPK, Node3)
- 👥 Multi-role auth (farmer, buyer, tractor_owner, admin)
- 🌐 Multi-language (EN, HI, TA, KN)
- 📱 Responsive UI (shadcn + Tailwind)

## Tech Stack
```
Frontend: React 18 + Vite + TypeScript + shadcn/ui + Tailwind + i18n
Backend: Node.js + Express + MongoDB + JWT + Cloudinary
Deployment: Vercel (FE) + Render (BE)
```

## 🚀 Quick Start

### 1. Backend Setup
```bash
cd PALS-IIT-PROJECT/backend
cp .env.example .env
# Edit .env → Add MongoDB URI + Cloudinary creds
npm install
npm start
```
**Backend runs**: `http://localhost:5000`

### 2. Frontend Setup  
```bash
cd PALS-IIT-PROJECT
npm install
npm run dev
```
**Frontend runs**: `http://localhost:5173`

### 3. Create Admin
```bash
cd backend
node createAdmin.js
```

### 4. Cloudinary Setup (REQUIRED for images)
1. Create free account: cloudinary.com
2. Copy `cloud_name`, `api_key`, `api_secret` 
3. Add to `backend/.env`
4. Restart backend

### 5. Test Image Uploads
- ✅ AddProduct (Marketing) → Products work
- ✅ TractorRegistration → Tractors work  
- Check uploads in Cloudinary dashboard

## API Endpoints
```
POST /api/products     → Add product (FormData image)
POST /api/tractors/register → Register tractor (FormData image)  
GET  /api/products     → Browse marketplace
GET  /api/tractors     → Browse tractors
```

## Deployment
```
Backend: Render.com → Connect GitHub → backend/ → Node
Frontend: Vercel → Connect GitHub → root → Vite + React
```

## Troubleshooting
```
❌ \"invalid signature\" → Check Cloudinary .env vars
❌ Mongo connection → Verify MONGO_URI  
❌ CORS → Check FRONTEND_URL in .env
```

**Status**: Cloudinary ✅ | Tractors ✅ | Products ✅ | Ready for production!


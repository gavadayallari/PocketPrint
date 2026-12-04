# PocketPrint

**Print Small. Create Big.**

A full-stack MERN D2C e-commerce platform for portable thermal printers, mini Bluetooth printers, label printers, thermal paper rolls, and printer accessories.

## Project Structure

```text
PRD/
├── backend/                # Node.js + Express + MongoDB REST API
│   ├── src/
│   │   ├── config/         # Environment & MongoDB connection
│   │   ├── controllers/    # Route handlers
│   │   ├── middleware/     # Error handling, auth & validation middleware
│   │   ├── models/         # Mongoose schemas (Phase 4+)
│   │   ├── routes/         # Express route definitions
│   │   ├── services/       # Business logic & third-party integrations
│   │   ├── utils/          # Shared helpers
│   │   ├── validators/     # Request payload validation schemas
│   │   ├── app.js          # Express app setup (Helmet, CORS, rate limiting)
│   │   └── server.js       # Server entrypoint
│   ├── .env.example
│   └── package.json
└── frontend/               # React + Vite + TypeScript + Tailwind CSS
    ├── src/
    │   ├── components/     # Reusable UI components (Phase 2+)
    │   ├── context/        # React context providers (Phase 5+)
    │   ├── hooks/          # Custom React hooks (Phase 3+)
    │   ├── pages/          # Customer & Admin pages (Phase 2+)
    │   ├── services/       # API client utilities
    │   ├── types/          # TypeScript interfaces
    │   ├── App.tsx         # Root router & Phase 1 health check shell
    │   ├── index.css       # Tailwind CSS v4 + PocketPrint theme tokens
    │   └── main.tsx        # React entry point
    ├── .env.example
    ├── index.html
    ├── tsconfig.json
    ├── vite.config.ts
    └── package.json
```

## Getting Started (Phase 1)

### 1. Backend Setup
```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

### 2. Frontend Setup
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

- Frontend Dev Server: `http://localhost:5173`
- Backend API Server: `http://localhost:5000`
- Health Check Endpoint: `http://localhost:5000/api/health`


# ERP Purchase Module

## Overview
An ERP-style Purchase Module for managing end-to-end procurement lifecycle, including products, vendors, purchase requests, purchase orders (POs), goods receipts (GRN), invoices, and payments.

## Architecture
- **Frontend**: React 19 + CRACO + Tailwind CSS + Shadcn UI (port 5000)
- **Backend**: FastAPI + Motor/MongoDB (port 8000, optional)
- **State**: React Context API with localStorage persistence

## Project Structure
```
frontend/           # React app (CRACO-based)
  src/
    components/     # Shared UI components (Shadcn)
    context/        # ERPContext.js - global state with localStorage
    pages/          # ERP module pages (Dashboard, Products, Vendors, etc.)
    hooks/          # Custom hooks
    lib/            # Utility functions
backend/            # FastAPI Python server
  server.py         # Main FastAPI app with MongoDB support
  requirements.txt  # Python dependencies
```

## Running the App
- **Frontend workflow**: `cd frontend && npm start` (port 5000, webview)
- **Backend** (optional): `cd backend && uvicorn server:app --host localhost --port 8000`

## Key Notes
- Frontend uses localStorage via ERPContext for all ERP data - works without MongoDB
- Backend MongoDB connection is gracefully optional (falls back if unavailable)
- CRACO configured to allow all hosts for Replit proxy compatibility
- npm used instead of yarn due to environment compatibility
- `emergentintegrations` package removed from requirements.txt (unavailable on pip)
- ajv upgraded to v8 to fix compatibility with webpack/ajv-keywords

## Deployment
- Type: Static site
- Build: `cd frontend && npm install --legacy-peer-deps && npm run build`
- Public Dir: `frontend/build`

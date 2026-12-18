# TrafficGuard — Traffic Violation Reporting, Verification & Fine Management Platform

A full-stack MERN application for centralized traffic violation reporting with photo/video evidence, region-based officer verification, statutory fine generation, online payments, disputes, and refund tracking.

## Project Structure

- `server/` — Node.js + Express + Mongoose REST API, JWT authentication, RBAC (`citizen`, `officer`, `admin`), Multer media uploads (`/uploads`), and database seeder (`seed.js`).
- `client/` — React + Vite + Tailwind CSS frontend using `Public Sans`, `IBM Plex Sans`, and `IBM Plex Mono` typography in a daylight civic design system.

## Setup & Running Locally

### Prerequisites
- Node.js (v18+ recommended) & npm
- MongoDB (local `mongodb://localhost:27017` or MongoDB Atlas URI in `server/.env`)

### 1. Backend Setup
```bash
cd server
npm install
npm run seed
npm run dev
```
The API server starts on `http://localhost:5000`.

### 2. Frontend Setup
```bash
cd client
npm install
npm run dev
```
The Vite dev server starts on `http://localhost:5173`.

## Seeded Demo Accounts
All seeded accounts use the password: `Password123!`

| Role | Email | Notes |
| --- | --- | --- |
| Citizen | `citizen@trafficguard.gov` | Linked plates: `MH12AB4821`, `MH14XY7710` |
| Citizen 2 | `citizen2@trafficguard.gov` | Linked plates: `KA05MN9012`, `DL3CAB1920` |
| Officer (Central) | `officer.central@trafficguard.gov` | Region: `CMD-01` (Central Metro District) |
| Officer (North) | `officer.north@trafficguard.gov` | Region: `NCZ-02` (North Corridor Zone) |
| Administrator | `admin@trafficguard.gov` | System-wide operations, regions & fee rules |

# Accredify AI (VVCE) – frontend demo
React + TypeScript + Vite + Tailwind. All data is mock/simulated.
## Run
npm install && npm run dev   (copy .env.example to .env first)
## Demo
Login with Demo Admin (admin@<domain>) or Demo Staff (staff@<domain>), password `demo1234`.
Set `VITE_VVCE_EMAIL_DOMAIN` once the official domain is confirmed (current value is a placeholder).
Staff flow: Upload > view AI analysis > verify checklist > submit. Admin flow: Review Center > approve/return.
## Backend swap
All calls live in `src/services/api/index.ts`, each commented with its planned FastAPI endpoint. Replace mock bodies with fetch + JWT.
Frontend route guards are UX only; enforce roles and email-domain checks on the backend.

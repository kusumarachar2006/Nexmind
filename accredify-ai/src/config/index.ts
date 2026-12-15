// Central config. Official VVCE domain is NOT confirmed; keep configurable.
export const VVCE_EMAIL_DOMAIN=(import.meta.env.VITE_VVCE_EMAIL_DOMAIN||'example-vvce-domain.ac.in').toLowerCase()
export const API_BASE_URL=import.meta.env.VITE_API_BASE_URL||'http://localhost:8000'
export const ALLOWED_TYPES=['application/pdf','application/vnd.openxmlformats-officedocument.wordprocessingml.document','image/jpeg','image/png']
export const MAX_MB=10

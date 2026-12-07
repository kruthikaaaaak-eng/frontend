# Appointly frontend

React 18, TypeScript, Vite, React Router, Tailwind CSS, and Recharts frontend for the Appointly scheduling API.

## Run locally

Install dependencies and start Vite:

```bash
npm install
npm run dev
```

By default, Vite proxies `/api` requests to `http://localhost:8000`. Set `VITE_API_URL` in `.env` to use a different API origin. See `.env.example`.

Run the production build and type check with:

```bash
npm run build
npm run typecheck
```

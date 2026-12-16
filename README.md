# Bethel Associates – MERN-style website (no database)

React (Vite + Tailwind 4) client and an Express server. All content lives in JSON files, so there is no database.

## Run

```
npm run install:all
npm run dev        # server on :3001, client on :5173 (proxies /api)
npm run build      # builds client/dist
npm start          # Express serves API + built client on :3001
```

## Content
Edit the files in `server/data/`:
- `content.json` – site details, home, about, contact, services, UPS, testimonials
- `properties.json` – the 87 property and project posts
- `projects.json` – the 5 featured project pages
- `newLaunches.json` – the 100 "New Launch Properties" shown in the header

Images, videos and brochures are in `client/public/uploads` and `client/public/images`.

## Forms / email
The contact and newsletter forms POST to `/api/contact` and `/api/newsletter`. Copy `server/.env.example` to `server/.env` and fill in the SMTP_* values to receive emails. Without SMTP, messages are logged to the server console.

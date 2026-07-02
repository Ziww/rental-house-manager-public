# Private Rental House Manager

A private React + Tailwind + FullCalendar dashboard for managing your rental houses, reservations, payments, cleaning notes, exports, and invoices.

## Run locally

```powershell
npm.cmd install
copy .env.example .env
npm.cmd run dev
```

Open http://localhost:5173.

Development login comes from your `.env` file:

```text
ADMIN_EMAIL=you@example.com
ADMIN_PASSWORD=replace-with-a-strong-password
```

Set `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `JWT_SECRET` in `.env` before using it for real bookings.

## PostgreSQL

Set `DATABASE_URL` in `.env`, then start the app. The server creates the `houses` and `reservations` tables automatically. It does not create sample houses.

Example:

```text
DATABASE_URL=postgres://postgres:postgres@localhost:5432/rental_manager
```

If `DATABASE_URL` is not set, the app saves local data in `data/database.json`.

## Production Build

Create the shareable frontend build:

```powershell
npm.cmd run build
```

The built website files are placed in `dist/`.

To run the built app with the Node backend:

```powershell
npm.cmd start
```

Then open http://localhost:4000.

## Will My Data Be Saved?

Yes on your computer: if PostgreSQL is not configured, the app saves your houses and reservations in `data/database.json`.

For a real online deployment, use PostgreSQL by setting `DATABASE_URL`. Many online hosts delete local files during restarts or redeploys, so `data/database.json` is good for local use but not a safe online database.

## Deploy Online

This app must be deployed as a Node.js web service with PostgreSQL. Uploading only `dist/` is not enough.

### Render Blueprint

This project includes `render.yaml`. On Render:

1. Push the project to GitHub.
2. Create a new Blueprint from the repo.
3. Render will create the web service and PostgreSQL database.
4. Render will ask for:
   - `ADMIN_EMAIL`
   - `ADMIN_PASSWORD`

Render fills `DATABASE_URL` automatically from the database and generates `JWT_SECRET`.

### Railway

This project includes `railway.json`. On Railway:

1. Create a new project from GitHub.
2. Add a PostgreSQL database service.
3. Add these variables to the web service:
   - `DATABASE_URL`
   - `JWT_SECRET`
   - `ADMIN_EMAIL`
   - `ADMIN_PASSWORD`

Use:

```text
Build command: npm install && npm run build
Start command: npm start
Health check: /api/health
```

### Uploads Warning

Guest ID/passport uploads are stored in `uploads/` on the server. Many hosts do not keep local uploaded files forever. Houses and reservations are safe in PostgreSQL, but for permanent uploaded photos, use cloud storage such as S3, Cloudinary, or Supabase Storage.

## Features Included

- Private email/password login.
- Dashboard cards for your houses.
- Airbnb-style monthly calendar with colored reservations.
- Drag and drop calendar reservation date changes.
- Reservation form with guest details, payments, notes, cleaning notes, and ID/passport upload.
- Search and filters by guest, phone, house, date, and payment status.
- Statistics for income, occupancy, availability, check-ins, and check-outs.
- Notifications for tomorrow's check-ins/check-outs and unpaid balances.
- CSV and Excel export.
- PDF invoice generation.
- English, French, and Arabic UI labels.

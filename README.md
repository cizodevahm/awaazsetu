# AwaazSetu

AwaazSetu helps citizens report infrastructure problems and track their requests. Photos, location, descriptions and voice notes bring the evidence together so problems such as potholes, drainage failures and broken streetlights can be communicated clearly.

## Features and technology

- Submit a photo, location, description and optional recorded voice note.
- Receive a unique reference number and use Track Request to retrieve the report, attachments and status history.
- Default local demo persists reports across container restarts without credentials, imported data or external services.
- Next.js 16, React 19, Tailwind CSS and Node.js power the demo. The included optional Flask backend uses PostgreSQL/PostGIS, OpenAI and AWS S3 for AI processing and administrative workflows.

## Prerequisites and Docker startup

Install Docker Engine/Desktop with Docker Compose. Start Docker first. Internet access is needed for the initial image/dependency build.

From the repository root run only:

```sh
docker-compose up
```

Compose installations using the newer command can use `docker compose up`.
Open **http://localhost:3000**. No `.env`, API key, database setup or data import is required. The first build can take several minutes. Port 3000 must be free.

Reports are stored in the `demo-data` Docker volume. `docker-compose down` preserves them. `docker-compose down -v` permanently removes demo reports and attachments.

## Submit a complaint

1. Open the home page and upload or capture a JPG, PNG or WebP photo (up to 10 MB).
2. Allow location access, or enter latitude and longitude manually (for example 22.3039, 70.8022).
3. Add a description. To attach a voice note, press the microphone recording control, allow microphone access, speak, then stop recording. Preview the audio before submitting.
4. Submit the form. Save the generated `RIF-XXXXXX` reference number.

Microphone and camera access require browser permission and localhost or HTTPS. Use fictional demonstration content only.

## Track a request

Click **Track Request** in the navigation and paste your saved reference number, or click **Track This Request** after submission. The report shows its pending status, evidence and history; the saved voice note is available for playback. An unknown reference returns a not-found message.

## Optional environment variables and integrations

The default Docker demo requires no environment variables. For development, run `npm ci` and `npm run dev` inside `frontend`. `frontend/.env.example` lists optional settings; copy it to `.env.local` only if needed.

- `DEMO_DATA_DIR`: optional writable location for demo JSON records and media; defaults to `.demo-data` in the frontend working directory.
- `BACKEND_URL`: optional server-side Flask URL. Setting it switches complaint submission/tracking to the external backend.
- `NEXT_PUBLIC_API_BASE_URL`: optional browser-accessible backend URL, set at build time. Never put secrets in `NEXT_PUBLIC_*` variables.

The Flask integration is separate from the default Docker demo. It requires Python 3.11+, dependencies in `backend/requirements.txt`, PostgreSQL with PostGIS, migrations 001–006 in order, and the database, OpenAI and AWS settings listed in `backend/.env.example`. Run `python run.py` in `backend` after configuration. WhatsApp is disabled by default. Never commit real environment files or credentials.

## Prototype limitations

- Demo reports are local demonstrations and are not delivered to a municipality. They remain pending; there is no demo administrator workflow.
- Demo mode does not perform AI classification, transcription, duplicate detection or automated resolution. Audio is saved as recorded.
- Optional map tiles and browser geolocation may need network access; manual coordinate entry remains available.
- Demo storage is intended for a single local instance. There is no authentication, rate limiting, storage quota or production privacy lifecycle. Anyone with a reference can view its report; use no personal or confidential information.
- The optional production backend still requires service credentials and database migrations.

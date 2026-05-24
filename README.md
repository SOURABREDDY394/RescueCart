# RescueCart AI

**Trust-Based Real-Time Surplus Commerce Powered by Valkey**

RescueCart AI is a hackathon demo that converts surplus inventory into time-sensitive rescue opportunities. Instead of a normal e-commerce clone, `/rag-mart` presents a real-time surplus marketplace where users can reserve bakery boxes, veggie packs, meal combos, grocery surplus, electronics surplus, and household essentials before they become waste.

The current luxury "Bespoke Heritage" direction is not the final product direction. The frontend story, UI, sections, labels, and demo flow now follow the RescueCart AI surplus marketplace PRD while preserving the Valkey-backed backend work.

## What Valkey Powers

| Capability | Valkey usage |
| --- | --- |
| Cart and reservations | Cart/reservation hashes keyed by logged-in demo email with pickup phone metadata |
| Trending surplus | Sorted sets rank live item views and rescue reservations |
| Search analytics | Counters track item discovery and marketplace browsing |
| Rate limiting | Demo metrics include API guardrail observability for checkout spikes |
| Activity logs | Lists store reservation, login, checkout, and admin activity |
| Recommendation cache | Category recommendation payloads are cached with TTL for fast replacement suggestions |
| Seller trust | Sorted sets hold seller trust/rating metrics for admin visibility |
| Admin observability | The dark Ops Command Center reads Valkey-backed metrics and logs |

If Valkey is unavailable during a local preview, the backend falls back to in-memory state so the UI can still be judged. Docker is the recommended setup because it runs frontend, backend, and Valkey together.

## Demo Authentication

Authentication is intentionally demo-friendly:

- Use any valid-looking email, such as `judge@example.com`.
- No OAuth or complex auth is required.
- The frontend stores the demo session locally so refresh does not immediately log out.
- Phone number is optional.
- Add a phone number during login/profile or reservation checkout to show pickup update contact info.
- Cart and reservation state are connected to the logged-in email session.

## Run With Docker

```bash
docker compose up --build
```

Open:

- Frontend: [http://localhost:3000/rag-mart](http://localhost:3000/rag-mart)
- Backend health: [http://localhost:4000/api/health](http://localhost:4000/api/health)

Docker services:

- `frontend`: React production build served by nginx
- `backend`: Express API for sessions, carts, reservations, checkout, metrics
- `valkey`: Valkey server used by the backend through `VALKEY_URL=redis://valkey:6379`

Validate the compose file:

```bash
docker compose config
```

## Run Locally Without Docker

Start Valkey:

```bash
docker run --rm -p 6379:6379 --name rescuecart-valkey valkey/valkey:8-alpine
```

Start the backend:

```bash
cd backend
npm install
$env:VALKEY_URL="redis://localhost:6379"
npm start
```

Start the frontend in another terminal:

```bash
cd frontend
npm install
$env:REACT_APP_API_URL="http://localhost:4000/api"
npm start
```

Open [http://localhost:3000/rag-mart](http://localhost:3000/rag-mart).

## Verify Valkey Is Working

Health check:

```bash
curl http://localhost:4000/api/health
```

Expected `valkey` value when connected:

```json
{
  "ok": true,
  "service": "RescueCart AI API",
  "valkey": "connected"
}
```

Inspect Valkey keys:

```bash
docker exec -it rescuecart-valkey valkey-cli keys "rescuecart:*"
docker exec -it rescuecart-valkey valkey-cli zrevrange rescuecart:trending 0 -1 WITHSCORES
docker exec -it rescuecart-valkey valkey-cli lrange rescuecart:activity 0 10
```

## Useful Commands

| Command | Description |
| --- | --- |
| `cd frontend && npm run build` | Verify the React build |
| `cd backend && npm start` | Run the API locally |
| `docker compose up --build` | Recommended judging setup |
| `docker compose config` | Validate Docker configuration |
| `curl http://localhost:4000/api/health` | Check backend and Valkey status |

## Project Structure

```text
RAG-MART/
├── backend/                 # Express + Valkey API
├── frontend/                # React application
│   └── src/pages/
│       ├── RagMartPage.jsx  # RescueCart AI marketplace
│       └── RagMartPage.css  # New design direction
├── docker-compose.yml
└── README.md
```

## License

This project is open source and available for educational and hackathon purposes.

# CarRecomSYS Backend (Node + Express)

## What it does

- `POST /api/recommend` accepts simple filters and returns the **top 3** matching cars from a **local JSON** file.

## Run

```bash
cd backend
npm install
npm run dev
```

Server starts on `http://localhost:3001`.

## Endpoint

### `POST /api/recommend`

Request body (all optional):

```json
{
  "budget": 1500000,
  "fuelUsage": 6.5,
  "priority": "budget",
  "types": ["suv", "sedan"]
}
```

- `budget`: max price (number)
- `fuelUsage`: max fuel usage in **L/100km** (number)
- `priority`: `"budget"` | `"fuel"` | `"balanced"`
- `types`: string or string[]

Response:

```json
{
  "filters": { "budget": 1500000, "fuelUsage": 6.5, "priority": "budget", "types": ["suv", "sedan"] },
  "results": [{ "id": "nexon-2024", "name": "Tata Nexon", "score": 0.81 }]
}
```

## Data

Edit `data/cars.json` to add/update cars. Each car should include:

- `id`, `name`, `type`
- `price` (number)
- `fuelUsage` (number, L/100km)


# Superhero Backend

Simple Express API that proxies and normalizes data from the public [akabab/superhero-api](https://akabab.github.io/superhero-api/).

## Run

```bash
cd backend
npm install
npm start
```

Server: `http://localhost:3001`

## Endpoints

- `GET /api/health` — health check
- `GET /api/characters?type=hero|villain|all&limit=24&search=batman` — list characters
- `GET /api/characters/:id` — single character detail

`type` maps to alignment from the source API: `hero -> good`, `villain -> bad`.

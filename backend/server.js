const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3001;
const SOURCE_URL = 'https://akabab.github.io/superhero-api/api/all.json';

app.use(cors());
app.use(express.json());

let cache = { data: null, fetchedAt: 0 };
const CACHE_TTL = 1000 * 60 * 30; // 30 minutes

async function getAllCharacters() {
  const now = Date.now();
  if (cache.data && now - cache.fetchedAt < CACHE_TTL) return cache.data;
  const res = await fetch(SOURCE_URL);
  if (!res.ok) throw new Error(`Upstream error: ${res.status}`);
  const data = await res.json();
  cache = { data, fetchedAt: now };
  return data;
}

function normalize(c) {
  const stats = c.powerstats || {};
  const values = Object.values(stats).map((n) => Number(n) || 0);
  const score = values.length ? Math.round(values.reduce((a, b) => a + b, 0) / values.length) : 0;
  return {
    id: c.id,
    name: c.name,
    fullName: c.biography?.fullName || c.name,
    alignment: c.biography?.alignment || 'unknown',
    publisher: c.biography?.publisher || 'Unknown',
    firstAppearance: c.biography?.firstAppearance || '-',
    placeOfBirth: c.biography?.placeOfBirth || '-',
    occupation: c.work?.occupation || '-',
    groupAffiliation: c.connections?.groupAffiliation || '-',
    image: c.images?.lg || c.images?.md || c.images?.sm || '',
    imageSm: c.images?.sm || c.images?.md || '',
    powerstats: {
      intelligence: Number(stats.intelligence) || 0,
      strength: Number(stats.strength) || 0,
      speed: Number(stats.speed) || 0,
      durability: Number(stats.durability) || 0,
      power: Number(stats.power) || 0,
      combat: Number(stats.combat) || 0,
    },
    score,
  };
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, source: 'akabab superhero-api' });
});

app.get('/api/characters', async (req, res) => {
  try {
    const type = String(req.query.type || 'all').toLowerCase();
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 24, 1), 100);
    const search = String(req.query.search || '').toLowerCase().trim();

    const all = (await getAllCharacters()).map(normalize);
    let filtered = all;
    if (type === 'hero' || type === 'heroes' || type === 'good') {
      filtered = all.filter((c) => c.alignment === 'good');
    } else if (type === 'villain' || type === 'villains' || type === 'bad') {
      filtered = all.filter((c) => c.alignment === 'bad');
    } else if (type === 'neutral') {
      filtered = all.filter((c) => c.alignment === 'neutral');
    }

    if (search) {
      filtered = filtered.filter(
        (c) =>
          c.name.toLowerCase().includes(search) ||
          c.fullName.toLowerCase().includes(search) ||
          c.publisher.toLowerCase().includes(search)
      );
    }

    filtered.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
    res.json({
      total: filtered.length,
      items: filtered.slice(0, limit),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch characters', detail: err.message });
  }
});

app.get('/api/characters/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    const all = (await getAllCharacters()).map(normalize);
    const found = all.find((c) => c.id === id);
    if (!found) return res.status(404).json({ error: 'Character not found' });
    res.json(found);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch character', detail: err.message });
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Superhero API server running on http://localhost:${PORT}`);
});

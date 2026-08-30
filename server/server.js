const express = require('express');
const path = require('path');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

const categories = [
  'Movies',
  'TV Shows',
  'Sports',
  'News',
  'Premium',
  'Kids',
  'Live TV',
  'Documentaries'
];

const shows = [
  {
    id: 'last-stand',
    title: 'The Last Stand',
    type: 'Movie',
    year: 2025,
    duration: '2h 14m',
    rating: 'UA13+',
    tags: ['Action', 'Thriller', 'High Stakes'],
    description: 'A retired field agent has one final mission to stop a covert citywide takeover before sunrise.',
    image: 'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=900&q=80',
    accent: '#ff4d6d',
    featured: true,
    live: false
  },
  {
    id: 'crime-city',
    title: 'Crime City',
    type: 'Series',
    year: 2024,
    duration: '8 Episodes',
    rating: 'A',
    tags: ['Crime', 'Drama', 'Mystery'],
    description: 'A sharp investigator uncovers a powerful web of deception inside the citys most elite circles.',
    image: 'https://images.unsplash.com/photo-1497032628192-86f99bcd76bc?auto=format&fit=crop&w=900&q=80',
    accent: '#5eead4',
    featured: false,
    live: false
  },
  {
    id: 'cricket-live',
    title: 'Cricket Live',
    type: 'Sports',
    year: 2026,
    duration: 'Live',
    rating: 'TV-14',
    tags: ['IPL', 'Live', 'Sports'],
    description: 'Catch every boundary, wicket, and post-match discussion from the biggest matches of the season.',
    image: 'https://images.unsplash.com/photo-1547347298-4074fc3086f0?auto=format&fit=crop&w=900&q=80',
    accent: '#fb7185',
    featured: false,
    live: true
  },
  {
    id: 'mighty-icons',
    title: 'Mighty Icons',
    type: 'Documentary',
    year: 2025,
    duration: '1h 38m',
    rating: 'U',
    tags: ['Inspiring', 'Sport', 'Legacy'],
    description: 'A tribute to athletes who redefined greatness and inspired a generation of dreamers.',
    image: 'https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=900&q=80',
    accent: '#facc15',
    featured: false,
    live: false
  },
  {
    id: 'movie-night',
    title: 'Movie Night',
    type: 'Comedy',
    year: 2023,
    duration: '1h 52m',
    rating: 'U/A 7+',
    tags: ['Comedy', 'Family', 'Feel Good'],
    description: 'A hilarious family road trip turns into a surprising treasure hunt across the country.',
    image: 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=900&q=80',
    accent: '#38bdf8',
    featured: false,
    live: false
  },
  {
    id: 'panchayat',
    title: 'Panchayat',
    type: 'Series',
    year: 2024,
    duration: '12 Episodes',
    rating: 'U',
    tags: ['Comedy', 'Drama', 'Village Life'],
    description: 'A young city guy adjusts to a rural posting where every day brings a new surprise.',
    image: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=900&q=80',
    accent: '#34d399',
    featured: false,
    live: false
  },
  {
    id: 'divine-court',
    title: 'Divine Court',
    type: 'Drama',
    year: 2025,
    duration: '9 Episodes',
    rating: 'A',
    tags: ['Legal', 'Drama', 'Power'],
    description: 'A young lawyer battles a broken system while uncovering a story no court was ready to hear.',
    image: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=900&q=80',
    accent: '#a78bfa',
    featured: false,
    live: false
  },
  {
    id: 'super-kids',
    title: 'Super Kids',
    type: 'Kids',
    year: 2026,
    duration: '26 Episodes',
    rating: 'U',
    tags: ['Animation', 'Adventure', 'Family'],
    description: 'A team of curious siblings unlocks magical powers and saves the city one adventure at a time.',
    image: 'https://images.unsplash.com/photo-1516627145497-ae6968895b74?auto=format&fit=crop&w=900&q=80',
    accent: '#22c55e',
    featured: false,
    live: false
  }
];

const sections = {
  'Trending Now': shows.slice(0, 5),
  'Top Picks for You': shows.slice(1, 6),
  'Live Sports': [shows[2], shows[3]],
  'Fresh on JioHostar': shows.slice(0, 4),
  'Popular in Hindi': shows.slice(1, 5)
};

let locations = [];
let nextLocationId = 1;
const watchlist = new Set();

function getCatalog() {
  const featuredShow = shows.find((show) => show.featured) || shows[0];

  return {
    categories,
    featured: featuredShow,
    sections: Object.keys(sections).map((title) => ({
      title,
      items: sections[title]
    })),
    watchlist: Array.from(watchlist)
  };
}

app.get('/api/health', (req, res) => {
  res.json({ ok: true, app: 'JioHostar Local', timestamp: new Date().toISOString() });
});

app.get('/api/catalog', (req, res) => {
  res.json(getCatalog());
});

app.get('/api/watchlist', (req, res) => {
  res.json({
    items: shows.filter((show) => watchlist.has(show.id))
  });
});

app.post('/api/watchlist', (req, res) => {
  const { id } = req.body || {};
  const show = shows.find((item) => item.id === id);

  if (!show) {
    return res.status(404).json({ error: 'Show not found' });
  }

  if (watchlist.has(id)) {
    watchlist.delete(id);
  } else {
    watchlist.add(id);
  }

  res.json({
    id,
    inWatchlist: watchlist.has(id),
    message: watchlist.has(id) ? 'Added to watchlist' : 'Removed from watchlist'
  });
});

app.get('/api/locations', (req, res) => {
  res.json(locations);
});

app.post('/api/locations', (req, res) => {
  const { name, latitude, longitude } = req.body;

  if (!name || typeof latitude !== 'number' || typeof longitude !== 'number') {
    return res.status(400).json({ error: 'Invalid location payload' });
  }

  const location = {
    id: nextLocationId++,
    name,
    latitude,
    longitude,
    createdAt: new Date().toISOString()
  };

  locations.push(location);
  return res.status(201).json(location);
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

function startServer(port = process.env.PORT || 3000) {
  return new Promise((resolve) => {
    const server = app.listen(port, '127.0.0.1', () => {
      resolve({ server, port: server.address().port });
    });
  });
}

if (require.main === module) {
  startServer().then(() => {
    console.log('JioHostar app running on http://127.0.0.1:3000');
  });
}

module.exports = { app, startServer, getCatalog, shows, categories };

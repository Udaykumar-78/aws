const express = require('express');
const path = require('path');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

let locations = [];
let nextId = 1;

app.get('/api/locations', (req, res) => {
  res.json(locations);
});

app.post('/api/locations', (req, res) => {
  const { name, latitude, longitude } = req.body;

  if (!name || typeof latitude !== 'number' || typeof longitude !== 'number') {
    return res.status(400).json({ error: 'Invalid location payload' });
  }

  const location = {
    id: nextId++,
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
    console.log('Server running on port 3000');
  });
}

module.exports = { app, startServer };

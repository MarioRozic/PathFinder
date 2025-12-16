import express from 'express';
import cors from 'cors';
import { PathFinder } from './PathFinder';
import { MapValidationError } from './map/MapValidator';
import { exampleMaps } from './examples';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Get all example maps
app.get('/api/maps', (req, res) => {
  const maps = exampleMaps.map((map, index) => ({
    id: index + 1,
    name: getMapName(index + 1),
    isValid: index < 6, // First 6 are valid
    map: map,
  }));
  res.json(maps);
});

// Get a specific map
app.get('/api/maps/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (id < 1 || id > exampleMaps.length) {
    return res.status(404).json({ error: 'Map not found' });
  }

  const map = exampleMaps[id - 1];
  res.json({
    id,
    name: getMapName(id),
    isValid: id <= 6,
    map: map,
  });
});

// Process a map
app.post('/api/process', (req, res) => {
  try {
    const { map } = req.body;
    if (!map || !Array.isArray(map)) {
      return res.status(400).json({ error: 'Invalid map format' });
    }

    const result = PathFinder.processMap(map);
    res.json({
      success: true,
      ...result,
    });
  } catch (error) {
    if (error instanceof MapValidationError || error instanceof Error) {
      res.status(400).json({
        success: false,
        error: error.message,
      });
    } else {
      res.status(500).json({
        success: false,
        error: 'Unknown error occurred',
      });
    }
  }
});

function getMapName(id: number): string {
  const names = [
    'Basic example',
    'Go straight through intersections',
    'Letters may be found on turns',
    'Do not collect a letter from the same location twice',
    'Keep direction, even in a compact space',
    'Ignore stuff after end of path',
    'Missing start character',
    'Missing end character',
    'Multiple starts',
    'Fork in path',
    'Broken path',
    'Multiple starting paths',
    'Fake turn',
  ];
  return names[id - 1] || `Map ${id}`;
}

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});

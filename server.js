const express = require('express');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const dataFile = path.join(__dirname, 'data.json');

app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// Initialize data file if it doesn't exist
function initializeDataFile() {
  if (!fs.existsSync(dataFile)) {
    fs.writeFileSync(dataFile, JSON.stringify({ predictions: [] }, null, 2));
  }
}

// Get all predictions
app.get('/api/predictions', (req, res) => {
  try {
    const data = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
    res.json(data.predictions);
  } catch (error) {
    res.status(500).json({ error: 'Failed to read predictions' });
  }
});

// Add a new prediction
app.post('/api/predictions', (req, res) => {
  try {
    const { name, predictions } = req.body;

    if (!name || !predictions) {
      return res.status(400).json({ error: 'Name and predictions are required' });
    }

    const data = JSON.parse(fs.readFileSync(dataFile, 'utf8'));

    // Check if user already exists
    const existingIndex = data.predictions.findIndex(p => p.name.toLowerCase() === name.toLowerCase());
    
    if (existingIndex !== -1) {
      data.predictions[existingIndex] = { name, predictions, timestamp: new Date().toISOString() };
    } else {
      data.predictions.push({ name, predictions, timestamp: new Date().toISOString() });
    }

    fs.writeFileSync(dataFile, JSON.stringify(data, null, 2));
    res.json({ success: true, message: 'Prediction saved!' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to save prediction' });
  }
});

// Delete a prediction
app.delete('/api/predictions/:name', (req, res) => {
  try {
    const { name } = req.params;
    const data = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
    
    data.predictions = data.predictions.filter(p => p.name.toLowerCase() !== name.toLowerCase());
    
    fs.writeFileSync(dataFile, JSON.stringify(data, null, 2));
    res.json({ success: true, message: 'Prediction deleted!' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete prediction' });
  }
});

initializeDataFile();

app.listen(PORT, () => {
  console.log(`⚽ FIFA 2026 World Cup Predictor running on http://localhost:${PORT}`);
});

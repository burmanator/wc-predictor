const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient, ScanCommand, PutCommand, DeleteCommand } = require('@aws-sdk/lib-dynamodb');

const app = express();
const PORT = process.env.PORT || 3000;
const dataFile = path.join(__dirname, 'data.json');

app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));
// CORS: allow frontend to call API. Set ALLOWED_ORIGIN env var to restrict.
const allowedOrigin = process.env.ALLOWED_ORIGIN || '*';
app.use(cors({ origin: allowedOrigin }));

const DDB_TABLE = process.env.DYNAMODB_TABLE || 'wc-predictions';
const AWS_REGION = process.env.AWS_REGION || 'us-east-1';

let ddbClient;
let ddbDocClient;
let useDDB = false;

try {
  ddbClient = new DynamoDBClient({ region: AWS_REGION });
  ddbDocClient = DynamoDBDocumentClient.from(ddbClient);
  useDDB = true;
} catch (err) {
  console.warn('DynamoDB client not configured, falling back to file storage:', err.message || err);
  useDDB = false;
}

// Initialize data file if it doesn't exist
function initializeDataFile() {
  if (!fs.existsSync(dataFile)) {
    fs.writeFileSync(dataFile, JSON.stringify({ predictions: [] }, null, 2));
  }
}

// Helper: read all predictions
async function getAllPredictions() {
  if (useDDB) {
    const cmd = new ScanCommand({ TableName: DDB_TABLE });
    const res = await ddbDocClient.send(cmd);
    return (res.Items || []).map(item => ({ name: item.name, predictions: item.predictions, timestamp: item.timestamp }));
  }

  const data = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
  return data.predictions;
}

// Helper: save prediction (upsert)
async function savePrediction(name, predictions) {
  const item = { name, predictions, timestamp: new Date().toISOString() };
  if (useDDB) {
    const cmd = new PutCommand({ TableName: DDB_TABLE, Item: item });
    await ddbDocClient.send(cmd);
    return;
  }

  const data = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
  const existingIndex = data.predictions.findIndex(p => p.name.toLowerCase() === name.toLowerCase());
  if (existingIndex !== -1) {
    data.predictions[existingIndex] = item;
  } else {
    data.predictions.push(item);
  }
  fs.writeFileSync(dataFile, JSON.stringify(data, null, 2));
}

// Helper: delete prediction
async function deletePrediction(name) {
  if (useDDB) {
    const cmd = new DeleteCommand({ TableName: DDB_TABLE, Key: { name } });
    await ddbDocClient.send(cmd);
    return;
  }

  const data = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
  data.predictions = data.predictions.filter(p => p.name.toLowerCase() !== name.toLowerCase());
  fs.writeFileSync(dataFile, JSON.stringify(data, null, 2));
}

// Routes
app.get('/api/predictions', async (req, res) => {
  try {
    const items = await getAllPredictions();
    res.json(items);
  } catch (error) {
    console.error('Error fetching predictions:', error);
    res.status(500).json({ error: 'Failed to read predictions' });
  }
});

app.post('/api/predictions', async (req, res) => {
  try {
    const { name, predictions } = req.body;
    if (!name || !predictions) {
      return res.status(400).json({ error: 'Name and predictions are required' });
    }

    await savePrediction(name, predictions);
    res.json({ success: true, message: 'Prediction saved!' });
  } catch (error) {
    console.error('Error saving prediction:', error);
    res.status(500).json({ error: 'Failed to save prediction' });
  }
});

app.delete('/api/predictions/:name', async (req, res) => {
  try {
    const { name } = req.params;
    await deletePrediction(name);
    res.json({ success: true, message: 'Prediction deleted!' });
  } catch (error) {
    console.error('Error deleting prediction:', error);
    res.status(500).json({ error: 'Failed to delete prediction' });
  }
});

// Score predictions against actual results
// POST /api/score
// Body: { actual: { r16: {...}, qf: {...}, sf: {...}, f: {...} } }
app.post('/api/score', async (req, res) => {
  try {
    const { actual } = req.body;
    if (!actual) return res.status(400).json({ error: 'Actual results required in body' });

    const items = await getAllPredictions();

    // scoring weights per correct pick by round
    const weights = { r16: 1, qf: 2, sf: 4, f: 8 };

    function scorePrediction(pred) {
      const bs = (pred && pred.predictions && pred.predictions.bracketState) || {};
      let total = 0;
      const breakdown = {};

      Object.keys(weights).forEach((round) => {
        const roundObj = bs[round] || {};
        const actualRound = actual[round] || {};
        let roundCorrect = 0;

        Object.keys(actualRound).forEach((mk) => {
          const actualWinner = actualRound[mk];
          const predicted = roundObj[mk];
          if (predicted && predicted === actualWinner) {
            roundCorrect += 1;
            total += weights[round];
          }
        });

        breakdown[round] = { correct: roundCorrect, weight: weights[round] };
      });

      return { name: pred.name, total, breakdown, timestamp: pred.timestamp };
    }

    const results = items.map(scorePrediction).sort((a, b) => {
      if (b.total !== a.total) return b.total - a.total;
      // tie-breaker: most recent submission wins
      return new Date(b.timestamp) - new Date(a.timestamp);
    });

    res.json({ actual, results });
  } catch (error) {
    console.error('Error scoring predictions:', error);
    res.status(500).json({ error: 'Failed to score predictions' });
  }
});

initializeDataFile();

app.listen(PORT, () => {
  console.log(`⚽ FIFA 2026 World Cup Predictor running on http://localhost:${PORT}`);
  if (useDDB) console.log(`Using DynamoDB table: ${DDB_TABLE} (region: ${AWS_REGION})`);
  else console.log('Using local file storage (data.json). To use DynamoDB, set DYNAMODB_TABLE and AWS_REGION environment variables.');
});

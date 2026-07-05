# ⚽ FIFA 2026 World Cup Predictor

A web application where users can make predictions on teams that will advance from the Round of 16 in the FIFA 2026 World Cup, and view a leaderboard of all predictions.

## Features

- 👥 Users enter their name to make predictions
- 🎯 Select exactly 8 teams out of 16 to advance from the Round of 16
- 📊 View a live leaderboard of all predictions
- 🗑️ Delete predictions if needed
- 📱 Responsive design that works on desktop and mobile
- 🔄 Real-time standings updates

## Installation

1. Make sure you have Node.js installed on your machine
2. Navigate to the project directory:
   ```bash
   cd wc-predictor
   ```

3. Install dependencies:
   ```bash
   npm install
   ```

## Running the Application

1. Start the server:
   ```bash
   npm start
   ```

2. Open your browser and navigate to:
   ```
   http://localhost:3000
   ```

3. Start making predictions! Enter your name, select 8 teams, and submit your prediction.

## How It Works

- **Frontend**: HTML, CSS, and JavaScript provide an interactive UI
- **Backend**: Express.js server handles prediction submissions and retrieval
- **Storage**: Predictions are stored in `data.json` file

## Project Structure

```
wc-predictor/
├── server.js          # Express.js server
├── package.json       # Project dependencies
├── data.json          # Stores all predictions
├── public/
│   ├── index.html     # Main HTML page
│   └── script.js      # Client-side JavaScript
└── instructions.md    # Original project instructions
```

## Available Teams

The application includes 16 teams that typically compete in the World Cup Round of 16:

- Argentina 🇦🇷
- France 🇫🇷
- Germany 🇩🇪
- Spain 🇪🇸
- England 🇬🇧
- Brazil 🇧🇷
- Netherlands 🇳🇱
- Belgium 🇧🇪
- Portugal 🇵🇹
- Italy 🇮🇹
- Mexico 🇲🇽
- USA 🇺🇸
- Japan 🇯🇵
- South Korea 🇰🇷
- Canada 🇨🇦
- Uruguay 🇺🇾

## API Endpoints

- `GET /api/predictions` - Get all predictions
- `POST /api/predictions` - Add a new prediction
- `DELETE /api/predictions/:name` - Delete a prediction by name

## License

ISC

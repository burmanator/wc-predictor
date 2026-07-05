// Bracket data - Round of 16 matchups from the image
const roundOf16 = [
  { id: 'r16_1', team1: '🇵🇾 Paraguay', team2: '🇫🇷 France' },
  { id: 'r16_2', team1: '🇨🇦 Canada', team2: '🇲🇦 Morocco' },
  { id: 'r16_3', team1: '🇵🇹 Portugal', team2: '🇪🇸 Spain' },
  { id: 'r16_4', team1: '🇺🇸 USA', team2: '🇧🇪 Belgium' },
  { id: 'r16_5', team1: '🇧🇷 Brazil', team2: '🇳🇴 Norway' },
  { id: 'r16_6', team1: '🇲🇽 Mexico', team2: '🇬🇧 England' },
  { id: 'r16_7', team1: '🇦🇷 Argentina', team2: '🇪🇬 Egypt' },
  { id: 'r16_8', team1: '🇨🇭 Switzerland', team2: '🇨🇴 Colombia' },
];

// Bracket state management
let bracketState = {
  r16: {},
  qf: {},
  sf: {},
  f: {},
};

// API base from injected config.js (set by Amplify build env var) or empty for same-origin
const API_BASE = (typeof window !== 'undefined' && window.API_URL) ? (window.API_URL + '').replace(/\/+$/,'') : '';

// Initialize bracket
function initBracket() {
  const bracket = document.getElementById('bracket');
  bracket.innerHTML = '';

  // Create all rounds
  createRoundUI('Round of 16', 8, 'r16', roundOf16);
  createRoundUI('Quarterfinals', 4, 'qf', []);
  createRoundUI('Semifinals', 2, 'sf', []);
  createRoundUI('Final', 1, 'f', []);
}

function createRoundUI(roundName, matchupCount, roundId, matches) {
  const bracket = document.getElementById('bracket');
  const roundContainer = document.createElement('div');
  roundContainer.className = 'round';
  roundContainer.id = `round-${roundId}`;
  roundContainer.innerHTML = `<div class="round-title">${roundName}</div>`;

  // grid alignment: total rows equal to number of r16 matchups (8)
  const totalRows = 8;
  // span mapping: how many r16 rows each matchup in this round should span
  const spanMap = { r16: 1, qf: 2, sf: 4, f: 8 };
  const span = spanMap[roundId] || 1;

  // ensure the round uses grid layout so we can place matchups on specific rows
  roundContainer.style.display = 'grid';
  roundContainer.style.gridTemplateRows = `repeat(${totalRows}, auto)`;

  for (let i = 1; i <= matchupCount; i++) {
    const matchupDiv = document.createElement('div');
    matchupDiv.className = 'matchup';
    matchupDiv.id = `matchup-${roundId}-${i}`;

    // compute grid row start so matchups align with source bracket
    const startRow = (i - 1) * span + 1;
    matchupDiv.style.gridRow = `${startRow} / span ${span}`;

    let team1Name = 'TBD';
    let team2Name = 'TBD';

    if (roundId === 'r16' && matches[i - 1]) {
      team1Name = matches[i - 1].team1;
      team2Name = matches[i - 1].team2;
    }

    const team1Div = createTeamDiv(team1Name, roundId, i, 'team1');
    const team2Div = createTeamDiv(team2Name, roundId, i, 'team2');

    matchupDiv.appendChild(team1Div);
    matchupDiv.appendChild(team2Div);
    roundContainer.appendChild(matchupDiv);
  }

  bracket.appendChild(roundContainer);
}

function createTeamDiv(teamName, roundId, matchupNum, slot) {
  const div = document.createElement('div');
  div.className = 'team-option';
  div.textContent = teamName;
  div.id = `team-${roundId}-${matchupNum}-${slot}`;
  div.dataset.roundId = roundId;
  div.dataset.matchupNum = matchupNum;
  div.dataset.slot = slot;

  div.addEventListener('click', () => selectTeamFromBracket(roundId, matchupNum, slot));

  return div;
}

function selectTeamFromBracket(roundId, matchupNum, slot) {
  const teamDiv = document.getElementById(`team-${roundId}-${matchupNum}-${slot}`);
  const teamName = teamDiv.textContent;

  if (teamName === 'TBD') {
    return; // Can't select TBD
  }

  // Update bracket state
  const matchupKey = `${roundId}-${matchupNum}`;
  bracketState[roundId][matchupKey] = teamName;

  // Remove all selected classes from this matchup
  document.querySelectorAll(`[id^="team-${roundId}-${matchupNum}"]`).forEach((el) => {
    el.classList.remove('selected');
  });

  // Add selected class to clicked team
  teamDiv.classList.add('selected');

  // Advance to next round
  advanceToNextRound(roundId, matchupNum, teamName);
}

function advanceToNextRound(roundId, matchupNum, teamName) {
  let nextRoundId = null;
  let nextMatchupNum = null;

  if (roundId === 'r16') {
    nextRoundId = 'qf';
    nextMatchupNum = Math.ceil(matchupNum / 2);
  } else if (roundId === 'qf') {
    nextRoundId = 'sf';
    nextMatchupNum = Math.ceil(matchupNum / 2);
  } else if (roundId === 'sf') {
    nextRoundId = 'f';
    nextMatchupNum = 1;
  } else {
    return; // Final, no next round
  }

  // Determine which slot in the next matchup
  const slot = matchupNum % 2 === 1 ? 'team1' : 'team2';

  // Update the next round team display
  const nextTeamDiv = document.getElementById(`team-${nextRoundId}-${nextMatchupNum}-${slot}`);
  if (nextTeamDiv) {
    nextTeamDiv.textContent = teamName;
    nextTeamDiv.classList.remove('selected'); // Remove selection when auto-populated
  }
}

// Get final champion
function getChampion() {
  const finalTeamDiv1 = document.getElementById('team-f-1-team1');
  const finalTeamDiv2 = document.getElementById('team-f-1-team2');

  if (finalTeamDiv1 && finalTeamDiv1.textContent !== 'TBD' && finalTeamDiv1.classList.contains('selected')) {
    return finalTeamDiv1.textContent;
  }

  if (finalTeamDiv2 && finalTeamDiv2.textContent !== 'TBD' && finalTeamDiv2.classList.contains('selected')) {
    return finalTeamDiv2.textContent;
  }

  return null;
}

// Submit bracket
async function submitBracket() {
  const name = document.getElementById('userName').value.trim();

  if (!name) {
    showMessage('Please enter your name', 'error');
    return;
  }

  const champion = getChampion();
  if (!champion) {
    showMessage('Please complete the bracket (pick a champion by clicking the final winner)', 'error');
    return;
  }

  try {
    const response = await fetch(API_BASE + '/api/predictions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name,
        predictions: { champion, bracketState },
      }),
    });

    if (!response.ok) {
      throw new Error('Failed to save prediction');
    }

    showMessage('✅ Bracket submitted successfully!', 'success');
    document.getElementById('userName').value = '';
    initBracket();
    bracketState = { r16: {}, qf: {}, sf: {}, f: {} };
    setTimeout(() => loadStandings(), 500);
  } catch (error) {
    showMessage('❌ Error submitting bracket. Please try again.', 'error');
  }
}

// Display message
function showMessage(text, type) {
  const messageDiv = document.getElementById('message');
  messageDiv.textContent = text;
  messageDiv.className = `message ${type}`;

  setTimeout(() => {
    messageDiv.className = 'message';
  }, 4000);
}

// Load and display standings
async function loadStandings() {
  try {
    const response = await fetch(API_BASE + '/api/predictions');
    if (!response.ok) {
      throw new Error('Failed to load predictions');
    }

    const predictions = await response.json();

    if (predictions.length === 0) {
      document.getElementById('standingsContainer').innerHTML =
        '<div class="no-standings">No predictions yet. Be the first to predict!</div>';
      return;
    }

    // Sort by submission order (most recent first)
    const sortedPredictions = predictions.sort((a, b) => {
      return new Date(b.timestamp) - new Date(a.timestamp);
    });

    let html = `
      <table class="standings-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Predicted Champion</th>
          </tr>
        </thead>
        <tbody>
    `;

    sortedPredictions.forEach((pred, index) => {
      const champion = pred.predictions.champion || 'No champion selected';
      const pathway = pred.predictions.bracketState || {};

      html += `
        <tr class="standing-row">
          <td><strong>${escapeHtml(pred.name)}</strong></td>
          <td>${escapeHtml(champion)}</td>
        </tr>
        <tr class="standing-pathway-row">
          <td colspan="2">
            <details class="pathway-details">
              <summary>View pathway</summary>
              <div class="pathway-content">${renderPathwayHtml(pathway)}</div>
            </details>
          </td>
        </tr>
      `;
    });

    html += `
        </tbody>
      </table>
    `;

    document.getElementById('standingsContainer').innerHTML = html;
  } catch (error) {
    document.getElementById('standingsContainer').innerHTML =
      '<div class="no-standings">Error loading predictions.</div>';
  }
}

// Escape HTML special characters
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Render the pathway HTML from a saved bracketState
function renderPathwayHtml(pathway) {
  if (!pathway || Object.keys(pathway).length === 0) {
    return '<div class="no-standings">No pathway data available.</div>';
  }

  const roundsOrder = [
    { key: 'r16', title: 'Round of 16' },
    { key: 'qf', title: 'Quarterfinals' },
    { key: 'sf', title: 'Semifinals' },
    { key: 'f', title: 'Final' }
  ];

  let out = '<div class="pathway-list">';

  roundsOrder.forEach((r) => {
    const roundObj = pathway[r.key] || {};
    out += `<div class="pathway-round"><strong>${r.title}</strong><ul>`;
    const matchupKeys = Object.keys(roundObj).sort();
    if (matchupKeys.length === 0) {
      out += '<li><em>No picks</em></li>';
    } else {
      matchupKeys.forEach((mk) => {
        const pick = roundObj[mk];
        out += `<li>${escapeHtml(mk)}: ${escapeHtml(pick)}</li>`;
      });
    }
    out += '</ul></div>';
  });

  out += '</div>';
  return out;
}

// Initialize on page load
initBracket();
loadStandings();

// Reload standings every 5 seconds
setInterval(loadStandings, 5000);


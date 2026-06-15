import { useState } from 'react';
import './GameCard.css';

export default function GameCard({ game, prediction, onPredict }) {
  const [homeScore, setHomeScore] = useState(prediction?.home ?? '');
  const [awayScore, setAwayScore] = useState(prediction?.away ?? '');

  const isFinished = game.finished === 'TRUE';
  const isLive = game.time_elapsed && game.time_elapsed !== 'notstarted' && !isFinished;

  const gameDate = game.date ? new Date(game.date) : null;
  const formattedDate = gameDate
    ? gameDate.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })
    : '';
  const formattedTime = gameDate
    ? gameDate.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
    : '';

  const handleSave = () => {
    if (homeScore !== '' && awayScore !== '') {
      onPredict(game.id || game._id, {
        home: parseInt(homeScore),
        away: parseInt(awayScore),
        gameId: game.id || game._id,
        homeTeam: game.home_team_name_en || game.home_team_label || 'TBD',
        awayTeam: game.away_team_name_en || game.away_team_label || 'TBD',
      });
    }
  };

  const hasPrediction = prediction?.home !== undefined && prediction?.away !== undefined;

  // Check if prediction was correct
  let predictionResult = null;
  if (isFinished && hasPrediction) {
    const actualHome = parseInt(game.home_score);
    const actualAway = parseInt(game.away_score);
    if (prediction.home === actualHome && prediction.away === actualAway) {
      predictionResult = 'exact'; // Exact score
    } else if (
      (prediction.home > prediction.away && actualHome > actualAway) ||
      (prediction.home < prediction.away && actualHome < actualAway) ||
      (prediction.home === prediction.away && actualHome === actualAway)
    ) {
      predictionResult = 'correct'; // Correct winner/draw
    } else {
      predictionResult = 'wrong';
    }
  }

  return (
    <div className={`game-card ${isLive ? 'live' : ''} ${isFinished ? 'finished' : ''} ${predictionResult ? `result-${predictionResult}` : ''}`}>
      {isLive && (
        <div className="live-badge">
          <span className="live-dot"></span>
          AO VIVO — {game.time_elapsed}'
        </div>
      )}

      <div className="game-meta">
        <span className="game-group">Grupo {game.group}</span>
        <span className="game-date">{formattedDate} • {formattedTime}</span>
      </div>

      <div className="game-teams">
        <div className="team home">
          {game.home_team_name_en && <img src={`https://flagcdn.com/w40/${getCountryCode(game.home_team_name_en)}.png`} alt="" className="team-flag" onError={(e) => e.target.style.display='none'} />}
          <span className="team-name">{game.home_team_name_en || game.home_team_label || 'TBD'}</span>
        </div>

        <div className="game-score-area">
          {isFinished || isLive ? (
            <div className="score-display">
              <span className="score">{game.home_score}</span>
              <span className="score-divider">:</span>
              <span className="score">{game.away_score}</span>
            </div>
          ) : (
            <span className="vs-text">VS</span>
          )}
        </div>

        <div className="team away">
          <span className="team-name">{game.away_team_name_en || game.away_team_label || 'TBD'}</span>
          {game.away_team_name_en && <img src={`https://flagcdn.com/w40/${getCountryCode(game.away_team_name_en)}.png`} alt="" className="team-flag" onError={(e) => e.target.style.display='none'} />}
        </div>
      </div>

      {/* Prediction Section */}
      {!isFinished && (
        <div className="prediction-section">
          <div className="prediction-inputs">
            <input
              type="number"
              min="0"
              max="20"
              value={homeScore}
              onChange={(e) => setHomeScore(e.target.value)}
              placeholder="0"
              className="score-input"
            />
            <span className="prediction-x">✕</span>
            <input
              type="number"
              min="0"
              max="20"
              value={awayScore}
              onChange={(e) => setAwayScore(e.target.value)}
              placeholder="0"
              className="score-input"
            />
          </div>
          <button className="save-btn" onClick={handleSave} disabled={homeScore === '' || awayScore === ''}>
            {hasPrediction ? '✏️ Alterar' : '🎯 Salvar Palpite'}
          </button>
        </div>
      )}

      {/* Show prediction result */}
      {isFinished && hasPrediction && (
        <div className={`prediction-result ${predictionResult}`}>
          {predictionResult === 'exact' && '🎯 Placar Exato!'}
          {predictionResult === 'correct' && '✅ Acertou o Resultado!'}
          {predictionResult === 'wrong' && '❌ Errou'}
          <span className="prediction-was">Seu palpite: {prediction.home} x {prediction.away}</span>
        </div>
      )}
    </div>
  );
}

function getCountryCode(name) {
  if (!name) return 'xx';
  const normalized = name.toLowerCase().trim();
  const map = {
    'usa': 'us', 'united states': 'us', 'mexico': 'mx', 'canada': 'ca',
    'brazil': 'br', 'argentina': 'ar', 'france': 'fr', 'germany': 'de',
    'spain': 'es', 'england': 'gb-eng', 'portugal': 'pt', 'netherlands': 'nl',
    'belgium': 'be', 'croatia': 'hr', 'uruguay': 'uy', 'colombia': 'co',
    'italy': 'it', 'japan': 'jp', 'south korea': 'kr', 'korea republic': 'kr',
    'australia': 'au', 'saudi arabia': 'sa', 'iran': 'ir', 'ir iran': 'ir',
    'qatar': 'qa', 'ecuador': 'ec', 'senegal': 'sn', 'ghana': 'gh', 
    'cameroon': 'cm', 'morocco': 'ma', 'tunisia': 'tn', 'nigeria': 'ng', 
    'egypt': 'eg', 'algeria': 'dz', 'switzerland': 'ch', 'denmark': 'dk', 
    'poland': 'pl', 'sweden': 'se', 'norway': 'no', 'serbia': 'rs', 
    'wales': 'gb-wls', 'scotland': 'gb-sct', 'peru': 'pe', 'chile': 'cl', 
    'paraguay': 'py', 'bolivia': 'bo', 'venezuela': 've', 'cabo verde': 'cv',
    'cape verde': 'cv', 'ivory coast': 'ci', "côte d'ivoire": 'ci', "cote d'ivoire": 'ci',
    'mali': 'ml', 'south africa': 'za', 'dr congo': 'cd', 'congo dr': 'cd',
    'democratic republic of the congo': 'cd', 'democratic republic of congo': 'cd',
    'new zealand': 'nz', 'uae': 'ae', 'united arab emirates': 'ae',
    'costa rica': 'cr', 'panama': 'pa', 'honduras': 'hn', 'jamaica': 'jm',
    'el salvador': 'sv', 'guatemala': 'gt', 'trinidad and tobago': 'tt',
    'haiti': 'ht', 'curaçao': 'cw', 'curacao': 'cw',
    'greece': 'gr', 'turkey': 'tr', 'ukraine': 'ua', 'romania': 'ro',
    'hungary': 'hu', 'austria': 'at', 'czech republic': 'cz', 'czechia': 'cz', 
    'democratic republic of tcheca': 'cz', 'czech': 'cz', 'ireland': 'ie',
    'northern ireland': 'gb-nir', 'iceland': 'is', 'finland': 'fi',
    'slovakia': 'sk', 'slovenia': 'si', 'bosnia and herzegovina': 'ba',
    'iraq': 'iq', 'syria': 'sy', 'oman': 'om', 'uzbekistan': 'uz',
    'jordan': 'jo', 'jordania': 'jo', 'jordânia': 'jo',
    'china': 'cn', 'china pr': 'cn', 'vietnam': 'vn', 'thailand': 'th',
    'indonesia': 'id', 'india': 'in', 'burkina faso': 'bf', 'guinea': 'gn',
    'zambia': 'zm', 'angola': 'ao', 'equatorial guinea': 'gq'
  };
  return map[normalized] || 'xx';
}

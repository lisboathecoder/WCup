import GameCard from './GameCard';
import './PredictionsView.css';

export default function PredictionsView({ games, predictions, onPredict, loading }) {
  if (loading) {
    return (
      <div className="loading-container">
        <div className="loader"></div>
        <p>Carregando jogos...</p>
      </div>
    );
  }

  const predictedGames = games.filter(
    (g) => predictions[g.id || g._id]
  );
  const unpredictedGames = games.filter(
    (g) => !predictions[g.id || g._id] && g.finished !== 'TRUE'
  );
  const finishedPredicted = games.filter(
    (g) => predictions[g.id || g._id] && g.finished === 'TRUE'
  );

  // Stats
  const totalPredictions = Object.keys(predictions).length;
  let exactHits = 0;
  let correctHits = 0;
  finishedPredicted.forEach((g) => {
    const pred = predictions[g.id || g._id];
    if (!pred) return;
    const actualHome = parseInt(g.home_score);
    const actualAway = parseInt(g.away_score);
    if (pred.home === actualHome && pred.away === actualAway) {
      exactHits++;
    } else if (
      (pred.home > pred.away && actualHome > actualAway) ||
      (pred.home < pred.away && actualHome < actualAway) ||
      (pred.home === pred.away && actualHome === actualAway)
    ) {
      correctHits++;
    }
  });

  return (
    <div className="predictions-view">
      <h2 className="section-title">
        <span className="section-icon">🎯</span>
        Meus Palpites
      </h2>

      {/* Stats Banner */}
      <div className="stats-banner animate-fade-in-up">
        <div className="stat-item">
          <span className="stat-number">{totalPredictions}</span>
          <span className="stat-label">Palpites</span>
        </div>
        <div className="stat-divider"></div>
        <div className="stat-item">
          <span className="stat-number exact">{exactHits}</span>
          <span className="stat-label">Placar Exato</span>
        </div>
        <div className="stat-divider"></div>
        <div className="stat-item">
          <span className="stat-number correct">{correctHits}</span>
          <span className="stat-label">Resultado Certo</span>
        </div>
      </div>

      {/* Pending predictions */}
      {unpredictedGames.length > 0 && (
        <div className="prediction-group">
          <h3 className="prediction-group-title">
            ⏳ Aguardando Palpite ({unpredictedGames.length})
          </h3>
          <div className="games-list">
            {unpredictedGames.slice(0, 12).map((game, i) => (
              <GameCard
                key={game._id || game.id}
                game={game}
                prediction={predictions[game.id || game._id]}
                onPredict={onPredict}
              />
            ))}
          </div>
          {unpredictedGames.length > 12 && (
            <p className="more-games-text">
              E mais {unpredictedGames.length - 12} jogos...
            </p>
          )}
        </div>
      )}

      {/* Already predicted */}
      {predictedGames.length > 0 && (
        <div className="prediction-group">
          <h3 className="prediction-group-title">
            ✅ Já Palpitado ({predictedGames.length})
          </h3>
          <div className="games-list">
            {predictedGames.map((game) => (
              <GameCard
                key={game._id || game.id}
                game={game}
                prediction={predictions[game.id || game._id]}
                onPredict={onPredict}
              />
            ))}
          </div>
        </div>
      )}

      {unpredictedGames.length === 0 && predictedGames.length === 0 && (
        <div className="empty-state">
          <span className="empty-icon">🎯</span>
          <p>Nenhum jogo disponível para palpitar</p>
        </div>
      )}
    </div>
  );
}

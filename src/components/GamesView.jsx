import GameCard from './GameCard';
import './GamesView.css';

export default function GamesView({ games, predictions, onPredict, loading }) {
  if (loading) {
    return (
      <div className="loading-container">
        <div className="loader"></div>
        <p>Carregando jogos...</p>
      </div>
    );
  }

  if (games.length === 0) {
    return (
      <div className="empty-state">
        <span className="empty-icon">⚽</span>
        <p>Nenhum jogo encontrado</p>
      </div>
    );
  }

  // Separate games by status
  const liveGames = games.filter(
    (g) => g.time_elapsed && g.time_elapsed !== 'notstarted' && g.finished !== 'TRUE'
  );
  const upcomingGames = games.filter(
    (g) => (!g.time_elapsed || g.time_elapsed === 'notstarted') && g.finished !== 'TRUE'
  );
  const finishedGames = games.filter((g) => g.finished === 'TRUE');

  // Sort upcoming by date
  upcomingGames.sort((a, b) => new Date(a.date) - new Date(b.date));
  // Sort finished by date desc
  finishedGames.sort((a, b) => new Date(b.date) - new Date(a.date));

  return (
    <div className="games-view">
      <h2 className="section-title">
        <span className="section-icon">⚽</span>
        Jogos da Copa 2026
      </h2>

      {/* Live Games */}
      {liveGames.length > 0 && (
        <div className="games-section">
          <h3 className="games-section-title live-title">
            <span className="live-indicator"></span>
            Ao Vivo ({liveGames.length})
          </h3>
          <div className="games-grid">
            {liveGames.map((game) => (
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

      {/* Upcoming Games */}
      {upcomingGames.length > 0 && (
        <div className="games-section">
          <h3 className="games-section-title">
            📅 Próximos Jogos ({upcomingGames.length})
          </h3>
          <div className="games-grid">
            {upcomingGames.slice(0, 16).map((game, i) => (
              <GameCard
                key={game._id || game.id}
                game={game}
                prediction={predictions[game.id || game._id]}
                onPredict={onPredict}
              />
            ))}
          </div>
          {upcomingGames.length > 16 && (
            <p className="more-games-text">
              E mais {upcomingGames.length - 16} jogos futuros...
            </p>
          )}
        </div>
      )}

      {/* Finished Games */}
      {finishedGames.length > 0 && (
        <div className="games-section">
          <h3 className="games-section-title">
            ✅ Encerrados ({finishedGames.length})
          </h3>
          <div className="games-grid">
            {finishedGames.slice(0, 12).map((game) => (
              <GameCard
                key={game._id || game.id}
                game={game}
                prediction={predictions[game.id || game._id]}
                onPredict={onPredict}
              />
            ))}
          </div>
          {finishedGames.length > 12 && (
            <p className="more-games-text">
              E mais {finishedGames.length - 12} jogos encerrados...
            </p>
          )}
        </div>
      )}
    </div>
  );
}

import './GroupsView.css';

export default function GroupsView({ games, teams, loading }) {
  if (loading) {
    return (
      <div className="loading-container">
        <div className="loader"></div>
        <p>Carregando grupos...</p>
      </div>
    );
  }

  // Build group data from teams
  const groupMap = {};
  teams.forEach((team) => {
    const groupName = team.group?.name || team.groupName || '?';
    if (!groupMap[groupName]) {
      groupMap[groupName] = [];
    }
    groupMap[groupName].push(team);
  });

  // Sort groups alphabetically
  const sortedGroups = Object.entries(groupMap).sort(([a], [b]) => a.localeCompare(b));

  if (sortedGroups.length === 0) {
    return (
      <div className="empty-state">
        <span className="empty-icon">📊</span>
        <p>Nenhum grupo disponível</p>
      </div>
    );
  }

  return (
    <div className="groups-view">
      <h2 className="section-title">
        <span className="section-icon">📊</span>
        Grupos da Copa 2026
      </h2>
      <div className="groups-grid">
        {sortedGroups.map(([groupName, groupTeams], index) => (
          <div
            key={groupName}
            className="group-card animate-fade-in-up"
            style={{ animationDelay: `${index * 0.05}s` }}
          >
            <div className="group-header">
              <span className="group-letter">Grupo {groupName}</span>
            </div>
            <div className="group-teams-list">
              {groupTeams.map((team, i) => (
                <div key={team._id || i} className="group-team-row">
                  <div className="group-team-info">
                    {team.flag && (
                      <img src={team.flag} alt="" className="group-team-flag" onError={(e) => e.target.style.display='none'} />
                    )}
                    <span className="group-team-name">{team.name}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

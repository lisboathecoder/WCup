import './Header.css';

export default function Header({ activeTab, onTabChange }) {
  const tabs = [
    { id: 'games', label: '⚽ Jogos', icon: '⚽' },
    { id: 'predictions', label: '🎯 Palpites', icon: '🎯' },
    { id: 'groups', label: '📊 Grupos', icon: '📊' },
  ];

  return (
    <header className="header">
      <div className="header-bg"></div>
      <div className="header-content">
        <div className="header-brand">
          <div className="header-logo">
            <span className="logo-icon">🏆</span>
            <div>
              <h1 className="header-title">Copa do Mundo 2026</h1>
              <p className="header-subtitle">EUA • México • Canadá</p>
            </div>
          </div>
        </div>
        <nav className="header-nav">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              className={`nav-tab ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => onTabChange(tab.id)}
            >
              <span className="nav-tab-icon">{tab.icon}</span>
              <span className="nav-tab-label">{tab.label.split(' ').slice(1).join(' ')}</span>
            </button>
          ))}
        </nav>
      </div>
    </header>
  );
}

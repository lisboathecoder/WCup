import { useState, useEffect } from 'react';
import { getGames } from './api';
import { supabase } from './supabaseClient';

// Mapeamento de bandeiras otimizado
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
    'democratic republic of the congo': 'cd', 'democratic republic of congo': 'cd',
    'china': 'cn', 'china pr': 'cn', 'vietnam': 'vn', 'thailand': 'th',
    'indonesia': 'id', 'india': 'in', 'burkina faso': 'bf', 'guinea': 'gn',
    'zambia': 'zm', 'angola': 'ao', 'equatorial guinea': 'gq'
  };
  return map[normalized] || 'xx';
}

const GRUPOS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L'];
const PLAYOFF_STAGES = ['R32', 'R16', 'QF', 'SF', '3RD', 'FINAL'];

function App() {
  const [currentUser, setCurrentUser] = useState(() => localStorage.getItem('cravada_active_user') || '');
  const [loginInput, setLoginInput] = useState('');
  
  const [games, setGames] = useState([]);
  const [loadingGames, setLoadingGames] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  
  const [activeTab, setActiveTab] = useState('grupos'); 
  const [selectedGroup, setSelectedGroup] = useState('Todos');

  const [allUsersData, setAllUsersData] = useState(() => {
    const saved = localStorage.getItem('cravada_all_users_data');
    return saved ? JSON.parse(saved) : {};
  });

  const [simuladorData, setSimuladorData] = useState(() => {
    const saved = localStorage.getItem('cravada_simulador_data');
    return saved ? JSON.parse(saved) : {};
  });

  useEffect(() => {
    localStorage.setItem('cravada_all_users_data', JSON.stringify(allUsersData));
  }, [allUsersData]);

  useEffect(() => {
    localStorage.setItem('cravada_simulador_data', JSON.stringify(simuladorData));
  }, [simuladorData]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('cravada_active_user', currentUser);
      if (!allUsersData[currentUser]) setAllUsersData(prev => ({ ...prev, [currentUser]: {} }));
      if (!simuladorData[currentUser]) setSimuladorData(prev => ({ ...prev, [currentUser]: {} }));
    } else {
      localStorage.removeItem('cravada_active_user');
    }
  }, [currentUser]);

  useEffect(() => {
    async function fetchGames() {
      try {
        const data = await getGames();
        setGames(data);
      } catch (error) {
        console.error("Erro ao carregar jogos:", error);
      } finally {
        setLoadingGames(false);
      }
    }

    async function fetchPalpites() {
      if (!currentUser) return;
      try {
        const { data, error } = await supabase
          .from('usuario_palpites')
          .select('palpites')
          .eq('nome', currentUser.toLowerCase().trim())
          .single();

        if (error && error.code !== 'PGRST116') {
          console.error("Erro ao carregar palpites do banco:", error);
          return;
        }

        if (data && data.palpites) {
          setAllUsersData(prev => ({
            ...prev,
            [currentUser]: data.palpites
          }));
        }
      } catch (error) {
        console.error("Erro ao carregar palpites do banco:", error);
      }
    }

    if (currentUser) {
      fetchGames();
      fetchPalpites();
    }
  }, [currentUser]);

  const handleLogin = (e) => {
    e.preventDefault();
    if (loginInput.trim()) setCurrentUser(loginInput.trim().toLowerCase());
  };

  const handleLogout = () => {
    setCurrentUser('');
    setLoginInput('');
  };

  const isSimulador = activeTab === 'simulador';
  const palpites = isSimulador ? (simuladorData[currentUser] || {}) : (allUsersData[currentUser] || {});

  const handlePalpite = (gameId, team, value) => {
    if (value === '' || parseInt(value) >= 0) {
      const setTargetData = isSimulador ? setSimuladorData : setAllUsersData;
      setTargetData(prev => ({
        ...prev,
        [currentUser]: {
          ...prev[currentUser],
          [gameId]: {
            ...(prev[currentUser]?.[gameId] || { home: '', away: '' }),
            [team]: value === '' ? '' : parseInt(value)
          }
        }
      }));
    }
  };

  const calcularPontos = () => {
    let pontos = 0;
    const palpitesOficiais = allUsersData[currentUser] || {};
    
    games.forEach(game => {
      const isFinished = game.finished === "TRUE" || game.finished === true;
      if (isFinished) {
        const palpite = palpitesOficiais[game.id || game._id];
        if (palpite && palpite.home !== '' && palpite.away !== '') {
          const homeScore = parseInt(game.home_score);
          const awayScore = parseInt(game.away_score);
          
          if (palpite.home === homeScore && palpite.away === awayScore) {
            pontos += 3;
          } else {
            const palpiteVencedor = palpite.home > palpite.away ? 'home' : palpite.home < palpite.away ? 'away' : 'draw';
            const realVencedor = homeScore > awayScore ? 'home' : homeScore < awayScore ? 'away' : 'draw';
            if (palpiteVencedor === realVencedor) pontos += 2;
          }
        }
      }
    });
    return pontos;
  };

  const handleSalvarNoBanco = async () => {
    if (isSimulador) {
      alert("Os palpites do modo simulador ficam salvos apenas no seu navegador para brincar!");
      return;
    }
    
    setIsSaving(true);
    try {
      const { error } = await supabase
        .from('usuario_palpites')
        .upsert({ 
          nome: currentUser.toLowerCase().trim(), 
          palpites: allUsersData[currentUser], 
          pontos: calcularPontos(),
          updated_at: new Date().toISOString()
        }, { onConflict: 'nome' });

      if (!error) {
        alert("✅ Palpites oficiais sincronizados com sucesso no Banco de Dados!");
      } else {
        console.error(error);
        alert("Erro ao salvar no Supabase. Palpites salvos localmente.");
      }
    } catch (e) {
      console.error(e);
      alert("Erro ao salvar no Supabase. Palpites salvos localmente.");
    } finally {
      setIsSaving(false);
    }
  };

  const evaluatePrediction = (game, palpite) => {
    if (!palpite || palpite.home === '' || palpite.away === '') return 'none';
    const h = parseInt(game.home_score);
    const a = parseInt(game.away_score);
    if (palpite.home === h && palpite.away === a) return 'exact';
    const pW = palpite.home > palpite.away ? 'home' : palpite.home < palpite.away ? 'away' : 'draw';
    const rW = h > a ? 'home' : h < a ? 'away' : 'draw';
    if (pW === rW) return 'winner';
    return 'wrong';
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center font-sans p-6">
        <div className="max-w-md w-full bg-surface border-t-4 border-t-accent border-x border-b border-gray-800 rounded-3xl p-8 shadow-2xl text-center">
          <div className="flex justify-center gap-2 mb-6 text-4xl">
            <span className="text-accent">⚽</span><span className="text-primary">🏆</span><span className="text-secondary">🌍</span>
          </div>
          <h1 className="text-3xl font-black text-white mb-2">Cravada 2026</h1>
          <p className="text-gray-400 mb-8 text-sm">Insira seu Nickname para salvar e acompanhar seus pontos. Apenas uma conta por nick!</p>
          <form onSubmit={handleLogin} className="space-y-4">
            <input type="text" value={loginInput} onChange={(e) => setLoginInput(e.target.value)} placeholder="Digite seu nickname..." className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 text-white text-center focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-colors" required />
            <button type="submit" className="w-full bg-gradient-to-r from-accent via-secondary to-primary text-white font-bold py-3 rounded-xl hover:opacity-90 transition-opacity">Entrar no Bolão</button>
          </form>
        </div>
      </div>
    );
  }

  let filteredGames = [];
  if (activeTab === 'grupos') {
    filteredGames = games.filter(g => GRUPOS.includes(g.group) && (selectedGroup === 'Todos' || g.group === selectedGroup));
  } else if (activeTab === 'playoffs' || activeTab === 'simulador') {
    filteredGames = games.filter(g => PLAYOFF_STAGES.includes(g.group));
    filteredGames.sort((a, b) => PLAYOFF_STAGES.indexOf(a.group) - PLAYOFF_STAGES.indexOf(b.group));
  }

  return (
    <div className="min-h-screen bg-background font-sans text-gray-100 selection:bg-accent selection:text-white pb-32">
      <div className="h-2 w-full bg-gradient-to-r from-accent via-secondary to-primary"></div>
      
      <header className="sticky top-0 z-50 backdrop-blur-xl bg-background/90 border-b border-gray-800 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="text-3xl">🏆</span>
            <h1 className="text-2xl font-black tracking-tight text-white">WorldCup Cravada</h1>
          </div>
          
          <div className="flex items-center gap-6 bg-surface px-6 py-2 rounded-full border border-gray-800 shadow-lg">
            <div className="flex items-center gap-2"><span className="text-gray-400 text-xs font-semibold">NICK:</span><span className="text-white font-bold">{currentUser}</span></div>
            <div className="h-6 w-px bg-gray-700"></div>
            <div className="flex items-center gap-2"><span className="text-gray-400 text-xs font-semibold">PONTOS:</span><span className="font-black text-accent text-xl">{calcularPontos()}</span></div>
            <button onClick={handleLogout} className="ml-4 text-xs text-primary font-bold hover:underline">SAIR</button>
          </div>
        </div>
        
        <div className="max-w-7xl mx-auto px-6 pt-2 pb-0 flex gap-6 border-t border-gray-800/50 overflow-x-auto">
          <button onClick={() => setActiveTab('grupos')} className={`pb-4 pt-2 font-bold transition-colors whitespace-nowrap ${activeTab === 'grupos' ? 'text-accent border-b-2 border-accent' : 'text-gray-500 hover:text-white'}`}>Fase de Grupos</button>
          <button onClick={() => setActiveTab('playoffs')} className={`pb-4 pt-2 font-bold transition-colors whitespace-nowrap ${activeTab === 'playoffs' ? 'text-primary border-b-2 border-primary' : 'text-gray-500 hover:text-white'}`}>Playoffs (Oficial)</button>
          <button onClick={() => setActiveTab('simulador')} className={`pb-4 pt-2 font-bold transition-colors whitespace-nowrap ${activeTab === 'simulador' ? 'text-secondary border-b-2 border-secondary' : 'text-gray-500 hover:text-white'}`}>Simulador (Sandbox)</button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 mt-8">
        
        {activeTab === 'grupos' && (
          <div className="mb-8 overflow-x-auto pb-2 scrollbar-none">
            <div className="flex gap-2 min-w-max">
              <button onClick={() => setSelectedGroup('Todos')} className={`px-4 py-1.5 rounded-full text-sm font-bold transition-colors ${selectedGroup === 'Todos' ? 'bg-accent text-gray-900' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'}`}>Todos</button>
              {GRUPOS.map(g => (
                <button key={g} onClick={() => setSelectedGroup(g)} className={`px-4 py-1.5 rounded-full text-sm font-bold transition-colors ${selectedGroup === g ? 'bg-accent text-gray-900' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'}`}>Grupo {g}</button>
              ))}
            </div>
          </div>
        )}

        {loadingGames ? (
          <div className="flex justify-center items-center py-32"><div className="w-12 h-12 border-4 border-gray-800 border-t-accent rounded-full animate-spin"></div></div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredGames.map((game) => {
              const gameId = game.id || game._id;
              const isFinished = !isSimulador && (game.finished === "TRUE" || game.finished === true);
              const palpite = palpites[gameId] || { home: '', away: '' };

              const homeIso = getCountryCode(game.home_team_name_en);
              const awayIso = getCountryCode(game.away_team_name_en);

              const statusResult = isFinished ? evaluatePrediction(game, palpite) : 'open';
              
              let cardClass = "relative bg-surface border rounded-2xl p-6 transition-all duration-300 ";
              let badge = null;

              if (!isFinished) {
                cardClass += "border-gray-800 hover:border-accent/50 hover:shadow-[0_0_20px_rgba(16,185,129,0.1)]";
              } else {
                if (statusResult === 'exact') {
                  cardClass += "border-accent bg-accent/10";
                  badge = <div className="absolute -top-3 -right-3 bg-accent text-gray-900 w-8 h-8 rounded-full flex items-center justify-center font-black shadow-lg ring-4 ring-background z-10" title="Cravada Exata! (3 Pontos)">✓</div>;
                } else if (statusResult === 'winner') {
                  cardClass += "border-accent/50 bg-accent/5";
                  badge = <div className="absolute -top-3 -right-3 bg-accent/80 text-gray-900 w-8 h-8 rounded-full flex items-center justify-center font-black shadow-lg ring-4 ring-background z-10" title="Acertou Vencedor (2 Pontos)">✓</div>;
                } else if (statusResult === 'wrong') {
                  cardClass += "border-primary/50 bg-primary/10 opacity-90";
                  badge = <div className="absolute -top-3 -right-3 bg-primary text-white w-8 h-8 rounded-full flex items-center justify-center font-bold shadow-lg ring-4 ring-background z-10" title="Errou (0 Pontos)">✕</div>;
                } else {
                  cardClass += "border-gray-800 bg-gray-900/60 opacity-80";
                  badge = <div className="absolute -top-3 -right-3 bg-gray-700 text-white w-8 h-8 rounded-full flex items-center justify-center font-bold shadow-lg ring-4 ring-background z-10" title="Fechado">🔒</div>;
                }
              }

              return (
                <div key={gameId} className={cardClass}>
                  {badge}

                  <div className="flex justify-between items-center mb-6 text-xs font-bold tracking-wider text-gray-500 uppercase">
                    <span className="bg-gray-800 px-3 py-1.5 rounded-full text-gray-300 border border-gray-700">{activeTab === 'grupos' ? `Grupo ${game.group}` : game.group}</span>
                    <span>{game.date ? new Date(game.date).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }) : 'TBD'}</span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex flex-col items-center w-[30%] gap-3">
                      {homeIso !== 'xx' ? (
                        <img src={`https://flagcdn.com/w80/${homeIso}.png`} alt={game.home_team_name_en} className="w-12 h-12 rounded-full object-cover border-2 border-gray-700 shadow-sm" />
                      ) : (
                        <div className="w-12 h-12 rounded-full bg-gray-800 border-2 border-gray-700 flex items-center justify-center text-xs font-bold">{game.home_team_name_en?.substring(0,3).toUpperCase() || 'TBD'}</div>
                      )}
                      <p className="font-bold text-gray-200 text-center text-sm leading-tight line-clamp-2">{game.home_team_name_en || game.home_team_label || 'TBD'}</p>
                    </div>
                    
                    <div className="flex items-center justify-center w-[40%]">
                      {isFinished ? (
                        <div className="flex items-center gap-3 bg-gray-900/80 px-4 py-3 rounded-2xl border border-gray-800">
                          <span className="text-3xl font-black text-white">{game.home_score}</span><span className="text-gray-600 font-bold text-sm">X</span><span className="text-3xl font-black text-white">{game.away_score}</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <input type="number" min="0" max="20" value={palpite.home} onChange={(e) => handlePalpite(gameId, 'home', e.target.value)} className="w-14 h-16 bg-gray-900 border border-gray-800 rounded-xl text-center text-2xl font-black text-white focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-all placeholder:text-gray-700" placeholder="-" />
                          <span className="text-gray-600 font-bold text-sm">X</span>
                          <input type="number" min="0" max="20" value={palpite.away} onChange={(e) => handlePalpite(gameId, 'away', e.target.value)} className="w-14 h-16 bg-gray-900 border border-gray-800 rounded-xl text-center text-2xl font-black text-white focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-all placeholder:text-gray-700" placeholder="-" />
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col items-center w-[30%] gap-3">
                      {awayIso !== 'xx' ? (
                        <img src={`https://flagcdn.com/w80/${awayIso}.png`} alt={game.away_team_name_en} className="w-12 h-12 rounded-full object-cover border-2 border-gray-700 shadow-sm" />
                      ) : (
                        <div className="w-12 h-12 rounded-full bg-gray-800 border-2 border-gray-700 flex items-center justify-center text-xs font-bold">{game.away_team_name_en?.substring(0,3).toUpperCase() || 'TBD'}</div>
                      )}
                      <p className="font-bold text-gray-200 text-center text-sm leading-tight line-clamp-2">{game.away_team_name_en || game.away_team_label || 'TBD'}</p>
                    </div>
                  </div>

                  {isFinished && statusResult !== 'none' && (
                    <div className={`mt-6 pt-4 border-t flex justify-between items-center ${statusResult === 'exact' ? 'border-accent/40 text-accent' : statusResult === 'winner' ? 'border-accent/20 text-accent/80' : 'border-primary/30 text-primary'}`}>
                      <span className="text-xs font-bold uppercase tracking-wide">
                        {statusResult === 'exact' ? '+3 PONTOS (EXATO)' : statusResult === 'winner' ? '+2 PONTOS (VENCEDOR)' : '0 PONTOS (ERROU)'}
                      </span>
                      <span className="font-bold bg-background/50 px-3 py-1 rounded-lg border border-white/5 text-white">
                        {palpite.home} <span className="opacity-50 font-normal mx-1">x</span> {palpite.away}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* FLOATING ACTION BUTTON PARA SALVAR */}
      {!isSimulador && (
        <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50">
          <button 
            onClick={handleSalvarNoBanco}
            disabled={isSaving}
            className="flex items-center gap-3 bg-gradient-to-r from-accent to-secondary hover:from-accent hover:to-blue-400 text-gray-900 font-black px-8 py-4 rounded-full shadow-[0_0_25px_rgba(16,185,129,0.4)] hover:shadow-[0_0_35px_rgba(16,185,129,0.6)] hover:-translate-y-1 transition-all disabled:opacity-50"
          >
            <span className="text-xl">💾</span>
            {isSaving ? 'SALVANDO...' : 'SALVAR MEUS PALPITES OFICIAIS'}
          </button>
        </div>
      )}
    </div>
  );
}

export default App;

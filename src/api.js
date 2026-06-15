const API_BASE = 'https://worldcup26.ir';

async function fetchAPI(endpoint) {
  const res = await fetch(`${API_BASE}${endpoint}`);
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

export async function getGames() {
  const data = await fetchAPI('/get/games');
  return data.games || [];
}

export async function getGroups() {
  const data = await fetchAPI('/get/groups');
  return data.groups || [];
}

export async function getTeams() {
  const data = await fetchAPI('/get/teams');
  return data.teams || [];
}

export async function getStandings() {
  // The API might not have a direct standings endpoint, 
  // we'll build standings from games data
  const data = await fetchAPI('/get/groups');
  return data.groups || [];
}

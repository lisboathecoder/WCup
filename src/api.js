import fallbackGames from './fallbackGames.json';

const API_BASE = 'https://worldcup26.ir';

async function fetchAPI(endpoint) {
  // Use a short timeout so it fails fast instead of hanging
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), 4000);
  try {
    const res = await fetch(`${API_BASE}${endpoint}`, { signal: controller.signal });
    clearTimeout(id);
    if (!res.ok) throw new Error(`API error: ${res.status}`);
    return await res.json();
  } catch (err) {
    clearTimeout(id);
    throw err;
  }
}

export async function getGames() {
  try {
    const data = await fetchAPI('/get/games');
    return data.games || [];
  } catch (error) {
    console.warn("Failed to fetch games, using fallback data...", error);
    return fallbackGames.games || [];
  }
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

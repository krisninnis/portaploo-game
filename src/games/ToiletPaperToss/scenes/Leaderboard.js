// Leaderboard.js
const LEADERBOARD_KEY = "toiletPaperLeaderboard";
const LEADERBOARD_EXPIRY_HOURS = 24;

export function getLeaderboard() {
  const raw = localStorage.getItem(LEADERBOARD_KEY);
  if (!raw) return [];

  try {
    const data = JSON.parse(raw);
    const now = new Date().getTime();

    // Check if data expired
    if (now - data.timestamp > LEADERBOARD_EXPIRY_HOURS * 3600 * 1000) {
      localStorage.removeItem(LEADERBOARD_KEY);
      return [];
    }

    return data.scores || [];
  } catch (err) {
    console.error("Failed to parse leaderboard", err);
    return [];
  }
}

export function saveScore(playerName, score) {
  const leaderboard = getLeaderboard();

  // Add new score
  leaderboard.push({ playerName, score });

  // Sort descending
  leaderboard.sort((a, b) => b.score - a.score);

  // Keep top 10 scores
  const topScores = leaderboard.slice(0, 10);

  // Save back with timestamp
  const data = {
    timestamp: new Date().getTime(),
    scores: topScores,
  };

  localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(data));
  return topScores;
}

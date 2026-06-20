import { PreprocessedMatch } from '@/constants/preprocessedMatches';
import { generateLocalSLMReport } from './localSlm';

function buildPrompt(match: PreprocessedMatch): string {
  const { homeTeam, awayTeam, score, date, stats, topPlayers, timeline } = match;
  
  const homeTopPlayersText = topPlayers.home
    .map(p => `- ${p.name}: ${p.goals} goals, ${p.assists} assists, ${p.keyPasses} key passes, ${p.passes} passes (${p.passAccuracy}% acc), ${p.duelsWon} duels won`)
    .join('\n');
    
  const awayTopPlayersText = topPlayers.away
    .map(p => `- ${p.name}: ${p.goals} goals, ${p.assists} assists, ${p.keyPasses} key passes, ${p.passes} passes (${p.passAccuracy}% acc), ${p.duelsWon} duels won`)
    .join('\n');

  const timelineText = timeline
    .map(e => {
      const typeStr = e.type === 'goal' ? (e.isOwnGoal ? 'Own Goal' : 'Goal') : 'Card';
      const detailStr = e.type === 'goal' 
        ? `${e.playerName}${e.assistPlayerName ? ` (assist: ${e.assistPlayerName})` : ''} - Score: ${e.score}` 
        : `${e.playerName} - ${e.detail}`;
      return `[${e.minute}'] [${e.teamName}] ${typeStr}: ${detailStr}`;
    })
    .join('\n');

  return `You are an expert football (soccer) tactical analyst and coach. Generate a detailed, engaging, and professional Coach's Match Report based on the structured match statistics and events below.

Write the report in formatted Markdown. It MUST cover the following sections:
1. **Match Overview & Narrative**: A storytelling summary of what happened, the context, the flow of the game, and the final outcome. Write it like an insightful sports writer and coach.
2. **Key Moments & Turning Points**: An analysis of the critical events in the timeline (goals, cards, tactical shifts) and their influence on the outcome.
3. **Standout Performances**: Highlight the top players from both teams and analyze their specific contributions (passes, key passes, goals, assists, duels).
4. **Team-Level Tactical Patterns**: Analyze possession share, passing fluidity, attacking threat (shots on target vs total shots), and defensive solidity (duels won%, fouls committed) for both teams.
5. **Actionable Insights & Recommendations**: Provide 1-2 concrete, practical, coach-like recommendations for each team (what went well, what they need to work on next).

Match Details:
- Teams: ${homeTeam} vs ${awayTeam}
- Score: ${score}
- Date: ${date}

Team Statistics:
- ${homeTeam} (Home):
  - Goals: ${stats.home.goals}
  - Possession: ${stats.home.possession}%
  - Shots (On Target): ${stats.home.shots} (${stats.home.shotsOnTarget})
  - Passes (Pass Accuracy): ${stats.home.passes} (${stats.home.passAccuracy}%)
  - Duels Won %: ${stats.home.duelsWonRate}%
  - Fouls: ${stats.home.fouls}
  - Corners: ${stats.home.corners}
  - Yellow/Red Cards: ${stats.home.yellowCards}/${stats.home.redCards}
- ${awayTeam} (Away):
  - Goals: ${stats.away.goals}
  - Possession: ${stats.away.possession}%
  - Shots (On Target): ${stats.away.shots} (${stats.away.shotsOnTarget})
  - Passes (Pass Accuracy): ${stats.away.passes} (${stats.away.passAccuracy}%)
  - Duels Won %: ${stats.away.duelsWonRate}%
  - Fouls: ${stats.away.fouls}
  - Corners: ${stats.away.corners}
  - Yellow/Red Cards: ${stats.away.yellowCards}/${stats.away.redCards}

Top Players:
- ${homeTeam}:
${homeTopPlayersText}
- ${awayTeam}:
${awayTopPlayersText}

Match Timeline:
${timelineText}
`;
}

interface GenerationResult {
  reportText: string;
  source: 'Gemini (Key 1)' | 'Gemini (Key 2)' | 'Gemini (Key 3)' | 'Gemini (Key 4)' | 'On-Device SLM Fallback';
  errorLog?: string;
}

export async function generateMatchReport(
  match: PreprocessedMatch,
  apiKeys: string[]
): Promise<GenerationResult> {
  const promptText = buildPrompt(match);
  
  // Filter out empty keys
  const keysToTry = apiKeys.map(k => k.trim()).filter(Boolean);
  let errorLog = '';

  for (let i = 0; i < keysToTry.length; i++) {
    const keyIndex = apiKeys.indexOf(keysToTry[i]); // Original key index (0-3)
    const apiKey = keysToTry[i];
    
    try {
      console.log(`Attempting Gemini API Key ${keyIndex + 1}...`);
      
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: promptText,
                },
              ],
            },
          ],
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP Error ${response.status}: ${errorText}`);
      }

      const resJson = await response.json();
      const reportText = resJson?.candidates?.[0]?.content?.parts?.[0]?.text;
      
      if (reportText) {
        return {
          reportText,
          source: `Gemini (Key ${keyIndex + 1})` as any,
          errorLog: errorLog || undefined
        };
      } else {
        throw new Error('Invalid response format or empty candidates list.');
      }
    } catch (e: any) {
      console.warn(`Gemini Key ${keyIndex + 1} failed:`, e);
      errorLog += `Key ${keyIndex + 1} Error: ${e.message || e}\n`;
    }
  }

  // If we reach here, either all keys failed, or no keys were provided.
  // Fallback to local on-device SLM generator!
  console.log('Falling back to local on-device SLM heuristic engine...');
  const localReport = generateLocalSLMReport(match);
  
  return {
    reportText: localReport,
    source: 'On-Device SLM Fallback',
    errorLog: errorLog ? errorLog.trim() : 'No API keys configured.'
  };
}

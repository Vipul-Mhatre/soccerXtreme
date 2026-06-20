import { PreprocessedMatch } from '@/constants/preprocessedMatches';

export function generateLocalSLMReport(match: PreprocessedMatch): string {
  const { homeTeam, awayTeam, homeScore, awayScore, score, stats, topPlayers, timeline } = match;
  
  // Helper to get game outcome description
  let matchNarrative = '';
  if (homeScore > awayScore) {
    const margin = homeScore - awayScore;
    if (margin >= 3) {
      matchNarrative = `A comprehensive and dominant performance from ${homeTeam} saw them secure a resounding ${score} victory over ${awayTeam}. From the opening whistle, the home team asserted tactical control, exploitating defensive gaps and finishing their chances with clinical precision. ${awayTeam} struggled to match the physical and technical intensity, resulting in a one-sided affair.`;
    } else {
      matchNarrative = `${homeTeam} edged out ${awayTeam} in a closely contested battle, ending in a ${score} home victory. The match was characterized by tactical adjustments and high physical output. ${homeTeam} capitalised on key defensive errors to secure the win, while ${awayTeam} fought valiantly but failed to convert their final-third opportunities in the dying minutes.`;
    }
  } else if (awayScore > homeScore) {
    const margin = awayScore - homeScore;
    if (margin >= 3) {
      matchNarrative = `${awayTeam} produced a masterclass performance on the road, dismantling ${homeTeam} in a comprehensive ${score} victory. The visitors executed a perfect tactical plan, choking ${homeTeam}'s midfield transitions and hitting them with devastating counter-attacks. It was a tactical triumph for ${awayTeam}, leaving the home side searching for answers.`;
    } else {
      matchNarrative = `${awayTeam} snatched a crucial ${score} away victory against ${homeTeam} in a highly competitive fixture. The match was a chess game of tactical systems. Ultimately, ${awayTeam}'s superior defensive discipline and swift transition play proved to be the difference, as they neutralised ${homeTeam}'s attacking threats during crucial periods.`;
    }
  } else {
    matchNarrative = `A tactical chess match between ${homeTeam} and ${awayTeam} ended in a hard-fought ${score} draw. Both teams cancelled each other out in the midfield, with defensive units on both sides standing exceptionally tall. While both coaches will take positives from the defensive organisation, the lack of clinical finishing in the final third prevented either side from taking all three points.`;
  }

  // Tactical possession & passing analysis
  let tacticalOverview = '';
  const homePassAcc = stats.home.passAccuracy;
  const awayPassAcc = stats.away.passAccuracy;
  
  if (stats.home.possession > 55) {
    tacticalOverview = `${homeTeam} dominated the ball with ${stats.home.possession}% possession, adopting a patient, build-up style with ${stats.home.passes} total passes at a ${homePassAcc}% completion rate. ${awayTeam} was content to sit in a compact mid-block, defending deep and relying on counter-attacks.`;
  } else if (stats.away.possession > 55) {
    tacticalOverview = `${awayTeam} controlled the tempo of the match, keeping ${stats.away.possession}% of the possession and completing ${stats.away.passes} passes (${awayPassAcc}% accuracy). ${homeTeam} focused on defensive organisation, using a high press selectively to disrupt build-up phases.`;
  } else {
    tacticalOverview = `Possession was evenly shared (${stats.home.possession}% vs ${stats.away.possession}%), leading to an open, transitional game. Both teams struggled to sustain long periods of possession in the final third, with passing accuracy at ${homePassAcc}% for ${homeTeam} and ${awayPassAcc}% for ${awayTeam}, reflecting the high-pressing intensity from both midfields.`;
  }

  // Timeline description
  let timelineDescription = '';
  if (timeline && timeline.length > 0) {
    timelineDescription = timeline.map(e => {
      const minStr = `${e.minute}'`;
      if (e.type === 'goal') {
        const assistStr = e.assistPlayerName ? ` (assisted by ${e.assistPlayerName})` : '';
        if (e.isOwnGoal) {
          return `- **${minStr}** 🥅 **Own Goal!** Scored by ${e.playerName} (${e.teamName}), bringing the score to ${e.score}.`;
        } else {
          return `- **${minStr}** ⚽ **GOAL!** Scored by ${e.playerName} for ${e.teamName}${assistStr}. Score: ${e.score}.`;
        }
      } else if (e.type === 'card') {
        const cardEmoji = e.detail === 'yellow' ? '🟨' : '🟥';
        return `- **${minStr}** ${cardEmoji} **Card:** ${e.playerName} (${e.teamName}) receives a ${e.detail} card for a tactical foul.`;
      }
      return '';
    }).filter(Boolean).join('\n');
  } else {
    timelineDescription = '_No major goals or cards were recorded during this match._';
  }

  // Top players description
  const formatPlayers = (players: any[]) => {
    return players.map(p => {
      let details = `${p.passes} passes (${p.passAccuracy}% acc)`;
      if (p.goals > 0) details += `, ${p.goals} goals`;
      if (p.assists > 0) details += `, ${p.assists} assists`;
      if (p.keyPasses > 0) details += `, ${p.keyPasses} key passes`;
      return `- **${p.name}**: ${details}. Showed excellent spatial awareness and technical control under pressure.`;
    }).join('\n');
  };

  const homePlayersText = formatPlayers(topPlayers.home);
  const awayPlayersText = formatPlayers(topPlayers.away);

  // Recommendations / Actionable insights based on stats
  let homeRec = '';
  let awayRec = '';
  
  // Home team recommendations
  if (stats.home.passAccuracy < 78) {
    homeRec += '1. **Improve Passing Precision in Transition**: Lower pass accuracy disrupted attacking phases. Midfielders must focus on body orientation and selecting safer passing lanes when initiating counter-attacks.\n';
  } else {
    homeRec += '1. **Enhance Attacking Variety**: Despite good passing, breaking down compact blocks was a challenge. Integrate more decoy runs from the fullbacks to create overloads in wide areas.\n';
  }
  if (stats.home.duelsWonRate < 48) {
    homeRec += '2. **Reinforce Defensive Duels**: Physical battles were lost too often in central areas. The defensive line needs to step up aggressively and tighten spacing to limit turning space for opposing attackers.';
  } else {
    homeRec += '2. **Maintain Pressing Intensity**: High duel win rate was a key strength. Keep utilizing a aggressive counter-press to force turnovers in the opponent\'s half.';
  }

  // Away team recommendations
  if (stats.away.passAccuracy < 78) {
    awayRec += '1. **Calm the Build-Up Phase**: Rushed distribution led to frequent loss of possession. The center-backs need to establish wider triangles with the deep midfielders to rotate play safely.\n';
  } else {
    awayRec += '1. **Exploit the Half-Spaces**: Solid possession should be translated into higher threat. Winger-midfielder rotations should be initiated earlier to drag opposing center-backs out of position.\n';
  }
  if (stats.away.duelsWonRate < 48) {
    awayRec += '2. **Improve Aerial Duels**: Defensive unit struggled in aerial challenges. Improve positioning and off-the-ball blocking during set-piece delivery.';
  } else {
    awayRec += '2. **Sustain Central Block Compactness**: Defensively robust in duels. Continue to deny central entry passing lanes, force the opponent to play wide, and compress the spacing.';
  }

  return `
# Coach's Tactical Match Report
**${homeTeam} vs ${awayTeam} (${score})**
*Report generated by PlayerNation Local SLM Heuristic Engine (Offline Fallback Mode)*

---

## 1. Match Overview & Tactical Narrative
${matchNarrative}

${tacticalOverview}

---

## 2. Key Moments & Turning Points
Analyzing the chronological timeline of critical moments:
${timelineDescription}

---

## 3. Standout Player Performances

### **${homeTeam}**
${homePlayersText}

### **${awayTeam}**
${awayPlayersText}

---

## 4. Team-Level Tactical Patterns

*   **Attacking Threat & Clinical Efficiency**: 
    *   **${homeTeam}** recorded ${stats.home.shots} shots with ${stats.home.shotsOnTarget} on target (${stats.home.shots > 0 ? Math.round((stats.home.shotsOnTarget / stats.home.shots) * 100) : 0}% accuracy).
    *   **${awayTeam}** recorded ${stats.away.shots} shots with ${stats.away.shotsOnTarget} on target (${stats.away.shots > 0 ? Math.round((stats.away.shotsOnTarget / stats.away.shots) * 100) : 0}% accuracy).
    
*   **Defensive Stability & Physical Dominance**:
    *   **${homeTeam}** won ${stats.home.duelsWonRate}% of their duels and committed ${stats.home.fouls} fouls.
    *   **${awayTeam}** won ${stats.away.duelsWonRate}% of their duels and committed ${stats.away.fouls} fouls.

---

## 5. Actionable Coaching Insights

### **For ${homeTeam}**
${homeRec}

### **For ${awayTeam}**
${awayRec}
`;
}

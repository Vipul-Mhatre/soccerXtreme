import React, { useState, useEffect } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Platform,
  ScrollView,
  StyleSheet,
  TouchableOpacity
} from 'react-native';
import { SymbolView } from 'expo-symbols';

import { ThemedText } from './themed-text';
import { ThemedView } from './themed-view';
import MarkdownRenderer from './markdown-renderer';
import SettingsModal from './settings-modal';
import { PREPROCESSED_MATCHES, PreprocessedMatch } from '@/constants/preprocessedMatches';
import { BottomTabInset, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { generateMatchReport } from '@/utils/geminiClient';
import { loadApiKeys } from '@/utils/storage';

interface MatchDetailProps {
  matchId: number;
  onBack: () => void;
}

export default function MatchDetail({ matchId, onBack }: MatchDetailProps) {
  const theme = useTheme();
  const match: PreprocessedMatch = PREPROCESSED_MATCHES[matchId];
  
  const [activeTab, setActiveTab] = useState<'stats' | 'report'>('stats');
  const [report, setReport] = useState<string>('');
  const [reportSource, setReportSource] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [settingsVisible, setSettingsVisible] = useState(false);
  const [configuredKeysCount, setConfiguredKeysCount] = useState(0);

  useEffect(() => {
    checkConfiguredKeys();
  }, []);

  const checkConfiguredKeys = async () => {
    const keys = await loadApiKeys();
    const active = keys.filter(k => k.trim().length > 0).length;
    setConfiguredKeysCount(active);
  };

  if (!match) {
    return (
      <ThemedView style={styles.errorContainer}>
        <ThemedText type="subtitle">Match not found</ThemedText>
        <TouchableOpacity style={styles.backButton} onPress={onBack}>
          <ThemedText style={{ color: theme.background }}>Back to Matches</ThemedText>
        </TouchableOpacity>
      </ThemedView>
    );
  }

  const handleGenerateReport = async () => {
    setLoading(true);
    try {
      const keys = await loadApiKeys();
      const result = await generateMatchReport(match, keys);
      setReport(result.reportText);
      setReportSource(result.source);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const renderStatRow = (label: string, homeVal: number | string, awayVal: number | string, homePercent: number) => {
    return (
      <ThemedView style={styles.statRowContainer}>
        <ThemedView style={styles.statValues}>
          <ThemedText type="smallBold">{homeVal}</ThemedText>
          <ThemedText type="small" style={{ color: theme.textSecondary }}>{label}</ThemedText>
          <ThemedText type="smallBold" style={styles.textRight}>{awayVal}</ThemedText>
        </ThemedView>
        <ThemedView style={[styles.statProgressBarBackground, { backgroundColor: theme.backgroundSelected }]}>
          <ThemedView
            style={[
              styles.statProgressBarFill,
              {
                width: `${homePercent}%`,
                backgroundColor: theme.text,
              }
            ]}
          />
        </ThemedView>
      </ThemedView>
    );
  };

  // Safe wrapper component to avoid syntax error in JSX compilation
  const CalculatedWidthBar = ({ children }: { children: React.ReactNode }) => children;

  const getPercent = (home: number, away: number) => {
    const total = home + away;
    if (total === 0) return 50;
    return Math.round((home / total) * 100);
  };

  const contentPlatformStyle = Platform.select({
    android: {
      paddingBottom: BottomTabInset + Spacing.five,
    },
    ios: {
      paddingBottom: BottomTabInset + Spacing.five,
    },
    web: {
      paddingBottom: Spacing.six,
    }
  });

  return (
    <ThemedView style={styles.container}>
      {/* Header */}
      <ThemedView style={styles.header}>
        <TouchableOpacity
          style={[styles.iconButton, { backgroundColor: theme.backgroundElement }]}
          onPress={onBack}
        >
          <SymbolView
            tintColor={theme.text}
            name={{ ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' }}
            size={20}
          />
        </TouchableOpacity>
        
        <ThemedText type="subtitle" style={styles.headerTitle}>Match Report</ThemedText>
        
        <TouchableOpacity
          style={[styles.iconButton, { backgroundColor: theme.backgroundElement }]}
          onPress={() => setSettingsVisible(true)}
        >
          <SymbolView
            tintColor={theme.text}
            name={{ ios: 'gearshape', android: 'settings', web: 'settings' }}
            size={20}
          />
        </TouchableOpacity>
      </ThemedView>

      {/* Score Board Card */}
      <ThemedView type="backgroundElement" style={styles.scoreBoardCard}>
        <ThemedView style={styles.scoreRow}>
          <ThemedView style={styles.teamContainer}>
            <ThemedText type="subtitle" style={styles.scoreTeamName}>{match.homeTeam}</ThemedText>
          </ThemedView>
          <ThemedText type="title" style={styles.scoreBigText}>{match.score}</ThemedText>
          <ThemedView style={styles.teamContainer}>
            <ThemedText type="subtitle" style={[styles.scoreTeamName, styles.textRight]}>{match.awayTeam}</ThemedText>
          </ThemedView>
        </ThemedView>
        <ThemedText type="small" style={[styles.dateSub, { color: theme.textSecondary }]}>
          {match.date}
        </ThemedText>
      </ThemedView>

      {/* Tabs Control */}
      <ThemedView style={[styles.tabsContainer, { backgroundColor: theme.backgroundElement }]}>
        <TouchableOpacity
          style={[
            styles.tabButton,
            activeTab === 'stats' && [styles.tabActiveButton, { backgroundColor: theme.background }]
          ]}
          onPress={() => setActiveTab('stats')}
        >
          <ThemedText type="smallBold" style={activeTab !== 'stats' && { color: theme.textSecondary }}>
            Match Stats
          </ThemedText>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.tabButton,
            activeTab === 'report' && [styles.tabActiveButton, { backgroundColor: theme.background }]
          ]}
          onPress={() => setActiveTab('report')}
        >
          <ThemedText type="smallBold" style={activeTab !== 'report' && { color: theme.textSecondary }}>
            AI Coach Report
          </ThemedText>
        </TouchableOpacity>
      </ThemedView>

      {/* Content Tabs */}
      {activeTab === 'stats' ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={contentPlatformStyle}
        >
          <ThemedView style={styles.tabContentContainer}>
            {/* Stats Card */}
            <ThemedView type="backgroundElement" style={styles.card}>
              <ThemedText type="smallBold" style={styles.cardTitle}>Team Statistics</ThemedText>
              
              {renderStatRow('Possession', `${match.stats.home.possession}%`, `${match.stats.away.possession}%`, match.stats.home.possession)}
              {renderStatRow('Shots (On Target)', `${match.stats.home.shots} (${match.stats.home.shotsOnTarget})`, `${match.stats.away.shots} (${match.stats.away.shotsOnTarget})`, getPercent(match.stats.home.shots, match.stats.away.shots))}
              {renderStatRow('Pass Accuracy', `${match.stats.home.passAccuracy}%`, `${match.stats.away.passAccuracy}%`, match.stats.home.passAccuracy)}
              {renderStatRow('Duels Won %', `${match.stats.home.duelsWonRate}%`, `${match.stats.away.duelsWonRate}%`, match.stats.home.duelsWonRate)}
              {renderStatRow('Corners', match.stats.home.corners, match.stats.away.corners, getPercent(match.stats.home.corners, match.stats.away.corners))}
              {renderStatRow('Fouls', match.stats.home.fouls, match.stats.away.fouls, getPercent(match.stats.away.fouls, match.stats.home.fouls))}
              {renderStatRow('Yellow Cards', match.stats.home.yellowCards, match.stats.away.yellowCards, getPercent(match.stats.home.yellowCards, match.stats.away.yellowCards))}
              {renderStatRow('Red Cards', match.stats.home.redCards, match.stats.away.redCards, getPercent(match.stats.home.redCards, match.stats.away.redCards))}
              {renderStatRow('Offsides', match.stats.home.offsides, match.stats.away.offsides, getPercent(match.stats.home.offsides, match.stats.away.offsides))}
            </ThemedView>

            {/* Timeline Card */}
            <ThemedView type="backgroundElement" style={styles.card}>
              <ThemedText type="smallBold" style={styles.cardTitle}>Key Timeline Events</ThemedText>
              {match.timeline.length > 0 ? (
                match.timeline.map((item, idx) => {
                  const isGoal = item.type === 'goal';
                  return (
                    <ThemedView key={idx} style={styles.timelineRow}>
                      <ThemedText type="smallBold" style={styles.timelineMinute}>{item.minute}'</ThemedText>
                      <ThemedView style={styles.timelineMarkerContainer}>
                        <ThemedView style={[styles.timelineDot, { backgroundColor: isGoal ? '#22C55E' : item.detail === 'yellow' ? '#EAB308' : '#EF4444' }]} />
                        {idx !== match.timeline.length - 1 && <ThemedView style={[styles.timelineLine, { backgroundColor: theme.backgroundSelected }]} />}
                      </ThemedView>
                      <ThemedView style={styles.timelineDetails}>
                        <ThemedText type="smallBold">
                          {isGoal ? (item.isOwnGoal ? '🥅 Own Goal!' : '⚽ Goal!') : item.detail === 'yellow' ? '🟨 Yellow Card' : '🟥 Red Card'}
                        </ThemedText>
                        <ThemedText type="small" style={{ color: theme.textSecondary }}>
                          {item.playerName} ({item.teamName})
                        </ThemedText>
                        {isGoal && item.assistPlayerName && (
                          <ThemedText type="small" style={{ color: theme.textSecondary, fontSize: 11 }}>
                            Assist: {item.assistPlayerName}
                          </ThemedText>
                        )}
                        {isGoal && (
                          <ThemedText type="smallBold" style={{ color: theme.text, fontSize: 11, marginTop: 2 }}>
                            Score: {item.score}
                          </ThemedText>
                        )}
                      </ThemedView>
                    </ThemedView>
                  );
                })
              ) : (
                <ThemedText type="small" style={{ color: theme.textSecondary }}>No events recorded.</ThemedText>
              )}
            </ThemedView>

            {/* Standout Players Card */}
            <ThemedView type="backgroundElement" style={styles.card}>
              <ThemedText type="smallBold" style={styles.cardTitle}>Standout Performances</ThemedText>
              
              <ThemedText type="smallBold" style={[styles.teamLabel, { color: theme.textSecondary }]}>
                {match.homeTeam} Top Players
              </ThemedText>
              {match.topPlayers.home.map((p, idx) => (
                <ThemedView key={idx} style={styles.playerRow}>
                  <ThemedText type="smallBold">{p.name}</ThemedText>
                  <ThemedText type="small" style={{ color: theme.textSecondary }}>
                    {p.goals > 0 && `${p.goals}G `}
                    {p.assists > 0 && `${p.assists}A `}
                    {p.keyPasses > 0 && `${p.keyPasses}KP `}
                    {p.passes > 0 && `${p.passAccuracy}% Pass`}
                  </ThemedText>
                </ThemedView>
              ))}

              <ThemedText type="smallBold" style={[styles.teamLabel, { color: theme.textSecondary, marginTop: Spacing.three }]}>
                {match.awayTeam} Top Players
              </ThemedText>
              {match.topPlayers.away.map((p, idx) => (
                <ThemedView key={idx} style={styles.playerRow}>
                  <ThemedText type="smallBold">{p.name}</ThemedText>
                  <ThemedText type="small" style={{ color: theme.textSecondary }}>
                    {p.goals > 0 && `${p.goals}G `}
                    {p.assists > 0 && `${p.assists}A `}
                    {p.keyPasses > 0 && `${p.keyPasses}KP `}
                    {p.passes > 0 && `${p.passAccuracy}% Pass`}
                  </ThemedText>
                </ThemedView>
              ))}
            </ThemedView>
          </ThemedView>
        </ScrollView>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={contentPlatformStyle}
        >
          <ThemedView style={styles.tabContentContainer}>
            {loading ? (
              <ThemedView style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={theme.text} />
                <ThemedText type="subtitle" style={styles.loadingText}>Analyzing Match Events...</ThemedText>
                <ThemedText type="small" style={{ color: theme.textSecondary, textAlign: 'center' }}>
                  Compiling stats, calculating team patterns, and drafting insights...
                </ThemedText>
              </ThemedView>
            ) : report ? (
              <ThemedView type="backgroundElement" style={styles.reportCard}>
                <ThemedView style={styles.reportMeta}>
                  <ThemedText type="small" style={{ color: theme.textSecondary }}>
                    Source: <ThemedText type="smallBold" style={{ color: theme.text }}>{reportSource}</ThemedText>
                  </ThemedText>
                  
                  <TouchableOpacity
                    style={[styles.regenButton, { borderColor: theme.backgroundSelected }]}
                    onPress={handleGenerateReport}
                  >
                    <SymbolView
                      tintColor={theme.text}
                      name={{ ios: 'arrow.clockwise', android: 'refresh', web: 'refresh' }}
                      size={12}
                    />
                    <ThemedText type="smallBold" style={{ fontSize: 11 }}>Regenerate</ThemedText>
                  </TouchableOpacity>
                </ThemedView>
                
                <MarkdownRenderer content={report} />
              </ThemedView>
            ) : (
              <ThemedView style={styles.emptyReportContainer}>
                <SymbolView
                  tintColor={theme.textSecondary}
                  name={{ ios: 'doc.text.magnifyingglass', android: 'article', web: 'article' }}
                  size={64}
                />
                <ThemedText type="subtitle" style={styles.emptyTitle}>Tactical Coach Review</ThemedText>
                <ThemedText type="small" style={[styles.emptySubText, { color: theme.textSecondary }]}>
                  Generate an automated match report using Gemini's advanced reasoning or our local SLM fallback engine.
                  The report details turning points, player stats, and key coaching tips.
                </ThemedText>
                
                <ThemedText type="small" style={[styles.keyStatusText, { color: theme.textSecondary }]}>
                  Configured keys: <ThemedText type="smallBold" style={{ color: theme.text }}>{configuredKeysCount}/4</ThemedText> 
                  {configuredKeysCount > 0 ? ' (Gemini API Enabled)' : ' (SLM Heuristic Fallback)'}
                </ThemedText>

                <TouchableOpacity style={[styles.generateButton, { backgroundColor: theme.text }]} onPress={handleGenerateReport}>
                  <ThemedText type="smallBold" style={{ color: theme.background }}>
                    Generate Report
                  </ThemedText>
                </TouchableOpacity>
              </ThemedView>
            )}
          </ThemedView>
        </ScrollView>
      )}

      <SettingsModal
        visible={settingsVisible}
        onClose={() => {
          setSettingsVisible(false);
          checkConfiguredKeys();
        }}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    gap: Spacing.two,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.three,
  },
  backButton: {
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.two,
    borderRadius: Spacing.two,
    backgroundColor: '#000',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.three,
  },
  headerTitle: {
    fontSize: 16,
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scoreBoardCard: {
    paddingVertical: Spacing.four,
    paddingHorizontal: Spacing.three,
    borderRadius: Spacing.three,
    alignItems: 'center',
    gap: Spacing.two,
    backgroundColor: 'rgba(0,0,0,0.03)',
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  teamContainer: {
    flex: 2,
  },
  scoreTeamName: {
    fontSize: 15,
  },
  scoreBigText: {
    flex: 1.5,
    textAlign: 'center',
    fontSize: 26,
    fontWeight: 'bold',
  },
  textRight: {
    textAlign: 'right',
  },
  dateSub: {
    fontSize: 11,
  },
  tabsContainer: {
    flexDirection: 'row',
    height: 44,
    borderRadius: Spacing.two,
    padding: Spacing.half,
    marginVertical: Spacing.three,
  },
  tabButton: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: Spacing.two - 2,
  },
  tabActiveButton: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 1,
    elevation: 1,
  },
  tabContentContainer: {
    gap: Spacing.three,
  },
  card: {
    padding: Spacing.three,
    borderRadius: Spacing.three,
    gap: Spacing.three,
  },
  cardTitle: {
    fontSize: 14,
    textTransform: 'uppercase',
  },
  statRowContainer: {
    gap: Spacing.one,
  },
  statValues: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statProgressBarBackground: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  statProgressBarFill: {
    height: '100%',
  },
  timelineRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.three,
  },
  timelineMinute: {
    width: 32,
    fontSize: 12,
    textAlign: 'right',
    marginTop: 2,
  },
  timelineMarkerContainer: {
    alignItems: 'center',
    width: 12,
    marginTop: 5,
  },
  timelineDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    zIndex: 1,
  },
  timelineLine: {
    width: 2,
    position: 'absolute',
    top: 10,
    bottom: -Spacing.four - 10,
  },
  timelineDetails: {
    flex: 1,
    gap: 1,
  },
  teamLabel: {
    fontSize: 12,
    textTransform: 'uppercase',
  },
  playerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: Spacing.half,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.six,
    gap: Spacing.two,
  },
  loadingText: {
    marginTop: Spacing.two,
  },
  reportCard: {
    padding: Spacing.four,
    borderRadius: Spacing.three,
    gap: Spacing.three,
  },
  reportMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(0,0,0,0.1)',
    paddingBottom: Spacing.two,
    marginBottom: Spacing.two,
  },
  regenButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
    borderWidth: 1,
    borderRadius: Spacing.one,
  },
  emptyReportContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.six,
    gap: Spacing.two,
  },
  emptyTitle: {
    marginTop: Spacing.two,
  },
  emptySubText: {
    textAlign: 'center',
    lineHeight: 18,
    marginHorizontal: Spacing.four,
    marginBottom: Spacing.two,
  },
  keyStatusText: {
    fontSize: 12,
    marginBottom: Spacing.two,
  },
  generateButton: {
    height: 48,
    paddingHorizontal: Spacing.six,
    borderRadius: Spacing.three,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

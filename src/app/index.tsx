import React, { useState } from 'react';
import {
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  TouchableOpacity
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SymbolView } from 'expo-symbols';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import SettingsModal from '@/components/settings-modal';
import MatchDetail from '@/components/match-detail';
import { WORLD_CUP_MATCHES, MatchMetadata } from '@/constants/matches';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

// Helper to determine tournament stage based on match ID index
function getMatchStage(id: number): { label: string; color: string } {
  if (id === 2058017) return { label: 'Final', color: '#EAB308' }; // Gold
  if (id === 2058016) return { label: '3rd Place', color: '#A1A1AA' }; // Silver/Gray
  if (id === 2058014 || id === 2058015) return { label: 'Semi-Final', color: '#F97316' }; // Orange
  if (id >= 2058010 && id <= 2058013) return { label: 'Quarter-Final', color: '#A855F7' }; // Purple
  if (id >= 2058002 && id <= 2058009) return { label: 'Round of 16', color: '#3B82F6' }; // Blue
  return { label: 'Group Stage', color: '#6B7280' }; // Gray
}

export default function HomeScreen() {
  const theme = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [settingsVisible, setSettingsVisible] = useState(false);
  const [selectedMatchId, setSelectedMatchId] = useState<number | null>(null);

  // Filter matches based on search query
  const filteredMatches = WORLD_CUP_MATCHES.filter(m =>
    m.homeTeam.toLowerCase().includes(searchQuery.toLowerCase()) ||
    m.awayTeam.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (selectedMatchId !== null) {
    return (
      <ThemedView style={styles.container}>
        <SafeAreaView style={styles.safeArea}>
          <MatchDetail
            matchId={selectedMatchId}
            onBack={() => setSelectedMatchId(null)}
          />
        </SafeAreaView>
      </ThemedView>
    );
  }

  const renderMatchCard = ({ item }: { item: MatchMetadata }) => {
    const stage = getMatchStage(item.id);
    
    return (
      <Pressable
        onPress={() => setSelectedMatchId(item.id)}
        style={({ pressed }) => [
          styles.matchCard,
          {
            backgroundColor: theme.backgroundElement,
            borderColor: pressed ? theme.text : theme.backgroundSelected,
            opacity: pressed ? 0.9 : 1,
          }
        ]}
      >
        <ThemedView style={styles.cardHeader}>
          <ThemedView style={[styles.stageBadge, { backgroundColor: stage.color + '15' }]}>
            <ThemedText style={[styles.stageText, { color: stage.color }]}>
              {stage.label}
            </ThemedText>
          </ThemedView>
          <ThemedText type="small" style={{ color: theme.textSecondary }}>
            {item.date.split(' at ')[0]}
          </ThemedText>
        </ThemedView>

        <ThemedView style={styles.matchTeamsContainer}>
          <ThemedView style={styles.teamRow}>
            <ThemedText type="subtitle" style={styles.teamName}>
              {item.homeTeam}
            </ThemedText>
          </ThemedView>

          <ThemedView style={styles.scoreBox}>
            <ThemedText type="title" style={styles.scoreText}>
              {item.score}
            </ThemedText>
          </ThemedView>

          <ThemedView style={styles.teamRow}>
            <ThemedText type="subtitle" style={[styles.teamName, styles.textRight]}>
              {item.awayTeam}
            </ThemedText>
          </ThemedView>
        </ThemedView>
      </Pressable>
    );
  };

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ThemedView style={styles.header}>
          <ThemedView>
            <ThemedText type="title">PlayerNation</ThemedText>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>
              World Cup Match Reports
            </ThemedText>
          </ThemedView>
          
          <TouchableOpacity
            style={[styles.iconButton, { backgroundColor: theme.backgroundElement }]}
            onPress={() => setSettingsVisible(true)}
          >
            <SymbolView
              tintColor={theme.text}
              name={{ ios: 'gearshape.fill', android: 'settings', web: 'settings' }}
              size={20}
            />
          </TouchableOpacity>
        </ThemedView>

        <ThemedView style={[styles.searchContainer, { backgroundColor: theme.backgroundElement }]}>
          <SymbolView
            tintColor={theme.textSecondary}
            name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }}
            size={16}
          />
          <TextInput
            style={[styles.searchInput, { color: theme.text }]}
            placeholder="Search teams (e.g. France, Croatia)..."
            placeholderTextColor={theme.textSecondary + '77'}
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoCapitalize="none"
            autoCorrect={false}
          />
          {searchQuery !== '' && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <SymbolView
                tintColor={theme.textSecondary}
                name={{ ios: 'xmark.circle.fill', android: 'close', web: 'close' }}
                size={16}
              />
            </TouchableOpacity>
          )}
        </ThemedView>

        <FlatList
          data={filteredMatches}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderMatchCard}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <ThemedView style={styles.emptyContainer}>
              <ThemedText type="subtitle" style={{ color: theme.textSecondary }}>
                No matches found
              </ThemedText>
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                Try searching for another team.
              </ThemedText>
            </ThemedView>
          }
        />

        <SettingsModal
          visible={settingsVisible}
          onClose={() => setSettingsVisible(false)}
        />
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    flexDirection: 'row',
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: Spacing.four,
    maxWidth: MaxContentWidth,
    paddingBottom: BottomTabInset + Spacing.three,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.three,
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 48,
    borderRadius: Spacing.three,
    paddingHorizontal: Spacing.three,
    marginBottom: Spacing.four,
    gap: Spacing.two,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
  },
  listContent: {
    gap: Spacing.three,
    paddingBottom: Spacing.four,
  },
  matchCard: {
    borderWidth: 1,
    borderRadius: Spacing.three,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stageBadge: {
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.half,
    borderRadius: Spacing.one,
  },
  stageText: {
    fontSize: 10,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  matchTeamsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.half,
  },
  teamRow: {
    flex: 2,
  },
  teamName: {
    fontSize: 15,
  },
  textRight: {
    textAlign: 'right',
  },
  scoreBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.05)',
    borderRadius: Spacing.two,
    paddingVertical: Spacing.half,
    marginHorizontal: Spacing.two,
  },
  scoreText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.six,
    gap: Spacing.one,
  },
});

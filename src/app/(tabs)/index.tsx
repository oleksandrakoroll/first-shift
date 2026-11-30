import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, SectionList, StyleSheet, Text, View } from 'react-native';

import { SeverityBadge, styles as ui } from '@/components/ui';
import { colors, spacing } from '@/constants/theme';
import { useProgress } from '@/context/ProgressContext';
import { TICKETS } from '@/data/tickets';
import { rankForXp } from '@/lib/ranks';
import { MAX_SCORE } from '@/lib/scoring';
import { TIER_LABEL, type Ticket, type Tier } from '@/lib/types';
import { lockState } from '@/lib/unlocks';

const TIERS: Tier[] = [1, 2, 3];

export default function QueueScreen() {
  const router = useRouter();
  const { progress, xp } = useProgress();
  const rank = rankForXp(xp);
  const done = TICKETS.filter((t) => progress[t.id]).length;

  const sections = TIERS.map((tier) => ({ tier, data: TICKETS.filter((t) => t.tier === tier) }));

  const renderItem = ({ item }: { item: Ticket }) => {
    const lock = lockState(item, TICKETS, progress);

    if (!lock.unlocked) {
      return (
        <View
          style={[ui.card, s.locked]}
          accessible
          accessibilityLabel={`${item.id}. Locked. ${lock.reason}.`}>
          <View style={s.row}>
            <Text style={[s.id, { color: colors.muted }]}>{item.id}</Text>
            <Ionicons name="lock-closed" size={18} color={colors.muted} />
          </View>
          <Text style={[s.title, { color: colors.muted }]}>Locked incident</Text>
          <Text style={s.status}>{lock.reason}</Text>
        </View>
      );
    }

    const p = progress[item.id];
    const status = p ? `Scored ${p.score} of ${MAX_SCORE}` : 'New';
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${item.id}. ${item.title}. Reported severity ${item.reportedSeverity}. ${status}.`}
        accessibilityHint="Opens the incident for triage"
        onPress={() => router.push({ pathname: '/ticket/[id]', params: { id: item.id } })}
        style={({ pressed }) => [ui.card, pressed && ui.pressed]}>
        <View style={s.row}>
          <Text style={s.id}>{item.id}</Text>
          <SeverityBadge severity={item.reportedSeverity} />
        </View>
        <Text style={s.title}>{item.title}</Text>
        <Text style={s.source}>{item.source}</Text>
        <View style={s.statusRow}>
          <Ionicons
            name={p ? 'checkmark-done-circle' : 'sparkles-outline'}
            size={16}
            color={p ? colors.success : colors.accent}
          />
          <Text style={[s.status, { color: p ? colors.success : colors.accent }]}>{status}</Text>
        </View>
      </Pressable>
    );
  };

  return (
    <SectionList
      style={s.list}
      contentContainerStyle={s.content}
      sections={sections}
      keyExtractor={(t) => t.id}
      renderItem={renderItem}
      stickySectionHeadersEnabled={false}
      ItemSeparatorComponent={() => <View style={{ height: spacing.md }} />}
      renderSectionHeader={({ section }) => (
        <Text style={s.sectionHeader} accessibilityRole="header">
          {TIER_LABEL[section.tier]}
        </Text>
      )}
      ListHeaderComponent={
        <View style={s.header}>
          <Text style={s.shift} accessibilityRole="header">
            Your shift
          </Text>
          <Text style={s.sub}>
            {rank.name} · {xp} XP · {done} of {TICKETS.length} incidents handled
          </Text>
        </View>
      }
    />
  );
}

const s = StyleSheet.create({
  list: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.lg, width: '100%', maxWidth: 720, alignSelf: 'center' },
  header: { gap: 2 },
  shift: { color: colors.text, fontSize: 24, fontWeight: '800' },
  sub: { color: colors.muted, fontSize: 14 },
  sectionHeader: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginTop: spacing.xl,
    marginBottom: spacing.sm,
  },
  locked: { borderStyle: 'dashed', backgroundColor: colors.bg },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  id: { color: colors.accent, fontSize: 13, fontWeight: '700' },
  title: { color: colors.text, fontSize: 17, fontWeight: '700' },
  source: { color: colors.muted, fontSize: 13 },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 },
  status: { color: colors.muted, fontSize: 13, fontWeight: '600' },
});

import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button, Card, SectionTitle } from '@/components/ui';
import { colors, spacing } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useProgress } from '@/context/ProgressContext';
import { TICKETS } from '@/data/tickets';
import { rankForXp } from '@/lib/ranks';
import { MAX_SCORE } from '@/lib/scoring';

export default function ProfileScreen() {
  const { user, signOut } = useAuth();
  const { progress, xp, reset } = useProgress();
  const rank = rankForXp(xp);
  const handled = TICKETS.filter((t) => progress[t.id]).length;
  const perfect = TICKETS.filter((t) => progress[t.id]?.score === MAX_SCORE).length;
  const percent = Math.round(rank.progress * 100);

  function confirmReset() {
    Alert.alert('Reset progress?', 'This deletes your scores and XP on this device.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Reset', style: 'destructive', onPress: () => void reset() },
    ]);
  }

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.content}>
      <Card>
        <Text style={s.muted}>Signed in as</Text>
        <Text style={s.email}>{user}</Text>
      </Card>

      <Card>
        <Text style={s.rank} accessibilityRole="header">
          {rank.name}
        </Text>
        <Text style={s.xp}>{xp} XP</Text>
        <View
          style={s.barTrack}
          accessible
          accessibilityRole="progressbar"
          accessibilityLabel={rank.next ? `Progress to ${rank.next}` : 'Top rank reached'}
          accessibilityValue={{ min: 0, max: 100, now: percent }}>
          <View style={[s.barFill, { width: `${percent}%` }]} />
        </View>
        <Text style={s.muted}>{rank.next ? `${rank.xpToNext} XP to ${rank.next}` : 'Top rank reached'}</Text>
      </Card>

      <SectionTitle>Stats</SectionTitle>
      <Card>
        <Text style={s.stat}>
          Incidents handled: {handled} of {TICKETS.length}
        </Text>
        <Text style={s.stat}>Perfect triage: {perfect}</Text>
      </Card>

      <View style={{ gap: spacing.sm, marginTop: spacing.md }}>
        <Button variant="secondary" label="Sign out" onPress={() => void signOut()} />
        <Button variant="danger" label="Reset progress" onPress={confirmReset} />
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.lg, gap: spacing.md, width: '100%', maxWidth: 720, alignSelf: 'center' },
  muted: { color: colors.muted, fontSize: 13 },
  email: { color: colors.text, fontSize: 16, fontWeight: '600' },
  rank: { color: colors.accent, fontSize: 26, fontWeight: '800' },
  xp: { color: colors.text, fontSize: 16, fontWeight: '600' },
  barTrack: { height: 10, borderRadius: 5, backgroundColor: colors.surfaceAlt, overflow: 'hidden' },
  barFill: { height: '100%', backgroundColor: colors.accent, borderRadius: 5 },
  stat: { color: colors.text, fontSize: 15 },
});

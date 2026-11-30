import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useRef, useState, type ComponentRef } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button, Card, Choice, SectionTitle, SeverityBadge } from '@/components/ui';
import { colors, mono, spacing } from '@/constants/theme';
import { useProgress } from '@/context/ProgressContext';
import { getTicket, TICKETS } from '@/data/tickets';
import { MAX_SCORE, scoreDecision, type ScoreResult } from '@/lib/scoring';
import {
  ACTION_LABEL,
  SEVERITY_LABEL,
  VERDICT_LABEL,
  type Action,
  type Severity,
  type Verdict,
} from '@/lib/types';
import { lockState, unlockedCount } from '@/lib/unlocks';

const VERDICTS: Verdict[] = ['true_positive', 'benign_positive', 'false_positive'];
const SEVERITIES: Severity[] = ['low', 'medium', 'high'];
const ACTIONS: Action[] = ['close', 'escalate'];

export default function TicketScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { record, progress } = useProgress();
  const ticket = getTicket(id);
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);

  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [severity, setSeverity] = useState<Severity | null>(null);
  const [action, setAction] = useState<Action | null>(null);
  const [result, setResult] = useState<ScoreResult | null>(null);
  /** First score, when the attempt just submitted was a practice retry. */
  const [countedScore, setCountedScore] = useState<number | null>(null);
  const [newlyUnlocked, setNewlyUnlocked] = useState(0);

  if (!ticket) {
    return (
      <View style={[s.screen, { padding: spacing.xl, gap: spacing.md }]}>
        <Text style={s.title}>Incident not found</Text>
        <Button label="Back to queue" onPress={() => router.back()} />
      </View>
    );
  }

  // Guards deep links to a locked incident. Skipped once a result is showing, because
  // submitting can never re-lock the ticket the player is on.
  const lock = lockState(ticket, TICKETS, progress);
  if (!lock.unlocked && !result) {
    return (
      <View style={[s.screen, { padding: spacing.xl, gap: spacing.md }]}>
        <Ionicons name="lock-closed" size={32} color={colors.muted} />
        <Text style={s.title}>This incident is locked</Text>
        <Text style={s.body}>{lock.reason}</Text>
        <Button label="Back to queue" onPress={() => router.back()} />
      </View>
    );
  }

  const ready = verdict !== null && severity !== null && action !== null;

  async function submit() {
    if (!ticket || verdict === null || severity === null || action === null) return;
    const outcome = scoreDecision({ verdict, severity, action }, ticket.answer);
    const previous = progress[ticket.id];
    const before = unlockedCount(TICKETS, progress);
    const next = await record(ticket.id, outcome.score);
    setCountedScore(previous ? previous.score : null);
    setNewlyUnlocked(unlockedCount(TICKETS, next) - before);
    setResult(outcome);
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  }

  function retry() {
    setVerdict(null);
    setSeverity(null);
    setAction(null);
    setResult(null);
    setCountedScore(null);
    setNewlyUnlocked(0);
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  }

  return (
    <ScrollView ref={scrollRef} style={s.screen} contentContainerStyle={s.content}>
      {result && newlyUnlocked > 0 ? (
        <Card style={{ borderColor: colors.success, borderWidth: 2 }}>
          <View style={s.resultRow} accessible accessibilityRole="alert" accessibilityLiveRegion="assertive">
            <Ionicons name="lock-open" size={22} color={colors.success} />
            <Text style={[s.body, { color: colors.success, fontWeight: '800' }]}>
              {newlyUnlocked} new {newlyUnlocked === 1 ? 'incident' : 'incidents'} unlocked in your queue
            </Text>
          </View>
        </Card>
      ) : null}

      {result ? (
        <Card style={{ borderColor: colors.accent }}>
          <Text style={s.score} accessibilityRole="header" accessibilityLiveRegion="polite">
            {result.score} / {MAX_SCORE} {countedScore === null ? 'XP' : 'practice score'}
          </Text>
          {countedScore !== null ? (
            <Text style={s.muted}>
              Practice attempt. Only your first attempt counts, so you keep {countedScore} XP for this incident.
            </Text>
          ) : null}
          <ResultRow label="Classification" ok={result.correct.verdict} answer={VERDICT_LABEL[ticket.answer.verdict]} />
          <ResultRow label="Severity" ok={result.correct.severity} answer={SEVERITY_LABEL[ticket.answer.severity]} />
          <ResultRow label="Action" ok={result.correct.action} answer={ACTION_LABEL[ticket.answer.action]} />

          <SectionTitle>Why</SectionTitle>
          <Text style={s.body}>{ticket.explanation}</Text>

          <SectionTitle>What a good analyst spots</SectionTitle>
          {ticket.keyIndicators.map((k) => (
            <Text key={k} style={s.body}>
              • {k}
            </Text>
          ))}

          <SectionTitle>MITRE ATT&CK technique</SectionTitle>
          <Text style={s.body}>
            {ticket.technique.id} · {ticket.technique.name}
          </Text>

          <View style={{ gap: spacing.sm, marginTop: spacing.sm }}>
            <Button label="Back to queue" onPress={() => router.back()} />
            <Button variant="secondary" label="Try again" onPress={retry} />
          </View>
        </Card>
      ) : null}

      <View style={s.headerRow}>
        <Text style={s.id}>{ticket.id}</Text>
        <SeverityBadge severity={ticket.reportedSeverity} />
      </View>
      <Text style={s.title} accessibilityRole="header">
        {ticket.title}
      </Text>
      <Text style={s.muted}>{ticket.source}</Text>
      <Text style={s.body}>{ticket.summary}</Text>

      <SectionTitle>Entities</SectionTitle>
      <Card>
        {ticket.entities.map((e) => (
          <View key={e.label} accessible accessibilityLabel={`${e.label}: ${e.value}`}>
            <Text style={s.entityLabel}>{e.label}</Text>
            <Text style={s.entityValue}>{e.value}</Text>
          </View>
        ))}
      </Card>

      <SectionTitle>Evidence</SectionTitle>
      {ticket.evidence.map((ev) => (
        <Card key={ev.title}>
          <Text style={s.evidenceTitle}>{ev.title}</Text>
          <Text style={ev.kind === 'note' ? s.body : s.code}>{ev.body}</Text>
        </Card>
      ))}

      {result ? null : (
        <>
          <SectionTitle>Classification</SectionTitle>
          <View accessibilityRole="radiogroup" style={s.choices}>
            {VERDICTS.map((v) => (
              <Choice key={v} label={VERDICT_LABEL[v]} selected={verdict === v} onPress={() => setVerdict(v)} />
            ))}
          </View>

          <SectionTitle>Severity</SectionTitle>
          <View accessibilityRole="radiogroup" style={s.choicesRow}>
            {SEVERITIES.map((v) => (
              <View key={v} style={{ flex: 1 }}>
                <Choice label={SEVERITY_LABEL[v]} selected={severity === v} onPress={() => setSeverity(v)} />
              </View>
            ))}
          </View>

          <SectionTitle>Action</SectionTitle>
          <View accessibilityRole="radiogroup" style={s.choicesRow}>
            {ACTIONS.map((v) => (
              <View key={v} style={{ flex: 1 }}>
                <Choice label={ACTION_LABEL[v]} selected={action === v} onPress={() => setAction(v)} />
              </View>
            ))}
          </View>

          <View style={{ marginTop: spacing.md }}>
            <Button label="Submit decision" onPress={submit} disabled={!ready} />
            {!ready ? <Text style={[s.muted, { marginTop: spacing.sm }]}>Choose all three to submit.</Text> : null}
          </View>
        </>
      )}
    </ScrollView>
  );
}

function ResultRow({ label, ok, answer }: { label: string; ok: boolean; answer: string }) {
  return (
    <View
      style={s.resultRow}
      accessible
      accessibilityLabel={`${label}: ${ok ? 'correct' : 'incorrect'}. Correct answer: ${answer}.`}>
      <Ionicons name={ok ? 'checkmark-circle' : 'close-circle'} size={20} color={ok ? colors.success : colors.danger} />
      <Text style={s.body}>
        <Text style={{ fontWeight: '700' }}>{label}:</Text> {ok ? 'correct' : 'incorrect'} ({answer})
      </Text>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: {
    padding: spacing.lg,
    gap: spacing.sm,
    paddingBottom: spacing.xl * 2,
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
  },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  id: { color: colors.accent, fontSize: 13, fontWeight: '700' },
  title: { color: colors.text, fontSize: 22, fontWeight: '800' },
  muted: { color: colors.muted, fontSize: 13 },
  body: { color: colors.text, fontSize: 15, lineHeight: 22, flexShrink: 1 },
  code: { color: colors.text, fontFamily: mono, fontSize: 12.5, lineHeight: 19 },
  entityLabel: { color: colors.muted, fontSize: 12, fontWeight: '600' },
  entityValue: { color: colors.text, fontFamily: mono, fontSize: 14 },
  evidenceTitle: { color: colors.accent, fontSize: 14, fontWeight: '700' },
  choices: { gap: spacing.sm },
  choicesRow: { flexDirection: 'row', gap: spacing.sm },
  score: { color: colors.accent, fontSize: 28, fontWeight: '800' },
  resultRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
});

import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';

import { Button, Card } from '@/components/ui';
import { colors, spacing } from '@/constants/theme';
import { loadKev, type KevItem, type KevResult } from '@/lib/kev';

export default function IntelScreen() {
  const [data, setData] = useState<KevResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      setData(await loadKev());
      setError(null);
    } catch {
      setError('Could not load the feed. Check your connection and try again.');
    }
  }, []);

  useEffect(() => {
    load().finally(() => setLoading(false));
  }, [load]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }, [load]);

  if (loading) {
    return (
      <View style={s.center}>
        <ActivityIndicator color={colors.accent} accessibilityLabel="Loading threat feed" />
      </View>
    );
  }

  if (!data) {
    return (
      <View style={[s.center, { padding: spacing.xl, gap: spacing.md }]}>
        <Text style={s.error} accessibilityRole="alert">
          {error}
        </Text>
        <Button
          label="Retry"
          onPress={() => {
            setLoading(true);
            load().finally(() => setLoading(false));
          }}
        />
      </View>
    );
  }

  return (
    <FlatList
      style={s.list}
      contentContainerStyle={s.content}
      data={data.items}
      keyExtractor={(v) => v.cveID}
      renderItem={renderItem}
      initialNumToRender={8}
      windowSize={7}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.accent} />}
      ListHeaderComponent={
        <View style={{ gap: 2 }}>
          <Text style={s.heading} accessibilityRole="header">
            Exploited in the wild
          </Text>
          <Text style={s.sub}>
            Newest entries in the CISA Known Exploited Vulnerabilities catalogue. Updated{' '}
            {new Date(data.fetchedAt).toLocaleString()}.
          </Text>
          {data.fromCache ? (
            <Text style={s.offline} accessibilityRole="alert">
              Offline: showing the last saved copy. Pull down to retry.
            </Text>
          ) : null}
        </View>
      }
    />
  );
}

function renderItem({ item }: { item: KevItem }) {
  return (
    <Card>
      <View style={s.row}>
        <Text style={s.cve}>{item.cveID}</Text>
        <Text style={s.date}>{item.dateAdded}</Text>
      </View>
      <Text style={s.name}>{item.name}</Text>
      <Text style={s.vendor}>
        {item.vendor} · {item.product}
      </Text>
      {item.ransomware ? <Text style={s.ransom}>⚠ Used in ransomware campaigns</Text> : null}
      <Text style={s.desc} numberOfLines={4}>
        {item.description}
      </Text>
    </Card>
  );
}

const s = StyleSheet.create({
  list: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.lg, gap: spacing.md, width: '100%', maxWidth: 720, alignSelf: 'center' },
  center: { flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' },
  heading: { color: colors.text, fontSize: 24, fontWeight: '800' },
  sub: { color: colors.muted, fontSize: 13 },
  offline: { color: colors.warning, fontSize: 13, fontWeight: '600', marginTop: spacing.xs },
  error: { color: colors.text, fontSize: 16, textAlign: 'center' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cve: { color: colors.accent, fontSize: 13, fontWeight: '700' },
  date: { color: colors.muted, fontSize: 12 },
  name: { color: colors.text, fontSize: 16, fontWeight: '700' },
  vendor: { color: colors.muted, fontSize: 13 },
  ransom: { color: colors.danger, fontSize: 13, fontWeight: '700' },
  desc: { color: colors.text, fontSize: 14, lineHeight: 20 },
});

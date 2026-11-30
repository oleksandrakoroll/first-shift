import { CameraView, useCameraPermissions } from 'expo-camera';
import { useIsFocused } from 'expo-router';
import { useState } from 'react';
import { Linking, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { Button, Card, SectionTitle } from '@/components/ui';
import { colors, MIN_TOUCH, mono, spacing } from '@/constants/theme';
import { analyseUrl, type UrlReport } from '@/lib/urlCheck';

const RISK_TEXT: Record<UrlReport['risk'], { label: string; color: string }> = {
  none: { label: 'No obvious red flags', color: colors.success },
  caution: { label: 'Caution: 1 red flag', color: colors.warning },
  high: { label: 'High risk: several red flags', color: colors.danger },
};

export default function ScanScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const isFocused = useIsFocused();
  const [scanned, setScanned] = useState<string | null>(null);
  const [typed, setTyped] = useState('');

  const report = scanned !== null ? analyseUrl(scanned) : null;

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
      <Text style={s.heading} accessibilityRole="header">
        QR phishing check
      </Text>
      <Text style={s.sub}>
        Scan a QR code to see where it really leads. The link is never opened, so it is safe to scan suspicious codes.
      </Text>

      {report && scanned !== null ? (
        <Card>
          <Text
            style={[s.risk, { color: report.isUrl ? RISK_TEXT[report.risk].color : colors.muted }]}
            accessibilityRole="header"
            accessibilityLiveRegion="polite">
            {report.isUrl ? RISK_TEXT[report.risk].label : 'Not a web link'}
          </Text>
          <SectionTitle>Code contents</SectionTitle>
          <Text style={s.code} selectable>
            {scanned}
          </Text>
          {report.host ? (
            <>
              <SectionTitle>Real destination</SectionTitle>
              <Text style={s.code}>{report.host}</Text>
            </>
          ) : null}
          {report.flags.length > 0 ? <SectionTitle>Red flags</SectionTitle> : null}
          {report.flags.map((f) => (
            <Text key={f} style={s.body}>
              • {f}
            </Text>
          ))}
          {report.isUrl && report.risk === 'none' ? (
            <Text style={s.body}>
              This only checks the address itself. A clean result does not prove the site is safe.
            </Text>
          ) : null}
          <Button
            label="Scan another"
            onPress={() => {
              setScanned(null);
              setTyped('');
            }}
          />
        </Card>
      ) : (
        <>
          {!permission ? null : permission.granted ? (
            <View style={s.cameraWrap}>
              {/* The camera only runs while this tab is visible, to save battery. */}
              {isFocused ? (
                <CameraView
                  style={StyleSheet.absoluteFill}
                  facing="back"
                  barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
                  onBarcodeScanned={({ data }) => setScanned(data)}
                  accessibilityLabel="Camera viewfinder. Point at a QR code."
                />
              ) : null}
            </View>
          ) : (
            <Card>
              <Text style={s.body}>First Shift needs the camera to read QR codes. Nothing is recorded or uploaded.</Text>
              {permission.canAskAgain ? (
                <Button label="Allow camera" onPress={() => void requestPermission()} />
              ) : (
                <Button label="Open Settings" onPress={() => void Linking.openSettings()} />
              )}
            </Card>
          )}

          <SectionTitle>Or paste a link</SectionTitle>
          <TextInput
            style={s.input}
            value={typed}
            onChangeText={setTyped}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            placeholder="https://"
            placeholderTextColor={colors.muted}
            accessibilityLabel="Link to check"
          />
          <Button
            variant="secondary"
            label="Check link"
            disabled={typed.trim() === ''}
            onPress={() => setScanned(typed)}
          />
        </>
      )}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.lg, gap: spacing.sm, width: '100%', maxWidth: 720, alignSelf: 'center' },
  heading: { color: colors.text, fontSize: 24, fontWeight: '800' },
  sub: { color: colors.muted, fontSize: 14, marginBottom: spacing.sm },
  cameraWrap: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
    aspectRatio: 1,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: colors.accent,
    backgroundColor: '#000',
  },
  risk: { fontSize: 20, fontWeight: '800' },
  body: { color: colors.text, fontSize: 15, lineHeight: 22 },
  code: { color: colors.text, fontFamily: mono, fontSize: 13 },
  input: {
    minHeight: MIN_TOUCH + 4,
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: spacing.md,
    color: colors.text,
    fontSize: 16,
  },
});

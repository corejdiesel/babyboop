import { StyleSheet, View } from 'react-native';

import { AppScreen } from './AppScreen';
import { Text } from './ui';
import type { LegalDoc } from '@/content/legal';
import { colors, fonts, space } from '@/theme/tokens';

export function LegalPage({ doc }: { doc: LegalDoc }) {
  return (
    <AppScreen back tabs={false} kicker={`Updated ${doc.updated}`} title={doc.title} right={<View />}>
      <View style={{ gap: space.xl, maxWidth: 720 }}>
        <Text variant="lead">{doc.intro}</Text>
        {doc.sections.map(([h, body]) => (
          <View key={h} style={{ gap: space.sm }}>
            <Text style={styles.h} accessibilityRole="header">
              {h}
            </Text>
            <Text variant="body" color={colors.ink} style={{ lineHeight: 24 }}>
              {body}
            </Text>
          </View>
        ))}
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({ h: { fontFamily: fonts.display, fontSize: 20, color: colors.ink } });

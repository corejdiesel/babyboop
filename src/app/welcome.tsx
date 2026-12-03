import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SwirlBackground } from '@/components/SwirlBackground';
import { Button, Card, Logo, Rise, Text } from '@/components/ui';
import { colors, motion, space } from '@/theme/tokens';

const LINES = [
  'One lovely update a month.',
  'No more sending the same photo to four group chats.',
  'Grandma gets it. Nobody gets left out.',
  'Private by design. Never used to train AI.',
];

export default function Welcome() {
  const insets = useSafeAreaInsets();
  const [line, setLine] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setLine((l) => (l + 1) % LINES.length), 3200);
    return () => clearInterval(t);
  }, []);

  return (
    <View style={styles.root}>
      <SwirlBackground />

      <View style={[styles.top, { paddingTop: insets.top + space.xxl }]}>
        <Animated.View entering={ZoomIn.springify().damping(motion.spring.damping).delay(150)}>
          <Logo size={44} />
        </Animated.View>
      </View>

      <View style={styles.middle}>
        <Rise index={2}>
          <Text variant="hero" align="center">
            Their little life,{'\n'}
            <Text variant="hero" style={{ fontFamily: 'Fraunces_600SemiBold_Italic' }}>
              beautifully told.
            </Text>
          </Text>
        </Rise>
      </View>

      <Rise index={4} style={[styles.cardWrap, { paddingBottom: insets.bottom + space.lg }]}>
        <Card style={styles.card}>
          <View style={styles.lineSlot}>
            <Animated.View
              key={line}
              entering={FadeIn.duration(500).delay(250)}
              exiting={FadeOut.duration(250)}
              style={styles.line}>
              <Text variant="lead" align="center" color={colors.inkMuted}>
                {LINES[line]}
              </Text>
            </Animated.View>
          </View>
          <Button label="Start your little newsletter" onPress={() => router.push('/onboarding/child')} />
          <Text variant="small" align="center" color={colors.inkMuted}>
            Free to start. Takes about two minutes.
          </Text>
        </Card>
      </Rise>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  top: { alignItems: 'center' },
  middle: { flex: 1, justifyContent: 'center', paddingHorizontal: space.xl },
  cardWrap: { paddingHorizontal: space.lg, width: '100%', maxWidth: 480, alignSelf: 'center' },
  card: { gap: space.lg },
  lineSlot: { height: 52, justifyContent: 'center' },
  line: { position: 'absolute', left: 0, right: 0 },
});

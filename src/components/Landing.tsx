import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { type ScrollViewInstance, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';

import { IssueMockup } from './IssueMockup';
import { Orbs } from './Orbs';
import { Ribbons } from './Ribbons';
import { type IconName, ThreadIcon } from './Thread';
import { Button, Logo, PressableScale, Text } from './ui';
import { GIFTS, LIMITS, PRICING, trialLabel } from '@/lib/pricing';
import { colors, fonts, radii, shadow, space } from '@/theme/tokens';

const SECTIONS = ['How it works', 'Privacy', 'Pricing', 'Gifts', 'FAQ'] as const;
type Section = (typeof SECTIONS)[number];
/** Where each section sits, for the nav links. Only one landing page is ever mounted. */
const OFFSETS: Partial<Record<Section, number>> = {};
const mark = (s: Section) => (e: { nativeEvent: { layout: { y: number } } }) => {
  OFFSETS[s] = e.nativeEvent.layout.y;
};

const STEPS: { icon: IconName; title: string; body: string }[] = [
  { icon: 'camera', title: 'Save as you go', body: 'Share a photo from your camera roll, answer a gentle question, or record a giggle. Thirty seconds, whenever you have them.' },
  { icon: 'month', title: 'We gather the month', body: 'Everything you save lands in this month’s issue, laid out beautifully. Nothing to design, nothing to chase.' },
  { icon: 'circle', title: 'Your circle gets one lovely email', body: 'On the day you pick, grandparents and close friends get the issue. They react and comment, and you get your evenings back.' },
];

const PROMISES: { icon: IconName; title: string; body: string }[] = [
  { icon: 'lock', title: 'Photos, video and sounds are end-to-end encrypted', body: 'They’re locked on your phone before they leave it. We can’t see them, and neither can anyone at Baby Boop.' },
  { icon: 'circle', title: 'Only verified people', body: 'Every reader confirms their phone once. Emails show soft, blurred previews, and the real photos open only on verified devices.' },
  { icon: 'capsule', title: 'Never used to train AI', body: 'Not your photos, not your words. The optional writing helper runs on your phone where it can.' },
];

const FAQ = [
  ['Is it really free?', `Yes. Lite is free forever: up to ${LIMITS.litePhotosPerIssue} photos an issue, voice notes, sounds and unlimited readers. Every new family also gets Pro free for ${trialLabel}.`],
  ['What happens after the trial?', 'You drop back to Lite unless someone pays for Pro. Nothing is deleted. Older months keep one photo open and the rest stay safely locked until Pro is back on.'],
  ['Can grandparents pay for it?', 'Yes. Anyone in the circle can sponsor Pro, give a gift, or chip in together. Many families find the grandparents are delighted to.'],
  ['Do my family need the app?', 'No. They get an email each month and can read everything in their browser after confirming their phone once.'],
  ['What exactly is encrypted?', 'Photos, videos and sound recordings are end-to-end encrypted. Your written words and voice-note transcripts are encrypted on our servers and never used for training, which lets us search and print them for you.'],
  ['Can the family print photos?', 'When you set up, you agree that verified circle members can save photos and order prints or posted issues. You can switch printing off in Settings at any time.'],
];

/** The public website at the root. The app itself lives at /app. */
export function Landing() {
  const { width, height } = useWindowDimensions();
  const wide = width >= 960;
  const scroll = useRef<ScrollViewInstance>(null);
  const go = (s: Section) => scroll.current?.scrollTo({ y: (OFFSETS[s] ?? 0) - 24, animated: true });
  const start = () => router.push('/onboarding/child');
  const pad = wide ? 64 : 20;

  return (
    <ScrollView ref={scroll} style={{ flex: 1, backgroundColor: colors.canvas }} contentContainerStyle={{ alignItems: 'stretch' }}>
      {/* hero */}
      <View style={{ minHeight: wide ? Math.min(900, Math.max(680, height)) : Math.min(height, 900), overflow: 'hidden' }}>
        <Orbs variant="hero" opacity={0.55} />
        <Ribbons />
        <View style={[styles.nav, { paddingHorizontal: pad }]}>
          <Logo size={wide ? 28 : 24} />
          {wide ? (
            <View style={{ flexDirection: 'row', gap: space.xxl }}>
              {SECTIONS.map((s) => (
                <PressableScale key={s} onPress={() => go(s)} accessibilityRole="link" scaleTo={0.97}>
                  <Text variant="bodyBold" style={{ opacity: 0.75 }}>
                    {s}
                  </Text>
                </PressableScale>
              ))}
            </View>
          ) : null}
          <PressableScale onPress={() => router.push('/app')} style={styles.signIn} accessibilityRole="button">
            <Text variant="bodyBold">Open app</Text>
          </PressableScale>
        </View>
        <View style={[styles.hero, { paddingHorizontal: pad, flexDirection: wide ? 'row' : 'column' }]}>
          <View style={{ flex: wide ? 1 : undefined, gap: space.xl, maxWidth: 580 }}>
            <Animated.View entering={FadeInDown.delay(1400).duration(700)}>
              <Text variant="caption" color={colors.accent}>
                A private monthly newsletter for your family
              </Text>
            </Animated.View>
            <Animated.View entering={FadeInDown.delay(1540).duration(700)}>
              <Text style={[styles.h1, !wide && styles.h1Small]}>
                Their little life,{'\n'}
                <Text style={[styles.h1, !wide && styles.h1Small, { fontFamily: fonts.displayItalic }]}>beautifully told.</Text>
              </Text>
            </Animated.View>
            <Animated.View entering={FadeInDown.delay(1680).duration(700)}>
              <Text variant="lead" color={colors.inkMuted} style={{ fontSize: wide ? 19 : 17, lineHeight: wide ? 29 : 25, maxWidth: 470 }}>
                Save photos and little notes as the month goes by. On the day you choose, Baby Boop gathers them into one beautiful, private
                update for the people who love them most. No group chats, no pressure.
              </Text>
            </Animated.View>
            <Animated.View entering={FadeInDown.delay(1820).duration(700)} style={{ flexDirection: wide ? 'row' : 'column', gap: space.md }}>
              <Button label="Start your newsletter, free" onPress={start} style={{ paddingHorizontal: 30 }} />
              <Button label="See an example" kind="secondary" onPress={() => router.push('/demo')} />
            </Animated.View>
            <Animated.View entering={FadeIn.delay(2100).duration(700)}>
              <Text variant="small" color={colors.inkMuted}>
                Free forever on Lite · Pro free for {trialLabel} · No card needed
              </Text>
            </Animated.View>
          </View>
          <Animated.View entering={FadeIn.delay(1200).duration(900)} style={{ flex: wide ? 1 : undefined, alignItems: 'center', marginTop: wide ? 0 : space.xxl }}>
            <IssueMockup scale={wide ? 1.05 : 0.85} />
          </Animated.View>
        </View>
      </View>

      <Block onLayout={mark('How it works')} pad={pad} kicker="How it works" title="Thirty seconds here and there." italic="One lovely issue a month.">
        <Row wide={wide}>
          {STEPS.map((s, i) => (
            <Feature key={s.title} icon={s.icon} n={i + 1} title={s.title} body={s.body} />
          ))}
        </Row>
      </Block>

      <Block onLayout={mark('Privacy')} pad={pad} tint={colors.surfaceTint} kicker="Our promise" title="Private by design," italic="not by setting.">
        <Row wide={wide}>
          {PROMISES.map((p) => (
            <Feature key={p.title} icon={p.icon} title={p.title} body={p.body} />
          ))}
        </Row>
      </Block>

      <Block onLayout={mark('Pricing')} pad={pad} kicker="Pricing" title="Free forever." italic={`Pro free for ${trialLabel}.`}>
        <Row wide={wide}>
          <PriceCard
            name="Lite"
            price="Free"
            per="forever"
            perks={[`${LIMITS.litePhotosPerIssue} photos an issue`, 'Voice notes and sounds', 'Unlimited family readers', 'The last 3 months in full, one photo from each older month']}
            cta="Start free"
            onPress={start}
          />
          <PriceCard
            featured
            name="Pro"
            price={PRICING.pro.monthly}
            per={`a month, or ${PRICING.pro.yearly} a year`}
            perks={[`Free for your first ${trialLabel}`, 'Every photo from every month, forever', 'Video clips', 'Private albums just for you two', 'Anyone in the circle can pay for it']}
            cta={`Start ${trialLabel} free`}
            onPress={start}
          />
          <PriceCard
            name="Add-ons"
            price={PRICING.childInbox.monthly}
            per="a month each"
            perks={['Your child’s own inbox, theirs to keep', `The Post edition, printed and posted (${PRICING.postEdition.monthly})`, 'Hardback year books']}
            cta="See the example"
            onPress={() => router.push('/demo')}
          />
        </Row>
      </Block>

      <Block onLayout={mark('Gifts')} pad={pad} tint="#E6F2FC" kicker="For grandparents, aunties and godparents" title="The gift they’ll" italic="open every month.">
        <Row wide={wide}>
          {GIFTS.map((g) => (
            <PressableScale key={g.id} onPress={() => router.push({ pathname: '/gift', params: { pick: g.id } })} style={[styles.card, { flex: wide ? 1 : undefined }]} scaleTo={0.99}>
              <Text style={styles.cardTitle}>{g.name}</Text>
              <Text style={styles.price}>{g.price}</Text>
              <Text variant="body" color={colors.inkMuted}>
                {g.blurb}
              </Text>
              {g.includes.map((x) => (
                <Text key={x} variant="small">
                  ✓ {x}
                </Text>
              ))}
              <Text variant="bodyBold" color={colors.accent} style={{ marginTop: space.sm }}>
                Give this ›
              </Text>
            </PressableScale>
          ))}
        </Row>
        <View style={[styles.chip, { flexDirection: wide ? 'row' : 'column' }]}>
          <Text variant="body" style={{ flex: wide ? 1 : undefined }}>
            Want to share it? Start a chip-in pot and the whole family can put something towards a year of Pro.
          </Text>
          <View style={{ flexDirection: 'row', gap: space.sm }}>
            <Button small kind="secondary" label="Chip in together" onPress={() => router.push({ pathname: '/gift', params: { pick: 'chip-in' } })} />
            <Button small kind="ghost" label="I have a gift code" onPress={() => router.push('/redeem')} />
          </View>
        </View>
      </Block>

      <Block onLayout={mark('FAQ')} pad={pad} kicker="Questions" title="Good" italic="questions.">
        <View style={{ gap: space.sm, maxWidth: 820 }}>
          {FAQ.map(([q, a]) => (
            <Faq key={q} q={q} a={a} />
          ))}
        </View>
      </Block>

      <View style={[styles.cta, { marginHorizontal: pad }]}>
        <Text style={[styles.h2, { textAlign: 'center' }]}>
          Start this month’s <Text style={[styles.h2, { fontFamily: fonts.displayItalic }]}>issue</Text>
        </Text>
        <Text variant="body" color={colors.inkMuted} align="center">
          Takes two minutes. Your first issue goes out on the 1st.
        </Text>
        <Button label="Start your newsletter, free" onPress={start} style={{ paddingHorizontal: 30, marginTop: space.sm }} />
      </View>

      <View style={[styles.footer, { paddingHorizontal: pad, flexDirection: wide ? 'row' : 'column' }]}>
        <Logo size={20} />
        <View style={{ flexDirection: 'row', gap: space.lg, flexWrap: 'wrap', justifyContent: 'center' }}>
          <Text variant="small" color={colors.inkMuted}>
            © {new Date().getFullYear()} Baby Boop · Made in the UK with love
          </Text>
          {(['/privacy', '/terms', '/redeem'] as const).map((h) => (
            <PressableScale key={h} onPress={() => router.push(h)} accessibilityRole="link">
              <Text variant="small" color={colors.ink} style={{ textDecorationLine: 'underline' }}>
                {h === '/privacy' ? 'Privacy' : h === '/terms' ? 'Terms' : 'Redeem a gift'}
              </Text>
            </PressableScale>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

function Block({
  kicker,
  title,
  italic,
  tint,
  pad,
  children,
  onLayout,
}: {
  kicker: string;
  title: string;
  italic: string;
  tint?: string;
  pad: number;
  children: React.ReactNode;
  onLayout: (e: { nativeEvent: { layout: { y: number } } }) => void;
}) {
  return (
    <View onLayout={onLayout} style={{ backgroundColor: tint ?? 'transparent', paddingVertical: 72 }}>
      <View style={{ paddingHorizontal: pad, gap: space.xxl, width: '100%', maxWidth: 1280, alignSelf: 'center' }}>
        <View style={{ gap: space.sm }}>
          <Text variant="caption" color={colors.accent}>
            {kicker}
          </Text>
          <Text style={styles.h2} accessibilityRole="header">
            {title} <Text style={[styles.h2, { fontFamily: fonts.displayItalic }]}>{italic}</Text>
          </Text>
        </View>
        {children}
      </View>
    </View>
  );
}

const Row = ({ wide, children }: { wide: boolean; children: React.ReactNode }) => (
  <View style={{ flexDirection: wide ? 'row' : 'column', gap: space.xl, alignItems: 'stretch' }}>{children}</View>
);

function Feature({ icon, title, body, n }: { icon: IconName; title: string; body: string; n?: number }) {
  return (
    <View style={{ flex: 1, gap: space.md }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
        <View style={styles.iconWrap}>
          <ThreadIcon name={icon} size={26} color={colors.ink} />
        </View>
        {n ? (
          <Text variant="caption" color={colors.inkFaint}>
            Step {n}
          </Text>
        ) : null}
      </View>
      <Text style={styles.cardTitle}>{title}</Text>
      <Text variant="body" color={colors.inkMuted} style={{ lineHeight: 23 }}>
        {body}
      </Text>
    </View>
  );
}

function PriceCard({ name, price, per, perks, cta, onPress, featured }: { name: string; price: string; per: string; perks: string[]; cta: string; onPress: () => void; featured?: boolean }) {
  return (
    <View style={[styles.card, { flex: 1 }, featured && styles.featured]}>
      {featured ? (
        <Text variant="caption" color={colors.accent}>
          Most families
        </Text>
      ) : null}
      <Text style={styles.cardTitle}>{name}</Text>
      <Text style={styles.price}>
        {price} <Text variant="body" color={colors.inkMuted}>{per}</Text>
      </Text>
      <View style={{ gap: 6, flex: 1 }}>
        {perks.map((p) => (
          <Text key={p} variant="body">
            ✓ {p}
          </Text>
        ))}
      </View>
      <Button label={cta} kind={featured ? 'primary' : 'secondary'} onPress={onPress} style={{ marginTop: space.md }} />
    </View>
  );
}

function Faq({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <PressableScale onPress={() => setOpen((o) => !o)} scaleTo={0.995} style={styles.faq} accessibilityRole="button" accessibilityState={{ expanded: open }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: space.md }}>
        <Text variant="bodyBold" style={{ flex: 1, fontSize: 17 }}>
          {q}
        </Text>
        <Text variant="bodyBold" color={colors.inkMuted}>
          {open ? '–' : '+'}
        </Text>
      </View>
      {open ? (
        <Animated.View entering={FadeIn.duration(200)}>
          <Text variant="body" color={colors.inkMuted} style={{ lineHeight: 23, marginTop: space.sm }}>
            {a}
          </Text>
        </Animated.View>
      ) : null}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  nav: { height: 84, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', width: '100%', maxWidth: 1280, alignSelf: 'center' },
  signIn: { paddingHorizontal: 18, height: 40, justifyContent: 'center', borderRadius: radii.pill, backgroundColor: colors.surfaceSoft },
  hero: { flex: 1, alignItems: 'center', gap: 48, width: '100%', maxWidth: 1280, alignSelf: 'center', paddingVertical: space.xxl },
  h1: { fontFamily: fonts.display, fontSize: 72, lineHeight: 76, letterSpacing: -2, color: colors.ink },
  h1Small: { fontSize: 44, lineHeight: 48, letterSpacing: -1.2 },
  h2: { fontFamily: fonts.display, fontSize: 38, lineHeight: 44, letterSpacing: -0.8, color: colors.ink },
  iconWrap: { width: 52, height: 52, borderRadius: 26, backgroundColor: colors.surfaceSoft, alignItems: 'center', justifyContent: 'center' },
  card: { backgroundColor: colors.surface, borderRadius: radii.xl, padding: space.xl, gap: space.sm, borderWidth: 1, borderColor: colors.hairline, ...shadow },
  featured: { borderWidth: 2, borderColor: colors.ink },
  cardTitle: { fontFamily: fonts.display, fontSize: 22, lineHeight: 27, color: colors.ink },
  price: { fontFamily: fonts.display, fontSize: 32, color: colors.ink },
  chip: { backgroundColor: colors.surface, borderRadius: radii.lg, padding: space.xl, gap: space.md, alignItems: 'center' },
  faq: { borderRadius: radii.lg, backgroundColor: colors.surfaceSoft, padding: space.xl },
  cta: { marginVertical: 72, padding: 48, borderRadius: radii.xl, backgroundColor: colors.surfaceTint, alignItems: 'center', gap: space.md, maxWidth: 1152, alignSelf: 'center', width: '100%' } as object,
  footer: { justifyContent: 'space-between', alignItems: 'center', gap: space.md, paddingVertical: space.xl, borderTopWidth: 1, borderColor: colors.hairline, width: '100%', maxWidth: 1280, alignSelf: 'center' },
});

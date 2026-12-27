import { useRef, type ReactNode } from 'react';
import { Animated, Platform, Pressable, StyleSheet, Text, View, type StyleProp, type TextProps, type TextStyle, type ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { sfx } from '../lib/sfx';

export const C = {
  bg: '#F5E8D6', tile: '#E8D5BB', card: '#FFFBF5', ink: '#2B1610', soft: '#6F5243',
  main: '#7A4526', mainD: '#4F2912', caramel: '#B3641F', caramelD: '#7E420F', red: '#C4452D', redD: '#93301C', gold: '#FFC02E', goldD: '#C98A00',
  green: '#5B7F3B', greenD: '#3D5A24', greenBg: '#E3EDCF', redBg: '#FBDDD2', line: '#DBC2A2', off: '#DCCFBF', offInk: '#7A6557',
};

export function T({ s = 16, b, c = C.ink, center, style, ...p }: TextProps & { s?: number; b?: boolean; c?: string; center?: boolean }) {
  const base: TextStyle = { fontFamily: b ? 'Baloo2_800ExtraBold' : 'Baloo2_500Medium', fontSize: s, lineHeight: Math.round(s * 1.3), color: c, textAlign: center ? 'center' : undefined };
  return <Text {...p} style={[base, style]} />;
}

/**
 * For controls that must react the moment they're touched. By default a press waits about 50 ms,
 * and a quick tap can end before onPressIn fires. The web style stops a wobbly finger from scrolling mid-pour.
 */
export const INSTANT = Platform.OS === 'web' ? { delayPressIn: 0 } : { unstable_pressDelay: 0 };
export const NO_SCROLL = (Platform.OS === 'web' ? { touchAction: 'none' } : null) as ViewStyle | null;

/** Chunky button that sinks when pressed. */
export function Btn({ label, onPress, color = C.main, dark = C.mainD, ink = '#fff', disabled, onPressIn, onPressOut, style, icon, small }: {
  label: string; onPress?: () => void; color?: string; dark?: string; ink?: string; disabled?: boolean;
  onPressIn?: () => void; onPressOut?: () => void; style?: StyleProp<ViewStyle>; icon?: ReactNode; small?: boolean;
}) {
  const hold = !!onPressIn;
  return (
    <Pressable
      accessibilityRole="button" accessibilityLabel={label} disabled={disabled}
      onPress={onPress && (() => { if (!hold) sfx.tap(); onPress(); })}
      onPressIn={onPressIn} onPressOut={onPressOut} {...(hold && INSTANT)}
      style={({ pressed }) => [
        k.btn, small && k.small,
        { backgroundColor: disabled ? C.off : color, borderBottomColor: disabled ? '#BFAE9B' : dark },
        pressed && !disabled && k.down, hold && NO_SCROLL, style,
      ]}>
      {icon}
      <T b s={small ? 15 : 19} c={disabled ? C.offInk : ink} center style={{ flexShrink: 1 }}>{label}</T>
    </Pressable>
  );
}

export const Card = ({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) => <View style={[k.card, style]}>{children}</View>;

export const Bar = ({ p, color = C.green, h = 14 }: { p: number; color?: string; h?: number }) => (
  <View style={{ height: h, borderRadius: h, backgroundColor: C.tile, overflow: 'hidden' }}>
    <View style={{ width: `${Math.max(0, Math.min(1, p)) * 100}%`, height: '100%', borderRadius: h, backgroundColor: color }} />
  </View>
);

export const Star = ({ on, size = 22 }: { on: boolean; size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path d="M12 2.2l2.9 6.2 6.8.8-5 4.6 1.3 6.7-6-3.3-6 3.3 1.3-6.7-5-4.6 6.8-.8z" fill={on ? C.gold : C.off} stroke={on ? C.goldD : '#BFAE9B'} strokeWidth={1.4} strokeLinejoin="round" />
  </Svg>
);
export const Stars = ({ n, size }: { n: number; size?: number }) => (
  <View style={{ flexDirection: 'row' }} accessibilityLabel={`${n}/3`}>{[1, 2, 3].map((i) => <Star key={i} on={n >= i} size={size} />)}</View>
);

const PATHS = {
  flame: 'M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-2.4 1.2-4 2.4-5 .2 1.6.9 2.4 1.8 2.6C9.800 8 10.500 4.500 12 2z',
  bolt: 'M13 2L4 14h6l-1 8 9-12h-6z',
  lock: 'M7 10V7.500a5 5 0 0 1 10 0V10h1.500v11h-13V10zm2.500 0h5V7.500a2.500 2.500 0 0 0-5 0z',
  check: 'M4 12.500l2.500-2.500 3.500 3.500 7.500-8L20 8 10 18.500z',
  close: 'M5.500 3.500L12 10l6.500-6.500 2 2L14 12l6.500 6.500-2 2L12 14l-6.500 6.500-2-2L10 12 3.500 5.500z',
  map: 'M12 2a7 7 0 0 1 7 7c0 5-7 13-7 13S5 14 5 9a7 7 0 0 1 7-7zm0 4.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5z',
  bell: 'M11 3h2v2.100A8 8 0 0 1 20 13v3H4v-3a8 8 0 0 1 7-7.900zM3 18h18v3H3z',
  book: 'M4 3h7v17H4zm9 0h7v17h-7z',
  me: 'M12 3a4.500 4.500 0 1 1 0 9 4.500 4.500 0 0 1 0-9zM3.500 21c0-4.500 3.500-7 8.500-7s8.500 2.500 8.500 7z',
};
export const Icon = ({ n, size = 22, c = C.ink }: { n: keyof typeof PATHS; size?: number; c?: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24"><Path d={PATHS[n]} fill={c} fillRule="evenodd" /></Svg>
);

export const IconBtn = ({ n, label, onPress }: { n: keyof typeof PATHS; label: string; onPress: () => void }) => (
  <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} hitSlop={6} style={k.iconBtn}><Icon n={n} c={C.soft} /></Pressable>
);

/** Returns a sideways offset and a function that shakes it. */
export function useShake() {
  const x = useRef(new Animated.Value(0)).current;
  const shake = () => Animated.sequence([8, -8, 5, -5, 0].map((v) => Animated.timing(x, { toValue: v, duration: 50, useNativeDriver: false }))).start();
  return [x, shake] as const;
}

const k = StyleSheet.create({
  btn: { minHeight: 58, borderRadius: 18, borderBottomWidth: 5, paddingHorizontal: 18, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center' },
  small: { minHeight: 46, borderRadius: 14, borderBottomWidth: 4, paddingHorizontal: 12 },
  down: { borderBottomWidth: 0, marginTop: 5 },
  card: { backgroundColor: C.card, borderRadius: 22, padding: 16, borderBottomWidth: 4, borderColor: C.line },
  iconBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
});

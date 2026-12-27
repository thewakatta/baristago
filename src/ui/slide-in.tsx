import { useEffect, useRef, type ReactNode } from 'react';
import { Animated, Easing, View, type StyleProp, type ViewStyle } from 'react-native';
import { NO_SCROLL } from './kit';

/** Slides its content up into place, like the next video in a feed. Optionally listens for a swipe up. */
export function SlideIn({ children, style, onSwipeUp }: { children: ReactNode; style?: StyleProp<ViewStyle>; onSwipeUp?: () => void }) {
  const p = useRef(new Animated.Value(0)).current;
  const from = useRef<{ x: number; y: number } | null>(null);
  useEffect(() => {
    Animated.timing(p, { toValue: 1, duration: 280, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
  }, [p]);
  return (
    <Animated.View style={{ flexGrow: 1, opacity: p, transform: [{ translateY: p.interpolate({ inputRange: [0, 1], outputRange: [90, 0] }) }] }}>
      <View
        // The browser would otherwise claim the swipe for scrolling and cancel it.
        style={[style, onSwipeUp && NO_SCROLL]}
        onTouchStart={onSwipeUp && ((e) => { from.current = { x: e.nativeEvent.pageX, y: e.nativeEvent.pageY }; })}
        onTouchEnd={onSwipeUp && ((e) => {
          const a = from.current;
          from.current = null;
          if (!a) return;
          const up = a.y - e.nativeEvent.pageY;
          if (up > 60 && up > Math.abs(a.x - e.nativeEvent.pageX)) onSwipeUp();
        })}>
        {children}
      </View>
    </Animated.View>
  );
}

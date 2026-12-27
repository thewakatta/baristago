import { router, Slot, usePathname, type Href } from 'expo-router';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useGame } from '../../lib/store';
import { C, Icon, T } from '../../ui/kit';

const TABS = [
  { href: '/', icon: 'map', label: { en: 'Learn', tr: 'Öğren' } },
  { href: '/shift', icon: 'bell', label: { en: 'Friends', tr: 'Dostlar' } },
  { href: '/recipes', icon: 'book', label: { en: 'Recipes', tr: 'Tarifler' } },
  { href: '/me', icon: 'me', label: { en: 'Me', tr: 'Ben' } },
] as const;

export default function Tabs() {
  const { t } = useGame();
  const path = usePathname();
  const { bottom } = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={{ flex: 1 }}><Slot /></View>
      <View style={{ backgroundColor: '#fff', borderTopWidth: 3, borderColor: C.line, paddingBottom: bottom }}>
        <View role="tablist" style={{ flexDirection: 'row', width: '100%', maxWidth: 520, alignSelf: 'center' }}>
          {TABS.map((x) => {
            const on = path === x.href;
            return (
              <Pressable key={x.href} accessibilityRole="tab" aria-selected={on} accessibilityLabel={t(x.label)} onPress={() => router.replace(x.href as Href)} style={{ flex: 1, alignItems: 'center', paddingVertical: 8, minHeight: 60 }}>
                <View style={{ backgroundColor: on ? C.tile : 'transparent', borderRadius: 14, paddingHorizontal: 16, paddingVertical: 2 }}><Icon n={x.icon} c={on ? C.main : C.offInk} size={25} /></View>
                <T b s={13} c={on ? C.mainD : C.offInk}>{t(x.label)}</T>
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
}

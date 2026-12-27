import { usePathname } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useGame } from '../lib/store';
import { Btn, C } from './kit';

/** File names carry a content hash, so the list changes with every published change. */
const entry = (html: string) => [...html.matchAll(/<script src="([^"]+\.js)"/g)].map((m) => m[1]).join();

/** On the web, notices when a newer version has been published and offers to load it. */
export function UpdateBanner() {
  const { t } = useGame();
  const { top } = useSafeAreaInsets();
  const path = usePathname();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (Platform.OS !== 'web' || __DEV__) return;
    const mine = [...document.querySelectorAll('body script[src]')].map((x) => x.getAttribute('src')).filter((x) => x?.endsWith('.js')).join();
    const check = async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        const live = entry(await (await fetch('/', { cache: 'no-store' })).text());
        if (mine && live && live !== mine) setReady(true);
      } catch { /* offline: try again later */ }
    };
    const id = setInterval(check, 60_000);
    document.addEventListener('visibilitychange', check);
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', check); };
  }, []);

  // Never interrupt a lesson or a shift.
  if (!ready || path.startsWith('/lesson') || path === '/play') return null;
  return (
    <View style={{ position: 'absolute', top: top + 8, left: 16, right: 16, maxWidth: 488, marginHorizontal: 'auto' }}>
      <Btn small label={t({ en: 'New version ready. Tap to update', tr: 'Yeni sürüm hazır. Güncellemek için dokun' })} color={C.gold} dark={C.goldD} ink={C.ink} onPress={() => window.location.reload()} />
    </View>
  );
}

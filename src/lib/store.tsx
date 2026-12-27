import AsyncStorage from '@react-native-async-storage/async-storage';
import { getLocales } from 'expo-localization';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';
import { applyGains, dayKey, freshSave, rollDay, type Gain, type Goal, type Save } from './game';
import { setSoundOn } from './sfx';
import type { L, Lang } from './types';

const SAVE = 'baristago.save';
const LANG = 'baristago.lang';

type Ctx = {
  save: Save;
  lang: Lang;
  t: (l: L) => string;
  setLang: (l: Lang) => void;
  /** Record what happened in a lesson or shift. Returns the daily goals it completed. */
  finish: (gains: Gain[], patch?: (s: Save) => Partial<Save>) => Goal[];
  patch: (p: Partial<Save>) => void;
  reset: () => void;
};
const C = createContext<Ctx | null>(null);

export const useGame = () => {
  const c = useContext(C);
  if (!c) throw new Error('useGame outside GameProvider');
  return c;
};

export function GameProvider({ children }: { children: ReactNode }) {
  const [save, setSave] = useState<Save | null>(null);
  const [lang, setLangState] = useState<Lang>('en');
  const ref = useRef<Save | null>(null);

  const commit = useCallback((s: Save) => {
    ref.current = s;
    setSave(s);
    setSoundOn(s.sound);
    AsyncStorage.setItem(SAVE, JSON.stringify(s)).catch(() => {});
  }, []);

  useEffect(() => {
    (async () => {
      const today = dayKey();
      let s = freshSave(today);
      try {
        const raw = await AsyncStorage.getItem(SAVE);
        if (raw) s = { ...s, ...JSON.parse(raw) };
      } catch { /* a damaged or blocked save starts fresh */ }
      const l = await AsyncStorage.getItem(LANG).catch(() => null);
      setLangState(l === 'tr' || l === 'en' ? l : getLocales()[0]?.languageCode === 'tr' ? 'tr' : 'en');
      commit(rollDay(s, today));
    })();
  }, [commit]);

  // The app can sit open on the home screen overnight.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (st) => {
      const s = ref.current;
      if (st !== 'active' || !s) return;
      const n = rollDay(s, dayKey());
      if (n !== s) commit(n);
    });
    return () => sub.remove();
  }, [commit]);

  const value = useMemo<Ctx | null>(() => save && {
    save, lang,
    t: (l) => l[lang],
    setLang: (l) => { setLangState(l); AsyncStorage.setItem(LANG, l).catch(() => {}); },
    finish: (gains, patch) => {
      const today = dayKey();
      const r = applyGains(ref.current!, gains, today, true);
      commit({ ...r.save, ...patch?.(r.save) });
      return r.goals;
    },
    patch: (p) => commit({ ...ref.current!, ...p }),
    reset: () => commit(freshSave(dayKey())),
  }, [save, lang, commit]);

  return value && <C.Provider value={value}>{children}</C.Provider>;
}

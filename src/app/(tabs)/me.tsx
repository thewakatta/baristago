import { useState } from 'react';
import { Switch, View } from 'react-native';
import { LESSONS } from '../../lib/course';
import { rankOf } from '../../lib/game';
import { useGame } from '../../lib/store';
import { Btn, C, Card, T } from '../../ui/kit';
import { Page } from '../../ui/screen';

export default function Me() {
  const { save, t, lang, setLang, patch, reset } = useGame();
  const [sure, setSure] = useState(false);
  const stars = Object.values(save.stars).reduce((a, b) => a + b, 0);
  const stats: [string, string | number][] = [
    [t({ en: 'Stars', tr: 'Yıldız' }), `${stars}/${LESSONS.length * 3}`],
    [t({ en: 'Best streak', tr: 'En uzun seri' }), save.bestStreak],
    [t({ en: 'Coffees for friends', tr: 'Arkadaşlara yapılan kahve' }), save.served],
    [t({ en: 'Best coffee hour', tr: 'En iyi kahve saati' }), `${save.bestShift}%`],
  ];
  const toggle = (label: string, value: boolean, set: (v: boolean) => void, note?: string) => (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <View style={{ flex: 1 }}><T b s={17}>{label}</T>{note && <T s={14} c={C.soft}>{note}</T>}</View>
      <Switch accessibilityLabel={label} value={value} onValueChange={set} trackColor={{ true: C.green, false: C.off }} thumbColor="#fff" />
    </View>
  );
  return (
    <Page>
      <View style={{ gap: 14 }}>
        <View><T b s={30}>{t(rankOf(save.xp).name)}</T><T c={C.soft}>{save.xp} XP</T></View>
        <Card style={{ gap: 6 }}>{stats.map(([a, b]) => <View key={a} style={{ flexDirection: 'row' }}><T style={{ flex: 1 }}>{a}</T><T b>{b}</T></View>)}</Card>
        <Card style={{ gap: 14 }}>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            {(['tr', 'en'] as const).map((l) => <Btn key={l} small label={l === 'tr' ? 'Türkçe' : 'English'} onPress={() => setLang(l)} style={{ flex: 1 }} color={lang === l ? C.caramel : '#fff'} dark={lang === l ? C.caramelD : C.line} ink={lang === l ? '#fff' : C.ink} />)}
          </View>
          {toggle(t({ en: 'Sound', tr: 'Ses' }), save.sound, (sound) => patch({ sound }))}
          {toggle(t({ en: 'Unlock everything', tr: 'Her şeyi aç' }), save.unlockAll, (unlockAll) => patch({ unlockAll }), t({ en: 'For beta testing', tr: 'Beta testi için' }))}
        </Card>
        <Btn small color="#fff" dark={C.line} ink={C.redD} label={sure ? t({ en: 'Tap again to erase everything', tr: 'Her şeyi silmek için tekrar dokun' }) : t({ en: 'Reset progress', tr: 'İlerlemeyi sıfırla' })} onPress={() => { if (sure) reset(); setSure(!sure); }} />
        <T s={14} c={C.soft} center>{t({ en: 'Progress is saved on this phone only.', tr: 'İlerleme sadece bu telefonda saklanır.' })}</T>
      </View>
    </Page>
  );
}

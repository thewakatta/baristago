import type { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ALL_GOALS_XP, GOAL_XP, type Goal } from '../lib/game';
import { useGame } from '../lib/store';
import { C, Card, Icon, T } from './kit';

/** Phone-width column that fills the screen and scrolls when it has to. */
export function Page({ top, bottom, children }: { top?: ReactNode; bottom?: ReactNode; children: ReactNode }) {
  const i = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: C.bg, paddingTop: i.top }}>
      <View style={{ flex: 1, width: '100%', maxWidth: 520, alignSelf: 'center' }}>
        {top}
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1, padding: 16 }} showsVerticalScrollIndicator={false}>{children}</ScrollView>
        {bottom && <View style={{ padding: 16, paddingBottom: 16 + i.bottom }}>{bottom}</View>}
      </View>
    </View>
  );
}

export function GoalsDone({ goals }: { goals: Goal[] }) {
  const { t, save } = useGame();
  if (!goals.length) return null;
  return (
    <Card style={{ gap: 6 }}>
      <T b s={18}>{t({ en: 'Daily goals done', tr: 'Tamamlanan günlük hedefler' })}</T>
      {goals.map((g) => (
        <View key={g.id} style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
          <Icon n="check" c={C.green} /><T style={{ flex: 1 }}>{t(g.text)}</T><T b c={C.goldD}>+{GOAL_XP} XP</T>
        </View>
      ))}
      {save.day.paid.includes('all') && <T b c={C.green}>{t({ en: `All three! +${ALL_GOALS_XP} XP bonus`, tr: `Üçü de tamam! +${ALL_GOALS_XP} XP bonus` })}</T>}
    </Card>
  );
}

import { router } from 'expo-router';
import { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, StyleSheet, View } from 'react-native';
import { COURSE } from '../../lib/course';
import { ALL_GOALS_XP, GOAL_XP, goalsToday, isUnlocked, nextLesson, rankOf } from '../../lib/game';
import { sfx } from '../../lib/sfx';
import { useGame } from '../../lib/store';
import type { Chapter, Lesson } from '../../lib/types';
import { Bar, C, Card, Icon, Stars, T } from '../../ui/kit';
import { Page } from '../../ui/screen';

const SWAY = [0, 62, 0, -62, 0];

function Node({ lesson, chapter, i }: { lesson: Lesson; chapter: Chapter; i: number }) {
  const { save, t } = useGame();
  const open = isUnlocked(save, lesson.id);
  const stars = save.stars[lesson.id] ?? 0;
  const now = nextLesson(save)?.id === lesson.id && open;
  const y = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!now) return;
    const ease = { duration: 650, easing: Easing.inOut(Easing.quad), useNativeDriver: false };
    const a = Animated.loop(Animated.sequence([Animated.timing(y, { toValue: -6, ...ease }), Animated.timing(y, { toValue: 0, ...ease })]));
    a.start();
    return () => a.stop();
  }, [now, y]);
  return (
    <View style={{ alignItems: 'center', marginLeft: SWAY[i % 5] * 2, marginBottom: 14 }}>
      {now && (
        <Animated.View style={[s.tag, { transform: [{ translateY: y }] }]}><T b s={15} c={chapter.dark}>{t(save.xp ? { en: 'NEXT', tr: 'SIRADAKİ' } : { en: 'START', tr: 'BAŞLA' })}</T></Animated.View>
      )}
      <Pressable
        accessibilityRole="button" accessibilityLabel={t(lesson.title)} disabled={!open}
        onPress={() => { sfx.tap(); router.push({ pathname: '/lesson/[id]', params: { id: lesson.id } }); }}
        style={({ pressed }) => [s.node, { backgroundColor: open ? chapter.color : C.off, borderBottomColor: open ? chapter.dark : '#BFAE9B' }, pressed && { borderBottomWidth: 2, marginTop: 6 }]}>
        {!open ? <Icon n="lock" size={30} c={C.offInk} /> : stars ? <Icon n="check" size={36} c="#fff" /> : <T b s={30} c="#fff">{i + 1}</T>}
      </Pressable>
      <T b s={16} c={open ? C.ink : C.offInk} center>{t(lesson.title)}</T>
      {stars > 0 && <Stars n={stars} size={19} />}
    </View>
  );
}

export default function Learn() {
  const { save, t, lang, setLang } = useGame();
  const rank = rankOf(save.xp);
  const goals = goalsToday(save);
  return (
    <Page top={
      <View style={s.top}>
        <View style={s.stat} accessibilityLabel={t({ en: `${save.streak} day streak`, tr: `${save.streak} günlük seri` })}><Icon n="flame" c={save.streak ? C.red : C.offInk} /><T b s={19}>{save.streak}</T></View>
        <View style={s.stat}><Icon n="bolt" c={C.goldD} /><T b s={19}>{save.xp} XP</T></View>
        <View style={{ flex: 1 }} />
        <View style={s.lang}>
          {(['tr', 'en'] as const).map((l) => (
            <Pressable key={l} accessibilityRole="button" accessibilityLabel={l === 'tr' ? 'Türkçe' : 'English'} aria-selected={lang === l} onPress={() => setLang(l)} style={[s.langBtn, lang === l && { backgroundColor: C.caramel }]}><T b s={15} c={lang === l ? '#fff' : C.soft}>{l.toUpperCase()}</T></Pressable>
          ))}
        </View>
      </View>
    }>
      <Card style={{ gap: 10 }}>
        <View style={s.row}><T b s={22} style={{ flex: 1 }}>{t(rank.name)}</T>{rank.next && <T s={14} c={C.soft}>{t({ en: `${rank.next.xp - save.xp} XP to ${rank.next.name.en}`, tr: `${rank.next.name.tr}: ${rank.next.xp - save.xp} XP kaldı` })}</T>}</View>
        <Bar p={rank.p} color={C.gold} />
        <View style={[s.row, { marginTop: 6 }]}><T b s={18} style={{ flex: 1 }}>{t({ en: 'Today', tr: 'Bugün' })}</T><T s={14} c={C.soft}>{t({ en: `All three: +${ALL_GOALS_XP} XP`, tr: `Üçü birden: +${ALL_GOALS_XP} XP` })}</T></View>
        {goals.map((g) => {
          const n = Math.min(g.n, save.day.counts[g.kind] ?? 0);
          const done = save.day.paid.includes(g.id);
          return (
            <View key={g.id} style={s.row}>
              <View style={[s.tick, done && { backgroundColor: C.green, borderColor: C.green }]}>{done && <Icon n="check" size={16} c="#fff" />}</View>
              <View style={{ flex: 1, gap: 3 }}>
                <View style={s.row}><T s={16} style={{ flex: 1 }}>{t(g.text)}</T><T b s={14} c={done ? C.green : C.soft}>{done ? `+${GOAL_XP} XP` : `${n}/${g.n}`}</T></View>
                <Bar p={n / g.n} h={8} />
              </View>
            </View>
          );
        })}
      </Card>
      {COURSE.map((c) => (
        <View key={c.id}>
          <View style={[s.chapter, { backgroundColor: c.color, borderBottomColor: c.dark }]}>
            <T b s={22} c="#fff" style={{ flex: 1 }}>{t(c.title)}</T>
            <T b s={16} c="#fff">{c.lessons.filter((l) => save.stars[l.id]).length}/{c.lessons.length}</T>
          </View>
          {c.lessons.map((l, i) => <Node key={l.id} lesson={l} chapter={c} i={i} />)}
        </View>
      ))}
    </Page>
  );
}

const s = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 16, paddingVertical: 8 },
  stat: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  lang: { flexDirection: 'row', backgroundColor: '#fff', borderRadius: 14, padding: 3 },
  langBtn: { minWidth: 46, height: 38, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  tick: { width: 26, height: 26, borderRadius: 9, borderWidth: 3, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  chapter: { flexDirection: 'row', alignItems: 'center', borderRadius: 20, borderBottomWidth: 5, paddingVertical: 12, paddingHorizontal: 18, marginTop: 22, marginBottom: 20 },
  node: { width: 84, height: 80, borderRadius: 40, borderBottomWidth: 8, alignItems: 'center', justifyContent: 'center' },
  tag: { backgroundColor: '#fff', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 3, marginBottom: 6, borderWidth: 2, borderColor: C.line },
});

import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { View } from 'react-native';
import { SlideIn } from '../../ui/slide-in';
import { findLesson, type LESSONS } from '../../lib/course';
import { isUnlocked, starsFor, type Gain, type Goal } from '../../lib/game';
import { sfx } from '../../lib/sfx';
import { useGame } from '../../lib/store';
import type { Result, Step } from '../../lib/types';
import { ArtView } from '../../ui/art';
import { Bar, Btn, C, IconBtn, Stars, T } from '../../ui/kit';
import { GoalsDone, Page } from '../../ui/screen';
import { StepView, useArtSize } from '../../ui/steps';

const leave = () => router.replace('/');

export default function LessonRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { save } = useGame();
  const lesson = findLesson(id);
  if (!lesson || !isUnlocked(save, id)) return <Redirect href="/" />;
  return <Player key={id} lesson={lesson} />;
}

/** What a perfect step adds towards the daily goals. */
const gainOf = (s: Step): Gain[] => {
  if (s.k === 'quiz') return [{ kind: 'quiz', n: 1 }];
  if (s.k === 'gauge' && s.tool === 'shot') return [{ kind: 'shot', n: 1 }];
  return [];
};

function Player({ lesson }: { lesson: (typeof LESSONS)[number] }) {
  const { t, save, finish } = useGame();
  const [i, setI] = useState(0);
  const [tries, setTries] = useState(0);
  const [res, setRes] = useState<Result | null>(null);
  const [end, setEnd] = useState<{ stars: number; xp: number; goals: Goal[] } | null>(null);
  const scores = useRef<number[]>([]);
  const gains = useRef<Gain[]>([]);
  const step = lesson.steps[i];
  const artSize = useArtSize(270, 400);

  const onDone = useCallback((r: Result) => { if (r.score >= 0.99) sfx.good(); else sfx.bad(); setRes(r); }, []);

  const next = () => {
    if (step.k !== 'info' && res) {
      // A second try still counts, but only a first try earns full marks.
      scores.current.push(tries ? Math.min(res.score, 0.7) : res.score);
      if (res.score >= 0.99) gains.current.push(...gainOf(step));
    }
    setRes(null);
    setTries(0);
    if (i + 1 < lesson.steps.length) { setI(i + 1); return; }
    const a = scores.current;
    const stars = starsFor(a.reduce((x, y) => x + y, 0) / a.length);
    const before = save.stars[lesson.id] ?? 0;
    const xp = (before ? 5 : 20) + Math.max(0, stars - before) * 5;
    const goals = finish(
      [...gains.current, { kind: 'lesson', n: 1 }, { kind: 'xp', n: xp }, ...(stars === 3 ? [{ kind: 'threeStar', n: 1 } as Gain] : [])],
      (s) => ({ stars: { ...s.stars, [lesson.id]: Math.max(before, stars) } }),
    );
    sfx.win();
    setEnd({ stars, xp, goals });
  };

  if (end) return (
    <Page bottom={<Btn label={t({ en: 'Continue', tr: 'Devam' })} color={C.green} dark={C.greenD} onPress={leave} />}>
      <View style={{ flexGrow: 1, justifyContent: 'center', gap: 16 }}>
        <View style={{ alignItems: 'center', gap: 8 }}>
          <Stars n={end.stars} size={72} />
          <T b s={32} center>{t(end.stars === 3 ? { en: 'Perfect service!', tr: 'Kusursuz servis!' } : end.stars === 2 ? { en: 'Nicely done!', tr: 'Eline sağlık!' } : { en: 'Lesson finished', tr: 'Ders bitti' })}</T>
          <T s={18} c={C.soft} center>{t(lesson.title)}</T>
          <T b s={26} c={C.goldD}>+{end.xp} XP</T>
          {end.stars < 3 && <T c={C.soft} center>{t({ en: 'Play it again any time to get all three stars.', tr: 'Üç yıldız için istediğin zaman tekrar oyna.' })}</T>}
        </View>
        <GoalsDone goals={end.goals} />
      </View>
    </Page>
  );

  const canRetry = !!res && res.score < 0.99 && tries < 2 && (step.k === 'gauge' || step.k === 'build');
  const good = !!res && res.score >= 0.99;
  const close = !!res && !good && res.score >= 0.5;
  return (
    <Page
      top={
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingRight: 20, paddingLeft: 6, paddingTop: 6 }}>
          <IconBtn n="close" label={t({ en: 'Leave lesson', tr: 'Dersten çık' })} onPress={leave} />
          <View style={{ flex: 1 }}><Bar p={(i + (res ? 1 : 0)) / lesson.steps.length} color={lesson.chapter.color} /></View>
        </View>
      }
      bottom={
        step.k === 'info' ? <Btn label={t({ en: 'Got it', tr: 'Anladım' })} onPress={next} /> : res && (
          <View accessibilityLiveRegion="polite" style={{ gap: 12, margin: -16, padding: 16, borderTopLeftRadius: 24, borderTopRightRadius: 24, backgroundColor: good ? C.greenBg : close ? '#FFF0C7' : C.redBg }}>
            <View>
              <T b s={22} c={good ? C.greenD : close ? '#7A5300' : C.redD}>{t(good ? { en: 'Perfect!', tr: 'Kusursuz!' } : close ? { en: 'Close', tr: 'Az kaldı' } : { en: 'Not quite', tr: 'Olmadı' })}</T>
              <T s={17}>{t(res.msg)}</T>
            </View>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              {canRetry && <Btn label={t({ en: 'Try again', tr: 'Tekrar dene' })} color="#fff" dark={C.line} ink={C.ink} style={{ flex: 1 }} onPress={() => { setTries(tries + 1); setRes(null); }} />}
              <Btn label={t({ en: 'Continue', tr: 'Devam' })} color={C.green} dark={C.greenD} style={{ flex: 1 }} onPress={next} />
            </View>
          </View>
        )
      }>
      {step.k === 'info' ? (
        <SlideIn key={i} onSwipeUp={next} style={{ flexGrow: 1, justifyContent: 'center', alignItems: 'center', gap: 14 }}>
          <ArtView art={step.art} size={artSize} />
          <T b s={28} center>{t(step.title)}</T>
          <T s={19} c={C.soft} center>{t(step.body)}</T>
          <T b s={15} c={C.offInk} center style={{ marginTop: 10 }}>{t({ en: 'Swipe up to go on', tr: 'Devam etmek için yukarı kaydır' })}</T>
        </SlideIn>
      ) : <SlideIn key={`${i}-${tries}`} style={{ flexGrow: 1 }}><StepView step={step} onDone={onDone} /></SlideIn>}
    </Page>
  );
}

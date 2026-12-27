import { Redirect, router } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import { DRINKS } from '../lib/drinks';
import { knownDrinks, shiftOpen, type Gain, type Goal } from '../lib/game';
import { sfx } from '../lib/sfx';
import { useGame } from '../lib/store';
import type { DrinkId, L, Result, Tool } from '../lib/types';
import { Customer } from '../ui/art';
import { Bar, Btn, C, Card, IconBtn, T } from '../ui/kit';
import { GoalsDone, Page } from '../ui/screen';
import { Build, Gauge } from '../ui/steps';

const GUESTS = 4;
type Guest = { drink: DrinkId; seed: number; line: number };
type Served = { score: number; left: boolean };

const LINES: ((d: L) => L)[] = [
  (d) => ({ en: `Hi! One ${d.en}, please.`, tr: `Merhaba! Bir ${d.tr} lütfen.` }),
  (d) => ({ en: `${d.en} for me, I’m a bit late.`, tr: `Bana ${d.tr}, biraz acelem var.` }),
  (d) => ({ en: `Do you make a good ${d.en}?`, tr: `Burada iyi ${d.tr} yapılıyor mu?` }),
  (d) => ({ en: `The usual! ${d.en}.`, tr: `Her zamankinden! ${d.tr}.` }),
];

/** Four guests who never order the same drink twice in a row, if there is a choice. */
function lineUp(menu: DrinkId[]): Guest[] {
  const out: Guest[] = [];
  const seed = Math.floor(Math.random() * 100);
  for (let i = 0; i < GUESTS; i++) {
    const pool = menu.length > 1 ? menu.filter((d) => d !== out[i - 1]?.drink) : menu;
    out.push({ drink: pool[Math.floor(Math.random() * pool.length)], seed: seed + i * 3, line: (seed + i) % LINES.length });
  }
  return out;
}

type Task = { tool: Tool } | { build: true };
const tasksFor = (id: DrinkId): Task[] => {
  const d = DRINKS[id];
  return [...d.prep.map((tool) => ({ tool })), ...(d.recipe.length > 1 ? [{ build: true as const }] : [])];
};
/** Seconds of patience: enough to do each step calmly, not enough to dawdle. */
const patienceFor = (id: DrinkId) => 12 + tasksFor(id).length * 12;

export default function PlayRoute() {
  const { save } = useGame();
  return shiftOpen(save) ? <Shift /> : <Redirect href="/shift" />;
}

function Shift() {
  const { t, save, finish } = useGame();
  const [guests] = useState(() => lineUp(knownDrinks(save)));
  const [g, setG] = useState(0);
  const [phase, setPhase] = useState<'order' | 'work' | 'reply'>('order');
  const [task, setTask] = useState(0);
  const [note, setNote] = useState<Result | null>(null);
  const [left, setLeft] = useState(1);
  const [end, setEnd] = useState<{ pct: number; xp: number; goals: Goal[] } | null>(null);
  const scores = useRef<number[]>([]);
  const served = useRef<Served[]>([]);
  const gains = useRef<Gain[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const guest = guests[g];
  const tasks = tasksFor(guest.drink);

  useEffect(() => { if (phase === 'order') sfx.bell(); }, [phase, g]);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  // Patience only runs while you are working, and pauses while feedback is showing.
  useEffect(() => {
    if (phase !== 'work' || note) return;
    const id = setInterval(() => setLeft((x) => Math.max(0, x - 0.2 / patienceFor(guest.drink))), 200);
    return () => clearInterval(id);
  }, [phase, note, guest]);
  useEffect(() => {
    if (left > 0 || phase !== 'work') return;
    sfx.bad();
    served.current.push({ score: 0, left: true });
    setPhase('reply');
  }, [left, phase]);

  const onDone = useCallback((r: Result) => {
    if (r.score >= 0.99) sfx.good(); else sfx.bad();
    scores.current.push(r.score);
    const now = tasks[task];
    if (r.score >= 0.99 && 'tool' in now && now.tool === 'shot') gains.current.push({ kind: 'shot', n: 1 });
    setNote(r);
    timer.current = setTimeout(() => {
      setNote(null);
      if (task + 1 < tasks.length) { setTask(task + 1); return; }
      const a = scores.current;
      const score = (a.reduce((x, y) => x + y, 0) / a.length) * 0.85 + Math.min(1, left * 2) * 0.15;
      served.current.push({ score, left: false });
      gains.current.push({ kind: 'serve', n: 1 });
      if (score >= 0.85) { gains.current.push({ kind: 'happy', n: 1 }); sfx.win(); }
      setPhase('reply');
    }, r.score >= 0.99 ? 900 : 1900);
  }, [task, tasks, left]);

  const nextGuest = () => {
    if (g + 1 < guests.length) {
      scores.current = [];
      setG(g + 1); setTask(0); setLeft(1); setPhase('order');
      return;
    }
    const all = served.current;
    const pct = Math.round((all.reduce((a, s) => a + s.score, 0) / all.length) * 100);
    const xp = 10 + Math.round(pct * 0.3);
    const count = all.filter((s) => !s.left).length;
    const goals = finish([...gains.current, { kind: 'shift', n: 1 }, { kind: 'xp', n: xp }], (s) => ({ served: s.served + count, bestShift: Math.max(s.bestShift, pct) }));
    sfx.win();
    setEnd({ pct, xp, goals });
  };

  if (end) return (
    <Page bottom={<Btn label={t({ en: 'Close the café', tr: 'Kafeyi kapat' })} color={C.green} dark={C.greenD} onPress={() => router.replace('/shift')} />}>
      <View style={{ flexGrow: 1, justifyContent: 'center', gap: 16 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'center' }}>{guests.map((x, i) => <View key={i} style={{ marginHorizontal: -8 }}><Customer seed={x.seed} mood={served.current[i].score} size={96} /></View>)}</View>
        <T b s={32} center>{t({ en: 'Shift over', tr: 'Vardiya bitti' })}</T>
        <T b s={60} center c={end.pct >= 80 ? C.green : end.pct >= 50 ? C.goldD : C.red}>{end.pct}%</T>
        <T s={18} c={C.soft} center>{t({ en: 'customer happiness', tr: 'müşteri memnuniyeti' })}</T>
        <T b s={24} c={C.goldD} center>+{end.xp} XP</T>
        <GoalsDone goals={end.goals} />
      </View>
    </Page>
  );

  const drink = DRINKS[guest.drink].name;
  const top = (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingRight: 20, paddingLeft: 6, paddingTop: 6 }}>
      <IconBtn n="close" label={t({ en: 'Leave shift', tr: 'Vardiyadan çık' })} onPress={() => router.replace('/shift')} />
      <View style={{ flex: 1 }}><Bar p={left} color={left > 0.5 ? C.green : left > 0.25 ? C.gold : C.red} /></View>
      <T b>{g + 1}/{guests.length}</T>
    </View>
  );

  if (phase !== 'work') {
    const last = served.current[g];
    const happy = phase === 'reply' && last.score >= 0.85;
    const says: L = phase === 'order' ? LINES[guest.line](drink)
      : last.left ? { en: 'I can’t wait any longer. Bye!', tr: 'Daha fazla bekleyemem. Hoşça kal!' }
        : happy ? { en: 'Wow, that’s delicious!', tr: 'Harika olmuş, ellerine sağlık!' }
          : last.score >= 0.55 ? { en: 'Not bad, thanks.', tr: 'Fena değil, teşekkürler.' }
            : { en: 'Hmm. This isn’t what I ordered.', tr: 'Hmm. Ben bunu istememiştim.' };
    return (
      <Page top={top} bottom={phase === 'order'
        ? <Btn label={t({ en: 'Take the order', tr: 'Siparişi al' })} onPress={() => setPhase('work')} />
        : <Btn label={t(g + 1 < guests.length ? { en: 'Next customer', tr: 'Sıradaki müşteri' } : { en: 'Finish shift', tr: 'Vardiyayı bitir' })} color={C.green} dark={C.greenD} onPress={nextGuest} />}>
        <View style={{ flexGrow: 1, justifyContent: 'center', alignItems: 'center', gap: 6 }}>
          <Card style={{ paddingHorizontal: 22 }}><T b s={23} center>{t(says)}</T></Card>
          <View style={{ width: 22, height: 22, backgroundColor: '#fff', transform: [{ rotate: '45deg' }], marginTop: -18 }} />
          <Customer seed={guest.seed} mood={phase === 'order' ? 0.75 : last.score} size={240} />
          <View style={{ height: 22, alignSelf: 'stretch', marginTop: -8, borderRadius: 8, backgroundColor: '#8A4B2A' }} />
        </View>
      </Page>
    );
  }

  const now = tasks[task];
  return (
    <Page top={top}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 6 }}>
        <Customer seed={guest.seed} mood={left} size={62} />
        <View style={{ flex: 1 }}><T b s={18}>{t(drink)}</T><T s={14} c={C.soft}>{t({ en: `Step ${task + 1} of ${tasks.length}`, tr: `Adım ${task + 1}/${tasks.length}` })}</T></View>
      </View>
      {'tool' in now
        ? <Gauge key={`${g}-${task}`} compact blind tool={now.tool} onDone={onDone} />
        : <Build key={`${g}-${task}`} compact blind drink={guest.drink} onDone={onDone} />}
      {note && (
        <View accessibilityLiveRegion="polite" style={{ position: 'absolute', left: 16, right: 16, bottom: 16, borderRadius: 18, padding: 16, backgroundColor: note.score >= 0.99 ? C.greenBg : note.score >= 0.5 ? '#FFF0C7' : C.redBg, borderWidth: 3, borderColor: note.score >= 0.99 ? C.green : note.score >= 0.5 ? C.gold : C.red }}>
          <T b s={18} center>{t(note.msg)}</T>
        </View>
      )}
    </Page>
  );
}

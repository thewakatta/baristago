import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { DRINKS, INGREDIENTS, scoreBuild, type Layer } from '../lib/drinks';
import { sfx } from '../lib/sfx';
import { useGame } from '../lib/store';
import { scoreGauge, TOOLS } from '../lib/tools';
import type { DrinkId, Ingredient, L, Result, Step, Tool } from '../lib/types';
import { Cup, drinkLayers, Scene } from './art';
import { Btn, C, INSTANT, NO_SCROLL, T, useShake } from './kit';

type Done = (r: Result) => void;

/** Calls step(seconds) every frame while running. */
function useTicker(running: boolean, step: (dt: number) => void) {
  const f = useRef(step);
  useEffect(() => { f.current = step; });
  useEffect(() => {
    if (!running) return;
    let last = performance.now();
    let id = requestAnimationFrame(function loop(now) {
      // Cap the gap so a dropped frame or a hidden tab doesn't jump the gauge.
      f.current(Math.min(0.05, Math.max(0, (now - last) / 1000)));
      last = now;
      id = requestAnimationFrame(loop);
    });
    return () => cancelAnimationFrame(id);
  }, [running]);
}

/** Art shrinks on short phones so the buttons stay on screen. */
export const useArtSize = (max: number, rest: number) => Math.max(110, Math.min(max, useWindowDimensions().height - rest));

export function Gauge({ tool, blind, onDone, compact }: { tool: Tool; blind?: boolean; onDone: Done; compact?: boolean }) {
  const { t } = useGame();
  const spec = TOOLS[tool];
  const [v, setV] = useState(spec.start);
  const [run, setRun] = useState(false);
  const [over, setOver] = useState(false);
  const size = useArtSize(compact ? 190 : 280, 385);
  const val = useRef(spec.start);
  const ended = useRef(false);
  const later = useRef<ReturnType<typeof setTimeout> | null>(null);

  const end = useCallback(() => {
    if (ended.current) return;
    ended.current = true;
    setRun(false);
    setOver(true);
    // Wait for the finger to lift. Otherwise the same tap lands on the Continue button that appears under it.
    later.current = setTimeout(() => onDone(scoreGauge(tool, val.current)), 400);
  }, [onDone, tool]);
  useEffect(() => () => { if (later.current) clearTimeout(later.current); }, []);

  useTicker(run, (dt) => {
    val.current = Math.min(spec.max, val.current + spec.speed * dt);
    setV(val.current);
    if (val.current >= spec.max) end();
  });

  const begin = () => { if (!ended.current) { sfx.tap(); setRun(true); } };
  // A quick accidental tap shouldn't count as an attempt.
  const release = () => {
    if (!run) return;
    if (val.current - spec.start < spec.max * 0.05) { setRun(false); return; }
    end();
  };
  const pct = (n: number) => `${((n - spec.start) / (spec.max - spec.start)) * 100}%` as const;

  return (
    <View style={st.fill}>
      <T b s={compact ? 22 : 26} center>{t(spec.title)}</T>
      {!compact && <T s={16} c={C.soft} center>{blind ? t({ en: 'No green zone this time. You know this one.', tr: 'Bu sefer yeşil bölge yok. Bunu biliyorsun.' }) : t(spec.hint)}</T>}
      <View style={st.stage}><Scene tool={tool} p={v / (tool === 'cezve' ? 100 : spec.max)} active={run} size={size} /></View>
      <T b s={40} center accessibilityLiveRegion="polite">{tool === 'tamp' || tool === 'grind' ? v.toFixed(1) : Math.round(v)} {spec.unit}</T>
      <View style={st.track}>
        {!blind && <View style={[st.zone, { left: pct(spec.lo), width: `${((spec.hi - spec.lo) / (spec.max - spec.start)) * 100}%` }]} />}
        <View style={[st.needle, { left: pct(v) }]} />
      </View>
      {spec.mode === 'hold'
        ? <Btn label={t(spec.go)} onPressIn={begin} onPressOut={release} disabled={over} color={C.caramel} dark={C.caramelD} style={st.big} />
        : run
          ? <Btn label={t({ en: 'Stop!', tr: 'Dur!' })} onPressIn={end} style={st.big} />
          : <Btn label={t(spec.go)} onPress={begin} disabled={over} color={C.caramel} dark={C.caramelD} style={st.big} />}
    </View>
  );
}

const ORDER: Ingredient[] = ['espresso', 'water', 'milk', 'foam'];
const SHOT_ML = 40;

export function Build({ drink, blind, onDone, compact }: { drink: DrinkId; blind?: boolean; onDone: Done; compact?: boolean }) {
  const { t } = useGame();
  const d = DRINKS[drink];
  const [layers, setLayers] = useState<Layer[]>([]);
  const [pour, setPour] = useState<Ingredient | null>(null);
  const [sent, setSent] = useState(false);
  const size = useArtSize(compact ? 180 : 240, 450);
  const total = layers.reduce((a, l) => a + l.ml, 0);

  const add = (ing: Ingredient, ml: number) => setLayers((ls) => {
    const room = d.cap - ls.reduce((a, l) => a + l.ml, 0);
    const n = Math.min(ml, room);
    if (n <= 0) return ls;
    const last = ls[ls.length - 1];
    return last?.ing === ing ? [...ls.slice(0, -1), { ing, ml: last.ml + n }] : [...ls, { ing, ml: n }];
  });
  // Slower pours for smaller cups, so every drink needs about the same care.
  useTicker(!!pour, (dt) => pour && add(pour, dt * (d.cap / 4)));

  return (
    <View style={st.fill}>
      <T b s={compact ? 22 : 26} center>{t({ en: `Build: ${d.name.en}`, tr: `Hazırla: ${d.name.tr}` })}</T>
      {!compact && <T s={16} c={C.soft} center>{blind ? t({ en: 'From memory. Hold an ingredient to pour.', tr: 'Ezberden. Dökmek için malzemeye basılı tut.' }) : t({ en: 'Hold an ingredient to pour. Fill to each dashed line, bottom to top.', tr: 'Dökmek için malzemeye basılı tut. Kesik çizgilere kadar, alttan üste doldur.' })}</T>}
      <View style={st.stage}><Cup layers={layers} cap={d.cap} guide={blind ? undefined : drinkLayers(drink)} size={size} /></View>
      {!blind && (
        <View style={st.legend}>
          {d.recipe.map(([ing, ml], i) => <T key={ing} b s={14} c={C.soft}>{i + 1}. {t(INGREDIENTS[ing].name)} {ml} ml</T>)}
        </View>
      )}
      <View style={st.grid}>
        {ORDER.map((ing) => {
          const g = INGREDIENTS[ing];
          const shot = ing === 'espresso';
          return (
            <Pressable
              key={ing} {...INSTANT} accessibilityRole="button" accessibilityLabel={t(g.name)} disabled={sent}
              onPressIn={() => { sfx.tap(); if (shot) add(ing, SHOT_ML); else setPour(ing); }}
              onPressOut={() => setPour(null)}
              style={({ pressed }) => [st.ing, NO_SCROLL, { backgroundColor: g.color }, pressed && st.ingDown]}>
              <T b s={17} c={g.ink}>{t(g.name)}</T>
              <T s={13} c={g.ink}>{shot ? t({ en: 'tap, 1 shot', tr: 'dokun, 1 shot' }) : t({ en: 'hold', tr: 'basılı tut' })}</T>
            </Pressable>
          );
        })}
      </View>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Btn label={t({ en: 'Empty', tr: 'Boşalt' })} color="#fff" dark={C.line} ink={C.ink} disabled={!total || sent} onPress={() => setLayers([])} style={{ flex: 1 }} />
        <Btn label={t({ en: 'Serve', tr: 'Servis et' })} disabled={!total || sent} color={C.green} dark={C.greenD} style={{ flex: 2 }}
          onPress={() => { setPour(null); setSent(true); onDone(scoreBuild(drink, layers)); }} />
      </View>
    </View>
  );
}

function Quiz({ step, onDone }: { step: Extract<Step, { k: 'quiz' }>; onDone: Done }) {
  const { t } = useGame();
  const [pick, setPick] = useState<number | null>(null);
  return (
    <View style={[st.fill, { justifyContent: 'center', gap: 12 }]}>
      <T b s={25} center style={{ marginBottom: 12 }}>{t(step.q)}</T>
      {step.options.map((o, i) => {
        const right = pick !== null && i === step.answer, wrong = pick === i && !right;
        return (
          <Pressable key={i} accessibilityRole="button" disabled={pick !== null}
            onPress={() => { setPick(i); onDone({ score: i === step.answer ? 1 : 0, msg: step.why }); }}
            style={[st.opt, right && { backgroundColor: C.greenBg, borderColor: C.green }, wrong && { backgroundColor: C.redBg, borderColor: C.red }]}>
            <T b s={18}>{t(o)}</T>
          </Pressable>
        );
      })}
    </View>
  );
}

const shuffled = (n: number) => {
  const a = Array.from({ length: n }, (_, i) => i);
  do for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  while (a.every((x, i) => x === i));
  return a;
};

function OrderItem({ label, place, onPress }: { label: string; place: number; onPress: () => boolean }) {
  const [x, shake] = useShake();
  const done = place >= 0;
  return (
    <Animated.View style={{ transform: [{ translateX: x }] }}>
      <Pressable accessibilityRole="button" disabled={done} onPress={() => { if (!onPress()) shake(); }}
        style={[st.opt, { flexDirection: 'row', gap: 12, alignItems: 'center' }, done && { backgroundColor: C.greenBg, borderColor: C.green }]}>
        <View style={[st.num, done && { backgroundColor: C.green }]}><T b s={16} c={done ? '#fff' : C.offInk}>{done ? place + 1 : '?'}</T></View>
        <T b s={17} style={{ flex: 1 }}>{label}</T>
      </Pressable>
    </Animated.View>
  );
}

function Order({ step, onDone }: { step: Extract<Step, { k: 'order' }>; onDone: Done }) {
  const { t } = useGame();
  const mix = useMemo(() => shuffled(step.items.length), [step]);
  const [n, setN] = useState(0);
  const slips = useRef(0);
  const good: L = { en: 'That’s the right order.', tr: 'Doğru sıra bu.' };
  const meh: L = { en: 'You got there. One more round will make it stick.', tr: 'Sonunda oldu. Bir tur daha yaparsan akılda kalır.' };
  return (
    <View style={[st.fill, { justifyContent: 'center', gap: 10 }]}>
      <T b s={25} center>{t(step.q)}</T>
      <T s={16} c={C.soft} center>{t({ en: 'Tap them in order.', tr: 'Sırasıyla dokun.' })}</T>
      {mix.map((i) => (
        <OrderItem key={i} label={t(step.items[i])} place={i < n ? i : -1} onPress={() => {
          if (i !== n) { slips.current++; sfx.bad(); return false; }
          setN(n + 1);
          if (n + 1 === step.items.length) onDone({ score: Math.max(0, 1 - slips.current * 0.25), msg: slips.current ? meh : good });
          else sfx.tap();
          return true;
        }} />
      ))}
    </View>
  );
}

export function StepView({ step, onDone }: { step: Exclude<Step, { k: 'info' }>; onDone: Done }) {
  switch (step.k) {
    case 'quiz': return <Quiz step={step} onDone={onDone} />;
    case 'order': return <Order step={step} onDone={onDone} />;
    case 'gauge': return <Gauge tool={step.tool} blind={step.blind} onDone={onDone} />;
    case 'build': return <Build drink={step.drink} blind={step.blind} onDone={onDone} />;
  }
}

const st = StyleSheet.create({
  fill: { flexGrow: 1, gap: 8 },
  stage: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', minHeight: 110 },
  track: { height: 30, borderRadius: 15, backgroundColor: '#fff', marginVertical: 8, borderWidth: 3, borderColor: C.line, overflow: 'hidden' },
  zone: { position: 'absolute', top: 0, bottom: 0, backgroundColor: '#5CCB84' },
  needle: { position: 'absolute', top: 0, bottom: 0, width: 6, marginLeft: -3, borderRadius: 3, backgroundColor: C.ink },
  big: { minHeight: 76 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: 14 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginVertical: 6 },
  ing: { flexBasis: '45%', flexGrow: 1, minHeight: 62, borderRadius: 18, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: 'rgba(43,22,16,0.18)' },
  ingDown: { borderColor: C.ink },
  opt: { backgroundColor: '#fff', borderRadius: 18, borderWidth: 3, borderColor: C.line, paddingVertical: 14, paddingHorizontal: 16, minHeight: 56 },
  num: { width: 32, height: 32, borderRadius: 16, backgroundColor: C.tile, alignItems: 'center', justifyContent: 'center' },
});

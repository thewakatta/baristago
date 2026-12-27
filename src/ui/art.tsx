import Svg, { Circle, ClipPath, Defs, Ellipse, G, Line, Path, Rect } from 'react-native-svg';
import { DRINKS, INGREDIENTS, type Layer } from '../lib/drinks';
import type { Art, DrinkId, Tool } from '../lib/types';

const clamp = (n: number, a = 0, b = 1) => Math.max(a, Math.min(b, n));
const mix = (a: string, b: string, p: number) => {
  const h = (s: string, i: number) => parseInt(s.slice(1 + i * 2, 3 + i * 2), 16);
  return `rgb(${[0, 1, 2].map((i) => Math.round(h(a, i) + (h(b, i) - h(a, i)) * clamp(p))).join(',')})`;
};
const STEEL = '#D8CDC2', STEEL_D = '#9C8B7E', INK = '#2B1610', WOOD = '#8A4B2A', COFFEE = '#5A2A14', CREMA = '#D98E3F';

/** Readable face colour for whatever is behind it at this height (0 bottom, 1 top). */
const inkAt = (layers: Layer[], cap: number, at: number) => {
  let sum = 0;
  for (const l of layers) { sum += l.ml; if (sum >= at * cap) return l.ing === 'espresso' ? '#FFE9CC' : INK; }
  return INK;
};
const Face = ({ x, y, s = 1, ink = INK }: { x: number; y: number; s?: number; ink?: string }) => (
  <G transform={`translate(${x} ${y}) scale(${s})`}>
    <Circle cx={-14} cy={0} r={3.6} fill={ink} /><Circle cx={14} cy={0} r={3.6} fill={ink} />
    <Path d="M-6 4q6 7 12 0" stroke={ink} strokeWidth={3} strokeLinecap="round" fill="none" />
    <Ellipse cx={-23} cy={7} rx={6} ry={4} fill="#F09A86" opacity={0.85} /><Ellipse cx={23} cy={7} rx={6} ry={4} fill="#F09A86" opacity={0.85} />
  </G>
);

/** A glass cup seen from the side, filled from the bottom. */
export function Cup({ layers, cap, guide, size = 200 }: { layers: Layer[]; cap: number; guide?: Layer[]; size?: number }) {
  const top = 24, bottom = 176, H = bottom - top;
  const y = (ml: number) => bottom - (Math.min(ml, cap) / cap) * H;
  const halfAt = (yy: number) => 46 + ((bottom - yy) / H) * 20;
  let sum = 0;
  let g = 0;
  const shape = `M34 ${top}L54 ${bottom - 10}Q55 ${bottom} 65 ${bottom}H135Q145 ${bottom} 146 ${bottom - 10}L166 ${top}Z`;
  return (
    <Svg width={size} height={size} viewBox="0 0 210 200">
      <Defs><ClipPath id="cup"><Path d={shape} /></ClipPath></Defs>
      <Ellipse cx={100} cy={184} rx={84} ry={9} fill="#fff" stroke={STEEL} strokeWidth={2} />
      <Path d="M160 58q36 0 32 34t-42 32" fill="none" stroke="#fff" strokeWidth={11} />
      <Path d={shape} fill="#F4FBFC" />
      <G clipPath="url(#cup)">
        {layers.map((l, i) => {
          const y0 = y(sum); sum += l.ml; const y1 = y(sum);
          return (
            <G key={i}>
              <Rect x={20} y={y1} width={160} height={Math.max(0, y0 - y1) + 0.5} fill={INGREDIENTS[l.ing].color} />
              {l.ing === 'espresso' && <Rect x={20} y={y1} width={160} height={Math.min(4, y0 - y1)} fill={CREMA} />}
              {l.ing === 'foam' && <Rect x={20} y={y0 - 1.5} width={160} height={1.5} fill="#E3C9A8" />}
            </G>
          );
        })}
      </G>
      {guide?.map((l, i) => {
        g += l.ml; const yy = y(g); const w = halfAt(yy);
        return <Line key={i} x1={100 - w} x2={100 + w} y1={yy} y2={yy} stroke={INK} strokeWidth={2.5} strokeDasharray="7 5" />;
      })}
      {/* The face switches to cream once dark coffee rises behind it. */}
      <Face x={100} y={118} s={1.15} ink={inkAt(layers, cap, 0.38)} />
      <Path d={shape} fill="none" stroke="#fff" strokeWidth={6} strokeLinejoin="round" />
      <Path d={shape} fill="none" stroke={STEEL_D} strokeWidth={1.5} strokeLinejoin="round" />
    </Svg>
  );
}

export const drinkLayers = (id: DrinkId): Layer[] => DRINKS[id].recipe.map(([ing, ml]) => ({ ing, ml }));

export function DrinkArt({ id, size = 200 }: { id: DrinkId; size?: number }) {
  return id === 'turkish' ? <Demitasse size={size} /> : <Cup layers={drinkLayers(id)} cap={DRINKS[id].cap} size={size} />;
}

const Demitasse = ({ size }: { size: number }) => (
  <Svg width={size} height={size} viewBox="0 0 210 200">
    <Ellipse cx={100} cy={160} rx={82} ry={14} fill="#8A5A3A" /><Ellipse cx={100} cy={156} rx={82} ry={14} fill="#fff" stroke="#8A5A3A" strokeWidth={3} />
    <Path d="M144 90q34-4 28 22t-38 18" fill="none" stroke="#fff" strokeWidth={9} />
    <Path d="M50 74h100q0 60-26 78H76Q50 134 50 74z" fill="#fff" stroke="#8A5A3A" strokeWidth={2} />
    {[70, 100, 130].map((x) => <Path key={x} d={`M${x} 98q12 12 0 26q-12-14 0-26z`} fill={x === 100 ? '#C8693A' : '#8A5A3A'} />)}
    <Ellipse cx={100} cy={74} rx={50} ry={11} fill="#C68A55" stroke="#fff" strokeWidth={4} /><Circle cx={88} cy={73} r={3} fill="#E2B07F" /><Circle cx={112} cy={76} r={4} fill="#E2B07F" />
  </Svg>
);

const Portafilter = ({ fill }: { fill: number }) => (
  <G>
    <Rect x={148} y={128} width={62} height={17} rx={8} fill={INK} />
    <Path d="M52 120h100v14q0 24-24 24H76q-24 0-24-24z" fill={STEEL_D} />
    <Path d="M62 122h80v28H62z" fill="#3E4A4E" />
    <Rect x={62} y={150 - 28 * clamp(fill)} width={80} height={28 * clamp(fill)} fill={COFFEE} />
    {fill > 1 && <Path d={`M58 121q44 ${-44 * clamp(fill - 1, 0, 0.7)} 88 0z`} fill={COFFEE} />}
    <Rect x={48} y={114} width={108} height={9} rx={4} fill={STEEL} />
    <Path d="M92 158h20l4 16H88z" fill={STEEL_D} />
  </G>
);

/** Each tool drawn at a point p (0..1) of its gauge. */
export function Scene({ tool, p, active, size = 220 }: { tool: Tool; p: number; active?: boolean; size?: number }) {
  const body = () => {
    switch (tool) {
      case 'grind': return (
        <G>
          <Path d="M66 8h72l-14 40H80z" fill="#EBD9C2" stroke={STEEL_D} strokeWidth={2} /><Path d="M74 22h56l-9 26H83z" fill={COFFEE} />
          <Rect x={74} y={46} width={56} height={34} rx={6} fill="#C8693A" /><Path d="M88 80h28l-6 14H94z" fill={INK} />
          {active && [96, 102, 108].map((x, i) => <Rect key={x} x={x} y={96 + ((p * 900 + i * 9) % 16)} width={3} height={8} fill={COFFEE} />)}
          <Portafilter fill={p / 0.64} />
        </G>
      );
      case 'tamp': {
        const d = clamp(p) * 16;
        return (
          <G>
            <Portafilter fill={1 - p * 0.35} />
            <Rect x={62} y={104 + d} width={80} height={14} rx={3} fill={STEEL} stroke={STEEL_D} strokeWidth={1.5} />
            <Rect x={94} y={70 + d} width={16} height={36} fill={STEEL_D} /><Path d={`M82 ${46 + d}q20-22 40 0l-8 30H90z`} fill={WOOD} />
            <Rect x={48} y={120} width={14} height={8} fill={STEEL} /><Rect x={142} y={120} width={14} height={8} fill={STEEL} />
          </G>
        );
      }
      case 'shot': {
        const f = clamp(p) * 52;
        const tone = mix('#4A1F0E', '#E0A85A', (p - 0.35) * 1.8);
        return (
          <G>
            <Rect x={40} y={8} width={130} height={34} rx={8} fill="#C8693A" /><Rect x={62} y={42} width={86} height={12} fill={STEEL_D} />
            <Rect x={146} y={52} width={60} height={15} rx={7} fill={INK} /><Path d="M58 54h94v8q0 14-14 14H72q-14 0-14-14z" fill={STEEL} />
            <Path d="M88 76h12v12H88zM110 76h12v12h-12z" fill={STEEL_D} />
            {active && <G><Rect x={92} y={88} width={4} height={90 - f} fill={tone} /><Rect x={114} y={88} width={4} height={90 - f} fill={tone} /></G>}
            <Path d="M146 128q26 0 22 20t-28 18" fill="none" stroke="#fff" strokeWidth={8} />
            <Path d="M62 118h86l-8 62H70z" fill="#F4FBFC" />
            <Path d={`M${69 - (f / 62) * 7} ${179 - f}h${72 + (f / 62) * 14}l${-(f / 62) * 7} ${f}H69z`} fill={COFFEE} />
            {f > 2 && <Rect x={70 - (f / 62) * 7} y={179 - f} width={70 + (f / 62) * 14} height={Math.min(6, f)} fill={mix('#B8692A', '#EBC98F', (p - 0.4) * 1.6)} />}
            <Path d="M62 118h86l-8 62H70z" fill="none" stroke="#fff" strokeWidth={5} /><Rect x={40} y={184} width={130} height={8} rx={4} fill={STEEL_D} />
          </G>
        );
      }
      case 'stretch': case 'steam': {
        const heat = tool === 'steam';
        const lvl = heat ? 74 : 56 + clamp(p) * 46;
        const top = 182 - lvl;
        const foam = heat ? 14 : clamp(p) * 40;
        return (
          <G>
            <Path d="M160 78q42 0 36 42t-46 32" fill="none" stroke={STEEL_D} strokeWidth={11} />
            <Path d="M44 66l-14-8 22-2h108v114q0 14-14 14H58q-14 0-14-14z" fill={STEEL} />
            <Path d="M56 74h92v94q0 6-6 6H62q-6 0-6-6z" fill="#EEF7F8" />
            <Path d={`M56 ${top}h92v${174 - top - 6}q0 6-6 6H62q-6 0-6-6z`} fill={heat ? mix('#FFFDF6', '#F2C98F', p) : '#FBEFD9'} />
            <Rect x={56} y={top} width={92} height={foam} fill="#fff" />
            {!heat && foam > 4 && Array.from({ length: 7 }, (_, i) => <Circle key={i} cx={63 + i * 13} cy={top + 5 + (i % 2) * 4} r={2 + clamp(p) * 5 * (i % 2 ? 1 : 0.6)} fill="none" stroke="#D9C6A8" strokeWidth={1.5} />)}
            <Face x={102} y={150} s={0.9} />
            <Path d={`M92 0L104 ${heat ? top + 34 : top + 8}`} stroke={STEEL_D} strokeWidth={8} strokeLinecap="round" />
            {active && [0, 1, 2].map((i) => <Path key={i} d={`M${70 + i * 28} ${52 - ((p * 260 + i * 12) % 26)}q8-8 0-16`} stroke="#fff" strokeWidth={5} strokeLinecap="round" fill="none" />)}
          </G>
        );
      }
      case 'cezve': {
        const rim = 62;
        const y = 112 - clamp(p / 1, 0, 1) * 52;
        return (
          <G>
            <Path d="M138 74L214 42" stroke={WOOD} strokeWidth={11} strokeLinecap="round" />
            {p > 0.92 && <Path d="M52 66q44-34 88 0l8 40q-6 8-10-2l-6-26H62l-8 40q-6 6-8-4z" fill="#B9793F" />}
            <Path d={`M62 ${rim}h72l-6 22q26 24 20 62-2 14-16 14H64q-14 0-16-14-6-38 20-62z`} fill="#C97B3C" stroke="#8F4F1E" strokeWidth={2.500} />
            <Path d="M66 80h64l-2 8q18 22 15 52-1 10-11 10H64q-10 0-11-10-3-30 15-52z" fill="#3E1B0C" opacity={0.9} />
            <Path d={`M${y < 88 ? 67 : 60} ${y}h${y < 88 ? 62 : 76}v${Math.max(6, 14 + p * 18)}h${y < 88 ? -62 : -76}z`} fill="#C68A55" />
            {[74, 90, 104, 120].map((x, i) => <Circle key={x} cx={x} cy={y + 5 + (i % 2) * 5} r={3} fill="#E2B07F" />)}
            <Face x={98} y={134} ink="#FFE9CC" />
            <Rect x={34} y={168} width={128} height={8} rx={4} fill={INK} />
            {active && [62, 84, 106, 128].map((x, i) => <Path key={x} d={`M${x} 198q-10-10 0-${20 + ((p * 200 + i * 7) % 6)}q10 12 0 ${20}z`} fill={i % 2 ? '#FFC02E' : '#C8693A'} />)}
          </G>
        );
      }
      default: {
        const bloom = tool === 'bloom';
        const wet = bloom ? clamp(p / 0.45) : 1;
        const srv = bloom ? 0 : clamp(p) * 50;
        return (
          <G>
            {active && <Path d="M150 2q-40 4-46 24v46" stroke="#7CC7D8" strokeWidth={5} fill="none" strokeLinecap="round" />}
            <Path d="M40 38h128l-46 70H86z" fill="#fff" stroke={STEEL_D} strokeWidth={2} />
            <Path d={`M${60 - wet * 4} ${74 - wet * 10}q44 ${-26 * wet} ${88 + wet * 8} 0L118 104H90z`} fill={mix('#A0663C', '#4A2211', wet)} />
            {bloom && wet > 0.4 && [84, 100, 116, 126].map((x, i) => <Circle key={x} cx={x} cy={64 + (i % 2) * 8} r={2 + wet * 3} fill="#C68A55" />)}
            {!bloom && active && <Rect x={102} y={108} width={4} height={74 - srv} fill={COFFEE} />}
            <Rect x={66} y={106} width={76} height={8} rx={4} fill="#C8693A" />
            <Path d="M72 118h64l16 58q2 10-10 10H66q-12 0-10-10z" fill="#F4FBFC" opacity={0.8} />
            <Path d={`M${57 + srv * 0.22} ${182 - srv}h${94 - srv * 0.44}l${srv * 0.24} ${srv - 4}q0 4-8 4H66q-10 0-9-4z`} fill="#7A3817" />
            <Path d="M72 118h64l16 58q2 10-10 10H66q-12 0-10-10z" fill="none" stroke={STEEL_D} strokeWidth={2} />
          </G>
        );
      }
    }
  };
  return <Svg width={size} height={size * 0.93} viewBox="0 0 215 200">{body()}</Svg>;
}

const Beans = ({ size }: { size: number }) => (
  <Svg width={size} height={size * 0.93} viewBox="0 0 215 200">
    {([[70, 90, -20, '#8A4B2A', 1.25], [146, 110, 24, '#3E1B0C', 1]] as const).map(([x, y, r, c, s]) => (
      <G key={x} transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
        <Ellipse rx={36} ry={50} fill={c} /><Face x={0} y={4} ink="#FFE9CC" /><Path d="M4 -48q-14 14 -4 30M-2 26q4 12 -4 22" stroke="#E7C49C" strokeWidth={5} fill="none" strokeLinecap="round" />
      </G>
    ))}
  </Svg>
);

export function ArtView({ art, size = 220 }: { art: Art; size?: number }) {
  if ('tool' in art) return <Scene tool={art.tool} p={art.p} active size={size} />;
  if ('drink' in art) return <DrinkArt id={art.drink} size={size} />;
  return <Beans size={size} />;
}

const SKIN = ['#F3C9A5', '#D79A6B', '#8C5637', '#F7D9BE', '#B9784C'];
const HAIR = ['#2B1610', '#7B3F1D', '#D9A441', '#5C5C66', '#96451F'];
const SHIRT = ['#8A5A3A', '#C8693A', '#A9744F', '#FFC02E', '#7C8F5A'];

/** mood: 1 delighted, 0 leaving. */
export function Customer({ seed, mood, size = 150 }: { seed: number; mood: number; size?: number }) {
  const skin = SKIN[seed % 5], hair = HAIR[(seed * 3 + 1) % 5], style = seed % 4;
  const q = (mood - 0.5) * 26;
  return (
    <Svg width={size} height={size} viewBox="0 0 160 160">
      <Path d="M20 160q0-44 60-44t60 44z" fill={SHIRT[(seed * 2) % 5]} /><Rect x={66} y={96} width={28} height={30} rx={12} fill={skin} />
      {style === 0 && <Path d="M34 104q-8-88 46-88t46 88z" fill={hair} />}
      <Circle cx={80} cy={68} r={40} fill={skin} />
      {style === 0 && <Path d="M40 66q4-44 40-44t40 44q-20-6-34-24-14 18-46 24z" fill={hair} />}
      {style === 1 && <Path d="M38 62q-4-46 42-46t42 46q-10-18-42-18T38 62z" fill={hair} />}
      {style === 2 && <G>{[46, 62, 80, 98, 114].map((x, i) => <Circle key={x} cx={x} cy={[48, 32, 26, 32, 48][i]} r={16} fill={hair} />)}</G>}
      {style === 3 && <G><Path d="M38 58q2-40 42-40t42 40z" fill="#C8693A" /><Rect x={34} y={52} width={92} height={12} rx={6} fill="#96451F" /></G>}
      <Ellipse cx={54} cy={84} rx={8} ry={5} fill="#F09A86" opacity={0.6} /><Ellipse cx={106} cy={84} rx={8} ry={5} fill="#F09A86" opacity={0.6} />
      <Circle cx={65} cy={72} r={4.500} fill={INK} /><Circle cx={95} cy={72} r={4.500} fill={INK} />
      {mood < 0.35 && <Path d="M56 60l14 5M104 60l-14 5" stroke={INK} strokeWidth={4} strokeLinecap="round" />}
      {seed % 3 === 0 && <G><Circle cx={65} cy={72} r={12} fill="none" stroke={INK} strokeWidth={3} /><Circle cx={95} cy={72} r={12} fill="none" stroke={INK} strokeWidth={3} /><Line x1={77} x2={83} y1={72} y2={72} stroke={INK} strokeWidth={3} /></G>}
      <Path d={`M64 ${90 - q / 4}q16 ${q} 32 0`} stroke={INK} strokeWidth={4} strokeLinecap="round" fill="none" />
    </Svg>
  );
}

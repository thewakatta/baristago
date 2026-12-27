import { View } from 'react-native';
import { DRINKS, INGREDIENTS } from '../../lib/drinks';
import { knownDrinks } from '../../lib/game';
import { useGame } from '../../lib/store';
import type { DrinkId } from '../../lib/types';
import { DrinkArt } from '../../ui/art';
import { C, Card, Icon, T } from '../../ui/kit';
import { Page } from '../../ui/screen';

export default function Recipes() {
  const { save, t } = useGame();
  const known = knownDrinks(save);
  return (
    <Page>
      <T b s={30}>{t({ en: 'Recipe book', tr: 'Tarif defteri' })}</T>
      <T c={C.soft} style={{ marginBottom: 12 }}>{t({ en: 'Each lesson you finish adds its drink here.', tr: 'Bitirdiğin her ders içeceğini buraya ekler.' })}</T>
      <View style={{ gap: 12 }}>
        {(Object.keys(DRINKS) as DrinkId[]).map((id) => {
          const d = DRINKS[id];
          if (!known.includes(id)) return (
            <Card key={id} style={{ flexDirection: 'row', gap: 12, alignItems: 'center', backgroundColor: C.tile }}><Icon n="lock" c={C.offInk} /><T b s={18} c={C.offInk}>{t(d.name)}</T></Card>
          );
          return (
            <Card key={id} style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
              <View style={{ backgroundColor: C.bg, borderRadius: 16, padding: 4 }}><DrinkArt id={id} size={104} /></View>
              <View style={{ flex: 1 }}>
                <T b s={20}>{t(d.name)}</T>
                <T s={15} c={C.soft}>{t(d.about)}</T>
                {d.recipe.length > 0 && <T b s={14}>{d.recipe.map(([i, ml]) => `${t(INGREDIENTS[i].name)} ${ml} ml`).join(', ')}</T>}
                <T s={14}>{t(d.tip)}</T>
              </View>
            </Card>
          );
        })}
      </View>
    </Page>
  );
}

import { router } from 'expo-router';
import { View } from 'react-native';
import { DRINKS } from '../../lib/drinks';
import { knownDrinks, shiftOpen } from '../../lib/game';
import { useGame } from '../../lib/store';
import { Customer } from '../../ui/art';
import { Btn, C, Card, T } from '../../ui/kit';
import { Page } from '../../ui/screen';

export default function ShiftTab() {
  const { save, t } = useGame();
  const open = shiftOpen(save);
  return (
    <Page>
      <View style={{ flexGrow: 1, justifyContent: 'center', gap: 14 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'center' }}>{[1, 4, 7].map((x) => <View key={x} style={{ marginHorizontal: -12 }}><Customer seed={x} mood={0.9} size={130} /></View>)}</View>
        <T b s={32} center>{t({ en: 'Open the café', tr: 'Kafeyi aç' })}</T>
        <T s={17} c={C.soft} center>{t({ en: 'Four customers, no recipes on screen. Be quick, but get it right.', tr: 'Dört müşteri var, ekranda tarif yok. Hızlı ol ama doğru yap.' })}</T>
        {open ? (
          <>
            <Card>
              <T b>{t({ en: 'They may order', tr: 'Sipariş edebilirler' })}</T>
              <T c={C.soft}>{knownDrinks(save).map((d) => t(DRINKS[d].name)).join(', ')}</T>
              {save.bestShift > 0 && <T b style={{ marginTop: 8 }}>{t({ en: 'Best shift', tr: 'En iyi vardiya' })}: {save.bestShift}%</T>}
            </Card>
            <Btn label={t({ en: 'Start shift', tr: 'Vardiyayı başlat' })} onPress={() => router.push('/play')} />
          </>
        ) : (
          <Card><T center>{t({ en: 'Finish “Pull a shot” first. Then you’re ready for customers.', tr: 'Önce “Shot çek” dersini bitir. Sonra müşterilere hazırsın.' })}</T></Card>
        )}
      </View>
    </Page>
  );
}

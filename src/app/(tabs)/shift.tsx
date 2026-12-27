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
        <T b s={32} center>{t({ en: 'Coffee hour', tr: 'Kahve saati' })}</T>
        <T s={17} c={C.soft} center>{t({ en: 'Four friends drop by. No recipes on screen, so make their coffee from memory.', tr: 'Dört arkadaşın uğradı. Ekranda tarif yok, kahvelerini ezberden yap.' })}</T>
        {open ? (
          <>
            <Card>
              <T b>{t({ en: 'They may ask for', tr: 'İsteyebilirler' })}</T>
              <T c={C.soft}>{knownDrinks(save).map((d) => t(DRINKS[d].name)).join(', ')}</T>
              {save.bestShift > 0 && <T b style={{ marginTop: 8 }}>{t({ en: 'Best coffee hour', tr: 'En iyi kahve saati' })}: {save.bestShift}%</T>}
            </Card>
            <Btn label={t({ en: 'Open the door', tr: 'Kapıyı aç' })} onPress={() => router.push('/play')} />
          </>
        ) : (
          <Card><T center>{t({ en: 'Finish “Pull a shot” first. Then invite your friends.', tr: 'Önce “Shot çek” dersini bitir. Sonra arkadaşlarını çağır.' })}</T></Card>
        )}
      </View>
    </Page>
  );
}

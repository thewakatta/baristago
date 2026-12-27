import { Baloo2_500Medium } from '@expo-google-fonts/baloo-2/500Medium';
import { Baloo2_800ExtraBold } from '@expo-google-fonts/baloo-2/800ExtraBold';
import { useFonts } from 'expo-font';
import { Slot } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GameProvider } from '../lib/store';
import { C } from '../ui/kit';
import { UpdateBanner } from '../ui/update-banner';

export default function Root() {
  const [ready, failed] = useFonts({ Baloo2_500Medium, Baloo2_800ExtraBold });
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <View style={{ flex: 1, backgroundColor: C.bg }}>
        {(ready || failed) && <GameProvider><Slot /><UpdateBanner /></GameProvider>}
      </View>
    </SafeAreaProvider>
  );
}

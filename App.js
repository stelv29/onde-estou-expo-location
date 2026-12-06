import { StatusBar } from 'expo-status-bar';
import { PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import LocalizacaoScreen from './src/screens/LocalizacaoScreen';
import { tema } from './src/theme/tema';

export default function App() {
  return (
    <SafeAreaProvider>
      <PaperProvider theme={tema}>
        <LocalizacaoScreen />
        <StatusBar style="light" />
      </PaperProvider>
    </SafeAreaProvider>
  );
}

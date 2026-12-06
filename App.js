import { StatusBar } from 'expo-status-bar';
import { PaperProvider } from 'react-native-paper';
import LocalizacaoScreen from './src/screens/LocalizacaoScreen';
import { tema } from './src/theme/tema';

export default function App() {
  return (
    <PaperProvider theme={tema}>
      <LocalizacaoScreen />
      <StatusBar style="dark" />
    </PaperProvider>
  );
}

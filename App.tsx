import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { InspectionHudScreen } from './src/screens/InspectionHudScreen';

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="light" backgroundColor="#000000" />
      <InspectionHudScreen />
    </SafeAreaProvider>
  );
}

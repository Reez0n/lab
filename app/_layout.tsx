import { DatabaseProvider } from '@/context/DatabaseContext';
import { MarkersProvider } from '@/context/MarkersContext';
import { Stack } from 'expo-router';
 
export default function RootLayout() {
  return (
      <DatabaseProvider>
      <MarkersProvider>
        <Stack>
          <Stack.Screen name="index" options={{ title: 'Карта' }} />
          <Stack.Screen name="marker/[id]" options={{ title: 'Детали метки' }} />
        </Stack>
      </MarkersProvider>
      </DatabaseProvider>
  );
}

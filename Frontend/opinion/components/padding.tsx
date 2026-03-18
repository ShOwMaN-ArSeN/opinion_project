import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { View } from 'react-native';

export function Padding() {
  const insets = useSafeAreaInsets();

  return <View style={{ paddingTop: Math.max(insets.top, 16), backgroundColor: 'white', zIndex: 10 }}></View>
}
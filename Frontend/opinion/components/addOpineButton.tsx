import { TouchableOpacity, StyleSheet, Vibration, Platform } from 'react-native';
import * as Haptics from 'expo-haptics';
import Plus from '../assets/images/plus';
import { Colors } from '../shared/tokens';

export function AddOpineButton({ navigation }) {
  const addPostPress = () => {
    if (Platform.OS === 'ios') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    } else {
      Vibration.vibrate(50);
    }

    navigation.navigate('newOpine')
  };

  return(
    <TouchableOpacity onPress={() => {addPostPress()}} style={styles.plusBackground} activeOpacity={1}>
      <Plus />
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  plusBackground: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 12,
    backgroundColor: Colors.liteGray,
  },
});
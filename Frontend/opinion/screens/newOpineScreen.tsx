import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { Colors } from '../shared/tokens';
import Back from '../assets/images/back'

export function NewOpineScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <Text style={styles.headerText}>New opine</Text>
      <View style={styles.content}>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  headerText: {
    marginTop: 20,
    margin: 'auto',
    fontSize: 28,
    letterSpacing: 0.5,
    fontFamily: 'openSansBold',
  },
  content: {
    margin: 'auto',
    justifyContent: 'center',
    marginTop: 10,
    padding: 18,
    width: '75%',
    height: 140,
    backgroundColor: Colors.liteGray,
    borderRadius: 25,
  },
});
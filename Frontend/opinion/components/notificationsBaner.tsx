import { View, TouchableOpacity, Text, StyleSheet, Image } from 'react-native';
import { Colors } from '../shared/tokens';

export function NotificationsBaner({ navigation }) {
  return(
    <View style={styles.chatsBaner}>
      <Image source={require('../assets/images/notification.png')} style={styles.chatsBanerPhoto}/>
      <View style={styles.chatsBanerText}>
        <Text style={styles.upText}>Never miss new activity</Text>
        <Text style={styles.downText}>Turn on push notification to never miss new activity</Text>
      </View>
      <TouchableOpacity style={styles.turnButton} activeOpacity={1} onPress={() => navigation.navigate('notificationsOptions')}>
        <Text style={styles.turnButtonText}>Turn on push notificatios</Text>
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  chatsBaner: {
    alignItems: 'center',
    gap: 25,
    marginTop: 100,
  },
  chatsBanerPhoto: {
    width: 250,
    height: 55,
  },
  chatsBanerText: {
    alignItems: 'center',
    gap: 2,
  },
  upText: {
    fontSize: 21,
    fontFamily: 'openSansSemiBold',
    letterSpacing: 0.5,
  },
  downText: {
    fontSize: 14,
    width: 210,
    textAlign: 'center',
    fontFamily: 'openSansSemiBold',
    color: Colors.gray,
    letterSpacing: 0.5,
  },
  turnButton: {
    backgroundColor: Colors.black,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    height: 40,
    paddingHorizontal: 8, 
  },
  turnButtonText: {
    fontSize: 14,
    letterSpacing: 0.5,
    color: Colors.white,
    fontFamily: 'openSansSemiBold',
  },
});
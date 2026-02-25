import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { Colors } from '../shared/tokens';

export function Chat({ navigation }) {
  return(
    <TouchableOpacity activeOpacity={1} onPress={() => {navigation.push('privateChat')}}>
      <View style={styles.chat}>
        <Image source={require('../assets/images/avatar.jpg')} style={styles.chatAvatar}/>
        <View style={styles.chatInfo}>
          <View>
            <Text style={styles.userName}>nikitaromanchik</Text>
            <Text style={styles.lastMessage}>Hello</Text>
          </View>
          <Text style={styles.lastMessageTime}>1h</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  chat: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
  },
  chatAvatar: {
    width: 63,
    height: 63,
    borderRadius: 50,
    marginRight: 10,
  },
  chatInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  userName: {
    fontSize: 15,
    fontFamily: 'openSansSemiBold',
    color: Colors.black,
    letterSpacing: 0.5,
  },
  lastMessage: {
    fontSize: 15,
    fontFamily: 'openSansSemiBold',
    color: Colors.gray,
    letterSpacing: 0.5,
  },
  lastMessageTime: {
    fontSize: 15,
    fontFamily: 'openSansSemiBold',
    color: Colors.gray,
    letterSpacing: 0.5,
  },
});
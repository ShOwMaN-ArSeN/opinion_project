import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { Colors } from '../shared/tokens';
import { BASE_URL } from '../shared/tokens';

export function Chat({ navigation, chat, user_id }) {
  const currentUserId = user_id;
  return(
    <TouchableOpacity activeOpacity={1} onPress={() => {navigation.push('privateChat', {chat, currentUserId})}}>
      <View style={styles.chat}>
        <Image source={{uri: `${BASE_URL}${chat?.user?.avatar_url}`}} style={styles.chatAvatar}/>
        <View style={styles.chatInfo}>
          <View>
            <Text style={styles.userName}>{chat?.user?.user_name}</Text>
            <Text style={styles.lastMessage}>{chat?.lastMessage}</Text>
          </View>
          <Text style={styles.lastMessageTime}>
            {new Date(chat?.lastMessageTime).toLocaleDateString('en-GB', {day: '2-digit', month: '2-digit'})}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  chat: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    paddingHorizontal: 12,
  },
  chatAvatar: {
    width: 60,
    height: 60,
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
    fontSize: 13,
    fontFamily: 'openSansSemiBold',
    color: Colors.gray,
    letterSpacing: 0.5,
  },
  lastMessageTime: {
    fontSize: 13,
    fontFamily: 'openSansSemiBold',
    color: Colors.gray,
    letterSpacing: 0.5,
  },
});
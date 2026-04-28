import { View, Text, StyleSheet, Image, Vibration, DeviceEventEmitter, Alert, Keyboard, Platform, TouchableOpacity } from 'react-native';
import { Colors } from '../shared/tokens';
import { BASE_URL } from '../shared/tokens';
import * as Haptics from 'expo-haptics';
import * as SecureStore from 'expo-secure-store';

export function Chat({ navigation, chat }) {

  const deleteChat = async (chat_id) => {
    try {
      const accessToken = await SecureStore.getItemAsync('access_token');
      const deleteChatResponse = await fetch(`${BASE_URL}/users/delete_chat/${chat_id}`, {
        method: 'DELETE',
        headers: {'Authorization': `Bearer ${accessToken}`}
      });
      if (deleteChatResponse.ok) {
        DeviceEventEmitter.emit('update_message');
      }
    } catch (error) {
      console.error(error);
    }
  };

  const confirmDeleteChat = (chat_id) => {
    Keyboard.dismiss();
    if (Platform.OS === 'ios') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } else {
      Vibration.vibrate(50);
    }
    Alert.alert('Delete chat', 'Are you sure?', [
      {
        text: 'Cancel',
        style: 'cancel',
      },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          deleteChat(chat_id);
        }
      }
    ]);
  };

  return(
    <TouchableOpacity 
      activeOpacity={1} 
      onPress={() => {navigation.push('privateChat', {chat})}}
      onLongPress={() => confirmDeleteChat(chat?.chat_id)}
      delayLongPress={400}
    >
      <View style={styles.chat}>
        <Image source={{uri: `${BASE_URL}${chat?.user?.avatar_url}`}} style={styles.chatAvatar}/>
        <View style={styles.chatInfo}>
          <View>
            <Text style={styles.userName}>{chat?.user?.user_name}</Text>
            <Text style={styles.lastMessage}>{chat?.lastMessage}</Text>
          </View>
          {chat.is_unread ? (
            <View style={styles.unreadDot}/> 
          ) : (
            <Text style={styles.lastMessageTime}>
              {new Date(chat?.lastMessageTime).toLocaleDateString('en-GB', {day: '2-digit', month: '2-digit'})}
            </Text>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.black,
  },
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